# Observabilidade de sincronização

A camada em `lib/sync/` fornece contratos tipados e uma máquina de estados para instrumentar futuras filas, sem executar jobs, chamadas de provedor ou workers reais. Ela não declara sincronização concluída: `completeJob` só deve ser chamado pelo adaptador que recebeu uma resposta real.

## Contratos e fluxo

- `SyncJob`, `WebhookEvent`, `SyncAttempt` e `Divergence` registram contexto mínimo e não armazenam segredos.
- Estados de job: `queued -> running -> succeeded|failed|dead_letter`; `failed -> queued|dead_letter`. Transições inválidas lançam erro.
- `makeIdempotencyKey` cria uma chave determinística por provedor, direção, entidade, recurso e operação. Uma implementação persistente deve impor índice único; o adaptador em memória apenas demonstra deduplicação.
- `retryDelay` aplica backoff exponencial limitado. `RetryPolicy.maxAttempts` move falhas não reprocessáveis ou excedentes para `dead_letter`.
- `sanitizeError` remove credenciais comuns (Bearer, tokens, secrets, passwords, API keys) e limita mensagens. Erros completos nunca devem ser registrados.

`InMemorySyncStore` é **somente adaptador demonstrativo**, não adequado para produção (perde dados ao reiniciar e não coordena instâncias). `SyncStore` é a interface para uma futura implementação Prisma/fila. Não há migration, conexão de banco ou job automático nesta issue.

## Operação segura

1. Registre o webhook antes de processá-lo e deduplicate por `idempotencyKey`.
2. Registre o job, chame `startJob`, e somente após resposta confirmada chame `completeJob`; caso contrário use `failJob`.
3. Reprocesse apenas jobs `failed`, respeitando `nextAttemptAt`; não reprocese `dead_letter` sem uma decisão operacional explícita.
4. Inspecione divergências para reconciliação manual. Nunca coloque payloads integrais, tokens ou dados pessoais em logs.

Exemplo (instrumentação local/testes):

```ts
const observer = new SyncObservability();
const job = observer.registerJob({ provider: "example", direction: "outbound", entity: "stock", entityId: "sku-1", idempotencyKey: makeIdempotencyKey("example", "outbound", "stock", "sku-1") });
observer.startJob(job.id);
// O adaptador real decide entre completeJob(job.id) e failJob(job.id, error).
```
