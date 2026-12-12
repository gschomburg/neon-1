// NeoN+1 engine/active.js: Mods you tap, and items.
'use strict';
NEON_FILES.push(['engine/active.js', 'v16.99']);

// ---------------- Active mods ----------------
function nodesAhead() {
  const run = st.run, cur = run.map[run.at];
  const top = SECTOR_STEPS * (run.sector + 1);   // this sector's OMNI
  return Object.values(run.map).filter(n => n.step > cur.step && n.step < top && !run.visited.includes(n.id));
}
// The aimed WARP (the user, 2026-10-31: anywhere you haven't been): any node in this sector you haven't explored, behind
// you too (not the start, not the boss). Land in a pocket and you can go out any of the ways up (availableNodes).
function warpTargets() {
  const run = st.run, base = SECTOR_STEPS * run.sector, top = SECTOR_STEPS * (run.sector + 1);
  return Object.values(run.map).filter(n => (n.sector || 0) === run.sector && n.step > base && n.step < top && n.id !== run.at && !run.visited.includes(n.id));
}

// The C.A.R. (MONTY's): until you use it this sector, any node in it you haven't been to is open (the boss too)
const carOn = () => !!(st.run && has('car') && st.run.carUsed !== st.run.sector);
const carTargets = () => { const run = st.run; return Object.values(run.map).filter(n => (n.sector || 0) === (run.sector || 0) && n.id !== run.at && !run.visited.includes(n.id)); };
function modUsable(key) {
  const m = MODS[key], run = st.run;
  if (!m || !m.active || !run || st.transitioning || st.dev || st.wipe) return false;
  if (m.active === 'layer') {
    if (st.mode !== 'play' || st.busy || !st.lv || !st.corp || !st.corp.hasBoss) return false;
    if (key === 'burner') return burnerLeft() > 0 && st.lv.tiles.some(t => t.state === 'closed' && !t.safe);
  }
  return false;
}
// BURNER's uses left in this corp: 1 / 2 / 3 by tier (burnerUsed counts them; old saves have true = 1)
const burnerLeft = () => tv('burner', [1, 2, 3]) - Number((st.corp && st.corp.burnerUsed) || 0);
// Used up for now: BURNER after its uses in this corp, FAILSAFE after it saved you (until it recharges).
function modSpent(key) {
  if (key === 'burner') return !!(st.mode === 'play' && st.corp && st.corp.hasBoss && burnerLeft() <= 0);
  if (key === 'failsafe') return !!(st.run && st.run.failsafeUsed);
  if (key === 'car') return !!(st.run && st.run.carUsed === st.run.sector);
  return false;
}

