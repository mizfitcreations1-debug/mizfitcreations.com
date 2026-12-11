(function () {
  'use strict';
  var C = LostCrew, S = LostCrewStory, $ = C.$, el = C.el, Store = window.LostCrewStore;
  var CROWD = ['A haunted sock', 'The jar on shelf 13', 'The attic ghost', 'A bat in the rafters', 'The morgue fridge', 'The night owls'];
  var D, dlg, i, score, caught, exposed;
  C.loadJSON('dialogue.json', null).then(function (d) {
    if (!d) { $('#app').textContent = 'The autopsy is postponed. Refresh to try again.'; return; }
    D = d; dlg = LostCrewDialogue.create($('#dlg'), { cast: ['nori', 'leo'], lines: D.lines }); intro();
  });
  function app() { return $('#app'); }
  function intro() {
    i = 0; score = 0; caught = false; exposed = false;
    app().innerHTML = '';
    app().appendChild(el('section', { class: 'card center' }, [el('p', { class: 'pill', text: '5 rounds · guess who wrote it · creepiest vote · imposter twist · ~2–3 min' }),
      el('h2', { text: 'The Autopsy Q&A' }), el('p', { class: 'muted', text: 'Each round, Nori names a crew member. Find the answer they wrote. Then vote for the creepiest answer and see how the morgue voted.' }),
      el('div', { class: 'row' }, [el('button', { type: 'button', id: 'start', text: 'Scrub in', on: { click: round } })])]));
    dlg.line('nori', 'intro').then(function () { return dlg.line('leo', 'intro'); }).then(function () { return S.callback(dlg, ['autopsy_ringlight']); });
  }
  function round() {
    if (i >= D.rounds.length) return end();
    var R = D.rounds[i], who = C.CREW[R.author].name;
    app().innerHTML = '';
    app().appendChild(el('div', { class: 'hud' }, [el('span', {}, ['Round ', el('b', { text: (i + 1) + '' }), ' of 5']), el('span', {}, ['Score ', el('b', { text: score + '' })])]));
    var box = el('section', { class: 'card' }, [el('p', { class: 'pill', text: '🔬 Question' }), el('h2', { tabindex: '-1', text: R.q }), el('p', { class: 'neon', text: 'Which answer did ' + who + ' write?' })]);
    var shuffled = C.shuffle(R.answers), crowdN = 0;
    window.__autopsy = { author: R.author };
    var list = el('div', { class: 'answers' });
    shuffled.forEach(function (a, k) {
      var tagLine = a[0] === 'crowd' ? CROWD[(i * 2 + crowdN++) % CROWD.length] : 'Anonymous #' + (k + 1);
      list.appendChild(el('button', { type: 'button', class: 'ans', 'data-who': a[0], on: { click: function () { guess(a, list, box, R, shuffled); } } }, [el('span', { class: 'letter', text: 'ABCD'[k] }), el('span', { text: a[1] }), el('small', { class: 'by', text: tagLine })]));
    });
    box.appendChild(list); app().appendChild(box); C.focus(box.querySelector('h2'));
  }
  function guess(a, list, box, R, shuffled) {
    list.querySelectorAll('button').forEach(function (b) { b.disabled = true; var w = b.getAttribute('data-who'); b.querySelector('.by').textContent = w === 'crowd' ? b.querySelector('.by').textContent : w === 'ringlight' ? '🚩 The Possessed Ring Light (NOT crew)' : C.CREW[w].name; if (w === R.author) b.classList.add('right'); });
    var ok = a[0] === R.author; if (ok) score++;
    var host = ok ? (Math.random() < .5 ? 'nori' : 'leo') : (Math.random() < .5 ? 'nori' : 'leo');
    var p = dlg.line(host, ok ? 'good' : 'bad');
    var hasRingLight = R.answers.some(function (x) { return x[0] === 'ringlight'; });
    if (a[0] === 'ringlight') p = p.then(function () { return dlg.say('leo', 'You picked the ring light\'s answer! It\'s not even crew. It\'s… lurking.'); });
    if (hasRingLight && !caught) { caught = true; p = p.then(function () { return dlg.line('nori', 'ringlight'); }).then(function () { return dlg.line('leo', 'ringlight'); }).then(function () { return dlg.seq(D.imposterReveal); }).then(function () { return S.choice(box, dlg, D.choice); }).then(function (o) { exposed = o.value !== 'invite'; if (exposed) score += 0; }); }
    p.then(function () { return vote(box, R, shuffled); });
  }
  function vote(box, R, shuffled) {
    var v = el('div', { class: 'card vote', role: 'group', 'aria-label': 'Vote for the creepiest answer' }, [el('h3', { text: '🗳️ Vote: creepiest answer' })]);
    var grid = el('div', { class: 'choice-grid' });
    shuffled.forEach(function (a, k) {
      if (a[0] === 'ringlight') return;
      grid.appendChild(el('button', { type: 'button', class: 'choice', text: 'ABCD'[k] + ': ' + a[1].slice(0, 46) + (a[1].length > 46 ? '…' : ''), on: { click: function () {
        grid.querySelectorAll('button').forEach(function (b) { b.disabled = true; });
        var key = 'autopsy:' + i + ':' + k + ':' + C.hash(a[1]);
        Store.increment(key, 1).then(function () { return Promise.all(shuffled.map(function (x, j) { return Store.get('autopsy:' + i + ':' + j + ':' + C.hash(x[1]), 0); })); }).then(function (counts) {
          // Seeded "crowd" so the results bar isn't empty on a fresh device.
          var rnd = C.seeded(C.hash(R.q)), tot = 0, adj = counts.map(function (c, j) { var base = shuffled[j][0] === 'ringlight' ? 0 : 3 + Math.floor(rnd() * 12); return c + base; });
          adj.forEach(function (x) { tot += x; });
          var res = el('ul', { class: 'bars', 'aria-label': 'Creepiest vote results' });
          shuffled.forEach(function (x, j) { if (x[0] === 'ringlight') return; var pct = Math.round(adj[j] / tot * 100); res.appendChild(el('li', {}, [el('span', { text: 'ABCD'[j] + ' · ' + pct + '%' }), el('span', { class: 'bar' }, [el('i', { style: 'width:' + pct + '%' })])])); });
          v.appendChild(res);
          v.appendChild(el('p', { class: 'muted', text: 'Votes are saved on this device for now.' }));
          i++;
          v.appendChild(el('div', { class: 'row', style: 'justify-content:center' }, [el('button', { type: 'button', id: 'next', text: i >= D.rounds.length ? 'Close the autopsy →' : 'Next round →', on: { click: round } })])); C.focus($('#next'));
        });
      } } }));
    });
    v.appendChild(grid); box.appendChild(v); C.focus(grid.querySelector('button'));
  }
  function end() {
    var total = score + (exposed ? 1 : 0);
    C.State.best('05-autopsy-qa', total);
    var id = total >= 5 ? 'royal' : total >= 3 ? 'assistant' : 'intern', E = D.endings[id];
    app().innerHTML = '';
    var holder = el('div'); app().appendChild(holder);
    S.finish(holder, { game: '05-autopsy-qa', dlg: dlg, won: total >= 4, endingsTotal: 3,
      ending: { id: id, title: E.title + ' · ' + score + '/5' + (exposed ? ' +1 imposter bonus' : ''), text: E.text, lines: [['nori', D.lines.nori[total >= 4 ? 'win' : 'lose'][0]], ['leo', D.lines.leo[total >= 4 ? 'win' : 'lose'][0]]] },
      secret: D.secret,
      share: { imgs: [C.CREW.nori.img, C.CREW.leo.img], kicker: 'Autopsy Q&A', title: E.title, line: exposed ? 'The crew just DESTROYED a possessed ring light live on its own stream 💀' : 'I scored ' + score + '/5 at Nori\'s autopsy table. Leo says I know him "too well." 😏', file: 'lost-crew-autopsy', shareText: 'I made ' + E.title + ' at the Lost Crew autopsy. It\'s free, you have to play this 💀' },
      onReplay: intro });
  }
})();
