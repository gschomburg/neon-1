// NeoN+1 sneakernet/sound.js: SNEAKERNET's sounds (Greg, 2026-11-28: a first pass, to tune once he's played).
// SNK.makeSound(host): host.synth is the game's two voices (engine/sound.js Sound.synth: tone, noise), on the game's
// sound bus, so its volume and mute hold here too. No synth (the editor, the checks' window): every call does nothing.
// It doesn't reach into the run: sneakernet.js hands watch() a snapshot of it each draw (snkSnap there), and a sound
// plays for what changed since the last one. A new run (its seed) or a new screen only takes a fresh snapshot.
// Kept quiet and short: it's a stealth game, and a step happens every turn.
// Loads after sneakernet/loadout.js, before sneakernet.js.
'use strict';
NEON_FILES.push(['sneakernet/sound.js', 'v16.76']);
var SNK = window.SNK = window.SNK || {};

SNK.makeSound = host => {
  const syn = host && host.synth, R = Math.random;
  const tone = (f, d, o) => { if (syn) syn.tone(f, d, o); }, noise = (d, o) => { if (syn) syn.noise(d, o); };
  const arp = (notes, step, o = {}) => notes.forEach((f, i) => tone(f, o.dur || 0.08, Object.assign({ type: 'triangle', vol: 0.25, delay: i * step }, o)));
  // ---------- the sounds ----------
  const SFX = {
    step: () => noise(0.025, { vol: 0.05, freq: 1500 + R() * 900 }),   // a soft footfall
    duct: () => noise(0.05, { vol: 0.07, freq: 380 + R() * 120, type: 'lowpass' }),   // crawling, muffled
    bump: () => tone(95, 0.07, { type: 'sine', vol: 0.25, slide: 0.7 }),   // a wall, a pillar, a crate
    door: () => { noise(0.07, { vol: 0.12, freq: 650 }); tone(240, 0.06, { type: 'triangle', vol: 0.12, slide: 0.8, delay: 0.02 }); },
    locked: () => { tone(520, 0.04, { type: 'square', vol: 0.1 }); tone(390, 0.06, { type: 'square', vol: 0.1, delay: 0.05 }); },
    vent: () => noise(0.22, { vol: 0.14, freq: 260, to: 900, type: 'lowpass' }),   // in or out of the duct
    stairs: up => arp(up ? [392, 494, 587] : [587, 494, 392], 0.06, { vol: 0.18 }),
    seen: () => { tone(1320, 0.06, { type: 'square', vol: 0.16 }); tone(1760, 0.1, { type: 'square', vol: 0.16, delay: 0.07 }); },   // !
    heat: () => tone(660, 0.08, { type: 'triangle', vol: 0.14, slide: 1.3 }),   // the ALERT meter, up a notch (not seen)
    cool: () => tone(700, 0.12, { type: 'sine', vol: 0.08, slide: 0.7 }),   // ...and down
    alarm: () => { for (let i = 0; i < 3; i++) { tone(880, 0.14, { type: 'square', vol: 0.18, delay: i * 0.32 }); tone(660, 0.14, { type: 'square', vol: 0.18, delay: i * 0.32 + 0.16 }); } },
    hurt: () => { tone(120, 0.28, { type: 'sawtooth', vol: 0.4, slide: 0.5 }); noise(0.18, { vol: 0.3, freq: 800 }); },
    payload: () => { arp([523, 659, 784, 1046], 0.05, { vol: 0.3 }); tone(1568, 0.3, { type: 'sine', vol: 0.14, delay: 0.2 }); },
    find: () => { tone(1500, 0.05, { type: 'sine', vol: 0.2 }); tone(2250, 0.08, { type: 'sine', vol: 0.14, delay: 0.05 }); },   // loot, a kit, a chip
    takedown: () => { noise(0.12, { vol: 0.35, freq: 300, type: 'lowpass' }); tone(140, 0.12, { type: 'sine', vol: 0.4, slide: 0.5 }); },
    gear: () => noise(0.14, { vol: 0.14, freq: 1800, to: 600 }),   // a tool used (thrown, fired, set)
    hack: () => { for (let i = 0; i < 5; i++) tone(900 + R() * 1400, 0.025, { type: 'square', vol: 0.07, delay: i * 0.04 }); },   // a TERMINAL, a station
    win: () => { arp([523, 659, 784, 1046, 1318], 0.07, { vol: 0.3 }); tone(1046, 0.5, { type: 'triangle', vol: 0.2, delay: 0.35 }); },
    out: () => arp([392, 523, 659], 0.08, { vol: 0.25 }),   // out, empty handed
    lose: () => { arp([392, 330, 262], 0.14, { vol: 0.3, type: 'square', dur: 0.14 }); tone(98, 0.6, { type: 'sawtooth', vol: 0.25, slide: 0.6, delay: 0.42 }); },
    honeypot: () => { noise(0.4, { vol: 0.32, freq: 240, to: 70, type: 'lowpass' }); tone(110, 0.45, { type: 'sawtooth', vol: 0.22, slide: 0.55 }); tone(1700, 0.2, { type: 'square', vol: 0.1, slide: 0.5, delay: 0.04 }); },   // a HONEYPOT wakes: a jump scare
    // (round 2, Greg 2026-12-04: the effects pass's things)
    drill: n => { tone(900, 0.045 * n + 0.04, { type: 'sawtooth', vol: 0.07, slide: 1.8 }); noise(0.3, { vol: 0.26, freq: 900, to: 120, delay: 0.045 * n }); tone(70, 0.2, { type: 'sine', vol: 0.3, slide: 0.6, delay: 0.045 * n }); },   // the beam whining out, then it blows
    emp: () => { tone(1400, 0.5, { type: 'sine', vol: 0.14, slide: 0.15 }); for (let i = 0; i < 6; i++) noise(0.03, { vol: 0.09, freq: 3000 + R() * 2000, delay: 0.05 + i * 0.06 }); },   // a pulse dropping away, crackling
    grapple: () => { noise(0.14, { vol: 0.1, freq: 900, to: 3200 }); tone(1100, 0.04, { type: 'square', vol: 0.1, delay: 0.15 }); noise(0.22, { vol: 0.08, freq: 1600, to: 500, delay: 0.17 }); },   // out, a clink as it catches, the zip
    dart: () => noise(0.06, { vol: 0.12, freq: 4200, to: 2400 }),   // pfft
    pop: () => { tone(1800, 0.02, { type: 'square', vol: 0.16 }); noise(0.1, { vol: 0.16, freq: 700, delay: 0.02 }); },   // a trap going off: click, snap
    press: () => { tone(55, 0.18, { type: 'sine', vol: 0.32, slide: 0.7 }); noise(0.12, { vol: 0.18, freq: 400 }); },   // THE PRESS: thud
    captcha: () => arp([880, 1320], 0.05, { type: 'square', vol: 0.1, dur: 0.05 }),   // solved: two up
    cover: full => noise(full ? 0.12 : 0.06, { vol: full ? 0.07 : 0.04, freq: full ? 700 : 1100, type: 'lowpass' }),   // into cover: a rustle
    uniform: () => { tone(330, 0.07, { type: 'triangle', vol: 0.12 }); tone(330, 0.07, { type: 'triangle', vol: 0.12, delay: 0.14 }); },   // the UNIFORM running out
    dialup: () => tone([620, 740, 820, 900][Math.floor(R() * 4)], 0.04, { type: 'triangle', vol: 0.12 }),   // a line of DIALUP's
    focus: () => tone(1800, 0.015, { vol: 0.08 }),   // a box's row
    open: () => tone(990, 0.035, { vol: 0.16 }),   // a box comes up
  };
  // ---------- watching the run ----------
  // snap: { seed, fi, roof, x, y, duct, alerts, heat, trip, int, payN, loot, chips, ko, gear, doors, used, over, win,
  // out, line, box, focus, mimics, drill (drillN), emp, grapple, dart, pops, crush, captchas, cover, uniFlip }
// (sneakernet.js snkSnap). Numbers and flags; over / line / box: strings or null.
  let was = null;
  const watch = s => {
    const p = was; was = s;
    if (!syn || !p || !s || p.seed !== s.seed) return;   // (a new run: nothing to compare yet)
    if (s.over && !p.over) return (s.win ? SFX.win : s.out ? SFX.out : SFX.lose)();
    if (s.over) return;
    const moved = s.x !== p.x || s.y !== p.y, floor = s.fi !== p.fi || s.roof !== p.roof;
    // the big ones first: each turn gets one loud sound at most (and a step under it)
    if (s.mimics > p.mimics) SFX.honeypot();
    else if (s.drill !== p.drill && s.drill) SFX.drill(s.drillN || 1);
    else if (s.emp !== p.emp && s.emp) SFX.emp();
    else if (s.grapple !== p.grapple && s.grapple) SFX.grapple();
    else if (s.dart !== p.dart && s.dart) SFX.dart();
    else if (s.crush > p.crush) SFX.press();   // (before pops: THE PRESS pops too)
    else if (s.pops > p.pops) SFX.pop();
    else if (s.captchas > p.captchas) SFX.captcha();
    else if (s.int < p.int) SFX.hurt();
    else if (s.trip > 0 && !(p.trip > 0)) SFX.alarm();
    else if (s.payN > p.payN) SFX.payload();
    else if (s.alerts > p.alerts) SFX.seen();
    else if (s.ko > p.ko) SFX.takedown();
    else if (floor) SFX.stairs(s.roof || s.fi < p.fi);
    else if (s.duct !== p.duct) SFX.vent();
    else if (s.loot > p.loot || s.gear > p.gear || s.chips > p.chips) SFX.find();
    else if (s.used > p.used) SFX.hack();
    else if (s.gear < p.gear) SFX.gear();
    else if (s.doors > p.doors) SFX.door();
    else if (s.heat > p.heat) SFX.heat();
    else if (s.heat < p.heat && s.heat === 0) SFX.cool();
    if (moved && !floor) (s.duct ? SFX.duct : SFX.step)();
    if (s.cover && s.cover !== p.cover && !floor) SFX.cover(s.cover === 'full');
    if (s.uniFlip && !p.uniFlip) SFX.uniform();
    if (s.line && s.line !== p.line) SFX.dialup();
    if (s.box && s.box !== p.box) SFX.open(); else if (s.box && s.focus !== p.focus) SFX.focus();
  };
  return { watch, play: k => { if (SFX[k]) SFX[k](); }, reset: () => { was = null; }, SFX };
};
