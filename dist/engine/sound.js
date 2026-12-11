// NeoN+1 engine/sound.js: Sound effects (generated).
'use strict';
NEON_FILES.push(['engine/sound.js', 'v16.92']);

// ---------------- Sound ----------------
// Everything is synthesized with Web Audio. Two buses: effects and music,
// each with its own on/off and volume.
const Sound = (() => {
  let ac = null, sfxBus = null, noiseBuf = null;
  function init() {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    try {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      sfxBus = ac.createGain(); sfxBus.connect(ac.destination);
      noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
      const ch = noiseBuf.getChannelData(0);
      for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1;
      Music.init(ac, ac.destination, noiseBuf);
      levels();
    } catch (e) { ac = null; }
  }
  // Apply the volume settings to both buses.
  function levels() {
    if (!ac) return;
    sfxBus.gain.setTargetAtTime(save.muted ? 0 : 0.16 * save.sfxVol, ac.currentTime, 0.02);
    Music.volume();
  }
  function tone(freq, dur, { type = 'square', vol = 1, slide = 0, delay = 0 } = {}) {
    if (!ac || save.muted) return;
    const t = ac.currentTime + delay;
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, freq * slide), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(sfxBus);
    o.start(t); o.stop(t + dur + 0.02);
  }
  // Filtered noise; `to` sweeps the filter (for risers).
  function noise(dur, { vol = 0.5, freq = 1000, to = 0, delay = 0, type = 'bandpass' } = {}) {
    if (!ac || save.muted) return;
    const t = ac.currentTime + delay;
    const s = ac.createBufferSource(); s.buffer = noiseBuf;
    const f = ac.createBiquadFilter(); f.type = type; f.frequency.setValueAtTime(freq, t); f.Q.value = 0.8;
    if (to) f.frequency.exponentialRampToValueAtTime(to, t + dur);
    const g = ac.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(sfxBus);
    s.start(t); s.stop(t + dur + 0.02);
  }
  // A brass-ish voice: detuned saws + a square through a filter that opens on the attack,
  // with vibrato coming in on long notes.
  function brass(freq, dur, { vol = 0.12, delay = 0 } = {}) {
    if (!ac || save.muted) return;
    const t = ac.currentTime + delay;
    const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.Q.value = 2;
    f.frequency.setValueAtTime(300, t);
    f.frequency.exponentialRampToValueAtTime(3400, t + 0.05);
    f.frequency.exponentialRampToValueAtTime(1500, t + Math.max(0.1, dur * 0.6));
    const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.03);
    g.gain.setValueAtTime(vol, t + Math.max(0.04, dur - 0.08));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    const lfo = ac.createOscillator(), lg = ac.createGain();
    lfo.frequency.value = 5.5;
    lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(dur > 0.4 ? 14 : 0, t + dur * 0.7);
    lfo.connect(lg);
    for (const [type, det] of [['sawtooth', -7], ['sawtooth', 7], ['square', 0]]) {
      const o = ac.createOscillator(); o.type = type;
      o.frequency.setValueAtTime(freq, t); o.detune.value = det;
      lg.connect(o.detune);
      o.connect(f); o.start(t); o.stop(t + dur + 0.02);
    }
    lfo.start(t); lfo.stop(t + dur + 0.02);
    f.connect(g); g.connect(sfxBus);
  }
  const arp = (notes, step, opts) => notes.forEach((f, i) => tone(f, 0.12, Object.assign({ type: 'triangle', vol: 0.4, delay: i * step }, opts)));
  const chord = (notes, dur, opts) => notes.forEach(f => tone(f, dur, opts));
  // A tone that swells in (attack seconds) and fades out, for hums, organs and choirs (tone() hits at once).
  function swell(freq, dur, { type = 'sine', vol = 0.2, attack = 0.2, slide = 0, delay = 0, lp = 0 } = {}) {
    if (!ac || save.muted) return;
    const t = ac.currentTime + delay, a = Math.min(attack, dur * 0.8);
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, freq * slide), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    let out = o;
    if (lp) { const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = lp; o.connect(f); out = f; }
    out.connect(g); g.connect(sfxBus);
    o.start(t); o.stop(t + dur + 0.02);
  }
  // Filtered noise that swells in (a roar, a rising hiss); noise() starts loud.
  function swellNoise(dur, { vol = 0.3, freq = 400, to = 0, attack = 0.4, delay = 0, type = 'lowpass' } = {}) {
    if (!ac || save.muted) return;
    const t = ac.currentTime + delay, a = Math.min(attack, dur * 0.8);
    const s = ac.createBufferSource(); s.buffer = noiseBuf; s.loop = true;
    const f = ac.createBiquadFilter(); f.type = type; f.frequency.setValueAtTime(freq, t); f.Q.value = 0.8;
    if (to) f.frequency.exponentialRampToValueAtTime(to, t + dur);
    const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(sfxBus);
    s.start(t); s.stop(t + dur + 0.02);
  }
  // A bell: inharmonic partials, the high ones dying first. `sour` pulls it out of tune (DIVINE's bells are a little off).
  const bell = (f, dur, { vol = 0.2, delay = 0, sour = 0 } = {}) => {
    tone(f * (1 + sour), dur, { type: 'sine', vol, delay });
    tone(f * 2.76, dur * 0.5, { type: 'sine', vol: vol * 0.4, delay });
    tone(f * 5.4, dur * 0.25, { type: 'sine', vol: vol * 0.2, delay });
    tone(f * 1.003, dur, { type: 'sine', vol: vol * 0.5, delay });   // beating, for a slow shimmer
  };
  // An organ / choir note: detuned voices swelling in through a soft filter ('ah' when choir).
  const organ = (f, dur, { vol = 0.12, attack = 0.15, delay = 0, choir = false } = {}) => {
    const ty = choir ? 'sawtooth' : 'triangle', lp = choir ? 1100 : 2400;
    swell(f * 0.996, dur, { type: ty, vol, attack, delay, lp }); swell(f * 1.004, dur, { type: ty, vol, attack, delay, lp });
    swell(f * 2, dur, { type: 'sine', vol: vol * 0.5, attack, delay });
    if (!choir) swell(f * 0.5, dur, { type: 'sine', vol: vol * 0.8, attack, delay });
  };
  const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
  // A sung vowel: two detuned saws through the vowel's two formants (a chant: HIRAM, the cult). slide bends the pitch.
  const VOWELS = { a: [730, 1090], o: [570, 840], u: [300, 870], e: [530, 1840], i: [270, 2290] };
  function chant(f, dur, { vowel = 'a', vol = 0.2, attack = 0.03, slide = 0, delay = 0 } = {}) {
    if (!ac || save.muted) return;
    const t = ac.currentTime + delay, a = Math.min(attack, dur * 0.5), [f1, f2] = VOWELS[vowel] || VOWELS.a;
    const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + a);
    g.gain.setValueAtTime(vol, t + Math.max(a, dur * 0.6));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    const fs = [[f1, 1], [f2, 0.5]].map(([fq, v]) => { const b = ac.createBiquadFilter(), bg = ac.createGain(); b.type = 'bandpass'; b.frequency.value = fq; b.Q.value = 5; bg.gain.value = v * 2.5; b.connect(bg); bg.connect(g); return b; });
    for (const det of [-6, 6]) {
      const o = ac.createOscillator(); o.type = 'sawtooth'; o.detune.value = det;
      o.frequency.setValueAtTime(f, t);
      if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, f * slide), t + dur);
      fs.forEach(b => o.connect(b)); o.start(t); o.stop(t + dur + 0.02);
    }
    g.connect(sfxBus);
  }
  const pick = a => a[Math.floor(Math.random() * a.length)];
  // a streak: calls close together climb a step each (trapping tags in a row)
  let trapAt = 0, trapN = 0, bindN = 0;
  // THE KILN's wet clay thud (step: which of the 9 letters, a whole step up each)
  const clay = (step, delay = 0) => {
    const k = Math.pow(2, step * 2 / 12);
    tone(95 * k, 0.12, { type: 'sine', vol: 0.55, slide: 0.55, delay });
    noise(0.07, { vol: 0.32, freq: 420 * k, type: 'lowpass', delay });
    noise(0.04, { vol: 0.1, freq: 1800, delay: delay + 0.015 });   // the wet slap
  };
  return {
    init, levels,
    synth: { tone, noise },   // the two voices, lent to SNEAKERNET for its own sounds (engine/snk_host.js; sneakernet/sound.js)
    hush: () => { if (ac && ac.state === 'running') ac.suspend(); },   // all sound off (another tab took the game: engine/save.js TABS)
    tick: () => tone(1800, 0.018, { vol: 0.12 }),
    // H3AV3N (round 5, the user): G0D's voice, a syllable as his terminal line types: a deep modem growl; hi (0-1, as he
    // breaks down) brings in higher chirps, R2-ish, until it's mostly them
    g0dVoice: hi => {
      // (the user couldn't hear it: the growl sat at 48-88 Hz, under what phone and laptop speakers play; now it's 110-200 Hz
      // with a modem buzz over it, in the band speakers do play, and louder)
      if (hi < 0.95) { const f = 110 + Math.random() * 90, k = 1 - hi * 0.6; tone(f, 0.09, { type: 'sawtooth', vol: 0.5 * k, slide: 0.7 + Math.random() * 0.6 }); tone(f * 2.01, 0.07, { type: 'square', vol: 0.16 * k, slide: 0.8 }); noise(0.08, { vol: 0.3 * k, freq: 900 + Math.random() * 900 }); }
      if (hi > 0.15) tone(700 + Math.random() * 1900 * hi, 0.05 + Math.random() * 0.04, { type: 'sine', vol: 0.32 * hi, slide: Math.random() < 0.5 ? 1.9 : 0.5 });
    },
    moldBreak: (th = 1.5) => { noise(0.06 + 0.025 * th, { vol: 0.24 + 0.05 * th, freq: 2000 - th * 260 }); noise(0.04, { vol: 0.12, freq: 6000, type: 'highpass', delay: 0.012 }); tone(120 + Math.random() * 70, 0.05, { type: 'square', vol: 0.07, slide: 0.55 }); },   // a tap breaking the M0LD: a wet crunch
    static: (dur = 0.45) => { noise(dur, { vol: 0.3, freq: 2600, to: 500 }); for (let i = 0; i < 6; i++) noise(0.03, { vol: 0.22, freq: 800 + Math.random() * 4200, delay: Math.random() * dur }); },   // G0D hurt in the final stand
    pulse: v => { tone(58, 0.3, { type: 'sine', vol: Math.min(0.9, v * 2.4), slide: 0.6 }); noise(0.16, { vol: v * 0.8, freq: 380, type: 'lowpass' }); },   // a HANDS OFF burn flash
    barPop: () => { noise(0.09, { vol: 0.3, freq: 5200, type: 'highpass' }); tone(900 + Math.random() * 500, 0.04, { type: 'square', vol: 0.12, slide: 0.4 }); },   // a chunk off G0D's bar
    plop: () => tone(150 + Math.random() * 70, 0.09, { type: 'sine', vol: 0.4, slide: 0.45 }),   // the mold dropping in
    key: () => { tone(1100 + Math.random() * 700, 0.012, { type: 'square', vol: 0.06 }); noise(0.012, { vol: 0.07, freq: 3200 }); },   // the intro: a key typed
    blip: () => tone(1500 + Math.random() * 900, 0.016, { type: 'sine', vol: 0.07 }),   // the intro: a line flickering through
    lineOk: () => { tone(880, 0.035, { type: 'sine', vol: 0.16 }); tone(1320, 0.03, { type: 'sine', vol: 0.08, delay: 0.035 }); },   // ...and settling
    talk: () => tone([520, 600, 680, 760][Math.floor(Math.random() * 4)], 0.035, { type: 'triangle', vol: 0.16 }),   // POPS talking, a blip a line
    clock: () => tone(1400, 0.03, { vol: 0.25 }),
    ui: () => tone(990, 0.04, { vol: 0.3 }),
    deny: () => tone(160, 0.12, { type: 'square', vol: 0.3 }),
    buy: () => { tone(880, 0.05, { vol: 0.3 }); tone(1320, 0.08, { vol: 0.3, delay: 0.06 }); },
    probe: () => { tone(520, 0.05, { vol: 0.3 }); tone(780, 0.05, { vol: 0.25, delay: 0.09 }); tone(640, 0.05, { vol: 0.25, delay: 0.18 }); },
    layer: n => tone(260 + Math.min(n, 30) * 22, 0.07, { vol: 0.25 }),
    // Boss incoming: a riser, then a deep boom with a bright power chord and rising fifths.
    boss: () => {
      noise(0.5, { vol: 0.35, freq: 300, to: 4000 });
      tone(1320, 0.06, { type: 'square', vol: 0.18 }); tone(1320, 0.06, { type: 'square', vol: 0.18, delay: 0.16 });
      tone(110, 0.7, { type: 'sine', vol: 0.9, slide: 0.4, delay: 0.48 });
      chord([220, 330, 440], 0.5, { type: 'square', vol: 0.12, delay: 0.48 });
      arp([440, 659, 880], 0.1, { vol: 0.35, delay: 0.6 });
      tone(1318, 0.5, { type: 'triangle', vol: 0.3, delay: 0.9 });
    },
    // The real node: a bright "yes!" that climbs (C E G C), lands on a held top note with a
    // sparkle. Major and rising, so it can't be mistaken for a hit (low and falling).
    safe: () => {
      arp([523, 659, 784, 1046], 0.055, { vol: 0.5 });
      tone(1318, 0.38, { type: 'triangle', vol: 0.42, delay: 0.22 });
      tone(1568, 0.3, { type: 'sine', vol: 0.18, delay: 0.22 });
      tone(2093, 0.12, { type: 'sine', vol: 0.12, delay: 0.3 });
      noise(0.25, { vol: 0.12, freq: 8000, type: 'highpass', delay: 0.22 });
    },
    jingle: () => arp([784, 988, 1175, 1568], 0.06, { vol: 0.4 }),
    modem: () => { noise(0.5, { vol: 0.16, freq: 1200, to: 2600 }); tone(980, 0.25, { vol: 0.14, slide: 1.4 }); tone(2100, 0.2, { vol: 0.1, delay: 0.3 }); },
    beep: () => tone(1250, 0.07, { type: 'sine', vol: 0.4 }),
    beeps: n => { for (let i = 0; i < n; i++) tone(1250, 0.06, { type: 'sine', vol: 0.35, delay: 0.3 + i * 0.2 }); },
    dtmf: ch => { const k = '123456789*0#'.indexOf(ch), lo = [697, 770, 852, 941][Math.floor(Math.max(0, k) / 3)], hi = [1209, 1336, 1477][Math.max(0, k) % 3]; tone(lo, 0.12, { type: 'sine', vol: 0.25 }); tone(hi, 0.12, { type: 'sine', vol: 0.25 }); },
    ping: f => { tone(f, 0.09, { type: 'sine', vol: 0.35 }); tone(f * 1.5, 0.05, { type: 'sine', vol: 0.12, delay: 0.03 }); },
    // SIMON's tones (corps/simon.js; REPEAT, engine/active.js): longer and louder than a ping, so they lead over the music
    // (Greg, 2026-11-08: they were hard to hear)
    simon: f => { tone(f, 0.22, { type: 'triangle', vol: 0.6 }); tone(f * 2, 0.14, { type: 'sine', vol: 0.18, delay: 0.01 }); },
    horn: v => { tone(98, 0.7, { type: 'sawtooth', vol: 0.6 * v }); tone(147, 0.7, { type: 'sawtooth', vol: 0.35 * v }); },
    // Boss entrance: a two-tone alarm with a heartbeat thump, a build, the drop, nodes powering on.
    alarm: () => {
      tone(880, 0.17, { type: 'square', vol: 0.22 }); tone(660, 0.17, { type: 'square', vol: 0.22, delay: 0.2 });
      tone(62, 0.14, { type: 'sine', vol: 0.7, slide: 0.6 }); tone(58, 0.14, { type: 'sine', vol: 0.5, slide: 0.6, delay: 0.16 });
    },
    bossBuild: () => {
      noise(0.56, { vol: 0.3, freq: 300, to: 6000 });
      tone(110, 0.56, { type: 'sawtooth', vol: 0.12, slide: 4 });
      for (let i = 0, d = 0; d < 0.5; i++) { noise(0.04, { vol: 0.1 + d * 0.5, freq: 2200, delay: d }); d += 0.11 - 0.07 * (d / 0.5); }
    },
    bossDrop: () => {
      tone(55, 0.9, { type: 'sine', vol: 0.95, slide: 0.5 });
      noise(0.4, { vol: 0.5, freq: 300, type: 'lowpass' });
      chord([110, 165, 220], 0.6, { type: 'sawtooth', vol: 0.1 });
      noise(1.1, { vol: 0.22, freq: 6000, type: 'highpass' });
    },
    // ICE EATER's bite (engine/damage.js eatBite): a low jaw thump, then three crunches, each a bit lower
    crunch: () => { tone(110, 0.06, { type: 'square', vol: 0.18, slide: -50 }); for (let i = 0; i < 3; i++) noise(0.07, { vol: 0.4 - i * 0.08, freq: 1600 - i * 350, to: 500, delay: 0.03 + i * 0.07 }); },
    shatter: () => { noise(0.35, { vol: 0.35, freq: 7000, type: 'highpass' }); for (let i = 0; i < 6; i++) tone(1800 + Math.random() * 2600, 0.05, { type: 'triangle', vol: 0.12, delay: i * 0.03 }); },
    nodeOn: () => { tone(220 + Math.random() * 60, 0.05, { type: 'square', vol: 0.18 }); noise(0.04, { vol: 0.12, freq: 1500 }); },
    // Page transition: a soft sweep. Success: a rising sweep, bigger at level 2.
    whoosh: () => noise(0.3, { vol: 0.18, freq: 500 }),
    // THE LINE WIPE (engine/effects.js, SNEAKERNET's in and out): an old machine redrawing, a tick a few rows
    lines: () => { for (let k = 0; k < 9; k++) tone(520 + (k % 3) * 160 + k * 25, 0.018, { type: 'square', vol: 0.045, delay: k * 0.055 }); noise(0.5, { vol: 0.04, freq: 2400 }); },
    sweep: lvl => {
      tone(220, 0.45, { type: 'sine', vol: 0.4, slide: 5 });
      noise(0.35, { vol: 0.3, freq: 1800 });
      if (lvl >= 2) arp([659, 880, 1175, 1568], 0.06, { vol: 0.35, delay: 0.1 });
    },
    // Offer pops, scaled by rarity level (0 common .. 4 boss). All bright; no low buzz.
    pop: (lvl, step = 0) => {
      if (lvl >= 3) return Sound.bigPop(lvl, step);
      if (lvl <= 0) return tone(900, 0.03, { vol: 0.2 });
      if (lvl === 1) return arp([700, 1050], 0.05, { vol: 0.3 });
      if (lvl === 2) { arp([600, 900, 1200], 0.05, { vol: 0.35 }); noise(0.12, { vol: 0.2, freq: 4000 }); return; }
      if (lvl === 3) { arp([784, 988, 1175, 1568, 1976], 0.04, { vol: 0.35 }); noise(0.4, { vol: 0.22, freq: 7000 }); return; }
      // BOSS: major chord stab, a quick fanfare up, a held high note and some sparkle.
      chord([523, 659, 784], 0.35, { type: 'triangle', vol: 0.3 });
      chord([523, 784], 0.2, { type: 'square', vol: 0.1 });
      arp([523, 659, 784, 1046], 0.07, { vol: 0.35, delay: 0.08 });
      tone(1568, 0.6, { type: 'triangle', vol: 0.32, delay: 0.38 });
      noise(0.35, { vol: 0.2, freq: 9000, delay: 0.38 });
    },
    // Exotic / boss offers: a short fanfare of their own. `step` is the offer's place
    // in the row, so a row of boss mods climbs (each one a whole step higher).
    bigPop: (lvl, step = 0) => {
      const k = Math.pow(2, (step * 2) / 12);
      const n = m => 440 * Math.pow(2, (m - 69) / 12) * k;
      if (lvl === 3) {
        // EXOTIC: a shimmering run up through a strange (lydian) chord, a bell, sparkle
        arp([72, 76, 78, 83, 86, 90].map(n), 0.035, { vol: 0.3 });
        chord([72, 78, 83].map(n), 0.6, { type: 'triangle', vol: 0.12, delay: 0.21 });
        tone(n(95), 0.9, { type: 'sine', vol: 0.2, delay: 0.21 });
        tone(n(95) * 1.01, 0.9, { type: 'sine', vol: 0.12, delay: 0.21 });   // beating, for shimmer
        noise(0.6, { vol: 0.2, freq: 8000, delay: 0.21 });
        return;
      }
      // BOSS: a brass-like stab, a fast run up, a held top note with a shake, a boom, a crash
      chord([60, 64, 67].map(n), 0.3, { type: 'sawtooth', vol: 0.1 });
      chord([60, 67].map(n), 0.3, { type: 'square', vol: 0.08 });
      tone(n(36), 0.5, { type: 'sine', vol: 0.55, slide: 0.6 });
      arp([60, 64, 67, 72, 76].map(n), 0.045, { vol: 0.32, delay: 0.1 });
      tone(n(79), 0.7, { type: 'triangle', vol: 0.32, delay: 0.33 });
      for (let i = 0; i < 5; i++) tone(n(84) * (i % 2 ? 1.01 : 0.99), 0.07, { type: 'square', vol: 0.05, delay: 0.4 + i * 0.07 });
      noise(0.8, { vol: 0.2, freq: 7000, type: 'highpass', delay: 0.33 });
    },
    // Bad things keep the low buzz, so it always means "bad".
    // Falling "uh-oh" on top of the buzz, the opposite of the real node's climb.
    trap: () => { tone(110, 0.35, { type: 'sawtooth', vol: 0.7, slide: 0.5 }); noise(0.25, { vol: 0.6, freq: 900 }); tone(330, 0.1, { type: 'square', vol: 0.18 }); tone(233, 0.22, { type: 'square', vol: 0.18, slide: 0.8, delay: 0.1 }); },
    yourTurn: () => { tone(880, 0.08, { type: 'triangle', vol: 0.45 }); tone(1320, 0.16, { type: 'triangle', vol: 0.45, delay: 0.09 }); },
    shield: () => { tone(1200, 0.15, { type: 'triangle', vol: 0.5, slide: 0.5 }); noise(0.15, { vol: 0.3, freq: 3000 }); },
    loot: () => { for (let i = 0; i < 4; i++) tone(1200 + i * 200, 0.05, { vol: 0.25, delay: i * 0.05 }); },
    // Game over: the music powers down. Over three beats the track slows and sags in
    // pitch, and on each beat a ding plays from the current chord, stepping down
    // (5th, 3rd, root), each one lower, longer and droopier. A low tone powers off
    // under the last one. keepMusic: just the dings (multiplayer, where play goes on).
    death: (keepMusic = false) => {
      if (!ac) return;
      const pd = keepMusic ? Music.keyInfo() : Music.powerDown();
      const now = ac.currentTime;
      const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
      const deg = d => pd.root + 24 + pd.scale[((d % 7) + 7) % 7] + 12 * Math.floor(d / 7);
      [pd.deg + 4, pd.deg + 2, pd.deg].forEach((d, k) => {
        const t = pd.beats[k], f = mtof(deg(d)) * pd.bend(t), delay = Math.max(0, t - now);
        const len = [0.6, 0.85, 1.5][k], slide = [0.985, 0.95, 0.78][k];
        tone(f, len, { type: 'triangle', vol: 0.55, slide, delay });              // the ding
        tone(f * 2, len * 0.5, { type: 'sine', vol: 0.16, slide, delay });         // its shine
        tone(f * 3.01, 0.05, { type: 'sine', vol: 0.06, delay });                  // a little strike
      });
      const t3 = pd.beats[2];
      tone(mtof(pd.root + 12) * pd.bend(t3), 1.6, { type: 'sine', vol: 0.5, slide: 0.4, delay: Math.max(0, t3 - now) });   // power off
      noise(0.5, { vol: 0.06, freq: 2500, to: 200, delay: Math.max(0, t3 - now) + 0.2 });
    },
    // Boss beaten: the music powers up. Over three beats the track pushes faster and a
    // little higher, and a ding climbs the current chord on each beat (root, 3rd, 5th).
    // Then a bright major chord with a high bell and sparkle, and the music cuts to silence.
    bossWin: () => {
      if (!ac) return 1.5;
      const pd = Music.powerUp();
      const now = ac.currentTime;
      const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
      const deg = d => pd.root + 24 + pd.scale[((d % 7) + 7) % 7] + 12 * Math.floor(d / 7);
      const at = t => Math.max(0, t - now);
      [pd.deg, pd.deg + 2, pd.deg + 4].forEach((d, k) => {
        const t = pd.beats[k], f = mtof(deg(d)) * pd.bend(t);
        tone(f, 0.35 + k * 0.08, { type: 'triangle', vol: 0.45 + k * 0.08, delay: at(t) });   // the ding
        tone(f * 2, 0.25, { type: 'sine', vol: 0.18, delay: at(t) });                            // its shine
        tone(f * 3.01, 0.04, { type: 'sine', vol: 0.07, delay: at(t) });                         // a little strike
      });
      // the landing: a major chord on the chord's root, an octave up (always major: it's a win)
      const t = pd.end, b = pd.bend(t), r0 = deg(pd.deg) + 12;
      chord([r0, r0 + 4, r0 + 7].map(m => mtof(m) * b), 1.4, { type: 'triangle', vol: 0.2, delay: at(t) });
      chord([r0 - 12, r0 - 5].map(m => mtof(m) * b), 0.9, { type: 'square', vol: 0.06, delay: at(t) });
      tone(mtof(r0 + 12) * b, 1.6, { type: 'triangle', vol: 0.28, delay: at(t) });              // high bell
      tone(mtof(pd.root) * b, 0.6, { type: 'sine', vol: 0.6, slide: 0.6, delay: at(t) });        // boom
      noise(0.7, { vol: 0.16, freq: 9000, delay: at(t) });                                       // sparkle
      arp([r0 + 7, r0 + 12, r0 + 16, r0 + 19].map(m => mtof(m) * b), 0.05, { vol: 0.16, delay: at(t) + 0.08 });

      // On top: a classic "stage clear" layer, separate from the track.
      // A riser and a snare roll build into the landing...
      const build = Math.max(0.3, t - now);
      noise(build, { vol: 0.13, freq: 700, to: 7000 });
      for (let i = 0, d = 0; d < build - 0.04; i++) {
        const u = d / build;
        noise(0.05, { vol: 0.08 + 0.2 * u, freq: 2200, delay: d });
        d += 0.16 - 0.11 * u;                                         // the roll speeds up
      }
      // ...then a brass fanfare: "ta-ta-ta TAAA, ta-da DAAAA" over a held major chord,
      // with timpani under it...
      const br = r0 - 12, B_ = (m, d, len, v) => brass(mtof(m) * b, len, { vol: v, delay: at(t) + d });
      [-0.27, -0.18, -0.09].forEach(d => B_(br - 5, d, 0.08, 0.1));     // pickup triplet
      B_(br, 0, 0.42, 0.13);                                            // TAAA
      B_(br - 12, 0, 1.5, 0.07); B_(br - 5, 0, 1.5, 0.06); B_(br + 4, 0, 1.5, 0.05);   // the chord, held
      B_(br + 4, 0.45, 0.12, 0.11); B_(br + 7, 0.58, 0.12, 0.11);      // ta-da
      B_(br + 12, 0.72, 1.1, 0.14);                                     // DAAAA
      B_(br + 16, 0.74, 1.05, 0.06);                                    // harmony a 3rd up
      const timp = (d, v) => tone(mtof(pd.root + 12) * b, 0.6, { type: 'sine', vol: v, slide: 0.85, delay: Math.max(0, at(t) + d) });
      [-0.36, -0.24, -0.12].forEach((d, i) => timp(d, 0.18 + i * 0.08)); timp(0, 0.55); timp(0.72, 0.5);
      // ...a crash on each big hit, and a twinkle falling away into the silence.
      noise(1.4, { vol: 0.22, freq: 6000, type: 'highpass', delay: at(t) });
      noise(1.6, { vol: 0.2, freq: 6000, type: 'highpass', delay: at(t) + 0.72 });
      [24, 19, 16, 12, 7, 4].forEach((iv, i) => tone(mtof(r0 + iv) * b, 0.18, { type: 'triangle', vol: 0.08 * (1 - i / 7), delay: at(t) + 1.5 + i * 0.09 }));
      return t - now;   // seconds until the fanfare lands (screens time their reveal to it)
    },
    // A line coming in on a success screen: blips that climb a pentatonic scale.
    climb: i => {
      const P = [0, 2, 4, 7, 9], m = 76 + P[i % 5] + 12 * Math.floor(i / 5) % 24;
      tone(440 * Math.pow(2, (m - 69) / 12), 0.06, { type: 'triangle', vol: 0.3 });
    },
    // The losing collapse, under the dings: a crackle, a long falling whistle, data
    // blips breaking up lower and lower as the line sweeps down, and a thud at the bottom.
    collapse: (dur = 2.9) => {
      noise(0.25, { vol: 0.35, freq: 6000, to: 1500 });                       // the crack
      tone(1400, 0.06, { type: 'square', vol: 0.15 }); tone(1100, 0.06, { type: 'square', vol: 0.15, delay: 0.07 });
      tone(900, dur * 0.85, { type: 'sawtooth', vol: 0.06, slide: 0.06, delay: 0.1 });   // falling whistle
      tone(450, dur * 0.85, { type: 'sine', vol: 0.12, slide: 0.08, delay: 0.1 });
      noise(dur * 0.8, { vol: 0.12, freq: 3000, to: 150, delay: 0.1 });       // rushing air, darkening
      const n = 22;
      for (let i = 0; i < n; i++) {
        const u = i / n, f = (2400 - 2000 * u) * rand(0.8, 1.25);              // blips get lower as it falls
        tone(f, 0.025 + Math.random() * 0.03, { type: 'square', vol: 0.12 * (1 - u * 0.5), slide: Math.random() < 0.3 ? 0.5 : 0, delay: 0.15 + u * dur * 0.75 + Math.random() * 0.06 });
      }
      tone(70, 0.6, { type: 'sine', vol: 0.7, slide: 0.5, delay: dur * 0.88 });   // landing thud
      noise(0.3, { vol: 0.25, freq: 400, type: 'lowpass', delay: dur * 0.88 });
    },
    win: () => arp([523, 659, 784, 1046, 1318], 0.1, { vol: 0.5 }),
    // Run won: a boom, a big major chord, a fast run up, and a held top note with sparkle.
    victory: () => {
      tone(98, 0.8, { type: 'sine', vol: 0.8, slide: 0.5 });
      chord([523, 659, 784], 0.6, { type: 'triangle', vol: 0.28 });
      arp([523, 659, 784, 1046, 1318, 1568, 2093], 0.06, { vol: 0.32, delay: 0.15 });
      chord([784, 1046, 1318], 0.9, { type: 'triangle', vol: 0.22, delay: 0.62 });
      tone(2093, 1.0, { type: 'triangle', vol: 0.25, delay: 0.62 });
      noise(0.6, { vol: 0.18, freq: 9000, delay: 0.62 });
    },
    burst: () => { noise(0.25, { vol: 0.22, freq: 6000 + Math.random() * 3000 }); tone(1200 + Math.random() * 1200, 0.08, { type: 'triangle', vol: 0.18 }); },
    // ---- Hackers going down (engine/hackers.js)
    hkBoom: () => { noise(0.4, { vol: 0.55, freq: 700, to: 120, type: 'lowpass' }); tone(95, 0.32, { type: 'sawtooth', vol: 0.4, slide: 0.4 }); for (let i = 0; i < 4; i++) tone(1400 + Math.random() * 1800, 0.03, { type: 'square', vol: 0.08, delay: 0.03 + i * 0.04 }); },
    hkFall: () => { tone(520, 0.7, { type: 'square', vol: 0.12, slide: 0.2 }); noise(0.5, { vol: 0.15, freq: 2000, to: 300 }); },
    hkRise: () => { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.25, { type: 'triangle', vol: 0.22, delay: i * 0.09 })); noise(0.5, { vol: 0.08, freq: 6000, delay: 0.2 }); },
    hkStamp: () => { tone(110, 0.18, { type: 'square', vol: 0.5, slide: 0.5 }); noise(0.14, { vol: 0.55, freq: 900 }); tone(55, 0.3, { type: 'sine', vol: 0.6 }); },
    // gear dragged to the TRASH: a crunch and a thunk
    trash: () => { noise(0.2, { vol: 0.5, freq: 1400, to: 300 }); tone(180, 0.14, { type: 'square', vol: 0.3, slide: 0.5, delay: 0.05 }); },
    // ---- The WORKBENCH (engine/bench.js)
    // the shredder: a motor grinding under chunks of noise (dur seconds)
    grind: (dur = 0.9) => { const n = Math.round(dur / 0.055); for (let i = 0; i < n; i++) { const d = i * 0.055; tone(58 + Math.random() * 34, 0.07, { type: 'sawtooth', vol: 0.32, delay: d, slide: 0.75 }); noise(0.05, { vol: 0.32, freq: 500 + Math.random() * 1400, delay: d }); if (Math.random() < 0.35) tone(1400 + Math.random() * 1800, 0.015, { type: 'square', vol: 0.07, delay: d + 0.02 }); } noise(dur, { vol: 0.22, freq: 260, to: 1300, type: 'lowpass' }); },
    // a build charging up (dur seconds): a riser
    charge: (dur = 0.9) => { noise(dur, { vol: 0.2, freq: 300, to: 5200 }); tone(95, dur, { type: 'sawtooth', vol: 0.14, slide: 5 }); tone(190, dur, { type: 'square', vol: 0.05, slide: 5 }); },
    // ...and coming together
    form: () => { noise(0.16, { vol: 0.22, freq: 7000, type: 'highpass' }); arp([880, 1175, 1568, 2093], 0.05, { vol: 0.32 }); },
    // a component landing (a letter into the locker)
    comp: () => { tone(1650 + Math.random() * 450, 0.035, { type: 'triangle', vol: 0.22 }); tone(2600, 0.045, { type: 'sine', vol: 0.1, delay: 0.035 }); },
    // a key on the workbench keyboard: a click and a little thock
    // a cutscene's lines typing in: a soft tick (low: someone talking, a lower blip)
    typeTick: (low = false) => tone(low ? 480 + Math.random() * 90 : 1500 + Math.random() * 300, 0.02, { type: low ? 'triangle' : 'square', vol: low ? 0.24 : 0.1 }),
    // a VCR (the user, 2026-11-04: the DISC going in): the tray pulling it in, the clunk as it seats, the motor spinning up
    vcrIn: (dur = 1.3) => { noise(dur, { vol: 0.238, freq: 700, to: 260 }); tone(64, dur, { type: 'sawtooth', vol: 0.136, slide: 0.85 }); for (let i = 0; i < 6; i++) tone(800 + Math.random() * 600, 0.012, { type: 'square', vol: 0.085, delay: i * dur / 6 + Math.random() * 0.05 }); },
    vcrClunk: () => { tone(120, 0.08, { type: 'square', vol: 0.51, slide: 0.6 }); noise(0.06, { vol: 0.68, freq: 900 }); tone(78, 0.14, { type: 'sine', vol: 0.9, slide: 0.7, delay: 0.15 }); noise(0.05, { vol: 0.51, freq: 600, delay: 0.15 }); tone(2600, 0.01, { type: 'square', vol: 0.102, delay: 0.17 }); },
    vcrSpin: (dur = 1.8) => { tone(52, dur, { type: 'sawtooth', vol: 0.17, slide: 3.4 }); tone(104, dur, { type: 'triangle', vol: 0.102, slide: 3.2 }); noise(dur, { vol: 0.119, freq: 380, to: 2600 }); for (let i = 0; i < 9; i++) tone(1300, 0.01, { type: 'square', vol: 0.068, delay: dur * (1 - Math.pow(1 - i / 9, 1.6)) }); },
    keyclick: () => { tone(1900 + Math.random() * 500, 0.008, { type: 'square', vol: 0.1 }); noise(0.018, { vol: 0.12, freq: 4200 }); tone(150 + Math.random() * 40, 0.035, { type: 'sine', vol: 0.28, slide: 0.7 }); },
    // a build that didn't take: it fizzles and burns out
    fizzle: () => { noise(0.55, { vol: 0.3, freq: 2600, to: 180 }); tone(240, 0.5, { type: 'sawtooth', vol: 0.16, slide: 0.3 }); for (let i = 0; i < 7; i++) noise(0.025, { vol: 0.2, freq: 1500 + Math.random() * 4000, delay: 0.05 + Math.random() * 0.4 }); tone(70, 0.3, { type: 'sine', vol: 0.4, slide: 0.6, delay: 0.35 }); },
    // The WORKBENCH's own sounds (Greg's batch 6, 2026-11-29: a sound pass on the bench; engine/bench.js). A key: a
    // click down and a soft thock under it, like a real keyboard. A letter into a slot: a chunk; out: the same, rising.
    // A tab: a two-step switch. The LOCKER: a drawer sliding open (take) or shut (store), then its catch.
    benchKey: () => { tone(2100 + Math.random() * 500, 0.007, { type: 'square', vol: 0.09 }); noise(0.018, { vol: 0.1, freq: 3600 }); tone(150 + Math.random() * 30, 0.035, { type: 'sine', vol: 0.2, slide: 0.7 }); },
    slotIn: () => { tone(320, 0.045, { type: 'square', vol: 0.15, slide: 0.55 }); noise(0.03, { vol: 0.14, freq: 1800 }); tone(1250, 0.02, { type: 'sine', vol: 0.06, delay: 0.03 }); },
    slotOut: () => { tone(200, 0.045, { type: 'square', vol: 0.12, slide: 1.7 }); noise(0.025, { vol: 0.1, freq: 2600 }); },
    benchTab: () => { tone(700, 0.02, { type: 'square', vol: 0.1 }); tone(1050, 0.022, { type: 'square', vol: 0.09, delay: 0.028 }); },
    drawerOpen: () => { noise(0.17, { vol: 0.17, freq: 1300, to: 420 }); tone(210, 0.05, { type: 'square', vol: 0.16, delay: 0.15 }); },
    drawerShut: () => { noise(0.15, { vol: 0.17, freq: 420, to: 1300 }); tone(130, 0.07, { type: 'square', vol: 0.24, slide: 0.6, delay: 0.14 }); noise(0.04, { vol: 0.2, freq: 900, delay: 0.14 }); },
    // Traced by a rival (their logo over your death: engine/runend.js hkDeathFor): a bad-news wah-wah, jingly, like a
    // game show's losing horn played on bells. Four steps down, the last one long and wobbling. (Greg, meat notes
    // 2026-10-28: more jingly, bad-news sounding)
    rivalWah: () => {
      [[392, 0.2], [370, 0.2], [349, 0.2], [330, 0.9]].forEach(([f, len], i) => {
        const d = 0.05 + i * 0.26;
        tone(f, len, { type: 'triangle', vol: 0.32, slide: i === 3 ? 0.94 : 0.99, delay: d });
        tone(f * 2, len * 0.6, { type: 'sine', vol: 0.12, delay: d });
        tone(f * 4.02, 0.06, { type: 'sine', vol: 0.07, delay: d });   // the bell's strike
        if (i === 3) for (let k = 0; k < 6; k++) tone(f * (k % 2 ? 0.985 : 1.012), 0.11, { type: 'triangle', vol: 0.1, delay: d + 0.15 + k * 0.11 });   // the wobble
      });
    },
    // YOUR DECK (engine/deck.js). A chip seats and powers up: a click, a hum rising, and a chime that grows with its
    // rarity (lvl 0 common .. 4 exotic).
    chipIn: (lvl = 0) => {
      tone(2600, 0.01, { type: 'square', vol: 0.2 }); noise(0.03, { vol: 0.3, freq: 3200 });
      tone(70, 0.5, { type: 'sawtooth', vol: 0.1, slide: 2.6, delay: 0.04 }); tone(140, 0.45, { type: 'triangle', vol: 0.08, slide: 2.6, delay: 0.06 });
      noise(0.45, { vol: 0.1, freq: 400, to: 2400, delay: 0.04 });
      if (lvl >= 1) arp([659, 784, 988, 1319, 1568].slice(0, 2 + lvl), 0.06, { vol: 0.28 });
      if (lvl >= 3) { tone(1976, 0.4, { type: 'triangle', vol: 0.18, delay: 0.38 }); noise(0.3, { vol: 0.1, freq: 8000, type: 'highpass', delay: 0.36 }); }
      // then it powers up (Greg, 2026-11-16: "a brrrr powering up sound after the chip slot sound"): a buzz whose pulses
      // speed up and climb, longer and higher the rarer
      // (Greg, 2026-11-16: louder and longer)
      const b = 0.2, dur = 0.9 + 0.15 * lvl, n = Math.round(dur / 0.022);
      tone(48, dur, { type: 'sawtooth', vol: 0.22, slide: 2.5 + 0.4 * lvl, delay: b }); tone(96, dur, { type: 'square', vol: 0.09, slide: 2.5 + 0.4 * lvl, delay: b });
      for (let i = 0; i < n; i++) { const t = i / n; tone(80 + (260 + 90 * lvl) * t * t, 0.016, { type: 'square', vol: 0.1 + 0.1 * t, delay: b + dur * (1 - Math.pow(1 - t, 1.5)) }); }
      noise(0.16, { vol: 0.15, freq: 5000, type: 'highpass', delay: b + dur - 0.04 });
    },
    // your deck goes up a mk: the power comes up under it, a fanfare climbs, and it rings out
    deckUp: () => {
      noise(1.2, { vol: 0.16, freq: 160, to: 2200 }); tone(45, 1.2, { type: 'sawtooth', vol: 0.12, slide: 4 });
      arp([523, 659, 784, 1047, 1319, 1568], 0.08, { vol: 0.4 });
      tone(1568, 0.7, { type: 'triangle', vol: 0.3, delay: 0.5 }); tone(2093, 0.8, { type: 'triangle', vol: 0.22, delay: 0.55 });
      tone(784, 0.9, { type: 'square', vol: 0.08, delay: 0.5 }); noise(0.7, { vol: 0.14, freq: 8000, type: 'highpass', delay: 0.5 });
    },
    // ...not enough power: it tries, sputters and dies (an error, static crackling)
    chipDead: () => {
      tone(150, 0.25, { type: 'sawtooth', vol: 0.12, slide: 1.8 }); tone(330, 0.1, { type: 'square', vol: 0.14, delay: 0.22 });
      tone(247, 0.1, { type: 'square', vol: 0.14, delay: 0.34 }); tone(165, 0.4, { type: 'sawtooth', vol: 0.14, slide: 0.45, delay: 0.46 });
      for (let i = 0; i < 9; i++) noise(0.02 + Math.random() * 0.03, { vol: 0.22, freq: 1800 + Math.random() * 5000, delay: Math.random() * 0.9 });
    },
    // a cell goes in: a fan spinning up (a rising whir, the blades ticking faster)
    fanUp: () => {
      noise(1.1, { vol: 0.16, freq: 180, to: 1500 }); tone(38, 1.1, { type: 'sawtooth', vol: 0.08, slide: 3.2 });
      for (let i = 0; i < 12; i++) tone(900, 0.008, { type: 'square', vol: 0.05, delay: 1.0 * (1 - Math.pow(1 - i / 12, 0.55)) });
    },
    // power going: the fan winds down, the hum falls
    powerDown: () => { noise(0.9, { vol: 0.14, freq: 1400, to: 160 }); tone(160, 0.8, { type: 'sawtooth', vol: 0.09, slide: 0.25 }); tone(2000, 0.02, { type: 'square', vol: 0.12 }); },
    // what you built lands in the locker: a little fanfare
    fanfare: () => { arp([784, 988, 1175, 1568], 0.07, { vol: 0.42 }); tone(1568, 0.3, { type: 'triangle', vol: 0.3, delay: 0.3 }); tone(2093, 0.35, { type: 'triangle', vol: 0.2, delay: 0.34 }); noise(0.3, { vol: 0.12, freq: 8000, type: 'highpass', delay: 0.3 }); },
    // SHOE: the throw (a whiff) and the hit (a thunk)
    whiff: () => noise(0.22, { vol: 0.25, freq: 900, to: 3200 }),
    thunk: () => { tone(95, 0.16, { type: 'sine', vol: 0.7, slide: 0.55 }); noise(0.08, { vol: 0.4, freq: 600 }); tone(240, 0.05, { type: 'square', vol: 0.12, slide: 0.6 }); },
    // BEES: a buzzing swarm (dur seconds)
    buzz: (dur = 1.5) => { const n = Math.round(dur / 0.09); for (let i = 0; i < n; i++) tone(170 + Math.random() * 90, 0.11, { type: 'sawtooth', vol: 0.09 + 0.05 * Math.sin(i / 2), delay: i * 0.09, slide: 1 + (Math.random() - 0.5) * 0.12 }); },
    // a letter blinking on (an old bulb)
    // a neon sign stuttering on: clicks and a mains buzz
    neonOn: () => { for (let i = 0; i < 4; i++) { noise(0.02, { vol: 0.3, freq: 3800, delay: i * 0.09 + Math.random() * 0.03 }); tone(2200 + Math.random() * 900, 0.012, { type: 'square', vol: 0.1, delay: i * 0.09 }); } tone(120, 0.5, { type: 'sawtooth', vol: 0.1, delay: 0.32 }); tone(240, 0.5, { type: 'square', vol: 0.04, delay: 0.32 }); },
    lamp: () => { noise(0.015, { vol: 0.08, freq: 5200 }); tone(2400 + Math.random() * 800, 0.01, { type: 'square', vol: 0.04 }); },
    // ---- Fishing (engine/fishing.js)
    // the cast: the line whizzing out and the hook falling (it lands with fishPlop)
    fishCast: () => {
      noise(0.32, { vol: 0.4, freq: 3200, to: 700 }); tone(1500, 0.3, { type: 'sine', vol: 0.16, slide: 0.45 });
      // ...over the reel spinning out (fast clicks slowing down as the hook falls)
      for (let i = 0; i < 12; i++) { const d = 0.02 + i * 0.028 + i * i * 0.0016; tone(1700 - i * 25, 0.012, { type: 'square', vol: 0.16, delay: d }); noise(0.012, { vol: 0.1, freq: 4200, delay: d }); }
    },
    fishPlop: () => { tone(380, 0.09, { type: 'sine', vol: 0.8, slide: 2.2 }); noise(0.08, { vol: 0.24, freq: 900, delay: 0.02 }); },
    // the hook moving a lane: one click of the reel (up = a little higher)
    fishClick: up => { tone(up ? 2100 : 1700, 0.012, { type: 'square', vol: 0.2 }); noise(0.012, { vol: 0.16, freq: 4200 }); },
    // something's on: two quick bloops and an alert
    fishBite: () => { tone(520, 0.06, { type: 'sine', vol: 0.8, slide: 1.6 }); tone(620, 0.06, { type: 'sine', vol: 0.8, slide: 1.6, delay: 0.08 }); tone(1320, 0.12, { type: 'triangle', vol: 0.6, delay: 0.16 }); },
    // the reel, one tick: holding = a fast, high ratchet; let go = slower, lower slack ticks.
    // In the window it's louder and brighter, with a note that climbs as the catch fills (you're doing it).
    fishReel: (hold, inside, p) => {
      if (hold) { tone(inside ? 1900 : 1500, 0.014, { type: 'square', vol: inside ? 0.4 : 0.18 }); noise(0.014, { vol: inside ? 0.28 : 0.14, freq: 4500 }); }
      else { tone(inside ? 900 : 650, 0.02, { type: 'square', vol: inside ? 0.28 : 0.12 }); noise(0.02, { vol: 0.1, freq: 1800 }); }
      if (inside) tone(440 * Math.pow(2, p * 1.5), 0.05, { type: 'triangle', vol: hold ? 0.24 : 0.12 });
    },
    fishSnap: () => { noise(0.18, { vol: 0.6, freq: 5000, type: 'highpass' }); tone(900, 0.25, { type: 'sawtooth', vol: 0.36, slide: 0.25 }); },
    fishReelIn: () => { for (let i = 0; i < 7; i++) tone(1500 + i * 60, 0.012, { type: 'square', vol: 0.16, delay: i * 0.035 }); },
    // a shoe: a sad little wah-wah
    fishShoe: () => [392, 370, 349, 311].forEach((f, i) => tone(f, i === 3 ? 0.5 : 0.18, { type: 'sawtooth', vol: 0.24, delay: i * 0.2, slide: i === 3 ? 0.94 : 1 })),
    // BONEYARD: a skeleton's clack, a handful of dry clicks
    rattle: () => { for (let i = 0; i < 6; i++) { const d = 0.05 + i * 0.045 + Math.random() * 0.02; tone(900 + Math.random() * 700, 0.02, { vol: 0.12, delay: d }); noise(0.03, { vol: 0.15, freq: 2500, delay: d }); } },
    // ---- DIVINE and HELLO WORLD (docs/FX_AUDIO.md "Sound" 3). One family: a low organ or choir in a dark minor with a
    // flat second, bells a little out of tune over it. Made 2026-12-09; not played anywhere yet (Greg hears them on the
    // neon editor's SOUND tab first).
    // A DIVINE offer on the rewards screen: a choir swells in, a sour bell rings over it. `step` climbs a row of them.
    divinePop: (step = 0) => {
      const k = Math.pow(2, (step * 2) / 12), n = m => mtof(m) * k;
      tone(n(33), 0.9, { type: 'sine', vol: 0.5, slide: 0.7 });                                   // the floor dropping
      [45, 52, 57, 60].forEach((m, i) => organ(n(m), 1.3, { vol: 0.07, attack: 0.25 + i * 0.05, choir: true }));
      organ(n(46), 0.5, { vol: 0.04, attack: 0.3, choir: true, delay: 0.1 });                    // the flat second rubbing
      bell(n(81), 1.4, { vol: 0.22, sour: -0.012, delay: 0.28 });
      bell(n(88), 0.9, { vol: 0.1, sour: 0.01, delay: 0.34 });
      swellNoise(1.0, { vol: 0.08, freq: 6000, type: 'highpass', attack: 0.3, delay: 0.2 });
    },
    // A DIVINE letter gained (LIMBO's pick, THE ROADMAP): a short sting, the same family
    divineGain: () => {
      organ(mtof(45), 0.55, { vol: 0.09, attack: 0.04 }); organ(mtof(48), 0.55, { vol: 0.06, attack: 0.04 });
      bell(mtof(76), 0.7, { vol: 0.2, sour: -0.01, delay: 0.06 }); bell(mtof(77), 0.5, { vol: 0.1, sour: 0.008, delay: 0.14 });
    },
    // A DIVINE key at the WORKBENCH: the bench's key, deeper, with a small bell over it
    divineKey: () => {
      tone(1400 + Math.random() * 300, 0.008, { type: 'square', vol: 0.08 }); noise(0.02, { vol: 0.1, freq: 2600 });
      tone(85 + Math.random() * 15, 0.08, { type: 'sine', vol: 0.32, slide: 0.6 });
      bell(mtof([69, 70, 76][Math.floor(Math.random() * 3)]), 0.35, { vol: 0.09, sour: -0.01, delay: 0.015 });
    },
    // G0D'S EYE opening (THE ROADMAP showing): a low hum swelling in, a breath over it
    eyeOpen: () => {
      swell(55, 1.6, { type: 'sawtooth', vol: 0.14, attack: 0.9, lp: 380 }); swell(55.6, 1.6, { type: 'sawtooth', vol: 0.1, attack: 1.0, lp: 380 });
      swell(110, 1.4, { type: 'sine', vol: 0.12, attack: 0.8 }); swell(164.8, 1.2, { type: 'sine', vol: 0.05, attack: 0.9, delay: 0.15 });
      swellNoise(1.4, { vol: 0.07, freq: 300, to: 1400, attack: 0.9, type: 'bandpass' });
      bell(mtof(81), 0.8, { vol: 0.08, sour: -0.012, delay: 0.85 });
    },
    // The NPU into the G0D socket: a heavy lock (two clunks), then the hum coming on
    npuSlot: () => {
      tone(130, 0.08, { type: 'square', vol: 0.4, slide: 0.6 }); noise(0.06, { vol: 0.5, freq: 800 });
      tone(70, 0.18, { type: 'sine', vol: 0.8, slide: 0.6, delay: 0.16 }); noise(0.07, { vol: 0.45, freq: 500, delay: 0.16 }); tone(2400, 0.012, { type: 'square', vol: 0.08, delay: 0.19 });
      swell(55, 1.1, { type: 'sawtooth', vol: 0.12, attack: 0.35, lp: 420, delay: 0.3 }); swell(110, 1.0, { type: 'sine', vol: 0.12, attack: 0.3, delay: 0.32 });
      organ(mtof(57), 0.9, { vol: 0.05, attack: 0.3, delay: 0.45 });
    },
    // A click spent (each G0D.exe gear): a tiny red tick
    npuClick: () => { tone(2900, 0.01, { type: 'square', vol: 0.07 }); tone(240, 0.03, { type: 'triangle', vol: 0.12, slide: 0.7 }); },
    // The NPU running dry: a dying whine, stuttering out
    npuDry: () => {
      tone(1300, 1.1, { type: 'sine', vol: 0.18, slide: 0.15 }); tone(1310, 1.1, { type: 'sawtooth', vol: 0.04, slide: 0.15 });
      swell(55, 1.0, { type: 'sawtooth', vol: 0.1, attack: 0.02, slide: 0.5, lp: 400 });
      for (let i = 0; i < 6; i++) noise(0.025, { vol: 0.14, freq: 2000 + Math.random() * 3000, delay: 0.5 + i * 0.09 + Math.random() * 0.05 });
    },
    // ---- THE KILN (engine/wall.js; docs/FX_AUDIO.md "Sound" 4). Made 2026-12-09; not played anywhere yet.
    // A letter going in: a wet clay thud, a whole step higher for each (step 0-8)
    kilnIn: (step = 0) => clay(step),
    // a letter full (9 of 9): a hiss of steam
    kilnFull: () => { noise(0.6, { vol: 0.22, freq: 5000, to: 2500, type: 'highpass' }); noise(0.4, { vol: 0.08, freq: 1800, delay: 0.05 }); },
    // FILL: a run of thuds climbing
    kilnFill: (n = 9) => { for (let i = 0; i < n; i++) clay(i, i * 0.07); },
    // FIRE IT: a furnace roar swelling for dur seconds, embers crackling over it
    kilnFire: (dur = 2.5) => {
      swellNoise(dur, { vol: 0.45, freq: 180, to: 700, attack: dur * 0.6 });
      swellNoise(dur, { vol: 0.1, freq: 900, to: 2200, attack: dur * 0.7, type: 'bandpass' });
      swell(48, dur, { type: 'sawtooth', vol: 0.1, attack: dur * 0.6, slide: 1.4, lp: 260 });
      const n = Math.round(dur * 14);
      for (let i = 0; i < n; i++) { const d = Math.random() * dur * 0.95, u = d / dur; noise(0.012 + Math.random() * 0.02, { vol: 0.08 + 0.18 * u, freq: 2500 + Math.random() * 5000, type: 'highpass', delay: d }); }
    },
    // The NPU made: a ceramic ting, a crack, then a low DIVINE chord
    kilnMade: () => {
      tone(2640, 0.5, { type: 'sine', vol: 0.22 }); tone(2640 * 2.32, 0.25, { type: 'sine', vol: 0.08 }); tone(3960, 0.12, { type: 'triangle', vol: 0.06 });
      noise(0.09, { vol: 0.4, freq: 4000, type: 'highpass', delay: 0.32 }); tone(900, 0.04, { type: 'square', vol: 0.14, slide: 0.4, delay: 0.32 });
      noise(0.05, { vol: 0.25, freq: 2500, delay: 0.38 });
      tone(mtof(33), 1.0, { type: 'sine', vol: 0.45, slide: 0.8, delay: 0.5 });
      [45, 48, 52, 57].forEach(m => organ(mtof(m), 1.5, { vol: 0.07, attack: 0.12, delay: 0.5 }));
      bell(mtof(81), 1.2, { vol: 0.14, sour: -0.012, delay: 0.55 });
    },
    // A charge (firing again with the NPU bound): a deep drink, then a rising tone
    kilnCharge: () => {
      for (let i = 0; i < 3; i++) { tone(70 + i * 12, 0.13, { type: 'sine', vol: 0.55, slide: 1.9, delay: i * 0.17 }); noise(0.05, { vol: 0.12, freq: 380, type: 'lowpass', delay: i * 0.17 + 0.05 }); }
      swell(110, 0.9, { type: 'triangle', vol: 0.16, attack: 0.5, slide: 4, delay: 0.5 }); swell(220, 0.9, { type: 'sine', vol: 0.08, attack: 0.5, slide: 4, delay: 0.5 });
      bell(mtof(88), 0.6, { vol: 0.1, sour: -0.01, delay: 1.35 });
    },
    // ---- Speakers' voices (docs/FX_AUDIO.md "Sound" 2): a blip a line, like `talk` (POPS's, which every callout uses
    // now). Made 2026-12-09; not played anywhere yet.
    talkB0y: () => { const f = pick([760, 880, 990, 1110]); tone(f, 0.028, { type: 'square', vol: 0.09, slide: 1.15 }); tone(f * 1.5, 0.02, { type: 'square', vol: 0.05, delay: 0.03 }); },   // young, quick, a little up
    talkPops: () => tone(pick([330, 370, 392, 440]), 0.06, { type: 'triangle', vol: 0.2, slide: 0.94 }),   // older, warmer, settling down
    talkDialup: () => { for (let i = 0; i < 3; i++) tone(1200 + Math.random() * 1300, 0.016, { type: 'square', vol: 0.06, delay: i * 0.018 }); noise(0.05, { vol: 0.06, freq: 2400 }); },   // a modem chirping
    talkHiram: () => chant(pick([98, 110, 123, 131]), 0.16, { vowel: pick(['a', 'o', 'u']), vol: 0.22 }),   // a chanted vowel, low
    // ---- The cult fight's own (docs/FX_AUDIO.md "Sound" 1; engine/cultfight_view.js plays data/sounds.js CULT_SOUNDS).
    // Made 2026-12-09; not in the fight's table yet (Greg hears them on the SOUND tab first). The family is DIVINE's.
    // stages 0-2: G0D.exe types a key: lower than yours, detuned, a growl under it
    cultG0dKey: () => { tone(900 + Math.random() * 300, 0.01, { type: 'square', vol: 0.07 }); tone(905 + Math.random() * 300, 0.01, { type: 'square', vol: 0.04 }); tone(95 + Math.random() * 30, 0.045, { type: 'sawtooth', vol: 0.12, slide: 0.7 }); },
    // stage 0: a password solved (a pair of candles goes out): a puff, then a low bell
    cultSeal: () => { noise(0.22, { vol: 0.25, freq: 900, to: 300, type: 'lowpass' }); noise(0.18, { vol: 0.12, freq: 600, to: 250, type: 'lowpass', delay: 0.09 }); bell(mtof(57), 1.4, { vol: 0.22, sour: -0.01, delay: 0.25 }); },
    // stage 0: the lock opening: heavy bolts, then a low brass swell (into the vault door)
    cultOpen: () => {
      [0, 0.22, 0.44].forEach((d, i) => { tone(110 - i * 15, 0.12, { type: 'square', vol: 0.35, slide: 0.6, delay: d }); noise(0.08, { vol: 0.45, freq: 700 - i * 100, delay: d }); tone(60, 0.2, { type: 'sine', vol: 0.6, slide: 0.7, delay: d + 0.02 }); });
      [33, 40, 45].forEach(m => brass(mtof(m), 1.6, { vol: 0.08, delay: 0.7 })); brass(mtof(48), 1.3, { vol: 0.06, delay: 0.95 });
      noise(1.4, { vol: 0.1, freq: 200, to: 900, type: 'lowpass', delay: 0.7 });
    },
    // stage 1: the cult fills a piece of their G0D: a dark choir stab on a thud
    cultFill: () => { tone(65, 0.25, { type: 'sine', vol: 0.5, slide: 0.7 }); [45, 48, 51].forEach(m => organ(mtof(m), 0.45, { vol: 0.07, attack: 0.02, choir: true })); bell(mtof(82), 0.4, { vol: 0.06, sour: -0.015, delay: 0.03 }); },
    // stage 1: you trap a tag. In a row (each within 1.5s of the last) they climb a step at a time.
    cultTrap: () => {
      const now = Date.now(); trapN = now - trapAt < 1500 ? Math.min(trapN + 1, 12) : 0; trapAt = now;
      const m = 69 + [0, 2, 3, 5, 7, 8, 10][trapN % 7] + 12 * Math.floor(trapN / 7);
      tone(mtof(m), 0.08, { type: 'triangle', vol: 0.3 }); tone(mtof(m + 12), 0.05, { type: 'sine', vol: 0.1, delay: 0.02 }); noise(0.03, { vol: 0.1, freq: 3000 });
    },
    // stage 1: the swarm gathering (dur seconds): a hive buzz rising
    cultSwarm: (dur = 0.9) => { const n = Math.round(dur / 0.04); for (let i = 0; i < n; i++) { const u = i / n; tone(150 + 130 * u + Math.random() * 40, 0.06, { type: 'sawtooth', vol: 0.05 + 0.1 * u, delay: i * 0.04, slide: 1 + (Math.random() - 0.5) * 0.15 }); } swellNoise(dur, { vol: 0.12, freq: 400, to: 1600, attack: dur * 0.9, type: 'bandpass' }); },
    // stage 1: the binding starts: a low organ drone comes in, a bell over it. The words after it climb a hymn.
    cultBind: () => { bindN = 0; organ(mtof(45), 1.6, { vol: 0.1, attack: 0.3 }); organ(mtof(52), 1.4, { vol: 0.06, attack: 0.4 }); bell(mtof(81), 1.2, { vol: 0.14, sour: -0.01, delay: 0.3 }); },
    // stage 1: a binding word typed: the next note of the hymn's chord (cultBind starts it over). The last word wins the
    // stage, so cultWon resolves it.
    cultBindWord: () => { const m = [57, 60, 64, 67][Math.min(bindN++, 3)]; organ(mtof(m), 1.1, { vol: 0.09, attack: 0.05 }); organ(mtof(m - 12), 1.1, { vol: 0.05, attack: 0.05 }); bell(mtof(m + 24), 0.8, { vol: 0.1, sour: -0.008 }); },
    // stage 1: a word slips: a falling, sour note
    cultSlip: () => { organ(mtof(64), 0.6, { vol: 0.08, attack: 0.02, choir: true }); tone(mtof(64), 0.6, { type: 'sawtooth', vol: 0.06, slide: 0.84 }); tone(70, 0.3, { type: 'sine', vol: 0.3, slide: 0.6, delay: 0.1 }); },
    // stages 1 and 2: won: the hymn resolves, to the major (a picardy third), a bell and a boom
    cultWon: () => { tone(mtof(33), 1.2, { type: 'sine', vol: 0.6, slide: 0.6 }); [45, 57, 61, 64, 69].forEach((m, i) => organ(mtof(m), 2.2, { vol: 0.08, attack: 0.08 + i * 0.03 })); bell(mtof(81), 2.0, { vol: 0.2 }); bell(mtof(88), 1.4, { vol: 0.1, delay: 0.2 }); noise(1.2, { vol: 0.1, freq: 8000, type: 'highpass', delay: 0.05 }); },
    // stages 1 and 2: lost: the choir sinks under you
    cultLost: () => { [57, 60, 64].forEach((m, i) => { tone(mtof(m), 1.6, { type: 'sawtooth', vol: 0.05, slide: 0.5, delay: i * 0.05 }); }); organ(mtof(45), 1.6, { vol: 0.08, attack: 0.05, choir: true }); tone(55, 1.4, { type: 'sine', vol: 0.5, slide: 0.5, delay: 0.3 }); noise(1.2, { vol: 0.1, freq: 1400, to: 120, delay: 0.2 }); },
    // stage 2, yours: a defend word into the wall: a stone block setting, gritty
    cultBrick: () => { const f = 85 + Math.random() * 40; tone(f, 0.1, { type: 'sine', vol: 0.55, slide: 0.65 }); tone(f * 2.3, 0.04, { type: 'square', vol: 0.1, slide: 0.6 }); noise(0.09, { vol: 0.35, freq: 1100 }); for (let i = 0; i < 4; i++) noise(0.015, { vol: 0.1, freq: 2500 + Math.random() * 3000, delay: 0.04 + Math.random() * 0.08 }); },
    // stage 2, yours: an attack word swirls into its ring (dur seconds): a whir spinning up
    cultFire: (dur = 0.5) => {
      swell(140, dur, { type: 'sawtooth', vol: 0.1, attack: dur * 0.8, slide: 2.6, lp: 1200 });
      for (let i = 0, d = 0; d < dur; i++) { noise(0.03, { vol: 0.06 + 0.12 * (d / dur), freq: 1200 + 2000 * (d / dur), delay: d }); d += 0.09 - 0.065 * (d / dur); }
    },
    // stage 2, yours: the ring zips at him: a tight whistle speeding up (the hit is its own sound)
    cultZip: () => { tone(700, 0.3, { type: 'sine', vol: 0.2, slide: 3.2 }); tone(705, 0.3, { type: 'triangle', vol: 0.08, slide: 3.2 }); noise(0.3, { vol: 0.12, freq: 1500, to: 6000 }); },
    // stage 2: HIRAM hit: a crack, a heavy body blow, his chant breaking off in a grunt
    cultHit: () => {
      noise(0.05, { vol: 0.4, freq: 5000, type: 'highpass' });
      tone(72, 0.35, { type: 'sine', vol: 0.85, slide: 0.55 }); noise(0.2, { vol: 0.45, freq: 500, type: 'lowpass' });
      chant(150, 0.18, { vowel: 'u', vol: 0.2, slide: 0.6, delay: 0.04 });
    },
    // stage 2: one of his attacks cancelled: your ring and his letter burst together, a bright clash
    cultCancel: () => { bell(mtof(86), 0.3, { vol: 0.14, sour: 0.02 }); bell(mtof(87), 0.3, { vol: 0.12, sour: -0.02 }); noise(0.18, { vol: 0.3, freq: 6000, type: 'highpass' }); tone(220, 0.08, { type: 'square', vol: 0.12, slide: 0.5 }); },
    // ---- Stage 2's attack, take 2 (Greg, 2026-12-09: the swirl should feel like charging up, the zip like letting
    // that energy go). Three pairs; each charge runs dur seconds (the ring's rise + spin: data/fx.js ringzip.rise and
    // data/cultfight.js s2SpinMs, 0.38 + 0.9) and peaks as it ends, where its release takes over.
    // 1. a capacitor: a whine climbing faster and faster, pulses speeding up, a sub coming up under it...
    cultCharge1: (dur = 1.28) => {
      swell(300, dur, { type: 'sine', vol: 0.16, attack: dur * 0.9, slide: 8 }); swell(302, dur, { type: 'triangle', vol: 0.05, attack: dur * 0.9, slide: 8 });
      swell(45, dur, { type: 'sawtooth', vol: 0.12, attack: dur * 0.85, slide: 2, lp: 300 });
      for (let i = 0, d = 0; d < dur - 0.03; i++) { const u = d / dur; tone(500 + 1500 * u, 0.02, { type: 'square', vol: 0.04 + 0.08 * u, delay: d }); d += 0.14 * (1 - u) + 0.025; }
    },
    // ...and lets go: a bright zap falling to a punch, a crack, the whistle of it flying
    cultRelease1: () => {
      tone(2400, 0.22, { type: 'sawtooth', vol: 0.2, slide: 0.05 }); tone(60, 0.25, { type: 'sine', vol: 0.8, slide: 0.5 });
      noise(0.12, { vol: 0.45, freq: 6000, type: 'highpass' }); noise(0.4, { vol: 0.15, freq: 800, to: 5000, delay: 0.05 });
      tone(900, 0.4, { type: 'sine', vol: 0.12, slide: 2.5, delay: 0.08 });
    },
    // 2. the ring spinning: whooshes coming round faster, a note stepping up each turn, a drone swelling...
    cultCharge2: (dur = 1.28) => {
      swell(70, dur, { type: 'sawtooth', vol: 0.12, attack: dur * 0.8, slide: 2.5, lp: 700 });
      let k = 0;
      for (let d = 0; d < dur - 0.04; k++) { const u = d / dur; noise(0.07, { vol: 0.08 + 0.16 * u, freq: 700 + 2600 * u, delay: d }); tone(mtof(57 + k), 0.06, { type: 'triangle', vol: 0.05 + 0.08 * u, delay: d }); d += 0.2 * (1 - u * 0.8); }
    },
    // ...and lets go: a thump and a whoosh sweeping past, a tone flung up
    cultRelease2: () => {
      tone(90, 0.18, { type: 'sine', vol: 0.75, slide: 0.55 }); noise(0.06, { vol: 0.35, freq: 1200 });
      noise(0.45, { vol: 0.3, freq: 600, to: 7000 }); tone(400, 0.35, { type: 'triangle', vol: 0.14, slide: 5 });
    },
    // 3. DIVINE's family: a choir and organ crescendo, a riser, bells ticking in faster...
    cultCharge3: (dur = 1.28) => {
      [50, 57, 62].forEach((m, i) => organ(mtof(m), dur, { vol: 0.06, attack: dur * 0.9, choir: i > 0 }));
      swellNoise(dur, { vol: 0.14, freq: 400, to: 6000, attack: dur * 0.9, type: 'bandpass' });
      for (let d = 0.1, i = 0; d < dur - 0.05; i++) { tone(mtof(74 + [0, 3, 5, 7, 10, 12][i % 6]), 0.05, { type: 'sine', vol: 0.05 + 0.06 * d / dur, delay: d }); d += 0.22 * (1 - d / dur * 0.7); }
    },
    // ...and lets go: the chord breaks into a bright stab, a sour bell, a rush of air
    cultRelease3: () => {
      [62, 69, 74].forEach(m => tone(mtof(m), 0.3, { type: 'sawtooth', vol: 0.07, slide: 1.06 })); tone(mtof(38), 0.3, { type: 'sine', vol: 0.6, slide: 0.6 });
      bell(mtof(86), 0.5, { vol: 0.14, sour: -0.012 }); noise(0.5, { vol: 0.22, freq: 2000, to: 8000, type: 'highpass' });
    },
    // ---- Stage 2's defend, per letter (Greg, 2026-12-09: a shield word's letters may slide up into the wall one at a
    // time, a sound for each). v picks a variant, so a run of them doesn't repeat.
    // the current brick, smaller, in 4 variants
    cultBrickTap: (v = 0) => {
      const P = [[95, 1100, 0.5], [110, 1300, 0.45], [82, 950, 0.55], [124, 1500, 0.42]][((v % 4) + 4) % 4], f = P[0] * (0.97 + Math.random() * 0.06);
      tone(f, 0.08, { type: 'sine', vol: P[2], slide: 0.65 }); tone(f * 2.3, 0.03, { type: 'square', vol: 0.07, slide: 0.6 });
      noise(0.06, { vol: 0.25, freq: P[1] }); for (let i = 0; i < 2; i++) noise(0.012, { vol: 0.07, freq: 2500 + Math.random() * 3000, delay: 0.03 + Math.random() * 0.05 });
    },
    // a stone sliding up and seating: a short grind rising, then a knock (3 variants)
    cultStoneUp: (v = 0) => {
      const P = [[0.16, 300, 900, 100], [0.13, 380, 1100, 120], [0.2, 260, 780, 88]][((v % 3) + 3) % 3], [len, f0, f1, knock] = P;
      noise(len, { vol: 0.22, freq: f0, to: f1, type: 'bandpass' });
      for (let i = 0; i < 4; i++) noise(0.012, { vol: 0.08, freq: 1500 + Math.random() * 2500, delay: Math.random() * len });
      tone(knock * (0.95 + Math.random() * 0.1), 0.09, { type: 'sine', vol: 0.5, slide: 0.6, delay: len }); noise(0.04, { vol: 0.2, freq: 900, delay: len });
    },
    // the whole word in: the wall settling (a low thud, grit trickling, a low organ note)
    cultWallSet: () => {
      tone(62, 0.35, { type: 'sine', vol: 0.6, slide: 0.6 }); noise(0.25, { vol: 0.3, freq: 500, to: 150, type: 'lowpass' });
      for (let i = 0; i < 6; i++) noise(0.015, { vol: 0.06, freq: 2000 + Math.random() * 3000, delay: 0.1 + i * 0.05 + Math.random() * 0.03 });
      organ(mtof(38), 0.6, { vol: 0.05, attack: 0.03 });
    },
    // stage 2, his: a letter of his word forms: a chanted syllable
    cultForm: () => chant(pick([110, 123, 131, 147]), 0.22, { vowel: pick(['a', 'o', 'e']), vol: 0.24 }),
    // stage 2, his: his third eye opens: G0D'S EYE's hum, wetter (bubbles), nastier (a sour fifth)
    cultEye: () => {
      swell(55, 1.4, { type: 'sawtooth', vol: 0.16, attack: 0.7, lp: 500 }); swell(77.8, 1.3, { type: 'sawtooth', vol: 0.08, attack: 0.8, lp: 500 });
      swellNoise(1.2, { vol: 0.1, freq: 250, to: 1100, attack: 0.8, type: 'bandpass' });
      for (let i = 0; i < 10; i++) tone(120 + Math.random() * 200, 0.05, { type: 'sine', vol: 0.15, slide: 2.2, delay: 0.2 + Math.random() * 1.0 });
      chant(73, 1.0, { vowel: 'o', vol: 0.12, attack: 0.5, delay: 0.3 });
    },
    // stage 2, his: the eye's letter drops: a low falling tone (it lands as cultCell or cultRound)
    cultDrop: () => { tone(330, 0.5, { type: 'triangle', vol: 0.2, slide: 0.35 }); noise(0.45, { vol: 0.1, freq: 2000, to: 300 }); },
    // stage 2, his: a wall cell blown out: stone cracking, rubble falling
    cultCell: () => { noise(0.06, { vol: 0.35, freq: 2200 }); tone(120, 0.08, { type: 'square', vol: 0.15, slide: 0.5 }); for (let i = 0; i < 5; i++) noise(0.03, { vol: 0.18 - i * 0.025, freq: 700 + Math.random() * 900, type: 'lowpass', delay: 0.05 + i * 0.05 + Math.random() * 0.03 }); },
    // stage 2, his: a round blown out: a bigger collapse with a rumble under it
    cultRound: () => {
      noise(0.1, { vol: 0.45, freq: 3000 }); tone(60, 0.7, { type: 'sine', vol: 0.75, slide: 0.5 });
      noise(0.8, { vol: 0.3, freq: 500, to: 100, type: 'lowpass' });
      for (let i = 0; i < 10; i++) noise(0.04, { vol: 0.2 * (1 - i / 12), freq: 500 + Math.random() * 1200, type: 'lowpass', delay: 0.06 + i * 0.06 + Math.random() * 0.04 });
    },
    // stage 2, his: a key knocked loose: a keycap popping off and clattering
    cultKnock: () => {
      tone(2600, 0.012, { type: 'square', vol: 0.2 }); noise(0.03, { vol: 0.3, freq: 3500 }); tone(160, 0.08, { type: 'sine', vol: 0.4, slide: 0.6 });
      [0.12, 0.21, 0.27, 0.31, 0.34].forEach((d, i) => { tone(1500 + Math.random() * 900, 0.012, { type: 'square', vol: 0.12 * (1 - i / 6), delay: d }); noise(0.015, { vol: 0.12 * (1 - i / 6), freq: 3000, delay: d }); });
    },
    // stage 2: a loose key nudged (the first press): a loose rattle
    cultNudge: () => { for (let i = 0; i < 3; i++) { tone(1300 + Math.random() * 600, 0.01, { type: 'square', vol: 0.08, delay: i * 0.035 }); noise(0.012, { vol: 0.08, freq: 2800, delay: i * 0.035 }); } },
    // stage 2: a loose key put back: a firm click into place
    cultKeyBack: () => { tone(2200, 0.01, { type: 'square', vol: 0.14 }); noise(0.02, { vol: 0.16, freq: 3800 }); tone(140, 0.06, { type: 'sine', vol: 0.4, slide: 0.7, delay: 0.01 }); tone(1650, 0.04, { type: 'sine', vol: 0.06, delay: 0.04 }); },
    // stage 2, his: the sermon, a letter dropping as he preaches: his voice, a short vowel
    cultPreach: () => chant(pick([98, 110, 123, 131, 147]), 0.12, { vowel: pick(['a', 'o', 'u', 'e']), vol: 0.17 }),
  };
})();
