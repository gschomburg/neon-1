// NeoN+1 engine/hello.js: b0y's quest, HELLO WORLD (docs/quests/hello_world.md "HELLO WORLD, the outline"). Moved out of
// engine/quests.js (code review F1, 2026-12-11): the step machinery (questStep, QUEST_INFO) stays there.
'use strict';
NEON_FILES.push(['engine/hello.js', 'v17.00']);


// ---------------- b0y: HELLO WORLD (docs/quests/hello_world.md "HELLO WORLD, the outline"; docs/BACKLOG.md batch 9) ----------------
// How you get G0D.exe. It starts once you've beaten G0D and THE BOARD is at SYSOP: b0y calls from the pier (helloStart),
// then CUTSCENE 1. Beat G0D in H3AV3N to q.need wins (10, or one more than you had) and the eye is yours (engine/limbo.js
// g0dEyeEarn: helloEyeGot), and after that run b0y calls: CUTSCENE 2. LIMBO (b0y's briefing: helloRunStart) for 9 of
// each DIVINE letter: the last one, b0y calls (helloLetters): CUTSCENE 3. TH3 W4LL: THE KILN makes the NPU (engine/
// wall.js kilnCraft: helloKiln), CUTSCENE 4 right then; ASHLAR's fight binds it (engine/cultfight_view.js cfEnd:
// helloBound), b0y calls: CUTSCENE 5, and the quest's done (helloDone: a G0D.exe gear, the feat; TH3 K1LN opens).
// LIMBO, TH3 W4LL and TH3 K1LN open as the quest gets to them (engine/seeds.js SEED_DEFS open: helloAt).
// save.quests.hello: { step, news, need, wins (G0D wins, for the counter), limboTold, eyeCalled }
const helloNeed = ch => KILN_RECIPES.NPU.counts[ch] || 0;   // a DIVINE letter: how many the NPU takes (data/kiln.js, the one place the 9 lives)
const helloStep = () => save.quests && save.quests.hello ? save.quests.hello.step : null;
// on or past a step
function helloAt(key) {
  const ks = QUEST_INFO.hello.steps.map(x => x.key), s = helloStep();
  return !!s && ks.indexOf(s) >= ks.indexOf(key);
}
// (LIMBO and TH3 W4LL are practice runs, so these don't ask questRun: any run but the training and multiplayer)
const helloRun = () => !!(st.run && !st.run.tutorial && !st.mp);
function helloStart() {
  if (helloStep() || !save.beatG0D || boardLevel() < BOARD_LEVELS.length || st.mp || (EDITOR && !st.run)) return;
  const q = questOf('hello');
  q.need = Math.max(G0D_EYE_WINS, (save.g0dWins || 0) + 1); q.wins = save.g0dWins || 0; q.news = true; persist();
  queueCall('b0y', QUEST_LINES.helloCall, { text: '[ GO TO THE PIER ]', onTap: () => playScene('hello1') });
}
// G0D'S EYE given (engine/limbo.js g0dEyeEarn): b0y calls once the run's over (helloRunEnd: H3AV3N's ending comes first)
function helloEyeGot() { if (helloStep() === 'eye') questStep('hello', 'eyecall'); }
function helloRunEnd() {
  const q = save.quests && save.quests.hello;
  if (!q || q.step !== 'eyecall' || q.eyeCalled) return;
  q.eyeCalled = true; persist();
  queueCall('b0y', QUEST_LINES.helloEye, { text: '[ GO TO THE PIER ]', onTap: () => playScene('hello2') });
}
// LIMBO's start: b0y's briefing (once), or, with no eye slotted, how to see (every run till you slot it)
function helloRunStart(run) {
  if (run.quest !== 'limbo' || helloStep() !== 'limbo' || !helloRun()) return;
  // (the eye is worked out when he calls: the run's chips are set after this, by deckRunStart. Code review H1)
  setTimeout(() => {
    if (st.run !== run || run.ended) return;
    const q = questOf('hello'), eye = limboEye(run);
    if (eye && q.limboTold) return;
    if (eye) { q.limboTold = true; persist(); }
    queueCall('b0y', eye ? QUEST_LINES.helloLimbo : QUEST_LINES.helloBlind);
  }, 2500);
}
// A DIVINE letter given (engine/limbo.js divineGive): at 9 of each, b0y calls (on that rewards screen): CUTSCENE 3.
function helloLetters() {
  if (helloStep() !== 'limbo' || !DIVINE_LETTERS.every(ch => divineHave(ch) >= helloNeed(ch))) return;
  questStep('hello', 'kilncall');
  queueCall('b0y', QUEST_LINES.helloLetters, { text: '[ TALK ]', onTap: () => playScene('hello3') });
}
// THE KILN made the NPU (engine/wall.js kilnCraft): CUTSCENE 4, right there.
function helloKiln(made) {
  if (made !== 'new' || helloStep() !== 'wall') return;
  questStep('hello', 'npu');
  const k = st.kiln; if (k) k.scene = true;   // (LEAVE waits for it: engine/wall.js kilnCanLeave)
  setTimeout(() => { if (k) k.scene = false; if (st.kiln && !st.qScene) playScene('hello4'); }, 1400);
}
// HIRAM beaten at ASHLAR's node (engine/cultfight_view.js cfEnd): b0y calls, CUTSCENE 5. (From 'npu' too: CUTSCENE 4
// cut off by a reload, and the fight won before it played.)
function helloBound() {
  const s = helloStep();
  if (s !== 'hiram' && s !== 'npu') return;
  questStep('hello', 'end');
  queueCall('b0y', QUEST_LINES.helloBound, { text: '[ GO TO THE PIER ]', onTap: () => playScene('hello5') });
}
// Done (QUEST_INFO.hello.onDone, after CUTSCENE 5): a G0D.exe gear in your LOCKER (b0y: "on the house"; a full locker
// and belt: the DIVINE letters to build one instead, and it says so. It gave nothing before: code review 2026-12-11), the
// feat (engine/feats.js featSweep). TH3 K1LN opens with the step (engine/seeds.js).
function helloDone() {
  if (!npuGearGive()) {   // (engine/npu.js: seen either way)
    for (const ch of DIVINE_LETTERS) divineSave()[ch] = divineHave(ch) + NPU.gear[ch];
    setMsg(`> no room for G0D.exe: b0y left you the letters to build one (${DIVINE_LETTERS.map(ch => NPU.gear[ch] + ' ' + ch).join(', ')}).`, C.money);
  }
  persist();
  featSweep();
}
// THE BOARD > QUESTS: the letters a step wants (in your stock, and in THE KILN's clay)
const helloLetterLine = () => DIVINE_LETTERS.map(ch => `${ch} ${Math.min(helloNeed(ch), divineHave(ch) + ((save.kiln || {})[ch] || 0))}/${helloNeed(ch)}`).join('   ');
