"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";

type Status = { state: string; qr: string | null; updatedAt: string; configured: boolean; publicNumber: string | null };

export default function WhatsAppIntegrationPage() {
  const [status, setStatus] = useState<Status | null>(null);
  const [qrImage, setQrImage] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const load = () => {
    const token = window.localStorage.getItem("gueton-session-token");
    fetch("/api/admin/integrations/whatsapp", { headers: { Authorization: `Bearer ${token}` } })
      .then((response) => response.ok ? response.json() : null)
      .then(async (body) => {
        if (!body?.data) return;
        setStatus(body.data);
        setQrImage(body.data.qr ? await QRCode.toDataURL(body.data.qr, { width: 280, margin: 2 }) : null);
      })
      .catch(() => setStatus(null));
  };
  useEffect(() => { load(); const id = window.setInterval(load, 5000); return () => window.clearInterval(id); }, []);
  async function restart() {
    const token = window.localStorage.getItem("gueton-session-token");
    const response = await fetch("/api/admin/integrations/whatsapp/control", { method: "POST", headers: { Authorization: `Bearer ${token}` } });
    setMessage(response.ok ? "Comando enviado. Aguarde o novo QR Code." : "Não foi possível comandar o bot.");
    load();
  }
  return <section><header className="mb-7"><p className="mb-2 text-xs font-bold uppercase tracking-[.2em] text-[var(--gold)]">Integrações</p><h1 className="text-3xl font-bold">WhatsApp</h1><p className="mt-2 text-[var(--brown-soft)]">Valide o atendimento da Gueton antes de ampliar a operação.</p></header>
    <div className="grid gap-6 lg:grid-cols-2"><div className="rounded-xl bg-white p-5 shadow-sm"><h2 className="text-lg font-bold">Conexão</h2>{!status ? <p className="mt-4">Verificando configuração...</p> : <><p className="mt-4">Estado: <strong>{status.state}</strong></p><p className="mt-2 text-sm text-[var(--brown-soft)]">{status.configured ? "Segredo do bridge configurado." : "Configure BAILEYS_STATUS_SECRET no servidor."}</p>{qrImage && <div className="mt-4 inline-flex rounded-xl bg-white p-3 shadow-inner"><img src={qrImage} alt="QR Code para conectar o WhatsApp" width={280} height={280} /></div>}<button onClick={restart} className="mt-5 rounded-lg bg-[#2c3e50] px-4 py-2 text-sm font-bold text-white">Gerar novo QR Code</button>{message && <p className="mt-3 text-sm">{message}</p>}</>}</div>
      <div className="rounded-xl bg-white p-5 shadow-sm"><h2 className="text-lg font-bold">Fluxo de validação</h2><ol className="mt-3 list-decimal space-y-2 pl-5 text-sm"><li>Conecte o número pelo QR Code.</li><li>Envie “oi” para receber o menu.</li><li>Teste catálogo, pedido e atendente.</li><li>Registre as dúvidas mais comuns antes de automatizar decisões.</li></ol>{status?.publicNumber && <p className="mt-5 text-sm">Número público: {status.publicNumber}</p>}</div></div></section>;
}
