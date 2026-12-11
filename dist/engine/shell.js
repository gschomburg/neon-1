// NeoN+1 engine/shell.js: THE SHELL, a dev console you type into (docs/SHELL.md).
// Needs everything before it in index.html (it calls the game's functions); loads after engine/dev.js.
// ` opens and closes it (~ or Ctrl + ` is the old dev menu, in dev mode); on a phone, the pause menu's [ SHELL ] row.
// It's plain HTML over the canvas (a black field, white text, its own colours: the palettes don't touch it), so a
// phone's keyboard, autocorrect and the browser's own text box all just work.
'use strict';
NEON_FILES.push(['engine/shell.js', 'v16.96']);

// ---------- helpers the commands share ----------
// The editor's TESTING tab calls these too (engine/editor.js TEST), so the two can't drift. The ones that end a run
// take `end`: the editor passes its own (it also puts back a logo it borrowed for the profile scene).
const snkDev = () => { if (!st.snk || typeof SNK === 'undefined' || !SNK.dev) throw new Error('no SNEAKERNET run up: snk opens one'); return SNK.dev; };   // (its cheats: sneakernet.js SNK.dev)
const shellNeedRun = () => { if (!st.run || st.run.ended) throw new Error('no run: start one first'); return st.run; };
const shellIdle = () => !st.busy && !st.transitioning && !st.wipe;
const SHELL_INTRO_HOLD = CONFIG.introHold;   // (corp.intro holds the intro up, then puts this back)
// Wait for wipes, intros and animations to finish (skipping intros).
async function shellSettle(ms = 25000) {
  const t0 = performance.now();
  while (st.busy || st.transitioning || st.wipe || st.intro || st.bossIntro) {
    if (st.intro) st.intro.skip = true;
    if (st.bossIntro) st.bossIntro.skip = true;
    if (performance.now() - t0 > ms) throw new Error('the game took too long');
    await wait(40);
  }
}
// To the title, the run thrown away.
function shellEndRun() {
  if (st.snk) snkQuiet();   // (SNEAKERNET up: shut, its job dropped with the run: engine/snk_host.js)
  if (st.run) { st.run.ended = true; clearRun(); }
  st.pause = false; st.dev = false; showTitle();
}
// A practice run, on the map after the public net.
async function shellFreshRun(end = shellEndRun) {
  end();
  startRun('TEST' + Math.floor(Math.random() * 90000 + 10000), true);
  await shellSettle();
  if (st.mode === 'play' && st.lv) { await pick(st.lv.safe); await shellSettle(); }
  if (st.mode !== 'map') { toMap(); await shellSettle(); }
}
async function shellOnMap(end = shellEndRun) { if (!st.run || st.run.ended) await shellFreshRun(end); if (st.panel || st.mode !== 'map') { toMap(); await shellSettle(); } }
// Climb to sector `to` (1-based), with `ev` as that sector's event.
async function shellToSector(to, ev, end = shellEndRun) {
  if (ev || !st.run || st.run.ended || st.run.sector >= to - 1) await shellFreshRun(end); else await shellOnMap(end);
  const run = st.run;
  run.practice = true;
  while (run.sector < to - 1) {
    const old = run.sector, boss = bossIdOf(old);
    run.at = boss; if (!run.visited.includes(boss)) run.visited.push(boss);
    run.sector++; run.sectorsCleared = (run.sectorsCleared || 0) + 1;
    addSector(run.map, run.seed, run.sector, run.sector === to - 1 ? ev || null : null, deckFavor(run));
    run.fence = [];
    if (run.sector < to - 1) (run.evSeen = run.evSeen || []).push(run.sector);
    if (run.sector === to - 1) { await swapTo(() => toMap(old)); await shellSettle(); }
  }
}
// HAD3S: straight into a sector's boss (0: MYCONET, 1: CERBERUS).
async function shellHad3sBoss(s, end = shellEndRun) {
  end(); startRun('HAD3S', false); await shellSettle();
  if (st.lv && st.lv.safe != null) { await pick(st.lv.safe); await shellSettle(); }
  if (st.mode !== 'map') { toMap(); await shellSettle(); }
  if (st.evCard) closeEventCard();
  const run = st.run;
  if (s >= 1) { run.sector = 1; addSector(run.map, run.seed, 1, null, deckFavor(run)); }
  await enterNode(run.map[bossIdOf(s)], true); await shellSettle();
}
// H3AV3N in the real game: its map, or straight to a part of it.
async function shellHeaven(where, end = shellEndRun) {
  g0dfStop(); st.g0d = null; st.g0dBar = null;
  await shellFreshRun(end); heavenSetup(); toMap(); await shellSettle();
  if (where && where !== 'map' && st.evCard) closeEventCard();
  const node = k => Object.values(st.run.map).find(o => o.heaven === k);
  const real = () => ({ real: true, node: node('g0d'), startInt: st.run.integrity, startCr: st.run.credits });
  if (where === 'maze') { await enterNode(node('maze'), true); await shellSettle(); }
  if (where === 'fight') await enterNode(node('g0d'), true);
  if (where === 'door') {   // past the maze, on the map, G0D next: you tap it and BREACH yourself (the user, 2026-11-13, recording the trailer)
    const m = node('maze');
    st.run.at = m.id; if (!st.run.visited.includes(m.id)) st.run.visited.push(m.id);
    toMap(); await shellSettle();
  }
  if (where === 'fake') heavenFakeWin(real());
  if (where === 'die') { g0dfStart('fight', real()); heavenDie(st.g0df); }
  if (where === 'stand') g0dfStart('stand', real());
  if (where === 'end') heavenCollapse({ node: node('g0d') });
}
// OMNI RAID: a real run, straight to the OMNI boss, b0y called in.
async function shellB0yOmni(end = shellEndRun) {
  Object.assign(questOf('pops'), { step: 'raid', seen: true }); save.legacy = save.legacy || {}; save.legacy.crew_b0y = 1; persist();
  end(); startRun(newSeed(), false); await shellSettle();
  st.run.practice = true;
  if (st.lv && st.lv.safe != null) { await pick(st.lv.safe); await shellSettle(); }
  if (st.mode !== 'map') { toMap(); await shellSettle(); }
  if (st.evCard) closeEventCard();
  await enterNode(st.run.map[bossIdOf(0)], true); await shellSettle();
  await wait(1200); if (st.corp) hkSpawn('b0y', 'call');
}
// A SAFEHOUSE with the WORKBENCH (engine/bench.js): the post unlocked, and letters if you have none.
async function shellBench(end = shellEndRun) {
  await shellOnMap(end); st.run.practice = true;
  save.legacy = save.legacy || {}; save.legacy.bench = Math.max(1, save.legacy.bench || 0);
  const b = benchSave();
  if (!benchCount()) Object.assign(b.letters, { E: 3, A: 2, R: 3, S: 2, T: 2, I: 1, O: 2, N: 1, L: 1, P: 3, K: 2, M: 1, W: 2, G: 2, H: 1, C: 1, U: 1, F: 1, Z: 1, '0': 1, '*': 1 });
  persist();
  await swapTo(() => openRepair({ id: 'dev-rest' + Math.floor(Math.random() * 1e6), type: 'rest', sector: st.run.sector }));
  await shellSettle();
}
// WORKBENCH letters, one of each (kept in the save). Letters only: A-Z, 0 and the * blank.
function shellLetters(which = 'EEAARRSSTTPPKWMNGOZX0*') {
  const b = benchSave(), got = String(which).toUpperCase().replace(/[^A-Z0*]/g, '');
  for (const ch of got) b.letters[ch] = (b.letters[ch] || 0) + 1;
  persist();
  return got;
}
// The first corp you can go to next on the map becomes `key`. (dev.js devBreach finds it the same way)
function shellCorpNode(key, tier = 1) {
  const run = shellNeedRun();
  if (st.mode !== 'map' || !shellIdle()) throw new Error('be on the map first');
  const id = availableNodes().find(x => run.map[x].type === 'corp');
  if (!id) throw new Error('no corp to go to from here');
  Object.assign(run.map[id], { corp: key, tier });
  delete run.map[id].mod;
  return run.map[id];
}
// A kit: only adds (a mod you have only goes up, no free slot is skipped). Says what you got.
function shellKit(key) {
  const run = shellNeedRun(), got = [], skipped = [];
  const mod = (k, tier) => {
    if (has(k)) {
      const was = modTier(k);
      if (tier <= was) return skipped.push(MODS[k].name + ' (have it)');
      run.modTier[k] = tier;
      if (k === 'buffer') { run.maxInt += tier - was; run.integrity += tier - was; }
      return got.push(MODS[k].name + ' up');
    }
    if (!modRoom(k)) return skipped.push(MODS[k].name + ' (no slot)');
    addMod(k, tier); got.push(MODS[k].name);
  };
  const gear = (k, tier, n) => { let i = 0; while (i < n && addItem(k, tier)) i++; if (i) got.push(ITEMS[k].name + (i > 1 ? ' x' + i : '')); if (i < n) skipped.push(ITEMS[k].name + ' (belt full)'); };
  if (key === 'tank') { mod('buffer', 3); gear('patch', 2, 10); run.integrity = Math.max(run.integrity, run.maxInt); }
  if (key === 'tracker') { mod('tracer', tierCount(MODS.tracer) - 1); mod('keylogger', tierCount(MODS.keylogger) - 1); }
  if (key === 'crew') { gear('call', 0, 5); for (const id of HK_CREW) if (ITEMS['call_' + id]) gear('call_' + id, 0, 2); }
  if (key === 'shop') { run.credits += 500; got.push('+500cr'); }
  return `${key} kit: ${got.join(', ') || 'nothing new'}${skipped.length ? '. skipped: ' + skipped.join(', ') : ''}`;
}
const onOff = v => v ? 'ON' : 'OFF';
// on / off / nothing (flip)
const shellFlip = (was, a) => a === 'on' ? true : a === 'off' ? false : !was;
// a 0-1 level, or off (null)
const shellLevel = a => a == null || a === 'off' ? null : clamp(+a, 0, 1);

