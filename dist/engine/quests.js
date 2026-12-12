// NeoN+1 engine/quests.js: quests (docs/QUESTS.md). The main quest, SYSTEM FAILURE (POPS's).
// It opens when POPS joins your crew: PROVE IT (clear a sector). Then THE DISC: a DISC (quest gear) can turn up anywhere
// loot drops: a loot node, a market, the PIER (MEDIX's corp boss always has one: the map marks MEDIX). Pick it up and
// POPS calls: cash out with it at the next UPLINK. Cash out with it and he asks for it (a call with a button); then the
// scene, and on through the steps.
//
// save.quests.pops: { step, seen, lost, news }
//   step: a key from QUEST_INFO.pops.steps (data/quests.js says how each one ends): sector -> find -> deliver -> d0g
//         -> trace -> raid -> g0d -> done (saves from before v14.47 start at find)
//   seen: you've had the DISC once   lost: died with it (it drops more for a while)
//   (the quest shows on THE BOARD once POPS is on your crew, or you've had the DISC)
//   leashTold: POPS's LEASH call on your first HAD3S run (questRunStart)
// The CALL box: a hacker's face, their lines and a button, over everything when things are calm (like the FEAT box).
// The scene player: engine/cutscene.js; HELLO WORLD (b0y's quest): engine/hello.js. The words (QUEST_INFO, QUEST_LINES,
// QUEST_SCENES) live in data/quests.js.
'use strict';
NEON_FILES.push(['engine/quests.js', 'v17.00']);

// ---------------- State ----------------
const QUEST_ODDS = { loot: 0.25, shop: 0.2, fish: 0.08, lost: 2 };   // the DISC's chance at each spot (x2 for a while after you lose one)
// (a quest not started yet begins on its own first step: it began on POPS's 'sector' for every quest. Audit 2026-11-23)
const questOf = id => { save.quests = save.quests || {}; return save.quests[id] = save.quests[id] || { step: QUEST_INFO[id] ? QUEST_INFO[id].steps[0].key : 'sector' }; };
// The quests you've started (a save entry and a QUEST_INFO), for what every quest does the same way: the step's carry
// item at the UPLINK and on cash out, a step's scene ending it, its counter.
const questsOn = () => Object.keys(save.quests || {}).filter(id => QUEST_INFO[id]);
const questWho = id => QUEST_INFO[id].who || id;   // (who calls for it: a hacker id; POPS for 'pops', ROOT for 'root')
const questOpen = () => statOf('sectors') >= 1 && hkCrewOn('pops');   // a sector cleared (ever) and POPS on the crew
// Quests move in real runs (and in the neon editor, which has its own save); never in the training or multiplayer.
const questRun = () => !!(st.run && !st.run.tutorial && !st.mp && (!st.run.practice || EDITOR));   // (run kinds: engine/save.js)
const holdingDisc = () => hasLoot('disc');   // (in the LOOT bag)
function questStep(id, step) { const q = questOf(id); q.step = step; q.news = true; persist(); if (id === 'hello' && step === 'eye') helloEyeStep(); }
// HELLO WORLD's 'eye' step: the G0D wins so far count (a win while b0y's call waited did nothing: code review H4), and
// if they're already enough, the chip now (engine/limbo.js g0dEyeEarn)
function helloEyeStep() {
  const q = questOf('hello');
  q.wins = save.g0dWins || 0; persist();
  if (q.wins >= (q.need || G0D_EYE_WINS)) { g0dEyeEarn(); if (!st.run) helloRunEnd(); }
}
// The steps and how each ends are data (QUEST_INFO in data/quests.js): the step you're on, and the one after it.
const questStepInfo = id => QUEST_INFO[id].steps.find(s => s.key === questOf(id).step) || {};
const questStepAfter = id => { const s = QUEST_INFO[id].steps; return s[s.findIndex(x => x.key === questOf(id).step) + 1] || null; };
// On to the next step (crew: who joins now), with a QUEST card (card: false, the caller shows it later)
function questNext(id, { card = true } = {}) {
  const s = questStepInfo(id), n = questStepAfter(id);
  if (!n) return;
  if (s.crew) { save.legacy = save.legacy || {}; save.legacy['crew_' + s.crew] = 1; }   // (no REP, no LVL: the user, 2026-11-04)
  questStep(id, n.key);
  if (n.key === 'done' && QUEST_INFO[id].onDone) QUEST_INFO[id].onDone();   // (a quest's rewards at its end: HELLO WORLD's helloDone)
  if (card) questCard(id);
}
// T A K E   I T   T O   P O P S (a box's spaced-out words)
const spacedOut = t => t.split(' ').map(w => [...w].join(' ')).join('   ');
// The UPLINK's reminder line while you carry the step's item (engine/runend.js), or null
// What THE BOARD and the QUEST card show for the step: its name and goal (holding its item: held; lost it: lost)
function questView(id) {
  const info = QUEST_INFO[id], q = questOf(id), at = Math.max(0, info.steps.findIndex(s => s.key === q.step)), step = info.steps[at];
  const held = step.held && step.carry && st.run && hasLoot(step.carry);
  return { at, step, name: held ? step.held.name : step.name, goal: held ? step.held.goal : q.lost && step.lost ? step.lost : step.goal };
}
function questCarryLine() {
  if (!questRun()) return null;
  for (const id of questsOn()) { const s = questStepInfo(id); if (s.carry && hasLoot(s.carry)) return `+ cash out to bring ${QUEST_INFO[id].from} the ${ITEMS[s.carry].name}`; }
  return null;
}

