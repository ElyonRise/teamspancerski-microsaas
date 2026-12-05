# Relatório final — Reconstrução completa do Team Spancerski (Etapas 1–7)

Data: 2026-12-05. Repositório: `ElyonRise/teamspancerski-microsaas` (público),
branch `main`, HEAD `01047f1e` de 2026-12-05 (merge do PR #6 — Etapas 2–6
mergeadas; a referência `1203c78` de 2026-11-29 era a base usada na validação
da Etapa 7).
Entrega: `entrega-final-etapa-7-build/` (fusão das Etapas 2–6 + docs da Etapa 7).

> **As Etapas 2–6 já estão na main (PRs #1–#6 mergeados em 2026-12-05, HEAD
> `01047f1e`). Nada foi publicado em produção.** Merge deste PR final e
> publicação em produção dependem de aprovação explícita do Jeronimo.

## Resumo executivo

A auditoria (Etapa 1) encontrou um produto que é vitrine de programas prontos
com pagamento único (44 programas em `previa.json`), não a plataforma de
consultoria personalizada que o Instagram (@personaljeronimo) promete: 16
métodos (não 33) definidos só em código, 106 exercícios sem nenhum vídeo,
aluno sem histórico/evolução no servidor, admin identificado por um e-mail
literal nas regras públicas, webhook sem assinatura e catálogo quebrado
(`catalogo.json` inexistente).

As Etapas 2–7 reconstruíram o produto **sem reescrever do zero e sem tocar no
que funciona**: fundação com papéis por uid e regras reescritas; 10 módulos
novos para mulheres; biblioteca de métodos (16 fichas verbatim); biblioteca de
exercícios (106 nomes exatos); montagem de treinos com versionamento e
atribuição; dashboards de aluno e admin; e testes finais com revisão e entrega.

**Números da entrega final:** 66 arquivos no build (1,1 MB); 54
programas-modelo v1 (44 + 10 módulos); 16 métodos preservados; 106 exercícios;
668 itens de prévia preservados com nome vazio (T-1); 40 vídeos pesquisados,
todos pendentes; 0 vídeos aprovados; 0 alunos/vendas/indicadores inventados;
0 escritas no banco pelo código novo (tudo rascunho local + trecho JSON até a
migração D-5); 0 segredos tocados.

## 1. O que foi implementado em cada etapa

### Etapa 1 — Auditoria (somente leitura)

Relatório de 21 páginas (`workspace/your_files/auditoria-team-spancerski/auditoria-team-spancerski.pdf`):
inventário completo (27 entradas na raiz + `worker/`), 12 commits, 16 métodos
localizados (não 33), 106 exercícios com 0 vídeos, 5 achados críticos/altos de
segurança (S-01 e-mail de admin literal; S-02 webhook sem assinatura; S-03
`.wrangler/` versionado; S-04 ausência de App Check; S-05 prévia pública
completa + zip), matriz de permissões, design system, plano por etapas e
critérios de aceite. Nenhuma alteração no repo ou no Instagram.

### Etapa 2 — Fundação (branch `feature/fundacao-etapa-2` — PR #1 mergeado em 2026-12-05)

- **Design system unificado**: tokens canônicos em `:root` de `style.css`
  (fundo `#0A0C0E`, verde `#04FF4A`/`#00F040`, roxo `#8050F0`/`#9B6EF5`,
  texto `#FFFFFF`/`#E2E2E5`); `tema.css` consome e não redefine nenhum token;
  bloco de acessibilidade (`:focus-visible`, alvos de 44 px,
  `prefers-reduced-motion`, `.sr-only`).
- **Arquitetura**: `shared.js` (NOVO) com os utilitários antes duplicados
  (`C`, `NV`, `MD`, `$`, `esc`, `R`, `DB`, `capa`, `emailKey`, `utm`, `funil`,
  `zap`) + `TS.*` (`getPapel`, `ensurePerfil`, `migrarAcessosParaUid`,
  `lerAcessosUnificados`); `app.js` reduzido à casca + auth; páginas passam a
  carregar `shared.js?v=11` antes de `app.js`.
- **Autenticação e papéis**: modelo `users/{uid}` com `role` (`aluno` | `admin`);
  `database.rules.json` + `database.rules.template.json` **reescritos** — sem
  e-mail literal (S-01 corrigido), raiz negada por padrão, nós reservados
  (`exercicios`, `metodos`, `prescricoes`, `execucoes/{uid}`, `medidas/{uid}`,
  `auditoria`, `acessosUid`); `leads`/`funil` com criação validada; chave de
  e-mail com `replace` encadeado 4× + caminho canônico por uid.
- **Higiene**: `.gitignore` passa a ignorar `.wrangler/`, `*.zip`,
  `catalogo*.json`, `.env*`, `*.log`, `node_modules/`, `.DS_Store`; `.wrangler/`
  e o zip saem da árvore (o histórico os mantém).
- **Catálogo**: fonte unificada documentada em `docs/catalogo.md` (nenhum
  `catalogo.json` improvisado); `admin.html` sem `fetch(catalogo.json)`.
- **Docs**: `docs/fundacao-etapa-2.md`, `docs/catalogo.md`,
  `docs/app-check.md`, `docs/seguranca-webhook.md`, `docs/regras-migracao.md`.
