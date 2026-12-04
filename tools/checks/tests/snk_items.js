// tools/checks/tests/snk_items.js: SNEAKERNET's mods and chips (Greg, 2026-12-04; docs/notes/2026-12-04-sneakernet-items.md).
// Hidden till SNEAKERNET is open. SKELETON KEY (an exotic): a door [▼] on one layer of every corp; tap it, sneak from
// there (a floor a layer left). CROWBAR (gear): the same, from the layer you're on; caught: back on it, +1 ICE a layer.
// HARDLINE (a HEAT chip): caught is a real death. SAFE MODE (a CRASH chip): die, one last sneak from the bottom floor,
// out your own door: the corp beaten, full INT. Engine: engine/snk_nodes.js; sneakernet.js opts.crash.
// Run by tools/test.js (a headless page, tools/checks/harness.js).
module.exports = { name: 'snk_items', body: `
  await settle();
  save.legacy = {}; save.quests = {};
  const wait = async (f, ms) => { for (let i = 0; i < (ms || 4000) / 50 && !f(); i++) await sleep(50); return f(); };
  const plainCorp = () => availableNodes().map(i => st.run.map[i]).find(n => n.type === 'corp' && !corpDef(n.corp).pattern && !corpDef(n.corp).doors);
  const into = async (seed) => {
    B.startRun(seed, false); await settle('start ' + seed); await B.pick(st.lv.safe); await settle('public ' + seed); if (st.mode !== 'map') { B.toMap(); await settle('map ' + seed); }
    const n = plainCorp(); await B.enterNode(n); await settle('enter ' + seed); await wait(() => !st.busy && !st.wipe);
    return n;
  };
  const endSnk = async over => { Object.assign(__demo.S, over); SNK.stop(); await sleep(300); await wait(() => !st.busy && !st.wipe && !st.transitioning, 6000); };

  // hidden till SNEAKERNET is open
  save.snkOpen = false;
  check(!modsOfKind('exotic').includes('skelkey') && !codexMods().includes('skelkey') && !gearAllowed('crowbar'), 'closed: no SKELETON KEY, no CROWBAR');
  check(deckHidden('SM0') && deckHidden('HL1') && !cxChips().includes('SM0'), 'closed: no SAFE MODE, no HARDLINE');
  save.snkOpen = true;
  // never: G0D's corps (the MAZE, CERBERUS, G0D; HAD3S's MYCONET), the quest seeds, THE BBS's corp, sector bosses
  check(!snkCorpOk({ type: 'corp', corp: 'maze', heaven: 'maze' }) && !snkCorpOk({ type: 'corp', corp: 'cerberus' }) && !snkCorpOk({ type: 'corp', corp: 'myconet' }) && !snkCorpOk({ type: 'final', corp: 'omni' }) && !snkCorpOk({ type: 'corp', corp: 'basic', bbs: true }), 'no SNEAKERNET: the MAZE, CERBERUS, MYCONET, a sector boss, THE BBS');
  check(snkCorpOk({ type: 'corp', corp: 'basic' }) && !snkRunOk({ seed: 'H3AV3N' }) && !snkRunOk({ seed: 'HAD3S' }) && !snkRunOk({ seed: 'X', tutorial: true }) && !snkRunOk({ seed: 'X', heaven: true }) && snkRunOk({ seed: 'SNKITEMS1' }), 'a plain corp yes; H3AV3N, HAD3S, the training no');
  check(modsOfKind('exotic').includes('skelkey') && gearAllowed('crowbar') && !deckHidden('SM0') && cxChips().includes('HL1'), 'open: all four');

  // THE LAYER, built from the game's layer (sneakernet/gen.js floorLayer's L): F1 of a sneak from inside, or SAFE
  // MODE's bottom floor. Its nodes on their cells; your door in the room you came by; the real node: stairs down (F1)
  // or the payload; broken ICE: walls down, dark, nothing in it
  { const G = SNK.makeGen({ state: () => null });
    const L = { cols: 3, rows: 2, nodes: [{ col: 0, row: 0, door: true }, { col: 1, row: 0, real: true }, { col: 2, row: 0, broken: true }, { col: 0, row: 1 }, { col: 2, row: 1 }] };
    const f = G.floorLayer('LAYERTEST', 1, Object.assign({ at: 'top' }, L)), nodes = f.rooms.filter(o => o.src);
    const of = (c, r) => nodes.find(o => o.src.col === c && o.src.row === r);
    check(nodes.length === 5, 'THE LAYER from a layer: a room for each of its 5 nodes (' + nodes.length + ')');
    const door = of(0, 0), real = of(1, 0), broke = of(2, 0);
    check(door && G.at(f, door.mid.x, door.mid.y) === 'E' && f.start && door.set.has(f.start.x + ',' + f.start.y), 'F1: your door on the floor of the room you came by, you beside it');
    check(real && G.at(f, real.mid.x, real.mid.y) === '>' && f.down && !f.payload && f.roofAt, 'F1: the real node has the stairs down; no payload; THE ROOF up');
    const walls = [];
    for (let y = broke.y; y < broke.y + 5; y++) for (let x = broke.x; x < broke.x + 7; x++) if (x === broke.x || y === broke.y || x === broke.x + 6 || y === broke.y + 4) walls.push(G.at(f, x, y));
    check(broke.broken && walls.filter(w => w === '#').length < walls.length / 2 && !f.pats.some(p => p.guard && broke.set.has(p.x + ',' + p.y)) && !broke.lit, 'broken ICE: walls mostly down (' + walls.filter(w => w === '#').length + ' of ' + walls.length + ' stand), no guard, dark');
    const v = G.floorLayer('LAYERTEST', 3, Object.assign({ at: 'vault' }, L)), vr = v.rooms.find(o => o.src && o.src.real);
    check(vr && v.payload && v.payload.x === vr.mid.x && v.payload.y === vr.mid.y && v.up, 'SAFE MODE\\'s bottom floor: the payload in the real node, the stairs up'); }

  // SKELETON KEY: the door, on its layer; a tap: SNEAKERNET, a floor a layer left; the payload out: the corp beaten
  let n = await into('SNKITEMS1');
  addMod('skelkey', 0); addMod('iceeater', 0);
  const c = st.corp, doorHere = async () => { c.skelIdx = c.idx; c.counts[c.idx] = Math.max(4, c.counts[c.idx]); enterLayer(); await wait(() => !st.busy); return st.lv.tiles.findIndex(t => t.skel); };
  let door = await doorHere();
  check(door >= 0 && st.lv.tiles[door].glyph[1].trim() === '[▼]' && !st.lv.tiles[door].safe, 'SKELETON KEY: a door [▼], in place of an ICE');
  check(!candidates().includes(st.lv.tiles[door]) && !hkCands(st.lv).includes(st.lv.tiles[door]) && !iceOpen(st.lv).includes(st.lv.tiles[door]), 'the door is not ICE: no candidate, no rival target, no locker target');
  // ICE EATER with it: all the ICE gone, the door still there: the layer clears (the door is optional)
  { const idx0 = c.idx; for (const t of st.lv.tiles) if (!isReal(t) && !t.skel && t.state === 'closed') t.state = 'locked';
    await wait(() => c.idx > idx0, 6000);
    check(c.idx > idx0, 'ICE EATER: every ICE eaten, the door left: the layer clears (' + idx0 + ' to ' + c.idx + ')'); }
  removeMod('iceeater'); await wait(() => !st.busy);
  // THIEF: a tap on the door isn't an ICE hit, so it takes nothing; what it took before goes on to THE FENCE (or back)
  door = await doorHere(); c.mod = 'thief'; c.stolen = ['sniffer'];
  const mods0 = st.run.mods.join();
  const left = c.counts.length - c.idx, int0 = st.run.integrity, rep0 = st.run.repBonus || 0;
  pick(door); await wait(() => st.snk, 3000); await sleep(300);
  check(st.snk && SNK.job === 'corp' && __demo.S.floors.length === Math.min(4, left) && st.run.integrity === int0, 'tap it: SNEAKERNET, ' + Math.min(4, left) + ' floors, no bite (' + (__demo.S && __demo.S.floors.length) + ')');
  check(st.run.mods.join() === mods0 && c.stolen.join() === 'sniffer', 'THIEF: the door tap took nothing');
  { const L = SNK.runOpts && SNK.runOpts.layer;
    check(L && L.nodes.length === st.lv.tiles.length && L.nodes.filter(x => x.door).length === 1 && L.nodes.filter(x => x.real).length === 1, 'the layer goes in with it: its nodes, the real one, the door you came by'); }
  await endSnk({ have: true, alerts: 0, exitBy: 'door', over: { win: true, out: true, head: 'C L E A N   J O B', lines: ['a test.'] } });
  check(!st.snk && (st.run.repBonus || 0) > rep0 && st.run.visited.includes(n.id) && st.corp && st.corp.snk, 'the payload out: the corp beaten, +' + ((st.run.repBonus || 0) - rep0) + ' REP');
  check((st.run.fence || []).some(f => f.key === 'sniffer') || st.run.mods.includes('sniffer'), 'THIEF: its stolen mod went on (THE FENCE, or back to you)');

  // CROWBAR, caught: back on the layer, +1 ICE on every layer left; the door's gone after it's used
  n = await into('SNKITEMS2');
  addItem('crowbar', 0);
  const c2 = st.corp, at = c2.idx, counts0 = c2.counts.slice();
  useItem(st.run.items.findIndex(s => s.key === 'crowbar')); await wait(() => st.snk, 3000); await sleep(300);
  check(st.snk && SNK.job === 'corp' && !st.run.items.some(s => s.key === 'crowbar'), 'CROWBAR: in by SNEAKERNET, spent');
  check(snkPauseLines().some(l => /back to the layer/.test(l.text || '')), 'its menu: leave, back to the layer');
  await endSnk({ over: { win: false, head: 'T R A C E D', lines: ['a test.'] } });
  check(!st.snk && st.mode === 'play' && st.corp === c2 && c2.idx === at && c2.counts.slice(at).every((k, i) => k === Math.min(CONFIG.maxNodes, counts0[at + i] + 1)), 'caught: back on the layer, +1 ICE a layer (' + c2.counts.join() + ')');

  // HARDLINE: caught is a real death
  addItem('crowbar', 0); st.run.chips = (st.run.chips || []).concat('HL1');
  const run2 = st.run;
  useItem(st.run.items.findIndex(s => s.key === 'crowbar')); await wait(() => st.snk, 3000); await sleep(300);
  await endSnk({ over: { win: false, head: 'T R A C E D', lines: ['a test.'] } });
  await wait(() => run2.ended, 6000);
  check(run2.ended, 'HARDLINE, caught: the run is over');
  await sleep(2500);

  // SAFE MODE: die in a corp: the bottom floor, no payload, your own door; out: the corp beaten, full INT
  n = await into('SNKITEMS3');
  st.run.chips = (st.run.chips || []).concat('SM0');
  const run3 = st.run; run3.integrity = 0; die(); await wait(() => st.snk, 4000); await sleep(300);
  const S = __demo.S;
  check(st.snk && SNK.job === 'crash' && S.crash && S.fi === S.floors.length - 1 && S.floors.every(f => !f.payload), 'SAFE MODE: the bottom floor, no payload (F' + (S.fi + 1) + ' of ' + S.floors.length + ')');
  check(snkPauseLines().some(l => /you die/.test(l.text || '')), 'its menu: leave and you die');
  await endSnk({ exitBy: 'door', over: { win: true, out: true, head: 'R E B O O T', lines: ['a test.'] } });
  check(!run3.ended && run3.integrity === run3.maxInt && run3.visited.includes(n.id) && st.corp && st.corp.snk, 'out your own door: alive, full INT, the corp beaten');
  check(run3.safeModeSec === (run3.sector || 0) && !snkCrashOk(run3), 'once a sector');

  // SAFE MODE with ZOMBIE: out with half its rot; with BLOOD MONEY: credits for 5 hits
  n = await into('SNKITEMS4');
  st.run.chips = (st.run.chips || []).concat('SM0'); addMod('zombie', 0);
  const run4 = st.run; run4.rot = rotMax(); die(); await wait(() => st.snk, 4000); await sleep(300);
  await endSnk({ exitBy: 'door', over: { win: true, out: true, head: 'R E B O O T', lines: ['a test.'] } });
  check(!run4.ended && run4.rot === Math.round(rotMax() / 2), 'ZOMBIE: out with half the rot (' + run4.rot + ')');
  n = await into('SNKITEMS5');
  st.run.chips = (st.run.chips || []).concat('SM0'); addMod('bloodmoney', 0);
  const run5 = st.run; run5.credits = 0; die(); await wait(() => st.snk, 4000); await sleep(300);
  await endSnk({ exitBy: 'door', over: { win: true, out: true, head: 'R E B O O T', lines: ['a test.'] } });
  check(!run5.ended && run5.credits >= bloodCost(5), 'BLOOD MONEY: out with 5 hits of credits (' + run5.credits + 'cr, a hit ' + bloodCost(1) + ')');
  delete save.snkOpen;
` };
