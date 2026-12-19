# Karatepedia (Next.js)

Nova versão do Karatepedia, feita para publicar na Vercel: Next.js 16 (App Router, Cache Components), TypeScript, Tailwind CSS 4, shadcn/ui e Postgres com Drizzle.

## Arquitetura (Clean Architecture)

```
src/
  domain/          entidades e regras puras (sem framework)
  application/     casos de uso e portas (interfaces dos repositórios)
  infrastructure/  Drizzle/Postgres: implementa as portas
  composition/     raiz de composição: liga implementações às portas
  lib/             apresentação: leituras cacheadas, textos, navegação
  components/      UI (shadcn/ui em components/ui)
  app/             rotas do Next.js
```

A regra de dependência é verificada pelo ESLint (`npm run lint`): o domínio não importa nada de fora,
a aplicação só depende do domínio, e a apresentação nunca chama a infraestrutura direto.

## Dados

- O conteúdo vive em `data/content/*.json` (versionado). Ele veio do banco da versão .NET (`scripts/export-sqlite.py`).
- **Sem `DATABASE_URL`** (desenvolvimento): o app sobe um Postgres em memória (PGlite) e carrega o conteúdo. Nada a instalar.
- **Com `DATABASE_URL`** (Vercel + Neon, ou Postgres local): conecta ao banco real. Para preparar o banco uma vez:

```bash
DATABASE_URL=postgres://... npm run db:setup
```

O seed só insere o que falta, sem sobrescrever o que foi editado no banco.

## Comandos

```bash
npm run dev        # desenvolvimento
npm test           # testes (domínio, casos de uso e integridade do conteúdo)
npm run lint       # ESLint, com a regra das camadas
npm run typecheck  # TypeScript
npm run build      # build de produção
npm run db:generate  # nova migração depois de mudar o schema
```
