(function () {
  'use strict';
  var C = LostCrew, S = LostCrewStory, $ = C.$, el = C.el;
  var NAMES = ['Raven Crow', 'Leo Wolf', 'Nori Fang', 'Flagger Wrap'];
  var CAUSES = ['Died of laughter at a funeral', 'Said "Bloody Mary" one too many times', 'Opened the basement door "just to check"', 'Petted the haunted doll', 'Split up to "cover more ground"', 'Lost a staring contest with a gargoyle', 'Answered the phone at 3 A.M.', 'Ate the last slice of séance cake', 'Followed the creepy music box tune', 'Read the cursed group chat'];
  var FIELDS = ['name', 'cause', 'time', 'case'];
  var SECS = 20;
  var D, dlg, round, score, timer, secs, rec, tag, wrong;
  C.loadJSON('dialogue.json', null).then(function (d) {
    if (!d) { $('#app').textContent = 'The mailroom is closed. Refresh to try again.'; return; }
    D = d; dlg = LostCrewDialogue.create($('#dlg'), { cast: ['flagger'], lines: D.lines }); intro();
  });
  function app() { return $('#app'); }
  function randTime() { var h = Math.floor(Math.random() * 12) + 1, m = Math.floor(Math.random() * 60); return h + ':' + (m < 10 ? '0' : '') + m + (Math.random() < .7 ? ' A.M.' : ' P.M.'); }
  function randCase() { return 'LT-' + (Math.floor(Math.random() * 9000) + 1000); }
  function intro() {
    clearInterval(timer); round = 0; score = 0;
    app().innerHTML = '';
    var best = C.State.get().best['04-toe-tag-generator'];
    app().appendChild(el('section', { class: 'card center' }, [el('p', { class: 'pill', text: '5 tags · timer · plot twist · 3 endings · then make your own tag · ~3 min' }),
      el('h2', { text: 'Flagger\'s Mailroom Shift' }), el('p', { class: 'muted', text: 'Each toe tag has ONE forged field. Compare it to the clipboard record and tap the wrong field before the clock runs out.' + (best ? ' Your best: ' + best + '/5.' : '') }),
      el('div', { class: 'row' }, [el('button', { type: 'button', id: 'start', text: 'Clock in', on: { click: next } }), el('button', { type: 'button', class: 'ghost', text: 'Skip to the tag maker', on: { click: function () { maker(false); } } })])]));
    dlg.line('flagger', 'intro').then(function () { return S.callback(dlg, ['mail_letters']); });
  }
  function next() {
    round++;
    if (round === 3) return beat1();
    if (round === 5) return beat2();
    if (round > 5) return end();
    play();
  }
  function beat1() { app().innerHTML = ''; var box = el('section', { class: 'card' }, [el('p', { class: 'pill', text: 'Mail call' }), el('h2', { text: 'A pink envelope arrives…' })]); app().appendChild(box);
    dlg.seq(D.letters1).then(function () { return S.choice(box, dlg, D.choice); }).then(function () { play(); }); }
  function beat2() { app().innerHTML = ''; var box = el('section', { class: 'card' }, [el('p', { class: 'pill', text: 'Plot twist' }), el('h2', { text: 'The last tag is… pink?' })]); app().appendChild(box);
    dlg.seq(D.letters2).then(function () { play(true); }); }
  function play(pinkOne) {
    clearInterval(timer);
    rec = { name: C.pick(NAMES), cause: C.pick(CAUSES), time: randTime(), case: randCase() };
    tag = JSON.parse(JSON.stringify(rec));
    if (pinkOne) { rec.name = 'Flagger (Mail Manager)'; tag.name = 'Mr. Perfumed Letters 💕'; wrong = 'name'; }
    else {
      wrong = C.pick(FIELDS);
      if (wrong === 'name') { var n = rec.name.split(' '); tag.name = n[0] + ' ' + C.pick(['Gloomworth', 'Cryptson', 'Bonewrite', 'Foggs', 'Rattler', 'Vain', 'Dredd']); }
      if (wrong === 'cause') tag.cause = C.pick(CAUSES.filter(function (c) { return c !== rec.cause; }));
      if (wrong === 'time') tag.time = rec.time.replace(/^(\d+)/, function (h) { return ((+h % 12) + 1) + ''; });
      if (wrong === 'case') tag.case = rec.case.replace(/\d$/, function (d) { return ((+d + 3) % 10) + ''; });
    }
    window.__toetag = { wrong: wrong };
    var shown = round;
    app().innerHTML = '';
    app().appendChild(el('div', { class: 'hud' }, [el('span', {}, ['Tag ', el('b', { text: shown + '' }), ' of 5']), el('span', {}, ['⏳ ', el('b', { id: 'clock', text: SECS + 's' })]), el('span', {}, ['Caught ', el('b', { text: score + '' })])]));
    var board = el('div', { class: 'mailroom' });
    board.appendChild(el('section', { class: 'card clip', 'aria-labelledby': 'rec-h' }, [el('h3', { id: 'rec-h', text: '📋 Clipboard record' }),
      el('dl', {}, [el('dt', { text: 'Name' }), el('dd', { text: rec.name }), el('dt', { text: 'Cause' }), el('dd', { text: rec.cause }), el('dt', { text: 'Time' }), el('dd', { text: rec.time }), el('dt', { text: 'Case' }), el('dd', { text: rec.case })])]));
    var t = el('section', { class: 'tag' + (pinkOne ? ' pink' : ''), 'aria-labelledby': 'tag-h' }, [el('h3', { id: 'tag-h', text: '🏷️ Toe tag: tap the forged field' })]);
    FIELDS.forEach(function (f) { t.appendChild(el('button', { type: 'button', class: 'field', 'data-f': f, 'aria-label': f + ': ' + tag[f], on: { click: function () { judge(f); } } }, [el('small', { text: f.toUpperCase() }), el('span', { text: tag[f] })])); });
    board.appendChild(t); app().appendChild(board);
    C.focus(t.querySelector('.field'));
    secs = SECS;
    timer = setInterval(function () { secs--; var c = $('#clock'); if (c) c.textContent = secs + 's'; if (secs <= 0) { clearInterval(timer); judge(null); } }, 1000);
  }
  function judge(f) {
    clearInterval(timer);
    document.querySelectorAll('.field').forEach(function (b) { b.disabled = true; if (b.getAttribute('data-f') === wrong) b.classList.add('forged'); });
    var ok = f === wrong; if (ok) score++;
    var line = f === null ? dlg.line('flagger', 'timeout') : dlg.line('flagger', ok ? 'good' : 'bad');
    line.then(function () {
      app().appendChild(el('div', { class: 'row', style: 'justify-content:center;margin-top:1rem' }, [el('button', { type: 'button', id: 'next', text: round >= 5 ? 'See my ending →' : 'Next tag →', on: { click: next } })])); C.focus($('#next'));
    });
  }
  function end() {
    var best = C.State.best('04-toe-tag-generator', score);
    var id = score >= 5 ? 'eternity' : score >= 3 ? 'lost' : 'sender', E = D.endings[id];
    app().innerHTML = '';
    var holder = el('div'); app().appendChild(holder);
    S.finish(holder, { game: '04-toe-tag-generator', dlg: dlg, won: score >= 3, endingsTotal: 3,
      ending: { id: id, title: E.title + ' · ' + score + '/5', text: E.text + ' Best: ' + best + '/5.', lines: [['flagger', D.lines.flagger[score >= 3 ? 'win' : 'lose'][0]]] },
      secret: D.secret,
      share: { img: C.CREW.flagger.img, kicker: 'Toe Tag Shift', title: E.title, line: 'I caught ' + score + '/5 forged toe tags on Flagger\'s shift. He gave me a gold star. Allegedly. 🏷️', file: 'lost-crew-mailroom', shareText: 'I caught ' + score + '/5 forgeries in Flagger\'s mailroom. It\'s free, you have to play this 💀' },
      onReplay: intro }).then(function () { maker(true); });
  }
  /* The original Toe Tag Generator, as the shift's reward. */
  function maker(after) {
    if (!after) app().innerHTML = '';
    var CAUSE2 = ['Died of laughter at a funeral', 'Spoiled the ending of a horror movie', 'Said "Bloody Mary" one too many times', 'Petted the haunted doll. It petted back', 'Fatal case of the Mondays', 'Overdosed on pumpkin spice', 'Split up to "cover more ground"', 'Tried to out-goth a bat', 'Answered the phone at 3 A.M.', 'Excessive dramatic fainting', 'Chose the cheap coffin', 'Flirted with a vampire. Worth it.'];
    var box = el('section', { class: 'card', style: 'margin-top:1rem', 'aria-labelledby': 'mk-h' });
    box.appendChild(el('h2', { id: 'mk-h', text: 'Make your own toe tag' }));
    var nm = el('input', { id: 'tname', maxlength: '24', value: (C.VIP.info().name || 'Anonymous Mizfit') }), sel = el('select', { id: 'cause' });
    CAUSE2.forEach(function (c) { sel.appendChild(el('option', { text: c })); }); sel.selectedIndex = Math.floor(Math.random() * CAUSE2.length);
    box.appendChild(el('label', { for: 'tname', text: 'Name on the tag' })); box.appendChild(nm);
    box.appendChild(el('label', { for: 'cause', text: 'Cause of (fictional) death' })); box.appendChild(sel);
    var cv = el('canvas', { width: '800', height: '420', role: 'img', 'aria-label': 'Your toe tag', style: 'margin-top:1rem;border-radius:10px;width:100%' });
    box.appendChild(cv);
    var tod = randTime(), cs = randCase(), ctx = cv.getContext('2d');
    function draw() {
      var W = 800, H = 420; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
      ctx.save(); ctx.beginPath(); ctx.moveTo(110, 30); ctx.lineTo(770, 30); ctx.lineTo(770, 390); ctx.lineTo(110, 390); ctx.lineTo(30, 300); ctx.lineTo(30, 120); ctx.closePath();
      var g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#e6d6a8'); g.addColorStop(1, '#cdb985'); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = '#6d5a33'; ctx.lineWidth = 3; ctx.stroke(); ctx.clip();
      var r = C.seeded(C.hash(cs)); for (var i = 0; i < 6; i++) { ctx.fillStyle = 'rgba(120,80,30,' + (0.05 + r() * 0.07) + ')'; ctx.beginPath(); ctx.arc(120 + r() * 640, 50 + r() * 320, 20 + r() * 50, 0, 7); ctx.fill(); }
      ctx.restore();
      ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(80, 210, 22, 0, 7); ctx.fill(); ctx.strokeStyle = '#b08d3e'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(80, 210, 26, 0, 7); ctx.stroke();
      ctx.strokeStyle = '#e9e1cf'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(60, 200); ctx.bezierCurveTo(10, 150, 30, 60, 0, 20); ctx.stroke();
      ctx.fillStyle = '#8d0f22'; ctx.fillRect(130, 48, 620, 52); ctx.fillStyle = '#efe6d0'; ctx.font = '34px "Pirata One", Georgia, serif'; ctx.textAlign = 'left'; ctx.fillText('THE LOST TOE TAG', 150, 86);
      ctx.font = '16px monospace'; ctx.textAlign = 'right'; ctx.fillText('CASE ' + cs, 735, 82);
      ctx.textAlign = 'left'; ctx.fillStyle = '#3b2f1a'; ctx.font = '14px monospace'; ctx.fillText('NAME', 150, 135); ctx.fillText('CAUSE OF DEATH', 150, 215); ctx.fillText('TIME OF DEATH', 150, 330);
      var n = C.cleanText(nm.value, 24) || 'Unknown Oddity'; if (C.hasProfanity(n)) n = 'Redacted by Spirits';
      ctx.fillStyle = '#1a1414'; ctx.font = '30px "Special Elite", "Courier New", monospace'; ctx.fillText(n.toUpperCase(), 150, 172);
      ctx.font = 'italic 24px Georgia, serif'; C.wrapText(ctx, sel.value + '.', 150, 248, 400, 30, 2);
      ctx.font = '28px "Special Elite", "Courier New", monospace'; ctx.fillText(tod, 150, 364);
      var rr = C.seeded(C.hash(n + sel.value + cs)), x0 = 590, y0 = 130, cell = 140 / 21;
      ctx.fillStyle = '#efe6d0'; ctx.fillRect(x0 - 6, y0 - 6, 152, 152); ctx.fillStyle = '#1a1414';
      for (var a = 0; a < 21; a++) for (var b = 0; b < 21; b++) if (rr() < .48) ctx.fillRect(x0 + b * cell, y0 + a * cell, cell, cell);
      [[0, 0], [14, 0], [0, 14]].forEach(function (p) { ctx.fillStyle = '#1a1414'; ctx.fillRect(x0 + p[0] * cell, y0 + p[1] * cell, 7 * cell, 7 * cell); ctx.fillStyle = '#efe6d0'; ctx.fillRect(x0 + (p[0] + 1) * cell, y0 + (p[1] + 1) * cell, 5 * cell, 5 * cell); ctx.fillStyle = '#1a1414'; ctx.fillRect(x0 + (p[0] + 2) * cell, y0 + (p[1] + 2) * cell, 3 * cell, 3 * cell); });
      ctx.save(); ctx.translate(655, 330); ctx.rotate(-0.12); ctx.strokeStyle = 'rgba(179,18,42,.85)'; ctx.lineWidth = 4; ctx.strokeRect(-85, -22, 170, 44); ctx.fillStyle = 'rgba(179,18,42,.85)'; ctx.font = 'bold 20px Georgia, serif'; ctx.textAlign = 'center'; ctx.fillText('CERTIFIED SPOOKY', 0, 7); ctx.restore();
      cv.setAttribute('aria-label', 'Toe tag for ' + n + '. Cause: ' + sel.value + '. Time of death: ' + tod + '. Case ' + cs + '. The square stamp is decoration, not a real code.');
    }
    nm.addEventListener('input', draw); sel.addEventListener('change', draw);
    box.appendChild(el('p', { class: 'muted', text: 'The stamp is QR-style decoration only. It doesn\'t scan to anything.' }));
    box.appendChild(el('div', { class: 'row' }, [el('button', { type: 'button', class: 'ghost', text: '↻ Re-roll', on: { click: function () { sel.selectedIndex = Math.floor(Math.random() * CAUSE2.length); tod = randTime(); cs = randCase(); draw(); } } }),
      el('button', { type: 'button', id: 'dl', text: '⬇ Download tag', on: { click: function () { LostCrewShare.download(cv, 'lost-toe-tag-' + cs + '.png'); dlg.say('flagger', 'Official. Ish. I\'ve stamped it with my approval. Don\'t frame it. Frame it.'); } } }),
      el('button', { type: 'button', class: 'ghost', text: '📤 Share tag', on: { click: function () { LostCrewShare.share(cv, 'lost-toe-tag.png', 'Got my official Lost Toe Tag. It\'s free, you have to make one 💀'); } } })]));
    app().appendChild(box); draw();
    if (!after) dlg.say('flagger', 'Skipping my shift? Fine. Make a tag. I\'m watching your handwriting.');
  }
})();
