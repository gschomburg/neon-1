// tools/checks/tests/forty.js: DIALUP's quest, FORTY DOLLARS (docs/FORTY_DOLLARS.md, engine/forty.js): it starts after 3
// runs with DIALUP on your crew; THE NUMBER's secret ad (never at random) and its number; EPISODE 1 from THE BOARD
// (SNEAKERNET's training, a job: back with its result); THE BBS on a sector 1 corp, SNEAK beside BREACH; banned there:
// the corp, +1 ICE a layer; registered: the corp beaten, DIALUP LVL 2, the quest done.
// Run by tools/test.js (a headless page, tools/checks/harness.js).
module.exports = { name: 'forty', body: `
  const calls = [];
  window.queueCall = (id, lines, btn, onClose) => { calls.push({ id, lines, btn, onClose }); };
  const said = k => calls.some(c => c.lines === QUEST_LINES[k]);
  const lastCall = () => calls[calls.length - 1];
  await settle();
  save.legacy = {}; save.quests = {}; delete save.fortyRuns;

  // the start: 3 runs with DIALUP on your crew (not without him, not a training run)
  const run0 = { seed: 'X', corps: 1 };
  fortyRunEnd(run0); check(!save.fortyRuns && !fortyStep(), 'DIALUP not on your crew: nothing counts');
  save.legacy.crew_dialup = 1;
  fortyRunEnd(Object.assign({ tutorial: true }, run0)); check(!save.fortyRuns, 'the training run does not count');
  fortyRunEnd(run0); fortyRunEnd(run0); check(save.fortyRuns === 2 && !fortyStep(), 'two runs: not yet');
  fortyRunEnd(run0); await sleep(1400);
  check(fortyStep() === 'number' && said('dialupOwe') && questsShown().includes('dialup'), 'the 3rd run: DIALUP calls, THE NUMBER (' + fortyStep() + ')');
  fortyRunEnd(run0); check(save.fortyRuns === 3, 'it starts once');

  // THE NUMBER: the ad is never a random one; on the map with his CALL in your gear, it comes up
  check(ADS.officeverse && ADS.officeverse.secret && ADS.officeverse.screens[0].some(l => l.quest === 'number'), 'the ad: secret, with the number');
  B.startRun('FORTYTEST', false); await settle('start'); await B.pick(st.lv.safe); await settle('public'); if (st.mode !== 'map') { B.toMap(); await settle('map'); }
  const r0 = Math.random; Math.random = () => 0.1;
  check(!fortyAdNow('map'), 'no CALL in your gear: no ad');
  addItem('call_dialup');
  check(fortyAdNow('map') && !fortyAdNow('layer'), 'his CALL: the ad, on the map only');
  Math.random = r0;
  showAd('officeverse'); await sleep(100);
  adTap({ kind: 'adq', quest: 'number' }, performance.now()); await sleep(50);
  check(!st.ad && fortyStep() === 'ep1' && said('dialupNumber'), 'the number tapped: the ad closes, EPISODE 1 (' + fortyStep() + ')');
  { const c = lastCall(); c.onClose && c.onClose(); }
  check(st.qScene && st.qScene.id === 'dialtone', 'then the scene: dialtone');
  { const sc = st.qScene; st.qScene = null; sc.onEnd && sc.onEnd(); }
  check(said('dialupSock'), 'then DIALUP: the sock puppet');

  // EPISODE 1: [ DIAL IN ] on THE BOARD's step; not mid-corp
  check(QUEST_INFO.dialup.steps.find(s => s.key === 'ep1').snk === 'TRAINING', 'the step plays the training');
  fortyDialIn(questStepInfo('dialup')); await sleep(300);
  check(st.snk && SNK.on && SNK.job === 'ep1' && __demo.S.training, 'DIAL IN: SNEAKERNET, the training, as a job');
  SNK.stop(); await sleep(100);
  check(!st.snk && fortyStep() === 'ep1', 'left partway: still EPISODE 1');
  fortyDialIn(questStepInfo('dialup')); await sleep(300);
  __demo.S.over = { win: true, head: 'E P I S O D E   1', lines: ['a test.'] }; await sleep(100);
  check(!document.getElementById('snk').hidden && SNK.job, 'the end screen is up');
  SNK.stop(); await sleep(700);
  check(fortyStep() === 'register' && said('dialupEp1Done'), 'played through: REGISTER (' + fortyStep() + ')');
  await settle('between runs');

  // REGISTER: a new run's sector 1 has THE BBS on one corp; its card has SNEAK
  const bbsRun = async seed => { B.startRun(seed, false); await settle('start ' + seed); await B.pick(st.lv.safe); await settle('public ' + seed); if (st.mode !== 'map') { B.toMap(); await settle('map ' + seed); }
    return Object.values(st.run.map).find(n => n.bbs); };
  let n = await bbsRun('FORTYBBS1');
  check(n && n.type === 'corp' && n.sector === 0 && fortyBbsHere(n), 'a new run: THE BBS on a sector 1 corp');
  check(Object.values(st.run.map).filter(x => x.bbs).length === 1, 'just one');
  check(nodeInfo(n).lines.some(l => l.text.includes('THE BBS')), 'its card says so');
  // banned: the corp itself, +1 ICE a layer
  const before = corpPlan(n, corpDef(n.corp), st.run).counts.slice();
  enterNode(n, true, false, 'bbs'); await sleep(500);
  check(st.snk && SNK.job === 'bbs' && __demo.S.bbs, 'SNEAK: SNEAKERNET, THE BBS, as a job');
  __demo.S.over = { win: false, head: 'B A N N E D', sysop: false, lines: ['a test.'] };
  SNK.stop(); await sleep(400); await settle('banned');
  check(st.corp && st.corp.node.id === n.id && (st.run.snkWary || []).includes(n.id), 'banned: into the corp, and they know');
  check(st.corp.counts.every((c, i) => c === Math.min(CONFIG.maxNodes, before[i] + 1)), 'banned: +1 ICE a layer (' + before + ' -> ' + st.corp.counts + ')');
  check(!fortyBbsHere(n) && fortyStep() === 'register', 'still REGISTER; THE BBS is gone this run');
  await sleep(1000); check(said('dialupBanned'), 'DIALUP: banned');
  check(questOf('dialup').bans === 1 && fortyAccount() === 'NEW_USER2', 'banned: a new account next time (' + fortyAccount() + ')');
  await settle('between runs');

  // registered: the corp counts as beaten, the quest's done, DIALUP LVL 2
  n = await bbsRun('FORTYBBS2');
  check(!!n, 'the next run: THE BBS again');
  const breached = corpStat(n.corp).breached || 0;
  enterNode(n, true, false, 'bbs'); await sleep(500);
  check(__demo.S.account === 'NEW_USER2' && /NEW_USER2/.test(__demo.S.msg), 'THE BBS: in as NEW_USER2 (' + __demo.S.account + ')');
  Object.assign(__demo.S, { dropped: true, alerts: 0 });
  __demo.S.over = { win: true, head: 'R E G I S T E R E D', lines: ['a test.'] };
  SNK.stop(); await sleep(400); await settle('registered');
  check(fortyStep() === 'done' && hkLvl2('dialup') && save.snkOpen, 'registered: done, DIALUP LVL 2, SNEAKERNET open');
  check(featDone('registered') && postOpen(LEGACY.find(u => u.key === 'oldboard')), 'registered: the feat, and the post from SYSOP open');
  { const k = Object.keys(CORP_TELL).find(c => CORPS[c] && corpStat(c).breached > 0) || n.corp, node = { type: 'corp', corp: k, tier: 1 };
    corpStat(k).breached = Math.max(1, corpStat(k).breached); save.legacy.oldboard = 1;
    check(nodeInfo(node).lines.some(l => l.text.startsWith('OLD BOARD: ')), 'THE OLD BOARD bought: a breached corp shows its tell'); delete save.legacy.oldboard; }
  check(st.run.corps === 1 && corpStat(n.corp).breached === breached + 1 && (st.run.beat[0] || []).includes(n.corp), 'the corp counts as beaten');
  check(st.mode === 'panel', 'its reward screen (' + st.mode + ')');
  await sleep(800);
  { const c = lastCall(); check(c && c.lines === QUEST_LINES.dialupPaid && c.btn, 'DIALUP: [ SEE IT ]'); if (c && c.btn) c.btn.onTap(); }
  check(st.qScene && st.qScene.id === 'registered:NEW_USER2' && JSON.stringify(QUEST_SCENES[st.qScene.id]).includes('NEW_USER2'), 'nobody saw you: the scene, registered, with the account (' + (st.qScene && st.qScene.id) + ')');
  check(QUEST_SCENES.registeredSeen && QUEST_SCENES.dialtone, 'the other scenes are there');
` };
