# Fonte canônica do catálogo (Etapa 2 — Fundação)

## Decisão

**Não existe `catalogo.json` no repositório — e não vai passar a existir.**
A fonte canônica do catálogo é um **arquivo `.json` no computador de quem
opera o painel**, importado pela aba Resumo do `admin.html` no botão
"Importar de um arquivo .json…" (`seedf`). O botão antigo "Importar catálogo
completo", que buscava `catalogo.json?v=10` no site, sempre falhava (F-01) e
agora orienta a usar o seletor de arquivo.

## Por que não um `catalogo.json` no repo

- O `LEIA-ME.txt` do projeto registra que o arquivo do catálogo "contém os
  treinos completos" e "não publique o catalogo-v9.json no repositório".
  Publicar os treinos completos (séries/reps/descanso/dicas) na vitrine
  reduz a barreira de cópia do produto pago (S-05).
- O commit `bd36d63` ("remove catalogo publico") já removeu o catálogo
  público do repo; recriá-lo seria regredir essa decisão.
- O `.gitignore` desta etapa passa a ignorar `catalogo*.json` para que um
  arquivo local nunca seja commitado por acidente.

## Caminho de importação (seedf)

1. No painel (`admin.html`, aba Resumo), clique em
   "Importar de um arquivo .json…" e escolha o arquivo no computador.
2. O importador (`importar()` em `admin.html`, inalterado) lê o objeto:
   ```json
   {"programas": {"<id>": {"produto": {...}, "conteudo": {...}}}}
   ```
3. Programas que já existem **não** são sobrescritos, salvo se a opção
   "Atualizar também os programas que já existem" estiver marcada (nesse
   caso troca treino, descrição, prescrição e capa; mantém preço, link de
   checkout e status).

## Schema do arquivo (campos aceitos)

`produto` (12 campos atuais + `ativo`): `titulo`, `categoria`, `preco`,
`nivel`, `modalidade`, `duracao`, `objetivo`, `desc`, `link`, `gatilho`,
`inclui`, `img`, `ativo`. `conteudo`: `titulo`, `itens[]` (`nome`, `series`,
`reps`, `descanso`, `yt`, `bloco`, `dica`) e `prescricao[]` (pares
rótulo/valor). As regras novas do RTDB validam os tipos desses campos em
`produtos` e rejeitam a escrita quando divergem — ou seja, o arquivo precisa
ter `preco` como número e `ativo` como booleano.

## Os três números divergentes (F-01)

- O card do painel dizia "27 programas + 4 combos".
- `previa.json` tem **44 programas** (número oficial de programas com prévia).
- O `LEIA-ME.txt` cita 44 programas.
- O texto do card foi corrigido para não afirmar nenhum número; a contagem
  oficial passa a ser a do banco (`produtos`), exibida no próprio painel
  ("Programas ativos X / Y"). A reconciliação definitiva (quantas entradas
  existem de fato em `produtos` e quantas têm prévia) depende da leitura do
  banco ao vivo e fica para a Etapa 3.

## O que `previa.json` é (e não é)

`previa.json` **não** é o catálogo: é a prévia pública por blocos usada pela
`produto.html` ("O que você vai treinar"). Ele continua existindo, inalterado
nesta etapa. A proposta de resumir a prévia pública (sem séries/reps) é
decisão de aprovação nº 8 da auditoria e não foi implementada aqui.