function activateMod(key) {
  if (!tutAllows('mod', key)) return tutNo();
  const run = st.run;
  if (!modUsable(key)) { Sound.deny(); return; }
  st.selMod = -1;
  modFired(key);   // tap-to-use: plays as you use it
  if (key === 'burner') {
    const lv = st.lv;
    let opts = lv.tiles.filter(t => t.state === 'closed' && !t.safe && !t.loaded);
    if (!opts.length) opts = lv.tiles.filter(t => t.state === 'closed' && !t.safe);
    const used = Number(st.corp.burnerUsed || 0);
    lockTile(pickR(opts, used ? rngFor(run.seed, 'burner', st.corp.node.id, st.corp.idx, used) : rngFor(run.seed, 'burner', st.corp.node.id, st.corp.idx)), C.accent, 'burner');
    st.corp.burnerUsed = used + 1;
    const left = burnerLeft();
    setMsg(left > 0 ? `> burner: 1 ICE locked (${left} left this corp).` : '> burner: 1 ICE locked.', C.accent);
  }
}
// ---------------- Boss gear (the user, 2026-10-27) ----------------
// The tap-to-use corp mods became gear: stacks you win from that corp's boss (data/mods.js: ITEMS with corp:,
// the corp's def: gear { key, n }). ok: can it be used in this layer; why: what it says when it can't; use: do it.
const iceOpen = lv => lv.tiles.filter(t => !t.safe && !t.loaded && !t.skel && t.state === 'closed');
const gearRng = (key, lv) => rngFor(st.run.seed, key, st.corp.node.id, st.corp.idx, lv.gearUses = (lv.gearUses || 0) + 1);
const BOSS_GEAR = {
  slomo: {
    ok: () => !!st.timer && !st.corp.slomo,
    why: () => st.timer ? 'already in slomo.' : 'no clock running.',
    use(lv) { st.corp.slomo = true; lv.clockRate = 0.5; Sound.shield(); setMsg('> slomo: half-speed clock, this whole corp.', C.accent); },
  },
  anchor: {
    ok: lv => st.corp.def.moves ? !st.corp.anchored : !!st.timer && !(lv.holdUntil > performance.now()),
    why: () => st.corp.def.moves ? 'already anchored.' : 'nothing moves, no clock.',
    use(lv, now) {
      if (st.corp.def.moves) { st.corp.anchored = true; lv.anchor = true; setMsg('> anchor: nothing moves, this whole corp.', C.accent); }
      else { lv.holdUntil = now + 5000; setMsg('> anchor: nothing moves here. clock stopped 5s.', C.accent); }
      Sound.shield();
    },
  },
  freeze: {
    ok: lv => !(lv.holdUntil > performance.now()),
    why: () => 'already frozen.',
    use(lv, now) { lv.holdUntil = now + 2000; lv.freeze = { from: now, until: now + 2000 }; Sound.shield(); setMsg('> freeze frame. what still moves?', C.accent); },
  },
  tithe: {
    ok: lv => gearMayClear() && (zombie() || st.run.integrity > 1) && lv.tiles[lv.safe].state === 'closed',
    why: () => !gearMayClear() ? 'off in this corp.' : 'not with your last integrity.',
    use(lv) {
      hurt(1);   // ZOMBIE: rot instead
      lv.tithe = true;   // the layer counts as a perfect (onSafe)
      flash(C.money, 0.25, 0.6); shake(5); Sound.shield();
      setMsg('> tithe: -1 int. the layer is given to you.', C.money);
      st.busy = true;
      onSafe(lv.tiles[lv.safe]);
    },
  },
  rollup: {
    ok: lv => !lv.rolled,
    why: () => 'already curled up.',
    use(lv) { lv.rolled = true; lv.payCut = 1; Sound.shield(); setMsg('> curled up: no hits this layer. no pay.', C.accent); },
  },
  // FLARE: the board is cut in half both ways; the 3 quarters without the real node light up and their ICE is
  // ruled out (a board one row or column wide: halves).
  flare: {
    ok: lv => iceOpen(lv).some(t => !t.ruledOut) && (lv.cols > 1 || lv.rows > 1),
    why: () => 'nothing left to light.',
    use(lv) {
      const real = lv.tiles[lv.safe];
      const away = (n, at, v) => { if (n < 2) return false; const mid = n / 2; return at < mid ? v >= Math.ceil(mid) : v < Math.floor(mid); };
      const out = iceOpen(lv).filter(t => !t.ruledOut && (away(lv.cols, real.col, t.col) || away(lv.rows, real.row, t.row)));
      for (const t of out) t.ruledOut = true;
      flash(C.money, 0.3, 0.6); Sound.shield();
      setMsg(`> flare: ${out.length} ICE in the light.`, C.money);
    },
  },
  // SNITCH: one ICE says NOT ME, with an arrow toward the real node (from where it sits now).
  snitch: {
    ok: lv => iceOpen(lv).some(t => !t.say),
    why: () => 'nobody left to talk.',
    use(lv) {
      const real = lv.tiles[lv.safe], t = pickR(iceOpen(lv).filter(o => !o.say), gearRng('snitch', lv));
      const dr = Math.sign(real.row - t.row), dc = Math.sign(real.col - t.col);
      t.say = ['NOT', 'ME', (dr < 0 ? '^' : dr > 0 ? 'v' : '') + (dc < 0 ? '<' : dc > 0 ? '>' : '')];
      t.ruledOut = true;
      Sound.ui(); setMsg('> snitch: one of them talked. it points.', C.accent);
    },
  },
  // BLAST: arm it; the next tap on a node picks where it goes off (blastAt).
  blast: {
    ok: lv => lv.cols > 1 && lv.rows > 1 && !lv.blastAim && lv.tiles.some(t => t.state === 'closed' && !isReal(t)),
    why: lv => lv.blastAim ? 'armed: tap a node.' : 'no room for a 2x2.',
    use(lv) { lv.blastAim = true; Sound.tick(); setMsg('> blast armed: tap a node. its 2x2 goes up.', C.money); },
  },
  remote: {
    ok: lv => iceOpen(lv).length > 0,
    why: () => 'nothing to re-roll.',
    use(lv) {
      const used = new Set(lv.tiles.map(t => t.glyph)), deck = shuffle(MOTIFS.filter(m => !used.has(m)), gearRng('remote', lv));
      iceOpen(lv).forEach((t, i) => { if (deck.length) t.glyph = deck[i % deck.length]; });
      Sound.ui(); flash(C.accent, 0.1, 0.25);
      setMsg('> remote: new channel. new decoys.', C.accent);
    },
  },
  bees: {
    ok: lv => iceOpen(lv).length > 0,
    why: () => 'no ICE for the bees.',
    use(lv) { st.corp.bees = true; beeSwarm(lv, 3); },
  },
  shovel: {
    ok: lv => !!trench(lv),
    why: () => 'nowhere to dig.',
    use(lv) { const ts = trench(lv); for (const t of ts) t.ruledOut = true; Sound.shatter(); shake(4); setMsg(`> shovel: a trench. ${ts.length} ICE ruled out.`, C.accent); },
  },
  // REPEAT (SIMON's): 3 nodes and then the real one flash in turn, each with its tone (drawn by engine/board.js, lv.flashSeq)
  repeat: {
    ok: lv => lv.n > 1 && lv.tiles[lv.safe].state === 'closed' && !lv.flashSeq,
    why: () => 'nothing to repeat.',
    use(lv) {
      const real = lv.tiles[lv.safe], seq = shuffle(lv.tiles.filter(t => t !== real && t.state === 'closed' && !t.ruledOut), layerRng('repeat')).slice(0, 3).concat([real]);
      const F = lv.flashSeq = { seq, t0: performance.now() + 300, on: 260, gap: 140 };
      seq.forEach((t, k) => setTimeout(() => { if (st.lv === lv) Sound.simon(simonTone(t.cell)); }, 300 + k * (F.on + F.gap)));
      setMsg('> repeat: watch the last one.', C.accent);
    },
  },
};
// SHOVEL (FOSSIL's): the row or column with the most ICE that doesn't hold the real node
function trench(lv) {
  const real = lv.tiles[lv.safe], ice = lv.tiles.filter(t => t.state === 'closed' && !t.safe && !t.ruledOut);
  let best = null;
  for (let c = 0; c < lv.cols; c++) if (c !== real.col) { const n = ice.filter(t => t.col === c); if (n.length && (!best || n.length > best.length)) best = n; }
  for (let r = 0; r < lv.rows; r++) if (r !== real.row) { const n = ice.filter(t => t.row === r); if (n.length && (!best || n.length > best.length)) best = n; }
  return best;
}
// REPEAT's flash: is node t lit right now? (engine/board.js; the sequence ends on its own)
function flashLit(lv, t, now) {
  const F = lv.flashSeq;
  if (!F) return false;
  if (now > F.t0 + F.seq.length * (F.on + F.gap)) { lv.flashSeq = null; return false; }
  const k = F.seq.indexOf(t), a = F.t0 + k * (F.on + F.gap);
  return k >= 0 && now >= a && now < a + F.on;
}
// BLAST, aimed: of the 2x2 blocks with the tapped node in them, the busiest goes up. Its ICE breaks; the real node
// in it clears the layer, no pay (not in corps with their own tap rules: there it's spared).
function blastAt(lv, t) {
  lv.blastAim = false;
  const inBlock = (c0, r0) => lv.tiles.filter(o => o.state === 'closed' && o.col >= c0 && o.col <= c0 + 1 && o.row >= r0 && o.row <= r0 + 1);
  let best = null;
  for (const c0 of [t.col - 1, t.col]) for (const r0 of [t.row - 1, t.row]) {
    if (c0 < 0 || r0 < 0 || c0 > lv.cols - 2 || r0 > lv.rows - 2) continue;
    const b = inBlock(c0, r0);
    if (!best || b.length > best.length) best = b;
  }
  best = best || [t];
  shake(8); flash(C.money, 0.2, 0.4); Sound.trap();
  const ice = best.filter(o => !isReal(o));
  for (const o of ice) lockTile(o, C.money, 'blast');
  const real = best.find(o => isReal(o));
  if (real && gearMayClear()) return gearClear(lv, real, '> BLAST! got the real one. layer clear, no pay.');
  setMsg(`> BLAST! ${ice.length} ICE gone.`, C.money);
}
// BEES: the swarm climbs the board from the bottom and eats ICE, one at a time (never the real node).
// quiet: a later layer of the same corp (1 ICE).
async function beeSwarm(lv, n, quiet = false) {
  const ice = shuffle(iceOpen(lv), layerRng('bees', lv.beeRuns = (lv.beeRuns || 0) + 1)).slice(0, n).sort((a, b) => b.row - a.row);
  if (!ice.length) return;
  st.busy = true;
  setMsg(quiet ? '> the bees are still here. bzz.' : '> BEES. (the bees are not real.)', C.money);
  if (!reduced()) {
    // the swarm: in from under the board, a lap over the whole board (not the quiet ones), then each ICE in turn
    const lap = quiet ? 0 : 1.1, seg = quiet ? 0.5 : 0.62, enter = 0.45, out = 0.5;
    const total = enter + lap + seg * ice.length + out;
    const bx0 = pxX(0), bx1 = pxX(L.wc - 1), by0 = pxY(BOARD_Y), by1 = pxY(BOARD_Y + L.gh - 1), mx = (bx0 + bx1) / 2, my = (by0 + by1) / 2;
    const centers = ice.map(t => tileCenter(t));
    const center = s => {   // where the swarm is at s seconds
      if (s < enter) { const k = s / enter; return { x: mx, y: by1 + L.chh * 6 * (1 - k) + (my - by1) * k * 0.5, r: 1.4 }; }
      s -= enter;
      if (s < lap) { const a = s / lap * Math.PI * 2; return { x: mx + Math.sin(a) * (bx1 - bx0) * 0.42, y: my + (Math.cos(a) * 0.5 + 0.25) * (by1 - by0) * 0.45, r: 1.6 }; }
      s -= lap;
      const i = Math.min(ice.length - 1, Math.floor(s / seg));
      if (s < seg * ice.length) {
        const k = (s - i * seg) / seg, from = i ? centers[i - 1] : { x: mx, y: my + (by1 - by0) * 0.11 }, to = centers[i], tr = Math.min(1, k / 0.45);
        return { x: from.x + (to.x - from.x) * tr, y: from.y + (to.y - from.y) * tr, r: k < 0.45 ? 1.2 : 0.55 };
      }
      const k = (s - seg * ice.length) / out, last = centers[ice.length - 1];
      return { x: last.x, y: last.y - (last.y - by0 + L.chh * 8) * k, r: 1.5 };
    };
    const nB = quiet ? 7 : 16;
    for (let b = 0; b < nB; b++) {
      const ph = b * 2.399, sp = 5 + (b % 5);
      parts.push({ mode: 'path', ch: '*', col: C.money, alpha: 1, t: -b * 0.025, life: total,
        path: k => {
          const s = k * total, c = center(s), w = s * sp + ph, rad = c.r * L.cw * 2.2 * (0.6 + 0.4 * Math.sin(ph * 3));
          return { x: c.x + Math.cos(w) * rad + Math.sin(s * 23 + b) * L.cw * 0.4, y: c.y + Math.sin(w * 1.3) * rad * 0.6 + Math.cos(s * 19 + b) * L.chh * 0.3,
            ch: Math.floor(s * 18 + b) % 3 ? '*' : '+', alpha: k > 0.93 ? (1 - k) / 0.07 : 1 };
        } });
    }
    Sound.buzz(total);
    await wait((enter + lap) * 1000);
    for (const t of ice) {
      await wait(seg * 1000 * 0.75);
      if (st.lv !== lv) return;
      if (t.state === 'closed') { Sound.tick(); lockTile(t, C.money, 'bees'); }
      await wait(seg * 1000 * 0.25);
    }
    await wait(out * 1000 * 0.5);
  } else for (const t of ice) {
    await wait(quiet ? 160 : 260);
    if (st.lv !== lv) return;
    if (t.state !== 'closed') continue;
    Sound.tick(); lockTile(t, C.money, 'bees');
  }
  await wait(120);
  if (st.lv !== lv) return;
  st.busy = false;
  if (!quiet) setMsg(`> the swarm ate ${ice.length} ICE. bzzz.`, C.money);
}