// ---------------- The DISC dropping ----------------
// where: 'loot' | 'shop' | 'fish'. r: the spot's own roll.
const discCan = () => questRun() && questOpen() && !holdingDisc() && questOf('pops').step === 'find';
function discDrops(r, where) {
  return discCan() && r() < QUEST_ODDS[where] * (questOf('pops').lost ? QUEST_ODDS.lost : 1);
}
// MEDIX's boss always drops it while you're looking (meat notes 2026-11-05; the story: b0y was in MEDIX's
// sub-basement). In its boss loot: engine/loot.js bossLoot.
const DISC_CORP = 'medix';
// A node the map marks while you're looking: MEDIX (engine/mapview.js: a ! by it, and a line in its info)
const questHintNode = n => !!(n && n.type === 'corp' && n.corp === DISC_CORP && discCan());
// The DISC for sale in a market: POPS says so, once a market (engine/panels.js openShop, and its rerolls)
function questShop(node, offers) {
  const run = st.run;
  if (!questRun() || !run || !offers.some(o => o.key === 'disc' && !o.sold)) return;
  run.discShops = run.discShops || [];
  if (run.discShops.includes(node.id)) return;
  run.discShops.push(node.id);
  setTimeout(() => queueCall('pops', QUEST_LINES.shop), 900);
}
// The quest's start (meat notes 2026-11-05): the first time you CALL POPS in, in a real run, he joins your crew for
// free (CREW: POPS on THE BOARD shows as bought). Called by hkSpawn (engine/hackers.js).
function questCalled(id) {
  if (id !== 'pops' || hkCrewOn('pops') || !questRun()) return;
  save.legacy = save.legacy || {}; save.legacy.crew_pops = 1;
  const q = questOf('pops'); if (q.step === 'find' && !q.seen) q.step = 'sector';   // (a save from before PROVE IT: start there)
  q.news = true; persist();
  queueCall('pops', QUEST_LINES.joined);
  questCard('pops');
}
// PROVE IT: a sector cleared with POPS on your crew (engine/runend.js sectorClear): he calls, and THE DISC starts.
function questSector() {
  if (st.run && st.run.boyTray) st.run.boyTray = false;   // the OMNI RAID: b0y's tray ride ends with the sector
  if (!questRun() || questOf('pops').step !== 'sector' || !hkCrewOn('pops')) return;
  queueCall('pops', QUEST_LINES.sector);
  questNext('pops');
}
// Any DISC that lands in your gear (addItem): POPS calls.
function questGot(key) {
  if (key === 'dogtag' && questRun()) { const q = questOf('pops'); q.news = true; persist(); setTimeout(() => Sound.shield(), 120); queueCall('pops', QUEST_LINES.dogtag); return; }
  if (key !== 'disc' || !questRun()) return;
  const q = questOf('pops'), first = !q.seen;
  q.seen = true; q.news = true; persist();
  Sound.loot && setTimeout(() => Sound.shield(), 120);
  if (st.mode === 'play' && st.lv) setMsg(`> QUEST: ${QUEST_INFO.pops.name}`, C.rep);
  queueCall('pops', first ? QUEST_LINES.found : q.lost ? QUEST_LINES.foundAgain : QUEST_LINES.foundOld, null, null, QUEST_LINES.foundDead);
  q.lost = false; persist();
  if (questOf('pops').step === 'find') questCard('pops');   // the step turns into GET OUT WITH THE DISC
}
// The run ends: died with it, and it can drop again (more often for a while).
function questRunEnd(run, win) {
  if (run) fortyRunEnd(run);   // NEW USER: a run with DIALUP on your crew (engine/forty.js)
  if (run) { helloRunEnd(); helloStart(); }   // HELLO WORLD: b0y's calls between runs
  if (!run || win) return;
  for (const id of questsOn()) { const s = questStepInfo(id); if (s.carry && (run.loot || []).some(x => x.key === s.carry)) { questOf(id).lost = true; persist(); } }
}
// The UPLINK with the step's item (the DISC, the DOGTAG): POPS reminds you (once per uplink).
function questUplink() {
  if (!questRun()) return;
  for (const id of questsOn()) { const s = questStepInfo(id); if (s.carry && hasLoot(s.carry) && QUEST_LINES[s.uplinkLine]) queueCall(questWho(id), QUEST_LINES[s.uplinkLine]); }
}
// CASH OUT with the step's item: the step is done (saved), and POPS asks for it once the results are up (its button:
// the next step's scene, e.g. the DISC -> TAKE IT TO POPS, the DOGTAG -> GO TO POPS, the trace).
function questCashOut(run) {
  if (!questRun()) return;
  for (const id of questsOn()) {
    const s = questStepInfo(id), n = questStepAfter(id);
    if (!s.carry || !n || !(run.loot || []).some(x => x.key === s.carry)) continue;
    questStep(id, n.key);
    setTimeout(() => queueCall(questWho(id), QUEST_LINES[s.doneLine], n.scene ? { text: `[ ${n.goTo} ]`, onTap: () => playScene(n.scene) } : null), 600);
  }
}
// A step's counter (step.counter: { key, label }, need: step.wins; DOG DAYS' d0g wins): the line THE BOARD and the end
// screen show, or null
function questCounterLine(id) {
  const s = questStepInfo(id), c = s.counter; if (!c) return null;
  const need = (c.needKey && questOf(id)[c.needKey]) || c.need || s.wins || 1;   // (needKey: the quest's own: HELLO WORLD's G0D wins)
  return `${c.label}: ${Math.min(questOf(id)[c.key] || 0, need)} / ${need}`;
}
// ---------------- DOG DAYS (docs/quests/system_failure.md step 5) ----------------
// The HAD3S seed: two sectors, THE HUNT in both (d0g in some corps and on the bosses), ZERO DAY on the map. A d0g win:
// finishing a corp he's in before he takes its last node (else he escaped). Wins count anywhere while you're on the step.
// At ten, the DOGTAG drops (again on the next win if you lose it); cash out with it and the trace starts.
const HAD3S_SECTORS = SEED_DEFS.had3s.sectors;   // (engine/seeds.js)
const d0gWinsNeeded = () => (QUEST_INFO.pops.steps.find(s => s.key === 'd0g') || {}).wins || 10;
function questD0g(h) {
  if (!questRun() || questOf('pops').step !== 'd0g' || h.exorcised) return;
  const q = questOf('pops'), need = d0gWinsNeeded();
  if (h.stoleLast) { setTimeout(() => setMsg("> d0g escaped. he got the corp's last node first.", C.danger), 900); return; }
  q.d0g = (q.d0g || 0) + 1; q.news = true; persist();
  setTimeout(() => setMsg(`> d0g beaten. ${Math.min(q.d0g, need)} / ${need} for POPS.`, C.rep), 900);
  if (q.d0g >= need && !hasLoot('dogtag')) setTimeout(() => addItem('dogtag'), 1500);
}
const runHad3s = () => startRun('HAD3S', false);
// THE BOARD > QUESTS: the seed's big button on a step with one (HAD3S, H3AV3N): set it like a typed seed and start
function questPlaySeed(seed) {
  if (st.transitioning || st.run || !dropSaveOk('q' + seed)) return;
  st.seed = seed; st.practice = false; st.seeded = false;
  startRun(seed, false);
}
// OMNI RAID: break an OMNI boss with b0y there (engine/run.js finishCorp): HEAVEN'S GATE.
function questOmni(c) {
  if (!questRun() || questOf('pops').step !== 'raid' || !c || c.def.key !== 'omni' || !(c.hk || []).some(h => h.id === 'b0y')) return;
  setTimeout(() => playScene('gate'), 900);
  deckQuestChip('OMNI', 'the OMNI RAID: b0y lifted this on the way out.');   // a quest's chip (beta: engine/deck.js)
}
// The OMNI RAID's boss layer without b0y (Greg, 2026-11-21): he comes in by himself, using this corp's [b], so the raid
// can't be lost by forgetting to call him. questOmni (above) still needs him there when the boss breaks.
const boyInCorp = c => (c.hk || []).some(h => h.id === 'b0y');
function questOmniBoy(c, lv) {
  if (!lv.boss || !c || c.def.key !== 'omni' || !questRun() || questOf('pops').step !== 'raid' || !boyTrayOn() || boyInCorp(c) || c.boyTrayUsed) return;
  setTimeout(() => {
    if (st.lv !== lv || st.busy || boyInCorp(c) || c.boyTrayUsed) return;
    boyTrayCall();
    if (boyInCorp(c)) setMsg("> b0y: OMNI's boss. i'm not missing this one.", G0DF_BLUE);
  }, 700);
}
// A run starts on the OMNI RAID: b0y's number comes with you, and he calls (once).
function questRunStart(run) {
  helloRunStart(run);   // HELLO WORLD: b0y's LIMBO briefing (LIMBO is practice: not behind questRun)
  if (run.quest === 'had3s' && questRun()) {   // HAD3S, the first time: POPS tells you about the LEASH you start with (the user, 2026-11-06)
    const q = questOf('pops'); if (!q.leashTold) { q.leashTold = true; persist(); setTimeout(() => queueCall('pops', QUEST_LINES.leash), 2500); }
  }
  if (!questRun() || questOf('pops').step !== 'raid' || !hkCrewOn('b0y')) return;
  run.boyTray = true;   // b0y rides in the tray ([b]) until you clear the sector (Greg, 2026-11-06; was a CALL b0y stack: engine/heaven_mold.js boyTrayCall)
  const q = questOf('pops'); if (!q.raidCalled) { q.raidCalled = true; persist(); setTimeout(() => queueCall('b0y', QUEST_LINES.raid, null, boyTrayHint), 2500); }   // (then the hint: his [b])
}

