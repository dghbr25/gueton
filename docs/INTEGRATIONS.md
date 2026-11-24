# Contrato OpenAPI

O contrato interno de sincronização está em [`openapi.yaml`](./openapi.yaml). Ele
define requests, responses, autenticação administrativa e idempotência para os
canais Mercado Livre e Shopee. As rotas só devem ser expostas depois de autenticação,
persistência e deduplicação duráveis.

# Integra��o Mercado Livre

A funda��o em `lib/commerce/mercadolivre/` � deliberadamente incremental e **n�o faz chamadas reais por padr�o**. `createMercadoLivreClient()` devolve `UnconfiguredMercadoLivreClient` quando `ML_ACCESS_TOKEN` n�o est� presente; esse adaptador lan�a `NOT_CONFIGURED` e nunca inventa sucesso.

## Escopo atual

- Configura��o OAuth tipada, validada por presen�a e sem retornar/logar segredos.
- Contratos para an�ncios, categorias/atributos, estoque, pedidos, envios, notifica��es e chaves de idempot�ncia.
- Adaptador HTTP opt-in para criar an�ncio e consultar estoque, pedido e envio.
- Mapeamento expl�cito de falhas de autentica��o, autoriza��o, limite, valida��o, aus�ncia, rede e provedor.
- Parser de payload de notifica��o, sem endpoint ou webhook falso. A aplica��o deve validar assinatura/origem e persistir eventos antes de process�-los.

## Credenciais e OAuth

Configure somente no ambiente seguro do servidor (nunca no Git):

```env
ML_CLIENT_ID=...
ML_CLIENT_SECRET=...
ML_REDIRECT_URI=https://seu-dominio.example/api/integrations/mercadolivre/callback
ML_ACCESS_TOKEN=...       # opcional durante o bootstrap; necess�rio para chamadas
ML_REFRESH_TOKEN=...      # opcional; rota��o deve ser implementada depois
ML_USER_ID=...            # opcional
```

`validateMercadoLivreConfig()` retorna apenas `configured` e `missing`. O fluxo futuro deve redirecionar o vendedor para a autoriza��o Mercado Livre, trocar o `code` no callback server-side, armazenar tokens cifrados e renovar antes da expira��o. Tokens n�o devem ir para cliente, logs ou respostas.

## Limites, seguran�a e pr�ximos passos

Respeite limites/rate limits documentados pelo Mercado Livre e trate `RATE_LIMITED` com backoff. O header `X-Idempotency-Key` � aceito ao criar an�ncio, mas a chave deve ser persistida e deduplicada no dom�nio para garantir idempot�ncia real. Implementar, em etapas separadas: OAuth/token store, fila de sincroniza��o, mapeamento de categorias/atributos por conta, reconcilia��o de estoque/pedidos, endpoint autenticado de webhook e observabilidade redigida.

Esta funda��o n�o altera checkout, n�o publica produtos e n�o declara opera��o conclu�da sem resposta real do provedor.

# Shopee Open Platform

A funda��o tipada em `lib/commerce/shopee/` � opt-in: sem credenciais, `createShopeeClient()` retorna um cliente que falha explicitamente com `NOT_CONFIGURED` e n�o faz chamadas. N�o publica produtos por padr�o, n�o altera checkout e n�o inventa sucesso.

## Credenciais e conex�o

No ambiente seguro do servidor, configure `SHOPEE_PARTNER_ID`, `SHOPEE_PARTNER_KEY`, `SHOPEE_SHOP_ID` e `SHOPEE_ACCESS_TOKEN` (e opcionalmente `SHOPEE_REDIRECT_URI`). Nunca registre ou envie esses valores ao cliente. O fluxo de conex�o futuro deve usar autoriza��o oficial, callback server-side, armazenamento cifrado e rota��o de token.

A assinatura segue o padr�o Open Platform: HMAC-SHA256 com `partner_key` sobre `partner_id + path + timestamp + access_token + shop_id`; a requisi��o inclui os par�metros assinados. O cliente HTTP s� � criado quando todas as credenciais existem.

## Escopo e limites

H� contratos para produtos/an�ncios, varia��es, estoque, pedidos, envios, notifica��es e idempot�ncia. Erros distinguem autentica��o, autoriza��o, valida��o, aus�ncia, rede, provedor e `429` (com `retryAfter` quando fornecido). A chave de idempot�ncia � aceita pela API local, mas deduplica��o dur�vel ainda requer persist�ncia no dom�nio. `parseShopeeWebhook` apenas valida o formato; n�o h� endpoint falso: produ��o deve validar origem/assinatura conforme o produto Shopee, persistir e deduplicar o evento.

## Pr�ximos passos

Implementar OAuth/token store cifrado, fila com backoff e limites documentados por endpoint, reconcilia��o de estoque/pedidos, mapeamento de categorias, endpoint autenticado de notifica��es e testes com fixtures. A integra��o n�o declara sucesso sem resposta real do provedor.
## TikTok

## Pagamentos

O endpoint `POST /api/payments` exige `Idempotency-Key` e autenticação do cliente.
Configure `PAYMENT_GATEWAY_PROVIDER` e `PAYMENT_GATEWAY_API_KEY` somente no servidor;
sem ambos responde `503` com `NOT_CONFIGURED`, sem simular pagamento. O adaptador cria
apenas um intento `pending`; a confirmação vem exclusivamente do webhook.
Configure `PAYMENT_WEBHOOK_SECRET` para autenticar `POST /api/payments/webhook` com
`X-Payment-Signature: sha256=<HMAC-SHA256 do corpo bruto>`. Eventos são deduplicados
por `event.id` e atualizam Payment/Order na mesma transação. Nunca envie ou armazene
dados brutos de cartão; use tokenização do provedor.

As páginas TikTok GO consultadas neste projeto descrevem o **TikTok GO Dining SaaS**,
voltado a estabelecimentos de alimentação, outlets, vouchers e resgate. Essa API não
é um substituto para a API de Seller/Commerce do TikTok Shop e não deve ser usada para
publicar os produtos personalizados da Gueton.

Também não confundimos as seguintes superfícies:

- Research API: consulta dados de pesquisa, incluindo informações de lojas;
- Content Publishing: publica vídeos ou rascunhos no TikTok;
- Mini Games: experiências de jogos;
- TikTok GO Dining: operação de restaurantes e vouchers.

A integração de produtos físicos só deve ser implementada quando a documentação oficial
da API Seller/Commerce do TikTok Shop estiver identificada. Nesse momento, o conector
deverá seguir os mesmos contratos de requests/responses, idempotência, tratamento de
limites e testes sandbox dos demais canais. Não há credenciais TikTok no `.env.example`
até que essa superfície seja confirmada.
