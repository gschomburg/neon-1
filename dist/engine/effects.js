// NeoN+1 engine/effects.js: Particles, flashes, shakes, and the scroll-fill wipe.
'use strict';
NEON_FILES.push(['engine/effects.js', 'v16.99']);

// ---------------- Effects ----------------
const parts = [];
const shakeFx = { amp: 0, t0: 0, dur: 1, style: null };
const flashFx = { col: '#fff', a: 0, t0: 0, dur: 1 };
const rand = (a, b) => a + Math.random() * (b - a);

// style 'no': side to side, a head shaking no (SNEAKERNET's DENY, through its host); else a jitter every way
function shake(amp, dur = 0.35, style = null) { if (reduced()) return; Object.assign(shakeFx, { amp: amp * L.fs / 16, t0: performance.now(), dur, style }); }
// A WRONG MOVE (Greg, 2026-12-02: one shake for all of them, set in one place: data/fx.js deny, the neon editor's FX
// tab): side to side. POPS's trainings (engine/tutorial.js tutNo) and SNEAKERNET's (its host's deny: engine/snk_host.js).
function shakeNo() { const D = FX.look('deny'); shake(D.cells * L.cw * 16 / L.fs, D.ms / 1000, 'no'); }
function flash(col, a, dur = 0.3) { if (reduced()) return; Object.assign(flashFx, { col, a, t0: performance.now(), dur }); }

// Current on-screen characters (without transitions), as pixel positions.
function snapshot(filter) {
  return buildScene(performance.now(), false, true)
    .filter(filter)
    .map(c => ({ ch: c.ch, x: pxX(c.cx), y: pxY(c.cy), col: c.col }));
}

function explode(cells, ox, oy, { col = null, power = 1, grav = 1, life = [0.7, 1.3] } = {}) {
  const k = L.fs / 16;
  for (const c of cells) {
    const dx = c.x - ox, dy = c.y - oy, d = Math.hypot(dx, dy) || 1;
    const sp = rand(220, 600) * power * k;
    parts.push({
      mode: 'explode', ch: c.ch, x: c.x, y: c.y, col: col || c.col, bg: c.bg || null,   // (bg: a whole cell falls, its background with it)
      vx: dx / d * sp + rand(-60, 60) * k,
      vy: dy / d * sp - rand(80, 320) * power * k,
      rot: 0, vr: rand(-9, 9), g: grav,
      t: 0, life: rand(life[0], life[1]), alpha: 1, scr: 5,
    });
  }
}

// Fireworks made of type: a word and some noise characters blasting out from a point.
const FIREWORK_WORDS = ['ROOT', 'ACCESS', 'GRANTED', 'OWNED', '0xFF', '1337', 'WIN', 'R00T'];
function typeFirework(x, y, col) {
  const word = FIREWORK_WORDS[Math.floor(Math.random() * FIREWORK_WORDS.length)];
  const cells = [];
  for (let i = 0; i < 22; i++) cells.push({ ch: i < word.length * 2 ? word[i % word.length] : noiseCh(), x, y, col });
  // Spread the start points a little so the burst has a shape.
  for (const c of cells) { const a = Math.random() * Math.PI * 2; c.x += Math.cos(a) * L.cw; c.y += Math.sin(a) * L.chh; }
  explode(cells, x, y, { power: 0.75, grav: 0.45, life: [0.8, 1.5] });
  Sound.burst();
}
function fireworkShow(n = 9, every = 280, mode = 'over') {
  const cols = () => [C.accent, C.money, C.exotic, C.epic, C.rare, C.bright];
  for (let i = 0; i < n; i++) {
    setTimeout(() => {
      if (st.mode !== mode) return;
      const x = pxX(rand(L.wc * 0.15, L.wc * 0.85)), y = pxY(rand(BOARD_Y + 1, BOARD_Y + L.gh * 0.6));
      typeFirework(x, y, pickR(cols(), Math.random));
    }, 350 + i * every + Math.random() * 120);
  }
}

// Losing: the screen collapses from the top down, like falling back down the net.
// Characters glitch in place, then let go row by row from the top, dropping
// (accelerating), scrambling, going red and fading. Returns the total time (ms).
const FALL = { wave: 1.7, jitter: 0.3, fall: 0.95 };
function fallOut(cells) {
  const top = L.oy, h = L.hc * L.chh;
  for (const c of cells) {
    const f = clamp((c.y - top) / h, 0, 1);
    parts.push({
      mode: 'fall', ch: c.ch, x: c.x, y: c.y, x0: c.x, y0: c.y, col: c.col, base: c.col,
      drop: f * FALL.wave + Math.random() * FALL.jitter,   // when it lets go
      vy: 0, t: 0, life: 0, rot: 0, alpha: 1, scr: 0,
    });
  }
  return (FALL.wave + FALL.jitter + FALL.fall) * 1000;
}

// Boss beaten: the screen breaks up from the bottom and floats away upward, the real
// node last. Ends empty (the reveal comes next). Returns the total time (ms).
const RISE = { wave: 0.9, jitter: 0.25, rise: 0.8 };
function riseOut(litKeys, speed = 1) {   // speed > 1 = slower (fits it to the fanfare)
  const R = { wave: RISE.wave * speed, jitter: RISE.jitter * speed, rise: RISE.rise * speed };
  const top = L.oy, h = L.hc * L.chh;
  const cells = buildScene(performance.now(), false, true);
  for (const c of cells) {
    const x = pxX(c.cx), y = pxY(c.cy);
    const lit = litKeys.has(c.cx + ',' + c.cy);
    const f = 1 - clamp((y - top) / h, 0, 1);   // bottom rows go first
    parts.push({
      mode: 'rise', ch: c.ch, x, y, x0: x, y0: y, col: lit ? C.accent : c.col, base: lit ? C.accent : c.col, bold: lit,
      drop: lit ? R.wave + R.jitter : f * R.wave + Math.random() * R.jitter, riseT: R.rise,
      vy: 0, t: 0, life: 0, rot: 0, alpha: 1, scr: 0,
    });
  }
  return (R.wave + R.jitter + R.rise) * 1000;
}

