// NeoN+1 engine/heaven_end.js: H3AV3N's ending, after G0D's fight (docs/quests/system_failure.md step 11): the fake win (step 4),
// the final stand's opening out of the hole, G0D dying, and the collapse (step 5). Moved out of engine/heaven.js
// (code review F2, 2026-12-11), which keeps the sector, the seed, G0D MAZE, the wake-up and fight, and the music.
'use strict';
NEON_FILES.push(['engine/heaven_end.js', 'v16.99']);

// ---------------- Step 4: the fake win ----------------
// (docs/quests/system_failure.md "G0D FIGHT: it dies (and doesn't)"; v3, the user 2026-10-31.) The real rewards screen (openChoice: G0D
// BREACHED, the rewards) builds in like after any boss, a few specks of M0LD already on it (on TAKE, a couple of other
// spots); it sits there a moment (taps and keys take nothing). Then a small hole in the middle: the mold punches through,
// each cell in the hole falls out, background and all, mold coming in behind; then the mold spreads out of the hole over
// the whole screen, fast, solid (nothing of the old screen shows through). Covered: the final stand starts under it
// (its opening: wires and eyes come out of that hole; G0D's bar drops back in). G0DF.skipCine skips it outright.
const G0D_FAKE = { pause: 2400, cap: 10000, hole: 2000, plops: 6, holeR: 3.4, spread: 1800, hold: 250, beat: 700, specks: 4 };
// (round 5: his bar comes back at the crack, the mold plopping in under it; it's mostly full when the tendrils go)
const G0D_FAKE_BAR = { letters: [250, 280], fall: 450, fill: [950, 1000] };
// (round 4, the user: the specks come in on the lines as they come in, and ride them up as new lines push the block up;
// the spread isn't a circle: tendrils shoot out of the hole, wandering like the traces but outward, then grow wider and
// fill in between them)
function heavenFakeWin(stand) {
  st.g0df = null;
  if (G0DF.skipCine) return g0dfStart('stand', stand);
  const run = st.run, r = rngFor(run.seed, 'g0dreward');
  const options = shuffle([{ key: 'g0dmold', tier: 0 }].concat(pickMods(r, modsOfKind('exotic'), 2)), r);   // (round 5: all exotics, one of them his)
  st.g0dFake = { t0: performance.now(), stand, said: {}, specks: [], picked: false, cov: null, fell: null, tendrils: [] };
  openChoice({ reveal: true, title: 'G0D BREACHED', col: C.accent, head: [['G0D', C.text]], by: profile(), options,
    skipLabel: '[ SKIP  +0cr ]', onSkip: () => {}, msg: { text: '> the network is yours.', col: C.accent } });
}
function g0dFakeTick(now) {
  const f = st.g0dFake;
  if (!f) return;
  const dt = Math.min(0.05, (now - (f.last || now)) / 1000); f.last = now;
  if (st.mode !== 'panel' || st.pause || st.dev || st.shell) return;
  const e = now - f.t0, rv = st.panelReveal;
  if (f.doneAt == null && (!rv || rv.done)) f.doneAt = e;
  if (f.holeAt == null && ((f.doneAt != null && e >= f.doneAt + G0D_FAKE.pause) || e >= G0D_FAKE.cap)) { f.holeAt = e; Sound.shatter(); shake(5, 0.3); }
  if (f.holeAt == null) return;
  const h = e - f.holeAt, say = Seq.cue(f, h);
  say('punch', 120, () => { Sound.trap(); shake(8, 0.4); });
  for (let i = 0; i < G0D_FAKE.plops; i++) say('p' + i, 120 + i * (G0D_FAKE.hole - 200) / G0D_FAKE.plops, () => Sound.plop());
  [0, 1, 2].forEach(i => say('L' + i, G0D_FAKE_BAR.letters[0] + i * G0D_FAKE_BAR.letters[1] + G0D_FAKE_BAR.fall, () => g0dWakeLand(i, true)));
  say('fill', G0D_FAKE_BAR.fill[0], () => { Sound.bossBuild(); shake(6, 0.6); });
  say('full', G0D_FAKE_BAR.fill[0] + G0D_FAKE_BAR.fill[1], () => { Sound.bossDrop(); flash(G0DF_RED, 0.2, 0.4); g0dSay('you are just meat.'); });
  say('spread', G0D_FAKE.hole, () => { Sound.alarm(); shake(6, 0.5); });
  g0dFakeSpread(f, h, now, dt);
  if (h >= G0D_FAKE.hole + G0D_FAKE.spread + G0D_FAKE.hold) g0dFakeEnd();
}
// An outward trace: from (x, y), heading away from (cx, cy), its turns mostly away too (engine/g0dfight.js g0dfTraceTick)
function g0dOutTrace(list, x, y, cx, cy, kind, len) {
  const t = g0dfTraceSpawn(list, x, y, 1, kind); if (!t) return null;
  const gx = x - cx, gy = y - cy, across = Math.abs(gx) / 2.2 > Math.abs(gy);
  if (across ? Math.random() < 0.75 : Math.random() < 0.25) { t.dx = Math.sign(gx) || 1; t.dy = 0; } else { t.dx = 0; t.dy = Math.sign(gy) || 1; }
  t.pts[0][2] = t.dx ? '─' : '│'; t.out = [cx, cy]; if (len) t.len = len;
  return t;
}
// The mold coming through (f.cov: when each cell was taken, -1: not yet): the hole, then tendrils, then filling in
function g0dFakeSpread(f, h, now, dt) {
  const W = L.wc, Hh = L.hc, cx = (W - 1) / 2, cy = BOARD_Y + L.gh / 2;
  if (!f.cov) f.cov = new Float64Array(W * Hh).fill(-1);
  const cov = f.cov, set = (x, y) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < W && y < Hh && cov[y * W + x] < 0) cov[y * W + x] = now; };
  const pk = Math.min(1, Math.floor(clamp((h - 120) / (G0D_FAKE.hole - 200), 0, 1) * G0D_FAKE.plops + 1) / G0D_FAKE.plops), R = G0D_FAKE.holeR * Math.sqrt(pk);   // (it plops in, a step at a time)
  for (let y = 0; y < Hh; y++) for (let x = 0; x < W; x++) if (g0dHoleD(x, y) < R) set(x, y);
  if (h < G0D_FAKE.hole) return;
  const sk = clamp((h - G0D_FAKE.hole) / G0D_FAKE.spread, 0, 1);
  // tendrils: out of the hole's edge, or branching off one already out
  f.tAcc = (f.tAcc || 0) + dt * (26 - 16 * sk);
  while (f.tAcc >= 1) {
    f.tAcc -= 1;
    const from = f.tendrils.length && Math.random() < 0.5 ? pickR(f.tendrils, Math.random) : null, p0 = from && from.pts.length ? pickR(from.pts, Math.random) : null;
    const a = Math.random() * Math.PI * 2;
    g0dOutTrace(f.tendrils, p0 ? p0[0] : cx + Math.cos(a) * G0D_FAKE.holeR * 2.2, p0 ? p0[1] : cy + Math.sin(a) * G0D_FAKE.holeR, cx, cy, 'mold', 30 + Math.floor(Math.random() * 30));
  }
  g0dfTraceTick(f.tendrils, dt, 1, W, Hh);
  for (const t of f.tendrils) for (const [x, y] of t.pts) set(x, y);
  // and they grow wider: a cell next to mold that's been there a moment fills in, faster and faster
  const rate = 0.8 + 16 * sk * sk, grow = [], old = j => cov[j] >= 0 && now - cov[j] > 90;
  for (let y = 0; y < Hh; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x; if (cov[i] >= 0) continue;
    const n = (x > 0 && old(i - 1)) + (x < W - 1 && old(i + 1)) + 0.6 * ((y > 0 && old(i - W)) + (y < Hh - 1 && old(i + W)));
    if (n && Math.random() < dt * rate * n) grow.push(i);
  }
  for (const i of grow) cov[i] = now;
  if (sk >= 1) for (let i = 0; i < cov.length; i++) if (cov[i] < 0) cov[i] = now;   // (the last of it)
}
function g0dFakeSkip() { const f = st.g0dFake; if (f && Seq.canSkip(performance.now() - f.t0, G0D_FAKE.beat)) g0dFakeEnd(); }
function g0dFakeEnd() {
  const f = st.g0dFake; if (!f) return;
  st.g0dFake = null;
  boySay("he's not done. he's running!");
  g0dfStart('stand', Object.assign({}, f.stand, { noWipe: true, hole: true }));
}
// The mold as a solid cover (the fake win, the stand's opening): the same look at a cell on both sides of the hand-off
const g0dCoverMold = (x, y, now) => { const th = 1.7 + FX.hs(x * 3.7 + y * 1.3) * 3; return [g0dfMoldGlyph(th, x, y, now), moldCol(th, 2)]; };   // (stage 2's colors: it comes out of his death)
// Out from the hole (the middle of the board): how far a cell is (rows; across counts less: cells are tall)
const g0dHoleD = (x, y) => Math.hypot((x - (L.wc - 1) / 2) / 2.2, y - (BOARD_Y + L.gh / 2)) + FX.hs(x * 7.3 + y * 3.1) * 1.2;
// a cell's background this frame (scene.js keeps them in st.frameBgs while it builds)
function g0dBgAt(x, y) {
  const list = st.frameBgs || [];
  for (let i = list.length - 1; i >= 0; i--) { const b = list[i]; if (Math.round(b.cy) === y && x >= b.cx && x < b.cx + b.w && b.alpha >= 0.5) return b.col; }
  return null;
}
// The specks: a word on a line gets one as the line comes in (TAKE always; a few others at random), and it stays on
// that word wherever the line goes (the block glides up as lines come in)
function g0dFakeSpecks(f, cells, now) {
  const W = L.wc, rows = new Map();
  for (const c of cells) {
    const y = Math.round(c.cy); if (y < BOARD_Y || y >= BOARD_Y + L.gh) continue;
    let r = rows.get(y); if (!r) rows.set(y, r = { a: Array(W).fill(' '), fy: c.cy });
    const x = Math.round(c.cx); if (x >= 0 && x < W && c.ch) r.a[x] = c.ch;
  }
  const strs = []; for (const [y, r] of rows) strs.push({ y, fy: r.fy, s: r.a.join('') });
  if (!f.picked) {   // which words: ones the screen has just once (so a speck can't jump), a few at random, and TAKE
    f.picked = true;
    const text = panelLines().map(ln => ln.text || '').join(' | '), words = [...new Set(text.match(/[A-Za-z][A-Za-z0-9]{3,}/g) || [])];
    const once = shuffle(words.filter(w => text.split(w).length === 2), Math.random).slice(0, G0D_FAKE.specks - 1);
    f.specks = once.map(w => ({ word: w, off: Math.random() * (w.length - 1), r: 0.8 + Math.random() * 0.6, k: Math.floor(Math.random() * 40) }));
    f.specks.push({ word: 'T A K E', off: 3, r: 1, k: 7 });
  }
  for (const s of f.specks) {   // where its word is now (it shows up once its line is in and readable; the nearest match)
    let best = null;
    for (const r of strs) { const i = r.s.indexOf(s.word); if (i >= 0 && (!best || (s.y != null && Math.abs(r.fy - s.y) < Math.abs(best.fy - s.y)))) best = { fy: r.fy, x: i }; }
    if (best) { s.y = best.fy; s.x = best.x + s.off; if (s.born == null) s.born = now; }
  }
}
// Over the rewards screen: the specks, the hole, the mold taking over (cover everything: own background, solid)
function g0dFakeOverlay(cells, now, bgs) {
  const f = st.g0dFake;
  if (!f) return cells;
  const e = now - f.t0, W = L.wc, Hh = L.hc, hs = FX.hs, cov = f.cov, h = f.holeAt != null ? e - f.holeAt : 0;
  g0dFakeSpecks(f, cells, now);
  const spk = new Map();   // 'x,y' -> [fraction of a row it's off by (gliding), its own glyph spot]
  for (const s of f.specks) {
    if (s.y == null || s.born == null) continue;
    const r = s.r * clamp((now - s.born) / 350, 0, 1); if (r <= 0) continue;
    const yi = Math.round(s.y);
    for (let y = yi - 1; y <= yi + 1; y++) for (let x = Math.floor(s.x - r * 2.2) - 1; x <= Math.ceil(s.x + r * 2.2) + 1; x++) {
      if (x < 0 || x >= W || y < 0 || y >= Hh || Math.hypot((x - s.x) / 2.2, y - s.y) >= r || hs((x - Math.round(s.x)) * 9.1 + (y - yi) * 4.3 + s.k) <= 0.3) continue;
      spk.set(x + ',' + y, [s.y - yi, x - Math.round(s.x) + s.k, y - yi + 50]);
    }
  }
  const taken = (x, y) => cov && cov[y * W + x] >= 0, covered = (x, y) => taken(x, y) || spk.has(x + ',' + y);
  // what the mold takes falls out, background and all (the hole all of it; the spread some)
  if (cov && !reduced()) {
    if (!f.fell) f.fell = new Uint8Array(W * Hh);
    const at = new Map(); for (const c of cells) at.set(Math.round(c.cx) + ',' + Math.round(c.cy), c);
    const bits = [];
    for (let i = 0; i < cov.length; i++) {
      if (cov[i] < 0 || f.fell[i]) continue;
      f.fell[i] = 1;
      if (h > G0D_FAKE.hole && Math.random() > 0.15) continue;
      const x = i % W, y = (i / W) | 0, c = at.get(x + ',' + y), bgc = g0dBgAt(x, y);
      if ((!c && !bgc) || bits.length >= 60) continue;
      bits.push({ ch: c ? c.ch : ' ', x: pxX(x), y: pxY(y), col: c ? c.col : C.text, bg: bgc });
    }
    if (bits.length) explode(bits, pxX((W - 1) / 2), pxY(BOARD_Y + L.gh / 2) - L.chh, { power: 0.35, grav: 1.6, life: [0.6, 1.2] });
  }
  const out = cells.filter(c => !covered(Math.round(c.cx), Math.round(c.cy)));
  const spreading = h < G0D_FAKE.hole + G0D_FAKE.spread;
  for (let y = 0; y < Hh; y++) for (let x = 0; x < W; x++) {
    if (!covered(x, y)) continue;
    const i = y * W + x, sp = taken(x, y) ? null : spk.get(x + ',' + y), fy = sp ? sp[0] : 0;
    if (bgs) bgs.push({ cx: x, cy: y + fy, w: 1, col: C.bg, alpha: 1 });
    const [ch, col] = sp ? g0dCoverMold(sp[1], sp[2], now) : g0dCoverMold(x, y, now), fresh = !sp && spreading && now - cov[i] < 170;
    out.push({ ch, cx: x, cy: y + fy, col: fresh ? G0DF_FRESH : col, own: 'fx', bold: false });
  }
  out.push(...Seq.skipTip(e, G0D_FAKE.beat));
  return f.holeAt != null ? g0dBarDrop(out, bgs, h, G0D_FAKE_BAR, true) : out;   // his bar, over the mold
}

