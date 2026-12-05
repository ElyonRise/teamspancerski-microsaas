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
