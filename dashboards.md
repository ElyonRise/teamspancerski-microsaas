# Dashboards — Etapa 6

Data: 2026-12-05. Branch: `feature/dashboards-etapa-6` (a partir da main
`b60cb4cf`, com as Etapas 2–5 já mergeadas). Status: construído e
validado; branch e PR criados em 2026-12-05. **Nada publicado; nada
na main.**

## O que é

Dois painéis sobre o que as Etapas 2–5 já construíram, sem mudar nenhum
dado existente:

- **Dashboard do aluno** (`cliente.html` + `dashboards.js`): treino do
  dia, módulos em andamento, histórico, evolução, avisos de segurança,
  perfil e suporte.
- **Dashboard administrativo** (`admin.html` + `dashboards.js`, abas
  `t10`/`t11`/`t12`): gestão de alunos, indicadores, relatórios (CSV) e
  trilha de auditoria.

## Arquivos

- `dashboards.js` (NOVO) — estados de tela, dashboard do aluno,
  indicadores, gestão de alunos, relatórios CSV e auditoria local.
  **Nenhuma chamada de escrita no banco**: nenhuma ocorrência de `DB(`,
  `.set(`, `.update(`, `.remove(` ou `firebase.database` fora de
  comentários (conferido pelo validador).
- `cliente.html` — container `#dash-aluno` + `renderDashAluno()` no
  `carregar()`; carrega `dashboards.js?v=11`.
- `admin.html` — abas `t10` Alunos, `t11` Indicadores, `t12` Relatórios
  e auditoria; listener de leitura de `users/`; ganchos de auditoria
  nas ações existentes; carrega `dashboards.js?v=11`.
- `docs/validacao-etapa-6.md` — verificações da Etapa 6.

## Dashboard do aluno

Fonte dos dados (nada novo é inventado):

| Seção | Fonte |
|---|---|
| Treino do dia | Primeira atribuição ativa (`lerAtribuicoesAluno`, Etapa 5) ou primeiro modelo v1 de programa liberado; sessão = primeira com item não concluído; método e tempo do bloco (`metodoId`/`tempoEstimadoMin` de `treinos.json`); botão Iniciar abre `abrirTreinoAtribuido()`/`abrirTreinoModelo()` |
| Meus módulos em andamento | Módulos liberados (`MEUS_IDS`) + progresso local `ts_mulheres_{uid}_{id}` (`mulheres.js`); Desafio 7 dias conta dias, os demais contam exercícios |
| Histórico de treinos concluídos | Registros de execução do banco (`execucoes/{uid}`, Etapa 8-3) com cópia local `ts_execucao_*` (Etapa 5) + sessões do modelo anterior `ts_{uid}_{id}` (só contagem, sem data — o formato antigo não registra quando) + módulos concluídos neste aparelho |
| Evolução e acompanhamento | Última carga e último RPE por exercício, dos registros de execução do banco (`execucoes/{uid}`, Etapa 8-3); medidas anotadas pelo aluno em `medidas/{uid}` (Etapa 8-3), com cópia local `ts_medidas_{uid}` |
| Avisos de segurança | `avisoMedico` dos módulos liberados (8/9 em destaque), lido de `modulos-mulheres.json` — nunca digitado à mão aqui |
| Perfil e suporte | E-mail, uid, nº de programas liberados; CTA WhatsApp consultoria/plano personalizado (`wa.me/5549991901800`) |

Regras:

- Execução e medidas ficam **no banco** (`execucoes/{uid}` e
  `medidas/{uid}`, Etapa 8-3), com cópia local neste aparelho como
  fallback/offline; a primeira sincronização sobe o que já estava salvo
  localmente sem duplicar. O progresso dos módulos para mulheres
  (`ts_mulheres_{uid}_{id}`) continua só neste aparelho (não faz parte
  da migração — P-8-3-5).
- O aluno **nunca** vê rota, botão ou dado administrativo: o dashboard
  do aluno não lê `leads`, `vendas`, `funil`, `users/` nem `auditoria`
  (conferido pelo validador, parte 8), e `cliente.html` não referencia
  `admin.html`. A barreira real continua sendo o papel em
  `users/{uid}/role` e as regras do banco.
