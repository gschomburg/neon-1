// NeoN+1 engine/wall.js: TH3 W4LL, ASHLAR's seed, on the wall between LIMBO and the rest of the net (docs/QUESTS.md
// "HELLO WORLD, the outline", 5; docs/BACKLOG.md HELLO WORLD batch 6). One sector, two big art nodes: THE KILN, where
// your DIVINE letters (9 G, 9 0, 9 D: engine/limbo.js) are fired into the NPU, then ASHLAR's node, the cult fight.
// THE KILN's screen is THE WHEEL (engine/kiln_view.js, engine/kiln.js, data/kiln.js); no leaving till the NPU's
// crafted. The fight goes in at ASHLAR's node in batch 7; till
// then it's a placeholder that jacks you out. The NPU itself (bound, slotted, its clicks): engine/npu.js.
// TH3 K1LN (batch 8): the solo KILN seed, just THE KILN, as the sector's top, to charge the NPU (and build G0D.exe gear).
// The seed's entry: engine/seeds.js SEED_DEFS.wall (typed TH3W4LL: seeds are letters and digits, engine/core.js
// cleanSeed). engine/map.js addSector calls wallSector; engine/mapview.js draws the art nodes (wallMapNode); engine/
// run.js enterNode opens them.
// Needs engine/seeds.js, engine/map.js and engine/limbo.js first.
'use strict';
NEON_FILES.push(['engine/wall.js', 'v16.97']);

const WALL = {
  kiln: '2:1', ashlar: '5:1',   // the two nodes (step:lane). ASHLAR's is the sector's top: bossIdOf(0)
  look: { bg: '#3a1015', fg: '#e0505a', hot: '#ff8a5a', empty: '#14070a' },   // (DIVINE red: engine/bench.js BENCH_DIVINE_LOOK, a step brighter)
};
const wallRun = (run = st.run) => !!(run && run.quest === 'wall');
const kilnRun = (run = st.run) => !!(run && run.quest === 'kiln');   // TH3 K1LN, the solo KILN seed

