# Etapa 3 — Biblioteca de métodos: commits atômicos planejados

Branch: `feature/metodos-etapa-3` (a partir da main `9e906885`).
PR: #3, draft de `feature/metodos-etapa-3` → `main`, já aberto em 2026-12-05.

> **Nota histórica (2026-12-05)**: no build local, `create_branch` e
> `push_files` retornaram 403 "Resource not accessible by integration"
> porque a instalação do Muse GitHub App ainda não tinha escrita em Conteúdo.
> O bloqueio foi resolvido com a instalação do app Meta Muse AI no
> repositório; a branch e o PR #3 foram criados no GitHub em 2026-12-05.

> **Sequenciamento**: este diretório de build carrega a UNIÃO dos três
> trabalhos (fundação Etapa 2 + módulos para mulheres + métodos Etapa 3)
> para validação local. Os commits 1–8 abaixo são só o delta da Etapa 3,
> com as branches `feature/fundacao-etapa-2` e `feature/modulos-mulheres`
> já mergeadas na main (`9e906885`); a branch `feature/metodos-etapa-3` foi
> criada a partir dessa main e o PR #3 já está aberto — não é preciso
> rebasear antes de abrir. A fusão dos módulos neste build também corrige um bug
> latente do build de módulos (ver `docs/validacao-etapa-3.md`): o
> `admin.html` de módulos não carregava `mulheres.js`, e a aba t6 falharia
> silenciosamente. Levar esse carregamento para a branch de módulos.

## Commits (na ordem)

### 1. `metodos: cria metodos.json com as 16 fichas migradas de MT`
- `metodos.json` (NOVO — 16 fichas: id, nome exato, descricaoCurta, regra
  integral palavra por palavra de MT, objetivo, nivel "a definir pelo
  Jeronimo", tipoDeEstimulo, capa tipográfica "a validar", ativo:true;
  + reserva documentada dos 17 a definir, sem nomes nem regras inventadas)

### 2. `metodos: cria metodos.js com listagem, detalhe e metodoId por bloco`
- `metodos.js` (NOVO — `carregarMetodos()`, grade, ficha de detalhe com
  deep-link `#metodo-{id}`, `linkFichaMetodo()` e `anotarMetodoId()` como
  preparação para a migração de metodoId da Etapa 5; não redefine MT/metId)

### 3. `metodos: capas tipograficas dos 16 metodos`
- `img/capas-metodos/*.svg` (16 NOVOS — mesmo padrão das capas dos módulos:
  fundo `#0A0C0E`, texto branco caixa alta condensada extra bold, sublinhado
  verde-limão `#04FF4A`, roxo `#8050f0` só na marca; status "a validar")

### 4. `metodos: ficha editorial metodos.md`
- `metodos.md` (NOVO — o que é a biblioteca, campos da ficha, os 16 métodos
  com regra integral, os 17 a definir, arquivos não tocados, pendências M-1–M-4)

### 5. `metodos: secao Metodos na vitrine e na area do aluno`
- `index.html` (seção `id="metodos"` + grade + detalhe; link "Ver métodos" no hero)
- `cliente.html` (seção "Métodos de treino" + link "Ver ficha do método" em
  cada bloco do treino aberto; `metodoCard`/`blocoInfo` intactos)

### 6. `metodos: aba Metodos no admin (somente leitura + trecho para o arquivo)`
- `admin.html` (aba `t7` "Métodos": lista de `metodos.json`, status da capa,
  botão "Gerar trecho" que preenche o objeto completo para colar em
  `metodos.json` num PR; nenhuma escrita no banco; a regra nunca é editada ali)

### 7. `metodos: docs de validacao e README`
- `docs/validacao-etapa-3.md` (NOVO — 122/122 verificações)
- `README.md` (seção da Etapa 3)

### 8. `metodos: registro dos commits e do PR draft`
- `COMMITS.md`
- `PR-DESCRIPTION.md`

## Arquivos NÃO tocados (nem nestes commits)

`exercicios.js` (MT preservado integralmente), `database.rules.json`,
`worker/index.js`, `firebase-config.js`, `previa.json` (44 programas),
`videos.json`, `modulos-mulheres.json`, `mulheres.js`, `shared.js`, `app.js`,
`style.css`, `tema.css`, `img/metodos/*`, `img/capas/*`.
