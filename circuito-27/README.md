# Circuito-27 — Piloto (3 programas) — RASCUNHO

**Status: rascunho — pendente de validação do Jeronimo. Nada aqui está
aprovado, nada vai ao ar, nada altera conteúdo existente.**

Piloto da "Recriação circuito — 27 programas" (2026-12-05). Autorização do
Jeronimo em 2026-12-05: criar conteúdo novo (métodos e exercícios estilo
circuito, com vídeos gerados por IA) para os 27 programas ativos da vitrine,
com ajuste posterior por ele se precisar ("qualquer coisa se tiver opção dps
eu mudo").

## Programas deste piloto (3 primeiros da lista dos 27)

1. **Abdômen Forte** — Estética e transformação · Iniciante · Em Casa ·
   4 Semanas — R$ 29,90 (vitrine #1)
2. **Treino de Baixo Impacto para Mulheres** — Mulheres e fases da vida ·
   Iniciante · Em Casa · 4 Semanas — R$ 34,90 (vitrine #2)
3. **Treino de 15 Minutos** — Treino em casa · Iniciante · Em Casa ·
   4 Semanas — R$ 19,90 (vitrine #22)

Lista completa dos 27 em `../LISTA-27-PROGRAMAS.md` (fora do repo; os outros
24 programas ficam para as próximas etapas).

## Arquivos

| Arquivo | Conteúdo |
|---|---|
| `metodos-circuito-piloto.json` | 3 métodos novos de circuito (rascunho) |
| `exercicios-novos-piloto.json` | 3 exercícios novos (rascunho) |
| `treinos-circuito-piloto.json` | Estrutura em circuito dos 3 programas (rascunho) |
| `videos-piloto.md` | Índice dos 6 vídeos gerados por IA (pendentes) |

## O que foi criado e o que foi reutilizado

- **Métodos novos (3):** `circuito-core`, `circuito-baixo-impacto`,
  `circuito-15-min`. Variantes do método existente `circuito` (que continua
  intacto), com regra própria por programa. Status: rascunho.
- **Exercícios novos (3):** `abdominal-remador`,
  `agachamento-com-apoio-na-cadeira`, `polichinelo-sem-salto`. Criados só
  onde a biblioteca não tinha o movimento (remador; agachamento com apoio de
  cadeira; polichinelo sem salto para baixo impacto). Status: rascunho.
- **Exercícios reutilizados (13):** ids da biblioteca existente
  (`exercicios.json`, 106 exercícios) — nenhum deles foi alterado. Só
  referenciados por id nos treinos.
- **Vídeos (6):** gerados por IA, 10 s cada, salvos em
  `workspace/programas-27-ativos/videos-piloto/` (fora do repo — não entram
  no push). Todos com status **pendente**: a IA pode errar a execução, e só
  o Jeronimo valida visualmente. Nenhum vídeo aqui é YouTube e nenhuma URL
  foi inventada.

## O que NÃO foi feito (intencional)

- Nenhum arquivo existente foi editado, excluído ou desativado: os 16
  métodos, os 44 programas, os 106 exercícios e os 10 módulos para mulheres
  continuam intactos.
- Nenhum conteúdo nasce como "aprovado" ou "ativo": tudo é rascunho.
- Nenhum merge na main e nenhuma publicação em produção — PR draft para
  revisão do Jeronimo.

## Pendente (para o Jeronimo e próximas etapas)

- Validar (ou ajustar) métodos, estações, séries/repetições, tempos,
  descansos e progressões dos 3 programas.
- Validar visualmente os 6 vídeos (ver `videos-piloto.md`).
- Replicar o mesmo modelo para os outros 24 programas da lista.
- Decidir como os vídeos aprovados entram no app (campo de vídeo local vs
  embed) — hoje o app só conhece vídeo YouTube por `youtubeId`.
