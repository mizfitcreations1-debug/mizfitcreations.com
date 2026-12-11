/* Opens games inside a full-screen overlay iframe so the music player keeps playing between games. */
(function (global) {
  'use strict';
  var back = null, frame = null, lastFocus = null;
  function open(href, title) {
    lastFocus = document.activeElement;
    back = document.createElement('div'); back.className = 'lc-overlay'; back.setAttribute('role', 'dialog'); back.setAttribute('aria-modal', 'true'); back.setAttribute('aria-label', title || 'Game');
    var bar = document.createElement('div'); bar.className = 'lc-overlay-bar';
    var x = document.createElement('button'); x.type = 'button'; x.textContent = '✕ Close game'; x.addEventListener('click', function () { close(); });
    var t = document.createElement('span'); t.textContent = title || ''; 
    var newtab = document.createElement('a'); newtab.href = href; newtab.textContent = 'Open full page'; newtab.target = '_top';
    bar.appendChild(x); bar.appendChild(t); bar.appendChild(newtab);
    frame = document.createElement('iframe'); frame.src = href; frame.title = title || 'Game'; frame.setAttribute('allow', 'web-share; clipboard-write');
    back.appendChild(bar); back.appendChild(frame);
    document.body.appendChild(back); document.documentElement.classList.add('lc-locked');
    try { x.focus({ preventScroll: true }); } catch (e) { x.focus(); }
    back.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
    try { history.pushState({ lcOverlay: 1 }, '', '#play'); } catch (e) {}
  }
  function close(goHome) {
    if (!back) { if (goHome) location.href = global.LC_HOME || '../'; return; }
    back.remove(); back = null; frame = null; document.documentElement.classList.remove('lc-locked');
    if (location.hash === '#play') { try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {} }
    if (global.LostCrew && global.LostCrew.paintBadges) global.LostCrew.paintBadges();
    document.dispatchEvent(new CustomEvent('lostcrew:overlay-closed'));
    if (goHome && global.LC_HOME) { location.href = global.LC_HOME; return; }
    if (lastFocus && lastFocus.focus) { try { lastFocus.focus({ preventScroll: true }); } catch (e) { lastFocus.focus(); } }
  }
  global.addEventListener('popstate', function () { if (back) close(); });
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[data-game-link]');
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return;
    e.preventDefault(); open(a.getAttribute('href'), a.getAttribute('data-title') || a.textContent.trim());
  });
  var css = '.lc-overlay{position:fixed;inset:0;z-index:3000;background:#000;display:flex;flex-direction:column}' +
    '.lc-overlay-bar{display:flex;gap:1rem;align-items:center;justify-content:space-between;padding:.35rem .7rem;background:#0d0203;border-bottom:1px solid #ff2a2a;font-family:"Special Elite",monospace;color:#f2ece0;font-size:.9rem}' +
    '.lc-overlay-bar button{font:inherit;background:#c4001a;color:#fff;border:2px solid #ff2a2a;border-radius:999px;padding:.35rem .9rem;min-height:40px;cursor:pointer}' +
    '.lc-overlay-bar a{color:#ffb3b3}.lc-overlay-bar span{flex:1;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '.lc-overlay iframe{flex:1;width:100%;border:0;background:#000}.lc-locked,.lc-locked body{overflow:hidden}';
  var s = document.createElement('style'); s.textContent = css; document.head.appendChild(s);
  global.LostCrewOverlay = { open: open, close: close };
})(window);
