(function () {
  'use strict';
  var C = LostCrew, S = LostCrewStory, $ = C.$, el = C.el, Store = window.LostCrewStore;
  var KEY = 'guestbook:entries';
  var SEED = [{ name: 'Miss LC, Queen of the Damned', text: 'Here lies my patience. It lasted until the trailer dropped.' }, { name: 'Leo', text: 'Buried with my favorite hoodie and zero regrets.' }, { name: 'Flagger', text: 'Came for one oddity. Left with forty.' }];
  var D, dlg, score, queue, qi;
  C.loadJSON('dialogue.json', null).then(function (d) {
    if (!d) { $('#app').textContent = 'The guest book is locked. Refresh to try again.'; return; }
    D = d; dlg = LostCrewDialogue.create($('#dlg'), { cast: ['raven'], lines: D.lines }); intro();
  });
  function app() { return $('#app'); }
  function box(label, title) { app().innerHTML = ''; var b = el('section', { class: 'card' }, [el('p', { class: 'pill', text: label }), el('h2', { tabindex: '-1', text: title })]); app().appendChild(b); C.focus(b.querySelector('h2')); return b; }
  function intro() {
    score = 0; qi = 0;
    var b = box('Write · moderate 6 entries · ban a gremlin · twist · 3 endings · ~2–3 min', 'The Graveyard Guest Book');
    b.appendChild(el('div', { class: 'row' }, [el('button', { type: 'button', id: 'start', text: 'Open the guest book', on: { click: write } })]));
    dlg.line('raven', 'intro').then(function () { return S.callback(dlg, ['guest_ban']); });
  }
  function entryEl(e) { return el('li', { class: 'stone' }, [el('span', { class: 'rip', 'aria-hidden': 'true', text: 'R.I.P.' }), el('p', { text: '"' + e.text + '"' }), el('small', { text: '— ' + e.name })]); }
  function write() {
    var b = box('Scene 1 of 4 · Your epitaph', 'Leave your epitaph');
    var f = el('form', { autocomplete: 'off' }, [
      el('label', { for: 'gname', text: 'Display name (a nickname, not your real name)' }), el('input', { id: 'gname', maxlength: '24', value: C.VIP.info().name || '' }),
      el('label', { for: 'gtext', text: 'Epitaph (max 120 characters)' }), el('textarea', { id: 'gtext', maxlength: '120', rows: '3', placeholder: 'Here lies my sleep schedule…' }),
      el('p', { class: 'muted', id: 'gmsg', role: 'status', 'aria-live': 'polite', text: 'No links, emails or phone numbers. Keep it spooky, not spicy. Saved on this device for now.' }),
      el('div', { class: 'row' }, [el('button', { type: 'submit', text: '🪦 Carve it' })])]);
    b.appendChild(f);
    var list = el('ul', { class: 'stones', 'aria-label': 'Recent epitaphs' }); b.appendChild(el('h3', { text: 'Recent epitaphs' })); b.appendChild(list);
    function paint() { Store.list(KEY).then(function (arr) { list.innerHTML = ''; arr.slice(-4).reverse().concat(SEED).slice(0, 5).forEach(function (e) { list.appendChild(entryEl(e)); }); }); }
    paint();
    f.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var n = C.cleanText($('#gname').value, 24) || 'Anonymous Mizfit', t = C.cleanText($('#gtext').value, 120);
      if (!t) { $('#gmsg').textContent = 'The stone is blank, darling. Write something.'; return; }
      if (C.hasProfanity(n + ' ' + t) || C.hasContactInfo(n + ' ' + t)) { $('#gmsg').textContent = 'The spirits redacted that. No profanity or contact info, please.'; dlg.line('raven', 'rejected'); return; }
      f.querySelector('button').disabled = true;
      Store.append(KEY, { name: n, text: t, at: Date.now() }, 50).then(function () { paint(); $('#gmsg').textContent = 'Carved! 🪦'; return dlg.line('raven', 'posted'); }).then(function () {
        b.appendChild(el('div', { class: 'row', style: 'justify-content:center' }, [el('button', { type: 'button', id: 'next', text: 'Start night watch →', on: { click: function () { queue = C.shuffle(D.incoming).slice(0, 6); if (!queue.some(function (q) { return !q.ok; })) queue[0] = D.incoming[1]; moderate(); } } })])); C.focus($('#next'));
      });
    });
  }
  function moderate() {
    if (qi >= queue.length) return ban();
    var e = queue[qi];
    window.__gb = { ok: e.ok };
    var b = box('Scene 2 of 4 · Night watch ' + (qi + 1) + '/6 · Score ' + score, 'New entry: approve or bury?');
    b.appendChild(el('ul', { class: 'stones' }, [entryEl(e)]));
    var why = el('p', { class: 'neon', role: 'status', 'aria-live': 'polite' });
    var row = el('div', { class: 'row', style: 'justify-content:center' });
    function decide(ok) {
      row.querySelectorAll('button').forEach(function (x) { x.disabled = true; });
      var right = ok === e.ok; if (right) score++;
      why.textContent = (right ? '✓ ' : '✗ ') + e.why;
      dlg.line('raven', right ? 'good' : 'bad').then(function () { qi++; b.appendChild(el('div', { class: 'row', style: 'justify-content:center' }, [el('button', { type: 'button', id: 'next', text: qi >= 6 ? 'Finish the shift →' : 'Next entry →', on: { click: moderate } })])); C.focus($('#next')); });
    }
    row.appendChild(el('button', { type: 'button', id: 'approve', text: '🕯️ Approve', on: { click: function () { decide(true); } } }));
    row.appendChild(el('button', { type: 'button', class: 'ghost', id: 'bury', text: '⚰️ Bury it', on: { click: function () { decide(false); } } }));
    b.appendChild(row); b.appendChild(why); C.focus($('#approve'));
  }
  function ban() {
    var b = box('Scene 3 of 4 · The ban list', 'Who gets banned first?');
    S.choice(b, dlg, D.choice).then(twist);
  }
  function twist() {
    var b = box('Scene 4 of 4 · Plot twist', 'One more page…');
    b.appendChild(el('ul', { class: 'stones' }, [entryEl({ name: 'The Four Gremlins', text: 'We, the undersigned, are now Honorary Crew. 💍✨📸💌' })]));
    dlg.line('raven', 'plot').then(function () { return dlg.seq([['nori', D.lines.nori.guest[0]], ['leo', D.lines.leo.guest[0]], ['flagger', D.lines.flagger.guest[0]]]); }).then(function () { return dlg.line('raven', 'closed'); }).then(end);
  }
  function end() {
    var id = score >= 5 ? 'head' : score >= 3 ? 'watch' : 'chaos', E = D.endings[id];
    C.State.best('10-graveyard-guest-book', score);
    var holder = el('div'); app().appendChild(holder);
    S.finish(holder, { game: '10-graveyard-guest-book', dlg: dlg, won: score >= 4, endingsTotal: 3,
      ending: { id: id, title: E.title + ' · ' + score + '/6', text: E.text, lines: [['raven', D.lines.raven[score >= 4 ? 'win' : 'lose'][0]]] },
      secret: D.secret,
      share: { img: C.CREW.raven.img, kicker: 'Graveyard Guest Book', title: E.title, line: 'Four gremlins tried to sign up as "Honorary Crew" and the crew said CLOSED CASKET 💀', file: 'lost-crew-guestbook', shareText: 'I worked night watch at the Lost Crew graveyard. It\'s free, you have to play this 💀' },
      onReplay: intro });
  }
})();
