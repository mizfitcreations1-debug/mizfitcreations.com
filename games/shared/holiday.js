/* =====================================================================
   The Lost Toe Tag by Mizfit Creationz: seasonal "Happy Holidays" touch.
   ONE config spot: HOLIDAY below (season window, copy, particles).

   Season: Dec 1 through Jan 6 (visitor's local date), every year.
   Preview override: ?holiday=on forces it on, ?holiday=off forces it off.
   The override is remembered for the browser tab (sessionStorage) so it
   carries into games opened in the overlay.

   - Pages with <div data-holiday-banner> get the dismissible banner
     (data-holiday-banner="hub" also adds Nori's crew greeting).
   - Pages with <body data-holiday-particles> get slow bone-white ash/snow
     (off for prefers-reduced-motion and on low-power / data-saver devices).
   - Games: seasonal dialogue lines are added to dialogue.json in memory
     when the season is on (no game files or game logic changed).
   Nothing is sent anywhere. Dismissal is saved in localStorage only.
   ===================================================================== */
(function (global) {
  'use strict';

  var HOLIDAY = {
    enabled: true,                       // master switch
    start: { month: 12, day: 1 },        // Dec 1
    end:   { month: 1,  day: 6 },        // Jan 6 (next year)
    particles: true,
    particleCount: 34,                   // desktop; halved on small screens

    banner: {
      title: 'Happy Holidays from The Lost Crew',
      sub: '“Santa left early. The elf did not.” ~ Raven, Leo, Nori, Flagger & Miss LC, Queen of the Damned',
      crew: null
    },

    /* Seasonal lines added to each game's dialogue pools while the season is on.
       Key = game folder name. */
    dialogue: {
      '08-spirit-board-oracle': [
        ['nori', 'intro', '’Tis the season, darling. The board has tinsel on it. I did not approve this.'],
        ['nori', 'yes', 'The spirits say YES. They also say Leo left early. The tinsel did not.'],
        ['nori', 'idle', 'The candles are lit, the holly is wilting, and the spirits are humming carols. Off-key.']
      ],
      '03-name-your-ghost': [
        ['raven', 'idle', 'Happy holidays, gorgeous. My ghost asked Flagger for a body. Flagger said he is still using his.']
      ],
      '10-graveyard-guest-book': [
        ['raven', 'idle', 'Holiday rule for the guest book: no glitter, no caroling, and absolutely no tinsel. Leo ate the last of it.']
      ]
    }
  };

  var DISMISS_PREFIX = 'lostcrew:holiday:dismissed:';
  var OVERRIDE_KEY = 'lostcrew:holiday:override';
  var doc = global.document;

  /* ---------- season check ---------- */
  function readOverride() {
    var v = null;
    try { v = new URLSearchParams(location.search).get('holiday'); } catch (e) {}
    if (v === 'on' || v === 'off') { try { sessionStorage.setItem(OVERRIDE_KEY, v); } catch (e) {} return v; }
    try { v = sessionStorage.getItem(OVERRIDE_KEY); } catch (e) { v = null; }
    return (v === 'on' || v === 'off') ? v : null;
  }
  function md(d) { return (d.getMonth() + 1) * 100 + d.getDate(); }
  function inSeason(now) {
    var n = md(now), s = HOLIDAY.start.month * 100 + HOLIDAY.start.day, e = HOLIDAY.end.month * 100 + HOLIDAY.end.day;
    return s <= e ? (n >= s && n <= e) : (n >= s || n <= e); // window may cross New Year
  }
  function seasonId(now) { // e.g. "2026" for Dec 2026 – Jan 2027
    var y = now.getFullYear();
    return String((now.getMonth() + 1) < HOLIDAY.start.month ? y - 1 : y);
  }
  function isActive(now) {
    if (!HOLIDAY.enabled) return false;
    now = now || new Date();
    var o = readOverride();
    if (o === 'on') return true;
    if (o === 'off') return false;
    return inSeason(now);
  }
  var ACTIVE = isActive();

  global.LostCrewHoliday = { config: HOLIDAY, isActive: isActive, inSeason: inSeason, seasonId: seasonId };

  /* ---------- seasonal dialogue (games) ---------- */
  var C = global.LostCrew;
  if (ACTIVE && C && typeof C.loadJSON === 'function' && !C.loadJSON.__holiday) {
    var orig = C.loadJSON;
    var wrapped = function (url, fallback) {
      var p = orig.call(C, url, fallback);
      // dialogue.json is loaded relative to the game folder, so find the folder from the page URL
      var m = /\/([^\/]+)\/(?:index\.html)?$/.exec(location.pathname);
      var add = /(^|\/)dialogue\.json(?:[?#].*)?$/.test(String(url)) && m && HOLIDAY.dialogue[m[1]];
      if (!add) return p;
      return p.then(function (d) {
        try {
          if (d && d.lines) add.forEach(function (a) {
            var who = d.lines[a[0]] = d.lines[a[0]] || {};
            var pool = who[a[1]] = who[a[1]] || [];
            if (pool.indexOf(a[2]) === -1) pool.push(a[2]);
          });
        } catch (e) {}
        return d;
      });
    };
    wrapped.__holiday = true;
    C.loadJSON = wrapped;
  }

  /* ---------- visuals (banner + particles) ---------- */
  var ACCENT = '<svg class="lch-accent" viewBox="0 0 64 64" aria-hidden="true" focusable="false">' +
    '<path d="M20 40C8 36 6 22 16 20c4-6 14-4 14 4 8-6 18-2 16 6 8 4 4 14-6 12" fill="#5a0a10" stroke="#c4001a" stroke-width="1.6" stroke-linejoin="round"/>' +
    '<path d="M12 48l10-8" stroke="#8e0009" stroke-width="2.4" stroke-linecap="round"/>' +
    '<circle cx="14" cy="30" r="3.2" fill="#ff2a4a"/><circle cx="22" cy="24" r="3.2" fill="#ff2a4a"/><circle cx="19" cy="34" r="3" fill="#c4001a"/>' +
    '<path d="M30 30c0-8 6-13 13-13s13 5 13 13c0 5-2 8-4 10v5c0 2-2 3-4 3H38c-2 0-4-1-4-3v-5c-2-2-4-5-4-10z" fill="#f2ece0" stroke="#2a0003" stroke-width="1.4"/>' +
    '<ellipse cx="38" cy="32" rx="3.6" ry="4.2" fill="#120002"/><ellipse cx="48" cy="32" rx="3.6" ry="4.2" fill="#120002"/>' +
    '<path d="M43 37l-1.6 3.4h3.2z" fill="#120002"/><path d="M38 44v4M41 44v4M44 44v4M47 44v4" stroke="#2a0003" stroke-width="1.2"/>' +
    '</svg>';

  function css() {
    if (doc.getElementById('lch-css')) return;
    var s = doc.createElement('style'); s.id = 'lch-css';
    s.textContent =
      '.lch-banner{position:relative;z-index:2;display:flex;align-items:center;gap:.7rem;max-width:760px;margin:0 auto 18px;padding:.55rem .6rem .55rem .8rem;text-align:left;' +
        'color:#f2ece0;font-family:"Special Elite","Courier New",monospace;background:linear-gradient(180deg,rgba(60,0,6,.92),rgba(14,0,2,.94));' +
        'border:1px solid rgba(255,42,74,.75);border-radius:10px;box-shadow:0 0 14px rgba(196,0,26,.35),inset 0 0 0 3px rgba(0,0,0,.55),inset 0 0 0 4px rgba(242,236,224,.18)}' +
      '.lch-accent{flex:0 0 auto;width:46px;height:46px;filter:drop-shadow(0 0 6px rgba(255,42,74,.45))}' +
      '.lch-text{flex:1 1 auto;min-width:0}' +
      '.lch-title{margin:0;font-family:"Pirata One",Georgia,serif;font-size:clamp(1.25rem,2.4vw,1.7rem);line-height:1.1;color:#fff;letter-spacing:.02em;text-shadow:0 0 8px rgba(255,42,74,.7)}' +
      '.lch-candle{display:inline-block;margin-left:.35em;font-size:.85em}' +
      '.lch-sub{margin:.15rem 0 0;font-size:clamp(.85rem,1.4vw,1rem);color:#f2ece0;font-style:italic}' +
      '.lch-crew{margin:.3rem 0 0;font-size:clamp(.82rem,1.3vw,.95rem);color:#cdbfb0}' +
      '.lch-crew b{color:#ff2a4a;font-weight:400;letter-spacing:.04em}' +
      '.lch-close{flex:0 0 auto;align-self:flex-start;width:36px;height:36px;border-radius:50%;border:1px solid rgba(242,236,224,.45);background:rgba(0,0,0,.45);color:#f2ece0;font:1.1rem/1 "Special Elite",monospace;cursor:pointer}' +
      '.lch-close:hover{border-color:#ff2a4a;color:#fff;box-shadow:0 0 10px rgba(255,42,74,.6)}' +
      '.lch-close:focus-visible{outline:3px solid #fff;outline-offset:2px}' +
      '.lch-snow{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:1}' +
      '@media (max-width:480px){.lch-banner{gap:.5rem;padding:.5rem .45rem .5rem .6rem;margin-bottom:12px}.lch-accent{width:38px;height:38px}}';
    doc.head.appendChild(s);
  }

  function dismissed(id) { try { return localStorage.getItem(DISMISS_PREFIX + id) === '1'; } catch (e) { return false; } }

  function banner(slot) {
    var id = seasonId(new Date());
    if (dismissed(id)) return;
    var B = HOLIDAY.banner;
    var box = doc.createElement('aside');
    box.className = 'lch-banner';
    box.setAttribute('role', 'region');
    box.setAttribute('aria-label', 'Holiday greeting');
    box.innerHTML = ACCENT +
      '<div class="lch-text"><p class="lch-title"></p><p class="lch-sub"></p></div>' +
      '<button type="button" class="lch-close" aria-label="Dismiss holiday greeting">&#10005;</button>';
    box.querySelector('.lch-title').textContent = B.title;
    var c = doc.createElement('span'); c.className = 'lch-candle'; c.setAttribute('aria-hidden', 'true'); c.textContent = '🕯️';
    box.querySelector('.lch-title').appendChild(c);
    box.querySelector('.lch-sub').textContent = B.sub;
    if (slot.getAttribute('data-holiday-banner') === 'hub' && B.crew) {
      var p = doc.createElement('p'); p.className = 'lch-crew';
      var b = doc.createElement('b'); b.textContent = B.crew.who + ': ';
      p.appendChild(b); p.appendChild(doc.createTextNode('“' + B.crew.text + '”'));
      box.querySelector('.lch-text').appendChild(p);
    }
    box.querySelector('.lch-close').addEventListener('click', function () {
      try { localStorage.setItem(DISMISS_PREFIX + id, '1'); } catch (e) {}
      box.remove();
      // keep keyboard focus somewhere sensible
      var f = doc.querySelector('main h1, h1'); if (f) { if (!f.hasAttribute('tabindex')) f.setAttribute('tabindex', '-1'); try { f.focus({ preventScroll: true }); } catch (e) {} }
    });
    slot.appendChild(box);
  }

  function reducedMotion() { return !!(global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches); }
  function lowPower() {
    try {
      if (navigator.connection && navigator.connection.saveData) return true;
      if (navigator.deviceMemory && navigator.deviceMemory <= 2) return true;
      if (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2) return true;
    } catch (e) {}
    return false;
  }

  function snow() {
    if (doc.querySelector('.lch-snow')) return;
    var cv = doc.createElement('canvas');
    cv.className = 'lch-snow'; cv.setAttribute('aria-hidden', 'true');
    doc.body.appendChild(cv);
    var ctx = cv.getContext('2d'); if (!ctx) { cv.remove(); return; }
    var W = 0, H = 0, dpr = Math.min(global.devicePixelRatio || 1, 2), flakes = [], raf = 0, last = 0;
    function resize() {
      W = global.innerWidth; H = global.innerHeight;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function make(anywhere) {
      return { x: Math.random() * W, y: anywhere ? Math.random() * H : -6, r: 0.8 + Math.random() * 1.8,
               vy: 12 + Math.random() * 22, sway: 6 + Math.random() * 14, ph: Math.random() * 6.28, a: 0.25 + Math.random() * 0.45 };
    }
    function start() {
      resize();
      var n = W < 600 ? Math.round(HOLIDAY.particleCount / 2) : HOLIDAY.particleCount;
      flakes = []; for (var i = 0; i < n; i++) flakes.push(make(true));
      last = 0; raf = global.requestAnimationFrame(step);
    }
    function step(t) {
      raf = 0;
      var dt = last ? Math.min((t - last) / 1000, 0.05) : 0.016; last = t;
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < flakes.length; i++) {
        var f = flakes[i];
        f.y += f.vy * dt; f.ph += dt * 0.8;
        var x = f.x + Math.sin(f.ph) * f.sway;
        if (f.y > H + 6) { flakes[i] = make(false); continue; }
        ctx.globalAlpha = f.a; ctx.fillStyle = '#f2ece0';
        ctx.beginPath(); ctx.arc(x, f.y, f.r, 0, 6.2832); ctx.fill();
      }
      ctx.globalAlpha = 1;
      raf = global.requestAnimationFrame(step);
    }
    function stop() { if (raf) global.cancelAnimationFrame(raf); raf = 0; ctx.clearRect(0, 0, W, H); }
    global.addEventListener('resize', resize);
    doc.addEventListener('visibilitychange', function () { if (doc.hidden) stop(); else if (!raf && !reducedMotion()) { last = 0; raf = global.requestAnimationFrame(step); } });
    if (global.matchMedia) {
      var mq = global.matchMedia('(prefers-reduced-motion: reduce)');
      var onMq = function () { if (mq.matches) { stop(); cv.style.display = 'none'; } else { cv.style.display = ''; if (!raf) { last = 0; raf = global.requestAnimationFrame(step); } } };
      if (mq.addEventListener) mq.addEventListener('change', onMq); else if (mq.addListener) mq.addListener(onMq);
    }
    start();
  }

  function init() {
    if (!ACTIVE) return;
    var slot = doc.querySelector('[data-holiday-banner]');
    var wantSnow = HOLIDAY.particles && doc.body && doc.body.hasAttribute('data-holiday-particles');
    if (slot || wantSnow) css();
    if (slot) banner(slot);
    if (wantSnow && !reducedMotion() && !lowPower()) snow();
    if (doc.documentElement) doc.documentElement.setAttribute('data-holiday', 'on');
  }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init); else init();
})(window);
