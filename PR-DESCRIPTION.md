# Etapa 5 — Montagem de treinos: editor estruturado, versionamento e atribuição

Branch: `feature/montagem-etapa-5` (a partir da main `0b270b51`).
PR: draft de `feature/montagem-etapa-5` → `main` (a abrir após o push).

> **DRAFT — não mergear sem aprovação final do Jeronimo. Nada está publicado.**
> Esta branch não altera a main nem a produção.

> **Nota histórica (2026-12-05)**: o bloqueio 403 do GitHub App existia no
> build local e foi resolvido com a instalação do app Meta Muse AI; branch e
> PR criados em 2026-12-05.

## O que muda

- **Programas-modelo v1**: novo `treinos.json` com 54 modelos
  (44 programas de `previa.json` + 10 módulos para mulheres), todos em
  rascunho, versão 1. Estrutura: programa → semanas → sessões (A/B/C) →
  blocos → itens. Cada bloco carrega `metodoId` como **campo explícito**
  (um dos 16) — migrado da regex `metId()` de `exercicios.js`, que passa
  a ser só sugestão no editor. O tempo estimado de cada bloco é o de
  `blocoInfo()` — **o mesmo método, nome e tempo de hoje**.
- **Os 668 itens preservam o nome vazio de `previa.json`**
  (`exercicioId: null`): nenhum nome foi inferido. O nome real vive em
  `conteudo/{id}.itens` no banco (fora do repositório) — ver pendência
  T-1. Campos novos do item (carga-alvo, tempo sob tensão, cadência,
  RIR/RPE) nascem vazios.
- **Editor estruturado** (`montagem.js` + aba `t9` no admin): semanas,
  sessões, blocos com `metodoId` explícito e botão "Sugerir pela regex",
  itens com exercício da biblioteca; duplicar treino; **cada salvamento
  gera uma versão** (instantâneo anterior arquivado); **atribuição
  individual ou em lote apontando para uma versão**. O editor salva
  rascunho local e gera o trecho JSON para o PR — **não escreve no
  banco**. A escrita de `prescricoes/` no banco é a migração da Etapa 6.
- **Área do aluno**: seção "Meus treinos (montagem estruturada)" com a
  versão atribuída (ou o modelo v1 dos programas já liberados) em
  **somente leitura**, e registro de execução — feito, carga usada, RPE
  e observação por série/exercício — salvo só neste aparelho. O aluno
  nunca edita a prescrição.
- **Módulos para Mulheres como parte da montagem**: os 10 módulos entram
  em `treinos.json` como modelos v1 (76 itens, exercícios, métodos e
  vídeos pendentes herdados); o Desafio 7 dias vira 7 sessões.

## O que NÃO muda

- `exercicios.js` (16 métodos + regex intactos), `previa.json` (44
  programas intactos), `videos.json`, `database.rules.json`,
  `worker/index.js`, `firebase-config.js`, `modulos-mulheres.json`,
  `mulheres.js`, `metodos.json`, `metodos.js`, `exercicios.json`,
  `biblioteca.js`, `shared.js`, `app.js`, `style.css`, `tema.css`,
  `produto.html`, `index.html`.
- Nenhuma prescrição, progressão ou regra de treinamento criada ou
  alterada. Nenhuma chave, credencial ou pagamento tocado.
- Sequenciamento: este PR assume `feature/fundacao-etapa-2`,
  `feature/modulos-mulheres`, `feature/metodos-etapa-3` e
  `feature/exercicios-etapa-4` já mergeadas na main (`0b270b51`); esta
  branch foi criada a partir dela, sem rebase pendente. O diretório de
  build desta etapa carrega a união dos cinco trabalhos só para validação
  local.

## Testes

- **Verificações automatizadas** (`docs/validacao-etapa-5.md`, validador
  em `validar-montagem-etapa-5.py`): **92/92 passaram** — JSON válido; 54
  modelos; 668 linhas reconstruídas do modelo idênticas a `previa.json`
  (ordem e conteúdo); `metodoId` e tempo dos 165 blocos conferidos contra
  `metId()`/`blocoInfo()` do `exercicios.js` vivo; referências
  (`exercicioId`, `metodoId`) conferidas; `node --check` em `montagem.js`
  e nos scripts inline das 3 páginas; ausência de escrita no banco
  verificada (`montagem.js` e aba `t9` sem `DB()`); arquivos proibidos
  intocados (comparação byte a byte com a base da Etapa 4).
- **Smoke test funcional** (`/tmp/smoke-montagem-etapa-5.js`): **25/25
  passaram** — validação estrutural (aceita/rejeita), sugestão pela
  regex viva, versionamento (v1 arquivada ao criar v2), duplicação,
  atribuição (aponta `treinoId`+`versao`, rejeita versão desatualizada),
  execução registrada em localStorage **sem alterar o treino**.

## Pendências / riscos (ler antes de aprovar)

1. **T-1** Os 668 itens dos 44 programas estão sem nome
   (`exercicioId: null`). Decidir: importar os nomes de
   `conteudo/{id}.itens` (RTDB) na Etapa 6 ou preencher no editor (aba
   t9). Até lá, o treino estruturado não substitui a sessão atual do
   aluno — os itens aparecem como "a validar pelo Jeronimo".
2. **T-2** Divisão semanal real: só `emagrecimento-60` tem ciclos; os
   outros 43 usam "Semana base".
3. **T-3/T-4** Título comercial e prescrição (frequência/progressão) dos
   44 vivem no RTDB, fora do repositório.
4. **T-5** Migração para o servidor (Etapa 6): `prescricoes/` e
   `execucoes/` no RTDB + regras (aluno lê só o atribuído, escreve só a
   própria execução).
5. **T-6** "Agachamento com apoio" (M8) segue sem `exercicioId` (E-3).
6. **T-7** Vídeos dos módulos seguem `pendente`; tempo dos módulos é
   `null` até validar séries/reps.
7. Renderização visual da aba `t9` e da sessão atribuída não foi
   conferida em navegador (validação estática nesta etapa).
