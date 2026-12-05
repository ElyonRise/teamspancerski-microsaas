# Biblioteca de exercícios — ficha editorial (Team Spancerski)

Data: 2026-12-05. Branch planejada: `feature/exercicios-etapa-4`. Status: **nada publicado em produção; nada mergeado na main.**

## O que é

Biblioteca pública dos **106 exercícios** listados em `videos.json` (main `cce200fb`; `videos.json` inalterado desde 2026-11-29 — todos com valor vazio, ou seja, sem nenhum vídeo cadastrado no repo). Os nomes foram copiados **exatamente** de `videos.json`; nenhum nome foi alterado, criado ou removido. `videos.json` não foi tocado: os vídeos pesquisados vivem em `exercicios.json`.

## Arquivos desta entrega

- `exercicios.json` — os 106 exercícios + vídeo pesquisado (quando há) e campos de classificação nascendo como "não confirmado" / "a validar pelo Jeronimo".
- `biblioteca.js` — `carregarExercicios()`, listagem com busca e filtros (grupo muscular, equipamento, nível, status de vídeo), ficha de detalhe (deep-link `#exercicio-{id}`), `videoAprovadoEx()` (só embed youtube-nocookie se `status==="aprovado"` e youtubeId válido, rejeitando `/shorts/`) e `linkFichaExercicio()` para ligar o nome do exercício no treino aberto à ficha.
- `index.html` — seção `id="exercicios"` após a seção de métodos, com busca, filtros, grade + detalhe; link "Ver exercícios" no hero.
- `cliente.html` — seção "Biblioteca de exercícios" na Área do aluno (busca, filtros, grade + detalhe) e link da ficha em cada exercício do treino aberto.
- `admin.html` — aba `t8` "Exercícios": lista de `exercicios.json`, status do vídeo e gerador do trecho para o arquivo versionado (editar campos / aprovar-desativar vídeo / cadastrar exercício novo como trecho de JSON para PR). Sem escrita no banco; a aprovação final de vídeo é manual do Jeronimo.

## Campos da ficha

| Campo | Origem | Editável pelo admin? |
|---|---|---|
| `id` | slug determinístico do nome exato | Não |
| `nome` | `videos.json`, exato | Não |
| `grupoMuscular` | não existe no repo — "não confirmado" | Sim, via arquivo versionado |
| `padraoMovimento` | não existe no repo — "não confirmado" | Sim, via arquivo versionado |
| `equipamento` | não existe no repo — "não confirmado" | Sim, via arquivo versionado |
| `nivel` | não existe no repo — "a validar pelo Jeronimo" | Sim, via arquivo versionado |
| `instrucoes` | não existe no repo — "a validar pelo Jeronimo" | Sim, via arquivo versionado |
| `errosComuns` | não existe no repo — ["a validar pelo Jeronimo"] | Sim, via arquivo versionado |
| `variacoes` | não existe no repo — lista vazia | Sim, via arquivo versionado |
| `modulos` | derivado de `modulos-mulheres.json` (módulos onde o exercício aparece) | Não (derivado) |
| `video.url` / `youtubeId` / `thumb` | pesquisa de vídeos dos 10 módulos (`modulos-mulheres-consolidado.md`) | Sim, via arquivo versionado |
| `video.status` | só `pendente` nesta entrega (valores possíveis: `pendente`, `aprovado`, `desativado`) | **Só o Jeronimo aprova** (o admin gera o trecho; a aprovação é manual) |
| `video.canal` / `duracao` / `observacao` | tabela do consolidado, verbatim ("não confirmado" quando o doc diz) | Sim, via arquivo versionado |

Nenhuma prescrição foi criada: séries, repetições, tempo e descanso continuam vivendo no conteúdo de cada programa. Nenhum grupo muscular, padrão de movimento, equipamento, instrução ou erro comum foi inventado.

## Reconciliação de nomes (2 divergências entre os arquivos)

`modulos-mulheres.json` grafa dois exercícios de forma diferente de `videos.json`. O nome canônico é o de `videos.json`; o vídeo pesquisado é o mesmo exercício:

| Grafia em `modulos-mulheres.json` | Grafia canônica em `videos.json` | youtubeId |
|---|---|---|
| Agachamento sumo | Agachamento sumô | SozaXNWVZxA |
| Cachorro-passaro (bird dog) | Cachorro-pássaro (bird dog) | M_8k_xWoCOk |

