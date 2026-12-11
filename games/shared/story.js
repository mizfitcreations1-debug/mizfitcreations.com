/* Story helpers: branching choices, crew callbacks across games, endings, secrets ("tea"), share + replay. */
(function (global) {
  'use strict';
  var C = global.LostCrew, el = C.el;

  /* choice(host, dlg, {id, prompt, options:[{value,label,approve,react:[[char,text]]}]}) -> Promise<option> */
  function choice(host, dlg, cfg) {
    return new Promise(function (resolve) {
      var box = el('div', { class: 'card choice-box', role: 'group', 'aria-label': cfg.prompt, style: 'margin:.8rem 0' });
      box.appendChild(el('p', { class: 'pill', text: cfg.kicker || 'Your call' }));
      box.appendChild(el('h3', { text: cfg.prompt }));
      var grid = el('div', { class: 'choice-grid' });
      cfg.options.forEach(function (o) {
        grid.appendChild(el('button', { type: 'button', class: 'choice', text: o.label, on: { click: function () {
          grid.querySelectorAll('button').forEach(function (b) { b.disabled = true; });
          if (cfg.id) C.State.choose(cfg.id, o.value, !!o.approve);
          box.remove();
          (dlg ? dlg.seq(o.react || []) : Promise.resolve()).then(function () { resolve(o); });
        } } }));
      });
      box.appendChild(grid); host.appendChild(box);
      var first = grid.querySelector('button'); if (first) C.focus(first);
    });
  }

  /* Cross-game callbacks: lines that react to choices made in OTHER games. */
  var CALLBACKS = [
    { id: 'seance_scrapbook', value: 'let_in', char: 'leo', text: 'You let the Cursed Scrapbook into the séance. I\'m still finding glitter in my fur. I forgive you. Barely. 😏' },
    { id: 'seance_scrapbook', value: 'lock', char: 'nori', text: 'You locked the Scrapbook out of the séance. I\'ve had your portrait hung in the hall of favorites.' },
    { id: 'autopsy_ringlight', value: 'expose', char: 'nori', text: 'Still thinking about how you exposed the Possessed Ring Light. The stream. The silence. Delicious.' },
    { id: 'autopsy_ringlight', value: 'rope', char: 'leo', text: 'You let the ring light trip over its own cable. Chef\'s kiss, {name}.' },
    { id: 'mail_letters', value: 'return', char: 'flagger', text: 'The Perfumed Letters keep coming back stamped RETURN TO SENDER. Thanks to you. I am… almost smiling.' },
    { id: 'mail_letters', value: 'read', char: 'raven', text: 'We read the love letter out loud because of you. I laughed so hard my corset filed a complaint.' },
    { id: 'ghost_lute', value: 'scare', char: 'raven', text: 'The Haunted Lute hasn\'t been back since your ghost haunted it. My DMs have never been so peaceful.' },
    { id: 'ghost_lute', value: 'sonnet', char: 'raven', text: 'The lute\'s still playing sonnets about your ghost instead of me. Honestly? Best gift ever.' },
    { id: 'coffin_scrapbook', value: 'cancel', char: 'leo', text: 'You cancelled the Scrapbook\'s "coffin for two." I owe you a howl. A big one.' },
    { id: 'escape_scrapbook', value: 'revoke', char: 'flagger', text: 'The Scrapbook\'s guest pass: revoked. Filed under "never." Your doing. Good.' },
    { id: 'guest_ban', value: 'lute', char: 'nori', text: 'Banning the Lute from the graveyard first? Inspired. The headstones thank you.' },
    { id: 'quiz_lute', value: 'no', char: 'raven', text: 'You kept the Haunted Lute out of the crew quiz. Closed casket, baby. 🖤' }
  ];
  function callback(dlg, gameChoiceIds) {
    var s = C.State.get();
    var hits = CALLBACKS.filter(function (c) { return s.choices[c.id] === c.value && (gameChoiceIds || []).indexOf(c.id) === -1; });
    if (!hits.length || !dlg) return Promise.resolve(false);
    var hit = C.pick(hits);
    return dlg.say(hit.char, hit.text).then(function () { return true; });
  }

  /* finish(host, {game, dlg, ending:{id,title,text,lines,char}, endingsTotal, secret, won, share:{...}, onReplay}) */
  function finish(host, o) {
    var dlg = o.dlg, e = o.ending;
    C.State.ending(o.game, e.id);
    var found = Object.keys(C.State.get().endings[o.game] || {}).length;
    var box = el('section', { class: 'card finish', 'aria-labelledby': 'end-h', 'data-vip-share': '1', style: 'margin-top:1rem' });
    host.appendChild(box);
    box.appendChild(el('p', { class: 'pill', text: 'Ending ' + found + '/' + (o.endingsTotal || 3) + ' found' }));
    var h = el('h2', { id: 'end-h', tabindex: '-1', text: e.title });
    box.appendChild(h);
    box.appendChild(el('p', { text: e.text }));
    C.focus(h);
    var p = dlg ? dlg.seq(e.lines || []) : Promise.resolve();
    return p.then(function () {
      if (o.share) return global.LostCrewShare.panel(box, o.share);
    }).then(function () {
      if (o.secret) {
        var isNew = C.State.unlockSecret(o.game, o.secret);
        var n = C.State.secretCount();
        var tea = el('div', { class: 'card', style: 'margin-top:1rem;border-color:#e8c26a' });
        tea.appendChild(el('p', { class: 'pill', text: '🫖 ' + (isNew ? 'Tea unlocked' : 'Tea (already spilled)') + ' · Secrets ' + n + '/' + C.VIP.TOTAL }));
        tea.appendChild(el('h3', { text: o.secret.title }));
        tea.appendChild(el('p', { text: o.secret.text }));
        if (o.secret.cliff) tea.appendChild(el('p', { class: 'neon', text: o.secret.cliff }));
        box.appendChild(tea);
        return global.LostCrewShare.panel(tea, { img: C.CREW[o.secret.char || 'raven'].img, kicker: 'Secret ' + n + '/' + C.VIP.TOTAL, title: o.secret.title, line: o.secret.share, file: o.game + '-secret', shareText: o.secret.share + ' It\'s free, you have to play this' });
      }
    }).then(function () {
      return o.won ? C.VIP.win(o.game) : false;
    }).then(function () {
      var again = el('div', { class: 'again' }, [
        el('p', { class: 'cta', text: found < (o.endingsTotal || 3) ? 'Play again for a different ending. ' + ((o.endingsTotal || 3) - found) + ' still hidden… 👀' : 'You found every ending. Show off a little. 💀' }),
        el('div', { class: 'row', style: 'justify-content:center' }, [
          el('button', { type: 'button', text: '↻ Play again', on: { click: function () { if (o.onReplay) o.onReplay(); else location.reload(); } } }),
          el('a', { class: 'btn ghost', href: '../', 'data-hub-link': '1', text: 'More games' })
        ])
      ]);
      box.appendChild(again);
      if (global.LostCrewUpgrades) global.LostCrewUpgrades.slot(box, o.game);
      return box;
    });
  }
  global.LostCrewStory = { choice: choice, callback: callback, finish: finish, CALLBACKS: CALLBACKS };
})(window);
