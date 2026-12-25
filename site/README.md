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

## Publicar na Vercel

1. Na Vercel, importe o repositório e defina **Root Directory = `site`**. O framework (Next.js) é detectado sozinho.
2. Em **Storage**, crie um banco **Neon** (Postgres) e ligue ao projeto: a Vercel cria a variável `DATABASE_URL`.
3. Em **Environment Variables**, acrescente `ADMIN_EMAILS` e, se quiser o chat, `CHAT_BASE_URL`, `CHAT_MODEL` e `CHAT_API_KEY`.
4. Opcional: `GOOGLE_CLIENT_ID` e `GOOGLE_CLIENT_SECRET` para entrar com o Google, e `RESEND_API_KEY` e `MAIL_FROM` para o
   "Esqueci a senha" (veja `.env.example`).
5. Faça o deploy. O build roda `npm run vercel-build`, que aplica as migrações, carrega o conteúdo de `data/content` e só então gera as páginas.

O seed só insere registros novos (pelo id): mudanças em registros que já estão no banco não são reaplicadas. Por isso, publique o conteúdo
que já está pronto antes do primeiro deploy; depois, as correções de conteúdo passam pelo editor do site.
A exceção é o passo a passo das katas: `data/content/kata-superseded.json` guarda a impressão digital das versões já publicadas, e uma
sequência igual a uma delas é trocada pela nova. Kata editada no site ou já revisada não é tocada.

## Chat "Pergunte ao Karatepedia"

O chat acha os trechos do site ligados à pergunta e pede a um modelo de linguagem uma resposta que use só esses trechos, citando cada um como [1], [2]…
Serve qualquer API de chat no formato da OpenAI (Gemini, Groq, OpenRouter, Ollama). Configure em `.env.local` (veja `.env.example`) ou nas variáveis de ambiente da Vercel:

```bash
CHAT_BASE_URL=https://generativelanguage.googleapis.com/v1beta/openai
CHAT_MODEL=nome-do-modelo   # o nome exato está na documentação do provedor
CHAT_API_KEY=sua-chave
```

A chave nunca vai para o repositório. Sem essas variáveis, ou se o provedor falhar, o chat responde listando os trechos encontrados.
Cada visita pode fazer 20 perguntas, e o servidor limita 30 por hora por endereço.

## Comandos

```bash
npm run dev        # desenvolvimento
npm test           # testes (domínio, casos de uso e integridade do conteúdo)
npm run lint       # ESLint, com a regra das camadas
npm run typecheck  # TypeScript
npm run build      # build de produção
npm run db:generate  # nova migração depois de mudar o schema
```