function updateParts(dt) {
  const grav = 1500 * L.fs / 16;
  for (let i = parts.length - 1; i >= 0; i--) {
    const p = parts[i];
    p.t += dt;
    if (p.t < 0) continue;
    const k = Math.min(1, p.t / p.life);
    if (p.mode === 'path') {   // it follows p.path(k): { x, y, ch?, col?, alpha?, rot? }; p.onEnd when it's done
      Object.assign(p, p.path(k, p));
      if (p.t >= p.life) { parts.splice(i, 1); if (p.onEnd) p.onEnd(); }
      continue;
    }
    if (p.mode === 'float') {   // emotes: drift up and fade
      p.y -= 26 * (L.fs / 16) * dt;
      p.alpha = k > 0.6 ? Math.max(0, (1 - k) / 0.4) : 1;
      if (p.t >= p.life) parts.splice(i, 1);
      continue;
    }
    if (p.mode === 'rise') {
      const r = Math.random();
      if (p.t < p.drop) {
        const near = 1 - Math.min(1, (p.drop - p.t) / 0.5);
        if (r < 0.1 * near) p.ch = noiseCh();
        p.col = Math.random() < 0.3 * near ? C.bright : p.base;
        continue;
      }
      const k2 = (p.t - p.drop) / p.riseT;
      p.vy -= grav * 0.45 * dt;
      p.y += p.vy * dt;
      if (r < 0.2) p.ch = noiseCh();
      p.col = k2 < 0.25 ? C.bright : k2 < 0.6 ? C.accent : C.money;
      p.alpha = Math.max(0, 1 - k2);
      if (k2 >= 1) parts.splice(i, 1);
      continue;
    }
    if (p.mode === 'fall') {
      const r = Math.random();
      if (p.t < p.drop) {
        // waiting: glitch in place, more as its turn gets close
        const near = 1 - Math.min(1, (p.drop - p.t) / 0.6);
        if (r < 0.02 + 0.12 * near) p.ch = noiseCh();
        p.x = r < 0.03 + 0.08 * near ? p.x0 + rand(-1, 1) * L.cw : p.x0;
        p.col = Math.random() < 0.05 + 0.25 * near ? C.danger : p.base;
        continue;
      }
      const k2 = (p.t - p.drop) / FALL.fall;
      p.vy += grav * 0.55 * dt;
      p.y += p.vy * dt;
      p.x = p.x0 + (r < 0.05 ? rand(-1, 1) * L.cw : 0);
      if (r < 0.25) p.ch = noiseCh();
      p.col = k2 > 0.3 ? C.dangerDim : C.danger;
      p.alpha = Math.max(0, 1 - k2);
      if (k2 >= 1) parts.splice(i, 1);
      continue;
    }
    if (p.mode === 'glitch') {
      const r = Math.random();
      if (r < 0.12) p.ch = noiseCh();
      p.x = r < 0.06 ? p.x0 + rand(-2, 2) * L.cw : p.x0;
      p.col = Math.random() < 0.1 ? C.danger : p.base;
      if (p.t >= p.life) parts.splice(i, 1);
      continue;
    }
    p.vy += grav * p.g * dt;
    p.vx *= 1 - 0.8 * dt;
    p.x += p.vx * dt; p.y += p.vy * dt;
    p.rot += p.vr * dt;
    p.alpha = k > 0.6 ? Math.max(0, (1 - k) / 0.4) : 1;
    if (Math.random() < p.scr * dt) p.ch = noiseCh();
    if (p.t >= p.life) parts.splice(i, 1);
  }
}

// ---------------- Scroll-fill wipe ----------------
// The board fills from the bottom with a scrolling pattern; a scramble band
// rides the front. Then the next screen comes up out of the fill the same way.
// level 0 = quiet page change, 1 = success, 2 = perfect / boss clear.
// Fills scroll upward. Two kinds:
//   - patterns: 4-row repeats (strings), so you can see them move
//   - noise fields: random characters fixed in place, so the whole field scrolls
//     up together (fresh random noise every frame would just flicker)
// Each wipe picks one at random (quiet set for page changes, success set for wins).
const hash2 = (a, b) => {
  let x = (Math.imul(a + 11, 374761393) + Math.imul(b + 7, 668265263)) | 0;
  x = Math.imul(x ^ (x >>> 15), 0x2c1b3c6d);
  x = Math.imul(x ^ (x >>> 12), 0x297a2d39);
  return (x ^ (x >>> 15)) >>> 0;
};
const noiseField = (chars, density) => (cx, r) => {
  const h = hash2(cx, r);
  return (h % 1000) < density * 1000 ? chars[(h >>> 10) % chars.length] : null;
};
// Each column cycles through `chain` with its own offset, so columns ripple.
const streams = chain => (cx, r) => {
  const ch = chain[(r + hash2(cx, 3) % chain.length) % chain.length];
  return ch === ' ' ? null : ch;
};
const FILLS = {
  quiet: [
    streams(' .:|'),
    noiseField('...::;+=', 0.5),
    [' ^  ^  ^', '/ \\/ \\/ ', ': :: :: ', '. .. .. '],    // chevrons
    ['-=-=-=-=', ' . . . .', '=-=-=-=-', '. . . . '],      // dashes
    ['.:  .:  ', ':|  :|  ', '  .:  .:', '  :|  :|'],      // checker streams
  ],
  success: [
    streams(' .:|#'),
    noiseField('::;+=*#%', 0.65),
    ['^^  ^^  ', '||  ||  ', '::^^::^^', '  ||  ||'],      // double chevrons
    [' /\\  /\\ ', '/::\\/::\\', ':||::||:', '.::..::.'],  // arrows
  ],
};
// Timing per strength: how long the front takes to cross the board, and how
// long each character takes to break down (or build up) when the front hits it.
const WIPE_TIME = [
  { travel: 280, decay: 240 },   // quiet page change
  { travel: 340, decay: 320 },   // success
  { travel: 360, decay: 360 },   // perfect / boss clear
];
const DECAY_CHARS = '.:,\'`';

