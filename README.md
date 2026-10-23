# Gueton

Fundação mínima do projeto web Gueton, criada com Next.js, TypeScript, App Router, Tailwind CSS e ESLint. Esta etapa configura apenas a base técnica; não há loja, autenticação ou integrações implementadas.

## Requisitos

- Node.js compatível com a versão instalada no projeto (Node 22+ recomendado)
- npm

## Setup local

```bash
npm install
Copy-Item .env.example .env.local # PowerShell
# cp .env.example .env.local     # macOS/Linux
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000) no navegador.

## Scripts

- `npm run dev` — inicia o servidor de desenvolvimento.
- `npm run lint` — executa o ESLint.
- `npm run typecheck` — verifica os tipos TypeScript sem emitir arquivos.
- `npm run build` — gera a build de produção.
- `npm run start` — inicia a aplicação após a build.

## Documentação

Os documentos de referência existentes foram preservados em [`docs/`](./docs/):

- [`ARCHITECTURE.md`](./docs/ARCHITECTURE.md) — visão e decisões de arquitetura.
- [`REQUIREMENTS.md`](./docs/REQUIREMENTS.md) — requisitos e regras de negócio.
- [`SETUP.md`](./docs/SETUP.md) — convenções de ambientes e operação.

Consulte esses documentos antes de implementar as próximas etapas.

### Banco de dados (Prisma/PostgreSQL)

O domínio transacional está definido em [`prisma/schema.prisma`](./prisma/schema.prisma). Ainda não há migrações nem conexão com um banco nesta etapa.

- `DATABASE_URL` é obrigatório para operações do Prisma (por exemplo, `postgresql://usuario:senha@localhost:5432/gueton`).
- `npm run db:generate` — gera o Prisma Client.
- `npm run db:validate` — valida o schema sem criar migração.

Configure `DATABASE_URL` no ambiente local antes de executar comandos de banco; não coloque credenciais no repositório.

## Loja demonstrativa

O MVP inclui as rotas /catalogo, /produto/[slug], /carrinho e /checkout, com catálogo local tipado. O carrinho e o checkout são apenas demonstração: não há persistência, pagamento ou pedido real.

### Pagamento e frete

Os contratos tipados e a configuração segura das integrações estão em [docs/INTEGRATIONS.md](./docs/INTEGRATIONS.md). Não existem chamadas externas, webhooks ou pagamentos reais nesta etapa.

## Testes e qualidade

A suíte unitária/integração leve usa Jest e roda sem banco, credenciais ou serviços externos:

```bash
npm test
npm run lint
npm run typecheck
npm run build
```

Os testes cobrem configuração de pagamento/frete, falhas explícitas de clientes Mercado Livre/Shopee sem credenciais, sanitização, idempotência e retry da sincronização e regras do catálogo. O Jest usa `--runInBand` para resultados determinísticos.

Não adicionamos Cypress ao bundle neste estágio: E2E exigiria instalar e manter um navegador/servidor Next. `npm run e2e` é deliberadamente informativo e não mascara execução ausente. Para uma validação manual equivalente, rode `npm run dev`, abra `/catalogo`, `/carrinho`, clique em “Simular item no carrinho” e confirme o total e o link para checkout. Isso não substitui uma execução E2E automatizada.

## Operação e deploy

Consulte [`docs/DEPLOYMENT.md`](./docs/DEPLOYMENT.md) para ambientes local/staging/produção, secrets, CI, banco, migrations, backups, observabilidade, rollback e prontidão. O documento é prescritivo: nenhum deploy ou recurso de infraestrutura é criado pelo repositório.
## WhatsApp opcional
O botão flutuante só aparece quando `NEXT_PUBLIC_WHATSAPP_NUMBER` estiver configurado. Use o número em formato internacional, apenas dígitos e sem `+`, espaços ou símbolos (ex.: `5511999999999`). A mensagem opcional fica em `NEXT_PUBLIC_WHATSAPP_MESSAGE`. O contato abre `https://wa.me/<numero>`; nenhum número é embutido no código.

A home, newsletter, cupom e avaliações são demonstrativos: não há cadastro, pagamento ou avaliações reais processados.
