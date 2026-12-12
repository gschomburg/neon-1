// NeoN+1 engine/menus.js: Settings, REPLAYS, resuming a run, the pause menu. THE BOARD is engine/the_board.js.
'use strict';
NEON_FILES.push(['engine/menus.js', 'v17.00']);

// ---------------- Settings ----------------
// One look for every setting (Greg, 2026-12-10: batch 12d): a choice is `name  [ < ] VALUE [ > ]` (THE BOARD > YOU's
// pick rows), a tap on the value steps it or opens its list; an on/off is `[x] name`. Settings, the pause menu and
// SNEAKERNET's pause menu (engine/menus.js pauseLines, engine/snk_host.js snkPauseLines) share them. The music and
// sound lines are audioLines' own (below, from engine/input.js; Greg: "the vol controls are ok").
const SET_W = 33;   // a pick row's width: the label 7, [ < ], the value 13, [ > ], a space between each
const setMid = (s, w) => { const l = Math.max(0, Math.floor((w - s.length) / 2)); return (' '.repeat(l) + s).padEnd(w).slice(0, w); };
// o: lw, vw (the label's and the value's widths: 7 and 13), left (the value at its left, not centered), rid (the [ > ]'s
// id, else id). label null: no label (THE BOARD's NEMESIS). Every [ < ] VALUE [ > ] row is this one (YOU's too).
function setPick(X, label, value, id, step, open, o = {}) {
  const vw = o.vw || 13, row = label == null ? [] : [{ text: label.padEnd(o.lw || 7) }];
  row.push({ text: '[ < ]', id: id + 'L', onTap: () => step(-1) },
    { text: o.left ? value.slice(0, vw).padEnd(vw) : setMid(value, vw), id: id + 'N', onTap: open || (() => step(1)) },
    { text: '[ > ]', id: o.rid || id, onTap: () => step(1) });
  X({ gap: 1, row });
}
function setCheck(X, label, on, id, flip) {   // (padded to a pick row's width, so the boxes line up under the labels)
  const t = (on ? '[x] ' : '[ ] ') + label;
  X({ gap: 0, row: [{ text: t, id, onTap: flip }, { text: ' '.repeat(Math.max(0, SET_W - t.length)) }] });
}
const toggleAds = () => { save.ads = save.ads === false; persist(); Sound.ui(); };   // the fake ads (engine/ads.js)
// the rows: p, the ids' prefix ('' settings, 'p' the pause menus); openPal: the palette's list (settings), else its
// name steps it; o.corp / o.gear / o.ads: those rows (SNEAKERNET's pause has neither corps nor gear)
function settingRows(X, p, openPal, o = {}) {
  setPick(X, 'palette', PALETTES[save.palette].name, p + 'pal', cyclePalette, openPal);
  setPick(X, 'effects', save.effects === 'full' ? 'FULL' : 'REDUCED', p + 'fx', toggleEffects);
  if (o.gear !== false) setPick(X, 'gear', save.tapMode === 'two' ? 'TAP TWICE' : 'TAP ONCE', p + 'tap', toggleTapMode);
  if (o.corp !== false) setCheck(X, 'corp colors', !!save.corpColors, p + 'ccol', toggleCorpColors);
  if (o.ads) setCheck(X, 'ads', save.ads !== false, p + 'ads', toggleAds);
}
// SETTINGS' palette list (Greg, 2026-12-10: "a list of all the corps/palettes if you click on the active one"): every
// palette you have, a row each, its name and a swatch in its own colors. A tap tries it (the whole screen takes it);
// a second tap on it soon after, DONE or Esc keeps it and goes back.
const PAL_LIST_ROWS = 14, PAL_TAP = { k: null, t: 0 };
function palRow(ctx, y, k, done) {
  const P = PALETTES[k], LW = 32, x = Math.floor((L.wc - LW) / 2), id = 'plk' + k, on = save.palette === k;
  if (on) { ctx.bg(x, y, LW, C.accent, 0.18); ctx.put(x - 2, y, '>', C.accent, 'ui', true); }
  ctx.put(x + 1, y, P.name, on ? C.bright : C.text, 'ui', on);
  const sw = ' Aa # ! $ ', sx = x + LW - sw.length;   // (its swatch: text, mid, accent, danger, money, on its own background)
  ctx.bg(sx, y, sw.length, P.bg, 1);
  for (const [i, ch, col] of [[1, 'A', P.text], [2, 'a', P.mid], [4, '#', P.accent], [6, '!', P.danger], [8, '$', P.money]]) ctx.put(sx + i, y, ch, col, 'ui', true);
  if (ctx.hl) ctx.hl(x, y, LW, 1, id, false);
  ctx.addHit(x, y, LW, 1, { kind: 'btn', id, onTap: () => {
    const dbl = popupDouble(PAL_TAP, k);   // (engine/render.js: the pickers' double tap)
    if (!on) { save.palette = k; refreshPalette(); persist(); Sound.tick(); }
    if (dbl) done();
  } });
}
function openSettings() {
  st.resetArmed = false;
  let palPick = false; const palS = { top: 0 };
  const palDone = () => { palPick = false; Sound.ui(); };
  const palOpen = () => { palPick = true; const ks = playerPalettes(); palS.fIdx = null; scrollFollow(palS, Math.max(0, ks.indexOf(save.palette)), ks.length, PAL_LIST_ROWS); Sound.ui(); };
  openPanel('SETTINGS', (T, B, X) => {
    if (palPick) {
      T('PALETTE', C.accent);
      T('tap one to try it. again: keep it.', C.dim);
      T('');
      scrollArea(X, T, palS, playerPalettes().map(k => ({ h: 1, draw: (ctx, y) => palRow(ctx, y, k, palDone) })), PAL_LIST_ROWS, 'pl');
      T('');
      B('[ DONE ]', 'pldone', palDone);
      return;
    }
    T('SETTINGS', C.accent);
    T('');
    settingRows(X, '', palOpen, { ads: true });
    T('');
    audioLines(X, 's_');
    T('');
    T(`next run seed${questSeed(st.seed) ? ' (quest)' : st.seeded ? ' (seed boards)' : ''}`, C.text);
    X({ row: [
      { field: 'seed', width: 16, value: () => st.seed, clean: cleanSeed, onCommit: setSeed },
      { text: '[ NEW SEED ]', id: 'rseed', onTap: rerollSeed },
    ] });
    T(Field.editing('seed') ? 'enter to set, esc to cancel' : 'tap the seed to type your own', C.dim);
    T('');
    B(st.resetArmed ? '[ TAP AGAIN TO ERASE ]' : '[ reset save data ]', 'reset', resetSave);
    if (st.resetArmed) T('erases best, runs, codex.', C.danger);
    T('');
  }, '> settings.', { full: true, top: TO_TITLE });
  st.keyHandler = k => { if (k === 'escape') { if (palPick) palDone(); else swapTo(showTitle); return true; } return false; };
}

