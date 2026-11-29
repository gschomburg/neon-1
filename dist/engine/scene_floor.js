// NeoN+1 engine/scene_floor.js: two layer kinds for the cutscene strips (engine/quests.js buildStrip calls them).
// A FLOOR (layer.floor): a floor plan drawn the SNEAKERNET way (PRODIGAL's trace down to d0g, Greg 2026-11-29): its
// glyphs and colors, fog of war, POPS and you walking a path, a CAM that dies as you near it. A PULSE (layer.pulse):
// lights running along a layer's wires, into a point or out of it.
// Needs engine/core.js (C, mixHex), engine/fx.js, engine/hackers.js (hkInk), engine/g0d.js (G0D_COLS) at draw time.
'use strict';
NEON_FILES.push(['engine/scene_floor.js', 'v16.04']);

// ---------- FLOOR ----------
// layer.floor = { pops: [[x, y], ...] waypoints (canvas cells; straight runs between them, diagonals allowed), you:
//   your own waypoints (default: POPS's), delay: steps you walk behind him, down: both take the stairs at the end
//   (gone once there), shown: [[x, y, w, h]] cells that are never fogged (drawn in the layer's col: the trace's line in),
//   cam: { x, y, dir: [dx, dy], dies: [x, y] (POPS steps there: it flickers out) } }
// layer.clip = [[x, y, w, h]]: only the marks in those rects (one save layer split into a few floors).
// The art's P and @ are only where they stand in the drawing (they're floor); its digits are labels (skipped).
// The glyphs and colors copy sneakernet/look.js GLYPH / TCOL and its CAM (the game doesn't reach into SNK): change
// both together.
const FLOOR = { step: 150, sight: 7, seen: 0.45, camFlicker: 700, camRange: 11, camHalf: Math.PI / 6, camAlpha: 0.14, reveal: 300 };
const FLOOR_WALL = '─│┌┐└┘├┤┬┴┼╭╮╰╯-T';   // (what stops sight: a terminal sits in a wall)
const FLOOR_GLYPH = { V: '▼', '^': '▲', c: '¢', '~': '≈', '-': '─', ' ': '·' };
const FLOOR_COL = { V: 'bright', '^': 'bright', '+': 'text', T: 'accent', Y: 'green', c: 'danger', '~': 'mid', '░': 'mid',
  ':': 'dim', o: 'dim', ' ': 'dim', '%': 'mold', d: 'ink:d0g' };
