// NeoN+1 engine/snk_nodes.js: SNEAKERNET in a run (docs/SNEAKERNET.md "The merge plan" step 4). Once DIALUP's client is
// registered (NEW USER: save.snkOpen, engine/forty.js), about 1 corp in 4 has a way in by SNEAKERNET: a ▼ by it on
// the map, and [ SNEAK ] beside [ BREACH ] on its card (engine/mapview.js). SNEAK plays that corp's building in
// SNEAKERNET (engine/snk_host.js snkOpen, a job), its floors by the corp's level. Then (SNK.result):
//   the payload out: the corp counts as beaten (its reward screen), the CR you carried out, and bonus REP (SNK_NODE.rep:
//     more for your own door, more for not being seen), cashed out with the run's REP as ever
//   out without it: the CR you carried out, then the corp, as it is
//   caught (traced, fell...): nothing out, and the corp, +1 ICE a layer: they're awake (run.snkWary: engine/run.js corpPlan)
// What goes in is a stand-in (a sock puppet): its INT isn't yours, and getting caught never ends your run.
// Loads after engine/snk_host.js.
'use strict';
NEON_FILES.push(['engine/snk_nodes.js', 'v17.00']);

// odds: a corp's chance of a way in (never a sector boss); floors: by corp level (LV1-5; Greg, 2026-11-28);
// rep: the bonus for the payload out (door: your own door or THE ROOF, else another way out; ghost: never seen; quiet:
// seen 1-2 times). (The training's lines say so: sneakernet/sneakernet.js TUT 'out'.) Doubled (Greg, 2026-12-04: a sneak
// takes much longer than its layers): rep, cr (the loot you carry out, x2) and loot (items into the bag for the payload
// out, leaning to the rarer: engine/loot.js dropLoot), on top of the corp's reward screen and its boss loot.
const SNK_NODE = { odds: 0.25, floors: [2, 2, 3, 3, 4], rep: { door: 16, other: 8, ghost: 8, quiet: 4 }, cr: 2, loot: 2, lootRare: 2 };
const snkFloors = n => SNK_NODE.floors[Math.max(0, Math.min(4, (corpDef(n.corp).level || 1) - 1))];

// Where SNEAKERNET never goes (Greg, 2026-12-04: "disable it on some corps, like the maze in heaven"): only the game's
// own corps (CORPS), so not G0D's (engine/heaven.js HEAVEN: the MAZE, CERBERUS, G0D; HAD3S's MYCONET), nor a node set
// apart (node.heaven), THE BBS's corp, the quest seeds (H3AV3N, HAD3S: their own rules), anywhere in heaven, the training run, or
// multiplayer. Every way in asks it: the map's SNEAK (snkMark, snkAllHere), SKELETON KEY and CROWBAR (snkInsideOk),
// SAFE MODE (snkCrashOk).
const snkCorpOk = n => !!(n && n.type === 'corp' && CORPS[n.corp] && !n.heaven && !n.bbs);
const snkRunOk = (run = st.run) => !!(run && !run.tutorial && !run.heaven && !questSeed(run.seed) && !st.mp);   // (run.heaven: up in H3AV3N, however you got there; Greg: no sneaking past G0D)

// ---------------- The map ----------------
// A new sector (engine/map.js addSector): its corps get a way in, by the seed. Not a test or quest seed, not
// multiplayer, not THE BBS's corp.
function snkMark(nodes, seed, s) {
  if (!save.snkOpen || st.mp || testSeed(seed) || questSeed(seed)) return;
  for (const n of Object.values(nodes)) if (n.sector === s && snkCorpOk(n) && rngFor(seed, 'snk', n.id)() < SNK_NODE.odds) n.snk = true;
}
// a way in here: not been in, not tried this run. save.snkAll (dev, Greg 2026-12-04, for testing: the dev menu's
// [sneak: all], THE SHELL's snk.all): every corp but a sector boss and THE BBS's, on any map.
const snkAllHere = n => !!(save.snkAll && snkCorpOk(n) && snkRunOk() && n.id !== bossIdOf(n.sector));
const snkHere = n => !!(n && (n.snk || snkAllHere(n)) && st.run && !st.run.visited.includes(n.id) && !(st.run.snkTried || []).includes(n.id));
// THE BBS or a corp's: what the map marks and SNEAK plays ('bbs' / 'corp'), or null
const snkWayIn = n => fortyBbsHere(n) ? 'bbs' : snkHere(n) ? 'corp' : null;