// A typed seed (from the settings field).
function setSeed(s) {
  const clean = cleanSeed(s);
  if (!clean) return Sound.deny();      // empty: keep the old seed
  if (clean === st.seed) return;
  st.seed = clean;
  st.practice = false; st.seeded = !questSeed(clean);     // a chosen seed: ranked on the seed boards (engine/leaders.js)
  Sound.ui();
  setMsg(questSeed(clean) ? `> seed set: ${clean}. b0y's with you.` : `> seed set: ${clean}`, questSeed(clean) ? G0DF_BLUE : C.text);
}

// ---------------- REPLAYS (docs/ENDGAME.md: beat G0D, and POPS gives you his log of your runs) ----------------
// The seed row's [REPLAYS] on the title: your 10 deepest seeds (save.bestSeeds: the history only keeps 20 runs) and the
// 5 you played last. Tap one to run it (on the seed boards).
const replaysOpen = () => !!save.beatG0D;
function bestSeedsNote(run) {   // a run ended: keep its seed if it's one of your 10 deepest (engine/runend.js endRun)
  if (!run || run.tutorial || st.mp || !run.seed) return;
  const b = bestSeeds(), had = b.find(x => x.seed === run.seed);
  if (had && had.depth >= run.depth) return;
  save.bestSeeds = b.filter(x => x.seed !== run.seed).concat({ seed: run.seed, depth: run.depth, at: Date.now() }).sort((a, c) => c.depth - a.depth).slice(0, 10);
}
function bestSeeds() {   // (the first time: built from the run history)
  if (!save.bestSeeds) {
    const by = {};
    for (const h of save.history || []) if (h.seed && (!by[h.seed] || h.depth > by[h.seed].depth)) by[h.seed] = { seed: h.seed, depth: h.depth, at: h.at };
    save.bestSeeds = Object.values(by).sort((a, c) => c.depth - a.depth).slice(0, 10);
  }
  return save.bestSeeds;
}
function openReplays() {
  const play = seed => { if (st.transitioning || !dropSaveOk('rp' + seed)) return; st.seed = seed; st.practice = false; st.seeded = true; startRun(seed, false, { seeded: true }); };
  openPanel('REPLAYS', (T, B, X) => {
    T('REPLAYS', C.accent);
    T("POPS's log. tap a seed to run it again.", C.mid);
    T('the seed is the seed: same net, every time.', C.dim);
    T('');
    const row = (h, i, tag) => X({ list: true, id: tag + i, onTap: () => play(h.seed), name: h.seed, col: C.bright, right: `depth ${pad2(h.depth || 0)}`, rightCol: C.mid });
    T('your deepest', C.text);
    const best = bestSeeds();
    if (best.length) best.forEach((h, i) => row(h, i, 'rb')); else T('nothing yet.', C.dim);
    T('');
    T('played lately', C.text);
    const seen = new Set(), recent = (save.history || []).filter(h => h.seed && !seen.has(h.seed) && seen.add(h.seed)).slice(0, 5);
    if (recent.length) recent.forEach((h, i) => row(h, i, 'rr')); else T('nothing yet.', C.dim);
    T('');
  }, "> POPS's log.", { full: true, top: TO_TITLE });
  st.keyHandler = k => { if (k === 'escape') { swapTo(showTitle); return true; } return false; };
}

