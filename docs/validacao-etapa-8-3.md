# Validação — Etapa 8-3 (Painel Admin Real, parte 3: visão do aluno + regras + fechamento)

Data: 2026-12-05. Branch: `feature/admin-edicao-real` (a partir do head
`bc04be1d`, fim da Etapa 8-2). Status: construído e validado localmente
(mock do RTDB, sem rede); **nada publicado; nada na main; o PR draft único
das 3 etapas é aberto ao final desta etapa**.

## O que mudou

- `database.rules.json` (única mudança de regra desta Etapa 8; **só no
  arquivo — NÃO publicada no console**; guia de publicação em
  `docs/regras-migracao-etapa-8.md`):
  - `prescricoes/$uid` com `.read: auth.uid == $uid` — o próprio aluno lê
    a própria prescrição; `.write` continua só admin. Resolve **P-8-1-1**.
  - `conteudo/modulos-mulheres` com `.read: true` — a vitrine pública lê
    os overrides de módulos; **só esse prefixo** (o resto de `conteudo/`
    continua fechado) e sem nenhuma escrita pública. Resolve **P-8-2-1**.
  - Todo o resto do arquivo é byte a byte igual ao anterior: aluno nunca
    lê/escreve dado de outro aluno nem dado admin (`leads/`, `vendas/`,
    `funil/`, `users/`, `auditoria/`); `exercicios/`/`metodos/` continuam
    com `.read` público e `.write` só admin.
- `montagem.js` (v12 → v13): `carregarPrescricoesBanco()` tenta a leitura
  direta de `prescricoes/{uid}` e mescla com a lista do espelho (a direta
  é canônica para status/revogada; o espelho continua sendo a fonte do
  instantâneo do treino); se a regra ainda não foi publicada, a leitura é
  negada e o fluxo segue só pelo espelho (Etapa 8-1). Migração da execução
  e das medidas: `registrarExecucao()` salva local primeiro e espelha no
  banco (`registrarExecucaoBanco83()`, com validação de RPE 0–10);
  `sincronizarExecucoesBanco83()` sobe os registros locais existentes sem
  duplicar (só o que falta ou é mais novo, por `atualizadoEm`);
  `carregarExecucaoBanco83()` lê do banco com fallback local;
  `sincronizarMedidasBanco83()` / `carregarMedidasBanco83()` /
  `registrarMedidaBanco83()` fazem o mesmo para `medidas/{uid}` (dedupe
  por registradoEm+data+peso+cintura). O aluno continua sem editar a
  prescrição — nada aqui escreve em `prescricoes/` nem em `conteudo/`.
  Textos "salvo neste aparelho" atualizados para o banco nos treinos
  estruturados; o progresso dos módulos (`ts_mulheres_*`) e as sessões de
  `conteudo/` em `cliente.html` continuam locais (não fazem parte desta
  migração — ver P-8-3-5).
- `dashboards.js` (v12 → v13): `dashSalvarMedida()` espelha a medida no
  banco; `renderDashAluno()` sincroniza execuções/medidas uma vez por
  carregamento da página e redesenha; `calcularIndicadores()` aceita
  contagens do servidor (`prescricoesBanco`, `execucoesBanco`,
  `medidasBanco`) e `renderIndicadoresAdmin()` carrega
  `carregarIndicadoresBanco83()` antes de renderizar (adesão/evolução
  passam a "confirmado-parcial" quando há dado; inadimplência e retenção
  continuam "não confirmado", sem inventar número); t10 ganha a visão do
  aluno (`carregarVisaoAlunoBanco83()`, `resumirVisaoAluno83()` pura e
  `renderVisaoAlunoAdmin83()` no painel `#mm10d`): treinos atribuídos,
  treinos feitos, última carga e último RPE por exercício, medidas/
  evolução e adesão contra o total prescrito — sem treino conhecido, a
  adesão fica "não confirmado"; `dashCSVAuditoriaBanco83()` exporta a
  trilha do banco em CSV.
