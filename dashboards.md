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
| Histórico de treinos concluídos | Registros de execução locais `ts_execucao_*` (Etapa 5) + sessões do modelo anterior `ts_{uid}_{id}` (só contagem, sem data — o formato antigo não registra quando) + módulos concluídos neste aparelho |
| Evolução e acompanhamento | Última carga e último RPE por exercício, dos registros de execução locais; medidas anotadas pelo aluno em `ts_medidas_{uid}` (novo nesta etapa, só local) |
| Avisos de segurança | `avisoMedico` dos módulos liberados (8/9 em destaque), lido de `modulos-mulheres.json` — nunca digitado à mão aqui |
| Perfil e suporte | E-mail, uid, nº de programas liberados; CTA WhatsApp consultoria/plano personalizado (`wa.me/5549991901800`) |

Regras:

- Tudo o que é registro (execução, medidas, progresso) fica **só neste
  aparelho** (localStorage) e é marcado "(salvo neste aparelho)". O
  caminho para o servidor está documentado na tela:
  `execucoes/{uid}` e `medidas/{uid}` (nós já reservados nas regras da
  Etapa 2) — migração pendente (D-5).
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
| t10 Alunos | Busca por e-mail/uid/programa em `users/` + `acessos/`; **cadastrar** gera trecho JSON de `acessos/{emailKey}` + rascunho local; **ativar/desativar** gera trecho JSON de `users/{uid}/ativo` + rascunho local `ts_alunos_ativo_rascunho`. **Nenhum dado é apagado** e **nada é escrito no banco nesta fase** (D-5). A liberação imediata continua sendo a aba Acessos (t3) |
| t11 Indicadores | `calcularIndicadores()` (função pura, testada): alunos ativos, treinos entregues, adesão, evolução, inadimplência, retenção, vendas líquidas, faturamento estimado, leads, programas ativos, conversão |
| t12 Relatórios e auditoria | Exportar alunos/vendas/indicadores/auditoria em CSV; trilha de auditoria local (`ts_auditoria_admin`, máx. 500) + trecho JSON no formato do nó `auditoria/` |

### Indicadores marcados "não confirmado" (não são zero — são desconhecidos)

- **Adesão** e **evolução**: as execuções vivem só no aparelho de cada
  aluno (localStorage); o nó `execucoes/{uid}` no servidor está vazio.
  O admin não vê a execução de ninguém até a migração D-5.
- **Inadimplência** e **retenção**: o modelo atual é pagamento único
  (Kiwify/Hotmart), sem assinatura/recorrência. Inadimplência só faz
  sentido com assinatura; retenção pressupõe renovação. Não há dado
  para calcular — e nenhum número foi inventado para preencher.
- **Alunos ativos** e **treinos entregues** são "parciais": contam
  `acessos/` (e-mails com programa liberado) + prescrições em rascunho
  local; o campo `ativo` de `users/{uid}` não é confirmado como "ativo"
  pleno aqui, e `prescricoes/` no servidor ainda não existe.

### Trilha de auditoria

`auditarAdmin(acao, detalhe)` registra em `ts_auditoria_admin` (local,
neste aparelho) as ações: liberar/revogar acesso, salvar/excluir
programa, ativar/desativar todos, importar catálogo, exportar CSV de
leads, salvar rascunho/nova versão/gerar trecho/atribuir treino,
exportar relatórios, cadastrar aluno (trecho) e ativar/desativar aluno
(trecho). O trecho JSON em t12 é o formato do nó `auditoria/` (regras
da Etapa 2: só admin) — aplicar o trecho é pendência D-5. **Nada foi
escrito no banco nesta fase.**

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
- **D-5** Migração para o servidor (herda T-5 da Etapa 5): nós
  `prescricoes/`, `execucoes/{uid}`, `medidas/{uid}` e `auditoria/` no
  RTDB + fim dos rascunhos locais. As regras da Etapa 2 já reservam
  esses nós (aluno lê/escreve só os próprios em `execucoes`/`medidas`;
  admin lê `execucoes`/`medidas` e lê/escreve `prescricoes`/
  `auditoria`) — falta só o código de escrita e a decisão de quando
  ligar. Até lá, dashboards leem o servidor quando houver dado e caem
  para o local quando não houver.
- **D-6** Comentários em `montagem.js` (arquivo congelado) ainda dizem
  que a escrita de `prescricoes/` "é a migração da Etapa 6" — desatualizado:
  a Etapa 6 não escreve no banco por decisão da tarefa; corrigir o
  comentário quando a migração D-5 for feita.
- **D-7** Inadimplência/retenção/adesão/evolução no admin dependem de
  assinatura (inexistente) e da migração D-5; sem elas, seguem "não
  confirmado".
- **D-8** Push/branch/PR: criados em 2026-12-05. (Nota histórica: o
  bloqueio 403 do GitHub App existia no build local e foi resolvido com
  a instalação do app Meta Muse AI.)
