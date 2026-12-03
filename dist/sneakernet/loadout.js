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
NEON_FILES.push(['sneakernet/loadout.js', 'v16.61']);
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
    put(1, 7, cu ? 'CUSTOM' : kitName(t), kc, true);
    { const s = cu ? ' YOURS ' : ' ' + TREES[t].name + ' '; fill(W - 1 - s.length, 7, s.length, 1, kc); put(W - 1 - s.length, 7, s, P.bg, true); }
    wrap((LITE && !cu ? LITE[key0].about : SNK.KIT_ABOUT[key0]) || '', 34).slice(0, 3).forEach((l, j) => put(1, 8 + j, l, P.text));
    ROW_Y.forEach((y, r) => {
      const [kind, key, n] = rowOf(t, r), sel = lo.row === r;
      if (sel) fill(0, y, W, 1, P.money, 0.12);
      put(1, y, kind === 'aug' ? 'AUG' : kind === 'tool' ? 'TOOL' : 'SKILLS', sel ? P.bright : P.mid, true);
      hit(0, y, W, 1, () => { lo.row = r; }); hits[hits.length - 1].row = r;   // (row: focusing it shows its card)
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
      if (k === 'ArrowLeft' || k === 'ArrowRight') { const d = k === 'ArrowLeft' ? -1 : 1; if (lo.tab === CU && lo.row < 4) step(lo.row, d); else { do lo.tab = (lo.tab + d + TABS) % TABS; while (lo.tab < NT && !kitFor[lo.tab]); lo.row = 0; } }
      else if (k === 'Tab' || k === 'ArrowUp' || k === 'ArrowDown') { const h = SNK.navStep(nav, hits || [], k === 'ArrowUp' || (k === 'Tab' && shift) ? -1 : 1); if (h && h.row != null) lo.row = h.row; else if (h && h.y >= 12 && h.y <= 20) lo.row = [12, 14, 16, 18, 20].indexOf(h.y); }
      else if (k === 'Enter' || k === ' ') { if (!SNK.navPress(nav, hits || [])) go(); }
      else if (k === 'Escape') { if (!LITE) env.back(); }
      else return false;
      return true;
    },
    // (for a check)
    get tab() { return lo.tab; }, set tab(v) { lo.tab = v; }, get row() { return lo.row; }, get focus() { return nav.focus; }, step, go, kitFor,
  };
};