- `mulheres.js` (v12 → v13): `lerModulosBanco()` tenta a leitura sempre
  (vitrine anônima incluída), pois `conteudo/modulos-mulheres` agora tem
  leitura pública; sem banco (ou com a regra antiga), o arquivo vale
  sozinho.
- `admin.html`: t10 com o botão "Ver evolução" por aluno e o painel
  `#mm10d`; t11 com o texto atualizado (indicadores do servidor); t12 com
  filtro (`#fq12`), quantidade por página (`#fl12`: 50/100/200) e
  exportação CSV dos filtrados (`#csv12`) na auditoria do banco;
  `montagem.js`/`dashboards.js`/`mulheres.js` `?v=12` → `?v=13`
  (`admin-banco.js`/`biblioteca.js`/`metodos.js` ficam em `?v=12`).
  Textos de t6 e t9 atualizados (a regra está neste PR, aguardando
  publicação no console).
- `cliente.html`, `index.html`, `produto.html`: só o bump
  `mulheres.js`/`montagem.js`/`dashboards.js` `?v=12` → `?v=13`.
- `docs/regras-migracao-etapa-8.md` (novo): o que muda e o guia para leigo
  de publicação no console (computador, passo a passo, backup via
  Exportar JSON antes, colar `database.rules.json` em Realtime Database →
  Regras → Publicar, como conferir, rollback com as regras antigas).
- `dashboards.md`, `montagem.md`, `README.md`: seção da Etapa 8-3; o
  README marca a Etapa 8 como completa.

## Modelo de dados no banco (o que a Etapa 8-3 usa)

| Nó | Quem escreve | Quem lê (regras novas) |
|---|---|---|
| `prescricoes/{uid}/{id}` | admin | o próprio aluno + admin |
| `conteudo/modulos-mulheres/{id}` | admin | **público** (vitrine) + admin |
| `execucoes/{uid}/{prescId}/{ref}` | o próprio aluno | o próprio aluno + admin |
| `medidas/{uid}/{pushId}` | o próprio aluno | o próprio aluno + admin |
| `conteudo/treino-estruturado-*`, espelhos `conteudo/presc-*` | admin | aluno com concessão / admin |
| `auditoria/` | admin | só admin |

Decisão de desenho (regras): a mudança mínima que não quebra a Etapa 2 —
`conteudo/modulos-mulheres` com `.read: true` em vez de um nó próprio
(`modulos-mulheres-publico/`), que exigiria migrar a leitura/escrita de t6
e da vitrine. O prefixo nunca colide com id de produto nem com espelho de
prescrição, e a regra de `conteudo/$p` continua exigindo concessão para
todo o resto de `conteudo/`.

## Testes executados

Harness: `/tmp/test-etapa-8-3.js` (cópia em
`~/workspace/admin-etapa-8-push/test-etapa-8-3.js`). Roda `montagem.js` +
`dashboards.js` + `mulheres.js` + `admin-banco.js` em Node com stubs de
navegador e um mock do RTDB em memória que registra TODAS as leituras,
escritas e tentativas negadas e aplica as **regras novas** (leitura pública
de `exercicios/`, `metodos/` e `conteudo/modulos-mulheres`;
`prescricoes/{uid}` só do próprio aluno; `execucoes/{uid}` e
`medidas/{uid}` só do próprio aluno; resto só admin; escrita do aluno só
em `execucoes/{uid}` e `medidas/{uid}`). Não toca na rede nem no RTDB real.

Resultado: **83/83 verificações passaram** (log em
`~/workspace/admin-etapa-8-push/logs/test-etapa-8-3.log`).

