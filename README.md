# TEAM SPANCERSKI microSaaS

Vitrine + quiz + captacao + area do aluno + admin + webhook de pagamento, tudo em plano gratuito (GitHub, Firebase Spark, Cloudflare Pages/Workers). Siga o guia HTML. Pagamento: checkout Kiwify/Hotmart; webhook em worker/index.js.

## Documentação (Etapa 2 — Fundação)

- `docs/fundacao-etapa-2.md` — decisões, arquitetura, design system e plano de testes
- `docs/regras-migracao.md` — como publicar as novas regras e promover o primeiro admin
- `docs/catalogo.md` — fonte canônica do catálogo (não existe `catalogo.json` no repo)
- `docs/app-check.md` — App Check (pendente: ativação no console do Firebase)
- `docs/seguranca-webhook.md` — proposta de assinatura HMAC do webhook (não implementada)

## Documentação (Etapa 3 — Biblioteca de métodos)

- `metodos.json` — as 16 fichas migradas de `exercicios.js` (MT), regra integral palavra por palavra; 17 a definir, sem nada inventado
- `metodos.js` — grade + ficha de detalhe (`#metodo-{id}`); `linkFichaMetodo()` e `anotarMetodoId()` preparam a migração de `metodoId` da Etapa 5
- `metodos.md` — ficha editorial: os 16 métodos, campos, pendências M-1–M-4
- `img/capas-metodos/*.svg` — 16 capas tipográficas (status `a validar`)
- `docs/validacao-etapa-3.md` — 122/122 verificações

## Documentação (Etapa 4 — Biblioteca de exercícios)

- `exercicios.json` — os 106 exercícios de `videos.json`, nomes exatos; 40 com vídeo pesquisado (todos `pendente`), 66 sem vídeo; classificação "não confirmado" / "a validar pelo Jeronimo", sem nada inventado
- `biblioteca.js` — busca e filtros (grupo muscular, equipamento, nível, status de vídeo), ficha de detalhe (`#exercicio-{id}`), `videoAprovadoEx()` (só embed youtube-nocookie se aprovado, rejeitando `/shorts/`), `linkFichaExercicio()`
- `exercicios.md` — ficha editorial: os 106 exercícios com status, reconciliação de 2 nomes, arquivos não tocados, pendências E-1–E-6
- `docs/validacao-etapa-4.md` — verificações da Etapa 4

## Documentação (Etapa 5 — Montagem de treinos)

- `treinos.json` — 54 programas-modelo v1 (44 de `previa.json` + 10 módulos para mulheres), todos em rascunho; semanas → sessões → blocos com `metodoId` explícito (migrado da regex `metId()`, que passa a ser só sugestão); os 668 itens de `previa.json` preservam o nome vazio (`exercicioId: null` — a validar pelo Jeronimo); campos novos nascem vazios
- `montagem.js` — editor estruturado, `sugerirMetodoId()`, `validarTreino()`, `duplicarTreino()`, `novaVersao()` (cada salvamento gera versão; atribuição aponta para uma versão), `atribuirTreino()` (individual ou em lote; rascunho local + trecho JSON — a escrita de `prescricoes/` no banco segue pendente, D-5 da Etapa 6), execução do aluno em localStorage com a prescrição somente leitura
- `montagem.md` — documentação da montagem, regras de derivação da migração e pendências T-1–T-10
- `admin.html` — aba `t9` "Montagem de treinos" (lista, editor estruturado, duplicar, nova versão, atribuir, gerar trecho; sem escrita no banco)
- `cliente.html` — seção "Meus treinos (montagem estruturada)": versão atribuída em somente leitura + registro de execução (feito, carga, RPE, observação)
- `docs/validacao-etapa-5.md` — verificações da Etapa 5

## Documentação (Etapa 6 — Dashboards)

- `dashboards.js` — estados de tela (carregando, vazio, erro, sem permissão, offline); dashboard do aluno (treino do dia, módulos em andamento, histórico, evolução + medidas locais, avisos de segurança, perfil/suporte); dashboard admin (gestão de alunos por rascunho + trecho, indicadores com "não confirmado", relatórios CSV, auditoria local); **nenhuma escrita no banco**
- `dashboards.md` — documentação dos dois painéis, fontes de cada seção, indicadores "não confirmado" e pendências D-1–D-8
- `cliente.html` — painel do aluno (`#dash-aluno`); o aluno nunca vê rota, botão ou dado administrativo
- `admin.html` — abas `t10` Alunos, `t11` Indicadores, `t12` Relatórios e auditoria; ganchos de auditoria nas ações existentes
- `docs/validacao-etapa-6.md` — verificações da Etapa 6

## Documentação (Etapa 8 — Painel Admin Real, parte 1: t9 salva no banco)

