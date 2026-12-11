// NeoN+1 engine/heaven.js: H3AV3N in the real game (docs/QUESTS.md, step 11 and "G0D's fights"). Built a step at a time
// (the user, 2026-10-30: work the G0D prototype into the engine):
//   1. heaven's sector 2 as a real sector map: 3 rows of corps, the MAZE right under G0D, a market off to the side
//      (after the maze), G0D in the boss spot. The editor's g0d tab jumps there.
//   2. G0D MAZE as a real corp (the corp kit): real layers, node tiles, wipes, mods; its own rules (the codex order).
//   3+. (next) the fight as the boss, the fake win, the final stand, the collapse.
// Split (code review F2): THE MOLD IN THE CORPS: engine/heaven_mold.js; CERBERUS: engine/cerberus.js; the fake win,
// G0D dying and the collapse: engine/heaven_end.js.
// The heaven corps aren't in CORPS (so they never come up in a normal run): corpDef looks here too (engine/corps.js).
'use strict';
NEON_FILES.push(['engine/heaven.js', 'v16.97']);

const HEAVEN = {};

// ---------------- The sector ----------------
// Sector s (heaven's second): rows 1-3 corps (deep ones), row 4 the maze (one node), row 5 G0D, a market beside it that
// the maze leads to (you can go there after the maze, then on to G0D).
function addHeavenSector(nodes, seed, s) {
  const r = rngFor(seed, 'heaven', s), base = SECTOR_STEPS * s;
  for (const id of Object.keys(nodes)) if (nodes[id].sector === s && nodes[id].step > base) delete nodes[id];
  const add = (step, lane, type, extra = {}) => { const id = `${step}:${lane}`; nodes[id] = Object.assign({ id, step, lane, sector: s, type, next: [] }, extra); return nodes[id]; };
  for (let ls = 1; ls <= 3; ls++) {
    const corps = pickCorps(r, 5, 3);
    [0, 1, 2].forEach(lane => add(base + ls, lane, 'corp', { corp: corps[lane], tier: 4 }));
  }
  for (const n of Object.values(nodes)) if (n.sector === s && n.type === 'corp' && n.step > base && !n.heaven) n.mod = 'mold';   // THE DEEP M0LD on every corp here (batch 2)
  const maze = add(base + 4, 1, 'corp', { corp: 'maze', tier: 4, heaven: 'maze' });
  const g0d = add(base + 5, 1, 'final', { corp: 'g0d', tier: 5, heaven: 'g0d' });
  const shop = add(base + 5, 0, 'shop', { heaven: 'shop' });
  const start = Object.values(nodes).find(n => n.step === base && (n.type === 'start' || n.type === 'final'));
  if (start) start.next = [0, 1, 2].map(l => `${base + 1}:${l}`);
  for (let ls = 1; ls <= 2; ls++) for (const lane of [0, 1, 2]) {
    const n = nodes[`${base + ls}:${lane}`];
    n.next.push(`${base + ls + 1}:${lane}`);
    for (const d of [-1, 1]) if (lane + d >= 0 && lane + d < 3 && r() < 0.45) n.next.push(`${base + ls + 1}:${lane + d}`);
  }
  for (const lane of [0, 1, 2]) nodes[`${base + 3}:${lane}`].next.push(maze.id);   // every road leads into the maze
  maze.next.push(g0d.id, shop.id);
  shop.next.push(g0d.id);
  g0d.ev = 'deepmold';   // (its event card: data/events.js)
  return nodes;
}
// ---------------- H3AV3N as a seed (the user, 2026-10-31; docs/QUESTS.md "H3AV3N as a seed you can play") ----------------
// Type H3AV3N and the run is a QUEST run: you start with nothing, b0y on your side. Sector 1 is a normal sector (rolled
// from the seed, its market stocked for what's coming: QUEST_STOCK); its uplink is broken (no fee, no cash out); sector 2
// is heaven (addHeavenSector: the corps, the maze, the shop, G0D). A QUEST run isn't scored (like practice) until you've
// beaten G0D once (save.beatG0D): then every seed replay counts. Its death retry starts the seed over, still QUEST.
// (the quest seeds, H3AV3N's rules among them: engine/seeds.js SEED_DEFS)
// Sector 1's market on the H3AV3N seed (the user's list): PATCH always (a few), BUFFER always, two of the rest
const QUEST_STOCK = { patches: 3, gear: ['shoe', 'frag', 'wall', 'warp', 'call', 'stim', 'zeroday', 'swap'], mods: ['buffer'] };
// Sector 1's M0LD on the H3AV3N seed (data/events.js 'mold'): its share of the corps, and the event (its card)
function questMold(run) {
  questLayout(run);
  if (!save.heavenSeen) { save.heavenSeen = true; persist(); }   // (the H3AV3N feats show on THE BOARD from now on)
  const r = rngFor(run.seed, 'mold', 0);
  const pool = shuffle(Object.values(run.map).filter(n => (n.sector || 0) === 0 && n.type === 'corp').sort((a, b) => a.step - b.step || a.lane - b.lane), r);
  for (const n of pool.slice(0, Math.max(1, Math.round(SECTOR_EVENTS.mold.share * pool.length)))) n.mod = 'mold';
  const boss = run.map[bossIdOf(0)];
  if (boss) { boss.ev = 'mold'; boss.corp = 'cerberus'; }   // (its boss: CERBERUS)
}
// Sector 1's map on the seed (the user's playtest, 2026-10-31): the cache goes over to the right of its row (not the one
// thing right after the market); no TUMBLER (its locks); no corp twice (the higher one is swapped out).
const QUEST_NO_CORPS = ['tumbler'];
function questLayout(run) {
  const r = rngFor(run.seed, 'questmap', 0), s0 = Object.values(run.map).filter(n => (n.sector || 0) === 0);
  const cache = s0.find(n => n.type === 'cache'), right = cache && s0.find(n => n.step === cache.step && n.lane === 2 && n.type === 'corp');
  if (cache && right && cache.lane !== 2) {   // swap what they are (their places and links stay)
    const keep = ['id', 'step', 'lane', 'sector', 'next'], a = {}, b = {};
    for (const k of Object.keys(cache)) if (!keep.includes(k)) { a[k] = cache[k]; delete cache[k]; }
    for (const k of Object.keys(right)) if (!keep.includes(k)) { b[k] = right[k]; delete right[k]; }
    Object.assign(cache, b); Object.assign(right, a);
  }
  const seen = new Set();
  for (const n of s0.filter(o => o.type === 'corp').sort((x, y) => x.step - y.step || x.lane - y.lane)) {
    if (!QUEST_NO_CORPS.includes(n.corp) && !seen.has(n.corp)) { seen.add(n.corp); continue; }
    const used = new Set(s0.map(o => o.corp)), pick = pickCorps(r, n.tier || 1, 12).find(k => !used.has(k) && !QUEST_NO_CORPS.includes(k));
    if (pick) { n.corp = pick; seen.add(pick); }
  }
}
// Sector 1's data cache on the seed: the CACHE KEY's extra loot, a legendary mod, and a purple (aimed) WARP: crack the
// cache, then warp back down to the corps you passed.
function questCacheOptions(r) {
  const isLeg = k => MODS[k].tiers ? MODS[k].tiers.some(t => t.rarity === 'legendary') : MODS[k].rarity === 'legendary';
  let legend = modsFound('gen', 'minor').filter(isLeg); if (!legend.length) legend = modsOfKind('gen', 'minor').filter(isLeg);   // (none found yet: any)
  const opts = shuffle(legend.filter(k => !has(k) || !modMaxed(k)), r).slice(0, 1).map(key => ({ key, tier: MODS[key].tiers ? MODS[key].tiers.findIndex(t => t.rarity === 'legendary') : 0 }));
  return opts.concat([{ kind: 'gear', key: 'warp', tier: 1, n: 1 }]);
}
const questMarket = node => !!(st.run && st.run.quest === 'h3av3n' && (node.sector || 0) === 0);
// The editor's jump (TESTING / g0d tab): a practice run whose first sector is heaven's sector 2.
function heavenSetup() {
  const run = st.run;
  if (!run) return;
  run.heaven = true;
  addHeavenSector(run.map, run.seed, 0);
  st.mapSel = null;
}

