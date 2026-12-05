# Validação — Etapa 2 (Fundação)

Data: 2026-12-05. Base: main `1203c78`. Branch: `feature/fundacao-etapa-2`.

**80/80 verificações passaram.**

| Verificação | Resultado | Detalhe |
|---|---|---|
| database.rules.json: JSON valido, sem chaves duplicadas | PASS |  |
| database.rules.template.json: JSON valido | PASS |  |
| template identico as regras (sem __ADMIN__) | PASS | diff vazio |
| regras: parenteses/colchetes balanceados | PASS | 69 expressoes |
| regras: todo uso de auth e guardado por 'auth != null' | PASS | [] |
| regras: sem e-mail literal de admin | PASS |  |
| regras: raiz nega leitura/escrita por padrao | PASS |  |
| regras: no 'users' presente | PASS |  |
| regras: no 'acessosUid' presente | PASS |  |
| regras: no 'produtos' presente | PASS |  |
| regras: no 'conteudo' presente | PASS |  |
| regras: no 'acessos' presente | PASS |  |
| regras: no 'vendas' presente | PASS |  |
| regras: no 'leads' presente | PASS |  |
| regras: no 'funil' presente | PASS |  |
| regras: no 'logs' presente | PASS |  |
| regras: no 'exercicios' presente | PASS |  |
| regras: no 'metodos' presente | PASS |  |
| regras: no 'prescricoes' presente | PASS |  |
| regras: no 'execucoes' presente | PASS |  |
| regras: no 'medidas' presente | PASS |  |
| regras: no 'auditoria' presente | PASS |  |
| regras: leads/funil exigem criacao validada | PASS |  |
| regras: conteudo aceita uid OU legado | PASS |  |
| node --check shared.js | PASS |  |
| node --check app.js | PASS |  |
| node --check validar-inline-index.html-0.js | PASS |  |
| node --check validar-inline-produto.html-0.js | PASS |  |
| node --check validar-inline-cliente.html-0.js | PASS |  |
| node --check validar-inline-admin.html-0.js | PASS |  |
| referencias locais das paginas existem | PASS | todas resolvidas |
| index.html: shared.js antes de app.js | PASS |  |
| index.html: sem ?v=10 em arquivos alterados | PASS |  |
| produto.html: shared.js antes de app.js | PASS |  |
| produto.html: sem ?v=10 em arquivos alterados | PASS |  |
| cliente.html: shared.js antes de app.js | PASS |  |
| cliente.html: sem ?v=10 em arquivos alterados | PASS |  |
| admin.html: shared.js antes de app.js | PASS |  |
| admin.html: sem ?v=10 em arquivos alterados | PASS |  |
| exercicios.js segue ?v=10 (intocado) | PASS |  |
| style.css: um unico :root | PASS |  |
| tema.css: nenhum :root de regra (so comentario) | PASS |  |
| tema.css: tokens antigos ausentes do codigo | PASS |  |
| style.css: tokens canonicos presentes | PASS |  |
| tema.css: bloco de acessibilidade presente | PASS |  |
| shared.js: contem var C= | PASS |  |
| shared.js: contem var NV= | PASS |  |
| shared.js: contem var MD= | PASS |  |
| shared.js: contem function $( | PASS |  |
| shared.js: contem function esc( | PASS |  |
| shared.js: contem function R( | PASS |  |
| shared.js: contem function DB( | PASS |  |
| shared.js: contem function capa( | PASS |  |
| shared.js: contem function emailKey( | PASS |  |
| shared.js: contem function utm( | PASS |  |
| shared.js: contem function funil( | PASS |  |
| shared.js: contem function zap( | PASS |  |
| shared.js: contem TS.ensurePerfil | PASS |  |
| shared.js: contem TS.migrarAcessosParaUid | PASS |  |
| shared.js: contem TS.lerAcessosUnificados | PASS |  |
| shared.js: contem TS.getPapel | PASS |  |
| app.js: definicoes movidas removidas | PASS |  |
| index.html: NV/MD inline removidos | PASS |  |
| produto.html: NV/MD inline removidos | PASS |  |
| intocado: exercicios.js ausente do build | PASS |  |
| intocado: previa.json ausente do build | PASS |  |
| intocado: videos.json ausente do build | PASS |  |
| intocado: worker/index.js ausente do build | PASS |  |
| intocado: firebase-config.js ausente do build | PASS |  |
| exercicios.js (backup): 16 metodos preservados no original | PASS | 16: aquecimento,alongamento,fluxo,cardio,circuito,intervalado,amrap,emom,triset,biset,piramide,isometria,tempo,pico,unilateral,series |
| previa.json (backup): 44 programas no original | PASS |  |
| videos.json (backup): 106 nomes, 0 com video (original) | PASS |  |
| texto proibido ausente: 'cura linfedema' | PASS |  |
| texto proibido ausente: 'emagreça garantido' | PASS |  |
| texto proibido ausente: 'elimine celulite' | PASS |  |
| texto proibido ausente: 'resultado em 3 dias' | PASS |  |
| texto proibido ausente: 'sem esforço' | PASS |  |
| texto proibido ausente: 'tratamento definitivo' | PASS |  |
| admin.html: sem fetch de catalogo.json | PASS |  |
| build: sem segredo de webhook | PASS |  |

## Não validado aqui (pendências)

- Emulador do Firebase para testes de permissão (sem acesso ao projeto nesta etapa) — checklist em `docs/regras-migracao.md`.
- Renderização visual das páginas (sem QA de tela): a mudança de verde `#10E548` → `#04FF4A` e os alvos de 44px alteram o visual; conferir no deploy de homologação.
- Fluxo ponta a ponta (compra de teste, login real, liberação de acesso) — depende do ambiente e da publicação das regras.