- **Validação**: 80/80 (`docs/validacao-etapa-2.md`).
- **Commits**: 8 (`COMMITS.md` da Etapa 2) — mergeados no PR #1.

### Módulos para mulheres (branch `feature/modulos-mulheres` — PR #2 mergeado em 2026-12-05)

- 10 módulos novos como produtos + conteúdo novos (ids novos), sem alterar
  nada existente; `modulos-mulheres.json` (NOVO, metadados editoriais públicos
  por desenho — nunca a sessão completa); `mulheres.js` (NOVO: 9 categorias,
  `carregarModulos()`, filtros, `videoAprovado()` — só embed youtube-nocookie
  com `status === "aprovado"` e youtubeId válido, rejeitando `/shorts/` — CTA
  consultoria, progresso local `ts_mulheres_{uid}_{id}`).
- `img/capas/{id}.svg` (10 NOVOS, tipográficos, padrão preto/branco/verde-limão,
  status `a validar`); `index.html` (seção `#mulheres` após `#programas`);
  `produto.html` (complemento via `modulos-mulheres.json`, selo de vídeo
  pendente, "Em breve — aguardando liberação" se não cadastrado no banco);
  `cliente.html` (seção "Módulos para Mulheres", filtro por categoria,
  `avisoMedico` em destaque nos módulos 8/9); `admin.html` (aba `t6`, somente
  leitura + link Editar em t2, sem escrita nova).
- Todos os módulos `ativo: false`; todos os vídeos `pendente`; séries/reps/
  tempo/intervalo/frequência literais `"a validar pelo Jeronimo"`; preços 0
  (a definir); gatilho "a definir pelo Jeronimo" (só liberação manual);
  linguagem proibida verificada ausente; avisos médicos obrigatórios (8 e 9)
  com texto exato.
- **Validação**: especificação consolidada em
  `workspace/modulos-mulheres-consolidado.md`; ficha em `modulos-mulheres.md`.
- **Commits**: delta da etapa (ver `COMMITS-FINAL.md` §2 — a etapa
  de módulos não deixou `COMMITS.md` próprio; o plano foi consolidado aqui) —
  mergeados no PR #2.

### Etapa 3 — Biblioteca de métodos (branch `feature/metodos-etapa-3` — PR #3 mergeado em 2026-12-05)

- `metodos.json` (NOVO): as 16 fichas migradas de `MT` (`exercicios.js`) —
  id, nome exato, `descricaoCurta` (prefixo verbatim da regra), **regra
  integral palavra por palavra**, objetivo, nível "a definir pelo Jeronimo",
  tipoDeEstimulo, capa tipográfica "a validar", `ativo: true` — + reserva
  documentada dos 17 a definir (só contador, sem nomes inventados).
- `metodos.js` (NOVO): grade, ficha de detalhe (deep-link `#metodo-{id}`),
  `linkFichaMetodo()`, `anotarMetodoId()`; não redefine `MT`/`metId`.
- `img/capas-metodos/*.svg` (16 NOVOS, tipográficos, mesmo padrão).
- `index.html` (seção `#metodos` + "Ver métodos" no hero); `cliente.html`
  (seção "Métodos de treino" + link da ficha em cada bloco);
  `admin.html` (aba `t7`, somente leitura + gerador de trecho para o arquivo
  versionado; a regra nunca é editada ali).
- **Validação**: 122/122 (`docs/validacao-etapa-3.md`).
- **Commits**: 8 — mergeados no PR #3.

### Etapa 4 — Biblioteca de exercícios (branch `feature/exercicios-etapa-4` — PR #4 mergeado em 2026-12-05)

- `exercicios.json` (NOVO): os 106 exercícios de `videos.json`, nomes exatos
  na mesma ordem; 40 com vídeo pesquisado (todos `pendente`), 66 sem vídeo
  (sem URL inventada); `grupoMuscular`/`padraoMovimento`/`equipamento` =
  "não confirmado", `nivel`/`instrucoes`/`errosComuns` = "a validar pelo
  Jeronimo" nos 106 — nada inventado.
- `biblioteca.js` (NOVO): busca (insensível a acento) e filtros (grupo,
  equipamento, nível, status de vídeo), ficha de detalhe (deep-link
  `#exercicio-{id}`), `videoAprovadoEx()` (só embed youtube-nocookie se
  aprovado, rejeitando `/shorts/`), `linkFichaExercicio()`.
- `index.html` (seção `#exercicios` + "Ver exercícios" no hero);
  `cliente.html` (biblioteca na área do aluno + link da ficha em cada
  exercício do treino aberto); `admin.html` (aba `t8`: lista, editor e gerador
  de trecho; aprovação de vídeo manual do Jeronimo).
- Reconciliação de 2 grafias (`Agachamento sumô`, `Cachorro-pássaro`) — o nome
  canônico é o de `videos.json`.
- **Validação**: 78/78 (`docs/validacao-etapa-4.md`).
- **Commits**: 7 — mergeados no PR #4.

### Etapa 5 — Montagem de treinos (branch `feature/montagem-etapa-5` — PR #5 mergeado em 2026-12-05)