// ---------- the map ----------
// Sector 1 only: the public net, THE KILN, ASHLAR's node, in a line up the middle.
function wallSector(nodes, seed, s) {
  const add = (id, type) => { const [step, lane] = id.split(':').map(Number); return (nodes[id] = { id, step, lane, sector: s, type, next: [] }); };
  add(WALL.kiln, 'kiln').next.push(WALL.ashlar);
  add(WALL.ashlar, 'ashlar');
  nodes['0:1'].next.push(WALL.kiln);
  return nodes;
}
// TH3 K1LN: the public net, then THE KILN at the sector's top (where ASHLAR's node is in TH3 W4LL). Leaving it jacks out.
function kilnSector(nodes, seed, s) {
  nodes[WALL.ashlar] = { id: WALL.ashlar, step: 5, lane: 1, sector: s, type: 'kiln', next: [] };
  nodes['0:1'].next.push(WALL.ashlar);
  return nodes;
}
// The art nodes (placeholders: Greg draws them in asXii when he likes). top: the art's first row, from the node's row.
// name: the row the node's name is on (the > < marks go there).
const WALL_ART = {
  kiln: { top: -3, name: 2, lines: [
    '  )  (  )  ',
    ' _|_____|_ ',
    '|  .:::.  |',
    '| [KILN ] |',
    "'========='",
  ] },
  ashlar: { top: 0, name: 3, lines: [
    '|__|__/\\__|__|',
    '__|__/  \\__|__',
    '|__|/____\\|__|',
    '  A S H L A R ',
  ] },
};
const wallArtOf = n => (n && (n.type === 'kiln' || n.type === 'ashlar') && WALL_ART[n.type]) || null;
// Its box on the map: x (left), the row it starts on, w, h.
function wallArtBox(n) {
  const a = wallArtOf(n), w = a.lines[0].length;
  return { x: mapX(n) - Math.floor(w / 2), row: mapRowOf(n) + a.top, w, h: a.lines.length };
}
// a map cell under an art node (its links don't draw there)
function wallArtCovers(run, x, row) {
  if (!wallRun(run) && !kilnRun(run)) return false;
  for (const id of [WALL.kiln, WALL.ashlar]) {   // (TH3 K1LN's KILN is on ASHLAR's spot)
    const n = run.map[id], b = n && wallArtBox(n);
    if (b && row > b.row - 0.5 && row < b.row + b.h - 0.5 && x > b.x - 1 && x < b.x + b.w) return true;
  }
  return false;
}
// Draw an art node on the run's map (engine/mapview.js buildMap): true if it was one. Its colors as a node's: lit
// where you can go (blinking), accent once you've been, dim out of reach. The whole art is its hit.
function wallMapNode(ctx, n, now, { yOf, shown, available, visited, sel, settled }) {
  const a = wallArtOf(n);
  if (!a) return false;
  const b = wallArtBox(n), hot = n.type === 'kiln' ? WALL.look.fg : C.danger;
  const col = available ? (sel ? C.accent : Math.floor(now / 500) % 2 ? C.bright : C.text) : visited ? C.accent : C.dim;
  a.lines.forEach((ln, i) => {
    const row = b.row + i;
    if (!shown(row)) return;
    for (let k = 0; k < ln.length; k++) if (ln[k] !== ' ') ctx.put(b.x + k, yOf(row), ln[k], i === a.name || (n.type === 'kiln' && i === 0) ? (visited && !available ? col : hot) : col, 'map', available && i === a.name);
  });
  const ny = yOf(b.row + a.name);
  if (st.hoverNode === n.id) ctx.bg(b.x, ny, b.w, C.accent, 0.25);
  if (sel) { ctx.put(b.x - 2, ny, '>', C.accent, 'map'); ctx.put(b.x + b.w + 1, ny, '<', C.accent, 'map'); }
  else if (st.run.at === n.id) ctx.put(b.x - 2, ny, '@', C.bright, 'map');
  if (settled) ctx.addHit(b.x, yOf(b.row), b.w, b.h, available ? { kind: 'node', id: n.id } : { kind: 'peek', id: n.id, noFocus: true });
  return true;
}
// the map's 3 cells for one (the results screen's map: engine/mapview.js drawMapView)
const wallLabel = n => n.type === 'kiln' ? '[K]' : '[A]';
// the card under the map (engine/mapview.js nodeInfo)
function wallInfo(n, T) {
  if (n.type === 'kiln') {
    T('THE KILN', WALL.look.fg);
    T(npuBound() ? 'fire DIVINE letters to charge the NPU.' : 'fire your DIVINE letters into the NPU.');
    T(kwKeys(KILN_RECIPES.NPU).map(ch => KILN_RECIPES.NPU.counts[ch] + ' ' + ch).join(', ') + '. one recipe.', C.mid);   // (9 G, 9 0, 9 D)
  } else {
    T("ASHLAR // HIRAM'S NODE", C.danger);
    T('the cult, on the wall. their hardline into LIMBO.');
    T(npuMade() ? 'the NPU is ready.' : 'you need the NPU first.', C.mid);
  }
}

