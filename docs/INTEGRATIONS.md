# Integração Mercado Livre

A fundação em `lib/commerce/mercadolivre/` é deliberadamente incremental e **não faz chamadas reais por padrão**. `createMercadoLivreClient()` devolve `UnconfiguredMercadoLivreClient` quando `ML_ACCESS_TOKEN` não está presente; esse adaptador lança `NOT_CONFIGURED` e nunca inventa sucesso.

## Escopo atual

- Configuração OAuth tipada, validada por presença e sem retornar/logar segredos.
- Contratos para anúncios, categorias/atributos, estoque, pedidos, envios, notificações e chaves de idempotência.
- Adaptador HTTP opt-in para criar anúncio e consultar estoque, pedido e envio.
- Mapeamento explícito de falhas de autenticação, autorização, limite, validação, ausência, rede e provedor.
- Parser de payload de notificação, sem endpoint ou webhook falso. A aplicação deve validar assinatura/origem e persistir eventos antes de processá-los.

## Credenciais e OAuth

Configure somente no ambiente seguro do servidor (nunca no Git):

```env
ML_CLIENT_ID=...
ML_CLIENT_SECRET=...
ML_REDIRECT_URI=https://seu-dominio.example/api/integrations/mercadolivre/callback
ML_ACCESS_TOKEN=...       # opcional durante o bootstrap; necessário para chamadas
ML_REFRESH_TOKEN=...      # opcional; rotação deve ser implementada depois
ML_USER_ID=...            # opcional
```

`validateMercadoLivreConfig()` retorna apenas `configured` e `missing`. O fluxo futuro deve redirecionar o vendedor para a autorização Mercado Livre, trocar o `code` no callback server-side, armazenar tokens cifrados e renovar antes da expiração. Tokens não devem ir para cliente, logs ou respostas.

## Limites, segurança e próximos passos

Respeite limites/rate limits documentados pelo Mercado Livre e trate `RATE_LIMITED` com backoff. O header `X-Idempotency-Key` é aceito ao criar anúncio, mas a chave deve ser persistida e deduplicada no domínio para garantir idempotência real. Implementar, em etapas separadas: OAuth/token store, fila de sincronização, mapeamento de categorias/atributos por conta, reconciliação de estoque/pedidos, endpoint autenticado de webhook e observabilidade redigida.

Esta fundação não altera checkout, não publica produtos e não declara operação concluída sem resposta real do provedor.
