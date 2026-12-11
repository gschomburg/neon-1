// NeoN+1 engine/kiln_view.js: THE KILN's screen, THE WHEEL (docs/KILN.md; ported from docs/mockups/kiln_wheel_v1.html).
// TH3 W4LL's middle node and TH3 K1LN open it (engine/wall.js: the map, the save's fill, the craft, the way out).
// st.mode 'kiln'. It draws in the game's cells (engine/scene.js buildScene calls buildKiln), in the player's palette;
// the keyboard, the letters in flight and the glow are pixels (engine/render.js: kilnGlowPaint under the cells,
// kilnPaint over them). Its taps and keys are a layer in the game's input router ('kiln').
// The screen (Greg, 2026-12-10): row 0 NeoN+1 and [LEAVE >]; the message line in the open rows 1-3; the machine from
// row 4 to two rows over the recipe row; the recipe row (its name, its letters, [RECIPE]); the bench keyboard.
// Its rules: engine/kiln.js; its numbers, shape and recipes: data/kiln.js; its effects are the library's (engine/fx.js
// LASER, SOFT GLOW, MELT, SPARKS, LINE).
// Loads after engine/kiln.js, engine/wall.js, engine/keyboard.js and engine/bench.js.
'use strict';
NEON_FILES.push(['engine/kiln_view.js', 'v16.97']);

// ---------- the layout ----------
// rows: msg (the message line), y0 / y1 (the machine), foot (the recipe row), kb (the keyboard's first row); cx: the
// middle; base: the wheel's base row; guns: the lasers' cells, two a side
function kilnRows() {
  const G = kbGeom(true, true), kb = Math.floor((G.top - L.oy) / L.chh), foot = kb - 2, y1 = foot - 2, base = y1 - KILN.view.base;
  const guns = [];
  for (const x of [1, L.wc - 2]) for (const up of KILN.guns) guns.push([x, base - up]);
  return { G, kb, foot, y0: 4, y1, msg: 2, cx: L.wc / 2, base, guns };
}
// a weld comes from the laser on the letter's side nearest its row
const kilnGun = (R, p) => R.guns.filter(g => (g[0] < R.cx) === (p[0] < R.cx)).sort((a, b) => Math.abs(a[1] - p[1]) - Math.abs(b[1] - p[1]))[0];
const kilnRec = () => (st.kiln && st.kiln.rec) || KILN_RECIPES.NPU;
// what you hold of a recipe's letter: DIVINE ones are save.divine (engine/limbo.js); any other is a comp (engine/bench.js)
const kilnHave = ch => DIVINE_LETTERS.includes(ch) ? divineHave(ch) : benchSave().letters[ch] || 0;
function kilnSpend(ch) {
  if (DIVINE_LETTERS.includes(ch)) divineSave()[ch] = divineHave(ch) - 1;
  else { const l = benchSave().letters; l[ch] = Math.max(0, (l[ch] || 0) - 1); }
}

// ---------- open ----------
// st.kiln: { node, rec, W (the wheel: engine/kiln.js), fire (when FIRE started, ms), done (when the part came out),
// made (npuCraft's 'new' / 'charged'), flies (letters in flight), zaps (lasers), sparks, drag, gunT (the next touch-up),
// pick (the recipe box is up) }
function openKiln(node) {
  st.kiln = { node, rec: KILN_RECIPES.NPU, W: null, fire: 0, done: 0, made: null, flies: [], zaps: [], sparks: [], drag: null, gunT: 0, pick: false };
  kilnFresh();
  if (st.run && node && st.run.map[node.id]) { st.run.pending = { kind: 'kiln', id: node.id }; saveRun(); }   // (a reload comes back in here: engine/menus.js resumeRun. toMap clears it)
  showBoard('kiln');
  setMsg(npuBound() ? `> THE KILN. a charge for the NPU: +${NPU.clicks} clicks.` : '> THE KILN. it runs hot.', C.text);
}
// a new wheel for the recipe, with what's already in it (the save's fill: its letters left your stock, and a reload
// mustn't lose them)
function kilnFresh() {
  const k = st.kiln, W = k.W = kwMake(k.rec), f = save.kiln;
  k.flies = []; k.zaps = []; k.sparks = [];
  if (!f) return;
  for (const i of Array.isArray(f.at) ? f.at : []) if (W.spots[i]) { W.spots[i].got = true; W.spots[i].at = 0; }   // (at: when its flight lands; 0: already in. The draw tests now >= at)
  // (a save from the plain KILN has counts only, or it's out of step: fill spots to match the counts)
  for (const ch of kwKeys(k.rec)) {
    let n = W.spots.filter(s => s.got && s.want === ch).length;
    for (const s of W.spots) { if (n >= (f[ch] || 0)) break; if (!s.got && s.want === ch) { s.got = true; s.at = 0; n++; } }
  }
  f.at = W.spots.filter(s => s.got).map(s => s.i);
}