// ---------- what an argument can be ----------
// Each gives [{ v, hint }]: v is what you type, hint is shown beside it.
const SHELL_OF = {
  mods: () => Object.keys(MODS).map(k => ({ v: k, hint: MODS[k].name })),
  gear: () => Object.keys(ITEMS).map(k => ({ v: k, hint: ITEMS[k].name })),
  chips: () => Object.keys(DECK_CHIPS).map(k => ({ v: k, hint: `${DECK_CHIPS[k][0]}  ${DECK_CHIPS[k][1]}` })),
  corps: () => corpsByLevel().map(k => ({ v: k, hint: `${CORPS[k].name}  LV${CORPS[k].level || 1}` })),
  hackers: () => Object.keys(HACKERS).map(k => ({ v: k, hint: HACKERS[k].name || '' })),
  events: () => Object.keys(SECTOR_EVENTS).map(k => ({ v: k, hint: SECTOR_EVENTS[k].name })),
  anomalies: () => [{ v: 'none', hint: 'take them off' }, ...Object.keys(ANOMALIES).map(k => ({ v: k, hint: ANOMALIES[k].name }))],
  ads: () => Object.keys(ADS).map(k => ({ v: k, hint: '' })),
  scenes: () => Object.keys(QUEST_SCENES).map(k => ({ v: k, hint: '' })),
  feats: () => Object.keys(FEAT_BY_ID).map(k => ({ v: k, hint: FEAT_BY_ID[k].name || '' })),
  steps: () => [{ v: 'none', hint: 'no quest' }, ...QUEST_INFO.pops.steps.map(s => ({ v: s.key, hint: s.name }))],
  palettes: () => Object.keys(PALETTES).map(k => ({ v: k, hint: PALETTES[k].name })),
  commands: () => SHELL_CMDS.filter(shellKnows).map(c => ({ v: c.name, hint: '' })),
};
const fixed = (...vs) => () => vs.map(v => Array.isArray(v) ? { v: v[0], hint: v[1] } : { v, hint: '' });

