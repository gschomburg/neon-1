// NeoN+1 engine/dev.js: The dev menu.
'use strict';
NEON_FILES.push(['engine/dev.js', 'v16.99']);

// ---------------- Dev menu ----------------
// Open with ~ (Shift + `) or Ctrl + `, once dev mode is on (dev.start in THE SHELL, ?dev=1, the editor), or the [DEV]
// button in the footer. THE SHELL (`, engine/shell.js) does all this too, by typing.
// Using cheats on a run marks it as practice, so it doesn't count.
function toggleDev() {
  if (st.transitioning || st.wipe) return;
  st.dev = !st.dev;
  st.devPage = null;     // always open on the main page; closing ends any music preview
  st.preview = null;
  st.devTop = 0; st.devScroll = null;
  st.devAccess = true;
  st.boardStart = performance.now();
  Sound.ui();
}

function cheat(fn) {
  return () => {
    if (st.run) st.run.practice = true;
    fn();
    Sound.buy();
  };
}

// Jump straight to a corp's boss layer.
function jumpToBoss(node) {
  const run = st.run;
  st.dev = false;
  if (st.mode === 'play' && st.corp && st.corp.hasBoss && !st.lv.boss) {
    st.corp.idx = st.corp.counts.length - 1;
    enterLayer();
    return;
  }
  if (!node) return;
  run.practice = true;
  if (run.at !== node.id) { run.at = node.id; run.visited.push(node.id); }
  startCorp(node, 99);
}

