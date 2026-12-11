/* Optional upgrade UI. Hidden entirely unless PAYMENTS_LIVE or ?preview=upgrades. No payments processed here. */
(function (global) {
  'use strict';
  var C = global.LostCrew, el = C.el, CFG = global.UPGRADES_CONFIG || { PAYMENTS_LIVE: false, UPGRADES: [] };
  var preview = C.params.get('preview') === 'upgrades';
  var enabled = !!CFG.PAYMENTS_LIVE || preview;
  function isUnlocked(id) { return enabled && !!C.State.get().unlocked[id]; }
  function forGame(game) { return (CFG.UPGRADES || []).filter(function (u) { return u.games.indexOf('*') !== -1 || u.games.indexOf(game) !== -1; }); }
  function label(u) { return u.price != null ? 'Unlock for $' + Number(u.price).toFixed(2) : 'Unlock'; }
  function modal(u, after) {
    var back = el('div', { class: 'modal-back', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'up-h' });
    var msg = el('p', { class: 'muted', role: 'status' });
    var btn = el('button', { type: 'button', text: '🔓 ' + label(u) });
    var box = el('div', { class: 'modal' }, [
      el('div', { style: 'font-size:2.2rem', 'aria-hidden': 'true', text: u.icon }),
      el('h2', { id: 'up-h', text: CFG.HEADLINE || 'Help us build our dream.' }),
      el('h3', { text: u.title }), el('p', { text: u.desc }),
      el('p', { class: 'muted', style: 'font-size:.8rem', text: 'Optional bonus content. The core games and VIP Forever stay free. Unlocking adds extra game content or cosmetic extras only. No prizes.' }),
      el('div', { class: 'row', style: 'justify-content:center' }, [btn, el('button', { type: 'button', class: 'ghost', text: 'Maybe later', on: { click: function () { back.remove(); } } })]),
      msg
    ]);
    back.appendChild(box); document.body.appendChild(back); C.focus(btn);
    back.addEventListener('keydown', function (e) { if (e.key === 'Escape') back.remove(); });
    btn.addEventListener('click', function () {
      if (CFG.PAYMENTS_LIVE && CFG.CHECKOUT_URL) { location.href = CFG.CHECKOUT_URL + (CFG.CHECKOUT_URL.indexOf('?') === -1 ? '?' : '&') + 'item=' + encodeURIComponent(u.id); return; }
      // Preview mode: simulate the post-checkout unlocked state locally.
      C.State.update(function (s) { s.unlocked[u.id] = Date.now(); });
      msg.textContent = 'Preview: unlocked on this device. (Real checkout link goes here when payments are live.)';
      btn.disabled = true; btn.textContent = '✔ Unlocked';
      C.paintBadges();
      if (after) after(u);
    });
  }
  /* Render locked teasers into host (end screens / hub only). */
  function slot(host, game, after) {
    if (!enabled || !host) return;
    var list = forGame(game);
    if (!list.length) return;
    var box = el('div', { class: 'upgrades', 'data-upgrades': '1' });
    list.forEach(function (u) {
      var open = isUnlocked(u.id);
      box.appendChild(el('div', { class: 'upgrade-teaser' }, [
        el('span', { class: 'lock', 'aria-hidden': 'true', text: open ? '🔓' : '🔒' }),
        el('div', { style: 'flex:1 1 200px' }, [el('b', { text: u.title }), el('div', { class: 'muted', text: open ? 'Unlocked. Enjoy, darling.' : u.desc })]),
        open ? null : el('button', { type: 'button', class: 'ghost', text: 'Learn more', on: { click: function () { modal(u, after); } } })
      ]));
    });
    host.appendChild(box);
  }
  global.LostCrewUpgrades = { enabled: enabled, preview: preview, isUnlocked: isUnlocked, slot: slot, modal: modal, list: forGame };
})(window);
