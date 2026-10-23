# Arquitetura da plataforma Gueton

## Objetivo

Construir uma plataforma de comércio para a Gueton Personalizados, com loja própria e operação centralizada dos canais Mercado Livre e Shopee.

O sistema deve manter o domínio da Gueton independente dos formatos específicos de cada marketplace. Produtos, estoque e pedidos internos serão a fonte de verdade da operação; os conectores traduzirão esses dados para cada canal.

## Princípios

- Mobile-first e acessibilidade como requisitos de produto.
- TypeScript e contratos validados nas fronteiras do sistema.
- PostgreSQL para dados transacionais e relacionais.
- Integrações assíncronas, idempotentes e observáveis.
- Nenhum segredo armazenado no código ou no banco sem proteção adequada.
- Erros de integração visíveis, com histórico e reprocessamento seguro.
- Produtos personalizados tratados como fluxo de produção, não apenas como estoque.

## Contextos principais

### Loja

Home, catálogo, produto, personalização, carrinho, checkout, conta do cliente e acompanhamento do pedido.

### Operação

Produtos, SKUs, variações, estoque, artes, produção, pedidos, clientes, pagamentos e envios.

### Marketplaces

Contas de canal, anúncios, categorias, atributos, preços, estoque, pedidos, envios e webhooks do Mercado Livre e da Shopee.

### Administração

Dashboard, permissões, auditoria, sincronizações, erros e configurações.

## Componentes propostos

```text
Cliente/Admin
      |
      v
Aplicação web (Next.js + TypeScript)
      |
      +-- Domínio de comércio
      +-- Autenticação e autorização
      +-- API interna
      +-- Jobs e filas
      +-- Webhooks
      |
      +-- PostgreSQL
      +-- Armazenamento de imagens e artes
      +-- Mercado Pago
      +-- Melhor Envio/Correios
      +-- Mercado Livre
      +-- Shopee
```

O uso de GraphQL não é obrigatório no MVP. A primeira versão deve ter uma API interna clara e consistente; GraphQL será avaliado quando houver mais de um consumidor relevante ou necessidade comprovada.

## Modelo conceitual

```text
Product
  └── ProductVariant / SKU
        └── Inventory

Product
  └── ChannelListing
        ├── Mercado Livre item
        └── Shopee item

Customer
  └── Order
        ├── OrderItem
        ├── Payment
        └── Shipment

Order
  └── ProductionWorkflow

ChannelAccount
  └── SyncJob / WebhookEvent
```

### Separações obrigatórias

- Produto interno não é o mesmo que anúncio.
- Pedido interno não é o mesmo que pedido recebido de um canal.
- Estoque disponível não deve ser alterado sem registrar a origem da operação.
- Tokens de marketplace não devem ser expostos ao navegador.

## Integrações

Cada integração deverá implementar um contrato comum para:

- autenticação e renovação de credenciais;
- leitura e publicação de anúncios;
- atualização de preço e estoque;
- importação de pedidos;
- atualização de status quando permitido;
- recebimento e validação de webhooks;
- mapeamento de erros;
- limitação de requisições e retentativas.

Operações de escrita precisam de idempotência. Um retry não pode criar um segundo anúncio, duplicar pedido ou baixar estoque duas vezes.

## Fluxo de sincronização

```text
Evento ou ação administrativa
  -> validação
  -> criação de job idempotente
  -> execução pelo conector
  -> persistência do resultado
  -> atualização do domínio
  -> auditoria e notificação de erro, se necessário
```

Jobs devem possuir status, tentativas, timestamps, identificador externo e mensagem de erro sanitizada.

## Ambientes

- `local`: desenvolvimento individual, dados e credenciais de teste.
- `staging`: validação integrada, contas sandbox quando disponíveis.
- `production`: dados reais, secrets gerenciados e acesso restrito.

Não é permitido usar dados ou tokens de produção em desenvolvimento local.

## Decisões ainda pendentes

- Provedor de autenticação.
- Provedor de armazenamento de arquivos.
- Serviço de filas e jobs.
- Provedor definitivo de deploy do backend e workers.
- Estratégia de notificações push.
- Regras fiscais e emissão de documentos.