// ---------- a letter in ----------
// ch: a letter key (its DIVINE key, or the plain one: a real G types the G it needs). force: any spot, seen or not,
// and no flight (FILL, the checks).
function kilnPut(ch, force = false) {
  const k = st.kiln;
  if (!k || k.fire || k.done || st.transitioning) return false;
  const W = k.W, rec = k.rec;
  if (!(ch in rec.counts)) { kilnNo(`> the ${rec.name} doesn't take ${ch}.`, C.mid); return false; }
  if (npuWaiting()) { kilnNo("> you have an NPU. it isn't bound yet."); return false; }   // (FIRE would refuse: the letters stay in your stock. Code review H7)
  if (kilnHave(ch) <= 0) { kilnNo(`> no ${ch} left.${DIVINE_LETTERS.includes(ch) ? ' LIMBO has more.' : ''}`); return false; }
  let p = kwPick(W, ch);
  if (force && p.why === 'spin') p = { spot: W.spots.find(s => !s.got && s.want === ch) };
  if (!p.spot) { kilnNo(p.why === 'full' ? "> it's all lit. FIRE it." : p.why === 'spin' ? `> no ${ch} facing you. spin it.` : `> no ${ch} spots left.`); return false; }
  const s = p.spot, f = save.kiln || (save.kiln = { G: 0, '0': 0, D: 0, at: [] }), now = performance.now();
  kilnSpend(ch);
  f[ch] = (f[ch] || 0) + 1; (f.at || (f.at = [])).push(s.i);
  s.got = true; s.at = force ? now : now + KILN.fly;
  persist();
  if (force) kilnLanded(s, true);
  else { k.flies.push({ ch, s, n: kwSize(kwFace(W, s)), t0: now, from: kilnKeyAt(ch) }); Sound.benchKey(); }
  return true;
}
function kilnNo(msg, col = C.danger) { Sound.deny(); shakeNo(); setMsg(msg, col); }
// it landed: a laser welds it in, sparks, and its patch of the shape lights up
function kilnLanded(s, quiet = false) {
  const k = st.kiln, W = k.W, n = kwCount(W);
  if (!quiet) {
    const R = kilnRows(), p = kwChipAt(W, s, 1), now = performance.now();
    k.zaps.push({ from: kilnGun(R, p), s, ink: KILN.look.hot.white, t0: now, ms: 300 });
    FX.sparks(k.sparks, p[0] + 0.5, p[1] + 0.5, KILN.look.hot.yellow, 6, 7, 500, L.cw / L.chh);
    Sound.kilnIn(Math.min(8, Math.floor((n - 1) * 9 / kwNeed(k.rec))));   // (the clay thud climbs as it fills: engine/sound.js)
  }
  if (kwFull(W)) { setMsg('> all of it lit. FIRE it.', C.money); if (!quiet) Sound.kilnFull(); }
  else if (!quiet) setMsg(`> ${s.want} welded in.`, C.text);
}
// [ FILL ]: every letter you can, seen or not (the checks; the dev)
function kilnFillAll() {
  const k = st.kiln; let n = 0;
  if (!k) return;
  for (const ch of kwKeys(k.rec)) while (kilnHave(ch) > 0 && k.W.spots.some(s => !s.got && s.want === ch) && kilnPut(ch, true)) n++;
  if (!n) return Sound.deny();
  if (!kwFull(k.W)) setMsg(`> short: ${kwKeys(k.rec).map(ch => [ch, k.W.spots.filter(s => !s.got && s.want === ch).length]).filter(a => a[1]).map(a => `${a[1]} ${a[0]}`).join(', ')}.`, C.text);
}
// where a letter's DIVINE key is (pixels: the middle of its key on the SPECIAL row, kbDraw's place for it)
function kilnKeyAt(ch) {
  const G = kbGeom(true, true), i = Math.max(0, kilnSpecial().findIndex(c => c === ch));
  return [G.x0 + G.kw * 1.6 + G.gap + i * (G.kw + G.gap) + G.kw / 2, G.top + G.pad + G.kh / 2];
}
// the SPECIAL row: the recipe's DIVINE letters
const kilnSpecial = () => kwKeys(kilnRec()).filter(ch => DIVINE_LETTERS.includes(ch));

// ---------- the beats ----------
// FIRE's length: the pool grows, the shape sinks, the part rises (data/kiln.js KILN.fire)
const kilnFireMs = () => (KILN.fire.rise0 + KILN.fire.riseT + KILN.fire.hold) * 1000;
function kilnTick(now, dt) {
  const k = st.kiln;
  if (!k || st.mode !== 'kiln' || !k.W) return;
  if (menuCover()) return;
  kwTick(k.W, dt, !!k.drag, !!k.fire);
  for (const f of k.flies.slice()) if (now - f.t0 >= KILN.fly) { k.flies.splice(k.flies.indexOf(f), 1); kilnLanded(f.s); }
  k.zaps = k.zaps.filter(z => now - z.t0 < z.ms);
  k.sparks = FX.sparkTick(k.sparks, dt * 1000);
  // now and then a laser touches up a lit patch on its own: the machine's busywork
  if (!k.fire && !k.done && now > k.gunT) {
    k.gunT = now + (KILN.touchUp[0] + Math.random() * KILN.touchUp[1]) * 1000;
    const lit = k.W.spots.filter(s => s.got && now >= s.at && kwFace(k.W, s) > 0.4);
    if (lit.length && k.gunT > 0) {
      const s = lit[Math.floor(Math.random() * lit.length)], R = kilnRows();
      k.zaps.push({ from: kilnGun(R, kwChipAt(k.W, s, 1)), s, ink: KILN.look.touch, t0: now, ms: 180 });
    }
  }
}

