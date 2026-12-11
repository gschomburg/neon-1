// NeoN+1 sneakernet/loadout.js: THE LOADOUT, the start of a SNEAKERNET run (the merge's step 7; the mockup:
// docs/mockups/skilltree_drum_v6.html, its second phone, Greg's picks). Sub-tabs: a kit for each tree (its icon), then
// CUSTOM. Each shows the same rows: AUG, AUG, TOOL, TOOL, SKILLS. A kit has one augment (its second AUG row: custom
// only), lends you two skills and gives two tools; CUSTOM's rows step through what you own ([<] [>]). The card shows the
// row you touched. The big button, as the game's: O F F I C E V E R S E, - dive in -.
// The skill tree's palette (SNK.TREE_PAL, sneakernet/drum.js). SNK.makeLoadout(env) gives the screen: { draw(now),
// tap(x, y), key(k) }. env (sneakernet.js screens): put, fill, TREES, NODES, CHIPS, ITEMS, KITS, owns, ownedAugs,
// ownedSkills, tools (the ones you can take), custom ({ p: [aug, aug], g: [tool, tool] }), kit (the one you had), go(kit:
// a kit's key or 'CUSTOM'), back, rep. Loads after drum.js, before sneakernet.js.
// env.lite (the training's kit pick, Greg 2026-12-02: the same screen, fewer kits): { [kit]: { name, about, lend } }:
// only those kits (env.KITS), their LITE versions (no augment, no tools: found on the way), no CUSTOM, no BACK.
'use strict';
NEON_FILES.push(['sneakernet/loadout.js', 'v16.97']);
var SNK = window.SNK = window.SNK || {};

// each kit's line on its tab (by its key: sneakernet/data/chips.js NK1-NK5)
SNK.KIT_ABOUT = {
  NK1: "slip through unseen: SHADOW, and two of HIDDEN's skills on loan.",
  NK5: "see it all coming: TAGGED, and two of ECHO's skills on loan.",
  NK2: "work the TERMINALs: GLITCH, and two of HACK's on loan.",
  NK3: "go through them: TURNCOAT, and two of TOUGH's skills on loan.",
  NK4: "in and out fast: SPRINTER, and two of QUICK's skills on loan.",
  CUSTOM: 'build your own: 2 augments, 2 tools, and every skill you own. unlock more in the tree.',
};
SNK.CUSTOM_ICON = ['.-.', '(+)', "'-'"];   // (CUSTOM's tab: build your own)
// CUSTOM's name (Greg, 2026-12-06; docs/SNEAKERNET.md "CUSTOM's name"). A combo of its augments and tools has a name
// of its own, in any order: the first in COMBO_NAMES that matches (two augments, then an augment and a tool, then two
// tools). Else the first augment's name, else TEMP. 9 letters at most: the run's header puts ALERT after it.
SNK.AUG_NAMES = { NPJ: 'SHINOBI', NPH: 'WRAITH', NPC: 'AHAB', NPW: 'INSPECTOR', NPK: 'PUNK', NPE: 'MECHANIC', NP7: 'MASK',
  NPG: 'LOCKJAW', NP4: 'RABBIT', NPZ: 'JOHNNY' };   // (SHADOW, FADE, TAGGED, LOADING, GLITCH, SABOTEUR, TURNCOAT, LONG ARM, SPRINTER, SPAM)
