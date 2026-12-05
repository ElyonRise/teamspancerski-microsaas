# Montagem de treinos — Etapa 5

Data: 2026-12-05. Branch: `feature/montagem-etapa-5` (a partir da
main `0b270b51`). Status: construído e validado localmente; branch e PR
draft criados em 2026-12-05. **Nada publicado; nada na main.**

## O que é

Editor estruturado de treinos, na forma:

```
Programa -> semanas -> sessões (A/B/C) -> blocos (metodoId explícito) -> itens
```

Um item de exercício tem: `exercicioId` (da biblioteca da Etapa 4),
`series`, `reps` (texto livre, como hoje), `cargaAlvo`, `descanso`,
`tempoSobTensao`, `cadencia`, `rirRpe`, `observacao`. Os campos novos
nascem **vazios** — nunca preenchidos por inferência.

## Arquivos

- `treinos.json` — 54 programas-modelo v1 (todos em rascunho, versão 1):
  44 programas de `previa.json` + 10 módulos para mulheres.
- `montagem.js` — editor, versionamento, atribuição e execução do aluno.
- `admin.html` — nova aba `t9` "Montagem de treinos" (editor estruturado,
  duplicar, nova versão, atribuir, gerar trecho). **Não escreve no banco.**
- `cliente.html` — seção "Meus treinos (montagem estruturada)": o aluno vê
  a versão atribuída e registra a execução (feito, carga usada, RPE,
  observação por série/exercício), salva só neste aparelho. **A prescrição
  é somente leitura para o aluno** — o registro de execução nunca escreve
  no treino.
- `docs/validacao-etapa-5.md` — verificações da Etapa 5.

## metodoId explícito (migração da regex)

Antes, o método de um bloco era detectado por regex em `metId()`
(`exercicios.js`, objeto `MR`). Agora cada bloco de `treinos.json` carrega
`metodoId` como campo explícito (um dos 16). A migração usou a própria
regex — `/tmp/migrar-previa.js` rodou o `exercicios.js` real do repo e
calculou `metId()` + `blocoInfo()` para os 165 blocos dos 44 programas; o
validador confere todos de novo contra o código vivo. A regex continua
existindo e virou **sugestão** no editor (botão "Sugerir pela regex"):
o valor gravado é sempre o escolhido pelo treinador.

Distribuição dos 165 blocos migrados: aquecimento 36, alongamento 40,
circuito 17, series 18, fluxo 13, isometria 8, biset 7, intervalado 7,
unilateral 4, cardio 3, triset 3, amrap 3, tempo 2, pico 2, piramide 1,
emom 1 — os 16 métodos aparecem.

## Regras de derivação da migração (nada inventado)

- **R-SEMANA**: marcadores `Ciclo N (semanas X–Y)` no título do bloco
  criam entradas de semana (só `emagrecimento-60` tem ciclos). Sem ciclo,
  uma única semana "Semana base" — divisão semanal a validar pelo Jeronimo.
- **R-SESSAO**: marcadores `Treino A/B/C`, `Sessão A/B` e `Sessões N e M`
  no título do bloco criam sessões. Blocos sem marcador (Aquecimento,
  Volta à calma, Fluxo, Circuito…) pertencem à sessão do bloco marcado
  mais próximo: o anterior, ou o primeiro da semana quando não há
  anterior. Sem nenhum marcador no programa, sessão única.
- **R-BLOCO**: título copiado literalmente; `tempoEstimadoMin` é o de
  `blocoInfo()` — o mesmo tempo exibido hoje na vitrine/área do aluno.
- **R-ITEM (previa)**: os 668 itens têm o nome **vazio** em `previa.json`
  — o campo é preservado vazio e `exercicioId` nasce `null`. Nenhum nome
  foi inferido (ver T-1).
- **R-MODULO**: exercícios agrupados em blocos por `metodoId`
  consecutivo; o título do bloco é o nome do método (registrado em
  `tituloDerivadoDe`). Módulo 10 (Desafio 7 dias): `dias[]` viram 7
  sessões. `tempoEstimadoMin` é `null` (séries/reps não validados).

## Versionamento e atribuição

- Cada salvamento gera uma versão: `novaVersao()` incrementa `versao` e
  arquiva o instantâneo anterior em `historicoVersoes`.