// Re-roll the type and corp of every node ahead (links stay the same).
function rerouteMap() {
  const run = st.run;
  const r = rngFor(run.seed, 'reroute', run.reroutes++);
  const corps = Object.keys(CORPS);
  for (const n of nodesAhead()) {
    const roll = r();
    n.type = roll < 0.6 ? 'corp' : roll < 0.75 ? 'cache' : roll < 0.88 ? 'repair' : 'shop';
    delete n.mod;
    if (n.type === 'corp') { n.corp = pickR(corps, r); n.tier = tierAt(n.sector || 0, localStep(n)); }
    else { delete n.corp; delete n.tier; }
  }
}

// TUNNEL: the nodes in your row you haven't been to (any lane, linked or not).
// MESH in the row under the sector boss (the user, 2026-10-28): the next row is only the boss, so it links the nearest
// node on each side of you instead (they still go on to the boss).
function meshSides() {
  const run = st.run, cur = run.at && run.map[run.at];
  if (!cur || cur.step + 1 !== SECTOR_STEPS * (run.sector + 1)) return [];
  const row = rowMates().filter(n => (n.sector || 0) === run.sector), x = mapX(cur);
  const l = row.filter(n => mapX(n) < x).sort((a, b) => mapX(b) - mapX(a))[0], r = row.filter(n => mapX(n) > x).sort((a, b) => mapX(a) - mapX(b))[0];
  return [l, r].filter(Boolean);
}
// cd .. (THE SHELL, a SHELL chip: engine/deck.js): the row behind you, the nodes you skipped (this sector)
function backTargets() {
  const run = st.run, cur = run.at && run.map[run.at];
  if (!cur) return [];
  return Object.values(run.map).filter(n => n.step === cur.step - 1 && (n.sector || 0) === (run.sector || 0) && n.type !== 'start' && !run.visited.includes(n.id));
}
function rowMates() {
  const run = st.run, cur = run.map[run.at];
  return Object.values(run.map).filter(n => n.step === cur.step && n.id !== cur.id && !run.visited.includes(n.id));
}

// ---------------- Layer gear (the user, 2026-10-26) ----------------
// REWIND epic / legendary: every clock in this layer stops: yours and the corp's own (a hold, forever). What moves still
// moves (ANCHOR). lv.frozen: a hacker's card closing doesn't hand the clock back (engine/hackers.js hkCardClose).
function freezeLayer(lv) { lv.holdUntil = Infinity; lv.frozen = true; }
// Corps with their own tap rules (FORM 27B, DEMOLITION...): gear never clears the layer for you there.
const gearMayClear = () => !corpHas('tap');
// FRAG / SHOE hit the real node: the layer clears, no pay (like BLAST).
function gearClear(lv, t, msg) {
  lv.payCut = 1; lv.scanned = true;
  setMsg(msg, C.money);
  st.busy = true;
  onSafe(t);
}
// TILT: every closed node slides as far as it can, up or down (a coin flip). Nodes that are open or locked stay.
async function tiltBoard(lv) {
  const r = layerRng('tilt', lv.tilts = (lv.tilts || 0) + 1);
  const own = corpHook('onGear', 'tilt', lv); if (own) return own;   // a corp's own TILT (GRAVITAS: a free drop)
  const up = r() < 0.5;
  st.busy = true;
  let moved = false;
  for (let col = 0; col < lv.cols; col++) {
    const here = lv.tiles.filter(t => t.col === col);
    const fixed = new Set(here.filter(t => t.state !== 'closed').map(t => t.row));
    const movers = here.filter(t => t.state === 'closed').sort((a, b) => up ? a.row - b.row : b.row - a.row);
    const free = [...Array(lv.rows).keys()].filter(rw => !fixed.has(rw));
    if (!up) free.reverse();
    movers.forEach((t, i) => { const cell = free[i] * lv.cols + col; if (cell !== t.cell) { slideTo(lv, t, cell, 420); moved = true; } });
  }
  setMsg(`> tilt: everything slides ${up ? 'up' : 'down'}.`, C.accent);
  if (moved) { Sound.whoosh(); await wait(slideMs(420) + 40); shake(2); }
  if (st.lv === lv) st.busy = false;
}
// SHAKE: every closed node slides a step or two, to a free spot nearby (or swaps with a neighbor when packed).
async function shakeBoard(lv) {
  const r = layerRng('shake', lv.shakes = (lv.shakes || 0) + 1);
  st.busy = true;
  shake(4);
  if (corpHook('onGear', 'shake', lv)) { /* a corp's own SHAKE (ENTROPY: its own shuffle) */ }
  else {
    const at = new Map(lv.tiles.map(t => [t.cell, t])), done = new Set();
    const near = (t, d) => {
      const out = [];
      for (let dr = -d; dr <= d; dr++) for (let dc = -d; dc <= d; dc++) {
        const c = t.col + dc, rw = t.row + dr;
        if ((dc || dr) && c >= 0 && c < lv.cols && rw >= 0 && rw < lv.rows) out.push(rw * lv.cols + c);
      }
      return out;
    };
    for (const t of shuffle(lv.tiles.filter(o => o.state === 'closed'), r)) {
      if (done.has(t)) continue;
      const free = near(t, 2).filter(c => !at.has(c));
      if (free.length) {
        const c = pickR(free, r);
        at.delete(t.cell); at.set(c, t); slideTo(lv, t, c, 380, r() < 0.5 ? 0.3 : -0.3); done.add(t);
        continue;
      }
      const mates = near(t, 1).map(c => at.get(c)).filter(o => o && o.state === 'closed' && !done.has(o));
      if (!mates.length) continue;
      const o = pickR(mates, r), a = t.cell, b = o.cell;
      at.set(a, o); at.set(b, t); slideTo(lv, t, b, 380, 0.4); slideTo(lv, o, a, 380, -0.4); done.add(t); done.add(o);
    }
    setMsg('> shake: the nodes jostle.', C.accent);
  }
  Sound.whoosh();
  await wait(slideMs(460) + 40);
  if (st.lv === lv) st.busy = false;
}
// FRAG: hits random closed nodes (3 / 4 / 5 / 5 by step). ICE breaks; the real node clears the layer, no pay
// (never at the legendary step, and never in corps with their own tap rules).
// FRAG, the show (Greg: a little explosion on each node, 2026-10-30; then "a plop where each will land, then staggered
// radial booms"): each grenade is lobbed from the tray in turn and lands with a plop on its spot, where it sits blinking;
// once they're all down they go off one after another, each a ring of sparks rushing out and debris. The PIER's FRAG
// (engine/fishing.js fishFrag) throws the same ones at the fish. fragLob(x, y, delay, wait): pixels; it lands at
// delay + FRAG_FX.fly and blinks till delay + wait. fragBoom(x, y): one boom.
const FRAG_FX = { gap: 0.09, fly: 0.42, settle: 0.22, boomGap: 0.17 };   // seconds: between throws, the flight, a beat after the last lands, between booms
function fragLob(x, y, delay, hold) {
  if (reduced()) return;
  const sx = pxX(L.wc / 2) + rand(-2, 2) * L.cw, sy = pxY(BOARD_Y + L.gh + 2), up = L.chh * 5, fly = FRAG_FX.fly, life = fly + hold;
  parts.push({ mode: 'path', ch: 'o', col: C.danger, alpha: 1, t: -delay, life, path: k => {
    const s = k * life;
    if (s < fly) { const u = s / fly; return { x: sx + (x - sx) * u, y: sy + (y - sy) * u - Math.sin(Math.PI * u) * up, alpha: 1 }; }
    const b = s - fly;   // landed: a little hop, then it sits there blinking
    return { x, y: y - Math.max(0, Math.sin(Math.min(1, b / 0.16) * Math.PI)) * L.chh * 0.35, alpha: Math.floor(b / 0.12) % 2 ? 0.45 : 1 };
  } });
  setTimeout(() => { Sound.thunk(); }, (delay + fly) * 1000);
}
function fragBoom(x, y, big = 1) {
  Sound.trap(); shake(4 + 2 * big);
  if (reduced()) return;
  const n = 14, R = L.cw * 3.2 * big;
  for (let i = 0; i < n; i++) {   // the ring: rushes out from the middle and fades
    const a = (i / n) * Math.PI * 2;
    parts.push({ mode: 'path', ch: pickR(['*', '+', 'x', '#'], Math.random), col: i % 3 ? C.danger : C.money, alpha: 1, t: 0, life: 0.38, path: k => {
      const e = 1 - (1 - k) * (1 - k);
      return { x: x + Math.cos(a) * R * e, y: y + Math.sin(a) * R * e * 0.55, alpha: 1 - k };
    } });
  }
  const cells = [], cols = [C.danger, C.money, C.bright];
  for (let k = 0; k < 10; k++) cells.push({ ch: pickR(['*', '.', '`', 'x'], Math.random), x: x + rand(-1, 1) * L.cw, y: y + rand(-0.5, 0.5) * L.chh, col: pickR(cols, Math.random) });
  explode(cells, x, y, { power: 0.5, grav: 0.5, life: [0.25, 0.55] });
}
// Lob one at each spot, then boom each in turn: onBoom(i) when the i-th goes off (return false to stop: the layer is
// gone). Resolves when they're done.
async function fragVolley(spots, onBoom, still = () => true) {
  const F = FRAG_FX, n = spots.length, last = (n - 1) * F.gap + F.fly + F.settle;
  spots.forEach((p, i) => fragLob(p.x, p.y, i * F.gap, last - i * F.gap - F.fly + i * F.boomGap));
  if (!reduced()) await wait(last * 1000);
  for (let i = 0; i < n; i++) {
    if (!still()) return;
    fragBoom(spots[i].x, spots[i].y);
    if (onBoom(i) === false) return;
    if (i < n - 1) await wait(reduced() ? 80 : F.boomGap * 1000);
  }
}
async function fragBoard(lv, tier) {
  const r = layerRng('frag', lv.frags = (lv.frags || 0) + 1);
  const spare = tier >= 3 || !gearMayClear();
  const pool = lv.tiles.filter(t => t.state === 'closed' && !(spare && isReal(t)));
  const hits = shuffle(pool, r).slice(0, [3, 4, 5, 5][tier] || 3);
  st.busy = true;
  Sound.whiff(); setMsg('> frag out!', C.danger);
  let broke = 0, cleared = false;
  await fragVolley(hits.map(t => tileCenter(t)), i => {
    const t = hits[i];
    if (isReal(t)) { cleared = true; gearClear(lv, t, '> FRAG hit the real node. layer clear, no pay.'); return false; }
    lockTile(t, C.danger, 'frag'); broke++;
  }, () => st.lv === lv);
  if (cleared || st.lv !== lv) return;
  flash(C.danger, 0.12, 0.25);
  setMsg(broke ? `> frag: ${broke} ICE down.` : '> frag: nothing to hit.', C.danger);
  await wait(120);
  if (st.lv === lv) st.busy = false;
}
// SHOE: throw it. 1%: it hits the real node (the layer clears, no pay); 10%: it breaks an ICE; else, a joke.
const SHOE_MISS = ['> a shoe. the firewall shrugs.', '> it bounces off. someone laughs.', '> clonk.',
  '> the shoe lives in the server now.', '> it hits nothing. one shoe down.', '> thunk. the ICE does not care.'];
