// NeoN+1 engine/forty.js: DIALUP's crew quest, NEW USER (docs/NEW_USER.md), the way into SNEAKERNET. The
// game's side only: SNEAKERNET itself (dist/sneakernet/, SNK) plays the training and THE BBS, opened through
// engine/snk_host.js snkOpen with a job, and hands back how it went (SNK.result).
// The steps (data/quests.js QUEST_INFO.dialup): number -> ep1 -> register -> done.
//   It starts at the end of your 3rd run with DIALUP on your crew (save.fortyRuns counts them: questRunEnd).
//   THE NUMBER: a secret ad (data/ads.js officeverse) comes up on the map, DIALUP pops in over it; tap its number.
//   EPISODE 1: [ DIAL IN ] on THE BOARD > QUESTS (off a corp): the training. Played through, on to REGISTER.
//   REGISTER: in a run, THE BBS (▼) marks a sector 1 corp (map.js addSector: fortyBbsMark). Its card has BREACH and
//     SNEAK: SNEAK plays THE BBS (engine/run.js enterNode). Drop the envelope and get out: the corp counts as beaten (its
//     reward screen), the quest's done. Banned: the corp itself, +1 ICE a layer (run.snkWary: engine/run.js corpPlan).
//     Out with the envelope still on you: the corp, as it is. THE BBS comes back next run till it's done.
// Loads after engine/quests.js and engine/snk_host.js.
'use strict';
NEON_FILES.push(['engine/forty.js', 'v16.92']);

const FORTY = { runs: 3, adOdds: 0.5, adPopMs: 900 };   // runs with DIALUP on your crew before he calls; the ad's odds at a map chance point; ms before DIALUP pops in over it
const fortyStep = () => save.quests && save.quests.dialup ? save.quests.dialup.step : null;
const fortyRealRun = run => !!(run && !run.tutorial && !st.mp && (!run.practice || EDITOR));
// the sock puppet's name: NEW_USER, and after each ban at THE BBS a new account (DIALUP makes another): NEW_USER2...
const fortyAccount = () => { const b = (save.quests && save.quests.dialup && save.quests.dialup.bans) || 0; return b ? 'NEW_USER' + (b + 1) : 'NEW_USER'; };
// a scene with the account's name in it (registered, registeredSeen say NEW_USER): a copy with this one's, by its own id
function fortyScene(id) {
  const a = fortyAccount(); if (a === 'NEW_USER' || !QUEST_SCENES[id]) return id;
  const k = id + ':' + a; if (!QUEST_SCENES[k]) QUEST_SCENES[k] = JSON.parse(JSON.stringify(QUEST_SCENES[id]).split('NEW_USER').join(a));
  return k;
}

// THE BOARD's [ REPLAY THE SCENE ] for a step's replay (data/quests.js): REGISTER's is the ending you got (q.ghost,
// saved by fortyRegistered), with your account's name in it
function fortyReplay(id) {
  if (id !== 'registered') return id;
  const q = questOf('dialup');
  return fortyScene(q.ghost === false ? 'registeredSeen' : 'registered');
}

// ---------------- The start: 3 runs with DIALUP on your crew ----------------
// (engine/quests.js questRunEnd, at every run's end)
function fortyRunEnd(run) {
  if (!fortyRealRun(run) || fortyStep() || !hkCrewOn('dialup')) return;
  save.fortyRuns = (save.fortyRuns || 0) + 1; persist();
  if (save.fortyRuns < FORTY.runs) return;
  const q = questOf('dialup'); q.news = true; persist();
  setTimeout(() => { queueCall('dialup', QUEST_LINES.dialupOwe); questCard('dialup'); }, 1200);
}

// ---------------- THE NUMBER: the secret ad ----------------
// A map chance point (engine/ads.js adBreak), on the step, carrying his CALL: the ad, now and then. It comes up with
// SETTINGS > ads off too (it's the quest, as PH1SH's spam is).
// (Greg, 2026-12-01: you don't carry his CALL for it any more; you just watch the ads, and he pops in when it's up)
function fortyAdNow(where) {
  const run = st.run;
  return where === 'map' && fortyRealRun(run) && fortyStep() === 'number' && Math.random() < FORTY.adOdds;
}
// the ad's up (engine/ads.js adBreak): DIALUP's one line over it, a beat in, in his colors (a hint that sits over the
// ad and takes no taps: engine/callouts.js; it goes with the ad)
function fortyAdPop() {
  setTimeout(() => {
    if (!st.ad || st.ad.key !== 'officeverse' || fortyStep() !== 'number') return;
    const s = HACKERS.dialup.style;
    showHint({ overAd: true, passive: true, ok: false, at: 'top', face: 'dialup', name: HACKERS.dialup.name, text: QUEST_LINES.dialupAd[0],
      col: { tag: s.fg, ink: s.bg, hint: s.bg, shadow: CALLOUT.col.shadow } });
  }, FORTY.adPopMs);
}
// the number in it, tapped (engine/ads.js adTap: a line's quest). Then his call, the scene, and the QUEST card (its
// account lines are in the scene now: the call after it is gone. Greg, 2026-12-01)
function fortyAdTap(what) {
  if (what !== 'number' || fortyStep() !== 'number') return;
  questNext('dialup', { card: false });   // (on to EPISODE 1 now: the calls and the scene only tell it)
  queueCall('dialup', QUEST_LINES.dialupNumber, null, () => playScene('dialtone', () => questCard('dialup')));
}

