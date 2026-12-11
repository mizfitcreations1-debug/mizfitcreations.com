/* Share cards: 1080x1350 canvas PNGs with art, line, VIP badge and the site CTA. Download + Web Share (copy-link fallback). */
(function (global) {
  'use strict';
  var C = global.LostCrew, el = C.el;
  var W = 1080, H = 1350;
  function loadImg(src) {
    return new Promise(function (res) { if (!src) return res(null); var i = new Image(); i.onload = function () { res(i); }; i.onerror = function () { res(null); }; i.src = src; });
  }
  function cover(ctx, img, x, y, w, h, focusY) {
    var r = Math.max(w / img.width, h / img.height), iw = img.width * r, ih = img.height * r;
    ctx.drawImage(img, x + (w - iw) / 2, y + (h - ih) * (focusY == null ? 0.3 : focusY), iw, ih);
  }
  function framed() { return global.LostCrewUpgrades && global.LostCrewUpgrades.isUnlocked('card-frames'); }

  /* opts: {img, imgs:[...], kicker, title, line, sub, cta, url, accent} */
  function render(opts) {
    var srcs = opts.imgs || (opts.img ? [opts.img] : []);
    var fonts = document.fonts && document.fonts.load ? Promise.all([document.fonts.load('40px "Pirata One"'), document.fonts.load('40px "Special Elite"')]).catch(function () {}) : Promise.resolve();
    return Promise.all([fonts].concat(srcs.map(loadImg))).then(function (imgs) { imgs = imgs.slice(1);
      var cv = document.createElement('canvas'); cv.width = W; cv.height = H;
      var ctx = cv.getContext('2d');
      draw(ctx, imgs.filter(Boolean), opts);
      try { cv.toDataURL(); } catch (e) { ctx.clearRect(0, 0, W, H); draw(ctx, [], opts); } // tainted canvas (file://): redraw without art
      return cv;
    });
  }
  function draw(ctx, imgs, o) {
    var accent = o.accent || '#ff2a2a';
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    var artH = 760;
    if (imgs.length === 1) cover(ctx, imgs[0], 0, 0, W, artH, 0.25);
    else if (imgs.length > 1) { var w = W / imgs.length; imgs.forEach(function (im, i) { ctx.save(); ctx.beginPath(); ctx.rect(i * w, 0, w, artH); ctx.clip(); cover(ctx, im, i * w, 0, w, artH, 0.2); ctx.restore(); }); }
    else { var g0 = ctx.createRadialGradient(W / 2, 330, 40, W / 2, 330, 520); g0.addColorStop(0, '#5a0010'); g0.addColorStop(1, '#000'); ctx.fillStyle = g0; ctx.fillRect(0, 0, W, artH); ctx.font = '260px serif'; ctx.textAlign = 'center'; ctx.fillText(o.emoji || '💀', W / 2, 460); }
    var g = ctx.createLinearGradient(0, artH - 340, 0, artH + 40); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, '#000');
    ctx.fillStyle = g; ctx.fillRect(0, artH - 340, W, 380);
    // blood vignette
    var v = ctx.createRadialGradient(W / 2, H / 2, 300, W / 2, H / 2, 900); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(90,0,8,.55)'); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
    // drips along the top
    ctx.fillStyle = '#8e0009';
    ctx.fillRect(0, 0, W, 16);
    for (var x = 20; x < W; x += 74) { var len = 20 + ((x * 37) % 90); ctx.beginPath(); ctx.moveTo(x - 9, 10); ctx.lineTo(x + 9, 10); ctx.lineTo(x + 5, len); ctx.arc(x, len, 6, 0, Math.PI); ctx.closePath(); ctx.fill(); }
    ctx.textAlign = 'center';
    var y = artH - 40;
    if (o.kicker) {
      ctx.font = '30px "Special Elite", monospace'; var kw = ctx.measureText(o.kicker.toUpperCase()).width + 50;
      ctx.fillStyle = 'rgba(0,0,0,.7)'; ctx.strokeStyle = accent; ctx.lineWidth = 3; roundRect(ctx, (W - kw) / 2, y - 40, kw, 56, 28); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffd6d6'; ctx.fillText(o.kicker.toUpperCase(), W / 2, y - 2); y += 70;
    }
    ctx.shadowColor = '#ff0000'; ctx.shadowBlur = 24; ctx.fillStyle = '#fff';
    ctx.font = (o.title && o.title.length > 26 ? '72px' : '92px') + ' "Pirata One", Georgia, serif';
    y = C.wrapText(ctx, o.title || '', W / 2, y + 30, W - 120, 88, 2);
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#f2ece0'; ctx.font = '38px "Special Elite", monospace';
    y = C.wrapText(ctx, o.line || '', W / 2, y + 16, W - 150, 50, 4);
    if (o.sub) { ctx.fillStyle = '#e8c26a'; ctx.font = '32px "Special Elite", monospace'; y = C.wrapText(ctx, o.sub, W / 2, y + 6, W - 160, 42, 2); }
    // VIP badge
    var vip = C.VIP.badgeText();
    if (vip) {
      ctx.font = '34px "Pirata One", Georgia, serif'; var bw = ctx.measureText(vip).width + 60;
      var gg = ctx.createLinearGradient((W - bw) / 2, 0, (W + bw) / 2, 0); gg.addColorStop(0, '#f6dc8c'); gg.addColorStop(1, '#b8862f');
      ctx.fillStyle = gg; roundRect(ctx, (W - bw) / 2, H - 250, bw, 58, 29); ctx.fill();
      ctx.fillStyle = '#1a0b00'; ctx.fillText(vip, W / 2, H - 209);
    }
    ctx.fillStyle = '#ffd6d6'; ctx.font = '40px "Pirata One", Georgia, serif'; ctx.shadowColor = '#ff0000'; ctx.shadowBlur = 14;
    ctx.fillText(o.cta || 'It\'s free. You have to play this. 💀', W / 2, H - 130);
    ctx.shadowBlur = 0; ctx.fillStyle = '#fff'; ctx.font = 'bold 40px "Special Elite", monospace';
    ctx.fillText(o.foot || 'Play free at mizfitcreations.com', W / 2, H - 70);
    ctx.fillStyle = 'rgba(242,236,224,.55)'; ctx.font = '22px "Special Elite", monospace'; ctx.fillText('The Lost Toe Tag · Mizfit Creations', W / 2, H - 30);
    // frame
    if (framed()) { ctx.strokeStyle = '#e8c26a'; ctx.lineWidth = 14; ctx.strokeRect(14, 14, W - 28, H - 28); ctx.lineWidth = 3; ctx.strokeRect(38, 38, W - 76, H - 76);
      ctx.font = '54px serif'; ['✦'].forEach(function (s) { ctx.fillStyle = '#e8c26a'; ctx.fillText(s, 52, 92); ctx.fillText(s, W - 52, 92); ctx.fillText(s, 52, H - 40); ctx.fillText(s, W - 52, H - 40); }); }
    else { ctx.strokeStyle = accent; ctx.lineWidth = 6; ctx.strokeRect(10, 10, W - 20, H - 20); }
  }
  function roundRect(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }

  function gameUrl() {
    var m = location.pathname.match(/\/games\/([^/]+)\//);
    return 'https://' + C.SITE + '/games/' + (m ? m[1] + '/' : '');
  }
  function download(cv, name) { var a = document.createElement('a'); a.download = name; a.href = cv.toDataURL('image/png'); document.body.appendChild(a); a.click(); a.remove(); }
  function copy(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(text).then(function () { C.toast('Link copied. Go cause some drama. 💀'); }, function () { C.toast('Copy this link: ' + text, 6000); });
    C.toast('Copy this link: ' + text, 6000); return Promise.resolve();
  }
  function share(cv, name, text, url) {
    url = url || gameUrl();
    var full = text + ' ' + url;
    if (!cv.toBlob || !navigator.share) return copy(full);
    return new Promise(function (resolve) {
      cv.toBlob(function (blob) {
        var file; try { file = new File([blob], name, { type: 'image/png' }); } catch (e) {}
        if (file && navigator.canShare && navigator.canShare({ files: [file] })) navigator.share({ files: [file], text: full }).catch(function () {}).then(resolve);
        else navigator.share({ title: 'The Lost Crew', text: text, url: url }).catch(function () { return copy(full); }).then(resolve);
      });
    });
  }

  /* Render a card into host with preview + Download + Share. */
  function panel(host, opts) {
    var wrap = el('div', { class: 'share' });
    host.appendChild(wrap);
    wrap.appendChild(el('p', { class: 'muted', text: 'Summoning your share card…' }));
    return render(opts).then(function (cv) {
      wrap.innerHTML = '';
      var name = (opts.file || 'lost-crew') + '.png';
      var src; try { src = cv.toDataURL('image/png'); } catch (e) { src = ''; }
      wrap.appendChild(el('img', { class: 'preview', src: src, alt: 'Share card: ' + (opts.title || '') + '. ' + (opts.line || ''), width: 360, height: 450 }));
      wrap.appendChild(el('p', { class: 'cta', text: opts.ctaLine || 'It\'s free. Your friends have to play this.' }));
      wrap.appendChild(el('div', { class: 'row', style: 'justify-content:center' }, [
        el('button', { type: 'button', text: '⬇ Download card', on: { click: function () { download(cv, name); } } }),
        el('button', { type: 'button', class: 'ghost', text: '📤 Share', on: { click: function () { share(cv, name, opts.shareText || opts.line || 'The Lost Crew', opts.url); } } })
      ]));
      return cv;
    });
  }
  function vipCard(host) {
    var i = C.VIP.info();
    host.appendChild(el('h3', { text: 'Your VIP card' }));
    return panel(host, { imgs: [C.CREW.nori.img, C.CREW.raven.img, C.CREW.leo.img, C.CREW.flagger.img], kicker: 'VIP Forever', title: (i.name || 'Mysterious Mizfit') + ' is in.',
      line: 'The Lost Crew just let me into the inner circle. Status: ' + (i.tier ? i.tier.title : 'VIP') + '. Jealous? 💀', file: 'lost-crew-vip',
      shareText: 'I\'m officially VIP of the Morgue with The Lost Crew. It\'s free, you have to play this 💀', url: 'https://' + C.SITE + '/games/' });
  }
  global.LostCrewShare = { render: render, panel: panel, vipCard: vipCard, download: download, share: share, copy: copy };
})(window);