// ---------------- ROOT: PAPERWORK (docs/CREW_QUESTS.md, Greg 2026-11-20) ----------------
// ROOT lives in your deck. Quest crew (data/hackers.js quest: true): no CALL brings it and there's no CREW post; this quest
// puts it on your crew, and that opens THE SHELL (engine/shell.js shellRooted). A save that bought ROOT before keeps it
// (the quest never starts). save.quests.root: { step, news, letters1, bit, closed }
//   step: bench -> letters -> spell -> done (data/quests.js QUEST_INFO.root)
// The letters are lowercase components in the bench's bank (save.bench.letters r / o / t: engine/bench.js benchRoot...).
const ROOT_WORD = 'root';
const rootOn = () => hkCrewOn('root');
const rootStep = () => save.quests && save.quests.root ? save.quests.root.step : null;
// The letters ROOT's word still needs from your bank (r o o t, less what you have): '' when you have them all.
function rootNeed() {
  const have = Object.assign({}, (save.bench && save.bench.letters) || {});
  return ROOT_WORD.split('').filter(ch => (have[ch] > 0 ? (have[ch]--, false) : true)).join('');
}
// It starts at USER, the first time you open your deck or a bench (engine/deck.js openDeck, engine/bench.js openBench).
function rootStart() {
  rootRecover();
  if (rootOn() || rootStep() || boardLevel() < 2 || EDITOR && !st.run) return;
  const q = questOf('root');
  q.step = benchOpen() ? 'letters' : 'bench'; q.news = true; persist();
  questCard('root');
}
// WORKBENCH bought on THE BOARD (engine/save.js buyPost): on to the letters.
function rootBenchBought() {
  if (rootStep() !== 'bench') return;
  questNext('root');
}
// After the letters change (a shred, PH1SH's ad): all four in the bank moves you to SIGN HERE (one lost: back).
function rootCheck() {
  const s = rootStep();
  if (s === 'letters' && !rootNeed()) { questNext('root'); queueCall('pops', QUEST_LINES.rootAll); }
  else if (s === 'spell' && rootNeed()) { questStep('root', 'letters'); }
}
// A shred gives one of the letters you still need (engine/bench.js benchShred): corrupted software always, else
// ROOT_ODDS.shred of the time. Never random: always one you're missing. Returns the letter, or null.
const ROOT_ODDS = { shred: 0.6, phish: 1 / 3 };
function rootShredLetter(corrupt) {
  if (rootStep() !== 'letters') return null;
  const need = rootNeed();
  if (!need || (!corrupt && Math.random() >= ROOT_ODDS.shred)) return null;
  return need[Math.floor(Math.random() * need.length)];
}
// Once ROOT is on your crew, its spare lowercase letters leave the bench (Greg, 2026-11-21: they had no use left).
function rootLettersGone() { if (!rootOn() || !save.bench || !save.bench.letters) return; const l = save.bench.letters; if (l.r || l.o || l.t) { delete l.r; delete l.o; delete l.t; persist(); } }
// You spelled it (engine/bench.js benchBuild): the scene, then ROOT joins (the step's crew), its call and its chip.
function rootSigned() {
  // One after another (Greg, 2026-11-21: it was a QUEST card, a chip box and ROOT's call all saying the same): ROOT's
  // call, then its chip (the box, with the chip's face), then the QUEST card, which says how to open THE SHELL.
  playScene('paperwork', () => rootJoins(true));
}
// ROOT joins: the step's crew, done, its chip. call: ROOT's call first (after the scene); without it (rootRecover) just
// the chip and the card.
function rootJoins(call) {
  const q = questOf('root'); delete q.signing;
  if (q.step === 'spell') questNext('root', { card: false });   // (SIGN HERE's crew: ROOT is on your crew now, the step done: its data)
  featSweep();
  rootLettersGone();
  if (!call) { deckQuestChip('MN1', 'ROOT moved in. it brought a chip.'); questCard('root'); return; }
  queueCall('root', QUEST_LINES.rootJoined, null, () => {
    deckQuestChip('MN1', 'ROOT moved in. it brought a chip.');   // (ROOT's chip: man. engine/deck.js)
    questCard('root');   // (waits for the chip's box: callTick)
  });
}
// The letters were spent on the word but the game closed before the scene ended (audit 2026-11-23: the quest was stuck
// on SIGN HERE with no letters): ROOT joins now. And a step that lost its letters some other way goes back a step.
function rootRecover() {
  const q = save.quests && save.quests.root;
  if (!q || q.step !== 'spell' || st.qScene) return;
  if (q.signing) rootJoins(false); else rootCheck();
}

