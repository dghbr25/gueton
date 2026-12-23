import makeWASocket, {
  Browsers,
  DisconnectReason,
  downloadMediaMessage,
  fetchLatestBaileysVersion,
  useMultiFileAuthState,
} from '@whiskeysockets/baileys'
import { Boom } from '@hapi/boom'
import axios from 'axios'
import dotenv from 'dotenv'
import FormData from 'form-data'
import pino from 'pino'
import fs from 'node:fs/promises'

dotenv.config()

const logger = pino({ level: process.env.LOG_LEVEL ?? 'info' })

const config = {
  apiBaseUrl: (process.env.API_BASE_URL ?? 'http://localhost:3001').replace(/\/$/, ''),
  webhookPath: process.env.API_WEBHOOK_PATH ?? '/api/whatsapp/baileys/webhook',
  outboxPath: process.env.API_OUTBOX_PATH ?? '/api/whatsapp/baileys/outbox',
  statusPath: process.env.API_STATUS_PATH ?? '/api/whatsapp/baileys/status',
  statusSecret: process.env.BAILEYS_STATUS_SECRET ?? '',
  controlPath: process.env.API_CONTROL_PATH ?? '/api/whatsapp/baileys/control',
  pollIntervalMs: Number(process.env.POLL_INTERVAL_MS ?? 1500),
  // Tempo "digitando..." antes de cada resposta (0 desativa)
  replyDelayMs: Number(process.env.REPLY_DELAY_MS ?? 5000),
  authStateDir: process.env.AUTH_STATE_DIR ?? 'baileys_auth',
  // Whitelist de números permitidos (apenas dígitos). Vazio = aceita todos.
  whitelist: (process.env.WHITELIST ?? '').split(',').map(n => n.trim().replace(/\D/g, '')).filter(Boolean),
  // Fallback explícito quando origem chega como @lid e não há entrega visível.
  lidFallbackTo: (process.env.LID_FALLBACK_TO ?? '').split(',').map(n => n.trim().replace(/\D/g, '')).filter(Boolean),
}

logger.info('Bot iniciado — todos os numeros aceitos')

// Evita que unhandled rejections (ex: Baileys Timed Out em socket fechado) derrubem o processo
process.on('unhandledRejection', (reason: any) => {
  logger.warn({ error: reason?.message ?? String(reason) }, 'unhandledRejection capturado')
})

let outboxInterval: ReturnType<typeof setInterval> | null = null
let controlInterval: ReturnType<typeof setInterval> | null = null
let reconnectInProgress = false
let controlStartInProgress = false
let reconnectTimer: ReturnType<typeof setTimeout> | null = null

type BridgeState = 'connecting' | 'qr' | 'connected' | 'disconnected'

let currentSock: ReturnType<typeof makeWASocket> | null = null
let currentStatus: { state: BridgeState; qr: string | null } = { state: 'connecting', qr: null }

async function publishStatus(state: BridgeState, qr: string | null = null): Promise<void> {
  currentStatus = { state, qr }
  if (!config.statusSecret) return
  try {
    await axios.post(`${config.apiBaseUrl}${config.statusPath}`, { state, qr }, {
      headers: { 'x-baileys-secret': config.statusSecret },
      timeout: 5000,
    })
  } catch (error: any) {
    logger.warn({ error: error?.message }, 'Nao foi possivel publicar status do Baileys')
  }

}

async function pollControl(): Promise<void> {
  if (!config.statusSecret) return
  try {
    const response = await axios.get(`${config.apiBaseUrl}${config.controlPath}`, {
      headers: { 'x-baileys-secret': config.statusSecret },
      timeout: 5000,
    })
    if (response.data?.command === 'start' && !controlStartInProgress) {
      controlStartInProgress = true
      try {
        const old = currentSock
        currentSock = null
        if (reconnectTimer) { clearTimeout(reconnectTimer); reconnectTimer = null }
        if (old) {
          // Desvincula o aparelho e solta os listeners para não disparar reconexão automática
          old.ev.removeAllListeners('connection.update')
          try { await old.logout() } catch { old.end(undefined) }
        }
        await fs.rm(config.authStateDir, { recursive: true, force: true })
        await startBridge()
      } finally {
        controlStartInProgress = false
      }
    }
  } catch (error: any) {
    logger.warn({ error: error?.message }, 'Nao foi possivel consultar comando do Baileys')
  }
}

/**
 * Chave de sessao = digitos do JID.
 * Funciona para @lid e @s.whatsapp.net.
 */
function sessionKey(jid: string): string {
  return jid.split('@')[0].replace(/\D/g, '')
}

/**
 * Mapa sessionKey -> JID original.
 * Garante que a resposta volta pelo mesmo canal (incluindo @lid).
 */
