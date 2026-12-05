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
- **Desde a Etapa 8-1 a atribuição escreve de verdade no banco**
  (`atribuirTreinoBanco()` — ver seção "Etapa 8-1" abaixo); o rascunho
  local + trecho JSON versionado continuam como exportação/fallback.
  Antes da 8-1, a atribuição era só rascunho local + trecho.
- Uma versão só pode ser atribuída depois de existir em `treinos.json`
  (ou seja, depois do PR): `atribuirTreino()` recusa a versão quando ela
  não é a atual do arquivo — o fluxo é editar → nova versão → gerar
  trecho → PR → atribuir.
- Modelos de programas liberados: se o aluno já tem acesso ao programa
  (`acessos`), a Área do aluno mostra a "versão estruturada (modelo v1)"
  dele, em somente leitura, com registro de execução no banco (Etapa 8-3).

## Etapa 8-1 — Edição real: a aba t9 salva no banco (2026-12-05)

Branch: `feature/admin-edicao-real` (a partir da main `5cbc66bd`).
`database.rules.json` **não muda** nesta parte.

- **Salvar no banco (botão principal)**: `salvarTreinoBanco()` grava o
  modelo em `conteudo/treino-estruturado-{id}` + índice em
  `conteudo/treino-estruturado-indice/{id}` (versão, salvoEm, salvoPor,
  título), numa única atualização multi-caminho. O selo "no banco vX"
  aparece na lista da t9. `treinos.json` continua como fallback: na t9,
  modelos do banco com versão maior que a do arquivo sobrescrevem o
  modelo local (`mesclarModelosBanco()`); nada é apagado do arquivo.
- **Atribuição real**: `atribuirTreinoBanco()` resolve e-mails em
  `users/` (só o admin lê; o aluno precisa ter entrado ao menos uma
  vez — e-mail sem perfil volta no erro e não ganha nada) e escreve,
  por aluno, `prescricoes/{uid}/{id}` (registro canônico, só admin) +
  espelho da versão atribuída em `conteudo/{prescId}` (presc + treino
  sem `historicoVersoes`) + concessão `acessosUid/{uid}/{prescId} =
  true`. O aluno lê o espelho porque a regra de `conteudo/$p` exige a
  concessão — e só ele tem a dele. Revogar marca `revogada` em
  `prescricoes/` e apaga espelho + concessão (o registro fica, para
  auditoria). A lista "Ver atribuições no banco" mostra as atribuições
  do treino com botão Revogar.
- **Por que `conteudo/` e não `treinos/`?** O nó `treinos/` não existe
  nas regras e seria negado por padrão. `conteudo/` é o único nó que o
  aluno já lê por concessão e que o admin já escreve. O prefixo
  `treino-estruturado-` evita colisão com ids de produto; o espelho
  usa o próprio `prescId` (prefixo `presc-`), que nunca é id de
  produto. A leitura direta de `prescricoes/{uid}/{id}` pelo próprio
  aluno é a mudança de regra da Etapa 8-3 (neste PR, com guia de
  publicação em `docs/regras-migracao-etapa-8.md`); sem ela publicada, o
  aluno só vê a prescrição via espelho — fallback funcional e
  documentado.
- **Área do aluno**: `renderTreinosAluno()` junta as prescrições do
  banco com as locais (o banco vence em caso de mesmo id) e redesenha
  quando elas chegam; `treinoDePresc()` prefere o instantâneo do
  espelho. O dashboard do aluno (`dashboards.js`) inclui as prescrições
  do banco no treino do dia, no histórico e na evolução. Desde a Etapa
  8-3, o registro de execução vai para o banco (`execucoes/{uid}`) com
  cópia local; a prescrição continua somente leitura para o aluno.
- **Auditoria**: cada ação (salvar, atribuir, revogar, nova versão,
  duplicar) é registrada em `auditoria/` no banco (só admin) e no log
  local da t12. A lista da t12 ainda lê só o log local.
- **Guarda em `cliente.html`**: chaves `presc-*` em `MEUS_IDS` não
  são produtos — `prog`/`combos` passam a exigir `o[k]` existente.
- **Testes**: `docs/validacao-etapa-8-1.md` — 52/52 verificações com
  mock do RTDB (regras de `conteudo/$p` aplicadas ao aluno); o conteúdo
  ao vivo do RTDB nunca foi lido — "não confirmado" onde for o caso.
- **Contagem corrigida**: são **669** itens com `exercicioId` null
  (668 com nome vazio + 1 com nome, "Agachamento com apoio" — T-6); os
  docs da Etapa 5 diziam 668 contando só os de nome vazio.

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
- **T-5** Migração para o servidor: **resolvida na Etapa 8** — t9 salva
  e atribui no banco (Etapa 8-1); execução e medidas do aluno migram
  para `execucoes/{uid}` e `medidas/{uid}` com sync local sem duplicar
  (Etapa 8-3); a regra que deixa o aluno ler `prescricoes/{uid}/{id}`
  direto está no arquivo neste PR, aguardando publicação no console
  (Etapa 8-3, guia em `docs/regras-migracao-etapa-8.md`). A gestão de
  alunos (t10) lê a visão do aluno do banco desde a Etapa 8-3; ativar/
  desativar continua em rascunho local + trecho.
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
- **T-11** (Etapa 8-3) Regra no arquivo, pendente de publicação:
  `prescricoes/{uid}/{id}` legível pelo próprio aluno + leitura pública
  de `conteudo/modulos-mulheres/` (guia em
  `docs/regras-migracao-etapa-8.md`). Sem publicar, o aluno lê a
  prescrição via espelho em `conteudo/{prescId}` e a vitrine lê
  `modulos-mulheres.json` — funcional, mas indireto. A t12 lista a
  auditoria do banco desde a Etapa 8-2 (com filtro e paginação desde a
  Etapa 8-3).

## Etapa 8-3 — Leitura direta da prescrição + migração da execução (2026-12-05)

- **Regras** (`database.rules.json`, só no arquivo): `prescricoes/$uid`
  com `.read: auth.uid == $uid` e `conteudo/modulos-mulheres` com
  `.read: true` (só esse prefixo). Guia de publicação em
  `docs/regras-migracao-etapa-8.md` (backup, Publicar, rollback).
- **Leitura do aluno**: `carregarPrescricoesBanco()` tenta a leitura
  direta de `prescricoes/{uid}` e mescla com a lista do espelho (a direta
  é canônica para status/revogada); sem a regra publicada, segue só o
  espelho.
- **Execução e medidas no banco**: `registrarExecucao()` salva local e
  espelha em `execucoes/{uid}/{prescId}/{ref}` (RPE 0–10 validado);
  `sincronizarExecucoesBanco83()` sobe o local existente sem duplicar;
  `carregarExecucaoBanco83()` lê do banco com fallback local; o mesmo
  para medidas (`medidas/{uid}`, dedupe por registradoEm+data+peso+
  cintura). O aluno nunca escreve em `prescricoes/` nem em `conteudo/`.
- **Testes**: `docs/validacao-etapa-8-3.md` — 83/83 verificações com mock
  do RTDB (regressões 52/52 da Etapa 8-1 e 115/115 da Etapa 8-2 com as
  regras novas); conteúdo ao vivo do RTDB nunca lido ("não confirmado").