// ---------------- The CALL box ----------------
const CALL_QUEUE = [];
function queueCall(who, lines, btn = null, onClose = null, dead = null) { CALL_QUEUE.push({ who, lines, btn, onClose, dead }); }   // (dead: its lines if you died before it came up: callTick)   // (onClose: put away without a button)
// A QUEST card (the call box, no face): the quest's name, the step you're on now, its goal (and seed).
function questCard(id) {
  const info = QUEST_INFO[id], v = questView(id), cd = v.name === v.step.name && v.step.card;   // (card: its own words for the popup, while you aren't holding the item)
  CALL_QUEUE.push({ who: info.from.toLowerCase(), quest: { name: info.name, step: `STEP ${v.at + 1}: ${cd ? cd.name : v.name}`, seed: v.step.seed }, lines: [cd ? cd.goal : v.goal] });
}
function callTick(now) {
  if (st.callBox || st.featBox || (st.qScene && !sceneDark(now)) || !CALL_QUEUE.length || !featCalm()) return;   // (after a scene: over its dark)
  const c = CALL_QUEUE.shift();
  if (c.dead && st.result && !st.result.win && !st.result.sector && st.mode === 'over') c.lines = c.dead;   // (the DISC: found, then died before POPS got through. Greg, 2026-11-29)
  st.callBox = Object.assign(c, { t0: now });
  st.kbFocus = st.hoverBtn = null;
  Sound.shield();
}
function callClose() { const b = st.callBox; st.callBox = null; Sound.ui(); if (b && b.onClose) b.onClose(); }   // (onClose: closed without a button)
function callTap(h) {
  if (!h) return;
  if (h.kind === 'btn' && (h.id === 'cok' || h.id === 'cgo' || /^cb\d$/.test(h.id))) return h.onTap();
}
function callKey(k) {
  const b = st.callBox;
  // Its own buttons (SHOW ME / SKIP...): left / right pick one, Enter presses it, Esc presses the last one (the 'no') when
  // the box has no onClose of its own (audit 2026-11-23: Esc lost POPS's offer and his brief; SKIP had no key).
  const n = b && b.btns ? b.btns.length : 0;
  if (n > 1 && ['arrowleft', 'arrowright', 'tab'].includes(k)) { b.focus = ((b.focus || 0) + (k === 'arrowleft' ? -1 : 1) + n) % n; Sound.tick(); return; }
  if (k === 'escape' || k === 'x') { if (n && !b.onClose) { const last = b.btns[n - 1]; st.callBox = null; return last.onTap(); } return callClose(); }
  if (k === 'enter' || k === ' ') { const go = b && (b.btns ? b.btns[b.focus || 0] : b.btn); if (go) { st.callBox = null; go.onTap(); } else callClose(); }
}
const CALL_W = 32;
function buildCallBox(ctx, now) {
  const { put, bg, cells, addHit } = ctx, b = st.callBox, d = HACKERS[b.who] || { name: b.who.toUpperCase() };
  const face = (ART_FACES[b.who] || { art: ['', '', ''] }).art, ink = hkInk(b.who);
  const rows = b.lines.flatMap(l => wrapText(l, CALL_W - 2));
  const w = CALL_W + 2, h = rows.length + 9 + (b.letter ? 4 : 0), x0 = Math.max(0, Math.floor((L.wc - w) / 2)), y0 = Math.max(0, Math.floor((L.hc - h) / 2));
  const head = b.quest ? 'QUEST' : 'CALL', ring = !b.quest && Math.floor((now - b.t0) / 400) % 2 && now - b.t0 < 1600 ? ' ((( ' : ' ';
  popupBox(popupPen(ctx), x0, y0, w, h, { kind: 'call', col: C.rep, bold: true, title: ' ' + head + ring });   // (its look: POPUP_LOOK, engine/render.js)
  // the face, bobbing a little while the lines type in (like the training's POPS), and the name beside it
  const bob = now - b.t0 < 1800 && Math.floor((now - b.t0) / 180) % 2 ? -1 : 0, sty = hkStyle(b.who);
  if (b.quest) {   // a QUEST card: the quest, the new step, its seed
    put(x0 + 2, y0 + 2, b.quest.name, C.rep, 'hud', true);
    put(x0 + 2, y0 + 3, b.quest.step, C.bright, 'hud', true);
    if (b.quest.seed) { const t = 'seed: ', sx = x0 + 2 + t.length; put(x0 + 2, y0 + 4, t, C.mid, 'hud'); bg(sx, y0 + 4, b.quest.seed.length + 2, C.rep, 1); put(sx + 1, y0 + 4, b.quest.seed, C.bg, 'hud', true); }
  } else {
    // the chip is 6 cells wide, the face centered in it (half a cell in): 5 x 3 cells is taller than wide, and the face
    // looked squashed next to the training's square chip (the user, 2026-11-06)
    face.forEach((l, k) => { bg(x0 + 2, y0 + 2 + k + bob, 6, sty.bg, 1); put(x0 + 2.5, y0 + 2 + k + bob, l, sty.fg, 'hud', true); });
    put(x0 + 10, y0 + 2, d.name, ink, 'hud', true);
    put(x0 + 10, y0 + 3, 'is calling.', C.mid, 'hud');
  }
  let budget = Math.floor((now - b.t0 - 300) / 18);
  rows.forEach((t, r) => { const shown = t.slice(0, Math.max(0, budget)); budget -= t.length; if (shown) put(x0 + 2, y0 + 6 + r, shown, C.text, 'hud'); });
  if (b.letter) benchBlock(Object.assign({}, ctx, { now }), x0 + Math.floor(w / 2) - 1, y0 + 7 + rows.length, b.letter, { t0: b.t0 + 300, chip: letterChip(b.letter) });   // ROOT's letter, big (engine/bench.js)
  const btns = b.btns ? b.btns.map((x, i) => ({ id: 'cb' + i, text: x.text, onTap: () => { st.callBox = null; x.onTap(); } }))   // (its own buttons: the G0D ending)
    : b.btn ? [{ id: 'cgo', text: b.btn.text, onTap: () => { st.callBox = null; b.btn.onTap(); } }, { id: 'cok', text: '[ LATER ]', onTap: callClose }]
    : [{ id: 'cok', text: '[ OK ]', onTap: callClose }];
  const bw = btns.reduce((s, x) => s + x.text.length, 0) + (btns.length - 1) * 2;
  let bx = x0 + Math.floor((w - bw) / 2);
  const by = y0 + h - 2;
  btns.forEach((x, i) => {
    const hov = st.hoverBtn === x.id || (b.btns && b.btns.length > 1 && (b.focus || 0) === i && !st.hoverBtn);   // (the keys' pick)
    bg(bx, by, x.text.length, hov ? C.bright : C.rep, 1);
    put(bx, by, x.text, C.bg, 'hud', true);
    addHit(bx, by, x.text.length, 1, { kind: 'btn', id: x.id, onTap: x.onTap });
    bx += x.text.length + 2;
  });
}


