# Palavrilha v3 — multilíngue (PT / EN / ES)

Versão paralela em `v3/`. O app atual na raiz (v2.1) não foi alterado.

## O que muda

- Seletor de idioma **PT / EN / ES** no jogo e no placar. Padrão: português.
  A escolha fica salva no navegador (`palavrilha:v3:lang`) e também aceita
  `?lang=en` / `?lang=es` na URL. Trocar de idioma recarrega a página.
- Interface inteira no idioma escolhido (jogo, menu, como jogar, placar,
  login, amigos).
- Cada idioma tem seu próprio quebra-cabeça diário (60 puzzles por idioma),
  progresso e sequência (streak), salvos separados:
  `palavrilha:v3:{pt|en|es}:...`.
- Placar separado por idioma: coleções `v3_scores_pt`, `v3_scores_en`,
  `v3_scores_es` (e `v3_starts_*` para o anti-fraude). Conta, nome, amigos e
  índice de e-mails reusam as coleções `v21_*` — mesmo login e mesmos amigos.
  A sequência por idioma fica em `streak_pt` / `streak_en` / `streak_es` no
  perfil.

## Puzzles e listas de palavras

- PT: os mesmos 60 puzzles atuais, copiados para `puzzles-pt.json/js`.
- EN: gerados de `wordlist-en.txt` (dwyl/english-words, `words_alpha.txt`,
  recortada para 4–7 letras; inglês americano nas palavras do pool).
- ES: gerados de `wordlist-es.txt` (lorenbrichter/Words, `es.txt`, recortada
  para 4–7 letras; espanhol latino-americano no pool, sem acentos nas
  palavras escolhidas, ñ preservado na lista).
- Gerador: `node generate-puzzles.js pt|en|es` — mesma lógica da v2.1
  (4–6 palavras de 4–7 letras, tabuleiro variável, solução única verificada
  contra o dicionário inteiro). Semente diferente por idioma.

## Antes de publicar o placar v3

As regras novas estão em `../firestore.rules` (seção v3). É preciso publicar
o arquivo inteiro no Firebase Console (Firestore → Rules → Publish) e
conferir por número de linhas e conteúdo, como na lição de 27/11/2026.
Sem isso, o jogo v3 funciona, mas enviar pontuação falha com
permission-denied. As coleções `v21_*` e o app atual não são afetados.