// Dev music player: preview every track and push it through its intensity levels,
// the way the game does as you go deeper.
const LEVEL_LABELS = ['pad + bass', '+ drums', '+ arp', '+ lead', 'final boss'];
function trackLines() {
  const lines = [];
  const T = (text, col = C.text) => lines.push({ text, col });
  const B = (text, id, onTap) => lines.push({ text, id, onTap });
  const p = st.preview;
  const keys = Object.keys(SONGS);
  const usedBy = k => Object.keys(MUSIC_FOR).filter(place => MUSIC_FOR[place] === k).join(', ') || 'unused';
  const set = patch => { Object.assign(p, patch); Sound.tick(); };
  T('MUSIC PLAYER', C.accent);
  T('tap a track to play it.', C.dim);
  T('');
  const rows = 8, n = keys.length;
  p.top = clamp(p.top || 0, 0, maxTop(n, rows));
  const w = listWindow(p.top, n, rows);
  let used = 0;
  if (w.hasUp) { lines.push({ text: w.canUp ? '[ ^ ^ ^  more  ^ ^ ^ ]' : '', invert: true, id: 'trup', onTap: () => { p.top = nextTop(p.top, -1, maxTop(n, rows)); Sound.tick(); } }); used++; }
  for (let i = p.top; i < p.top + w.shown; i++) {
    const k = keys[i];
    lines.push({ list: true, id: 'tr_' + k, sel: k === p.key, name: SONGS[k].name, col: k === p.key && p.playing ? C.accent : C.bright,
      right: usedBy(k), rightCol: C.mid, onTap: () => set({ key: k, playing: true }) });
    used++;
  }
  if (w.hasDown) { lines.push({ text: w.canDown ? '[ v v v  more  v v v ]' : '', invert: true, id: 'trdn', onTap: () => { p.top = nextTop(p.top, 1, maxTop(n, rows)); Sound.tick(); } }); used++; }
  for (; used < rows; used++) T('');
  T(SEP, C.dim);
  const tr = SONGS[p.key];
  T(`${tr.name}  ${tr.bpm} bpm  ${NOTE_NAMES[tr.root % 12]} ${tr.scale}`, p.playing ? C.accent : C.text);
  if (tr.style === 'ambient') T('ambient: no levels or drums', C.dim);
  else lines.push({ gap: 1, row: [
    { text: 'level' }, { text: '[-]', id: 'trlvd', onTap: () => set({ level: Math.max(0, p.level - 1) }) },
    { text: `${p.level} ${LEVEL_LABELS[p.level]}`.padEnd(12), col: C.bright },
    { text: '[+]', id: 'trlvu', onTap: () => set({ level: Math.min(4, p.level + 1) }) },
  ] });
  const ub = Math.round(p.urgency * 8);
  lines.push({ gap: 1, row: [
    { text: 'urgency' }, { text: '[-]', id: 'trurd', onTap: () => set({ urgency: Math.max(0, Math.round((p.urgency - 0.25) * 4) / 4) }) },
    { text: '#'.repeat(ub) + '-'.repeat(8 - ub), col: p.urgency ? C.danger : C.dim },
    { text: '[+]', id: 'truru', onTap: () => set({ urgency: Math.min(1, Math.round((p.urgency + 0.25) * 4) / 4) }) },
  ] });
  lines.push({ row: [
    { text: `[ heartbeat: ${p.low ? 'ON ' : 'OFF'} ]`, id: 'trlow', onTap: () => set({ low: !p.low }) },
    { text: p.playing ? '[ STOP ]' : '[ PLAY ]', id: 'trplay', onTap: () => set({ playing: !p.playing }) },
  ] });
  // Hear the end jingles over this track (it powers down / up, then restarts).
  const test = (fn, ms) => () => {
    if (!p.playing) return Sound.deny();
    fn();
    clearTimeout(p.restartT);
    p.restartT = setTimeout(() => { if (st.preview === p) Music.restart(); }, ms);
  };
  lines.push({ row: [
    { text: 'test' },
    { text: '[ boss win ]', id: 'trwin', onTap: test(() => Sound.bossWin(), 3600) },
    { text: '[ game over ]', id: 'trdeath', onTap: test(() => Sound.death(), 3800) },
    { text: '[ by a rival ]', id: 'trrival', onTap: test(() => { Sound.death(); setTimeout(() => Sound.rivalWah(), 1100); }, 4200) },   // (as engine/runend.js plays it)
  ] });
  // the WORKBENCH's own sounds (engine/sound.js, Greg's batch 6), to hear them one by one
  const sb = ks => ks.map(([t, k]) => ({ text: '[' + t + ']', id: 'trb' + t, onTap: () => Sound[k]() }));   // (two rows: a phone's width)
  lines.push({ gap: 1, row: [{ text: 'bench' }, ...sb([['key', 'benchKey'], ['in', 'slotIn'], ['out', 'slotOut'], ['tab', 'benchTab']])] });
  lines.push({ gap: 1, row: [{ text: '     ' }, ...sb([['take', 'drawerOpen'], ['store', 'drawerShut'], ['burn', 'fizzle']])] });
  T(SEP, C.dim);
  B('[ back ]', 'trback', () => { st.devPage = null; st.preview = null; st.devTop = 0; Sound.ui(); });
  return lines;
}

function openTrackPlayer() {
  st.devPage = 'tracks';
  st.devTop = 0;
  st.preview = { key: MUSIC_FOR.menu, level: 2, urgency: 0, low: false, playing: true, top: 0 };
  Sound.init();
  Sound.ui();
}

