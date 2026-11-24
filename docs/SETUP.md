# Fundação do repositório e ambientes

## Objetivo

Este documento define o padrão inicial para desenvolvimento, revisão e execução do projeto Gueton. Ele será atualizado junto com a implementação da issue #3.

## Estrutura planejada

```text
.
├── docs/
├── src/
├── tests/
├── .env.example
├── package.json
├── README.md
└── ...
```

Os nomes finais de diretórios podem ser ajustados na implementação da fundação, mas a documentação deve continuar apontando para uma única fonte de verdade.

## Variáveis de ambiente

Segredos devem existir apenas no ambiente local ou no gerenciador de secrets do ambiente correspondente. O arquivo `.env.example` conterá nomes e descrições, nunca valores reais.

Categorias previstas:

- aplicação e URL pública;
- banco de dados;
- sessão e autenticação;
- armazenamento de imagens e artes;
- Mercado Pago;
- Melhor Envio/Correios;
- Mercado Livre;
- Shopee;
- e-mail e notificações.

### Persistência e contratos HTTP

O banco local é PostgreSQL e o schema versionado está em `prisma/schema.prisma`.
Configure `DATABASE_URL` no ambiente (nunca no Git) e aplique as migrations antes
de usar autenticação, carrinho, checkout ou sincronização:

```bash
npm run db:up
npm run db:generate
npx prisma migrate deploy
```

Para o ambiente local, o repositório fornece PostgreSQL 16 via Docker Compose.
Os dados ficam no volume nomeado `gueton-postgres-data` e sobrevivem à
reinicialização do container:

```bash
cp .env.example .env.local
npm run db:up
npm run db:status
npm run db:generate
npx prisma migrate deploy
```

Para parar o banco sem apagar os dados:

```bash
npm run db:down
```

Para apagar também o volume local e recriar o banco do zero:

```bash
npm run db:reset
```

O Compose usa apenas credenciais de desenvolvimento (`gueton`/`gueton_local`).
Nunca reutilize essas credenciais em staging ou produção.

As rotas server-side usam envelopes `{ data, requestId }` para sucesso e
`{ error: { code, message, requestId } }` para falhas. Operações de escrita exigem
`Idempotency-Key`; o contrato completo está em [openapi.yaml](./openapi.yaml).

## Regras de Git

- Branch padrão: `main`.
- Desenvolvimento deve ocorrer em branches curtas e focadas.
- Commits devem descrever uma mudança coesa.
- Pull requests devem incluir validação executada e impacto operacional.
- Segredos, dumps de banco, arquivos de arte e credenciais nunca entram no repositório.

## Qualidade mínima

Antes de abrir um pull request:

1. executar lint;
2. executar type-check;
3. executar testes relevantes;
4. verificar variáveis de ambiente;
5. revisar impacto em estoque, pagamento e integrações;
6. atualizar documentação diretamente relacionada.

## Ambientes

### Local

Usado para desenvolvimento. Deve usar banco e credenciais próprios, sem dados reais.

### Staging

Usado para testar fluxos completos, integrações e migrações antes da produção.

### Produção

Usado por clientes e operação. Deve possuir backups, monitoramento, controle de acesso e procedimento de rollback.

## Segurança operacional

- Nunca registrar tokens ou dados completos de pagamento nos logs.
- Validar assinatura e origem de webhooks.
- Aplicar autorização no servidor, não apenas ocultando opções na interface.
- Validar uploads por tipo, tamanho e conteúdo.
- Limitar tentativas de autenticação e operações sensíveis.
- Rotacionar credenciais comprometidas imediatamente.

## Próximas decisões de implementação

- escolher versão suportada do Node.js;
- definir gerenciador de pacotes;
- escolher ORM e estratégia de migrations;
- escolher provedor de autenticação;
- configurar CI;
- definir política de branches e revisão;
- configurar armazenamento e workers.


## Pagamento e frete

Consulte [INTEGRATIONS.md](./INTEGRATIONS.md). As vari�veis de provedores s�o opcionais e devem ser configuradas apenas no ambiente, nunca commitadas.

## Testes automatizados (issue #12)

`npm test` executa Jest em `tests/` com configura��o `jest.config.js`; n�o depende de PostgreSQL, APIs ou vari�veis secretas. A cobertura � de comportamento, n�o de mera presen�a: configura��o exige provedor e credencial, clientes sem configura��o falham com c�digo expl�cito, sincroniza��o redige segredos, deduplica chaves e calcula backoff, e o cat�logo valida pre�o/formata��o.

Cypress n�o foi instalado porque este reposit�rio n�o possui servidor externo permanente nem fluxo E2E isolado configurado. `npm run e2e` informa essa limita��o e retorna sucesso apenas como comando documental; portanto n�o deve ser apresentado como teste executado. O cen�rio manual recomendado �: `npm run dev` ? `/catalogo` ? abrir `/carrinho` ? �Simular item no carrinho� ? verificar total e navega��o para checkout.

## Deploy e operação

O guia operacional completo está em [`DEPLOYMENT.md`](./DEPLOYMENT.md). Ele complementa este setup com o fluxo de CI, separação de ambientes, secrets, migrations, backups, monitoramento, incidentes e rollback. Não há credenciais ou infraestrutura provisionada.

Para reproduzir o CI localmente:

```bash
npm ci
npm run lint
npm run typecheck
npm test
npm run build
```