function fillChar(cx, cy, now, level, pat) {
  const s = Math.floor(now * CONFIG.wipeSpeed / (level ? 45 : 75));   // one row up per tick
  if (typeof pat === 'function') return pat(cx, cy + s);
  const row = pat[(((cy + s) % pat.length) + pat.length) % pat.length];
  const ch = row[((cx % row.length) + row.length) % row.length];
  return ch === ' ' ? null : ch;
}

// How it works: fronts rise row by row; each board row gets an arrival time.
// The old screen's front starts first. Partway up, the new screen's front starts
// behind it, so the two overlap like a cross-fade:
//   top: old screen still breaking down / middle: scrolling fill / bottom: new screen.
// Old characters break down when hit (flicker -> noise -> decay dots).
// New characters build up the reverse way. Empty cells just fill or clear.
const LIT_HOLD = 220; // wipe-time the real node stays lit after the front passes the top
// Each character gets its own random delay and change speed, so swaps don't happen in a neat line.
const charJitter = (cx, cy, salt) => (hash2(Math.round(cx * 2) + salt, Math.round(cy)) % 1000) / 1000;

// MOLD IN THE TRANSITION (data/fx.js moldwipe): how much mold the wipes carry, 0-1. The editor's G0D tab's slider
// (st.moldDev) wins while it's on; in the game it's the M0LD events (engine/heaven_mold.js moldLevel(): light / heavy).
// A wipe takes the most of it at its start and when the new screen comes in (so going into a mold corp counts too).
function wipeMold() {
  if (st.moldDev != null) return st.moldDev;
  const lv = typeof moldLevel === 'function' ? moldLevel() : null, MW = FX_LOOKS.moldwipe;
  return lv === 'heavy' ? MW.heavy : lv === 'light' ? MW.light : 0;
}
const moldInk = (cx, cy) => moldCol(1 + FX.hash(Math.round(cx), Math.round(cy), 11) * 3);   // (moldCol: engine/g0d.js)
const moldCh = (cx, cy, now) => FX.pick(FX_LOOKS.moldwipe.set, FX.hash(Math.round(cx), Math.round(cy), FX.step(now, 140)));
// A blotch of mold in the fill at (cx, cy), scrolling up with it (s = the fill's scroll); ragged at the edges.
function moldBlotch(cx, cy, s, m) {
  const MW = FX_LOOKS.moldwipe, B = Math.max(1, MW.blotch), j = FX.hash(cx, cy + s, 14) * B * 0.6;
  return FX.hash(Math.floor((cx + j) / B), Math.floor((cy + s + j / 2) / (B / 2)), 15) < m * MW.fill;
}