// The shoe in flight: an arc up from the tray onto a node, spinning; a miss bounces off and drops away.
function shoeFlight(lv, t, hit) {
  return new Promise(res => {
    const c = tileCenter(t), sx = pxX(L.wc / 2), sy = pxY(BOARD_Y + L.gh + 2), up = L.chh * 6, dur = 0.55;
    const after = { x: c.x + (Math.random() < 0.5 ? -1 : 1) * L.cw * 9, y: c.y + L.chh * 14 };
    Sound.whiff();
    const glyph = 'L__';
    glyph.split('').forEach((ch, i) => parts.push({ mode: 'path', ch, col: C.bright, alpha: 1, t: 0, life: hit ? dur : dur + 0.5,
      path: k => {
        const tt = k * (hit ? 1 : (dur + 0.5) / dur), rot = tt * 9;
        let x, y;
        if (tt <= 1) { x = sx + (c.x - sx) * tt; y = sy + (c.y - sy) * tt - Math.sin(Math.PI * tt) * up; }
        else { const q = tt - 1; x = c.x + (after.x - c.x) * q; y = c.y - Math.sin(Math.PI * Math.min(1, q * 1.4)) * L.chh * 2 + (after.y - c.y) * q * q; }
        const off = (i - 1) * L.cw;
        return { x: x + Math.cos(rot) * off, y: y + Math.sin(rot) * off, rot, alpha: tt > 1 ? Math.max(0, 1 - (tt - 1) * 2) : 1 };
      },
      onEnd: i === 0 && !hit ? res : null }));
    setTimeout(() => { Sound.thunk(); shake(hit ? 5 : 3); if (hit) res(); }, dur * 1000);
  });
}
async function throwShoe(lv) {
  const run = st.run, r = rngFor(run.seed, 'shoe', st.corp.node.id, st.corp.idx, run.shoes = (run.shoes || 0) + 1), u = r();
  const real = lv.tiles.find(t => t.state === 'closed' && isReal(t));
  const ice = lv.tiles.filter(t => t.state === 'closed' && !isReal(t));
  const hitReal = u < 0.01 && real && gearMayClear(), hitIce = !hitReal && u < 0.11 && ice.length;
  const target = hitReal ? real : hitIce ? pickR(ice, r) : pickR(lv.tiles.filter(t => t.state === 'closed'), r);
  if (!target) return setMsg(pickR(SHOE_MISS, r), C.mid);
  st.busy = true;
  setMsg('> you throw a shoe.', C.mid);
  if (!reduced()) await shoeFlight(lv, target, hitReal || hitIce); else { Sound.thunk(); shake(2); }
  if (st.lv !== lv) return;
  st.busy = false;
  if (hitReal) { flash(C.money, 0.3, 0.5); return gearClear(lv, real, '> THE SHOE GOT IT. no way. no pay.'); }
  if (hitIce && target.state === 'closed') { lockTile(target, C.accent, 'shoe'); setMsg('> the shoe breaks an ICE!', C.accent); return; }
  setMsg(pickR(SHOE_MISS, r), C.mid);
}
// LOTTO: a scratch ticket. A random amount (ECON.lotto), now and then the jackpot. Seeded: the nth ticket of a run.
function lottoScratch() {
  const run = st.run, r = rngFor(run.seed, 'lotto', run.lottos = (run.lottos || 0) + 1);
  const L2 = ECON.lotto, jack = r() < L2.jackpot;
  const cr = jack ? earnInt(L2.win) : Math.round(earnCr(L2.lo) + r() * (earnCr(L2.hi) - earnCr(L2.lo)));
  earn(cr, run);
  if (jack) {   // the jackpot: confetti, like a legendary catch
    Sound.buy(); setTimeout(() => Sound.pop(4), 140); setMsg(`> LOTTO: JACKPOT. +${cr}cr.`, C.money);
    if (!reduced()) {
      flash(C.money, 0.2, 0.4); shake(4, 0.3);
      const x = pxX(L.wc / 2), py = pxY(BOARD_Y + L.gh / 2), cols = [C.money, C.accent, C.bright, C.exotic, C.epic, C.rare], cells = [];
      for (let k = 0; k < 40; k++) cells.push({ ch: pickR(['$', '*', '+', '.', 'o'], Math.random), x: x + rand(-3, 3) * L.cw, y: py + rand(-1, 1) * L.chh, col: pickR(cols, Math.random) });
      setTimeout(() => explode(cells, x, py + L.chh, { power: 0.9, grav: 0.7, life: [0.9, 1.6] }), 150);
    }
  }
  else { Sound.buy(); setMsg(`> lotto: +${cr}cr.`, C.money); }
}
// ---------------- The powerful gear (the user + Claude, 2026-10-30) ----------------
// PING: an armed tap asks a node what it is (engine/run.js pick sends it here). No damage, no miss.
function pingAt(lv, t) {
  lv.pingAim = false;
  takeItem('ping'); tally('gear');   // armed PING is spent as it fires
  if (isReal(t)) { t.zd = true; Sound.ping(1568); flash(C.money, 0.1, 0.25); setMsg('> ping: clean. that one is real.', C.money); }
  else { t.ruledOut = true; Sound.tick(); shake(1.5, 0.12); setMsg(t.loaded ? '> ping: a $ node. ICE.' : '> ping: ICE.', C.danger); }
}
// MAGNET: pull every $ node in the layer (its loot, as if hit; no damage). corpLong: the rare one, on all corp.
function magnetPull(lv, corpLong) {
  const run = st.run, c = st.corp, got = [];
  if (corpLong) c.magnet = true;
  for (const t of lv.tiles.filter(o => o.state === 'closed' && o.loaded)) {
    lockTile(t, C.money, 'magnet');
    const lr = rngFor(run.seed, 'loot', c.node.id, c.idx);   // the same roll a hit would get
    got.push(grantLoot(lr, c.tier));
    if (has('priority')) { for (let i = 1; i < ECON.modx.priority; i++) got.push(grantLoot(lr, c.tier)); modFired('priority'); }
  }
  setMsg(`> magnet: ${got.join(' ')}${corpLong ? ' (on, this corp)' : ''}`, C.money);
}
// STIM: max integrity +50% for this corp, healed to it. stimDown takes the extra back (you keep what fits).
function stimUp() {
  const run = st.run;
  if (zombie()) {   // ZOMBIE (the user, 2026-11-06): the rot limit goes up by half this corp (150 + 75: rotMax)
    const add = Math.round(ROT.max / 2);
    run.stim = { node: st.corp.node.id, add, zombie: true };
    Sound.shield(); flash(C.accent, 0.15, 0.35);
    return setMsg(`> stim: rot limit +${add}, this corp.`, C.accent);
  }
  const add = Math.max(1, Math.round(run.maxInt / 2));
  run.stim = { node: st.corp.node.id, add };
  run.maxInt += add; run.integrity = run.maxInt;
  Sound.shield(); flash(C.accent, 0.15, 0.35);
  setMsg(`> stim: +${add} max int, this corp.`, C.accent);
}
// EXORCIST (the user's notes, 2026-10-30; built 2026-10-31): the rival here is out (epic: out of the run, run.banned)
function exorcise(tier) {
  const run = st.run, h = hkList().find(o => o.side === 'bad' && !o.out);
  if (!h) return;
  h.exorcised = true;
  if (tier >= 1) (run.banned = run.banned || []).push(h.id);
  hkOut(h, tier >= 1 ? 'n0! not for good!' : 'fine. FINE. i\'m out.');
  Sound.shatter(); flash(C.accent, 0.25, 0.5); shake(6, 0.3);
  setTimeout(() => setMsg(`> exorcist: ${hkName(h.id).toLowerCase()} is out${tier >= 1 ? ', for good' : ''}.`, C.accent), 900);
}
function stimDown() {
  const run = st.run;
  if (!run || !run.stim) return;
  if (run.stim.zombie) { run.stim = null; run.rot = Math.min(run.rot || 0, ROT.max - 1); return; }   // ZOMBIE: back to 150, you keep what fits
  run.maxInt -= run.stim.add; run.integrity = Math.min(run.integrity, run.maxInt);
  run.stim = null;
}
// 0DAY: the real node, marked (t.zd, drawn gold). st.corp.zd: how many layers after this one get it too.
const ZD_ALL = 99;   // legendary: every layer left (a number, not Infinity: it's saved)
function zeroDay(lv, tier) {
  const c = st.corp, more = [0, 1, ZD_ALL][tier] || 0, real = lv.tiles[lv.safe];
  if (real.zd) c.zd = Math.min(ZD_ALL, (c.zd || 0) + 1 + more);   // already marked (PING, ENCORE): it reaches a layer further
  else { real.zd = true; c.zd = Math.min(ZD_ALL, (c.zd || 0) + more); }
  Sound.ping(1568); flash(C.money, 0.12, 0.3);
  setMsg(c.zd >= ZD_ALL ? '> 0day: real node marked, all corp.' : c.zd ? `> 0day: marked, +${c.zd} layer${c.zd === 1 ? '' : 's'}.` : '> 0day: the real node, marked.', C.money);
}
// WORM: armed on the map, the next map tap picks a corp ahead (the sector boss too). Every layer there starts with a
// third of its ICE eaten (never all of it).
function wormTargets() {
  const run = st.run, cur = run && run.at && run.map[run.at];
  if (!cur) return [];
  const top = SECTOR_STEPS * (run.sector + 1);
  return Object.values(run.map).filter(n => n.step > cur.step && n.step <= top && (n.type === 'corp' || n.type === 'final') && !n.worm && !run.visited.includes(n.id));
}
function wormAt(id) {
  const run = st.run, n = run.map[id];
  if (!n || !wormTargets().includes(n)) { Sound.deny(); setMsg('> worm: tap a corp ahead.', C.mid); return; }
  n.worm = true; run.wormAim = false; st.mapSel = null;
  takeItem('worm'); tally('gear');   // spent as it goes
  Sound.trap(); flash(C.accent, 0.1, 0.25);
  setMsg('> worm sent. it waits in there.', C.accent);
}
function wormBite(lv, c, run) {
  const ice = shuffle(lv.tiles.filter(t => !isReal(t) && !t.loaded && t.state === 'closed'), rngFor(run.seed, 'worm', c.node.id, c.idx));
  const k = Math.min(ice.length - 1, Math.max(1, Math.round(ice.length / 3)));
  if (k <= 0) return false;
  for (const t of ice.slice(0, k)) lockTile(t, C.accent, 'worm');
  setMsg(`> the worm was here: ${k} ICE eaten.`, C.accent);
  return true;
}
// SKIP: any node two rows ahead, never onto the sector boss's row.
function skipTargets() {
  const run = st.run, cur = run && run.at && run.map[run.at];
  if (!cur) return [];
  const top = SECTOR_STEPS * (run.sector + 1);
  return Object.values(run.map).filter(n => n.step === cur.step + 2 && n.step < top && (n.sector || 0) === run.sector && !run.visited.includes(n.id));
}
// SWAP: integrity and missing integrity trade places. Not at full (that's 0), not at exactly half (nothing changes).
const swapOk = () => { const run = st.run; if (!((st.mode === 'map' || st.mode === 'play') && !st.busy && !st.transitioning && !bloodMoney())) return false;
  return zombie() ? (run.rot || 0) * 2 > rotMax() : run.integrity < run.maxInt && run.integrity * 2 !== run.maxInt; };   // (ZOMBIE: only when it helps)
