// NeoN+1 engine/wall.js: TH3 W4LL, ASHLAR's seed, on the wall between LIMBO and the rest of the net (docs/QUESTS.md
// "HELLO WORLD, the outline", 5; docs/BACKLOG.md HELLO WORLD batch 6). One sector, two big art nodes: THE KILN, where
// your DIVINE letters (9 G, 9 0, 9 D: engine/limbo.js) are fired into the NPU, then ASHLAR's node, the cult fight.
// This is the plain KILN (Greg, 2026-12-09: the real game waits for mockups): three 3x3 letters you fill with your
// G, 0 and D, one recipe, and no leaving till the NPU's crafted. The fight goes in at ASHLAR's node in batch 7; till
// then it's a placeholder that jacks you out. The NPU itself (bound, slotted, its clicks): engine/npu.js.
// TH3 K1LN (batch 8): the solo KILN seed, just THE KILN, as the sector's top, to charge the NPU (and build G0D.exe gear).
// The seed's entry: engine/seeds.js SEED_DEFS.wall (typed TH3W4LL: seeds are letters and digits, engine/core.js
// cleanSeed). engine/map.js addSector calls wallSector; engine/mapview.js draws the art nodes (wallMapNode); engine/
// run.js enterNode opens them.
// Needs engine/seeds.js, engine/map.js and engine/limbo.js first.
'use strict';
NEON_FILES.push(['engine/wall.js', 'v16.85']);

const WALL = {
  kiln: '2:1', ashlar: '5:1',   // the two nodes (step:lane). ASHLAR's is the sector's top: bossIdOf(0)
  order: [6, 7, 8, 3, 4, 5, 0, 1, 2],   // a letter's pieces fill from the bottom up, like clay in a kiln
  fire: 1100,   // FIRE IT: the letters glow this long, then they're the NPU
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
    T('9 G, 9 0, 9 D. one recipe.', C.mid);
  } else {
    T("ASHLAR // HIRAM'S NODE", C.danger);
    T('the cult, on the wall. their hardline into LIMBO.');
    T(npuMade() ? 'the NPU is ready.' : 'you need the NPU first.', C.mid);
  }
}

// ---------- THE KILN's fill (the NPU itself: engine/npu.js) ----------
// the letters in THE KILN so far (kept in the save: they've left your stock, and a reload mustn't lose them). Reading
// it doesn't make save.kiln (the screen reads it every frame); kilnPut does.
const kilnFill = () => save.kiln || { G: 0, '0': 0, D: 0 };
const kilnFull = () => DIVINE_LETTERS.every(k => (kilnFill()[k] || 0) >= 9);
// You can leave once you've made the NPU (this run, or one you already have). TH3 K1LN: whenever (it's not firing).
const kilnCanLeave = () => !!(st.kiln && !st.kiln.fire && (st.kiln.done || npuMade() || kilnRun()));

