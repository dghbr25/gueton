# Requisitos e regras de negócio

## Escopo do MVP

O MVP deve permitir que um cliente compre produtos da Gueton e que a equipe opere produtos, pedidos, produção e estoque em um painel administrativo.

Integrações com Mercado Livre e Shopee entram após a base transacional estar estável, mas o domínio deve nascer preparado para múltiplos canais.

## Perfis de acesso

### Cliente

- navegar no catálogo;
- personalizar um produto;
- criar e acompanhar pedidos;
- gerenciar endereços e dados pessoais;
- consultar histórico de compras.

### Operador

- consultar produtos, pedidos, clientes e estoque;
- atualizar etapas de produção;
- visualizar arquivos e observações de personalização;
- processar pedidos e sincronizações autorizadas.

### Administrador

- gerenciar usuários e permissões;
- cadastrar produtos e variações;
- alterar configurações comerciais;
- conectar canais;
- publicar e atualizar anúncios;
- consultar auditoria e relatórios.

## Produto e catálogo

- Todo produto ativo deve ter nome, descrição, imagem principal e preço.
- Todo SKU deve ser único no sistema.
- Variações devem possuir identificação própria quando alterarem preço, estoque ou produção.
- Produto personalizado deve informar opções, instruções e prazo de produção.
- As opções de personalização devem ser configuráveis por produto, indicar obrigatoriedade e validar no servidor os acréscimos de preço.
- As escolhas devem ser salvas no item do carrinho e copiadas para o item do pedido para preservar o que foi comprado.
- Produtos indisponíveis não podem ser adicionados a novos pedidos.
- Produtos descontinuados devem permanecer no histórico dos pedidos.

## Personalização e produção

Um pedido personalizado pode passar pelos estados:

```text
Recebido
-> Aguardando informações
-> Arte em análise
-> Aguardando aprovação
-> Em produção
-> Pronto para envio
-> Enviado
-> Entregue
```

- O prazo de produção deve ser calculado e exibido antes da compra.
- Arquivos enviados devem ser associados ao pedido ou item correto.
- A revisão de artes deve registrar status, versão, responsável e data de aprovação.
- A aprovação da arte deve registrar usuário, data e versão aprovada.
- Alterações após aprovação devem gerar nova versão e poderão alterar prazo ou preço.
- O cliente deve receber comunicação quando uma ação dele for necessária.

## Carrinho e pedido

- O carrinho deve persistir para clientes autenticados.
- Quantidade, preço e disponibilidade devem ser revalidados no checkout.
- O preço registrado no pedido não pode mudar por alterações posteriores no catálogo.
- Um pedido deve possuir identificador público e identificador interno.
- O pedido só deve avançar para produção após confirmação de pagamento ou regra comercial explícita.
- Cancelamento e devolução devem preservar o histórico e não apagar o pedido.

## Estoque

- O estoque disponível deve ser calculado a partir de movimentações registradas.
- Reservas de checkout devem expirar.
- Venda confirmada reduz o disponível uma única vez.
- Cancelamento e devolução devem gerar movimentações compensatórias conforme a condição do produto.
- Estoque negativo deve ser bloqueado por padrão e gerar alerta se ocorrer por reconciliação externa.
- Marketplace sem estoque deve ser pausado ou atualizado conforme a regra do canal.

## Canais de venda

- Um produto interno pode possuir zero ou vários anúncios externos.
- Cada anúncio deve guardar canal, identificador externo, SKU relacionado, status e última sincronização.
- Alterações externas devem ser registradas e sinalizadas quando divergirem da política da Gueton.
- Falhas de publicação não podem ser tratadas como sucesso.
- Operações repetidas devem ser seguras e não duplicar anúncios, pedidos ou movimentações.

## Pagamento e envio

- O sistema não deve armazenar dados de cartão.
- O pedido só pode ser marcado como pago a partir de confirmação confiável do gateway.
- Webhooks devem ser autenticados, persistidos e processados de forma idempotente.
- Cotação de frete deve registrar serviço, preço, prazo e endereço usados no checkout.
- Código de rastreamento deve ser associado ao envio e ao pedido.

## Notificações

Eventos relevantes podem gerar e-mail ou notificação:

- pedido criado;
- pagamento aprovado ou recusado;
- necessidade de aprovação de arte;
- pedido em produção;
- pedido enviado;
- pedido entregue;
- falha de sincronização que exige ação.

O envio de notificação não deve bloquear a transação principal.

## Critérios transversais

- Dados pessoais devem ter acesso restrito e finalidade definida.
- Toda ação administrativa relevante deve ter auditoria.
- Erros devem informar ação corretiva sem expor tokens, dados sensíveis ou detalhes internos.
- A interface deve funcionar em telas pequenas e seguir a identidade visual creme, marrom, dourado e azul.