function swapHealth() {
  const run = st.run, was = run.integrity;
  if (zombie()) {   // ZOMBIE (the user's check): your rot flips, 120 of 150 becomes 30
    const r0 = run.rot || 0; run.rot = rotMax() - r0;
    Sound.shield(); flash(C.accent, 0.2, 0.4); shake(3);
    return setMsg(`> swap: rot ${r0} -> ${run.rot}.`, C.accent);
  }
  run.integrity = run.maxInt - was;
  const up = run.integrity > was;
  Sound.shield(); flash(up ? C.accent : C.danger, 0.2, 0.4); shake(up ? 3 : 6);
  setMsg(`> swap: ${was} -> ${run.integrity} int.${up ? '' : ' ouch.'}`, up ? C.accent : C.danger);
}
// FAKE: armed, the next tap on a mod in the tray (engine/input.js) takes it up a step, for good.
const fakeable = k => !!(MODS[k] && MODS[k].tiers) && !modMaxed(k);
function fakeMod(key) {
  const run = st.run;
  st.selMod = -1;
  if (!fakeable(key)) { Sound.deny(); setMsg(`> fake: ${MODS[key].name.toLowerCase()} is maxed.`, C.mid); return; }
  addMod(key, modTier(key));   // as if found again: up one step (BUFFER heals what it adds)
  run.fakeAim = false;
  takeItem('fake'); tally('gear');   // spent as it takes
  modFired(key); Sound.buy(); flash(C.accent, 0.12, 0.3);
  setMsg(`> fake: ${MODS[key].name.toLowerCase()} is ${tierLabel(modView(key)).toLowerCase()} now.`, C.accent);
}
// NUKE: the corp is gone. It counts as beaten, the layers left (this one too) pay half, the boss reward still comes.
async function nukeCorp(lv) {
  const run = st.run, c = st.corp;
  st.busy = true;
  const left = c.counts.length - c.idx;
  const cr = Math.round(payFor(lv) * left * 0.5);
  Sound.trap(); setTimeout(() => Sound.shatter(), 120);
  flash(C.bright, 0.7, 1.4); shake(18, 1);
  setMsg('> NUKE.', C.danger);
  for (const t of lv.tiles) {
    if (!reduced()) { const i = lv.tiles.indexOf(t), { x, y } = tileCenter(t); explode(snapshot(cl => cl.own === 't' + i), x, y, { col: C.danger, power: 2 }); }
    if (t.state === 'closed') { t.state = 'locked'; t.lockedBy = 'nuke'; }
  }
  await wait(1100);
  if (st.lv !== lv) return;
  earn(cr, run);
  c.nuked = true; c.idx = c.counts.length;
  Sound.loot(); setMsg(`> the corp is gone. +${cr}cr.`, C.money);
  await wait(900);
  await wipeOut(0);
  return finishCorp();
}
// RELOAD (mod): going into a corp, every gear you hold only one of becomes two (engine/run.js startCorp).
function reloadGear() {
  const singles = st.run.items.filter(s => s.n === 1 && !isLoot(s.key) && !ITEMS[s.key].chip);   // (not chips: Greg, 2026-11-21)
  for (const s of singles) s.n = 2;
  if (singles.length) modFired('reload');
}
// ENCORE (the user, 2026-10-30): a tap turns it on (its chip glows on the belt) or off again. On, the next gear you use
// goes off twice and one ENCORE is spent then. A stack of them still only doubles.
function toggleEncore() {
  const run = st.run;
  run.encore = !run.encore;
  st.hoverItem = -1; st.selItem = -1;
  if (run.encore) { Sound.shield(); setMsg('> encore on: next gear goes twice.', C.accent); }
  else { Sound.tick(); setMsg('> encore off.', C.mid); }
}
// ENCORE: the next gear you use goes off twice. Gear that moves you, aims, or clears / ends a layer can't go twice:
// ENCORE stays primed for the next one that can.
// Gear you arm (the user, 2026-10-30): a tap arms it (its chip glows), a second tap cancels, and it's only spent when it
// fires (pingAt, fakeMod, wormAt). So a stray tap never wastes one.
const holds = key => !!(st.run && st.run.items.some(s => s.key === key));
const ARMS = {
  ping: { on: () => !!(st.mode === 'play' && st.lv && st.lv.pingAim), set: v => { st.lv.pingAim = v; }, msg: '> ping armed: tap a node.' },
  fake: { on: () => !!st.run.fakeAim, set: v => { st.run.fakeAim = v; }, msg: '> fake armed: tap a mod.' },
  worm: { on: () => !!st.run.wormAim, set: v => { st.run.wormAim = v; st.mapSel = null; }, msg: '> worm armed: tap a corp ahead.' },
};
function toggleArm(key) {
  const a = ARMS[key], on = !a.on();
  a.set(on);
  st.hoverItem = -1; st.selItem = -1;
  if (on) { Sound.tick(); setMsg(a.msg, C.accent); }
  else { Sound.tick(); setMsg(`> ${ITEMS[key].name.toLowerCase()} off.`, C.mid); }
}
// A gear's chip glows on the belt while it's on (ENCORE) or armed.
const gearOn = key => key === 'encore' ? !!st.run.encore : key === 'g0dexe' ? g0dxOn() : ARMS[key] ? ARMS[key].on() && holds(key) : false;
const ENCORE_NO = new Set(['crowbar', 'leash', 'bone', 'muzzle', 'honey', 'exorcist', 'egg', 'encore', 'ping', 'route', 'warp', 'tunnel', 'mesh', 'skip', 'worm', 'nuke', 'swap', 'stim', 'fake', 'allin', 'tithe', 'blast', 'rollup', 'split', 'freeze', 'slomo', 'anchor', 'pass']);
const encoreOk = key => !ENCORE_NO.has(key) && !key.startsWith('call');
async function encoreAgain(key, tier, first) {
  const lv = st.lv;
  await first;
  for (let i = 0; i < 80 && st.busy && st.lv === lv; i++) await wait(50);   // (BEES and the like: let the first one finish)
  await wait(300);
  if (!st.run || st.lv !== lv || st.transitioning) return;
  if (!canUse({ key, tier, n: 1 })) { setMsg('> encore: nothing left to hit.', C.mid); return; }
  Sound.ui();
  gearFx(key, tier);
  setMsg(`> encore! ${st.msg.replace(/^> /, '')}`, st.msgCol);
}