// ---------- FIRE, THE TAKE screen ----------
// FIRE (engine/wall.js kilnFire starts it, kilnCraft ends it): the base fills with melt, the shape sinks into it, the
// part rises out. Then THE TAKE screen (Greg, 2026-12-10): the pool fades, and its space tells you about the part, like
// an item clicked in a store, with the store's big TAKE button.
function kilnTake() {
  const k = st.kiln;
  if (!k || !k.done || performance.now() - k.done < KILN.takeIn * 1000) return;
  Sound.buy();
  setMsg(k.made === 'charged' ? `> the NPU: ${save.npu.left} clicks for G0D.exe.` : npuSlotted() ? '> the NPU: in your deck.' : "> the NPU: yours. it won't bind yet.", C.money);
  k.done = 0; k.made = null;
  kilnFresh();
}

// ---------- drawing ----------
// A frame's cells, laid out before they go to the game's: later writes win a cell (so the pool covers what sinks).
// ch: { ch, col, bold, a }; bg: { col, a }; pc: a chip's piece { ch, px, py, n, fg, bg }
function kilnOut() {
  const O = { ch: new Map(), bg: new Map(), pc: new Map(), glow: [] };
  const key = (x, y) => x + ',' + y;
  O.put = (x, y, s, col, bold = false, a = 1) => { x = Math.round(x); y = Math.round(y); let i = 0; for (const c of String(s)) { if (c !== ' ') { O.ch.set(key(x + i, y), { ch: c, col, bold, a }); O.pc.delete(key(x + i, y)); } i++; } };
  O.fill = (x, y, col, a = 1) => O.bg.set(key(Math.round(x), Math.round(y)), { col, a });
  O.clr = (x, y) => { O.ch.delete(key(x, y)); O.pc.delete(key(x, y)); };
  O.chip = (x, y, ch, look, n = 1) => { for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const kk = key(x + i, y + j); O.ch.delete(kk); O.pc.set(kk, { ch, px: i, py: j, n, fg: look.fg, bg: look.bg }); } };
  O.has = (x, y) => O.ch.has(key(x, y)) || O.pc.has(key(x, y));
  return O;
}
// the wheel (or what's sinking of it): its edges, faces, lit patches and letters, drawn into O; heat: 0-1 (FIRE)
function kilnWheel(O, k, now, heat, shift = 0) {
  const W = k.W, look = KILN.look, m = W.mesh;
  const cL = mixHex(look.clay.light, look.hot.yellow, heat), cM = mixHex(look.clay.mid, look.hot.orange, heat), cD = mixHex(look.clay.dark, '#7a2a10', heat);
  const V = (p, b) => kwView(W, p, kwRotBand(W, b)), mid = (a, b) => a.map((v, i) => (v + b[i]) / 2);
  const seg = (a, b, col, every, bold, al = 1) => { for (const c of FX.lineCells(a[0], a[1], b[0], b[1], true)) if (c.i % every === 0) O.put(c.x, c.y + shift, c.ch, col, bold, al); };
  const edges = [], tris = [], cover = new Set();
  m.rows.forEach(([lo, hi], bd) => { for (let j = 0; j < m.M; j++) {
    const j2 = (j + 1) % m.M, A = lo[j].p, B = lo[j2].p, Cc = hi[j].p, D = hi[j2].p;
    edges.push([A, B, 'rim', bd], [Cc, D, 'rim', bd], [A, Cc, 'up', bd], [A, D, 'dia', bd]);
    tris.push([A, B, D, bd], [A, D, Cc, bd]);
  } });
  // the back edges dotted, then the front triangles cover what's behind them
  for (const [a, b, , bd] of edges) if (V(mid(a, b), bd)[2] <= 0) seg(V(a, bd).map(Math.floor), V(b, bd).map(Math.floor), cD, 2, false, 0.8);
  for (const t of tris) {
    const bd = t[3], c3 = t[0].map((v, i) => (v + t[1][i] + t[2][i]) / 3);
    if (V(c3, bd)[2] <= 0) continue;
    const q = t.slice(0, 3).map(p => V(p, bd)), xs = q.map(p => p[0]), ys = q.map(p => p[1]);
    const side = (p, a, b) => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]);
    for (let y = Math.floor(Math.min(...ys)); y <= Math.floor(Math.max(...ys)); y++) for (let x = Math.floor(Math.min(...xs)); x <= Math.floor(Math.max(...xs)); x++) {
      const p = [x + 0.5, y + 0.5], s1 = side(p, q[0], q[1]), s2 = side(p, q[1], q[2]), s3 = side(p, q[2], q[0]);
      if ((s1 >= 0 && s2 >= 0 && s3 >= 0) || (s1 <= 0 && s2 <= 0 && s3 <= 0)) cover.add(x + ',' + y);
    }
  }
  for (const c of cover) { const [x, y] = c.split(',').map(Number); O.clr(x, y + shift); O.fill(x, y + shift, cD, 0.1); }
  // the lit parts: each filled spot's patch, the cells it covers facing you
  const lit = new Map();
  for (const s of W.spots) if (s.got && now >= s.at) {
    for (let u = 0; u <= 14; u++) for (let w = 0; w <= 6; w++) {
      const phi = s.phi + (u / 14 - 0.5) * 6.283 / s.n * 0.96, h = s.lo + (s.hi - s.lo) * w / 6;
      if (Math.cos(phi + kwRot(W, h)) < 0.08) continue;
      const p = kwPt(W, phi, h).map(Math.floor); lit.set(p.join(','), p);
    }
  }
  for (const p of lit.values()) O.fill(p[0], p[1] + shift, mixHex(look.lit, look.hot.orange, heat * 0.6), 0.5 + 0.4 * heat);
  // the front edges: the belts' edges light, the uprights mid, the diagonals (the triangles) dark
  for (const [a, b, kind, bd] of edges) {
    if (V(mid(a, b), bd)[2] <= 0) continue;
    seg(V(a, bd).map(Math.floor), V(b, bd).map(Math.floor), kind === 'rim' ? cL : cM, 1, kind === 'rim');
  }
  // the letters: 2x2 facing you, 1x1 turning away, * round the back. Nearest first, so a letter never covers a nearer
  // one (Greg, 2026-12-10: they overlapped): one that would shrinks to 1x1, or waits round the back.
  const taken = new Set(), free = (x, y, n) => { for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) if (taken.has((x + i) + ',' + (y + j))) return false; return true; };
  const list = W.spots.map(s => ({ s, f: kwFace(W, s) })).sort((a, b) => b.f - a.f), draw = [];
  for (const { s, f } of list) {
    s.shown = false;
    if (f < -0.35) continue;
    const landed = s.got && now >= s.at;
    if (f <= KILN.see) { const p = kwPt(W, s.phi, s.h, 1.04).map(Math.floor); if ((cover.has(p.join(',')) && f < 0) || taken.has(p.join(','))) continue; draw.push({ star: true, p, landed, f }); continue; }
    let n = kwSize(f), xy = kwChipAt(W, s, n);
    if (!free(xy[0], xy[1], n) && n === 2) { n = 1; xy = kwChipAt(W, s, 1); }
    if (!free(xy[0], xy[1], n)) continue;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) taken.add((xy[0] + i) + ',' + (xy[1] + j));
    s.shown = !s.got;
    draw.push({ s, n, xy, landed, f });
  }
  // (drawn back to front)
  for (const d of draw.reverse()) {
    if (d.star) { O.put(d.p[0], d.p[1] + shift, '*', d.landed ? CHIPS.divine.bg : C.mid, d.landed); continue; }
    if (d.landed) O.chip(d.xy[0], d.xy[1] + shift, d.s.want, { bg: mixHex(CHIPS.divine.bg, look.hot.yellow, heat * 0.5), fg: CHIPS.divine.fg }, d.n);
    else O.chip(d.xy[0], d.xy[1] + shift, d.s.want, BENCH_DIVINE_LOOK, d.n);
  }
}
// the wheel's base: its ellipse (backs dotted, fronts lines) and its marks turning with it
function kilnBase(O, k, front, back) {
  const W = k.W, r = KILN.fire.r, pt = a => kwProj(W, r * Math.sin(a), -0.12, r * Math.cos(a));
  for (let i = 0; i < 48; i++) {
    const a = i / 48 * 6.283, b = (i + 1) / 48 * 6.283, f = Math.cos((a + b) / 2) > 0;
    if (f && front) for (const c of FX.lineCells(...pt(a).map(Math.floor), ...pt(b).map(Math.floor), true)) O.put(c.x, c.y, c.ch, front);
    else if (!f && back) O.put(...pt(a).map(Math.floor), '·', back);
  }
}
// the part's outline with its name in it (x, y: its top left)
function kilnPart(O, rec, x, y, col, a = 1) {
  rec.art.forEach((row, i) => O.put(x, y + i, row, col, true, a));
  O.put(x + rec.label[1], y + rec.label[2], rec.label[0], C.bright, true, a);
}
// where the part ends up: two rows over the pool's back edge
const kilnPartY = (W, rec) => Math.floor(kwProj(W, 0, -0.12, -KILN.fire.r)[1]) - 2 - rec.art.length;

