# Validação — Etapa 6: Dashboards

Data: 2026-12-05. Validador: `/tmp/validar-dashboards-etapa-6.py`.
Smoke test funcional: `/tmp/smoke-dashboards-etapa-6.js`.

## Resultado

**108/108 verificações passaram** (validador) + **42/42 testes funcionais**
(smoke test), rodados em 2026-12-05.

## O que foi verificado

### Arquivos proibidos (comparação byte a byte com a base da Etapa 5)
- Intocados: `metodos.json`, `metodos.js`, `exercicios.json`,
  `biblioteca.js`, `treinos.json`, `montagem.js`, `modulos-mulheres.json`,
  `mulheres.js`, `database.rules.json`.
- Ausentes no build como na base (vivem na main, não no build):
  `exercicios.js`, `worker/index.js`, `firebase-config.js`,
  `previa.json`, `videos.json`.
- JSONs válidos e contagens preservadas: `treinos.json` 54 modelos,
  `modulos-mulheres.json` 10 módulos, `metodos.json` 16 métodos,
  `exercicios.json` 106 exercícios.

### dashboards.js — sem escrita no banco
- Zero ocorrências de `DB(` e zero de `.set(`, `.update(`, `.remove(` e
  `firebase.database` fora de comentários.
- `.push(` só em Array (rascunhos locais), nunca em referência do banco.
- Texto "(salvo neste aparelho)" presente.

### Estados de tela
- `dashEstado()` cobre os 5 estados: carregando, vazio, erro,
  sem-permissão, offline.
- Offline via `navigator.onLine` + ouvintes `online`/`offline`.
- Erro traz botão "Tentar novamente" ligado ao re-render.

### Dashboard do aluno (cliente.html)
- Carrega `dashboards.js?v=11`; container `#dash-aluno`;
  `renderDashAluno()` chamado em `carregar()`.
- `cliente.html` sem nenhuma referência a `admin.html`, `leads`,
  `vendas`, `funil`, `auditoria` ou `users/`.
- Seções presentes em `dashboards.js`: Treino do dia, Meus módulos em
  andamento, Histórico de treinos concluídos, Evolução e acompanhamento,
  Avisos de segurança, Perfil e suporte.
- `avisoMedico` em destaque; CTA WhatsApp `wa.me/5549991901800`.
- Parte do aluno do código sem `DB('leads')`, `DB('vendas')`,
  `DB('funil')`, `lerAuditoria` ou `dashCSVAlunos`.

### Dashboard administrativo (admin.html)
- Carrega `dashboards.js?v=11`; abas `t10`, `t11`, `t12` no menu e nas
  seções.
- Funções presentes: `renderAlunosAdmin`, `renderIndicadoresAdmin`,
  `renderAuditoriaAdmin`, `calcularIndicadores`, `auditarAdmin`,
  `dashCadastrarAluno`, `dashCSVAlunos`, `dashCSVVendas`,
  `dashCSVIndicadores`, `dashCSVAuditoria`.
- Indicadores de adesão/evolução/inadimplência/retenção com status
  `nao-confirmado` e ligados a assinatura/recorrência inexistente.
- Auditoria local `ts_auditoria_admin`; trecho JSON de `auditoria/`.
- Leitura de `users/` adicionada; contagem de `.remove()` igual à base
  (2, só o excluir-programa preexistente — nenhum `.remove()` novo).
- 10+ ganchos `auditarAdmin(` nas ações existentes.

### Referências
- Todas as referências locais de `cliente.html` e `admin.html`
  existem no build ou na main (`exercicios.js`, `firebase-config.js`,
  `img/icon-192.png`, capas `img/capa-*.svg` — confirmados na main).

### JavaScript (node --check + smoke test)
- `dashboards.js` e scripts inline de `cliente.html` e `admin.html`: OK.
- Smoke test (42/42): 5 estados; indicadores com dados de exemplo
  (alunos 2, treinos entregues 5, adesão/evolução/inadimplência/
  retenção null + `nao-confirmado`, vendas líquidas 1, faturamento
  100, conversão 50,0%); cadastro válido/inválido + rascunho local;
  auditoria (2 registros, teto de 500, CSV com 501 linhas); medidas
  round-trip; próxima sessão pula a concluída, método/tempo corretos,
  treino do dia renderizado, "todas feitas" detectado; evolução agrega
  carga 10 kg / RPE 7; CSVs de alunos e indicadores; render do
  dashboard do aluno com as 6 seções e módulo em 33% (1 de 3); aluno
  sem link admin.

## Não verificado nesta etapa
- Renderização visual em navegador (D-1): layout, quebra de linha e
  comportamento real do Firebase Auth/RTDB não foram conferidos — só
  validação estática e stubs.
- Permissões reais das regras (leitura de `users/`, `prescricoes/`,
  `execucoes/`, `medidas/`, `auditoria/`) dependem do emulador ou do
  console do Firebase — não executado aqui (mesma limitação da Etapa 2).