// Take one of a gear (PASS at the uplink).
function takeItem(key) {
  const i = st.run.items.findIndex(s => s.key === key);
  if (i < 0) return false;
  if (--st.run.items[i].n <= 0) st.run.items.splice(i, 1);
  return true;
}

// ---------------- Items ----------------
// Items some corps switch off (like MOD_OFF): ALL-IN in corps with their own tap rules.
const ITEM_OFF = { allin: def => !!def.tap };
const itemOffHere = key => !!(st.mode === 'play' && st.corp && st.corp.hasBoss && ITEM_OFF[key] && ITEM_OFF[key](st.corp.def));
// Why an item can't be used right now (shown when you try): a short line for the info row.
function whyNotItem(stack) {
  if (st.mode === 'g0df' && st.g0df) return g0dfGearWhy(stack);   // the G0D fight (engine/g0dfight_loop.js)
  const key = stack.key, inCorp = st.mode === 'play' && st.corp && st.corp.hasBoss;
  if (key === 'g0dexe') return g0dxWhy();
  if (ITEMS[key].quest) return 'POPS wants it: CASH OUT with it.';
  if (ITEMS[key].chip) return 'a chip: CASH OUT to keep it.';   // (engine/deck.js)
  if (itemOffHere(key)) return 'off in this corp.';
  if (key === 'patch') return zombie() ? 'no rot to fix.' : 'integrity is full.';
  if (key === 'route' || key === 'warp' || key === 'tunnel' || key === 'mesh') return st.mode !== 'map' ? 'only on the map.' : st.run.warpAim || st.run.tunnel || st.run.mesh === st.run.sector ? 'already open: pick a node.' : 'nowhere to go.';
  if (key === 'pass') return 'use it on the UPLINK screen.';
  if (key === 'swap') return bloodMoney() ? 'nothing to swap.' : zombie() ? 'not much rot yet: it would make it worse.' : st.run.integrity >= st.run.maxInt ? 'that will kill you.' : st.run.integrity * 2 === st.run.maxInt ? 'half and half: nothing would change.' : 'wait a moment.';
  if (key === 'fake') return 'no mod can go any higher.';
  if (key === 'skip') return st.mode !== 'map' ? 'only on the map.' : st.run.skipAim ? 'already open: pick a node.' : 'the boss is in the way.';
  if (key === 'worm') return st.mode !== 'map' ? 'only on the map.' : 'no corp ahead to send it to.';
  if (key === 'rewind' && inCorp && (st.corp.frozen || (st.lv && st.lv.frozen))) return 'time already stopped.';
  if (key === 'rewind' && inCorp && (stack.tier || 0) < 2 && !st.timer) return 'no clock running.';
  if (key === 'wall') return (stack.tier || 0) < 2 && st.run.shield >= FW_MAX ? `firewall is maxed: ${fwTag(FW_MAX)}.` : 'only inside a corp.';
  if (key === 'frag' && st.mode === 'fish') return st.fish && (st.fish.reel || st.fish.card) ? 'not while you reel one in.' : 'no fish to hit.';
  if (!inCorp && key !== 'wall') return 'only inside a corp layer.';
  if (key === 'nuke' && st.corp.node.type === 'final') return 'too big to nuke.';
  if (key === 'nuke' && st.run.tutorial) return 'not in the training.';
  if (st.busy) return 'wait a moment.';
  if (key === 'magnet') return 'no $ node to pull.';
  if (key === 'crowbar') return !st.corp || !st.lv ? 'in a corp, on a layer.' : st.corp.node.type === 'final' ? 'a sector boss: no door to pry.' : st.corp.hasBoss && snkLeft(st.corp) < 2 ? 'the boss layer: no floors left to sneak.' : 'no way in by SNEAKERNET here.';
  if (key === 'stim') return st.run.stim ? 'already stimmed.' : bloodMoney() ? 'blood money: nothing to stim.' : 'nothing to stim.';
  if (key === 'egg') return 'already hatched one.';
  if (key === 'exorcist') return 'no rival here to kick out.';
  if (['leash', 'muzzle', 'honey'].includes(key)) return 'no rival here.';
  if (key === 'taunt') return st.run.heaven ? 'nobody up here to hear you.' : hkRivals().length ? 'a rival is already here.' : st.lv && st.lv.n < 2 ? 'not on the public node.' : 'nobody answers.';
  if (key === 'possess') return hkPossessed() ? `already riding ${hkName(hkPossessed().id).toLowerCase()}.` : 'no rival here to ride.';
  if (key === 'bone') return 'no rival here, or no ICE to throw it on.';
  if (key === 'zeroday' && (st.corp.zd || 0) >= ZD_ALL) return 'already marked, all corp.';
  if (BOSS_GEAR[key] && st.lv && st.lv.n > 1) return BOSS_GEAR[key].why(st.lv);
  if (key === 'split' && st.lv && st.lv.split) return 'already split this layer.';
  return 'nothing to use it on.';
}
// ---- GEAR: what each gear item does. ok(c): can it be used now; use(tier, lv, run): do it (return a promise for one
// that takes a moment). c: { run, tier, onMap, inLayer, layerGear, closed } (gearCtx). A gear with no use is handled
// before gearFx (ENCORE, the ARMS: PING, FAKE, WORM) or somewhere else (PASS: the UPLINK). Boss gear: BOSS_GEAR.
// Why one can't be used: whyNotItem (its order matters: the general reasons come first). New gear: an entry here.
function gearCtx(tier) {
  const run = st.run, onMap = st.mode === 'map' && !st.busy && !st.transitioning, inLayer = st.mode === 'play' && !st.busy && st.lv;
  const layerGear = !!inLayer && !!st.corp && st.corp.hasBoss && st.lv.n > 1;
  return { run, tier, onMap, inLayer, layerGear, closed: layerGear ? st.lv.tiles.filter(t => t.state === 'closed') : [] };
}
const GEAR = {
  patch: {
    ok: () => canHeal(),
    use(tier, lv, run) {
      const before = run.integrity;
      heal(tier + 1);
      Sound.buy(); setMsg(`> patched. +${run.integrity - before} int`, C.accent);
    },
  },
  lotto: { ok: () => !st.transitioning, use() { lottoScratch(); } },   // LOTTO: any time, anywhere
  wall: {
    ok: c => c.tier < 2 ? (c.run.shield || 0) < FW_MAX : st.mode === 'play' && !!st.corp && st.corp.hasBoss && !st.corp.wallAll,
    use(tier, lv, run) {
      if (tier >= 2) { st.corp.wallAll = true; setMsg('> firewall: no hits for this corp.', C.accent); }
      else { run.shield = Math.min(FW_MAX, run.shield + tier + 1); setMsg(`> firewall up. ${fwTag(run.shield)}`, C.accent); }   // (FW counts in hex, to F: engine/hud.js)
      Sound.shield();
    },
  },
  route: {
    ok: c => c.onMap && nodesAhead().length > 0,
    use() {
      rerouteMap();
      st.mapSel = null;
      st.boardStart = performance.now();
      Sound.whoosh();
      setMsg('> rerouted. the net shifts.', C.accent);
    },
  },
  warp: {
    ok: c => c.onMap && (c.tier >= 1 ? warpTargets() : nodesAhead()).length > 0 && !(c.tier >= 1 && c.run.warpAim),
    use(tier, lv, run) {
      if (tier >= 1) {   // epic: you aim it
        run.warpAim = true; st.mapSel = null;
        Sound.whoosh(); setMsg("> warp open: pick any node you haven't been.", C.accent);
      } else {
        const target = pickR(nodesAhead(), rngFor(run.seed, 'warp', run.at, run.depth));
        setMsg('> warp open...', C.accent);
        enterNode(target, true);
      }
    },
  },
  tunnel: {
    ok: c => c.onMap && !c.run.tunnel && !!c.run.at && rowMates().length > 0,
    use(tier, lv, run) { run.tunnel = true; st.mapSel = null; Sound.whoosh(); setMsg('> tunnel dug: go to any node in this row.', C.accent); },
  },
  mesh: {
    ok: c => c.onMap && c.run.mesh !== c.run.sector && (nodesAhead().length > 0 || meshSides().length > 0),
    use(tier, lv, run) { run.mesh = run.sector; st.mapSel = null; Sound.whoosh(); setMsg('> mesh up: every node links to the next row, all sector.', C.accent); },
  },
  skip: {
    ok: c => c.onMap && !c.run.skipAim && skipTargets().length > 0,
    use(tier, lv, run) { run.skipAim = true; st.mapSel = null; Sound.whoosh(); setMsg('> skip: pick a node 2 rows ahead.', C.accent); },
  },
  worm: { ok: c => !!c.run.wormAim || (c.onMap && wormTargets().length > 0) },   // armed: a tap cancels (ARMS)
  encore: { ok: () => !st.transitioning },   // a tap turns it on or off (toggleEncore)
  egg: { ok: () => !st.transitioning && !st.mp && !hasChick(), use() { hatchEgg(); } },   // EGG: anywhere (not twice); a pet (engine/pet.js)
  swap: { ok: () => swapOk(), use() { swapHealth(); } },
  fake: { ok: c => !!c.run.fakeAim || (!st.transitioning && c.run.mods.some(fakeable)) },   // armed: a tap cancels (ARMS)
  pass: { ok: () => false },   // on the UPLINK screen
  purge: {
    ok: c => !!c.inLayer && st.lv.tiles.some(t => t.state === 'closed' && !t.safe),
    use(tier, lv, run) {
      let locked = 0;
      for (let k = 0; k <= tier; k++) {
        let opts = lv.tiles.filter(t => t.state === 'closed' && !t.safe && !t.loaded);
        if (!opts.length) opts = lv.tiles.filter(t => t.state === 'closed' && !t.safe);
        if (!opts.length) break;
        const r = rngFor(run.seed, 'purge', st.corp.node.id, st.corp.idx, lv.tiles.filter(t => t.state === 'locked').length);
        lockTile(pickR(opts, r), C.accent, 'purge');
        locked++;
      }
      setMsg(`> purged ${locked} ICE node${locked === 1 ? '' : 's'}.`, C.accent);
    },
  },
  split: {
    ok: c => !!c.inLayer && !st.lv.split && candidates().length > 1,
    use(tier, lv, run) {
      const s = lv.tiles[lv.safe];
      if (tier === 0) {
        const vertical = rngFor(run.seed, 'split', st.corp.node.id, st.corp.idx)() < 0.5;
        for (const t of lv.tiles) {
          const sameHalf = vertical ? (t.col < lv.cols / 2) === (s.col < lv.cols / 2) : (t.row < lv.rows / 2) === (s.row < lv.rows / 2);
          if (!sameHalf) t.ruledOut = true;
        }
        setMsg(`> split: it is in the ${vertical ? (s.col < lv.cols / 2 ? 'left' : 'right') : (s.row < lv.rows / 2 ? 'top' : 'bottom')} half.`, C.accent);
      } else {
        // rare: rule out 2/3 of the ICE still in play; epic: all but one
        const ice = shuffle(lv.tiles.filter(t => t.state === 'closed' && !t.safe && !t.ruledOut), rngFor(run.seed, 'split', st.corp.node.id, st.corp.idx));
        const k = tier >= 2 ? Math.max(0, ice.length - 1) : Math.floor(ice.length * 2 / 3);
        ice.slice(0, k).forEach(t => { t.ruledOut = true; });
        setMsg(`> split: ${k} ICE ruled out.`, C.accent);
      }
      lv.split = true;
      Sound.shield();
    },
  },
  allin: { ok: c => !!c.inLayer && st.corp.hasBoss && !itemOffHere('allin') && st.lv.n > 1 && st.lv.tiles[st.lv.safe].state === 'closed', use() { allIn(); } },
  tilt: { ok: c => c.layerGear && st.lv.rows > 1 && c.closed.length > 1, use: (tier, lv) => tiltBoard(lv) },
  shake: { ok: c => c.layerGear && c.closed.length > 1, use: (tier, lv) => shakeBoard(lv) },
  frag: { ok: c => (c.layerGear && c.closed.some(t => !isReal(t))) || fishFragOk(), use: (tier, lv) => st.mode === 'fish' ? fishFrag(tier) : fragBoard(lv, tier) },   // (at the PIER: engine/fishing.js)
  shoe: { ok: c => c.layerGear && c.closed.some(t => !isReal(t)), use(tier, lv) { throwShoe(lv); } },
  ping: { ok: c => ARMS.ping.on() || (c.layerGear && c.closed.length > 1) },   // armed: a tap cancels (ARMS)
  magnet: { ok: c => c.layerGear && c.closed.some(t => t.loaded), use(tier, lv) { magnetPull(lv, tier >= 1); } },
  zeroday: { ok: c => c.layerGear && st.lv.tiles[st.lv.safe].state === 'closed' && (st.corp.zd || 0) < ZD_ALL, use(tier, lv) { zeroDay(lv, tier); } },
  stim: { ok: c => c.layerGear && !c.run.stim && !bloodMoney(), use() { stimUp(); } },
  crowbar: { ok: c => c.layerGear && snkInsideOk(), use() { return snkInside('crowbar'); } },   // CROWBAR: in by SNEAKERNET from this layer (engine/snk_nodes.js)
  // rival gear: a rival here
  leash: { ok: c => !!c.inLayer && !!st.corp && hkRivals().length > 0, use() { hkLeash(); } },
  muzzle: { ok: c => !!c.inLayer && !!st.corp && hkRivals().length > 0, use() { hkMuzzle(); } },
  honey: { ok: c => !!c.inLayer && !!st.corp && hkRivals().length > 0, use() { hkHoney(); } },
  bone: { ok: c => !!c.inLayer && !!st.corp && hkRivals().length > 0 && hkIce(st.lv).length > 0 && !st.lv.bone, use(tier, lv) { hkBone(lv); } },
  exorcist: { ok: c => !!c.inLayer && !!st.corp && hkList().some(h => h.side === 'bad' && !h.out), use(tier) { exorcise(tier); } },
  taunt: { ok: c => c.layerGear && !c.run.heaven && !hkRivals().length && !!hkTauntPick(), use() { hkTaunt(); } },   // (engine/hackers.js)
  possess: { ok: c => !!c.inLayer && !!st.corp && hkRivals().length > 0 && !hkPossessed(), use() { hkPossess(); } },   // EXORCIST: a rival here   // (ZOMBIE: no rot this corp: stimUp)
  nuke: { ok: c => c.layerGear && st.corp.node.type === 'corp' && !c.run.tutorial && !st.mp, use: (tier, lv) => nukeCorp(lv) },
  rewind: {
    ok: c => c.layerGear && !st.corp.frozen && !st.lv.frozen && (c.tier >= 2 ? (!!st.timer || !!st.corp.def.tick) : !!st.timer),
    use(tier, lv) {
      const tm = st.timer;
      // (legendary: COLDBREW's boss gear, corps/coldbrew.js; it was the epic until v14.52)
      if (tier >= 3) { st.corp.frozen = true; freezeLayer(lv); setMsg('> rewind: every clock stops. for this whole corp.', C.accent); }
      else if (tier === 2) { freezeLayer(lv); setMsg('> rewind: every clock stops. this layer.', C.accent); }
      else if (tier === 1) { tm.left = tm.max; tm.lastSec = Math.ceil(tm.left); setMsg('> rewind: the clock is full again.', C.accent); }
      else { tm.max += 5; tm.left += 5; tm.lastSec = Math.ceil(tm.left); setMsg('> rewind: +5 seconds.', C.accent); }
      Sound.shield();
    },
  },
};
function canUse(stack) {
  const run = st.run;
  if (!run || st.wipe || !stack) return false;
  const key = stack.key, tier = stack.tier || 0;
  if (key === 'g0dexe') return g0dxCanToggle();   // G0D.exe: a switch (engine/g0dexe.js)
  if (isLoot(key)) return false;   // loot (and quest gear) lives in the LOOT bag: it's carried and sold, not used
  if (key !== 'patch' && key !== 'lotto' && st.mode === 'g0df' && st.g0df && G0DF_GEAR.includes(key)) return g0dfGearOk(stack);   // the G0D fight (engine/g0dfight_loop.js)
  if (GEAR[key]) return GEAR[key].ok(gearCtx(tier));
  if (BOSS_GEAR[key]) { const c = gearCtx(tier); return c.layerGear && BOSS_GEAR[key].ok(st.lv); }
  return false;
}

