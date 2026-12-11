/* Dialogue engine: portraits + speech bubble + typed text + optional Web Speech voice. */
(function (global) {
  'use strict';
  var C = global.LostCrew, el = C.el;
  var FAST = C.params.has('fast');           // test hook: ?fast=1 skips typing delays
  var VKEY = 'lostcrew:voice';
  var synth = global.speechSynthesis || null;
  var voiceOK = !!(synth && global.SpeechSynthesisUtterance);
  function voiceOn() { try { return voiceOK && localStorage.getItem(VKEY) === '1'; } catch (e) { return false; } }
  function setVoice(on) { try { localStorage.setItem(VKEY, on ? '1' : '0'); } catch (e) {} if (!on && synth) synth.cancel(); }
  var voiceCache = {};
  function pickVoice(ch) {
    if (!voiceOK) return null;
    if (voiceCache[ch.id] !== undefined) return voiceCache[ch.id];
    var vs = (synth.getVoices() || []).filter(function (v) { return /^en/i.test(v.lang); });
    var found = null;
    (ch.voice.prefer || []).some(function (p) { found = vs.filter(function (v) { return v.name.toLowerCase().indexOf(p) !== -1; })[0]; return !!found; });
    if (!found && vs.length) found = vs[Object.keys(C.CREW).indexOf(ch.id) % vs.length];
    if (vs.length) voiceCache[ch.id] = found || null;
    return found || null;
  }
  function speak(ch, text) {
    if (!voiceOn()) return;
    try {
      synth.cancel();
      var u = new SpeechSynthesisUtterance(text.replace(/[*_~]|[\u{1F300}-\u{1FAFF}\u2600-\u27BF]/gu, ''));
      var v = pickVoice(ch); if (v) u.voice = v;
      u.pitch = ch.voice.pitch; u.rate = ch.voice.rate; u.volume = 0.9;
      synth.speak(u);
    } catch (e) { /* fail silently */ }
  }

  function vars(text) {
    var info = C.VIP.info();
    return String(text).replace(/\{name\}/g, info.name || 'darling');
  }

  function create(host, opts) {
    opts = opts || {};
    var cast = opts.cast || ['raven'];
    var lines = opts.lines || {};
    var used = {};
    var root = el('div', { class: 'dlg' });
    var castBox = el('div', { class: 'cast' });
    var pors = {};
    cast.forEach(function (id) {
      var ch = C.CREW[id];
      var img = el('img', { class: 'por', src: ch.face, alt: ch.name + ', ' + ch.title, width: 74, height: 74, style: '--c:' + ch.color });
      pors[id] = img; castBox.appendChild(img);
    });
    var who = el('span', { class: 'who' });
    var txt = el('span', { 'aria-hidden': 'true' });
    var live = el('span', { class: 'sr-only', 'aria-live': 'polite' });
    var bubble = el('div', { class: 'bubble', role: 'button', tabindex: '0', 'aria-label': 'Dialogue. Press to skip typing.' }, [who, txt, live]);
    var vbtn = el('button', { type: 'button', class: 'ghost', 'aria-pressed': voiceOn() ? 'true' : 'false' });
    function paintV() { vbtn.textContent = voiceOK ? (voiceOn() ? '🔊 Voice on' : '🔈 Voice off') : '🔇 Voice n/a'; vbtn.setAttribute('aria-pressed', voiceOn() ? 'true' : 'false'); }
    if (!voiceOK) { vbtn.disabled = true; vbtn.title = 'Voice is not supported in this browser'; }
    vbtn.addEventListener('click', function () { setVoice(!voiceOn()); paintV(); });
    paintV();
    root.appendChild(el('div', { class: 'tools' }, [vbtn]));
    root.appendChild(castBox); root.appendChild(bubble);
    host.appendChild(root);

    var typing = null, idleTimer = null, idleKey = opts.idleKey || 'idle';
    function finishTyping() { if (typing) { typing.done(); } }
    bubble.addEventListener('click', finishTyping);
    bubble.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); finishTyping(); } });

    function say(id, text) {
      text = vars(text);
      var ch = C.CREW[id] || C.CREW[cast[0]];
      if (!pors[ch.id]) { // guest appearance: add their portrait
        var img = el('img', { class: 'por', src: ch.face, alt: ch.name + ', ' + ch.title, width: 74, height: 74, style: '--c:' + ch.color });
        pors[ch.id] = img; castBox.appendChild(img);
      }
      if (typing) typing.done();
      Object.keys(pors).forEach(function (k) { pors[k].classList.toggle('on', k === ch.id); });
      root.style.setProperty('--c', ch.color);
      bubble.style.setProperty('--c', ch.color); bubble.style.setProperty('--cd', ch.dark);
      who.textContent = ch.name;
      live.textContent = ch.name + ': ' + text;
      speak(ch, text);
      resetIdle();
      return new Promise(function (resolve) {
        var i = 0, stopped = false, t;
        var state = { done: function () { if (stopped) return; stopped = true; clearInterval(t); txt.textContent = text; typing = null; setTimeout(resolve, FAST ? 10 : Math.min(1600, 500 + text.length * 18)); } };
        typing = state;
        if (FAST || C.reducedMotion) { state.done(); return; }
        txt.textContent = '';
        t = setInterval(function () { i += 2; txt.textContent = text.slice(0, i); if (i >= text.length) state.done(); }, 28);
      });
    }
    function line(id, key) {
      var pool = (lines[id] && lines[id][key]) || [];
      if (!pool.length) return Promise.resolve();
      var k = id + ':' + key; used[k] = used[k] || [];
      var avail = pool.map(function (_, i) { return i; }).filter(function (i) { return used[k].indexOf(i) === -1; });
      if (!avail.length) { used[k] = []; avail = pool.map(function (_, i) { return i; }); }
      var idx = C.pick(avail); used[k].push(idx);
      return say(id, pool[idx]);
    }
    function seq(list) { var p = Promise.resolve(); (list || []).forEach(function (l) { p = p.then(function () { return say(l[0], l[1]); }); }); return p; }
    function resetIdle() {
      clearTimeout(idleTimer);
      if (opts.idle === false) return;
      idleTimer = setTimeout(function () { if (!typing && document.visibilityState !== 'hidden') line(C.pick(cast), idleKey); }, FAST ? 999999 : 16000);
    }
    document.addEventListener('pointerdown', resetIdle, { passive: true });
    document.addEventListener('keydown', resetIdle);
    return { say: say, line: line, seq: seq, root: root, lines: lines, stopIdle: function () { clearTimeout(idleTimer); opts.idle = false; }, setLines: function (l) { lines = l; } };
  }
  global.LostCrewDialogue = { create: create, voiceSupported: voiceOK };
})(window);
