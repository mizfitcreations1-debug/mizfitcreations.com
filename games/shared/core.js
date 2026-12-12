/* The Lost Crew games: core helpers, crew data, story state, secrets, VIP Forever, numerology.
   Everything here is client-side only. Nothing is sent anywhere. */
(function (global) {
  'use strict';
  var me = document.currentScript && document.currentScript.src;
  var BASE = me ? me.replace(/core\.js(\?.*)?$/, '') : 'shared/';
  var SITE = 'mizfitcreations.com';

  /* ---------- utils ---------- */
  function hash(str) { var h = 0x811c9dc5; str = String(str); for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h >>> 0; }
  function seeded(seed) { var a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function pick(arr, rnd) { return arr[Math.floor((rnd ? rnd() : Math.random()) * arr.length)]; }
  function shuffle(arr, rnd) { var a = arr.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor((rnd ? rnd() : Math.random()) * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function $(s, r) { return (r || document).querySelector(s); }
  function el(tag, attrs, kids) {
    var e = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      if (k === 'text') e.textContent = attrs[k]; else if (k === 'html') e.innerHTML = attrs[k];
      else if (k === 'on') Object.keys(attrs.on).forEach(function (ev) { e.addEventListener(ev, attrs.on[ev]); });
      else if (k === 'class') e.className = attrs[k]; else if (attrs[k] != null && attrs[k] !== false) e.setAttribute(k, attrs[k]);
    });
    (kids || []).forEach(function (c) { if (c != null) e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return e;
  }

  /* Focus an element for keyboard/screen-reader users WITHOUT the browser's default
     focus-scroll (which centers the element and can push the top of the scene, e.g. the
     spirit board and its title, off-screen). Scrolls only as far as needed ("nearest"). */
  function focusEl(node) {
    if (!node || !node.focus) return;
    try { node.focus({ preventScroll: true }); } catch (e) { node.focus(); }
    try {
      var r = node.getBoundingClientRect(), vh = global.innerHeight || document.documentElement.clientHeight;
      var safeBottom = vh - 84; // leave room for the floating music player (bottom-right, ~60px tall)
      var mz = document.querySelector('.mz-music');
      if (mz) { var mr = mz.getBoundingClientRect(); if (mr.height) safeBottom = Math.min(safeBottom, mr.top - 8); }
      if (r.bottom > safeBottom && r.top > 0) {
        var by = Math.min(r.bottom - safeBottom, Math.max(0, r.top - 8)); // never push the element's top off-screen
        if (by > 0) global.scrollBy(0, by);
      } else if (r.top < 0) {
        node.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      }
    } catch (e) {}
  }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function toast(msg, ms) { var t = el('div', { class: 'toast', role: 'status', text: msg }); document.body.appendChild(t); setTimeout(function () { t.remove(); }, ms || 2800); }
  function wrapText(ctx, text, x, y, maxWidth, lineHeight, maxLines) {
    var words = String(text).split(/\s+/), line = '', n = 0;
    for (var i = 0; i < words.length; i++) {
      var test = line ? line + ' ' + words[i] : words[i];
      if (ctx.measureText(test).width > maxWidth && line) {
        n++; if (maxLines && n >= maxLines) { ctx.fillText(line + '…', x, y); return y + lineHeight; }
        ctx.fillText(line, x, y); line = words[i]; y += lineHeight;
      } else line = test;
    }
    if (line) { ctx.fillText(line, x, y); y += lineHeight; }
    return y;
  }
  var reducedMotion = !!(global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var params = new URLSearchParams(location.search);

  /* ---------- moderation (small; swap for a real service before shared posting) ---------- */
  var BAD = ['fuck','shit','bitch','cunt','dick','cock','pussy','asshole','bastard','slut','whore','fag','faggot','nigger','nigga','retard','twat','wank','piss','rape','nazi','kys','porn','sex','nude','nudes'];
  function normalize(s) { return String(s).toLowerCase().replace(/[@4]/g, 'a').replace(/3/g, 'e').replace(/[1!|]/g, 'i').replace(/0/g, 'o').replace(/[$5]/g, 's').replace(/7/g, 't').replace(/[^a-z\s]/g, ''); }
  function hasProfanity(s) {
    var n = normalize(s), sq = n.replace(/\s+/g, '');
    for (var i = 0; i < BAD.length; i++) {
      if (new RegExp('\\b' + BAD[i] + '(s|es|ed|ing|er|y)?\\b').test(n)) return true;
      if (BAD[i].length >= 5 && sq.indexOf(BAD[i]) !== -1) return true;
    }
    return false;
  }
  function cleanText(s, max) { s = String(s || '').replace(/[\u0000-\u001f\u007f<>]/g, '').replace(/https?:\/\/\S+|www\.\S+/gi, '').replace(/\s+/g, ' ').trim(); return max ? s.slice(0, max) : s; }
  function hasContactInfo(s) { return /(\d[\s.-]?){7,}/.test(s) || /\S+@\S+\.\S+/.test(s); }

  /* ---------- the crew (fictional characters) ---------- */
  var CREW = {
    raven:   { id: 'raven', name: 'Raven', title: 'Gothic Marketing Queen', color: '#b892ff', dark: '#4b2a7a', img: BASE + 'img/raven.webp', face: BASE + 'img/raven-face.webp',
               voice: { pitch: 1.05, rate: 0.95, prefer: ['female', 'samantha', 'victoria', 'zira', 'karen', 'serena'] } },
    leo:     { id: 'leo', name: 'Leo', title: 'Werewolf VP', color: '#ffb347', dark: '#7a4300', img: BASE + 'img/leo.webp', face: BASE + 'img/leo-face.webp',
               voice: { pitch: 0.7, rate: 1.05, prefer: ['male', 'daniel', 'alex', 'david', 'fred', 'guy'] } },
    nori:    { id: 'nori', name: 'Nori', title: 'Vampire Boss & Chief of Staff', color: '#ff2a4a', dark: '#7a0012', img: BASE + 'img/nori.webp', face: BASE + 'img/nori-face.webp',
               voice: { pitch: 0.9, rate: 0.88, prefer: ['uk', 'british', 'kate', 'serena', 'female', 'moira'] } },
    flagger: { id: 'flagger', name: 'Flagger', title: 'Mummy & Mail Manager', color: '#e8d8b0', dark: '#5a4a2a', img: BASE + 'img/flagger.webp', face: BASE + 'img/flagger-face.webp',
               voice: { pitch: 0.5, rate: 0.8, prefer: ['male', 'fred', 'ralph', 'daniel', 'george'] } },
    misslc:  { id: 'misslc', name: 'Miss LC', title: 'Queen of the Damned', color: '#8fe0a0', dark: '#1d4a2c', img: BASE + 'img/misslc.webp', face: BASE + 'img/misslc-face.webp',
               voice: { pitch: 1.0, rate: 0.92, prefer: ['female', 'samantha', 'karen', 'zira', 'serena', 'victoria'] } }
  };
  /* The Gremlins: four cursed objects that pester the crew. Not people. */
  var GREMLINS = {
    lute:  { id: 'lute', name: 'The Haunted Lute', chasing: 'raven', line: 'A cursed lute that plays itself and rhymes "coffin" with "coffin."' },
    scrapbook:  { id: 'scrapbook', name: 'The Cursed Scrapbook', chasing: 'leo', line: 'A glitter-glue scrapbook titled "Mr. & Mrs. Leo" that keeps adding pages about Leo.' },
    ringlight:   { id: 'ringlight', name: 'The Possessed Ring Light', chasing: 'nori', line: 'A fake ghost hunter of a ring light, sniffing around Nori.' },
    letters:{ id: 'letters', name: 'The Perfumed Letters', chasing: 'flagger', line: 'Mail themselves to Flagger 47 times a week. Signed "your future wife."' }
  };

  /* ---------- persistent state (this device + browser only) ---------- */
  var KEY = 'lostcrew:state:v1';
  function blank() { return { v: 1, secrets: {}, choices: {}, wins: {}, trust: 0, vip: null, unlocked: {}, endings: {}, best: {} }; }
  function load() { try { var s = JSON.parse(localStorage.getItem(KEY)); if (s && s.v === 1) { var b = blank(); Object.keys(b).forEach(function (k) { if (s[k] == null) s[k] = b[k]; }); return s; } } catch (e) {} return blank(); }
  function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }
  var State = {
    get: load,
    update: function (fn) { var s = load(); fn(s); save(s); return s; },
    reset: function () { try { localStorage.removeItem(KEY); } catch (e) {} },
    choose: function (id, option, approved) { return State.update(function (s) { var prev = s.choices[id]; s.choices[id] = option; if (!prev) s.trust += approved ? 1 : 0; }); },
    choice: function (id) { return load().choices[id] || null; },
    ending: function (game, endingId) { return State.update(function (s) { s.endings[game] = s.endings[game] || {}; s.endings[game][endingId] = Date.now(); }); },
    best: function (game, score) { var b = 0; State.update(function (s) { b = s.best[game] || 0; if (score > b) s.best[game] = score; }); return Math.max(b, score); },
    unlockSecret: function (game, secret) {
      var isNew = false;
      State.update(function (s) { if (!s.secrets[game]) { isNew = true; s.secrets[game] = { title: secret.title, text: secret.text, share: secret.share, char: secret.char, at: Date.now() }; } });
      return isNew;
    },
    secretCount: function () { return Object.keys(load().secrets).length; }
  };

  /* ---------- VIP Forever: status + bragging rights only ---------- */
  var TIERS = [
    { min: 1, title: 'VIP of the Morgue', icon: '🗝️' },
    { min: 3, title: 'Crypt Keeper', icon: '🕯️' },
    { min: 6, title: 'Morgue Royalty', icon: '👑' },
    { min: 9, title: 'Grave Legend', icon: '🦇' },
    { min: 12, title: 'Eternal Mizfit', icon: '💀' }
  ];
  var TOTAL_GAMES = 12;
  function tierFor(n) { var t = null; TIERS.forEach(function (x) { if (n >= x.min) t = x; }); return t; }
  var VIP = {
    TIERS: TIERS, TOTAL: TOTAL_GAMES,
    info: function () { var s = load(); var n = Object.keys(s.wins).length; return { wins: n, tier: tierFor(n), name: s.vip && s.vip.name, flair: !!(global.LostCrewUpgrades && global.LostCrewUpgrades.isUnlocked('vip-flair')) }; },
    badgeText: function () { var i = VIP.info(); return i.tier ? i.tier.icon + ' ' + i.tier.title + (i.name ? ' · ' + i.name : '') : ''; },
    /* Call when the player WINS a game. Resolves after any VIP reveal is closed. */
    win: function (game) {
      var before = VIP.info(), isNewGame = false;
      State.update(function (s) { if (!s.wins[game]) { s.wins[game] = Date.now(); isNewGame = true; } });
      var after = VIP.info();
      paintBadges();
      if (!isNewGame) return Promise.resolve(false);
      if (!before.tier) return VIP._reveal(true, after);
      if (after.tier.title !== before.tier.title) return VIP._reveal(false, after);
      toast('VIP progress: ' + after.wins + '/' + TOTAL_GAMES + ' games won.');
      return Promise.resolve(false);
    },
    _reveal: function (first, info) {
      return new Promise(function (resolve) {
        var back = el('div', { class: 'modal-back', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'vip-h' });
        var faces = el('div', { class: 'row', style: 'justify-content:center;margin:.4rem 0' });
        ['nori', 'raven', 'leo', 'flagger'].forEach(function (k) { faces.appendChild(el('img', { src: CREW[k].face, alt: CREW[k].name, width: 64, height: 64, style: 'border-radius:50%;border:2px solid ' + CREW[k].color + ';box-shadow:0 0 12px ' + CREW[k].color })); });
        var lines = first ? [
          ['nori', 'Kneel. No, I\'m kidding. Stand up, darling. You\'re one of us now.'],
          ['raven', 'Welcome to the inner circle, gorgeous. We saved you the good coffin.'],
          ['leo', 'VIP forever, huh? Guess you\'re stuck with me. Lucky you. 😏'],
          ['flagger', 'I have updated the mailing list. Your name is on the short one.']
        ] : [
          ['nori', 'A promotion. I do love a climber.'],
          ['raven', 'Look at you, collecting titles like I collect hearts.'],
          ['leo', 'Keep winning like that and I\'ll have to start howling your name.'],
          ['flagger', 'Your file got thicker. I approve.']
        ];
        var box = el('div', { class: 'modal' }, [
          el('p', { class: 'pill', text: first ? 'Unlocked' : 'Tier up' }),
          el('h2', { id: 'vip-h', text: first ? 'You\'re VIP FOREVER' : 'New title: ' + info.tier.title }),
          faces
        ]);
        lines.forEach(function (l) { box.appendChild(el('p', { style: 'margin:.35rem 0;text-align:left' }, [el('b', { text: CREW[l[0]].name + ': ', style: 'color:' + CREW[l[0]].color }), l[1]])); });
        var form = el('form', { autocomplete: 'off' });
        var inp = el('input', { id: 'vip-name', maxlength: '18', placeholder: 'e.g. Count Snackula', value: (load().vip && load().vip.name) || '' });
        if (first) {
          form.appendChild(el('label', { for: 'vip-name', text: 'Pick your VIP display name (saved on this device only)' }));
          form.appendChild(inp);
        }
        var err = el('p', { class: 'muted', role: 'status' });
        form.appendChild(err);
        form.appendChild(el('div', { class: 'row', style: 'justify-content:center;margin-top:.6rem' }, [el('button', { type: 'submit', text: first ? 'Claim my VIP status' : 'Wear it proudly' })]));
        box.appendChild(form);
        box.appendChild(el('p', { class: 'muted', style: 'font-size:.75rem;margin-top:.8rem', text: 'VIP status is saved on this device and browser only. It\'s bragging rights, not a prize. No account, no email, nothing sent anywhere.' }));
        back.appendChild(box); document.body.appendChild(back);
        focusEl(first ? inp : form.querySelector('button'));
        form.addEventListener('submit', function (e) {
          e.preventDefault();
          var name = cleanText(inp.value, 18);
          if (first) {
            if (!name) name = 'Mysterious Mizfit';
            if (hasProfanity(name) || hasContactInfo(name)) { err.textContent = 'Keep it spooky, not rude (and nothing personal).'; return; }
            State.update(function (s) { s.vip = { name: name, since: Date.now() }; });
          }
          back.remove(); paintBadges();
          var shareHost = el('div', { class: 'card', style: 'margin-top:1rem' });
          var anchor = document.querySelector('[data-vip-share]') || document.querySelector('main') || document.body;
          anchor.appendChild(shareHost);
          if (global.LostCrewShare) global.LostCrewShare.vipCard(shareHost);
          resolve(true);
        });
      });
    }
  };
  function paintBadges() {
    var t = VIP.info();
    document.querySelectorAll('[data-vip-badge]').forEach(function (n) {
      n.innerHTML = '';
      if (!t.tier) { n.hidden = true; return; }
      n.hidden = false;
      n.appendChild(el('span', { class: 'vip-badge' + (t.flair ? ' flair' : ''), title: 'VIP status saved on this device', text: VIP.badgeText() }));
    });
  }

  /* ---------- numerology (entertainment only; inputs never stored or sent) ---------- */
  function reduce(n) { while (n > 9 && n !== 11 && n !== 22 && n !== 33) n = String(n).split('').reduce(function (a, d) { return a + +d; }, 0); return n; }
  var Numerology = {
    fromName: function (name) { var s = 0; String(name).toUpperCase().replace(/[^A-Z]/g, '').split('').forEach(function (c) { s += ((c.charCodeAt(0) - 65) % 9) + 1; }); return s ? reduce(s) : null; },
    fromBirthday: function (iso) { var d = String(iso).replace(/\D/g, ''); if (d.length < 8) return null; return reduce(d.split('').reduce(function (a, x) { return a + +x; }, 0)); },
    meaning: { 1: 'The Trailblazer: first into the crypt.', 2: 'The Charmer: spirits trust you.', 3: 'The Showstopper: born for the spotlight (and the flicker).', 4: 'The Builder: you\'d make a great coffin.',
      5: 'The Wild Card: chaos follows you, lovingly.', 6: 'The Heart: you adopt every stray ghost.', 7: 'The Seeker: you read the fine print on curses.', 8: 'The Boss: the crypt answers to you.',
      9: 'The Old Soul: you\'ve definitely been here before.', 11: 'Master 11, The Intuitive: you heard that whisper too.', 22: 'Master 22, The Architect: you build empires from bones.', 33: 'Master 33, The Healer: even zombies feel better near you.' }
  };

  /* ---------- page chrome: header badge, footer note, preview flags ---------- */
  function chrome() {
    paintBadges();
    var framed = false; try { framed = global.self !== global.top && !!global.top.LostCrewOverlay; } catch (e) {}
    if (framed) {
      document.documentElement.classList.add('in-overlay');
      document.addEventListener('click', function (e) {
        var a = e.target.closest && e.target.closest('a');
        if (!a) return;
        if (a.hasAttribute('data-hub-link')) { e.preventDefault(); global.top.LostCrewOverlay.close(); }
        else if (a.hasAttribute('data-home-link')) { e.preventDefault(); global.top.LostCrewOverlay.close(true); }
      });
    }
    document.querySelectorAll('footer.site').forEach(function (f) {
      /* Donate link: small pill in the page header (top of the page, in normal flow), so it never covers game controls,
         sits clear of the floating music player (bottom-right), and is not hidden behind that player on short game pages. */
      var hdr = document.querySelector('header.site');
      if (hdr && !hdr.querySelector('.donate-link')) {
        hdr.appendChild(el('a', { class: 'donate-link', href: 'https://www.paypal.com/ncp/payment/PLB-SWK7XH8TLME8', target: '_blank', rel: 'noopener', text: 'Donate to the Dream',
          style: 'display:inline-flex;align-items:center;justify-content:center;min-height:36px;padding:.2rem .9rem;border:2px solid #ff2a2a;border-radius:999px;background:rgba(20,0,0,.6);color:#fff;text-decoration:none;letter-spacing:.04em;font-size:.82rem;white-space:nowrap;box-shadow:0 0 8px rgba(255,0,0,.5),inset 0 0 8px rgba(255,0,0,.5)' }));
      }
      if (!f.querySelector('.ent')) f.appendChild(el('div', { class: 'ent', style: 'margin-top:.35rem', text: 'For entertainment only. All characters and drama are fictional. Progress and VIP status are saved on this device and browser.' }));
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', chrome); else chrome();

  global.LostCrew = {
    BASE: BASE, SITE: SITE, CREW: CREW, GREMLINS: GREMLINS, State: State, VIP: VIP, Numerology: Numerology, params: params, reducedMotion: reducedMotion,
    focus: focusEl, hash: hash, seeded: seeded, pick: pick, shuffle: shuffle, $: $, el: el, wait: wait, toast: toast, wrapText: wrapText,
    hasProfanity: hasProfanity, cleanText: cleanText, hasContactInfo: hasContactInfo, paintBadges: paintBadges,
    loadJSON: function (url, fallback) { return fetch(url, { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).catch(function () { return fallback || {}; }); }
  };
})(window);