| Grupo | Checks | Resultado |
|---|---|---|
| [1] Preservação dos arquivos (106/16/10/54, 669 nulls) | 6 | 6 ok |
| [2] Regras novas no arquivo (só as duas mudanças) | 8 | 8 ok |
| [3] Aluno lê a própria prescrição (P-8-1-1) | 9 | 9 ok |
| [4] Isolamento do aluno (não lê/escreve dado alheio/admin) | 7 | 7 ok |
| [5] Vitrine pública lê overrides (P-8-2-1) | 6 | 6 ok |
| [6] registrarExecucao espelha no banco + RPE validado | 5 | 5 ok |
| [7] Sync local → banco sem duplicar | 6 | 6 ok |
| [8] Leitura do banco com fallback local | 5 | 5 ok |
| [9] Medidas: salvar, sincronizar, carregar | 7 | 7 ok |
| [10] Visão do aluno (t10) | 7 | 7 ok |
| [11] Indicadores do servidor (t11) | 7 | 7 ok |
| [12] t12 (limite, CSV) + checagens estáticas | 10 | 10 ok |

Detalhes que os testes provam:

- **Preservação**: 106 exercícios, 16 métodos, 10 módulos (todos
  `ativo=false`), 54 treinos, **669 itens com `exercicioId` null** (T-1,
  sem inventar); avisos médicos dos módulos 8 e 9 com o texto exato.
- **Regras**: só duas mudanças no arquivo; nenhuma `.read` pública nova
  fora de `conteudo/modulos-mulheres`; `conteudo/$p` continua exigindo
  concessão; `prescricoes/$uid` sem `.write`.
- **P-8-1-1**: aluno lê `prescricoes/uid-A` (próprio) e nunca o de outro
  aluno nem o espelho dele; com a regra antiga (leitura direta negada),
  `viaDireta=false` e o espelho salva sozinho; prescrição revogada no nó
  direto some da lista mesmo com espelho presente.
- **Isolamento**: aluno não lê `leads/`, `vendas/`, `funil/`, `users/`,
  `auditoria/`, `prescricoes/`/`execucoes/`/`medidas/` de outro aluno nem
  modelo de treino em `conteudo/`; não escreve em `prescricoes/`,
  `exercicios/` nem `conteudo/`; escreve a própria execução.
- **P-8-2-1**: vitrine anônima lê `conteudo/modulos-mulheres` e mescla o
  override (título do banco, `ativo: true`); não lê
  `treino-estruturado-*`, espelho de prescrição nem `conteudo/` inteiro;
  ids fora do arquivo continuam ignorados.
- **Execução**: `registrarExecucao` salva local + banco; RPE `99` não vai
  ao banco (fica só no rascunho local); sync sobe só o que falta ou é mais
  novo e a segunda sync é 0; banco mais novo nunca é sobrescrito pelo
  local mais antigo; leitura do banco vence por ref quando mais nova e o
  local vale sozinho se o banco falhar.
- **Medidas**: `dashSalvarMedida` salva local + push no banco; sync com
  dedupe (segunda sync 0); `carregarMedidasBanco83` mescla sem duplicar;
  data inválida não vai ao banco.
- **Visão do aluno**: 2 treinos atribuídos, 1 concluído, adesão 2/2
  (100%), última carga/RPE por exercício, medidas ordenadas, treino sem
  estrutura marcado (`semTreino=1`, fora da conta); aluno sem treino tem
  adesão `null` (não confirmado, não zero).
- **Indicadores**: contagens do servidor (2 prescrições, 2 registros, 2
  feitos, 2 medidas); adesão/evolução "confirmado-parcial" com dado e
  "não confirmado" sem dado; inadimplência e retenção sempre "não
  confirmado".
- **t12**: `lerAuditoriaBanco82(2)` devolve os 2 mais recentes; CSV do
  banco com cabeçalho + linhas; controles novos presentes (`fq12`,
  `fl12`, `csv12`, `mm10d`); bumps `?v=13` nas páginas.
- **Regressão Etapa 8-1**: harness atualizado para as regras novas
  (`test-etapa-8-1-r83.js`) — **52/52 ok**. As asserções do grupo [5]
  mudaram de propósito: o aluno agora lê `prescricoes/uid-A` (3 leituras:
  acessosUid + espelho + nó próprio).
- **Regressão Etapa 8-2**: harness atualizado para as regras novas
  (`test-etapa-8-2-r83.js`) — **115/115 ok**. As asserções dos grupos [8]
  e [9] mudaram de propósito: aluno e anônimo agora leem
  `conteudo/modulos-mulheres` (público); o resto segue negado.
