# Contribuindo com a Karatepedia

## Commits

Usamos o padrão [Conventional Commits](https://www.conventionalcommits.org/pt-br/v1.0.0/):

```
<tipo>(<escopo opcional>): <descrição>

[corpo opcional]

[rodapé opcional]
```

A descrição fica em português, no imperativo e com letra minúscula ("adiciona", "corrige"), sem ponto final.

| Tipo | Quando usar |
|---|---|
| `feat` | Funcionalidade nova |
| `fix` | Correção de bug |
| `content` | Conteúdo enciclopédico (katas, técnicas, mestres, fontes) sem mudança de código |
| `docs` | Documentação |
| `refactor` | Mudança de código sem alterar comportamento |
| `perf` | Melhoria de desempenho |
| `test` | Testes |
| `style` | Formatação, sem mudança de lógica |
| `build` | Build, dependências, Tailwind |
| `ci` | Pipeline de integração contínua |
| `chore` | Tarefas gerais de manutenção |

Escopos usuais: `domain`, `application`, `infrastructure`, `web`, `katas`, `tecnicas`, `kihon`, `mestres`, `historia`, `filosofia`, `graduacao`, `roleta`, `loading`, `seed`, `deps`.

Exemplos:

```
feat(roleta): adiciona modo competição sem repetição
fix(web): corrige vírgula decimal na largura da barra de progresso
content(katas): adiciona passo a passo da Bassai Dai
```

Para usar o modelo de mensagem deste repositório:

```powershell
git config commit.template .gitmessage
```

## Conteúdo

Toda informação precisa de fonte. Conteúdo sem citação não pode ser enviado para revisão (regra garantida no domínio e nos testes).
Os textos são escritos com palavras próprias: nunca copie trechos ou imagens de livros.

## Antes de abrir um pull request

```powershell
dotnet test --solution Karatepedia.sln
```
