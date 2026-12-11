(function () {
  'use strict';
  var C = LostCrew, S = LostCrewStory, M = LostCrewMystic, $ = C.$, el = C.el;
  var D, dlg, board, contacted, culprit, hints, cards;
  C.loadJSON('dialogue.json', null).then(function (d) {
    if (!d) { $('#app').textContent = 'The spirits are offline. Refresh to try again.'; return; }
    D = d; dlg = LostCrewDialogue.create($('#dlg'), { cast: ['nori'], lines: D.lines }); intro();
  });
  function app() { return $('#app'); }
  function stageBox(label, title) {
    app().innerHTML = '';
    var box = el('section', { class: 'card' }, [el('p', { class: 'pill', text: label }), el('h2', { tabindex: '-1', text: title })]);
    app().appendChild(box); C.focus(box.querySelector('h2')); return box;
  }
  function intro() {
    contacted = {}; hints = 0; culprit = null;
    var box = stageBox('5 scenes · spirit board · tarot · word puzzle · 3 endings · ~2–3 min', 'The Spirit Board Oracle');
    box.appendChild(el('p', { class: 'muted', text: 'For entertainment only. The board, the spirits, and the drama are all fictional.' }));
    box.appendChild(el('div', { class: 'row' }, [el('button', { type: 'button', id: 'start', text: 'Touch the planchette', on: { click: contacts } })]));
    dlg.line('nori', 'intro').then(function () { return S.callback(dlg, []); });
  }
  function contacts() {
    var box = stageBox('Scene 1 of 5 · Contact the crew', 'Who should the board contact?');
    box.appendChild(el('p', { class: 'muted', text: 'Contact all three. Each one has a clue.' }));
    var grid = el('div', { class: 'choice-grid' });
    ['raven', 'leo', 'flagger'].forEach(function (id) {
      grid.appendChild(el('button', { type: 'button', class: 'choice', 'data-c': id, disabled: contacted[id] ? 'disabled' : null, text: (contacted[id] ? '✓ ' : '🔮 ') + 'Contact ' + C.CREW[id].name, on: { click: function () { contact(box, id); } } }));
    });
    box.appendChild(grid);
    board = M.board(box);
    var first = grid.querySelector('button:not([disabled])'); if (first) C.focus(first);
    if (Object.keys(contacted).length === 3) { grid.remove(); next(box, 'Ask a question →', ask); }
  }
  function contact(box, id) {
    box.querySelectorAll('.choice').forEach(function (b) { b.disabled = true; });
    contacted[id] = 1;
    board.spell(D.contacts[id]).then(function () { return dlg.seq(D.lines[id].contact.map(function (t) { return [id, t]; })); }).then(contacts);
  }
  function next(box, label, fn) { box.appendChild(el('div', { class: 'row', style: 'justify-content:center' }, [el('button', { type: 'button', id: 'next', text: label, on: { click: fn } })])); C.focus($('#next')); }
  function ask() {
    var box = stageBox('Scene 2 of 5 · Ask the board', 'Ask a yes-or-no question');
    var f = el('form', { autocomplete: 'off' }, [el('label', { for: 'q', text: 'Your question (not saved anywhere)' }), el('input', { id: 'q', maxlength: '80', placeholder: 'Will I survive the next horror movie marathon?' }), el('p', { class: 'muted', id: 'qmsg', role: 'status' }), el('div', { class: 'row' }, [el('button', { type: 'submit', text: 'Ask the spirits' })])]);
    box.appendChild(f); board = M.board(box);
    dlg.line('nori', 'ask');
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var q = C.cleanText($('#q').value, 80);
      if (!q) { $('#qmsg').textContent = 'The spirits need a question, darling.'; return; }
      if (C.hasProfanity(q)) { $('#qmsg').textContent = 'The spirits blushed. Try asking more politely.'; return; }
      f.querySelector('button').disabled = true;
      var yes = C.hash(q.toLowerCase()) % 2 === 0;
      board.spell(yes ? 'YES' : 'NO').then(function () { return dlg.line('nori', yes ? 'yes' : 'no'); }).then(function () { board.spell('GOODBYE'); next(box, 'Draw the cards →', spread); });
    });
  }
  function spread() {
    var box = stageBox('Scene 3 of 5 · The spread', 'Who is behind the cold spot?');
    dlg.line('nori', 'cards');
    M.draw(box, { count: 3, choose: 'all', positions: ['The Motive', 'The Method', 'The Culprit'], label: 'Three-card spread' }).then(function (cs) {
      cards = cs;
      var keys = ['lute', 'scrapbook', 'ringlight', 'letters'];
      culprit = keys[C.hash(cs.map(function (c) { return c.id; }).join('|')) % 4];
      var o = C.GREMLINS[culprit];
      box.appendChild(el('div', { class: 'card culprit' }, [el('p', { class: 'pill', text: 'The cards point to…' }), el('h3', { text: o.name }), el('p', { text: o.line })]));
      dlg.say('nori', 'The cards have chosen: ' + o.name + '. Of course. Who else would be this dramatic?').then(function () { next(box, 'Decode the secret word →', puzzle); });
    });
  }
  function scramble(w) { var s; do { s = C.shuffle(w.split('')).join(''); } while (s === w); return s; }
  function puzzle() {
    var O = D.gremlins[culprit], scr = scramble(O.word);
    var box = stageBox('Scene 4 of 5 · The scrambled word', 'Unscramble the culprit\'s secret word');
    box.appendChild(el('p', { class: 'scramble', 'aria-label': 'Scrambled letters: ' + scr.split('').join(' '), text: scr }));
    var f = el('form', { autocomplete: 'off' }, [el('label', { for: 'w', text: 'Your answer' }), el('input', { id: 'w', maxlength: '12', autocapitalize: 'characters' }), el('p', { class: 'muted', id: 'wmsg', role: 'status', 'aria-live': 'polite' }),
      el('div', { class: 'row' }, [el('button', { type: 'submit', text: 'Submit' }), el('button', { type: 'button', class: 'ghost', id: 'hint', text: '💡 Hint (2 left)' }), el('button', { type: 'button', class: 'ghost', id: 'give', text: 'Give up' })])]);
    box.appendChild(f); board = M.board(box);
    window.__oracle = { word: O.word };
    dlg.line('nori', 'puzzle');
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = $('#w').value.toUpperCase().replace(/[^A-Z]/g, '');
      if (v === O.word) { f.querySelectorAll('button').forEach(function (b) { b.disabled = true; }); dlg.line('nori', 'good').then(function () { return board.spell(O.word); }).then(function () { reveal(hints ? 'hinted' : 'solved'); }); }
      else { $('#wmsg').textContent = 'Not quite. The letters wiggle mockingly.'; dlg.line('nori', 'bad'); }
    });
    $('#hint').addEventListener('click', function () {
      hints++;
      if (hints === 1) { $('#wmsg').textContent = 'Hint: ' + O.hint; }
      else { $('#wmsg').textContent = 'The board spells the start…'; board.spell(O.word.slice(0, Math.ceil(O.word.length / 2))); $('#hint').disabled = true; }
      $('#hint').textContent = '💡 Hint (' + Math.max(0, 2 - hints) + ' left)';
    });
    $('#give').addEventListener('click', function () { f.querySelectorAll('button').forEach(function (b) { b.disabled = true; }); $('#wmsg').textContent = 'The word was ' + O.word + '.'; reveal('gave'); });
  }
  function reveal(id) {
    var O = D.gremlins[culprit], o = C.GREMLINS[culprit];
    var box = stageBox('Scene 5 of 5 · The reveal', o.name + '\'s secret');
    box.appendChild(el('p', { text: O.reveal }));
    var p = dlg.line('nori', id).then(function () { return dlg.say('nori', 'The crew will hear about this. Together. Over tea.'); });
    if (window.LostCrewUpgrades && LostCrewUpgrades.isUnlocked('bonus-scene')) {
      p = p.then(function () { board = M.board(box); return board.spell('CREW'); }).then(function () { return dlg.seq(D.after); }).then(function () { return board.spell('YOU ARE ONE OF US'); });
    }
    p.then(function () { end(id); });
  }
  function end(id) {
    var E = D.endings[id], o = C.GREMLINS[culprit];
    var holder = el('div'); app().appendChild(holder);
    S.finish(holder, { game: '08-spirit-board-oracle', dlg: dlg, won: id !== 'gave', endingsTotal: 3,
      ending: { id: id, title: E.title, text: E.text, lines: [] },
      secret: D.secret,
      share: { img: C.CREW.nori.img, kicker: 'Spirit Board Oracle', title: E.title, line: 'The spirit board just exposed ' + o.name + ' and the crew is cackling 🔮💀', file: 'lost-crew-oracle', shareText: 'The spirit board exposed a gremlin. It\'s free, you have to play this 🔮💀' },
      onReplay: intro });
  }
})();