- `treinos.json` (NOVO): 54 programas-modelo v1 (44 de `previa.json` + 10
  módulos), todos em rascunho, versão 1; estrutura
  programa → semanas → sessões (A/B/C) → blocos (`metodoId` explícito, um dos
  16) → itens (`exercicioId`, séries, reps, carga-alvo, descanso, tempo sob
  tensão, cadência, RIR/RPE, observação — campos novos vazios).
- Migração com a regex viva: `metodoId` e tempo dos 165 blocos conferem com
  `metId()`/`blocoInfo()` do `exercicios.js` real; os 668 itens preservam o
  nome vazio (`exercicioId: null`); `tempoTotalEstimadoMin` = soma dos blocos
  nos 44; módulos com 76 itens e `tempoEstimadoMin: null`; Desafio 7 dias com
  7 sessões (`dia-1`..`dia-7`).
- `montagem.js` (NOVO): editor estruturado, `sugerirMetodoId()` (regex só como
  sugestão), `validarTreino()`, `duplicarTreino()`, `novaVersao()` (cada
  salvamento gera versão; atribuição aponta para uma versão),
  `atribuirTreino()` (individual ou em lote; rascunho local + trecho JSON —
  a escrita de `prescricoes/` no banco segue pendente, D-5), execução do aluno
  em `localStorage` com a prescrição somente leitura.
- `admin.html` (aba `t9`); `cliente.html` (seção "Meus treinos (montagem
  estruturada)": versão atribuída em somente leitura + registro de execução
  feito/carga/RPE/observação).
- **Validação**: 92/92 + smoke 25/25 (`docs/validacao-etapa-5.md`).
- **Commits**: 7 — mergeados no PR #5.

### Etapa 6 — Dashboards (branch `feature/dashboards-etapa-6` — PR #6 mergeado em 2026-12-05)

- `dashboards.js` (NOVO): estados de tela (`dashEstado()` — carregando, vazio,
  erro com "Tentar novamente", sem permissão, offline via `navigator.onLine` +
  ouvintes `online`/`offline`); dashboard do aluno (treino do dia, módulos em
  andamento, histórico, evolução + medidas locais, avisos de segurança, perfil/
  suporte); dashboard admin (`calcularIndicadores()` com adesão/evolução/
  inadimplência/retenção como "não confirmado", gestão de alunos por rascunho +
  trecho, relatórios CSV, auditoria local `ts_auditoria_admin` com teto de 500
  + trecho JSON no formato do nó `auditoria/`). **Nenhuma escrita no banco.**
- `cliente.html` (painel `#dash-aluno`; o aluno nunca vê rota, botão ou dado
  administrativo); `admin.html` (abas `t10` Alunos, `t11` Indicadores, `t12`
  Relatórios e auditoria; listener de leitura de `users/`; ganchos
  `auditarAdmin` nas ações existentes).
- **Validação**: 108/108 + smoke 42/42 (`docs/validacao-etapa-6.md`).
- **Commits**: 6 — mergeados no PR #6.

### Etapa 7 — Testes, revisão e entrega (branch `feature/reconstrucao-completa` — este PR)

- Backup local dos 6 builds (`/tmp/backup-entrega-final-etapa-7/20261205-081633/`).
- Validador final (`/tmp/validar-etapa-7.py`): **194/195** — 1 achado
  documentado (F-7-01, breakpoints); smoke test (`/tmp/smoke-etapa-7.js`):
  **56/56**; `node --check` em todos os JS + inline.
- Regressão com o código vivo da main: 16 métodos verbatim, 165 blocos ==
  regex, 668 itens == `previa.json`, 106 nomes == `videos.json`.
- Consolidação da entrega final neste diretório + `TESTES.md`,
  `RELATORIO-FINAL.md` (este arquivo), `PR-DESCRIPTION-FINAL.md`,
  `COMMITS-FINAL.md`, `docs/validacao-etapa-7.md`, seção da Etapa 7 no README.
- 1 tentativa de `create_branch` → 403 (bloqueio confirmado também na Etapa 7; resolvido depois — ver §7, nota histórica).
- **Nenhum arquivo de produção foi alterado nesta etapa**: o build final é byte
  a byte idêntico ao da Etapa 6, exceto pelos 5 documentos novos.
- **Commits**: 2 (só docs da Etapa 7 — ver `COMMITS-FINAL.md` §7; este PR).

## 2. Arquivos da entrega final (66 arquivos, 1,1 MB)

Inventário de `entrega-final-etapa-7-build/` — espelho da raiz do repo com as
mudanças das Etapas 2–7 aplicadas. Arquivos que vivem só na main e não estão
no build (intocados): `exercicios.js`, `previa.json`, `videos.json`,
`firebase-config.js`, `worker/index.js`, `LEIA-ME.txt`, `PLANO-30-DIAS.md`,
`*.ps1` (exceto `configurar.ps1`), `img/` original (logo, 6 capas de
categoria, 50 capas de programas, 16 capas esquemáticas de métodos, 7 fotos,
ícones, `og.png`), `.wrangler/`, `teamspancerski-microsaas.zip`.

