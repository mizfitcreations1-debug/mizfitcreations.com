(function () {
  'use strict';
  var C = LostCrew, S = LostCrewStory, $ = C.$, el = C.el;
  var NUMW = ['ZERO', 'ONE', 'TWO', 'THREE', 'FOUR', 'FIVE', 'SIX', 'SEVEN', 'EIGHT', 'NINE'];
  var ROMAN = [['I', 1], ['II', 2], ['III', 3], ['IV', 4], ['V', 5], ['VI', 6], ['VII', 7], ['VIII', 8], ['IX', 9], ['X', 10], ['XI', 11], ['XII', 12], ['XIV', 14], ['XIX', 19]];
  var D, dlg, t0, tick, hints, stage, code, cubby, inv, penalty;
  C.loadJSON('dialogue.json', null).then(function (d) {
    if (!d) { $('#app').textContent = 'The morgue doors are jammed. Refresh to try again.'; return; }
    D = d; dlg = LostCrewDialogue.create($('#dlg'), { cast: ['flagger', 'leo'], lines: D.lines }); intro();
  });
  function app() { return $('#app'); }
  function secs() { return Math.floor((Date.now() - t0) / 1000) + penalty; }
  function fmt(s) { return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); }
  function caesar(s, k) { return s.replace(/[A-Z]/g, function (c) { return String.fromCharCode((c.charCodeAt(0) - 65 + k + 26) % 26 + 65); }); }
  function intro() {
    clearInterval(tick); hints = 0; hintIdx = [0, 0, 0]; stage = 0; penalty = 0; inv = {};
    code = [1 + Math.floor(Math.random() * 9), Math.floor(Math.random() * 10), Math.floor(Math.random() * 10)];
    cubby = 2 + Math.floor(Math.random() * 8);
    app().innerHTML = '';
    var best = C.State.get().best['09-morgue-escape'];
    app().appendChild(el('section', { class: 'card center' }, [el('p', { class: 'pill', text: '3 rooms · timer · hints · plot twist · 3 endings · ~3 min' }),
      el('h2', { text: 'Morgue Escape' }), el('p', { class: 'muted', text: 'Find the stolen toe tag and escape. Codes change every run, so replays stay fresh.' + (best ? ' Best score: ' + best + '.' : '') }),
      el('div', { class: 'row' }, [el('button', { type: 'button', id: 'start', text: 'Lock us in', on: { click: function () { t0 = Date.now(); tick = setInterval(paintClock, 1000); room1(); } } })])]));
    dlg.line('flagger', 'intro').then(function () { return dlg.line('leo', 'intro'); }).then(function () { return S.callback(dlg, ['escape_scrapbook']); });
  }
  function paintClock() { var c = $('#clock'); if (c) c.textContent = fmt(secs()); }
  function frame(title, sub) {
    app().innerHTML = '';
    app().appendChild(el('div', { class: 'hud' }, [el('span', {}, ['Room ', el('b', { text: (stage + 1) + '' }), ' of 3']), el('span', {}, ['⏱ ', el('b', { id: 'clock', text: fmt(secs()) })]), el('span', {}, ['Hints ', el('b', { id: 'hints', text: hints + '' })]),
      el('button', { type: 'button', class: 'ghost small', id: 'hintbtn', text: '💡 Ask Flagger (+30s)', on: { click: hint } })]));
    var box = el('section', { class: 'card' }, [el('h2', { tabindex: '-1', text: title }), el('p', { class: 'muted', text: sub })]);
    app().appendChild(box); C.focus(box.querySelector('h2')); return box;
  }
  var hintIdx = [0, 0, 0];
  function hint() {
    hints++; penalty += 30; $('#hints').textContent = hints; paintClock();
    var key = 'hint' + (stage + 1), arr = D.lines.flagger[key];
    dlg.say('flagger', arr[Math.min(hintIdx[stage]++, arr.length - 1)]);
  }
  /* Room 1: the drawer lock. */
  function room1() {
    stage = 0;
    var box = frame('Room 1: The Cold Storage Office', 'A desk, a lamp, an old anatomy poster, and a drawer with a 3-digit lock. Search everything.');
    var spots = el('div', { class: 'spots' });
    var log = el('p', { class: 'neon', role: 'status', 'aria-live': 'polite' });
    [['🖥️ Search the desk', function () { inv.scissors = 1; log.textContent = 'You found a pair of rusty scissors. Taken. ✂️'; paintInv(); }],
     ['💡 Switch on the lamp', function () { log.textContent = 'It\'s a UV lamp! Glowing numbers appear on the wall: ' + code.join(' · '); }],
     ['🦴 Read the poster', function () { log.textContent = 'An anatomy poster. Someone drew a mustache on the skeleton. Probably Leo. Lovingly.'; }]
    ].forEach(function (s) { spots.appendChild(el('button', { type: 'button', class: 'choice', text: s[0], on: { click: s[1] } })); });
    box.appendChild(spots); box.appendChild(log);
    var lock = el('div', { class: 'lock', role: 'group', 'aria-label': 'Drawer lock, three digits' });
    var vals = [0, 0, 0];
    vals.forEach(function (v, k) {
      var out = el('output', { id: 'd' + k, text: '0', 'aria-live': 'polite' });
      lock.appendChild(el('div', { class: 'dial' }, [el('button', { type: 'button', class: 'ghost small', 'aria-label': 'Digit ' + (k + 1) + ' up', text: '▲', on: { click: function () { vals[k] = (vals[k] + 1) % 10; out.textContent = vals[k]; } } }), out, el('button', { type: 'button', class: 'ghost small', 'aria-label': 'Digit ' + (k + 1) + ' down', text: '▼', on: { click: function () { vals[k] = (vals[k] + 9) % 10; out.textContent = vals[k]; } } })]));
    });
    lock.appendChild(el('button', { type: 'button', id: 'open', text: 'Try the drawer', on: { click: function () {
      if (vals.join('') === code.join('')) { inv.key = 1; paintInv(); lock.querySelectorAll('button').forEach(function (b) { b.disabled = true; }); log.textContent = 'Click. The drawer slides open: the Bone Key! 🗝️';
        dlg.line('flagger', 'good').then(function () { return dlg.line('leo', 'good'); }).then(function () { nextBtn(box, 'Unlock the mailroom →', room2); }); }
      else { dlg.line(Math.random() < .5 ? 'flagger' : 'leo', 'bad'); }
    } } }));
    box.appendChild(lock); box.appendChild(el('p', { id: 'inv', class: 'muted' })); paintInv();
    window.__escape = { code: code, cubby: cubby };
  }
  function paintInv() { var i = $('#inv'); if (i) i.textContent = 'Inventory: ' + ([inv.scissors && '✂️ scissors', inv.key && '🗝️ Bone Key'].filter(Boolean).join(', ') || 'nothing yet'); }
  function nextBtn(box, label, fn) { box.appendChild(el('div', { class: 'row', style: 'justify-content:center' }, [el('button', { type: 'button', id: 'next', text: label, on: { click: fn } })])); C.focus($('#next')); }
  /* Room 2: Flagger's mailroom cipher. */
  function room2() {
    stage = 1;
    var plain = 'THE TAG IS IN CUBBY ' + NUMW[cubby], enc = caesar(plain, 3);
    var box = frame('Room 2: The Mailroom', 'A coded note is pinned to the cubbies. Turn the cipher wheel until it makes sense, then open the right cubby.');
    var shift = 0, out = el('p', { class: 'cipher', 'aria-live': 'polite', text: enc });
    box.appendChild(el('p', { class: 'cipher dim', 'aria-label': 'Coded note: ' + enc.split('').join(' '), text: enc }));
    box.appendChild(el('label', { for: 'wheel', text: 'Cipher wheel: shift letters back' }));
    var wheel = el('input', { type: 'range', id: 'wheel', min: '0', max: '25', value: '0', 'aria-valuetext': 'Shift 0' });
    wheel.addEventListener('input', function () { shift = +wheel.value; out.textContent = caesar(enc, -shift); wheel.setAttribute('aria-valuetext', 'Shift ' + shift + ': ' + out.textContent); });
    box.appendChild(wheel); box.appendChild(out);
    var grid = el('div', { class: 'cubbies', role: 'group', 'aria-label': 'Mail cubbies 1 to 9' });
    for (var n = 1; n <= 9; n++) (function (n) {
      grid.appendChild(el('button', { type: 'button', class: 'cubby', 'aria-label': 'Cubby ' + n, text: n + '', on: { click: function () {
        if (n !== cubby) { dlg.say('flagger', 'Cubby ' + n + ' contains: ' + C.pick(['a sock', 'tax forms from 1702', 'a very old sandwich', 'Leo\'s own press clippings', 'more of the Perfumed Letters']) + '. Not the tag.'); return; }
        if (!inv.scissors) { dlg.say('flagger', 'It\'s taped shut with forty layers of glitter tape. You need something sharp. Go back and search the desk… oh wait, we\'re locked in. Fine. I\'ll unwrap a finger and cut it.'); }
        grid.querySelectorAll('button').forEach(function (b) { b.disabled = true; });
        twist(box);
      } } }));
    })(n);
    box.appendChild(grid);
  }
  function twist(box) {
    dlg.seq(D.scrapbookScene).then(function () { return S.choice(box, dlg, D.choice); }).then(function () { nextBtn(box, 'Into the specimen vault →', room3); });
  }
  /* Room 3: sort the jars. */
  function room3() {
    stage = 2;
    var jars = C.shuffle(ROMAN).slice(0, 5), order = jars.slice().sort(function (a, b) { return a[1] - b[1]; }), pos = 0;
    var box = frame('Room 3: The Specimen Vault', 'The exit only opens if the five jars are shelved lowest to highest. Tap them in order.');
    var shelf = el('div', { class: 'shelf', role: 'group', 'aria-label': 'Specimen jars' }), placed = el('p', { class: 'neon', role: 'status', 'aria-live': 'polite', text: 'Shelved: none' }), done = [];
    jars.forEach(function (j) {
      var b = el('button', { type: 'button', class: 'jar', 'aria-label': 'Jar ' + j[0], 'data-n': j[1] }, [el('span', { 'aria-hidden': 'true', text: '🫙' }), el('b', { text: j[0] })]);
      b.addEventListener('click', function () {
        if (j[1] === order[pos][1]) { pos++; b.disabled = true; b.classList.add('ok'); done.push(j[0]); placed.textContent = 'Shelved: ' + done.join(' → ');
          if (pos === 5) { dlg.line('flagger', 'good').then(function () { return dlg.line('leo', 'good'); }).then(function () { nextBtn(box, 'Open the exit →', finale); }); } }
        else { pos = 0; done = []; shelf.querySelectorAll('.jar').forEach(function (x) { x.disabled = false; x.classList.remove('ok'); }); placed.textContent = 'Wrong order! The jars rattle back into place.'; dlg.line(Math.random() < .5 ? 'flagger' : 'leo', 'bad'); }
      });
      shelf.appendChild(b);
    });
    box.appendChild(shelf); box.appendChild(placed);
  }
  function finale() {
    clearInterval(tick);
    var s = secs(), score = Math.max(100, 1000 - s * 3 - hints * 50);
    var best = C.State.best('09-morgue-escape', score);
    var id = (s <= 150 && hints <= 1) ? 'speedrun' : (hints >= 3 || s > 300) ? 'rescued' : 'escaped';
    var masked = window.LostCrewUpgrades && LostCrewUpgrades.isUnlocked('secret-outsider');
    app().innerHTML = '';
    var holder = el('div'); app().appendChild(holder);
    var p = Promise.resolve();
    if (masked) { p = dlg.seq(D.masked); id = 'masked'; }
    p.then(function () {
      var E = D.endings[id], good = id !== 'rescued';
      return S.finish(holder, { game: '09-morgue-escape', dlg: dlg, won: true, endingsTotal: masked ? 4 : 3,
        ending: { id: id, title: E.title + ' · ' + fmt(s), text: E.text + ' Score: ' + score + ' (best ' + best + '). Hints used: ' + hints + '.', lines: [['flagger', D.lines.flagger[good ? 'win' : 'lose'][0]], ['leo', D.lines.leo[good ? 'win' : 'lose'][0]]] },
        secret: D.secret,
        share: { imgs: [C.CREW.flagger.img, C.CREW.leo.img], kicker: 'Morgue Escape', title: E.title + ' · ' + fmt(s), line: 'Escaped the morgue in ' + fmt(s) + ' and the crew just DESTROYED a cursed scrapbook 💀', file: 'lost-crew-escape', shareText: 'I escaped the morgue in ' + fmt(s) + '. Beat that. It\'s free, you have to play this 💀' },
        onReplay: intro });
    }).then(function (box) {
      if (!box) return;
      box.appendChild(el('div', { class: 'card', style: 'margin-top:1rem' }, [el('h3', { text: 'New escape rooms coming soon' }), el('p', { class: 'muted', text: 'Sign-ups aren\'t open yet. When they are, you\'ll find them right here. Nothing is collected on this page.' }), el('button', { type: 'button', disabled: 'disabled', text: '🔔 Notify me (coming soon)' })]));
    });
  }
})();