// ---------------- The final stand's opening, out of the hole (engine/g0dstand.js g0dfStandStart opts.hole) ----------------
// The mold covers the screen (the fake win left it so). Wires come out of the hole in the middle and replace the mold, out
// to the edges (the network, drawn in white as it comes); the eyes come out of the hole, (o) first, full size once
// they're out, to their spots; G0D's bar drops back in (like the wake-up's, harder). Then the clock starts.
const G0D_HOLE = { ms: 3900, hole: 1300, holeR: 3.4, drop: [1300, 3000], eyes: [1350, 230], eyeMove: 950, letters: [650, 320], fall: 450, fill: [1850, 1000] };
// (round 4, the user: the wires pop out through the mold: out of the hole, grey (some red at first), the mold breaking
// apart where they go; the hole opens to about 5 across; then the rest of the mold falls away all over, and the eyes
// come out. s.clr: when each cell's mold went, -1: still there.)
// the mold falling away all over: clumps (a few cells together), some cells on their own
const g0dHoleFall = (x, y) => FX.hs(Math.floor(x / 3) * 5.1 + Math.floor(y / 2) * 9.7) * 0.65 + FX.hs(x * 7.7 + y * 3.3) * 0.35;
function g0dHoleTick(p, s, now, dt) {
  const oe = now - s.openFrom, say = Seq.cue(s, oe);
  say('drop', G0D_HOLE.drop[0], () => { Sound.shatter(); shake(5, 0.4); });
  s.eyes.forEach((e, i) => say('e' + i, G0D_HOLE.eyes[0] + i * G0D_HOLE.eyes[1], () => Sound.nodeOn()));
  const W = L.wc, Hh = L.hc, cx = (W - 1) / 2, cy = L.gh / 2;
  if (!s.clr) s.clr = new Float64Array(W * Hh).fill(-1);
  const clr = s.clr, bits = [], clear = (x, y) => {
    if (x < 0 || y < 0 || x >= W || y >= Hh) return;
    const i = y * W + x; if (clr[i] >= 0) return;
    clr[i] = now;
    if (bits.length < 45 && !reduced()) { const [ch, col] = g0dCoverMold(x, y, now); bits.push({ ch, x: pxX(x), y: pxY(y), col }); }
  };
  // the hole opens (slowly: about 5 across)
  const R = G0D_HOLE.holeR * Math.sqrt(clamp(oe / G0D_HOLE.hole, 0, 1));
  if (R > 0.5) for (let y = 0; y < Hh; y++) for (let x = 0; x < W; x++) if (g0dHoleD(x, y) < R) clear(x, y);
  // wires out of it: grey (some red at first), mostly heading out; the mold breaks apart where they go
  const early = oe < G0D_HOLE.hole;
  s.traceAcc = (s.traceAcc || 0) + dt * (early ? 20 : 34);
  while (s.traceAcc >= 1) {
    s.traceAcc -= 1;
    const a = Math.random() * Math.PI * 2, r0 = Math.max(0.6, R - 1.2);
    g0dOutTrace(s.traces, cx + Math.cos(a) * r0 * 2.2, cy + Math.sin(a) * r0, cx, cy, Math.random() < (early ? 0.3 : 0.08) ? 'box' : 'white');
  }
  g0dfTraceTick(s.traces, dt, 1, W, L.gh);
  for (const t of s.traces) for (const [x, y] of t.pts) clear(x, BOARD_Y + y);
  // then the rest of it falls away, all over: clumps, faster and faster
  const dk = clamp((oe - G0D_HOLE.drop[0]) / (G0D_HOLE.drop[1] - G0D_HOLE.drop[0]), 0, 1);
  if (dk > 0) { const lim = dk * dk * 1.02; for (let y = 0; y < Hh; y++) for (let x = 0; x < W; x++) if (g0dHoleFall(x, y) < lim) clear(x, y); }
  if (bits.length) explode(bits, pxX(cx), pxY(BOARD_Y + cy), { power: 0.15, grav: 2, life: [0.5, 1.1] });
}
// where an eye is while it comes out of the hole (null: not out yet), and whether it's full size
function g0dHoleEye(s, i, now) {
  const oe = now - s.openFrom, t = oe - (G0D_HOLE.eyes[0] + i * G0D_HOLE.eyes[1]);
  if (t < 0) return null;
  const e = s.eyes[i], k = clamp(t / G0D_HOLE.eyeMove, 0, 1), ease = 1 - Math.pow(1 - k, 3), cx = (L.wc - 1) / 2, cy = L.gh / 2;
  return { x: cx + (e.x - cx) * ease, y: cy + (e.y - cy) * ease, big: k > 0.45 };
}
// Over the screen: the mold still there (solid), and his bar dropping back in
function g0dHoleOverlay(cells, now, bgs, s) {
  const oe = now - s.openFrom, W = L.wc, Hh = L.hc, clr = s.clr;
  let out = cells;
  if (oe < G0D_HOLE.drop[1] + 400) {
    const covered = (x, y) => !clr || clr[y * W + x] < 0;
    out = out.filter(c => !covered(Math.round(c.cx), Math.round(c.cy)));
    for (let y = 0; y < Hh; y++) for (let x = 0; x < W; x++) {
      if (!covered(x, y)) continue;
      if (bgs) bgs.push({ cx: x, cy: y, w: 1, col: C.bg, alpha: 1 });
      const [ch, col] = g0dCoverMold(x, y, now);
      out.push({ ch, cx: x, cy: y, col, own: 'fx', bold: false });
    }
  }
  return g0dfBar(out, bgs, { f: 1 });   // (round 5: his bar came back in the fake win)
}
// G0D's bar coming in (the wake-up, the stand's opening): G, 0, D drop in from above with a bounce (red dust as each lands:
// g0dWakeLand), then it fills out from the middle both ways. Filled, it's the fight's bar exactly.
function g0dBarDrop(cells, bgs, e, spec, hard = false) {
  const y = G0DF_BAR_ROW, Wd = L.wc, at = Math.floor((Wd - 5) / 2), [l0, gap] = spec.letters;
  if (e < l0) return cells;
  const fk = clamp((e - spec.fill[0]) / spec.fill[1], 0, 1), reach = (1 - Math.pow(1 - fk, 2)) * (Wd / 2 + 1), mid = Wd / 2;
  const out = cells.filter(c => Math.round(c.cy) !== y);
  for (let i = 0; i < Wd; i++) {
    const full = fk > 0 && Math.abs(i + 0.5 - mid) <= reach, li = i - at - 1;
    if (full && bgs) bgs.push({ cx: i, cy: y, w: 1, col: C.danger, alpha: 1 });
    if (li < 0 || li > 2) continue;
    const t0 = l0 + li * gap; if (e < t0) continue;
    const k = clamp((e - t0) / spec.fall, 0, 1), cy = 1 + (y - 1) * g0dBounce(k);
    const glitch = hard && k < 1 && Math.floor(e / 60) % 3 === 0;   // (harder: they flicker as they fall)
    out.push({ ch: glitch ? noiseCh() : 'G0D'[li], cx: i, cy, col: full ? C.bg : glitch ? C.bright : C.danger, own: 'hud', bold: true });
  }
  return out;
}

