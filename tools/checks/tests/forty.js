// tools/checks/tests/forty.js: DIALUP's quest, NEW USER (docs/NEW_USER.md, engine/forty.js): it starts after 3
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

  // THE NUMBER: the ad is never a random one; on the map it comes up (no CALL needed: Greg, 2026-12-01), and DIALUP pops
  // in over it, a tag that takes no taps
  check(ADS.officeverse && ADS.officeverse.secret && ADS.officeverse.screens[0].some(l => l.quest === 'number'), 'the ad: secret, with the number');
  B.startRun('FORTYTEST', false); await settle('start'); await B.pick(st.lv.safe); await settle('public'); if (st.mode !== 'map') { B.toMap(); await settle('map'); }
  const r0 = Math.random; Math.random = () => 0.1;
  check(fortyAdNow('map') && !fortyAdNow('layer'), 'the ad, on the map only, no CALL in your gear');
  Math.random = r0;
  showAd('officeverse'); fortyAdPop(); await sleep(FORTY.adPopMs + 300);
  check(st.hint && st.hint.pop && st.hint.pop.overAd && st.hint.pop.passive && st.hint.pop.text === QUEST_LINES.dialupAd[0] && st.hint.pop.name === 'DIALUP', 'DIALUP pops in over the ad');
  check(!hintTap({ kind: 'adq', quest: 'number' }), 'his tag takes no taps');
  adTap({ kind: 'adq', quest: 'number' }, performance.now()); await sleep(100);
  check(!st.ad && fortyStep() === 'ep1' && said('dialupNumber'), 'the number tapped: the ad closes, EPISODE 1 (' + fortyStep() + ')');
  check(!st.hint, 'his tag goes with the ad');
  { const c = lastCall(); c.onClose && c.onClose(); }
  check(st.qScene && st.qScene.id === 'dialtone', 'then the scene: dialtone');
  // the scene: you ask (your handle), a three-way reply, his line after the sign-up by your pick
  { const sc = st.qScene, fr = () => sceneFrames(sc)[sc.i];
    const youAt = sceneFrames(sc).findIndex(f => f.who === 'you');
    check(youAt > 0 && sceneFrames(sc)[youAt].text === 'what are we doing here?', 'you ask: what are we doing here?');
    sc.i = sceneFrames(sc).findIndex(f => f.ask); sc.t0 = performance.now() - 5000; await sleep(100);
    check(fr().ask && fr().opts.length === 3, 'a choice of three');
    sceneNext(); sceneTap(null); await sleep(50);
    check(fr().ask, 'a tap off the options, or Enter-less next: still waiting');
    check(hits.some(h => h.id === 'qopt0') && hits.some(h => h.id === 'qopt2'), 'each option is a button');
    sceneKey('arrowdown'); sceneKey('enter'); await sleep(50);
    check(sc.picks.reply === 1 && fr().who === 'you' && /birthday/.test(fr().text), 'down, Enter: the 2nd, as your line (' + fr().text + ')');
    const rest = sceneFrames(sc).slice(sc.i);
    check(rest.some(f => /real name/.test(f.text)) && rest.some(f => /you remember how to get around/.test(f.text)) && !rest.some(f => /your dad never/.test(f.text)), 'its answers, and its line after the sign-up only');
    check(!sceneFrames(sc).some(f => f.ask), 'the choice is gone');
    sceneEnd(); await sleep(50); }
  { const sc = st.qScene; st.qScene = null; sc.onEnd && sc.onEnd(); }
  check(!said('dialupSock') && !QUEST_LINES.dialupSock, 'no call after the scene (the QUEST card comes)');
  // skipping at the choice: just ends (picks only matter inside the scene)
  playScene('dialtone'); { const sc = st.qScene; sc.i = sceneFrames(sc).findIndex(f => f.ask); sceneKey('escape'); await sleep(50); check(sc.out, 'Esc at the choice: the scene ends'); st.qScene = null; }
  // tapping an option picks it (a lost \d in sceneTap's test once left the options deaf to taps; Greg, 2026-12-01)
  playScene('dialtone'); { const sc = st.qScene; sc.i = sceneFrames(sc).findIndex(f => f.ask); sc.t0 = performance.now() - 9000; await sleep(300);
    const h = hits.find(h => h.id === 'qopt1'); check(!!h, 'the choice draws its options as buttons');
    if (h) sceneTap(h); check(sc.picks && Object.keys(sc.picks).length === 1 && !sceneFrames(sc)[sc.i].ask, 'a tap on an option picks it'); st.qScene = null; }
  // every scene has its own track, and it's what plays (NEW USER's had none: Greg, 2026-12-02)
  check(Object.keys(QUEST_SCENES).every(id => SCENE_MUSIC[id] && SONGS[SCENE_MUSIC[id].song]), 'every scene has a track: ' + Object.keys(QUEST_SCENES).filter(id => !SCENE_MUSIC[id]).join(' '));
  for (const id of ['dialtone', 'registered', 'registeredSeen']) { playScene(id); check(gameMusicState().song === SCENE_MUSIC[id].song, id + ': its track plays'); st.qScene = null; }

  // EPISODE 1: [ DIAL IN ] on THE BOARD's step; not mid-corp
  check(QUEST_INFO.dialup.steps.find(s => s.key === 'ep1').snk === 'TRAINING', 'the step plays the training');
  fortyDialIn(questStepInfo('dialup')); await sleep(300);
  check(st.snk && SNK.on && SNK.job === 'ep1' && __demo.S.training, 'DIAL IN: SNEAKERNET, the training, as a job');
  // the intro's question (Greg, 2026-12-01): a box titled with your handle, on your card's colors; a pick closes it and
  // his answer is the next line; CLOSE won't do
  { const S = () => __demo.S;
    // (v16.58: two one-pick questions on the way, "a place" and "your back door": past them to the one with three)
    for (let k = 0; k < 16 && S().popup && !(S().popup.ask && S().popup.opts.length > 1); k++) __demo.chooseStation(0);
    const p = S().popup, you = sceneYou();
    check(p && p.ask && p.opts.length === 3 && p.title === you.name && p.titleBg === you.sty.bg, 'the question: your handle, three to ask (' + (p && p.title) + ')');
    __demo.chooseStation(2);
    check(S().popup && S().popup.title === 'DIALUP' && /load-bearing/.test(S().popup.line), 'pick one: his answer is next');
    __demo.chooseStation(0);
    check(S().popup && /save your questions/.test(S().popup.line), 'then: save your questions'); }
  SNK.stop(); await sleep(100);
  check(!st.snk && fortyStep() === 'ep1', 'left partway: still EPISODE 1');
  fortyDialIn(questStepInfo('dialup')); await sleep(300);
  // out: DIALUP's questions first (Greg, 2026-12-01), a menu you come back to, then the end screen
  SNK.dev.win(); await sleep(60);
  { const S = () => __demo.S;
    check(S().popup && S().popup.title === 'DIALUP' && /questions/.test(S().popup.line) && !S().over, 'out: DIALUP first, not the end screen');
    __demo.chooseStation(0);
    check(S().popup && S().popup.ask && S().popup.opts.length === 4, 'his questions: four to ask');
    __demo.chooseStation(1);
    check(S().popup && S().popup.title === 'DIALUP' && /movie/.test(S().popup.line), 'if i die: his first answer (not asked at the start this time)');
    __demo.chooseStation(0);
    check(S().popup && S().popup.ask && S().popup.dim.has(1), 'back to the menu, that one dimmed');
    __demo.chooseStation(3); __demo.chooseStation(0); __demo.chooseStation(0); await sleep(60);
    check(S().over && S().over.head === 'E P I S O D E   1' && !S().over.lines.some(l => /40cr|SYSOP/.test(l)) && S().over.lines.every(l => l.length <= 32), 'the last one: the end screen, no quest in it'); }
  check(!document.getElementById('snk').hidden && SNK.job, 'the end screen is up');
  SNK.stop(); await sleep(700);
  check(fortyStep() === 'register' && !calls.some(c => c.lines && /new user/.test(c.lines[0] || '')), 'played through: REGISTER, and no call after it (' + fortyStep() + ')');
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
  check(said('dialupBbs'), 'DIALUP calls as you walk in: the job and the stakes');
  __demo.S.over = { win: false, head: 'B A N N E D', sysop: false, lines: ['a test.'] };
  SNK.stop(); await sleep(400);
  // (his call first, the corp once you close it: Greg, 2026-12-02, it came after the corp)
  check(said('dialupBanned') && !st.corp, 'banned: DIALUP calls first, before the corp');
  calls.find(c => c.lines === QUEST_LINES.dialupBanned).onClose(); await settle('banned');
  check(st.corp && st.corp.node.id === n.id && (st.run.snkWary || []).includes(n.id), 'banned: the call closed, into the corp, and they know');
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
