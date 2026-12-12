// NeoN+1 engine/chimera.js: chimeras, corps made of other corps (HELLO WORLD: LIMBO's corps; docs/quests/hello_world.md
// "HELLO WORLD, the outline", "Greg's answers, round 2", "The chimeras' look"). A chimera is a corp node with
// node.chim: the corp each layer plays as, the boss layer's last. node.corp is the boss layer's corp, so the rewards,
// the breach and the codex go to it. At the top of each layer (engine/run.js enterLayer) chimLayer swaps st.corp.def to
// that layer's corp and works out again what startCorp works out once from a def. Its looks are the chimera effects
// (engine/fx.js splice, mash, mixName, iconMix; data/fx.js).
// Needs engine/fx.js, engine/map.js, engine/corps.js and engine/run.js first.
'use strict';
NEON_FILES.push(['engine/chimera.js', 'v16.99']);

// ---------- what a chimera is made of ----------
// Corps left out of chimeras: what they do spans the whole corp, so as one layer they'd be free or broken (the audit,
// 2026-12-09: docs/quests/hello_world.md "The chimeras"). CHUCK E CACHE's tickets cash out at its own end; SAFEHARBOR charges its
// premium as you go in (onEnter); HALFLIFE's radiation settles at its own end; MONTY's prize wants its own boss.
const CHIM_OUT = ['chuckecache', 'safeharbor', 'halflife', 'monty'];
const CHIM_BASE = {};   // the def corpPlan gets for a chimera's layer counts (no corp's own +/- nodes: each layer adds its own)
// A chimera for a node: 2 or 3 corps (its parts), weighted by level like the map's picks (engine/map.js pickCorps), then
// each layer one of them at random (2 or 3 of one in a row can happen: Greg, 2026-12-09), every part at least once.
// layers: how many (the boss's included). Says the layers' corps, the boss's last.
function chimMake(seed, nodeId, target, layers) {
  const r = rngFor(seed, 'chimera', nodeId), n = r() < 0.5 ? 2 : 3;
  const ok = key => !CHIM_OUT.includes(key);
  const parts = pickCorps(r, target, n, key => ok(key) ? 1 : 0).filter(ok);
  while (parts.length < 2) { const k = pickR(Object.keys(CORPS).filter(k => ok(k) && !parts.includes(k)), r); parts.push(k); }
  const out = Array.from({ length: Math.max(2, layers) }, () => pickR(parts, r));
  shuffle(out.map((_, i) => i), r).slice(0, parts.length).forEach((at, i) => { out[at] = parts[i]; });   // each part on a layer of its own
  return out;
}
// Make a map node a chimera (LIMBO's map, the dev menu's [ make it a chimera ]): its layers and its boss.
function chimNode(node, run) {
  const layers = corpPlan(node, CHIM_BASE, run).counts.length;
  node.chim = chimMake(run.seed, node.id, targetLevel(node.sector || 0, localStep(node)), layers);
  node.corp = node.chim[node.chim.length - 1];
  return node;
}
// Its parts, each once, in the order they first come; its name (FX.mash: weird on purpose, Greg 2026-12-09)
const chimParts = node => [...new Set(node.chim)];
const chimName = node => FX.mash(chimParts(node).map(k => corpDef(k).name), FX.seedOf(String(node.id)));
const chimSeed = node => FX.seedOf('chim' + node.id);
// Which corp layer idx plays as (of total layers: the run's count can differ from the one it was made with, a chip
// or a sector event adding one): the boss layer is always the last part.
const chimKey = (node, idx, total) => idx >= total - 1 ? node.chim[node.chim.length - 1] : node.chim[idx % Math.max(1, node.chim.length - 1)];

