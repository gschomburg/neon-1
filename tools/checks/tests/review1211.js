// tools/checks/tests/review1211.js: the code review's fixes (docs/notes/2026-12-11-code-review.md), groups 1 and 2: a
// death clears the saved run (R1); a reload in THE KILN, ASHLAR's fight and its panel, the G0D fight and a corp's own
// reward comes back to it (R2, R4); a new run over a saved one asks first, and the training leaves it alone (R5);
// abandoning mid-FIRE crafts nothing (E1); the letters already in THE KILN draw (H2), none go in while an NPU waits to
// be bound (H7), LEAVE waits for CUTSCENE 4 (H6); LIMBO's briefing with the eye really slotted (H1); G0D wins while
// b0y's call waited count (H4). Run by tools/test.js.
module.exports = { name: 'review1211', body: `
  await settle();
  st.devAccess = true; CULT.story = false; save.ads = false;
  save.deck = save.deck || deckFreshSave(); save.deck.popsSeen = true;
  const quiet = () => { CALL_QUEUE.length = 0; st.callBox = null; FEAT_QUEUE.length = 0; st.featBox = null; };
  const saved = () => !!localStorage.getItem(RUN_KEY);
  const said = lines => CALL_QUEUE.some(c => c.lines === lines) || !!(st.callBox && st.callBox.lines === lines);
  // a reload: the run as saved, the game back on the title, then CONTINUE
  const reload = async what => { saveRun(); showTitle(); check(st.savedRun, what + ': saved'); quiet(); await resumeRun(); await settle(what); await sleep(100); };

  // ---- R1: a death clears the saved run at once
  B.startRun('REVA', false); await settle('a'); quiet();
  st.run.practice = false; saveRun();
  check(saved(), 'R1: the run is saved');
  st.run.integrity = 0;
  const dying = die();
  check(!saved() && !st.savedRun, 'R1: dying clears the saved run at once');
  await dying; await settle('dead');
  check(st.mode === 'over', 'R1: then the end screen: ' + st.mode);
  showTitle();

  // ---- R2 / H2 / H7: THE KILN
  save.npu = null; save.kiln = null; save.divine = { G: 9, '0': 9, D: 9 }; save.quests = {};
  B.startRun('TH3W4LL', false); await settle('wall'); await B.pick(st.lv.safe); await settle('public'); if (st.mode !== 'map') { B.toMap(); await settle('map'); }
  let map = st.run.map;
  await enterNode(map['2:1']); await settle('kiln'); quiet();
  check(st.run.pending && st.run.pending.kind === 'kiln', "R2: THE KILN is the run's pending screen");
  kilnPut('G', true); kilnPut('0', true);
  await reload('kiln');
  check(st.mode === 'kiln' && st.kiln, 'R2: a reload in THE KILN comes back to it: ' + st.mode);
  { const got = st.kiln.W.spots.filter(s => s.got); check(got.length === 2 && got.every(s => s.at === 0 && performance.now() >= s.at), 'H2: the letters already in draw as in'); }
  save.npu = { at: 1 };
  check(!kilnPut('D', true) && !kilnFill().D, 'H7: no letters in while an NPU waits to be bound');
  save.npu = null;

  // ---- E1: abandoning mid-FIRE crafts nothing
  kilnFillAll(); kilnFire();
  check(st.kiln && st.kiln.fire, 'E1: FIRE');
  abandonRun(); abandonRun(); await settle('abandon');
  await sleep(kilnFireMs() + 300);
  check(!npuMade() && !st.kiln && st.mode === 'title', 'E1: abandoned mid-FIRE: no NPU, no KILN left: ' + st.mode);

  // ---- H6: LEAVE waits for CUTSCENE 4
  save.quests = { hello: { step: 'kiln' } };
  B.startRun('TH3W4LL', false); await settle('wall2'); await B.pick(st.lv.safe); await settle('public2'); if (st.mode !== 'map') { B.toMap(); await settle('map2'); }
  map = st.run.map;
  await enterNode(map['2:1']); await settle('kiln2'); quiet();
  kilnFillAll(); kilnFire(); await sleep(kilnFireMs() + 200);
  check(npuMade() && st.kiln.done && !kilnCanLeave(), 'H6: the NPU, and no LEAVE till CUTSCENE 4');
  await sleep(1500);
  check(st.qScene && st.qScene.id === 'hello4', 'H6: CUTSCENE 4 plays');
  sceneEnd(); st.qScene = null; await sleep(50);
  check(kilnCanLeave(), 'H6: then LEAVE');
  kilnLeave(); await settle('left');
  check(st.mode === 'map' && !st.run.pending, 'off THE KILN: nothing pending');

  // ---- R2: ASHLAR's fight, then its panel
  await enterNode(map['5:1']); await settle('ashlar'); quiet();
  check(st.mode === 'cultf' && st.run.pending && st.run.pending.kind === 'ashlar', 'R2: the cult fight is pending');
  await reload('fight');
  check(st.mode === 'cultf' && st.cf && st.cf.S.stage === 0, 'R2: a reload in the fight starts it again: ' + st.mode);
  cfEnd(); await sleep(100); quiet();
  check(npuBound() && st.run.pending && st.run.pending.kind === 'ashlarDone', 'R2: HIRAM beaten: the panel is pending');
  await reload('panel');
  check(st.mode === 'panel' && st.panelTitle === 'ASHLAR' && hits.some(h => h.id === 'ashout'), 'R2: a reload on the panel brings it back, JACK OUT: ' + st.mode + ' ' + st.panelTitle);

  // ---- R2 / R4: the G0D fight, a corp's own reward screen (stubbed: they're their own tests)
  { let got = null; const was = window.g0dWakeStart; window.g0dWakeStart = n => { got = n; toMap(); };
    st.run.pending = { kind: 'g0d', id: '0:1' }; await reload('g0d');
    check(got && got.id === '0:1', 'R2: a reload in the G0D fight goes back to it'); window.g0dWakeStart = was; }
  { let got = null; const was = HEAVEN.maze.reward, n = st.run.map['0:1'], corp0 = n.corp;
    HEAVEN.maze.reward = c => { got = c.node; toMap(); }; n.corp = 'maze';
    st.run.pending = { kind: 'corpReward', id: '0:1' }; await reload('maze');
    check(got && got.id === '0:1', 'R4: a reload on MAZE CLEARED brings it back'); HEAVEN.maze.reward = was; n.corp = corp0; }
  abandonRun(); abandonRun(); await settle('out');
  save.npu = null; save.kiln = null; save.quests = {};

  // ---- R5: a new run over a saved one asks; the training leaves it alone
  B.startRun('REVF', false); await settle('f'); quiet(); st.run.practice = false; saveRun(); showTitle();
  check(st.savedRun, 'R5: a run saved');
  check(!dropSaveOk('x') && saved(), 'R5: a seed over it: the first tap asks, the run stays');
  check(dropSaveOk('x') && !saved() && save.history[0].seed === 'REVF' && save.history[0].abandoned, 'R5: the second drops it, with its history line');
  B.startRun('REVG', false); await settle('g'); quiet(); st.run.practice = false; saveRun(); showTitle();
  startTutorial(); await sleep(1500);
  check(st.run && st.run.tutorial && saved(), 'R5: the training starts; the saved run is still there');
  abandonRun(); abandonRun(); await sleep(1500);
  check(saved() && st.savedRun && st.savedRun.run.seed === 'REVG', 'R5: and after it');
  clearRun(); st.savedRun = null; st.tut = null;

  // ---- H1: LIMBO with the eye really slotted
  save.quests = { hello: { step: 'limbo' } }; save.beatG0D = true;
  { const orig = window.deckRunChips; window.deckRunChips = r => Object.assign(orig(r), { keys: ['EYE'] });
    quiet(); B.startRun('LIMBO', false); await settle('limbo'); window.deckRunChips = orig; }
  check(st.run.quest === 'limbo' && limboEye(st.run), 'H1: a LIMBO run, the eye slotted');
  await sleep(2700);
  check(said(QUEST_LINES.helloLimbo) && !said(QUEST_LINES.helloBlind), "H1: b0y's briefing, not the blind line");
  quiet(); abandonRun(); abandonRun(); await settle('limbo out');

  // ---- H4: G0D wins while b0y's call waited
  save.quests = { hello: { step: 'call', need: 10, wins: 3 } }; save.g0dWins = 12; quiet();
  questStep('hello', 'eye');
  check(save.quests.hello.wins === 12, 'H4: on the eye step, the wins so far count');
  check(deckHave('EYE') && helloStep() === 'eyecall', 'H4: enough already: the eye now');
  quiet();

  // ---- helloDone with no room: the letters to build G0D.exe instead
  showTitle();
  { const lk = benchSave().locker; for (let i = 0; i < lk.length; i++) lk[i] = { kind: 'gear', key: 'frag', tier: 0, n: STACK_MAX };
    save.divine = { G: 0, '0': 0, D: 0 };
    helloDone();
    check(!lk.some(x => x.key === 'g0dexe') && DIVINE_LETTERS.every(ch => divineHave(ch) === NPU.gear[ch]), 'helloDone, a full locker: the letters to build it (' + JSON.stringify(save.divine) + ')'); }
` };