| Arquivo | Origem | Estado |
|---|---|---|
| `index.html` | main, alterado (E2, módulos, E3, E4) | vitrine + quiz + `#mulheres` + `#metodos` + `#exercicios` |
| `produto.html` | main, alterado (E2, módulos) | detalhe + complemento de módulos |
| `cliente.html` | main, alterado (E2, módulos, E3, E4, E5, E6) | área do aluno + `#dash-aluno` |
| `admin.html` | main, alterado (E2, módulos, E3, E4, E5, E6) | painel, abas `t1`–`t12` |
| `app.js` | main, alterado (E2) | casca + auth (utilitários movidos para `shared.js`) |
| `shared.js` | NOVO (E2) | utilitários + papéis `TS.*` |
| `style.css` | main, alterado (E2) | tokens canônicos `:root` |
| `tema.css` | main, alterado (E2) | tema + acessibilidade |
| `database.rules.json` | main, **reescrito** (E2) | regras por papel, sem e-mail literal |
| `database.rules.template.json` | main, alterado (E2) | idêntico às regras |
| `configurar.ps1` | main, alterado (E2) | sem prompt de e-mail de admin |
| `.gitignore` | main, alterado (E2) | ignora `.wrangler/`, `*.zip`, `catalogo*.json`, `.env*`, `*.log` |
| `modulos-mulheres.json` | NOVO (módulos) | 10 módulos, metadados editoriais |
| `mulheres.js` | NOVO (módulos) | seção, filtros, `videoAprovado()`, progresso local |
| `img/capas/*.svg` | NOVOS (módulos, 10) | capas tipográficas dos módulos |
| `metodos.json` | NOVO (E3) | 16 fichas verbatim + 17 a definir |
| `metodos.js` | NOVO (E3) | grade, ficha, `linkFichaMetodo()` |
| `img/capas-metodos/*.svg` | NOVOS (E3, 16) | capas tipográficas dos métodos |
| `exercicios.json` | NOVO (E4) | 106 exercícios, 40 vídeos pendentes |
| `biblioteca.js` | NOVO (E4) | busca/filtros/ficha, `videoAprovadoEx()` |
| `treinos.json` | NOVO (E5) | 54 programas-modelo v1 |
| `montagem.js` | NOVO (E5) | editor, versão, atribuição, execução |
| `dashboards.js` | NOVO (E6) | dashboards aluno/admin, sem escrita no banco |
| `push-exercicios.py` | NOVO (E4) | script de push da Etapa 4 (sem token) |
| `metodos.md`, `exercicios.md`, `montagem.md`, `modulos-mulheres.md`, `dashboards.md` | NOVOS | fichas editoriais por etapa |
| `docs/fundacao-etapa-2.md`, `docs/catalogo.md`, `docs/app-check.md`, `docs/seguranca-webhook.md`, `docs/regras-migracao.md` | NOVOS (E2) | docs de fundação |
| `docs/validacao-etapa-2.md` … `docs/validacao-etapa-7.md` | NOVOS | validações por etapa |
| `README.md` | main, alterado (E2–E7) | documentação das etapas |
| `COMMITS.md`, `PR-DESCRIPTION.md` | NOVOS (E6) | plano da Etapa 6 (mantidos como registro) |
| `TESTES.md`, `RELATORIO-FINAL.md`, `PR-DESCRIPTION-FINAL.md`, `COMMITS-FINAL.md` | NOVOS (E7) | entrega final |
| `docs/validacao-etapa-7.md` | NOVO (E7) | validação da Etapa 7 |

## 3. O que NÃO foi alterado (em nenhuma etapa)

- `exercicios.js` — os 16 métodos (`MT`) e a regex (`MR`/`metId`/`blocoInfo`)
  preservados integralmente; verificado byte a byte contra a main em todas as
  etapas (Etapa 7: regras verbatim nos 16 + 165 blocos == regex viva).
- `previa.json` — os 44 programas intactos; os modelos vivem em `treinos.json`.
- `videos.json` — os 106 nomes intactos, todos com URL vazia; os vídeos
  pesquisados vivem em `exercicios.json`/`modulos-mulheres.json`.
- `worker/index.js` — webhook intocado (endurecimento é só proposta em
  `docs/seguranca-webhook.md`); `firebase-config.js` intocado.
- Nenhuma prescrição, progressão ou regra de treinamento criada ou alterada.
- Nenhum aluno, venda, lead ou indicador inventado — o que não tem dado no
  servidor está marcado "não confirmado", nunca preenchido com zero ou
  estimativa disfarçada.
- Nenhuma chave, credencial, pagamento ou segredo tocado (token do webhook,
  `SA_JSON`, API keys). Nenhum conteúdo existente excluído, substituído ou
  desativado. `img/logo.svg` (marca vermelha divergente) não foi usado nem
  apagado. Os 10 módulos são produtos novos, distintos dos programas
  existentes.

## 4. Testes (números consolidados)

| Etapa | Verificações | Smoke funcional |
|---|---|---|
| 2 — Fundação | 80/80 | — |
| 3 — Métodos | 122/122 | — |
| 4 — Exercícios | 78/78 | — |
| 5 — Montagem | 92/92 | 25/25 |
| 6 — Dashboards | 108/108 | 42/42 |
| **7 — Testes finais** | **194/195** (1 achado documentado, F-7-01) | **56/56** |
| **Total** | **674/675** | **123/123** |