SNK.COMBO_NAMES = [
  // two augments: a tree's pair, then across trees
  ['PHANTOM', 'NPJ', 'NPH'], ['ORACLE', 'NPC', 'NPW'], ['GREMLIN', 'NPK', 'NPE'], ['BULLDOG', 'NP7', 'NPG'], ['BLUR', 'NP4', 'NPZ'],
  ['NOBODY', 'NPJ', 'NPK'], ['SLEEPER', 'NP7', 'NPJ'], ['MIRAGE', 'NPZ', 'NPH'],
  // an augment and a tool
  ['FLASH', 'NP4', 'adren'], ['MOLE', 'NP7', 'uniform'], ['GECKO', 'NP4', 'grapple'], ['BLACKOUT', 'NPE', 'emp'], ['NARC', 'NPC', 'bug'],
  // two tools (frag: CHARGE)
  ['FIREMAN', 'smoke', 'drill'], ['RAMMAN', 'drill', 'frag'], ['DUTCH', 'snare', 'frag'], ['PAINTER', 'holo', 'smoke'],
  ['COURIER', 'box', 'uniform'], ['DENTIST', 'medkit', 'drill'], ['SHERPA', 'rope', 'grapple'],
];
SNK.customName = c => {   // (c: { p: [aug, aug], g: [tool, tool] }, '-': none)
  const augs = c.p.filter(k => k && k !== '-'), have = new Set(augs.concat(c.g.filter(Boolean)));
  const m = SNK.COMBO_NAMES.find(([, a, b]) => have.has(a) && have.has(b));
  return m ? m[0] : SNK.AUG_NAMES[augs[0]] || 'TEMP';
};