// ---------------- G0D dies (the fight won, before the fake win) ----------------
// (docs/quests/system_failure.md "G0D FIGHT: it dies (and doesn't)"; v2, the user 2026-10-31.) The last hit: the fight's own mold blows
// off and falls away; his eye stays where it was; the network is pulled into it, grey lines running in from the edges,
// the circuit going from the outside in; the eye glitches harder and harder (its colors inverting), bursts into a smaller
// eye, smaller still, then goes out like a TV (a line, a dot, nothing). Then it all fades: the board, then the header,
// the terminal band (its background too, a letter at a time) and the footer. Then the rewards screen builds in.
const G0D_DIE = { chrome: [150, 1100], boom: 4000, mold: [200, 1600], net: [1300, 3900], glitch: [1600, 4300], burst: 4300, small: 4900, off: 5600, offMs: 600, fade: [6300, 7400], end: 7800 };
function heavenDie(p) {
  const f = p.fight, stand = Object.assign(g0dfAgain(p), { startInt: st.run.integrity, startCr: st.run.credits });
  st.g0df = null;
  if (G0DF.skipCine) return heavenFakeWin(stand);
  const eye = f && f.eye ? { x: Math.round(f.eye.x), y: Math.round(f.eye.y) } : { x: Math.floor(L.wc / 2), y: Math.floor(L.gh / 2) };
  st.g0dDie = { t0: performance.now(), stand, said: {}, gone: new Set(), eye, stage: f ? f.stage || 0 : 2, m: f ? f.m.slice() : new Float32Array(L.wc * L.gh).fill(2), sucks: [], dmax: 1 };
  { let d = 0; for (const [x, y] of [[0, 1], [L.wc - 1, 1], [0, L.gh - 1], [L.wc - 1, L.gh - 1]]) d = Math.max(d, Math.hypot((x - eye.x) / 2.2, y - eye.y)); st.g0dDie.dmax = d; }
  Sound.hkBoom(); Sound.shatter(); flash(G0DF_BLUE, 0.6, 1.2); shake(16, 0.9);
  Music.powerDown();   // his track sags and goes (the music: g0dMusic)
  showBoard('g0ddie'); st.wipe = null; st.boardStart = -1e9;
}
const g0dDieFrac = (e, [a, b]) => clamp((e - a) / (b - a), 0, 1);
// the network, pulled in: a cell goes when the pull gets to it (the far ones first)
const g0dDieNetGone = (f, x, y, k) => (1 - Math.hypot((x - f.eye.x) / 2.2, y - f.eye.y) / f.dmax) * 0.85 + FX.hs(x * 1.9 + y * 5.3) * 0.15 < k;
function g0dDieTick(now) {
  const f = st.g0dDie;
  if (!f || st.mode !== 'g0ddie' || st.pause || st.dev || st.shell) return;
  const e = now - f.t0, say = Seq.cue(f, e);
  const dt = Math.min(0.05, (now - (f.last || now)) / 1000); f.last = now;
  say('a', 400, () => g0dSay('n0. N0. N0000.'));
  say('b', 2600, () => g0dSay('this isn\'t... over...'));
  say('n', G0D_DIE.net[0], () => Sound.whoosh());
  say('burst', G0D_DIE.burst, () => g0dDieBurst(f, 13, 5, 1.1));
  say('small', G0D_DIE.small, () => g0dDieBurst(f, 5, 3, 0.7));
  say('off', G0D_DIE.off, () => { Sound.shatter(); shake(6, 0.4); flash(C.bright, 0.15, 0.3); });
  say('d', G0D_DIE.fade[0], () => Sound.bossDrop());
  // the mold blows off and falls (the fight's own)
  if (!reduced() && e >= G0D_DIE.mold[0] && e <= G0D_DIE.mold[1] + 200) {
    const frac = g0dDieFrac(e, G0D_DIE.mold), hs = FX.hs, cells = [];
    for (let k = 0; k < 60 && cells.length < 16; k++) {
      const x = Math.floor(Math.random() * L.wc), y = Math.floor(Math.random() * L.gh), key = x + ',' + y, th = f.m[y * L.wc + x];
      if (f.gone.has(key) || th < 0.6 || hs(x * 2.7 + y * 5.3) >= frac) continue;
      f.gone.add(key);
      cells.push({ ch: g0dfMoldGlyph(th, x, y, now), x: pxX(x), y: pxY(BOARD_Y + y), col: pickR([moldCol(th, f.stage), moldCol(1, f.stage), MOLD.fresh], Math.random) });
    }
    if (cells.length) explode(cells, pxX(f.eye.x), pxY(BOARD_Y + f.eye.y), { power: 0.45, grav: 1.8, life: [0.6, 1.2] });
  }
  // grey lines from the edges into the eye
  if (e >= G0D_DIE.net[0] && e < G0D_DIE.net[1]) {
    f.suckAcc = (f.suckAcc || 0) + dt * 34;
    while (f.suckAcc >= 1 && f.sucks.length < 60) {
      f.suckAcc -= 1;
      const side = Math.floor(Math.random() * 4), x = side === 0 ? 0 : side === 1 ? L.wc - 1 : Math.floor(Math.random() * L.wc), y = side === 2 ? 1 : side === 3 ? L.gh - 1 : 1 + Math.floor(Math.random() * (L.gh - 1));
      const gx = f.eye.x - x, gy = f.eye.y - y, horiz = Math.abs(gx) / 2.2 > Math.abs(gy);
      const dx = horiz ? Math.sign(gx) : 0, dy = horiz ? 0 : Math.sign(gy) || 1;
      f.sucks.push({ pts: [[x, y, dx ? '─' : '│']], x, y, dx, dy, acc: 0, len: 16 + Math.floor(Math.random() * 16), done: false, kind: 'white' });
    }
  }
  g0dSuckTick(f.sucks, dt, f.eye.x, f.eye.y);
  if (e >= G0D_DIE.end) { st.g0dDie = null; heavenFakeWin(f.stand); }
}
// A trace that runs to (ex, ey): a staircase of straight runs and corners, grey (kind 'white'); in, it eats itself away
function g0dSuckTick(list, dt, ex, ey) {
  for (let i = list.length - 1; i >= 0; i--) {
    const t = list[i];
    t.acc += dt * 40 * (t.dy ? 0.55 : 1);
    while (t.acc >= 1) {
      t.acc -= 1;
      if (t.done || t.pts.length >= t.len) { t.done = true; t.pts.shift(); if (!t.pts.length) break; continue; }
      const gx = ex - t.x, gy = ey - t.y;
      if (Math.abs(gx) <= 3 && Math.abs(gy) <= 1) { t.done = true; continue; }
      let ndx = t.dx, ndy = t.dy;
      const wrong = (t.dx && Math.sign(gx) !== t.dx) || (t.dy && Math.sign(gy) !== t.dy);
      if (wrong || Math.random() < 0.14) {   // a turn: toward the eye on the other axis
        if (t.dx && gy) { ndx = 0; ndy = Math.sign(gy); } else if (t.dy && gx) { ndx = Math.sign(gx); ndy = 0; } else if (wrong) { ndx = Math.sign(gx); ndy = Math.sign(gy); if (ndx && ndy) ndy = 0; }
      }
      if (ndx !== t.dx || ndy !== t.dy) { const last = t.pts[t.pts.length - 1]; last[2] = G0DF_CORNER[t.dx + ',' + t.dy + '>' + ndx + ',' + ndy] || '+'; t.dx = ndx; t.dy = ndy; }
      t.x += t.dx; t.y += t.dy;
      t.pts.push([t.x, t.y, t.dx ? '─' : '│']);
    }
    if (t.done && !t.pts.length) list.splice(i, 1);
  }
}
// the eye bursts into a smaller one: its letters blow off
function g0dDieBurst(f, w, h, power) {
  Sound.hkBoom(); shake(12, 0.5); flash(G0DF_RED, 0.25, 0.4);
  if (reduced()) return;
  const cells = [];
  for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) if (Math.random() < 0.7) cells.push({ ch: pickR(['(', ')', '-', "'", '.', '@', '*'], Math.random), x: pxX(f.eye.x - (w >> 1) + k), y: pxY(BOARD_Y + f.eye.y - (h >> 1) + j), col: pickR([G0DF_RED, G0DF_BLUE, C.bright], Math.random), bg: Math.random() < 0.3 ? G0DF_RED : null });
  explode(cells, pxX(f.eye.x), pxY(BOARD_Y + f.eye.y), { power, grav: 1.2, life: [0.5, 1.1] });
}
function g0dDieSkip() {
  const f = st.g0dDie;
  if (f && Seq.canSkip(performance.now() - f.t0, G0D_END.beat)) { st.g0dDie = null; heavenFakeWin(f.stand); }   // (G0D_END's beat: G0D_DIE has none)
}
function buildG0dDie(ctx) {
  const f = st.g0dDie, { put, bg, now } = ctx;
  if (!f) return;
  const e = now - f.t0, Y = BOARD_Y, hs = FX.hs, W = L.wc, H = L.gh, moldGone = g0dDieFrac(e, G0D_DIE.mold), netK = g0dDieFrac(e, G0D_DIE.net);
  const ex = f.eye.x, ey = f.eye.y, taken = new Set();
  const eyeW = e < G0D_DIE.burst ? 6 : e < G0D_DIE.small ? 2 : 1, eyeH = e < G0D_DIE.burst ? 2 : e < G0D_DIE.small ? 1 : 0;
  const onEye = (x, y) => e < G0D_DIE.off + G0D_DIE.offMs && Math.abs(x - ex) <= eyeW + (e >= G0D_DIE.off ? 3 : 0) && Math.abs(y - ey) <= eyeH;
  // the eye: frantic, glitching harder (its colors inverting), bursting smaller, then off like a TV
  const gk = g0dDieFrac(e, G0D_DIE.glitch), tick = Math.floor(now / 70);
  const P = (x, y, ch, col) => {
    if (ch === ' ') return;
    taken.add(x + ',' + y);
    const inv = hs(x * 3.3 + y * 7.1 + tick) < gk * 0.55, noise = hs(x * 5.7 + y * 1.9 + tick * 3) < gk * 0.25;
    if (inv) { bg(x, Y + y, 1, col, 1); put(x, Y + y, noise ? noiseCh() : ch, C.bg, 'fx', true); }
    else put(x, Y + y, noise ? noiseCh() : ch, col, 'fx', true);
  };
  const col = Math.floor(now / 60) % 2 ? G0DF_RED : G0DF_BLUE, jit = hs(tick * 1.3) < gk * 0.3 ? (hs(tick) < 0.5 ? -1 : 1) : 0;
  let art = null;
  if (e < G0D_DIE.burst) { const dart = Math.floor(now / 80) % 5 - 2, iris = '  ' + ' '.repeat(2 + dart) + '(@)' + ' '.repeat(2 - dart) + '  '; art = ['   .-----.   ', " .'       '. ", '(' + iris + ')', " '.       .' ", "   '-----'   "]; }
  else if (e < G0D_DIE.small) { const d = Math.floor(now / 60) % 3 - 1; art = [' .-. ', '(' + ' '.repeat(1 + d) + '@' + ' '.repeat(1 - d) + ')', " '-' "]; }
  else if (e < G0D_DIE.off) art = [Math.floor(now / 50) % 2 ? '(@)' : '(O)'];
  else if (e < G0D_DIE.off + G0D_DIE.offMs) { const k = (e - G0D_DIE.off) / G0D_DIE.offMs; art = [k < 0.25 ? '---------' : k < 0.5 ? '-----' : k < 0.75 ? '-' : '·']; }
  if (art) {
    const offk = e >= G0D_DIE.off;
    art.forEach((l, j) => { const x0 = ex - (l.length >> 1) + (offk ? 0 : jit), y = ey - (art.length >> 1) + j; for (let k = 0; k < l.length; k++) offk ? (taken.add((x0 + k) + ',' + y), put(x0 + k, Y + y, l[k], C.bright, 'fx', true)) : P(x0 + k, y, l[k], col); });
  }
  // the grey lines running in
  for (const [k, [ch, c2, head]] of g0dfTraceCells(f.sucks, now)) { const [x, y] = k.split(',').map(Number); if (y < 1 || y >= H || taken.has(k) || onEye(x, y)) continue; taken.add(k); put(x, Y + y, ch, c2, 'fx', head); }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (taken.has(x + ',' + y) || onEye(x, y)) continue;
    const th = f.m[y * W + x];
    if (th >= 0.6 && hs(x * 2.7 + y * 5.3) >= moldGone) { put(x, Y + y, g0dfMoldGlyph(th, x, y, now), g0dfMoldCol(th, f.stage)); continue; }   // the mold still on
    if (y >= 1 && !g0dDieNetGone(f, x, y, netK)) put(x, Y + y, g0dfCircuitCh(x, y, now, W, H), hs(x * 1.3 + y * 7.9) < 0.25 ? C.mid : C.dim);   // the network, until it's pulled in
  }
}
// Over it (round 5, the user): the header, the tray and the rest go right away, a letter at a time; G0D's bar (empty)
// and the terminal stay (he's still talking) until they blow off, a beat before the eye goes small; the eye's the last
// thing; then the board's leftovers fade
function g0dDieOverlay(cells, now, bgs) {
  const f = st.g0dDie;
  if (!f) return cells;
  const e = now - f.t0, k = g0dDieFrac(e, G0D_DIE.fade), hs = FX.hs;
  let out = e < G0D_DIE.boom ? g0dfBar(cells, bgs, { f: 0 }) : cells;
  out = g0dChromeFade(out, bgs, g0dDieFrac(e, G0D_DIE.chrome));
  out = g0dChromeBoom(f, out, bgs, G0D_DIE.boom, e);
  if (k > 0) out = out.filter(c => !(c.cy >= BOARD_Y && c.cy < BOARD_Y + L.gh) || hs(Math.round(c.cx) * 3.1 + Math.round(c.cy) * 7.7) >= k * 1.4);
  return out;
}
// Take the backgrounds off some rows (in place: bgs is the frame's list)
function g0dDropBgs(bgs, rowGone) { let j = 0; for (const b of bgs) if (!rowGone(Math.round(b.cy))) bgs[j++] = b; bgs.length = j; }
// The screen's chrome going (G0D's deaths): everything off the board but G0D's bar and the terminal, a letter at a time
const G0D_KEEP_ROWS = () => [G0DF_BAR_ROW, BOARD_Y - 2];
function g0dChromeFade(out, bgs, k) {
  if (k <= 0) return out;
  const keep = G0D_KEEP_ROWS(), hs = FX.hs, gone = (x, y) => hs(x * 3.1 + y * 7.7) < k * 1.05;
  const off = y => (y < BOARD_Y || y >= BOARD_Y + L.gh) && !keep.includes(y);
  out = out.filter(c => { const x = Math.round(c.cx), y = Math.round(c.cy); return !(off(y) && gone(x, y)); });
  if (bgs && k >= 1) { g0dDropBgs(bgs, off); if (st.frameBgs) g0dDropBgs(st.frameBgs, off); return out; }   // all gone: drop what was under it (covering it cell by cell left faint seams: the user), the screen's own too (the tray's chips: they came back as solid blocks)
  if (bgs) for (let y = 0; y < L.hc; y++) { if (!off(y)) continue; for (let x = 0; x < L.wc; x++) if (gone(x, y)) bgs.push({ cx: x, cy: y, w: 1, col: C.bg, alpha: 1 }); }
  return out;
}
// ...then G0D's bar and the terminal blow off (once, at `at`): their letters and their backgrounds fly; then they're gone
function g0dChromeBoom(f, out, bgs, at, e) {
  if (e < at) return out;
  const rows = G0D_KEEP_ROWS();
  if (!f.boomed) {
    f.boomed = true; Sound.hkBoom(); Sound.shatter(); shake(10, 0.5);
    if (!reduced()) {
      const bits = [], has = new Set();
      for (const c of out) { const x = Math.round(c.cx), y = Math.round(c.cy); if (!rows.includes(y) || !c.ch || c.ch === ' ' || bits.length >= 90) continue; has.add(x + ',' + y); bits.push({ ch: c.ch, x: pxX(x), y: pxY(y), col: c.col, bg: g0dBgAt(x, y) }); }
      for (const y of rows) for (let x = 0; x < L.wc; x += 2) { const b = g0dBgAt(x, y); if (b && !has.has(x + ',' + y)) bits.push({ ch: ' ', x: pxX(x), y: pxY(y), col: C.bg, bg: b }); }
      explode(bits, pxX(L.wc / 2), pxY(rows[0]) + L.chh, { power: 1.0, grav: 1.5, life: [0.6, 1.3] });
    }
  }
  out = out.filter(c => !rows.includes(Math.round(c.cy)));
  if (bgs) { g0dDropBgs(bgs, y => rows.includes(y)); for (const y of rows) for (const d of [-0.2, 0.2]) bgs.push({ cx: -1, cy: y + d, w: L.wc + 2, col: C.bg, alpha: 1 }); }   // (the terminal's band: covered, a little over its edges)
  return out;
}


