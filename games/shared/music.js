/* Mizfit music player: ORIGINAL generative metal tracks synthesized live with the Web Audio API.
   Death-metal-weight soundtrack with Slipknot-style assault, Korn-style low groove and Pantera-style stomp.
   No audio files, no samples, no third-party music, so no licensing issues. Off by default; never autoplays. */
(function (global) {
  'use strict';
  if (global.__mzMusic) return; global.__mzMusic = true;
  var KEY = 'lostcrew:music';
  var AC = global.AudioContext || global.webkitAudioContext;
  // Inside the games overlay iframe, the parent page's player keeps playing; don't render a second one.
  try { if (global.self !== global.top && global.top.__mzMusic) return; } catch (e) { /* cross-origin: continue */ }

  /* Track fields: root = low open-string pitch (Hz). Guitar steps are written as "fret[:flags]":
       flags  m = palm-muted chug, o = open power chord, h = pinch harmonic, c = chromatic-slide chug,
              r = tritone/flat-fifth chord, 2 = minor-second chord, s = single low note.
     Bass steps: "fret" (plain), "fret!" (clanky slap accent), "fret*" (dead/muted click).
     Lead steps: "semitone" above the root (two octaves up), "p" for a pinch-harmonic squeal.
     Drum steps (one char per 16th): K kick, D double-kick pair, S snare, s ghost snare, H hat,
       O open hat, R ride, C crash, M metallic/keg industrial hit, T tom, . rest. */
  var TRACKS = [
    { name: 'Morgue Lullaby', mood: 'bouncy, eerie nu-metal groove with clanky bass and dissonant chimes', style: 'korn',
      root: 55.00, bpm: 92, leadTone: 'bell', sections: [
      { bars: 2, g: '0m . . . 0m . . 0m . . 0m . 1m . . . | 0m . . . 0m . . 0m 0m . 6r . 5m . 0m .', b: '0 . . . 0 . . 0! . . 0 . 1 . . . | 0 . . . 0 . . 0! 0 . 6 . 5 . 0 .', d: 'K.H.sH.HK.H.S.K.|K.H.sH.HK.HKSMSH' },
      { bars: 4, g: '0m . . . 0m . . 0m . . 0m . 1m . . . | 0m . . . 0m . . 0m 0m . 6r . 5m . 0m . | 0m . 0m . . 0m . . 3m . . 0m . . 1m . | 0m . . 0m . 0m . . 6r . . . 5o . . .', b: '0 . . . 0 . . 0! . . 0 . 1 . . . | 0 . . . 0 . . 0! 0 . 6 . 5 . 0 . | 0 . 0 . . 0 . . 3 . . 0! . . 1 . | 0 . . 0 . 0 . . 6 . . . 5! . . .', d: 'K.H.S.HKK.H.S.KH|K.H.S.HKK.H.SKMS|K.H.S.HKKHH.S.KH|K.H.S.HK.H.HSM.C' },
      { bars: 4, g: '0m . 0m 0m . 0m . . 0s . . 0s . . 12h . | 0m . 0m 0m . 0m . . 1o . . . . . . . | 0m . 0m 0m . 0m . . 0s . . 0s . . 12h . | 0m . 0m . 3m . 0m . 6r . 5m . 1o . . .', b: '0 . 0 0 . 0 . . 0* . . 0* . . 0 . | 0 . 0 0 . 0 . . 1! . . . . . . . | 0 . 0 0 . 0 . . 0* . . 0* . . 0 . | 0 . 0 . 3 . 0 . 6 . 5 . 1! . . .', l: '. . . . 13 . . . . . . 18 . . . . | . . . . 13 . . 12 . . . . . . . . | . . . . 13 . . . . . . 18 . . . . | . . . . 6 . . . 7 . . . . . . .', d: 'K.HKS.K.K.H.S.KH|K.HKS.K.K.H.SMKH|K.HKS.K.K.H.S.KH|K.HKS.K.K.TTSM.C' },
      { bars: 2, g: '0o . . . . . . . . . . . . . . . | . . . . . . . . 6r . . . 5m . 0m .', b: '0! . . . . . . . . . . . . . . . | . . . . . . . . 6 . . . 5 . 0 .', l: '13 . . . . . 12 . . . . . . . . . | . . . . . . . . . . . . . . . .', d: 'C.......S.K.S.K.|........K.HKSMKH' },
      { bars: 4, g: '0m . . . 0m . . 0m . . 0m . 1m . . . | 0m . . . 0m . . 0m 0m . 6r . 5m . 0m . | 0m . 0m . . 0m . . 3m . . 0m . . 1m . | 0m . . 0m . 0m . . 6r . . . 5o . . .', b: '0 . . . 0 . . 0! . . 0 . 1 . . . | 0 . . . 0 . . 0! 0 . 6 . 5 . 0 . | 0 . 0 . . 0 . . 3 . . 0! . . 1 . | 0 . . 0 . 0 . . 6 . . . 5! . . .', d: 'K.H.S.HKK.H.S.KH|K.H.S.HKK.H.SKMS|K.H.S.HKKHH.S.KH|K.TTSSTTSM.CC.C.' } ] },

    { name: 'Velvet Coffin Waltz', mood: 'crushing Pantera-style groove-metal stomp in a lurching 3/4', style: 'pantera', waltz: true,
      root: 73.42, bpm: 126, leadTone: 'saw', sections: [
      { bars: 2, g: '0m . . 0m . . 0m . . 0m . . | 0m . . 0m . . 5o . . . . .', b: '0 . . 0 . . 0 . . 0 . . | 0 . . 0 . . 5 . . . . .', d: 'K.H.S.K.H.S.|K.H.S.C...M.' },
      { bars: 4, g: '0m . 0m 0m . 0m . . 0m . 3m . | 0m . 0m 0m . 0m . . 5m 5m . . | 0m . 0m 0m . 0m . . 0m . 3m . | 0m . 0m . 6r . 0m 0m 5o . . .', b: '0 . 0 0 . 0 . . 0 . 3 . | 0 . 0 0 . 0 . . 5 5 . . | 0 . 0 0 . 0 . . 0 . 3 . | 0 . 0 . 6 . 0 0 5 . . .', l: '. . . . . . . . . . . . | . . . . . . . . p . . . | . . . . . . . . . . . . | . . . . 6 . . . p . . .', d: 'K.KKS.K.KKS.|K.KKS.K.KKS.|K.KKS.K.KKS.|K.K.S.KKS.M.' },
      { bars: 4, g: '0m . . . . . 0m . . . . . | 0m . . . . . 1c . . . . . | 0m . . . . . 0m . . . . . | 6r . . . . . 5o . . . . .', b: '0 . . . . . 0 . . . . . | 0 . . . . . 1 . . . . . | 0 . . . . . 0 . . . . . | 6 . . . . . 5 . . . . .', d: 'C.....S.....|K.K...S.....|K.....S...K.|K.K.T.S.T.M.' },
      { bars: 4, g: '0m . 0m 0m . 0m . . 0m . 3m . | 0m . 0m 0m . 0m . . 5m 5m . . | 0m . 0m 0m . 0m . 0m 3m . 5m . | 0m . 0m . 6r . 5m . 0o . . .', b: '0 . 0 0 . 0 . . 0 . 3 . | 0 . 0 0 . 0 . . 5 5 . . | 0 . 0 0 . 0 . 0 3 . 5 . | 0 . 0 . 6 . 5 . 0 . . .', l: '. . . . . . . . . . 3 . | . . . . . . . . p . . . | . . . . . . . . . . . . | . . . . 6 . . . p . . .', d: 'K.KKS.KRKKS.|K.KKS.KRKKS.|K.KKS.KRKKS.|K.KTSSTTSMCC' } ] },

    { name: 'Fog Over the Bog', mood: 'relentless Slipknot-style assault with blast beats and keg-metal hits', style: 'slipknot',
      root: 61.74, bpm: 176, leadTone: 'saw', sections: [
      { bars: 2, g: '. . . . . . . . . . . . . . . . | 0m 0m 0m 0m 0m 0m 0m 0m 0m 0m 0m 0m 0m 0m 0m 0m', b: '. . . . . . . . . . . . . . . . | 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0', d: 'M...M...M...M..M|DDDDDDDDDDDDDDDS' },
      { bars: 4, g: '0m 0m 0m 0m 0m 0m 0m 0m 0m 0m 0m 0m 1c 1c 0m 0m | 0m 0m 0m 0m 0m 0m 0m 0m 3m 3m 0m 0m 6r . 5m . | 0m 0m 0m 0m 0m 0m 0m 0m 0m 0m 0m 0m 1c 1c 0m 0m | 0m 0m 0m 0m 0m 0m 0m 0m 6r 6r 5m 5m 1c 1c 0o .', b: '0 0 0 0 0 0 0 0 0 0 0 0 1 1 0 0 | 0 0 0 0 0 0 0 0 3 3 0 0 6 . 5 . | 0 0 0 0 0 0 0 0 0 0 0 0 1 1 0 0 | 0 0 0 0 0 0 0 0 6 6 5 5 1 1 0 .', d: 'KSKSKSKSKSKSKSKS|KSKSKSKSKSKSKSKS|KSKSKSKSKSKSKSKS|KSKSKSKSDDDDDDDC' },
      { bars: 4, g: '0m 0m 0m 0m 0m 0m 0m 0m 0m 0m 0m 0m 1c 0m 1c 0m | 0m 0m 0m 0m 0m 0m 0m 0m 3m 3m 3m 3m 2m 2m 1c 1c | 0m 0m 0m 0m 0m 0m 0m 0m 0m 0m 0m 0m 1c 0m 1c 0m | 6r . 6r . 5m . 5m . 1c 1c 1c 1c 0o . . .', b: '0 0 0 0 0 0 0 0 0 0 0 0 1 0 1 0 | 0 0 0 0 0 0 0 0 3 3 3 3 2 2 1 1 | 0 0 0 0 0 0 0 0 0 0 0 0 1 0 1 0 | 6 . 6 . 5 . 5 . 1 1 1 1 0 . . .', l: '12 . 13 . . . 12 . . . 18 . . . 13 . | . . . . . . . . . . . . . . . . | 12 . 13 . . . 12 . . . 18 . . . 13 . | . . . . . . . . . . . . . . . .', d: 'DSKSKSKSDSKSKSKS|DSKSKSKSDSKSKSKS|DSKSKSKSDSKSKSKS|K.S.K.S.DDDDDDDC' },
      { bars: 2, g: '0o . . . . . . . 0m 0m 0m 0m 0m 0m 0m 0m | 6r . . . 5m . . . 1c . . . 0o . . .', b: '0 . . . . . . . 0 0 0 0 0 0 0 0 | 6 . . . 5 . . . 1 . . . 0 . . .', d: 'C.......M.M.M.M.|M...M...M.M.SMCC' },
      { bars: 4, g: '0m 0m 0m 0m 0m 0m 0m 0m 0m 0m 0m 0m 1c 1c 0m 0m | 0m 0m 0m 0m 0m 0m 0m 0m 3m 3m 0m 0m 6r . 5m . | 0m 0m 0m 0m 0m 0m 0m 0m 0m 0m 0m 0m 1c 1c 0m 0m | 0m 0m 0m 0m 0m 0m 0m 0m 6r 6r 5m 5m 1c 1c 0o .', b: '0 0 0 0 0 0 0 0 0 0 0 0 1 1 0 0 | 0 0 0 0 0 0 0 0 3 3 0 0 6 . 5 . | 0 0 0 0 0 0 0 0 0 0 0 0 1 1 0 0 | 0 0 0 0 0 0 0 0 6 6 5 5 1 1 0 .', d: 'KSKSKSKSKSKSKSKS|KSKSKSKSKSKSKSKS|DSKSKSKSDSKSKSKS|KSKSDDDDTTTTSMCC' } ] },

    { name: 'Candlelit Specimens', mood: 'eerie nu-metal bounce with tritone chimes and slappy low bass', style: 'korn',
      root: 58.27, bpm: 100, leadTone: 'bell', sections: [
      { bars: 2, g: '0m . . 0m . . . 0m . . 0m . . . . . | 0m . . 0m . . . 0m . . 6r . . . 5m .', b: '0 . . 0 . . . 0! . . 0 . . . . . | 0 . . 0 . . . 0! . . 6 . . . 5 .', d: 'K.H.K.HKS.H.K.H.|K.H.K.HKS.H.KMSH' },
      { bars: 4, g: '0m . . 0m . . 0m . . . 0m . 3m . . . | 0m . . 0m . . 0m . . . 1c . 0m . . . | 0m . . 0m . . 0m . . . 0m . 3m . . . | 0m . . 0m . 0m . . 6r . . . 5o . 1c .', b: '0 . . 0 . . 0 . . . 0 . 3 . . . | 0 . . 0 . . 0 . . . 1 . 0 . . . | 0 . . 0 . . 0 . . . 0 . 3 . . . | 0 . . 0 . 0! . . 6 . . . 5! . 1 .', d: 'K.HKSKH.K.HKS.KH|K.HKSKH.K.HKS.MH|K.HKSKH.K.HKS.KH|K.HKSKH.K.TTSM.C' },
      { bars: 4, g: '0s . . . 0s . . . 6r . . . . . . . | 0s . . . 0s . . . 1o . . . . . . . | 0s . . . 0s . . . 6r . . . . . . . | 0m . 0m . 3m . 0m . 6r . 5m . 0o . . .', b: '0* . . . 0* . . . 6 . . . . . . . | 0* . . . 0* . . . 1! . . . . . . . | 0* . . . 0* . . . 6 . . . . . . . | 0 . 0 . 3 . 0 . 6 . 5 . 0! . . .', l: '18 . . . . . 19 . . . . . 18 . . . | 13 . . . . . 12 . . . . . . . . . | 18 . . . . . 19 . . . . . 24 . . . | . . . . . . . . 6 . . . . . . .', d: 'K...S...K...S...|K...S...K.K.S.KH|K...S...K...S...|K.K.S.K.K.TTSM.C' },
      { bars: 2, g: '. . . . . . . . . . . . . . . . | . . . . . . . . 6r . . . 5m . 1c .', b: '. . . . . . . . . . . . . . . . | . . . . . . . . 6 . . . 5 . 1 .', l: '13 . . . . . . . 19 . . . . . . . | . . . . . . . . . . . . . . . .', d: 'C.......S.......|........K.HKSMKH' },
      { bars: 4, g: '0m . . 0m . . 0m . . . 0m . 3m . . . | 0m . . 0m . . 0m . . . 1c . 0m . . . | 0m . . 0m . . 0m . . . 0m . 3m . . . | 0m . . 0m . 0m . . 6r . . . 5o . 1c .', b: '0 . . 0 . . 0 . . . 0 . 3 . . . | 0 . . 0 . . 0 . . . 1 . 0 . . . | 0 . . 0 . . 0 . . . 0 . 3 . . . | 0 . . 0 . 0! . . 6 . . . 5! . 1 .', d: 'K.HKSKH.K.HKS.KH|K.HKSKH.K.HKS.MH|K.HKSKH.K.HKS.KH|K.TTSSTTKKSMCC..' } ] },

    { name: 'Midnight Mailroom', mood: 'Flagger\'s late shift: driving Slipknot-style chugs with industrial keg hits', style: 'slipknot',
      root: 55.00, bpm: 150, leadTone: 'saw', sections: [
      { bars: 2, g: '0m 0m . 0m 0m . 0m 0m . 0m 0m . 0m 0m . . | 0m 0m . 0m 0m . 0m 0m . 0m 0m . 1c 1c 0o .', b: '0 0 . 0 0 . 0 0 . 0 0 . 0 0 . . | 0 0 . 0 0 . 0 0 . 0 0 . 1 1 0 .', d: 'K.M.S.M.K.M.S.M.|K.M.S.M.K.M.SMMM' },
      { bars: 4, g: '0m 0m 0m . 0m 0m 0m . 0m 0m 0m . 0m 0m 1c . | 0m 0m 0m . 0m 0m 0m . 3m 3m . . 2m 1c 0m . | 0m 0m 0m . 0m 0m 0m . 0m 0m 0m . 0m 0m 1c . | 0m 0m 0m 0m 0m 0m 0m 0m 6r . 5m . 1c 0m 0o .', b: '0 0 0 . 0 0 0 . 0 0 0 . 0 0 1 . | 0 0 0 . 0 0 0 . 3 3 . . 2 1 0 . | 0 0 0 . 0 0 0 . 0 0 0 . 0 0 1 . | 0 0 0 0 0 0 0 0 6 . 5 . 1 0 0 .', d: 'KKS.KKS.KKS.KKS.|KKS.KKS.KKS.KKSM|KKS.KKS.KKS.KKS.|KKS.KKS.DDDDTT.C' },
      { bars: 4, g: '0m 0m 0m 0m 0m 0m 0m 0m 0m 0m 0m 0m 0m 0m 0m 0m | 0m 0m 0m 0m 0m 0m 0m 0m 0m 0m 0m 0m 0m 0m 0m 0m | 0m 0m 0m 0m 0m 0m 0m 0m 1c 1c 1c 1c 1c 1c 1c 1c | 3m 3m 2m 2m 1c 1c 0m 0m 6r . . . 0o . . .', b: '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 | 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 | 0 0 0 0 0 0 0 0 1 1 1 1 1 1 1 1 | 3 3 2 2 1 1 0 0 6 . . . 0 . . .', l: '. . . . 13 . . . . . . . 12 . . . | . . . . 13 . . . . . . . 12 . . . | . . . . 15 . . . . . . . 13 . . . | . . . . . . . . . . . . . . . .', d: 'DSKSKSKSDSKSKSKS|DSKSKSKSDSKSKSKS|DSKSKSKSDSKSKSKS|KSKSKSKSDDDDDMCC' },
      { bars: 2, g: '0o . . . . . . . . . . . . . . . | . . . . . . . . . . . . 0m 0m 0m 0m', b: '0 . . . . . . . . . . . . . . . | . . . . . . . . . . . . 0 0 0 0', d: 'C.......M...M...|M.M.M.M.M.M.S..S' },
      { bars: 4, g: '0m 0m 0m . 0m 0m 0m . 0m 0m 0m . 0m 0m 1c . | 0m 0m 0m . 0m 0m 0m . 3m 3m . . 2m 1c 0m . | 0m 0m 0m . 0m 0m 0m . 0m 0m 0m . 0m 0m 1c . | 0m 0m 0m 0m 0m 0m 0m 0m 6r . 5m . 1c 0m 0o .', b: '0 0 0 . 0 0 0 . 0 0 0 . 0 0 1 . | 0 0 0 . 0 0 0 . 3 3 . . 2 1 0 . | 0 0 0 . 0 0 0 . 0 0 0 . 0 0 1 . | 0 0 0 0 0 0 0 0 6 . 5 . 1 0 0 .', d: 'KKS.KKS.KKS.KKS.|KKS.KKS.KKS.KKSM|KKS.KKS.KKS.KKS.|KKSMDDDDTTTTSMCC' } ] },

    { name: 'Spirit Board Static', mood: 'slow, crushing Pantera-style half-time breakdown with pinch-harmonic squeals', style: 'pantera',
      root: 61.74, bpm: 112, leadTone: 'saw', sections: [
      { bars: 2, g: '. . . . . . . . . . . . . . . . | 0m . 0m . 0m . 0m . 0m . 0m . 1c . 0m .', b: '. . . . . . . . . . . . . . . . | 0 . 0 . 0 . 0 . 0 . 0 . 1 . 0 .', l: 'p . . . . . . . . . . . . . . . | . . . . . . . . . . . . . . . .', d: 'M.......M.....M.|K.K.K.K.S.K.K.S.' },
      { bars: 4, g: '0m . 0m 0m . . 0m . 0m . 0m . . 0m 3m . | 0m . 0m 0m . . 0m . 0m . 0m . 5m . 6r . | 0m . 0m 0m . . 0m . 0m . 0m . . 0m 3m . | 0m . 0m . 1c . 0m . 6r . . . 5o . . .', b: '0 . 0 0 . . 0 . 0 . 0 . . 0 3 . | 0 . 0 0 . . 0 . 0 . 0 . 5 . 6 . | 0 . 0 0 . . 0 . 0 . 0 . . 0 3 . | 0 . 0 . 1 . 0 . 6 . . . 5 . . .', l: '. . . . . . . . . . . . . . p . | . . . . . . . . . . . . . . . . | . . . . . . . . . . . . . . p . | . . . . . . . . 6 . . . p . . .', d: 'K.KK.K..KRK.K.KS|K.KK.K..KRK.K.KS|K.KK.K..KRK.K.KS|K.K.K.K.S.TTSM.C' },
      { bars: 4, g: '0o . . . . . . . . . 0m . . . . . | . . 0m . . . . . 1c . . . . . . . | 0o . . . . . . . . . 0m . . . . . | 6r . . . . . 5m . . . 1c . . . 0o .', b: '0 . . . . . . . . . 0 . . . . . | . . 0 . . . . . 1 . . . . . . . | 0 . . . . . . . . . 0 . . . . . | 6 . . . . . 5 . . . 1 . . . 0 .', l: 'p . . . . . . . . . . . . . . . | . . . . . . . . . . . . . . . . | p . . . . . . . . . . . . . . . | . . . . . . . . . . . . . . p .', d: 'C.........K.....|..K.....K.......|C.........K.....|K...K...S.T.SMCC' },
      { bars: 4, g: '0m . 0m 0m . . 0m . 0m . 0m . . 0m 3m . | 0m . 0m 0m . . 0m . 0m . 0m . 5m . 6r . | 0m . 0m 0m . . 0m . 0m . 0m . . 0m 3m . | 0m 0m 0m 0m 1c 1c 1c 1c 6r . 5m . 0o . . .', b: '0 . 0 0 . . 0 . 0 . 0 . . 0 3 . | 0 . 0 0 . . 0 . 0 . 0 . 5 . 6 . | 0 . 0 0 . . 0 . 0 . 0 . . 0 3 . | 0 0 0 0 1 1 1 1 6 . 5 . 0 . . .', l: '. . . . . . . . . . . . . . p . | . . . . . . . . . . . . . . . . | . . . . . . . . . . . . . . p . | . . . . . . . . 6 . . . p . . .', d: 'K.KK.K..KRK.K.KS|K.KK.K..KRK.K.KS|KDKD.K..KRK.K.KS|KDKD.K..SSTTSMCC' } ] }
  ];
  TRACKS[4].sections[3].g = '0o . . . . . . . . . . . . . . . | . . . . . . . . . . . . 0m 0m 0m 0m';

  function load() { try { var s = JSON.parse(localStorage.getItem(KEY)); if (s) return s; } catch (e) {} return { on: false, track: 0, vol: 0.5 }; }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  var st = load();
  var ctx = null, master = null, nodes = [], timer = null, playing = false;
  var noiseBuf = null;

  function noise(c) { if (noiseBuf && noiseBuf.sampleRate === c.sampleRate) return noiseBuf; var len = c.sampleRate * 2, b = c.createBuffer(1, len, c.sampleRate), d = b.getChannelData(0); for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1; noiseBuf = b; return b; }
  function impulse(c, secs) { var len = Math.floor(c.sampleRate * secs), b = c.createBuffer(2, len, c.sampleRate); for (var ch = 0; ch < 2; ch++) { var d = b.getChannelData(ch); for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2); } return b; }
  // Asymmetric soft-clip curve: high gain, rounded peaks (tube-like), no hard digital edges.
  function curve(drive, asym) { var n = 4096, cv = new Float32Array(n); for (var i = 0; i < n; i++) { var x = i * 2 / (n - 1) - 1; var k = x >= 0 ? drive : drive * asym; cv[i] = Math.tanh(k * x) / Math.tanh(k * 0.8); } return cv; }
  function keep(n) { nodes.push(n); return n; }

  // Guitar voice: dual detuned saws -> pre-EQ -> high-gain shaper -> cab (lowpass ~3.3k, mid bite, low cut) -> bus
  function guitarRig(c, style, dest, send) {
    var inp = c.createGain();
    var hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 75; hp.Q.value = 0.7;
    var pre = c.createBiquadFilter(); pre.type = 'peaking'; pre.frequency.value = 900; pre.Q.value = 0.9; pre.gain.value = 4;
    var sh = c.createWaveShaper(); sh.curve = curve(style === 'korn' ? 14 : 20, 0.7); sh.oversample = '4x';
    var cab = c.createBiquadFilter(); cab.type = 'lowpass'; cab.frequency.value = style === 'pantera' ? 3600 : style === 'korn' ? 3000 : 3300; cab.Q.value = 0.8;
    var mid = c.createBiquadFilter(); mid.type = 'peaking'; mid.frequency.value = style === 'korn' ? 500 : 1100; mid.Q.value = style === 'korn' ? 1.1 : 0.8; mid.gain.value = style === 'korn' ? -5 : 3.5;
    var low = c.createBiquadFilter(); low.type = 'lowshelf'; low.frequency.value = 160; low.gain.value = style === 'korn' ? 3 : 1;
    var out = c.createGain(); out.gain.value = 0.34;
    inp.connect(hp); hp.connect(pre); pre.connect(sh); sh.connect(cab); cab.connect(mid); mid.connect(low); low.connect(out); out.connect(dest);
    var rs = c.createGain(); rs.gain.value = 0.12; out.connect(rs); rs.connect(send);
    return keep(inp);
  }
  function guitar(c, rig, t, when, semis, kind, dur) {
    var f0 = t.root * Math.pow(2, semis / 12), muted = kind === 'm' || kind === 'c';
    var ivs = kind === 'r' ? [0, 6, 12] : kind === '2' ? [0, 1, 12] : kind === 's' ? [0, 12] : [0, 7, 12];
    var len = muted ? Math.min(dur * 0.55, 0.11) : kind === 'o' || kind === 'r' || kind === '2' ? Math.min(dur * 3.2, 1.4) : Math.min(dur * 1.6, 0.5);
    if (kind === 'h') len = Math.min(dur * 2.2, 0.7);
    var g = c.createGain();
    var peak = muted ? 0.55 : 0.42;
    g.gain.setValueAtTime(0.0001, when); g.gain.exponentialRampToValueAtTime(peak, when + 0.004);
    g.gain.exponentialRampToValueAtTime(muted ? 0.02 : 0.12, when + len * 0.6); g.gain.exponentialRampToValueAtTime(0.0001, when + len);
    if (muted) { var lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(1400, when); lp.frequency.exponentialRampToValueAtTime(420, when + len); lp.Q.value = 1.2; g.connect(lp); lp.connect(rig); }
    else g.connect(rig);
    ivs.forEach(function (iv, j) {
      [-7, 7].forEach(function (dt) {
        var o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f0 * Math.pow(2, iv / 12); o.detune.value = dt + (j ? 2 : 0);
        if (kind === 'c') { var bf = o.frequency.value; o.frequency.setValueAtTime(bf * Math.pow(2, 1 / 12), when); o.frequency.exponentialRampToValueAtTime(bf, when + 0.05); }
        var og = c.createGain(); og.gain.value = iv === 12 ? 0.12 : 0.2; o.connect(og); og.connect(g); o.start(when); o.stop(when + len + 0.03);
      });
    });
    if (kind === 'h') { // pinch harmonic: squealing upper partial over the chord
      var h = c.createOscillator(); h.type = 'triangle'; h.frequency.value = f0 * 6; var hg = c.createGain();
      hg.gain.setValueAtTime(0.0001, when); hg.gain.exponentialRampToValueAtTime(0.16, when + 0.01); hg.gain.exponentialRampToValueAtTime(0.0001, when + len);
      h.connect(hg); hg.connect(rig); h.start(when); h.stop(when + len + 0.03);
    }
  }
  function pinch(c, dest, t, when, semis) { // lead pinch-harmonic squeal
    var f = t.root * 4 * Math.pow(2, semis / 12), len = 0.55;
    var o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(f * 1.06, when); o.frequency.exponentialRampToValueAtTime(f, when + 0.08);
    o.frequency.setValueAtTime(f, when + 0.3); o.frequency.linearRampToValueAtTime(f * 0.97, when + len);
    var vib = c.createOscillator(), vg = c.createGain(); vib.frequency.value = 6.5; vg.gain.value = f * 0.012; vib.connect(vg); vg.connect(o.frequency);
    var sh = c.createWaveShaper(); sh.curve = curve(6, 0.85); sh.oversample = '2x';
    var bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = Math.min(f * 1.5, 3200); bp.Q.value = 1.4;
    var g = c.createGain(); g.gain.setValueAtTime(0.0001, when); g.gain.exponentialRampToValueAtTime(0.16, when + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, when + len);
    o.connect(sh); sh.connect(bp); bp.connect(g); g.connect(dest); o.start(when); vib.start(when); o.stop(when + len + 0.03); vib.stop(when + len + 0.03);
  }
  function chime(c, dest, send, t, when, semis, tone) { // eerie high-register dissonant stab / harmonic
    var f = t.root * 8 * Math.pow(2, semis / 12), len = tone === 'bell' ? 0.9 : 0.4;
    var g = c.createGain(); g.gain.setValueAtTime(0.0001, when); g.gain.exponentialRampToValueAtTime(tone === 'bell' ? 0.07 : 0.06, when + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, when + len);
    var lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 4200; g.connect(lp); lp.connect(dest); var sd = c.createGain(); sd.gain.value = 0.5; lp.connect(sd); sd.connect(send);
    (tone === 'bell' ? [[1, 'sine', 1], [2.76, 'sine', 0.35], [5.4, 'sine', 0.12]] : [[1, 'sawtooth', 0.5], [1.004, 'square', 0.25]]).forEach(function (p) {
      var o = c.createOscillator(); o.type = p[1]; o.frequency.value = f * p[0]; var og = c.createGain(); og.gain.value = p[2]; o.connect(og); og.connect(g); o.start(when); o.stop(when + len + 0.03);
    });
  }
  function bassRig(c, style, dest) {
    var inp = c.createGain();
    var sh = c.createWaveShaper(); sh.curve = curve(style === 'korn' ? 5 : 3.5, 0.6); sh.oversample = '2x';
    var lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = style === 'korn' ? 2200 : 1400; lp.Q.value = 0.7;
    var out = c.createGain(); out.gain.value = 0.3;
    inp.connect(sh); sh.connect(lp); lp.connect(out); out.connect(dest); return keep(inp);
  }
  function bass(c, rig, dest, t, when, semis, accent, dead, dur) {
    var f = t.root * Math.pow(2, semis / 12), len = dead ? 0.05 : Math.min(dur * 0.95, 0.45);
    var g = c.createGain(); g.gain.setValueAtTime(0.0001, when); g.gain.exponentialRampToValueAtTime(accent ? 0.95 : 0.75, when + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, when + len);
    g.connect(rig);
    if (!dead) {
      var o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.connect(g); o.start(when); o.stop(when + len + 0.02);
      var sub = c.createOscillator(); sub.type = 'sine'; sub.frequency.value = f; var sg = c.createGain(); sg.gain.value = 0.9; sub.connect(sg); sg.connect(g); sub.start(when); sub.stop(when + len + 0.02);
    }
    if (accent || dead) { // clanky slap: short metallic string-click transient
      var n = c.createBufferSource(); n.buffer = noise(c); var bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 2600; bp.Q.value = 1.6;
      var ng = c.createGain(); ng.gain.setValueAtTime(accent ? 0.32 : 0.14, when); ng.gain.exponentialRampToValueAtTime(0.0001, when + 0.035);
      n.connect(bp); bp.connect(ng); ng.connect(dest); n.start(when); n.stop(when + 0.05);
      var ck = c.createOscillator(); ck.type = 'square'; ck.frequency.value = f * 8; var cg = c.createGain(); cg.gain.setValueAtTime(accent ? 0.08 : 0.03, when); cg.gain.exponentialRampToValueAtTime(0.0001, when + 0.03);
      ck.connect(cg); cg.connect(dest); ck.start(when); ck.stop(when + 0.04);
    }
  }
  // ---- drums ----
  function kick(c, dest, when, vel) {
    var o = c.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(150, when); o.frequency.exponentialRampToValueAtTime(46, when + 0.06);
    var g = c.createGain(); g.gain.setValueAtTime(0.0001, when); g.gain.exponentialRampToValueAtTime(1.0 * vel, when + 0.003); g.gain.exponentialRampToValueAtTime(0.0001, when + 0.26);
    o.connect(g); g.connect(dest); o.start(when); o.stop(when + 0.28);
    var n = c.createBufferSource(); n.buffer = noise(c); var hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 2500;
    var ng = c.createGain(); ng.gain.setValueAtTime(0.35 * vel, when); ng.gain.exponentialRampToValueAtTime(0.0001, when + 0.018);
    n.connect(hp); hp.connect(ng); ng.connect(dest); n.start(when); n.stop(when + 0.03);
  }
  function snare(c, dest, send, when, vel) {
    var o = c.createOscillator(); o.type = 'triangle'; o.frequency.setValueAtTime(210, when); o.frequency.exponentialRampToValueAtTime(150, when + 0.08);
    var og = c.createGain(); og.gain.setValueAtTime(0.55 * vel, when); og.gain.exponentialRampToValueAtTime(0.0001, when + 0.12); o.connect(og); og.connect(dest); o.start(when); o.stop(when + 0.14);
    var n = c.createBufferSource(); n.buffer = noise(c); var bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1900; bp.Q.value = 0.6;
    var hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 900;
    var g = c.createGain(); g.gain.setValueAtTime(0.7 * vel, when); g.gain.exponentialRampToValueAtTime(0.0001, when + (vel < 0.5 ? 0.08 : 0.2));
    n.connect(bp); bp.connect(hp); hp.connect(g); g.connect(dest); var sd = c.createGain(); sd.gain.value = 0.25; g.connect(sd); sd.connect(send); n.start(when); n.stop(when + 0.22);
  }
  function cym(c, dest, when, kind) { // H hat, O open hat, R ride, C crash
    var len = kind === 'H' ? 0.045 : kind === 'O' ? 0.28 : kind === 'R' ? 0.5 : 1.3, amp = kind === 'C' ? 0.3 : kind === 'R' ? 0.16 : 0.14;
    var n = c.createBufferSource(); n.buffer = noise(c); var hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = kind === 'C' ? 4500 : 7000;
    var g = c.createGain(); g.gain.setValueAtTime(amp, when); g.gain.exponentialRampToValueAtTime(0.0001, when + len);
    n.connect(hp); hp.connect(g); g.connect(dest); n.start(when); n.stop(when + len + 0.02);
    if (kind === 'R' || kind === 'C') { [1, 1.48, 2.11].forEach(function (r) { var o = c.createOscillator(); o.type = 'square'; o.frequency.value = (kind === 'R' ? 520 : 330) * r; var og = c.createGain(); og.gain.setValueAtTime(0.018, when); og.gain.exponentialRampToValueAtTime(0.0001, when + len * 0.8); o.connect(og); og.connect(g); o.start(when); o.stop(when + len); }); }
  }
  function keg(c, dest, send, when) { // dark industrial metallic / keg hit
    var len = 0.45, g = c.createGain(); g.gain.setValueAtTime(0.0001, when); g.gain.exponentialRampToValueAtTime(0.42, when + 0.002); g.gain.exponentialRampToValueAtTime(0.0001, when + len);
    var bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1300; bp.Q.value = 0.8;
    g.connect(bp); bp.connect(dest); var sd = c.createGain(); sd.gain.value = 0.35; bp.connect(sd); sd.connect(send);
    [187, 291, 443, 617, 941].forEach(function (f, i) { var o = c.createOscillator(); o.type = i % 2 ? 'square' : 'triangle'; o.frequency.setValueAtTime(f * 1.03, when); o.frequency.exponentialRampToValueAtTime(f, when + 0.05); var og = c.createGain(); og.gain.value = 0.22 / (i + 1) + 0.05; o.connect(og); og.connect(g); o.start(when); o.stop(when + len + 0.02); });
    var n = c.createBufferSource(); n.buffer = noise(c); var ng = c.createGain(); ng.gain.setValueAtTime(0.3, when); ng.gain.exponentialRampToValueAtTime(0.0001, when + 0.05); n.connect(ng); ng.connect(g); n.start(when); n.stop(when + 0.06);
    var b = c.createOscillator(); b.type = 'sine'; b.frequency.setValueAtTime(120, when); b.frequency.exponentialRampToValueAtTime(55, when + 0.1); var bg = c.createGain(); bg.gain.setValueAtTime(0.5, when); bg.gain.exponentialRampToValueAtTime(0.0001, when + 0.2); b.connect(bg); bg.connect(dest); b.start(when); b.stop(when + 0.22);
  }
  function tom(c, dest, when, f) {
    var o = c.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(f * 1.4, when); o.frequency.exponentialRampToValueAtTime(f, when + 0.08);
    var g = c.createGain(); g.gain.setValueAtTime(0.0001, when); g.gain.exponentialRampToValueAtTime(0.7, when + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, when + 0.35);
    o.connect(g); g.connect(dest); o.start(when); o.stop(when + 0.37);
  }

  function parseBars(str, spb) { return str.split('|').map(function (bar) { var toks = bar.trim().split(/\s+/); while (toks.length < spb) toks.push('.'); return toks; }); }
  function buildSong(t) {
    var spb = t.waltz ? 12 : 16, bars = [];
    t.sections.forEach(function (s) {
      var g = parseBars(s.g, spb), b = parseBars(s.b, spb), l = s.l ? parseBars(s.l, spb) : null;
      var d = s.d.split('|').map(function (x) { return x.trim(); });
      for (var i = 0; i < s.bars; i++) { var k = i % g.length; bars.push({ g: g[k], b: b[k % b.length], l: l ? l[k % l.length] : null, d: d[k % d.length] }); }
    });
    return { spb: spb, bars: bars };
  }

  function start() {
    if (!AC) return false;
    if (!ctx) { ctx = new AC(); }
    if (ctx.state === 'suspended') ctx.resume();
    stopNodes();
    var t = TRACKS[((st.track % TRACKS.length) + TRACKS.length) % TRACKS.length];
    var song = buildSong(t), spb = song.spb;

    // master bus: glue compressor -> brickwall-style limiter -> destination
    master = ctx.createGain(); master.gain.value = 0; master.gain.linearRampToValueAtTime(st.vol * 0.5, ctx.currentTime + 1.2);
    var comp = ctx.createDynamicsCompressor(); comp.threshold.value = -16; comp.knee.value = 6; comp.ratio.value = 4; comp.attack.value = 0.004; comp.release.value = 0.14;
    var lim = ctx.createDynamicsCompressor(); lim.threshold.value = -2; lim.knee.value = 0; lim.ratio.value = 20; lim.attack.value = 0.001; lim.release.value = 0.06;
    master.connect(comp); comp.connect(lim); lim.connect(ctx.destination);
    var rev = ctx.createConvolver(); rev.buffer = impulse(ctx, 1.6); keep(rev);
    var wet = ctx.createGain(); wet.gain.value = 0.16; rev.connect(wet); wet.connect(master);
    var bus = ctx.createGain(); bus.gain.value = 1; bus.connect(master); keep(bus);
    var drums = ctx.createGain(); drums.gain.value = 0.8; drums.connect(master); keep(drums);
    var gRig = guitarRig(ctx, t.style, bus, rev);
    var bRig = bassRig(ctx, t.style, bus);
    var lead = ctx.createGain(); lead.gain.value = 1; lead.connect(bus); keep(lead);
    keep(master);

    var stepDur = (60 / t.bpm) / 4, step = 0, nextTime = ctx.currentTime + 0.08;
    function scheduleStep(s, when) {
      var bar = song.bars[Math.floor(s / spb) % song.bars.length], i = s % spb;
      var gTok = bar.g[i] || '.', bTok = bar.b[i] || '.', lTok = bar.l ? (bar.l[i] || '.') : '.', dch = bar.d.charAt(i) || '.';
      var nx = function (arr, j) { for (var k = 1; k < spb; k++) { if ((arr[(j + k) % arr.length] || '.') !== '.') return k; } return spb; };
      if (gTok !== '.') { var gm = /^(-?\d+)(.*)$/.exec(gTok); if (gm) guitar(ctx, gRig, t, when, +gm[1], gm[2] || 'm', stepDur * nx(bar.g, i)); }
      if (bTok !== '.') { var bm = /^(-?\d+)([!*]?)$/.exec(bTok); if (bm) bass(ctx, bRig, bus, t, when, +bm[1], bm[2] === '!', bm[2] === '*', stepDur * nx(bar.b, i)); }
      if (lTok !== '.') { if (lTok === 'p') pinch(ctx, lead, t, when, 12); else if (/^-?\d+$/.test(lTok)) chime(ctx, lead, rev, t, when, +lTok, t.leadTone); }
      if (dch === 'K') kick(ctx, drums, when, 1);
      else if (dch === 'D') { kick(ctx, drums, when, 0.95); kick(ctx, drums, when + stepDur / 2, 0.85); }
      else if (dch === 'S') snare(ctx, drums, rev, when, 1);
      else if (dch === 's') snare(ctx, drums, rev, when, 0.35);
      else if (dch === 'H' || dch === 'O' || dch === 'R' || dch === 'C') cym(ctx, drums, when, dch);
      else if (dch === 'M') keg(ctx, drums, rev, when);
      else if (dch === 'T') tom(ctx, drums, when, i < spb / 2 ? 150 : 105);
      // double-kick under blast snares keeps the blast driving
      if (dch === 'S' && t.style === 'slipknot' && t.bpm >= 150 && bar.d.indexOf('KSKS') >= 0) kick(ctx, drums, when, 0.8);
    }
    function tick() {
      if (!playing) return;
      while (nextTime < ctx.currentTime + 0.18) { scheduleStep(step, nextTime); nextTime += stepDur; step++; }
      if (nextTime < ctx.currentTime) nextTime = ctx.currentTime + 0.02; // tab was backgrounded: resync instead of bursting
      timer = setTimeout(tick, 40);
    }
    playing = true; tick();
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
