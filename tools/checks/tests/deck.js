// tools/checks/tests/deck.js: YOUR DECK (engine/deck.js). The dev screen: it opens and draws, and power goes to the
// oldest chips first, so the chip you just slotted is the one with none. The real deck: you get it at USER, it lives
// in save.deck, its mk comes from THE BOARD's posts, and its switches turn posts off for your runs.
module.exports = { name: 'deck', body: `
  openDeck({ dev: true }); await sleep(400);
  check(st.mode === 'panel' && st.panelFn === deckLines, 'it opens as a full panel');
  check(buildScene(performance.now(), false).length > 300, 'it draws');
  const p0 = deckPower();
  check(p0.budget === 6 && p0.used === 5 && !p0.off.length, 'starts at 5 of 6, all on: ' + JSON.stringify([p0.used, p0.budget, p0.off]));
  deckSlot('BM4', 'BT2');
  let p = deckPower();
  check(p.off.length === 1 && p.off[0] === 'BT2', 'the newest chip is the one with no power: ' + JSON.stringify(p.off));
  check(DECK.slots.BT2 === 'BM4', 'it still goes in');
  check(DECK.fx && DECK.fx.kind === 'dead' && DECK.fx.sid === 'BT2', 'no power: the drain and the sparks (the show)');
  check(buildScene(performance.now(), false).length > 300, 'the board draws during it');
  check(deckLook().blobs.length > 20 && deckWires().size > 200, 'hidden tech blobs and the wire map: ' + deckLook().blobs.length + ' / ' + deckWires().size);
  check(DECK.snakes === undefined || Array.isArray(DECK.snakes), 'snakes');
  { const U = deckUnder(), ids = DECK_SOCKETS.filter(s => s.g !== 'glyph').map(s => s.id), rects = DECK_SOCKETS.concat(DECK_PARTS);
    const cells = ids.flatMap(id => (U[id] || []).flat());
    check(ids.every(id => (U[id] || []).length >= 1), 'every socket has under-traces: ' + ids.filter(id => !(U[id] || []).length).join(' '));
    check(cells.every(([x, y, ch]) => '─│┌┐└┘'.includes(ch) && !rects.some(r => x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h)), 'they are box lines and never cross a socket or a part');
    deckUnderMap = null; check(JSON.stringify(deckUnder()) === JSON.stringify(U), 'they are fixed (the same every time)'); }
  check(deckLook().silk.length >= 4 && deckLook().vias.length > 0, 'silkscreen and vias found room: ' + deckLook().silk.map(x => x[2]).join(' '));
  check(['DEAD', 'MAN'].includes(deckStickText('DEADMAN', 1000)) && deckStickText('EJECT', 0) === 'EJECT', 'the CRASH stick: a word at a time');
  deckSlot('PS4', 'SH4');
  p = deckPower();
  check(p.on.has('SH4') && p.off.length === 1, 'a newer, cheaper chip still gets what is left: ' + JSON.stringify([...p.on]));
  DECK.snakes = []; deckSlot('LI2', 'PSU');
  check(DECK.fx && DECK.fx.kind === 'in' && DECK.fx.sid === 'PSU', 'power: the wave and the burst');
  { const rs = (DECK.snakes || []).filter(sn => sn.under);
    check(reduced() || (rs.length >= 4 && rs.length <= 7 && rs.every(sn => sn.rc === rarityCol(DECK_CHIPS.LI2[2]) && sn.path.length <= 21 && sn.ch.every(c => '─│╭╮╰╯'.includes(c))) && (!DECK_TECH_ON || (DECK.techs && DECK.techs.length >= 5))),
      'a burst of 4 to 7 rounded snakes in its rarity, and tech blobs pop around it: ' + rs.length); }
  check(buildScene(performance.now() + 300, false).length > 300, 'the board draws with them');
  if (!reduced()) { DECK.techs = null; buildScene(performance.now() + 4000, false);
    check(DECK.techs && DECK.techs.length >= 1 && DECK.techs.every(b => b.col === rarityCol(DECK_CHIPS.LI2[2]) && ![...b.t].some((_, i) => deckUnderAt(b.x + i, b.y))), 'a tech blob where each burst snake ends, in its rarity, never on a chip: ' + (DECK.techs || []).length); }
  if (!reduced()) { const sel0 = DECK.sel; DECK.techs = null; DECK.selTechNext = 0; DECK.sel = { kind: 'socket', id: 'PSU' }; DECK.scroll = 20; buildScene(performance.now() + 9000, false);
    check(DECK.techs && DECK.techs.some(b => b.col === rarityCol(DECK_CHIPS[DECK.slots.PSU][2])), 'a selected socket: tech blobs around it now and then, in its rarity');
    DECK.techs = null; DECK.selTechNext = 0; DECK.sel = { kind: 'socket', id: 'SH2' }; const k2 = DECK.slots.SH2; delete DECK.slots.SH2; buildScene(performance.now() + 9100, false);
    check(DECK.techs && DECK.techs.every(b => b.col === deckTraceCol()), '...the trace color when it is empty');
    if (k2) DECK.slots.SH2 = k2; DECK.sel = sel0; DECK.techs = null; }
  p = deckPower();
  check(p.budget === 9 && !p.off.length, 'a bigger cell lights them all: ' + JSON.stringify(p.off));
  deckSlot('SC1', 'PSU');
  p = deckPower();
  check(p.off.includes('BT2') && !p.off.includes('BT1'), 'back to the small cell: the newest go dark first: ' + JSON.stringify(p.off));
  deckSlot('LD3', 'BT2');
  check(DECK.slots.BT2 === 'LD3' && !DECK.slots.BT1, 'a chip moves (one of each)');
  deckPick('BT1'); check(DECK.pick && DECK.pick.id === 'BT1', 'the picker opens');
  check(buildScene(performance.now(), false).length > 300, 'the picker draws');
  deckPick('OV1'); check(DECK.pick.id === 'BT1', 'a locked socket has no picker');
  DECK.pick = null; deckPick('SH4'); buildScene(performance.now(), false);
  check(DECK.pick.sel === 'PS4', 'the picker starts on the chip in the socket: ' + DECK.pick.sel);
  DECK.pick.keys.move(-1); check(DECK.pick.sel !== 'PS4' && DECK.pick, 'the keys move the pick, it stays open');
  const next = DECK.pick.sel; DECK.pick.keys.go(); check(!DECK.pick && DECK.slots.SH4 === next, 'go slots it and closes: ' + DECK.slots.SH4);
  deckPick('SH3'); buildScene(performance.now(), false);
  const row = id => hits.find(h => h.id === id);
  render(performance.now()); const r = row('dkk_WH0') || row('dkk_PS4'), want = r && r.id.slice(4);
  r.onTap(); check(DECK.pick && DECK.pick.sel === want, 'one tap picks: ' + want);
  r.onTap(); check(!DECK.pick && DECK.slots.SH3 === want, 'a second tap slots it and closes: ' + DECK.slots.SH3);
  deckTapPart('rom'); check(DECK.sel.kind === 'part' && DECK.sel.id === 'cpu', 'the ROM pins select the CPU');
  deckTapPart('cpu'); check(DECK.cpu && !DECK.pick, 'a second tap opens the CPU popup');
  check(buildScene(performance.now(), false).length > 300, 'the CPU popup draws');
  const was = DECK.nemesis; render(performance.now()); const nb = hits.find(h => h.id === 'dksweemesis' || h.id === 'dkswnemesis'); nb.onTap();
  check(DECK.nemesis !== was, 'NEMESIS cycles to the next corp: ' + was + ' > ' + DECK.nemesis);
  render(performance.now()); hits.find(h => h.id === 'dkswnemesisL').onTap(); check(DECK.nemesis === was, 'the [<] arrow steps back: ' + DECK.nemesis);
  const tb = hits.find(h => h.id === 'dkswstray'); tb.onTap(); check(!DECK.sw.has('stray'), 'a switch turns off');
  deckKey('escape'); check(!DECK.cpu, 'Escape closes it');
  DECK.scroll = 0; deckCarry('FL3'); check(!DECK.carry, 'a chip with no open socket: no carry');
  deckCarry('HC1'); check(!DECK.carry, 'HEAT (mk IV) has no open socket yet');
  DECK.mk = 3; DECK.scroll = 0; deckCarry('GR8');
  check(DECK.carry === 'GR8' && deckScrollGoal() + deckViewRows() >= 38 && deckScrollGoal() <= 34, 'SLOT scrolls (smoothly) the OVERVOLT sockets into view: ' + deckScrollGoal());
  await sleep(DECK_SCROLL_MS + 200); buildScene(performance.now(), false); check(DECK.scroll === deckScrollGoal() && !DECK.scrollTo, 'the scroll gets there: ' + DECK.scroll);
  // the FUSE is mk IV's own power: chips there don't use the cell
  DECK.mk = 4; DECK.fuse = true; DECK.blown = false;
  const c0 = deckPower().used; deckSlot('FL3', 'SU1'); deckSlot('OMNI', 'BS1');
  const pf = deckPower();
  check(pf.fuse && pf.fuse.used === 6 && pf.fuse.budget === DECK_FUSE_PWR && pf.used === c0, 'mk IV runs on the fuse, not the cell: ' + JSON.stringify(pf.fuse) + ' cell ' + pf.used);
  // PENNY (HEAT, batch 12f): +3 for the FUSE while it's in an open HEAT socket, -2 starting INT, BROWNOUT leaves it
  deckSlot('PN1', 'HT1'); const pp = deckPower();
  check(pp.fuse.budget === DECK_FUSE_PWR + 3 && pp.on.has('HT1') && pp.used === c0 && deckPenny(), 'PENNY: the FUSE gets +3, the cell nothing: ' + JSON.stringify(pp.fuse));
  check(DECK_INT.PN1 === -2 && !DECK_HEAT_REP.PN1 && DECK_CHIPS.PN1[2] === 'legendary', 'PENNY: -2 INT, no REP, legendary');
  check(DECK_FUSE_PWR + 4 + DECK_PENNY_PWR <= 15, 'with FUSE II it still fits one hex character (F)');
  DECK.blown = true; check(deckPower().fuse === null && deckPower().used === c0 && !deckPenny(), 'a blown fuse: mk IV dark, the cell unchanged, PENNY off');
  DECK = null; DECK_DEV = null;

  // ---- the real deck
  const keep = JSON.stringify(save);
  save.legacy = {}; save.deck = null; save.rep = 5000; save.nemesis = null; CALL_QUEUE.length = 0;
  deckEnsure(); check(!save.deck, 'GUEST: no deck yet');
  for (const k of ['hard', 'cash', 'kit', 'belt']) save.legacy[k] = 1;
  boardLevelNews(2);
  check(save.deck && save.deck.slots.PSU === 'SC1' && save.deck.chips.ST0 === 1, 'USER: the deck is yours, with its cell and STITCH: ' + JSON.stringify(save.deck && save.deck.slots));
  check(CALL_QUEUE.some(c => c.who === 'pops' && c.btn), 'POPS calls about it, with a button to see it');
  FEAT_QUEUE.length = 0; CALL_QUEUE.length = 0;
  openDeck(); await sleep(300);
  check(DECK.real && DECK.mk === 2 && deckOwned().sort().join() === 'FA1,PG0,SC1,ST0' && DECK.slots.BT2 === 'PG0' && DECK.slots.BT1 === 'FA1', 'it opens the real deck: mk II, its cell, STITCH, PURGE, and FIRST AID (bought before): ' + deckOwned());
  check(buildScene(performance.now(), false).length > 300, 'the real deck draws');
  deckPull('SPL'); buildScene(performance.now(), false);
  check(!save.deck.slots.SPL && !save.deck.order.includes('SPL'), 'a change goes into the save: ' + JSON.stringify(save.deck.slots));
  deckSlot('ST0', 'SPL'); buildScene(performance.now(), false);
  check(save.deck.slots.SPL === 'ST0', 'and back');
  deckUpgrade3(); check(DECK.mk === 2 && !legacyLv('deck3'), 'mk III waits for ELITE');
  for (const k of ['drops', 'remote', 'bench']) save.legacy[k] = 1;
  check(boardLevel() === 3, 'ELITE');
  deckFuseIn(); check(!legacyLv('fuse'), 'the FUSE needs mk III first');
  const r0 = save.rep; deckUpgrade3();
  check(DECK.mk === 3 && legacyLv('deck3') === 1 && save.rep === r0 - deckCost('deck3'), 'mk III is THE BOARD post, at its price: ' + (r0 - save.rep));
  check(DECK.up && DECK.up.mk === 3, 'buying mk III in the deck: the fanfare');
  buildScene(performance.now(), false); DECK.up = null;
  save.legacy.market = 1; check(boardLevel() === 4, 'SYSOP (mk III and LOYALTY CARD)');
  deckFuseIn(); check(DECK.mk === 4 && DECK.fuse && legacyLv('fuse') === 1, 'the FUSE: mk IV');
  save.deck.seenMk = 3; openDeck(); await sleep(100); check(DECK.up && DECK.up.mk === 4, 'bought on THE BOARD: the fanfare the next time you open your deck'); DECK.up = null;
  check(!LEGACY.some(u => u.placeholder) && LEGACY.filter(u => u.tier === 3).length >= 4 && LEGACY.filter(u => u.tier === 4).length >= 4, 'ELITE and SYSOP: real posts, no placeholders');
  // the switches: STRAY off turns the post off for runs
  save.legacy.stray = 1; openDeck(); await sleep(200);
  check(deckSwitches().join() === 'stray' && postOn('stray'), 'only the posts you own are settings: ' + deckSwitches());
  DECK.sw.delete('stray'); buildScene(performance.now(), false);
  check(!postOn('stray') && save.deck.off.includes('stray'), 'switched off: postOn says no');
  DECK.bits = [0, 0, 0, 0, 1, 1, 1, 1]; deckEnterByte(); buildScene(performance.now(), false);
  check(save.deck.overclock === true && deckPower().budget === 15, 'OVERCLOCK stays on (saved)');
  DECK.bits = [0, 0, 0, 0, 1, 1, 1, 1]; deckEnterByte(); buildScene(performance.now(), false);
  check(save.deck.overclock === false, 'entering it again turns it off');
  wipeProgress(); check(save.deck === null, 'a progression wipe takes the deck too');
  // ---- chips as loot: gear in your belt, kept out of the random pools, home when you cash out
  check(ITEMS.chip_DM5 && ITEMS.chip_DM5.chip === 'DM5' && !gearAllowed('chip_DM5'), 'every chip is gear, kept out of the drop pools');
  check(!shopGear().some(k => ITEMS[k].chip) && !lootPool().some(k => ITEMS[k].chip), 'no chips in markets or loot');
  save.legacy = { hard: 1, cash: 1, kit: 1, belt: 1 }; save.deck = null; CALL_QUEUE.length = 0; deckEnsure(); CALL_QUEUE.length = 0; FEAT_QUEUE.length = 0;
  B.startRun('CHIPTEST', false); await settle('chip run');
  st.run.items = [];
  let nid = null; for (let i = 0; i < 300 && !nid; i++) { const r = rngFor(st.run.seed, 'cachechip', 'n' + i); if (r() < DECK_DROP.cache) nid = 'n' + i; }
  const line = deckCacheChip({ id: nid }), got = st.run.items.find(x => ITEMS[x.key].chip);
  check(line && got, 'a DATA CACHE can drop a chip into your belt: ' + line);
  check(beltLabel(got).length === 5 && beltLabel(got)[0] === '[' && beltLabel(got)[4] === ']' && !/NEW|OWNED/.test(itemView(got.key).tip), 'on the belt: its face, 3 wide; its tip says nothing about owning it (no NEW: Greg, 2026-11-22): ' + beltLabel(got) + ' / ' + itemView(got.key).tip);
  check(whyNotItem(got) === 'a chip: CASH OUT to keep it.' && !canUse(got), "it can't be used in a run");
  check(shredCode({ kind: 'gear', key: got.key }).length >= 1, 'the bench can shred it: ' + shredCode({ kind: 'gear', key: got.key }));
  const ck = ITEMS[got.key].chip;
  deckHome(st.run, false); check(!deckHave(ck), 'die: it never gets home');
  deckHome(st.run, true); check(deckHave(ck) === 1 && FEAT_QUEUE.some(q => q.head === 'YOUR DECK'), 'cash out: it goes home to your deck: ' + ck);
  check(/^OWNED/.test(itemView(got.key).tip) && /shreds/.test(itemView(got.key).tip), 'another one says OWNED, and it shreds: ' + itemView(got.key).tip);
  { const lt = save.bench && save.bench.letters ? Object.values(save.bench.letters).reduce((a, n) => a + n, 0) : 0; FEAT_QUEUE.length = 0;
    deckHome(st.run, true);
    const lt2 = Object.values(benchSave().letters).reduce((a, n) => a + n, 0);
    check(deckHave(ck) === 1 && lt2 >= lt + 3 && FEAT_QUEUE.some(q => q.lines.some(l => /shredded/.test(l))), 'cash out a chip you have: no count, it shreds into its code: ' + (lt2 - lt)); }
  st.run.items = []; for (let i = 0; i < st.run.beltSlots; i++) st.run.items.push({ key: 'patch', tier: 0, n: 1 });
  deckCacheChip({ id: nid }); await sleep(50);
  check(st.swap && st.swap.kind === 'item' && ITEMS[st.swap.key].chip, 'a full belt: the swap comes up');
  st.swap = null; FEAT_QUEUE.length = 0;
  const fo = deckFishChip({ kind: 'gear', key: 'patch', tier: 0 }, { node: { id: 'p1' } });
  check(fo.kind === 'gear' && (fo.key === 'patch' || ITEMS[fo.key].chip), 'the PIER: a gear catch is gear or a chip');
  // ---- the first chip set in a run: slotted, open and powered chips are on (run.chips)
  save.deck.chips = Object.fromEntries(Object.keys(DECK_CHIPS).map(k => [k, 1]));
  save.deck.slots = { PSU: 'LI2', BT1: 'LD3', BT2: 'TF1', BI1: 'QT0', CRS: 'DM5', SPL: 'HZ1', SH1: 'WH0', SH3: 'PS4' };
  save.deck.order = ['PSU', 'BT1', 'BT2', 'BI1', 'CRS', 'SPL', 'SH1', 'SH3'];
  endRun && st.run && (st.run.ended = true);
  B.startRun('CHIPS3', false); await settle('chips run');
  const run3 = st.run;
  check(['TF1', 'LD3', 'QT0', 'DM5', 'HZ1', 'WH0', 'PS4'].every(k => chipOn(k)) && !chipOn('FL3'), 'the slotted, powered chips are on the run: ' + run3.chips);
  check(run3.items.some(x => x.key === 'wall' && x.n >= 3) && run3.items.some(x => x.key === 'frag'), 'LOADOUT: FWALLs and FRAGs in the belt: ' + JSON.stringify(run3.items));
  check(run3.credits >= 60, 'TRUST FUND: +60cr: ' + run3.credits);
  check(deckSpoils(run3) === 0, 'HAZARD PAY leaves the rewards up');
  save.legacy.crew_root = 0;   // THE SHELL is ROOT's (its quest, PAPERWORK): no ROOT, no commands
  check(shellDev() || !shellKnows(SHELL_BY.whoami), 'no ROOT on your crew: THE SHELL knows no chip commands');
  save.legacy.crew_root = 1;
  check(shellKnows(SHELL_BY.whoami) && shellKnows(SHELL_BY.ps) && (shellDev() || !shellKnows(SHELL_BY.flatline)), "THE SHELL knows the chips' commands");
  check(/REP/.test(SHELL_BY.whoami.run([])) && run3.hacked, 'whoami runs, and marks the run hacked');
  const cz = run3.credits; earn(100, run3); check(run3.credits - cz === 100, 'no GREED: earnings as before');
  run3.chips.push('GR8'); const c1 = run3.credits; earn(100, run3); check(run3.credits - c1 === 125, 'GREED: +25%');
  run3.chips.push('TX2'); const c2 = run3.credits; earn(100, run3); check(run3.credits - c2 === 100, 'GREED and TAXED: 125 x 0.8');
  run3.chips = []; const rp = repFor(run3); run3.chips = ['FM2']; check(repFor(run3) === Math.round(rp * 1.2), 'FAME: +20% REP: ' + rp + ' > ' + repFor(run3));
  run3.chips = ['HC1', 'TX2']; check(repFor(run3) === Math.round(rp * 1.5 * 1.25), 'HARDCORE and TAXED: x1.5 x1.25');
  save.legacy.bench = 1; const lkHas = k => benchSave().locker.some(x => x && x.key === k); benchSave().locker.fill(null);
  run3.mods = ['tracer']; run3.chips = []; deckBlackBox(run3); check(!lkHas('tracer'), 'no BLACK BOX: the LOCKER stays empty');
  run3.chips = ['BB7']; FEAT_QUEUE.length = 0; deckBlackBox(run3); check(lkHas('tracer') && /made it out/.test(FEAT_QUEUE[0].lines[0]), "BLACK BOX: your best mod to the WORKBENCH's LOCKER, and it says so");
  benchSave().locker.fill({ kind: 'gear', key: 'wall', tier: 0, n: 1 }); FEAT_QUEUE.length = 0; deckBlackBox(run3);
  check(/full/.test(FEAT_QUEUE[0].lines[1]), 'a full LOCKER: it says nothing was saved');
  FEAT_QUEUE.length = 0; benchSave().locker.fill(null);
  const cn = Object.values(run3.map).find(n => n.type === 'corp');
  run3.chips = ['OMNI']; check(nodeInfo(cn).lines.some(l => /^tell: /.test(l.text)), "OMNI'S EYE: the corp's card shows its tell");
  run3.chips = []; check(!nodeInfo(cn).lines.some(l => /^tell: /.test(l.text)), 'without it: no tell');
  run3.chips = ['FI2']; openStartReward(run3.map['0:1']); await sleep(300);
  check(st.mode === 'panel' && buildScene(performance.now(), false).length > 100, 'FRESH INSTALL: the starter screen, with no perk');
  // the SPOILS chips (Greg, 2026-12-06): STITCH and HAZARD PAY change the skip, LOOT TABLE adds HEAL and CASH picks
  const skipBoss = async () => { openReward(cn); await sleep(300); st.choice.take(null); await sleep(300); };
  run3.chips = ['ST0']; run3.integrity = 1; const cs0 = run3.credits; await skipBoss();
  check(run3.integrity === 2 && run3.credits === cs0, 'STITCH: a skip heals 1 INT, no cash: ' + run3.integrity + ' ' + (run3.credits - cs0));
  run3.chips = ['HZ1']; const cs1 = run3.credits; await skipBoss();
  check(run3.credits - cs1 === 2 * earnInt(ECON.skip.boss), 'HAZARD PAY: a skip pays double: ' + (run3.credits - cs1));
  run3.chips = []; const cs2 = run3.credits; await skipBoss();
  check(run3.credits - cs2 === earnInt(ECON.skip.boss), 'no SPOILS chip: the plain skip: ' + (run3.credits - cs2));
  run3.chips = ['LT2']; openReward(cn); await sleep(300);
  const lt = st.choice.options.filter(o => o.kind === 'spoil');
  check(lt.map(o => o.key).join() === 'heal,cash' && st.choice.options.length > 2, 'LOOT TABLE: HEAL and CASH among the picks: ' + st.choice.options.map(o => o.key));
  check(buildScene(performance.now(), false).length > 100, 'LOOT TABLE: the rewards screen draws');
  run3.integrity = 1; st.choice.take(lt[0]); await sleep(300);
  check(run3.integrity === 3, 'LOOT TABLE: HEAL, +2 INT: ' + run3.integrity);
  openReward(cn); await sleep(300); const cs3 = run3.credits; st.choice.take(st.choice.options.find(o => o.key === 'cash')); await sleep(300);
  check(run3.credits - cs3 === 60, 'LOOT TABLE: CASH, +60cr: ' + (run3.credits - cs3));
  { const od = { chips: { SC1: 1, SP3: 1 }, slots: { PSU: 'SC1', SPL: 'SP3' }, order: ['PSU', 'SPL'], spoils: 2 }; saveFixDeck(od);
    check(od.chips.ST0 === 1 && od.chips.SP3 == null && od.slots.SPL === 'ST0' && od.spoils === undefined, 'an old save: SPOILS (SP3) becomes STITCH (ST0), in its socket: ' + JSON.stringify(od)); }
  run3.chips = []; FEAT_QUEUE.length = 0;
  // ---- testing tools (engine/deck.js DECK_TEST; the editor's TESTING tab and THE SHELL call them)
  DECK_TEST.remove(); check(save.deck === null, 'remove the deck');
  DECK_TEST.all(); check(save.deck && Object.keys(DECK_CHIPS).every(k => save.deck.chips[k] >= 1), 'unlock all chips (it makes the deck)');
  DECK_TEST.reset(); check(Object.keys(save.deck.chips).join() === 'SC1,ST0' && save.deck.slots.PSU === 'SC1', 'reset chips: the starting two');
  DECK_TEST.mk(4); check(deckMkNow() === 4 && legacyLv('deck3') && legacyLv('fuse'), 'mk IV'); DECK_TEST.mk(2); check(deckMkNow() === 2 && !legacyLv('fuse'), 'back to mk II');
  DECK_TEST.add('FL3'); check(save.deck.chips.FL3 === 1, 'add a chip to the deck');
  st.run.items = []; DECK_TEST.belt('OMNI'); check(st.run.items.some(x => x.key === 'chip_OMNI'), 'give a chip onto the belt');
  DECK_TEST.drops(true); const dl = deckCacheChip({ id: 'never-drops-' + Math.random() }); check(!!dl, 'chips always drop: ' + dl); DECK_TEST.drops(false);
  save.deck.slots.BT1 = 'TF1'; save.deck.chips.TF1 = 1; save.deck.order.push('BT1'); DECK_TEST.run(); check(chipOn('TF1'), "deck -> this run: the deck's chips go on now");
  check(['give.chip', 'deck.chips', 'deck.add', 'deck.mk', 'deck.run', 'deck.drops', 'deck.open', 'deck.intro'].every(n => SHELL_BY[n]), 'THE SHELL has the deck commands');
  check(/every chip/.test(SHELL_BY['deck.chips'].run(['all'])), 'deck.chips all runs');
  DECK = null; Object.keys(save).forEach(k => delete save[k]); Object.assign(save, JSON.parse(keep)); persist();
` };