const sessionToJid = new Map<string, string>()

function normalizePhone(input: string): string {
  return input.replace(/\D/g, '')
}

function extractIncomingText(message: any): string | null {
  const msg = message?.message
  if (!msg) return null
  if (msg.conversation) return String(msg.conversation)
  if (msg.extendedTextMessage?.text) return String(msg.extendedTextMessage.text)
  if (msg.imageMessage?.caption) return String(msg.imageMessage.caption)
  return null
}

/** Detecta tipo de mídia em mensagens sem texto. */
function detectMediaType(message: any): 'audio' | 'image' | 'document' | null {
  const msg = message?.message
  if (!msg) return null
  if (msg.audioMessage) return 'audio'
  if (msg.imageMessage) return 'image'
  if (msg.documentMessage) return 'document'
  return null
}

/** Extrai coordenadas de locationMessage do Baileys. */
function extractLocation(message: any): { lat: number; lng: number } | null {
  const loc = message?.message?.locationMessage
  if (!loc) return null
  const lat = Number(loc.degreesLatitude)
  const lng = Number(loc.degreesLongitude)
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null
  return { lat, lng }
}

/** Faz upload do buffer para o endpoint dev-upload e retorna a URL local. */
async function uploadMedia(buffer: Buffer, filename: string, mimeType: string): Promise<string | null> {
  try {
    const form = new FormData()
    form.append('audio', buffer, { filename, contentType: mimeType })
    const { data } = await axios.post<{ url: string }>(
      `${config.apiBaseUrl}/api/whatsapp/dev-upload`,
      form,
      { headers: form.getHeaders(), timeout: 30000 },
    )
    return data.url
  } catch (e: any) {
    logger.warn({ error: e?.message }, 'Falha no upload de mídia')
    return null
  }
}

async function forwardToApi(jid: string, text: string): Promise<void> {
  const key = sessionKey(jid)
  if (!key) return
  sessionToJid.set(key, jid)
  await axios.post(`${config.apiBaseUrl}${config.webhookPath}`, { from: key, text }, {
    headers: {
      'Content-Type': 'application/json',
      ...(config.statusSecret ? { 'x-baileys-secret': config.statusSecret } : {}),
    },
    timeout: 15000,
  })
  logger.info({ key, text }, 'Mensagem encaminhada para API')
}

let pollInFlight = false

type PendingDelivery = {
  key: string
  text: string
  candidates: string[]
  attempted: string[]
}

const pendingDeliveries = new Map<string, PendingDelivery>()

async function flushApiOutbox(sock: ReturnType<typeof makeWASocket>): Promise<void> {
  if (pollInFlight) return
  pollInFlight = true
  try {
    const url = `${config.apiBaseUrl}${config.outboxPath}`
    const response = await axios.get<Array<{ to: string; text: string }>>(url, {
      timeout: 10000,
      headers: config.statusSecret ? { 'x-baileys-secret': config.statusSecret } : undefined,
    })
    for (const item of response.data ?? []) {
      const key = normalizePhone(item.to)
      if (!key || !item.text) continue
      const mappedJid = sessionToJid.get(key)
      const candidates: string[] = []

      if (mappedJid) {
        // Responde primeiro no MESMO canal onde a mensagem entrou.
        candidates.push(mappedJid)
        if (mappedJid.endsWith('@lid')) {
          candidates.push(`${key}@s.whatsapp.net`)
          for (const fallback of config.lidFallbackTo) {
            if (/^55\d{10,11}$/.test(fallback)) candidates.push(`${fallback}@s.whatsapp.net`)
          }
        }
        if (mappedJid.endsWith('@s.whatsapp.net')) candidates.push(`${key}@lid`)
      } else {
        candidates.push(`${key}@s.whatsapp.net`, `${key}@lid`)
      }

      let sent = false
      let lastError: string | undefined
      const uniqueCandidates = Array.from(new Set(candidates))

      if (config.replyDelayMs > 0 && uniqueCandidates[0]) {
        try {
          await sock.presenceSubscribe(uniqueCandidates[0])
          await sock.sendPresenceUpdate('composing', uniqueCandidates[0])
        } catch (error: any) {
          logger.debug({ key, error: error?.message }, 'Falha ao enviar presenca "digitando"')
        }
        await new Promise(resolve => setTimeout(resolve, config.replyDelayMs))
        try { await sock.sendPresenceUpdate('paused', uniqueCandidates[0]) } catch { /* ignora */ }
      }

      for (const targetJid of uniqueCandidates) {
        try {
          const sendResult = await sock.sendMessage(targetJid, { text: item.text })
          const messageId = sendResult?.key?.id
          if (messageId) {
            pendingDeliveries.set(messageId, {
              key,
              text: item.text,
              candidates: uniqueCandidates.filter(c => c !== targetJid),
              attempted: [targetJid],
            })
          }
          logger.info({ key, targetJid, messageId }, 'Resposta enviada')
          sent = true
          break
        } catch (error: any) {
          lastError = error?.message ?? String(error)
          logger.warn({ key, targetJid, error: lastError }, 'Falha ao enviar resposta para candidato')
        }
      }

      if (!sent) {
        logger.error({ key, candidates, error: lastError }, 'Falha ao enviar resposta para todos os destinos')
      }
    }
  } catch (error: any) {
    // 404 é esperado quando não há mensagens pendentes
    if (error?.response?.status !== 404) {
      logger.warn({
        error: error?.message,
        status: error?.response?.status,
        data: error?.response?.data,
      }, 'Falha no outbox')
    }
  } finally {
    pollInFlight = false
  }
}

