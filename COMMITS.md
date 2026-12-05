# Etapa 4 — Biblioteca de exercícios: commits atômicos planejados

Branch: `feature/exercicios-etapa-4` (a partir da main `cce200fb`).
PR: draft de `feature/exercicios-etapa-4` → `main` (a abrir após o push dos 7 commits).

> **Nota histórica (2026-12-05)**: o bloqueio 403 ("Resource not accessible
> by integration") existia no build local, quando a instalação do Muse GitHub
> App ainda não tinha escrita em Conteúdo no repositório; foi resolvido com a
> instalação do app Meta Muse AI. Branch e PR criados em 2026-12-05.

> **Sequenciamento**: este diretório de build carrega a UNIÃO dos quatro
> trabalhos (fundação Etapa 2 + módulos para mulheres + métodos Etapa 3 +
> exercícios Etapa 4) para validação local. Os commits 1–7 abaixo são só o
> delta da Etapa 4: as branches `feature/fundacao-etapa-2`,
> `feature/modulos-mulheres` e `feature/metodos-etapa-3` já estão mergeadas na
> main (`cce200fb`), e esta branch foi criada a partir dela — sem rebase
> pendente; o diff do PR é só o delta da Etapa 4.

## Commits (na ordem)

### 1. `exercicios: cria exercicios.json com os 106 exercicios de videos.json`
- `exercicios.json` (NOVO — 106 exercícios: id (slug), nome exato de
  `videos.json`, grupoMuscular/padraoMovimento/equipamento "não confirmado",
  nivel/instrucoes/errosComuns "a validar pelo Jeronimo", variacoes [],
  modulos derivados de `modulos-mulheres.json`; vídeo pesquisado em 40
  exercícios — youtubeId/URL/thumb/canal/duração/observação da tabela de
  `modulos-mulheres-consolidado.md`, todos `status: "pendente"`; 66 com
  `video` vazio, sem URL inventada; 2 nomes reconciliados com `videos.json`
  documentados em `aliases`)

### 2. `exercicios: cria biblioteca.js com busca, filtros e ficha de detalhe`
- `biblioteca.js` (NOVO — `carregarExercicios()`, listagem com busca e
  filtros por grupo muscular/equipamento/nível/status de vídeo, ficha de
  detalhe com deep-link `#exercicio-{id}` e cartão "vídeo pendente" quando
  pendente, `videoAprovadoEx()` — só embed youtube-nocookie se
  `status==="aprovado"` e youtubeId válido, rejeitando `/shorts/` — e
  `linkFichaExercicio()` para ligar o nome do exercício no treino à ficha)

### 3. `exercicios: ficha editorial exercicios.md`
- `exercicios.md` (NOVO — o que é a biblioteca, campos da ficha, lista dos
  106 com status de vídeo, reconciliação dos 2 nomes divergentes, arquivos
  não tocados, pendências E-1–E-6)

### 4. `exercicios: secao Biblioteca na vitrine e na area do aluno`
- `index.html` (script `biblioteca.js`, seção `id="exercicios"` após a seção
  de métodos, com busca, filtros, grade + detalhe; link "Ver exercícios"
  no hero)
- `cliente.html` (script `biblioteca.js`, seção "Biblioteca de exercícios"
  na Área do aluno + link "Ver ficha do exercício" em cada exercício do
  treino aberto)

### 5. `exercicios: aba Exercicios no admin (edicao via arquivo versionado)`
- `admin.html` (aba `t8` "Exercícios": lista de `exercicios.json` com busca
  e filtro por status de vídeo, editor de campos + seletor de status do
  vídeo e botão "Gerar trecho" que produz o objeto JSON para colar em
  `exercicios.json` num PR; botão "Novo exercício…" para gerar o trecho de
  um exercício novo. Nenhuma escrita no banco; a aprovação final de vídeo
  é manual do Jeronimo)

### 6. `exercicios: docs de validacao e README`
- `docs/validacao-etapa-4.md` (NOVO — verificações da Etapa 4)
- `README.md` (seção da Etapa 4)

### 7. `exercicios: registro dos commits e do PR draft`
- `COMMITS.md`
- `PR-DESCRIPTION.md`

## Arquivos NÃO tocados (nem nestes commits)

`exercicios.js` (MT preservado integralmente), `database.rules.json`,
`worker/index.js`, `firebase-config.js`, `previa.json` (44 programas),
`videos.json` (não modificado — os vídeos novos vivem em
`exercicios.json`), `modulos-mulheres.json`, `mulheres.js`, `metodos.json`,
`metodos.js`, `shared.js`, `app.js`, `style.css`, `tema.css`, `img/*`,
`produto.html`.