Detalhes da Etapa 7 em `TESTES.md` e `docs/validacao-etapa-7.md`.
Validadores e smoke tests das etapas: `/tmp/validar-*.py`,
`/tmp/smoke-*.js` (referenciados nos docs de validação de cada etapa).

## 5. Pendências consolidadas (decisões do Jeronimo)

### P — Módulos para mulheres (P-1–P-8)

- **P-1 Posicionamento**: os 10 módulos são produtos distintos dos programas
  similares existentes (baixo-impacto-mulheres, treino-15, mobilidade-flex,
  alongamento-10, pernas-gluteos-15, abdomen-10, lipedema, emagrecimento-10,
  desafio-prancha, cardio-sem-impacto)? Regra adotada: distintos; nada
  existente muda.
- **P-2 Prévia**: entram em `previa.json` ou a prévia é só editorial?
  Recomendação: só editorial.
- **P-3** Preços + gatilho de cada módulo + `ativo: false` até aprovação.
- **P-4** Séries/reps/tempo/intervalo/frequência de cada exercício + dias do
  Desafio 7 dias (proposta por exercícios, a validar).
- **P-5** Textos finais de `avisoMedico` (8 e 9) + `descricao`/`publicoAlvo` de
  cada módulo.
- **P-6** Vídeos: um por exercício ou um por módulo, e quem valida (status
  aprovado só com validação manual).
- **P-7** Capas tipográficas: aprovar padrão e logo real; foto real só depois.
- **P-8** Confirmar WhatsApp do CTA (5549991901800 vs 55499991901800 citado num
  relatório de teste). O CTA da entrega usa `wa.me/5549991901800`, igual ao
  ZAP em `firebase-config.js`.
- **Cadastro no banco (Camada A, não feito)**: `produtos/{id}` + `conteudo/{id}`
  dos 10 módulos (seed/editor) — sem isso, os módulos aparecem na vitrine
  como "Em breve — aguardando liberação".

### M — Métodos (M-1–M-4)

- **M-1** Definir os 17 métodos restantes (nome + regra de cada um). Só existem
  16 no código; nada foi inventado.
- **M-2** Validar `nivel` de cada método (hoje "a definir pelo Jeronimo" nos
  16) e os rótulos editoriais `objetivo` / `tipoDeEstimulo`.
- **M-3** Aprovar as 16 capas tipográficas (status `a validar`).
- **M-4** ~~Confirmar a migração de `metodoId` explícito~~ — **feita na Etapa 5**
  (165 blocos com `metodoId` explícito, conferidos contra a regex viva).

### E — Exercícios (E-1–E-6)

- **E-1** Validar `grupoMuscular`, `padraoMovimento`, `equipamento`, `nivel`,
  `instrucoes` e `errosComuns` dos 106 exercícios (hoje todos "não confirmado" /
  "a validar pelo Jeronimo").
- **E-2** Validar os 40 vídeos pesquisados (canal, duração e observações no
  consolidado: vários fora da faixa de 15 s–2 min, alguns com tom/idioma a
  confirmar, um com demonstração em banco/cama e canal voltado a homens). Só
  após a validação manual o status vira `aprovado` e o embed aparece.
- **E-3** "Agachamento com apoio" (M8) não está entre os 106 de `videos.json`:
  decidir se entra na biblioteca (e em `videos.json`) ou se o módulo 8 usa
  "Agachamento profundo com apoio". O vídeo pesquisado (bfSstlRtEQ0) vive só em
  `modulos-mulheres.json` por enquanto. Herdada como T-6.
- **E-4** Pesquisar vídeos para os 66 exercícios sem vídeo (ou decidir que
  ficam sem vídeo). Nenhuma URL foi inventada.
- **E-5** Confirmar a grafia canônica dos 2 nomes reconciliados (Agachamento
  sumô / Cachorro-pássaro) — a grafia de `videos.json` foi mantida.
- **E-6** Renderização visual da biblioteca não conferida em navegador.

### T — Montagem (T-1–T-10)

- **T-1** Os 668 itens dos 44 programas têm o nome vazio em `previa.json`
  (`exercicioId: null`). O nome real vive em `conteudo/{id}.itens` no Realtime
  Database (fora do repo). Decidir: importar de lá ou preencher no editor
  (aba t9). Até lá, o aluno vê "Exercício a validar pelo Jeronimo" nos itens
  sem nome — o treino estruturado ainda não substitui a sessão atual.
- **T-2** Divisão semanal real: só `emagrecimento-60` tem ciclos; os outros 43
  usam "Semana base" (a validar pelo Jeronimo).
- **T-3** Título comercial dos 44 programas vive em `produtos/{id}.titulo`
  (RTDB): o campo `titulo` dos modelos está como "a validar pelo Jeronimo".
- **T-4** Prescrição (frequência/progressão) dos 44 vive em
  `conteudo/{id}.prescricao` (RTDB): `prescricao: []` nos modelos.
- **T-5** Migração para o servidor: nós `prescricoes/` e `execucoes/` no RTDB +
  regras + fim do rascunho local de atribuição. Herdada como D-5.
- **T-6** "Agachamento com apoio" sem `exercicioId` (E-3 herdada).
- **T-7** Vídeos dos módulos seguem todos `pendente`; `tempoEstimadoMin` dos
  módulos é `null` até validar séries/reps.
