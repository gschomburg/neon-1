// NeoN+1 engine/kiln.js: THE KILN's rules, THE WHEEL (docs/KILN.md; ported from docs/mockups/kiln_wheel_v1.html).
// A recipe's letters sit in spots all over a turning shape (BELTS: a jagged belt a band, each geared its own way). You
// fill any spot you can see; all lit, it fires. No drawing and no game state here: the screen is engine/kiln_view.js,
// the save's fill and the craft engine/wall.js, the numbers data/kiln.js. Positions come out in the game's cells.
// Loads after data/kiln.js and engine/core.js (mulberry32).
'use strict';
NEON_FILES.push(['engine/kiln.js', 'v16.92']);

const KW_TAU = Math.PI * 2;
const kwLerp = (a, b, t) => a + (b - a) * t;
const kwClamp = (v, a, b) => Math.max(a, Math.min(b, v));
// a recipe's letters (any letters: its counts are { letter: n }), the DIVINE ones first, G 0 D (a count's keys come
// out with 0 first: it looks like a number)
const kwKeys = rec => Object.keys(rec.counts).sort((a, b) => kwRank(a) - kwRank(b));
const kwRank = ch => { const i = ['G', '0', 'D'].indexOf(ch); return i >= 0 ? i : 3 + ch.charCodeAt(0); };
const kwLetters = rec => kwKeys(rec).flatMap(ch => Array(rec.counts[ch]).fill(ch));
const kwNeed = rec => kwLetters(rec).length;

// ---------- the shape (the mockup's mesh shapes: Greg, round 4b, "fake geometry, not pots") ----------
// A ring of columns round the axis and, for each band of spots, a bottom row and a top row of vertices on them, pushed
// far in and out and up and down. CRUMPLE: one closed skin. RIBBON: one pleated belt. BELTS: a belt a band, with gaps,
// each turning its own way (KILN.gear). A vertex: { a: its column's angle, p: [x, y (0 to 1 up), z] }.
function kwMesh(kind, pot, seed) {
  const r = mulberry32(seed), nb = pot.bands.length, M = kind === 'BELTS' ? 8 : 7, R0 = pot.prof.reduce((t, p) => t + p[1], 0) / pot.prof.length;
  const cols = [...Array(M).keys()].map(j => (j + (r() - 0.5) * 0.5) * KW_TAU / M);
  const vert = (a, rad, y) => ({ a, p: [rad * Math.sin(a), kwClamp(y, -0.02, 1.02), rad * Math.cos(a)] });
  const rows = [];
  if (kind === 'CRUMPLE') {
    const R = [];
    for (let i = 0; i <= nb; i++) R.push(cols.map(a => vert(a, R0 * (0.4 + r() * 1.2), i / nb + (r() - 0.5) * (i === 0 || i === nb ? 1.2 : 0.8) / nb)));
    for (let b = 0; b < nb; b++) rows.push([R[b], R[b + 1]]);
  } else if (kind === 'RIBBON') {
    const pleat = cols.map(() => 0.45 + r() * 1.1);
    const c = a => 0.5 + 0.1 * Math.sin(2 * a + 1) + 0.05 * Math.sin(3 * a - 0.5), w = a => 0.3 + 0.07 * Math.sin(a + 2) + 0.05 * Math.sin(3 * a);
    const R = [];
    for (let i = 0; i <= nb; i++) R.push(cols.map((a, j) => vert(a, R0 * pleat[j] * (1 + (r() - 0.5) * 0.2), c(a) + (i / nb - 0.5) * 2 * w(a))));
    for (let b = 0; b < nb; b++) rows.push([R[b], R[b + 1]]);
  } else {
    for (let b = 0; b < nb; b++) {
      const ph = r() * KW_TAU, bot = [], top = [];
      cols.forEach(a => {
        // (Greg, round 4b: more dramatic) wide swings in and out; the top and bottom edges pushed apart on their own,
        // so a belt tilts and twists; its middle wanders up and down; each corner jitters
        const mid = (b + 0.5) / nb + 0.4 / nb * Math.sin(2 * a + ph), hw = (0.2 + 0.25 * r()) / nb, rad = R0 * (0.35 + r() * 1.25), jy = () => (r() - 0.5) * 0.25 / nb;
        const edge = () => Math.min(R0 * 1.65, rad * (1 + (r() - 0.5) * 0.8));   // (the cap keeps it inside the lasers)
        bot.push(vert(a, edge(), mid - hw + jy())); top.push(vert(a, edge(), mid + hw + jy()));
      });
      rows.push([bot, top]);
    }
  }
  const gear = kind === 'BELTS' ? rows.map((_, b) => KILN.gear[b % KILN.gear.length]) : null;
  return { cols, rows, M, gear };
}