- A atribuição aponta para **uma versão** (`treinoId` + `versao`).
- Atribuição individual ou em lote (um aluno por linha, uid ou e-mail).
- **Nesta fase a atribuição é rascunho local + trecho JSON versionado**:
  o admin gera as prescrições, guarda o rascunho neste aparelho e cola o
  trecho no PR; o aluno importa o trecho na Área do aluno (fica salvo só
  neste aparelho). A escrita de `prescricoes/` no Realtime Database e as
  regras correspondentes são a migração da **Etapa 6** —
  `database.rules.json` não muda aqui.
- Uma versão só pode ser atribuída depois de existir em `treinos.json`
  (ou seja, depois do PR): `atribuirTreino()` recusa a versão quando ela
  não é a atual do arquivo — o fluxo é editar → nova versão → gerar
  trecho → PR → atribuir.
- Modelos de programas liberados: se o aluno já tem acesso ao programa
  (`acessos`), a Área do aluno mostra a "versão estruturada (modelo v1)"
  dele, em somente leitura, com registro de execução local.

## Módulos para Mulheres como parte da montagem

Os 10 módulos entram em `treinos.json` como programas-modelo v1
(`origem: 'modulos-mulheres'`), com exercícios, `metodoId`, vídeos
pendentes e avisos herdados de `modulos-mulheres.json` — 76 itens no total.
Na aba `t9` eles aparecem com o filtro "Módulos para Mulheres"; na Área
do aluno, continuam na seção "Módulos para Mulheres" (via `mulheres.js`)
e ganham a versão estruturada quando atribuídos como treino.

## O que NÃO muda

`exercicios.js` (MT + regex intactos), `previa.json` (44 programas
intactos — os modelos vivem em `treinos.json`), `videos.json`,
`database.rules.json`, `worker/index.js`, `firebase-config.js`,
`modulos-mulheres.json`, `mulheres.js`, `metodos.json`, `metodos.js`,
`exercicios.json`, `biblioteca.js`, `shared.js`, `app.js`, `style.css`,
`tema.css`, `produto.html`, `index.html`. Nenhuma prescrição, progressão
ou regra de treinamento foi inventada: toda lógica de prescrição usa os
conteúdos e regras já existentes, ou parâmetros "a validar pelo Jeronimo".

## Pendências

- **T-1** Os 668 itens dos 44 programas têm o nome vazio em
  `previa.json` (`exercicioId: null`). O nome real de cada exercício vive
  em `conteudo/{id}.itens` no Realtime Database (não está no repositório).
  Decidir: importar de lá na Etapa 6 ou preencher no editor (aba t9).
  Até lá, o aluno vê "Exercício a validar pelo Jeronimo" nos itens sem
  nome — o treino estruturado ainda não substitui a sessão atual.
- **T-2** Divisão semanal real: só `emagrecimento-60` tem ciclos; os
  outros 43 programas usam "Semana base" (a validar pelo Jeronimo).
- **T-3** Título comercial dos 44 programas vive em `produtos/{id}.titulo`
  (RTDB, fora do repositório): o campo `titulo` dos modelos está como
  "a validar pelo Jeronimo" e a vitrine continua usando o título do banco.
- **T-4** Prescrição (frequência/progressão) dos 44 vive em
  `conteudo/{id}.prescricao` (RTDB, fora do repositório): `prescricao: []`
  nos modelos, com a origem registrada em `prescricaoNota`.
- **T-5** Migração para o servidor (Etapa 6): nós `prescricoes/` e
  `execucoes/` no RTDB + regras de leitura/escrita (aluno lê só o
  atribuído; aluno escreve só a própria execução; admin total) + fim do
  rascunho local de atribuição.
- **T-6** "Agachamento com apoio" (M8) não está entre os 106 exercícios
  (pendência E-3 da Etapa 4, herdada): `exercicioId: null` no modelo.
- **T-7** Vídeos dos módulos seguem todos `pendente` (herdado das Etapas
  2/4); `tempoEstimadoMin` dos módulos é `null` até validar séries/reps.
- **T-8** Atribuição em lote usa uid/e-mail digitado — sem busca de alunos
  no banco nesta fase (a Etapa 6 pode ligar a `users/`).
- **T-9** Renderização visual do editor (aba t9) e da sessão atribuída
  não foi conferida em navegador (validação estática nesta etapa).
- **T-10** O campo `metodoSugeridoPor` dos blocos novos registra a fonte
  da sugestão; blocos migrados registram a origem em `migracao`.