function kilnMachine(O, k, R, now) {
  const W = k.W, F = KILN.fire, rec = k.rec, look = KILN.look;
  const fk = k.fire ? (now - k.fire) / 1000 : k.done ? 99 : 0;
  if (!k.fire && !k.done) {
    kilnBase(O, k, null, C.dim);
    O.put(Math.round(R.cx) - 3, R.y1, '▀▀▀▀▀▀', C.dim);
    kilnWheel(O, k, now, 0);
    kilnBase(O, k, C.mid, null);
    for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283 + W.rot; if (Math.cos(a) > 0.3) O.put(...kwProj(W, F.r * Math.sin(a), -0.12, F.r * Math.cos(a)).map(Math.floor), '▪', C.text); }
  } else {
    // FIRE (Greg, round 4b): the base fills with melt, a pool in its own flattened ellipse, spreading from the middle;
    // the shape, still spinning, sinks into it and is gone; then the part rises back out of it, cooling. Two layers
    // (Greg, 2026-12-10): the pool's back half behind what sinks, its front half in front; what's in the melt, or
    // just over it, is melt with its character dark on it. THE TAKE screen: the pool fades away.
    const ease = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
    const heat = Math.min(1, fk / 2), grow = ease(fk / F.grow), sink = ease((fk - F.sink0) / F.sinkT), shift = Math.round(sink * F.drop);
    const fade = k.done ? Math.max(0, 1 - (now - k.done) / 600) : 1;
    const cut = Math.floor(kwProj(W, 0, -0.12, 0)[1]);   // the pool's middle row
    const rim = kilnOut(); if (fade > 0) { kilnBase(rim, k, C.mid, null); kilnBase(rim, k, null, C.dim); }   // (THE TAKE screen: gone with the pool)
    const poly = [...Array(48).keys()].map(i => { const a = i / 48 * 6.283, r = F.r * 0.94 * grow; return kwProj(W, r * Math.sin(a), -0.12, r * Math.cos(a)); });
    const inPoly = (px, py) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) c = !c; } return c; };
    const pool = [], isPool = new Set(), low = new Map(), top = new Map();
    if (grow && fade > 0) for (let y = R.y0; y <= R.y1 + 1; y++) for (let x = 0; x < L.wc; x++) {
      if (rim.has(x, y) || !inPoly(x + 0.5, y + 0.5)) continue;
      pool.push([x, y]); isPool.add(x + ',' + y);
      low.set(x, Math.max(low.has(x) ? low.get(x) : -1, y)); top.set(x, Math.min(top.has(x) ? top.get(x) : 99, y));
    }
    const back = y => Math.max(0, Math.min(1, (cut + 1 - y) * 0.36));
    const lava = (x, y) => { const m = FX.meltCell(x, y, back(y), now); O.fill(x, y, m.bg, fade); O.put(x, y, m.ch, m.fg, false, fade); };
    // 1, the back half
    for (const [x, y] of pool) if (y < cut) lava(x, y);
    // 2, what sinks (down to the pool's middle), and the part rising
    const sinking = kilnOut();
    if (shift < F.drop) kilnWheel(sinking, k, now, heat, shift);
    const rise = ease((fk - F.rise0) / F.riseT), w = rec.art[0].length, h = rec.art.length, px = Math.round(R.cx - w / 2), py1 = kilnPartY(W, rec);
    const py = Math.round(cut + (py1 - cut) * rise), cool = Math.max(0, Math.min(1, (fk - F.rise0 - F.riseT) / 1.2));
    if (rise > 0) {
      kilnPart(sinking, rec, px, py, mixHex(look.hot.yellow, CHIPS.divine.bg, cool));
      if (rise >= 1) O.glow.push({ cells: rec.art.flatMap((row, j) => [...row].map((c, i) => c !== ' ' ? [px + i, py + j] : null)).filter(Boolean), ink: CHIPS.divine.bg, a: 1 });
    }
    for (const [kk, c] of sinking.bg) if (+kk.split(',')[1] < cut) O.bg.set(kk, c);
    for (const [kk, c] of sinking.ch) if (+kk.split(',')[1] < cut) { O.ch.set(kk, c); O.pc.delete(kk); }
    for (const [kk, c] of sinking.pc) { const y = +kk.split(',')[1]; if (y < cut) { O.pc.set(kk, c); O.ch.delete(kk); } }
    // what's in the melt, or just over it: melt, its character dark on it
    if (fade > 0) for (const kk of new Set([...sinking.ch.keys(), ...sinking.pc.keys()])) {
      const [x, y] = kk.split(',').map(Number);
      if (y >= cut || y < R.y0) continue;
      const inside = isPool.has(x + ',' + y), over = isPool.has(x + ',' + (y + 1));
      if (!inside && !over) continue;
      const c = sinking.ch.get(kk), p = sinking.pc.get(kk), ch = c ? c.ch : p && p.px === 0 && p.py === 0 ? p.ch : '';
      O.pc.delete(kk); O.fill(x, y, inside ? FX.meltCell(x, y, back(y), now).bg : mixHex(C.bg, look.hot.red, 0.75), fade);
      if (ch) O.put(x, y, ch, look.ink, true); else O.ch.delete(kk);
    }
    // 3, the front half, in front of everything; and its side, a darker row under its front edge (a pool with depth)
    for (const [x, y] of pool) if (y >= cut) lava(x, y);
    for (const [x, y] of low) if (y + 1 <= R.y1 + 1 && !rim.has(x, y + 1)) { O.fill(x, y + 1, mixHex(look.hot.red, '#2a0806', 0.55), fade); O.put(x, y + 1, '▓▒'[Math.floor(FX.hash(x, 77) * 2)], '#8a2010', false, fade); }
    for (const [kk, c] of rim.ch) { O.ch.set(kk, c); O.pc.delete(kk); }   // (the base's rim, as before the fire)
    // splashes off the surface while the shape goes in
    if (sink > 0 && sink < 1) for (const [x, y] of top) { const n = FX.hash(x, Math.floor(now / 83)); if (n < 0.25) O.put(x, y - 1 - Math.floor(n * 8), '°·\'^'[Math.floor(n * 16) % 4], mixHex(look.hot.orange, look.hot.yellow, Math.min(1, n * 4)), true); }
    // THE TAKE screen: the part's name, then what it is (a store's item, clicked), where the pool was
    if (k.done) {
      const a = Math.min(1, (now - k.done) / 1000 / KILN.takeIn), y = py1 + h;
      const mid = (yy, s, col, bold = false) => O.put(Math.floor(R.cx - [...s].length / 2), yy, s, col, bold, a);
      mid(y, [...rec.name].join(' '), C.bright, true);
      kilnTakeLines(k).forEach((ln, i) => mid(y + 2 + i, ln.text, ln.col));
    }
  }
  // the lasers (the machine's, so they don't sink), and theirs in flight
  if (!k.done) for (const [x, y] of R.guns) O.put(x < R.cx ? x - 1 : x, y, x < R.cx ? '▐█' : '█▌', C.mid);
  for (const z of k.zaps) {
    const to = kwChipAt(W, z.s, 1);
    FX.laser(z.from, to, (now - z.t0) / z.ms, now, (x, y, ch, ink, a) => O.put(x, y, ch, ink, true, a), z.ink);
  }
  for (const p of k.sparks) O.put(p.x, p.y, p.ch, p.col, true, FX.sparkAlpha(p));
}
// THE TAKE screen's lines: what the part is, and what it did
function kilnTakeLines(k) {
  const L2 = (text, col) => ({ text, col });
  // (36 columns at most: the phone's width)
  if (k.made === 'charged') return [L2('DIVINE · charged', C.mid), L2(`+${NPU.clicks} clicks: ${save.npu.left} for G0D.exe.`, C.text), L2(npuSlotted() ? 'it lights up in your deck.' : 'slot it: the G0D socket.', C.mid)];
  return [L2('DIVINE · out of THE KILN', C.mid), L2("it's just the chip. not G0D.exe:", C.text), L2('something here is binding one.', C.mid)];
}