// ---------------- SNEAK ----------------
// engine/run.js enterNode(node, false, false, 'corp') does the moving in, then this
function snkSneak(node) {
  const run = st.run, d = corpDef(node.corp);
  (run.snkTried = run.snkTried || []).push(node.id); run.pending = { kind: 'snk', id: node.id }; saveRun();   // (pending: closed mid-sneak, the resume goes into the corp: engine/menus.js resumeRun)
  if (!snkOpen(`${run.seed}-${node.id}`, 'corp', r => snkCorpDone(node, r), { floors: snkFloors(node), name: d.name })) startCorp(node);
}
// the bonus REP for getting the payload out (r: SNK.result). THE ROOF pays as your door does (Greg, 2026-12-01: you
// still go up through every floor, and call the hover and hold out); the FIRE EXIT and the rest, less.
const snkRep = r => (r.exit === 'door' || r.exit === 'roof' ? SNK_NODE.rep.door : SNK_NODE.rep.other) + (!r.seen ? SNK_NODE.rep.ghost : r.seen <= 2 ? SNK_NODE.rep.quiet : 0);
// HARDLINE (a chip, data/chips.js HL1; Greg 2026-12-04): no stand-in. A sneak's CR and REP x2; caught is a real death.
const snkHard = () => chipOn('HL1');
const snkPayCr = r => (r && r.out && r.cr ? r.cr * SNK_NODE.cr * (snkHard() ? 2 : 1) : 0);
// the payload out: loot into the bag (SNK_NODE.loot), its names for the message
const snkWinLoot = node => { const got = dropLoot(rngFor(st.run.seed, 'snkloot', node.id), SNK_NODE.loot, SNK_NODE.lootRare); return got.length ? ' loot: ' + got.join(', ') + '.' : ''; };
// What a sneak brings out, the same from the map (snkCorpDone) or from inside a corp (snkInsideDone): caught on
// HARDLINE is a real death; the CR you carried out; a win: REP, THE RECORD's job, the loot, the corp beaten (from: the
// corp you sneaked out of). Returns { done, end } when that's the end of it (return end), else { cr }.
function snkPayOut(node, r, from) {
  const run = st.run;
  if (snkCaught(r) && snkHard()) return { done: true, end: snkRealDeath(node) };
  const cr = snkPayCr(r);
  if (cr) earn(cr, run);   // (the loot you carried out, as CR: Greg, 2026-11-28, for now)
  if (r && r.out && r.win) {
    const rep = snkRep(r) * (snkHard() ? 2 : 1);
    run.repBonus = (run.repBonus || 0) + rep;
    tally('snkJobs');   // (THE RECORD)
    setMsg(`> SNEAKERNET: out with it. +${rep} REP` + (cr ? `, +${cr} CR.` : '.') + snkWinLoot(node), C.rep);
    return { done: true, end: snkCorpWon(node, from) };
  }
  return { done: false, cr };
}
function snkCorpDone(node, r) {
  const run = st.run;
  if (!run) return;
  run.pending = null;
  const pay = snkPayOut(node, r);
  if (pay.done) return pay.end;
  const cr = pay.cr;
  if (r && r.over && !r.out) (run.snkWary = run.snkWary || []).push(node.id);   // caught: they're awake
  saveRun();
  startCorp(node);
  setMsg(r && r.out ? `> SNEAKERNET: out, empty handed${cr ? `. +${cr} CR` : ''}. now the corp.` : r && r.over ? '> SNEAKERNET: caught. they know you\'re coming: +1 ICE a layer.' : '> SNEAKERNET: left. now the corp.', r && r.over && !r.out ? C.danger : C.dim);
}
// The corp counts as beaten, as if breached: a corp with no layers played (engine/run.js finishCorp: the record, the
// corp's reward screen). No boss, so none of a boss's own on-clear. (THE BBS too: engine/forty.js) from: the corp you
// sneaked out of, from inside (SKELETON KEY, CROWBAR, SAFE MODE): THIEF's stolen mods go on to THE FENCE as ever, and
// BRUTE FORCE's count (Greg, 2026-12-04). Its rivals don't count as beaten (Greg: fine).
function snkCorpWon(node, from) {
  st.corp = { def: corpDef(node.corp), node, tier: node.tier, idx: 0, counts: [0], hasBoss: false, sector: node.sector || 0, snk: true,
    stolen: from && from.stolen ? from.stolen.slice() : [], lost: from ? from.lost || 0 : 0 };
  finishCorp();
}