// G0D IN THE TRANSITION (data/fx.js eyewipe): how much of him a wipe carries, 0-1. The editor's G0D tab's slider
// (st.eyesDev) wins while it's on; otherwise eyewipe.chance of the wipes get him at eyewipe.level (Greg, 2026-11-09:
// 15%), but never in the intro or the training. The roll is a hash of the wipe's count and time, not Math.random, so
// the game's other random rolls don't move. Like the mold: the most of it at the start and when the new screen comes in.
let wipeCount = 0;
const wipeEyes = () => st.eyesDev != null ? st.eyesDev : 0;
function rollWipeEyes(now) {
  if (st.eyesDev != null) return st.eyesDev;
  const EW = FX_LOOKS.eyewipe;
  if (st.boot || st.tut || !(EW.chance > 0)) return 0;
  return FX.hash(++wipeCount, Math.floor(now) % 9973, 71) < EW.chance ? EW.level : 0;
}
// A red letter of his name (eyewipe.word) at (cx, cy), now and then a glitch mark (the eyes' glitch).
function eyeLetter(cx, cy, s, now) {
  const EY = FX_LOOKS.eyes, ch = FX.hash(Math.round(cx), Math.round(cy), FX.step(now, EY.ms) + 61) < EY.glitch * 3 ? FX.pick(EY.set, FX.hash(cx, cy, FX.step(now, EY.ms))) : FX.pick(FX_LOOKS.eyewipe.word, FX.hash(cx, cy + s, 18));
  return { ch, col: FX.col(EY.col), bold: true };
}
// The eyes in a wipe: still, on the glass (not scrolling with the fill). Each comes in as the old screen's front
// passes its row, and goes up to eyewipe.linger after the new screen's front does (wipeIn sets that).
const EYE_WIPE_MAX = 4000;   // ms: the longest a wipe's eyes can stay (applyEyeWipe)
function eyeWipeStart(w, now) {
  const e = w.eyes || 0, EW = FX_LOOKS.eyewipe, n = Math.round(EW.count * e);
  if (!n) return null;
  let k = 0; const rnd = () => FX.hash(Math.floor(now) % 9973, k++, 73);   // (its own rolls: see rollWipeEyes)
  const top = w.top != null ? w.top : w.full ? 0 : BOARD_Y, bot = w.bot != null ? w.bot : w.full ? L.hc : BOARD_Y + L.gh;
  const outT = WIPE_TIME[w.level], spots = [];
  for (let i = 0, tries = 0; spots.length < n && tries < n * 8; tries++) {
    const kind = rnd() < EW.big ? 'big' : rnd() < 0.5 ? 'mid' : 'small', [ew, eh] = FX.eyeSize(kind);
    const x = Math.floor(rnd() * (L.wc - ew + 1)), y = top + Math.floor(rnd() * Math.max(1, bot - top - eh + 1));
    if (spots.some(o => x < o.x + o.w + 2 && o.x < x + ew + 2 && y < o.y + o.h + 1 && o.y < y + eh + 1)) continue;
    const row = y + Math.floor(eh / 2), frac = (bot - 1 - row) / Math.max(1, bot - top - 1);
    spots.push({ kind, x, y, w: ew, h: eh, row, frac, t0: now + (frac * outT.travel + 120 + rnd() * 200) / CONFIG.wipeSpeed, life: Infinity, seed: Math.floor(rnd() * 9999) + i++, still: true });
  }
  return { spots, top, bot, w, t0: now };
}
function eyeWipeIn(g, inT, now) {
  const EW = FX_LOOKS.eyewipe; let k = 0; const rnd = () => FX.hash(Math.floor(now) % 9973, k++, 74);
  for (const o of g.spots) o.life = Math.max(400, now + o.frac * inT.travel / CONFIG.wipeSpeed + EW.linger * (0.3 + 0.7 * rnd()) - o.t0);
  g.endsAt = Math.max(0, ...g.spots.map(o => o.t0 + o.life));
}
// Drawn over the screen during the wipe and after it (like the mold that lags behind): the cells under an eye go.
function applyEyeWipe(cells, now) {
  const g = st.eyeWipe;
  // its wipe went without a hand-off (the boss warning drops it; others too): the eyes linger a little, then go.
  // And never more than EYE_WIPE_MAX after it started, whatever happens.
  if (!g.endsAt && (st.wipe !== g.w || now - g.t0 > EYE_WIPE_MAX)) {
    for (const o of g.spots) o.life = now < o.t0 ? -1 : now - o.t0 + FX_LOOKS.eyewipe.linger * (0.3 + 0.7 * FX.hash(o.seed, 3, 75));   // (one not up yet never comes)
    g.endsAt = Math.max(0, ...g.spots.map(o => o.t0 + o.life));
  }
  if (g.endsAt && now > g.endsAt) { st.eyeWipe = null; return cells; }
  const marks = [], under = new Set();
  for (const o of g.spots) {
    const m = FX.eyeMarks(o, FX_LOOKS.eyes, now);
    if (!m.length) continue;
    for (let y = 0; y < o.h; y++) for (let x = 0; x < o.w; x++) under.add((o.x + x) + ',' + (o.y + y));
    for (const k of m) marks.push({ ch: k.ch, cx: o.x + k.x, cy: o.y + k.y, col: k.col, own: 'wipe', bold: k.bold });
  }
  if (!marks.length) return cells;
  return cells.filter(c => !under.has(Math.round(c.cx) + ',' + Math.round(c.cy))).concat(marks);
}