// ---------- the commands ----------
// { name, args: [{ name, of, opt, any }], help, run(a), safe, costOf(a) }. of: a SHELL_OF key, a fixed() list, or 'n' (a number).
// any: a SHELL_OF key it also takes (give.mod lists yours, takes any). costOf: a cost read off the arguments (give.mod).
// run gets the arguments, checked; it returns a line to print (or nothing: "ok") and can throw an Error, which
// prints in red (and costs nothing). Commands mark the run as practice unless safe: true. Known: every command in dev mode
// (dev.start, ?dev=1, the editor); otherwise a chip's command (engine/deck.js), once ROOT is on your crew. A command can
// have a player version (.play, from engine/deck.js DECK_SHELL_PLAY) that runs in its place outside dev mode.
// A string in the list starts a group (the editor's shell tab, tools/editor/shell.js, lists them by group).
const shellGroups = list => { let g = ''; return list.filter(c => typeof c === 'string' ? (g = c, false) : (c.group = g, true)); };
const SHELL_CMDS = shellGroups([
  // ----- the run -----
  'the run',
  { name: 'int', args: [{ name: 'n', of: 'n' }], help: 'set INTEGRITY (max goes up to fit)', run: a => { const run = shellNeedRun(), n = Math.max(1, Math.round(a[0])); run.maxInt = Math.max(run.maxInt, n); run.integrity = n; return `INTEGRITY ${n}/${run.maxInt}`; } },
  { name: 'heal', help: 'INTEGRITY back to full', run: () => { const run = shellNeedRun(); run.integrity = run.maxInt; return `INTEGRITY ${run.integrity}`; } },
  { name: 'credits', alias: ['cr'], args: [{ name: 'n', of: 'n' }], help: 'set your credits', run: a => { shellNeedRun().credits = Math.max(0, Math.round(a[0])); return `${st.run.credits}cr`; } },
  { name: 'rep', args: [{ name: 'n', of: 'n' }], help: 'set REP (kept in the save)', run: a => { save.rep = Math.max(0, Math.round(a[0])); persist(); return `${save.rep} REP`; } },
  { name: 'mode.god', args: [{ name: 'on|off', of: fixed('on', 'off'), opt: true }], help: 'ICE does no damage', run: a => { st.god = shellFlip(st.god, a[0]); return 'god: ' + onOff(st.god); } },
  { name: 'mode.free', args: [{ name: 'on|off', of: fixed('on', 'off'), opt: true }], help: 'travel to any node on the map', run: a => { st.freeTravel = shellFlip(st.freeTravel, a[0]); st.mapSel = null; return 'free travel: ' + onOff(st.freeTravel); } },
  { name: 'mode.hold', args: [{ name: 'on|off', of: fixed('on', 'off'), opt: true }], help: 'the layer clocks stop', run: a => { st.editorHold = shellFlip(st.editorHold, a[0]); return 'clocks held: ' + onOff(st.editorHold); } },
  { name: 'show.real', args: [{ name: 'on|off', of: fixed('on', 'off'), opt: true }], help: 'show the real node', run: a => { st.debug = shellFlip(st.debug, a[0]); return 'show real node: ' + onOff(st.debug); } },
  { name: 'run.seed', args: [{ name: 'seed', of: 's' }], help: 'a practice run on a seed', run: a => { if (st.dev) toggleDev(); startRun(String(a[0]).toUpperCase(), true); } },
  { name: 'run.dev1', help: 'a practice run: every corp in level order', run: () => devTestRun('DEV1') },
  { name: 'run.all', args: [{ name: 'corp', of: 'corps' }], help: 'a practice run where every corp is this one', run: a => devTestRun(a[0].toUpperCase()) },
  { name: 'run.new', help: 'a fresh practice run, on the map', run: () => shellFreshRun() },
  { name: 'run.end', help: 'throw the run away, back to the title', safe: true, run: () => shellEndRun() },
  { name: 'run.die', help: 'flatline: the run ends as a death', run: () => { const run = shellNeedRun(); dieCodex(run); return endRun(false); } },   // (the codex counts it: engine/runend.js)
  // ----- corps and sectors -----
  'corps and sectors',
  { name: 'breach', args: [{ name: 'corp', of: 'corps' }, { name: 'tier', of: fixed('1', '2', '3'), opt: true }], help: 'breach a corp now (from the map)', run: a => { const n = shellCorpNode(a[0], +a[1] || 1); enterNode(n, true); } },
  { name: 'corp.jump', args: [{ name: 'corp', of: 'corps', opt: true }], help: "to a corp's boss: this corp's, the one picked on the map, or one you name", run: a => {
    const run = shellNeedRun();
    if (!shellIdle()) throw new Error('wait for the screen to settle');
    if (a[0]) { const n = shellCorpNode(a[0]); run.at = n.id; if (!run.visited.includes(n.id)) run.visited.push(n.id); startCorp(n, 99); return; }
    const inCorp = st.mode === 'play' && st.corp && st.corp.hasBoss && st.lv && !st.lv.boss;
    const sel = st.mode === 'map' && st.mapSel && run.map[st.mapSel];
    if (!inCorp && !(sel && (sel.type === 'corp' || sel.type === 'final'))) throw new Error('be in a corp, pick one on the map, or name one');
    jumpToBoss(inCorp ? null : sel);
  } },
  // A corp's intro screen, held up till you tap it (CONFIG.introHold; editor.js's corpintro scene holds it the same way).
  { name: 'corp.intro', args: [{ name: 'corp', of: 'corps' }], help: "breach a corp and hold its intro screen up (tap to go on)", run: async a => {
    await shellOnMap();
    const n = shellCorpNode(a[0]);
    CONFIG.introHold = 1e9;
    enterNode(n, true);
    for (let i = 0; i < 100 && !st.intro; i++) await wait(40);
    (async () => { while (st.intro) await wait(100); CONFIG.introHold = SHELL_INTRO_HOLD; })();
    return 'held. tap it to go on.';
  } },
  { name: 'corp.anomaly', args: [{ name: 'anomaly', of: 'anomalies' }], help: 'put an anomaly on the corps you can go to next', run: async a => {
    await shellOnMap();
    const run = st.run, key = a[0] === 'none' ? null : a[0];
    for (const id of availableNodes()) { const n = run.map[id]; if (n.type === 'corp' || n.type === 'final') { if (key) n.mod = key; else delete n.mod; } }
    if (key === 'thief') addFence(run.map, run.seed, run.sector);
  } },
  { name: 'sector', args: [{ name: 'n', of: 'n' }], help: 'climb to sector n (a fresh run if you are past it)', run: a => shellToSector(clamp(Math.round(a[0]), 1, 9), null) },
  { name: 'sector.event', args: [{ name: 'event', of: 'events' }], help: 'a fresh run, sector 2 with this event', run: a => shellToSector(2, a[0]) },
  { name: 'sector.boss', help: "into this sector's boss", run: async () => { await shellOnMap(); const run = st.run, n = Object.values(run.map).find(x => x.type === 'final' && x.sector === run.sector) || run.map[bossIdOf(run.sector)]; await enterNode(n, true); } },
  { name: 'sector.clear', help: 'clear this sector now', run: async () => { await shellOnMap(); const run = st.run, b = bossIdOf(run.sector); run.at = b; if (!run.visited.includes(b)) run.visited.push(b); await sectorClear(false); } },

  // ----- giving -----
  'giving',
  { name: 'give.mod', args: [{ name: 'mod', of: 'mods' }, { name: 'tier', of: 'n', opt: true }], help: 'put a mod in your row (or set its tier)', run: a => {
    const run = shellNeedRun(), k = a[0], top = tierCount(MODS[k]) - 1, t = clamp(a[1] == null ? 0 : Math.round(a[1]) - 1, 0, top);
    if (run.mods.includes(k)) { const was = run.modTier[k] || 0; run.modTier[k] = t; if (k === 'buffer') { run.maxInt += t - was; run.integrity = clamp(run.integrity + t - was, 1, run.maxInt); } }
    else if (!modRoom(k)) throw new Error('no free slot for it');
    else addMod(k, t);
    Sound.buy(); return `${MODS[k].name} tier ${t + 1}`;
  } },
  { name: 'take.mod', args: [{ name: 'mod', of: 'mods' }], help: 'take a mod away', run: a => { shellNeedRun(); if (!has(a[0])) throw new Error("you don't have it"); removeMod(a[0]); } },
  { name: 'give.gear', args: [{ name: 'gear', of: 'gear' }, { name: 'n', of: 'n', opt: true }], help: 'put gear on your belt', run: a => {
    shellNeedRun();
    const k = ITEMS[a[0]].fish ? fishKeepKey({ kind: 'fish', key: a[0], rarity: ITEMS[a[0]].rarity }) : a[0];
    let i = 0; const n = Math.max(1, Math.round(a[1] || 1));
    while (i < n && addItem(k, 0)) i++;
    if (!i) throw new Error('no room on the belt');
    Sound.buy(); return `${ITEMS[k].name} x${i}`;
  } },
  { name: 'gear.fill', help: 'one of every gear', run: () => { shellNeedRun(); for (const k of Object.keys(ITEMS)) if ((!ITEMS[k].fish || ITEMS[k].bag) && !ITEMS[k].chip) addItem(k, 0); Sound.buy(); } },
  { name: 'give.letters', args: [{ name: 'letters', of: 's', opt: true }], help: 'WORKBENCH letters (a mix if none)', safe: true, run: a => { const got = shellLetters(a[0] || undefined); if (!got) throw new Error('letters only: A-Z, 0, *'); Sound.buy(); return 'letters: ' + got; } },
  { name: 'kit', args: [{ name: 'kit', of: fixed(['tank', 'BUFFER + patches'], ['tracker', 'TRACER + KEYLOGGER'], ['crew', 'CALLs'], ['shop', '+500cr']) }], help: 'a kit: only adds', run: a => { const s = shellKit(a[0]); Sound.buy(); return s; } },
  { name: 'steal', help: 'your last mod goes to THE FENCE', run: () => {
    const run = shellNeedRun();
    if (!run.mods.length) throw new Error('no mods');
    const key = run.mods.pop();
    (run.fence = run.fence || []).push({ key, tier: (run.modTier || {})[key] || 0 });
    addFence(run.map, run.seed, run.sector);
    return `${MODS[key].name} is at THE FENCE`;
  } },

  // ----- progress and the save -----
  'progress and the save',
  { name: 'codex.all', help: 'everything seen, every corp breached once', safe: true, run: () => {
    for (const k of [...Object.keys(MODS), ...Object.keys(ITEMS), ...GLYPHS.map(gl => gl.key), ...CODEX_CORPS.map(c => 'corp_' + c), ...Object.keys(SECTOR_EVENTS).map(e => 'ev_' + e)]) save.seen[k] = true;
    for (const c of CODEX_CORPS) if (!corpStat(c).breached) corpStat(c).breached = 1;
    persist();
  } },
  { name: 'codex.forget', help: 'every corp back to 0 breaches', safe: true, run: () => { for (const c of CODEX_CORPS) corpStat(c).breached = 0; persist(); } },
  { name: 'legacy.reset', help: "THE BOARD's unlocks and REP back to 0", safe: true, run: () => { save.legacy = {}; save.rep = 0; persist(); } },
  { name: 'progress.wipe', args: [{ name: 'yes', of: fixed('yes') }], help: 'wipe all progression (type yes)', safe: true, run: a => { if (a[0] !== 'yes') throw new Error('type: progress.wipe yes'); const w = wipeProgress(); return `progression wiped. refunded ${w.refund} REP.`; } },
  { name: 'feat', args: [{ name: 'feat', of: 'feats' }], help: 'grant a feat', safe: true, run: a => { grantFeat(a[0]); } },
  { name: 'feat.reset', args: [{ name: 'feat', of: 'feats' }], help: 'take a feat back', safe: true, run: a => { ungrantFeat(a[0]); } },
  { name: 'feat.box', args: [{ name: 'feat', of: 'feats' }], help: "show a feat's box", safe: true, run: a => { FEAT_QUEUE.push({ feat: a[0] }); } },

  // ----- quests (engine/quests.js) -----
  'quests',
  { name: 'quest.open', help: 'open the DISC quest (a sector cleared, POPS on the crew)', safe: true, run: () => { save.stats = save.stats || {}; save.stats.sectors = Math.max(1, save.stats.sectors || 0); save.legacy = save.legacy || {}; save.legacy.crew_pops = Math.max(1, save.legacy.crew_pops || 0); persist(); } },
  { name: 'quest.step', args: [{ name: 'step', of: 'steps' }], help: "set SYSTEM FAILURE's step", safe: true, run: a => {
    save.quests = save.quests || {}; save.legacy = save.legacy || {};
    if (a[0] === 'none') delete save.quests.pops; else Object.assign(questOf('pops'), { step: a[0], seen: true, news: true });
    if (['raid', 'g0d', 'done'].includes(a[0])) save.legacy.crew_b0y = 1; else delete save.legacy.crew_b0y;   // (editor.js TEST.qstep)
    persist();
  } },
  { name: 'quest.disc', help: 'the DISC on your belt', run: () => { shellNeedRun(); if (!holdingDisc()) addItem('disc', 0); } },
  { name: 'quest.tag', help: 'the DOGTAG in your loot', run: () => { shellNeedRun(); if (!hasLoot('dogtag')) addItem('dogtag', 0); } },
  { name: 'quest.wins', args: [{ name: 'n', of: 'n' }], help: "d0g's count (0-10)", safe: true, run: a => { questOf('pops').d0g = clamp(Math.round(a[0]), 0, 10); persist(); } },
  { name: 'quest.scene', args: [{ name: 'scene', of: 'scenes' }], help: 'play a quest scene', safe: true, run: a => playScene(a[0]) },
  { name: 'quest.card', help: "the quest's card", safe: true, run: () => questCard('pops') },
  // ROOT's quest, PAPERWORK (engine/quests.js): jump to a step, hand yourself its letters, take ROOT off your crew
  { name: 'root.step', args: [{ name: 'step', of: fixed(...QUEST_INFO.root.steps.map(x => [x.key, x.name])) }], help: "set ROOT's quest step (PAPERWORK)", safe: true, run: a => {
    const q = questOf('root'); q.step = a[0]; q.news = true;
    save.legacy = save.legacy || {}; save.legacy.crew_root = a[0] === 'done' ? 1 : 0; persist();
    questCard('root'); return 'PAPERWORK: ' + a[0] + (a[0] === 'done' ? ' (ROOT on your crew)' : ''); } },
  { name: 'root.letters', help: "give yourself ROOT's letters (r o o t)", safe: true, run: () => {
    const l = benchSave().letters; l.r = Math.max(1, l.r || 0); l.o = Math.max(2, l.o || 0); l.t = Math.max(1, l.t || 0); persist(); rootCheck(); return 'r o o t in your bank.'; } },
  { name: 'root.reset', help: "ROOT's quest from the start: off your crew, no letters, no quest", safe: true, run: () => {
    if (save.quests) delete save.quests.root; if (save.legacy) save.legacy.crew_root = 0; const l = benchSave().letters; delete l.r; delete l.o; delete l.t; save.shellHi = false; persist();
    return "PAPERWORK reset. it starts when you open your deck or a bench (at USER)."; } },
  { name: 'root.phish', help: "PH1SH's spam ad, with a letter in it", safe: true, run: () => { phishShow('r', eaten => shellOut(eaten ? 'he ate it.' : 'you closed it.')); return 'close THE SHELL to see it.'; } },
  { name: 'quest.call', help: "POPS's CALL", safe: true, run: () => queueCall('pops', QUEST_LINES.found) },
  { name: 'seed.had3s', help: 'the HAD3S seed, as if you typed it', safe: true, run: async () => { shellEndRun(); st.seed = 'HAD3S'; startRun('HAD3S', false); await shellSettle(); } },
  { name: 'seed.h3av3n', help: 'the H3AV3N seed, as if you typed it', safe: true, run: async () => { g0dfStop(); st.g0d = null; st.g0dBar = null; shellEndRun(); st.seed = 'H3AV3N'; st.practice = !save.beatG0D; startRun('H3AV3N', st.practice); await shellSettle(); } },
  { name: 'corp.myconet', help: "HAD3S, straight to MYCONET's boss", run: () => shellHad3sBoss(0) },
  { name: 'corp.cerberus', help: "HAD3S, straight to CERBERUS's boss", run: () => shellHad3sBoss(1) },
  { name: 'b0y.omni', help: 'OMNI RAID: the OMNI boss, b0y called in', run: () => shellB0yOmni() },
  { name: 'rival.gear', help: "the rivals' gear on your belt", run: () => { const run = shellNeedRun(); for (const k of ['leash', 'bone', 'muzzle', 'honey']) run.items.push({ key: k, tier: 0, n: 1 }); } },
  { name: 'hacker', args: [{ name: 'hacker', of: 'hackers' }], help: 'bring a hacker into this layer', run: a => { if (!st.corp || !st.corp.hasBoss || !st.lv) throw new Error('get into a corp layer first'); hkSpawn(a[0], HACKERS[a[0]].side === 'bad' ? 'rival' : 'call'); } },
  { name: 'heaven', args: [{ name: 'where', of: fixed(['map', 'its sector map'], ['maze', 'the maze'], ['door', 'G0D next, not breached'], ['fight', 'G0D'], ['die', 'G0D dies'], ['fake', 'the fake win'], ['stand', 'the stand'], ['end', 'the collapse']), opt: true }], help: 'H3AV3N in a practice run', run: a => shellHeaven(a[0] || 'map') },

  // ----- G0D.exe (engine/g0dexe.js; its settings are kept in the save) -----
  'G0D.exe',
  { name: 'g0dexe', help: 'G0D.exe on your belt', run: () => { shellNeedRun(); if (!g0dxGive()) throw new Error('no room on the belt'); } },
  { name: 'g0dexe.speed', args: [{ name: 'x', of: () => G0DX_SPEEDS.map(v => ({ v: String(v), hint: '' })) }], help: 'how fast it plays', safe: true, run: a => { g0dxCfg().speed = +a[0]; persist(); } },
  { name: 'g0dexe.clicks', args: [{ name: 'n', of: () => G0DX_CLICKS.map(v => ({ v: String(v), hint: '' })) }], help: 'how many clicks it gets', safe: true, run: a => { g0dxCfg().clicks = +a[0]; persist(); } },
  { name: 'g0dexe.knows', args: [{ name: 'beaten', of: fixed('1', '2', '3', '4', '5') }], help: 'how well it knows the corps (times beaten)', safe: true, run: a => { g0dxCfg().beaten = +a[0]; persist(); } },
  { name: 'g0dexe.popups', help: 'popups: it clicks them / waits (flips)', safe: true, run: () => { const g = g0dxCfg(); g.popups = !g.popups; persist(); return 'popups: ' + (g.popups ? 'click' : 'wait'); } },
  { name: 'g0dexe.wins', help: 'its wins count / not (flips)', safe: true, run: () => { const g = g0dxCfg(); g.countWins = !g.countWins; persist(); return 'its wins: ' + (g.countWins ? 'count' : 'not'); } },
  { name: 'g0dexe.phish', help: 'phish: all of it / skip (flips)', safe: true, run: () => { const g = g0dxCfg(); g.phish = !g.phish; persist(); return 'phish: ' + (g.phish ? 'ALL OF IT' : 'skip'); } },
  { name: 'g0dexe.risky', help: 'risky: hand back / go on (flips)', safe: true, run: () => { const g = g0dxCfg(); g.handoff = !g.handoff; persist(); return 'risky: ' + (g.handoff ? 'hand back' : 'go on'); } },
  { name: 'g0dexe.build', help: 'workbench: shred + build / shred only (flips)', safe: true, run: () => { const g = g0dxCfg(); g.build = !g.build; persist(); return 'workbench: ' + (g.build ? 'shred + build' : 'shred only'); } },
  { name: 'g0dexe.log', help: "its decision log, this run", safe: true, run: () => { const g = st.run && st.run.g0dx; if (!g || !g.log || !g.log.length) return 'nothing in the log'; return g.log.slice(-20).join('\n'); } },

  // ----- SNEAKERNET (dist/sneakernet/; the game's side: engine/snk_host.js, engine/forty.js, engine/snk_nodes.js) -----
  // Its own run's cheats go through SNK.dev (sneakernet.js), and make that run count for nothing (no feats, no stats).
  'sneakernet',
  { name: 'snk', args: [{ name: 'seed', of: 's', opt: true }], help: 'a SNEAKERNET run: a seed (TRAINING, BBS: the set ones), or a new one', safe: true, run: a => {
    if (st.snk) snkQuiet(); shellClose(); if (st.dev) toggleDev(); snkOpen(!a[0] || a[0] === 'new' ? undefined : String(a[0]).toUpperCase()); } },
  { name: 'snk.drum', help: 'THE DRUM, its skill tree', safe: true, run: () => { if (st.snk) snkQuiet(); shellClose(); snkTree(); } },
  { name: 'snk.leave', help: 'leave SNEAKERNET partway (as its menu LEAVE: its job goes on)', safe: true, run: () => { if (!st.snk) throw new Error('SNEAKERNET is not open'); shellClose(); SNK.stop(); } },
  { name: 'snk.all', args: [{ name: 'on|off', of: fixed('on', 'off'), opt: true }], help: 'every corp has SNEAK (not sector bosses), for testing: the map you are on too', safe: true, run: a => { save.snkAll = shellFlip(!!save.snkAll, a[0]); persist(); return 'SNEAK on every corp: ' + onOff(save.snkAll); } },
  { name: 'snk.open', args: [{ name: 'on|off', of: fixed('on', 'off'), opt: true }], help: 'SNEAKERNET unlocked: ways in on new maps, THE DECK slot, its feats', safe: true, run: a => { save.snkOpen = shellFlip(!!save.snkOpen, a[0]); persist(); return 'SNEAKERNET: ' + onOff(save.snkOpen); } },
  { name: 'snk.mark', help: 'a way in (▼ SNEAK) beside the corps you can go to next', run: async () => {
    await shellOnMap(); const run = st.run; let n = 0;
    for (const id of availableNodes()) { const x = run.map[id]; if (x.type === 'corp' && !x.bbs) { x.snk = true; n++; } }
    if (!n) throw new Error('no corp next on the map'); return n + ' marked.'; } },
  { name: 'snk.tree', args: [{ name: 'all|none', of: fixed(['all', 'every skill'], ['none', 'no skills']) }], help: 'THE DRUM: own every skill, or none (no REP)', safe: true, run: a => {
    save.snk = save.snk || {}; save.snk.owned = a[0] === 'all' ? [].concat(...SNK.TREES.map(t => [t.root, ...t.L, ...t.R, t.cap])) : []; persist(); return snkOwned() + '/' + snkNodeCount() + ' owned'; } },
  { name: 'snk.help', help: 'its help opens on its own again (the next run)', safe: true, run: () => { if (save.snk) { delete save.snk.help; persist(); } } },
  { name: 'dialup.step', args: [{ name: 'step', of: fixed(['none', 'no quest'], ...QUEST_INFO.dialup.steps.map(x => [x.key, x.name])) }], help: "NEW USER: set DIALUP's quest step", safe: true, run: a => {
    save.quests = save.quests || {}; save.legacy = save.legacy || {};
    if (a[0] === 'none') delete save.quests.dialup; else Object.assign(questOf('dialup'), { step: a[0], news: true });
    save.legacy.crew_dialup = 1; persist();   // (as the dev menu's [40 dollars])
    return 'NEW USER: ' + a[0] + (a[0] === 'register' ? ' (THE BBS on the next map)' : ''); } },
  // in a SNEAKERNET run (SNK.dev)
  { name: 'snk.reveal', args: [{ name: 'on|off', of: fixed('on', 'off'), opt: true }], help: 'SNEAKERNET: see the whole floor', run: a => snkDev().reveal(a[0] == null ? null : a[0] === 'on') },
  { name: 'snk.floor', args: [{ name: 'n|roof', of: fixed('1', '2', '3', '4', 'roof') }], help: 'SNEAKERNET: to a floor', run: a => snkDev().floor(a[0]) },
  { name: 'snk.payload', help: 'SNEAKERNET: take the payload (the ALARM starts)', run: () => snkDev().payload() },
  { name: 'snk.win', help: 'SNEAKERNET: out the door with the payload', run: () => { const r = snkDev().win(); shellClose(); return r; } },
  { name: 'snk.int', args: [{ name: 'n', of: 'n' }], help: 'SNEAKERNET: set INT', run: a => snkDev().int(a[0]) },
  { name: 'snk.calm', help: 'SNEAKERNET: the ALERT meter empty, no chase, no backup', run: () => snkDev().calm() },
  { name: 'snk.clock', help: 'SNEAKERNET: the clock stops / runs (flips)', run: () => snkDev().clock() },
  { name: 'snk.gear', args: [{ name: 'tool', of: () => (typeof SNK !== 'undefined' && SNK.dev ? SNK.dev.tools() : []).map(([v, hint]) => ({ v, hint })) }, { name: 'n', of: 'n', opt: true }], help: 'SNEAKERNET: a tool in your tray', run: a => snkDev().gear(a[0], a[1]) },

  // ----- screens and effects -----
  'screens and effects',
  { name: 'show', args: [{ name: 'screen', of: fixed(['title', 'ends the run'], ['help', 'ends the run'], ['codex', 'ends the run'], ['settings', 'ends the run'], ['board', 'ends the run'], ['profile', 'ends the run'], ['pier', 'on the map'], ['bench', 'on the map'], ['shop', 'a market, on the map'], ['uplink', 'clears the sector']) }], help: 'go to a screen', safe: true, run: async a => {
    const s = a[0];
    if (s === 'pier') { await shellOnMap(); st.run.practice = true; st.run.credits = Math.max(st.run.credits, 100); return swapTo(() => openPier({ id: 'dev-pier', sector: st.run.sector, type: 'pier' })); }
    if (s === 'bench') return shellBench();
    if (s === 'shop') { await shellOnMap(); st.run.practice = true; const id = Object.keys(st.run.map).find(k => st.run.map[k].type === 'shop'); return swapTo(() => openShop(id ? st.run.map[id] : { id: 'dev-shop' })); }
    if (s === 'uplink') { await shellOnMap(); st.run.practice = true; const run = st.run, b = bossIdOf(run.sector); run.at = b; if (!run.visited.includes(b)) run.visited.push(b); await sectorClear(false); await shellSettle(); return swapTo(openUplink); }
    shellEndRun();
    ({ title: () => {}, help: openHelp, codex: openCodex, settings: openSettings, board: () => openBoard(), profile: openProfile })[s]();
  } },
  { name: 'show.ad', args: [{ name: 'ad', of: 'ads', opt: true }], help: 'put an ad up (a random one if none)', safe: true, run: a => { if (st.ad) closeAd(); showAd(a[0] || pickR(Object.keys(ADS), Math.random)); } },
  { name: 'show.intro', args: [{ name: 'which', of: fixed(['first', 'the first boot'], ['short', 'the short one']) }], help: 'the boot / login intro', safe: true, run: a => { save.bootSeen = a[0] !== 'first'; persist(); if (st.dev) toggleDev(); startIntro(); } },
  { name: 'fx.mold', args: [{ name: 'level', of: fixed(['off', ''], ['0.3', ''], ['0.7', ''], ['1', '']) }], help: 'how much mold the transitions carry (0-1, off)', safe: true, run: a => { st.moldDev = shellLevel(a[0]); } },
  { name: 'fx.eyes', args: [{ name: 'level', of: fixed(['off', ''], ['0.3', ''], ['0.7', ''], ['1', '']) }], help: "how much of G0D's eyes the transitions carry (0-1, off)", safe: true, run: a => { st.eyesDev = shellLevel(a[0]); } },
  { name: 'fx.eyewipe', help: "a transition with G0D's eyes", safe: true, run: async () => { const was = st.eyesDev; st.eyesDev = was != null ? was : 1; await wipeOut(0); wipeIn(); st.eyesDev = was; } },
  { name: 'fx.moldwipe', help: 'a transition with the mold', safe: true, run: async () => { const was = st.moldDev; st.moldDev = was != null ? was : 0.7; await wipeOut(0); wipeIn(); st.moldDev = was; } },
  { name: 'fx.card', args: [{ name: 'hacker', of: 'hackers' }], help: "a hacker's card", safe: true, run: a => { st.hkCard = { id: a[0], side: HACKERS[a[0]].side, t0: performance.now() - 500 }; } },
  { name: 'fx.death', args: [{ name: 'hacker', of: 'hackers' }], help: "a hacker's death screen (8 seconds)", safe: true, run: a => {
    st.hideAll = true; st.hkDeath = { id: a[0], side: HACKERS[a[0]].side, text: hkLine({ id: a[0] }, 'kill'), t0: performance.now() };
    setTimeout(() => { if (st.hkDeath) { st.hkDeath = null; st.hideAll = false; } }, 8000);
  } },
  { name: 'palette', args: [{ name: 'palette', of: 'palettes', opt: true }], help: 'your palette (the next one if none)', safe: true, run: a => { if (a[0]) { save.palette = a[0]; refreshPalette(); persist(); } else cyclePalette(); return PALETTES[save.palette].name; } },
  { name: 'music', args: [{ name: 'on|off', of: fixed('on', 'off'), opt: true }], help: 'music on / off', safe: true, run: a => { save.musicOn = shellFlip(save.musicOn, a[0]); persist(); Sound.init(); Sound.levels(); return 'music: ' + onOff(save.musicOn); } },
  { name: 'sfx', args: [{ name: 'on|off', of: fixed('on', 'off'), opt: true }], help: 'sound effects on / off', safe: true, run: a => { save.muted = !shellFlip(!save.muted, a[0]); persist(); Sound.init(); Sound.levels(); return 'sfx: ' + onOff(!save.muted); } },
  { name: 'stats.tester', help: 'stats: real / dev data (flips)', safe: true, run: () => lbToggleTester() },
  { name: 'title.pulse', help: "the title's pulse style (next one)", safe: true, run: () => { st.pulseStyle = PULSE_STYLES[(PULSE_STYLES.indexOf(st.pulseStyle || 'color') + 1) % PULSE_STYLES.length]; return st.pulseStyle; } },

  // ----- the shell itself (always known) -----
  'the shell itself',
  { name: 'help', args: [{ name: 'command', of: 'commands', opt: true }], help: 'what you know, or one command', always: true, safe: true, run: a => shellHelp(a[0]) },
  { name: 'clear', help: 'clear the shell', always: true, safe: true, run: () => { SHELL.log = []; } },
  { name: 'history', help: 'what you ran this session', always: true, safe: true, run: () => SHELL.hist.length ? SHELL.hist.slice(-20).join('\n') : 'nothing yet' },
  { name: 'exit', help: 'close the shell', always: true, safe: true, run: () => { shellClose(); } },
  { name: 'menu', help: 'the old dev menu', safe: true, run: () => { shellClose(); if (!st.dev) toggleDev(); } },
  // ----- your deck: commands a chip teaches (engine/deck.js DECK_SHELL_CMDS) -----
  'your deck',
  ...DECK_SHELL_CMDS,
  // testing the deck (engine/deck.js DECK_TEST: the editor's TESTING tab does the same)
  { name: 'give.chip', args: [{ name: 'chip', of: 'chips' }], help: 'a chip on your belt (cash out to keep it)', run: a => { const s = DECK_TEST.belt(a[0]); Sound.buy(); return s; } },
  { name: 'deck.chips', args: [{ name: 'all|reset|none', of: fixed(['all', 'every chip'], ['reset', 'the STOCK CELL and STITCH'], ['none', 'no deck: POPS calls again']) }], help: 'your deck: every chip, the starting two, or no deck', safe: true,
    run: a => a[0] === 'all' ? DECK_TEST.all() : a[0] === 'reset' ? DECK_TEST.reset() : DECK_TEST.remove() },
  { name: 'deck.add', args: [{ name: 'chip', of: 'chips' }], help: 'a chip straight into your deck', safe: true, run: a => DECK_TEST.add(a[0]) },
  { name: 'deck.mk', args: [{ name: '2|3|4', of: fixed(['2', 'mk II'], ['3', 'mk III'], ['4', 'mk IV: the FUSE']) }], help: "your deck's mk (THE BOARD's posts)", safe: true, run: a => DECK_TEST.mk(a[0]) },
  { name: 'deck.run', help: "the deck's slotted, powered chips onto this run now", run: () => DECK_TEST.run() },
  { name: 'deck.drops', args: [{ name: 'on|off', of: fixed('on', 'off'), opt: true }], help: 'every DATA CACHE and PIER gear catch drops a chip', run: a => DECK_TEST.drops(a[0] == null ? null : a[0] === 'on') },
  { name: 'deck.open', help: 'your deck (the dev one if you have none)', safe: true, run: () => { shellClose(); openDeck(); } },
  { name: 'deck.pops', help: "POPS's deck training again (the first time you open your deck)", safe: true, run: () => { if (save.deck) save.deck.popsSeen = save.deck.dropSeen = false; shellClose(); openDeck(); } },   // (dropSeen: his line on your next chip drop too, engine/deck.js deckFirstDrop)
  { name: 'deck.dialup', help: "DIALUP's SNEAKERNET tour again (the first time you open your deck with it unlocked)", safe: true, run: () => { if (save.deck) save.deck.snkSeen = false; save.snkOpen = true; shellClose(); openDeck(); } },
  { name: 'deck.intro', help: "POPS's call about the deck", safe: true, run: () => DECK_TEST.intro() },
  { name: 'deck.upshow', help: "the mk upgrade's fanfare (on your open deck)", safe: true, run: () => { shellClose(); return DECK_TEST.upshow(); } },
]);
const SHELL_BY = Object.fromEntries(SHELL_CMDS.map(c => [c.name, c]));
// The player versions of dev commands (engine/deck.js DECK_SHELL_PLAY): out of dev mode, a command runs its .play.
for (const [name, p] of Object.entries(DECK_SHELL_PLAY)) if (SHELL_BY[name]) SHELL_BY[name].play = p;
const shellVer = c => c && c.play && !shellDev() ? Object.assign({}, c, c.play) : c;
for (const c of SHELL_CMDS) for (const al of c.alias || []) SHELL_BY[al] = c;

