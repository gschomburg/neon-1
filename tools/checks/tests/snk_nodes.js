// tools/checks/tests/snk_nodes.js: SNEAKERNET in a run (engine/snk_nodes.js; docs/SNEAKERNET.md "The merge plan" step 4).
// Closed till NEW USER opens it; then about 1 corp in 4 has a way in (never a boss); SNEAK plays its building
// (floors by the corp's level); the payload out: the corp beaten, CR and bonus REP; out empty: the CR, then the corp;
// caught: the corp, +1 ICE a layer. Run by tools/test.js (a headless page, tools/checks/harness.js).
module.exports = { name: 'snk_nodes', body: `
  await settle();
  save.legacy = {}; save.quests = {}; delete save.snkOpen;
  const toMap = async seed => { B.startRun(seed, false); await settle('start ' + seed); await B.pick(st.lv.safe); await settle('public ' + seed); if (st.mode !== 'map') { B.toMap(); await settle('map ' + seed); } };
  const ways = () => Object.values(st.run.map).filter(n => n.snk);

  await toMap('SNKNODES1');
  check(!ways().length, 'not open yet: no ways in');
  save.snkOpen = true;
  await toMap('SNKNODES1');
  const all = Object.values(st.run.map).filter(n => n.type === 'corp');
  check(ways().length >= 1 && ways().every(n => n.type === 'corp'), 'open: ways in, on corps only (' + ways().length + ' of ' + all.length + ')');
  check(!Object.values(st.run.map).some(n => n.type === 'final' && n.snk), 'never a sector boss');
  check(SNK_NODE.floors.join() === '2,2,3,3,4', 'floors by level: 2 2 3 3 4');
  const n = ways()[0];
  check(snkWayIn(n) === 'corp' && nodeInfo(n).lines.some(l => l.text.includes('SNEAKERNET: ' + snkFloors(n) + ' floors')), 'its card says so');

  // the payload out by your own door, nobody saw: the corp beaten, the CR x2, +24 REP, loot (doubled: Greg, 2026-12-04)
  const cr0 = st.run.credits, rep0 = st.run.repBonus || 0, bag0 = (st.run.loot || []).length;
  enterNode(n, true, false, 'corp'); await sleep(500);
  check(st.snk && SNK.job === 'corp' && __demo.S.floors.length === snkFloors(n), 'SNEAK: its building, ' + snkFloors(n) + ' floors (' + __demo.S.floors.length + ')');
  check(__demo.S.msg.startsWith(corpDef(n.corp).name), 'it opens on the corp\\'s name');
  Object.assign(__demo.S, { have: true, alerts: 0, lootCr: 30, exitBy: 'door' });
  __demo.S.over = { win: true, out: true, head: 'C L E A N   J O B', lines: ['a test.'] };
  SNK.stop(); await sleep(400); await settle('won');
  check(st.run.repBonus === rep0 + 24 && st.run.credits >= cr0 + 60, 'the payload out, your door, unseen: +24 REP, +60 CR (' + (st.run.repBonus - rep0) + ', ' + (st.run.credits - cr0) + ')');
  check((st.run.loot || []).length >= bag0 + SNK_NODE.loot, 'and loot into the bag (' + ((st.run.loot || []).length - bag0) + ')');
  check(st.run.corps === 1 && st.mode === 'panel', 'the corp counts as beaten: its reward screen');
  await settle();

  // caught: the corp, +1 ICE a layer; nothing out
  await toMap('SNKNODES1');
  const m = ways()[0], cr1 = st.run.credits;
  const before = corpPlan(m, corpDef(m.corp), st.run).counts.slice();
  enterNode(m, true, false, 'corp'); await sleep(500);
  Object.assign(__demo.S, { lootCr: 40 });
  __demo.S.over = { win: false, head: 'T R A C E D', lines: ['a test.'] };
  SNK.stop(); await sleep(400); await settle('caught');
  check(st.corp && st.corp.node.id === m.id && st.corp.counts.every((c, i) => c === Math.min(CONFIG.maxNodes, before[i] + 1)), 'caught: the corp, +1 ICE a layer (' + before + ' -> ' + (st.corp && st.corp.counts) + ' wary ' + JSON.stringify(st.run.snkWary) + ' at ' + (st.corp && st.corp.node.id) + ' m ' + m.id + ')');
  check(st.run.credits === cr1, 'caught: nothing out');

  // out empty handed: the CR, then the corp as it is
  await toMap('SNKNODES1');
  const k = ways()[0], cr2 = st.run.credits;
  const plain = corpPlan(k, corpDef(k.corp), st.run).counts.slice();
  enterNode(k, true, false, 'corp'); await sleep(500);
  Object.assign(__demo.S, { have: false, lootCr: 20, exitBy: 'fire' });
  __demo.S.over = { win: false, out: true, head: 'O U T', lines: ['a test.'] };
  SNK.stop(); await sleep(400); await settle('empty');
  check(st.corp && st.corp.node.id === k.id && st.corp.counts.join() === plain.join(), 'out empty: the corp, as it is');
  check(st.run.credits >= cr2 + 20, 'out empty: the CR you carried out');
  check(!snkHere(k), 'tried: no way in again this run');

  // closed mid-sneak: the save says so; the resume goes into the corp, as it is (no second try)
  await toMap('SNKNODES1');
  const q = ways()[0];
  if (!q) check(false, 'SNKNODES1: no way in (pick another seed)');
  else {
    const plainQ = corpPlan(q, corpDef(q.corp), st.run).counts.slice();
    enterNode(q, true, false, 'corp'); await sleep(500);
    check(savedRun() && savedRun().pending && savedRun().pending.kind === 'snk', 'in a sneak: the save knows (' + JSON.stringify(savedRun() && savedRun().pending) + ')');
    snkDone = null; SNK.stop(); await B.swapTo(() => B.showTitle()); await settle('title'); st.run = null; st.corp = null;   // (as a closed game: no result, back on the title)
    await resumeRun(); await settle('resume');
    check(st.corp && st.corp.node.id === q.id && st.corp.counts.join() === plainQ.join() && !st.run.pending, 'the resume: into the corp, as it is');
    check(!snkHere(q), 'and no second try');
  }

  // dev: SNEAK on every corp (save.snkAll: the dev menu, THE SHELL's snk.all; Greg 2026-12-04), sector bosses aside
  save.snkAll = true;
  await toMap('SNKNODES2');
  const corps2 = Object.values(st.run.map).filter(n => n.type === 'corp' && !n.bbs);
  check(corps2.length > 1 && corps2.every(n => snkWayIn(n) === 'corp'), 'sneak: all: every corp (' + corps2.length + ')');
  check(!Object.values(st.run.map).some(n => n.type === 'final' && snkWayIn(n)), 'sneak: all: still no sector boss');
  delete save.snkAll;
  check(corps2.filter(n => snkWayIn(n)).length < corps2.length, 'off: back to some');
` };
