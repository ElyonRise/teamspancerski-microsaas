# Validação — Etapa 5: Montagem de treinos

Data: 2026-12-05. Validador: `validar-montagem-etapa-5.py` (na raiz do
workspace). Gerador: `gen-treinos-etapa-5.py` (+ `/tmp/migrar-previa.js`,
que roda o `exercicios.js` real do repo). Smoke test funcional:
`/tmp/smoke-montagem-etapa-5.js`.

## Resultado

**92/92 verificações passaram** (validador) + **25/25 testes funcionais**
(smoke test), rodados em 2026-12-05.

Re-verificação antes do push: `treinos.json` conferido de novo contra
`previa.json` e `exercicios.js` vivos da main `0b270b51` — 668 linhas
reconstruídas idênticas a `previa.json`; `metodoId` e tempo dos 165 blocos
conferidos contra `metId()`/`blocoInfo()` vivos, 0 divergências.

## O que foi verificado

### treinos.json (fontes: previa.json e exercicios.js do repo, main 0b270b51)
- JSON válido; 54 modelos (44 de `previa.json` + 10 módulos para
  mulheres); `totalItensPrevia: 668`.
- 44 modelos com os mesmos ids de `previa.json`; 10 com os mesmos ids de
  `modulos-mulheres.json`; todos `modelo=true`, `versao=1`, `rascunho`,
  `historicoVersoes=[]`; 10 módulos com `ativo=false`.
- **668 linhas reconstruídas do modelo == previa.json, em ordem e
  conteúdo** (bloco, nome vazio, séries, reps, descanso).
- **metodoId e tempo de todos os 165 blocos conferem com `metId()` e
  `blocoInfo()` do `exercicios.js` vivo** (recomputados pelo validador em
  Node, fora do gerador): 165 blocos, 668 linhas, 0 erros.
- 668 itens com nome vazio e `exercicioId: null`; campos novos
  (`cargaAlvo`, `tempoSobTensao`, `cadencia`, `rirRpe`, `observacao`)
  vazios nos 668 — nada inferido.
- `tempoTotalEstimadoMin` = soma dos blocos nos 44 modelos.
- Módulos: 76 itens; só "Agachamento com apoio" sem `exercicioId`
  (pendência E-3 herdada); demais `exercicioId` existem na biblioteca;
  séries/reps/descanso = "a validar pelo Jeronimo" (fonte); campos novos
  vazios; todos os vídeos `pendente`; nenhuma URL com `/shorts/`;
  `tempoTotalEstimadoMin = null`; Desafio 7 dias com 7 sessões
  (`dia-1`..`dia-7`).

### JavaScript (node --check + smoke test funcional)
- `montagem.js`, `mulheres.js`, `metodos.js`, `biblioteca.js`, `shared.js`,
  `app.js`: OK.
- Scripts inline de `admin.html`, `cliente.html` e `index.html`: OK.
- Smoke test (25/25): `validarTreino` aceita o modelo e rejeita
  `metodoId` fora dos 16 e `exercicioId` fora da biblioteca;
  `sugerirMetodoId` usa a regex viva (`Tri-set` → `triset`,
  `Volta à calma` → `alongamento`); `novaVersao` vai a v2 e arquiva v1;
  `duplicarTreino` gera `-copia` v1 em rascunho sem alterar o original;
  `atribuirTreino` gera 2 prescrições apontando `treinoId`+`versao`,
  guarda o rascunho local e rejeita versão desatualizada e lista vazia;
  `gerarTrechoTreino` produz JSON válido; `registrarExecucao` salva e lê
  de volta (feito, carga, RPE, observação, por série) e **não altera o
  treino**; execução vive só em `localStorage` (`ts_execucao_*`).

### Referências e integração
- `admin.html` e `cliente.html` carregam `montagem.js?v=11`; `admin.html`
  carrega `exercicios.js?v=10` (sugestão `metId()` no editor).
- `admin.html` tem a aba `t9` (lista `mm9`, editor `ed9`, trecho `tx9`)
  ligada a `carregarTreinos()`.
- `cliente.html` tem a seção `#treinos-atribuidos` e chama
  `renderTreinosAluno()` após carregar os acessos.
- `montagem.js` não chama `firebase.database` nem `DB()` (nenhuma escrita
  no banco); o script da aba `t9` também não; editor salva rascunho local
  (`ts_montagem_rascunho_`); atribuição guarda rascunho local
  (`ts_atribuicoes_rascunho`); texto "somente leitura" presente.
- Funções expostas e checadas: `sugerirMetodoId`, `validarTreino`,
  `duplicarTreino`, `novaVersao`, `atribuirTreino`, `gerarTrechoTreino`,
  `lerExecucao`, `novoTreino`, `novoBloco`, `novoItem`,
  `importarAtribuicaoAluno`, `treinoAtribuidoHTML`.

### Arquivos proibidos intocados
- Byte a byte idênticos à base da Etapa 4 (e à main `0b270b51`, exceto `exercicios.md`, cuja única diferença é a referência à base, atualizada para `cce200fb` no merge da Etapa 4 — arquivo não tocado aqui): `modulos-mulheres.json`,
  `mulheres.js`, `metodos.json`, `metodos.js`, `exercicios.json`,
  `biblioteca.js`, `shared.js`, `app.js`, `style.css`, `tema.css`,
  `produto.html`, `index.html`, `database.rules.json`,
  `database.rules.template.json`, `configurar.ps1`, `metodos.md`,
  `exercicios.md`, `modulos-mulheres.md`.
- Ausentes no build (como na Etapa 4): `exercicios.js`, `previa.json`,
  `videos.json`, `firebase-config.js`, `worker/`.

## Correção durante a validação

- O smoke test inicial esperava que `novoTreino()` vazio passasse em
  `validarTreino()`; o comportamento correto é rejeitar bloco sem título.
  Teste corrigido (título preenchido antes de validar + caso negativo
  explícito); nenhum código de produção mudou.

## Limites conhecidos (não são falhas do validador)

- Renderização visual da aba `t9` e da sessão atribuída não foi conferida
  em navegador (validação estática nesta etapa — pendência T-9).
- O smoke test roda `montagem.js` em Node com `localStorage`/`document`
  simulados; o fluxo real no navegador (login, `MEUS_IDS`, importação do
  trecho pelo aluno) não foi executado de ponta a ponta.