// ---------------- G0D MAZE: a corp ----------------
// The right path is the codex order: PROMPT, DIAMOND, THE CROSS, STORAGE UNIT, UPLINK, THE WATCHER (G0DF_SEQ). Every
// node is a perfect (+1 INT, pays). Off the path everything is wrong; G0DF.mazeLost wrong layers deep, the next tap
// costs 1 INT and sends you back to the start. The clock: out, -1 INT, and it starts again (it holds through the wipes,
// like every corp's). Nodes per layer: G0DF.mazeNodes by depth. Labels: 2A, 3C... (the depth and the node you took).
HEAVEN.maze = {
  key: 'maze', name: 'G0D MAZE', letter: '#', level: 5,
  intel: '"prompt. diamond. cross. st#%age. upl@#k. wa%#..."',
  tell: null, pay: 0.6, timer: 6, noLoot: true, noOdds: true, mapLine: '> mapping layers ....... ??? ok',   // (its 200 layers are just "keep going": don't say so)
  // out of the maze: a real rewards screen (round 2 of the feedback: "more of a success thing")
  reward(c) {
    const run = st.run, r = rngFor(run.seed, 'mazereward', c.node.id);
    // (the user's playtest: better loot) a blue BUFFER if you don't have one (the next step if you do), a good gear stack
    // (rare or better), and a mod
    const buf = modMaxed('buffer') ? [] : [{ key: 'buffer', tier: has('buffer') ? upgradeTo('buffer', modTier('buffer')) : 1 }];
    let gear = rewardGear(r); for (let k = 0; k < 8 && (GEAR_STEP[ITEMS[gear.key].rarity] || 0) < 2; k++) gear = rewardGear(r);
    const options = buf.concat([gear], pickMods(r, modsFound('gen', 'minor'), 3 - buf.length - 1, buf));
    Sound.bossWin(); flash(G0DF_BLUE, 0.25, 0.6); shake(5, 0.35);
    openChoice({ reveal: true, title: 'MAZE CLEARED', col: G0DF_BLUE, head: [['G0D MAZE', C.text], ['the eye is right above you.', C.mid]], by: profile(), options,
      skipLabel: `[ SKIP  +${earnInt(ECON.skip.boss)}cr ]`, onSkip: () => { const cr = earnInt(ECON.skip.boss); earn(cr, run); Sound.loot(); },
      msg: { text: '> b0y: we made it. G0D is right up there.', col: G0DF_BLUE } });
  },
  layerMsg: (lv, c) => {
    if (!G0DF.boy || !c.maze) return `> layer ${c.maze ? c.maze.label : ''}. ${lv.n} ways on.`;   // (the user, 2026-10-31: his name clue every layer; [b] brings out his cursors, pointing)
    const words = ['prompt', 'diamond', 'the cross', 'storage unit', 'uplink', 'the watcher'];   // (his tags name the glyphs now: the terminal just says what is next)
    return { text: c.maze.lost ? '> b0y: hm. not sure about this.' : '> b0y: ' + words[c.maze.path] + ' next.', col: G0DF_BLUE };
  },
  // b0y in the maze: two cursors on nodes (the one you're after among them), a v over each, the glyph's name in his tag;
  // they come together on it; he hides when he's resting. (G0DF.boy off: no b0y.) His cursor is the hackers' one
  // (engine/hackers.js drawHkCursor; Greg, 2026-11-06), on the node's bottom edge, not its middle like theirs.
  overlay(ctx, lv, now) {
    const c = st.corp;
    if (!G0DF.boy || !c || !c.maze || !lv) return;
    if (!(c.boyCall && now < c.boyCall)) { c.boy = null; return; }   // (batch 2: he only comes out when you call him: [b])
    if (st.busy || lv.tiles.some(t => t.state === 'safe')) { c.boy = null; return; }   // a node's been taken: he clears out (the next layer starts him fresh)
    if (!c.boy || c.boyLv !== lv) { c.boy = g0dfBoyNew(); c.boy.until = now + 300; c.boyLv = lv; }
    const dt = Math.min(0.05, (now - (c.boyLast || now)) / 1000); c.boyLast = now;
    const corner = t => { const o = tileOrigin(t); return { x: o.tx + 3, y: o.ty + TILE_H - 1, t, name: g0dfGlyphName(t.glyph) }; };   // on the node's bottom edge (the glyph is the clue: he doesn't cover it); the glyph name on his tag
    const open = lv.tiles.filter(t => t.state === 'closed'), real = lv.tiles[lv.safe];
    g0dfBoyTick({ boy: c.boy }, now, dt, { right: !c.maze.lost && real && real.state === 'closed' ? corner(real) : null, others: open.filter(t => t !== real).map(corner) });
    const b = c.boy;
    if (b.phase === 'rest' || (b.phase === 'hold' && now > b.until - 900)) return;   // resting: hidden
    const two = b.curs.slice(0, 2);
    two.forEach((cu, i) => {
      if (i > 0 && Math.abs(cu.x - two[0].x) < 0.7 && Math.abs(cu.y - two[0].y) < 0.7) return;   // (together on one node: one cursor)
      drawHkCursor(ctx.put, ctx.bg, Math.round(cu.x - 1), Math.round(cu.y), 'b0y', { say: cu.tag || null });
      const settled = Math.abs(cu.x - cu.tx) < 0.5 && Math.abs(cu.y - cu.ty) < 0.5;
      if (settled && cu.at && cu.at.t && cu.at.t.state === 'closed') { const o = tileOrigin(cu.at.t); drawHkPoint(ctx.put, ctx.bg, o.tx + 3, o.ty - 1, 'b0y', now, i); }
    });
  },
  rules: () => 'follow the codex. every node is a perfect.',
  bossDesc: '',
  counts: () => Array.from({ length: 200 }, () => G0DF.mazeNodes[0]),
  onEnter(c) {
    c.maze = { depth: 1, path: 0, lost: 0, label: '1A' };
    if (!save.mazeTold) { save.mazeTold = true; persist(); CALL_QUEUE.push({ who: 'b0y', lines: QUEST_LINES.mazeIntro, hold: true }); }   // the first time in: b0y on the pattern (data/quests.js). hold: the maze's 6s clock waits while you read (engine/run.js updateTimer)
  },
  progLabel: c => (c.maze ? 'LAYER ' + c.maze.label : ''),
  // the right node (if you're on the path) wears the next glyph; the rest are random, now and then another path glyph
  dress(lv, k) {
    const c = st.corp, m = c.maze || (c.maze = { depth: 1, path: 0, lost: 0, label: '1A' }), seq = G0DF_SEQ();
    const seqSet = new Set(seq.map(g => g.join('|')));
    const pool = shuffle(MOTIFS.filter(g => !seqSet.has(g.join('|'))), k.r);
    k.tiles.forEach((t, i) => {
      t.glyph = pool[i % pool.length];
      if (k.r() < 0.3) { const others = seq.filter((_, j) => j !== m.path); t.glyph = others[Math.floor(k.r() * others.length)]; }
    });
    if (!m.lost) k.real.glyph = seq[m.path];
    else if (seqSet.has(k.real.glyph.join('|')) && sameGlyph(k.real.glyph, seq[m.path])) k.real.glyph = pool[pool.length - 1];
  },
  // every tap: the path, then the layer passes (a perfect), or a dead end sends you back (no perfect)
  tap(t, i) {
    const c = st.corp, lv = st.lv, m = c.maze, run = st.run;
    const letter = String.fromCharCode(65 + lv.tiles.filter(o => o.cell < t.cell).length % 26);
    const nextSize = () => G0DF.mazeNodes[Math.min(m.depth - 1, G0DF.mazeNodes.length - 1)];
    if (m.lost >= G0DF.mazeLost) {   // too deep: back to the start
      hurt(1);
      Object.assign(m, { depth: 1, path: 0, lost: 0, label: '1A' });
      flash(C.danger, 0.35, 0.8); shake(10, 0.5);
      setMsg('> dead end. back to the start. -1 INT.', C.danger);
      grantFeat('mazelost');   // (LOST: the heaven feats)
      if (run.integrity <= 0) { die(); return true; }
      c.counts[c.idx + 1] = nextSize();
      lv.payCut = 1; lv.scanned = true;   // (no perfect, no pay)
      onSafe(t);
      return true;
    }
    if (t === lv.tiles[lv.safe] && !m.lost) {
      m.path++;
      if (m.path >= G0DF_SEQ().length) {   // out: the corp is done (no boss layer)
        c.idx = c.counts.length - 1;
        setMsg('> out of the maze. the eye is right above you.', G0DF_BLUE);
        onSafe(t);
        return true;
      }
      if (m.path === G0DF_SEQ().length - 1) setMsg('> b0y: one more. the watcher.', G0DF_BLUE);
    } else {
      m.lost++;
      setMsg('> b0y: ' + G0DF_LINES.boyLost[Math.min(m.lost - 1, G0DF_LINES.boyLost.length - 1)], G0DF_BLUE);
    }
    m.depth++; m.label = `${m.depth}${letter}`;
    c.counts[c.idx + 1] = nextSize();
    onSafe(t);
    return true;
  },
  // the clock runs out: -1 INT, it starts again (no random tap)
  clockOut() {
    hurt(1);
    setMsg('> the clock ran out. -1 INT.', C.danger);
    if (st.run.integrity <= 0) return die();
    st.timer = makeTimer();
  },
};

