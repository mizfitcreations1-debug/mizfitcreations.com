/* Mizfit music player: ORIGINAL heavy metal soundtrack. Every track is an original riff written for Mizfit Creationz,
   performed only by distorted electric guitar, electric bass and a metal drum kit (rendered from our own MIDI with the
   FluidR3_GM soundfont, then run through a tube-amp and speaker-cab style processing chain). No keyboards, synths,
   chimes or pads. Loops seamlessly. Off by default; never autoplays. */
(function (global) {
  'use strict';
  if (global.__mzMusic) return; global.__mzMusic = true;
  var KEY = 'lostcrew:music';
  // Inside the games overlay iframe, the parent page's player keeps playing; don't render a second one.
  try { if (global.self !== global.top && global.top.__mzMusic) return; } catch (e) { /* cross-origin: continue */ }
  // Locate this script so audio paths work from the homepage and from every /games/<game>/ page.
  var BASE = 'games/shared/';
  try { var cs = document.currentScript; if (cs && cs.src) BASE = cs.src.replace(/[?#].*$/, '').replace(/[^\/]*$/, ''); } catch (e) {}

  var TRACKS = [
    { name: 'Morgue Lullaby', mood: 'bouncy, eerie nu-metal groove with clanky slap bass and drop-tuned chugs', file: 'morgue-lullaby.mp3' },
    { name: 'Velvet Coffin Waltz', mood: 'crushing Pantera-style groove-metal stomp in a lurching 3/4', file: 'velvet-coffin-waltz.mp3' },
    { name: 'Fog Over the Bog', mood: 'relentless Slipknot-style assault with blast beats and double-kick', file: 'fog-over-the-bog.mp3' },
    { name: 'Candlelit Specimens', mood: 'eerie nu-metal bounce with tritone riffs and slappy low bass', file: 'candlelit-specimens.mp3' },
    { name: 'Midnight Mailroom', mood: 'Flagger\'s late shift: driving Slipknot-style chugs and double-kick', file: 'midnight-mailroom.mp3' },
    { name: 'Spirit Board Static', mood: 'slow, crushing Pantera-style half-time breakdown with pinch-harmonic squeals', file: 'spirit-board-static.mp3' }
  ];
  function load() { try { var s = JSON.parse(localStorage.getItem(KEY)); if (s) return s; } catch (e) {} return { on: false, track: 0, vol: 0.5 }; }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  var st = load();
  var audio = null, playing = false, loaded = -1, fadeTimer = null, token = 0;

  function idx() { return ((st.track % TRACKS.length) + TRACKS.length) % TRACKS.length; }
  function setVol() { if (audio) { try { audio.volume = Math.max(0, Math.min(1, +st.vol || 0)); } catch (e) {} } }
  function getAudio() {
    if (audio || !global.Audio) return audio;
    audio = new global.Audio(); audio.loop = true; audio.preload = 'none'; setVol();
    audio.addEventListener('error', function () { // file missing or undecodable: stop cleanly, never throw
      playing = false; loaded = -1; clearInterval(fadeTimer); paint();
    });
    return audio;
  }
  function fadeTo(target, ms, done) {
    clearInterval(fadeTimer);
    if (!audio) { if (done) done(); return; }
    var from = audio.volume, steps = Math.max(1, Math.round(ms / 40)), k = 0;
    fadeTimer = setInterval(function () {
      k++; var v = from + (target - from) * (k / steps);
      try { audio.volume = Math.max(0, Math.min(1, v)); } catch (e) {}
      if (k >= steps) { clearInterval(fadeTimer); if (done) done(); }
    }, 40);
  }
  function start() {
    var a = getAudio(); if (!a) return false;
    var i = idx(), my = ++token;
    clearInterval(fadeTimer);
    if (loaded !== i) { try { a.pause(); } catch (e) {} a.src = BASE + 'audio/' + TRACKS[i].file; try { a.load(); } catch (e) {} loaded = i; try { a.currentTime = 0; } catch (e) {} }
    try { a.volume = 0; } catch (e) {}
    var p;
    try { p = a.play(); } catch (e) { loaded = -1; return false; }
    playing = true;
    if (p && p.then) p.then(function () { if (my === token && playing) fadeTo(+st.vol || 0, 600); },
                            function () { if (my === token) { playing = false; paint(); } });
    else fadeTo(+st.vol || 0, 600);
    return true;
  }
  function stop() {
    token++;
    playing = false;
    if (!audio) return;
    var a = audio;
    fadeTo(0, 400, function () { if (!playing) { try { a.pause(); } catch (e) {} setVol(); } });
  }

  /* ---------- widget ---------- */
  var w, btn, nx, trk, vol;
  function paint() {
    try { document.dispatchEvent(new CustomEvent('lostcrew:music')); } catch (e) {}
    if (!w) return;
    btn.textContent = playing ? '⏸' : '▶';
    btn.setAttribute('aria-label', playing ? 'Pause music' : (st.on ? 'Resume music' : 'Play music'));
    trk.textContent = (playing ? '♫ ' : (st.on ? 'Tap ▶ to resume: ' : 'Music: ')) + TRACKS[st.track % TRACKS.length].name;
  }
  function build() {
    if (!global.Audio) return;
    if (!document.getElementById('mz-music-css')) { var sty = document.createElement('style'); sty.id = 'mz-music-css'; sty.textContent = '/* ---------- Music widget ---------- */ .mz-music{position:fixed;right:12px;bottom:12px;z-index:4000;display:flex;align-items:center;gap:.4rem;background:rgba(10,0,2,.92);border:1px solid #ff2a2a;   border-radius:999px;padding:.3rem .5rem;box-shadow:0 0 16px rgba(255,0,0,.45);font-family:\'Special Elite\',monospace;font-size:.78rem;color:#f2ece0;max-width:calc(100vw - 24px)} .mz-music button{min-height:36px;min-width:36px;padding:0 .55rem;font-size:.9rem;border-radius:999px} .mz-music .trk{max-width:9.5rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis} .mz-music input[type=range]{width:70px;min-height:0} .mz-music.min .trk,.mz-music.min input,.mz-music.min .nx{display:none} @media(max-width:420px){.mz-music input[type=range]{display:none}.mz-music .trk{max-width:6.5rem}} '; document.head.appendChild(sty); }
    w = document.createElement('div'); w.className = 'mz-music'; w.setAttribute('role', 'region'); w.setAttribute('aria-label', 'Music player');
    btn = document.createElement('button'); btn.type = 'button';
    nx = document.createElement('button'); nx.type = 'button'; nx.className = 'nx ghost'; nx.textContent = '⏭'; nx.setAttribute('aria-label', 'Next track');
    trk = document.createElement('span'); trk.className = 'trk'; trk.setAttribute('aria-live', 'polite');
    vol = document.createElement('input'); vol.type = 'range'; vol.min = 0; vol.max = 1; vol.step = 0.05; vol.value = st.vol; vol.setAttribute('aria-label', 'Music volume');
    w.appendChild(btn); w.appendChild(trk); w.appendChild(nx); w.appendChild(vol);
    document.body.appendChild(w);
    btn.addEventListener('click', function () { if (playing) { stop(); st.on = false; } else { st.on = start(); } save(); paint(); });
    nx.addEventListener('click', function () { st.track = (st.track + 1) % TRACKS.length; save(); if (playing) start(); paint(); });
    vol.addEventListener('input', function () { st.vol = +vol.value; save(); setVol(); });
    paint();
    // Player previously turned music on: resume on the visitor's next tap/key (browsers block autoplay; we never autoplay).
    if (st.on) {
      var resume = function (e) { if (w.contains(e.target)) return; document.removeEventListener('pointerdown', resume, true); document.removeEventListener('keydown', resume, true); if (!playing && st.on) { start(); paint(); } };
      document.addEventListener('pointerdown', resume, true); document.addEventListener('keydown', resume, true);
    }
  }
  global.LostCrewMusic = { TRACKS: TRACKS, current: function () { return st.track % TRACKS.length; }, isPlaying: function () { return playing; }, play: function (i) { if (i != null) st.track = i; st.on = start(); save(); paint(); }, pause: function () { stop(); st.on = false; save(); paint(); } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();
})(window);