- **T-8** Atribuição em lote usa uid/e-mail digitado — sem busca de alunos no
  banco (a Etapa 6 ligou a busca à aba t10, mas a atribuição em si segue por
  trecho).
- **T-9** Renderização visual do editor (aba t9) e da sessão atribuída não
  conferida em navegador.
- **T-10** O campo `metodoSugeridoPor` registra a fonte da sugestão; blocos
  migrados registram a origem em `migracao`.

### D — Dashboards (D-1–D-8)

- **D-1** Renderização visual dos dois dashboards não conferida em navegador.
- **D-2** `renderDashAluno()` re-renderiza por tentativas (até 5×, 1,5 s) até
  `TREINOS`/`MULHERES` carregarem — `montagem.js`/`mulheres.js` não oferecem
  gancho de "dados prontos".
- **D-3** Medidas do aluno (`ts_medidas_{uid}`) só existem neste aparelho; sem
  validação de faixa (qualquer texto é aceito).
- **D-4** O histórico do modelo anterior (`ts_{uid}_{id}`) não tem data:
  sessões antigas aparecem como "data não registrada".
- **D-5** Migração para o servidor (herda T-5): nós `prescricoes/`,
  `execucoes/{uid}`, `medidas/{uid}` e `auditoria/` no RTDB + fim dos
  rascunhos locais. As regras da Etapa 2 já reservam esses nós (aluno
  lê/escreve só os próprios em `execucoes`/`medidas`; admin lê
  `execucoes`/`medidas` e lê/escreve `prescricoes`/`auditoria`) — falta só o
  código de escrita e a decisão de quando ligar.
- **D-6** Comentários em `montagem.js` ainda dizem que a escrita de
  `prescricoes/` "é a migração da Etapa 6" — desatualizado; corrigir o
  comentário quando a migração D-5 for feita (`montagem.js` estava congelado
  na Etapa 7).
- **D-7** Inadimplência/retenção/adesão/evolução no admin dependem de assinatura
  (inexistente) e da migração D-5; sem elas, seguem "não confirmado".
- **D-8** Push barrado (403 do GitHub App) — **resolvido em 2026-12-05** com a
  instalação do app Meta Muse AI; PRs #1–#6 criados e mergeados na main.
  **Ver §7 (nota histórica).**

### F — Achados da Etapa 7 (novos)

- **F-7-01** Breakpoints 1024/768/480 não consolidados: o CSS mantém
  1023/900/760/560/520 por decisão documentada da Etapa 2 (consolidação adiada
  para uma etapa com QA visual). Consolidar numa etapa com revisão visual em
  navegador.
- **F-7-02** Quirk da regex viva: título "Tri-set (N voltas)" resolve para
  `circuito` (`/voltas/` vem antes de `/tri-?set/` em `MR`). Comportamento
  original de `exercicios.js`, preservado por desenho; os 165 blocos são
  consistentes com ele e o editor permite corrigir o `metodoId`. Mudar a ordem
  de `MR` exigiria tocar em `exercicios.js` e revalidar os 165 blocos — decisão
  do Jeronimo.

## 6. Riscos e próximos passos

### Riscos

| Risco | Impacto | Mitigação / estado |
|---|---|---|
| Push barrado (403) — resolvido em 2026-12-05 | Nada chegava ao GitHub sem destravar a permissão | Roteiro no §7 (nota histórica); PRs #1–#6 mergeados |
| Regras novas não publicadas | Até publicar, valem as regras antigas (e-mail literal, S-01) | Publicar via console/`firebase deploy --only database` numa janela de manutenção (`docs/regras-migracao.md`) |
| Primeiro admin não promovido | Ninguém administra (nem o painel abre os dados) | Promover o uid no console antes de usar o admin |
| `.wrangler/` e zip no histórico | Id da conta Cloudflare segue nos commits antigos | Saíram da árvore; reescrever o histórico exige `filter-repo` + aprovação explícita |
| Webhook sem assinatura (S-02) | Token estático na URL; quem obtiver concede/revoga acessos | Proposta em `docs/seguranca-webhook.md`, não implementada — só com aprovação |
| App Check não ativado | Criação anônima de leads/funil sem limite por IP | Ativar no console (`docs/app-check.md`) |
| Validação manual de vídeos | 40 vídeos pendentes + 66 sem vídeo; embed só após aprovação | Priorizar exercícios dos programas mais vendidos (E-2/E-4) |
| T-1 (668 nomes vazios) | Treino estruturado não substitui a sessão atual | Importar `conteudo/{id}.itens` do RTDB ou preencher no editor |
| Programas de saúde sem revisão clínica | Jurídico/saúde (artrite, bursite, lipedema) | Revisão profissional antes de vender (já sinalizado no PLANO-30-DIAS) |
| Polling de 8 s na área do aluno | Custo de leitura no plano Spark | Trocar polling por listener (Etapa 6 manteve o padrão atual) |
| Prévia pública completa (S-05) | Estrutura de treinos paga exposta na vitrine | Prévia resumida (sem séries/reps) — decisão pendente (P-2) |

### Próximos passos (ordem sugerida, após o merge)

