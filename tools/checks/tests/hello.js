// tools/checks/tests/hello.js: HELLO WORLD wired (engine/quests.js helloStart...; HELLO WORLD batch 9): b0y's call once
// G0D's beaten and THE BOARD's at SYSOP, the five cutscenes moving the steps, the G0D wins for the eye, LIMBO's
// briefing, 9 of each letter, THE KILN's NPU, the fight's binding, the rewards (a gear, the feat, TH3 K1LN), the seeds
// opening as it goes, the fight's story beats told once ever (save.cfTold); and batch 8b, G0D spelled at the WORKBENCH
// with the DIVINE letters (engine/bench.js, the 'g0d' word). Run by tools/test.js.
module.exports = { name: 'hello', body: `
  st.devAccess = false; CULT.story = false;
  save.quests = {}; save.legacy = {}; save.beatG0D = false; save.g0dWins = 0; save.divine = null; save.npu = null; save.kiln = null; save.cfTold = null;
  save.deck = save.deck || deckFreshSave(); save.deck.popsSeen = true;
  CALL_QUEUE.length = 0; st.callBox = null; FEAT_QUEUE.length = 0; st.featBox = null;
  const said = lines => CALL_QUEUE.some(c => c.lines === lines) || !!(st.callBox && st.callBox.lines === lines);
  const callOf = lines => CALL_QUEUE.find(c => c.lines === lines) || (st.callBox && st.callBox.lines === lines ? st.callBox : null);
  const quiet = () => { CALL_QUEUE.length = 0; st.callBox = null; FEAT_QUEUE.length = 0; st.featBox = null; };
  // a cutscene: played to its end (the step moves on), then gone
  const watch = async id => { const ok = st.qScene && st.qScene.id === id; sceneEnd(); st.qScene = null; await sleep(50); return ok; };

  // ---- it starts: G0D beaten, SYSOP
  helloStart(); check(!helloStep(), "G0D not beaten: no quest");
  save.beatG0D = true; save.g0dWins = 3;
  helloStart(); check(!helloStep(), 'not SYSOP yet: no quest');
  for (const u of LEGACY.filter(u => u.tier <= 3)) save.legacy[u.key] = 1;
  check(boardLevel() === BOARD_LEVELS.length, 'SYSOP now: ' + boardLevel());
  check(questSeed('LIMBO') === null && questSeed('TH3W4LL') === null && questSeed('TH3K1LN') === null, 'its seeds are shut');
  helloStart();
  check(helloStep() === 'call' && save.quests.hello.need === 10, 'b0y calls: the quest is on, 10 wins for the eye');
  const c1 = callOf(QUEST_LINES.helloCall);
  check(c1 && c1.who === 'b0y' && /GO TO THE PIER/.test(c1.btn.text), "his call: [ GO TO THE PIER ]");
  check(questsShown().includes('hello'), 'THE BOARD > QUESTS lists it');
  quiet(); c1.btn.onTap();
  check(await watch('hello1'), 'CUTSCENE 1');
  check(helloStep() === 'eye' && questCounterLine('hello') === 'G0D wins: 3 / 10', "on to G0D'S EYE: " + questCounterLine('hello'));

  // ---- the eye: the 10th win
  save.g0dWins = 9; check(!g0dEyeEarn() && helloStep() === 'eye', '9 wins: not yet');
  save.g0dWins = 10; check(g0dEyeEarn() && deckHave('EYE') && helloStep() === 'eyecall', '10: the eye, in your deck');
  quiet(); helloRunEnd();
  const c2 = callOf(QUEST_LINES.helloEye);
  check(c2 && c2.btn, "after the run, b0y calls about it");
  quiet(); helloRunEnd(); check(!said(QUEST_LINES.helloEye), 'once');
  c2.btn.onTap(); check(await watch('hello2'), 'CUTSCENE 2');
  check(helloStep() === 'limbo' && questSeed('LIMBO') === 'limbo' && questSeed('TH3W4LL') === null, 'LIMBO opens (TH3 W4LL not yet)');
  // a quest with 10 already: one more
  { const q = save.quests.hello; save.quests.hello = undefined; delete save.quests.hello; save.g0dWins = 12; quiet(); helloStart();
    check(save.quests.hello.need === 13, '12 wins already: 13 for the eye'); save.quests.hello = q; quiet(); }

  // ---- LIMBO: b0y's briefing
  quiet();
  B.startRun('LIMBO', false); await settle('limbo');
  check(st.run.quest === 'limbo', 'a LIMBO run');
  await sleep(2700);
  check(said(QUEST_LINES.helloBlind), 'no eye slotted: b0y says to slot it');
  quiet(); st.run.devEye = true; helloRunStart(st.run); await sleep(2700);
  check(said(QUEST_LINES.helloLimbo) && save.quests.hello.limboTold, 'with the eye: the briefing');
  quiet(); helloRunStart(st.run); await sleep(2700); check(!said(QUEST_LINES.helloLimbo), 'once');
  // 9 of each
  save.divine = { G: 9, '0': 9, D: 7 }; quiet();
  divineGive('D'); check(helloStep() === 'limbo', '8 D: not yet');
  divineGive('D');
  const c3 = callOf(QUEST_LINES.helloLetters);
  check(helloStep() === 'kilncall' && c3 && /TALK/.test(c3.btn.text), "9 of each: b0y calls ([ TALK ])");
  quiet(); st.run.devEye = false; endRun(); await settle('limbo out');
  c3.btn.onTap(); check(await watch('hello3'), 'CUTSCENE 3');
  check(helloStep() === 'kiln' && questSeed('TH3W4LL') === 'wall' && questSeed('TH3K1LN') === null, 'TH3 W4LL opens');
  check(helloLetterLine() === 'G 9/9   0 9/9   D 9/9', 'THE BOARD shows the letters: ' + helloLetterLine());

  // ---- TH3 W4LL: THE KILN makes the NPU, CUTSCENE 4 right there
  quiet();
  B.startRun('TH3W4LL', false); await settle('wall'); await B.pick(st.lv.safe); await settle('public'); if (st.mode !== 'map') { B.toMap(); await settle('map'); }
  await enterNode(st.run.map[WALL.kiln]); await settle('kiln');
  kilnFillAll(); check(helloLetterLine() === 'G 9/9   0 9/9   D 9/9', 'in the clay, they still count');
  kilnFire(); await sleep(kilnFireMs() + 1700);
  check(npuMade() && st.qScene && st.qScene.id === 'hello4', 'the NPU, and CUTSCENE 4 plays');
  check(await watch('hello4') && helloStep() === 'hiram', 'on to ASHLAR');
  quiet(); kilnLeave(); await settle('kiln out'); if (st.mode !== 'map') { B.toMap(); await settle('map2'); }
  await enterNode(st.run.map[WALL.ashlar]); await settle('ashlar');
  check(st.cf && st.cf.node, "ASHLAR's fight");
  quiet(); cfEnd(); await sleep(100);
  const c5 = callOf(QUEST_LINES.helloBound);
  check(npuBound() && helloStep() === 'end' && c5 && c5.btn, "HIRAM beaten: bound, b0y calls");
  const gearsBefore = benchSave().locker.filter(x => x && x.key === 'g0dexe').reduce((a, x) => a + x.n, 0);
  c5.btn.onTap(); check(await watch('hello5'), 'CUTSCENE 5');
  check(helloStep() === 'done' && helloAt('done'), 'HELLO WORLD: done');
  check(benchSave().locker.filter(x => x && x.key === 'g0dexe').reduce((a, x) => a + x.n, 0) === gearsBefore + 1, 'a G0D.exe gear in your LOCKER');
  check(featDone('helloworld'), 'the feat');
  check(questSeed('TH3K1LN') === 'kiln', 'TH3 K1LN opens');
  quiet(); if (st.run) { endRun(); await settle('wall out'); }

  // ---- the story beats: a card once ever, a flash every fight
  CULT.story = true;
  st.cf = { node: { id: 'x' }, dev: false, told: new Set(), beats: [] };
  cfTell('s0_call'); cfTell('s0_done');
  check(st.cf.beats.length >= 2 && save.cfTold.includes('s0_call') && !save.cfTold.includes('s0_done'), 'a card is remembered, a flash is not');
  st.cf = { node: { id: 'x' }, dev: false, told: new Set(), beats: [] };
  cfTell('s0_call'); check(!st.cf.beats.some(b => b.kind === 'card'), 'the next fight: the card is not told again');
  cfTell('s0_done'); check(st.cf.beats.length > 0, 'the flash is');
  st.cf = { node: null, dev: true, told: new Set(), beats: [] };
  cfTell('s0_call'); check(st.cf.beats.length > 0, 'a dev fight tells it all');
  st.cf = null; CULT.story = false;

  // ---- 8b: G0D, spelled at the WORKBENCH
  quiet();
  B.startRun('HELLOB1', false); await settle('b start');
  await shellBench(); await swapTo(() => openBench({ id: 'test-rest', type: 'rest', sector: st.run.sector })); await settle('bench');
  quiet(); st.bench.tab = 'build';
  save.npu = { at: 1, bound: true, slotted: false, left: 500, max: 500 };
  save.divine = { G: 1, '0': 1, D: 1 };
  benchDivineKeys()[0].onTap();
  check(!st.bench.slots.some(Boolean), "the NPU not in your deck: the DIVINE keys don't go in");
  npuSlot();
  benchSave().letters.G = 1; benchSave().letters['*'] = 1;
  benchKey('g'); check(st.bench.slots[0] === 'G' && !benchWordMode(), 'a plain G is still a plain G');
  benchUnplace(0, true);
  const keys = benchDivineKeys();
  check(keys.length === 3 && keys.map(k => k.ch).join('') === 'G0D', 'the SPECIAL row: G 0 D');
  keys[0].onTap();
  check(st.bench.slots[0] === DIVINE_TOK.G && benchWordMode() && benchWordMode().id === 'g0d' && benchHave(DIVINE_TOK.G) === 0, 'tap the DIVINE G: in the slot, spelling G0D');
  check(benchDivineKeys().length === 2, 'its key is gone from the row');
  benchPlace('*'); check(!st.bench.slots.includes('*'), 'no * in G0D');
  benchKey('d'); benchKey('0');
  check(st.bench.slots[1] === DIVINE_TOK.D && st.bench.slots[2] === DIVINE_TOK['0'] && !st.bench.slots[3], 'typed D 0: the DIVINE ones, three slots');
  const j = benchJudge(); check(j.kind === 'wbad' && j.typed === 'GD0', 'G D 0: wrong (' + j.typed + ')');
  benchBuild(); check(divineHave('G') === 1 && st.bench.slots[0], 'a wrong word spends nothing');
  [2, 1].forEach(i => benchUnplace(i, true));
  benchKey('0'); benchKey('d');
  check(benchJudge().kind === 'word', 'G 0 D: right');
  const lockBefore = benchSave().locker.filter(x => x && x.key === 'g0dexe').reduce((a, x) => a + x.n, 0);
  benchBuild(); await sleep(3400);
  check(!st.bench.anim && divineHave('G') === 0 && divineHave('0') === 0 && divineHave('D') === 0, 'built: the letters are spent');
  check(benchSave().locker.filter(x => x && x.key === 'g0dexe').reduce((a, x) => a + x.n, 0) === lockBefore + 1, 'G0D.exe in the LOCKER');
  check(st.bench.log.some(l => /G0D.exe/.test(l)), 'the log says so');
  delete benchSave().letters.G; delete benchSave().letters['*'];
  quiet(); benchLeave && benchLeave(); await sleep(300);
  if (st.run) { endRun(); await settle('b out'); }
  save.npu = null; save.divine = null; save.quests = {}; save.cfTold = null;
` };
