// tools/checks/tests/npu.js: the NPU (engine/npu.js; HELLO WORLD batch 8). THE KILN makes it, unbound; beating HIRAM
// binds it; the deck's G0D socket takes it, for good; G0D.exe spends its clicks (and the run counts); empty, the socket
// greys and G0D.exe stops; THE KILN charges it (TH3 K1LN, the solo seed); a G, a 0 and a D build the gear; the tuning
// popup draws. Run by tools/test.js.
module.exports = { name: 'npu', body: `
  st.devAccess = true;
  save.npu = null; save.kiln = null; save.divine = null;

  // made, then bound, then slotted
  check(npuCraft() === 'new' && npuMade() && !npuBound() && !npuSlotted() && npuLeft() === 0, 'out of THE KILN: the chip, not bound');
  check(npuWaiting(), 'an unbound NPU waits: nothing to charge');
  check(!npuSlot(), "it won't slot unbound");
  check(npuBind() && npuBound() && !npuSlotted() && save.npu.left === NPU.clicks, 'HIRAM beaten: bound, ' + NPU.clicks + ' clicks');
  check(!npuBind() && save.npu.left === NPU.clicks, 'beating him again gives nothing more');

  // the socket: locked, then waiting, then in
  save.deck = save.deck || deckFreshSave(); save.deck.popsSeen = true; persist();
  quiet();
  openDeck(); await sleep(300);
  quiet();
  check(DECK.real && !deckGodOpen(), 'the real deck: the socket is shut while the NPU waits');
  deckTapPart('god'); await sleep(200);
  check(hits.some(h => h.id === 'dkgods'), 'its card offers SLOT THE NPU');
  deckGodSlot(); await sleep(200);
  check(npuSlotted() && deckGodOpen() && !npuSlot(), 'slotted: the socket opens, and it never comes out');
  deckTapPart('god'); await sleep(300);
  check(DECK.cpu && DECK.cpu.god && hits.some(h => h.id === 'dkgtcashout') && hits.some(h => h.id === 'dkgtspeed'), 'the second tap: the tuning popup, its settings');
  const was = g0dxCfg().cashout;
  hits.find(h => h.id === 'dkgtcashout').onTap(); await sleep(100);
  check(g0dxCfg().cashout === !was, 'a setting flips (kept in save.g0dx)');
  g0dxCfg().cashout = false;
  DECK.cpu = null; st.panelTitle = null; st.keyHandler = null; showTitle(); await settle('title');

  // G0D.exe on the NPU's clicks: the run counts
  B.startRun('NPUTEST1', false); await settle('start');
  const run = st.run;
  check(!run.practice, 'a plain run, scored');
  addItem('g0dexe', 0);
  const g = g0dxSetup();
  check(g.npu && g.left === NPU.clicks && !run.practice, "G0D.exe on the NPU: its clicks, and the run isn't practice");
  check(g0dxSpend() && save.npu.left === NPU.clicks - 1 && g.left === NPU.clicks - 1 && g.used === 1, 'a click spent comes off the NPU');
  save.npu.left = 1;
  check(g0dxSpend() && save.npu.left === 0 && g0dxCanToggle() === false, 'the last click: empty, no switching it on');
  check(!g0dxSpend() && st.g0dxStop && /NPU is empty/.test(st.g0dxStop.why) && holds('g0dexe'), 'empty: it stops, says why, and the gear stays');
  check(npuFrac() === 0 && /NPU is empty/.test(g0dxWhy()), 'the socket greys out (npuFrac 0)');
  st.g0dxStop = null;
  // the gear: a G, a 0 and a D
  save.divine = { G: 2, '0': 1, D: 1 };
  const r = npuBuildGear();
  check(r.where && divineHave('G') === 1 && divineHave('0') === 0 && divineHave('D') === 0, 'G0D.exe built from G 0 D -> ' + r.where);
  check(/short/.test(npuBuildGear().why || ''), 'short of letters: no gear');
  endRun(); await settle('ended');

  // the dev menu's: its own clicks, practice
  B.startRun('NPUTEST2', false); await settle('start2');
  g0dxGive();
  check(!st.run.g0dx.npu && st.run.practice && st.run.g0dx.left === g0dxCfg().clicks, "the dev menu's G0D.exe: its own clicks, practice");
  endRun(); await settle('ended2');

  // TH3 K1LN: just THE KILN; a firing charges the NPU
  check(questSeed('TH3K1LN') === 'k1ln', 'TH3 K1LN is a quest seed (dev)');
  save.divine = { G: 9, '0': 9, D: 9 };
  await startMap('TH3K1LN', 'kstart');
  const map = st.run.map;
  check(Object.keys(map).sort().join(' ') === '0:1 5:1' && map['5:1'].type === 'kiln' && JSON.stringify(availableNodes()) === '["5:1"]', 'two nodes: the public net, THE KILN at the top');
  await enterNode(map['5:1']); await settle('kiln');
  check(st.kiln && kilnCanLeave(), 'THE KILN; in TH3 K1LN you can always leave');
  // F10 (code review): the seed's id was 'kiln', the TH3 W4LL step's too. Old saves move over (engine/save.js)
  { saveRun(); const raw = JSON.parse(localStorage.getItem(RUN_KEY)); raw.run.quest = 'kiln'; localStorage.setItem(RUN_KEY, JSON.stringify(raw));
    check(savedRun().run.quest === 'k1ln', "F10: an old saved TH3 K1LN run comes back as 'k1ln'");
    saveRun();
    const d = { quests: { hello: { step: 'kiln' } } }; saveFixHello(d);
    check(d.quests.hello.step === 'wall', "F10: an old save's 'kiln' step is 'wall'"); }
  check(/a charge/.test(st.msg), 'it says: a charge');
  kilnFillAll(); kilnFire(); await sleep(kilnFireMs() + 300);
  check(st.kiln.done && st.kiln.made === 'charged' && save.npu.left === NPU.clicks && npuFrac() === 1, 'fired: +' + NPU.clicks + ' clicks, full again');
  save.divine = { G: 1, '0': 1, D: 1 };
  kilnGear();
  check(divineHave('G') === 0, "THE KILN's BUILD G0D.exe");
  kilnLeave(); await settle('out');
  check(!st.kiln && st.mode !== 'map', 'leaving TH3 K1LN jacks you out');

  save.npu = null; save.kiln = null; save.divine = null;
` };
