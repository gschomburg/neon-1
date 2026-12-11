// NeoN+1 sneakernet/drum.js: THE DRUM, SNEAKERNET's skill tree screen (the merge's step 7; the mockup it's built from:
// docs/mockups/skilltree_drum_v6.html, round 6, Greg's picks). The five trees on the faces of a drum, a quarter turn
// apart: drag sideways to turn it (it settles on a tree), or tap a tree's name in the list up top. The tree you're on
// has its root at the top (dropped out of the list), its capstone at the bottom, its icon in the middle. Tap a node for
// its card, then BUY (the game's REP). [ TOOLS ]: the same drum, each tree's tools in the order they unlock.
// It keeps its own palette (SNK.TREE_PAL: Greg, 2026-11-27), whatever the game's is: the trees' colors are the point.
// SNK.makeDrum(env) gives the screen: { draw(now), tap(x, y), dragStart(), drag(dx), dragEnd(), wheel(d), key(k) }.
// env (sneakernet.js screens): put, fill, the tree's data and state (TREES, NODES, CHIPS, ITEMS, PACK_INFO, owns,
// canBuy, buy, rep, lvl2), close. Loads before sneakernet.js.
'use strict';
NEON_FILES.push(['sneakernet/drum.js', 'v16.99']);
var SNK = window.SNK = window.SNK || {};

// the skill tree's palette (the mockup's), with green for QUICK. THE LOADOUT uses it too.
SNK.TREE_PAL = { bg: '#06090a', dim: '#2c3a38', mid: '#5f7470', text: '#a9bdb7', bright: '#e6f4ef', accent: '#3cf0ff', danger: '#ff3b4e', money: '#e8c66a', rep: '#a27ef5', green: '#58d68d' };
// each tree's color, in SNK.TREES order (HIDDEN, ECHO, HACK, TOUGH, QUICK)
SNK.TREE_COLS = ['accent', 'money', 'rep', 'danger', 'green'];
// a chip's brackets say its kind (round 6): [SKILL], {AUGMENT}, (COMMANDS: a TERMINAL pack)
SNK.KIND_BR = { skill: '[]', aug: '{}', term: '()' };
SNK.alpha = (hex, a) => 'rgba(' + [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)).join(',') + ',' + a + ')';
// word wrap, the game's rule (engine/textboard.js wrapText: change both together); SNEAKERNET can't reach the game's
SNK.wrap = (s, w) => { const out = []; let line = ''; for (const word of String(s).split(' ')) { if (line && (line + ' ' + word).trim().length > w) { out.push(line); line = word; } else line = (line + ' ' + word).trim(); } if (line) out.push(line); return out; };

// ---------- hover and keyboard focus, for THE DRUM and THE LOADOUT ----------
// nav: { mouse: the cell under a mouse (none on a phone), focus: the focused button's cell }. A screen marks them after
// it's drawn (navMark: hover a faint accent, as the mockup's; focus a stronger accent, gold being a pick's); Tab / Up / Down step the focus
// through its buttons in reading order (navStep), Enter / Space press it (navPress). The buttons are drawn fresh each
// frame, so the focus is a cell: a button that moves off it (THE DRUM turning) drops it.
SNK.navNew = () => ({ mouse: null, focus: null });
const navIn = (h, c) => !!c && c.x >= h.x && c.x < h.x + h.w && c.y >= h.y && c.y < h.y + h.h;
const navAt = (hits, c) => c && [...hits].reverse().find(h => h.x === c.x && h.y === c.y);   // (the top one at a cell: as a tap)
SNK.navMark = (nav, hits, fill) => {
  const hv = [...hits].reverse().find(h => navIn(h, nav.mouse)); if (hv) fill(hv.x, hv.y, hv.w, hv.h, SNK.TREE_PAL.accent, 0.16);
  const f = navAt(hits, nav.focus); if (f) fill(f.x, f.y, f.w, f.h, SNK.TREE_PAL.accent, 0.34); else nav.focus = null;   // (focus: a stronger accent; gold is a pick's)
};
SNK.navStep = (nav, hits, d) => {
  const seen = new Set(), hs = [...hits].reverse().filter(h => { const k = h.x + ',' + h.y; if (seen.has(k)) return false; seen.add(k); return true; }).sort((a, b) => a.y - b.y || a.x - b.x);
  if (!hs.length) return null;
  let i = nav.focus ? hs.findIndex(h => h.x === nav.focus.x && h.y === nav.focus.y) : -1;
  i = i < 0 ? (d > 0 ? 0 : hs.length - 1) : (i + d + hs.length) % hs.length;
  nav.focus = { x: hs[i].x, y: hs[i].y };
  return hs[i];
};
SNK.navPress = (nav, hits) => { const f = navAt(hits, nav.focus); if (f) { f.fn(); return true; } return false; };

