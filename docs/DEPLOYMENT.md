# Deployment e operações seguras

Este documento descreve o caminho operacional previsto para o Gueton. Ele é uma orientação, não um inventário: não há infraestrutura, contas, banco de produção, domínio ou deploy configurados por esta documentação.

## Modelo de ambientes

| Ambiente | Uso | Dados e acesso |
|---|---|---|
| Local | Desenvolvimento e testes rápidos | Dados sintéticos; `.env.local` não versionado; serviços locais ou sandbox. |
| Staging | Validar build, migrations e integrações antes da publicação | Projeto/banco isolados de produção, dados não reais e credenciais de menor privilégio. |
| Production | Tráfego real | Banco gerenciado, acesso mínimo, backups verificados, observabilidade e aprovação de release. |

Cada ambiente deve ter URL, projeto, banco, logs e secrets separados. Nunca copie dados pessoais de produção para staging sem anonimização e aprovação.

## Pré-requisitos e configuração

- Fixar a versão suportada de Node.js e usar `npm ci` a partir do `package-lock.json`.
- Manter somente nomes e exemplos em `.env.example`; secrets ficam no secret manager do provedor ou no ambiente local.
- Variáveis `NEXT_PUBLIC_*` são públicas e nunca devem conter credenciais. `DATABASE_URL` e tokens de provedores são server-only.
- Conceder ao app apenas o acesso necessário. Não imprimir URLs de banco, tokens, cookies, payloads de pagamento ou dados pessoais nos logs.

## Fluxo de CI e release

O workflow `.github/workflows/ci.yml` executa em pull requests e em `main`: `npm ci`, lint, typecheck, testes e build. Não usa secrets, banco ou serviços externos. Branch protection deve exigir CI verde e revisão antes de merge; configurar isso no GitHub é uma ação administrativa ainda pendente.

Um release deve ser rastreável a um commit aprovado. Antes de publicar: revisar mudanças, validar variáveis no ambiente alvo, executar migrations compatíveis, conferir health check e registrar plano de rollback. Não incluir secrets em artefatos ou logs.

## Deploy em alto nível

### Vercel

Criar projetos separados (ou ambientes claramente isolados) para staging e produção, conectar ao repositório e configurar as variáveis no painel/secret store da Vercel, com escopo correto (Preview/Production). Usar PostgreSQL gerenciado compatível com Prisma, limitar origens e revisar domínio, TLS e logs. O deploy só deve promover uma build que passou no CI; não presumir que a conexão de banco ou domínio já exista.

### AWS

Uma futura implantação pode usar um serviço gerenciado de execução (por exemplo, ECS/Fargate ou outra opção aprovada), um registry privado e PostgreSQL gerenciado (RDS/Aurora). Armazenar secrets em Secrets Manager/SSM, usar IAM de menor privilégio, rede privada para o banco, TLS, security groups restritos e logs centralizados. Definir DNS, certificados, autoscaling e health checks antes de produção; nenhum desses recursos é criado por este repositório.

## Banco e migrations

Usar um banco PostgreSQL gerenciado por ambiente, com backups automáticos e criptografia oferecidos pelo provedor. Para mudanças de schema, revisar migration em PR, testar em staging com backup disponível e executar no release com `prisma migrate deploy`; nunca usar `prisma db push` em produção. Garantir compatibilidade backward/forward quando houver versões concorrentes e separar credencial de migration (mais privilegiada) da credencial runtime. Este repositório atualmente não contém migrations nem conexão configurada.

## Backups e recuperação

Definir RPO/RTO com os responsáveis antes de produção. Habilitar backup automático e point-in-time recovery no provedor, retenção e cópia em região/conta apropriada conforme risco. Testar restauração periodicamente em ambiente isolado, registrar duração e validar integridade; backup não testado não é evidência de recuperação. Não versionar dumps.

## Monitoramento e alertas

Instrumentar, sem dados sensíveis: disponibilidade/latência HTTP, taxa de 4xx/5xx, erros de build/runtime, saturação do banco, conexões, latência de queries, falhas de migration e filas/webhooks quando existirem. Criar alertas com limiares e janela que evitem ruído, roteados para um canal on-call. Definir dashboard, responsável, severidade e runbook; a implementação do app ainda não fornece um backend de métricas.

## Rollback

1. Pausar a promoção e preservar o commit, logs e horário do incidente.
2. Reverter para a última versão conhecida saudável pelo mecanismo do provedor.
3. Não reverter migrations destrutivamente: preferir migration corretiva compatível e restaurar backup somente após avaliação.
4. Verificar health check, erros, transações críticas e integridade do banco; comunicar o resultado.
5. Abrir follow-up com causa, impacto e ação preventiva.

## Incidentes e segurança

Detectar, classificar (disponibilidade, dados, segurança ou integração), designar comandante e registrar uma linha do tempo. Conter sem apagar evidências; revogar/rotacionar imediatamente credenciais expostas, preservar logs e avaliar notificações legais. Não discutir dados pessoais em canais públicos. Após recuperação, fazer postmortem sem culpabilização, com causa-raiz, impacto, ações, dono e prazo. Em suspeita de segredo no Git, revogar primeiro e depois remover do histórico conforme o procedimento do provedor.

## Critérios de prontidão para produção

- CI verde (install, lint, typecheck, testes e build) e revisão aprovada.
- URL, TLS, DNS, health check e rollback ensaiados.
- Secrets separados, rotacionáveis e de menor privilégio; nenhum secret no Git.
- Banco gerenciado, migration testada e backup/PITR com restauração comprovada.
- Logs sem segredos, dashboard e alertas testados, on-call e runbooks definidos.
- RPO/RTO, privacidade, retenção e plano de incidentes aprovados.
- Smoke test pós-deploy e critério explícito de abortar promoção.

Até que esses itens sejam comprovados, o sistema deve permanecer em staging. Esta issue não executa deploy, cria credenciais ou afirma que qualquer infraestrutura existe.