// The dev menu scrolls like the other menus when it's taller than the screen.
// Title and close stay put; everything between scrolls (wheel, swipe, arrows).
function devLines() {
  const all = st.devPage === 'tracks' ? trackLines() : st.devPage === 'corps' ? devCorpLines() : devMenuLines();
  const head = all.slice(0, 2), body = all.slice(2, -1), foot = all.slice(-1);
  const rows = L.hc - head.length - foot.length - 4;   // room left, with a little margin
  const max = maxTop(body.length, rows);
  st.devTop = clamp(st.devTop || 0, 0, max);
  st.devScroll = max > 0 ? d => { const t = nextTop(st.devTop, d, max); if (t !== st.devTop) { st.devTop = t; Sound.tick(); return true; } return false; } : null;
  if (!max) return all;
  const w = listWindow(st.devTop, body.length, rows), out = [...head];
  if (w.hasUp) out.push({ text: w.canUp ? '[ ^ ^ ^  more  ^ ^ ^ ]' : '', invert: true, id: 'devup', onTap: () => st.devScroll(-1) });
  out.push(...body.slice(st.devTop, st.devTop + w.shown));
  if (w.hasDown) out.push({ text: w.canDown ? '[ v v v  more  v v v ]' : '', invert: true, id: 'devdn', onTap: () => st.devScroll(1) });
  if (!w.hasDown && body.length && !body[body.length - 1].text) out.pop();   // no double gap at the bottom
  out.push({ text: '' }, ...foot);
  return out;
}

// The corp list for the corp tester, by level. Tap one to pick it.
function devCorpLines() {
  const lines = [];
  lines.push({ text: 'PICK A CORP', col: C.accent }, { text: `${Object.keys(CORPS).length} corps, by level. tap one.`, col: C.dim });
  let lvl = 0;
  for (const k of corpsByLevel()) {
    const d = CORPS[k];
    if ((d.level || 1) !== lvl) { lvl = d.level || 1; lines.push({ text: '' }, { text: `- LEVEL ${lvl} -`, col: C.mid }); }
    lines.push({ text: `${k === st.devCorp ? '>' : ' '} ${corpCode(d)}  ${d.name.slice(0, 16).padEnd(16)}`, id: 'dc_' + k, onTap: () => { st.devCorp = k; st.devPage = null; st.devTop = 0; Sound.ui(); } });
  }
  lines.push({ text: '' }, { text: '[ back ]', id: 'dcback', onTap: () => { st.devPage = null; st.devTop = 0; Sound.ui(); } });
  return lines;
}
// Breach a corp right now: the first open corp node on the map becomes it.
function devBreach(key, tier) {
  const run = st.run;
  if (!run || st.mode !== 'map' || st.busy || st.transitioning) return Sound.deny();
  const id = availableNodes().find(x => run.map[x].type === 'corp');
  if (!id) return Sound.deny();
  Object.assign(run.map[id], { corp: key, tier });
  if (st.devCMod) run.map[id].mod = st.devCMod; else delete run.map[id].mod;
  run.practice = true;
  if (st.dev) toggleDev();
  enterNode(run.map[id], true);
}
// A practice run on a test seed (a corp's name, or DEV1).
function devTestRun(seed) {
  if (st.dev) toggleDev();
  startRun(seed, true);
}

