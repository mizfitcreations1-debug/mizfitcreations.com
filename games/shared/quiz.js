/* Personality quiz engine: 10-12 questions (choice, image pick, this-or-that, slider), a mid-quiz tarot draw,
   an optional numerology step, a dramatic reveal with the host reacting, then a share card. Data: ./quiz.json */
(function (global) {
  'use strict';
  var C = global.LostCrew, el = C.el, $ = C.$;
  function run(Q) {
    var app = $('#app'), dlgHost = $('#dlg');
    var dlg = global.LostCrewDialogue.create(dlgHost, { cast: Q.cast || [Q.host], lines: Q.lines });
    var host = Q.host;
    var scores, fate, number, i, steps;
    function hostFor(step) { return step.host || (Q.cast ? Q.cast[i % Q.cast.length] : host); }
    function donateSpot() {
      // Donate to the Dream button (PayPal payment link), bright yellow highlight.
      return el('div', { class: 'donate-spot' }, [el('p', { class: 'donate-dream-line', style: "display:block;margin:0 auto 12px;max-width:520px;padding:0 12px;text-align:center;font-family:'Special Elite',monospace;font-size:15px;line-height:1.5;letter-spacing:.02em;color:#f2e6e6;text-shadow:0 0 6px rgba(0,0,0,.8)", text: 'As long as I dream, please help me donate to my brand. Just share the link. Please, all donations count.' }), el('a', { class: 'donate-hl', href: 'https://www.paypal.com/ncp/payment/PLB-SWK7XH8TLME8', target: '_blank', rel: 'noopener', text: 'Donate to the Dream' })]);
    }
    function intro() {
      app.innerHTML = '';
      scores = {}; Object.keys(Q.results).forEach(function (k) { scores[k] = 0; }); fate = null; number = null; i = 0;
      steps = Q.questions.slice();
      var card = el('section', { class: 'card center' }, [
        el('p', { class: 'pill', text: (Q.questions.filter(function (s) { return !/tarot|numerology/.test(s.type); }).length) + ' questions · tarot draw · ~' + (Q.minutes || 2) + ' min' }),
        el('h2', { text: Q.tagline }),
        el('p', { class: 'muted', text: Q.blurb }),
        el('div', { class: 'row' }, [el('button', { type: 'button', id: 'start', text: Q.startLabel || 'Start the quiz', on: { click: next } })])
      ]);
      app.appendChild(card);
      app.appendChild(donateSpot());
      dlg.line(host, 'intro').then(function () { return global.LostCrewStory.callback(dlg, [Q.choice && Q.choice.id]); });
    }
    function progress() {
      var n = steps.length;
      return el('div', { class: 'hud' }, [el('span', {}, ['Step ', el('b', { text: String(i + 1) }), ' of ' + n]),
        el('span', { 'aria-hidden': 'true', style: 'flex:1;max-width:340px;height:8px;background:#200;border-radius:9px;overflow:hidden' }, [el('span', { style: 'display:block;height:100%;width:' + (i / n * 100) + '%;background:linear-gradient(90deg,#c4001a,#ff2a2a)' })])]);
    }
    function add(s) { Object.keys(s || {}).forEach(function (k) { if (scores[k] != null) scores[k] += s[k]; }); }
    function next() {
      if (i >= steps.length) return reveal();
      var step = steps[i];
      app.innerHTML = '';
      app.appendChild(progress());
      var box = el('section', { class: 'card' });
      app.appendChild(box);
      var h = el('h2', { tabindex: '-1', text: step.q || '' });
      var done = function (scoresAdd, react) {
        add(scoresAdd);
        var who = hostFor(step);
        i++;
        (react ? dlg.say(who, react) : dlg.line(who, 'react')).then(next);
        box.querySelectorAll('button,input').forEach(function (b) { b.disabled = true; });
      };
      if (step.type === 'tarot') {
        box.appendChild(el('h2', { tabindex: '-1', text: step.q || 'Mid-quiz fate check: draw a card' }));
        box.appendChild(el('p', { class: 'muted', text: 'Your fate card nudges your result and appears on your share card.' }));
        dlg.line(hostFor(step), 'tarot');
        global.LostCrewMystic.draw(box, { count: 3, choose: 1 }).then(function (cards) {
          fate = cards[0];
          var keys = Object.keys(Q.results);
          var boostTo = (Q.tarotBoost && Q.tarotBoost[fate.id]) || keys[C.hash(fate.id) % keys.length];
          scores[boostTo] += 2; fate.boost = boostTo;
          i++;
          dlg.say(hostFor(step), (Q.tarotReact || 'The {card}. Oh, that changes things.').replace('{card}', fate.name)).then(next);
        });
        C.focus(box.querySelector('h2'));
        return;
      }
      if (step.type === 'numerology') {
        dlg.line(hostFor(step), 'numerology');
        global.LostCrewMystic.numerologyStep(box, { title: step.q }).then(function (r) {
          number = r; i++;
          if (r) {
            var keys = Object.keys(Q.results); scores[keys[r.num % keys.length]] += 1; // gentle nudge + tiebreak
            dlg.say(hostFor(step), 'Your number is ' + r.num + '. ' + r.meaning).then(next);
          } else dlg.say(hostFor(step), 'Mysterious. I respect it.').then(next);
        });
        return;
      }
      box.appendChild(h);
      if (step.type === 'slider') {
        var val = el('input', { type: 'range', min: '0', max: '100', value: '50', id: 'sl', 'aria-label': step.q + ' (' + step.left.label + ' to ' + step.right.label + ')' });
        var out = el('p', { class: 'center', 'aria-live': 'polite', text: 'Right in the middle. Diplomatic.' });
        val.addEventListener('input', function () { var v = +val.value; out.textContent = v < 34 ? step.left.label : v > 66 ? step.right.label : 'Right in the middle. Diplomatic.'; });
        box.appendChild(el('div', { class: 'row', style: 'justify-content:space-between' }, [el('span', { text: step.left.label }), el('span', { text: step.right.label })]));
        box.appendChild(val); box.appendChild(out);
        box.appendChild(el('div', { class: 'row', style: 'margin-top:.6rem' }, [el('button', { type: 'button', text: 'Lock it in', on: { click: function () {
          var v = +val.value / 100, s = {};
          Object.keys(step.left.s).forEach(function (k) { s[k] = (s[k] || 0) + step.left.s[k] * (1 - v) * 2; });
          Object.keys(step.right.s).forEach(function (k) { s[k] = (s[k] || 0) + step.right.s[k] * v * 2; });
          done(s, v < 0.34 ? step.left.r : v > 0.66 ? step.right.r : step.mid);
        } } })]));
      } else {
        var grid = el('div', { class: step.type === 'thisor' ? 'choice-grid thisor' : step.type === 'image' ? 'choice-grid imgpick' : 'choice-grid' });
        if (step.type === 'thisor') box.appendChild(el('p', { class: 'muted', text: 'This or that? No fence-sitting in the crypt.' }));
        C.shuffle(step.options).forEach(function (o) {
          grid.appendChild(el('button', { type: 'button', class: 'choice', 'aria-label': o.label, on: { click: function () { done(o.s, o.r); } } },
            step.type === 'image' ? [el('span', { class: 'big-emoji', 'aria-hidden': 'true', text: o.emoji }), el('span', { text: o.label })] : [o.emoji ? el('span', { 'aria-hidden': 'true', text: o.emoji + ' ' }) : null, o.label]));
        });
        box.appendChild(grid);
      }
      setTimeout(function () { C.focus(h); }, 0);
    }
    function winner() {
      var keys = Object.keys(Q.results), best = keys[0];
      keys.forEach(function (k) { if (scores[k] > scores[best]) best = k; });
      var tied = keys.filter(function (k) { return Math.abs(scores[k] - scores[best]) < 0.001; });
      if (tied.length > 1) best = number ? tied[number.num % tied.length] : (fate && tied.indexOf(fate.boost) !== -1 ? fate.boost : tied[0]);
      // Test hook (only with ?fast=1): force a result to check every result path.
      if (C.params.has('fast') && Q.results[C.params.get('force')]) best = C.params.get('force');
      return best;
    }
    function reveal() {
      app.innerHTML = '';
      var box = el('section', { class: 'card center', 'aria-live': 'polite' }, [el('h2', { text: 'The spirits are tallying your soul…' }), el('p', { class: 'muted reveal-dots', text: '🕯️ 🕯️ 🕯️' })]);
      app.appendChild(box);
      var id = winner(), R = Q.results[id];
      dlg.line(host, 'reveal').then(function () { return C.wait(C.params.has('fast') ? 10 : 600); }).then(function () {
        app.innerHTML = '';
        var res = el('section', { class: 'card result', 'data-result': id });
        app.appendChild(res);
        var art = R.img ? el('img', { class: 'result-art', src: R.img, alt: R.alt || R.title, width: 600, height: 800, loading: 'lazy' }) : el('div', { class: 'result-emoji', 'aria-hidden': 'true', text: R.emoji || '💀' });
        res.appendChild(el('p', { class: 'pill', text: Q.resultKicker || 'Your result' }));
        var h = el('h2', { id: 'res-h', tabindex: '-1', text: R.title });
        res.appendChild(h); res.appendChild(art);
        res.appendChild(el('p', { text: R.desc }));
        // Definition block: trait words + "what it means" write-up (optional per result).
        if (R.traits && R.traits.length) res.appendChild(el('p', { class: 'result-traits', text: (Array.isArray(R.traits) ? R.traits : [R.traits]).join(' · ') }));
        if (R.definition) res.appendChild(el('div', { class: 'result-definition' }, [
          el('p', { class: 'result-definition-label', text: 'What it means' }),
          el('p', { text: R.definition })]));
        res.appendChild(el('p', { class: 'neon', text: R.line }));
        var extras = [];
        if (fate) extras.push('🃏 Fate card: ' + fate.name + '. ' + fate.up);
        if (number) extras.push('🔢 Your number: ' + number.num + '. ' + number.meaning);
        extras.forEach(function (x) { res.appendChild(el('p', { class: 'muted', text: x })); });
        res.appendChild(donateSpot());
        C.focus(h);
        return dlg.say(R.host || host, R.react || ('Called it. ' + R.title + '.')).then(function () {
          return global.LostCrewStory.finish(app, {
            game: Q.id, dlg: dlg, won: true, endingsTotal: Object.keys(Q.results).length,
            ending: { id: id, title: 'Result unlocked: ' + R.title, text: 'Results found count as endings. There are ' + Object.keys(Q.results).length + ' to collect.', lines: [] },
            secret: Q.secret,
            share: { img: R.img || null, emoji: R.emoji, kicker: Q.shareKicker || Q.title, title: R.title, line: R.line,
              sub: [fate ? 'Fate card: ' + fate.name : '', number ? 'My number: ' + number.num : ''].filter(Boolean).join(' · '),
              foot: 'Take the quiz free at mizfitcreations.com', cta: 'It\'s free. You have to take this. 💀', file: Q.id + '-' + id,
              shareText: (Q.shareTemplate || 'I got {r}! It\'s free, you have to take this 💀').replace('{r}', R.title) },
            onReplay: intro
          });
        }).then(function () {
          if (Q.choice && !C.State.choice(Q.choice.id)) return global.LostCrewStory.choice(app, dlg, Q.choice);
        });
      });
    }
    intro();
    global.__quiz = { scores: function () { return scores; } };
  }
  global.LostCrewQuiz = { start: function () { C.loadJSON('quiz.json', null).then(function (Q) { if (!Q || !Q.results) { C.$('#app').textContent = 'The quiz got lost in the fog. Refresh to try again.'; return; } run(Q); }); } };
})(window);