- `montagem.js` (v12) — camada de banco: `salvarTreinoBanco()`, `atribuirTreinoBanco()`, `revogarAtribuicaoBanco()`, `listarPrescricoesBanco()`, `mesclarModelosBanco()`, `carregarPrescricoesBanco()`, `treinoDePresc()`, `auditarBanco()`; modelos em `conteudo/treino-estruturado-{id}` + índice, atribuições em `prescricoes/{uid}/{id}` + espelho em `conteudo/{prescId}` + concessão em `acessosUid/{uid}/{prescId}`, auditoria em `auditoria/`; `database.rules.json` não muda; `treinos.json` continua como fallback; 54 modelos, 669 itens com `exercicioId` null (668 nome vazio + "Agachamento com apoio") preservados, nada inventado
- `admin.html` — aba `t9` agora escreve no banco: "Salvar no banco" (principal), atribuição no banco (uid ou e-mail, com resolução em `users/`), lista de atribuições no banco com Revogar, selo "no banco vX"; rascunho local + trecho JSON continuam como exportação/fallback
- `cliente.html` — guarda contra chaves `presc-*` em `MEUS_IDS`; Área do aluno lê a atribuição do banco (espelho) com fallback local; prescrição continua somente leitura
- `dashboards.js` (v12) — treino do dia, histórico e evolução incluem as prescrições do banco
- `montagem.md` — seção da Etapa 8-1, T-5 resolvida para t9, T-11 (regra de `prescricoes/` a publicar na Etapa 3 desta Etapa 8)
- `docs/validacao-etapa-8-1.md` — 52/52 verificações com mock do RTDB; conteúdo ao vivo do RTDB nunca lido ("não confirmado"); sem teste em navegador nem atribuição real ainda

## Documentação (Etapa 8 — Painel Admin Real, parte 2: t8, t7 e t6 salvam no banco)

- `admin-banco.js` (novo, v12) — camada de banco das abas t6/t7/t8: `salvarExercicioBanco82()`, `salvarMetodoBanco82()`, `salvarModuloBanco82()`, `reverterOverrideBanco82()` (só o override, com `confirm()` + auditoria), `carregarOverridesBanco82()`, `lerAuditoriaBanco82()`, `mesclarComBanco82()`, `diffAntesDepois82()`; validação de vídeo (rejeita `/shorts/`) e de frases proibidas nos módulos (por palavra inteira); reusa `auditarBanco()` da Etapa 8-1; `database.rules.json` não muda
- `biblioteca.js` (v12) e `metodos.js` (v12) — vitrine e Área do aluno leem `exercicios/` e `metodos/` no banco (leitura pública) e mesclam sobre o arquivo por id, com fallback ao arquivo; nome do exercício e `regra` do método sempre vêm do arquivo (o banco nunca recebe `regra`); ids fora do arquivo são ignorados
- `mulheres.js` (v12) — mescla de `conteudo/modulos-mulheres/{id}` só com usuário autenticado; a vitrine anônima continua lendo `modulos-mulheres.json` até a mudança de regra da Etapa 3 (não existe nó `modulos-mulheres/` nas regras); avisos médicos dos módulos 8 e 9 e avisos de segurança imutáveis no painel; vídeos dos módulos seguem pendentes
- `admin.html` — abas t8/t7/t6 escrevem no banco ("Salvar no banco", selo "no banco", antes/depois + quem fez); t8 registra quem aprovou o vídeo e quando (com confirmação de validação manual) e trava exercício novo (só por PR); t12 lista a auditoria do banco (últimas 50) além da lista local
- `index.html`, `cliente.html`, `produto.html` — só o bump `mulheres.js`/`metodos.js`/`biblioteca.js` `?v=11` → `?v=12`; `montagem.js`/`dashboards.js` byte a byte idênticos aos da Etapa 8-1 (t9 intacto)
- `exercicios.md`, `metodos.md`, `modulos-mulheres.md` — seção da Etapa 8-2 em cada um
- `docs/validacao-etapa-8-2.md` — 115/115 verificações com mock do RTDB (inclui regressão 52/52 da Etapa 8-1); conteúdo ao vivo do RTDB nunca lido ("não confirmado"); sem teste em navegador nem edição real ainda

## Documentação (Etapa 7 — Testes, revisão e entrega)

- `TESTES.md` — testes finais executados, resultados, falhas corrigidas e as que ficaram (validador 194/195 + smoke 56/56)
- `RELATORIO-FINAL.md` — relatório completo da reconstrução (todas as etapas, arquivos, testes, pendências consolidadas P-1–P-8, M-1–M-4, E-1–E-6, T-1–T-10, D-1–D-8, F-7-01/F-7-02, riscos, próximos passos e o roteiro histórico do destrave do 403 (resolvido em 2026-12-05 com a instalação do app) e da execução dos 7 PRs)
- `PR-DESCRIPTION-FINAL.md` — texto do PR final (`feature/reconstrucao-completa` → `main`)
- `COMMITS-FINAL.md` — commits atômicos planejados de todas as etapas e a ordem de execução dos PRs
- `docs/validacao-etapa-7.md` — verificações da Etapa 7
- **Nenhum arquivo de produção mudou nesta etapa**: o build é byte a byte idêntico ao da Etapa 6, exceto pelos documentos acima. As Etapas 2–6 já estão na main (PRs #1–#6 mergeados em 2026-12-05); nada foi publicado em produção; merge e deploy dependem de aprovação explícita do Jeronimo.