function applyWipe(cells, now) {
  const w = st.wipe;
  const m = w.mold || 0, MW = FX_LOOKS.moldwipe, moldy = () => m > 0 && Math.random() < m * MW.noise;
  const ey = w.eyes || 0, EW = FX_LOOKS.eyewipe, godly = () => ey > 0 && Math.random() < ey * EW.noise;   // (a red g / 0 / d in the noise)
  const top = w.top != null ? w.top : w.full ? 0 : BOARD_Y, bot = w.bot != null ? w.bot : w.full ? L.hc : BOARD_Y + L.gh;
  const inB = c => c.cy >= top && c.cy < bot;
  const out = cells.filter(c => !inB(c));
  const outT = WIPE_TIME[w.level];
  const inLvl = w.levelIn != null ? w.levelIn : Math.min(w.level, 1);
  const inT = WIPE_TIME[inLvl];
  const eOut = (now - w.t0) * CONFIG.wipeSpeed;                                   // wipe-time, scaled by speed
  const eIn = w.tIn != null ? (now - w.tIn) * CONFIG.wipeSpeed : -Infinity;
  const frac = cy => (bot - 1 - cy) / Math.max(1, bot - top - 1);                   // bottom row first
  const hitOut = w.level ? C.accent : C.text, hitIn = inLvl ? C.accent : C.text;
  const fillCol = age => age < 70 ? (w.level ? C.accent : C.mid) : age < 200 && w.level ? C.mid : C.dim;
  const busy = new Set();   // cells with a character mid-change; no fill drawn there
  const key = (cx, cy) => Math.round(cx) + ',' + Math.round(cy);
  const decayCh = () => DECAY_CHARS[Math.floor(Math.random() * DECAY_CHARS.length)];

  // Old screen: breaks down as its front passes.
  for (const c of w.cells) {
    if (!inB(c)) continue;
    const hit = eOut - frac(Math.round(c.cy)) * outT.travel;          // time since the front got here
    const t = hit - charJitter(c.cx, c.cy, 1) * CONFIG.wipeStagger;      // this character starts a bit later
    const dec = outT.decay * (0.7 + 0.6 * charJitter(c.cx, c.cy, 2));
    if (t < 0) { out.push(c); if (hit >= 0) busy.add(key(c.cx, c.cy)); continue; }   // holding on in the fill
    if (t >= dec) continue;
    const q = t / dec;
    let ch, col;
    if (q < 0.3) { ch = Math.random() < 0.5 ? c.ch : noiseCh(); col = Math.random() < 0.5 ? c.col : hitOut; }
    else if (q < 0.7) { if (moldy()) { ch = moldCh(c.cx, c.cy, now); col = moldInk(c.cx, c.cy); } else if (godly()) ({ ch, col } = eyeLetter(c.cx, c.cy, 0, now)); else { ch = noiseCh(); col = hitOut; } }
    else { ch = decayCh(); col = C.mid; }
    const dy = -Math.sin(Math.min(1, q * 2) * Math.PI) * (w.level ? 0.35 : 0.2);   // bumped by the front
    out.push({ ch, cx: c.cx, cy: c.cy + dy, col, own: 'wipe', bold: c.bold });
    busy.add(key(c.cx, c.cy));
  }

  // New screen: builds up as its front passes (once it has started).
  if (w.tIn != null) {
    for (const c of cells) {
      if (!inB(c) || busy.has(key(c.cx, c.cy))) continue;
      const hit = eIn - frac(Math.round(c.cy)) * inT.travel;
      if (hit < 0) continue;                                              // still under the fill
      const t = hit - charJitter(c.cx, c.cy, 3) * CONFIG.wipeStagger;
      const dec = inT.decay * (0.7 + 0.6 * charJitter(c.cx, c.cy, 4));
      if (t < 0) {                                                        // waiting its turn: cycling noise
        out.push({ ch: Math.random() < 0.5 ? decayCh() : noiseCh(), cx: c.cx, cy: c.cy, col: C.mid, own: 'wipe' });
        busy.add(key(c.cx, c.cy));
        continue;
      }
      // (the mold that lingers on the new screen's marks is applyMoldLag's: it doesn't hold the wipe up)
      if (t >= dec) { out.push(c); continue; }
      const q = t / dec;
      let ch, col;
      if (q < 0.25) { ch = decayCh(); col = C.mid; }
      else if (q < 0.65) { if (moldy()) { ch = moldCh(c.cx, c.cy, now); col = moldInk(c.cx, c.cy); } else if (godly()) ({ ch, col } = eyeLetter(c.cx, c.cy, 0, now)); else { ch = noiseCh(); col = hitIn; } }
      else { ch = Math.random() < 0.6 ? c.ch : noiseCh(); col = Math.random() < 0.6 ? c.col : hitIn; }
      out.push({ ch, cx: c.cx, cy: c.cy, col, own: 'wipe', bold: c.bold });
      busy.add(key(c.cx, c.cy));
    }
  }

  // Fill between the two fronts, with bright leading lines.
  for (let cy = top; cy < bot; cy++) {
    const tO = eOut - frac(cy) * outT.travel;
    const tI = eIn - frac(cy) * inT.travel;
    for (let cx = 0; cx < L.wc; cx++) {
      if (busy.has(cx + ',' + cy)) continue;
      if (tO < 0) {
        // Old screen region. Sparks just ahead of the front on a success.
        if (w.level && tO > -90 && Math.random() < (w.level >= 2 ? 0.08 : 0.04)) out.push({ ch: noiseCh(), cx, cy, col: C.accent, own: 'wipe' });
        continue;
      }
      if (tI >= 0) {
        // New screen region; a bright line marks its front.
        if (tI < 60) { const ch = fillChar(cx, cy, now, inLvl, w.pattern); if (ch) out.push({ ch, cx, cy, col: hitIn, own: 'wipe' }); }
        continue;
      }
      const scroll = Math.floor(now * CONFIG.wipeSpeed / (w.level ? 45 : 75));
      if (ey > 0 && FX.hash(cx, cy + scroll, 17) < ey * EW.letters) { out.push(Object.assign({ cx, cy, own: 'wipe' }, eyeLetter(cx, cy, scroll, now))); continue; }   // his letters, scrolling with the fill
      if (m > 0 && moldBlotch(cx, cy, scroll, m)) { out.push({ ch: moldCh(cx, cy, now), cx, cy, col: moldInk(cx, cy), own: 'wipe' }); continue; }   // (the same scroll as fillChar)
      const ch = fillChar(cx, cy, now, w.level, w.pattern);
      if (ch) out.push({ ch, cx, cy, col: fillCol(tO), own: 'wipe' });
    }
  }

  // The real node stays lit and is the last thing swallowed.
  if (w.lit && eOut < outT.travel + LIT_HOLD) {
    const ending = eOut > outT.travel + LIT_HOLD - 160;
    for (const c of w.lit) out.push(Object.assign({}, c, { ch: ending && Math.random() < 0.6 ? noiseCh() : c.ch, col: C.accent, bold: true }));
  }
  return out;
}

