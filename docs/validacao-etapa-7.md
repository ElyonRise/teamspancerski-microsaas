# Validação — Etapa 7: Testes, revisão e entrega

Data: 2026-12-05. Validador: `/tmp/validar-etapa-7.py`.
Smoke test funcional: `/tmp/smoke-etapa-7.js`.
Base: `dashboards-etapa-6-build` (fusão das Etapas 2–6).
Alvo: `entrega-final-etapa-7-build/`.
Referência da main: `1203c78` — `exercicios.js`, `videos.json` e `previa.json`
baixados via conector GitHub (somente leitura).

## Resultado

**194/195 verificações passaram** (validador) + **56/56 testes funcionais**
(smoke test), rodados em 2026-12-05.

A única verificação que não passou é a 8.2 (breakpoints 1024/768/480): o CSS
mantém 1023/900/760/560/520 por decisão documentada da Etapa 2 (consolidação
adiada para uma etapa com QA visual). Registrada como achado F-7-01 em
`TESTES.md` — não é regressão nem falha introduzida nesta etapa.

## O que foi verificado (resumo por seção do validador)

| Seção | Verificações | Resultado |
|---|---|---|
| 1. Integridade do build | 9 | 4 passaram na 1ª rodada; 5 docs da Etapa 7 criados depois (TESTES.md, RELATORIO-FINAL.md, PR-DESCRIPTION-FINAL.md, COMMITS-FINAL.md, docs/validacao-etapa-7.md) |
| 2. Arquivos proibidos (byte a byte) | 16 | 16/16 — 11 congelados idênticos à Etapa 6; 5 da main seguem ausentes do build |
| 3. JSONs válidos + contagens | 7 | 7/7 — 54 treinos, 10 módulos, 16 métodos, 106 exercícios, 668 itens |
| 4. Sintaxe JS (`node --check`) | 11 | 11/11 — 7 arquivos JS + 4 scripts inline |
| 5. Regressão contra a main (código vivo) | 15 | 15/15 — MT 16 métodos, regras verbatim, 165 blocos == regex, 668 itens == previa.json, 106 nomes == videos.json |
| 6. Funcionais (estático) | 29 | 29/29 após corrigir 2 falsos positivos do validador (6.8 ordenação das abas; 6.28 origem do texto "(salvo neste aparelho)") |
| 7. Segurança / permissões | 21 | 21/21 — regras sem e-mail literal, aluno sem acesso admin, zero escrita no banco, portas de vídeo, sem /shorts/, sem linguagem proibida, WhatsApp único, avisos médicos verbatim, sem segredos |
| 8. Responsividade / acessibilidade | 10 | 9/10 — 44 px, foco visível, reduced-motion, sr-only, contrastes ≥ 4,5:1, alt em imagens; 8.2 breakpoints (F-7-01) |
| 9. Referências | 5 | 5/5 após corrigir 1 falso positivo do validador (9.1 refs dentro de scripts inline) |
| 10. Coerência entre builds | 16 | 16/16 — arquivos idênticos aos builds de origem; D-6 e D-2 registrados |

## Smoke test funcional (56/56)

| Grupo | Testes |
|---|---|
| A. Portas de vídeo | 8/8 |
| B. Progresso dos módulos | 4/4 |
| C. Busca e filtros da biblioteca | 7/7 |
| D. Métodos | 3/3 |
| E. Montagem | 15/15 |
| F. Dashboards | 17/17 |
| G. Prova de não-escrita no banco | 2/2 |

Detalhes, correções do ferramental e achados: ver `TESTES.md`.

## Não verificado nesta etapa

- Renderização visual em navegador (D-1/E-6/T-9): layout, quebra de linha e
  comportamento real do Firebase Auth/RTDB — só validação estática e stubs.
- Permissões reais das regras com emulador ou console do Firebase.
- Compra ponta a ponta (Kiwify/Hotmart + webhook) e validação real dos 40
  vídeos no YouTube (E-2).