// What you know. Step 1: everything in dev mode, nothing otherwise (the shell's own commands always work,
// but they don't autocomplete till you know something).
const shellDev = () => !!(st.devAccess || EDITOR);
// THE SHELL is ROOT's (Greg, 2026-11-20): a chip's command works once ROOT is on your crew (ROOT's quest, PAPERWORK:
// engine/quests.js). Before that the shell only says "paperwork pending." Dev access knows everything.
const shellRooted = () => typeof rootOn === 'function' && rootOn();
const shellChip = c => c.chip || (c.play && c.play.chip);
const shellKnows = c => !!c && (shellDev() || (!!shellChip(c) && chipOn(shellChip(c)) && shellRooted()));   // (a chip in your deck teaches its command: engine/deck.js)
// What a command costs from THE SHELL's charges (engine/deck.js "THE SHELL's charges"): its cost; nothing in dev mode.
const shellCost = c => shellDev() ? 0 : c.cost || 0;
const shellUsage = c => [c.name, ...(c.args || []).map(x => x.opt ? `[${x.name}]` : `<${x.name}>`)].join(' ');
function shellHelp(name) {
  if (name) { const c = shellVer(SHELL_BY[name]); if (!c || !(shellKnows(c) || c.always)) throw new Error(`not a command: ${name}`); return `${shellUsage(c)}\n  ${c.help}`; }
  // what you know (with its cost in charges), then the free ones (Greg, 2026-11-20: free, no chip, not hacked)
  const known = SHELL_CMDS.filter(shellKnows).map(shellVer), free = 'free: ' + SHELL_CMDS.filter(c => c.always).map(c => c.name).join(' ');
  if (!known.length) return 'no commands known.\n' + free;
  return known.map(c => (shellUsage(c) + (shellCost(c) ? ' ·' + shellCost(c) : '')).padEnd(28) + ' ' + c.help).join('\n') + (shellDev() ? '' : '\n' + free);
}