// The game's cells: engine/scene.js buildScene calls this for st.mode 'kiln'.
function buildKiln(ctx, now) {
  const k = st.kiln, R = kilnRows();
  if (!k || !k.W) return;
  kwPlace(k.W, R.cx, R.base);
  // row 0: the menu and the way out
  ctx.put(0, 0, 'NeoN+1', C.accent, 'ui', st.pause === true);
  if (st.hoverBtn === 'menu') ctx.bg(0, 0, 6, C.accent, 0.2);
  ctx.addHit(0, 0, 6, 1, { kind: 'btn', id: 'menu', onTap: togglePause, noFocus: true });
  if (kilnCanLeave()) wayOutBtn(ctx, L.wc - 9, 0, '[LEAVE >]', 'kileave', kilnLeave, now);   // (engine/scene.js; once the part's made)
  msgBand(ctx, R.msg, now);   // the game's message line, in the open rows (Greg, 2026-12-10)
  // the machine
  const O = kilnOut();
  kilnMachine(O, k, R, now);
  const box = k.pick ? kilnBoxRect(R) : null, under = (x, y) => box && x >= box.x && x < box.x + box.w && y >= box.y && y < box.y + box.h;
  const inside = (x, y) => x >= 0 && x < L.wc && y >= R.y0 && y <= R.y1 + 1 && !under(x, y);   // (the recipe box covers what's under it)
  for (const [kk, b] of O.bg) { const [x, y] = kk.split(',').map(Number); if (inside(x, y)) ctx.bg(x, y, 1, b.col, b.a); }
  for (const [kk, p] of O.pc) { const [x, y] = kk.split(',').map(Number); if (inside(x, y)) ctx.cells.push({ ch: p.ch, cx: x, cy: y, col: p.fg, own: 'board', bold: true, piece: { ch: p.ch, px: p.px, py: p.py, n: p.n, bg: p.bg, a: 1 } }); }
  for (const [kk, c] of O.ch) { const [x, y] = kk.split(',').map(Number); if (inside(x, y) && c.a > 0.05) ctx.put(x, y, c.ch, c.a < 0.95 ? mixHex(C.bg, c.col, c.a) : c.col, 'board', c.bold); }
  k.glow = O.glow.filter(gl => gl.cells.some(([x, y]) => inside(x, y)));
  // the recipe row
  kilnFoot(ctx, k, R, now);
  if (k.done && now - k.done > KILN.takeIn * 1000) drawBox(ctx, R.y1 - 2, { box: true, text: 'T A K E', id: 'kiltake', minW: 22, onTap: kilnTake });
}
// the recipe row, over the keyboard: its name, then each letter it takes and how many (gold once they're all in), and
// [RECIPE]. On THE TAKE screen: the gear button (engine/npu.js), if the NPU's in your deck.
function kilnFoot(ctx, k, R, now) {
  const y = R.foot;
  if (k.done) {
    if (npuSlotted()) { const s = `[ BUILD G0D.exe · ${DIVINE_LETTERS.join(' ')} ]`, x = Math.floor((L.wc - s.length) / 2); ctx.put(x, y, s, C.accent, 'ui'); if (st.hoverBtn === 'kilngear') ctx.bg(x, y, s.length, C.accent, 0.2); ctx.addHit(x, y, s.length, 1, { kind: 'btn', id: 'kilngear', onTap: kilnGear, noFocus: true }); }
    return;
  }
  const rec = k.rec, left = {};
  for (const s of k.W.spots) if (!s.got) left[s.want] = (left[s.want] || 0) + 1;
  ctx.put(0, y, rec.name, C.bright, 'board', true);
  let x = rec.name.length + 2;
  for (const ch of kwKeys(rec)) {
    const done = !left[ch], look = done ? { bg: C.money, fg: C.bg } : CHIPS.divine;
    ctx.cells.push({ ch, cx: x, cy: y, col: look.fg, own: 'board', bold: true, piece: { ch, px: 0, py: 0, n: 1, bg: look.bg, a: 1 } });
    ctx.put(x + 1, y, 'x' + rec.counts[ch], done ? C.money : C.text, 'board');
    x += 2 + String(rec.counts[ch]).length + 2;
  }
  const b = '[RECIPE]', bx = L.wc - b.length;
  ctx.put(bx, y, b, C.accent, 'ui');
  if (st.hoverBtn === 'kilrec') ctx.bg(bx, y, b.length, C.accent, 0.2);
  ctx.addHit(bx, y, b.length, 1, { kind: 'btn', id: 'kilrec', onTap: () => { Sound.ui(); k.pick = !k.pick; }, noFocus: true });
}
// the recipe picker: a popup over the machine (an overlay: engine/scene.js OVERLAYS 'kilnbox', so it takes the taps
// and keys while it's up; its frame is popupBox's, engine/render.js). Only the NPU today (data/kiln.js KILN_RECIPES); a
// recipe you can't start now (one's in the wheel) says so. k.pick: it's up; k.sel: the recipe the arrows are on.
function kilnBoxRect(R) { const w = Math.min(L.wc - 2, 32); return { x: Math.floor((L.wc - w) / 2), y: R.y0 + 2, w, h: Object.keys(KILN_RECIPES).length + 5 }; }
const kilnBoxUp = () => !!(st.mode === 'kiln' && st.kiln && st.kiln.pick);
function kilnBoxClose() { Sound.ui(); st.kiln.pick = false; }
function kilnPickRec(name) {
  const k = st.kiln, r = KILN_RECIPES[name];
  if (r === k.rec) return kilnBoxClose();
  if (save.kiln && kwCount(k.W)) { Sound.deny(); return setMsg('> fire what\'s in it first.', C.danger); }
  k.rec = r; k.pick = false; Sound.ui(); kilnFresh();
}
function kilnRecipeBox(ctx) {
  const k = st.kiln, names = Object.keys(KILN_RECIPES), B = kilnBoxRect(kilnRows()), w = B.w, x0 = B.x, y0 = B.y, h = B.h;
  if (!names.includes(k.sel)) k.sel = names.find(n => KILN_RECIPES[n] === k.rec) || names[0];
  popupDim(ctx, { x: 0, y: 0, w: L.wc, h: L.hc }, B);   // (the screen behind it dims; its keyboard and glow too: kilnPaint, kilnGlowPaint)
  popupBox(popupPen(ctx, 'ui'), x0, y0, w, h, { kind: 'box', col: C.mid, title: ' RECIPE ', titleCol: C.bright, close: kilnBoxClose, closeId: 'kilrecx', closeCol: C.accent });
  ctx.addHit(x0, y0, w, h, { kind: 'kilnbox' });   // (a tap on the box but not a recipe: nothing)
  names.forEach((name, i) => {
    const r = KILN_RECIPES[name], on = r === k.rec, s = (on ? '> ' : '  ') + name.padEnd(8) + kwKeys(r).map(ch => ch + r.counts[ch]).join(' '), y = y0 + 2 + i;
    if (k.sel === name || st.hoverBtn === 'kilrec_' + name) ctx.bg(x0 + 1, y, w - 2, C.accent, k.sel === name ? 0.3 : 0.2);
    ctx.put(x0 + 2, y, s, on ? C.bright : C.text, 'ui', on);
    ctx.addHit(x0 + 1, y, w - 2, 1, { kind: 'btn', id: 'kilrec_' + name, noFocus: true, onTap: () => kilnPickRec(name) });
  });
  ctx.put(x0 + 2, y0 + h - 2, 'more recipes, later.', C.dim, 'ui');
}
// its taps: a button (a recipe, [X]); the box itself, nothing; off it, it closes
function kilnBoxTap(h) {
  if (h && h.kind === 'btn' && h.onTap) return h.onTap();
  if (!h) kilnBoxClose();
}
// its keys: up / down through the recipes, Enter picks one, Esc closes it
function kilnBoxKey(kk) {
  const k = st.kiln, names = Object.keys(KILN_RECIPES);
  if (kk === 'escape' || kk === 'x') return kilnBoxClose();
  if (kk === 'arrowup' || kk === 'arrowdown') { const i = names.indexOf(k.sel), j = clamp(i + (kk === 'arrowup' ? -1 : 1), 0, names.length - 1); if (j !== i) { k.sel = names[j]; Sound.tick(); } return; }
  if (kk === 'enter' || kk === ' ') return kilnPickRec(k.sel);
}