function devMenuLines() {
  const lines = [];
  const T = (text, col = C.text) => lines.push({ text, col });
  const B = (text, id, onTap, disabled = false) => lines.push({ text, id, onTap, disabled });
  const run = st.run;
  const idle = !st.busy && !st.transitioning;
  T('DEV MENU', C.accent);
  T(run ? (run.practice ? 'run is practice (not scored)' : 'cheats mark the run as practice') : 'start a run for cheats', C.dim);
  B('[ shell ]', 'shell', shellOpen);   // THE SHELL (engine/shell.js): how a phone opens it
  B(`[ palette: ${PALETTES[save.palette].name.padEnd(11)} ]`, 'pal', cyclePalette);
  B(`[ show real node: ${st.debug ? 'ON ' : 'OFF'} ]`, 'dbg', () => { st.debug = !st.debug; if (run) run.practice = true; Sound.ui(); });
  B(`[ god: ${st.god ? 'ON ' : 'OFF'} ]`, 'god', () => { st.god = !st.god; if (run) run.practice = true; Sound.ui(); });
  B(`[ free travel: ${st.freeTravel ? 'ON ' : 'OFF'} ]`, 'free', () => { st.freeTravel = !st.freeTravel; if (run) run.practice = true; st.mapSel = null; Sound.ui(); });
  { const gl = lbClient(); B(`[ stats: ${gl && gl.dev ? (window.Greglytics.tester() ? 'TESTER (dev data)' : 'LOCAL (dev data) ') : 'REAL             '} ]`, 'tester', lbToggleTester); }
  B(`[ title pulse: ${(st.pulseStyle || 'color').toUpperCase().padEnd(5)} ]`, 'pulse', () => { st.pulseStyle = PULSE_STYLES[(PULSE_STYLES.indexOf(st.pulseStyle || 'color') + 1) % PULSE_STYLES.length]; Sound.ui(); });
  // the boot / login intro: replay the first-boot version (as if new) or the short one
  lines.push({ row: [
    { text: '[intro: first boot]', id: 'introfull', onTap: () => { save.bootSeen = false; persist(); toggleDev(); startIntro(); } },
    { text: '[intro: short]', id: 'introshort', onTap: () => { save.bootSeen = true; persist(); toggleDev(); startIntro(); } },
    { text: '[show ad]', id: 'showad', onTap: () => { toggleDev(); showAd(pickR(Object.keys(ADS), Math.random)); } },
  ] });
  T('');
  // Corp tester: pick a corp from the list, then breach it now (on the map) or start a
  // run where every node is that corp. DEV1: every corp in level order.
  T('corp tester', C.mid);
  const tc = st.devCorp && CORPS[st.devCorp] ? st.devCorp : 'basic', td = CORPS[tc];
  st.devTier = st.devTier || 1;
  B(`[ corp: ${(corpCode(td) + ' ' + td.name).slice(0, 16).padEnd(16)} LV${td.level || 1} v ]`, 'dcorp', () => { st.devPage = 'corps'; st.devTop = 0; Sound.ui(); });
  const cmKeys = [null, ...Object.keys(ANOMALIES)];
  B(`[ anomaly: ${(st.devCMod ? ANOMALIES[st.devCMod].name : 'none').padEnd(8)} ]`, 'dcmod', () => { st.devCMod = cmKeys[(cmKeys.indexOf(st.devCMod || null) + 1) % cmKeys.length]; Sound.tick(); });
  lines.push({ row: [
    { text: `[tier ${st.devTier}]`, id: 'dtier', onTap: () => { st.devTier = st.devTier % 3 + 1; Sound.tick(); } },
    { text: '[breach now]', id: 'dbreach', onTap: () => devBreach(tc, st.devTier), disabled: !idle || st.mode !== 'map' },
  ] });
  lines.push({ row: [
    { text: `[run: all ${tc.toUpperCase().slice(0, 8)}]`, id: 'drun', onTap: () => devTestRun(tc.toUpperCase()), disabled: !idle },
    { text: '[run: DEV1]', id: 'drun1', onTap: () => devTestRun('DEV1'), disabled: !idle },
  ] });
  if (st.mode !== 'map') T('(breach now: be on the map)', C.dim);
  T('');
  T('mods / gear: the neon editor', C.dim);
  T('');
  // G0D.exe (engine/g0dexe.js): give it, and its settings (kept in the save)
  T('G0D.exe', C.divine);
  const gx = g0dxCfg();
  lines.push({ row: [
    { text: '[give G0D.exe]', id: 'g0dx', onTap: () => { if (g0dxGive()) { Sound.buy(); toggleDev(); } else Sound.deny(); }, disabled: !run },
    { text: `[speed ${gx.speed}x]`, id: 'g0dxsp', onTap: () => { gx.speed = G0DX_SPEEDS[(G0DX_SPEEDS.indexOf(gx.speed) + 1) % G0DX_SPEEDS.length]; persist(); Sound.tick(); } },
  ] });
  lines.push({ row: [
    { text: `[clicks ${gx.clicks}]`, id: 'g0dxcl', onTap: () => { gx.clicks = G0DX_CLICKS[(G0DX_CLICKS.indexOf(gx.clicks) + 1) % G0DX_CLICKS.length]; persist(); Sound.tick(); } },
    { text: `[knows: beaten ${gx.beaten}x]`, id: 'g0dxbt', onTap: () => { gx.beaten = gx.beaten % 5 + 1; persist(); Sound.tick(); } },
  ] });
  lines.push({ row: [
    { text: `[popups: ${gx.popups ? 'click' : 'wait'}]`, id: 'g0dxpop', onTap: () => { gx.popups = !gx.popups; persist(); Sound.tick(); } },
    { text: `[its wins: ${gx.countWins ? 'count' : 'not'}]`, id: 'g0dxwin', onTap: () => { gx.countWins = !gx.countWins; persist(); Sound.tick(); } },
  ] });
  B(`[ workbench: ${gx.build ? 'shred + build' : 'shred only  '} ]`, 'g0dxbld', () => { gx.build = !gx.build; persist(); Sound.tick(); });
  lines.push({ row: [
    { text: `[phish: ${gx.phish ? 'ALL OF IT' : 'skip'}]`, id: 'g0dxfish', onTap: () => { gx.phish = !gx.phish; persist(); Sound.tick(); } },
    { text: `[risky: ${gx.handoff ? 'hand back' : 'go on'}]`, id: 'g0dxrisk', onTap: () => { gx.handoff = !gx.handoff; persist(); Sound.tick(); } },
  ] });
  if (run && run.g0dx) T(`${run.g0dx.on ? 'on' : 'paused'}: ${run.g0dx.left} clicks left, ${run.g0dx.used} used` + (run.g0dx.npu ? ' (the NPU)' : ''), C.dim);
  T('');
  lines.push({ row: [
    { text: '[+100cr]', id: 'cr', onTap: cheat(() => { run.credits += 100; }), disabled: !run },
    { text: '[heal]', id: 'hp', onTap: cheat(() => { run.integrity = run.maxInt; }), disabled: !run },
    { text: '[fill gear]', id: 'belt', onTap: cheat(() => { for (const k of Object.keys(ITEMS)) if ((!ITEMS[k].fish || ITEMS[k].bag) && !ITEMS[k].chip) addItem(k, 0); }), disabled: !run },
  ] });
  B('[unlock codex]', 'seenall', () => {
    for (const k of [...Object.keys(MODS), ...Object.keys(ITEMS), ...GLYPHS.map(gl => gl.key), ...CODEX_CORPS.map(c => 'corp_' + c), ...Object.keys(SECTOR_EVENTS).map(e => 'ev_' + e)]) save.seen[k] = true;
    for (const c of CODEX_CORPS) if (!corpStat(c).breached) corpStat(c).breached = 1;
    persist(); Sound.buy();
  });
  T('');
  const inCorp = st.mode === 'play' && st.corp && st.corp.hasBoss && st.lv && !st.lv.boss;
  const sel = st.mode === 'map' && st.mapSel && run.map[st.mapSel];
  const selCorp = sel && (sel.type === 'corp' || sel.type === 'final') ? sel : null;
  const bossLabel = inCorp ? '[ jump to this boss ]' : selCorp ? `[ jump to ${corpCode(corpDef(selCorp.corp))} boss ]` : '[ jump to boss ]';
  B(bossLabel, 'boss', cheat(() => jumpToBoss(selCorp)), !idle || !(inCorp || selCorp));
  // a chimera (engine/chimera.js; LIMBO's corps, HELLO WORLD batch 2): the selected corp becomes one, for trying them in a normal run
  B(selCorp && selCorp.chim ? '[ a chimera: another ]' : '[ make it a chimera ]', 'chimhere', cheat(() => { selCorp.chim = null; run.chimDev = (run.chimDev || 0) + 1; chimNode(selCorp, Object.assign({}, run, { seed: run.seed + ':' + run.chimDev })); saveRun(); }), !idle || !selCorp || selCorp.corp === 'omni');
  if (!inCorp && !selCorp) T('(select a corp on the map first)', C.dim);
  B('[ chimeras ]', 'chim', () => { if (st.dev) toggleDev(); endRun(); swapTo(openChimeraFx); });   // HELLO WORLD's chimera effects (openChimeraFx, below)
  // LIMBO (engine/limbo.js; HELLO WORLD batch 3): the seed, G0D'S EYE for this run without the chip (slotted, it's on
  // anyway: "chip"), your letters
  lines.push({ row: [
    { text: '[limbo]', id: 'limbo', onTap: () => devTestRun('LIMBO'), disabled: !idle },
    { text: '[th3 w4ll]', id: 'wall', onTap: () => devTestRun('TH3W4LL'), disabled: !idle },   // THE KILN (engine/wall.js; batch 6)
    { text: `[G0D'S EYE: ${chipOn('EYE', run) ? 'chip' : run && run.devEye ? 'on' : 'off'}]`, id: 'limboeye', onTap: cheat(() => { run.devEye = !run.devEye; saveRun(); }), disabled: !run || chipOn('EYE', run) },
  ] });
  // the cult fight (engine/cultfight_view.js; batch 7): from stage 0, 1 or 2, over whatever's up (Esc leaves it with no run)
  lines.push({ row: [
    { text: '[cult fight]', id: 'cf0', onTap: () => { if (st.dev) toggleDev(); cfOpen(0, { dev: true }); }, disabled: !idle },
    { text: '[stage 1]', id: 'cf1', onTap: () => { if (st.dev) toggleDev(); cfOpen(1, { dev: true }); }, disabled: !idle },
    { text: '[stage 2]', id: 'cf2', onTap: () => { if (st.dev) toggleDev(); cfOpen(2, { dev: true }); }, disabled: !idle },
  ] });
  lines.push({ row: [
    { text: '[+3 G0D]', id: 'divine3', onTap: () => { for (const k of DIVINE_LETTERS) divineSave()[k] = divineHave(k) + 3; persist(); Sound.buy(); } },
    { text: '[0 G0D]', id: 'divine0', onTap: () => { save.divine = null; persist(); Sound.tick(); } },
    { text: '[no NPU]', id: 'npu0', onTap: () => { save.npu = null; save.kiln = null; persist(); Sound.tick(); } },   // (engine/wall.js)
  ] });
  // the NPU (engine/npu.js; batch 8): bound and in the socket as HIRAM's win and the socket would leave it; its clicks
  lines.push({ row: [
    { text: '[NPU: bound + in]', id: 'npuin', onTap: () => { npuBind(); npuSlot(); Sound.buy(); } },
    { text: '[clicks 0]', id: 'npuc0', onTap: () => { if (save.npu) { save.npu.left = 0; persist(); } Sound.tick(); }, disabled: !npuSlotted() },
    { text: '[th3 k1ln]', id: 'kiln', onTap: () => devTestRun('TH3K1LN'), disabled: !idle },   // the solo KILN seed (engine/wall.js)
  ] });
  T(`DIVINE letters: ${divineCount()}` + (npuSlotted() ? `  NPU: ${npuLeft()}/${npuMax()}` : npuBound() ? '  NPU: bound' : npuMade() ? '  NPU: made' : save.kiln ? '  (in THE KILN)' : '') + (run && limboRun(run) ? `  (roadmap ${limboRoute(run.sector, run).length} nodes)` : ''), C.dim);
  B('[ go fishing ]', 'fish', cheat(() => { if (st.dev) toggleDev(); swapTo(() => openPier({ id: 'dev-pier', sector: run.sector, type: 'pier' })); }), !idle || st.mode !== 'map');   // the PIER (engine/fishing.js)
  { const snk = seed => () => { if (st.dev) toggleDev(); snkOpen(seed); };   // SNEAKERNET (engine/snk_host.js): a new run, or its set ones
    lines.push({ row: [
      { text: '[sneakernet]', id: 'snk', onTap: snk() },
      { text: '[training]', id: 'snktr', onTap: snk('TRAINING') },
      { text: '[the BBS]', id: 'snkbbs', onTap: snk('BBS') },
    ] });
    // NEW USER (engine/forty.js): set its step (none -> each step in turn). REGISTER shows THE BBS on the next run's map.
    const fs = [null, ...QUEST_INFO.dialup.steps.map(s => s.key)], cur = fortyStep();
    lines.push({ row: [{ text: `[40 dollars: ${cur || 'off'}]`, id: 'snk40', onTap: () => {
      const nx = fs[(fs.indexOf(cur) + 1) % fs.length];
      save.quests = save.quests || {}; if (nx) { questOf('dialup').step = nx; save.quests.dialup.news = true; } else delete save.quests.dialup;
      save.legacy = save.legacy || {}; save.legacy.crew_dialup = 1; persist(); Sound.tick(); } }] });
    lines.push({ row: [
      // SNEAKERNET's ways in on the map (engine/snk_nodes.js), as NEW USER's end gives: the next new map has them
      { text: `[ways in: ${save.snkOpen ? 'on' : 'off'}]`, id: 'snkways', onTap: () => { save.snkOpen = !save.snkOpen; persist(); Sound.tick(); } },
      // every corp a way in, now (sector bosses aside), for testing (engine/snk_nodes.js snkAllHere)
      { text: `[sneak: ${save.snkAll ? 'all' : 'some'}]`, id: 'snkall', onTap: () => { save.snkAll = !save.snkAll; persist(); Sound.tick(); } }] }); }
  B('[ clear this sector ]', 'sclr', cheat(() => {
    const omni = `${SECTOR_STEPS * (run.sector + 1)}:1`;
    run.at = omni; if (!run.visited.includes(omni)) run.visited.push(omni);
    if (st.dev) toggleDev();
    sectorClear(false);
  }), !idle || st.mode !== 'map');
  // H3AV3N jumps, a fresh practice run each (engine/shell.js shellHeaven, the same as the shell's `heaven` and the
  // editor's g0d tab). G0D: on the map with G0D next; you breach it.
  const hv = where => () => { if (st.dev) toggleDev(); shellHeaven(where, endRun); };
  lines.push({ row: [
    { text: '[heaven map]', id: 'hvmap', onTap: hv('map'), disabled: !idle },
    { text: '[maze]', id: 'hvmaze', onTap: hv('maze'), disabled: !idle },
    { text: '[G0D]', id: 'hvdoor', onTap: hv('door'), disabled: !idle },
  ] });
  lines.push({ row: [
    { text: '[+100 REP]', id: 'rep', onTap: () => { save.rep = (save.rep || 0) + 100; persist(); Sound.buy(); } },
    { text: '[reset legacy]', id: 'leg0', onTap: () => { save.legacy = {}; save.rep = 0; persist(); Sound.deny(); } },
  ] });
  // TRAILER MODE (the user, 2026-11-12, recording the trailer): a death holds on CONNECTION TERMINATED, goes black and
  // waits for a click (engine/screens.js trailerHold); K flatlines you in a G0D fight (engine/input.js). Footers: the
  // seed / version / [DEV] row off (engine/scene.js). Both saved.
  lines.push({ row: [
    { text: `[trailer ${save.trailerMode ? 'ON' : 'off'}]`, id: 'trailer', onTap: () => { save.trailerMode = !save.trailerMode; persist(); Sound.ui(); } },
    { text: `[footers ${save.trailerNoFooter ? 'off' : 'on'}]`, id: 'footers', onTap: () => { save.trailerNoFooter = !save.trailerNoFooter; persist(); Sound.ui(); } },
  ] });
  if (save.trailerMode) T('deaths hold, K kills you vs G0D', C.dim);
  T('');
  T(SEP, C.dim);
  B('[ music player ]', 'tracks', openTrackPlayer);
  T(SEP, C.dim);
  T('');
  B('[ close ]', 'close', toggleDev);
  return lines;
}