// caught: the end screen came up and you weren't out (traced, banned, fell; LEAVE from the menu isn't caught)
const snkCaught = r => !!(r && r.over && !r.out);

// ---------------- From inside a corp (Greg, 2026-12-04; docs/notes/2026-12-04-sneakernet-items.md) ----------------
// SKELETON KEY (an exotic mod): one layer of every corp has a door [▼] (engine/run.js enterLayer: c.skelIdx); tap it.
// CROWBAR (gear): from the layer you're on. Either way: SNEAKERNET from here down, a floor for each layer left (the
// boss's too; 2 to 4). The payload out: the corp beaten, as a SNEAK from the map. Out empty: back on this layer. Caught:
// back on it, +1 ICE on every layer left (HARDLINE: dead). Not on a boss layer, not a sector boss (snkInsideOk).
const SKEL_GLYPH = normMotif(['', '[▼]', '']);
const snkLeft = c => c.counts.length - c.idx;
// (and not the corps a tap means something else in: SIMON's pattern, MONTY's doors)
const snkCorpInOk = c => !!(c && c.hasBoss && snkCorpOk(c.node) && snkRunOk() && !c.def.pattern && !c.def.doors && snkLeft(c) >= 2);
const snkInsideOk = () => !!(st.lv && snkCorpInOk(st.corp) && typeof SNK !== 'undefined');
// the layer SKELETON KEY's door is on (engine/run.js startCorp): any but the boss's
const skelIdxFor = (c, run) => Math.floor(rngFor(run.seed, 'skel', c.node.id)() * Math.max(1, c.counts.length - 1));
// The layer you're on, for SNEAKERNET to build a floor from (sneakernet/gen.js floorLayer's L; Greg, 2026-12-04): each
// node's cell, the real one, the ICE already broken (hit, locked, eaten: anything but closed), and the node you came in
// by (SKELETON KEY's door).
const snkLayerOf = (lv, doorTile = null) => !lv || !lv.tiles ? null : { cols: lv.cols, rows: lv.rows,
  nodes: lv.tiles.map(t => ({ col: t.col, row: t.row, real: !!t.safe, broken: !isReal(t) && !t.skel && t.state !== 'closed', door: t === doorTile })) };
