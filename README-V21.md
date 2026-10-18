# Palavrilha v2.1 — guia de deploy

Nova versão rodando **em paralelo** com a 2.0, igual ao que foi feito com a
`classic/`. A 2.0 segue ativa e intacta como fallback: se a 2.1 quebrar algo,
é só não divulgar o link da 2.1.

## O que muda na 2.1

| # | Melhoria | Onde |
|---|----------|------|
| 1 | **Login com Google** ao lado do login por link (um toque, mesma identidade estável por e-mail) | `v21/v21-leaderboard.js` → `signInWithGoogle()` |
| 2 | **Nome de exibição editável** ("editar nome" no placar; antes era sempre o prefixo do e-mail) | `renderNameEditor()` / `saveDisplayName()` |
| 3 | **Amigos mútuos**: convite vira *pedido*; só aparece no placar de amigos depois que o outro lado aceita. Tela mostra pedidos recebidos (Aceitar/Recusar) e enviados (Cancelar) | coleção `v21_friendships`, `loadFriends()`, `renderFriendRequests()` |
| 4 | **Remover amigo** (botão × na lista; regras já permitiam, o app não tinha) | `endFriendship()` |
| 5 | **Índice de e-mails anti-squat**: `create` só se o doc não existe; `update` só pelo dono atual — ninguém toma o e-mail de outra pessoa | `firestore.rules` → `v21_emailIndex` |
| 6 | **Rank fora do top 100 via `count()`** em vez de baixar todos os docs (1 leitura de agregação; com fallback automático) | `renderList()` → `showRankOutside` |
| 7 | Convite por link agora **envia um pedido** ao invés de criar amizade unilateral | `processInviteIfAny()` → `addFriend()` |
| 8 | **Anti-fraude do placar (camada 1, sem custo)**: app grava `v21_starts/{dia}/entries/{uid}` com `startedAt` = serverTimestamp ao carregar o quebra-cabeça (só-criação); regras exigem esse doc e `solvedAt >= startedAt` para aceitar a pontuação | `ensureStartDoc()`, `firestore.rules` → `v21_starts` |
| 9 | **Anti-fraude (camada 2, Cloud Function)**: `computeScoreTime` recalcula `timeMs = solvedAt − startedAt` no servidor e apaga pontuações impossíveis — pronta em `v21/functions/`, exige plano Blaze | `v21/functions/index.js` + `README.md` |

Aposentadoria da `classic/` (feita nesta versão): `classic/index.html` virou um
redirecionamento para o jogo atual e os links "Versão clássica" foram
removidos dos menus da 2.0 e da 2.1. Os demais arquivos da pasta ficaram
inertes no repositório (sem nenhuma entrada que leve a eles); o histórico do
git preserva tudo.

## Como publicar

1. **Copie a pasta `v21/` para a raiz do repositório** (ao lado de `classic/`).
   Não copie `firebase-config.js` para dentro — o `v21/index.html` e o
   `v21/placar.html` já apontam para `../firebase-config.js` (config única,
   sem duplicar segredo).
2. **Regras do Firestore**: abra `firestore.rules` deste pacote e cole o
   conteúdo inteiro em Firebase Console → Firestore Database → Rules →
   Publish (ou `firebase deploy --only firestore:rules`). A seção da 2.0 foi
   mantida byte a byte; só a seção `v21_*` foi adicionada.
3. **Firebase Console → Authentication → Sign-in method → Google → Ativar**
   (só necessário para o botão "Entrar com Google"; o login por link
   continua funcionando sem isso).
4. **Authorized domains** já deve conter o domínio do GitHub Pages (exigido
   desde a 2.0) — nada novo aqui.
5. Acesse `https://<seu-user>.github.io/palavrilha/v21/` e teste: login
   Google, editar nome, enviar/aceitar/recusar/cancelar pedido, remover amigo.

## Notas

- **Coleções novas, dados zerados**: a 2.1 usa `v21_users`, `v21_public`,
  `v21_emailIndex`, `v21_scores` e `v21_friendships`. Placares começam vazios;
  é esperado — é uma versão beta paralela.
- **Progresso local compartilhado**: `game.js` usa o namespace
  `palavrilha:v2:` no localStorage, então quem já jogou a 2.0 mantém
  sequência/progresso ao abrir a 2.1 (e vice-versa). O envio de pontuação é
  por página/versão, sem duplicar.
- **Amizades da 2.0 não migram**: a 2.0 usava lista unilateral
  (`v2_users/{uid}/friends`); a 2.1 usa pedidos mútuos. Todo mundo reconvida
  na 2.1 — comportamento intencional.
- **Segurança**: e-mails continuam fora das coleções públicas; o placar mostra
  só `displayName`. O link de convite ainda carrega seu e-mail na URL
  (`?convite=`) — só compartilhe com quem você quer como amigo.
- `.nojekyll` na raiz já cobre a subpasta `v21/` no GitHub Pages.
