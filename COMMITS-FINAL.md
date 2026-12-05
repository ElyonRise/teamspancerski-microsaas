# Reconstrução completa — commits atômicos planejados (Etapas 2–7)

Base: main `01047f1e` (2026-12-05, merge do PR #6). As Etapas 2–6 já foram
commitadas, enviadas e mergeadas (PRs #1–#6); falta só a Etapa 7.

> **Nota histórica — bloqueio 403 resolvido em 2026-12-05**: `create_branch`
> e `push_files` retornavam 403 "Resource not accessible by integration" em
> todas as etapas (1 tentativa por etapa, no máximo; última:
> `feature/reconstrucao-completa`, Etapa 7) — a instalação do Muse GitHub
> App não tinha escrita em Conteúdo no repositório. O bloqueio foi resolvido
> em 2026-12-05 com a instalação do app Meta Muse AI no GitHub (ElyonRise),
> que destravou a escrita; os PRs #1–#6 foram criados e mergeados na main
> (HEAD `01047f1e`). Não usar nenhuma rota alternativa de autenticação (sem
> PAT/token). Roteiro de execução: `RELATORIO-FINAL.md` §7 (nota histórica).

> **Sequenciamento (nota histórica)**: cada build local carregava a UNIÃO
> dos trabalhos até aquela etapa, só para validação local. Os commits de cada
> etapa eram só o delta, assumindo as branches anteriores já mergeadas. As
> Etapas 2–6 já foram mergeadas (PRs #1–#6, main em `01047f1e`); a Etapa 7
> nasce direto dessa main, sem rebase.

Fonte dos arquivos de cada etapa: `workspace/fundacao-etapa-2-build/`,
`workspace/modulos-mulheres-build/`, `workspace/metodos-etapa-3-build/`,
`workspace/exercicios-etapa-4-build/`, `workspace/montagem-etapa-5-build/`,
`workspace/dashboards-etapa-6-build/`, `workspace/entrega-final-etapa-7-build/`
(fusão de todos, para validação).

## 1. Etapa 2 — Fundação (`feature/fundacao-etapa-2`, 8 commits)

1. `fundacao: .gitignore ignora .wrangler, zip, catalogo e segredos` — `.gitignore`
2. `fundacao: remove .wrangler e zip do versionamento` — DELETE `.wrangler/cache/wrangler-account.json`, DELETE `teamspancerski-microsaas.zip` (o histórico os mantém; reescrever o histórico exige aprovação explícita)
3. `fundacao: unifica tokens do design system em style.css` — `style.css`
4. `fundacao: tema.css consome tokens unicos e ganha acessibilidade` — `tema.css`
5. `fundacao: cria shared.js e remove JS duplicado de app.js` — `shared.js` (NOVO), `app.js`
6. `fundacao: paginas usam shared.js; aluno ganha papel e dupla leitura de acessos` — `index.html`, `produto.html`, `cliente.html`, `admin.html`
7. `fundacao: regras RTDB por papel (users/{uid}), sem e-mail literal` — `database.rules.json`, `database.rules.template.json`, `configurar.ps1`
8. `fundacao: docs de fundacao, catalogo, App Check, webhook e migracao` — `docs/fundacao-etapa-2.md`, `docs/catalogo.md`, `docs/app-check.md`, `docs/seguranca-webhook.md`, `docs/regras-migracao.md`, `docs/validacao-etapa-2.md`, `README.md`

Script de apoio: `push-fundacao.py` (build da Etapa 2) reexecuta os commits na
ordem quando a permissão for destravada.

## 2. Módulos para mulheres (`feature/modulos-mulheres`)

Delta da etapa (a etapa não deixou `COMMITS.md` próprio; plano consolidado
aqui, a partir do build `modulos-mulheres-build/`):

1. `mulheres: cria modulos-mulheres.json com os 10 modulos` — `modulos-mulheres.json` (NOVO)
2. `mulheres: cria mulheres.js com secao, filtros e progresso local` — `mulheres.js` (NOVO)
3. `mulheres: capas tipograficas dos 10 modulos` — `img/capas/*.svg` (10 NOVOS)
4. `mulheres: ficha editorial modulos-mulheres.md` — `modulos-mulheres.md` (NOVO)
5. `mulheres: secao Mulheres na vitrine, produto e area do aluno` — `index.html`, `produto.html`, `cliente.html`
6. `mulheres: aba Modulos Mulheres no admin (somente leitura)` — `admin.html` (aba `t6`; **levar o carregamento de `mulheres.js?v=11` para esta branch** — a fusão da Etapa 3 corrige o bug latente do build de módulos, que não carregava `mulheres.js` e faria a aba falhar silenciosamente)

## 3. Etapa 3 — Métodos (`feature/metodos-etapa-3`, 8 commits)

1. `metodos: cria metodos.json com as 16 fichas migradas de MT` — `metodos.json` (NOVO)
2. `metodos: cria metodos.js com listagem, detalhe e metodoId por bloco` — `metodos.js` (NOVO)
3. `metodos: capas tipograficas dos 16 metodos` — `img/capas-metodos/*.svg` (16 NOVOS)
4. `metodos: ficha editorial metodos.md` — `metodos.md` (NOVO)
5. `metodos: secao Metodos na vitrine e na area do aluno` — `index.html`, `cliente.html`
6. `metodos: aba Metodos no admin (somente leitura + trecho para o arquivo)` — `admin.html` (aba `t7`)
7. `metodos: docs de validacao e README` — `docs/validacao-etapa-3.md`, `README.md`
8. `metodos: registro dos commits e do PR draft` — `COMMITS.md`, `PR-DESCRIPTION.md`

## 4. Etapa 4 — Exercícios (`feature/exercicios-etapa-4`, 7 commits)

1. `exercicios: cria exercicios.json com os 106 exercicios de videos.json` — `exercicios.json` (NOVO)
2. `exercicios: cria biblioteca.js com busca, filtros e ficha de detalhe` — `biblioteca.js` (NOVO)
3. `exercicios: ficha editorial exercicios.md` — `exercicios.md` (NOVO)
4. `exercicios: secao Biblioteca na vitrine e na area do aluno` — `index.html`, `cliente.html`
5. `exercicios: aba Exercicios no admin (edicao via arquivo versionado)` — `admin.html` (aba `t8`)
6. `exercicios: docs de validacao e README` — `docs/validacao-etapa-4.md`, `README.md`
7. `exercicios: registro dos commits e do PR draft` — `COMMITS.md`, `PR-DESCRIPTION.md`

Script de apoio: `push-exercicios.py` (build da Etapa 4).

## 5. Etapa 5 — Montagem (`feature/montagem-etapa-5`, 7 commits)

1. `montagem: cria treinos.json com 54 programas-modelo v1` — `treinos.json` (NOVO)
2. `montagem: cria montagem.js com editor, versao, atribuicao e execucao` — `montagem.js` (NOVO)
3. `montagem: documentacao montagem.md` — `montagem.md` (NOVO)
4. `montagem: aba Montagem de treinos no admin (t9)` — `admin.html` (aba `t9`)
5. `montagem: treinos atribuidos e execucao na area do aluno` — `cliente.html`
6. `montagem: docs de validacao e README` — `docs/validacao-etapa-5.md`, `README.md`
7. `montagem: registro dos commits e do PR draft` — `COMMITS.md`, `PR-DESCRIPTION.md`

## 6. Etapa 6 — Dashboards (`feature/dashboards-etapa-6`, 6 commits)

1. `dashboards: cria dashboards.js com estados, aluno e admin` — `dashboards.js` (NOVO)
2. `dashboards: painel do aluno em cliente.html` — `cliente.html`
3. `dashboards: abas Alunos, Indicadores e Relatorios no admin` — `admin.html` (abas `t10`, `t11`, `t12`)
4. `dashboards: documentacao dashboards.md` — `dashboards.md` (NOVO)
5. `dashboards: docs de validacao e README` — `docs/validacao-etapa-6.md`, `README.md`
6. `dashboards: registro dos commits e do PR draft` — `COMMITS.md`, `PR-DESCRIPTION.md`

## 7. Etapa 7 — Testes e entrega (`feature/reconstrucao-completa`, 2 commits)

Branch a partir da main com as Etapas 2–6 mergeadas. **Só documentação** —
nenhum arquivo de produção muda aqui (o build final é byte a byte idêntico ao
da Etapa 6, exceto estes docs).

1. `entrega: testes finais e relatorio da reconstrucao completa` — `TESTES.md`, `RELATORIO-FINAL.md`, `docs/validacao-etapa-7.md`
2. `entrega: descricao do PR final, commits e README` — `PR-DESCRIPTION-FINAL.md`, `COMMITS-FINAL.md`, `README.md`

## 8. Arquivos NÃO tocados (em nenhum dos commits acima)

`exercicios.js` (MT + regex preservados integralmente), `previa.json` (44
programas intactos), `videos.json`, `database.rules.json` (só a Etapa 2 o
reescreve, no seu PR), `worker/index.js`, `firebase-config.js`, `img/logo.svg`,
`img/metodos/*`, `img/fotos/*`, `img/capas/*` originais, `LEIA-ME.txt`,
`PLANO-30-DIAS.md`, `atualizar.ps1`, `baixar-fotos.ps1`, `imagens.ps1`,
`publicar.ps1`, `videos.ps1`.