function resetSave() {
  if (!st.resetArmed) { st.resetArmed = true; Sound.deny(); return; }
  const keep = { palette: save.palette, muted: save.muted, effects: save.effects, tapMode: save.tapMode, ads: save.ads, initials: save.initials };   // initials: your name on the online boards
  for (const k of Object.keys(save)) delete save[k];
  Object.assign(save, freshSave(), keep);
  persist();
  clearRun();
  st.resetArmed = false;
  Sound.buy();
  setMsg('> save data erased.', C.danger);
}

// ---------------- Resume a saved run ----------------
async function resumeRun() {
  const d = savedRun();
  if (!d || st.transitioning) return;
  st.transitioning = true;
  Sound.ui();
  await wipeOut(0);
  st.transitioning = false;
  const run = d.run;
  run.resumes = (run.resumes || 0) + 1;   // (counted for the stats; the layers come back the same: the seed decides)
  st.run = run; st.seed = run.seed; st.practice = run.practice; st.seeded = !!run.seeded;
  st.result = null;
  const p = d.pending;
  if (p && p.kind === 'sector') return showSectorClear(p.skipped, false);
  if (p && p.kind === 'omni') return openOmniReward(p.from);
  if (p && p.kind === 'reward' && run.map[p.id]) { st.breachReveal = false; return openReward(run.map[p.id], p.skipped); }
  if (p && p.kind === 'start') return openStartReward(run.map['0:1']);
  // the screens that aren't a corp's layers, where the map has no way back in (code review 2026-12-11 R2, R4)
  const pn = p && p.id && run.map[p.id];
  if (pn && p.kind === 'kiln') return openKiln(pn);   // THE KILN (engine/kiln_view.js)
  if (pn && p.kind === 'ashlar') return openAshlar(pn);   // ASHLAR's fight: from the start (engine/wall.js)
  if (pn && p.kind === 'ashlarDone') return cfEndPanel(null, '', npuBound());   // HIRAM beaten: JACK OUT (engine/cultfight_view.js)
  if (pn && p.kind === 'g0d') return g0dWakeStart(pn);   // the G0D fight (engine/heaven.js)
  if (pn && p.kind === 'corpReward') return corpDef(pn.corp).reward({ node: pn });   // a corp's own reward screen (G0D MAZE's MAZE CLEARED)
  // closed mid-sneak (SNEAKERNET: engine/snk_nodes.js, engine/forty.js): into the corp, as it is (as out empty handed,
  // so a closed game can't undo a sneak going badly)
  if (p && p.kind === 'snk' && run.map[p.id]) { run.pending = null; await startCorp(run.map[p.id]); setMsg('> SNEAKERNET: the line dropped. now the corp.', C.dim); return; }
  if (d.corp && run.map[d.corp.node]) {
    // Back into the corp you were in, at the layer you were on (a fresh layer).
    await startCorp(run.map[d.corp.node], d.corp.idx, d.corp);
    return;
  }
  toMap();
}
function newOverSave() {
  if (!st.newArmed) { st.newArmed = true; Sound.deny(); return; }
  st.newArmed = false;
  { const d = savedRun(); if (d) dropRun(d.run); }   // (its bookkeeping: a DISC carried is lost. engine/runend.js)
  st.savedRun = null;
  st.seed = newSeed(); st.practice = false; st.seeded = false;   // (a new run, not the one you left: its seed was still here)
  jackIn();
}