- Vídeos: só o embed aprovado aparece — a regra continua sendo a de
  `mulheres.js`/`biblioteca.js` (`status === 'aprovado'` + youtubeId
  válido, sem `/shorts/`). O dashboard não incorpora vídeo nenhum por
  conta própria.
- Estados obrigatórios em toda seção (`dashEstado()`): carregando,
  vazio, erro com botão "Tentar novamente", sem permissão e offline
  (`navigator.onLine` + ouvintes `online`/`offline` que re-renderizam).

## Dashboard administrativo

| Aba | O que faz |
|---|---|
| t10 Alunos | Busca por e-mail/uid/programa em `users/` + `acessos/`; **cadastrar** gera trecho JSON de `acessos/{emailKey}` + rascunho local; **ativar/desativar** gera trecho JSON de `users/{uid}/ativo` + rascunho local `ts_alunos_ativo_rascunho`. **Nenhum dado é apagado**. **Ver evolução** abre a visão do aluno lida do banco (Etapa 8-3): treinos atribuídos, feitos, última carga/RPE por exercício, medidas e adesão. A liberação imediata continua sendo a aba Acessos (t3) |
| t11 Indicadores | `calcularIndicadores()` (função pura, testada) + contagens do servidor (Etapa 8-3: `prescricoes/`, `execucoes/`, `medidas/`): alunos ativos, treinos entregues, adesão, evolução, inadimplência, retenção, vendas líquidas, faturamento estimado, leads, programas ativos, conversão |
| t12 Relatórios e auditoria | Exportar alunos/vendas/indicadores/auditoria em CSV; trilha de auditoria local (`ts_auditoria_admin`, máx. 500) + trecho JSON no formato do nó `auditoria/` + **auditoria do banco** (`auditoria/`, só admin) com filtro por texto, quantidade por página (50/100/200) e exportação CSV dos filtrados (Etapa 8-3) |

### Indicadores marcados "não confirmado" (não são zero — são desconhecidos)

- **Adesão** e **evolução**: desde a Etapa 8-3, vêm do servidor
  (`execucoes/{uid}` + `medidas/{uid}`) quando há dado — e ficam "não
  confirmado" quando não há. A adesão da t11 conta itens registrados
  marcados como feitos; a adesão contra o total prescrito está na visão
  do aluno (t10), por aluno.
- **Inadimplência** e **retenção**: o modelo atual é pagamento único
  (Kiwify/Hotmart), sem assinatura/recorrência. Inadimplência só faz
  sentido com assinatura; retenção pressupõe renovação. Não há dado
  para calcular — e nenhum número foi inventado para preencher.
- **Alunos ativos** é "parcial": conta `acessos/` (e-mails com programa
  liberado); o campo `ativo` de `users/{uid}` não é confirmado como
  "ativo" pleno aqui. **Treinos entregues** usa `prescricoes/` no servidor
  desde a Etapa 8-3 (e cai para o rascunho local se o banco falhar).

### Trilha de auditoria

`auditarAdmin(acao, detalhe)` registra em `ts_auditoria_admin` (local,
neste aparelho) as ações: liberar/revogar acesso, salvar/excluir
programa, ativar/desativar todos, importar catálogo, exportar CSV de
leads, salvar rascunho/nova versão/gerar trecho/atribuir treino,
exportar relatórios, cadastrar aluno (trecho) e ativar/desativar aluno
(trecho). Desde a Etapa 8-2, cada ação das abas t6/t7/t8/t9 grava também
em `auditoria/` no banco (só admin lê), e a t12 lista os últimos 50
(Etapa 8-3: com filtro e paginação 50/100/200 + CSV). O trecho JSON em
t12 é o formato do nó `auditoria/` (regras da Etapa 2: só admin).

## O que NÃO muda

