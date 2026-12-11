(function () {
  'use strict';
  var C = LostCrew, S = LostCrewStory, $ = C.$, el = C.el, Store = window.LostCrewStore;
  var COLORS = ['#ff2a2a', '#7dff9b', '#e8c26a', '#b48cff'];
  var NAMES = ['blood red', 'ghost green', 'candle gold', 'witch purple'];
  var LENGTHS = [3, 4, 5, 6];
  var D, dlg, stage, lives, cleared, choiceMade, ctxA;
  C.loadJSON('dialogue.json', null).then(function (d) {
    if (!d) { $('#app').textContent = 'The candles won\'t light. Refresh to try again.'; return; }
    D = d; dlg = LostCrewDialogue.create($('#dlg'), { cast: ['raven', 'nori'], lines: D.lines }); intro();
  });
  function app() { return $('#app'); }
  function tone(k) {
    try { ctxA = ctxA || new (window.AudioContext || window.webkitAudioContext)(); var o = ctxA.createOscillator(), g = ctxA.createGain(); o.frequency.value = [220, 277, 330, 392][k]; o.type = 'sine'; g.gain.value = 0.0001; g.gain.exponentialRampToValueAtTime(0.12, ctxA.currentTime + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, ctxA.currentTime + 0.4); o.connect(g).connect(ctxA.destination); o.start(); o.stop(ctxA.currentTime + 0.45); } catch (e) {}
  }
  function intro() {
    stage = 0; lives = 2; cleared = 0; choiceMade = false;
    app().innerHTML = '';
    Store.get('seance:candles', 0).then(function (n) {
      app().appendChild(el('section', { class: 'card center' }, [el('p', { class: 'pill', text: '4 rituals · 2 lives · plot twist · 3 endings · ~2–3 min' }),
        el('h2', { text: 'The Poster Séance' }), el('p', { class: 'muted', text: 'Watch the candles flicker, then light them in the same order. Each ritual clears the fog off a teaser poster.' }),
        el('p', { class: 'neon', id: 'candles-total', text: '🕯️ Candles lit on this device: ' + n }),
        el('div', { class: 'row' }, [el('button', { type: 'button', id: 'start', text: 'Begin the séance', on: { click: ritual } })])]));
    });
    dlg.line('raven', 'intro').then(function () { return dlg.line('nori', 'intro'); }).then(function () { return S.callback(dlg, ['seance_scrapbook']); });
  }
  function posterEl() {
    var blur = [14, 9, 5, 2, 0][cleared];
    return el('div', { class: 'poster', role: 'img', 'aria-label': 'A placeholder teaser poster revealed ' + Math.round(cleared / 4 * 100) + ' percent. A real poster will replace this before launch.', style: 'filter:blur(' + blur + 'px)' }, [
      el('span', { class: 'p-kicker', text: 'THE LOST TOE TAG PRESENTS' }), el('span', { class: 'p-title', text: 'THE NIGHT SHIFT' }), el('span', { class: 'p-moon', 'aria-hidden': 'true', text: '🌕' }), el('span', { class: 'p-tag', text: 'Some tags should stay lost.' }), el('span', { class: 'p-foot', text: 'PLACEHOLDER POSTER · COMING SOON' })]);
  }
  function hud() { return el('div', { class: 'hud' }, [el('span', {}, ['Ritual ', el('b', { text: Math.min(stage + 1, 4) + '' }), ' of 4']), el('span', {}, ['Lives ', el('b', { text: '🖤'.repeat(lives) || '0' })]), el('span', {}, ['Fog cleared ', el('b', { text: Math.round(cleared / 4 * 100) + '%' })])]); }
  function ritual() {
    if (stage === 2 && !choiceMade) return scrapbook();
    if (stage >= 4 || lives <= 0) return end();
    var len = LENGTHS[stage], seq = [];
    for (var k = 0; k < len; k++) seq.push(Math.floor(Math.random() * 4));
    app().innerHTML = '';
    app().appendChild(hud());
    var wrap = el('div', { class: 'seance' }); wrap.appendChild(posterEl());
    var status = el('p', { class: 'center', role: 'status', 'aria-live': 'polite', text: 'Watch closely…' });
    var row = el('div', { class: 'candles', role: 'group', 'aria-label': 'Candles' });
    var btns = COLORS.map(function (c, k) { var b = el('button', { type: 'button', class: 'candle', 'aria-label': 'Light the ' + NAMES[k] + ' candle (key ' + (k + 1) + ')', style: '--c:' + c, disabled: 'disabled' }, [el('span', { class: 'flame', 'aria-hidden': 'true' }), el('span', { class: 'wax', 'aria-hidden': 'true' }), el('small', { text: (k + 1) + '' })]); row.appendChild(b); return b; });
    wrap.appendChild(row); wrap.appendChild(status); app().appendChild(wrap);
    var fast = C.params.has('fast');
    function flash(k) { btns[k].classList.add('lit'); tone(k); return C.wait(fast ? 20 : 520).then(function () { btns[k].classList.remove('lit'); return C.wait(fast ? 10 : 180); }); }
    var p = C.wait(fast ? 10 : 600);
    seq.forEach(function (k) { p = p.then(function () { return flash(k); }); });
    window.__seance = { seq: seq };
    p.then(function () {
      status.textContent = 'Your turn: light ' + len + ' candles in order. Keys 1–4 work too.';
      btns.forEach(function (b) { b.disabled = false; }); C.focus(btns[0]);
      var pos = 0;
      function press(k) {
        if (pos >= len) return;
        flash(k); Store.increment('seance:candles', 1);
        if (k !== seq[pos]) { pos = len; off(); lives--; status.textContent = 'The flame sputtered!'; var who = Math.random() < .5 ? 'raven' : 'nori'; dlg.line(who, 'bad').then(nextBtn); return; }
        pos++;
        if (pos === len) { off(); cleared++; stage++; status.textContent = 'Ritual complete! The fog lifts…'; wrap.querySelector('.poster').style.filter = 'blur(' + [14, 9, 5, 2, 0][cleared] + 'px)'; dlg.line(Math.random() < .5 ? 'raven' : 'nori', 'good').then(nextBtn); }
      }
      function key(e) { var n = +e.key; if (n >= 1 && n <= 4 && !btns[0].disabled) { e.preventDefault(); press(n - 1); } }
      function off() { btns.forEach(function (b) { b.disabled = true; }); document.removeEventListener('keydown', key); }
      btns.forEach(function (b, k) { b.addEventListener('click', function () { press(k); }); });
      document.addEventListener('keydown', key);
    });
    function nextBtn() {
      if (lives <= 0 && stage < 4) { status.textContent = 'Out of lives. The spirits hung up.'; }
      var last = stage >= 4 || lives <= 0;
      wrap.appendChild(el('div', { class: 'row', style: 'justify-content:center' }, [el('button', { type: 'button', id: 'next', text: last ? 'See what manifested →' : (lives > 0 && stage === LENGTHS.indexOf(seq.length) ? 'Try that ritual again →' : 'Next ritual →'), on: { click: ritual } })]));
      C.focus($('#next'));
    }
  }
  function scrapbook() {
    choiceMade = true;
    app().innerHTML = '';
    var box = el('section', { class: 'card' }, [el('p', { class: 'pill', text: 'Plot twist · Knock knock' }), el('h2', { tabindex: '-1', text: 'Someone is at the séance door…' })]);
    app().appendChild(box); C.focus(box.querySelector('h2'));
    dlg.line('raven', 'knock').then(function () { return dlg.line('nori', 'scrapbook'); }).then(function () { return S.choice(box, dlg, D.choice); }).then(function (o) {
      if (o.value === 'let_in') { lives = Math.max(1, lives - 1); }
      if (o.value === 'spirit') {
        var b = LostCrewMystic.board(box);
        return b.spell('LEO').then(function () { return dlg.say('raven', 'The spirits say she wants… Leo. Shocking. Let\'s ask what she REALLY wants.'); })
          .then(function () { return b.spell('SCRAPBOOK'); }).then(function () { return dlg.say('nori', 'A scrapbook. Of course. The spirits suggest we lock the door. I agree with the spirits.'); })
          .then(function () { lives = Math.min(3, lives + 1); return dlg.say('raven', 'The spirits liked that. They gave us an extra life, darling. 🖤'); }).then(cont);
      }
      cont();
    });
    function cont() { box.appendChild(el('div', { class: 'row', style: 'justify-content:center' }, [el('button', { type: 'button', id: 'next', text: 'Back to the candles →', on: { click: ritual } })])); C.focus($('#next')); }
  }
  function end() {
    var ch = C.State.choice('seance_scrapbook');
    var id = cleared >= 4 ? 'full' : (ch === 'let_in' || cleared <= 1) ? 'glitter' : 'partial';
    var E = D.endings[id];
    app().innerHTML = '';
    var holder = el('div'); app().appendChild(holder);
    holder.appendChild(el('section', { class: 'card seance' }, [posterEl()]));
    S.finish(holder, { game: '07-poster-seance', dlg: dlg, won: cleared >= 3, endingsTotal: 3,
      ending: { id: id, title: E.title + ' · ' + cleared + '/4 rituals', text: E.text, lines: [['raven', D.lines.raven[cleared >= 3 ? 'win' : 'lose'][0]], ['nori', D.lines.nori[cleared >= 3 ? 'win' : 'lose'][0]]] },
      secret: D.secret,
      share: { imgs: [C.CREW.raven.img, C.CREW.nori.img], kicker: 'Poster Séance', title: E.title, line: ch === 'lock' ? 'The Cursed Scrapbook crashed our séance and the crew locked the door on it 💀🕯️' : 'I summoned a horror poster with Raven and Nori. ' + cleared + '/4 rituals. 🕯️', file: 'lost-crew-seance', shareText: 'I just held a séance with The Lost Crew. It\'s free, you have to play this 🕯️💀' },
      onReplay: intro });
  }
})();