// The pixels: the glow under the cells (render.js, after the cell backgrounds), and the keyboard and the letters in
// flight over them (after the cells).
function kilnGlowPaint(now) {
  const k = st.kiln;
  if (!st.kilnDrew || !k || !k.glow) return;
  const a = kilnBoxUp() ? 1 - POPUP_DIM : 1;   // (the recipe box is up: dimmed, as the cells under it)
  for (const gl of k.glow) FX.softGlow(g, gl.cells, gl.ink, gl.a * a, now, (x, y) => [pxX(x), pxY(y)], L.cw);
}
function kilnPaint(now) {
  const k = st.kiln;
  if (!st.kilnDrew || !k || !k.W) return;
  const R = kilnRows(), wh = k.W, ready = k.done ? now - k.done > KILN.takeIn * 1000 : kwFull(wh) && !k.fire;   // (wh: the wheel. W is the canvas's width, below: code review H3)
  const wanted = k.fire || k.done ? [] : kwWanted(wh);
  kbDraw({
    top: R.G.top, live: !st.transitioning && !st.qScene && !overlayTop(), dark: true,
    special: kilnSpecial().map(ch => { const n = kilnHave(ch); return { ch, n, look: CHIPS.divine, onTap: n > 0 ? () => kilnPut(ch) : null }; }),
    count: ch => benchSave().letters[ch] || 0,   // (your comps; a plain G still types the DIVINE G the recipe needs)
    enter: { label: k.done ? 'TAKE' : 'FIRE', look: ready ? { bg: C.accent, fg: C.bg } : { bg: C.dim, fg: C.mid }, onTap: () => kilnEnter() },
    hint: (ch, special) => special && wanted.includes(ch) && kilnHave(ch) > 0,   // (every letter you can see: its key ringed)
  });
  if (kilnBoxUp() && !menuCover()) { g.save(); g.globalAlpha = POPUP_DIM; g.fillStyle = C.bg; g.fillRect(-W, R.G.top, 3 * W, 3 * H); g.restore(); }   // (the recipe box is up: the keyboard dims with the rest, popupDim)
  // the letters in flight, off their keys to their spots (pixels: a letter a fraction of a cell at a time)
  for (const f of k.flies) {
    const p = Math.min(1, (now - f.t0) / KILN.fly), e = p * p * (3 - 2 * p), to = kwChipAt(wh, f.s, f.n);
    const fx = (f.from[0] - L.ox) / L.cw - f.n / 2, fy = (f.from[1] - L.oy) / L.chh - f.n / 2;
    const x = fx + (to[0] - fx) * e, y = fy + (to[1] - fy) * e - 2.5 * Math.sin(Math.PI * p);
    g.fillStyle = CHIPS.divine.bg; g.fillRect(L.ox + x * L.cw, L.oy + y * L.chh, f.n * L.cw, f.n * L.chh);
    g.fillStyle = CHIPS.divine.fg; g.font = `${DRAW_FONT.bold} ${L.fs * 0.9 * f.n}px ${DRAW_FONT.family}`; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(f.ch, L.ox + (x + f.n / 2) * L.cw, L.oy + (y + f.n / 2 + 0.05) * L.chh);
  }
}