SNK.makeDrum = (env) => {
  const P = SNK.TREE_PAL, W = 36, VY0 = 3, VH = 23, CARD_Y = 28, SEP = '- '.repeat(18).trim();
  const TREES = env.TREES, NT = TREES.length, TCOL = SNK.TREE_COLS.map(k => P[k]), alpha = SNK.alpha, wrap = SNK.wrap;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, f) => a + (b - a) * f, smooth = f => f * f * (3 - 2 * f);
  // the nodes: SNK's (env.NODES: tree, tier, needs, aug, name, text, cost), with the drum's kind, side and short code
  const kindOf = id => id.startsWith('pk:') ? 'term' : env.NODES[id].aug ? 'aug' : 'skill';
  const abOf = id => env.PACK_INFO[id] ? (SNK.PACK_AB[id] || env.PACK_INFO[id][0].slice(0, 3)) : env.CHIPS[id][5][1];
  const sideOf = id => { const t = env.NODES[id].tree; return t.L.includes(id) ? 'L' : t.R.includes(id) ? 'R' : null; };
  const treeIds = SNK.treeIds;   // (data/trees.js)
  const tk = id => TREES.indexOf(env.NODES[id].tree);
  const stateOf = id => env.owns(id) ? 'own' : env.canBuy(id) ? 'can' : 'lock';
  const ownedIn = t => treeIds(t).filter(env.owns).length;
  const lvl2On = k => env.owns(TREES[k].L[2]) || env.owns(TREES[k].R[2]);   // (a row 3 buy in the tree: its tools at LVL 2)
  let sel = 'tree:0', msg = null, tab = 'skills';
  const nav = SNK.navNew();   // (hover, keyboard focus)
  const o = { p: 0, tp: 0, d0: 0, cur: 0, dragging: false };

  // ---------- the sheet: cells, then shown (clr: a chip clears what's under it) ----------
  let cells, bgs, hits;
  const sh = {
    put(x, y, s, col, bold) { s = String(s); for (let i = 0; i < s.length; i++) { if (s[i] === ' ') continue; cells.set((x + i) + ',' + y, { ch: s[i], col, bold }); } },
    clr(x, y, w) { for (let xx = x; xx < x + w; xx++) cells.delete(xx + ',' + y); },
    bg(x, y, w, h, col, a = 1) { bgs.push({ x, y, w, h, col, a }); },
    hit(x, y, w, h, fn) { hits.push({ x, y, w, h, fn }); },
  };
  const put = (x, y, s, col, bold) => sh.put(x, y, s, col, bold);
  const btn = (x, y, s, col, fn) => { put(x, y, s, col); sh.hit(x, y, s.length, 1, fn); };
  const midText = (y, s, col, bold = true) => put(Math.floor((W - s.length) / 2), y, s, col, bold);

  // ---------- the drum (round 6): a face per tree, a quarter turn apart; perspective from in front ----------
  const MIDX = W / 2, LIST_Y = VY0, XS = 2.05;
  const REST = { root: [0, 5], cap: [0, 24], L: [[-9, 10], [-9, 15], [-9, 20]], R: [[9, 10], [9, 15], [9, 20]], icon: [0, 14.5] };
  const TURN = Math.PI / 2, CAM = 3.4, F = 15.2, FACE_MID = 14.5;
  function place(x, y, d) {
    const th = d * TURN, u = x / 13, Y3 = (FACE_MID - y) / 6.33;
    const X3 = Math.sin(th) + u * Math.cos(th), Z3 = Math.cos(th) - u * Math.sin(th);
    if (Math.cos(th) < 0.08) return null;   // (turned away)
    const dep = CAM - Z3, X = MIDX + X3 * F * XS / dep, Y = FACE_MID - Y3 * F / dep;
    return X > -6 && X < W + 6 ? [X, Y] : null;
  }
  const restOf = id => { const n = env.NODES[id]; return n.tier === 0 ? REST.root : n.tier === 4 ? REST.cap : REST[sideOf(id)][n.tier - 1]; };
  const roundOf = (k, p) => { let d = ((k - p) % NT + NT) % NT; if (d >= NT / 2) d -= NT; return d; };
  const treeAt = p => ((Math.round(p) % NT) + NT) % NT;
  const LOD = [0.1, 0.3, 0.62];   // (how much a node shows as its face turns off: its name, its code, its mark, a dot)
  const lodOf = d => { const a = Math.abs(d); return a < LOD[0] ? 0 : a < LOD[1] ? 1 : a < LOD[2] ? 2 : 3; };
  // the list: at rest on tree c, the two before it on the left (ending at column 14), the two after on the right
  // (from column 21), the gap over the root; between two trees each name slides, the one round the back off one end
  const GAP = 2, LEFT_END = 14, RIGHT_AT = 21;
  function listAt(c) {
    const out = {}, nm = k => TREES[(k % NT + NT) % NT].name.length;
    let x = LEFT_END + 1; for (const j of [c - 1, c - 2]) { x -= nm(j); out[(j % NT + NT) % NT] = x + nm(j) / 2; x -= GAP; }
    x = RIGHT_AT; for (const j of [c + 1, c + 2]) { out[(j % NT + NT) % NT] = x + nm(j) / 2; x += nm(j) + GAP; }
    out[(c % NT + NT) % NT] = MIDX;
    return out;
  }
  function listX(k, p) {
    const c0 = Math.floor(p), f = p - c0, a = listAt(c0)[k], b = listAt(c0 + 1)[k];
    const sa = Math.sign(roundOf(k, c0)), sb = Math.sign(roundOf(k, c0 + 1));
    if (sa && sb && sa !== sb) return f < 0.5 ? a + sa * f * 2 * 22 : b + sb * (1 - f) * 2 * 22;   // (round the back)
    return lerp(a, b, f);
  }
  const goTo = k => { o.tp = o.tp + roundOf(k, o.tp); };
  // every node in its tree's color: owned, filled; can buy, bright; locked, dim
  function nodeCols(id) {
    const col = TCOL[tk(id)], s = stateOf(id);
    return s === 'own' ? { fg: P.bg, bg: col, line: col } : s === 'can' ? { fg: col, bg: null, line: alpha(col, 0.7) } : { fg: alpha(col, 0.42), bg: null, line: alpha(col, 0.25) };
  }
  const pick = id => () => { sel = id; msg = null; };
  function chipOn(x, y, id, label) {
    const s = label || abOf(id), w = s.length + 2, x0 = x - Math.floor(w / 2), c = nodeCols(id), br = SNK.KIND_BR[kindOf(id)];
    sh.clr(x0, y, w);
    put(x0, y, br[0], c.line); put(x0 + w - 1, y, br[1], c.line);
    if (c.bg) sh.bg(x0 + 1, y, s.length, 1, c.bg);
    put(x0 + 1, y, s, c.fg, true);
    if (sel === id) sh.bg(x0, y, w, 1, P.money, 0.28);
    sh.hit(x0, y, w, 1, pick(id));
  }
  // a dotted link: a dot every row down, every other column across; lit: a bold *
  function dots(x1, y1, x2, y2, col, ch) {
    const n = Math.max(Math.ceil(Math.abs(x2 - x1) / 2), Math.abs(y2 - y1));
    for (let s = 1; s < n; s++) put(Math.round(x1 + (x2 - x1) * s / n), Math.round(y1 + (y2 - y1) * s / n), ch, col, ch === '*');
  }
  const linkLook = (from, to, col) => { const lit = env.owns(from) && env.owns(to); return lit ? [col, '*'] : env.canBuy(to) ? [alpha(col, 0.6), '·'] : [alpha(col, 0.25), '·']; };
  const markOf = id => ({ own: '●', can: '○', lock: '·' })[stateOf(id)];
  // a tree's root: in the list when its face is off, dropping into place as it comes round (and back up as it goes)
  function rootAt(k) {
    const d = roundOf(k, o.p), Lp = [listX(k, o.p), LIST_Y], D = place(...REST.root, d), w = smooth(clamp(1 - Math.abs(d) * 1.4, 0, 1));
    return { w, x: D ? lerp(Lp[0], D[0], w) : Lp[0], y: D ? lerp(Lp[1], D[1], w) : Lp[1] };
  }
  function drawFace(k, d) {
    const t = TREES[k], col = TCOL[k], lod = lodOf(d), r = rootAt(k);
    const pt = id => { if (id === t.root) return [Math.round(r.x), Math.round(r.y)]; const q = place(...restOf(id), d); return q && [Math.round(q[0]), Math.round(q[1])]; };
    for (const id of treeIds(t)) for (const n of env.NODES[id].needs) { const a = pt(n), b = pt(id); if (a && b && (n !== t.root || r.w > 0.3)) dots(a[0], a[1], b[0], b[1], ...linkLook(n, id, col)); }
    { const g = place(...REST.icon, d), I = t.icon || ['   ', ' ? ', '   ']; if (g) { const gx = Math.round(g[0]);
      if (lod < 2) { const y0 = Math.round(g[1] - 0.5); I.forEach((l, j) => { sh.clr(gx - 1, y0 + j, 3); put(gx - 1, y0 + j, l, col, true); });
        const s = ownedIn(t) + '/8', cy = y0 + I.length; sh.clr(gx - 1, cy, s.length); put(gx - 1, cy, s, alpha(col, 0.8));
        sh.hit(gx - 2, y0, 5, 4, () => { sel = 'tree:' + k; msg = null; }); if (sel === 'tree:' + k) sh.bg(gx - 1, y0, 3, 3, P.money, 0.22); }
      else { const gy = Math.round(g[1] - 0.5) + 1; sh.clr(gx, gy, 1); put(gx, gy, I[1][1], col, true); } } }   // (far off: its middle character)
    for (const id of treeIds(t)) {
      if (id === t.root) continue;
      const p = pt(id); if (!p) continue;
      const [x, y] = p, turnTo = () => { goTo(k); o.cur = k; pick(id)(); };
      if (lod === 0) chipOn(x, y, id, env.NODES[id].name);
      else if (lod === 1) { chipOn(x, y, id); sh.hit(x - 2, y, 5, 1, turnTo); }
      else if (lod === 2) { sh.clr(x, y, 1); put(x, y, markOf(id), stateOf(id) === 'lock' ? alpha(col, 0.4) : col, true); sh.hit(x - 1, y, 3, 1, turnTo); }
      // (farthest: one step smaller still, not gone. Greg, 2026-12-02: bought ones went ● then a dim dot, and seemed to
      // vanish as it turned. Bought: •, bright; the rest: ·)
      else { const s = stateOf(id); put(x, y, s === 'own' ? '•' : '·', s === 'lock' ? alpha(col, 0.4) : s === 'can' ? alpha(col, 0.7) : col, s === 'own'); }
    }
  }
  function drawRoot(k) {
    const t = TREES[k], r = rootAt(k), x = Math.round(r.x), y = Math.round(r.y), s = t.name, rn = env.NODES[t.root].name;
    if (r.w > 0.5) {   // (on its face: the root's chip. On TOOLS it's a header: a tap shows the tree, no BUY)
      chipOn(x, y, t.root, rn); if (tab === 'tools') sh.hit(x - 9, y, 18, 1, () => { sel = 'tree:' + k; msg = null; });
      if (sel === 'tree:' + k) sh.bg(x - Math.ceil(rn.length / 2) - 1, y, rn.length + 2, 1, P.money, 0.28);
      return;
    }
    const x0 = Math.round(r.x - s.length / 2);   // (in the list: the name, in the tree's color; a tap turns there)
    sh.clr(x0, y, s.length); put(x0, y, s, alpha(TCOL[k], 0.85), true);
    sh.hit(x0, y, s.length, 1, () => goTo(k));
  }

  // ---------- TOOLS: the same drum, each tree's tools as they unlock ----------
  const toolPage = TREES.map(t => {
    const out = { labels: [], tools: [] }; let y = 8;
    const sec = (label, keys, sk) => {
      out.labels.push([label, y]); y += 2;
      for (let i = 0; i < keys.length; i += 2) { const row = keys.slice(i, i + 2); row.forEach((key, j) => out.tools.push({ key, sec: sk, x: row.length === 1 ? 0 : j ? 9 : -9, y })); y += 2; }
      y++;
    };
    sec('· a root buy ·', t.tools, 1); sec('· a row 1 buy ·', t.tools2, 2);
    y = REST.cap[1] - 2; sec('· a row 3 buy ·', ['lvl2'], 'lvl2');   // (on the capstone's row: LVL 2 for every tool above)
    return out;
  });
  const toolOn = (k, s) => s === 'lvl2' ? lvl2On(k) : ownedIn(TREES[k]) >= s;
  const tname = key => env.ITEMS[key].name;
  const toolName = (k, key) => key === 'lvl2' ? 'LVL 2 TOOLS' : tname(key) + (lvl2On(k) ? '+' : '');
  function toolChip(x, y, k, tl, lod) {
    const on = toolOn(k, tl.sec), col = TCOL[k], id = 'tool:' + tl.key + ':' + tl.sec + ':' + k;
    if (lod >= 2) { sh.clr(x, y, 1); put(x, y, lod === 2 ? (on ? '■' : '□') : '·', on ? col : alpha(col, 0.4), true); return; }
    const s = lod ? (tl.key === 'lvl2' ? 'LV2' : tname(tl.key).slice(0, 3)) : toolName(k, tl.key), w = s.length + 2, x0 = x - Math.floor(w / 2);
    sh.clr(x0, y, w);
    put(x0, y, '<', on ? col : alpha(col, 0.3)); put(x0 + w - 1, y, '>', on ? col : alpha(col, 0.3));
    if (on) sh.bg(x0 + 1, y, s.length, 1, col);
    put(x0 + 1, y, s, on ? P.bg : alpha(col, 0.45), true);
    if (sel === id) sh.bg(x0, y, w, 1, P.money, 0.28);
    sh.hit(x0, y, w, 1, () => { sel = id; msg = null; });
  }
  function drawToolFace(k, d) {
    const lod = lodOf(d), pg = toolPage[k];
    if (!lod) for (const [s, y] of pg.labels) { const g = place(0, y, d); if (g) put(Math.round(g[0] - s.length / 2), Math.round(g[1]), s, alpha(TCOL[k], 0.6)); }
    for (const tl of pg.tools) { const g = place(tl.x, tl.y, d); if (g) toolChip(Math.round(g[0]), Math.round(g[1]), k, tl, lod); }
  }

  // ---------- the card: a node's, a tree's, a tool's ----------
  const tag = (s, col) => { sh.bg(W - 1 - s.length, CARD_Y, s.length, 1, col); put(W - 1 - s.length, CARD_Y, s, P.bg, true); };
  const body = (text, n = 3, y = CARD_Y + 2) => wrap(text, 34).slice(0, n).forEach((l, j) => put(1, y + j, l, P.text));
  function card(now) {
    const y0 = CARD_Y;
    put(0, y0 - 1, SEP, P.dim); put(0, 36, SEP, P.dim);
    if (sel.startsWith('tree:')) {
      const k = +sel.slice(5), t = TREES[k], nm = ks => ks.map(tname).join(', ');
      put(1, y0, t.name, P.bright, true); tag(' ' + ownedIn(t) + '/8 ', TCOL[k]);
      put(1, y0 + 1, 'TREE', P.mid);
      body(t.about || '', 2);
      put(1, y0 + 4, ('tools: ' + nm(t.tools)).slice(0, 34), TCOL[k]);
      put(1, y0 + 5, ('then: ' + nm(t.tools2) + ', and LVL 2').slice(0, 34), alpha(TCOL[k], 0.75));
      const to = tab === 'tools' ? 'skills' : 'tools', s = to === 'tools' ? '[ SEE  TOOLS ]' : '[ SEE SKILLS ]';
      btn(Math.floor((W - s.length) / 2), y0 + 7, s, P.accent, () => setTab(to));
      return;
    }
    if (sel.startsWith('tool:')) {
      const [, key, sc, ks] = sel.split(':'), k = +ks, t = TREES[k], on = toolOn(k, sc === 'lvl2' ? sc : +sc), lv = lvl2On(k);
      tag(' ' + t.name + ' ', TCOL[k]);
      if (key === 'lvl2') {
        put(1, y0, 'LVL 2', P.bright, true);
        put(1, y0 + 1, 'a row 3 buy in ' + t.name, P.mid);
        body('every ' + t.name + ' tool levels up: ' + [...t.tools, ...t.tools2].map(tname).join(', ') + '. each one\'s card says how.');
        put(1, y0 + 5, ('buy ' + env.NODES[t.L[2]].name + ' or ' + env.NODES[t.R[2]].name).slice(0, 34), lv ? P.mid : P.danger);
      } else {
        const it = env.ITEMS[key];
        put(1, y0, it.name + (lv ? '+' : ''), P.bright, true);
        put(1, y0 + 1, 'TOOL · a ' + (sc === '1' ? 'root' : 'row 1') + ' buy in ' + t.name, P.mid);
        body(it.desc);
        if (it.lv2 && it.lv2.more) put(1, y0 + 5, ('LVL 2: ' + it.lv2.more).slice(0, 34), lv ? TCOL[k] : alpha(TCOL[k], 0.5));
      }
      midText(y0 + 7, on ? '[ UNLOCKED ]' : '[ LOCKED ]', on ? TCOL[k] : P.dim);
      return;
    }
    const n = env.NODES[sel]; if (!n) return;
    put(1, y0, n.name, P.bright, true); tag(' ' + n.tree.name + ' ', TCOL[tk(sel)]);
    put(1, y0 + 1, { skill: 'SKILL', aug: 'AUGMENT', term: 'COMMANDS' }[kindOf(sel)] + ' · ' + ['ROOT', 'ROW 1', 'ROW 2', 'ROW 3', 'CAPSTONE'][n.tier], P.mid);
    body(n.text);
    const need = n.needs.filter(x => !env.owns(x));
    if (n.needs.length) put(1, y0 + 5, ('needs ' + n.needs.map(x => env.NODES[x].name).join(' + ')).slice(0, 34), need.length ? P.danger : P.mid);
    const m = msg && now - msg.at < 2500 ? msg : null;
    if (m) { midText(y0 + 7, m.t.slice(0, W), m.col, false); return; }
    let label, col;
    if (env.owns(sel)) { label = '[  OWNED  ]'; col = P.mid; }
    else if (need.length) { label = '[ LOCKED ]'; col = P.dim; }
    else { label = '[ BUY  ' + n.cost + ' REP ]'; col = env.rep() >= n.cost ? P.money : P.dim; }
    btn(Math.floor((W - label.length) / 2), y0 + 7, label, col, () => { const id = sel, r = env.buy(id); msg = { t: r, col: env.owns(id) ? P.accent : P.danger, at: performance.now() }; if (env.owns(id) && env.sound) env.sound(true); else if (env.sound) env.sound(false); });
  }
  const setTab = id => {   // (onto TOOLS: the tree you're on, on the card. Back to SKILLS: what you had, unless it was a tool)
    tab = id; o.cur = treeAt(o.tp);
    if (id === 'tools' || sel.startsWith('tool:')) { sel = 'tree:' + o.cur; msg = null; }
  };

  // ---------- the screen ----------
  function draw(now) {
    cells = new Map(); bgs = []; hits = [];
    env.fill(0, 0, W, 38, P.bg, 1);
    btn(0, 0, '[< BACK]', P.accent, env.close);
    { const r = 'REP ' + env.rep(); put(W - r.length, 0, r, P.rep, true); }
    [['skills', '[ SKILLS ]'], ['tools', '[ TOOLS ]']].forEach(([id, s], j) => { const x = Math.floor((W - 23) / 2) + j * 13, on = tab === id; if (on) sh.bg(x, 1, s.length, 1, P.bright, 0.12); btn(x, 1, s, on ? P.bright : P.mid, () => setTab(id)); });
    if (!o.dragging) { o.p += (o.tp - o.p) * 0.18; if (Math.abs(o.tp - o.p) < 0.001) o.p = o.tp; }
    { const k = treeAt(o.tp); if (k !== o.cur) { o.cur = k; sel = 'tree:' + k; msg = null; } }   // (onto a new tree: its card)
    // the faces near you (the far ones first), then the roots, over them
    const near = TREES.map((_, k) => ({ k, d: roundOf(k, o.p) })).sort((a, b) => Math.abs(b.d) - Math.abs(a.d));
    // (the faces go on a sheet of their own, shown through the view: rows VY0 .. VY0+VH-1, their taps too)
    const view = new Map(), h0 = hits.length;
    { const c0 = cells; cells = view; for (const { k, d } of near) if (Math.abs(d) < 1.2) (tab === 'tools' ? drawToolFace : drawFace)(k, d); for (const { k } of near) drawRoot(k); cells = c0; }
    for (const [key, c] of view) { const [x, y] = key.split(',').map(Number); if (x >= 0 && x < W && y >= VY0 && y < VY0 + VH) cells.set(key, c); }
    hits = hits.slice(0, h0).concat(hits.slice(h0).filter(h => h.y >= VY0 && h.y < VY0 + VH));
    put(0, VY0 - 1, SEP, P.dim);
    midText(26, '◄  drag to turn  ►', P.dim, false);
    card(now);
    SNK.navMark(nav, hits, (x, y, w, h, col, a) => bgs.push({ x, y, w, h, col, a }));
    // out to the frame: the backgrounds, then the cells
    for (const b of bgs) env.fill(b.x, b.y, b.w, b.h, b.col, b.a);
    for (const [key, c] of cells) { const [x, y] = key.split(',').map(Number); if (x >= 0 && x < W) env.put(x, y, c.ch, c.col, c.bold); }
    return hits;
  }
  return {
    draw, get hits() { return hits; },
    tap(x, y) { const h = [...(hits || [])].reverse().find(h => x >= h.x && x < h.x + h.w && y >= h.y && y < h.y + h.h); if (h) { h.fn(); return true; } return false; },
    dragStart() { o.d0 = o.p; o.dragging = true; },
    drag(dx) { o.p = o.d0 - dx / 20; o.tp = Math.round(o.p); },   // (20 cells of drag: one tree)
    dragEnd() { o.dragging = false; },
    wheel(d) { o.tp = Math.round(o.tp) + Math.sign(d); },
    hover(c) { nav.mouse = c; },
    // keys: Left / Right turn it; Tab, Up / Down step the focus through the buttons; Enter / Space press it; Esc: BACK
    key(k, shift) {
      if (k === 'ArrowLeft') o.tp = Math.round(o.tp) - 1; else if (k === 'ArrowRight') o.tp = Math.round(o.tp) + 1;
      else if (k === 'Tab' || k === 'ArrowUp' || k === 'ArrowDown') SNK.navStep(nav, hits || [], k === 'ArrowUp' || (k === 'Tab' && shift) ? -1 : 1);
      else if (k === 'Enter' || k === ' ') SNK.navPress(nav, hits || []);
      else if (k === 'Escape') env.close(); else return false;
      return true;
    },
    get focus() { return nav.focus; },
    // (for a check)
    get sel() { return sel; }, set sel(v) { sel = v; msg = null; }, get tab() { return tab; }, setTab, goTo, get tree() { return treeAt(o.tp); },
  };
};
// a TERMINAL pack's short code (its chip shows it, turned off)
SNK.PACK_AB = { 'pk:sec': 'HAK', 'pk:fac': 'FAC', 'pk:admin': 'ADM' };