async function startBridge(): Promise<void> {
  await publishStatus('connecting')
  const { state, saveCreds } = await useMultiFileAuthState(config.authStateDir)
  const { version } = await fetchLatestBaileysVersion()

  const sock = makeWASocket({
    version,
    auth: state,
    logger: pino({ level: 'silent' }),
    browser: Browsers.windows('Farmacia Test Bot'),
    markOnlineOnConnect: true,
    printQRInTerminal: true,
    syncFullHistory: false,
    getMessage: async () => undefined,
  })
  currentSock = sock

  sock.ev.on('creds.update', saveCreds)

  sock.ev.on('connection.update', async ({ connection, lastDisconnect, qr }) => {
    if (qr) await publishStatus('qr', qr)
    if (connection === 'open') {
      reconnectInProgress = false
      if (reconnectTimer) {
        clearTimeout(reconnectTimer)
        reconnectTimer = null
      }
      logger.info('Conectado ao WhatsApp')
      await publishStatus('connected')
      return
    }
    if (connection === 'close') {
      const statusCode = (lastDisconnect?.error as Boom | undefined)?.output?.statusCode
      const isLoggedOut = statusCode === DisconnectReason.loggedOut
      const isRestartRequired = statusCode === DisconnectReason.restartRequired
      logger.warn({ statusCode, isLoggedOut }, 'Conexao encerrada')
      await publishStatus(isRestartRequired ? 'connecting' : 'disconnected')
      // Cancela o intervalo do socket atual antes de reconectar
      if (outboxInterval) {
        clearInterval(outboxInterval)
        outboxInterval = null
      }
      if (!isLoggedOut && (!reconnectInProgress || isRestartRequired)) {
        reconnectInProgress = true
        const delayMs = isRestartRequired ? 250 : 2000
        logger.info({ statusCode, delayMs }, 'Reconectando...')
        reconnectTimer = setTimeout(() => {
          reconnectTimer = null
          reconnectInProgress = false
          void startBridge()
        }, delayMs)
      }
    }
  })

  // Status de entrega do WhatsApp para mensagens enviadas por este bot.
  sock.ev.on('messages.update', async (updates: any[]) => {
    for (const update of updates ?? []) {
      const remoteJid = update?.key?.remoteJid
      const fromMe = Boolean(update?.key?.fromMe)
      if (!fromMe) continue

      const messageId = update?.key?.id
      const status = update?.update?.status
      const stubCode = update?.update?.messageStubParameters?.[0]

      if (messageId && status === 0 && stubCode === '463') {
        const pending = pendingDeliveries.get(messageId)
        if (pending && pending.candidates.length > 0) {
          const nextTarget = pending.candidates.shift()!
          try {
            const retryResult = await sock.sendMessage(nextTarget, { text: pending.text })
            const retryId = retryResult?.key?.id
            const attempted = [...pending.attempted, nextTarget]
            if (retryId) {
              pendingDeliveries.set(retryId, {
                ...pending,
                candidates: pending.candidates,
                attempted,
              })
            }
            pendingDeliveries.delete(messageId)
            logger.warn({
              key: pending.key,
              failedId: messageId,
              nextTarget,
              retryId,
              attempted,
            }, 'Envio recusado pelo WhatsApp (463). Tentando próximo destino')
          } catch (error: any) {
            logger.error({
              key: pending.key,
              failedId: messageId,
              nextTarget,
              error: error?.message ?? String(error),
            }, 'Falha no retry após recusa 463')
          }
        }
      }

      // Limpa pendências quando chega status final diferente de recusa imediata.
      if (messageId && status !== undefined && !(status === 0 && stubCode === '463')) {
        pendingDeliveries.delete(messageId)
      }

      logger.info({
        remoteJid,
        id: messageId,
        status,
        update: update?.update,
      }, 'Status de mensagem enviada')
    }
  })

  sock.ev.on('messages.upsert', async ({ messages, type }) => {
    if (type !== 'notify') return
    for (const message of messages) {
      const from = message.key.remoteJid
      if (!from || message.key.fromMe) continue
      if (from.endsWith('@g.us') || from === 'status@broadcast') continue

      // Whitelist: aceita tanto números de telefone quanto IDs internos @lid
      const fromKey = sessionKey(from)
      if (config.whitelist.length > 0) {
        const isLid = from.endsWith('@lid')
        // Para @lid o WhatsApp usa ID interno — compara tanto o lid quanto o telefone
        if (!config.whitelist.includes(fromKey)) {
          if (isLid) {
            // @lid não tem telefone direto: loga o ID para o user poder adicionar
            logger.warn({ fromKey, jid: from }, `⚠️  @lid não está na whitelist. Adicione ao WHITELIST: ${fromKey}`)
            // Permite passar — @lid é conta própria/conhecida, não conseguimos filtrar por telefone
          } else {
            logger.debug({ from: fromKey }, 'Número ignorado (não está na whitelist)')
            continue
          }
        }
      }

      // — Mensagem de texto —
      const text = extractIncomingText(message)
      if (text) {
        logger.info({ from, text }, 'Mensagem recebida')
        try {
          await forwardToApi(from, text)
        } catch (error: any) {
          logger.error({ error: error?.message, from }, 'Erro ao encaminhar para API')
        }
        continue
      }

      // — Localização —
      const location = extractLocation(message)
      if (location) {
        logger.info({ from, lat: location.lat, lng: location.lng }, 'Localização recebida')
        try {
          const key = sessionKey(from)
          if (key) {
            sessionToJid.set(key, from)
            await axios.post(`${config.apiBaseUrl}${config.webhookPath}`, {
              from: key,
              type: 'location',
              content: { lat: location.lat, lng: location.lng },
            }, {
              headers: {
                'Content-Type': 'application/json',
                ...(config.statusSecret ? { 'x-baileys-secret': config.statusSecret } : {}),
              },
              timeout: 15000,
            })
            logger.info({ key }, 'Localização encaminhada para API')
          }
        } catch (error: any) {
          logger.error({ error: error?.message, from }, 'Erro ao encaminhar localização')
        }
        continue
      }

      // — Mensagem de mídia (áudio ou imagem) —
      const mediaType = detectMediaType(message)
      if (mediaType) {
        logger.info({ from, mediaType }, 'Mídia recebida')
        try {
          const buffer = await downloadMediaMessage(message, 'buffer', {}) as Buffer
          const msgMedia = message.message
          const mimeType = mediaType === 'audio'
            ? (msgMedia?.audioMessage?.mimetype ?? 'audio/ogg; codecs=opus')
            : mediaType === 'document'
            ? (msgMedia?.documentMessage?.mimetype ?? 'application/octet-stream')
            : (msgMedia?.imageMessage?.mimetype ?? 'image/jpeg')
          const ext = mimeType.includes('pdf') ? '.pdf'
            : mimeType.includes('ogg') ? '.ogg'
            : mimeType.includes('mp4') ? '.mp4'
            : mimeType.includes('webp') ? '.webp'
            : mimeType.includes('png') ? '.png'
            : mediaType === 'image' ? '.jpg'
            : mediaType === 'document' ? '.bin'
            : '.ogg'
          const filename = `wa-${mediaType}-${Date.now()}${ext}`

          const mediaUrl = await uploadMedia(buffer, filename, mimeType)
          if (mediaUrl) {
            const key = sessionKey(from)
            if (key) {
              sessionToJid.set(key, from)
              await axios.post(`${config.apiBaseUrl}${config.webhookPath}`, {
                from: key,
                type: mediaType,
                content: { url: mediaUrl, mimeType },
              }, {
                headers: {
                  'Content-Type': 'application/json',
                  ...(config.statusSecret ? { 'x-baileys-secret': config.statusSecret } : {}),
                },
                timeout: 15000,
              })
              logger.info({ key, mediaType }, 'Mídia encaminhada para API')
            }
          }
        } catch (error: any) {
          logger.error({ error: error?.message, from }, 'Erro ao processar mídia')
        }
      }
    }
  })

  if (outboxInterval) clearInterval(outboxInterval)
  outboxInterval = setInterval(() => { void flushApiOutbox(sock) }, config.pollIntervalMs)
}

// O status expira no Redis (TTL 120s); o heartbeat evita que a tela do admin mostre "desconectado"
const STATUS_HEARTBEAT_MS = 30000
controlInterval = setInterval(() => { void pollControl() }, 2000)
setInterval(() => { void publishStatus(currentStatus.state, currentStatus.qr) }, STATUS_HEARTBEAT_MS)

void startBridge()