// ---------- input ----------
function kilnEnter() {
  const k = st.kiln;
  if (!k) return;
  if (k.done) return kilnTake();
  if (k.pick) { k.pick = false; return; }
  if (kwFull(k.W)) kilnFire(); else kilnNo(`> not yet: ${k.W.spots.filter(s => !s.got).length} to go.`, C.mid);
}
// a letter key: the recipe's, or not
function kilnLetter(ch) {
  const k = st.kiln;
  if (!k || k.done || k.fire) return;
  if (ch in k.rec.counts) kilnPut(ch);
  else kilnNo(`> the ${k.rec.name} doesn't take ${ch}.`, C.mid);
}
const kilnUp = () => !!(st.kiln && st.mode === 'kiln' && !st.dev && !menuCover() && !overlayTop() && !st.qScene);
inputLayer({ name: 'kiln', z: 40, on: kilnUp,
  down: e => {
    const k = st.kiln, [px, py] = ptXY(e), h = hitAt(px, py);
    if (h && h.kind === 'btn' && h.onTap) { h.onTap(); return; }
    if (h && h.kind === 'benchkey') { kilnLetter(h.key); return; }
    const R = kilnRows(), cy = (py - L.oy) / L.chh, cx = (px - L.ox) / L.cw;
    if (cy >= R.y0 && cy < R.y1 + 1 && !k.done) k.drag = { x: cx, lx: cx, t: performance.now() };
  },
  move: e => {
    const k = st.kiln;
    if (!k.drag) return 'pass';   // (the game's: the buttons' hover)
    const [px] = ptXY(e), cx = (px - L.ox) / L.cw, now = performance.now();
    kwDrag(k.W, cx - k.drag.lx, (now - k.drag.t) / 1000);
    k.drag.lx = cx; k.drag.t = now;
  },
  up: () => { const k = st.kiln; if (k.drag && performance.now() - k.drag.t > 120) k.W.w = KILN.spin.idle * Math.sign(k.W.w || 1); k.drag = null; },   // (held still, then let go: no flick)
  cancel: () => { st.kiln.drag = null; },
  key: (e, kk) => {
    if (e.target && /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return 'pass';
    if (e.ctrlKey || e.metaKey || e.altKey || kk === '`') return 'pass';   // (THE SHELL's key)
    const k = st.kiln;
    if (kk === 'escape') { if (st.run) togglePause(); return; }   // (the recipe box is an overlay: it takes its own Esc)
    if (kk === 'enter' || kk === ' ') { e.preventDefault(); if (!e.repeat) kilnEnter(); return; }
    if (kk === 'arrowleft' || kk === 'arrowright') { e.preventDefault(); if (!k.fire && !k.done) kwArrow(k.W, kk === 'arrowleft' ? -1 : 1); return; }
    if (/^[a-z0-9]$/.test(kk)) { e.preventDefault(); if (!e.repeat) kilnLetter(kk.toUpperCase()); return; }
    return 'pass';   // (the rest: the game's)
  } });