// ---------------- THE BOARD > QUESTS ----------------
// The quests THE BOARD shows: POPS's once he's on your crew (or you've had the DISC), the rest once they've started.
const questShown = id => { const q = save.quests && save.quests[id]; return !!(q && QUEST_INFO[id] && (id !== 'pops' || q.seen || hkCrewOn('pops'))); };
const questsShown = () => Object.keys(QUEST_INFO).filter(questShown);
const questsNew = () => questsShown().some(id => save.quests[id].news);
const QUEST_MAIN = 'pops';   // the main quest (SYSTEM FAILURE): its name shimmers in the list while it's on
const QUEST_LIST_ROWS = 5, QUEST_DONE_SHOWN = 3;   // (the list: 5 quests before it scrolls; the steps done shown under it)
const questS = { top: 0 };   // the list's scroll
function questPick(i) { if (i === st.questTab) return; st.questTab = i; Sound.tick(); st.boardStart = performance.now(); }
// up / down on the list (engine/the_board.js THE BOARD's keys): false at either end
function questListStep(d) {
  const ids = questsShown(), k = ids.indexOf(st.questTab);
  if (!ids.length || (d < 0 && k <= 0) || (d > 0 && k >= ids.length - 1)) return false;
  questPick(ids[k + d]); return true;
}
function questBoardLines(T, X) {
  // (done ones at the bottom: Greg, 2026-12-02. sort is stable, so the rest keep their order)
  const qDone = i => { const iv = questView(i); return iv.step.key === 'done' && iv.at === QUEST_INFO[i].steps.length - 1; };
  const ids = questsShown().sort((a, b) => qDone(a) - qDone(b));
  if (!ids.length) {
    T('no quests yet.', C.mid);
    T('');
    for (const l of wrapText('put a crew together and maybe you will find some. get to know the other hackers: call them.', 32)) T(l, C.dim);
    return;
  }
  // The quests as a list, the one picked under it (Greg, 2026-11-30: three quests now; the < NAME > arrows were one at a
  // time, and a pin isn't needed with a list). QUEST_LIST_ROWS rows, scrolling past that. Coming in: one with news (a
  // step you haven't seen) first, else the one you looked at last (save.questPick). A * on one with news.
  if (!ids.includes(st.questTab)) st.questTab = ids.find(i => save.quests[i].news) || (ids.includes(save.questPick) ? save.questPick : ids[0]);
  const id = st.questTab, q = save.quests[id];
  const info = QUEST_INFO[id], v = questView(id), at = v.at, step = v.step;
  const items = ids.map(i => { const iv = questView(i), inf = QUEST_INFO[i], done = qDone(i);
    return { list: true, id: 'qpick_' + i, sel: i === id, onTap: () => questPick(i), name: (i !== id && save.quests[i].news ? '*' : '') + inf.name, col: done ? C.mid : C.rep,
      shimmer: i === QUEST_MAIN && !done,   // (the main quest, while it's on: a shimmer runs along its name. Greg, 2026-12-11)
      right: `${inf.from}  ${done ? 'done' : iv.at + 1 + '/' + inf.steps.length}`, rightCol: done ? C.dim : C.mid }; });
  scrollFollow(questS, ids.indexOf(id), ids.length, QUEST_LIST_ROWS);
  scrollArea(X, T, questS, items, QUEST_LIST_ROWS, 'ql');
  q.news = false; save.questPick = id;
  T(SEP, C.dim);
  // a finished quest (its last step, 'done') says so (Greg, 2026-11-21: MOVED IN read like a step still to do)
  const over = step.key === 'done' && at === info.steps.length - 1;
  X({ text: over ? `COMPLETE: ${v.name}` : `STEP ${at + 1}: ${v.name}`, col: over ? C.accent : C.bright, bold: true });
  for (const l of wrapText(v.goal, 32)) T(l, C.text);
  { const cl = questCounterLine(id); if (cl) { T(''); X({ text: cl, col: C.bright, bold: true }); } }   // (a step's counter: DOG DAYS' d0g wins)
  if (step.divine) { T(''); X({ text: helloLetterLine(), col: LIMBO.red, bold: true }); }   // (HELLO WORLD: your DIVINE letters)
  if (step.letters) { T(''); X({ h: 1, draw: (ctx, y) => rootLettersRow(ctx, Math.floor((L.wc - 32) / 2), y) }); }   // (PAPERWORK: r o o t, the ones you have)
  if (step.seed) {   // the seed POPS gave you, and (off the title, no run waiting) a link that starts it (the user, 2026-11-06)
    // (a big button, the seed on it: Greg, 2026-12-01; was seed: X [ PLAY IT ]. Greyed while a run's going)
    T('');
    const busy = !!(st.run || st.savedRun);
    X({ box: true, text: spacedOut(step.seed), sub: busy ? '- after this run -' : '- start run -', id: 'qplay', onTap: () => questPlaySeed(step.seed), minW: 30, col: C.rep, disabled: busy });
  }
  if (step.snk) {   // a SNEAKERNET run the step plays (NEW USER's EPISODE 1: engine/forty.js), off a corp
    // (the sub line: the number from the OFFICEVERSE ad, data/ads.js, the line with quest: 'number')
    T('');
    const num = ((ADS.officeverse && ADS.officeverse.screens.flat().find(l => l.quest === 'number')) || {}).t;
    const can = fortyCanDial();
    X({ box: true, text: spacedOut('DIAL IN'), sub: can ? (num ? `- ${num} -` : '') : '- from the map, or off a run -', id: 'qdial', onTap: () => fortyDialIn(step), minW: 30, disabled: !can });
  }
  T('');
  // the steps done: the last QUEST_DONE_SHOWN (a long quest's list pushed the page past THE BOARD's rows under the list)
  { const done = info.steps.slice(0, at), skip = Math.max(0, done.length - QUEST_DONE_SHOWN);
    if (skip) T(`x 1-${skip}. ...`, C.dim);
    done.slice(skip).forEach((s, i) => T(`x ${skip + i + 1}. ${s.name}`, C.mid)); }
  T('');
  if (step.goTo) X({ box: true, text: spacedOut(step.goTo), id: 'qgive', onTap: () => playScene(step.scene), minW: 30 });
  else { const last = info.steps.slice(0, at).reverse().find(s => s.scene || s.replay); if (last) X({ text: '[ REPLAY THE SCENE ]', id: 'qreplay', onTap: () => playScene(last.replay ? fortyReplay(last.replay) : last.scene) }); }   // the last scene you saw
}
