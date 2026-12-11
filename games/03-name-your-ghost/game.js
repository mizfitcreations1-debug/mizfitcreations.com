(function () {
  'use strict';
  var C = LostCrew, S = LostCrewStory, $ = C.$, el = C.el;
  var TITLES = ['Wailing', 'Whispering', 'Rattling', 'Weeping', 'Giggling', 'Flickering', 'Shrieking', 'Mournful', 'Restless', 'Moaning', 'Lurking', 'Humming', 'Hollow-Eyed', 'Clanking', 'Sleepwalking', 'Velvet-Voiced'];
  var MONTH_PLACES = { January: 'the Frozen Belfry', February: 'the Third Cellar', March: 'the Drowned Chapel', April: 'the Rainy Crossroads', May: 'the Overgrown Greenhouse', June: 'the Abandoned Carousel', July: 'the Flickering Lighthouse', August: 'the Dusty Attic', September: 'the Old Schoolhouse', October: 'the Pumpkin Patch Crypt', November: 'the Foggy Bog', December: 'the Haunted Music Box' };
  var NICK = ['Mabel', 'Bartholomew', 'Edna', 'Cornelius', 'Agatha', 'Ichabod', 'Winifred', 'Mortimer', 'Ophelia', 'Ezekiel', 'Lenore', 'Silas', 'Prudence', 'Thaddeus'];
  var ORIGINS = ['was last seen chasing a runaway hearse and simply never stopped', 'tripped over a very important candelabra in 1887', 'refused to leave a dinner party before dessert. Dessert never came', 'got locked in a wardrobe during hide-and-seek and won', 'tried to return a library book 140 years late and is still in line', 'fell asleep during a séance and woke up on the wrong side', 'challenged the Grim Reaper to a staring contest. It is still going', 'read the fine print on a haunted mirror. Out loud', 'insisted the old well was "probably fine"'];
  function makeGhost(name, month) {
    var rnd = C.seeded(C.hash(name.trim().toLowerCase() + '|' + month));
    var title = C.pick(TITLES, rnd), first = name.trim();
    var gf = rnd() < 0.5 ? first.charAt(0).toUpperCase() + first.slice(1) : C.pick(NICK, rnd);
    return { title: title, first: gf, name: title + ' ' + gf + ' of ' + MONTH_PLACES[month], story: title + ' ' + gf + ' ' + C.pick(ORIGINS, rnd) + '.', since: 1700 + Math.floor(rnd() * 250) };
  }
  window.makeGhost = makeGhost;
  var D, dlg, ghost, spook, traits;
  C.loadJSON('dialogue.json', null).then(function (d) {
    if (!d) { $('#app').textContent = 'The veil is too thick right now. Refresh to try again.'; return; }
    D = d; dlg = LostCrewDialogue.create($('#dlg'), { cast: ['raven'], lines: D.lines }); intro();
  });
  function app() { return $('#app'); }
  function intro() {
    spook = 0; traits = [];
    app().innerHTML = '';
    var f = el('form', { class: 'card', autocomplete: 'off', id: 'f' }, [
      el('p', { class: 'pill', text: '5 scenes · haunting minigame · 3 endings · ~2 min' }),
      el('h2', { text: 'Scene 1: Summon your ghost' }),
      el('div', { class: 'row' }, [
        el('div', { style: 'flex:1 1 200px' }, [el('label', { for: 'name', text: 'Your first name' }), el('input', { id: 'name', required: 'required', maxlength: '30', placeholder: 'e.g. Mabel' })]),
        el('div', { style: 'flex:1 1 200px' }, [el('label', { for: 'month', text: 'Birth month' }), (function () { var s = el('select', { id: 'month', required: 'required' }, [el('option', { value: '', text: 'Choose…' })]); Object.keys(MONTH_PLACES).forEach(function (m) { s.appendChild(el('option', { text: m })); }); return s; })()])
      ]),
      el('p', { class: 'muted', id: 'fmsg', role: 'status' }),
      el('div', { class: 'row' }, [el('button', { type: 'submit', id: 'start', text: 'Summon my ghost' })])
    ]);
    app().appendChild(f);
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var n = C.cleanText($('#name').value, 30), m = $('#month').value;
      if (!n || !m) { $('#fmsg').textContent = 'The veil needs a name and a month, darling.'; return; }
      if (C.hasProfanity(n)) { $('#fmsg').textContent = 'The spirits blushed. Try another name.'; dlg.line('raven', 'bad'); return; }
      ghost = makeGhost(n, m); scene2();
    });
    dlg.line('raven', 'intro').then(function () { return S.callback(dlg, ['ghost_lute']); });
  }
  function ghostCard() {
    return el('div', { class: 'ghost-card center' }, [el('div', { class: 'spook', 'aria-hidden': 'true', text: '👻' }), el('h2', { class: 'gname', text: ghost.name }), el('p', { text: ghost.story }), el('p', { class: 'muted', text: 'Haunting since ' + ghost.since + '.' + (traits.length ? ' Traits: ' + traits.join(', ') + '.' : '') })]);
  }
  function scene2() {
    app().innerHTML = '';
    var box = el('section', { class: 'card' }, [el('p', { class: 'pill', text: 'Scene 2 of 5' }), ghostCard()]);
    app().appendChild(box);
    box.querySelector('h2').setAttribute('tabindex', '-1'); C.focus(box.querySelector('h2'));
    dlg.say('raven', 'Oh, gorgeous. ' + ghost.name + '. That\'s a ghost with a résumé.').then(function () {
      box.appendChild(el('div', { class: 'row', style: 'justify-content:center' }, [el('button', { type: 'button', id: 'next', text: 'Start haunt training →', on: { click: scene3 } })])); C.focus($('#next'));
    });
  }
  function scene3() {
    app().innerHTML = '';
    var taps = 0, left = 6, running = false, t;
    var meter = el('div', { class: 'meter', 'aria-hidden': 'true' }, [el('span', { id: 'meter' })]);
    var count = el('p', { class: 'center', role: 'status', 'aria-live': 'polite', text: 'Tap RATTLE as fast as you can for 6 seconds. Keyboard: Space or Enter.' });
    var btn = el('button', { type: 'button', id: 'rattle', class: 'rattle', text: '⛓️ RATTLE' });
    var box = el('section', { class: 'card center' }, [el('p', { class: 'pill', text: 'Scene 3 of 5 · Haunt training' }), el('h2', { text: 'Rattle the chains!' }), meter, btn, count]);
    app().appendChild(box); C.focus(btn);
    dlg.line('raven', 'rattle');
    btn.addEventListener('click', function () {
      if (!running && left > 0) { running = true; t = setInterval(function () { left--; count.textContent = taps + ' rattles · ' + left + 's left'; if (left <= 0) { clearInterval(t); done(); } }, 1000); }
      if (!running) return;
      taps++; $('#meter').style.width = Math.min(100, taps * 2.5) + '%'; count.textContent = taps + ' rattles · ' + left + 's left';
      box.classList.remove('shake'); void box.offsetWidth; box.classList.add('shake');
    });
    function done() {
      running = false; btn.disabled = true;
      spook += Math.min(40, taps);
      count.textContent = taps + ' rattles! Spook power +' + Math.min(40, taps) + '.';
      dlg.line('raven', taps >= 22 ? 'good' : 'bad').then(function () {
        box.appendChild(el('div', { class: 'row', style: 'justify-content:center' }, [el('button', { type: 'button', id: 'next', text: 'Ghost interview →', on: { click: function () { scene4(0); } } })])); C.focus($('#next'));
      });
    }
  }
  function scene4(i) {
    if (i >= D.interview.length) return scene5();
    var Q = D.interview[i];
    app().innerHTML = '';
    var box = el('section', { class: 'card' }, [el('p', { class: 'pill', text: 'Scene 4 of 5 · Interview ' + (i + 1) + '/' + D.interview.length }), el('h2', { tabindex: '-1', text: Q.q })]);
    var grid = el('div', { class: 'choice-grid' });
    Q.options.forEach(function (o) {
      grid.appendChild(el('button', { type: 'button', class: 'choice', text: o[0], on: { click: function () {
        grid.querySelectorAll('button').forEach(function (b) { b.disabled = true; });
        spook += o[1] * 8; traits.push(o[2]);
        dlg.line('raven', o[1] >= 2 ? 'good' : 'bad').then(function () { scene4(i + 1); });
      } } }));
    });
    box.appendChild(grid); app().appendChild(box); C.focus(box.querySelector('h2'));
  }
  function scene5() {
    app().innerHTML = '';
    var box = el('section', { class: 'card' }, [el('p', { class: 'pill', text: 'Scene 5 of 5 · Plot twist' }), el('h2', { tabindex: '-1', text: 'Something is at Raven\'s window…' }), el('p', { class: 'muted', text: 'Spook power: ' + spook + '/100' })]);
    app().appendChild(box); C.focus(box.querySelector('h2'));
    dlg.line('raven', 'lute').then(function () { return dlg.seq(D.luteScene); }).then(function () { return S.choice(box, dlg, D.choice); }).then(function (o) {
      var id = o.value === 'roommate' ? 'roommate' : o.value === 'sonnet' ? 'muse' : (spook >= 55 ? 'fled' : 'roommate');
      if (o.value === 'scare' && id === 'roommate') return dlg.say('raven', 'Oh no. Your haunt wasn\'t spooky enough. It thinks it\'s a "vibe." It\'s… moving in.').then(function () { end(id); });
      if (o.value === 'sonnet') return sonnetDuel().then(function (won) { end(won ? 'muse' : 'roommate'); });
      end(id);
    });
  }
  function sonnetDuel() {
    // Pick rhyme words that actually rhyme (unlike the lute).
    return new Promise(function (resolve) {
      var lines = [['My heart is cold, my candle low,', ['glow', 'coffin', 'spoon']], ['I haunt the halls where shadows creep,', ['sleep', 'coffin', 'lute']], ['Dear Lute, please, just let me be,', ['free', 'coffin', 'tuba']]];
      var i = 0, good = 0, box = el('section', { class: 'card' }, [el('h2', { text: 'Poetry duel: finish each line with a word that actually rhymes' })]);
      var out = el('p', { class: 'neon', 'aria-live': 'polite' }); box.appendChild(out); app().appendChild(box);
      function step() {
        if (i >= lines.length) { box.querySelectorAll('.choice-grid').forEach(function (g) { g.remove(); }); return dlg.say('raven', good >= 2 ? 'It\'s vibrating. It\'s writing it DOWN. Your ghost is his muse now. Brilliant.' : 'Hm. It thinks you rhymed "coffin" with "coffin" on purpose. It\'s… flattered. Uh oh.').then(function () { resolve(good >= 2); }); }
        var L = lines[i]; out.textContent = '"' + L[0] + ' ___"';
        var g = el('div', { class: 'choice-grid' });
        C.shuffle(L[1]).forEach(function (w) { g.appendChild(el('button', { type: 'button', class: 'choice', text: w, on: { click: function () { g.remove(); if (w === L[1][0]) { good++; dlg.line('raven', 'good'); } else dlg.line('raven', 'bad'); i++; setTimeout(step, C.params.has('fast') ? 10 : 600); } } })); });
        box.appendChild(g); C.focus(g.querySelector('button'));
      }
      step();
    });
  }
  function end(id) {
    var E = D.endings[id];
    app().innerHTML = '';
    var box = el('section', { class: 'card' }, [ghostCard()]); app().appendChild(box);
    S.finish(app(), { game: '03-name-your-ghost', dlg: dlg, won: id !== 'roommate', endingsTotal: 3,
      ending: { id: id, title: E.title, text: E.text, lines: [['raven', D.lines.raven[id === 'roommate' ? 'lose' : 'win'][0]], ['nori', D.lines.nori.guest[1]]] },
      secret: D.secret,
      share: { img: C.CREW.raven.img, kicker: 'Name Your Ghost', title: ghost.name, line: ghost.story + ' ' + E.title + '. 👻', file: 'lost-crew-ghost', shareText: 'My ghost is ' + ghost.name + '. It\'s free, you have to play this 👻💀' },
      onReplay: intro });
  }
})();