// ---------- a wheel ----------
// W: { rec, pot, mesh, spots, rot, w (its spin), cx (the screen's middle column), base (the wheel's base row) }.
// A spot: { i, b (its band), n (spots in the band), phi (its angle round), h (its height, 0-1), lo / hi (its band's),
// want (its letter), got (filled) }.
function kwMake(rec, shape = KILN.shape) {
  const pot = rec.pot, nb = pot.bands.length, R = mulberry32(rec.seed * 7919 + 66), seq = kwLetters(rec);
  for (let i = seq.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [seq[i], seq[j]] = [seq[j], seq[i]]; }   // mixed
  const spots = [];
  pot.bands.forEach((n, b) => { for (let k = 0; k < n; k++) spots.push({ i: spots.length, b, n, phi: k * KW_TAU / n + b * 0.55, h: (b + 0.5) / nb, lo: b / nb, hi: (b + 1) / nb, want: seq[spots.length], got: false }); });
  return { rec, pot, mesh: kwMesh(shape, pot, rec.seed), spots, rot: 0, w: KILN.spin.idle, cx: 18, base: 17 };
}
// the screen's middle and the wheel's base row (the view sets them each frame: the screen's width can change)
const kwPlace = (W, cx, base) => { W.cx = cx; W.base = base; };
function kwProj(W, X, Y, Z) {
  const V = KILN.view, c = Math.cos(V.tilt), s = Math.sin(V.tilt), y2 = Y * c - Z * s, z2 = Y * s + Z * c, d = V.d - z2;
  return [W.cx + X * V.kx / d, W.base - y2 * V.ky / d];
}
const kwBand = (W, h) => kwClamp(Math.floor(h * W.mesh.rows.length - 1e-9), 0, W.mesh.rows.length - 1);
// a band's own turn: the wheel's, geared (BELTS), or the same for all
const kwRot = (W, h) => W.mesh.gear ? W.rot * W.mesh.gear[kwBand(W, h)] : W.rot;
const kwRotBand = (W, b) => W.mesh.gear ? W.rot * W.mesh.gear[b] : W.rot;
// turn a body point round the axis and project it: [screen x, screen y, how far it faces you]
function kwView(W, p, rot, rs = 1) {
  const c = Math.cos(rot), s = Math.sin(rot), x = p[0] * rs, z = p[2] * rs, Z = -x * s + z * c;
  const q = kwProj(W, x * c + z * s, p[1] * W.pot.h, Z); q.push(Z); return q;
}
// a point on the shape at an angle round and a height up: inside its band's quad, between the columns either side
function kwBody(W, phi, h) {
  const m = W.mesh, b = kwBand(W, h), t = kwClamp(h * m.rows.length - b, 0, 1), u = ((phi % KW_TAU) + KW_TAU) % KW_TAU;
  let j = 0, f = 0;
  for (let k = 0; k < m.M; k++) {
    const span = ((m.cols[(k + 1) % m.M] - m.cols[k]) % KW_TAU + KW_TAU) % KW_TAU, du = ((u - m.cols[k]) % KW_TAU + KW_TAU) % KW_TAU;
    if (du < span) { j = k; f = du / span; break; }
  }
  const [lo, hi] = m.rows[b], j2 = (j + 1) % m.M, L = (A, B, k) => A.map((v, i) => kwLerp(v, B[i], k));
  return L(L(lo[j].p, lo[j2].p, f), L(hi[j].p, hi[j2].p, f), t);
}
const kwPt = (W, phi, h, rs = 1) => kwView(W, kwBody(W, phi, h), kwRot(W, h), rs).slice(0, 2);
// how far a spot faces you (1: straight at you; below 0: round the back)
const kwFace = (W, k) => Math.cos(k.phi + kwRot(W, k.h));
const kwSee = (W, k) => kwFace(W, k) > KILN.see;
const kwSize = f => f > KILN.big ? 2 : 1;
// the top left cell of a spot's chip, n x n
const kwChipAt = (W, k, n) => { const c = kwPt(W, k.phi, k.h, 1.04); return [Math.round(c[0] - n / 2), Math.round(c[1] - n / 2)]; };
const kwCount = W => W.spots.filter(k => k.got).length;
const kwFull = W => W.spots.every(k => k.got);
// the letters you can type now: every one wanted in a spot you can see
const kwWanted = W => [...new Set(W.spots.filter(k => !k.got && kwSee(W, k)).map(k => k.want))];
// where a letter goes: the spot most facing you that wants it (one the screen shows first, if it said: k.shown).
// { spot } or { why: 'full' | 'spin' (one's round the back) | 'none' (no spot left wants it) }
function kwPick(W, ch) {
  if (kwFull(W)) return { why: 'full' };
  const open = W.spots.filter(k => !k.got && k.want === ch);
  if (!open.length) return { why: 'none' };
  const c = open.filter(k => kwSee(W, k)).sort((a, b) => (!!b.shown - !!a.shown) || kwFace(W, b) - kwFace(W, a))[0];
  return c ? { spot: c } : { why: 'spin' };
}

// ---------- the spin ----------
// It turns on its own, easing back to its idle speed (faster while it fires); a drag turns it, and letting go leaves
// it whirling (a flick), then it settles.
function kwTick(W, dt, held, firing) {
  if (held) return;
  const S = KILN.spin;
  W.w += ((firing ? S.fire : S.idle) - W.w) * Math.min(1, dt * S.ease);
  W.rot += W.w * dt;
}
// a drag of dx cells (dt: seconds since the last move, for the flick's speed)
function kwDrag(W, dx, dt) {
  const S = KILN.spin, d = dx * S.drag;
  W.rot += d;
  W.w = kwClamp(d / Math.max(dt, 1 / 120), -S.flick, S.flick);
}
const kwArrow = (W, d) => { W.rot += d * KILN.spin.arrow; };