## Os 106 exercícios

**40 com vídeo pesquisado** (todos `pendente`) · **66 sem vídeo pesquisado** (`video` vazio, `status: pendente`, sem URL inventada).

| # | Exercício | Módulos (10) | Vídeo | youtubeId | Canal | Duração |
|---|---|---|---|---|---|---|
| 1 | Abdominal bicicleta | barriga-core-10-sem-pular, desafio-7-dias-mulheres | pendente | HWX93vAoLvw | Hinge Health | não confirmado |
| 2 | Abdominal na máquina | — | sem vídeo | — | — | — |
| 3 | Abdominal na polia | — | sem vídeo | — | — | — |
| 4 | Abdominal supra | — | sem vídeo | — | — | — |
| 5 | Abdução de quadril deitada de lado | — | sem vídeo | — | — | — |
| 6 | Afundo alternado | — | sem vídeo | — | — | — |
| 7 | Afundo com halteres | — | sem vídeo | — | — | — |
| 8 | Afundo reverso | pernas-gluteos-casa-15-mulheres | pendente | s7RKlqL0lqk | canal não confirmado | não confirmado |
| 9 | Agachamento búlgaro | pernas-gluteos-casa-15-mulheres | pendente | qepBcFFMzhM | #TSfit | ~5 min — fora da faixa, a validar |
| 10 | Agachamento com elástico | — | sem vídeo | — | — | — |
| 11 | Agachamento com salto | — | sem vídeo | — | — | — |
| 12 | Agachamento goblet com halter | — | sem vídeo | — | — | — |
| 13 | Agachamento isométrico na parede | — | sem vídeo | — | — | — |
| 14 | Agachamento livre | desafio-7-dias-mulheres, disposicao-energia-15, emagrecimento-15-mulheres | pendente | pyKPIQJSTig | canal não confirmado | ~10 min — fora da faixa, a validar |
| 15 | Agachamento livre com barra | — | sem vídeo | — | — | — |
| 16 | Agachamento no hack | — | sem vídeo | — | — | — |
| 17 | Agachamento profundo com apoio | baixo-impacto-iniciantes-mulheres | pendente | MWPO9eM9kfk | apresentador Alex (Toronto) | ~5 min — fora da faixa, a validar |
| 18 | Agachamento sumô | desafio-7-dias-mulheres, pernas-gluteos-casa-15-mulheres | pendente | SozaXNWVZxA | Tay Training (Taymila Miranda) | não confirmado |
| 19 | Alongamento de peitoral na porta | linfedema-orientacao-geral | pendente | n5blyqxEX7c | canal não confirmado | não confirmado |
| 20 | Alongamento de posteriores de coxa | disposicao-energia-15 | pendente | ykOlGxeEnr0 | Physical Therapy Videos / PTVideo.tv | não confirmado |
| 21 | Alongamento do flexor do quadril | baixo-impacto-iniciantes-mulheres, inchaco-pernas-mobilidade | pendente | s4W8QPNJe9I | Dr. David Gusmão | ~14 min — fora da faixa, a validar |
| 22 | Alongamento do pombo (adaptado) | desafio-7-dias-mulheres, mobilidade-bem-estar-10-mulheres | pendente | ah90CmXus_I | 1000 Posturas Fáceis de Yoga | não confirmado |
| 23 | Barra fixa assistida | — | sem vídeo | — | — | — |
| 24 | Bicicleta ergométrica | — | sem vídeo | — | — | — |
| 25 | Burpee adaptado (sem salto) | — | sem vídeo | — | — | — |
| 26 | Cachorro olhando para baixo | — | sem vídeo | — | — | — |
| 27 | Cachorro-pássaro (bird dog) | baixo-impacto-iniciantes-mulheres, desafio-7-dias-mulheres | pendente | M_8k_xWoCOk | canal não confirmado | não confirmado |
| 28 | Cadeira abdutora | — | sem vídeo | — | — | — |
| 29 | Cadeira extensora | — | sem vídeo | — | — | — |
| 30 | Cadeira flexora | — | sem vídeo | — | — | — |
| 31 | Caminhada do fazendeiro (farmer walk) | — | sem vídeo | — | — | — |
| 32 | Caminhada lateral com mini band | inchaco-pernas-mobilidade | pendente | VuwNgZRlH1E | canal não confirmado | ~6 min — fora da faixa, a validar |
| 33 | Caminhada leve | desafio-7-dias-mulheres, disposicao-energia-15, emagrecimento-15-mulheres, linfedema-orientacao-geral | pendente | Ey8f6VYNgZs | Improved Health | ~18 min — fora da faixa, a validar |
| 34 | Coice de glúteo com elástico | — | sem vídeo | — | — | — |
| 35 | Coice de glúteo em quatro apoios | pernas-gluteos-casa-15-mulheres | pendente | L5Fu_X9yhk4 | canal não confirmado | ~8 min — fora da faixa, a validar |
| 36 | Corrida estacionária | — | sem vídeo | — | — | — |
| 37 | Crucifixo inclinado com halteres | — | sem vídeo | — | — | — |
| 38 | Crucifixo invertido | — | sem vídeo | — | — | — |
| 39 | Crucifixo na máquina (peck deck) | — | sem vídeo | — | — | — |
| 40 | Círculos de ombro | disposicao-energia-15, linfedema-orientacao-geral | pendente | XjoFLjp7Dsc | canal não confirmado | não confirmado |
| 41 | Dead bug | barriga-core-10-sem-pular, desafio-7-dias-mulheres | pendente | aL0c2eHtu4w | Elite Performance Institute (Dr. Brian Damhoff) | não confirmado |
| 42 | Desenvolvimento com barra | — | sem vídeo | — | — | — |
| 43 | Desenvolvimento de ombros com elástico | — | sem vídeo | — | — | — |
| 44 | Desenvolvimento de ombros com halteres | bracos-postura-10-mulheres | pendente | dgnvHzvNOIk | Talles Sucesso | não confirmado. Alternativa --YGrdVr4Vg |
| 45 | Desenvolvimento na máquina | — | sem vídeo | — | — | — |
| 46 | Elevação de panturrilha em pé | desafio-7-dias-mulheres, inchaco-pernas-mobilidade, pernas-gluteos-casa-15-mulheres | pendente | uh2mvqe9umc | canal não confirmado | não confirmado (provável >2 min) |
| 47 | Elevação de pernas deitada | barriga-core-10-sem-pular | pendente | 0tzBVqiDwSs | Fit Father Project | não confirmado |
| 48 | Elevação lateral | bracos-postura-10-mulheres, desafio-7-dias-mulheres | pendente | jannLx4RxKo | canal não confirmado | não confirmado |
| 49 | Elevação pélvica com barra | — | sem vídeo | — | — | — |
| 50 | Encolhimento | — | sem vídeo | — | — | — |
| 51 | Equilíbrio unipodal | — | sem vídeo | — | — | — |
| 52 | Escalador (mountain climber) | emagrecimento-15-mulheres | pendente | CQk4MHY2_Tc | Runna (a confirmar) | não confirmado |
| 53 | Extensão de tríceps com elástico | — | sem vídeo | — | — | — |
| 54 | Extensão lombar deitada (superman) | — | sem vídeo | — | — | — |
| 55 | Face pull com elástico | — | sem vídeo | — | — | — |
| 56 | Face pull na polia | — | sem vídeo | — | — | — |
| 57 | Flexão de braços | — | sem vídeo | — | — | — |
| 58 | Flexão de braços com joelhos apoiados | emagrecimento-15-mulheres | pendente | TvHKKSpnXbA | canal não confirmado | não confirmado |
| 59 | Flexão de braços inclinada | bracos-postura-10-mulheres, desafio-7-dias-mulheres | pendente | 9ozLIq3Nmkw | Tay Training | não confirmado |
| 60 | Gato-camelo | desafio-7-dias-mulheres, disposicao-energia-15, linfedema-orientacao-geral, mobilidade-bem-estar-10-mulheres | pendente | YPFu9Rw-aRc | canal não confirmado | não confirmado |
| 61 | Hidrante (fire hydrant) | — | sem vídeo | — | — | — |
| 62 | Leg press 45° | — | sem vídeo | — | — | — |
| 63 | Levantamento terra | — | sem vídeo | — | — | — |
| 64 | Levantamento terra romeno com halteres | — | sem vídeo | — | — | — |
| 65 | Marcha com joelho alto | desafio-7-dias-mulheres, disposicao-energia-15, emagrecimento-15-mulheres | pendente | 48rixjcYQHc | canal não confirmado | ~15 min — fora da faixa, a validar |
| 66 | Mergulho de tríceps no banco | bracos-postura-10-mulheres | pendente | cLN1jBZGiN4 | canal não confirmado | ~4–5 min — fora da faixa, a validar |
| 67 | Mesa flexora | — | sem vídeo | — | — | — |
| 68 | Mobilidade de quadril 90/90 | desafio-7-dias-mulheres, linfedema-orientacao-geral, mobilidade-bem-estar-10-mulheres | pendente | j3AL5h1gTeQ | canal não confirmado | não confirmado |
| 69 | Mobilidade de tornozelo na parede | desafio-7-dias-mulheres, inchaco-pernas-mobilidade, mobilidade-bem-estar-10-mulheres | pendente | qfYK67wfcLM | GOWOD | ~2 min (não confirmado) |
| 70 | Pallof press com elástico | — | sem vídeo | — | — | — |
| 71 | Panturrilha no leg press | — | sem vídeo | — | — | — |
| 72 | Panturrilha sentada | — | sem vídeo | — | — | — |
| 73 | Passada lateral | — | sem vídeo | — | — | — |
| 74 | Polichinelo | emagrecimento-15-mulheres | pendente | S2uqQ9zHZMc | Smart Fit (profª Amanda Alencar) | não confirmado |
| 75 | Ponte de glúteos | baixo-impacto-iniciantes-mulheres, desafio-7-dias-mulheres, emagrecimento-15-mulheres, inchaco-pernas-mobilidade | pendente | 6LThpnVWas0 | MyProtein (a confirmar) | não confirmado |
| 76 | Ponte de glúteos unilateral | pernas-gluteos-casa-15-mulheres | pendente | epusC6u8bu8 | canal não confirmado | não confirmado |
| 77 | Posição da criança | desafio-7-dias-mulheres, linfedema-orientacao-geral, mobilidade-bem-estar-10-mulheres | pendente | Lk5lVVIM3JM | Carla Bricaire — Yoga em Casa | não confirmado |
| 78 | Prancha | barriga-core-10-sem-pular, desafio-7-dias-mulheres | pendente | YBOXaSVswP0 | Smart Fit (profª Amanda Alencar) | não confirmado |
| 79 | Prancha com joelhos apoiados | barriga-core-10-sem-pular, desafio-7-dias-mulheres | pendente | 4HQoS-Z3rWU | Simply Young | não confirmado |
| 80 | Prancha com toque no ombro | — | sem vídeo | — | — | — |
| 81 | Prancha lateral | barriga-core-10-sem-pular | pendente | IXRr5j50nys | Treino em Foco (Prof. Dr. João Moura) | não confirmado |
| 82 | Pullover na polia | — | sem vídeo | — | — | — |
| 83 | Puxada frontal | — | sem vídeo | — | — | — |
| 84 | Remada baixa | — | sem vídeo | — | — | — |
| 85 | Remada com elástico | — | sem vídeo | — | — | — |
| 86 | Remada curvada com barra | — | sem vídeo | — | — | — |
| 87 | Remada curvada com mochila ou garrafas | bracos-postura-10-mulheres, desafio-7-dias-mulheres | pendente | Leh5USTxfNk | O Cara Cinza | não confirmado |
| 88 | Remada na máquina | — | sem vídeo | — | — | — |
| 89 | Remada unilateral com halter | — | sem vídeo | — | — | — |
| 90 | Rosca bíceps com elástico | — | sem vídeo | — | — | — |
| 91 | Rosca direta com barra | — | sem vídeo | — | — | — |
| 92 | Rosca direta com halteres | bracos-postura-10-mulheres | pendente | L78DMyr41iQ | canal não confirmado | não confirmado |
| 93 | Rosca martelo | — | sem vídeo | — | — | — |
| 94 | Rosca na polia | — | sem vídeo | — | — | — |
| 95 | Rotação torácica em quatro apoios | desafio-7-dias-mulheres, mobilidade-bem-estar-10-mulheres | pendente | k9eXso8IyZE | 1000 Posturas Fáceis de Yoga | não confirmado |
| 96 | Sentar e levantar da cadeira | baixo-impacto-iniciantes-mulheres, desafio-7-dias-mulheres | pendente | ITv-_BkcrD0 | canal não confirmado | não confirmado |
| 97 | Stiff com barra | — | sem vídeo | — | — | — |
| 98 | Stiff com elástico | — | sem vídeo | — | — | — |
| 99 | Subida no degrau (step-up) | — | sem vídeo | — | — | — |
| 100 | Supino com halteres no chão | — | sem vídeo | — | — | — |
| 101 | Supino inclinado com halteres | — | sem vídeo | — | — | — |
| 102 | Supino na máquina | — | sem vídeo | — | — | — |
| 103 | Supino reto | — | sem vídeo | — | — | — |
| 104 | Tríceps francês com halter | bracos-postura-10-mulheres | pendente | lA58ysSA-m0 | canal não confirmado | não confirmado |
| 105 | Tríceps na polia | — | sem vídeo | — | — | — |
| 106 | Tríceps testa | — | sem vídeo | — | — | — |