// ---------- the tab slide ----------
// Changing tabs (Greg, the UI pass 2026-11-30): what's under the tab strip slides a few cells sideways (data/fx.js
// tabslide), the new page in behind the old, while a scramble front sweeps across the same way, a little behind the
// slide: the screen wipe turned on its side, without its fill. dir 1: to the next tab (the text moves left, the new
// page comes in from the right); -1 the other way. Call it BEFORE the tab changes: it snapshots the screen as it is. anchor: the id of a button
// on the tab strip; the rows under it slide, down to the board's end (no anchor drawn: the whole board).
// While it runs, buildScene draws it (applySlide) instead of the board's decode, and its backgrounds slide too
// (slideBgs). It stops if the screen changes under it (another panel, a wipe).
function tabSlide(dir, anchor) {
  if (!dir || reduced() || st.wipe) { st.slide = null; return; }
  const h = anchor ? hits.find(x => x.id === anchor) : null;
  const top = h ? h.cr[1] + h.cr[3] : BOARD_Y, bot = fullScreen() ? L.hc - 1 : BOARD_Y + L.gh, inB = c => c.cy >= top && c.cy < bot;   // (a full screen: down to the footer)
  st.slide = null;
  const old = buildScene(performance.now(), false, true).filter(inB);   // (raw: no transitions; it sets st.frameBgs to its own)
  const oldBgs = (st.frameBgs || []).filter(inB);
  st.slide = { t0: performance.now(), dir: Math.sign(dir), top, bot, old, oldBgs, mode: st.mode, fn: st.panelFn, dxOld: 0, dxNew: 0 };
}
function applySlide(cells, now) {
  const s = st.slide, T = FX_LOOKS.tabslide, p = (now - s.t0) / T.ms;
  if (p >= 1 || st.mode !== s.mode || st.panelFn !== s.fn) {
    if (st.boardStart >= s.t0 && st.boardStart < s.t0 + 100) st.boardStart = -1e9;   // (the tab's own decode-in: the slide was it)
    st.slide = null; return cells;
  }
  // rows the same on both pages (a rule, the "more" rows, the frame) hold still: found on the first frame, so a line that
  // moves of its own (a ticker) doesn't flicker in and out of it
  const rowSig = list => { const m = new Map(); for (const c of [...list].sort((a, b) => a.cx - b.cx)) { const y = Math.round(c.cy); m.set(y, (m.get(y) || '') + c.cx + c.ch + c.col + '|'); } return m; };
  if (!s.same) { const a = rowSig(s.old), b = rowSig(cells.filter(c => c.cy >= s.top && c.cy < s.bot)); s.same = new Set(); for (let y = s.top; y < s.bot; y++) if ((a.get(y) || '') === (b.get(y) || '')) s.same.add(y); }
  const inB = c => c.cy >= s.top && c.cy < s.bot && !s.same.has(Math.round(c.cy));
  // Both pages slide the same way (m: the way the text moves, against the tab's way), over the first `slide` of the
  // time: the old one out by `dist`, the new one in from `dist` behind it. The scramble is a front (Greg, 2026-11-30)
  // that starts at `lead` on the trailing edge and sweeps the same way, lagging the slide: ahead of it the old page,
  // as it is; under it, a `band` of noise; behind it the new page, the last of the band's noise settling into it.
  // It leaves the far edge as the time runs out.
  const m = -s.dir, q = clamp(p / T.slide, 0, 1), e = q * q * (3 - 2 * q);
  if (s.x0 == null) {   // the sweep covers what's drawn (old and new pages) and the slide's reach, not the empty sides
    const xs = s.old.concat(cells.filter(inB)).map(c => Math.round(c.cx));
    s.x0 = Math.max(0, Math.min(...xs, L.wc) - T.dist); s.x1 = Math.min(L.wc - 1, Math.max(...xs, 0) + T.dist);
  }
  const W = s.x1 - s.x0 + 1, B = T.band;
  s.dxOld = m * Math.round(T.dist * e); s.dxNew = -m * Math.round(T.dist * (1 - e));
  const R = T.ragged, tail = B + T.tail + R;   // (the band's back end, at its most ragged, its tail)
  const g = clamp((p - T.lead) / (1 - T.lead), 0, 1);
  s.f = (1 - (1 - g) * (1 - g)) * (W + tail + 1) - 0.5;   // the front, in cells from the trailing edge (easing out: fast, then slowing)
  const u = x => m > 0 ? x - s.x0 : s.x1 - x;   // a column's place along the sweep
  const front = cy => s.f + (charJitter(0, cy, 9) - 0.5) * 2;   // (a little ragged, row by row)
  // the back end: ragged row by row (up to `ragged` cells either way), and each character settles at its own point in
  // the back half of the band, so the last of it is still decoding after the slide has stopped
  // (`tail`: how far past the band the last characters can still be settling)
  const settle = (cx, cy) => B * 0.5 + (B * 0.5 + T.tail) * charJitter(cx, cy, 8) + (charJitter(1, cy, 11) - 0.5) * 2 * R;
  const at = new Map(), key = (x, y) => x + ',' + y, onScreen = x => x >= 0 && x < L.wc;
  // the old page: as it is ahead of the front
  for (const c of s.old) {
    if (!inB(c)) continue;
    const x = Math.round(c.cx + s.dxOld), y = Math.round(c.cy);
    if (!onScreen(x)) continue;
    const d = u(x) - front(y);   // > 0: ahead of the front
    // (its edge crumbles: within `crumble` cells of the front, a character turns to noise at its own moment)
    if (d > 0 && !(d < T.crumble && charJitter(c.cx, c.cy, 10) > d / T.crumble)) at.set(key(x, y), Object.assign({}, c, { cx: x, own: 'wipe' }));
    else if (d > 0) at.set(key(x, y), { ch: noiseCh(), cx: x, cy: c.cy, col: C.mid, own: 'wipe', bold: c.bold });
    else if (d > -B) at.set(key(x, y), { ch: noiseCh(), cx: x, cy: c.cy, col: d > -1.5 ? C.bright : C.mid, own: 'wipe', bold: c.bold });
  }
  // the new page: noise under the front, itself behind it (settling in a character at a time over the band's back half)
  for (const c of cells) {
    if (!inB(c)) continue;
    const x = Math.round(c.cx + s.dxNew), y = Math.round(c.cy);
    if (!onScreen(x)) continue;
    const d = u(x) - front(y);
    if (d > 0) continue;
    const k = key(x, y);
    if (-d >= settle(c.cx, c.cy)) at.set(k, Object.assign({}, c, { cx: x }));
    else at.set(k, { ch: noiseCh(), cx: x, cy: c.cy, col: d > -1.5 ? C.bright : d < -B * 0.5 ? c.col : C.mid, own: 'wipe', bold: c.bold });
  }
  return cells.filter(c => !inB(c)).concat([...at.values()]);
}
// The slide's backgrounds: the band's own come off; the old page's (slid with it) show ahead of the front, the new
// page's (slid with it) behind the band. bgs: the frame's backgrounds; returns the ones to draw.
function slideBgs(bgs) {
  const s = st.slide;
  if (!s || s.f == null) return bgs;
  const T = FX_LOOKS.tabslide, m = -s.dir, B = T.band;
  const inB = b => b.cy >= s.top && b.cy < s.bot && !(s.same && s.same.has(b.cy));
  // columns ahead of the front / behind the band, as [lo, hi)
  const ahead = m > 0 ? [Math.ceil(s.x0 + s.f), L.wc] : [0, Math.floor(s.x1 - s.f) + 1];
  const tail = B + T.tail + T.ragged;   // (behind the most ragged back end)
  const behind = m > 0 ? [0, Math.floor(s.x0 + s.f - tail) + 1] : [Math.ceil(s.x1 - s.f + tail), L.wc];
  const clip = (b, dx, [lo, hi]) => { const x0 = Math.max(lo, 0, b.cx + dx), x1 = Math.min(hi, L.wc, b.cx + dx + b.w); return x1 > x0 ? Object.assign({}, b, { cx: x0, w: x1 - x0 }) : null; };
  const out = bgs.filter(b => !inB(b));
  for (const b of s.oldBgs) { if (!inB(b)) continue; const o = clip(b, s.dxOld, ahead); if (o) out.push(o); }
  for (const b of bgs) if (inB(b)) { const o = clip(b, s.dxNew, behind); if (o) out.push(o); }
  return out;
}