// ---------- reading what you typed ----------
const norm = s => String(s).toLowerCase().replace(/[\s._-]/g, '');
// The command a line starts with: its name, or without the dot (givemod), or split by a space (give mod).
function shellParse(line) {
  const words = line.trim().split(/\s+/).filter(Boolean);
  if (!words.length) return null;
  const find0 = w => SHELL_BY[w.toLowerCase()] || SHELL_CMDS.find(c => norm(c.name) === norm(w));
  // god with an o works for the g0d commands (Greg, 2026-11-21: godexe = g0dexe). Only when the word isn't a command as
  // typed, so mode.god stays mode.god.
  const find = w => find0(w) || (/god/i.test(w) ? find0(w.replace(/god/gi, 'g0d')) : null);
  let cmd = find(words[0]), used = 1;
  if (words.length > 1) { const two = find(words[0] + words[1]); if (two && two !== cmd) { cmd = two; used = 2; } }   // (show ad = show.ad, not show <ad>; cd .. is cd with ..)
  return { cmd: shellVer(cmd), word: words[0], args: words.slice(used) };
}
const shellItems = of => typeof of === 'function' ? of() : SHELL_OF[of] ? SHELL_OF[of]() : null;
// An argument as typed: a number, a free word, or one from its list (by its code or its name).
function shellArg(spec, raw) {
  if (spec.of === 'n') { const n = Number(raw); if (!isFinite(n)) throw new Error(`${spec.name}: a number`); return n; }
  const items = shellItems(spec.of);
  if (!items) return raw;
  const lo = raw.toLowerCase(), is = x => x.v.toLowerCase() === lo, named = x => x.hint && norm(x.hint) === norm(raw);
  const hit = items.find(is) || items.find(named) || (spec.any && (shellItems(spec.any).find(is) || shellItems(spec.any).find(named)));   // (any: it lists some but takes all, and the command says why not)
  if (!hit) throw new Error(`no ${spec.name} called ${raw}`);
  return hit.v;
}

