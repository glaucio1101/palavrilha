/* Palavrilha v3 — idiomas (PT padrão, EN, ES).
   A escolha fica em localStorage; trocar de idioma recarrega a página para
   jogo, puzzles e placar ficarem consistentes. */
(function () {
  'use strict';
  var KEY = 'palavrilha:v3:lang';
  var lang = 'pt';
  try {
    var saved = window.localStorage.getItem(KEY);
    if (saved === 'pt' || saved === 'en' || saved === 'es') lang = saved;
    var q = new URLSearchParams(location.search).get('lang');
    if (q === 'pt' || q === 'en' || q === 'es') {
      lang = q;
      window.localStorage.setItem(KEY, q);
    }
  } catch (e) {}

  var STR = {
    pt: {
      htmlLang: 'pt-BR', title: 'Palavrilha', leaderboardTitle: 'Placar — Palavrilha',
      tagline: 'Quebra-cabeça de palavras', leaderboard: 'Placar', howto: 'Como jogar',
      privacy: 'Política de Privacidade', currentVersion: 'Versão atual (v2.1)', play: '← Jogar',
      time: 'Tempo', words: 'Palavras', streak: 'Sequência', wordsToFind: 'Palavras para encontrar',
      startMsg: 'Toque numa letra e siga pelas células vizinhas para traçar uma palavra.',
      hint: 'Dica', undo: 'Desfazer', reset: 'Reiniciar', solved: 'Resolvido', viewResult: 'Ver resultado',
      congrats: 'Parabéns! 🎉', solvedToday: 'Você resolveu o quebra-cabeça de hoje.',
      share: 'Compartilhar', viewLeaderboard: 'Ver Placar', close: 'Fechar', openMenu: 'Abrir menu',
      boardToday: 'Tabuleiro do dia', wall: 'parede', wordOfLetters: 'palavra de {n} letras',
      boardSize: 'Tabuleiro {r} por {c}', puzzleToday: 'Quebra-cabeça de hoje · Nº {id}',
      traceNoWord: 'Esse traçado não forma uma palavra. Volte uma célula ou toque para recomeçar.',
      keepTracing: 'Continue traçando…', letterUsed: 'Essa letra já pertence a uma palavra.',
      tapLetter: 'Toque numa letra para começar.', found: 'Boa! “{word}” encontrada.',
      hints1: 'dica', hintsN: 'dicas', summary: 'Nº {id} · tempo {time} · {hints} {hintWord} · sequência {streak}',
      complete: 'Quebra-cabeça completo! 🎉', solvedIn: 'Resolvido em {time}',
      hintMsg: 'Dica: uma palavra de {n} letras começa na célula destacada (letra {letter}).',
      traceCancelled: 'Traçado cancelado.', wordRemoved: 'Palavra removida.',
      resetConfirm: 'Reiniciar o quebra-cabeça de hoje? Você perde o progresso atual.',
      boardReset: 'Tabuleiro reiniciado. Toque numa letra para começar.',
      shared: 'Compartilhado!', copied: 'Copiado para a área de transferência!', copiedShort: 'Copiado!',
      selectCopy: 'Selecione o texto acima e copie.', alreadySolved: 'Você já resolveu o quebra-cabeça de hoje. Volte amanhã! 🎉',
      loadError: 'Erro ao carregar o jogo.', loadFail: 'Não foi possível carregar os puzzles.',
      howto1: 'Cada dia tem um número diferente de palavras (<strong>4, 5 ou 6</strong>), de <strong>4 a 7 letras</strong>, escondidas nas células livres — o tabuleiro muda de tamanho para caber.',
      howto2: 'Cada célula livre pertence a <strong>uma única</strong> palavra.',
      howto3: 'Trace ligando células <strong>vizinhas</strong> (cima, baixo, esquerda, direita). As palavras podem virar esquinas.',
      howto4: 'As células escuras são <strong>paredes</strong> e não entram em nenhuma palavra.',
      howto5: '<strong>Desfazer</strong> remove a última palavra. <strong>Reiniciar</strong> limpa o tabuleiro. <strong>Dica</strong> destaca o início de uma palavra.',
      howto6: 'Escolha o idioma nos botões <strong>PT / EN / ES</strong>. Cada idioma tem seu próprio quebra-cabeça diário, progresso, sequência e placar.',
      credits: 'Um novo quebra-cabeça por dia, com um desafio diferente a cada vez. Inspirado em jogos de palavras em grade — marca, cores e nome próprios.',
      global: 'Global', friends: 'Amigos', loading: 'Carregando…',
      lbOffline: 'O placar está desligado (o jogo ainda não foi configurado com um projeto do Firebase, ou você está sem internet). <a href="index.html">Voltar ao jogo</a>.',
      language: 'Idioma'
    },
    en: {
      htmlLang: 'en-US', title: 'Palavrilha', leaderboardTitle: 'Leaderboard — Palavrilha',
      tagline: 'Word puzzle', leaderboard: 'Leaderboard', howto: 'How to play',
      privacy: 'Privacy Policy', currentVersion: 'Current version (v2.1)', play: '← Play',
      time: 'Time', words: 'Words', streak: 'Streak', wordsToFind: 'Words to find',
      startMsg: 'Tap a letter and follow neighboring cells to trace a word.',
      hint: 'Hint', undo: 'Undo', reset: 'Restart', solved: 'Solved', viewResult: 'View result',
      congrats: 'Congratulations! 🎉', solvedToday: 'You solved today’s puzzle.',
      share: 'Share', viewLeaderboard: 'View Leaderboard', close: 'Close', openMenu: 'Open menu',
      boardToday: 'Today’s board', wall: 'wall', wordOfLetters: '{n}-letter word',
      boardSize: 'Board {r} by {c}', puzzleToday: 'Today’s puzzle · No. {id}',
      traceNoWord: 'That trace does not form a word. Go back one cell or tap to start over.',
      keepTracing: 'Keep tracing…', letterUsed: 'That letter already belongs to a word.',
      tapLetter: 'Tap a letter to start.', found: 'Nice! “{word}” found.',
      hints1: 'hint', hintsN: 'hints', summary: 'No. {id} · time {time} · {hints} {hintWord} · streak {streak}',
      complete: 'Puzzle complete! 🎉', solvedIn: 'Solved in {time}',
      hintMsg: 'Hint: a {n}-letter word starts at the highlighted cell (letter {letter}).',
      traceCancelled: 'Trace cancelled.', wordRemoved: 'Word removed.',
      resetConfirm: 'Restart today’s puzzle? You will lose your current progress.',
      boardReset: 'Board restarted. Tap a letter to start.',
      shared: 'Shared!', copied: 'Copied to clipboard!', copiedShort: 'Copied!',
      selectCopy: 'Select the text above and copy it.', alreadySolved: 'You already solved today’s puzzle. Come back tomorrow! 🎉',
      loadError: 'Error loading the game.', loadFail: 'Could not load the puzzles.',
      howto1: 'Each day has a different number of words (<strong>4, 5, or 6</strong>), from <strong>4 to 7 letters</strong>, hidden in the free cells — the board changes size to fit.',
      howto2: 'Each free cell belongs to <strong>exactly one</strong> word.',
      howto3: 'Trace by connecting <strong>neighboring</strong> cells (up, down, left, right). Words can turn corners.',
      howto4: 'Dark cells are <strong>walls</strong> and are not part of any word.',
      howto5: '<strong>Undo</strong> removes the last word. <strong>Restart</strong> clears the board. <strong>Hint</strong> highlights the start of a word.',
      howto6: 'Choose your language with the <strong>PT / EN / ES</strong> buttons. Each language has its own daily puzzle, progress, streak, and leaderboard.',
      credits: 'A new puzzle every day, with a different challenge each time. Inspired by grid word games — original brand, colors, and name.',
      global: 'Global', friends: 'Friends', loading: 'Loading…',
      lbOffline: 'The leaderboard is off (the game is not configured with a Firebase project yet, or you are offline). <a href="index.html">Back to the game</a>.',
      language: 'Language'
    },
    es: {
      htmlLang: 'es', title: 'Palavrilha', leaderboardTitle: 'Clasificación — Palavrilha',
      tagline: 'Rompecabezas de palabras', leaderboard: 'Clasificación', howto: 'Cómo jugar',
      privacy: 'Política de Privacidad', currentVersion: 'Versión actual (v2.1)', play: '← Jugar',
      time: 'Tiempo', words: 'Palabras', streak: 'Racha', wordsToFind: 'Palabras por encontrar',
      startMsg: 'Toca una letra y sigue por las celdas vecinas para trazar una palabra.',
      hint: 'Pista', undo: 'Deshacer', reset: 'Reiniciar', solved: 'Resuelto', viewResult: 'Ver resultado',
      congrats: '¡Felicidades! 🎉', solvedToday: 'Resolviste el rompecabezas de hoy.',
      share: 'Compartir', viewLeaderboard: 'Ver Clasificación', close: 'Cerrar', openMenu: 'Abrir menú',
      boardToday: 'Tablero de hoy', wall: 'pared', wordOfLetters: 'palabra de {n} letras',
      boardSize: 'Tablero de {r} por {c}', puzzleToday: 'Rompecabezas de hoy · N.º {id}',
      traceNoWord: 'Ese trazo no forma una palabra. Retrocede una celda o toca para empezar de nuevo.',
      keepTracing: 'Sigue trazando…', letterUsed: 'Esa letra ya pertenece a una palabra.',
      tapLetter: 'Toca una letra para empezar.', found: '¡Bien! “{word}” encontrada.',
      hints1: 'pista', hintsN: 'pistas', summary: 'N.º {id} · tiempo {time} · {hints} {hintWord} · racha {streak}',
      complete: '¡Rompecabezas completo! 🎉', solvedIn: 'Resuelto en {time}',
      hintMsg: 'Pista: una palabra de {n} letras empieza en la celda destacada (letra {letter}).',
      traceCancelled: 'Trazo cancelado.', wordRemoved: 'Palabra eliminada.',
      resetConfirm: '¿Reiniciar el rompecabezas de hoy? Perderás tu progreso actual.',
      boardReset: 'Tablero reiniciado. Toca una letra para empezar.',
      shared: '¡Compartido!', copied: '¡Copiado al portapapeles!', copiedShort: '¡Copiado!',
      selectCopy: 'Selecciona el texto de arriba y cópialo.', alreadySolved: 'Ya resolviste el rompecabezas de hoy. ¡Vuelve mañana! 🎉',
      loadError: 'Error al cargar el juego.', loadFail: 'No se pudieron cargar los rompecabezas.',
      howto1: 'Cada día tiene un número diferente de palabras (<strong>4, 5 o 6</strong>), de <strong>4 a 7 letras</strong>, escondidas en las celdas libres: el tablero cambia de tamaño para que quepan.',
      howto2: 'Cada celda libre pertenece a <strong>una sola</strong> palabra.',
      howto3: 'Traza conectando celdas <strong>vecinas</strong> (arriba, abajo, izquierda, derecha). Las palabras pueden doblar esquinas.',
      howto4: 'Las celdas oscuras son <strong>paredes</strong> y no forman parte de ninguna palabra.',
      howto5: '<strong>Deshacer</strong> elimina la última palabra. <strong>Reiniciar</strong> limpia el tablero. <strong>Pista</strong> destaca el inicio de una palabra.',
      howto6: 'Elige el idioma con los botones <strong>PT / EN / ES</strong>. Cada idioma tiene su propio rompecabezas diario, progreso, racha y clasificación.',
      credits: 'Un rompecabezas nuevo cada día, con un desafío diferente cada vez. Inspirado en juegos de palabras en cuadrícula: marca, colores y nombre propios.',
      global: 'Global', friends: 'Amigos', loading: 'Cargando…',
      lbOffline: 'La clasificación está apagada (el juego aún no está configurado con un proyecto de Firebase, o no tienes internet). <a href="index.html">Volver al juego</a>.',
      language: 'Idioma'
    }
  };

  function t(key, vars) {
    var s = (STR[lang] && STR[lang][key]) || STR.pt[key] || key;
    if (vars) for (var k in vars) s = s.split('{' + k + '}').join(vars[k]);
    return s;
  }

  window.PALAVRILHA_LANG = lang;
  window.PALAVRILHA_T = t;
  window.PALAVRILHA_STRINGS = STR;

  function apply() {
    document.documentElement.lang = t('htmlLang');
    if (document.body && document.body.getAttribute('data-page') === 'leaderboard') {
      document.title = t('leaderboardTitle');
    } else {
      document.title = t('title');
    }
    [].slice.call(document.querySelectorAll('[data-i18n]')).forEach(function (el) {
      el.innerHTML = t(el.getAttribute('data-i18n'));
    });
    [].slice.call(document.querySelectorAll('[data-i18n-aria]')).forEach(function (el) {
      el.setAttribute('aria-label', t(el.getAttribute('data-i18n-aria')));
    });
    var sel = document.getElementById('lang-switch');
    if (sel) {
      sel.setAttribute('aria-label', t('language'));
      [].slice.call(sel.querySelectorAll('[data-lang]')).forEach(function (b) {
        var active = b.getAttribute('data-lang') === lang;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', active ? 'true' : 'false');
        b.addEventListener('click', function () {
          var next = b.getAttribute('data-lang');
          if (next === lang) return;
          try { window.localStorage.setItem(KEY, next); } catch (e) {}
          var url = new URL(location.href);
          url.searchParams.set('lang', next);
          url.searchParams.delete('convite');
          location.href = url.toString();
        });
      });
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', apply);
  else apply();
})();