// THE MOLD LAGS BEHIND (data/fx.js moldwipe.lag): drawn over the screen during the wipe and after it. A cell stays mold
// if the fill had a blotch there when the new screen's front passed its row, until a time of its own (up to lag x mold
// ms after the front). It doesn't hold up the wipe: taps work once the wipe is done, with the mold still clearing.
function applyMoldLag(cells, now) {
  const g = st.moldLag, MW = FX_LOOKS.moldwipe;
  const top = g.top != null ? g.top : g.full ? 0 : BOARD_Y, bot = g.bot != null ? g.bot : g.full ? L.hc : BOARD_Y + L.gh;
  const rowMs = g.travel / CONFIG.wipeSpeed, lag = MW.lag * g.m, lin = MW.linger * g.m;
  if (now > g.t0 + rowMs + Math.max(lag, lin)) { st.moldLag = null; return cells; }
  const marks = new Set(cells.map(c => Math.round(c.cx) + ',' + Math.round(c.cy))), stuck = new Map();
  for (let cy = top; cy < bot; cy++) {
    const passAt = g.t0 + (bot - 1 - cy) / Math.max(1, bot - top - 1) * rowMs;   // when the front passed this row (bottom row first)
    if (now < passAt) continue;
    const s = Math.floor(passAt * CONFIG.wipeSpeed / (g.level ? 45 : 75));         // the fill's scroll then (as fillChar)
    for (let cx = 0; cx < L.wc; cx++) {
      let until = 0;
      if (lag > 0 && moldBlotch(cx, cy, s, g.m)) until = passAt + lag * (0.35 + 0.65 * FX.hash(cx, cy, 16));   // a blotch, left behind
      if (lin > 0 && marks.has(cx + ',' + cy) && FX.hash(cx, cy, 12) < g.m * MW.stay) until = Math.max(until, passAt + lin * (0.5 + 0.5 * FX.hash(cx, cy, 13)));   // a mark still moldy
      if (now >= until) continue;
      if (until - now < 160 && FX.hash(cx, cy, FX.step(now, 50)) < 0.5) continue;   // flickering out
      stuck.set(cx + ',' + cy, { ch: moldCh(cx, cy, now), cx, cy, col: moldInk(cx, cy), own: 'wipe' });
    }
  }
  if (!stuck.size) return cells;
  const out = cells.filter(c => !stuck.has(Math.round(c.cx) + ',' + Math.round(c.cy)));
  for (const c of stuck.values()) out.push(c);
  return out;
}

// ---------- THE LINE WIPE ----------
// SNEAKERNET's screen change, into a sneak and back out (Greg, 2026-12-04: lo-fi, not like the game's wipe up the
// screen). Top down, a row at a time: the row fills with a color from an old 32-color palette (inverted over what's
// there), its new characters swap in under the color, and the color clears. Now and then the fill stops partway along
// a row for a few frames, and everything waits. It works on the canvas's pixels (a snapshot of the old frame), not on
// cells, because SNEAKERNET paints its own screen. Its numbers: FX_LOOKS.linewipe (data/fx.js). Drawn last in
// engine/render.js render (lineWipePaint), over everything. Off with REDUCED effects.
const LINE_PAL = ['#000000', '#1d2b53', '#7e2553', '#008751', '#ab5236', '#5f574f', '#c2c3c7', '#fff1e8',
  '#ff004d', '#ffa300', '#ffec27', '#00e436', '#29adff', '#83769c', '#ff77a8', '#ffccaa',
  '#291814', '#111d35', '#422136', '#125359', '#742f29', '#49333b', '#a28879', '#f3ef7d',
  '#be1250', '#ff6c24', '#a8e72e', '#00b543', '#065ab5', '#754665', '#ff6e59', '#ff9d81'];
