(function () {
  'use strict';
  var C = LostCrew, S = LostCrewStory, $ = C.$, el = C.el;
  var OPTIONS = {
    wood: [['Ebony', '#1c1414', '#2c2020'], ['Mahogany', '#5a1d14', '#7a2a1c'], ['Bone-White Pine', '#d8cdb4', '#efe6d0'], ['Swamp Cypress', '#3d4a32', '#56653f'], ['Blood Oak', '#6e0d1c', '#981326']],
    lining: [['Crimson Velvet', '#8d0f22'], ['Ghost Satin', '#e9e1cf'], ['Toxic Green Silk', '#3fae5c'], ['Midnight Purple', '#3a1f4d'], ['Leopard (bold)', 'leopard']],
    hardware: [['Antique Brass', '#b08d3e'], ['Tarnished Silver', '#a7a9ad'], ['Rusty Iron', '#7b4a2a'], ['Bone Handles', '#efe6d0']],
    deco: [['Skull', '💀'], ['Rose', '🥀'], ['Bat', '🦇'], ['Spider', '🕷️'], ['Moon', '🌙'], ['Candle', '🕯️'], ['Raven', '🐦‍⬛'], ['Eye', '👁️']]
  };
  var SPOTS = [[180, 330], [320, 330], [250, 390], [180, 430], [320, 430], [250, 110], [160, 585], [340, 585]];
  var ROUND_SECS = 50;
  var D, dlg, cv, ctx, state, placed, selected, order, queue, roundNo, totals, timer, secs, lastReact = 0;

  C.loadJSON('dialogue.json', null).then(function (data) {
    if (!data) { $('#app').textContent = 'The workshop is closed (could not load). Refresh to try again.'; return; }
    D = data; dlg = LostCrewDialogue.create($('#dlg'), { cast: ['leo'], lines: D.lines });
    intro();
  });

  function intro() {
    clearInterval(timer);
    $('#app').innerHTML = '';
    var best = C.State.get().best['02-build-a-coffin'];
    $('#app').appendChild(el('section', { class: 'card center' }, [
      el('p', { class: 'pill', text: '4 commissions · timer · score · 3 endings · ~3 min' }),
      el('h2', { text: 'Leo\'s Coffin Workshop' }),
      el('p', { class: 'muted', text: 'Read each client\'s order, build it before the clock runs out, then deliver. Exact matches score big. Speed scores bonus.' + (best ? ' Your best: ' + best + ' pts.' : '') }),
      el('div', { class: 'row' }, [el('button', { type: 'button', id: 'start', text: 'Open the workshop', on: { click: start } })])
    ]));
    dlg.line('leo', 'intro').then(function () { return S.callback(dlg, ['coffin_scrapbook']); });
  }
  function start() {
    roundNo = 0; totals = []; queue = [D.orders[0], D.orders[1], 'scrapbook', D.orders[2]];
    if (window.LostCrewUpgrades && LostCrewUpgrades.isUnlocked('bonus-coffin')) queue.push(D.orders[5]);
    nextRound();
  }
  function nextRound() {
    if (!queue.length) return end();
    var q = queue.shift();
    if (q === 'scrapbook') return scrapbookBeat();
    order = q; roundNo++;
    buildUI();
  }
  function scrapbookBeat() {
    $('#app').innerHTML = '';
    var box = el('section', { class: 'card' }); $('#app').appendChild(box);
    box.appendChild(el('p', { class: 'pill', text: 'Plot twist' }));
    box.appendChild(el('h2', { text: 'A pink envelope arrives…' }));
    dlg.seq(D.scrapbook.intro).then(function () { return S.choice(box, dlg, D.scrapbook.choice); }).then(function (o) {
      var ord = JSON.parse(JSON.stringify(o.value === 'cancel' ? D.orders[3] : D.orders[4]));
      if (o.value === 'prank') { ord.word = 'return to sender'; ord.note = 'The Scrapbook\'s coffin for two, but the crew\'s way: engrave "return to sender" on it. Hearts optional, sass mandatory.'; ord.need = ['Rose']; ord.react = 'Delivered. The Scrapbook read the plaque. It is… processing.'; }
      queue.unshift(ord); nextRound();
    });
  }
  function buildUI() {
    clearInterval(timer);
    state = { wood: -1, lining: -1, hardware: -1, deco: {} }; placed = []; selected = -1;
    var app = $('#app'); app.innerHTML = '';
    var face = C.CREW[order.client] ? el('img', { src: C.CREW[order.client].face, alt: order.who, width: 56, height: 56, style: 'border-radius:50%;border:2px solid ' + C.CREW[order.client].color }) : el('span', { style: 'font-size:2.4rem', 'aria-hidden': 'true', text: order.client === 'scrapbook' ? '💕' : '🎭' });
    app.appendChild(el('div', { class: 'hud' }, [el('span', {}, ['Commission ', el('b', { text: roundNo + '' }), ' of ' + (roundNo + queue.filter(function (q) { return q !== 'scrapbook'; }).length + (queue.indexOf('scrapbook') !== -1 ? 1 : 0))]),
      el('span', {}, ['⏳ ', el('b', { id: 'clock', text: ROUND_SECS + 's' })]), el('span', {}, ['Score ', el('b', { text: totals.reduce(function (a, r) { return a + r.points; }, 0) + '' })])]));
    app.appendChild(el('section', { class: 'card order', 'aria-labelledby': 'order-h' }, [
      el('div', { class: 'row' }, [face, el('div', {}, [el('h2', { id: 'order-h', text: 'Order from ' + order.who, style: 'margin:0' }), el('p', { style: 'margin:.2rem 0', text: '"' + order.note + '"' })])]),
      el('ul', { id: 'reqs', class: 'reqs', 'aria-live': 'polite' })
    ]));
    var layout = el('div', { class: 'layout' });
    cv = el('canvas', { id: 'stage', width: '500', height: '700', tabindex: '0', role: 'img', 'aria-label': 'Coffin preview' });
    ctx = cv.getContext('2d');
    var left = el('div', { class: 'card' }, [cv, el('p', { class: 'muted', id: 'sel-note', 'aria-live': 'polite', text: 'Drag decorations on the lid. Keyboard: focus the coffin, press N to pick one, arrows to move.' })]);
    var right = el('div', { class: 'card' });
    [['wood', 'Wood'], ['lining', 'Lining'], ['hardware', 'Hardware'], ['deco', 'Decorations (pick any)']].forEach(function (g) {
      right.appendChild(el('h3', { id: 'h-' + g[0], text: g[1] }));
      right.appendChild(el('div', { class: 'opts', role: 'group', 'aria-labelledby': 'h-' + g[0], 'data-group': g[0] }));
    });
    right.appendChild(el('label', { for: 'epitaph', text: 'Epitaph (max 40 characters)' }));
    var ep = el('input', { id: 'epitaph', maxlength: '40', placeholder: 'Engrave something…' });
    right.appendChild(ep);
    right.appendChild(el('div', { class: 'row', style: 'margin-top:1rem' }, [el('button', { type: 'button', id: 'deliver', text: '⚰️ Deliver coffin', on: { click: deliver } })]));
    layout.appendChild(left); layout.appendChild(right); app.appendChild(layout);
    ep.addEventListener('input', function () { draw(); reqs(); });
    bindCanvas(); buildOptions(); draw(); reqs();
    secs = ROUND_SECS;
    timer = setInterval(function () { secs--; var c = $('#clock'); if (c) c.textContent = secs + 's'; if (secs === 10) C.toast('10 seconds! Hammer faster!'); if (secs <= 0) { clearInterval(timer); dlg.line('leo', 'timeout'); deliver(); } }, 1000);
    dlg.line('leo', 'round');
    $('#order-h').setAttribute('tabindex', '-1'); C.focus($('#order-h'));
  }
  function name(group) { return state[group] >= 0 ? OPTIONS[group][state[group]][0] : null; }
  function decoNames() { return placed.map(function (d) { return d.label; }); }
  function requirements() {
    var r = [], epv = ($('#epitaph') ? $('#epitaph').value : '').toLowerCase();
    if (order.wood) r.push({ label: 'Wood: ' + order.wood, ok: name('wood') === order.wood });
    if (order.lining) r.push({ label: 'Lining: ' + order.lining, ok: name('lining') === order.lining });
    if (order.hardware) r.push({ label: 'Hardware: ' + order.hardware, ok: name('hardware') === order.hardware });
    order.need.forEach(function (n) { r.push({ label: 'Include: ' + n, ok: decoNames().indexOf(n) !== -1 }); });
    order.avoid.forEach(function (n) { r.push({ label: 'No ' + n + '!', ok: decoNames().indexOf(n) === -1 }); });
    r.push({ label: 'Epitaph includes "' + order.word + '"', ok: epv.indexOf(order.word) !== -1 });
    return r;
  }
  function reqs() { var ul = $('#reqs'); if (!ul) return; ul.innerHTML = ''; requirements().forEach(function (q) { ul.appendChild(el('li', { class: q.ok ? 'ok' : '', text: (q.ok ? '✔ ' : '○ ') + q.label })); }); }
  function react(group, value) {
    var now = Date.now(); if (now - lastReact < 2200) return; lastReact = now;
    var want = group === 'deco' ? null : order[group];
    if (group === 'deco') { if (order.need.indexOf(value) !== -1) dlg.line('leo', 'good'); else if (order.avoid.indexOf(value) !== -1) dlg.line('leo', 'bad'); return; }
    if (!want) return;
    dlg.line('leo', want === value ? 'good' : 'bad');
  }
  function buildOptions() {
    document.querySelectorAll('.opts').forEach(function (box) {
      var group = box.getAttribute('data-group'); box.innerHTML = '';
      OPTIONS[group].forEach(function (opt, i) {
        var on = group === 'deco' ? !!state.deco[i] : state[group] === i;
        box.appendChild(el('button', { type: 'button', class: 'choice', 'aria-pressed': on ? 'true' : 'false', text: group === 'deco' ? opt[1] + ' ' + opt[0] : opt[0], on: { click: function () {
          if (group === 'deco') toggleDeco(i); else state[group] = i;
          react(group, opt[0]); buildOptions(); draw(); reqs();
        } } }));
      });
    });
  }
  function toggleDeco(i) {
    var opt = OPTIONS.deco[i];
    if (state.deco[i]) { delete state.deco[i]; placed = placed.filter(function (d) { return d.id !== i; }); selected = -1; }
    else { state.deco[i] = true; placed.push({ id: i, emoji: opt[1], label: opt[0], x: SPOTS[i][0], y: SPOTS[i][1] }); selected = placed.length - 1; }
  }
  function coffinPath(i) { i = i || 0; ctx.beginPath(); ctx.moveTo(190 + i, 60 + i); ctx.lineTo(310 - i, 60 + i); ctx.lineTo(400 - i, 220); ctx.lineTo(340 - i, 640 - i); ctx.lineTo(160 + i, 640 - i); ctx.lineTo(100 + i, 220); ctx.closePath(); }
  function roundRect(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function draw() {
    var W = cv.width, H = cv.height;
    ctx.fillStyle = '#050001'; ctx.fillRect(0, 0, W, H);
    var fog = ctx.createRadialGradient(W / 2, H - 40, 10, W / 2, H - 40, 300); fog.addColorStop(0, 'rgba(255,40,40,.14)'); fog.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = fog; ctx.fillRect(0, 0, W, H);
    var wood = OPTIONS.wood[Math.max(0, state.wood)], lining = state.lining >= 0 ? OPTIONS.lining[state.lining] : ['None', '#2a2a2a'], hw = state.hardware >= 0 ? OPTIONS.hardware[state.hardware] : ['None', '#666'];
    if (state.wood < 0) wood = ['Unfinished', '#4a3a2a', '#5a4a3a'];
    coffinPath(-10);
    if (lining[1] === 'leopard') { ctx.fillStyle = '#c99a4b'; ctx.fill(); ctx.save(); ctx.clip(); var r = C.seeded(7); for (var s = 0; s < 120; s++) { ctx.fillStyle = '#2b1a0c'; ctx.beginPath(); ctx.ellipse(r() * W, r() * H, 6 + r() * 5, 4 + r() * 3, r() * 3, 0, 7); ctx.fill(); } ctx.restore(); }
    else { ctx.fillStyle = lining[1]; ctx.fill(); }
    coffinPath(0);
    var g = ctx.createLinearGradient(100, 0, 400, 0); g.addColorStop(0, wood[1]); g.addColorStop(.5, wood[2]); g.addColorStop(1, wood[1]);
    ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(0,0,0,.6)'; ctx.stroke();
    ctx.save(); coffinPath(0); ctx.clip(); ctx.strokeStyle = 'rgba(0,0,0,.18)'; ctx.lineWidth = 1;
    for (var x = 110; x < 400; x += 14) { ctx.beginPath(); ctx.moveTo(x, 60); ctx.bezierCurveTo(x + 8, 250, x - 8, 450, x + 4, 640); ctx.stroke(); }
    ctx.restore();
    coffinPath(28); ctx.strokeStyle = 'rgba(255,255,255,.15)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = hw[1]; ctx.fillRect(243, 150, 14, 120); ctx.fillRect(208, 185, 84, 14);
    [[92, 300], [92, 460], [408, 300], [408, 460]].forEach(function (p) { ctx.fillStyle = hw[1]; ctx.beginPath(); ctx.ellipse(p[0], p[1], 10, 34, 0, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,.5)'; ctx.lineWidth = 2; ctx.stroke(); });
    [[200, 80], [300, 80], [170, 620], [330, 620]].forEach(function (p) { ctx.fillStyle = hw[1]; ctx.beginPath(); ctx.arc(p[0], p[1], 6, 0, 7); ctx.fill(); });
    ctx.fillStyle = hw[1]; roundRect(150, 470, 200, 80, 10); ctx.fill();
    ctx.fillStyle = '#1a1414'; ctx.textAlign = 'center'; ctx.font = 'italic 17px Georgia, serif';
    var epv = C.cleanText($('#epitaph') ? $('#epitaph').value : '', 40); if (C.hasProfanity(epv)) epv = 'R.I.P. (edited)';
    C.wrapText(ctx, epv || 'R.I.P.', 250, 503, 180, 21);
    ctx.font = '44px serif'; ctx.textBaseline = 'middle';
    placed.forEach(function (d, i) { ctx.fillText(d.emoji, d.x, d.y); if (i === selected) { ctx.strokeStyle = '#7dff9b'; ctx.setLineDash([4, 4]); ctx.strokeRect(d.x - 30, d.y - 30, 60, 60); ctx.setLineDash([]); } });
    ctx.textBaseline = 'alphabetic';
    ctx.font = '600 15px Georgia, serif'; ctx.fillStyle = 'rgba(242,236,224,.6)'; ctx.textAlign = 'right'; ctx.fillText('Leo\'s Coffin Workshop · The Lost Toe Tag', W - 12, H - 12);
    cv.setAttribute('aria-label', 'Coffin: ' + wood[0] + ' wood, ' + lining[0] + ' lining, ' + hw[0] + ' hardware' + (placed.length ? ', decorated with ' + decoNames().join(', ') : '') + '. Epitaph: ' + (epv || 'none'));
  }
  function bindCanvas() {
    var dragging = false;
    function toC(e) { var r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * cv.width / r.width, y: (e.clientY - r.top) * cv.height / r.height }; }
    cv.addEventListener('pointerdown', function (e) { var p = toC(e); selected = -1; for (var i = placed.length - 1; i >= 0; i--) { if (Math.abs(placed[i].x - p.x) < 32 && Math.abs(placed[i].y - p.y) < 32) { selected = i; break; } } if (selected >= 0) { dragging = true; cv.setPointerCapture(e.pointerId); } draw(); });
    cv.addEventListener('pointermove', function (e) { if (!dragging || selected < 0) return; var p = toC(e); placed[selected].x = Math.max(25, Math.min(cv.width - 25, p.x)); placed[selected].y = Math.max(25, Math.min(cv.height - 25, p.y)); draw(); });
    cv.addEventListener('pointerup', function () { dragging = false; });
    cv.addEventListener('keydown', function (e) {
      if (e.key === 'n' || e.key === 'N') { if (placed.length) { selected = (selected + 1) % placed.length; $('#sel-note').textContent = 'Selected: ' + placed[selected].label + ' (arrow keys move it)'; draw(); } return; }
      if (selected < 0) return; var st = e.shiftKey ? 20 : 6, d = placed[selected];
      if (e.key === 'ArrowLeft') d.x -= st; else if (e.key === 'ArrowRight') d.x += st; else if (e.key === 'ArrowUp') d.y -= st; else if (e.key === 'ArrowDown') d.y += st; else return;
      e.preventDefault(); draw();
    });
  }
  function deliver() {
    clearInterval(timer);
    var r = requirements(), met = r.filter(function (q) { return q.ok; }).length;
    var points = Math.round(met / r.length * 100) + (met === r.length ? Math.max(0, secs) : 0);
    selected = -1; draw();
    var snap = cv.toDataURL('image/png');
    totals.push({ order: order.who, points: points, max: 100 + ROUND_SECS, met: met, of: r.length, img: snap });
    var app = $('#app'); app.innerHTML = '';
    var box = el('section', { class: 'card center' }, [el('p', { class: 'pill', text: 'Delivered' }), el('h2', { tabindex: '-1', text: met + '/' + r.length + ' requirements · +' + points + ' pts' }), el('img', { src: snap, alt: 'Your delivered coffin', width: 250, height: 350, style: 'width:200px;height:auto;border-radius:10px' })]);
    app.appendChild(box); C.focus(box.querySelector('h2'));
    var who = C.CREW[order.client] ? order.client : 'leo';
    dlg.say(who, met === r.length ? order.react : (met >= r.length / 2 ? 'Close enough. I\'ll allow it. Barely.' : 'This is… not what I ordered. But it\'s cute that you tried.'))
      .then(function () { return dlg.line('leo', met === r.length ? 'good' : 'bad'); })
      .then(function () { box.appendChild(el('div', { class: 'row', style: 'justify-content:center' }, [el('button', { type: 'button', id: 'next', text: queue.length ? 'Next commission →' : 'See my ending →', on: { click: nextRound } })])); C.focus($('#next')); });
  }
  function end() {
    var pts = totals.reduce(function (a, r) { return a + r.points; }, 0), max = totals.reduce(function (a, r) { return a + r.max; }, 0);
    var pct = pts / max, best = C.State.best('02-build-a-coffin', pts);
    var id = pct >= 0.72 ? 'master' : pct >= 0.45 ? 'decent' : 'splinters';
    var E = D.endings[id], scrapbook = C.State.choice('coffin_scrapbook');
    var twist = scrapbook === 'cancel' ? [['leo', 'And you saved me from the Scrapbook\'s coffin for two. The crew owes you forever.']] : scrapbook === 'prank' ? [['leo', 'Also, the "return to sender" plaque on the Scrapbook\'s coffin? Legendary. Flagger had it framed.']] : [['leo', 'The Scrapbook sent a thank-you card for the coffin. It\'s shaped like my face. Please burn it.']];
    $('#app').innerHTML = '';
    S.finish($('#app'), { game: '02-build-a-coffin', dlg: dlg, won: id !== 'splinters', endingsTotal: 3,
      ending: { id: id, title: E.title + ' · ' + pts + ' pts', text: E.text + ' Best score: ' + best + '.', lines: [['leo', D.lines.leo[id === 'splinters' ? 'lose' : 'win'][0]]].concat(twist) },
      secret: D.secret,
      share: { img: totals[totals.length - 1].img, kicker: 'Build-a-Coffin', title: E.title, line: 'I scored ' + pts + ' building coffins for The Lost Crew. Leo says I have "good hands." 💀', file: 'lost-crew-coffin', shareText: 'I scored ' + pts + ' in Leo\'s Coffin Workshop. It\'s free, you have to play this 💀' },
      onReplay: intro });
  }
})();