## Não tocados nesta etapa

`exercicios.js` (MT preservado integralmente), `database.rules.json`, `worker/index.js`, `firebase-config.js`, `previa.json` (44 programas intactos), `videos.json` (não modificado — os vídeos novos vivem em `exercicios.json`), `modulos-mulheres.json`, `mulheres.js`, `metodos.json`, `metodos.js`, `shared.js`, `app.js`, `style.css`, `tema.css`.

## Pendências para o Jeronimo

- **E-1** Validar `grupoMuscular`, `padraoMovimento`, `equipamento`, `nivel`, `instrucoes` e `errosComuns` dos 106 exercícios (hoje todos "não confirmado" / "a validar pelo Jeronimo" — nada foi inventado).
- **E-2** Validar os 40 vídeos pesquisados (canal, duração e observações no consolidado: vários fora da faixa de 15 s–2 min, alguns com tom/idioma a confirmar, um com demonstração em banco/cama e canal voltado a homens). Só após a validação manual o status vira `aprovado` e o embed aparece.
- **E-3** "Agachamento com apoio" (M8) não está entre os 106 de `videos.json`: decidir se entra na biblioteca (e em `videos.json`) ou se o módulo 8 usa "Agachamento profundo com apoio" (o mais próximo, já listado). O vídeo pesquisado para ele (bfSstlRtEQ0) vive só em `modulos-mulheres.json` por enquanto.
- **E-4** Pesquisar vídeos para os 66 exercícios sem vídeo (ou decidir que ficam sem vídeo). Nenhuma URL foi inventada.
- **E-5** Confirmar a grafia canônica dos 2 nomes reconciliados (Agachamento sumô / Cachorro-pássaro) — a grafia de `videos.json` foi mantida e a de `modulos-mulheres.json` diverge.
- **E-6** Renderização visual da biblioteca (vitrine, aluno e admin) não foi conferida em navegador (validação estática nesta etapa).