// ---------------- EPISODE 1: [ DIAL IN ] ----------------
// THE BOARD > QUESTS, on a step with snk (engine/quests.js questBoardLines). Not mid-corp.
const fortyCanDial = () => !(st.run && st.mode === 'play');
function fortyDialIn(step) {
  if (!fortyCanDial()) { Sound.deny(); return; }
  Sound.ui();
  snkPractice = false; snkOpen(step.snk, 'ep1', fortyEp1Done);
}
// HOW TO PLAY > TRAINING's SNEAKERNET box (engine/help.js, Greg 2026-12-02): EPISODE 1 again, as practice. Open from
// the EPISODE 1 step on (the quest's [ DIAL IN ] is only on some steps). On that step, played through, it counts for the
// quest as [ DIAL IN ] does (fortyEp1Done); after it, practice. Out: back to the TRAINING page. snkPractice: the menu's LEAVE line says so (engine/snk_host.js snkPauseLines).
const fortyPracticeOpen = () => !!fortyStep() && fortyStep() !== 'number';
let snkPractice = false;
function fortyPractice() {
  if (!fortyCanDial()) { Sound.deny(); return; }
  Sound.ui(); snkPractice = true;
  if (!snkOpen('TRAINING', 'ep1', r => { snkPractice = false; openHelp('training'); fortyEp1Done(r); })) snkPractice = false;
}
function fortyEp1Done(r) {
  if (!r || !r.training || !r.win) return;
  tally('snkEp1');   // (THE RECORD)
  if (fortyStep() !== 'ep1') return;
  questNext('dialup', { card: false });
  setTimeout(() => questCard('dialup'), 500);   // (no call: DIALUP said it all in the training's last answer. Greg, 2026-12-01)
}

// ---------------- REGISTER: THE BBS on the map ----------------
// A new map's sector 1 (engine/map.js addSector), on the step: one of its corps gets THE BBS, picked by the seed. Not on
// a test or quest seed, not in multiplayer (every player's map is the same).
function fortyBbsMark(nodes, seed) {
  if (fortyStep() !== 'register' || st.mp || testSeed(seed) || questSeed(seed)) return;
  const pool = Object.values(nodes).filter(n => n.sector === 0 && n.type === 'corp' && n.step >= 1).sort((a, b) => a.step - b.step || a.lane - b.lane);
  if (pool.length) pickR(pool, rngFor(seed, 'bbs')).bbs = true;
}
// THE BBS is open here: on the step, not been in, not tried this run
const fortyBbsHere = n => !!(n && n.bbs && st.run && fortyStep() === 'register' && !st.run.visited.includes(n.id) && !(st.run.bbsTried || []).includes(n.id));
// SNEAK (the node's card: engine/mapview.js): engine/run.js enterNode(node, false, false, 'bbs') does the moving in, then this
function fortySneak(node) {
  const run = st.run;
  (run.bbsTried = run.bbsTried || []).push(node.id); run.pending = { kind: 'snk', id: node.id }; saveRun();   // (as a corp's sneak: engine/snk_nodes.js)
  if (!snkOpen('BBS', 'bbs', r => fortyBbsDone(node, r), { account: fortyAccount() })) return startCorp(node);
  queueCall('dialup', QUEST_LINES.dialupBbs);   // (the job and its stakes, as you walk in: over THE LOADOUT. Greg, 2026-12-01)
}
function fortyBbsDone(node, r) {
  const run = st.run;
  if (!run) return;
  run.pending = null;
  if (r && r.bbs && r.win && r.dropped) return fortyRegistered(node, !r.seen);
  // not done: the corp itself (banned: they're awake, +1 ICE a layer)
  if (r && r.banned) { (run.snkWary = run.snkWary || []).push(node.id); const q = questOf('dialup'); q.bans = (q.bans || 0) + 1; persist(); }   // (and a new account next time: fortyAccount)
  const lines = !r || !r.over ? null : r.banned ? (r.sysop && r.dropped ? QUEST_LINES.dialupBannedSysop : QUEST_LINES.dialupBanned) : QUEST_LINES.dialupKept;
  saveRun();
  // his call first, then the corp when you close it (Greg, 2026-12-02: it waited till the corp was done, and came too late)
  if (lines) queueCall('dialup', lines, null, () => startCorp(node));
  else startCorp(node);
}
// Registered: the rewards now (so a closed game keeps them), the corp beaten (its reward screen), then DIALUP's call
// and the scene (nobody saw you: registered; a CAM or a bot did: registeredSeen).
function fortyRegistered(node, ghost) {
  const q = questOf('dialup'); q.ghost = ghost;
  questStep('dialup', 'done');
  save.legacy = save.legacy || {}; save.legacy.crew2_dialup = 1;   // DIALUP LVL 2 (engine/hackers.js hkLvl2)
  save.snkOpen = true;   // DIALUP's client, registered: SNEAKERNET in your runs (docs/SNEAKERNET.md "The merge plan" step 4)
  persist();
  snkCorpWon(node);   // (engine/snk_nodes.js)
  tally('fortyDone');   // (the REGISTERED feat: it opens SYSOP's post, THE OLD BOARD)
  const scene = fortyScene(ghost ? 'registered' : 'registeredSeen'), after = () => queueCall('dialup', QUEST_LINES.dialupDone, null, () => questCard('dialup'));
  setTimeout(() => queueCall('dialup', QUEST_LINES.dialupPaid, { text: '[ SEE IT ]', onTap: () => playScene(scene, after) }, after), 600);
}
