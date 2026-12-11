/* Mizfit music player: ORIGINAL generative ambient tracks synthesized live with the Web Audio API.
   No audio files, no samples, no third-party music, so no licensing issues. Off by default; never autoplays. */
(function (global) {
  'use strict';
  if (global.__mzMusic) return; global.__mzMusic = true;
  var KEY = 'lostcrew:music';
  var AC = global.AudioContext || global.webkitAudioContext;
  // Inside the games overlay iframe, the parent page's player keeps playing; don't render a second one.
  try { if (global.self !== global.top && global.top.__mzMusic) return; } catch (e) { /* cross-origin: continue */ }

  var TRACKS = [
    { name: 'Morgue Lullaby', mood: 'slow, sweet, a little sad',        root: 110.00, scale: [0, 3, 7, 10, 12, 15], bpm: 52, wave: 'sine',     cutoff: 900,  pluck: 0.55 },
    { name: 'Velvet Coffin Waltz', mood: 'a candlelit 3/4 sway',   root: 98.00,  scale: [0, 2, 3, 7, 8, 12],   bpm: 84, wave: 'triangle', cutoff: 1300, pluck: 0.8, waltz: true },
    { name: 'Fog Over the Bog', mood: 'deep drones and swamp mist',      root: 73.42,  scale: [0, 5, 7, 10, 12],     bpm: 40, wave: 'sawtooth', cutoff: 420,  pluck: 0.3, noise: 0.05 },
    { name: 'Candlelit Specimens', mood: 'eerie, curious, glassy',   root: 130.81, scale: [0, 1, 5, 7, 8, 12],   bpm: 60, wave: 'sine',     cutoff: 1100, pluck: 0.65 },
    { name: 'Midnight Mailroom', mood: 'Flagger\'s late-shift hum',     root: 82.41,  scale: [0, 3, 5, 6, 7, 10],   bpm: 70, wave: 'square',   cutoff: 600,  pluck: 0.5 },
    { name: 'Spirit Board Static', mood: 'whispers from the other side',   root: 61.74,  scale: [0, 1, 6, 7, 12],      bpm: 46, wave: 'sawtooth', cutoff: 520,  pluck: 0.35, noise: 0.09 }
  ];
  function load() { try { var s = JSON.parse(localStorage.getItem(KEY)); if (s) return s; } catch (e) {} return { on: false, track: 0, vol: 0.5 }; }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  var st = load();
  var ctx = null, master = null, nodes = [], timer = null, playing = false;

  function impulse(c, secs) { var len = c.sampleRate * secs, b = c.createBuffer(2, len, c.sampleRate); for (var ch = 0; ch < 2; ch++) { var d = b.getChannelData(ch); for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6); } return b; }
  function start() {
    if (!AC) return false;
    if (!ctx) { ctx = new AC(); }
    if (ctx.state === 'suspended') ctx.resume();
    stopNodes();
    var t = TRACKS[st.track % TRACKS.length];
    master = ctx.createGain(); master.gain.value = 0; master.gain.linearRampToValueAtTime(st.vol * 0.5, ctx.currentTime + 2.5);
    var rev = ctx.createConvolver(); rev.buffer = impulse(ctx, 4.5);
    var wet = ctx.createGain(); wet.gain.value = 0.55; rev.connect(wet); wet.connect(master);
    var dry = ctx.createGain(); dry.gain.value = 0.6; dry.connect(master);
    master.connect(ctx.destination);
    var lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = t.cutoff; lp.Q.value = 2;
    lp.connect(dry); lp.connect(rev);
    var lfo = ctx.createOscillator(), lfoG = ctx.createGain(); lfo.frequency.value = 0.07; lfoG.gain.value = t.cutoff * 0.45; lfo.connect(lfoG); lfoG.connect(lp.frequency); lfo.start();
    nodes.push(lfo, master);
    // drone pad: root + fifth, slightly detuned
    [[1, -6], [1, 7], [1.5, -3], [0.5, 4]].forEach(function (p) {
      var o = ctx.createOscillator(), g = ctx.createGain(); o.type = t.wave; o.frequency.value = t.root * p[0]; o.detune.value = p[1];
      g.gain.value = t.wave === 'sine' ? 0.16 : 0.05; o.connect(g); g.connect(lp); o.start(); nodes.push(o);
    });
    if (t.noise) { var nb = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate), d = nb.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      var ns = ctx.createBufferSource(); ns.buffer = nb; ns.loop = true; var ng = ctx.createGain(); ng.gain.value = t.noise; var bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 700; bp.Q.value = 0.7;
      ns.connect(bp); bp.connect(ng); ng.connect(lp); ns.start(); nodes.push(ns); }
    // sparse melody plucks
    var beat = 60 / t.bpm, step = 0;
    function pluck() {
      if (!playing) return;
      step++;
      var play = t.waltz ? (step % 3 === 1 || Math.random() < 0.35) : Math.random() < t.pluck;
      if (play) {
        var o = ctx.createOscillator(), g = ctx.createGain(), now = ctx.currentTime;
        o.type = 'triangle';
        var semi = t.scale[Math.floor(Math.random() * t.scale.length)] + (Math.random() < 0.3 ? 12 : 0);
        o.frequency.value = t.root * 4 * Math.pow(2, semi / 12);
        g.gain.setValueAtTime(0, now); g.gain.linearRampToValueAtTime(0.09, now + 0.02); g.gain.exponentialRampToValueAtTime(0.0008, now + beat * 2.6);
        o.connect(g); g.connect(rev); g.connect(dry); o.start(now); o.stop(now + beat * 2.8);
      }
      timer = setTimeout(pluck, beat * 1000);
    }
    playing = true; pluck();
    return true;
  }
  function stopNodes() { clearTimeout(timer); nodes.forEach(function (n) { try { if (n.stop) n.stop(); n.disconnect(); } catch (e) {} }); nodes = []; }
  function stop() {
    playing = false; clearTimeout(timer);
    if (master && ctx) { var m = master, old = nodes; nodes = []; try { m.gain.cancelScheduledValues(ctx.currentTime); m.gain.setValueAtTime(m.gain.value, ctx.currentTime); m.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.6); } catch (e) {}
      setTimeout(function () { old.forEach(function (n) { try { if (n.stop) n.stop(); n.disconnect(); } catch (e) {} }); }, 700); }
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
    if (!AC) return;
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
    vol.addEventListener('input', function () { st.vol = +vol.value; save(); if (master && ctx) master.gain.setTargetAtTime(st.vol * 0.5, ctx.currentTime, 0.1); });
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