const floorCol = k => k === 'mold' ? G0D_COLS.mold : k === 'green' ? C.common || CHIPS.common.bg : FX.col(k || 'mid');
const inRects = (rs, x, y) => rs.some(([rx, ry, w, h]) => x >= rx && x < rx + w && y >= ry && y < ry + h);
const clipOk = (ly, x, y) => !ly.clip || inRects(ly.clip, x, y);
function walkPath(pts) {   // waypoints into cells, one step at a time
  const out = [pts[0].slice()];
  for (let i = 1; i < pts.length; i++) {
    let [x, y] = out[out.length - 1]; const [tx, ty] = pts[i];
    while (x !== tx || y !== ty) { x += Math.sign(tx - x); y += Math.sign(ty - y); out.push([x, y]); }
  }
  return out;
}
const floorPreps = new WeakMap();
function floorPrep(ly, src) {
  if (floorPreps.has(ly)) return floorPreps.get(ly);
  const F = ly.floor, grid = new Map(), key = (x, y) => x + ',' + y;
  src.rows.forEach((row, r) => [...row].forEach((ch, c) => {
    const x = src.x + c, y = src.y + r;
    if (ch !== ' ' && !/[0-9]/.test(ch) && clipOk(ly, x, y)) grid.set(key(x, y), ch === 'P' || ch === '@' ? ' ' : ch);
  }));
  const at = (x, y) => grid.get(key(x, y));
  const pops = walkPath(F.pops), you = walkPath(F.you || F.pops), delay = F.delay == null ? 2 : F.delay;
  // the rooms' floors: the blanks reached from where they walk, through blanks only (mold and walls stop it)
  const todo = pops.concat(you).map(p => p.slice()), flooded = new Set();
  while (todo.length && flooded.size < 3000) {   // (the cap: a room with a gap in its wall would flood the outside)
    const [x, y] = todo.pop(), k = key(x, y);
    if (flooded.has(k)) continue; flooded.add(k);
    const ch = at(x, y);
    if ((ch && ch !== ' ') || !clipOk(ly, x, y) || x < 0 || y < 0) continue;   // a mark (a wall, a door, the stairs): not floor
    grid.set(k, ' ');
    for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) todo.push([x + i, y + j]);
  }
  const cells = [...grid.keys()].map(k => k.split(',').map(Number));
  const opaque = (x, y) => FLOOR_WALL.includes(at(x, y) || '');
  const los = (ax, ay, bx, by) => {   // nothing opaque between (the ends can be walls)
    const n = Math.max(Math.abs(bx - ax), Math.abs(by - ay));
    for (let i = 1; i < n; i++) { const x = Math.round(ax + (bx - ax) * i / n), y = Math.round(ay + (by - ay) * i / n); if (opaque(x, y)) return false; }
    return true;
  };
  const posAt = (path, i) => i < 0 ? null : path[Math.min(i, path.length - 1)];
  const steps = Math.max(pops.length, you.length + delay) + (F.down ? 1 : 0);
  // what each step sees (both of you), and the first step each cell is seen
  const vis = [], first = new Map();
  for (let s = 0; s < steps; s++) {
    const eyes = [posAt(pops, s), posAt(you, s - delay)].filter(Boolean), v = new Set();
    for (const [x, y] of cells) if (eyes.some(([ex, ey]) => Math.hypot(x - ex, (y - ey) * 2) <= FLOOR.sight && los(ex, ey, x, y))) {
      v.add(key(x, y)); if (!first.has(key(x, y))) first.set(key(x, y), s);
    }
    vis.push(v);
  }
  // the CAM: its cone, and the step it dies at
  let cone = null, camDies = Infinity;
  if (F.cam) {
    const { x: cx, y: cy, dir } = F.cam, a0 = Math.atan2(dir[1], dir[0]);
    cone = cells.filter(([x, y]) => {
      if (x === cx && y === cy || opaque(x, y)) return false;
      const d = Math.hypot(x - cx, (y - cy) * 2), a = Math.atan2((y - cy) * 2, x - cx);
      return d <= FLOOR.camRange && Math.abs(Math.atan2(Math.sin(a - a0), Math.cos(a - a0))) <= FLOOR.camHalf && los(cx, cy, x, y);
    });
    const k = F.cam.dies ? pops.findIndex(([x, y]) => x === F.cam.dies[0] && y === F.cam.dies[1]) : -1;
    if (k >= 0) camDies = k;
  }
  const P = { at, cells, pops, you, delay, steps, vis, first, cone, camDies, key };
  floorPreps.set(ly, P);
  return P;
}
// How long a floor's walk takes (ms from the layer's start): the frame waits for it (quests.js frameMs).
const floorMs = (ly, src) => floorPrep(ly, src).steps * FLOOR.step;
// d: { ly, src, t (ms since the layer started; Infinity once its frame is past), now, put, bg, rowY, inView, x0, r0,
//   r1, taken, col (the layer's), live (its frame is the one playing: sounds) }
function floorDraw(d) {
  const { ly, src, t, now, put, bg, rowY, inView, x0, r0, r1, taken } = d, F = ly.floor, P = floorPrep(ly, src);
  const s = Math.min(P.steps - 1, Math.max(0, Math.floor(t / FLOOR.step))), seenCol = mixHex(C.bg, C.dim, FLOOR.seen);
  const where = (x, y) => { if (y < r0 || y > r1) return null; const sy = rowY(y); return inView(sy) && !taken.has(x + ',' + sy) ? sy : null; };
  // the two of you (on top): POPS ahead, you behind; with down, gone once at the stairs
  const walker = (path, i, ch, ink) => {
    if (i < 0 || (F.down && i >= path.length)) return null;
    const [x, y] = path[Math.min(i, path.length - 1)], sy = where(x, y);
    if (sy == null) return null;
    put(x0 + x, sy, ch, ink, 'hud', true); taken.add(x + ',' + sy);
  };
  walker(P.pops, s, 'P', hkInk('pops'));
  walker(P.you, s - P.delay, '@', C.accent);
  // the CAM: watching till POPS gets near, then a flicker and out
  const camT = t - P.camDies * FLOOR.step, camDead = camT >= FLOOR.camFlicker;
  const camOn = !camDead && (camT < 0 || FX.hash(7, 3, FX.step(now, 70)) < 0.45);
  if (F.cam && camT >= 0 && d.live && d.once) d.once('cam', () => Sound.static && Sound.static(0.25));
  const fade = t < FLOOR.reveal ? t / FLOOR.reveal : 1;
  for (const [x, y] of P.cells) {
    const k = P.key(x, y), ch = P.at(x, y), shown = F.shown && inRects(F.shown, x, y);
    if (!shown && !(P.first.get(k) <= s)) continue;
    const sy = where(x, y); if (sy == null) continue;
    const vis = shown || P.vis[s].has(k);
    const g = shown ? ch : FLOOR_GLYPH[ch] || ch;
    let ink = shown ? FX.col(d.col) : vis ? floorCol(FLOOR_COL[ch]) : seenCol;
    if (F.cam && x === F.cam.x && y === F.cam.y && vis) ink = camDead ? C.dim : camOn ? C.danger : C.mid;
    if (fade < 1) ink = mixHex(C.bg, ink, fade);
    put(x0 + x, sy, g, ink, 'hud', vis && (ch === 'V' || ch === '^'));
    taken.add(x + ',' + sy);
  }
  if (P.cone && camOn) for (const [x, y] of P.cone) {   // its cone, where you can see
    if (!P.vis[s].has(P.key(x, y))) continue;
    const sy = y < r0 || y > r1 ? null : rowY(y);
    if (sy != null && inView(sy)) bg(x0 + x, sy, 1, C.danger, FLOOR.camAlpha);
  }
}

