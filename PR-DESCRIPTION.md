# Etapa 6 — Dashboards: painel do aluno e painel do treinador

Branch: `feature/dashboards-etapa-6` (a partir da main `b60cb4cf`).
PR: draft de `feature/dashboards-etapa-6` → `main` (a abrir após o push).

> **DRAFT — não mergear sem aprovação final do Jeronimo. Nada está publicado.**
> Esta branch não altera a main nem a produção.

> **Nota histórica (2026-12-05)**: o bloqueio 403 do GitHub App existia no
> build local e foi resolvido com a instalação do app Meta Muse AI; branch e
> PR criados em 2026-12-05.

## O que muda

- **Dashboard do aluno** (`dashboards.js` + `cliente.html`): treino do
  dia (primeira atribuição ativa ou modelo v1 de programa liberado, com
  sessão, método, tempo e botão Iniciar), módulos para mulheres em
  andamento com barra de progresso, histórico de treinos concluídos,
  evolução (última carga e último RPE por exercício + medidas anotadas),
  avisos de segurança (aviso médico dos módulos 8/9 em destaque),
  perfil e suporte com CTA de consultoria/plano personalizado no
  WhatsApp. Tudo o que é registro fica **só neste aparelho**
  (localStorage, marcado "(salvo neste aparelho)") — o caminho para o
  servidor (`execucoes/{uid}`, `medidas/{uid}`) está documentado na tela.
- **Dashboard administrativo** (`admin.html`, abas `t10`/`t11`/`t12`):
  gestão de alunos (busca, cadastro e ativar/desativar por trecho JSON +
  rascunho local, sem apagar dados); indicadores (alunos ativos, treinos
  entregues, adesão, evolução, inadimplência, retenção, vendas, leads,
  conversão); relatórios exportáveis em CSV (alunos, vendas, indicadores,
  auditoria); trilha de auditoria local das ações administrativas +
  trecho JSON no formato do nó `auditoria/`.
- **Indicadores "não confirmado"**: adesão e evolução não têm dado no
  servidor (execuções só no aparelho do aluno); inadimplência e retenção
  não existem no modelo atual de pagamento único — só fariam sentido com
  assinatura, que o projeto não tem. Nenhum número foi inventado.
- **Estados de tela** em toda seção: carregando, vazio, erro com botão
  "Tentar novamente", sem permissão e offline.
- **Nenhuma escrita no banco nesta fase**: `dashboards.js` não tem
  nenhuma chamada `DB(` nem `.set(`/`.update(`/`.remove(`. A gestão de
  alunos e a auditoria geram rascunho local + trecho JSON (mesmo padrão
  da aba t9 da Etapa 5); a migração para o servidor é a pendência D-5.
- O aluno **nunca** vê rota, botão ou dado administrativo: o dashboard
  do aluno não lê `leads`, `vendas`, `funil`, `users/` nem `auditoria`,
  e `cliente.html` não referencia `admin.html`.

## O que NÃO muda

- `exercicios.js` (16 métodos + regex intactos), `previa.json` (44
  programas intactos), `videos.json`, `database.rules.json`,
  `worker/index.js`, `firebase-config.js`, `modulos-mulheres.json`,
  `mulheres.js`, `metodos.json`, `metodos.js`, `exercicios.json`,
  `biblioteca.js`, `treinos.json`, `montagem.js`, `shared.js`, `app.js`,
  `style.css`, `tema.css`, `produto.html`, `index.html`.
- Nenhuma prescrição, progressão ou regra de treinamento criada ou
  alterada. Nenhum aluno, venda ou indicador inventado. Nenhuma chave,
  credencial ou pagamento tocado.
- Sequenciamento: este PR assume `feature/fundacao-etapa-2`,
  `feature/modulos-mulheres`, `feature/metodos-etapa-3`,
  `feature/exercicios-etapa-4` e `feature/montagem-etapa-5` já
  mergeadas na main `b60cb4cf`; esta branch foi criada a partir dela,
  sem rebase pendente. O diretório de build desta etapa carrega a união
  dos seis trabalhos só para validação local.

## Testes

- **Verificações automatizadas** (`docs/validacao-etapa-6.md`, validador
  em `/tmp/validar-dashboards-etapa-6.py`): **108/108 passaram** —
  arquivos proibidos byte a byte idênticos à base da Etapa 5; JSONs
  válidos (54 treinos, 10 módulos, 16 métodos, 106 exercícios);
  `dashboards.js` sem escrita no banco; 5 estados de tela; aluno sem
  acesso a dados administrativos; referências conferidas.
- **Smoke test funcional** (`/tmp/smoke-dashboards-etapa-6.js`):
  **42/42 passaram** — estados; indicadores com dados de exemplo
  (adesão/evolução/inadimplência/retenção null + "não confirmado");
  cadastro válido/inválido; auditoria local (teto de 500); medidas;
  treino do dia (próxima sessão, método, tempo); evolução (carga/RPE);
  CSVs; render do dashboard do aluno com as 6 seções.
- **`node --check`** em `dashboards.js` e nos scripts inline de
  `cliente.html` e `admin.html`: OK.

## Pendências / riscos (ler antes de aprovar)

1. **D-1** Renderização visual dos dois dashboards não foi conferida em
   navegador (validação estática + smoke test com stubs nesta etapa).
2. **D-2** `renderDashAluno()` re-renderiza por tentativas até
   `TREINOS`/`MULHERES` carregarem (`montagem.js`/`mulheres.js` não
   oferecem gancho de "dados prontos").
3. **D-5** Migração para o servidor (herda T-5 da Etapa 5):
   `prescricoes/`, `execucoes/{uid}`, `medidas/{uid}` e `auditoria/` no
   RTDB + fim dos rascunhos locais. As regras da Etapa 2 já reservam
   esses nós; falta o código de escrita e a decisão de quando ligar.
4. **D-6** Comentários em `montagem.js` (congelado) ainda dizem que a
   escrita de `prescricoes/` "é a migração da Etapa 6" — desatualizado;
   corrigir quando a migração D-5 for feita.
5. **D-7** Inadimplência/retenção/adesão/evolução no admin seguem "não
   confirmado" até haver assinatura e a migração D-5.
6. **T-1 (herdado)** Os 668 itens dos 44 programas seguem sem nome
   (`exercicioId: null`); o treino estruturado ainda não substitui a
   sessão atual do aluno.