// Snapshot the frame as it is now: it stays on screen till lineWipeGo (the new screen's ready), or a while at most.
// Resolves after FX_LOOKS.linewipe.wait, as wipeOut does at its hand-off.
function lineWipeOut() {
  st.lineWipe = null;
  if (reduced() || !cv.width || !cv.height) return Promise.resolve();
  const snap = document.createElement('canvas'); snap.width = cv.width; snap.height = cv.height;
  try { snap.getContext('2d').drawImage(cv, 0, 0); } catch (e) { return Promise.resolve(); }
  st.lineWipe = { snap, t0: performance.now(), go: null };
  return wait(FX_LOOKS.linewipe.wait);
}
// The new screen's ready: lay out the rows (a step each, the stalls holding up the rest) and start.
function lineWipeGo() {
  const w = st.lineWipe;
  if (!w || w.go != null) return;
  const F = FX_LOOKS.linewipe, rh = L.chh * dpr, off = ((((L.oy % L.chh) + L.chh) % L.chh) - L.chh) * dpr;
  const pal = () => LINE_PAL[1 + Math.floor(Math.random() * (LINE_PAL.length - 1))];   // (not the black)
  const rows = [], n = Math.ceil((w.snap.height - off) / rh);
  let s = 0, col = pal();
  for (let i = 0; i < n; i++) {
    if (i && Math.random() >= F.same) col = pal();
    const r = { y: off + i * rh, col, fill: [] };
    if (Math.random() < F.stall) { r.fill.push([s, 0.15 + 0.7 * Math.random()]); s += F.stallSteps[0] + Math.floor(Math.random() * (F.stallSteps[1] - F.stallSteps[0] + 1)); }
    r.fill.push([s, 1]); r.swap = s + 1; r.clear = r.swap + F.hold;
    s++; rows.push(r);
  }
  w.rows = rows; w.rh = rh; w.go = performance.now(); w.endsAt = w.go + (s + F.hold + 1) * F.ms;
  Sound.lines();   // (engine/sound.js: its own sound, a machine redrawing)
}
function lineWipePaint(now) {
  const w = st.lineWipe;
  if (!w) return;
  const F = FX_LOOKS.linewipe;
  if (w.go == null && now - w.t0 > F.wait * 8) lineWipeGo();   // (nobody said go: go anyway)
  if (w.go != null && now >= w.endsAt) { st.lineWipe = null; return; }
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
  const Wd = w.snap.width, Hd = w.snap.height;
  if (w.go == null) { g.drawImage(w.snap, 0, 0); g.restore(); return; }
  const s = Math.floor((now - w.go) / F.ms), cw = L.cw * dpr, x0 = L.ox * dpr;
  for (const r of w.rows) {
    if (s >= r.clear) continue;
    const y = Math.max(0, Math.round(r.y)), h = Math.min(Hd, Math.round(r.y + w.rh)) - y;
    if (h <= 0) continue;
    if (s < r.swap) g.drawImage(w.snap, 0, y, Wd, h, 0, y, Wd, h);   // (the old row, till its characters swap)
    let k = 0;
    for (const [at, part] of r.fill) if (s >= at) k = part;
    if (s >= r.swap) k = 1;
    if (k <= 0) continue;
    const wx = k >= 1 ? Wd : Math.round(x0 + Math.round(k * L.wc) * cw);   // (a partial fill stops on a cell's edge)
    g.globalCompositeOperation = 'difference'; g.fillStyle = r.col; g.fillRect(0, y, wx, h);
    g.globalCompositeOperation = 'source-over';
  }
  g.restore();
}

// Start wiping the board out. Resolves at the hand-off point, partway through,
// so the caller can open the next screen while the old one is still going.
async function wipeOut(level = 0, lit = null, quiet = false) {
  const now = performance.now();
  const cells = buildScene(now, false, true);   // whole screen; applyWipe uses the part in its region
  const pattern = pickR(level ? FILLS.success : FILLS.quiet, Math.random);   // new fill each wipe
  st.wipe = { t0: now, level, cells, lit, pattern, tIn: null, full: fullScreen(), mold: wipeMold(), eyes: rollWipeEyes(now) };
  st.moldLag = null;   // (the last wipe's left-behind mold goes)
  st.eyeWipe = eyeWipeStart(st.wipe, now);   // (and its eyes)
  if (level) { if (quiet) Sound.whoosh(); else Sound.sweep(level); shake(level >= 2 ? 7 : 3, 0.3); if (level >= 2) flash(C.accent, 0.15, 0.4); }
  else Sound.whoosh();
  // Success wipes hand off later, so the lit node gets its moment.
  const handoff = WIPE_TIME[level].travel * (level ? CONFIG.wipeOverlapWin : CONFIG.wipeOverlap) / CONFIG.wipeSpeed;
  await wait(handoff);
}

// Start the new screen's front. Without a wipe in progress, just decode in.
function wipeIn() {
  const w = st.wipe;
  if (w && w.tIn == null && st.tut && st.tut.curtain) return;   // the training's opening: the lines hold until POPS is done
  if (w && w.tIn == null) {
    const now = performance.now();
    w.tIn = now;
    if (fullScreen()) w.full = true;   // full-screen screens wipe the whole screen
    w.levelIn = Math.min(w.level, 1);   // the new screen always builds in calmly
    w.mold = Math.max(w.mold || 0, wipeMold());   // (going into a mold corp: its mold counts too)
    if (!st.eyeWipe && wipeEyes() > (w.eyes || 0)) { w.eyes = wipeEyes(); st.eyeWipe = eyeWipeStart(w, now); }
    const outT = WIPE_TIME[w.level], inT = WIPE_TIME[w.levelIn];
    const slack = CONFIG.wipeStagger;   // the last characters can start this much later, and change 1.3x slower
    const outEnd = w.t0 + (outT.travel + Math.max(outT.decay * 1.3 + slack, w.lit ? LIT_HOLD : 0)) / CONFIG.wipeSpeed;
    const inEnd = now + (inT.travel + inT.decay * 1.3 + slack) / CONFIG.wipeSpeed;
    w.dur = inEnd - now;                 // how long until the new screen is fully in
    w.endsAt = Math.max(outEnd, inEnd);
    // the mold lags behind: the fill's blotches stay put as the new screen's front passes them, and clear late
    if (w.mold > 0) st.moldLag = { t0: now, m: w.mold, level: w.level, travel: inT.travel, full: w.full, top: w.top, bot: w.bot };
    if (st.eyeWipe) eyeWipeIn(st.eyeWipe, inT, now);   // the eyes go a little after the new screen's front passes them
  } else {
    st.wipe = null;
    st.boardStart = performance.now();
  }
}