// ---------- PULSE ----------
// layer.pulse = { to: [x, y] (a canvas cell: him), col, dir: 'in' | 'out', speed: cells a second, gap: cells from one
//   pulse to the next, len: its length, alpha: the glow behind it }, or a list of them (trains at once). Each run of
//   wire (box-drawing marks and plugs, touching) counts its cells from its end nearest `to`; the pulses run along it.
const WIRE_PULSE = { col: 'danger', dir: 'in', speed: 6, gap: 9, len: 3, alpha: 0.3 };
const WIRE_MARKS = '─│┌┐└┘├┤┬┴┼╭╮╰╯[]';
const pulsePreps = new WeakMap();
function pulsePrep(src, to) {
  const byTo = pulsePreps.get(src) || new Map(); pulsePreps.set(src, byTo);
  const tk = to + ''; if (byTo.has(tk)) return byTo.get(tk);
  const wire = new Map(), key = (x, y) => x + ',' + y;
  src.rows.forEach((row, r) => [...row].forEach((ch, c) => { if (WIRE_MARKS.includes(ch)) wire.set(key(src.x + c, src.y + r), [src.x + c, src.y + r]); }));
  const dist = new Map(), near = ([x, y]) => [-1, 0, 1].flatMap(j => [-1, 0, 1].map(i => key(x + i, y + j))).filter(k => wire.has(k));
  for (const [k0] of wire) {
    if (dist.has(k0)) continue;
    const comp = [k0], seen = new Set([k0]);   // its run of wire
    for (let i = 0; i < comp.length; i++) for (const n of near(wire.get(comp[i]))) if (!seen.has(n)) { seen.add(n); comp.push(n); }
    const d2 = k => { const [x, y] = wire.get(k); return Math.hypot(x - to[0], (y - to[1]) * 2); };
    const seed = comp.reduce((a, b) => d2(b) < d2(a) ? b : a);
    dist.set(seed, 0);
    const q = [seed];
    for (let i = 0; i < q.length; i++) for (const n of near(wire.get(q[i]))) if (!dist.has(n)) { dist.set(n, dist.get(q[i]) + 1); q.push(n); }
  }
  byTo.set(tk, dist);
  return dist;
}
const pulseTrains = p => (Array.isArray(p) ? p : [p]).filter(Boolean).map(t => Object.assign({}, WIRE_PULSE, t));
// How lit a wire cell is (0-1) and in what color: null when no pulse is on it.
function pulseAt(trains, src, x, y, now) {
  let best = null;
  for (const P of trains) {
    if (!P.to) continue;
    const d = pulsePrep(src, P.to).get(x + ',' + y); if (d == null) continue;
    const run = P.speed * now / 1000, q = (((P.dir === 'out' ? d - run : d + run) % P.gap) + P.gap) % P.gap;
    if (q >= P.len) continue;
    const f = P.dir === 'out' ? (q + 1) / P.len : 1 - q / P.len;   // (its head the brightest)
    if (!best || f > best.f) best = { f, col: FX.col(P.col), alpha: P.alpha };
  }
  return best;
}