`exercicios.js` (MT + regex intactos), `previa.json`, `videos.json`,
`database.rules.json`, `worker/index.js`, `firebase-config.js`,
`modulos-mulheres.json`, `mulheres.js`, `metodos.json`, `metodos.js`,
`exercicios.json`, `biblioteca.js`, `treinos.json`, `montagem.js`,
`shared.js`, `app.js`, `style.css`, `tema.css`, `produto.html`,
`index.html`. Nenhuma prescrição, progressão ou regra de treinamento
criada ou alterada. Nenhuma chave, credencial ou pagamento tocado.
Nenhum dado, aluno, venda ou indicador inventado.

## Pendências

- **D-1** Renderização visual dos dois dashboards não foi conferida em
  navegador (validação estática + smoke test com stubs nesta etapa).
- **D-2** `renderDashAluno()` re-renderiza por tentativas (até 5×, 1,5 s)
  até `TREINOS`/`MULHERES` carregarem, porque `montagem.js` e
  `mulheres.js` (arquivos congelados) não oferecem gancho de evento de
  "dados prontos".
- **D-3** Medidas do aluno (`ts_medidas_{uid}`) só existem neste
  aparelho; sem validação de faixa (qualquer texto é aceito nos campos).
- **D-4** O histórico do modelo anterior (`ts_{uid}_{id}`) não tem data:
  sessões antigas aparecem como "data não registrada".
- **D-5** Migração para o servidor (herda T-5 da Etapa 5):
  **resolvida na Etapa 8** — t9 salva treinos e atribui no banco
  (Etapa 8-1), t8/t7/t6 salvam no banco (Etapa 8-2), execução e medidas
  do aluno migram para `execucoes/{uid}` e `medidas/{uid}` com sync local
  (Etapa 8-3), auditoria no banco desde a Etapa 8-2. Ficam fora: o
  progresso dos módulos (`ts_mulheres_*`, P-8-3-5) e o CSV de indicadores,
  que ainda usa só dados locais (P-8-3-6).
- **D-6** Comentários em `montagem.js` (arquivo congelado) ainda dizem
  que a escrita de `prescricoes/` "é a migração da Etapa 6" — desatualizado:
  a Etapa 6 não escreve no banco por decisão da tarefa; corrigir o
  comentário quando a migração D-5 for feita.
- **D-7** Inadimplência e retenção dependem de assinatura (inexistente)
  e seguem "não confirmado". Adesão e evolução passaram a vir do servidor
  na Etapa 8-3 (e ficam "não confirmado" sem dado).
- **D-8** Push/branch/PR: criados em 2026-12-05. (Nota histórica: o
  bloqueio 403 do GitHub App existia no build local e foi resolvido com
  a instalação do app Meta Muse AI.)

## Etapa 8-3 — Visão do aluno para o admin + regras + fechamento (2026-12-05)

- **Regras** (`database.rules.json`, só no arquivo — publicação no console
  pelo Jeronimo, guia em `docs/regras-migracao-etapa-8.md`):
  `prescricoes/{uid}` legível pelo próprio aluno (P-8-1-1) e
  `conteudo/modulos-mulheres/` com leitura pública (P-8-2-1); o resto do
  arquivo não muda.
- **Aluno**: `carregarPrescricoesBanco()` lê o nó próprio e mescla com o
  espelho (fallback se a regra não estiver publicada); execução e medidas
  no banco com sync local sem duplicar; prescrição continua somente
  leitura.
- **Admin**: t10 com a visão do aluno (treinos atribuídos/feitos, última
  carga/RPE, medidas, adesão); t11 com adesão/evolução do servidor;
  t12 com filtro, paginação (50/100/200) e CSV da auditoria do banco.
- **Vitrine**: `mulheres.js` v13 lê os overrides de módulos do banco
  (leitura pública), com o arquivo como fallback.
- Validação: `docs/validacao-etapa-8-3.md` — 83/83 verificações com mock
  do RTDB (regressões 52/52 da Etapa 8-1 e 115/115 da Etapa 8-2 com as
  regras novas); conteúdo ao vivo do RTDB nunca lido ("não confirmado");
  sem teste em navegador nem validação ao vivo ainda.
