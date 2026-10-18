const functions = require('firebase-functions');
const admin = require('firebase-admin');

admin.initializeApp();

// ---------------------------------------------------------------------------
// computeScoreTime — anti-fraude do placar (v2.1)
//
// O cliente mede o tempo com o próprio cronômetro (timeMs) e qualquer pessoa
// pode gravar qualquer número via API. A defesa real é no servidor:
//
//   1. Ao carregar o quebra-cabeça do dia, o app grava
//      v21_starts/{dayIndex}/entries/{uid} = { startedAt: serverTimestamp }
//      (regras: só-criação — o primeiro write vence, update/delete proibidos).
//   2. Ao concluir, o app grava a pontuação com solvedAt = serverTimestamp
//      e verified = false (as regras exigem o doc de início e
//      solvedAt >= startedAt).
//   3. Esta função recalcula timeMs = solvedAt − startedAt no SERVIDOR.
//      startedAt e solvedAt são server timestamps: impossíveis de forjar.
//
// Efeito: mesmo que alguém edite o timeMs no console, o valor exibido no
// placar passa a ser o tempo real medido pelo servidor. Sem doc de início
// (write direto na API sem jogar) ou com tempos impossíveis, a pontuação é
// apagada.
//
// Guarda anti-loop: a própria atualização desta função dispara onWrite de
// novo, mas aí verified === true e a função sai imediatamente.
// ---------------------------------------------------------------------------
exports.computeScoreTime = functions.firestore
  .document('v21_scores/{dayIndex}/entries/{uid}')
  .onWrite(async (change, context) => {
    const after = change.after;
    if (!after.exists) return null; // delete — nada a fazer

    const data = after.data() || {};
    if (data.verified === true) return null; // já processado

    const { dayIndex, uid } = context.params;
    const db = admin.firestore();

    const startSnap = await db.doc(`v21_starts/${dayIndex}/entries/${uid}`).get();
    if (!startSnap.exists) {
      // Sem registro de início: pontuação escrita sem passar pelo jogo.
      await after.ref.delete();
      return null;
    }

    const startedAt = startSnap.data().startedAt;
    const solvedAt = data.solvedAt;
    if (!startedAt || !solvedAt || typeof startedAt.toMillis !== 'function'
        || typeof solvedAt.toMillis !== 'function') {
      return null;
    }

    const elapsed = solvedAt.toMillis() - startedAt.toMillis();
    if (elapsed < 0 || elapsed > 24 * 3600 * 1000) {
      // Tempo impossível (relógio adulterado ou partida abandonada por dias).
      await after.ref.delete();
      return null;
    }

    await after.ref.update({
      timeMs: Math.max(1000, elapsed), // mesmo piso mínimo das regras
      verified: true,
      verifiedAt: admin.firestore.FieldValue.serverTimestamp(),
    });
    return null;
  });
