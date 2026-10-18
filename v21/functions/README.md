# Cloud Function — anti-fraude do placar (v2.1)

`index.js` contém `computeScoreTime`: recalcula o tempo de cada pontuação no
servidor (`timeMs = solvedAt − startedAt`, ambos server timestamps) e apaga
pontuações impossíveis ou escritas sem passar pelo jogo.

## O que já funciona SEM esta função

As regras do Firestore (`firestore.rules`) + o app já barram a fraude casual:

- a pontuação só é aceita se existir `v21_starts/{dia}/entries/{uid}`
  (gravado pelo app ao carregar o quebra-cabeça, só-criação);
- `solvedAt` precisa ser posterior a `startedAt`.

O que falta sem a função: o `timeMs` exibido ainda é o medido pelo cliente —
alguém com DevTools pode esperar 30s e gravar `timeMs: 1000`. A função fecha
essa brecha calculando o tempo no servidor.

## Deploy

> **Atenção:** Cloud Functions exige o plano **Blaze** (pay-as-you-go) no
> projeto Firebase. Há cota gratuita generosa (2M invocações/mês etc.), mas é
> preciso cadastrar um cartão em
> <https://console.firebase.google.com/project/palavrilha/usage/details>.
> Sem Blaze, pule esta etapa — o app continua funcionando com a proteção
> das regras.

```bash
npm install -g firebase-tools
firebase login
cd v21
firebase use --add        # selecione o projeto "palavrilha"
cd functions && npm install && cd ..
firebase deploy --only functions
```

Depois do deploy, jogue uma partida na v2.1 e confira no Firestore que a
pontuação ganhou `verified: true` e `timeMs` igual ao tempo real de jogo.