async function snkInside(how, doorTile = null) {
  if (!snkInsideOk()) return false;
  const run = st.run, c = st.corp, node = c.node, idx = c.idx, layer = snkLayerOf(st.lv, doorTile);
  if (how === 'key') c.skelUsed = true;
  st.busy = true; c.snkHeld = true;
  await lineWipeOut();   // (SNEAKERNET's own wipe, in and out: engine/effects.js THE LINE WIPE)
  const ok = snkOpen(`${run.seed}-${node.id}-L${idx}`, 'corp', r => snkInsideDone(c, r), { floors: Math.min(4, snkLeft(c)), name: c.def.name, layer });
  if (!ok) { st.busy = false; c.snkHeld = false; enterLayer(); lineWipeGo(); return false; }
  lineWipeGo();
  return true;
}
function snkInsideDone(c, r) {
  const run = st.run;
  if (!run || st.corp !== c) return;
  c.snkHeld = false;
  const pay = snkPayOut(c.node, r, c);
  if (pay.done) return pay.end;
  const cr = pay.cr;
  if (snkCaught(r)) for (let i = c.idx; i < c.counts.length; i++) c.counts[i] = Math.min(CONFIG.maxNodes, c.counts[i] + 1);
  enterLayer();   // (this layer again: the same one, the seed's; its door gone, c.skelUsed)
  setMsg(snkCaught(r) ? "> SNEAKERNET: caught. they're awake: +1 ICE a layer." : r && r.out ? `> SNEAKERNET: out, empty handed${cr ? `. +${cr} CR` : ''}. back to the layer.` : '> SNEAKERNET: left. back to the layer.', snkCaught(r) ? C.danger : C.dim);
}

// SAFE MODE (a CRASH chip, data/chips.js SM0): die in a corp (not a sector boss), once a sector: you wake up in its
// building, on the bottom floor, no payload, and only your own door is out (sneakernet.js opts.crash). Out: the corp
// beaten, full INT. Caught, or LEAVE: dead, as you were (no other CRASH chip: one socket). engine/runend.js die.
const snkCrashOk = run => !!(run && chipOn('SM0', run) && run.safeModeSec !== (run.sector || 0) && st.corp && st.corp.hasBoss && st.lv
  && snkCorpOk(st.corp.node) && snkRunOk(run) && !run.diedPier && typeof SNK !== 'undefined');
async function snkCrash() {
  const run = st.run, c = st.corp, node = c.node, layer = snkLayerOf(st.lv);
  run.safeModeSec = run.sector || 0;
  st.busy = true; st.timer = null; c.snkHeld = true;
  Sound.death(); setMsg('> traced... SAFE MODE.', C.danger);
  await wait(900);
  await lineWipeOut();
  const ok = snkOpen(`${run.seed}-${node.id}-SAFE`, 'crash', r => snkCrashDone(c, r), { floors: snkFloors(node), name: c.def.name, crash: true, layer });
  lineWipeGo();
  if (!ok) return snkRealDeath(node);
}
function snkCrashDone(c, r) {
  const run = st.run;
  if (!run || st.corp !== c) return;
  if (!(r && r.out && r.win)) return snkRealDeath(c.node);
  const cr = r.cr || 0;
  if (cr) earn(cr, run);
  // what you come back with (Greg, 2026-12-04): full INT; ZOMBIE: half its rot; BLOOD MONEY: credits for 5 hits (a
  // hit costs more each sector: engine/mods.js bloodCost), or what you had if that's more
  const how = zombie() ? (run.rot = Math.round(rotMax() / 2), 'rot down to ' + run.rot + '.') : bloodMoney() ? (run.credits = Math.max(run.credits, bloodCost(5)), run.credits + 'cr: 5 hits.') : (run.integrity = run.maxInt, 'full INT.');
  setMsg('> SAFE MODE: out your own door. ' + how + (cr ? ` +${cr} CR.` : ''), C.accent);
  return snkCorpWon(c.node, c);
}
// a real death from SNEAKERNET (HARDLINE caught, SAFE MODE failed): no CRASH chip, no CONTINUE: the run ends
async function snkRealDeath(node) {
  const run = st.run;
  if (!run || run.ended) return;
  run.integrity = 0; st.busy = true; st.timer = null; st.dieRun = run;
  if (node && node.corp && CORPS[node.corp]) dieCodex(run, corpDef(node.corp).key);   // (the codex record, and CX5's piece)
  setMsg(chipOn('HL1', run) ? '> HARDLINE: they traced it to you.' : '> SAFE MODE: caught. traced.', C.danger);
  st.dying = true; Sound.death();
  await wait(1100);
  await endRun(false);
}