// ---- Gear: a tap, or dragged to the TRASH (the user, 2026-10-28). A drag on a gear item brings up [ TRASH ] centered
// on the line above the mod row; drop it there and one of it is gone (one at a time from a stack). No money, no undo:
// the terminal says it's trashed. Anywhere in a run (layers too: the clock keeps going); not in the training.
const gearDragOk = () => !!(st.run && !st.tut && !st.mp && !st.transitioning && !st.pause && !st.dev);
function gearRelease(gp) {
  if (!gp.moved) {   // a tap: two-tap mode shows its info first, then uses it
    st.selMod = -1;
    if (save.tapMode === 'one' || st.selItem === gp.i) useItem(gp.i);
    else { st.selItem = gp.i; Sound.tick(); }
    return;
  }
  st.selItem = -1;
  if (gearOverTrash()) trashItem(gp.i);
}
// The TRASH: its spot (cells), and whether the pointer is over it (a generous target: a row above and below too)
function trashSpot() { const w = 11; return { x: Math.floor((L.wc - w) / 2), y: BOARD_Y + L.gh + 1, w }; }   // (the rule line above the mod row)
function gearOverTrash() {
  if (!st.ptr) return false;
  const t = trashSpot(), cx = (st.ptr.x - L.ox) / L.cw, cy = (st.ptr.y - L.oy) / L.chh;
  return cx >= t.x - 3 && cx <= t.x + t.w + 3 && cy >= t.y - 1.5 && cy <= t.y + 2;
}
function trashItem(slot) {
  const run = st.run, stack = run && run.items[slot];
  if (!stack || !gearDragOk()) return;
  if (ITEMS[stack.key].quest) { setMsg('> you can\'t trash that. POPS wants it.', C.rep); return Sound.deny(); }
  const name = ITEMS[stack.key].name;
  if (--stack.n <= 0) run.items.splice(slot, 1);
  st.selItem = -1; st.hoverItem = -1;
  Sound.trash();
  const got = pocketShred(stack.key, stack.tier || 0);   // THE POCKET SHREDDER (a SYSOP post: engine/bench.js): the components go to your WORKBENCH
  setMsg(got ? `> shredded ${name.toLowerCase()}: ${pocketText(got)}` : `> trashed ${name.toLowerCase()}.`, got ? C.money : C.mid);
  if (!reduced()) {   // it crumbles into the bin
    const t = trashSpot(), col = rarityCol(ITEMS[stack.key].rarity);
    const cells = [...('[' + name + ']')].map((ch, i) => ({ ch, x: pxX(t.x + t.w / 2 - name.length / 2 + i), y: pxY(t.y), col }));
    explode(cells, pxX(t.x + t.w / 2), pxY(t.y + 0.5), { power: 0.35, grav: 1.2, life: [0.3, 0.6] });
  }
}

