# Reconstrução completa — Team Spancerski (Etapas 1–7)

Branch: `feature/reconstrucao-completa` (a partir da main `01047f1e`, com as
Etapas 2–6 mergeadas — ver `COMMITS-FINAL.md` §7).
PR: draft de `feature/reconstrucao-completa` → `main` (este PR).

> **DRAFT — não mergear sem aprovação final do Jeronimo. Nada está publicado.**
> Este PR final contém **só os documentos da Etapa 7**; o código das Etapas
> 2–6 já chegou pelos PRs #1–#6, mergeados na main (`01047f1e`) em 2026-12-05.
> Merge e publicação em produção dependem de aprovação explícita do Jeronimo.
> Nada vai para produção junto com este PR.

## O que este PR contém (só Etapa 7 — documentação)

- `TESTES.md` — todos os testes finais executados, resultados, falhas
  corrigidas e as que ficaram.
- `RELATORIO-FINAL.md` — o relatório completo da reconstrução (todas as
  etapas, arquivos, testes com números, pendências consolidadas P-1–P-8,
  M-1–M-4, E-1–E-6, T-1–T-10, D-1–D-8, F-7-01/F-7-02, riscos, próximos passos
  e o roteiro exato para destravar o 403 e executar os pushes/PRs).
- `PR-DESCRIPTION-FINAL.md` — este arquivo.
- `COMMITS-FINAL.md` — os commits atômicos planejados de todas as etapas e a
  ordem de execução dos 7 PRs.
- `docs/validacao-etapa-7.md` — 194/195 verificações + 56/56 testes funcionais.
- `README.md` — seção da Etapa 7.

## O que já chegou pelos PRs anteriores — mergeados (resumo — ver `RELATORIO-FINAL.md` §1)

1. **Etapa 2 — Fundação** (`feature/fundacao-etapa-2`): design system unificado
   (tokens em `style.css`), `shared.js`, papéis aluno/admin (`users/{uid}/role`),
   `database.rules.json` reescrito sem e-mail literal, `.gitignore` (sai
   `.wrangler/` e o zip da árvore), catálogo documentado.
2. **Módulos para mulheres** (`feature/modulos-mulheres`): 10 módulos novos
   (`modulos-mulheres.json` + `mulheres.js` + 10 capas tipográficas), todos
   `ativo: false`, todos os vídeos `pendente`, avisos médicos obrigatórios
   nos módulos 8/9.
3. **Etapa 3 — Métodos** (`feature/metodos-etapa-3`): `metodos.json` com as 16
   fichas (regra integral verbatim de `MT`) + `metodos.js` + 16 capas
   tipográficas + grade/ficha nas páginas + aba t7 no admin (somente leitura).
4. **Etapa 4 — Exercícios** (`feature/exercicios-etapa-4`): `exercicios.json`
   com os 106 exercícios (nomes exatos, 40 vídeos pesquisados pendentes, 66
   sem vídeo) + `biblioteca.js` (busca/filtros/ficha, só embed aprovado, sem
   `/shorts/`) + aba t8 no admin.
5. **Etapa 5 — Montagem** (`feature/montagem-etapa-5`): `treinos.json` com 54
   programas-modelo v1 (44 + 10 módulos, `metodoId` explícito conferido contra
   a regex viva, 668 itens com nome vazio preservado) + `montagem.js`
   (editor, versionamento, atribuição por rascunho local + trecho, execução
   do aluno) + aba t9 no admin.
6. **Etapa 6 — Dashboards** (`feature/dashboards-etapa-6`): `dashboards.js`
   (dashboard do aluno: treino do dia, módulos, histórico, evolução, avisos,
   perfil; dashboard admin: alunos, indicadores "não confirmado", CSVs,
   auditoria local) + abas t10–t12 no admin. **Nenhuma escrita no banco.**

## O que NÃO muda (em nenhum dos 7 PRs)

- `exercicios.js` — os 16 métodos (`MT`) e a regex (`MR`/`metId`/`blocoInfo`)
  preservados integralmente (verificado contra a main em todas as etapas).
- `previa.json` — os 44 programas intactos (os modelos vivem em `treinos.json`).
- `videos.json` — os 106 nomes intactos (os vídeos pesquisados vivem em
  `exercicios.json`/`modulos-mulheres.json`).
- `worker/index.js` e `firebase-config.js` — intocados.
- Nenhuma prescrição, progressão ou regra de treinamento criada ou alterada.
- Nenhum aluno, venda, lead ou indicador inventado — o que não tem dado no
  servidor está marcado "não confirmado".
- Nenhuma chave, credencial, pagamento ou segredo tocado. Nenhum conteúdo
  existente excluído, substituído ou desativado.

## Testes (consolidado)

| Etapa | Verificações | Smoke funcional |
|---|---|---|
| 2 — Fundação | 80/80 | — |
| 3 — Métodos | 122/122 | — |
| 4 — Exercícios | 78/78 | — |
| 5 — Montagem | 92/92 | 25/25 |
| 6 — Dashboards | 108/108 | 42/42 |
| **7 — Testes finais** | **194/195** | **56/56** |
| **Total** | **674/675** | **123/123** |

Etapa 7 em detalhe (`TESTES.md`): regressão com o código vivo da main (16
métodos verbatim, 165 blocos == regex, 668 itens == `previa.json`, 106 nomes
== `videos.json`); 0 chamadas a `firebase.database()` no smoke; portas de
vídeo (só aprovado + id válido, sem `/shorts/`); matriz de permissões
estática; contrastes WCAG ≥ 4,5:1. A única verificação não passada é o
breakpoint 1024/768/480 (F-7-01): o CSS mantém 1023/900/760/560/520 por
decisão documentada da Etapa 2 — consolidar numa etapa com QA visual.

## Pendências / riscos (ler antes de aprovar)

1. **P-1–P-8, M-1–M-4, E-1–E-6, T-1–T-10, D-1–D-8, F-7-01/F-7-02** — todas
   consolidadas em `RELATORIO-FINAL.md` §5. As que travam uso real: P-3
   (preços/gatilhos), P-4 (séries/reps), E-2 (validar os 40 vídeos), T-1 (668
   nomes vazios), D-5 (migração para o servidor), D-8 (push barrado).
2. **T-1 (herdado)**: os 668 itens dos 44 programas seguem sem nome
   (`exercicioId: null`); o treino estruturado ainda não substitui a sessão
   atual do aluno.
3. **D-5**: prescrições, execuções, medidas e auditoria seguem só em rascunho
   local + trecho JSON; as regras da Etapa 2 já reservam os nós.
4. **D-6**: comentário desatualizado em `montagem.js` (arquivo congelado na
   Etapa 7) — corrigir quando a migração D-5 for feita.
5. **Regras + primeiro admin**: depois do merge, publicar
   `database.rules.json` e promover o primeiro admin no console do Firebase
   (`docs/regras-migracao.md`) — até lá, valem as regras antigas.
6. **Push barrado (403 do GitHub App, sem escrita em Conteúdo) — resolvido em
   2026-12-05**: o bloqueio foi destravado com a instalação do app Meta Muse AI
   no GitHub (ElyonRise); os PRs #1–#6 já existem e foram mergeados na main.
   Roteiro (nota histórica) em `RELATORIO-FINAL.md` §7 e `COMMITS-FINAL.md`.
