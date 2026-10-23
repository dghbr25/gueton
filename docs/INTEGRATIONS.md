# Integrações de pagamento e frete

A camada de domínio em `lib/commerce/` define contratos tipados, sem chamadas HTTP:

- `payment.ts`: `PaymentGateway`, estados, requisições/respostas e valores em centavos.
- `shipping.ts`: `ShippingProvider`, endereço, pedido de cotação e resposta.
- `config.ts`: valida apenas a presença de provedor e credencial, sem expor valores.

`UnconfiguredPaymentGateway` e `UnconfiguredShippingProvider` são adaptadores seguros de placeholder. Eles retornam erro operacional explícito e nunca inventam aprovação, cotação ou conclusão de checkout. Não há webhooks nesta etapa.

## Configuração

Defina no ambiente de execução (nunca no Git):

```env
PAYMENT_GATEWAY_PROVIDER=nome-do-provedor
PAYMENT_GATEWAY_API_KEY=segredo-fornecido-pelo-provedor
SHIPPING_PROVIDER=nome-do-provedor
SHIPPING_PROVIDER_API_KEY=segredo-fornecido-pelo-provedor
```

`validateIntegrationConfig()` pode ser usada no startup/health check para verificar presença. Ela retorna somente booleanos. Enquanto as variáveis não estiverem configuradas, o checkout deve permanecer demonstrativo e sem conclusão.
