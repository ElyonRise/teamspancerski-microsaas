# Etapa 5 — Montagem de treinos: commits atômicos planejados

Branch: `feature/montagem-etapa-5` (a partir da main `0b270b51`).
PR: draft de `feature/montagem-etapa-5` → `main` (a abrir após o push dos 7 commits).

> **Nota histórica (2026-12-05)**: o bloqueio 403 ("Resource not accessible
> by integration") existia no build local, quando a instalação do Muse GitHub
> App ainda não tinha escrita em Conteúdo no repositório; foi resolvido com a
> instalação do app Meta Muse AI. Branch e PR criados em 2026-12-05.

> **Sequenciamento**: este diretório de build carrega a UNIÃO dos cinco
> trabalhos (fundação Etapa 2 + módulos para mulheres + métodos Etapa 3 +
> exercícios Etapa 4 + montagem Etapa 5) para validação local. Os commits
> 1–7 abaixo são só o delta da Etapa 5: as branches
> `feature/fundacao-etapa-2`, `feature/modulos-mulheres`,
> `feature/metodos-etapa-3` e `feature/exercicios-etapa-4` já estão mergeadas na
> main (`0b270b51`), e esta branch foi criada a partir dela — sem rebase
> pendente; o diff do PR é só o delta da Etapa 5.

## Commits (na ordem)

### 1. `montagem: cria treinos.json com 54 programas-modelo v1`
- `treinos.json` (NOVO — 44 programas de `previa.json` convertidos para a
  estrutura semanas → sessões → blocos → itens, com `metodoId` explícito
  migrado da regex `metId()` e `tempoEstimadoMin` de `blocoInfo()` — os
  mesmos método/nome/tempo de hoje; 668 itens com o nome vazio preservado
  e `exercicioId: null`, campos novos vazios; + 10 módulos para mulheres
  como modelos v1 com exercícios, métodos e vídeos pendentes; todos em
  rascunho, versão 1)

### 2. `montagem: cria montagem.js com editor, versao, atribuicao e execucao`
- `montagem.js` (NOVO — `carregarTreinos()`, `sugerirMetodoId()` — regex
  só como sugestão — fábricas com campos novos vazios, `validarTreino()`,
  `duplicarTreino()`, `novaVersao()` — cada salvamento gera versão e
  arquiva o instantâneo anterior — `atribuirTreino()` individual/em lote
  apontando para uma versão, `gerarTrechoTreino()`, execução do aluno em
  localStorage com a prescrição somente leitura, renderização do treino
  atribuído; **nenhuma chamada ao banco**)

### 3. `montagem: documentacao montagem.md`
- `montagem.md` (NOVO — modelo, regras de derivação R-SEMANA/R-SESSAO/
  R-BLOCO/R-ITEM/R-MODULO, versionamento e atribuição, integração dos
  módulos para mulheres, arquivos não tocados, pendências T-1–T-10)

### 4. `montagem: aba Montagem de treinos no admin (t9)`
- `admin.html` (aba `t9` "Montagem de treinos": lista de `treinos.json`
  com busca e filtro por origem, editor estruturado — semanas, sessões,
  blocos com `metodoId` explícito e botão "Sugerir pela regex", itens com
  seletor de exercício da biblioteca e campos novos — duplicar, nova
  versão, atribuir em lote, gerar trecho; rascunho local; **sem escrita
  no banco**; carrega `exercicios.js` para a sugestão `metId()` e
  `montagem.js`)

### 5. `montagem: treinos atribuidos e execucao na area do aluno`
- `cliente.html` (seção "Meus treinos (montagem estruturada)": modelos v1
  dos programas liberados + atribuições importadas por trecho; treino
  atribuído em somente leitura com registro de execução — feito, carga
  usada, RPE, observação por série/exercício — salvo só neste aparelho;
  carrega `montagem.js`)

### 6. `montagem: docs de validacao e README`
- `docs/validacao-etapa-5.md` (NOVO — 92/92 verificações + 25/25 testes
  funcionais)
- `README.md` (seção da Etapa 5)

### 7. `montagem: registro dos commits e do PR draft`
- `COMMITS.md`
- `PR-DESCRIPTION.md`

## Arquivos NÃO tocados (nem nestes commits)

`exercicios.js` (MT + regex preservados integralmente), `previa.json`
(44 programas intactos — os modelos vivem em `treinos.json`),
`videos.json`, `database.rules.json`, `worker/index.js`,
`firebase-config.js`, `modulos-mulheres.json`, `mulheres.js`,
`metodos.json`, `metodos.js`, `exercicios.json`, `biblioteca.js`,
`shared.js`, `app.js`, `style.css`, `tema.css`, `produto.html`,
`index.html`.