// ---------- the shell ----------
const SHELL = { el: null, log: [], hist: [], histAt: -1, list: [], sel: -1, moved: false, hideList: false, busy: false };
const shellTouch = () => { try { return matchMedia('(pointer: coarse)').matches; } catch (e) { return false; } };

// Output: a line (or several) with a class: out (white), cmd (what you typed), err (red), dim.
function shellOut(text, cls = 'out') {
  for (const s of String(text).split('\n')) SHELL.log.push({ s, cls });
  if (SHELL.log.length > 200) SHELL.log.splice(0, SHELL.log.length - 200);
  shellDraw();
}

async function shellRun(line) {
  line = line.trim();
  if (!line) return;
  if (SHELL.hist[SHELL.hist.length - 1] !== line) SHELL.hist.push(line);   // history: this session only (Greg, 2026-11-11)
  SHELL.histAt = -1;
  shellOut(line, 'cmd');
  const p = shellParse(line), c = p && p.cmd;
  if (line === 'dev.start') {   // dev mode (Greg, 2026-11-20): autocompleted only with DEVELOPER (THE BOARD's post, key 'backdoor': shellSuggest). Every command, no charges; the run is practice
    st.devAccess = true; if (st.run && !st.run.ended) st.run.practice = true;
    if (SHELL.el) shellRefresh(); return shellOut('dev mode: every command, no charges. this run is practice now.', 'dim');
  }
  // dev.stop (Greg, 2026-11-21): out of dev mode, and the run counts again (it goes back to what it started as: a run
  // that began as practice stays practice). The cheats that are switches go off with it. Also never autocompleted.
  // G0D.exe still makes a run practice when you use it (engine/g0dexe.js).
  if (line === 'dev.stop') {
    st.devAccess = false; st.dev = false; st.god = false; st.freeTravel = false; st.debug = false;
    const run = st.run && !st.run.ended ? st.run : null;
    if (run) { run.practice = !!run.startPractice; st.practice = run.practice; }
    if (SHELL.el) shellRefresh();
    return shellOut(EDITOR ? 'dev mode off. (the editor keeps every command.)' : run && !run.practice ? 'dev mode off. this run counts again.' : 'dev mode off.', 'dim');
  }
  if (!c || !(shellKnows(c) || c.always)) return shellOut(`unknown command: ${p ? p.word : line}`, 'err');
  try {
    const args = c.args || [];
    if (p.args.length > args.length && args.length && args[args.length - 1].of === 's') p.args = [...p.args.slice(0, args.length - 1), p.args.slice(args.length - 1).join(' ')];
    const need = args.filter(x => !x.opt).length;
    if (p.args.length < need) throw new Error('usage: ' + shellUsage(c));
    const vals = args.map((spec, i) => p.args[i] == null ? null : shellArg(spec, p.args[i]));
    if (!c.safe && st.run && !st.run.ended) st.run.practice = true;   // a cheat: the run doesn't count (dev.js cheat())
    const cost = c.costOf && !shellDev() ? c.costOf(vals) : shellCost(c), have = st.run ? st.run.charges || 0 : 0;
    if (cost && have < cost) throw new Error(`not enough charges: ${c.name} costs ${cost}, you have ${have}.`);
    SHELL.busy = true; shellDraw();
    let r = await c.run(vals);
    const free = !!(r && typeof r === 'object' && r.free); if (r && typeof r === 'object') r = r.out;   // ({ out, free }: give.mod's list costs nothing)
    if (cost && st.run && !free) st.run.charges = Math.max(0, (st.run.charges || 0) - cost);   // (spent once it worked)
    if (!shellDev() && !free && shellChip(c) && DECK_CHIPS[shellChip(c)] && DECK_CHIPS[shellChip(c)][1] === 'sudo') tally('sudoRuns');   // SUDO (engine/feats.js)
    if (st.shell) shellOut(typeof r === 'string' ? r : 'ok', typeof r === 'string' ? 'out' : 'dim');
  } catch (err) {
    shellOut(String((err && err.message) || err), 'err');
    Sound.deny();
  } finally { SHELL.busy = false; shellDraw(); }
}