// ---------- THE KILN's screen ----------
function openKiln(node) {
  st.kiln = { node, t: { G: [], '0': [], D: [] }, log: ['> THE KILN. it runs hot.'], fire: 0, done: false, made: null };   // made: npuCraft's 'new' / 'charged'
  openPanel('THE KILN', kilnLines, null, { full: true });
  const h = k => kilnKey(k);
  h.typing = true;   // (G / 0 / D go to the kiln, not the game's keys)
  st.keyHandler = h;
}
const kilnSay = line => { const k = st.kiln; if (k) { k.log.push(line); k.log = k.log.slice(-3); } };
// one letter in (a tap on its block, or its key)
function kilnPut(ch) {
  const k = st.kiln, f = save.kiln || (save.kiln = { G: 0, '0': 0, D: 0 });
  if (!k || k.fire || k.done || st.transitioning) return false;
  if ((f[ch] || 0) >= 9) { Sound.deny(); kilnSay(`> ${ch}: full.`); return false; }
  if (divineHave(ch) <= 0) { Sound.deny(); kilnSay(`> no ${ch} left. LIMBO has more.`); return false; }
  divineSave()[ch] = divineHave(ch) - 1;
  f[ch] = (f[ch] || 0) + 1; k.t[ch][f[ch] - 1] = performance.now();
  persist(); Sound.slotIn();
  if (kilnFull()) kilnSay('> all 27 in. FIRE IT.');
  return true;
}
// [ FILL ]: every letter you can
function kilnFillAll() {
  let n = 0;
  for (const ch of DIVINE_LETTERS) while ((kilnFill()[ch] || 0) < 9 && divineHave(ch) > 0 && kilnPut(ch)) n++;
  if (!n) Sound.deny();
  else if (!kilnFull()) kilnSay(`> short: ${DIVINE_LETTERS.filter(ch => kilnFill()[ch] < 9).map(ch => `${9 - kilnFill()[ch]} ${ch}`).join(', ')}.`);
}
// FIRE IT: the letters glow, then they're the NPU
function kilnFire() {
  const k = st.kiln;
  if (!k || k.fire || k.done) return;
  if (!kilnFull()) { Sound.deny(); kilnSay('> not yet: 9 of each.'); return; }
  if (npuWaiting()) { Sound.deny(); kilnSay("> you have an NPU. it isn't bound yet."); return; }   // (nothing to charge till HIRAM binds it)
  k.fire = performance.now(); Sound.whoosh();
  setTimeout(() => { if (st.kiln === k) kilnCraft(); }, WALL.fire);
}
function kilnCraft() {
  const k = st.kiln;
  save.kiln = null;
  k.made = npuCraft();   // (engine/npu.js: a new chip, or a charge for the bound one)
  k.fire = 0; k.done = performance.now();
  Sound.buy(); benchConfetti(Math.floor(L.wc / 2), 9, 18);
  kilnSay(k.made === 'charged' ? `> the NPU drinks it in. ${save.npu.left} clicks.` : '> the NPU.');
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
  if (r.why) { Sound.deny(); return kilnSay('> ' + r.why); }
  Sound.buy();
  kilnSay(`> G0D.exe -> ${r.where === 'locker' ? 'your locker' : 'your ' + r.where}.`);
}
function kilnKey(k) {
  if (k === 'g' || k === '0' || k === 'd') { kilnPut(k.toUpperCase()); return true; }
  if (k === 'enter' || k === ' ') { if (kilnFull()) kilnFire(); else kilnFillAll(); return true; }
  return false;
}
// A big letter, 3x3, its pieces in as far as n (the rest an empty cell). t: when each went in (a new one flickers).
const KILN_LIGHTUP = () => FX.look('lightup', { stagger: 0, share: 0.3 });
function kilnBlock(ctx, x, y, ch, n, t, { fire = 0, made = 0 } = {}) {
  const now = ctx.now, L0 = WALL.look;
  for (let p = 0; p < 9; p++) {
    const px = p % 3, py = Math.floor(p / 3), k = WALL.order.indexOf(p);
    if (k >= n) { ctx.bg(x + px, y + py, 1, L0.empty, 1); ctx.put(x + px, y + py, '·', C.dim, 'board'); continue; }
    const age = t[k] ? now - t[k] : 1e9;
    let inv = FX.lightUp(p, age, 0, KILN_LIGHTUP(), hh).inv;   // a piece going in glitches a moment (the library's LIGHT-UP, all at once and more)
    let fg = n >= 9 ? L0.hot : L0.fg, bg = L0.bg;
    if (fire) { const e = (now - fire) / WALL.fire; inv = hh(p + ch.charCodeAt(0), Math.floor((now - fire) / 70)) < 0.2 + e * 0.6; fg = C.bright; bg = LIMBO.red; }
    if (made && now - made < 500) inv = hh(p + 5, Math.floor((now - made) / 50)) < 0.4;
    ctx.cells.push({ ch, cx: x + px, cy: y + py, col: inv ? bg : fg, own: 'board', bold: true, piece: { ch, px, py, n: 3, bg: inv ? fg : bg, a: 1 } });
  }
}
function kilnLines(T, B, X) {
  const k = st.kiln;
  if (!k) return;
  X({ h: 3, draw: (ctx, y) => {
    ctx.put(0, y, 'NeoN+1', C.accent, 'hud');
    ctx.put(0, y + 1, rule(L.wc), C.dim, 'hud');
    const where = kilnRun() ? 'TH3 K1LN // ' : 'TH3 W4LL // ';
    ctx.put(0, y + 2, where, C.mid, 'hud'); ctx.put(where.length, y + 2, 'THE KILN', WALL.look.fg, 'hud');
    if (kilnCanLeave()) wayOutBtn(ctx, L.wc - 9, y, '[LEAVE >]', 'kileave', kilnLeave, ctx.now || performance.now());   // (engine/scene.js; only once the NPU's made)
  } });
  T('');
  T(k.done ? 'ONE RECIPE: DONE.' : npuBound() ? 'ONE RECIPE: A CHARGE' : 'ONE RECIPE: THE NPU', C.bright);
  T(k.done ? '' : npuBound() ? `9 of each: +${NPU.clicks} clicks for the NPU.` : '9 of each, into the clay.', C.mid);
  T('');
  const f = kilnFill(), mid = Math.floor(L.wc / 2), xs = [mid - 8, mid - 1, mid + 6];
  X({ h: 5, draw: (ctx, y) => {
    const word = k.done ? ['N', 'P', 'U'] : DIVINE_LETTERS;
    word.forEach((ch, i) => {
      const src = DIVINE_LETTERS[i];
      kilnBlock(ctx, xs[i], y, ch, k.done ? 9 : f[src] || 0, k.done ? [] : k.t[src], { fire: k.fire, made: k.done });
      if (k.done) return;
      const s = `${src} ${f[src] || 0}/9`;
      ctx.put(xs[i] + 1 - Math.floor(s.length / 2), y + 4, s, (f[src] || 0) >= 9 ? WALL.look.hot : C.mid, 'board');
      if (!k.fire && (f[src] || 0) < 9) ctx.addHit(xs[i], y, 3, 3, { kind: 'btn', id: 'kiln' + src, noFocus: true, onTap: () => kilnPut(src) });
    });
  } });
  if (k.done && k.made === 'charged') {
    T('the NPU, charged:', C.text);
    T(`${save.npu.left} clicks for G0D.exe.`, LIMBO.red);
    T(npuSlotted() ? 'it lights up in your deck.' : 'slot it in your deck: the G0D socket.', C.mid);
  } else if (k.done) {
    T("out of THE KILN, it's just the chip.", C.text);
    T("it isn't G0D.exe yet: it won't bind.", C.text);
    T('something here is binding one already.', C.mid);
  } else {
    T(`you have:  ${divineCount()}`, LIMBO.red);
    T('tap a letter, or type G 0 D.', C.dim);
    T('');
  }
  T('');
  for (const ln of k.log) T(ln, C.mid);
  for (let i = k.log.length; i < 3; i++) T('');
  T('');
  if (npuSlotted()) B(`[ BUILD G0D.exe · ${DIVINE_LETTERS.join(' ')} ]`, 'kilngear', kilnGear);   // (the gear: engine/npu.js)
  if (k.done) return;
  if (kilnFull()) X({ box: true, text: 'F I R E   I T', sub: k.fire ? '- firing -' : '- the NPU -', id: 'kilnfire', minW: 22, disabled: !!k.fire, onTap: kilnFire });
  else X({ box: true, text: 'F I L L', sub: '- every letter you have -', id: 'kilnfill', minW: 22, onTap: kilnFillAll });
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
  cfOpen(0, { node });   // stage 0, THE PASSWORD, then stage 1, THE REAPING, then stage 2, HIRAM; beating him ends on JACK OUT
}