## Etapa 8-2 — Exercícios editáveis no painel (t8 salva no banco)

- `admin-banco.js` — `salvarExercicioBanco82()` grava a ficha completa em
  `exercicios/{id}` (leitura pública, escrita só admin); `reverterOverrideBanco82()`
  apaga só o override (com `confirm()` + auditoria); `validarVideoExercicio82()`
  rejeita `/shorts/`, youtubeId inválido e aprovado sem vídeo.
- `biblioteca.js` (v12) — a vitrine e a Área do aluno leem `exercicios/` no
  banco e mesclam sobre `exercicios.json` por id (o banco vence por campo;
  id e nome nunca vêm do banco; ids fora do arquivo são ignorados). Sem
  banco, o arquivo vale sozinho.
- `admin.html` — aba t8 escreve no banco: "Salvar no banco" (principal),
  selo "no banco"/"só arquivo", antes/depois + quem fez; aprovar um vídeo
  pede confirmação de validação manual e registra `video.aprovadoPor`/
  `video.aprovadoEm`; exercício novo só entra por PR (o banco só guarda
  edições dos 106). "Gerar trecho" continua como exportação.
- O nome do exercício nunca é editado no painel (vem de `videos.json`);
  o embed continua só com `status === 'aprovado'` (`videoAprovadoEx()`).
- `docs/validacao-etapa-8-2.md` — 115/115 verificações com mock do RTDB
  (inclui a regressão 52/52 da Etapa 8-1); conteúdo ao vivo do RTDB nunca
  lido ("não confirmado"); sem teste em navegador nem edição real ainda.