// The list under what you're typing: commands, then (once a command is typed) its arguments.
// dev.start / dev.stop: they always work if you know them; DEVELOPER (THE BOARD, SYSOP; was BACKDOOR) puts them in the list (Greg, 2026-11-22)
const SHELL_DEV = [{ name: 'dev.start', help: 'dev mode: every command, no charges. the run turns practice.' }, { name: 'dev.stop', help: 'out of dev mode: the run counts again.' }];
function shellSuggest() {
  const inp = SHELL.input, text = inp.value.slice(0, inp.selectionStart == null ? inp.value.length : inp.selectionStart);
  const known = SHELL_CMDS.filter(shellKnows).map(shellVer).concat(legacyLv('backdoor') > 0 ? SHELL_DEV : []);
  if (!known.length) return text.trim() || shellTouch() ? [{ none: 'no commands known' }] : [];
  const parts = text.replace(/^\s+/, '').split(/\s+/), last = parts[parts.length - 1];
  const p = parts.length > 1 ? shellParse(parts.slice(0, -1).join(' ')) : null, c = p && p.cmd;
  if (!c) {   // still typing the command (give, give mod, give.m)
    if (!text.trim() && !shellTouch()) return [];
    const q = norm(text);
    const start = known.filter(c => norm(c.name).startsWith(q) || (c.alias || []).some(al => al.startsWith(q)));
    const any = known.filter(c => !start.includes(c) && norm(c.name).includes(q));
    return [...start, ...any].map(c => ({ v: c.name, cmd: c, hint: c.help, sig: shellUsage(c).slice(c.name.length) }));
  }
  if (!shellKnows(c)) return [];
  const spec = (c.args || [])[p.args.length];
  if (!spec) return [];
  const items = shellItems(spec.of);
  if (!items) return [{ none: `<${spec.name}>` }];
  const q = last.toLowerCase(), qn = norm(last);
  const start = items.filter(x => x.v.toLowerCase().startsWith(q) || (x.hint && norm(x.hint).startsWith(qn)));
  const any = items.filter(x => !start.includes(x) && (x.v.toLowerCase().includes(q) || (x.hint && norm(x.hint).includes(qn))));
  return [...start, ...any].map(x => Object.assign({ arg: true }, x));
}

// Put the picked item in place of the word being typed.
function shellAccept(item) {
  if (!item || item.none) return false;
  const inp = SHELL.input, at = inp.selectionStart == null ? inp.value.length : inp.selectionStart;
  const before = inp.value.slice(0, at), after = inp.value.slice(at);
  const head = item.arg ? before.replace(/\S*$/, '') : before.match(/^\s*/)[0];   // a command replaces all of it
  let fill = item.v;
  // a space after it when there's more to type (a command with arguments, or an argument before others)
  const p = shellParse(head + fill), c = p && p.cmd;
  const more = c && (c.args || []).length > (item.arg ? p.args.length : 0);
  if (more) fill += ' ';
  inp.value = head + fill + (item.arg ? after.replace(/^\S*/, '') : '');
  const pos = (head + fill).length;
  try { inp.setSelectionRange(pos, pos); } catch (e) { /* not focused */ }
  SHELL.moved = false; SHELL.hideList = false;
  shellRefresh();
  return true;
}
// Ready to run: a known command with every argument it needs.
function shellComplete(line) {
  const p = shellParse(line), c = p && p.cmd;
  return !!(c && (shellKnows(c) || c.always) && p.args.length >= (c.args || []).filter(x => !x.opt).length);
}

function shellRefresh() {
  SHELL.list = SHELL.hideList ? [] : shellSuggest();
  SHELL.sel = SHELL.list.length && !SHELL.list[0].none ? clamp(SHELL.sel, 0, SHELL.list.length - 1) : -1;
  if (!SHELL.moved) SHELL.sel = SHELL.list.length && !SHELL.list[0].none ? 0 : -1;
  shellDraw();
}

function shellKey(e) {
  const k = e.key;
  e.stopPropagation();   // the game never sees the shell's keys
  if (k === '`' || k === '~') { e.preventDefault(); shellClose(); if (shellMenuKey(e)) shellMenu(); return; }   // (` closes; ~ / Ctrl + `: the old dev menu)
  const listOn = SHELL.list.length && SHELL.sel >= 0;
  if (k === 'ArrowDown' || k === 'ArrowUp') {
    e.preventDefault();
    const d = k === 'ArrowDown' ? 1 : -1;
    if (listOn && (SHELL.input.value.trim() || SHELL.moved)) { SHELL.sel = (SHELL.sel + d + SHELL.list.length) % SHELL.list.length; SHELL.moved = true; return shellDraw(); }
    if (!SHELL.hist.length) return;   // history, on an empty line (or walking it already)
    SHELL.histAt = SHELL.histAt < 0 ? (d < 0 ? SHELL.hist.length - 1 : -1) : SHELL.histAt + d;
    if (SHELL.histAt >= SHELL.hist.length) SHELL.histAt = -1;
    SHELL.histAt = Math.max(-1, SHELL.histAt);
    SHELL.input.value = SHELL.histAt < 0 ? '' : SHELL.hist[SHELL.histAt];
    SHELL.hideList = true; SHELL.moved = false; shellRefresh();
    return;
  }
  if (k === 'Tab') { e.preventDefault(); if (listOn) shellAccept(SHELL.list[SHELL.sel]); return; }
  if (k === 'Enter') {
    e.preventDefault();
    if (SHELL.busy) return;
    // A word typed part way fills in from the list first (hea<Enter> = heal, give.mod trac<Enter> = tracer), and so
    // does one you picked with the arrows. Then it runs if that's all it needs; if not, you go on typing.
    if (listOn) {
      const it = SHELL.list[SHELL.sel], inp = SHELL.input, before = inp.value.slice(0, inp.selectionStart == null ? inp.value.length : inp.selectionStart);
      const cur = it.arg ? before.split(/\s+/).pop() : before;
      if ((cur.trim() && norm(cur) !== norm(it.v)) || SHELL.moved) { shellAccept(it); if (!shellComplete(inp.value)) return; }
    }
    const line = SHELL.input.value;
    SHELL.input.value = ''; SHELL.hideList = false; SHELL.moved = false; shellRefresh();
    shellRun(line);
    return;
  }
  if (k === 'Escape') {
    e.preventDefault();
    if (SHELL.list.length && !SHELL.hideList && SHELL.input.value) { SHELL.hideList = true; return shellRefresh(); }
    return shellClose();
  }
}

// ---------- drawing (HTML) ----------
// Its own colours (Greg, 2026-11-11: a black field, white text, a generic shell; some colour on commands and objects).
// The prompt (Greg, 2026-11-12: like a root shell). The typed lines in the log start with it too.
const SHELL_PS = 'root@neon:~$';
const SHELL_CSS = `
#shell { position: fixed; left: 0; right: 0; bottom: 0; z-index: 50; background: #000; color: #e8e8e8;
  font: 14px/1.35 ${FONT}; border-top: 1px solid #333; display: flex; flex-direction: column;
  padding: 6px 10px calc(6px + env(safe-area-inset-bottom)); box-sizing: border-box; user-select: text; -webkit-user-select: text; }
#shell[hidden] { display: none !important; }
#shell .t-log { overflow-y: auto; white-space: pre-wrap; word-break: break-word; min-height: 1.35em; flex: 1 1 auto; }
#shell .t-list { overflow-y: auto; flex: 0 0 auto; border-top: 1px solid #222; border-bottom: 1px solid #222; margin: 4px 0; }
#shell .t-list:empty { display: none; }
/* (the list never shrinks: the log gives up the room, so a short list isn't half under the typing line: Greg 2026-11-21) */
#shell, #shell * { scrollbar-width: thin; scrollbar-color: #333 #000; }
#shell ::-webkit-scrollbar { width: 8px; height: 8px; background: #000; }
#shell ::-webkit-scrollbar-thumb { background: #333; border-radius: 4px; }
#shell ::-webkit-scrollbar-thumb:hover { background: #555; }
#shell ::-webkit-scrollbar-corner { background: #000; }
#shell .t-row { padding: 2px 4px; cursor: pointer; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
#shell .t-row.sel { background: #1d2a33; }
#shell .t-row.none { color: #777; cursor: default; }
#shell .t-line { display: flex; align-items: center; gap: 6px; }
#shell .t-ps { color: #7fd4ff; }
#shell input { flex: 1; min-width: 0; background: transparent; border: 0; outline: 0; color: #fff; caret-color: #7fd4ff;
  font: 16px ${FONT}; padding: 4px 0; }
#shell button { background: #111; color: #ccc; border: 1px solid #333; font: 13px ${FONT}; padding: 4px 8px; border-radius: 3px; cursor: pointer; }
#shell button:active { background: #222; }
#shell .c { color: #7fd4ff; } #shell .a { color: #ffd479; } #shell .d { color: #808080; } #shell .e { color: #ff6b6b; } #shell .o { color: #e8e8e8; }
#shell b { color: #fff; font-weight: 700; }
#shell .t-ch { position: absolute; top: 6px; right: 10px; color: #ffd479; pointer-events: none; background: #000; padding-left: 6px; }
#shell .t-ch:empty { display: none; }
`;
function shellBuild() {
  if (SHELL.el) return;
  const css = document.createElement('style'); css.textContent = SHELL_CSS; document.head.appendChild(css);
  const el = document.createElement('div'); el.id = 'shell'; el.hidden = true;
  el.innerHTML = '<div class="t-ch"></div><div class="t-log"></div><div class="t-list"></div><div class="t-line"><span class="t-ps">' + SHELL_PS + '</span>' +
    '<input type="text" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="go" aria-label="shell">' +
    '<button type="button" data-k="run">run</button><button type="button" data-k="x">x</button></div>';
  document.body.appendChild(el);
  SHELL.el = el; SHELL.logEl = el.querySelector('.t-log'); SHELL.listEl = el.querySelector('.t-list'); SHELL.input = el.querySelector('input'); SHELL.chEl = el.querySelector('.t-ch');
  SHELL.input.addEventListener('keydown', shellKey);
  SHELL.input.addEventListener('input', () => { SHELL.hideList = false; SHELL.moved = false; SHELL.histAt = -1; shellRefresh(); });
  SHELL.input.addEventListener('click', () => shellRefresh());
  // taps on the list and buttons don't take the focus away (the phone's keyboard stays as it is)
  el.addEventListener('pointerdown', e => { if (e.target !== SHELL.input && e.target.closest('.t-row, button')) e.preventDefault(); });
  SHELL.listEl.addEventListener('click', e => { const r = e.target.closest('.t-row'); if (r && !r.classList.contains('none')) shellAccept(SHELL.list[+r.dataset.i]); });
  el.querySelector('[data-k=run]').addEventListener('click', () => shellKey({ key: 'Enter', preventDefault() {}, stopPropagation() {} }));
  el.querySelector('[data-k=x]').addEventListener('click', shellClose);
  el.addEventListener('keydown', e => e.stopPropagation());
  el.addEventListener('wheel', e => e.stopPropagation());
  // Sit above a phone's keyboard: the visual viewport is what's left of the screen.
  const vv = window.visualViewport;
  const fit = () => {
    if (!vv) return;
    el.style.bottom = Math.max(0, window.innerHeight - vv.height - vv.offsetTop) + 'px';
    el.style.maxHeight = Math.round(vv.height * 0.7) + 'px';
  };
  if (vv) { vv.addEventListener('resize', fit); vv.addEventListener('scroll', fit); }
  else el.style.maxHeight = '70vh';
  fit(); shellFitWidth();
}
// As wide as the game, over its column (Greg, 2026-11-12: a wide screen had it running edge to edge). Called by
// engine/screen.js computeLayout whenever the layout changes. A phone's game is the whole width anyway.
function shellFitWidth() {
  if (!SHELL.el || !L) return;
  const w = Math.round(L.wc * L.cw);
  SHELL.el.style.left = L.ox + 'px';
  SHELL.el.style.width = w + 'px';
  SHELL.el.style.right = 'auto';
}