// (The pause menu moved here from engine/input.js, 2026-12-11.)
// ---------------- Pause menu ----------------
// the NeoN+1 name in the header or Esc during a run. Stops clocks. Abandon goes to the title.
function togglePause() {
  if (st.dev) return;
  if (!st.pause && ((!st.run && !st.snk) || st.busy || st.transitioning || st.wipe)) { Sound.deny(); return; }   // (SNEAKERNET: its own menu, run or not: engine/snk_host.js snkPauseLines)
  st.pause = !st.pause;
  st.abandonArmed = false;
  st.kbFocus = null;
  st.boardStart = performance.now();
  Sound.ui();
}

const toggleEffects = () => { save.effects = save.effects === 'full' ? 'reduced' : 'full'; persist(); Sound.ui(); };
const toggleTapMode = () => { save.tapMode = save.tapMode === 'two' ? 'one' : 'two'; persist(); Sound.ui(); };

// Audio controls (settings + pause menu): on/off and an 8-step volume bar each.
const toggleMusic = () => { save.musicOn = !save.musicOn; persist(); Sound.levels(); Sound.ui(); };
const nudgeVol = (k, d) => { save[k] = clamp(Math.round((save[k] + d) * 8) / 8, 0, 1); persist(); Sound.levels(); Sound.ui(); };
const volBar = v => '#'.repeat(Math.round(v * 8)) + '-'.repeat(8 - Math.round(v * 8));
function audioLines(X, prefix) {   // ((M), (N): their keys, engine/input.js gameKey. Greg, 2026-12-02)
  X({ text: `[ music: ${save.musicOn ? 'ON ' : 'OFF'} (M) ]`, id: prefix + 'mus', onTap: toggleMusic });
  X({ gap: 1, row: [
    { text: 'vol' }, { text: '[-]', id: prefix + 'mvd', onTap: () => nudgeVol('musicVol', -1 / 8) },
    { text: volBar(save.musicVol), col: save.musicOn ? C.accent : C.dim },
    { text: '[+]', id: prefix + 'mvu', onTap: () => nudgeVol('musicVol', 1 / 8) },
  ] });
  X({ text: `[ effects sound: ${save.muted ? 'OFF' : 'ON '} (N) ]`, id: prefix + 'sfx', onTap: toggleMute });
  X({ gap: 1, row: [
    { text: 'vol' }, { text: '[-]', id: prefix + 'svd', onTap: () => nudgeVol('sfxVol', -1 / 8) },
    { text: volBar(save.sfxVol), col: save.muted ? C.dim : C.accent },
    { text: '[+]', id: prefix + 'svu', onTap: () => nudgeVol('sfxVol', 1 / 8) },
  ] });
}

function pauseLines() {
  if (st.pause === 'loot') return lootLines();   // the LOOT bag (engine/loot.js) is a pause too
  if (st.snk) return snkPauseLines();   // SNEAKERNET's (engine/snk_host.js): its settings and LEAVE
  const lines = [];
  const T = (text, col = C.text) => lines.push({ text, col });
  const B = (text, id, onTap) => lines.push({ text, id, onTap });
  const run = st.run;
  T('PAUSED', C.accent);
  T(`layer ${pad2(run.depth)}   corps ${run.corps}   cr ${run.credits}`, C.text);
  T(`seed ${run.seed}${run.practice ? '  (practice)' : ''}`, C.mid);
  T('');
  lines.push({ box: true, text: 'R E S U M E', id: 'resume', onTap: togglePause, minW: 22 });
  T('');
  settingRows(ln => lines.push(ln), 'p');   // (engine/menus.js: the settings' rows)
  if ((save.deck || shellDev()) && !benchTutOn()) B('[ SHELL ]', 'pshell', () => { togglePause(); shellOpen(); });   // THE SHELL (engine/shell.js): how a phone opens it (a keyboard: `)
  audioLines(ln => lines.push(ln), 'p_');
  T('');
  if (benchTutOn()) { B('[ END TRAINING ]', 'abandon', benchTutQuit); T('back to the bench as it was.', C.dim); return lines; }   // the WORKBENCH training (engine/tutorial.js): no run to abandon
  B(st.abandonArmed ? '[ TAP AGAIN TO ABANDON ]' : '[ ABANDON RUN ]', 'abandon', abandonRun);
  T(st.abandonArmed ? 'the run ends here.' : 'abandoned runs are not scored.', st.abandonArmed ? C.danger : C.dim);
  return lines;
}

function abandonRun() {
  if (!st.abandonArmed) { st.abandonArmed = true; Sound.deny(); return; }
  dropRun(st.run);   // (engine/runend.js: the quest's DISC lost, the history line)
  st.pause = false; st.abandonArmed = false; st.timer = null;
  swapTo(showTitle);
}