// ---------------- CHIMERAS: the chimeras' effects, on random ones (HELLO WORLD batch 1; docs/BACKLOG.md) ----------------
// A dev screen (the dev menu's [ chimeras ], the FX tab's show: engine/editor.js fxchimera): a chimera's logo
// (FX.splice), its name (FX.mash, FX.mixName) and its parts, then a row of chimeras' map codes (FX.iconMix). Each part
// in its corp's colors (data/palettes.js c_<corp>: engine/chimera.js chimInk, chimBgs, which the real chimeras use).
const CHIMERA_DEV = { seed: 1, parts: 3 };
function chimeraDevPick(seed, n) {   // n corps with logos, none twice, from the seed
  const pool = Object.keys(CORPS).filter(k => CORP_ART[k] && CORP_ART[k].length && PALETTES['c_' + k]), out = [];
  for (let i = 0; out.length < n && i < 50; i++) { const k = pool[Math.floor(FX.hash(seed, i, 501) * pool.length)]; if (!out.includes(k)) out.push(k); }
  return out;
}
function openChimeraFx() {
  const D = CHIMERA_DEV;
  openPanel('CHIMERAS', (T, B, X) => {
    const parts = chimeraDevPick(D.seed, D.parts), arts = parts.map(k => CORP_ART[k]);
    const H = Math.max(...arts.map(a => a.length)), W = Math.max(...arts.map(a => Math.max(0, ...a.map(l => l.length))));
    X({ h: H, draw: (ctx, y) => {
      const x0 = Math.floor((L.wc - W) / 2);
      FX.splice(arts, FX_LOOKS.splice, ctx.now, D.seed, (x, yy, ch, k) => ctx.put(x0 + x, y + yy, ch, chimInk(parts, k), 'board'));
    } });
    T('');
    const base = FX.mash(parts.map(k => CORPS[k].name), D.seed), names = parts.map(k => CORPS[k].name);
    X({ h: 1, draw: (ctx, y) => {
      const x0 = Math.floor((L.wc - base.length) / 2);
      FX.mixName(base, names, FX_LOOKS.mixname, ctx.now, D.seed).forEach(([ch, k], i) => ctx.put(x0 + i, y, ch, chimInk(parts, k), 'board', true));
    } });
    T(parts.map(k => corpCode(CORPS[k])).join(' + '), C.mid);
    T('');
    T('on the map:', C.dim);
    X({ h: 1, draw: (ctx, y) => {   // six chimeras' codes, the first two parts' background each (as engine/mapview.js draws a corp's)
      const x0 = Math.floor((L.wc - 6 * 5 + 2) / 2);
      for (let j = 0; j < 6; j++) {
        const s = D.seed * 7 + j + 1, ps = chimeraDevPick(s, 2 + (j % 2)), x = x0 + j * 5;
        FX.iconMix(ps.map(k => corpCode(CORPS[k])), FX_LOOKS.iconmix, ctx.now, s, chimBgs().length).forEach(([ch, k, b], i) => {
          ctx.bg(x + i, y, 1, chimBgs()[b], 1);   // (the chip: any corp's color, garbled: Greg, 2026-12-09)
          ctx.put(x + i, y, ch, chimInk(ps, k), 'board', true);
        });
      }
    } });
    T('');
    X({ row: [
      { text: '[ another ]', id: 'chmore', onTap: () => { D.seed++; Sound.tick(); } },
      { text: `[ parts: ${D.parts} ]`, id: 'chparts', onTap: () => { D.parts = D.parts === 3 ? 2 : 3; Sound.tick(); } },
    ] });
    T('');
    T('the looks: data/fx.js splice, mixname, iconmix', C.dim);
  }, null, { full: true, top: TO_TITLE });
}