// ---------------- Step 5: the collapse ----------------
// The final stand won. (Round 5, the user: no junk left on the screen; the music trails off like a boss's, nothing else
// comes in.) The header and the tray go first, a letter at a time; his network crumbles in bursts (some, a pause, more,
// then all of it); G0D's bar and the terminal blow off; his last eye (where you got it) glitches harder and harder,
// bursts small, goes off like a TV: black. G0D DEFEATED types in (and "..with a shoe" if it was); a beat; then a CALL:
// go again (the maze, or the G0D fight). The ending, the credits and the rewards come later (docs/ENDGAME.md).
const G0D_END = { chrome: [100, 900], crumble: [[500, 750, 0.16], [1500, 1750, 0.34], [2300, 2700, 1]], boom: 2900, burst: 3300, small: 3800, off: 4300, offMs: 600, title: 5300, shoe: 6300, call: 7300, beat: 700 };
const G0D_END_TITLE = 'G0D DEFEATED';
function heavenCollapse(p) {
  const s = p.stand, le = s && s.eyes[s.cur - 1], eye = le ? { x: clamp(Math.round(le.x), 4, L.wc - 5), y: clamp(Math.round(le.y), 2, L.gh - 2) } : { x: Math.floor(L.wc / 2), y: Math.floor(L.gh / 2) };
  st.g0df = null;
  st.g0dEnd = { t0: performance.now(), node: p.node, said: {}, gone: new Set(), eye, shoe: !!(s && s.shoeKill) };
  if (G0DF.skipCine) g0dEndSkip(st.g0dEnd);
  Sound.shatter(); flash(C.bright, 0.7, 1.4); shake(18, 1);
  Music.powerDown();   // (it trails off like a boss's)
  showBoard('g0dend'); st.wipe = null; st.boardStart = -1e9;
}
// how much of the network has gone (0..1): each burst eases out to its share; the last one is all of it at once
const g0dEndCrumble = e => {
  let v = 0;
  for (const [a, b, to] of G0D_END.crumble) { if (e <= a) return v; const k = clamp((e - a) / (b - a), 0, 1), last = to >= 1; if (e < b) return v + (to - v) * (last ? k * k : 1 - Math.pow(1 - k, 2)); v = to; }
  return v;
};
// which network cells go first: clumps (a few cells together), some on their own
const g0dEndH = (x, y) => FX.hs(Math.floor(x / 4) * 3.7 + Math.floor(y / 2) * 8.3) * 0.6 + FX.hs(x * 1.9 + y * 5.3) * 0.4;
function g0dEndSkip(f) {   // straight to G0D DEFEATED (the editor's skip, a tap)
  f.t0 = performance.now() - G0D_END.title; f.boomed = true;
  for (const k of ['a', 'b', 'k0', 'k1', 'k2', 'burst', 'small', 'off']) f.said[k] = true;
}
function g0dEndTick(now) {
  const f = st.g0dEnd;
  if (!f || st.mode !== 'g0dend' || st.pause || st.dev || st.shell) return;
  const e = now - f.t0, say = Seq.cue(f, e);
  say('a', 300, () => g0dSay('n0. n0. i AM the net.'));   // (the user, 2026-11-05: it just dies. no "there will be others")
  say('b', 1700, () => g0dSay('i am th3 n3t. i am th3 n%... i am'));   // its code coming apart (scattered across the net: the ending)
  G0D_END.crumble.forEach(([a], i) => say('k' + i, a, () => { const last = i === G0D_END.crumble.length - 1; Sound.shatter(); if (last) Sound.hkBoom(); shake(last ? 14 : 6, last ? 0.7 : 0.35); }));
  say('burst', G0D_END.burst, () => g0dDieBurst(f, 5, 3, 0.9));
  say('small', G0D_END.small, () => g0dDieBurst(f, 3, 1, 0.6));
  say('off', G0D_END.off, () => { Sound.shatter(); shake(6, 0.4); flash(C.bright, 0.15, 0.3); });
  // the network crumbling: what goes this frame falls
  const c0 = G0D_END.crumble[0][0], c1 = G0D_END.crumble[G0D_END.crumble.length - 1][1];
  if (!reduced() && e > c0 && e < c1 + 200) {
    const frac = g0dEndCrumble(e), cells = [];
    for (let y = 1; y < L.gh; y++) for (let x = 0; x < L.wc; x++) {
      const key = x + ',' + y;
      if (f.gone.has(key) || g0dEndH(x, y) >= frac) continue;
      f.gone.add(key);
      if (cells.length < 70 && Math.random() < 0.6) cells.push({ ch: g0dfCircuitCh(x, y, f.t0, L.wc, L.gh), x: pxX(x), y: pxY(BOARD_Y + y), col: pickR([C.dim, C.mid, C.dangerDim], Math.random) });
    }
    if (cells.length) explode(cells, pxX(f.eye.x), pxY(BOARD_Y + f.eye.y), { power: 0.35, grav: 1.6, life: [0.5, 1.1] });
  }
  if (e >= G0D_END.title) { const n = Math.min(G0D_END_TITLE.length, Math.floor((e - G0D_END.title) / 35)); if (n > (f.typed || 0)) { f.typed = n; Sound.tick(); } }
  if (f.shoe) say('shoe', G0D_END.shoe, () => Sound.ui());
  say('call', f.shoe ? G0D_END.call : G0D_END.call - 700, () => g0dEndCall(f));
}
// The ending (a placeholder, docs/ENDGAME.md): on the H3AV3N seed, the cutscene, the credits, "there is more to
// explore", the rewards (the 1UP, REPLAYS, G0D's logo); then POPS's CALL. The editor's jump: the CALL.
function g0dEndCall(f) {
  const run = st.run;
  if (run && run.quest && !f.ended) {
    f.ended = true;
    f.wasBeat = !!save.beatG0D;
    if (!save.beatG0D) { save.beatG0D = true; persist(); }
    deckGift();   // b0y's 1UP chip, for your deck (engine/deck.js)
    save.g0dWins = (save.g0dWins || 0) + 1; persist();
    g0dEyeEarn();   // HELLO WORLD: G0D'S EYE on the 10th win (engine/limbo.js)
    stat('g0d_win', { quest: run.quest, seed: run.seed, shoe: !!f.shoe });
    if (questOf('pops').step === 'g0d') questStep('pops', 'done');   // the main quest: done
    return playScene('h3av3n', () => heavenRewards(f, () => { showBoard('g0dend'); st.wipe = null; g0dEndCall(f); }));
  }
  const node = f.node, seed = run && run.seed, quest = run && run.quest;
  st.kbFocus = st.hoverBtn = null; Sound.shield();
  st.callBox = ({ t0: performance.now(), who: 'pops', lines: ['kid. you did it. G0D is down.', f.wasBeat === false ? "b0y says hi. his 1UP's in your deck: CRASH." : "b0y's up here with me. he says hi.", 'the net is yours. go again?'],
    btns: [
      { text: '[ G0D FIGHT ]', onTap: () => { st.g0dEnd = null; st.g0df = null; toMap(); setTimeout(() => { if (st.mode === 'map' && st.run && !st.g0df && node) g0dWakeStart(node); }, 700); } },
      { text: '[ TITLE ]', onTap: async () => { st.g0dEnd = null; st.g0df = null; if (quest) { await endRun(true); swapTo(showTitle); } else heavenWon(f); } }],   // (Greg, 2026-11-06: the fight again or out; THE MAZE went: it started sector 2 over, not the maze)
    onClose: () => { if (quest) { st.g0dEnd = null; st.g0df = null; endRun(true); } else heavenWon(f); } });   // (straight up: it doesn't wait in the CALL queue) (the seed: the run ends, a win)
}
// The ending's rewards screen (a placeholder, the user 2026-10-31): your logo, how you did, the REP (the run's, if it
// was practice, plus H3AV3N's own), what it unlocked. No loot, no mods. Then the heaven feats (the FEAT boxes come once
// the run's over) and POPS's CALL. The REP amounts: H3AV3N_REP (the first time, then again).
const H3AV3N_REP = { first: 150, again: 50 };
function heavenRewards(f, next) {
  const run = st.run, bonus = f.wasBeat ? H3AV3N_REP.again : H3AV3N_REP.first, runRep = run.practice ? repFor(run) : 0, rep = bonus + runRep;
  save.rep = (save.rep || 0) + rep; save.repTotal = (save.repTotal || 0) + rep; persist();
  const clean = !run.g0dHurt;
  Sound.bossWin(); flash(G0DF_BLUE, 0.25, 0.6);
  const extra = [['', C.text], [`INT left ${run.integrity}/${run.maxInt}`, C.text], [`corps ${run.corps || 0}   perfects ${run.perfects || 0}`, C.text]];
  if (f.shoe) extra.push(['..with a shoe', C.mid]);
  if (clean) extra.push(['G0D never touched you.', C.accent]);
  extra.push(['', C.text]);
  if (runRep) extra.push([`+${runRep} REP   the run`, C.rep]);
  extra.push([`+${bonus} REP   H3AV3N`, C.rep], ['', C.text]);
  if (!f.wasBeat) extra.push(['unlocked:', C.mid], ["1UP chip  b0y's crash unit", C.money], ["REPLAYS   POPS's log, on the title", C.money], ['G0D       its logo, yours', C.money]);   // (the ending hands them over: data/quests.js h3av3n)
  else extra.push([`G0D down x${save.g0dWins}.`, C.money]);
  openChoice({ reveal: true, title: 'H3AV3N CLEARED', col: G0DF_BLUE, by: profile(), head: [['G0D', C.text]], extra, options: [],
    skipLabel: '[ CONTINUE ]', msg: { text: "> b0y: we did it. it's quiet now.", col: G0DF_BLUE },
    next: () => { for (const [id, on] of [['g0dslayer', true], ['g0dclean', clean], ['g0dshoe', f.shoe]]) if (on) grantFeat(id); next(); } });   // (the feats after the screen: their boxes come once the run's over)
}
// A tap: skip to G0D DEFEATED (after a beat; G0DF.tapSkip). The CALL takes its own taps.
function g0dEndTap() {
  const f = st.g0dEnd, e = performance.now() - f.t0;
  if (e < G0D_END.title && Seq.canSkip(e, G0D_END.beat)) g0dEndSkip(f);
}
function buildG0dEnd(ctx) {
  const f = st.g0dEnd, { put, bg, now } = ctx;
  if (!f) return;
  const e = now - f.t0, Y = BOARD_Y, hs = FX.hs, frac = g0dEndCrumble(e), ex = f.eye.x, ey = f.eye.y;
  const live = e < G0D_END.off + G0D_END.offMs, onEye = (x, y) => live && Math.abs(x - ex) <= 4 && Math.abs(y - ey) <= 1;
  // the network, bare, crumbling away (nothing's left behind)
  for (let y = 1; y < L.gh; y++) for (let x = 0; x < L.wc; x++) {
    if (g0dEndH(x, y) < frac || onEye(x, y)) continue;
    put(x, Y + y, g0dfCircuitCh(x, y, f.t0, L.wc, L.gh), hs(x * 1.3 + y * 7.9) < 0.3 ? C.dangerDim : C.dim);
  }
  // his last eye: glitching harder and harder (inverting, G0D on it), bursts small, then off like a TV
  if (live) {
    const gk = clamp(e / G0D_END.burst, 0, 1), tick = Math.floor(now / 70), col = Math.floor(now / 60) % 2 ? G0DF_RED : G0DF_BLUE, off = e >= G0D_END.off;
    const P = (x, y, ch, c) => {
      if (ch === ' ') return;
      const inv = hs(x * 3.3 + y * 7.1 + tick) < 0.15 + gk * 0.5, noise = hs(x * 5.7 + y * 1.9 + tick * 3) < gk * 0.3;
      if (inv) { bg(x, Y + y, 1, c, 1); put(x, Y + y, noise ? noiseCh() : ch, C.bg, 'fx', true); } else put(x, Y + y, noise ? noiseCh() : ch, c, 'fx', true);
    };
    let art;
    if (e < G0D_END.burst) { const d = Math.floor(now / 90) % 3 - 1; art = [' .-. ', hs(tick * 0.7) < 0.15 + gk * 0.3 ? '(G0D)' : '(' + ' '.repeat(1 + d) + '@' + ' '.repeat(1 - d) + ')', " '-' "]; }
    else if (e < G0D_END.small) art = [Math.floor(now / 50) % 2 ? '(@)' : '(O)'];
    else if (!off) art = [Math.floor(now / 70) % 2 ? '(.)' : ' · '];
    else { const k = (e - G0D_END.off) / G0D_END.offMs; art = [k < 0.25 ? '-------' : k < 0.5 ? '-----' : k < 0.75 ? '-' : '·']; }
    const jit = !off && hs(tick * 1.3) < gk * 0.35 ? (hs(tick) < 0.5 ? -1 : 1) : 0;
    art.forEach((l, j) => { const x0 = ex - (l.length >> 1) + jit, y = ey - (art.length >> 1) + j; bg(x0, Y + y, l.length, C.bg, 1); for (let k = 0; k < l.length; k++) off ? put(x0 + k, Y + y, l[k], C.bright, 'fx', true) : P(x0 + k, y, l[k], col); });
  }
  // G0D DEFEATED (it types in, like G0D BREACHED did), and how
  if (e >= G0D_END.title) {
    const T = G0D_END_TITLE, n = Math.min(T.length, Math.floor((e - G0D_END.title) / 35)), x0 = Math.floor((L.wc - T.length) / 2);
    const callAt = f.shoe ? G0D_END.call : G0D_END.call - 700, mid = Y + Math.floor(L.gh / 2) - 1, up = Math.max(BOARD_Y, Math.floor((L.hc - 13) / 2) - 4);   // (it rises out of the CALL's way as it comes in)
    const y = Math.round(mid + (up - mid) * clamp((e - callAt + 450) / 450, 0, 1));
    put(x0, y, T.slice(0, n) + (n < T.length && Math.floor(now / 250) % 2 ? '_' : ''), C.accent, 'ui', true);
    if (f.shoe && e >= G0D_END.shoe) { const t = '..with a shoe'; put(Math.floor((L.wc - t.length) / 2), y + 2, t.slice(0, Math.floor((e - G0D_END.shoe) / 45)), C.mid, 'ui'); }
  }
}
// Over it: G0D's bar (empty) and the terminal until they blow off; the header and the tray go first
function g0dEndOverlay(cells, now, bgs) {
  const f = st.g0dEnd;
  if (!f) return cells;
  const e = now - f.t0;
  let out = e < G0D_END.boom ? g0dfBar(cells, bgs, { f: 0 }) : cells;
  out = g0dChromeFade(out, bgs, g0dDieFrac(e, G0D_END.chrome));
  out = g0dChromeBoom(f, out, bgs, G0D_END.boom, e);
  if (e < G0D_END.title) out = out.concat(Seq.skipTip(e, G0D_END.beat));
  return out;
}
// It's over (the placeholder ending): back to the map.
function heavenWon(f) {
  st.g0dEnd = null; st.g0df = null;
  setMsg('> G0D is down. the network goes quiet.', G0DF_BLUE);
  toMap();
}