1. **Aprovar o PR final (Etapa 7)** — os PRs #1–#6 já foram aprovados e
   mergeados — e publicar as regras + promover o primeiro admin
   (`docs/regras-migracao.md`).
2. **Decidir P-1–P-8** (posicionamento, preços, gatilhos, prévia) e **M-1–M-3**
   (17 métodos, níveis, capas) — destravam o cadastro dos módulos no banco
   (Camada A) e a ativação (`ativo: false` → `true`).
3. **Validar os 40 vídeos** (E-2) e preencher séries/reps (P-4) — destravam
   embeds e `tempoEstimadoMin` dos módulos.
4. **Resolver T-1** (importar nomes de `conteudo/{id}.itens`) — destrava o
   treino estruturado como substituto da sessão atual.
5. **Migração D-5/T-5** (prescrições, execuções, medidas e auditoria no
   servidor) — fim dos rascunhos locais; adesão/evolução passam a ser
   calculáveis (D-7).
6. **QA visual em navegador** (D-1/E-6/T-9 + F-7-01) — renderização das
   páginas, capas e consolidação dos breakpoints.
7. **App Check + endurecimento do webhook** (S-02) — só com aprovação explícita,
   pois mexem em configuração sensível.
8. **Decidir assinatura/mensalidade** (item 7 da auditoria): hoje é pagamento
   único; inadimplência/retenção só fazem sentido com assinatura.

## 7. Roteiro exato — destravar o 403 e executar os pushes/PRs (nota histórica)

> **Nota histórica (2026-12-05): o bloqueio 403 foi resolvido com a instalação
> do app Meta Muse AI no GitHub (ElyonRise), que destravou a escrita em
> Conteúdo. Os PRs #1–#6 foram criados e mergeados na main (HEAD `01047f1e`).
> O roteiro abaixo fica registrado como histórico de como a execução foi
> feita.**

### 7.1 O bloqueio (fato, verificado em todas as etapas)

- `create_branch` e `push_files` retornam **403 "Resource not accessible by
  integration"** em todas as tentativas (Etapas 2, 3, 4, 5, 6 e 7 — 1 tentativa
  por etapa, no máximo). Última tentativa: 2026-12-05, `create_branch`
  `feature/reconstrucao-completa` a partir de `main` → 403.
- Causa: a instalação do **Muse GitHub App** no repositório
  `ElyonRise/teamspancerski-microsaas` não tem escrita em **Conteúdo**
  (Contents: read-only ou ausente). Leitura funciona (repo, commits e arquivos
  foram lidos via conector em todas as etapas).
- **Não usar nenhuma rota alternativa de autenticação** (sem PAT/token pessoal,
  sem credencial embutida). O destrave é de permissão da instalação, não de
  credencial.

### 7.2 Destravar a permissão (quem: dono da conta `ElyonRise` / admin do repo)

1. Abrir **GitHub → Settings → Applications → Installed GitHub Apps → Muse**
   (ou `https://github.com/settings/installations`) e clicar em **Configure**
   na instalação do Muse.
2. Em **Repository access**, confirmar que `ElyonRise/teamspancerski-microsaas`
   está selecionado (se estiver "All repositories", manter; se for seleção,
   incluir o repo).
3. Em **Permissions → Contents**, mudar para **Read and write** e salvar.
   (Se a instalação foi criada com um conjunto fixo de permissões e o GitHub
   não permitir a troca por ali, desinstalar e reinstalar o app pelo fluxo de
   conexão do Muse, marcando Contents: Read and write na instalação.)
4. Verificar o destrave: pedir ao agente `create_branch` de teste
   (ex.: `feature/teste-permissao`) — se criar, apagar a branch de teste em
   seguida; se voltar 403, a permissão não mudou (revisar passos 2–3 ou
   verificar se há SAML/SSO ou regra de proteção de branch bloqueando).
5. Alternativa sem o App (se o destrave do App não for possível): um
   colaborador com escrita no repo aplica os mesmos commits a partir da
   máquina dele com `git` (os diretórios de build locais são a fonte; os
   commits atômicos estão em `COMMITS-FINAL.md`). Nunca commitar com
   credencial de terceiros neste ambiente.

### 7.3 Ordem de execução (7 PRs, um por etapa, sempre com rebase)

