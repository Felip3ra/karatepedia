# Karatepedia 空手道百科

A enciclopédia do karatê: katas movimento a movimento, técnicas, kihon e uma roleta de katas para o treino.
Todo conteúdo cita fontes confiáveis e passa por revisão técnica.

## Stack

- **.NET** + **Blazor Web App** (SSR com streaming; modo interativo só onde precisa: passo a passo da kata, roleta e configurações)
- **Tailwind CSS v4** (gerado automaticamente no build a partir de `src/Karatepedia.Web/Styles/app.css`)
- **Mediator** (martinothamar, source generator) com pipeline de *logging → validação (FluentValidation) → cache*
- **EF Core** + SQLite (o banco é criado e populado na primeira execução)
- **xUnit v3** + **NetArchTest** (as regras de camadas são verificadas em testes)

> O alvo é o .NET 11. Enquanto o SDK 11 não estiver instalado, o build usa `net10.0`.
> Para migrar, troque `KaratepediaTargetFramework` em `Directory.Build.props` e as versões `Microsoft.*` em `Directory.Packages.props`.

## Arquitetura

```
src/
  Karatepedia.Domain          entidades, value objects, regras (sem dependências)
  Karatepedia.Application     queries + handlers (Mediator), DTOs, validadores, behaviors, estratégias da roleta
  Karatepedia.Infrastructure  EF Core, repositórios de leitura, seed do conteúdo
  Karatepedia.Web             Blazor: páginas, componentes, design system, loading customizável
tests/
  Karatepedia.UnitTests          domínio e estratégias de sorteio
  Karatepedia.ArchitectureTests  regras de dependência entre camadas
```

Regras: `Web → Application → Domain` e `Infrastructure → Application`. O domínio não conhece EF Core nem o Mediator.

Regra editorial (no domínio): conteúdo **sem citação não pode ser enviado para revisão nem revisado**.

## Executar

Pré-requisitos: SDK do .NET e Node.js (para o Tailwind).

```powershell
dotnet run --project src/Karatepedia.Web
```

```powershell
dotnet test --solution Karatepedia.sln
```

Se a pasta do projeto tiver um caminho muito longo no Windows (limite de 260 caracteres), defina uma pasta curta para os `bin/obj`:

```powershell
$env:KARATEPEDIA_ARTIFACTS = "C:\kp-build"
```

## Roadmap

- [x] **Fase 0:** fundação, camadas, Mediator e behaviors, Tailwind, testes de arquitetura, CI
- [x] **Fase 1 (núcleo):** Shotokan, 26 katas, Heian Shodan passo a passo, catálogo de técnicas, kihon, fontes
- [x] **Extra:** roleta de katas (4 modos) e loading customizável (5 variantes)
- [x] **Fase 1 (conteúdo):** passo a passo das 5 Heian e 3 Tekki
- [ ] **Revisão técnica:** conferir pontos divergentes e páginas exatas no Best Karate
- [x] **Fase 2:** mestres e linhagem (13), linha do tempo (19 marcos), Dōjō Kun e Nijū Kun, programa de exames da JKA
- [x] **Fase 3:** busca global (atalho `/`), glossário com 58 termos, SEO (metatags, Open Graph, sitemap.xml e robots.txt)
- [x] **Fase 4:** área editorial com login (ASP.NET Core Identity), papéis Admin, Revisor e Editor, fila de revisão (aprovar, devolver com comentário, reenviar) e histórico imutável das decisões

### Primeiro acesso à área editorial

Em `Development`, a primeira conta criada em `/conta/cadastrar` vira **Admin** (configuração `Identity:FirstUserIsAdmin`). Em produção essa opção fica desligada: ligue-a só para criar o primeiro administrador. Depois, o Admin libera os papéis dos outros usuários em `/admin/usuarios`.

A Fase 4 adicionou tabelas novas. Como o banco ainda é criado com `EnsureCreated`, apague o `karatepedia.db` local para recriá-lo.
- [x] **Fase 5:** quiz e flashcards (repetição espaçada) gerados a partir do conteúdo, diário de treino com roleta ponderada, interface em português e inglês, PWA instalável com páginas offline

### Outros estilos

Além do Shotokan (com passo a passo), há uma visão geral de Gōjū-ryū, Shitō-ryū, Wadō-ryū, Kyokushin, Uechi-ryū, Shōrin-ryū e Isshin-ryū em `/estilos`: fundador, origem, características e as principais katas (nome, kanji, significado e origem). O número de movimentos dessas katas não é informado, porque muda entre linhagens. Todo o conteúdo novo entra aguardando revisão técnica. Um banco já existente recebe as colunas e os estilos novos na inicialização, sem perder dados.

### Organizações

Associações e dojos podem ter o próprio programa de faixas dentro do site (`/organizacoes`). O administrador cria a organização e indica o responsável (sensei), que adiciona os alunos pelo e-mail da conta, cadastra ou importa o programa (JSON) e registra os exames. Tudo é privado: só os membros veem o programa, e cada aluno vê só a própria faixa e o próprio histórico. Esse conteúdo é da organização, não da enciclopédia, e não fica no repositório.

Tabelas novas são criadas na inicialização, sem apagar o banco existente.

### Dados pessoais

O diário de treino e o progresso dos flashcards ficam só no navegador (localStorage), sem conta e sem envio ao servidor. O diário pode ser exportado e importado em JSON.