// ---------- in the corp ----------
// startCorp, once the corp is set up: each layer's node count gets its own corp's +/- (corpPlan's rule, layer by
// layer: TUMBLER +1, MONTY +2, BASIC -1...), then the first layer's corp goes in.
function chimStart(c) {
  c.counts = c.counts.map((n, i) => clamp(n + (corpDef(chimKey(c.node, i, c.counts.length)).nodes || 0), 2, CONFIG.maxNodes));
  c.chimAt = null;
  chimLayer(c);
}
// The top of each layer (engine/run.js enterLayer, before layerSpec, which reads the def): that layer's corp, from the
// node and c.idx alone (dev jumps, THE SHELL, SKIPJACK, NUKE and a resume set c.idx straight). What startCorp works out
// once from a def is worked out again here: the tell and the SIGIL mark (corpPlan), the clock and the pay.
function chimLayer(c) {
  const def = corpDef(chimKey(c.node, c.idx, c.counts.length));
  if (c.chimAt != null && c.def.key !== def.key) {
    c.carry = null;   // GENCORP and SPECTRA each leave the next layer a carry of their own kind (GENCORP after SPECTRA crashed)
    const real = st.lv && st.lv.tiles && st.lv.tiles[st.lv.safe];
    if (real && c.prevSafe) c.prevSafe = { col: real.col, row: real.row };   // where the last real node ended up, after a mover's moves (MIRRORLINE reads it)
  }
  c.chimAt = c.idx;
  c.def = def;
  const plan = corpPlan(c.node, def, st.run);
  c.tell = plan.tell; c.mark = plan.mark;
  c.timer = def.timer ? Math.max(6, corpTimer(def, c.tier) - c.sector) : 0;
  c.pay = corpPay(def, c.tier);
  scenePalette(def.key);   // the layer's corp's own colors (Greg: its tell corp's palette)
}

// ---------- the look (the dev screen draws the same: engine/dev.js openChimeraFx) ----------
// every corp's chip color (its bg, or its dim when that's too close to the background: as engine/mapview.js corpIconCols)
const chimBgs = () => Object.keys(PALETTES).filter(k => k.startsWith('c_')).map(k => { const p = PALETTES[k]; return Math.abs(hexLum(p.bg) - hexLum(C.bg)) < 0.08 ? p.dim : p.bg; });
// a part's color: its corp's accent, or (when that's too close to the background now: a chimera's layers change the
// palette under it) its text or bright, or the screen's own, whichever reads first (key: another of its colors, as is)
function chimInk(parts, k, key = 'accent') {
  if (k < 0) return FX.col(FX_LOOKS.splice.col);
  const p = PALETTES['c_' + parts[k]];
  if (k == null || !p) return C.bright;
  if (key !== 'accent') return p[key] || C.text;
  const bg = hexLum(C.bg), tries = [p.accent, p.text, p.bright, C.bright, C.text].filter(Boolean);
  return tries.find(c => Math.abs(hexLum(c) - bg) >= 0.3) || tries.reduce((a, c) => Math.abs(hexLum(c) - bg) > Math.abs(hexLum(a) - bg) ? c : a);
}
// Its logo (FX.splice), centered at row y: a textboard line ({ h, draw }). own: the cells' owner.
function chimLogoLine(node, own = 'board') {
  const parts = chimParts(node), arts = parts.map(k => CORP_ART[k] || ['[' + corpDef(k).letter + ']']);
  const H = Math.max(...arts.map(a => a.length)), W = Math.max(...arts.map(a => Math.max(0, ...a.map(l => l.length))));
  return { h: H, draw: (ctx, y) => {
    const x0 = Math.floor((L.wc - W) / 2);
    FX.splice(arts, FX_LOOKS.splice, ctx.now || performance.now(), chimSeed(node), (x, yy, ch, k) => ctx.put(x0 + x, y + yy, ch, chimInk(parts, k), own));
  } };
}
// Its name (FX.mixName), centered: a textboard line.
function chimNameLine(node, own = 'board') {
  const parts = chimParts(node), base = chimName(node), names = parts.map(k => corpDef(k).name);
  return { h: 1, draw: (ctx, y) => {
    const x0 = Math.floor((L.wc - base.length) / 2);
    FX.mixName(base, names, FX_LOOKS.mixname, ctx.now || performance.now(), chimSeed(node)).forEach(([ch, k], i) => ctx.put(x0 + i, y, ch, chimInk(parts, k), own, true));
  } };
}
// Its code on the map (FX.iconMix), 3 cells from x: its letters on garbled chips. dim: not one you can go to now.
function chimIcon(ctx, node, x, y, now, dim = false) {
  const parts = chimParts(node), bgs = chimBgs();
  FX.iconMix(parts.map(k => corpCode(corpDef(k))), FX_LOOKS.iconmix, now, chimSeed(node), bgs.length).forEach(([ch, k, b], i) => {
    ctx.bg(x + i, y, 1, bgs[b], dim ? 0.55 : 1);
    ctx.put(x + i, y, ch, dim ? C.mid : chimInk(parts, k), 'map', !dim);
  });
}