// ---------------- Step 3: G0D's node. The wake-up, then the fight ----------------
// The wake-up v3 (the user, 2026-10-30: "pace it out more"; docs/QUESTS.md "The wake-up v3"). You breach and the sector
// map turns into things that move. It's the fight's own screen from the first frame (st.mode 'g0df', p.wake): the map
// is a snapshot of whatever heaven's map shows (its nodes, labels, links, G0D's node: nothing hard-coded), drawn here;
// the fight's real mold rises over it; once it's covered, the fight is already under it and taps work. The beats (ms):
//   G0D's node shivers, breaks out of the grid and opens into an eye; it floats up near the top, firing traces.
//   His bar: G..0..D drop in, red dust off each one as it lands; then the bar fills out both ways.
//   The other nodes wake one at a time, unevenly (x...x.x..xxxx): a shiver, their links snap (the dots burst), they
//   break free and wander, red traces behind them; a couple turn into eyes.
//   Red traces like lightning the whole time; where they burn out they leave the network behind (grey); then the
//   rest of the network fades in.
//   The mold, from the edges (the bottom most), covers the eye last. Then the fight.
const G0D_WAKE = { shiver: [250, 1100], rise: 1100, letters: [1500, 380], fall: 450, fill: [2750, 1300], nodes: [2600, 7600], tension: 700,
  circuit: [5200, 2800], mold: [7000, 4800], grow: 600, ms: 12600, beat: 700 };
