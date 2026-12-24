/* Palavrilha 2.1 — placar global e de amigos (opcional, via Firebase).
 *
 * Evolução da 2.0, rodando em paralelo: a 2.0 segue ativa como fallback e usa
 * coleções próprias (v21_*), então nada se mistura entre as versões.
 *
 * Identidade = e-mail, via login por LINK (passwordless, "magic link") do
 * Firebase Authentication, ou login com Google (um toque). Sem senha, e o
 * mesmo e-mail sempre volta ao MESMO uid, em qualquer aparelho ou
 * navegador — o Firebase garante isso.
 *
 * Novidades da 2.1 sobre a 2.0:
 *   - Login com Google ao lado do login por link (menos fricção).
 *   - Nome de exibição editável (antes era sempre o prefixo do e-mail).
 *   - Amigos MÚTUOS: convite vira pedido; só aparece no placar de amigos
 *     depois que o outro lado aceita. Dá para remover amigo.
 *   - Índice de e-mails protegido contra "squat" (só o dono escreve).
 *
 * Pré-requisito no Firebase Console (ver README-V21.md):
 *   Authentication -> Sign-in method -> Email/Password -> ativar e marcar
 *   "Email link (passwordless sign-in)". Para o botão Google:
 *   Authentication -> Sign-in method -> Google -> ativar.
 *   Authentication -> Settings -> Authorized domains -> adicionar o domínio
 *   do GitHub Pages.
 *
 * Coleções próprias (v21_*), independentes das da 2.0 e da versão clássica,
 * mesmo que as três usem o mesmo projeto Firebase:
 *   v21_users/{uid}        privado (só o dono lê) — email, displayName, streak
 *   v21_public/{uid}       público (qualquer logado lê) — displayName, streak
 *   v21_emailIndex/{email} só permite busca por chave exata (uid do dono);
 *                            escrita só cria-se-inexistente / atualiza-se-dono
 *   v21_scores/{dia}/entries/{uid}  público — nunca contém e-mail
 *   v21_friendships/{uidA_uidB}  amizades mútuas: participants=[uidA,uidB]
 *                            (ordenados), status pending|accepted|declined
 *
 * O nome mostrado nos placares é o displayName escolhido (nunca o e-mail
 * inteiro), para não expor endereços publicamente.
 *
 * Sem firebase-config.js preenchido, nada disso roda: o jogo segue offline. */

