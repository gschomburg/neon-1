// NeoN+1 engine/menus.js: Settings, the pause menu, THE BOARD, resuming a run.
'use strict';
NEON_FILES.push(['engine/menus.js', 'v16.97']);

// ---------------- Settings ----------------
// One look for every setting (Greg, 2026-12-10: batch 12d): a choice is `name  [ < ] VALUE [ > ]` (THE BOARD > YOU's
// pick rows), a tap on the value steps it or opens its list; an on/off is `[x] name`. Settings, the pause menu and
// SNEAKERNET's pause menu (engine/menus.js pauseLines, engine/snk_host.js snkPauseLines) share them. The music and
// sound lines are audioLines' own (engine/input.js; Greg: "the vol controls are ok").
const SET_W = 33;   // a pick row's width: the label 7, [ < ], the value 13, [ > ], a space between each
const setMid = (s, w) => { const l = Math.max(0, Math.floor((w - s.length) / 2)); return (' '.repeat(l) + s).padEnd(w).slice(0, w); };
function setPick(X, label, value, id, step, open) {
  X({ gap: 1, row: [{ text: label.padEnd(7) }, { text: '[ < ]', id: id + 'L', onTap: () => step(-1) },
    { text: setMid(value, 13), id: id + 'N', onTap: open || (() => step(1)) }, { text: '[ > ]', id, onTap: () => step(1) }] });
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

// ---------------- THE BOARD ----------------
// The hub for everything that lasts between runs (docs/PROGRESSION.md): YOU (your card: logo, title, color), REP
// (the posts you buy with REP), FEATS, STATS. The BBS header sits over the tabs on every tab, the body is always
// BOARD_BODY lines and BACK stays in one spot. The title's [ THE BOARD ] opens it (on FEATS when a feat is new,
// else on REP); your name opens it on YOU.
const BOARD_TABS = [['you', 'YOU', 'tby'], ['rep', 'REP', 'tbr'], ['feats', 'FEATS', 'tbf'], ['crew', 'CREW', 'tbc'], ['quests', 'QUESTS', 'tbq']];   // (STATS is under YOU)
const YOU_SUBS = [['card', 'CARD'], ['effects', 'EFFECTS'], ['stats', 'STATS']];   // YOU's sub-tabs (Greg, 2026-12-06: STATS moved here from under FEATS)
const BOARD_BODY = 26;   // (was 24: REP's post card got 2 more rows for its text, REP_DESC_ROWS; Greg, 2026-11-23)
const FEAT_GROUPS = [['runs', 'RUNS'], ['corps', 'CORPS'], ['odd', 'ODD'], ['tech', 'TECH'], ['rivals', 'RIVALS'], ['crew', 'CREW'], ['heaven', 'H3AV3N'], ['snk', 'SNEAKERNET']];   // (snk: SNEAKERNET's own, engine/snk_host.js)
// A hacker's feats show once you've met them (a rival came in, you called the crew member).
const hkMet = id => statOf('hack:met:' + id) > 0 || statOf('hack:call:' + id) > 0 || statOf('hack:beat:' + id) > 0;
const featShown = f => (!f.hacker || hkMet(f.hacker)) && (f.group !== 'heaven' || save.heavenSeen || featDone(f.id))   // (H3AV3N's: once you've been)
  && (f.group !== 'snk' || save.snkOpen || statOf('snk:infTrained') > 0 || featDone(f.id));   // (SNEAKERNET's: once you've played EPISODE 1, or it's open)
const featsShown = () => FEATS.filter(featShown);
const FEAT_LIST_ROWS = BOARD_BODY - 10;   // FEATS: the count, the list, then 9 lines of detail (its text gets 2 rows: audit 2026-11-23; what it gives 3: 2026-11-30)
// A progress bar: 10 wide (fewer for small counts).
function featBar(v, n) { const w = n >= 10 ? 10 : Math.max(1, n), k = Math.min(w, Math.floor(v / n * w)); return '#'.repeat(k) + '-'.repeat(w - k); }
const featProgText = f => featDone(f.id) ? 'done' : `${featBar(featProgress(f), featNeed(f))} ${featProgress(f)}/${featNeed(f)}`;
// The FEATS list: group headers and feats (only the feats can be picked).
function featLines() {
  const lines = [];
  for (const [g, label] of FEAT_GROUPS) {
    const fs = FEATS.filter(f => f.group === g && featShown(f));
    if (!fs.length) continue;
    lines.push({ hdr: label });
    for (const f of fs) lines.push({ f });
  }
  return lines;
}
// REP: PRIVATE MESSAGES (shown once its feat has some progress), then each level: open ones list their posts, the next
// locked one says what opens it. Lines: { hdr, right } | { post } | { note }.
const REP_LIST_ROWS = 13;
const REP_DESC_ROWS = 4;   // the picked post's description (the longest wraps to 4 at 32)
// REP's sub-tabs (Greg, 2026-11-22: the list got long): MSGS (the private messages), then a tab a level. repLines(sub):
// that tab's lines; a locked level says how it opens.
const REP_SUBS = [['pm', 'MSGS']].concat(BOARD_LEVELS.map((L, i) => [i + 1, L.name]));
const repPms = () => LEGACY.filter(u => u.pm && FEAT_BY_ID[u.pm] && (!u.needs || legacyLv(u.needs)) && (featDone(u.pm) || featProgress(FEAT_BY_ID[u.pm]) > 0));
const repSubPosts = sub => sub === 'pm' ? repPms() : sub <= boardLevel() ? LEGACY.filter(u => u.tier === sub) : [];
const repSubNew = sub => repSubPosts(sub).some(u => postUnseen(u.key));
function repLines(sub) {
  const lines = [], lvl = boardLevel();
  if (sub === 'pm') {
    const pms = repPms();
    lines.push({ hdr: 'PRIVATE MESSAGES', right: '' });
    if (!pms.length) lines.push({ note: 'none yet. feats open them.' });
    for (const u of pms) lines.push({ post: u });
    return lines;
  }
  const t = sub, L = BOARD_LEVELS[t - 1], posts = LEGACY.filter(u => u.tier === t), open = t <= lvl;
  lines.push({ hdr: `${t} ${L.name}`, right: !open ? 'locked' : posts.length ? `${boughtOn(t)}/${posts.length}` : '' });
  if (!open) { lines.push({ note: t === lvl + 1 ? `buy ${L.need - boughtOn(t - 1)} more on ${BOARD_LEVELS[t - 2].name} to open.` : `open ${BOARD_LEVELS[t - 2].name} first.` }); return lines; }
  if (!posts.length) lines.push({ note: 'nothing posted yet.' });
  for (const u of posts) lines.push({ post: u });
  return lines;
}
const repHdr = (t, right) => { const r = right ? ' ' + right + ' --' : ''; return ('-- ' + t + ' ').padEnd(32 - r.length, '-') + r; };
// NEMESIS: the corps you can pick (ones you've breached).
const nemesisPool = () => Object.keys(CORPS).filter(k => corpStat(k).breached > 0).sort((a, b) => CORPS[a].name.localeCompare(CORPS[b].name));
function stepNemesis(d) {
  const pool = nemesisPool();
  if (!pool.length) return Sound.deny();
  const i = pool.indexOf(save.nemesis);
  save.nemesis = pool[((i < 0 ? 0 : i + d) % pool.length + pool.length) % pool.length];
  if (save.deck && save.deck.off) save.deck.off = save.deck.off.filter(k => k !== 'nemesis');   // (picking one here turns it on: the deck's CPU can set it to none)
  persist(); Sound.tick();
}
// STATS: one column, values on the right, every other line shaded (under the feats list)
function boardStatItems() {
  return boardStatRows().map(([label, v], i) => {
    const val = typeof v === 'number' ? v.toLocaleString('en-US') : String(v);
    const s = label + ' '.repeat(Math.max(1, 32 - label.length - val.length)) + val;
    return { text: s, colorAt: k => k >= s.length - val.length ? C.bright : C.text, bgCol: i % 2 ? C.dim : null, bgA: 0.35 };
  });
}
// STATS: the record, one line each.
function boardStatRows() {
  const done = featsShown().filter(f => featDone(f.id)).length;
  return [
    ['runs', statOf('runs')], ['deaths', statOf('deaths')], ['cash-outs', statOf('cashouts')],
    ['corps breached', statOf('corps')], ['different corps', `${statOf('corpKinds')}/${Object.keys(CORPS).length}`],
    ['layers cleared', statOf('layers')], ['perfect layers', statOf('perfects')], ['best perfect streak', statOf('bestStreak')],
    ['deepest layer', statOf('bestDepth')], ['sectors cleared', statOf('sectors')], ['most sectors in a run', statOf('bestSectors')],
    ['ICE hits', statOf('ice')], ['credits earned', statOf('earned')], ['most credits held', statOf('bestHeld')],
    ['most spent in a run', statOf('bestSpent')], ['REP banked', statOf('repBanked')], ['gear used', statOf('gear')],
    ['ads closed', statOf('ads')], ['casts', statOf('casts')], ['phish landed', statOf('fish')], ['biggest catch', statOf('phishKB') ? fmtKB(statOf('phishKB')) : '-'],
    ['rivals beaten', HK_RIVALS.reduce((a, id) => a + statOf('hack:beat:' + id), 0)], ['crew called', HK_CREW.reduce((a, id) => a + statOf('hack:call:' + id), 0)], ['feats', `${done}/${featsShown().length}`],
  ];
}
// ---------- EFFECTS ----------
// YOU > EFFECTS (Greg, 2026-12-06): what's on for your runs, grouped by what it changes. INT, CREDITS and REP lead with
// a total, then what makes it up; MISC is the rest. The sources: THE BOARD's posts, the deck's chips a run gets
// (deckRunChips), the crew jacked in. The totals copy the code that makes them: engine/run.js startRun (INT: HARDENED;
// credits: SEED MONEY), engine/deck.js deckRunStart (DECK_INT, DECK_START_CR) and deckRunCarry (INSURANCE), engine/save.js
// repFor (CLOUT) and deck.js deckRepMult / deckCredits / LAST_WILL. Change one and change this; tests/effects.js holds
// the INT and credits totals to a real run's start. A post switched off on the deck still counts there, so here too.
const EFF_INT_TEXT = { ST0: 'skip boss: +1 INT' }, EFF_CR_TEXT = { HZ1: 'skip boss: 40cr' };   // (one line, no total)
const EFF_REP_TEXT = ['DM5', 'OB1', 'PD2'];   // (DEADMAN, OBITUARY, PADDING: their own text)
function boardEffects() {
  const rc = save.deck ? deckRunChips(null) : {}, keys = rc.keys || [], fr = { chips: keys }, done = new Set();
  const chipCol = k => rarityCol(DECK_CHIPS[k][2]);
  // a post, by its ladder's top rung bought (HARDENED III, not I)
  const post = (key, val, text) => {
    if (!legacyLv(key)) return null;
    const ks = [key].concat(LADDERS[key] || []).filter(k => postLv(k) > 0), u = LEGACY.find(p => p.key === ks[ks.length - 1]) || LEGACY.find(p => p.key === key);
    [key].concat(LADDERS[key] || []).forEach(k => done.add(k));
    return { name: u.name + (postOn(key) ? '' : ' (off)'), val, text, col: C.rep };
  };
  const chip = (k, val, text) => { done.add(k); return { name: DECK_CHIPS[k][0], val, text, col: chipCol(k) }; };
  const pct = m => (m >= 1 ? '+' : '-') + Math.round(Math.abs(m - 1) * 100) + '%';
  const groups = [];
  // INT: what a run starts with
  { const di = keys.reduce((a, k) => a + (DECK_INT[k] || 0), 0), total = Math.max(1, CONFIG.startIntegrity + legacyLv('hard') + di);
    const rows = [{ name: 'to start', val: String(CONFIG.startIntegrity), col: C.mid }, post('hard', '+' + legacyLv('hard'))];
    for (const k of keys) if (DECK_INT[k]) rows.push(chip(k, (DECK_INT[k] > 0 ? '+' : '') + DECK_INT[k]));
    rows.push(post('wind', null, 'heal 1 INT every new sector.'));
    for (const k of keys) if (EFF_INT_TEXT[k]) rows.push(chip(k, null, EFF_INT_TEXT[k]));
    groups.push({ name: 'INT', total: 'start ' + total, rows }); }
  // CREDITS: what a run starts with, then what earning pays
  { const lv = legacyLv('cash'), ins = save.deck && !st.practice ? save.deck.insured || 0 : 0;
    const total = 25 * lv + keys.reduce((a, k) => a + (DECK_START_CR[k] || 0), 0) + ins;
    const rows = [post('cash', `+${25 * lv}cr`)];
    for (const k of keys) if (DECK_START_CR[k]) rows.push(chip(k, `+${DECK_START_CR[k]}cr`));
    if (ins) rows.push({ name: 'INSURANCE payout', val: `+${ins}cr`, col: C.money });
    for (const k of keys) { const m = deckCredits(1000, { chips: [k] }) / 1000; if (m !== 1) rows.push(chip(k, 'earn ' + pct(m))); }
    const all = deckCredits(1000, fr) / 1000; if (all !== 1 && rows.filter(r => r && /^earn/.test(r.val || '')).length > 1) rows.push({ name: 'earning, in all', val: 'x' + all.toFixed(2), col: C.mid });
    for (const k of keys) if (EFF_CR_TEXT[k]) rows.push(chip(k, null, EFF_CR_TEXT[k]));
    groups.push({ name: 'CREDITS', total: `start ${total}cr`, rows }); }
  // REP: what a run banks, and what dying keeps
  { const total = (1 + 0.25 * legacyLv('clout')) * deckRepMult(fr);
    const rows = [post('clout', pct(1 + 0.25 * legacyLv('clout')))];
    for (const k of keys) { const m = deckRepMult({ chips: [k] }); if (m !== 1) rows.push(chip(k, pct(m))); }
    rows.push(post('dms', `dying keeps ${Math.round(LAST_WILL[Math.min(3, legacyLv('dms'))] * 100)}%`));
    for (const k of keys) if (EFF_REP_TEXT.includes(k)) rows.push(chip(k, null, DECK_CHIPS[k][6]));
    groups.push({ name: 'REP', total: total !== 1 ? 'x' + total.toFixed(2) : '', rows }); }
  // MISC: the rest of what's on
  { const rows = [];
    for (const k of keys) if (!done.has(k)) rows.push(chip(k, null, DECK_CHIPS[k][6]));
    for (const u of LEGACY) {
      if (u.ladder || u.crew || done.has(u.key) || !legacyLv(u.key) || ((u.chip || u.key === 'oneup') && save.deck)) continue;   // (a post that gives a chip: its chip, when it's in; 1UP's comes with the deck: deckGift)
      const r = post(u.key, null, ''), ks = [u.key].concat(LADDERS[u.key] || []).filter(k => postLv(k) > 0), top = LEGACY.find(p => p.key === ks[ks.length - 1]);
      r.text = top.levels ? top.levels[Math.min(postLv(top.key), top.levels.length) - 1] : top.desc; rows.push(r);
    }
    for (const [id, lv] of Object.entries(rc.crew || {})) rows.push({ name: HACKERS[id].name + (lv > 1 ? ' LVL 2' : ''), text: DECK_JACKS[id][lv - 1] + '.', col: C.accent });
    groups.push({ name: 'MISC', total: '', rows }); }
  for (const g of groups) g.rows = g.rows.filter(Boolean);
  return groups.filter(g => g.rows.some(r => r.col !== C.mid));   // (INT's "to start" alone isn't an effect)
}
// EFFECTS as scrollArea rows: a header with its total, then a row a thing (its number on the right), or two (its text
// under its name; a long one scrolls). Names in their colors: a chip's rarity, a post's REP, the crew's accent.
function boardEffectItems(t0) {
  const W = 32, ox = Math.floor((L.wc - W) / 2), items = [];
  for (const g of boardEffects()) {
    if (items.length) items.push({ text: '' });
    const r = g.total ? ` ${g.total} --` : '', h = `-- ${g.name} `.padEnd(W - r.length, '-') + r;
    items.push({ text: h, colorAt: i => i >= W - r.length + 1 && i < W - 3 ? C.bright : C.mid });
    g.rows.forEach((w, i) => {
      if (w.val != null) { const v = w.val, n = w.name.slice(0, W - v.length - 1), s = n + ' '.repeat(W - n.length - v.length) + v; items.push({ text: s, colorAt: k => k >= W - v.length ? C.bright : w.col }); return; }
      items.push({ text: w.name.slice(0, W).padEnd(W), col: w.col });   // (padded: a short row is centered)
      const tx = '  ' + w.text;
      items.push(tx.length <= W ? { text: tx.padEnd(W), col: C.text } : { h: 1, draw: (ctx, y) => ctx.put(ox + 2, y, FX.ticker(w.text, W - 2, t0 + i * 700, ctx.now, 6), C.text, 'ui') });
    });
  }
  if (!items.length) items.push({ text: 'nothing on yet.'.padEnd(W), col: C.mid }, { text: 'buy posts on REP, slot chips in'.padEnd(W), col: C.dim }, { text: 'your deck.'.padEnd(W), col: C.dim });
  return items;
}
// The logo picker: yours, plus hacker logos you've met (still locked, they show with a banner on the card).
const pickerLogos = () => ART_LOGOS.filter(l => logoUnlocked(l) || (l.kind === 'hacker' && hkMet(l.hacker)));
function stepBoardLogo(prof, d) {
  const list = pickerLogos(), i = list.findIndex(l => l.id === logoOf(prof.logo).id);
  const l = list[((i < 0 ? 0 : i + d) % list.length + list.length) % list.length];
  if (logoUnlocked(logoOf(prof.logo))) prof.goodLogo = logoOf(prof.logo).id;
  prof.logo = l.id;
  if (logoUnlocked(l)) prof.goodLogo = l.id;
  persist(); Sound.tick();
}
// Off YOU (or out of THE BOARD) on a locked logo: back to the last one you could wear.
function boardFixLogo() {
  const prof = profile();
  if (!logoUnlocked(logoOf(prof.logo))) { prof.logo = prof.goodLogo && LOGO_BY_ID[prof.goodLogo] ? prof.goodLogo : randomLogo(); persist(); }
}
const lockedLogoText = l => { const f = FEATS.find(x => x.logo === l.hacker); return f ? `LOCKED: ${f.text.replace(/\.$/, '').toUpperCase()} ${featProgress(f)}/${featNeed(f)}` : 'LOCKED'; };
// CREW: your crew as cards (face, name, level, what they do, LVL 2), then the ones you've called who aren't crew yet.
function crewItems() {
  const items = [], ink = hkInk;
  const crew = HK_CREW.filter(hkCrewOn), called = HK_CREW.filter(id => !hkCrewOn(id) && statOf('hack:call:' + id) > 0);
  if (!crew.length) items.push({ text: 'no crew yet.', col: C.mid }, { text: 'CALL gear brings in a hacker.', col: C.dim }, { text: 'call one 5 times: they can join.', col: C.dim }, { text: '' });
  for (const id of crew) {
    const d = HACKERS[id], face = (ART_FACES[id] || { art: ['', '', ''] }).art, lv2 = hkLvl2(id), col = ink(id);
    const what = wrapText(d.shtick, 24);
    const row = (k, txt, c2) => { const fl = (face[k] || '').padEnd(5); const line = (' ' + fl + '  ' + txt).padEnd(32); return { text: line, colorAt: i => i >= 1 && i < 6 ? col : c2 || C.text, bold: k === 0 }; };
    items.push(row(0, `${d.name.padEnd(14)}${lv2 ? 'LVL 2' : 'LVL 1'}`, C.bright), row(1, what[0] || ''), row(2, what[1] || ''));
    const f = FEAT_BY_ID['call10_' + id];
    // (its LVL 2, under the name: col 8, 24 wide. Long: a ticker. Not yet: the count on the right. Greg, 2026-12-02)
    const l2 = lv2 ? 'LVL 2: ' + d.lvl2 : featDone(f.id) ? 'LVL 2 is on THE BOARD > REP.' : 'LVL 2:' + (featProgress(f) + '/' + featNeed(f) + ' calls').padStart(18);
    items.push({ text: (' '.repeat(8) + (l2.length > 24 ? FX.ticker(l2, 24, 0, performance.now(), 6) : l2)).padEnd(32), col: lv2 ? C.accent : C.mid });
    items.push({ text: '' });
  }
  if (called.length) {
    items.push({ text: '-- called, not crew yet '.padEnd(32, '-'), col: C.mid });
    for (const id of called) { const f = FEAT_BY_ID['call_' + id], n = featProgress(f) + '/' + featNeed(f) + ' calls'; items.push({ text: HACKERS[id].name.padEnd(32 - n.length) + n, col: C.text }); }   // (the count on the right, no bar)
  }
  return items;
}
// A BOARD tab with something new on it: a * after its name (THE BOARD's tabs, and your deck's copy of them: engine/deck.js deckHeader)
const boardStar = k => (k === 'feats' && Object.keys(save.unseen || {}).length > 0) || (k === 'rep' && repNew()) || (k === 'you' && save.newTitle) || (k === 'quests' && questsNew());
// THE BOARD > YOU: the card color picker, COLORS (Greg, 2026-11-30: batch 5). Tap the color's name: a box over the card with
// every card color in a grid of 4 (Greg: 4 across, 8 down, boxed), a swatch each (its name, on its colors, moving if it
// moves), yours in brackets, the locked ones dim (CHROMATOPHORE opens them). A tap makes it yours; DONE, [X] or Esc
// closes it (or a double tap on a swatch: take it and close). A locked one, tapped: its name, a button to the feat
// that opens it (FEATS) and one to CHROMATOPHORE (REP) (Greg, 2026-11-30: not a long message). Under the grid: the one you're on, and if it moves.
const CP_COLS = 4, CP_W = 7, CP_TAP = { k: -1, t: 0 }, CP_PEEK = { i: -1 };   // (PEEK: the locked one tapped, shown under the grid)
const cpGridRows = () => Math.ceil(PLAYER_STYLES.length / CP_COLS) * 2 - 1;
const colorPickRows = () => cpGridRows() + 9;   // the top, a gap, the grid (a row and a gap each), a gap, the name, 2 rows (a locked one's buttons), a gap, DONE, the bottom
const cpLabel = n => { const t = n.length > CP_W ? n.slice(0, CP_W - 1) + '.' : n, l = Math.floor((CP_W - t.length) / 2); return (' '.repeat(l) + t).padEnd(CP_W); };
// A feat's color on the FEATS page: 'color:' and the color's swatch, the picker's look (on its colors, moving if it moves)
function featColorRow(ctx, y, name) {
  const s = PLAYER_STYLES.find(q => q.name === name); if (!s) return;
  const lab = 'color: ', text = ' ' + name + ' ', x0 = Math.floor((L.wc - lab.length - text.length) / 2), x = x0 + lab.length;
  ctx.put(x0, y, lab, C.rep, 'board');
  ctx.bg(x, y, text.length, s.bg, 1);
  const from = ctx.cells ? ctx.cells.length : null;
  ctx.put(x, y, text, s.fg, 'board', true);
  styleFx(ctx, s, x, y, text, 0, 1, from);
}
function drawColorPick(ctx, y0, prof, done, go) {
  const { put, bg, addHit } = ctx, hl = ctx.hl || (() => {});
  const gw = CP_COLS * (CP_W + 1) - 1, bw = gw + 4, bx = Math.floor((L.wc - bw) / 2), x0 = bx + 2, h = colorPickRows();
  // the box (like the deck's popups): a frame, the title on its top, [X] at the right (engine/popup.js popupBox). It
  // takes your card's place, so nothing's behind it to dim; a tap off it (beside it, under it) closes it. (The hit goes
  // first: the swatches and buttons, added after, win.)
  addHit(0, y0, L.wc, L.hc - y0, { kind: 'btn', id: 'cpoff', onTap: done, noFocus: true });
  popupBox(popupPen(ctx, 'board'), bx, y0, bw, h, { kind: false, col: C.mid, title: ' COLORS ', titleCol: C.bright, close: done, closeId: 'cpx' });
  const n = PLAYER_STYLES.length;
  for (let i = 0; i < n; i++) {
    const s = PLAYER_STYLES[i], x = x0 + (i % CP_COLS) * (CP_W + 1), y = y0 + 2 + Math.floor(i / CP_COLS) * 2, open = styleOpen(i), text = cpLabel(s.name);
    if (open) {
      bg(x, y, CP_W, s.bg, 1);
      const from = ctx.cells ? ctx.cells.length : null;
      put(x, y, text, s.fg, 'board', true);
      styleFx(ctx, s, x, y, text, 0, 1, from);
    } else { bg(x, y, CP_W, mixHex(C.bg, s.bg, 0.35), 1); put(x, y, text, C.dim, 'board'); }
    if (i === prof.style) { put(x - 1, y, '[', C.accent, 'board', true); put(x + CP_W, y, ']', C.accent, 'board', true); }
    hl(x, y, CP_W, 1, 'cpk' + i);
    addHit(x, y, CP_W, 1, { kind: 'btn', id: 'cpk' + i, onTap: () => {
      if (!open) { CP_PEEK.i = i; Sound.deny(); return; }   // (locked: under the grid, its name and the ways to it)
      CP_PEEK.i = -1;
      const dbl = popupDouble(CP_TAP, i);   // a double tap: take it and close (Greg, 2026-11-30; engine/render.js)
      if (prof.style !== i) { prof.style = i; persist(); Sound.tick(); }
      if (dbl) done();
    } });
  }
  const yb = y0 + 2 + cpGridRows() + 1, me = styleOf(prof.style), mid = t => Math.floor((L.wc - t.length) / 2);
  const btn = (yy, t, id, fn) => { const bx2 = mid(t); hl(bx2, yy, t.length, 1, id); put(bx2, yy, t, C.accent, 'board', true); addHit(bx2, yy, t.length, 1, { kind: 'btn', id, onTap: fn }); };
  const pk = PLAYER_STYLES[CP_PEEK.i];
  if (pk && !styleOpen(CP_PEEK.i)) {   // a locked one: its name, then the feat that opens it (a button to it; one you haven't found: says so) and CHROMATOPHORE
    const lab = pk.name + '  · locked'; put(mid(lab), yb, lab, C.dim, 'board', true);
    const ft = pk.feat && FEAT_BY_ID[pk.feat];
    if (ft && featShown(ft)) btn(yb + 1, '[ ' + ft.name + ' > ]', 'cpfeat', () => go && go.feat(ft.id));
    else if (ft) { const t = "a feat you haven't found yet"; put(mid(t), yb + 1, t, C.dim, 'board'); }
    btn(yb + 2, '[ CHROMATOPHORE > ]', 'cpchroma', () => go && go.post('chroma'));
  } else { const lab = me.name + (me.fx ? '  · it moves' : ''); put(mid(lab), yb, lab, C.text, 'board', true); }
  btn(yb + 4, '[ DONE ]', 'cpdone', done);
}
function openBoard(tab) {
  featSweep();   // SYSOP, MK IV, COLLECTOR, MOVED IN: saves from before those feats get them here (engine/feats.js)
  helloStart();   // HELLO WORLD: a save already at SYSOP with G0D beaten gets b0y's call here (engine/quests.js)
  if (!tab) tab = Object.keys(save.unseen || {}).length ? 'feats' : 'rep';
  const featS = { top: 0 }, statS = { top: 0 }, repS = { top: 0 }, crewS = { top: 0 };
  // REP starts on the first new post (or the first post)
  // (REP opens on the tab with something new, else your access level)
  let repSub = (REP_SUBS.find(([k]) => repSubNew(k)) || [boardLevel()])[0];
  const repFirst = () => { const ls = repLines(repSub), i = ls.findIndex(l => l.post && postUnseen(l.post.key)); return i >= 0 ? i : ls.findIndex(l => l.post); };
  let repSel = repFirst(), repTick = {};
  scrollFollow(repS, repSel, repLines(repSub).length, REP_LIST_ROWS);
  const setRepSub = (k, d) => { if (k === repSub) return; tabSlide(d || Math.sign(REP_SUBS.findIndex(s => s[0] === k) - REP_SUBS.findIndex(s => s[0] === repSub)), 'rps_' + repSub); repSub = k; repS.top = 0; repSel = repFirst(); scrollFollow(repS, repSel, repLines(repSub).length, REP_LIST_ROWS); Sound.tick(); };
  // FEATS starts on the first new one (or the first feat)
  let featSel = (() => { const ls = featLines(), i = ls.findIndex(l => l.f && featUnseen(l.f.id)); return i >= 0 ? i : ls.findIndex(l => l.f); })();
  scrollFollow(featS, featSel, featLines().length, FEAT_LIST_ROWS);
  let colorPick = false;   // YOU: the card color picker is open (in place of the card)
  let youSub = 'card', effT0 = performance.now();
  const effS = { top: 0 };
  const setYouSub = (k, d) => { if (k === youSub) return; tabSlide(d || Math.sign(YOU_SUBS.findIndex(s => s[0] === k) - YOU_SUBS.findIndex(s => s[0] === youSub)), 'yus_' + youSub); youSub = k; colorPick = false; effS.top = statS.top = 0; effT0 = performance.now(); Sound.tick(); };
  // the picker's ways to a locked color: its feat on FEATS, CHROMATOPHORE on REP (that tab, that line picked)
  const colorGo = {
    feat: id => { const ls = featLines(), i = ls.findIndex(l => l.f && l.f.id === id); if (i < 0) return; featSel = i; scrollFollow(featS, featSel, ls.length, FEAT_LIST_ROWS); setTab('feats'); },
    post: key => { const u = LEGACY.find(p => p.key === key); if (!u) return; repSub = u.tier; repS.top = 0; const ls = repLines(repSub), i = ls.findIndex(l => l.post && l.post.key === key); repSel = i >= 0 ? i : repFirst(); scrollFollow(repS, repSel, ls.length, REP_LIST_ROWS); setTab('rep'); },
  };
  const setTab = (k, d) => { if (k === tab) return; if (tab === 'you') boardFixLogo(); tabSlide(d || Math.sign(BOARD_TABS.findIndex(b => b[0] === k) - BOARD_TABS.findIndex(b => b[0] === tab)), 'tbf'); tab = k; colorPick = false; Sound.tick(); if (k === 'you') seeTitles(); };
  if (tab === 'you') seeTitles();
  const back = () => { boardFixLogo(); swapTo(showTitle); };
  const buy = u => {   // (engine/save.js buyPost)
    const lv = postLv(u.key), why = buyPost(u);
    if (why) { Sound.deny(); setMsg('> ' + why, C.danger); return; }
    Sound.buy();
    setMsg(`> ${u.name.toLowerCase()} unlocked${u.costs.length > 1 ? `: level ${lv + 1}` : ''}.`, C.rep);
  };
  deckEnsure();   // USER and no deck yet (a save from before the deck): it's yours now, and POPS calls (engine/deck.js)
  openPanel('THE BOARD', (T, B, X, panel) => {   // (panel: the lines drawn so far; FEATS moves its details under the list)
    st.scroll = null;
    T('+------------------------------+', C.dim);
    X({ text: '|  T H E   B O A R D   //  BBS |', colorAt: i => i === 0 || i === 31 ? C.dim : C.rep, bold: true });
    T('+------------------------------+', C.dim);
    const star = boardStar;
    // Two rows of tabs (Greg, 2026-11-20): YOU REP DECK over FEATS CREW QUESTS. DECK isn't a tab: it opens your deck
    // (full screen). The row takes the blank line that sat under the tabs, so the body doesn't move.
    { const tb = ([k, label, id]) => ({ text: `[${label}${star(k) ? '*' : ''}]`, id, sel: tab === k, onTap: () => setTab(k) });
      const by = k => BOARD_TABS.find(b => b[0] === k);
      const top = ['you', 'rep'].map(k => tb(by(k)));
      if (save.deck) top.push({ text: save.deck.popsSeen ? '[DECK]' : '[DECK*]', id: 'tbd', onTap: () => { boardFixLogo(); openDeck(); } });   // (engine/deck.js) (its * till you've opened it: Greg, 2026-11-21)
      X({ gap: 1, row: top });
      X({ gap: 1, row: ['feats', 'crew', 'quests'].map(k => tb(by(k))) }); }
    let used = 0;
    const t = (s, c) => { T(s, c); used++; }, x = o => { X(o); used += o.box ? (o.sub ? 4 : 3) : 1; };

    if (tab === 'you' && !colorPick) x({ h: 1, draw: (ctx, y) => drawSubTabs(ctx, y, YOU_SUBS.map(([k, label]) => ({ id: 'yus_' + k, text: label, on: youSub === k, onTap: () => setYouSub(k) })), 0) });
    if (tab === 'you' && youSub === 'effects') scrollArea(x, t, effS, boardEffectItems(effT0), BOARD_BODY - used, 'ef');   // (boardEffects)
    else if (tab === 'you' && youSub === 'stats') scrollArea(x, t, statS, boardStatItems(), BOARD_BODY - used, 'st');   // the record
    else if (tab === 'you') {
      // your card, all in your player color: logo, name, title, record
      const prof = profile(), sty = styleOf(st.cardTry != null && st.cardTry >= 0 ? st.cardTry : prof.style), W = 32;   // (cardTry: the editor's FX tab showing a card color)
      const mid = (s, w = W) => { const l = Math.max(0, Math.floor((w - s.length) / 2)); return (' '.repeat(l) + s).padEnd(w).slice(0, w); };
      if (colorPick) { x({ h: colorPickRows(), draw: (ctx, y) => drawColorPick(ctx, y, prof, () => { colorPick = false; Sound.tick(); }, colorGo) }); used += colorPickRows() - 1; for (; used < BOARD_BODY; used++) T(''); T(''); return; }   // (the board's own padding, as at its end)
      const cardRows = hackerArt(prof.logo).length + 6;
      let cr = 0; const cardAll = [];   // (every row's text: an effect can cross rows, BLOOD's drips)
      const card = (s, bold = false) => { cardAll[cr] = mid(s); x({ text: mid(s), col: sty.fg, bgCol: sty.bg, bold, sty, fxRow: cr++, fxRows: cardRows, fxAll: cardAll }); };   // (sty: a color that moves: engine/multiplayer.js styleFx)
      const ttl = titleOf(prof);
      card('');
      const locked = !logoUnlocked(logoOf(prof.logo));
      hackerArt(prof.logo).forEach((l, k) => { if (locked && k === 3) { cardAll[cr++] = ''; x({ text: mid(lockedLogoText(logoOf(prof.logo)).slice(0, W)), col: C.bg, bgCol: C.danger, bold: true }); } else card(l, true); });
      card(`${logoMark(prof.logo)} ${prof.name}`, true);
      card(ttl ? `"${ttl}"` : '');
      card(`access ${accessName()}`);
      card(`best ${pad2(save.best)}   runs ${save.runs}   wins ${save.wins}`);
      card('');
      t('');
      const pick = (label, name, idp, step, open) => x({ gap: 1, row: [{ text: label.padEnd(5) },
        { text: '[ < ]', id: idp + 'L', onTap: () => step(-1) }, { text: mid(name, 15), id: idp + 'N', onTap: open || (() => step(1)) }, { text: '[ > ]', id: idp, onTap: () => step(1) }] });
      pick('logo', logoOf(prof.logo).name, 'plogo', d => stepBoardLogo(prof, d));
      pick('title', ttl || 'none yet', 'ptitle', d => stepTitle(prof, d));
      pick('color', sty.name, 'pcolor', d => { prof.style = stepStyle(prof.style, d); persist(); Sound.tick(); }, () => { colorPick = true; CP_PEEK.i = -1; Sound.ui(); });   // (locked colors: CHROMATOPHORE; a tap on the name: the picker)
      t('');
      x({ row: [
        { text: '[ NEW NAME ]', id: 'pname', onTap: () => { prof.name = randomName(); persist(); Sound.tick(); } },
        { text: '[ RANDOMIZE ALL ]', id: 'prand', onTap: () => { randomizeProfile(prof); Sound.ui(); } },
      ] });
      if (save.deck) { t(''); x({ row: [{ text: '[ YOUR DECK ]', id: 'pdeck', onTap: () => { boardFixLogo(); openDeck(); } }] }); }   // (engine/deck.js)
    } else if (tab === 'rep') {
      // the posts (scrolling), then the picked one with its BUY box under it
      const lines = repLines(repSub);
      if (!lines[repSel] || !lines[repSel].post) repSel = lines.findIndex(l => l.post);
      const u = repSel >= 0 ? lines[repSel].post : null;
      if (u) seePost(u.key);   // looked at: its * goes
      x({ text: `REP ${save.rep || 0}   //   access ${accessName()}`, colorAt: i => i < 4 + String(save.rep || 0).length ? C.rep : C.mid, bold: true });
      // the sub-tabs (engine/textboard.js drawSubTabs): a * on one with a new post
      x({ h: 1, draw: (ctx, y) => drawSubTabs(ctx, y, REP_SUBS.map(([k, label]) => ({ id: 'rps_' + k, text: (repSubNew(k) ? '*' : '') + label, on: repSub === k, onTap: () => setRepSub(k) })), 0) });
      const items = lines.map((l, i) => {
        if (l.hdr) return { text: repHdr(l.hdr, l.right), col: l.right === 'locked' ? C.dim : C.mid };
        if (l.note) return { text: ('   ' + l.note).padEnd(32), col: C.dim };
        const p = l.post, lv = postLv(p.key), max = lv >= p.costs.length, cost = p.costs[lv], open = postOpen(p);
        const lvTxt = p.costs.length > 1 ? ` ${'#'.repeat(lv)}${'-'.repeat(p.costs.length - lv)}` : '';
        const fe = p.pm && FEAT_BY_ID[p.pm], wait = !max && postNeeds(p);   // (wait: the one before it isn't bought: greyed, like no REP. Greg, 2026-11-29)
        return { list: true, id: 'lg' + i, onTap: () => { repSel = i; Sound.tick(); }, sel: i === repSel,
          name: (postUnseen(p.key) ? '*' : '') + p.name + lvTxt, col: max ? C.accent : !open || wait ? C.mid : lv ? C.text : C.bright,
          right: !open ? `${featProgress(fe)}/${featNeed(fe)}` : max ? 'OWNED' : `${cost} REP`,   // (locked: just 5/10, no #####-----: the name needs the room. Greg, 2026-11-24 / 11-29)
          rightCol: max ? C.accent : !open ? C.mid : (save.rep || 0) >= cost && !wait ? C.rep : C.dim, tint: max ? C.accent : null };
      });
      scrollArea(x, t, repS, items, REP_LIST_ROWS, 'rl');
      if (!u) { t(SEP, C.dim); for (let k = 0; k < 5 + REP_DESC_ROWS; k++) t(''); t(SEP, C.dim); return; }   // (a locked level, or no messages yet: as tall as a post's card, name + text + its line + the BUY box, so nothing moves)
      const lv = postLv(u.key), max = lv >= u.costs.length, cost = u.costs[lv], open = postOpen(u);
      t(SEP, C.dim);
      x({ text: u.name, col: C.bright, bold: true });
      const desc = u.secret && !lv ? u.secret : u.levels ? u.levels[Math.min(lv, u.levels.length - 1)] : u.desc,   /* (secret: engine/save.js DEVELOPER) */ dl = wrapText(desc, 32);
      // Up to 4 rows: the longest post needs 4 (Greg, 2026-11-23: they were cut off at 2). Always 4, so BUY stays put.
      for (let k = 0; k < REP_DESC_ROWS; k++) t(dl[k] || '', C.text);
      // the line under it: how it opens, its steps, or what it holds (LOCKER, NEMESIS)
      if (!open) { const o = `opens: ${FEAT_BY_ID[u.pm].text}`, t0 = repTick.k === u.key ? repTick.t0 : (repTick = { k: u.key, t0: performance.now() }).t0;   // (a long one scrolls: audit 2026-11-23)
        if (o.length <= 32) t(o, C.mid); else x({ h: 1, draw: (ctx, y) => ctx.put(Math.floor((L.wc - 32) / 2), y, FX.ticker(o, 32, t0, ctx.now, 6), C.mid, 'ui') }); }
      else if (u.key === 'nemesis' && lv) {
        const pool = nemesisPool();
        if (!pool.length) t('breach a corp first.', C.mid);
        else x({ gap: 1, row: [{ text: '[ < ]', id: 'nemL', onTap: () => stepNemesis(-1) }, { text: (CORPS[save.nemesis] ? CORPS[save.nemesis].name : '?').slice(0, 16).padEnd(16), id: 'nemN', onTap: () => stepNemesis(1) }, { text: '[ > ]', id: 'nemR', onTap: () => stepNemesis(1) }] });
      } else if (postNeeds(u)) t(`needs ${(LEGACY.find(p => p.key === u.needs) || {}).name} first.`, C.mid);
      else t(u.costs.length > 1 ? `level ${lv} of ${u.costs.length}` : '', C.mid);
      if (!open) { t(''); t('a private message. not yet.', C.dim); t(''); }
      else if (max) { t(''); t(u.gift ? 'a gift for beating G0D. yours.' : 'owned.', C.accent); t(''); }   // (gift: the ending's, engine/save.js GIFT_POSTS)
      else x({ box: true, text: `B U Y  ${cost} REP`, id: 'buy', onTap: () => buy(u), minW: 20, disabled: (save.rep || 0) < cost || postNeeds(u) });
      t(SEP, C.dim);
    } else if (tab === 'feats') {
      // the picked feat on top, the list (scrolling) under it
      const lines = featLines(), done = featsShown().filter(f => featDone(f.id)).length;
      if (!lines[featSel] || !lines[featSel].f) featSel = lines.findIndex(l => l.f);
      const f = lines[featSel].f;
      seeFeat(f.id);   // looked at: its * goes
      t(`${done} of ${featsShown().length} done`, C.mid);
      const d0 = panel.length;   // (the picked feat: drawn here, moved under the list, like every list: Greg, 2026-11-23)
      t(SEP, C.dim);
      x({ text: f.name, col: featDone(f.id) ? C.rep : C.bright, bold: true });
      { const fl = wrapText(f.text, 34); t(fl[0] || '', C.text); t(fl[1] || '', C.text); }   // (2 rows: some run to 45)
      t(featProgText(f), featDone(f.id) ? C.rep : C.mid);
      // what it gives, a row each (Greg, 2026-11-30): gives / title: "..." / color: and the color's swatch, moving like
      // the picker's. Always 3 rows, so the list under it doesn't jump.
      { const rows = (f.title ? [{ t: `title: "${f.title}"` }] : []).concat(featColors(f.id).map(n => ({ color: n })));
        t(rows.length ? 'gives' : '', C.mid);
        for (let k = 0; k < 2; k++) { const r = rows[k]; if (r && r.color) x({ h: 1, draw: (ctx, y) => featColorRow(ctx, y, r.color) }); else t(r ? r.t : '', C.rep); } }
      t(SEP, C.dim);
      const d1 = panel.length;
      const items = lines.map((l, i) => l.hdr
        ? { text: ('-- ' + l.hdr + ' ').padEnd(32, '-'), col: C.mid }
        : { list: true, id: 'ft' + i, onTap: () => { featSel = i; Sound.tick(); }, sel: i === featSel,
          name: (featUnseen(l.f.id) ? '*' : '') + l.f.name, col: featDone(l.f.id) ? C.rep : C.bright,
          right: featProgText(l.f), rightCol: featDone(l.f.id) ? C.rep : C.mid });
      scrollArea(x, t, featS, items, FEAT_LIST_ROWS, 'fl');
      panel.push(...panel.splice(d0, d1 - d0));
    } else if (tab === 'crew') {
      scrollArea(x, t, crewS, crewItems(), BOARD_BODY, 'cl');
    } else if (tab === 'quests') questBoardLines(t, x);   // engine/quests.js
    for (; used < BOARD_BODY; used++) T('');
    T('');
  }, '> connected to the board.', { full: true, top: { text: '[< TITLE]', onTap: back } });
  // keys: left / right = tabs, up / down = the list (REP, FEATS) or scroll (STATS), esc = back
  st.keyHandler = k => {
    if (k === 'escape' && colorPick) { colorPick = false; Sound.tick(); return true; }   // (the color picker first)
    if (k === 'escape') { back(); return true; }
    // The arrows (the UI pass, Greg 2026-11-30): a cursor over the tabs and the list (engine/textboard.js tabKeys). REP's
    // levels are its sub-tabs. In a list, up / down move through it, and up from its first entry goes to the tabs.
    // YOU, CREW and QUESTS: up / down go through their buttons the usual way, up from the first goes to the tabs.
    const move = d => {
      const list = (lines, isPick, selNow, setSel, area, rows) => {
        const picks = lines.map((l, i) => isPick(l) ? i : -1).filter(i => i >= 0), j = picks.indexOf(selNow);
        if (!picks.length) return d > 0;
        if (d < 0 && j <= 0) return false;
        const nx = picks[clamp(j + d, 0, picks.length - 1)]; setSel(nx);
        scrollFollow(area, nx, lines.length, rows); Sound.tick();
        return true;
      };
      if (tab === 'rep') return list(repLines(repSub), l => l.post, repSel, v => { repSel = v; }, repS, REP_LIST_ROWS);
      if (tab === 'feats') return list(featLines(), l => l.f, featSel, v => { featSel = v; }, featS, FEAT_LIST_ROWS);
      if (tab === 'you' && youSub !== 'card') { const a = youSub === 'effects' ? effS : statS; if (d < 0 && !(a.top > 0)) return false; if (st.scroll) st.scroll(d); return true; }   // (EFFECTS, STATS: the arrows scroll)
      // the others: their buttons, top to bottom (not the tabs, the way out or DECK). QUESTS: the list first (engine/quests.js
      // questListStep), then the picked quest's buttons under it; up from the first of those comes back to the list.
      const tabIds = BOARD_TABS.map(b => b[2]).concat(['tbd', 'back']);
      const btns = (st.focusables || []).map(f => f.id).filter(id => id && !tabIds.includes(id) && !/^(rps_|yus_|qpick_|qlup|qldn)/.test(id)), i = btns.indexOf(st.kbFocus);
      if (tab === 'quests' && i < 0) {
        if (questListStep(d)) return true;
        if (d < 0) return false;
        if (btns.length) { st.kbFocus = st.hoverBtn = btns[0]; Sound.tick(); }
        return true;
      }
      if (d > 0) { if (i < btns.length - 1) { st.kbFocus = st.hoverBtn = btns[i + 1]; Sound.tick(); } return true; }
      if (i > 0) { st.kbFocus = st.hoverBtn = btns[i - 1]; Sound.tick(); return true; }
      if (tab === 'quests' && i === 0) { st.kbFocus = st.hoverBtn = null; Sound.tick(); return true; }
      return false;
    };
    const ri = REP_SUBS.findIndex(s => s[0] === repSub);
    return tabKeys(k, {
      main: { ids: BOARD_TABS.map(b => b[2]), on: BOARD_TABS.findIndex(b => b[0] === tab), go: (i, d) => setTab(BOARD_TABS[i][0], d) },
      sub: tab === 'rep' ? { ids: REP_SUBS.map(s => 'rps_' + s[0]), on: ri, go: (i, d) => setRepSub(REP_SUBS[i][0], d) }
        : tab === 'you' ? { ids: YOU_SUBS.map(s => 'yus_' + s[0]), on: YOU_SUBS.findIndex(s => s[0] === youSub), go: (i, d) => setYouSub(YOU_SUBS[i][0], d) } : null,
      move,
    });
  };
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