const span = (cls, text) => { const s = document.createElement('span'); s.className = cls; s.textContent = text; return s; };
// A typed line, coloured: the command, then its arguments.
function shellLineEl(text) {
  const f = document.createDocumentFragment(), p = shellParse(text);
  f.appendChild(span('d', SHELL_PS + ' '));
  if (!p || !p.cmd) { f.appendChild(span('o', text)); return f; }
  const words = text.trim().split(/\s+/), n = words.length - p.args.length;
  f.appendChild(span('c', words.slice(0, n).join(' ')));
  if (p.args.length) f.appendChild(span('a', ' ' + p.args.join(' ')));
  return f;
}
function shellDraw() {
  if (!SHELL.el || SHELL.el.hidden) return;
  const log = SHELL.logEl;
  log.textContent = '';
  const cols = Math.max(20, Math.floor(log.clientWidth / (parseFloat(getComputedStyle(log).fontSize) * 0.6 || 8)));   // (about how many characters fit: monospace)
  for (const l of SHELL.log.slice(-60)) {
    const d = document.createElement('div');
    if (l.cls === 'cmd') d.appendChild(shellLineEl(l.s)); else d.appendChild(span(l.cls === 'err' ? 'e' : l.cls === 'dim' ? 'd' : 'o', l.s));
    // a long line wraps under its own text, not back at the start (Greg, 2026-11-21: help's descriptions): the column
    // after a gap of 2+ spaces (help's usage / description, give's list), or the line's own indent
    // (on a narrow shell, past half its width, the wrap just steps in 2)
    if (l.cls !== 'cmd') { const m = l.s.match(/^(.*?\S)( {2,})(?=\S)/); let hang = m ? m[1].length + m[2].length : l.s.length - l.s.trimStart().length;
      if (hang > cols / 2) hang = 2;
      if (hang > 0) { d.style.paddingLeft = hang + 'ch'; d.style.textIndent = -hang + 'ch'; } }
    log.appendChild(d);
  }
  if (SHELL.busy) log.appendChild(span('d', '...'));
  // THE SHELL's charges, top right (Greg, 2026-11-20): a bar and n / max; dev mode has none
  const run = st.run, max = run ? run.chargeMax || 0 : 0, n = run ? Math.min(max, run.charges || 0) : 0;
  SHELL.chEl.textContent = shellDev() ? 'dev: no limits' : !shellRooted() || !run ? '' : max > 8 ? `charges [${'#'.repeat(Math.round(8 * n / max))}${'.'.repeat(8 - Math.round(8 * n / max))}] ${n}/${max}` : `charges [${'#'.repeat(n)}${'.'.repeat(Math.max(0, max - n))}] ${n}/${max}`;   // (over 8: the bar is a share of 8)
  log.scrollTop = log.scrollHeight;
  const list = SHELL.listEl;
  list.textContent = '';
  const rows = shellTouch() ? 6 : 8;
  list.style.maxHeight = `calc(${rows} * (1.35em + 4px))`;
  SHELL.list.slice(0, 120).forEach((it, i) => {
    const r = document.createElement('div');
    r.className = 't-row' + (i === SHELL.sel ? ' sel' : '') + (it.none ? ' none' : '');
    r.dataset.i = i;
    if (it.none) r.textContent = it.none;
    else {
      r.appendChild(span(it.arg ? 'a' : 'c', it.v));
      if (it.sig) r.appendChild(span('d', it.sig));
      const cc = !it.arg && SHELL_BY[it.v] ? shellCost(shellVer(SHELL_BY[it.v])) : 0; if (cc) r.appendChild(span('a', '  ·' + cc));   // its cost in charges
      if (it.hint) r.appendChild(span('d', '  ' + it.hint));
    }
    list.appendChild(r);
  });
  const sel = list.children[SHELL.sel];
  if (sel && sel.scrollIntoView) sel.scrollIntoView({ block: 'nearest' });
}

function shellOpen() {
  if (st.shell) return;
  shellBuild();
  if (st.dev) toggleDev();
  st.shell = true;   // the game holds its clocks and takes no keys (engine/input.js, run.js...)
  SHELL.el.hidden = false;
  if (!SHELL.log.length) shellOut(shellDev() ? 'THE SHELL. help lists what you know. Tab fills in, Enter runs, Esc closes.' : 'THE SHELL.', 'dim');
  if (!shellDev() && !shellRooted()) shellOut(QUEST_LINES.rootPending, 'dim');   // (ROOT's quest isn't done: engine/quests.js)
  else if (!shellDev() && !save.shellHi) { save.shellHi = true; persist(); QUEST_LINES.rootShellHi.forEach(l => shellOut(l)); }   // ROOT, the first time
  SHELL.input.value = ''; SHELL.moved = false; SHELL.hideList = false; SHELL.histAt = -1;
  shellRefresh();
  if (!shellTouch()) SHELL.input.focus();   // a phone: tap first, the keyboard only when you tap the prompt
  Sound.ui();
}
function shellClose() {
  if (!st.shell) return;
  st.shell = false;
  if (st.lv && st.lv.sleepArm) { st.lv.sleepArm = false; st.lv.holdUntil = Math.max(st.lv.holdUntil || 0, performance.now() + 5000); }   // sleep (engine/deck.js): 5s from now
  if (SHELL.input) SHELL.input.blur();
  if (SHELL.el) SHELL.el.hidden = true;
  st.boardStart = performance.now();
  Sound.ui();
}
const shellToggle = () => st.shell ? shellClose() : shellOpen();

// ` opens and closes THE SHELL, any time (Greg, 2026-11-20). ~ (Shift + `) or Ctrl + ` is the old dev menu (engine/dev.js), and
// only once dev mode is on (dev.start, ?dev=1, the editor): opening it turns dev mode on, so players can't get in that way.
// Before the game's own keys (engine/input.js).
const shellMenuKey = e => e.key === '~' || (e.key === '`' && (e.ctrlKey || e.metaKey));
function shellMenu() { if (shellDev() || st.dev) toggleDev(); }
window.addEventListener('keydown', e => {
  if (st.snk && !st.shell && (e.target && /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName))) return;   // (SNEAKERNET's DEV panel: typing there)
  if (e.key === '`' || e.key === '~') {   // (in SNEAKERNET too, Greg 2026-11-28: its own commands, the sneakernet group)
    e.preventDefault(); e.stopPropagation();
    if (shellMenuKey(e)) { if (st.shell) shellClose(); return shellMenu(); }
    if (st.dev) toggleDev();
    return shellToggle();
  }
  if (st.shell && SHELL.input && document.activeElement !== SHELL.input && e.key.length === 1 && !e.ctrlKey && !e.metaKey) SHELL.input.focus();   // typing goes to the prompt
}, true);