SNK.makeLoadout = (env) => {
  const LOADOUT_SHINE = 2639;   // (ms: how often its title shines, on the game's BREATHE wave: env.breathe)
  const P = SNK.TREE_PAL, W = 36, CARD_Y = 28, SEP = '- '.repeat(18).trim(), TCOL = SNK.TREE_COLS.map(k => P[k]), wrap = SNK.wrap;
  const TREES = env.TREES, NT = TREES.length;
  const treeOf = id => env.NODES[id] ? TREES.indexOf(env.NODES[id].tree) : -1;
  const toolTree = key => TREES.findIndex(t => t.tools.includes(key) || t.tools2.includes(key));   // (-1: everyone's)
  // a tab per tree, its kit (the one whose augment is that tree's), then CUSTOM
  const kitFor = TREES.map((t, k) => env.KITS.find(K => treeOf(env.CHIPS[K][7].aug || env.CHIPS[K][7].passive) === k) || null);
  const LITE = env.lite || null;
  const TABS = LITE ? NT : NT + 1, CU = NT;
  const lo = { tab: env.kit === 'CUSTOM' ? CU : Math.max(0, kitFor.indexOf(env.kit)), row: 0, t0: 0 };
  let hits, cells;
  const nav = SNK.navNew();   // (hover, keyboard focus: sneakernet/drum.js)
  const put = (x, y, s, col, bold) => cells.push([x, y, String(s), col, bold]);
  const fills = [], fill = (x, y, w, h, col, a = 1) => fills.push([x, y, w, h, col, a]);
  const hit = (x, y, w, h, fn) => hits.push({ x, y, w, h, fn });
  const btn = (x, y, s, col, fn) => { put(x, y, s, col); hit(x, y, s.length, 1, fn); };
  const C = env.custom;
  function fix() {   // (what you don't own any more drops out; the two augments differ; a tool you can take)
    const A = env.ownedAugs(), G = env.tools();
    C.p = C.p.map(x => A.includes(x) ? x : '-'); if (C.p[1] !== '-' && C.p[1] === C.p[0]) C.p[1] = '-';
    C.g = C.g.map(x => G.includes(x) ? x : G[0]);
  }
  function step(row, dir) {
    if (row < 2) { const opts = ['-', ...env.ownedAugs().filter(x => x !== C.p[1 - row])]; C.p[row] = opts[(opts.indexOf(C.p[row]) + dir + opts.length) % opts.length]; }
    else { const opts = env.tools(); C.g[row - 2] = opts[(opts.indexOf(C.g[row - 2]) + dir + opts.length) % opts.length]; }
    lo.row = row;
  }
  // what's in row r of tab t: [kind, key, n]
  function rowOf(t, r) {
    if (t === CU) {
      if (r < 2) return ['aug', C.p[r]];
      if (r < 4) { const key = C.g[r - 2], twice = C.g[0] === C.g[1]; return ['tool', key, env.ITEMS[key].stack * (twice ? 2 : 1)]; }
      return ['skills'];
    }
    if (LITE) return r === 0 ? ['aug', 'lite'] : r === 1 ? ['aug', null] : r < 4 ? ['tool', 'lite', 0] : ['skills'];
    const K = env.CHIPS[kitFor[t]][7];
    if (r < 2) return ['aug', r ? null : (K.aug || K.passive)];
    if (r < 4) { const g = Object.entries(K.gear)[r - 2]; return g ? ['tool', g[0], g[1]] : ['tool', null, 0]; }
    return ['skills'];
  }
  const ROW_Y = [12, 14, 16, 18, 20];   // (the rows: AUG, AUG, TOOL, TOOL, SKILLS)
  const lends = t => LITE ? LITE[kitFor[t]].lend : (env.CHIPS[kitFor[t]][7].lend || []);
  const kitName = t => LITE ? LITE[kitFor[t]].name : env.CHIPS[kitFor[t]][0];
  const nm = id => env.NODES[id] ? env.NODES[id].name : id;
  // CUSTOM's picker (Greg, 2026-12-06; as YOU's color picker): a tap on a row opens a list of what goes there, over the
  // rows. A tap picks it and the card under shows it, the list still up; a second tap on it, [X], or a tap off the
  // box closes it. Up / Down (or Left / Right) step it, Enter or Esc close it. lo.pick = { row, top, seen, lastK, lastT }.
  // Its frame is the game's (env.box: engine/popup.js popupBox), and what's behind it dims (Greg, 2026-12-10: the
  // game's box rules). PK_DOUBLE_MS: the game's POPUP_DOUBLE_MS (engine/render.js), kept the same by hand.
  const PK_Y = 11, PK_H = 16, PK_ROWS = PK_H - 3, PK_DOUBLE_MS = 450, PK_DIM = 0.6;   // (PK_DIM: the game's POPUP_DIM)
  const dimHex = c => /^#[0-9a-f]{6}$/i.test(c || '') && /^#[0-9a-f]{6}$/i.test(P.bg) ? '#' + [1, 3, 5].map(i => { const a = parseInt(P.bg.slice(i, i + 2), 16), b = parseInt(c.slice(i, i + 2), 16); return Math.round(a + (b - a) * (1 - PK_DIM)).toString(16).padStart(2, '0'); }).join('') : c;   // (rows 11-26: over the rows and the big button; the card stays seen)
  const pickOpts = r => r < 2 ? ['-', ...env.ownedAugs().filter(x => x !== C.p[1 - r])] : env.tools();   // (step()'s order)
  const pickCur = r => r < 2 ? C.p[r] : C.g[r - 2];
  const pickLabel = (r, k) => {
    if (r < 2) return k === '-' ? ['- none -', P.mid] : ['{' + nm(k) + '}', TCOL[treeOf(k)] || P.text];
    const tt = toolTree(k); return ['<' + env.ITEMS[k].name + '> x' + env.ITEMS[k].stack, tt < 0 ? P.text : TCOL[tt]];
  };
  function drawPick() {
    const p = lo.pick, r = p.row, opts = pickOpts(r), cur = pickCur(r), i = Math.max(0, opts.indexOf(cur)), bc = P.accent;
    // a long list: the game's "more" rows top and bottom (engine/textboard.js scrollArea), the list between. The pick is
    // kept in view when it changes; a "more" tap scrolls past it.
    const more = opts.length > PK_ROWS, shown = more ? PK_ROWS - 1 : PK_ROWS, ly = PK_Y + (more ? 2 : 1), max = Math.max(0, opts.length - shown);
    if (p.seen !== cur) { p.seen = cur; if (i < p.top) p.top = i; if (i >= p.top + shown) p.top = i - shown + 1; }
    p.top = Math.max(0, Math.min(p.top, max));
    cells = cells.filter(([x, y]) => !(y >= PK_Y && y < PK_Y + PK_H)).map(c => [c[0], c[1], c[2], dimHex(c[3]), c[4]]);   // (the rows under it go: every fill paints before every glyph; the rest dims)
    fill(0, 0, W, 38, P.bg, PK_DIM);   // (the fills behind it dim too)
    hit(0, 0, W, 38, () => { lo.pick = null; });   // (a tap off the box closes it)
    hit(1, PK_Y, W - 2, PK_H, () => {});   // (on its border: nothing)
    fill(0, PK_Y, W, PK_H, P.bg);   // (the whole width: a row's highlight under it showed at the sides)
    const close = () => { lo.pick = null; }, title = r < 2 ? ' AUG ' : ' TOOL ';
    const pen = { put: (x, y, s, col, bold) => put(x, y, s, col, bold), clear: () => {}, fill: () => {}, btn: (x, y, s, col, id, fn) => btn(x, y, s, col, fn) };
    if (env.box) env.box(pen, 1, PK_Y, W - 2, PK_H, { kind: false, col: bc, title, close, closeId: 'pkx', closeCol: P.bright });
    else {   // (no host: a plain frame)
      put(1, PK_Y, '+' + '-'.repeat(W - 4) + '+', bc); put(1, PK_Y + PK_H - 1, '+' + '-'.repeat(W - 4) + '+', bc);
      for (let y = PK_Y + 1; y < PK_Y + PK_H - 1; y++) { put(1, y, '|', bc); put(W - 2, y, '|', bc); }
    }
    for (let j = 0; j < shown; j++) {
      const k = opts[p.top + j]; if (k == null) break;
      const y = ly + j, sel = k === cur, [s, col] = pickLabel(r, k);
      if (sel) fill(2, y, W - 4, 1, P.money, 0.18);
      put(3, y, (sel ? '> ' : '  ') + s, col, sel);
      hit(2, y, W - 4, 1, () => { const now = performance.now(), dbl = p.lastK === k && now - p.lastT < PK_DOUBLE_MS;
        step(r, 0); if (r < 2) C.p[r] = k; else C.g[r - 2] = k; p.lastK = k; p.lastT = now; if (dbl) lo.pick = null; });
    }
    // (the more rows: a dark label on a chip, blank when there's no more that way; as SNEAKERNET's box)
    const moreRow = (y, t, can, dd) => { if (!can) return; const x = Math.floor((W - t.length) / 2);
      fill(x, y, t.length, 1, P.mid); put(x, y, t, P.bg, true); hit(x, y, t.length, 1, () => { p.top = Math.max(0, Math.min(max, p.top + dd)); }); };
    if (more) {
      moreRow(PK_Y + 1, '[ ^ ^ ^  more  ^ ^ ^ ]', p.top > 0, -3);
      moreRow(PK_Y + PK_H - 2, '[ v v v  more  v v v ]', p.top < max, 3);
    }
  }
  function go() { const t = lo.tab; lo.t0 = performance.now(); env.go(t === CU ? 'CUSTOM' : kitFor[t]); }
  function draw(now) {
    hits = []; cells = []; fills.length = 0;
    fix();
    fill(0, 0, W, 38, P.bg);
    if (!LITE) btn(0, 0, '[< BACK]', P.accent, env.back);
    { const r = 'REP ' + env.rep(); put(W - r.length, 0, r, P.rep, true); }
    { const s = 'L O A D O U T'; put(Math.floor((W - s.length) / 2), 1, s, P.bright, true); }
    // the sub-tabs: as the game's (a dim strip, the one you're on filled), each a tree's icon in its color, then CUSTOM
    fill(0, 3, W, 3, P.dim, 0.35);
    for (let t = 0, x = -6; t < TABS; t++) {   // (side by side: a tree with no kit here leaves no gap)
      if (t < NT && !kitFor[t]) continue;
      x += 6;
      const art = t < NT ? TREES[t].icon : SNK.CUSTOM_ICON, col = t < NT ? TCOL[t] : P.bright, on = lo.tab === t;
      if (on) fill(x, 3, 5, 3, col);
      art.forEach((l, j) => put(x + 1, 3 + j, l, on ? P.bg : col, true));
      hit(x, 3, 5, 3, () => { lo.tab = t; lo.row = 0; });
    }
    const t = lo.tab, cu = t === CU, key0 = cu ? 'CUSTOM' : kitFor[t], kc = cu ? P.bright : TCOL[t];
    put(1, 7, cu ? SNK.customName(C) : kitName(t), kc, true);   // (CUSTOM: its name from what's in it)
    { const s = cu ? ' YOURS ' : ' ' + TREES[t].name + ' '; fill(W - 1 - s.length, 7, s.length, 1, kc); put(W - 1 - s.length, 7, s, P.bg, true); }
    wrap((LITE && !cu ? LITE[key0].about : SNK.KIT_ABOUT[key0]) || '', 34).slice(0, 3).forEach((l, j) => put(1, 8 + j, l, P.text));
    ROW_Y.forEach((y, r) => {
      const [kind, key, n] = rowOf(t, r), sel = lo.row === r;
      if (sel) fill(0, y, W, 1, P.money, 0.12);
      put(1, y, kind === 'aug' ? 'AUG' : kind === 'tool' ? 'TOOL' : 'SKILLS', sel ? P.bright : P.mid, true);
      hit(0, y, W, 1, () => { lo.row = r; if (cu && r < 4) lo.pick = { row: r, top: 0 }; }); hits[hits.length - 1].row = r;   // (row: focusing it shows its card; CUSTOM's: a tap opens its picker)
      let s, col;
      if (key === 'lite') { s = kind === 'aug' ? '· full kit only ·' : '· found on the way ·'; col = P.dim; }
      else if (kind === 'aug') { if (key === null) { s = '· custom only ·'; col = P.dim; } else if (key === '-') { s = '- none -'; col = P.mid; } else { s = '{' + nm(key) + '}'; col = TCOL[treeOf(key)] || P.text; } }
      else if (kind === 'tool') { if (!key) { s = '-'; col = P.dim; } else { const k = toolTree(key); s = '<' + env.ITEMS[key].name + '> x' + n; col = k < 0 ? P.text : TCOL[k]; } }
      else { s = cu ? 'all ' + env.ownedSkills().length + ' you own' : '+ ' + lends(t).map(nm).join(', '); col = cu ? P.text : kc; }
      put(Math.floor(9 + (24 - s.length) / 2), y, s.slice(0, 26), col, true);
      if (cu && r < 4) { btn(8, y, '[<]', P.accent, () => step(r, -1)); btn(32, y, '[>]', P.accent, () => step(r, 1)); }
    });
    // the big button, as the game's (+===+, |, the label pulsing slowly, a line under it). Not JACK IN: you're jacked in
    // already; this goes a level deeper, into OFFICEVERSE.
    { const s = 'O F F I C E V E R S E', w = s.length + 8, x = Math.floor((W - w) / 2), col = P.accent, lcol = env.breathe(now, LOADOUT_SHINE) > 0.85 ? P.bright : col;
      put(x, 22, '+' + '='.repeat(w - 2) + '+', col, true); put(x, 25, '+' + '='.repeat(w - 2) + '+', col, true);
      for (const y of [23, 24]) { put(x, y, '|', col, true); put(x + w - 1, y, '|', col, true); }
      put(x + Math.floor((w - s.length) / 2), 23, s, lcol, true); { const sub = '- dive in -'; put(x + Math.floor((w - sub.length) / 2), 24, sub, P.mid); }
      hit(x, 22, w, 4, go); }
    // the card: the row you touched
    const y0 = CARD_Y + (LITE ? 1 : 0), [kind, key, n] = rowOf(t, lo.row);   // (LITE: a row lower, for DIALUP's prompt over the line above it: sneakernet.js SCREEN_CO_ROW)
    put(0, y0 - 1, SEP, P.dim); put(0, 36, SEP, P.dim);
    const tag = (s, col) => { fill(W - 1 - s.length, y0, s.length, 1, col); put(W - 1 - s.length, y0, s, P.bg, true); };
    const body = text => wrap(text, 34).slice(0, 5).forEach((l, j) => put(1, y0 + 2 + j, l, P.text));
    if (key === 'lite') { const K = env.CHIPS[kitFor[t]][7]; put(1, y0, kind === 'aug' ? 'AUG' : 'TOOL', P.bright, true); put(1, y0 + 1, 'LITE', P.mid);
      body(kind === 'aug' ? 'the LITE kit has no augment. the full ' + env.CHIPS[kitFor[t]][0] + ' has ' + nm(K.aug || K.passive) + '.' : 'no tools in the LITE kit. you find them on the way in.'); }
    else if (kind === 'aug' && key && key !== '-') { const N = env.NODES[key]; put(1, y0, N.name, P.bright, true); tag(' ' + N.tree.name + ' ', TCOL[treeOf(key)]); put(1, y0 + 1, 'AUGMENT', P.mid); body(N.text); }
    else if (kind === 'aug') { put(1, y0, 'AUG', P.bright, true); body(key === null ? 'a kit gives you one augment. CUSTOM takes two.' : env.ownedAugs().length ? 'no augment in this slot. step through the ones you own.' : 'no augments yet: buy one on THE DRUM (THE DECK).'); }
    else if (kind === 'tool' && key) { const it = env.ITEMS[key], k = toolTree(key); put(1, y0, it.name + ' x' + n, P.bright, true); tag(k < 0 ? ' EVERYONE ' : ' ' + TREES[k].name + ' ', k < 0 ? P.text : TCOL[k]); put(1, y0 + 1, 'TOOL', P.mid); body(env.itemDesc ? env.itemDesc(it) : it.desc); }
    else if (kind === 'skills') { put(1, y0, 'SKILLS', P.bright, true); put(1, y0 + 1, 'always on', P.mid); body(cu ? 'every skill you own is on in every run. buy more on THE DRUM.' : 'every skill you own, and for this run, on loan: ' + lends(t).map(nm).join(' and ') + '.'); }
    if (lo.pick && t === CU) drawPick(); else lo.pick = null;
    SNK.navMark(nav, hits, fill);
    for (const f of fills) env.fill(...f);
    for (const c of cells) env.put(...c);
    return hits;
  }
  return {
    draw,
    tap(x, y) { const h = [...(hits || [])].reverse().find(h => x >= h.x && x < h.x + h.w && y >= h.y && y < h.y + h.h); if (h) { h.fn(); return true; } return false; },
    hover(c) { nav.mouse = c; },
    // keys: Tab, Up / Down step the focus through the buttons (a row's focus shows its card); Left / Right step a
    // CUSTOM row (the focused one, or the one on the card), else change tabs; Enter / Space press it (none: dive in)
    key(k, shift) {
      if (lo.pick) {   // (the picker: the arrows step it, Enter / Space / Esc close it)
        if (['ArrowUp', 'ArrowLeft'].includes(k)) step(lo.pick.row, -1);
        else if (['ArrowDown', 'ArrowRight'].includes(k)) step(lo.pick.row, 1);
        else if (['Enter', ' ', 'Escape'].includes(k)) lo.pick = null;
        return true;
      }
      if (k === 'ArrowLeft' || k === 'ArrowRight') { const d = k === 'ArrowLeft' ? -1 : 1; if (lo.tab === CU && lo.row < 4) step(lo.row, d); else { do lo.tab = (lo.tab + d + TABS) % TABS; while (lo.tab < NT && !kitFor[lo.tab]); lo.row = 0; } }
      else if (k === 'Tab' || k === 'ArrowUp' || k === 'ArrowDown') { const h = SNK.navStep(nav, hits || [], k === 'ArrowUp' || (k === 'Tab' && shift) ? -1 : 1); if (h && h.row != null) lo.row = h.row; else if (h && h.y >= 12 && h.y <= 20) lo.row = [12, 14, 16, 18, 20].indexOf(h.y); }
      else if (k === 'Enter' || k === ' ') { if (!SNK.navPress(nav, hits || [])) go(); }
      else if (k === 'Escape') { if (!LITE) env.back(); }
      else return false;
      return true;
    },
    // (for a check)
    get tab() { return lo.tab; }, set tab(v) { lo.tab = v; }, get row() { return lo.row; }, get focus() { return nav.focus; }, step, go, kitFor,
    get pick() { return lo.pick; }, get name() { return lo.tab === CU ? SNK.customName(C) : kitName(lo.tab); },
  };
};