Regra geral: **cada branch nasce da `main` atualizada, com as branches
anteriores já mergeadas; antes de abrir o PR, rebasear sobre a `main` com
elas mergeadas** — senão o diff incluirá os arquivos das etapas anteriores.
Cada PR é **draft** até a aprovação; **merge só com aprovação explícita do
Jeronimo**; nada vai para produção sem ele aprovar o deploy. Estado em
2026-12-05: as linhas 1–6 estão executadas e mergeadas (PRs #1–#6); falta só
a linha 7 (este PR).

Os commits atômicos de cada etapa estão em `COMMITS-FINAL.md` (e nos
`COMMITS.md` de cada build). Os arquivos-fonte de cada etapa são os diretórios
de build locais (`workspace/*-build/`); a entrega final
(`entrega-final-etapa-7-build/`) é a fusão de todos, para validação.

| # | Branch (a partir da main atualizada) | Conteúdo (delta) | PR |
|---|---|---|---|
| 1 | `feature/fundacao-etapa-2` | 8 commits (Etapa 2: `.gitignore`, remoção de `.wrangler/`+zip, tokens, `tema.css`, `shared.js`/`app.js`, páginas, regras, docs) | draft → `main` |
| 2 | `feature/modulos-mulheres` | Delta dos módulos (ver `COMMITS-FINAL.md` §3): `modulos-mulheres.json`, `mulheres.js`, 10 capas, `modulos-mulheres.md`, `index.html`, `produto.html`, `cliente.html`, `admin.html` | draft → `main` |
| 3 | `feature/metodos-etapa-3` | 8 commits (Etapa 3: `metodos.json`, `metodos.js`, 16 capas, `metodos.md`, páginas, admin t7, docs) — rebasear sobre a main com 1+2 mergeadas | draft → `main` |
| 4 | `feature/exercicios-etapa-4` | 7 commits (Etapa 4: `exercicios.json`, `biblioteca.js`, `exercicios.md`, páginas, admin t8, docs) — rebasear sobre a main com 1–3 mergeadas | draft → `main` |
| 5 | `feature/montagem-etapa-5` | 7 commits (Etapa 5: `treinos.json`, `montagem.js`, `montagem.md`, admin t9, aluno, docs) — rebasear sobre a main com 1–4 mergeadas | draft → `main` |
| 6 | `feature/dashboards-etapa-6` | 6 commits (Etapa 6: `dashboards.js`, aluno, admin t10–t12, `dashboards.md`, docs) — rebasear sobre a main com 1–5 mergeadas | draft → `main` |
| 7 | `feature/reconstrucao-completa` | 2 commits (Etapa 7: só docs — `TESTES.md`, `RELATORIO-FINAL.md`, `PR-DESCRIPTION-FINAL.md`, `COMMITS-FINAL.md`, `docs/validacao-etapa-7.md`, seção da Etapa 7 no README) — rebasear sobre a main com 1–6 mergeadas | **PR final** (draft → `main`, texto em `PR-DESCRIPTION-FINAL.md`) |

Detalhes por etapa (arquivo a arquivo, mensagens de commit e o que NÃO entra
em cada PR): ver `COMMITS-FINAL.md`.

Atenção aos pontos sensíveis na execução:

- O commit 2 da Etapa 2 **apaga** `.wrangler/cache/wrangler-account.json` e
  `teamspancerski-microsaas.zip` da árvore (o histórico os mantém; reescrever
  o histórico exige aprovação explícita à parte).
- A fusão dos módulos na Etapa 3 corrige um bug latente do build de módulos
  (`admin.html` da t6 precisa carregar `mulheres.js`) — levar o carregamento
  para a branch `feature/modulos-mulheres` (ver `docs/validacao-etapa-3.md`).
- `push-fundacao.py` (build da Etapa 2) e `push-exercicios.py` (build da Etapa
  4) reexecutam os commits na ordem quando a permissão for destravada — usar
  os scripts ou aplicar os commits manualmente a partir dos builds.
- Depois de cada merge, **revalidar** com o validador da etapa seguinte antes
  de abrir o próximo PR (os validadores estão em `/tmp/validar-*.py` e os
  docs de validação em `docs/validacao-etapa-N.md`).

### 7.4 Depois do merge final

1. Publicar `database.rules.json` no console do Firebase (ou
   `firebase deploy --only database`) numa janela de manutenção.
2. Promover o primeiro admin (`users/{uid}/role = 'admin'`) no console.
3. Ativar o App Check (quando decidido).
4. Só então decidir o deploy em produção (Cloudflare Pages) — **com aprovação
   explícita do Jeronimo**, separada do merge.

## 8. Confirmação final

- **Etapas 2–6 foram para a `main`**: HEAD `01047f1e` (merge do PR #6,
  2026-12-05). Este PR final (Etapa 7) ainda não foi mergeado — merge só com
  aprovação explícita do Jeronimo.
- **Nada foi publicado em produção**: nenhum deploy, nenhuma regra publicada,
  nenhum cadastro no banco, nenhum vídeo aprovado, nenhum módulo ativado
  (todos `ativo: false`).
- **Nada foi excluído ou alterado do conteúdo existente**: 16 métodos, 44
  programas, 106 exercícios e 668 itens de prévia verificados contra a main
  (Etapa 7, §4–§5 de `TESTES.md`).
- **Nenhum dado inventado**: alunos, vendas, indicadores e prescrições só
  existem quando há fonte; o resto está marcado "não confirmado" / "a validar
  pelo Jeronimo".
- **Nenhum segredo tocado**: sem PAT/token, sem alteração de chaves, webhook
  ou pagamentos.
- **Fatos vs. suposições**: tudo o que está neste relatório como fato foi
  verificado em arquivo, linha ou resposta do conector e está referenciado
  (etapa, arquivo, seção). O que não pôde ser verificado está marcado
  **"não confirmado"** (ex.: existência/embebedabilidade real dos 40 vídeos,
  renderização visual em navegador, permissões reais das regras no emulador,
  conteúdo ao vivo do RTDB — `produtos`, `conteudo`, `acessos`, `vendas`,
  `leads` — que nunca foi lido, pois não há conector para o Firebase do
  projeto).
