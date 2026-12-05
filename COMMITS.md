# Etapa 6 — Dashboards: commits atômicos planejados

Branch: `feature/dashboards-etapa-6` (a partir da main `b60cb4cf`).
PR: draft de `feature/dashboards-etapa-6` → `main` (a abrir após o push).

> **Nota histórica (2026-12-05)**: o bloqueio 403 ("Resource not accessible
> by integration") existia no build local, quando a instalação do Muse GitHub
> App ainda não tinha escrita em Conteúdo no repositório; foi resolvido com a
> instalação do app Meta Muse AI. Branch e PR criados em 2026-12-05.

> **Sequenciamento**: este diretório de build carrega a UNIÃO dos seis
> trabalhos (fundação Etapa 2 + módulos para mulheres + métodos Etapa 3 +
> exercícios Etapa 4 + montagem Etapa 5 + dashboards Etapa 6) para
> validação local. Os commits 1–6 abaixo são só o delta da Etapa 6: as
> branches `feature/fundacao-etapa-2`, `feature/modulos-mulheres`,
> `feature/metodos-etapa-3`, `feature/exercicios-etapa-4` e
> `feature/montagem-etapa-5` já estão mergeadas na main (`b60cb4cf`), e
> esta branch foi criada a partir dela — sem rebase pendente; o diff do
> PR é só o delta da Etapa 6.

## Commits (na ordem)

### 1. `dashboards: cria dashboards.js com estados, aluno e admin`
- `dashboards.js` (NOVO — `dashEstado()` com os 5 estados de tela;
  dashboard do aluno: treino do dia, módulos em andamento, histórico,
  evolução + medidas locais, avisos de segurança, perfil/suporte;
  dashboard admin: `calcularIndicadores()` com inadimplência/retenção/
  adesão/evolução como "não confirmado", gestão de alunos por rascunho
  + trecho, relatórios CSV, auditoria local; **nenhuma escrita no
  banco**)

### 2. `dashboards: painel do aluno em cliente.html`
- `cliente.html` (container `#dash-aluno` + `renderDashAluno()` no
  `carregar()`; carrega `dashboards.js?v=11`; nenhuma referência a
  rota, botão ou dado administrativo)

### 3. `dashboards: abas Alunos, Indicadores e Relatorios no admin`
- `admin.html` (abas `t10` Alunos, `t11` Indicadores, `t12` Relatórios
  e auditoria; listener de leitura de `users/`; ganchos `auditarAdmin`
  nas ações existentes; textos da aba `t9` atualizados — a escrita de
  `prescricoes/` no banco segue pendente (D-5); carrega
  `dashboards.js?v=11`)

### 4. `dashboards: documentacao dashboards.md`
- `dashboards.md` (NOVO — modelo dos dois painéis, fontes de cada
  seção, indicadores "não confirmado", auditoria local, arquivos não
  tocados, pendências D-1–D-8)

### 5. `dashboards: docs de validacao e README`
- `docs/validacao-etapa-6.md` (NOVO — 108/108 verificações + 42/42
  testes funcionais)
- `README.md` (seção da Etapa 6)

### 6. `dashboards: registro dos commits e do PR draft`
- `COMMITS.md`
- `PR-DESCRIPTION.md`

## Arquivos NÃO tocados (nem nestes commits)

`exercicios.js` (MT + regex preservados integralmente), `previa.json`
(44 programas intactos), `videos.json`, `database.rules.json`,
`worker/index.js`, `firebase-config.js`, `modulos-mulheres.json`,
`mulheres.js`, `metodos.json`, `metodos.js`, `exercicios.json`,
`biblioteca.js`, `treinos.json`, `montagem.js`, `shared.js`, `app.js`,
`style.css`, `tema.css`, `produto.html`, `index.html`.