- **Sintaxe**: `node --check` em `montagem.js`, `dashboards.js`,
  `mulheres.js`, `admin-banco.js`, `shared.js`, `app.js`,
  `biblioteca.js`, `metodos.js`, `exercicios.js` e nos scripts inline
  extraídos de `admin.html`, `cliente.html`, `index.html` e
  `produto.html` — todos ok.

## O que NÃO foi confirmado (pendente de teste com dados reais)

- **Conteúdo ao vivo do RTDB nunca foi lido** (o agente não tem acesso
  ao console Firebase do Jeronimo): não confirmado se já existe alguma
  prescrição, execução, medida ou override no banco — a primeira edição
  real em t6/t7/t8/t9 e o primeiro registro de aluno ainda não aconteceram.
- **Nenhum teste em navegador**: a renderização da visão do aluno (t10),
  dos indicadores (t11) e do filtro da auditoria (t12), nem a vitrine
  com overrides do banco, foi conferida visualmente — validação estática
  + mock.
- **Regras novas NÃO publicadas**: o arquivo está no PR; a publicação no
  console é manual, pelo Jeronimo, com o guia em
  `docs/regras-migracao-etapa-8.md`. Até publicar, o código usa os
  fallbacks (espelho e arquivo) e nada muda para o aluno nem para a
  vitrine.
- **Nenhuma validação ao vivo**: depende do Jeronimo testar com um aluno
  real (salvar treino, atribuir, editar t8/t7/t6, registrar execução como
  aluno e conferir a visão do aluno em t10).

## Pendências desta etapa (para o coordenador / Jeronimo)

- **P-8-3-1**: publicar as regras novas no console (guia em
  `docs/regras-migracao-etapa-8.md`, com backup e rollback). Sem isso,
  P-8-1-1 e P-8-2-1 ficam só no código.
- **P-8-3-2**: Jeronimo valida ao vivo: salvar um treino no banco,
  atribuir a um aluno de teste, editar um exercício/método/módulo e
  registrar uma execução como aluno — e confirmar que a visão do aluno
  em t10 mostra treinos feitos, cargas, RPE, medidas e adesão.
- **P-8-3-3**: `carregarIndicadoresBanco83()`,
  `carregarVisaoAlunoBanco83()` e `listarPrescricoesBanco()` leem os nós
  inteiros (`prescricoes/`, `execucoes/`, `medidas/`); volume pequeno
  hoje, mas se crescer muito, trocar por consulta por aluno/treino
  (mesma ressalva de P-8-1-3).
- **P-8-3-4**: salvar no banco continua "último a escrever vence" para o
  mesmo id (só há um admin — o Jeronimo — então é aceitável; documentado
  no código). Não há controle de concorrência nem histórico de versões
  dos overrides — o antes/depois vive em `auditoria/`.
- **P-8-3-5**: o progresso dos módulos para mulheres (`ts_mulheres_*`) e
  as sessões de `conteudo/` na Área do aluno continuam só neste aparelho
  — a migração desta etapa cobre execução de treinos estruturados e
  medidas; módulos ficam para um próximo passo, se ele quiser.
- **P-8-3-6**: o CSV de indicadores (`dashCSVIndicadores`) ainda usa só
  dados locais; a tela de indicadores já usa o servidor.
- **P-8-3-7**: a paginação da t12 é sobre a lista carregada do banco
  (limite 50/100/200 via `lerAuditoriaBanco82`); se `auditoria/` crescer
  muito, trocar por paginação por chave no banco.
- **E-1/E-2, M-1–M-4, P-1–P-8, T-1–T-10, D-1–D-8** (herdadas): nada mudou
  — classificação e vídeos dos 106 exercícios, `nivel` dos métodos,
  preços/gatilhos dos módulos, os 17 métodos a definir, os 669 itens com
  `exercicioId` null e as demais pendências continuam como antes.