function g0dWakeStart(node) {
  const run = st.run;
  if (!run || st.g0df) return;
  const snap = G0DF.skipCine ? null : g0dWakeSnap(node);   // (before the map changes: what it showed)
  run.at = node.id; if (!run.visited.includes(node.id)) run.visited.push(node.id);   // (you're at G0D now)
  st.mapSel = null;
  run.pending = { kind: 'g0d', id: node.id }; saveRun();   // (a reload comes back to the fight: engine/menus.js resumeRun. toMap clears it)
  g0dfStart('fight', { real: true, node, startInt: run.integrity, startCr: run.credits, wake: snap, noWipe: !!snap });
}
// The sector map as it is on screen: its nodes (board cells) and the link dots between them.
function g0dWakeSnap(boss) {
  const run = st.run, map = run.map, mv = st.mapView || { row: sectorViewRow(run.sector) };
  const pos = n => ({ x: mapX(n), row: mapRowOf(n) }), inView = row => row - mv.row >= -0.01 && row - mv.row <= SECTOR_ROWS - 0.99;
  const nodes = [], dots = [];
  for (const n of Object.values(map)) {
    const p = pos(n); if (!inView(p.row)) continue;
    const visited = run.visited.includes(n.id);
    nodes.push({ id: n.id, x: p.x - 1, y: p.row - mv.row, label: nodeLabel(n), cc: visited ? null : corpIconCols(n), visited, boss: n.id === boss.id });
  }
  for (const n of Object.values(map)) for (const id of n.next) {
    const m = map[id]; if (!m) continue;
    for (const d of linkDots(pos(n), pos(m))) if (inView(d.row)) dots.push({ x: d.x, y: d.row - mv.row, ch: d.ch || '·', a: n.id, b: m.id });
  }
  return { nodes, dots };
}
// (engine/g0dfight.js g0dfFightStart, with a snapshot: the fight is set up, its mold held back in f.target)
function g0dWakeNew(p, snap) {
  const f = p.fight, W = f.W, H = f.H, [n0, n1] = G0D_WAKE.nodes, hs = FX.hs;
  const boss = snap.nodes.find(o => o.boss) || { id: '-', x: Math.floor(W / 2) - 1, y: 0, label: '(@)', boss: true };
  boss.ex = boss.x + 1; boss.ey = boss.y;
  const others = shuffle(snap.nodes.filter(o => !o.boss), Math.random);
  others.forEach((o, k) => {
    const u = others.length > 1 ? k / (others.length - 1) : 0;
    o.wake = n0 + (n1 - n0) * (1 - Math.pow(1 - u, 1.9)) + (k ? rand(-150, 150) : 0);   // x...x.x..xxxx: far apart at first, then all at once
    o.vx = 0; o.vy = 0; o.turnAt = 0; o.gid = Math.random() * 1000;
  });
  others.slice(1).filter((_, k) => k % 3 === 1).slice(0, 2).forEach(o => { o.eyeAt = o.wake + G0D_WAKE.tension + rand(900, 1500); });   // a couple turn into eyes
  const wakeOf = new Map(others.map(o => [o.id, o.wake]));
  for (const d of snap.dots) {   // a link snaps when the first of its two ends breaks free
    const ts = [d.a, d.b].map(id => id === boss.id ? G0D_WAKE.shiver[1] - G0D_WAKE.tension : wakeOf.get(id)).filter(t => t != null);
    d.at = (ts.length ? Math.min(...ts) : rand(n0, n1)) + G0D_WAKE.tension;
  }
  // the mold: when each cell starts to grow. From the edges, the bottom first, the top last; the eye's home very last.
  const home = { x: Math.floor(W / 2), y: 3 }, at = new Float32Array(W * H);
  let hi = 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const d = Math.min((H - 1 - y) * 0.9, x * 0.8, (W - 1 - x) * 0.8, y * 2.2) + hs(x * 7.3 + y * 3.1) * 2.5;
    at[y * W + x] = d; hi = Math.max(hi, d);
  }
  const [m0, m1] = G0D_WAKE.mold;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, nearEye = Math.abs(x - home.x) <= 6 && Math.abs(y - home.y) <= 2;
    at[i] = m0 + m1 * (nearEye ? 0.9 + 0.1 * hs(x + y * 9.1) : 0.86 * at[i] / hi);
  }
  return { e: 0, boss, home, nodes: others, dots: snap.dots, traces: [], lit: new Map(), moldAt: at, said: {} };
}
const g0dWakeShake = (k, now, seed) => k <= 0 ? [0, 0] : [(FX.hs(seed + Math.floor(now / 45)) - 0.5) * k * 0.9, (FX.hs(seed * 3.3 + Math.floor(now / 45)) - 0.5) * k * 0.35];
function g0dWakeTick(p, now, dt) {
  const w = p.wake, f = p.fight, W = f.W, H = f.H, B = w.boss, [s0, s1] = G0D_WAKE.shiver;
  w.e += dt * 1000;
  const e = w.e, say = Seq.cue(w, e);
  say('a', 450, () => g0dSay('i was grown for this.'));   // (THE MESH: G0DF_LINES, engine/g0dfight.js)
  say('break', s1, () => g0dWakeBurst(w, B, true));
  [0, 1, 2].forEach(i => say('L' + i, G0D_WAKE.letters[0] + i * G0D_WAKE.letters[1] + G0D_WAKE.fall, () => g0dWakeLand(i)));
  say('fill', G0D_WAKE.fill[0], () => Sound.bossBuild());
  say('b', 4700, () => g0dSay('every node is a root of mine.'));
  say('m', G0D_WAKE.mold[0], () => { Sound.alarm(); shake(5, 0.4); });
  say('c', 9200, () => g0dSay('you are standing in my garden.'));
  // the eye: up to its home near the top, then it hovers there (a little room, not much)
  if (e >= s1) {
    const k = clamp((e - s1) / G0D_WAKE.rise, 0, 1), ease = 1 - Math.pow(1 - k, 3);
    const hx = w.home.x + Math.sin(e / 900) * 2.5, hy = w.home.y + Math.sin(e / 1300) * 0.6;
    B.ex = B.x + 1 + (hx - (B.x + 1)) * ease; B.ey = B.y + (hy - B.y) * ease;
    w.eyeTr = (w.eyeTr || 0) + dt * (e < G0D_WAKE.mold[0] + G0D_WAKE.mold[1] ? 5 : 1);   // lightning out of it
    while (w.eyeTr >= 1) { w.eyeTr -= 1; g0dfTraceSpawn(w.traces, B.ex + rand(-2, 2), B.ey + rand(-1, 1), 1, 'box'); }
  }
  // the nodes: each wakes (a shiver), breaks free, wanders
  for (const o of w.nodes) {
    if (e < o.wake + G0D_WAKE.tension) continue;
    if (!o.free) {
      o.free = true; g0dWakeBurst(w, o, false);
      const a = Math.random() * Math.PI * 2, v = 3 + Math.random() * 2.5; o.vx = Math.cos(a) * v; o.vy = Math.sin(a) * v * 0.45; o.turnAt = now + 1200 + Math.random() * 1600;
    }
    if (o.eyeAt && e >= o.eyeAt && !o.eye) { o.eye = true; Sound.nodeOn(); }
    if (now > o.turnAt) { const a = Math.random() * Math.PI * 2, v = 2.5 + Math.random() * 2.5; o.vx = Math.cos(a) * v; o.vy = Math.sin(a) * v * 0.45; o.turnAt = now + 1500 + Math.random() * 2000; }
    const slow = o.eye ? 0.3 : 1;
    o.x += o.vx * dt * slow; o.y += o.vy * dt * slow;
    if (o.x < 1 || o.x > W - 4) { o.vx *= -1; o.x = clamp(o.x, 1, W - 4); }
    if (o.y < 1 || o.y > H - 2) { o.vy *= -1; o.y = clamp(o.y, 1, H - 2); }
    if (w.said.break && Math.abs(o.x + 1 - B.ex) < 6 && Math.abs(o.y - B.ey) < 2.5) { o.x += Math.sign(o.x + 1 - B.ex || 1) * 8 * dt; o.y += Math.sign(o.y - B.ey || 1) * 3 * dt; }   // out of the eye's way
    o.tr = (o.tr || 0) + dt * (o.eye ? 2.5 : 1.6);
    if (o.tr >= 1) { o.tr -= 1; g0dfTraceSpawn(w.traces, o.x + 1, o.y, 1, 'box'); }
  }
  // the links snap: their dots burst
  const snapped = w.dots.filter(d => !d.gone && e >= d.at);
  if (snapped.length) {
    for (const d of snapped) d.gone = true;
    if (!reduced()) explode(snapped.map(d => ({ ch: d.ch, x: pxX(d.x), y: pxY(BOARD_Y + d.y), col: pickR([C.dim, C.mid, C.dangerDim], Math.random) })), pxX(snapped[0].x), pxY(BOARD_Y + snapped[0].y), { power: 0.55, grav: 1.5, life: [0.4, 0.9] });
  }
  // the traces; where one burns out it leaves the network behind
  const before = new Set();
  for (const t of w.traces) for (const pt of t.pts) before.add(pt[0] + ',' + pt[1]);
  g0dfTraceTick(w.traces, dt, 1, W, H);
  const still = new Set();
  for (const t of w.traces) for (const pt of t.pts) still.add(pt[0] + ',' + pt[1]);
  for (const k of before) if (!still.has(k) && !w.lit.has(k)) w.lit.set(k, e);
  // the mold grows in (the fight's own, up to what the fight starts with)
  if (e >= G0D_WAKE.mold[0]) for (let i = 0; i < f.m.length; i++) {
    const k = (e - w.moldAt[i]) / G0D_WAKE.grow;
    if (k <= 0) continue;
    f.m[i] = Math.max(f.m[i], f.target[i] * Math.min(1, k));
    f.fresh[i] = k < 1 ? 0.8 : Math.max(0, f.fresh[i] - dt * 1.4);   // the growing edge, bright
  }
  if (e >= G0D_WAKE.ms) g0dWakeDone(p);
}
// A node breaks free (G0D's: it breaks the grid round it too): its letters burst
function g0dWakeBurst(w, o, boss) {
  if (boss) { Sound.shatter(); Sound.bossDrop(); shake(12, 0.6); flash(C.danger, 0.25, 0.5); }
  else { Sound.trap(); shake(3, 0.2); }
  if (reduced()) return;
  const cells = [...o.label].map((ch, k) => ({ ch, x: pxX(o.x + k), y: pxY(BOARD_Y + o.y), col: boss ? G0DF_RED : C.danger }));
  if (boss) for (let k = 0; k < 22; k++) cells.push({ ch: pickR(['·', '─', '│', '┼', '.', ':'], Math.random), x: pxX(o.x + 1 + rand(-6, 6)), y: pxY(BOARD_Y + Math.max(0, o.y + rand(-1, 2))), col: pickR([C.dim, C.mid, C.dangerDim, G0DF_RED], Math.random) });
  explode(cells, pxX(o.x + 1), pxY(BOARD_Y + o.y), { power: boss ? 0.9 : 0.5, grav: 1.4, life: [0.4, 1.0] });
}
// a letter of his bar lands: red dust off it
function g0dWakeLand(i, hard = false) {
  Sound.trap(); shake(hard ? 7 : 3, hard ? 0.3 : 0.15);
  if (hard) flash(G0DF_RED, 0.12, 0.25);
  if (reduced()) return;
  const x = Math.floor((L.wc - 5) / 2) + 1 + i, y = G0DF_BAR_ROW, cells = [];
  for (let k = 0; k < (hard ? 16 : 9); k++) cells.push({ ch: pickR(['.', ',', '`', "'", '·', '*'], Math.random), x: pxX(x + rand(-0.6, 0.6)), y: pxY(y), col: pickR([G0DF_RED, C.danger, C.dangerDim], Math.random) });
  explode(cells, pxX(x), pxY(y) - L.chh * 0.6, { power: 0.45, grav: 1.6, life: [0.35, 0.8] });
}
// Over: the fight, under the mold (it's the same mold). Its nodes go where the woken ones went.
function g0dWakeDone(p) {
  const w = p.wake, f = p.fight, now = performance.now();
  if (!w) return;
  f.m.set(f.target); f.fresh.fill(0); f.target = null;
  const spots = shuffle(w.nodes.slice(), Math.random);
  f.nodes.forEach((n, k) => { const o = spots[k % Math.max(1, spots.length)]; if (o) { n.x = clamp(o.x, 3, f.W - 6); n.y = clamp(o.y, 3, f.H - 3); } });
  f.traces = [];   // (the wake-up's run under the mold; the fight's draw on top of it: they'd pop out)
  f.nextHands = now + G0DF.handsEvery * 1000; f.nextLine = now + 8000; f.creepAt = 0;
  f.freshFrom = now;   // (the nodes' fresh-mold glow fades up from here)
  f.fightAt = now;   // (the music kicks in from here)
  p.wake = null;
  boySay('wtf. ok. start digging.');
}
// A tap skips it (after a beat; off by default: G0DF.tapSkip)
function g0dWakeSkip() { const p = st.g0df; if (p && p.wake && Seq.canSkip(p.wake.e, G0D_WAKE.beat)) g0dWakeDone(p); }
// The board while it wakes (buildG0df): top to bottom, each thing takes its cells; the mold over all of it
function g0dWakeDraw(p, put, bg, now) {
  const w = p.wake, f = p.fight, e = w.e, Y = BOARD_Y, hs = FX.hs, B = w.boss, [s0, s1] = G0D_WAKE.shiver;
  const moldOn = (x, y) => { const i = g0dfIdx(f, Math.round(x), Math.round(y)); return i >= 0 && f.m[i] >= 0.6; };
  const taken = new Set(), key = (x, y) => Math.round(x) + ',' + Math.round(y);
  const P = (x, y, ch, col, bold = false, bgc = null, ba = 1) => {
    const k = key(x, y);
    if (taken.has(k) || moldOn(x, y) || y < -0.5) return;
    taken.add(k);
    if (bgc) bg(x, Y + y, 1, bgc, ba);
    if (ch && ch !== ' ') put(x, Y + y, ch, col, 'fx', bold);
  };
  // G0D: his node shivers, then the eye
  if (e < s1) {
    const k = clamp((e - s0) / (s1 - s0), 0, 1), [dx, dy] = g0dWakeShake(k * 1.4, now, 7), lab = e < s0 ? B.label : (now % 700 < 110 ? '(-)' : '(@)');
    [...lab].forEach((ch, j) => P(B.x + j + dx, B.y + dy, ch, k > 0 && Math.floor(now / 90) % 2 ? G0DF_RED : C.danger, true));
  } else {
    const age = e - s1, look = Math.round(Math.sin(now / 600) * 1.2), blink = now % 2600 < 130;
    const art = age < 160 ? ['     ', ' (@) ', '     '] : [' .-. ', blink ? '( - )' : '(' + ' '.repeat(1 + look) + '@' + ' '.repeat(1 - look) + ')', " '-' "];
    art.forEach((l, j) => { for (let k = 0; k < 5; k++) P(B.ex - 2 + k, B.ey - 1 + j, l[k], Math.floor(now / 110) % 7 === 0 ? C.bright : G0DF_RED, true); });
  }
  // the other nodes: as they were on the map; a shiver (the tension); free: G0D's (red, glitching); some are eyes
  for (const o of w.nodes) {
    const t = e - o.wake, tension = clamp(t / G0D_WAKE.tension, 0, 1);
    if (o.eye) { const l = now % 1900 < 120 ? '(-)' : '(@)'; [...l].forEach((ch, k) => P(o.x + k, o.y, ch, G0DF_RED, true)); continue; }
    const [dx, dy] = o.free ? [0, 0] : g0dWakeShake(tension, now, o.gid);
    const flip = o.free && hs(o.gid + Math.floor(now / 650) * 3.1) > 0.86;
    [...(flip ? 'G0D' : o.label)].forEach((ch, k) => {
      const x = o.x + k + dx, y = o.y + dy;
      if (o.free || hs(o.gid + k * 5.3 + Math.floor(now / 120)) < tension * 0.8) {   // red: G0D's now (the fight's corp nodes)
        const sh = G0DF_CORP_RED[Math.floor(hs(o.gid + k * 5.3 + Math.floor(now / 140)) * G0DF_CORP_RED.length)];
        const glitch = hs(o.gid * 1.7 + k * 13 + Math.floor(now / 90)) > (o.free ? 0.93 : 1 - tension * 0.3);
        return P(x, y, glitch ? noiseCh() : ch, C.bg, true, flip ? C.bright : sh, 1);
      }
      if (o.cc) return P(x, y, ch, C.dim, false, o.cc.bg, 0.55);
      P(x, y, ch, o.visited ? C.accent : C.dim);
    });
  }
  // the red traces (lightning)
  for (const [k, [ch, col, head]] of g0dfTraceCells(w.traces, now)) { const [x, y] = k.split(',').map(Number); if (ch) P(x, y, ch, col, head); }
  // the links, until they snap (a shiver and red while an end is about to go)
  for (const d of w.dots) {
    if (d.gone) continue;
    const tense = d.at - e < G0D_WAKE.tension, [dx, dy] = tense ? g0dWakeShake(0.6, now, d.x * 3 + d.y) : [0, 0];
    P(d.x + dx, d.y + dy, d.ch, tense ? C.dangerDim : C.dim);
  }
  // the network: where traces burned out (red, cooling to grey), then all of it fading in
  const cf = clamp((e - G0D_WAKE.circuit[0]) / G0D_WAKE.circuit[1], 0, 1);
  for (let y = 1; y < f.H; y++) for (let x = 0; x < f.W; x++) {
    const lt = w.lit.get(x + ',' + y);
    if (lt == null && hs(x * 2.3 + y * 4.1) >= cf * 0.92) continue;
    const age = lt == null ? 1e9 : e - lt;
    P(x, y, g0dfCircuitCh(x, y, now, f.W, f.H), age < 250 ? C.dangerDim : age < 1400 ? C.mid : hs(x * 1.3 + y * 7.9) < 0.25 ? C.mid : C.dim);
  }
  // the M0LD (the fight's own), over all of it
  for (let y = 0; y < f.H; y++) for (let x = 0; x < f.W; x++) {
    const i = y * f.W + x, th = f.m[i];
    if (th < 0.6) continue;
    put(x, Y + y, g0dfMoldGlyph(th, x, y, now), f.fresh[i] > 0.45 ? G0DF_FRESH : g0dfMoldCol(th, 0));
  }
}
// Over the screen while it wakes: his bar. G, 0, D drop in from above with a bounce (red dust as each lands), then it
// fills out from the middle both ways. Filled, it's the fight's bar exactly.
const g0dBounce = k => { const n = 7.5625, d = 2.75; if (k < 1 / d) return n * k * k; if (k < 2 / d) return n * (k -= 1.5 / d) * k + 0.75; if (k < 2.5 / d) return n * (k -= 2.25 / d) * k + 0.9375; return n * (k -= 2.625 / d) * k + 0.984375; };
function g0dWakeOverlay(cells, now, bgs) { return g0dBarDrop(cells, bgs, st.g0df.wake.e, G0D_WAKE); }
// ---------------- The music (2026-10-31) ----------------
// What the G0D fights play (engine/boot.js asks; null: not here). The tracks: data/music.js, the G0D section; which one
// plays: MUSIC_FOR maze (G0D MAZE: the real corp's track; the prototype's maze too), g0d (the fight), g0dstand.
//   the wake-up: the fight's track coming in (pad and bass, then drums as his bar fills, then the arp as the mold rises)
//   the fight (staged, stages: true; round 5): it kicks in on B at level 4 for two bars, then settles on A at 3; his
//     stage 2 is B at 4, stage 3 C; his eye open lifts it (a level, the filter); HANDS OFF's charge is urgency
//   G0D dies: the music powers down (heavenDie); the fake win: the rewards screen's own track, then at the crack the
//     final stand's comes in low with his bar
//   the final stand: its opening, then the clock: urgency, and its A, B, C by thirds of the clock
//   the collapse: it powers down (heavenCollapse) and nothing comes back in
function g0dMusic() {
  const p = st.g0df, now = performance.now(), o = (song, x) => Object.assign({ song: trackFor(song), level: 2, urgency: 0, low: false, tempo: 1, pitch: 1, section: 'A' }, x);
  // dying to G0D (engine/g0dfight.js g0dfFlatline): the fight's track while it powers down, then silence
  if (st.flatline) return { song: st.flatline.rv ? 'none' : st.flatline.song || 'none', level: 2, urgency: 0, low: false, tempo: 1, pitch: 1 };
  if (st.mode === 'g0df' && p && !p.card) {
    if (p.stage === 'maze') return o('maze', { level: clamp(1 + Math.floor(((p.maze && p.maze.path) || 0) / 2), 1, 3) });
    if (p.stage === 'fight') {
      const f = p.fight, w = p.wake;
      if (w) return o('godfight', { level: w.e < G0D_WAKE.fill[0] ? 0 : w.e < G0D_WAKE.mold[0] ? 1 : 2 });
      const stg = clamp(f.stage || 0, 0, 2), heat = f.hands ? clamp((now - f.hands.at) / 1000 / G0DF.charge, 0, 1) : 0;
      const tr = SONGS[trackFor('godfight')], bar = tr ? (tr.meter || 4) * 60000 / tr.bpm : 2000;
      const kick = stg === 0 && now - (f.fightAt || 0) < bar * 2.2, eye = f.eye ? 1 : 0;
      return o('godfight', { level: Math.min(4, (kick ? 4 : [3, 4, 4][stg]) + eye), section: kick ? 'B' : 'ABC'[stg], urgency: Math.min(1, heat * 0.8 + eye * 0.45), tempo: 1.05 + stg * 0.03 + eye * 0.02, low: !!(st.run && st.run.integrity <= 1) });
    }
    if (p.stage === 'stand') {
      const s = p.stand, tr = SONGS[trackFor('g0dstand')];
      if (now < s.openUntil) return o('g0dstand', { level: now - s.openFrom < 1500 ? 1 : 2 });
      const k = clamp(1 - s.left / G0DF.standTime, 0, 1);
      return o('g0dstand', { level: 4, section: 'ABC'[Math.min(2, Math.floor(k * 3))], urgency: k, tempo: 1 + (tr && tr.tick ? k * 0.25 : 0) + 0.05, low: !!(st.run && st.run.integrity <= 1) });
    }
  }
  if (st.mode === 'g0ddie' && st.g0dDie) return o('godfight', { level: 2, section: 'C' });   // (it powers down: heavenDie)
  if (st.mode === 'g0dend' && st.g0dEnd) return o('g0dstand', { level: 4, section: 'C' });   // (it trails off: heavenCollapse; nothing else comes in)
  const fk = st.g0dFake;
  if (fk && fk.holeAt != null) return o('g0dstand', { level: performance.now() - fk.t0 - fk.holeAt < G0D_FAKE.hole ? 0 : 1 });   // the crack: the final stand's track comes in, low
  return null;
}
// G0D's voice (round 5, the user): his terminal lines growl as they type (a deep modem); the more he's hurt, the higher
// and chirpier (engine/sound.js g0dVoice). A syllable every few letters (every other one as he breaks down).
function g0dVoiceTick(now) {
  const m = st.msg || '';
  if (!m.startsWith('> G0D: ') || now - st.msgT > 4000) return;
  if (st.g0dVoiceT !== st.msgT) { st.g0dVoiceT = st.msgT; st.g0dVoiceN = 7; }
  const n = Math.min(m.length, Math.floor((now - st.msgT) / 16)), hi = g0dVoiceHi(), every = hi > 0.5 ? 2 : 3;
  for (let k = st.g0dVoiceN; k < n; k++) if (k % every === 0 && m[k] !== ' ') { Sound.g0dVoice(hi); break; }
  st.g0dVoiceN = Math.max(st.g0dVoiceN, n);
}
const g0dVoiceHi = () => {
  const p = st.g0df;
  if (st.g0dDie || st.g0dEnd) return 1;
  if (st.g0dFake) return 0.8;
  if (p && p.stand) return 0.75 + 0.25 * p.stand.cur / p.stand.eyes.length;
  if (p && p.fight && !p.wake) return clamp(1 - p.fight.hp / G0DF.hp, 0, 1) * 0.85;
  return 0;
};

// G0D: the boss spot (its node: the wake-up, then the fight).
HEAVEN.g0d = {
  key: 'g0d', name: 'G0D', letter: '@', level: 5, intel: '"you are just meat."', tell: null,
  rules: () => 'the network is me.',
};
