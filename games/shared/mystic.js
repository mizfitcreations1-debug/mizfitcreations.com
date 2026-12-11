/* Mystic mechanics (entertainment only): original gothic-oddities tarot deck, numerology step, spirit board. */
(function (global) {
  'use strict';
  var C = global.LostCrew, el = C.el;
  /* Original invented deck. Art is CSS + emoji, not any proprietary deck. */
  var DECK = [
    { id: 'toetag', n: '0', name: 'The Toe Tag', ico: '🏷️', up: 'A fresh start. Someone is about to be identified… as fabulous.' },
    { id: 'coffin', n: 'I', name: 'The Coffin', ico: '⚰️', up: 'Rest, then rise. Something you buried wants back out.' },
    { id: 'raven', n: 'II', name: 'The Raven', ico: '🐦‍⬛', up: 'A message is flying your way. Read it before it reads you.' },
    { id: 'moon', n: 'III', name: 'The Blood Moon', ico: '🌕', up: 'Big feelings. Bigger hair. Howl if you need to.' },
    { id: 'letter', n: 'IV', name: 'The Mummy\'s Letter', ico: '✉️', up: 'Secrets travel by mail. Somebody wrote too much.' },
    { id: 'fang', n: 'V', name: 'The Velvet Fang', ico: '🦷', up: 'Charm with a little bite. Use it wisely.' },
    { id: 'jar', n: 'VI', name: 'The Specimen Jar', ico: '🫙', up: 'Collect what matters. Label it before you forget.' },
    { id: 'candle', n: 'VII', name: 'The Last Candle', ico: '🕯️', up: 'One light is enough to find the door.' },
    { id: 'digger', n: 'VIII', name: 'The Gravedigger', ico: '⛏️', up: 'Dig deeper. The truth is about six feet down.' },
    { id: 'board', n: 'IX', name: 'The Spirit Board', ico: '🔮', up: 'Ask clearly. The answer might be cheeky.' },
    { id: 'door', n: 'X', name: 'The Morgue Door', ico: '🚪', up: 'A door opens. Try not to let the weirdos in.' },
    { id: 'key', n: 'XI', name: 'The Bone Key', ico: '🗝️', up: 'You already hold what unlocks this.' },
    { id: 'widow', n: 'XII', name: 'The Black Widow', ico: '🕷️', up: 'Patience. Let them walk into your web.' },
    { id: 'fog', n: 'XIII', name: 'The Fog', ico: '🌫️', up: 'Not everything is clear yet. That\'s the fun part.' }
  ];
  function cardFace(c) {
    return el('span', { class: 'f' }, [el('span', { class: 'num', text: c.n }), el('span', { class: 'ico', 'aria-hidden': 'true', text: c.ico }), el('span', { class: 'nm', text: c.name })]);
  }
  /* draw(host, {count:3, choose:1, label}) -> Promise<array of chosen cards>
     choose:1 = pick one of `count` face-down cards; choose:'all' = flip them in order. */
  function draw(host, opts) {
    opts = opts || {};
    var count = opts.count || 3, chooseAll = opts.choose === 'all';
    var hand = C.shuffle(opts.deck || DECK).slice(0, count);
    var box = el('div', { class: 'tarot' });
    var info = el('p', { class: 'center muted', role: 'status', 'aria-live': 'polite', text: chooseAll ? 'Flip the cards one by one.' : 'Pick a card. Any card. The spirits are watching.' });
    var row = el('div', { class: 'tarot-row', role: 'group', 'aria-label': opts.label || 'Tarot cards' });
    box.appendChild(row); box.appendChild(info); host.appendChild(box);
    var labels = opts.positions || ['Past', 'Present', 'Future'];
    return new Promise(function (resolve) {
      var flipped = [];
      hand.forEach(function (c, i) {
        var b = el('button', { type: 'button', class: 'tcard', 'aria-label': chooseAll ? 'Flip card ' + (i + 1) + ' (' + labels[i] + ')' : 'Face-down card ' + (i + 1) }, [el('span', { class: 'b' }), cardFace(c)]);
        b.addEventListener('click', function () {
          if (b.classList.contains('flip')) return;
          if (chooseAll && i !== flipped.length) { info.textContent = 'In order, darling. Card ' + (flipped.length + 1) + ' first.'; return; }
          b.classList.add('flip'); b.setAttribute('aria-label', c.name + ': ' + c.up);
          flipped.push(c);
          info.textContent = (chooseAll ? labels[i] + ': ' : '') + c.name + '. ' + c.up;
          if (!chooseAll) row.querySelectorAll('.tcard').forEach(function (o) { if (o !== b) o.disabled = true; });
          if (!chooseAll || flipped.length === count) setTimeout(function () { resolve(flipped); }, C.params.has('fast') ? 10 : 900);
        });
        row.appendChild(b);
      });
    });
  }
  /* Optional numerology step. Inputs are used in memory only, never stored or sent. */
  function numerologyStep(host, opts) {
    opts = opts || {};
    return new Promise(function (resolve) {
      var f = el('form', { class: 'card', autocomplete: 'off' });
      f.appendChild(el('h3', { text: opts.title || 'Optional: let the numbers speak' }));
      f.appendChild(el('p', { class: 'muted', text: 'Enter a first name OR a birthday for your number. It stays on this screen only: not saved, not sent.' }));
      var nm = el('input', { id: 'num-name', maxlength: '30', placeholder: 'First name', 'aria-label': 'First name for numerology' });
      var bd = el('input', { id: 'num-bday', type: 'date', 'aria-label': 'Birthday for numerology' });
      f.appendChild(el('label', { for: 'num-name', text: 'First name' })); f.appendChild(nm);
      f.appendChild(el('label', { for: 'num-bday', text: 'or birthday (life path)' })); f.appendChild(bd);
      var msg = el('p', { role: 'status', class: 'muted' });
      f.appendChild(msg);
      var skip = el('button', { type: 'button', class: 'ghost', text: 'Skip it' });
      f.appendChild(el('div', { class: 'row', style: 'margin-top:.6rem' }, [el('button', { type: 'submit', text: 'Reveal my number' }), skip]));
      host.appendChild(f);
      C.focus(nm);
      skip.addEventListener('click', function () { f.remove(); resolve(null); });
      f.addEventListener('submit', function (e) {
        e.preventDefault();
        var n = bd.value ? C.Numerology.fromBirthday(bd.value) : C.Numerology.fromName(nm.value);
        if (!n) { msg.textContent = 'Give me letters or a date, mortal. Or skip it.'; return; }
        var source = bd.value ? 'life path' : 'name';
        nm.value = ''; bd.value = '';
        f.remove(); resolve({ num: n, source: source, meaning: C.Numerology.meaning[n] });
      });
    });
  }

  /* Spirit board widget: planchette glides to letters to spell a reply. */
  function board(host) {
    var b = el('div', { class: 'sboard', role: 'img', 'aria-label': 'A wooden spirit board with letters, numbers, YES, NO and GOODBYE' });
    var spots = {};
    function place(label, x, y, cls) { var s = el('span', { class: 'spot ' + cls, 'aria-hidden': 'true', text: label }); s.style.left = x + '%'; s.style.top = y + '%'; b.appendChild(s); spots[label] = [x, y]; }
    b.appendChild(el('span', { class: 'sb-title', 'aria-hidden': 'true', text: 'THE LOST TOE TAG' }));
    place('YES', 18, 18, 'big'); place('NO', 82, 18, 'big');
    'ABCDEFGHIJKLM'.split('').forEach(function (l, i) { var t = i / 12; place(l, 9 + t * 82, 43 - Math.sin(t * Math.PI) * 10, 'letter'); });
    'NOPQRSTUVWXYZ'.split('').forEach(function (l, i) { var t = i / 12; place(l, 11 + t * 78, 60 - Math.sin(t * Math.PI) * 10, 'letter'); });
    '1234567890'.split('').forEach(function (n, i) { place(n, 22 + i * 6.2, 76, 'letter'); });
    place('GOODBYE', 50, 90, 'big');
    var pl = el('span', { class: 'planchette', 'aria-hidden': 'true', html: '<svg viewBox="0 0 100 115"><path d="M50 2 C80 20 98 55 92 85 C88 105 70 112 50 112 C30 112 12 105 8 85 C2 55 20 20 50 2Z" fill="#e6d6a8" stroke="#6d5a33" stroke-width="3"/><circle cx="50" cy="60" r="16" fill="rgba(11,10,12,.85)" stroke="#6d5a33" stroke-width="3"/><circle cx="50" cy="60" r="10" fill="rgba(125,255,155,.3)"/></svg>' });
    b.appendChild(pl);
    var readout = el('p', { class: 'sb-readout', role: 'status', 'aria-live': 'polite' });
    host.appendChild(b); host.appendChild(readout);
    var fast = C.params.has('fast') || C.reducedMotion;
    function moveTo(label) { var p = spots[label]; if (!p) return; pl.style.left = p[0] + '%'; pl.style.top = (p[1] + 5) + '%'; }
    function spell(word) {
      word = String(word).toUpperCase();
      readout.textContent = '';
      var tokens = /^(YES|NO|GOODBYE)$/.test(word) ? [word] : word.replace(/[^A-Z0-9 ]/g, '').split('');
      var p = Promise.resolve(), shown = '';
      tokens.forEach(function (t) {
        p = p.then(function () {
          if (t === ' ') { shown += ' '; readout.textContent = shown; return C.wait(fast ? 5 : 250); }
          moveTo(t); return C.wait(fast ? 10 : 720).then(function () { shown += t; readout.textContent = shown; });
        });
      });
      return p.then(function () { return C.wait(fast ? 10 : 500); });
    }
    return { spell: spell, moveTo: moveTo, root: b, readout: readout };
  }
  global.LostCrewMystic = { DECK: DECK, draw: draw, numerologyStep: numerologyStep, board: board };
})(window);