(function () {
  'use strict';

  var LANG = window.PALAVRILHA_LANG || 'pt';
  var LB_STR = {
    pt: { validEmail:'Digite um e-mail válido.', sendingLink:'Enviando link…', entering:'Entrando…',
      noChallenge:'Ainda não há desafio de hoje carregado.', wantsFriend:'' + L('wantsFriend') + '', accept:'Aceitar', decline:'Recusar',
      requestSentTo:'Pedido enviado para', waiting:'aguardando.', cancel:'Cancelar', accepting:'Aceitando…', declining:'Recusando…',
      friendAdded:'Amigo adicionado. 🎉', requestDeclined:'Pedido recusado.', requestCancelled:'Pedido cancelado.', friendRemoved:'Amigo removido.',
      invitedBy:'Você foi convidado por', inviteIntro:'para jogar Palavrilha! Entre abaixo e um pedido de amizade é enviado para essa pessoa — quando ela aceitar, vocês aparecem no placar de amigos um do outro.',
      joinIntro:'Digite seu e-mail para aparecer no placar global e convidar amigos. Sem senha — a gente manda um link de entrada por e-mail, ou entre com o Google. É opcional, dá para jogar sem entrar.',
      google:'Entrar com Google', or:'— ou —', emailPh:'seu@email.com', sendLink:'Enviar link de entrada',
      openingGoogle:'Abrindo o login do Google…', googleNotEnabled:'Login com Google ainda não foi ativado no Firebase (Authentication → Sign-in method → Google).',
      linkSent1:'Enviamos um link de entrada para', linkSent2:'Abra sua caixa de entrada (confira o spam também) e toque no link — você volta aqui já conectado. Pode fechar esta aba com segurança.',
      useOtherEmail:'Usar outro e-mail', linkFail:'Não deu para entrar com esse link:',
      deadLink:'Isso costuma acontecer quando o link já foi usado, expirou, ou o próprio provedor de e-mail "abre" o link sozinho para checar se é seguro antes de você clicar — e com isso o link morre antes da hora. Peça um novo abaixo.',
      checkEmail:'Confira se digitou o mesmo e-mail que usou para pedir o link, ou peça um novo abaixo.',
      confirmIntro:'Para concluir a entrada, confirme o e-mail que você usou para pedir este link (precisamos disso porque ele foi aberto num navegador ou aparelho diferente de onde foi pedido).',
      linkOnce:'Cada link só funciona <strong>uma vez, no primeiro aparelho que o usar</strong>. Se você já entrou com ele em outro computador ou celular, este aqui não vai funcionar — peça um novo direto <em>deste</em> aparelho.',
      confirm:'Confirmar', newLink:'Pedir um novo link', you:'Você:', editName:'editar nome', signOut:'sair', inviteLabel:'convite:',
      friendEmailPh:'E-mail do amigo', invite:'Convidar', inviteByLink:'Convidar por link (SMS, WhatsApp…)', loading:'Carregando…',
      nameIntro:'Como seu nome aparece nos placares (2 a 40 letras):', saveName:'Salvar nome', back:'Voltar',
      nameMin:'Use um nome com pelo menos 2 letras.', saving:'Salvando…', nameUpdated:'Nome atualizado.',
      inviteFriendsEmpty:'Convide amigos pelo e-mail para ver os tempos de hoje.', nobodyYet:'Ninguém terminou o desafio de hoje ainda. Seja o primeiro!',
      youTag:'você', notPlayed:'ainda não jogou', removeFriendQ:'Remover este amigo?', yourRank:'Sua posição:',
      ownEmail:'Esse é o seu próprio e-mail.', searching:'Procurando…', nobodyEmail:'Ninguém com esse e-mail jogou o Palavrilha ainda. Convide essa pessoa a entrar!',
      alreadyFriends:'Vocês já são amigos.', requestAlready:'Pedido já enviado — aguardando resposta.',
      requestSent:'Pedido de amizade enviado. Assim que aceitarem, vocês se veem no placar de amigos.',
      inviteText:'Jogue Palavrilha comigo! 🧩 Abra este link para a gente aparecer no placar de amigos um do outro:',
      inviteShared:'Convite compartilhado!', linkCopied:'Link copiado! Cole numa mensagem (SMS, WhatsApp, iMessage…).',
      noPermission:'Sem permissão (confira as regras do Firestore).', noConnection:'Sem conexão com o placar agora.',
      networkFail:'Falha de rede ao entrar.', linkExpired:'Esse link expirou ou já foi usado.', invalidEmail:'E-mail inválido.',
      quota:'Muitos pedidos de link agora. Tente de novo em alguns minutos.',
      unauthorizedDomain:'Domínio não autorizado no Firebase (Authentication → Settings → Authorized domains).',
      linkNotEnabled:'Login por link ainda não foi ativado no Firebase (Authentication → Sign-in method → Email/Password → Email link).',
      lbError:'Erro ao falar com o placar.', inviteFriendAria:'Convidar', toFriends:'para amigos', removeFriendAria:'Remover', fromFriends:'dos amigos', removeFriendTitle:'Remover amigo' },
    en: { validEmail:'Enter a valid email.', sendingLink:'Sending link…', entering:'Signing in…',
      noChallenge:'Today’s challenge is not loaded yet.', wantsFriend:'wants to be your friend.', accept:'Accept', decline:'Decline',
      requestSentTo:'Request sent to', waiting:'waiting.', cancel:'Cancel', accepting:'Accepting…', declining:'Declining…',
      friendAdded:'Friend added. 🎉', requestDeclined:'Request declined.', requestCancelled:'Request cancelled.', friendRemoved:'Friend removed.',
      invitedBy:'You were invited by', inviteIntro:'to play Palavrilha! Sign in below and a friend request is sent to that person — once they accept, you will see each other on the friends leaderboard.',
      joinIntro:'Enter your email to appear on the global leaderboard and invite friends. No password — we email you a sign-in link, or sign in with Google. Optional; you can play without signing in.',
      google:'Sign in with Google', or:'— or —', emailPh:'you@email.com', sendLink:'Send sign-in link',
      openingGoogle:'Opening Google sign-in…', googleNotEnabled:'Google sign-in is not enabled in Firebase yet (Authentication → Sign-in method → Google).',
      linkSent1:'We sent a sign-in link to', linkSent2:'Open your inbox (check spam too) and tap the link — you will come back here signed in. You can safely close this tab.',
      useOtherEmail:'Use another email', linkFail:'Could not sign in with that link:',
      deadLink:'This usually happens when the link was already used, expired, or your email provider opened it automatically to check safety before you clicked — killing it early. Request a new one below.',
      checkEmail:'Check that you typed the same email you used to request the link, or request a new one below.',
      confirmIntro:'To finish signing in, confirm the email you used to request this link (needed because it was opened in a different browser or device).',
      linkOnce:'Each link works <strong>only once, on the first device that uses it</strong>. If you already signed in with it elsewhere, this one will not work — request a new one from <em>this</em> device.',
      confirm:'Confirm', newLink:'Request a new link', you:'You:', editName:'edit name', signOut:'sign out', inviteLabel:'invite:',
      friendEmailPh:'Friend’s email', invite:'Invite', inviteByLink:'Invite by link (SMS, WhatsApp…)', loading:'Loading…',
      nameIntro:'How your name appears on leaderboards (2 to 40 characters):', saveName:'Save name', back:'Back',
      nameMin:'Use a name with at least 2 characters.', saving:'Saving…', nameUpdated:'Name updated.',
      inviteFriendsEmpty:'Invite friends by email to see today’s times.', nobodyYet:'Nobody has finished today’s challenge yet. Be the first!',
      youTag:'you', notPlayed:'has not played yet', removeFriendQ:'Remove this friend?', yourRank:'Your rank:',
      ownEmail:'That is your own email.', searching:'Searching…', nobodyEmail:'Nobody with that email has played Palavrilha yet. Invite them to join!',
      alreadyFriends:'You are already friends.', requestAlready:'Request already sent — waiting for a reply.',
      requestSent:'Friend request sent. Once they accept, you will see each other on the friends leaderboard.',
      inviteText:'Play Palavrilha with me! 🧩 Open this link so we appear on each other’s friends leaderboard:',
      inviteShared:'Invite shared!', linkCopied:'Link copied! Paste it into a message (SMS, WhatsApp, iMessage…).',
      noPermission:'No permission (check the Firestore rules).', noConnection:'No leaderboard connection right now.',
      networkFail:'Network failure while signing in.', linkExpired:'That link expired or was already used.', invalidEmail:'Invalid email.',
      quota:'Too many link requests right now. Try again in a few minutes.',
      unauthorizedDomain:'Domain not authorized in Firebase (Authentication → Settings → Authorized domains).',
      linkNotEnabled:'Email-link sign-in is not enabled in Firebase yet (Authentication → Sign-in method → Email/Password → Email link).',
      lbError:'Error talking to the leaderboard.', inviteFriendAria:'Invite', toFriends:'as a friend', removeFriendAria:'Remove', fromFriends:'from friends', removeFriendTitle:'Remove friend' },
    es: { validEmail:'Escribe un correo válido.', sendingLink:'Enviando enlace…', entering:'Entrando…',
      noChallenge:'El desafío de hoy aún no está cargado.', wantsFriend:'quiere ser tu amigo.', accept:'Aceptar', decline:'Rechazar',
      requestSentTo:'Solicitud enviada a', waiting:'en espera.', cancel:'Cancelar', accepting:'Aceptando…', declining:'Rechazando…',
      friendAdded:'Amigo agregado. 🎉', requestDeclined:'Solicitud rechazada.', requestCancelled:'Solicitud cancelada.', friendRemoved:'Amigo eliminado.',
      invitedBy:'Te invitó', inviteIntro:'a jugar Palavrilha. Entra abajo y se enviará una solicitud de amistad a esa persona: cuando acepte, se verán en la clasificación de amigos.',
      joinIntro:'Escribe tu correo para aparecer en la clasificación global e invitar amigos. Sin contraseña: te enviamos un enlace de entrada por correo, o entra con Google. Es opcional; puedes jugar sin entrar.',
      google:'Entrar con Google', or:'— o —', emailPh:'tu@correo.com', sendLink:'Enviar enlace de entrada',
      openingGoogle:'Abriendo el inicio de sesión de Google…', googleNotEnabled:'El inicio con Google aún no está activado en Firebase (Authentication → Sign-in method → Google).',
      linkSent1:'Enviamos un enlace de entrada a', linkSent2:'Abre tu bandeja de entrada (revisa también el spam) y toca el enlace: volverás aquí ya conectado. Puedes cerrar esta pestaña con seguridad.',
      useOtherEmail:'Usar otro correo', linkFail:'No se pudo entrar con ese enlace:',
      deadLink:'Esto suele pasar cuando el enlace ya se usó, venció, o tu proveedor de correo lo abrió automáticamente para revisar su seguridad antes de que hicieras clic. Pide uno nuevo abajo.',
      checkEmail:'Revisa que escribiste el mismo correo que usaste para pedir el enlace, o pide uno nuevo abajo.',
      confirmIntro:'Para terminar de entrar, confirma el correo que usaste para pedir este enlace (es necesario porque se abrió en otro navegador o dispositivo).',
      linkOnce:'Cada enlace funciona <strong>una sola vez, en el primer dispositivo que lo use</strong>. Si ya entraste con él en otro lugar, este no funcionará: pide uno nuevo desde <em>este</em> dispositivo.',
      confirm:'Confirmar', newLink:'Pedir un enlace nuevo', you:'Tú:', editName:'editar nombre', signOut:'salir', inviteLabel:'invitación:',
      friendEmailPh:'Correo del amigo', invite:'Invitar', inviteByLink:'Invitar por enlace (SMS, WhatsApp…)', loading:'Cargando…',
      nameIntro:'Cómo aparece tu nombre en las clasificaciones (2 a 40 caracteres):', saveName:'Guardar nombre', back:'Volver',
      nameMin:'Usa un nombre de al menos 2 caracteres.', saving:'Guardando…', nameUpdated:'Nombre actualizado.',
      inviteFriendsEmpty:'Invita amigos por correo para ver los tiempos de hoy.', nobodyYet:'Nadie terminó el desafío de hoy todavía. ¡Sé el primero!',
      youTag:'tú', notPlayed:'aún no jugó', removeFriendQ:'¿Eliminar a este amigo?', yourRank:'Tu posición:',
      ownEmail:'Ese es tu propio correo.', searching:'Buscando…', nobodyEmail:'Nadie con ese correo jugó Palavrilha todavía. ¡Invita a esa persona a entrar!',
      alreadyFriends:'Ya son amigos.', requestAlready:'Solicitud ya enviada: en espera de respuesta.',
      requestSent:'Solicitud de amistad enviada. Cuando acepten, se verán en la clasificación de amigos.',
      inviteText:'¡Juega Palavrilha conmigo! 🧩 Abre este enlace para que aparezcamos en la clasificación de amigos:',
      inviteShared:'¡Invitación compartida!', linkCopied:'¡Enlace copiado! Pégalo en un mensaje (SMS, WhatsApp, iMessage…).',
      noPermission:'Sin permiso (revisa las reglas de Firestore).', noConnection:'Sin conexión con la clasificación ahora.',
      networkFail:'Fallo de red al entrar.', linkExpired:'Ese enlace venció o ya se usó.', invalidEmail:'Correo inválido.',
      quota:'Demasiadas solicitudes de enlace ahora. Inténtalo de nuevo en unos minutos.',
      unauthorizedDomain:'Dominio no autorizado en Firebase (Authentication → Settings → Authorized domains).',
      linkNotEnabled:'El inicio por enlace aún no está activado en Firebase (Authentication → Sign-in method → Email/Password → Email link).',
      lbError:'Error al hablar con la clasificación.', inviteFriendAria:'Invitar a', toFriends:'como amigo', removeFriendAria:'Eliminar a', fromFriends:'de amigos', removeFriendTitle:'Eliminar amigo' }
  };
  function L(k) { return (LB_STR[LANG] && LB_STR[LANG][k]) || LB_STR.pt[k] || k; }


  // #lb (a seção visível do placar) só existe em placar.html. Em index.html
  // não existe tela nenhuma daqui — o jogo só precisa que este arquivo
  // escute o resultado do dia e envie a pontuação, "sem tela". Por isso o
  // gate de "está configurado?" não depende de #lb existir; cada função de
  // desenho abaixo se protege sozinha (não faz nada se os elementos dela
  // não existirem na página atual).
  var CFG = window.PALAVRILHA_FIREBASE;
  var lb = document.getElementById('lb');
  var configured = CFG && CFG.apiKey && CFG.projectId && CFG.appId && CFG.authDomain;
  if (!configured) { if (lb) lb.hidden = true; return; }

  var SDK = '10.14.1';
  var BASE = 'https://www.gstatic.com/firebasejs/' + SDK + '/';

  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      s.src = src; s.async = true;
      s.onload = resolve;
      s.onerror = function () { reject(new Error('falha ao carregar ' + src)); };
      document.head.appendChild(s);
    });
  }

  loadScript(BASE + 'firebase-app-compat.js')
    .then(function () { return loadScript(BASE + 'firebase-auth-compat.js'); })
    .then(function () { return loadScript(BASE + 'firebase-firestore-compat.js'); })
    .then(start)
    .catch(function () { if (lb) lb.hidden = true; });

  // ==========================================================================
  function start() {
    if (typeof firebase === 'undefined' || !firebase.initializeApp) { if (lb) lb.hidden = true; return; }

    var bodyEl = document.getElementById('lb-body');
    var tabsEl = document.getElementById('lb-tabs');
    var msgEl = document.getElementById('lb-msg');
    var tabButtons = [].slice.call(document.querySelectorAll('.lb-tab'));

    var db, auth;
    var me = null;            // { uid, email, displayName }
    var currentDay = null;    // { dayIndex, puzzleId }
    var pendingScore = null;
    var activeTab = 'global';
    var busy = false;

    var EMAIL_RE = /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,24}$/;
    var inviteEmail = readInviteParam();  // ?convite=fulano@exemplo.com na URL
    var inviteProcessed = false;

    try {
      firebase.initializeApp({
        apiKey: CFG.apiKey, authDomain: CFG.authDomain,
        projectId: CFG.projectId, appId: CFG.appId
      });
      db = firebase.firestore();
      auth = firebase.auth();
    } catch (e) { if (lb) lb.hidden = true; return; }

    if (lb) lb.hidden = false;
    if (tabsEl) tabsEl.hidden = true;
    setMsg('');

    tabButtons.forEach(function (b) {
      b.addEventListener('click', function () { setTab(b.getAttribute('data-tab')); });
    });

    document.addEventListener('palavrilha:ready', function (e) {
      currentDay = e.detail;
      if (me) { ensureStartDoc(); refresh(); }
    });
    document.addEventListener('palavrilha:solved', function (e) {
      pendingScore = e.detail;
      if (!currentDay) currentDay = { dayIndex: e.detail.dayIndex, puzzleId: e.detail.puzzleId };
      trySubmit();
    });

    var boot = window.__PALAVRILHA__ || {};
    if (boot.day) currentDay = boot.day;
    if (boot.solved) pendingScore = boot.solved;

    // Um link de entrada na URL tem PRIORIDADE sobre qualquer sessão já
    // aberta neste navegador (ex.: uma sessão anônima antiga de antes desta
    // troca para login por link) -- senão o app nunca chega a processar o
    // link, e só mostra de novo a tela de "digite seu e-mail" (era exatamente
    // o bug relatado). `emailLinkHandled` evita processar o mesmo link duas
    // vezes quando o login concluir e este listener disparar de novo.
    var emailLinkHandled = false;

    auth.onAuthStateChanged(function (user) {
      if (!emailLinkHandled && auth.isSignInWithEmailLink(location.href)) {
        emailLinkHandled = true;
        handleIncomingEmailLink();
        return;
      }
      if (user) {
        loadPrivateProfile(user.uid).then(function (prof) {
          if (prof && prof.email) {
            me = prof;
            if (tabsEl) tabsEl.hidden = false;
            trySubmit();
            refresh();
            processInviteIfAny();
            return;
          }
          // Usuário autenticado (login por link recém-concluído) mas ainda
          // sem perfil: o e-mail já vem verificado pelo próprio Firebase.
          if (user.email) finishProfile(user.uid, user.email, googleProviderUsed(user));
          else renderJoin();
        }).catch(function (err) { setMsg(errText(err)); renderJoin(); });
        return;
      }
      me = null;
      renderJoin();
    });

    // ---------- perfil ----------
    function loadPrivateProfile(uid) {
      return db.collection('v21_users').doc(uid).get().then(function (s) {
        return s.exists ? assign({ uid: uid }, s.data()) : null;
      });
    }

    function emailIndexRef(email) { return db.collection('v21_emailIndex').doc(email); }

    // Cria/atualiza o perfil depois que o Firebase já confirmou o e-mail
    // (login por link concluído). Nunca há conflito de identidade aqui: o
    // Firebase sempre devolve o MESMO uid para o mesmo e-mail.
    function googleProviderUsed(user) {
      try {
        var pd = user.providerData || [];
        for (var i = 0; i < pd.length; i++) if (pd[i] && pd[i].providerId === 'google.com') return 'google';
      } catch (e) {}
      return 'emailLink';
    }

    function finishProfile(uid, email, provider) {
      // Normaliza (login Google pode trazer maiúsculas; o índice de e-mails
      // é sempre minúsculo).
      email = normalizeEmail(email) || email;
      db.collection('v21_users').doc(uid).get().then(function (profSnap) {
        var now = firebase.firestore.FieldValue.serverTimestamp();
        var priv;
        if (profSnap.exists) {
          // Perfil existente: NÃO mexe no displayName (2.1: nome é editável
          // pelo usuário; resetar aqui apagaria a escolha dele a cada login).
          priv = assign({}, profSnap.data(), { email: email, updatedAt: now });
        } else {
          var displayName = email.split('@')[0].slice(0, 40);
          priv = { email: email, displayName: displayName, streak: 0, provider: provider || 'emailLink', createdAt: now, updatedAt: now };
        }
        var pub = { displayName: priv.displayName, streak: priv.streak || 0, updatedAt: now };
        var batch = db.batch();
        batch.set(db.collection('v21_users').doc(uid), priv, { merge: true });
        batch.set(db.collection('v21_public').doc(uid), pub, { merge: true });
        batch.set(emailIndexRef(email), { uid: uid }, { merge: true });
        return batch.commit();
      }).then(function () {
        return db.collection('v21_users').doc(uid).get();
      }).then(function (profSnap) {
        var prof = profSnap.data() || {};
        me = assign({ uid: uid }, { email: email, displayName: prof.displayName || email.split('@')[0].slice(0, 40) });
        setMsg('');
        if (tabsEl) tabsEl.hidden = false;
        trySubmit();
        refresh();
        processInviteIfAny();
      }).catch(function (err) { setMsg(errText(err)); });
    }

    // ---------- login por link (passwordless) ----------
    var LB_NS = 'palavrilha:v21:lb:';
    function lsGet(k) { try { return window.localStorage.getItem(LB_NS + k); } catch (e) { return null; } }
    function lsSet(k, v) { try { window.localStorage.setItem(LB_NS + k, v); } catch (e) {} }
    function lsDel(k) { try { window.localStorage.removeItem(LB_NS + k); } catch (e) {} }

    function sendLoginLink(rawEmail) {
      var email = normalizeEmail(rawEmail);
      if (!email) { setMsg(L('validEmail')); return; }
      setMsg(L('sendingLink'));
      var continueUrl = new URL(location.origin + location.pathname);
      if (inviteEmail) continueUrl.searchParams.set('convite', inviteEmail);
      auth.sendSignInLinkToEmail(email, { url: continueUrl.toString(), handleCodeInApp: true })
        .then(function () {
          lsSet('pendingEmail', email);
          renderLinkSent(email);
        }).catch(function (err) { setMsg(errText(err)); });
    }

    function handleIncomingEmailLink() {
      var saved = lsGet('pendingEmail');
      if (saved) { completeSignIn(saved); }
      else { renderConfirmEmail(); }
    }

    function completeSignIn(email) {
      setMsg(L('entering'));
      auth.signInWithEmailLink(email, location.href).then(function () {
        lsDel('pendingEmail');
        cleanAuthParamsFromUrl();
        // onAuthStateChanged dispara de novo, agora com o usuário -> finishProfile.
      }).catch(function (err) {
        // eslint-disable-next-line no-console
        if (window.console) console.error('Palavrilha: falha ao concluir login por link', err);
        var c = err && err.code ? err.code : '';
        var deadLink = (c === 'auth/invalid-action-code' || c === 'auth/expired-action-code');
        setMsg('');
        renderConfirmEmail(errText(err), deadLink);
      });
    }

    function cleanAuthParamsFromUrl() {
      try {
        var url = new URL(location.href);
        ['apiKey', 'oobCode', 'mode', 'lang', 'continueUrl'].forEach(function (k) { url.searchParams.delete(k); });
        history.replaceState(null, '', url.pathname + url.search + url.hash);
      } catch (e) {}
    }

    // ---------- envio de pontuação ----------
    // Anti-fraude (v2.1): o tempo exibido no placar é o que o cliente mediu,
    // mas o servidor conhece a verdade. Ao carregar o quebra-cabeça do dia,
    // gravamos um doc v21_starts/{dia}/entries/{uid} com startedAt =
    // serverTimestamp (só cria; nunca sobrescreve). As regras exigem esse doc
    // para aceitar a pontuação, e a Cloud Function (v21/functions) recalcula
    // timeMs = solvedAt - startedAt no servidor, impossível de forjar.
    function ensureStartDoc() {
      if (!me || !currentDay) return Promise.resolve();
      var ref = db.collection('v3_starts_' + LANG).doc(String(currentDay.dayIndex)).collection('entries').doc(me.uid);
      return db.runTransaction(function (tx) {
        return tx.get(ref).then(function (snap) {
          if (!snap.exists) tx.set(ref, { startedAt: firebase.firestore.FieldValue.serverTimestamp() });
        });
      }).catch(function () {});
    }

    function trySubmit() {
      if (!me || !me.email || !currentDay || !pendingScore || busy) return;
      var s = pendingScore;
      if (s.dayIndex !== currentDay.dayIndex) return;
      busy = true;
      // Garante o doc de início antes de enviar a pontuação (as regras exigem).
      ensureStartDoc().then(function () { submitScore(s); }, function () { submitScore(s); });
    }

    function submitScore(s) {
      var now = firebase.firestore.FieldValue.serverTimestamp();
      var scoreRef = db.collection('v3_scores_' + LANG).doc(String(currentDay.dayIndex)).collection('entries').doc(me.uid);
      var streak = s.streak | 0;
      var batch = db.batch();
      batch.set(scoreRef, {
        uid: me.uid, displayName: me.displayName,
        timeMs: Math.max(1000, Math.round(s.timeMs || 0)),
        hints: Math.max(0, Math.min(5, s.hints | 0)),
        streak: streak,
        puzzleId: s.puzzleId | 0,
        wordCount: s.wordCount | 0,
        solvedAt: now,
        verified: false,
        lang: LANG
      }, { merge: true });
      var userStreak = { streak: streak, updatedAt: now }; userStreak['streak_' + LANG] = streak;
      var pubStreak = { displayName: me.displayName, streak: streak, updatedAt: now }; pubStreak['streak_' + LANG] = streak;
      batch.set(db.collection('v21_users').doc(me.uid), userStreak, { merge: true });
      batch.set(db.collection('v21_public').doc(me.uid), pubStreak, { merge: true });
      batch.commit().then(function () {
        pendingScore = null;
        me.streak = streak;
        busy = false;
        refresh();
      }).catch(function (err) { busy = false; setMsg(errText(err)); });
    }

    // ---------- abas ----------
    function setTab(tab) {
      activeTab = tab;
      tabButtons.forEach(function (b) {
        b.classList.toggle('is-active', b.getAttribute('data-tab') === tab);
      });
      refresh();
    }

    function refresh() {
      if (!bodyEl) return;  // sem tela nesta página (ex.: index.html) -- nada para desenhar
      if (!me) { renderJoin(); return; }
      renderShell();
      if (activeTab === 'global') loadGlobal();
      else loadFriends();
    }

    // ---------- leituras ----------
    function loadGlobal() {
      if (!currentDay) { listInto('<p class="lb-empty">' + L('noChallenge') + '</p>'); return; }
      var col = db.collection('v3_scores_' + LANG).doc(String(currentDay.dayIndex)).collection('entries');
      col.orderBy('timeMs', 'asc').limit(100).get().then(function (snap) {
        var rows = [];
        snap.forEach(function (d) { rows.push(d.data()); });
        renderList(rows, { showRankOutside: true });
      }).catch(function (err) { listInto('<p class="lb-empty">' + errText(err) + '</p>'); });
    }

    // ---------- amizades mútuas (2.1) ----------
    // Uma amizade vive num doc top-level v21_friendships/{uidA_uidB} (uids em
    // ordem alfabética). Quem convida cria com status 'pending'; só o outro
    // lado pode aceitar/recusar; qualquer um dos dois pode desfazer (delete).
    // Nada de amizade unilateral: o placar de amigos só mostra 'accepted'.
    function pairId(a, b) { return [a, b].sort().join('_'); }
    function friendshipRef(a, b) { return db.collection('v21_friendships').doc(pairId(a, b)); }
    function otherUid(parts) { return parts[0] === me.uid ? parts[1] : parts[0]; }

    function loadFriends() {
      db.collection('v21_friendships').where('participants', 'array-contains', me.uid).get().then(function (qs) {
        var accepted = [], incoming = [], outgoing = [];
        qs.forEach(function (d) {
          var f = d.data();
          f._pid = d.id;
          if (f.status === 'accepted') accepted.push(f);
          else if (f.status === 'pending') (f.requestedBy === me.uid ? outgoing : incoming).push(f);
        });
        renderFriendRequests(incoming, outgoing);
        var uids = [me.uid];
        accepted.forEach(function (f) {
          var o = otherUid(f.participants);
          if (o && o !== me.uid && uids.indexOf(o) < 0) uids.push(o);
        });
        var dayRef = db.collection('v3_scores_' + LANG).doc(String(currentDay ? currentDay.dayIndex : 0)).collection('entries');
        var pidByUid = {};
        accepted.forEach(function (f) { pidByUid[otherUid(f.participants)] = f._pid; });
        var gets = uids.map(function (uid) {
          return Promise.all([
            dayRef.doc(uid).get(),
            db.collection('v21_public').doc(uid).get()
          ]).then(function (r) {
            var score = r[0].exists ? r[0].data() : null;
            var pub = r[1].exists ? r[1].data() : {};
            return {
              uid: uid,
              _pid: pidByUid[uid] || null,
              displayName: (score && score.displayName) || pub.displayName || '—',
              timeMs: score ? score.timeMs : null,
              hints: score ? score.hints : null,
              streak: (score && score.streak != null) ? score.streak : (pub['streak_' + LANG] || 0),
              played: !!score
            };
          });
        });
        return Promise.all(gets);
      }).then(function (rows) {
        rows.sort(function (a, b) {
          if (a.played && b.played) return a.timeMs - b.timeMs;
          return a.played ? -1 : (b.played ? 1 : a.displayName.localeCompare(b.displayName));
        });
        renderList(rows, { friends: true });
      }).catch(function (err) { listInto('<p class="lb-empty">' + errText(err) + '</p>'); });
    }

    function renderFriendRequests(incoming, outgoing) {
      var box = document.getElementById('lb-requests');
      if (!box) return;
      var html = '';
      incoming.forEach(function (f) {
        var name = esc(f.requestedByName || otherUid(f.participants));
        html += '<div class="lb-req"><span><strong>' + name + '</strong> ' + L('wantsFriend') + '</span>' +
          '<span class="lb-req-btns"><button type="button" class="btn btn-primary" data-accept="' + esc(f._pid) + '">' + L('accept') + '</button>' +
          '<button type="button" class="btn btn-ghost" data-decline="' + esc(f._pid) + '">' + L('decline') + '</button></span></div>';
      });
      outgoing.forEach(function (f) {
        var other = otherUid(f.participants);
        html += '<div class="lb-req lb-req-out"><span>' + L('requestSentTo') + ' <strong>' + esc(f._otherName || other) + '</strong> — ' + L('waiting') + '</span>' +
          '<button type="button" class="btn btn-ghost" data-cancel="' + esc(f._pid) + '">' + L('cancel') + '</button></div>';
      });
      box.innerHTML = html;
      [].slice.call(box.querySelectorAll('[data-accept]')).forEach(function (b) {
        b.addEventListener('click', function () { respondRequest(b.getAttribute('data-accept'), 'accepted'); });
      });
      [].slice.call(box.querySelectorAll('[data-decline]')).forEach(function (b) {
        b.addEventListener('click', function () { respondRequest(b.getAttribute('data-decline'), 'declined'); });
      });
      [].slice.call(box.querySelectorAll('[data-cancel]')).forEach(function (b) {
        b.addEventListener('click', function () { endFriendship(b.getAttribute('data-cancel'), L('requestCancelled')); });
      });
    }

    function respondRequest(pid, status) {
      setMsg(status === 'accepted' ? L('accepting') : L('declining'));
      return db.collection('v21_friendships').doc(pid).update({
        status: status, updatedAt: firebase.firestore.FieldValue.serverTimestamp()
      }).then(function () {
        setMsg(status === 'accepted' ? L('friendAdded') : L('requestDeclined'));
        refresh();
      }).catch(function (err) { setMsg(errText(err)); });
    }

    function endFriendship(pid, doneMsg) {
      db.collection('v21_friendships').doc(pid).delete().then(function () {
        setMsg(doneMsg || L('friendRemoved'));
        refresh();
      }).catch(function (err) { setMsg(errText(err)); });
    }

    // ---------- render ----------
    function renderJoin() {
      if (!bodyEl) return;
      tabsEl.hidden = true;
      var intro = (inviteEmail && !inviteProcessed)
        ? '<p class="lb-intro">' + L('invitedBy') + ' <strong>' + esc(inviteEmail.split('@')[0]) +
          '</strong> ' + L('inviteIntro') + '</p>'
        : '<p class="lb-intro">' + L('joinIntro') + '</p>';
      bodyEl.innerHTML =
        intro +
        '<div class="lb-join">' +
          '<button type="button" id="lb-google" class="btn btn-primary lb-wide">' + L('google') + '</button>' +
        '</div>' +
        '<p class="lb-intro" style="text-align:center">' + L('or') + '</p>' +
        '<div class="lb-join">' +
          '<input id="lb-email" class="lb-input" type="email" inputmode="email" autocomplete="email" ' +
          'maxlength="254" placeholder="' + L('emailPh') + '">' +
          '<button type="button" id="lb-enter" class="btn btn-ghost lb-wide">' + L('sendLink') + '</button>' +
        '</div>';
      var emailInput = document.getElementById('lb-email');
      document.getElementById('lb-google').addEventListener('click', signInWithGoogle);
      document.getElementById('lb-enter').addEventListener('click', function () { sendLoginLink(emailInput.value); });
      emailInput.addEventListener('keydown', function (e) { if (e.key === 'Enter') sendLoginLink(emailInput.value); });
    }

    // ---------- login com Google (2.1) ----------
    // Um toque em vez do link por e-mail. O Firebase devolve o mesmo uid para
    // o mesmo e-mail Google, então a identidade continua estável e o resto do
    // fluxo (finishProfile etc.) é idêntico ao do login por link.
    function signInWithGoogle() {
      setMsg(L('openingGoogle'));
      var provider = new firebase.auth.GoogleAuthProvider();
      auth.signInWithPopup(provider).then(function () {
        setMsg('');
        // onAuthStateChanged assume daqui (finishProfile quando preciso).
      }).catch(function (err) {
        var c = err && err.code ? err.code : '';
        if (c === 'auth/popup-closed-by-user' || c === 'auth/cancelled-popup-request') { setMsg(''); return; }
        if (c === 'auth/operation-not-allowed') {
          setMsg(L('googleNotEnabled'));
          return;
        }
        setMsg(errText(err));
      });
    }

    function renderLinkSent(email) {
      if (!bodyEl) return;
      tabsEl.hidden = true;
      setMsg('');
      bodyEl.innerHTML =
        '<p class="lb-intro">' + L('linkSent1') + ' <strong>' + esc(email) + '</strong>. ' + L('linkSent2') + '</p>' +
        '<div class="lb-join">' +
          '<button type="button" id="lb-resend" class="btn btn-ghost lb-wide">' + L('useOtherEmail') + '</button>' +
        '</div>';
      document.getElementById('lb-resend').addEventListener('click', renderJoin);
    }

    function renderConfirmEmail(errorMsg, deadLink) {
      if (!bodyEl) return;
      tabsEl.hidden = true;

      var intro = errorMsg
        ? '<p class="lb-intro"><strong>' + L('linkFail') + '</strong> ' + esc(errorMsg) + '</p>' +
          '<p class="lb-intro">' + (deadLink ? L('deadLink') : L('checkEmail')) + '</p>'
        : '<p class="lb-intro">' + L('confirmIntro') + '</p>' +
          '<p class="lb-intro">' + L('linkOnce') + '</p>';

      bodyEl.innerHTML =
        intro +
        (deadLink ? '' :
          '<div class="lb-join">' +
            '<input id="lb-confirm-email" class="lb-input" type="email" inputmode="email" ' +
            'placeholder="' + L('emailPh') + '">' +
            '<button type="button" id="lb-confirm-btn" class="btn btn-primary lb-wide">' + L('confirm') + '</button>' +
          '</div>') +
        '<div class="lb-join">' +
          '<button type="button" id="lb-new-link" class="btn btn-ghost lb-wide">' + L('newLink') + '</button>' +
        '</div>';

      if (!deadLink) {
        var input = document.getElementById('lb-confirm-email');
        document.getElementById('lb-confirm-btn').addEventListener('click', function () {
          var email = normalizeEmail(input.value);
          if (!email) { setMsg(L('validEmail')); return; }
          completeSignIn(email);
        });
        input.addEventListener('keydown', function (e) { if (e.key === 'Enter') document.getElementById('lb-confirm-btn').click(); });
      }
      document.getElementById('lb-new-link').addEventListener('click', function () {
        cleanAuthParamsFromUrl();
        renderJoin();
      });
    }

    function renderShell() {
      if (!bodyEl) return;
      bodyEl.innerHTML =
        '<div class="lb-you">' +
          '<span>' + L('you') + ' <strong>' + esc(me.displayName) + '</strong> ' +
            '<button type="button" id="lb-editname" class="lb-linklike">' + L('editName') + '</button> ' +
            '<button type="button" id="lb-signout" class="lb-linklike">' + L('signOut') + '</button></span>' +
          '<span class="lb-code" title="Amigos digitam este e-mail para te enviar um pedido">' + L('inviteLabel') + ' ' +
            '<strong>' + esc(me.email) + '</strong></span>' +
        '</div>' +
        (activeTab === 'friends'
          ? '<div class="lb-addfriend">' +
              '<input id="lb-friend" class="lb-input" type="email" inputmode="email" ' +
              'placeholder="' + L('friendEmailPh') + '">' +
              '<button type="button" id="lb-add" class="btn btn-ghost">' + L('invite') + '</button>' +
            '</div>' +
            '<button type="button" id="lb-invite-link" class="btn btn-ghost lb-wide">' +
              L('inviteByLink') + '</button>' +
            '<div id="lb-requests" class="lb-requests"></div>'
          : '') +
        '<div id="lb-list" class="lb-list"><p class="lb-empty">' + L('loading') + '</p></div>';

      if (activeTab === 'friends') {
        var fi = document.getElementById('lb-friend');
        document.getElementById('lb-add').addEventListener('click', function () { addFriend(fi.value); });
        fi.addEventListener('keydown', function (e) { if (e.key === 'Enter') addFriend(fi.value); });
        document.getElementById('lb-invite-link').addEventListener('click', shareInviteLink);
      }
      document.getElementById('lb-editname').addEventListener('click', renderNameEditor);
      document.getElementById('lb-signout').addEventListener('click', function () {
        auth.signOut().then(function () {
          me = null;
          lsDel('pendingEmail');
          renderJoin();
        });
      });
    }

    // ---------- nome de exibição editável (2.1) ----------
    function renderNameEditor() {
      if (!bodyEl) return;
      if (tabsEl) tabsEl.hidden = true;
      setMsg('');
      bodyEl.innerHTML =
        '<p class="lb-intro">' + L('nameIntro') + '</p>' +
        '<div class="lb-join">' +
          '<input id="lb-newname" class="lb-input" type="text" maxlength="40" value="' + esc(me.displayName) + '">' +
          '<button type="button" id="lb-savename" class="btn btn-primary lb-wide">' + L('saveName') + '</button>' +
          '<button type="button" id="lb-cancelname" class="btn btn-ghost lb-wide">' + L('back') + '</button>' +
        '</div>';
      document.getElementById('lb-savename').addEventListener('click', saveDisplayName);
      document.getElementById('lb-cancelname').addEventListener('click', function () {
        if (tabsEl) tabsEl.hidden = false;
        refresh();
      });
    }

    function saveDisplayName() {
      var input = document.getElementById('lb-newname');
      var name = String(input.value || '').trim().replace(/\s+/g, ' ').slice(0, 40);
      if (name.length < 2) { setMsg(L('nameMin')); return; }
      setMsg(L('saving'));
      var now = firebase.firestore.FieldValue.serverTimestamp();
      var batch = db.batch();
      batch.set(db.collection('v21_users').doc(me.uid), { displayName: name, updatedAt: now }, { merge: true });
      batch.set(db.collection('v21_public').doc(me.uid), { displayName: name, updatedAt: now }, { merge: true });
      batch.commit().then(function () {
        me.displayName = name;
        setMsg(L('nameUpdated'));
        if (tabsEl) tabsEl.hidden = false;
        refresh();
      }).catch(function (err) { setMsg(errText(err)); });
    }

    function listInto(html) {
      var el = document.getElementById('lb-list');
      if (el) el.innerHTML = html;
    }

    function renderList(rows, opts) {
      opts = opts || {};
      if (!rows.length) {
        listInto('<p class="lb-empty">' +
          (opts.friends ? L('inviteFriendsEmpty')
                        : L('nobodyYet')) +
          '</p>');
        return;
      }
      var myUid = me ? me.uid : null;
      var html = '<ol class="lb-ol">';
      var rank = 0, myShown = false;
      rows.forEach(function (r) {
        var played = opts.friends ? r.played : true;
        if (played) rank++;
        var isMe = r.uid === myUid;
        if (isMe) myShown = true;
        var addBtn = (!opts.friends && !isMe)
          ? '<button type="button" class="lb-addbtn" data-uid="' + esc(r.uid) + '" ' +
            'data-name="' + esc(r.displayName) + '" aria-label="' + L('inviteFriendAria') + ' ' + esc(r.displayName) + ' ' + L('toFriends') + '">+</button>'
          : '';
        var rmBtn = (opts.friends && !isMe && r._pid)
          ? '<button type="button" class="lb-rmbtn" data-pid="' + esc(r._pid) + '" ' +
            'aria-label="Remover ' + esc(r.displayName) + ' dos amigos" title="Remover amigo">×</button>'
          : '';
        html += '<li class="lb-row' + (isMe ? ' is-me' : '') + '">' +
          '<span class="lb-rank">' + (played ? rank : '·') + '</span>' +
          '<span class="lb-name">' + esc(r.displayName) + (isMe ? ' <span class="lb-tagme">' + L('youTag') + '</span>' : '') + '</span>' +
          '<span class="lb-meta">' +
            (played ? fmt(r.timeMs) + (r.hints ? ' <span class="lb-h">💡' + r.hints + '</span>' : '')
                    : '<span class="lb-pending">' + L('notPlayed') + '</span>') +
            (r.streak ? ' <span class="lb-streak">🔥' + r.streak + '</span>' : '') +
          '</span>' +
          addBtn + rmBtn +
        '</li>';
      });
      html += '</ol>';
      listInto(html);

      if (!opts.friends) {
        [].slice.call(document.querySelectorAll('#lb-list .lb-addbtn')).forEach(function (btn) {
          btn.addEventListener('click', function () {
            addFriendByUid(btn.getAttribute('data-uid'), btn.getAttribute('data-name'), btn);
          });
        });
      } else {
        [].slice.call(document.querySelectorAll('#lb-list .lb-rmbtn')).forEach(function (btn) {
          btn.addEventListener('click', function () {
            if (window.confirm(L('removeFriendQ'))) endFriendship(btn.getAttribute('data-pid'));
          });
        });
      }

      if (opts.showRankOutside && me && !myShown && currentDay) {
        // 2.1: agregação count() em vez de baixar todos os docs (leitura 1 doc
        // de agregação em vez de N). Fallback para o método antigo se o SDK
        // não suportar count().
        var mineRef = db.collection('v3_scores_' + LANG).doc(String(currentDay.dayIndex)).collection('entries').doc(me.uid);
        mineRef.get().then(function (s) {
          if (!s.exists) return;
          var t = s.data().timeMs;
          var q = db.collection('v3_scores_' + LANG).doc(String(currentDay.dayIndex)).collection('entries')
            .where('timeMs', '<', t);
          var showRank = function (n) {
            var el = document.getElementById('lb-list');
            if (!el) return;
            el.insertAdjacentHTML('beforeend',
              '<p class="lb-outside">' + L('yourRank') + ' <strong>' + (n + 1) + 'º</strong> · ' + fmt(t) + '</p>');
          };
          try {
            var agg = q.count();
            if (agg && agg.get) {
              agg.get().then(function (snap) { showRank(snap.data().count); })
                .catch(function () { q.get().then(function (qq) { showRank(qq.size); }).catch(function () {}); });
            } else {
              q.get().then(function (qq) { showRank(qq.size); }).catch(function () {});
            }
          } catch (e) {
            q.get().then(function (qq) { showRank(qq.size); }).catch(function () {});
          }
        }).catch(function () {});
      }
    }

    // Na 2.1, "adicionar" vira PEDIDO de amizade: o outro lado aceita e aí sim
    // a amizade é mútua. Sem mais lista unilateral.
    function addFriend(rawEmail) {
      var email = normalizeEmail(rawEmail);
      if (!email) { setMsg(L('validEmail')); return; }
      if (email === me.email) { setMsg(L('ownEmail')); return; }
      setMsg(L('searching'));
      emailIndexRef(email).get().then(function (snap) {
        if (!snap.exists) { setMsg(L('nobodyEmail')); return; }
        return sendFriendRequest(snap.data().uid, email.split('@')[0].slice(0, 40));
      }).catch(function (err) { setMsg(errText(err)); });
    }

    function addFriendByUid(uid, displayName, btnEl) {
      if (!me || !uid || uid === me.uid) return;
      sendFriendRequest(uid, displayName).then(function () {
        if (btnEl) { btnEl.textContent = '✓'; btnEl.disabled = true; }
      });
    }

    function sendFriendRequest(uid, otherName) {
      if (!me || !uid || uid === me.uid) return Promise.resolve();
      var ref = friendshipRef(me.uid, uid);
      return ref.get().then(function (snap) {
        if (snap.exists) {
          var d = snap.data();
          if (d.status === 'accepted') { setMsg(L('alreadyFriends')); return 'done'; }
          if (d.status === 'declined') {
            // Reconvite após recusa: apaga o registro antigo e cria um novo pedido.
            return ref.delete().then(function () { return 'retry'; });
          }
          if (d.requestedBy === me.uid) { setMsg(L('requestAlready')); return 'done'; }
          // Já existe um pedido DELE para mim: aceito direto.
          return respondRequest(ref.id, 'accepted').then(function () { return 'done'; });
        }
        var now = firebase.firestore.FieldValue.serverTimestamp();
        var parts = [me.uid, uid].sort();
        return ref.set({
          participants: parts,
          status: 'pending',
          requestedBy: me.uid,
          requestedByName: me.displayName,
          _otherName: otherName || '',
          createdAt: now, updatedAt: now
        }).then(function () { return 'sent'; });
      }).then(function (res) {
        if (res === 'retry') return sendFriendRequest(uid, otherName);
        if (res === 'sent') setMsg(L('requestSent'));
        if (activeTab !== 'friends') setTab('friends'); else refresh();
      }).catch(function (err) { setMsg(errText(err)); });
    }

    // ---------- convite por link (SMS, WhatsApp, iMessage…) ----------
    function readInviteParam() {
      try {
        var params = new URLSearchParams(location.search);
        var raw = params.get('convite');
        return raw ? normalizeEmail(raw) : null;
      } catch (e) { return null; }
    }

    function stripInviteParam() {
      try {
        var url = new URL(location.href);
        url.searchParams.delete('convite');
        history.replaceState(null, '', url.pathname + url.search + url.hash);
      } catch (e) {}
    }

    function processInviteIfAny() {
      if (!inviteEmail || inviteProcessed || !me) return;
      inviteProcessed = true;
      if (inviteEmail !== me.email) addFriend(inviteEmail);
      stripInviteParam();
    }

    function buildInviteLink() {
      var url = new URL(location.href);
      url.search = ''; url.hash = '';
      url.searchParams.set('convite', me.email);
      return url.toString();
    }

    function shareInviteLink() {
      var link = buildInviteLink();
      var text = L('inviteText');
      setMsg('');
      if (navigator.share) {
        navigator.share({ title: 'Palavrilha', text: text, url: link }).then(function () {
          setMsg(L('inviteShared'));
        }).catch(function (err) {
          if (err && err.name === 'AbortError') return;
          copyInvite(text + '\n' + link);
        });
        return;
      }
      copyInvite(text + '\n' + link);
    }

    function copyInvite(full) {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(full).then(function () {
          setMsg(L('linkCopied'));
        }).catch(function () { fallbackCopyInvite(full); });
      } else {
        fallbackCopyInvite(full);
      }
    }

    function fallbackCopyInvite(full) {
      var ta = document.createElement('textarea');
      ta.value = full;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.focus(); ta.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (e) {}
      document.body.removeChild(ta);
      setMsg(ok ? L('linkCopied') : full);
    }

    // ---------- utilidades ----------
    function normalizeEmail(s) {
      s = String(s || '').trim().toLowerCase();
      if (!EMAIL_RE.test(s)) return null;
      return s;
    }
    function fmt(ms) {
      var t = Math.floor((ms || 0) / 1000);
      var m = Math.floor(t / 60), sec = t % 60;
      return (m < 10 ? '0' + m : m) + ':' + (sec < 10 ? '0' + sec : sec);
    }
    function esc(s) {
      return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
        return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
      });
    }
    function assign(a, b) {
      for (var k in b) if (Object.prototype.hasOwnProperty.call(b, k)) a[k] = b[k];
      return a;
    }
    function setMsg(t) { if (msgEl) msgEl.textContent = t || ''; }
    function errText(err) {
      var c = err && err.code ? err.code : '';
      if (c === 'permission-denied') return L('noPermission');
      if (c === 'unavailable') return L('noConnection');
      if (c === 'auth/network-request-failed') return L('networkFail');
      if (c === 'auth/invalid-action-code' || c === 'auth/expired-action-code') {
        return L('linkExpired');
      }
      if (c === 'auth/invalid-email') return L('invalidEmail');
      if (c === 'auth/quota-exceeded') return L('quota');
      if (c === 'auth/unauthorized-continue-uri') {
        return L('unauthorizedDomain');
      }
      if (c === 'auth/operation-not-allowed') {
        return L('linkNotEnabled');
      }
      return (err && err.message) ? err.message : L('lbError');
    }
  }
})();
