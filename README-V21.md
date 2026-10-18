# Palavrilha v2.1 — guia de deploy

**Status: promovida a aplicativo principal.** A v2.1 agora roda na raiz do
repositório (`/`). A 2.0 foi preservada intacta em `v2/` como fallback (mesmo
esquema que a `classic/` usava): se a 2.1 quebrar algo, é só divulgar o link
da 2.0. A pasta `v21/` virou redirecionamento para a raiz, e a `classic/`
continua aposentada.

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

## Como publicar (promoção a principal — já aplicada em 18/10/2026)

1. **Conteúdo da `v21/` copiado para a raiz**, com ajustes: `firebase-config.js`
   (sem `../`), `v21-leaderboard.js` renomeado para `leaderboard.js`, menu
   "Versão 2.0 (estável)" → "Versão 2.0 (anterior)" apontando para
   `v2/index.html`, rótulo "(beta)" removido.
2. **2.0 preservada em `v2/`**: arquivos da raiz anterior copiados, com
   `firebase-config.js` → `../firebase-config.js` e link "← Jogo atual (v2.1)"
   no menu.
3. **`v21/` virou redirecionamento** para a raiz (`index.html` → `../index.html`,
   `placar.html` → `../placar.html`); os demais arquivos ficaram inertes.
4. **Regras do Firestore**: abri-las em Firebase Console → Firestore Database
   → Rules → Publish (ou `firebase deploy --only firestore:rules`).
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