function useItem(slot) {
  const run = st.run;
  if (!run || st.transitioning) return;
  if (!tutAllows('item', slot)) return tutNo();
  const stack = run.items[slot];
  if (!stack) return;
  if (!canUse(stack)) {   // say why, where the info was, and shake the item
    st.itemDeny = { slot, at: performance.now(), text: whyNotItem(stack) };
    st.selItem = slot;
    Sound.deny();
    return;
  }
  const key = stack.key, tier = stack.tier || 0;
  if (key === 'encore') return toggleEncore();   // ENCORE: a switch; spent when it doubles something
  if (key === 'g0dexe') return g0dxToggle();   // G0D.exe: a switch, never spent (engine/g0dexe.js)
  if (ARMS[key]) return toggleArm(key);   // PING, FAKE, WORM: armed by a tap, cancelled by another, spent when they fire
  tally('gear');   // THE RECORD (engine/feats.js)
  stack.n--;
  if (stack.n <= 0) run.items.splice(slot, 1);
  st.hoverItem = -1; st.selItem = -1;
  if (run.encore && !run.items.some(s => s.key === 'encore')) run.encore = false;   // (the ENCORE was sold or trashed)
  const twice = !!run.encore && encoreOk(key);   // ENCORE: this one goes off twice, and one ENCORE is spent
  if (twice) { run.encore = false; takeItem('encore'); tally('gear'); }
  const first = gearFx(key, tier);
  if (twice) encoreAgain(key, tier, first);
}
// What a gear does (useItem; ENCORE runs it again). Returns a promise for the ones that take a moment.
function gearFx(key, tier) {
  const run = st.run, lv = st.lv;
  if (st.mode === 'g0df' && st.g0df && G0DF_GEAR.includes(key)) return g0dfGearUse(key, tier);   // the G0D fight
  if (GEAR[key] && GEAR[key].use) return GEAR[key].use(tier, lv, run);
  if (BOSS_GEAR[key]) BOSS_GEAR[key].use(lv, performance.now());
}

function toggleMute() {
  save.muted = !save.muted;
  persist();
  Sound.levels();
  Sound.ui();
}

function cyclePalette(d = 1) {
  const keys = playerPalettes(), n = keys.length;
  save.palette = keys[((keys.indexOf(save.palette) + (d < 0 ? -1 : 1)) % n + n) % n];
  refreshPalette();
  persist();
  Sound.ui();
}

// The palette for what's on screen: inside a corp, that corp's own (if corp colors
// are on); everywhere else, the player's palette from settings.
function scenePalette(corpKey) {
  if (st.run && st.run.tutorial && PALETTES[TUT.palette]) return applyPalette(TUT.palette, true, 0);   // the training run: one palette throughout
  if (EDITOR && st.editorPal && PALETTES[st.editorPal]) return applyPalette(st.editorPal, true, st.editorDark || 0);   // the palette being edited, everywhere
  const ck = corpKey && save.corpColors ? 'c_' + corpKey : null;
  const c = st.corp, dark = corpKey && c && c.def.key === corpKey && c.def.dark && st.lv ? st.lv.dark || 0 : 0;   // BLACKOUT
  applyPalette(ck && PALETTES[ck] ? ck : save.palette, false, dark);
}
const refreshPalette = () => scenePalette(st.corp && st.corp.hasBoss ? st.corp.def.key : null);
// BLACKOUT: the lights come back on (corp beaten, or you're out)
const lightsOn = () => { if (corpHas('dark') && st.lv && st.lv.dark) { st.lv.dark = 0; refreshPalette(); } };
const toggleCorpColors = () => { save.corpColors = !save.corpColors; persist(); refreshPalette(); Sound.ui(); };