// ---------- THE KILN's fill and its craft (its screen, THE WHEEL: engine/kiln_view.js; the NPU itself: engine/npu.js) ----------
// the letters in THE KILN so far, a count a letter, and at: the wheel's spots they're in (kept in the save: they've
// left your stock, and a reload mustn't lose them). Reading it doesn't make save.kiln; kilnPut does.
const kilnFill = () => save.kiln || { G: 0, '0': 0, D: 0 };
const kilnRec = () => (st.kiln && st.kiln.rec) || KILN_RECIPES.NPU;
// what you hold of a recipe's letter: DIVINE ones are save.divine (engine/limbo.js); any other is a comp (engine/bench.js)
const kilnHave = ch => DIVINE_LETTERS.includes(ch) ? divineHave(ch) : benchSave().letters[ch] || 0;
function kilnSpend(ch) {
  if (DIVINE_LETTERS.includes(ch)) divineSave()[ch] = divineHave(ch) - 1;
  else { const l = benchSave().letters; l[ch] = Math.max(0, (l[ch] || 0) - 1); }
}
// a letter goes in (engine/kiln_view.js kilnPut, which checked it can): out of your stock, into the fill at wheel spot i
function kilnStore(ch, i) {
  const f = save.kiln || (save.kiln = { G: 0, '0': 0, D: 0, at: [] });
  kilnSpend(ch);
  f[ch] = (f[ch] || 0) + 1; (f.at || (f.at = [])).push(i);
  persist();
}
const kilnFull = () => Object.entries(kilnRec().counts).every(([ch, n]) => (kilnFill()[ch] || 0) >= n);
// You can leave once you've made the NPU (this run, or one you already have). TH3 K1LN: whenever (it's not firing).
const kilnCanLeave = () => !!(st.kiln && !st.kiln.fire && !st.kiln.scene && (st.kiln.done || npuMade() || kilnRun()));   // (scene: CUTSCENE 4 on its way: engine/quests.js helloKiln. Code review H6)

// FIRE: the shape melts down and the part rises (engine/kiln_view.js draws it), then it's the NPU
function kilnFire() {
  const k = st.kiln;
  if (!k || k.fire || k.done) return;
  if (!kilnFull()) { kilnNo('> not yet: every spot lit first.', C.mid); return; }
  if (npuWaiting()) { kilnNo("> you have an NPU. it isn't bound yet."); return; }   // (nothing to charge till HIRAM binds it)
  k.fire = performance.now(); k.pick = false; Sound.kilnFire(kilnFireMs() / 1000);
  setMsg('> fire.', C.money);
  setTimeout(() => { if (st.kiln === k && k.fire) kilnCraft(); }, kilnFireMs());
}
function kilnCraft() {
  const k = st.kiln;
  save.kiln = null;
  k.made = npuCraft();   // (engine/npu.js: a new chip, or a charge for the bound one)
  k.fire = 0; k.done = performance.now();
  if (k.made === 'charged') Sound.kilnCharge(); else Sound.kilnMade();
  setMsg(k.made === 'charged' ? `> the NPU drinks it in. ${save.npu.left} clicks.` : '> the NPU. still hot.', C.money);
  if (st.run) saveRun();
  helloKiln(k.made);   // HELLO WORLD: CUTSCENE 4 (engine/quests.js)
}
function kilnLeave() {
  if (!kilnCanLeave() || st.transitioning) return Sound.deny();
  if (kilnRun()) return swapTo(() => { st.kiln = null; cashOut(); });   // (TH3 K1LN: THE KILN is all there is)
  swapTo(() => { st.kiln = null; toMap(); });
}
// [ BUILD G0D.exe ]: with the NPU in your deck, a G, a 0 and a D make the gear (engine/npu.js)
function kilnGear() {
  const r = npuBuildGear();
  if (r.why) { kilnNo('> ' + r.why); return; }
  Sound.buy();
  setMsg(`> G0D.exe -> ${r.where === 'locker' ? 'your locker' : 'your ' + r.where}.`, C.money);
}

// ---------- ASHLAR's node: the cult fight (engine/cultfight_view.js; batch 7) ----------
function openAshlar(node) {
  if (!npuMade()) {   // (back from a reload before the NPU: the kiln first, and you're on its node again)
    const run = st.run;
    if (run.visited[run.visited.length - 1] === node.id) run.visited.pop();
    run.at = WALL.kiln; saveRun();
    setMsg('> the door wants the NPU. back to THE KILN.', C.danger);
    return openKiln(run.map[WALL.kiln]);
  }
  st.run.pending = { kind: 'ashlar', id: node.id }; saveRun();   // (a reload starts the fight again: engine/menus.js resumeRun)
  cfOpen(0, { node });   // stage 0, THE PASSWORD, then stage 1, THE REAPING, then stage 2, HIRAM; beating him ends on JACK OUT
}
