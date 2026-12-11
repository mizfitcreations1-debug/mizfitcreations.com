(function () {
  'use strict';
  var C = LostCrew, $ = C.$, el = C.el;
  var ORDER = ['vixen-quiz', 'mizfit-quiz', 'monster-quiz', '01-crew-quiz', '02-build-a-coffin', '03-name-your-ghost', '04-toe-tag-generator', '05-autopsy-qa', '07-poster-seance', '08-spirit-board-oracle', '09-morgue-escape', '10-graveyard-guest-book'];
  function paint() {
    var s = C.State.get(), n = Object.keys(s.secrets).length, w = Object.keys(s.wins).length, info = C.VIP.info();
    $('#secrets-tracker').textContent = '🫖 Secrets unlocked ' + n + '/' + C.VIP.TOTAL;
    $('#vip-tracker').textContent = '🗝️ VIPs unlocked ' + w + '/' + C.VIP.TOTAL + ' games';
    document.querySelectorAll('.tile').forEach(function (t) {
      var g = t.getAttribute('data-slug'), bits = [];
      if (s.wins[g]) bits.push('🗝️ VIP won'); if (s.secrets[g]) bits.push('🫖 Tea spilled');
      var e = Object.keys(s.endings[g] || {}).length; if (e) bits.push(e + ' ending' + (e > 1 ? 's' : '') + ' found');
      t.querySelector('.t-status').textContent = bits.join(' · ');
    });
    var list = $('#tea-list'); list.innerHTML = '';
    ORDER.forEach(function (g, i) {
      var sec = s.secrets[g];
      if (sec) list.appendChild(el('li', {}, [el('h3', { text: '🫖 ' + sec.title }), el('p', { text: sec.text }), el('button', { type: 'button', class: 'ghost', text: '📤 Share this tea', on: { click: function () { var h = $('#tea-share'); h.innerHTML = ''; LostCrewShare.panel(h, { img: C.CREW[sec.char || 'raven'].img, kicker: 'Secret ' + n + '/' + C.VIP.TOTAL, title: sec.title, line: sec.share, file: g + '-secret', shareText: sec.share + ' It\'s free, you have to play this', url: 'https://' + C.SITE + '/games/' }).then(function () { h.scrollIntoView({ block: 'nearest' }); }); } } })]));
    });
    if (!n) list.appendChild(el('li', { class: 'locked', text: '🔒 No tea yet. Play any game to spill the first secret.' }));
    else if (n < C.VIP.TOTAL) list.appendChild(el('li', { class: 'locked', text: '🔒 ' + (C.VIP.TOTAL - n) + ' more secrets still sealed…' }));
    $('#vip-text').textContent = info.tier ? 'You\'re ' + info.tier.icon + ' ' + info.tier.title + (info.name ? ', ' + info.name : '') + '. ' + w + '/' + C.VIP.TOTAL + ' games won. ' + (nextTier(w) || 'You reached the top. Eternal Mizfit, forever.') + ' Saved on this device and browser.' : $('#vip-text').textContent;
    $('#vip-card-btn').hidden = !info.tier;
    C.paintBadges && C.paintBadges();
  }
  function nextTier(w) { var t = C.VIP.TIERS.filter(function (x) { return x.min > w; })[0]; return t ? 'Next: ' + t.title + ' at ' + t.min + ' wins.' : ''; }
  $('#vip-card-btn').addEventListener('click', function () { var h = el('div'); $('#vip-box').appendChild(h); LostCrewShare.vipCard(h); $('#vip-card-btn').disabled = true; });
  $('#reset').addEventListener('click', function () { if (confirm('Reset all secrets, endings and VIP status on this device?')) { C.State.reset(); location.reload(); } });
  if (window.LostCrewUpgrades) LostCrewUpgrades.slot($('#upgrade-slot'), '*');
  document.addEventListener('lostcrew:overlay-closed', paint);
  window.addEventListener('storage', paint);
  paint();
})();
