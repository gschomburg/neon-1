// NeoN+1 sneakernet/box.js: SNEAKERNET's boxes, drawn in the frame: the [?] help (the legend and the controls),
// DIALUP's training lines and his task (the game's callouts), and the box every other popup is (a station's, ACTIONS,
// YOUR KIT...). Split out of sneakernet.js (code review F6).
// SNK.makeBox(K) (sneakernet/parts.js): from K, the palette and grid (GAME, C, SW, MAP_Y, MH, CAM_GLYPH, ARM_GLYPH,
// rgba), main's verbs (F, put, btn, draw, storeSave, chooseStation), the controls (UIS), and its changing
// lets, read as K.x: helpOpen, MOUSE, STORE, hits, g, L, ui, SCREEN; the training's (tutBeat, taskOn, tutNo, tutCheck, SCREEN_CO_ROW).
// Gives { helpSeen, toggleHelp, DIALUP_CALLOUT, CO, isLine, coDraw, coOn, BOX, POP, boxDraw, boxKey, popClose, setRun }.
// Loads before sneakernet.js.
'use strict';
NEON_FILES.push(['sneakernet/box.js', 'v16.98']);
var SNK = window.SNK = window.SNK || {};

SNK.makeBox = (K) => {
const { GAME, C, SW, MAP_Y, MH, CAM_GLYPH, ARM_GLYPH, rgba, F, put, btn, draw, storeSave, chooseStation, UIS } = K;
const { tutBeat, taskOn, tutNo, tutCheck } = K.late;
const wrap = SNK.wrap;   // (drum.js)
let S = null;   // (the run: setRun)
// ---------- help: the [?] popup (Greg, 2026-11-23: the legend and the how-to don't need to be on screen all the time) ----------
// Over the map: every mark and what it is, then how the controls you're on work. Opens on its own the first time.
// Seen once, kept: in the game, in its save (host.store: save.snk.help, Greg 2026-11-28: a new save shows it again;
// it was this browser's); the demo, this browser's. Asked at each run's start (newRun), not the training's.
const helpSeen = () => { const STORE = K.STORE; if (STORE) return !!STORE.help; try { return localStorage.getItem('neon.sneakernet.help') === 'seen'; } catch (e) { return false; } };
function markHelp() { const STORE = K.STORE; if (STORE) { if (!STORE.help) { STORE.help = 1; storeSave(); } return; } try { localStorage.setItem('neon.sneakernet.help', 'seen'); } catch (e) { /* private mode */ } }
function toggleHelp() { K.helpOpen = !K.helpOpen; markHelp(); draw(); }
const LEGEND = () => [   // (a name 9 at most; the grid reads across, so this order is the reading order)
  // Sorted by kind, no headings (Greg, 2026-11-26): you, then the ways through, then units and other enemy things,
  // then what you hide in (** in it, * behind it), then the rest.
  ['@', 'YOU', C.bg, C.accent],
  ['⌂', 'YOUR DOOR', C.bg, C.green], ['+', 'DOOR', C.text], ['/', 'OPEN DOOR', C.text], ['+', 'LOCKED', C.danger], ['▲', 'STAIRS UP', C.bright], ['▼', 'STAIRS DN', C.bright],
  ['▫', 'VENT', C.rare], ['▾', 'CHUTE', C.green], ['▴', 'CHUTE END', C.green], ['◘', 'FIRE EXIT', C.green], ['H', 'HOVERPAD', C.accent], ['[*]', 'TELEPORT', C.rare], ['>', 'BELT', C.mid],
  ['P', 'PATROL', C.danger], ['G', 'GUARD', C.danger], ['H', 'HEAVY', C.danger], ['W', 'WATCHDOG', C.danger], ['D', 'DRONE', C.danger], ['M', 'HONEYPOT', C.danger],
  [CAM_GLYPH, 'CAM', C.danger], [ARM_GLYPH, 'SCANNER', C.danger], ['▼', 'WALL SCAN', C.danger], ['¤', 'PRESSURE', C.danger], ['X', 'PRESS', C.danger], ['?', 'CAPTCHA', C.money], ['▁', 'EDGE: FALL', C.danger],
  ['Y', 'PLANT **', C.green], ['▭', 'BED **', C.text], ['"', 'BEDS **', C.green], ['≈', 'PIPES **', C.mid], ['┼', 'BOX **', C.bg, C.money], ['☺', 'STAFF **', C.text],
  ['▄', 'DESK *', C.mid], ['=', 'BENCH *', C.mid], ['%', 'JUNK *', C.mid], ['≡', 'SOLAR *', C.rare],
  ['$', 'PAYLOAD', C.money], ['T', 'TERMINAL', C.accent], ['J', 'JUNCTION', C.money], ['£', 'LOOT', C.money], ['R', 'RE-UP', C.green], ['S', 'SKILL BOOK', C.rare],
  ['V', 'VENDING', C.money], ['c', 'COFFEE', C.rare], ['7', 'SLOTS', C.money], ['n', 'STICKY NOTE', C.money], ['0', 'ORACLE', C.rep],
  ['f', 'YOUR FLEA', C.accent], ['b', 'YOUR BUG', C.green], ['s', 'SNARE', C.money], ['z', 'OUT COLD', C.dim],
  ['▪', 'PILLAR', C.mid], ['▒', 'RACKS', C.mid], ['&', 'STATUE', C.bright], ['░', 'TANK', C.mid], ['¦', 'GLASS', C.rare], ['■', 'STACK', C.mid], ['▬', 'SHELVES', C.mid], ['▓', 'PARAPET', C.dim], ['a', 'CRATE', C.bg, C.leg],
];
// ---------- the popups, drawn in the frame (Greg, 2026-11-28: NEON's UI, not the demo's HTML) ----------
// DIALUP's training lines (S.popup titled DIALUP): the game's callouts (host.callout: engine/callouts.js, as POPS's
// trainings and b0y's hint), in his colors with his face, the arrow on the beat's first thing; a tap or a key: on (NEXT /
// OK). His task (taskOn): the small callout, his face and "> do this" on the message line, blocking nothing.
// Any other popup (a station's, ACTIONS, YOUR KIT, the training's kit pick) and the [?] help: a framed box over the
// board: its title, its line, its rows numbered (1-9: pick; a tap; up / down and Enter), [X] (Esc, a tap off it); too many rows:
// it scrolls (the wheel, the more rows).
const DIALUP_CALLOUT = { col: { tag: '#9dff3c', ink: '#0a1a0a', hint: '#3f7a1a', shadow: 'rgba(0,0,0,0.55)' }, face: 'dialup', name: 'DIALUP' };   // (his style: the game's data/hackers.js dialup)
const CO = { pop: null, leaving: null, nudge: 0, src: null };   // (the callouts' holder: host.callout draws from it)
const CO_PILL = 25;   // (the most a task's pill shows at once, beside his face, inside the screen)
const CO_ROW = 31;    // (his task's row: under the map, over the tray. Greg, 2026-12-02: on the message line it hid the terminal and the info card)
const isLine = p => !!(p && p.kind === 'line');   // (kind 'line': one of DIALUP's training lines, drawn as a callout, not a box)
// the beat's first thing, in cells (the callout's arrow): a map cell you've seen, a button, a HUD row
function coRect() {
  const f = F(), t = S.popup && S.popup.at ? (S.popup.at(f) || [])[0] : null; if (!t) return null;   // (the line's: training.js tutLines)
  if (Array.isArray(t)) return f.seen[t[1]] && f.seen[t[1]][t[0]] ? { x: t[0], y: MAP_Y + t[1], w: 1, h: 1 } : null;
  if (t.hit) { const h = K.hits.find(h => h.id === t.hit); return h ? { x: h.x, y: h.y, w: h.w, h: h.h || 1 } : null; }
  if (t.sx != null) return { x: t.sx, y: t.sy, w: t.w, h: t.h || 1 };
  return null;
}
function coDraw(now) {
  const CA = GAME.callout; if (!CA || !S) return;
  const b = tutBeat(), line = isLine(S.popup) ? S.popup : null, task = !line && !K.helpOpen && taskOn() ? b : null, src = line || (task ? 'task:' + b.id : null);
  if (src !== CO.src) {   // (a new one: the last one folds away as it comes in)
    if (CO.pop && CO.pop.lay) CO.leaving = { pop: CO.pop, t0: now };
    CO.pop = !src ? null : line ? Object.assign({ t0: now, ok: true, text: line.line }, DIALUP_CALLOUT) : Object.assign({ t0: now, mini: true, act: b.act, row: K.SCREEN ? K.SCREEN_CO_ROW : CO_ROW }, DIALUP_CALLOUT);
    CO.src = src;
  }
  if (CO.leaving) { const te = now - CO.leaving.t0; if (te > CA.exitMs(CO.leaving.pop)) CO.leaving = null; else CA.draw(CO, CO.leaving.pop, now, te); }
  if (CO.pop) {
    if (CO.pop.mini && task && task.act.length > CO_PILL) CO.pop.act = GAME.FX.ticker(task.act, CO_PILL, CO.pop.t0, now);   // (a long task: it scrolls in the pill, as the game's long lines)
    if (CO.pop.mini && CO.pop.altFull) CO.pop.alt = CO.pop.altFull.length > CO_PILL ? GAME.FX.ticker(CO.pop.altFull, CO_PILL, CO.pop.altT, now) : CO.pop.altFull;   // (a wrong move: his word on it, tutNo; long, it scrolls too)
    CO.pop.lay = CA.layout(CO.pop, CO.pop.mini ? null : coRect()); CA.draw(CO, CO.pop, now, -1);
  }
}
// a tap or a key while a line's up: the whole line first (still coming in), then on
function coOn() {
  const p = CO.pop, CA = GAME.callout; if (!isLine(S.popup)) return false;
  if (p && CA && p.lay) { const now = performance.now(); if (CA.skip(p, now)) return true; if (now - p.t0 - CA.times(p).done < 250) return true; }   // (no double-tap skips: the game's okDelay)
  chooseStation(0); return true;
}
// ---- the box: rows of parts ([x, text, col, bold, bg]); a row may be an option (i) ----
const BOX = { x: 1, w: 34, y0: MAP_Y, y1: MAP_Y + MH - 1 };   // (over the board)
const POP = { key: null, focus: -1, top: 0, rows: 0, max: 0 };
function boxRows(p) {
  const ui = K.ui;
  const rows = [], W = BOX.w - 4, X = BOX.x + 2, T = s => wrap(String(s || ''), W);
  if (p.help) {   // the [?] help: the controls, then the legend in two columns
    rows.push({ parts: [[X, 'CONTROLS: ' + UIS[ui].name, C.accent, true]] });
    for (const l of T(UIS[ui].hint)) rows.push({ parts: [[X, l, C.text]] });
    rows.push({ parts: [] }, { parts: [[X, 'WHAT YOU SEE', C.accent, true]] });
    const lg = LEGEND();
    for (let i = 0; i < lg.length; i += 2) rows.push({ parts: [lg[i], lg[i + 1]].filter(Boolean).flatMap(([ch, name, col, bg], j) => { const x = X + j * 16; return [[x, ch, col, true, bg], [x + Math.max(2, [...ch].length + 1), name.slice(0, 13), C.mid]]; }) });
    rows.push({ parts: [] }, { parts: [[X, '** hide in it.  * hide behind it.', C.dim]] });
    for (const l of T('keys: wasd / arrows step, space waits, enter: actions, 1-4 tools, ? help.')) rows.push({ parts: [[X, l, C.dim]] });
    return rows;
  }
  if (p.mine) { p.mine.forEach(([tag, name, col], i) => rows.push({ parts: [[X, tag, C.mid], [X + 6, name.slice(0, W - 6), col, true]], i })); return rows; }   // (YOUR KIT: a line each)
  p.opts.forEach(([label, note], i) => {
    if (i) rows.push({ parts: [], i: -1 });
    // (a long label wraps under itself: your questions, Greg 2026-12-01)
    wrap(label, W - (p.info ? 0 : 3)).forEach((l, k) => rows.push({ parts: [[X + (k && !p.info ? 3 : 0), (k || p.info ? '' : (i + 1) + '. ') + l, p.info ? C.bright : p.dim && p.dim.has(i) ? C.dim : C.accent, true]], i: p.info ? -1 : i }));   // (p.dim: picks you've made, still there: DIALUP's questions at the end, tutAsk)
    for (const l of p.info ? T(note) : wrap(String(note || ''), W - 3)) rows.push({ parts: [[X + (p.info ? 0 : 3), l, C.mid]], i: p.info ? -1 : i });   // (a pick's note: all of it, Greg 2026-12-02: ECHO's was cut off at 4 lines; too many rows and the box scrolls)
  });
  return rows;
}
function boxDraw(now) {
  const g = K.g, L = K.L, hits = K.hits, MOUSE = K.MOUSE;
  const p = S.popup && !isLine(S.popup) ? S.popup : K.helpOpen ? { title: 'HOW TO PLAY', line: '', help: true, opts: [] } : null;
  if (!p) { POP.key = null; return; }
  const key = p.title + '|' + (p.mine ? '' : p.line) + '|' + p.opts.map(o => o[0]).join('|');
  if (POP.key !== key) { POP.key = key; POP.focus = p.mine ? p.sel : -1; POP.top = 0; }
  // (YOUR KIT: the picked one's text, always 6 rows so the box holds still)
  const W = BOX.w - 4, X = BOX.x + 2, rows = boxRows(p), head = p.mine ? [...wrap(String(p.opts[p.sel][1] || ''), W).slice(0, 6), '', '', '', '', '', ''].slice(0, 6) : wrap(String(p.line || ''), W).slice(0, 5);
  // the box's height: the frame, a gap, the head, the rows (as many as fit: then it scrolls), a gap. Its title is on
  // its top border and [X] at its top right (the game's boxes: engine/popup.js popupBox, lent as GAME.box; Greg,
  // 2026-12-10: SNEAKERNET's boxes look the game's way). Your question has no [X]: you pick one.
  // (scrolling: its "more" row under the title is the gap)
  const fixed0 = 2 + (head.length ? head.length + 1 : 0) + 1, avail = BOX.y1 - BOX.y0 + 1 - fixed0, scroll = rows.length > avail - 1;
  const fixed = fixed0 + (scroll ? 0 : 1), shown = scroll ? avail - 2 : rows.length; POP.rows = rows.length; POP.max = Math.max(0, rows.length - shown); POP.top = Math.max(0, Math.min(POP.top, POP.max));
  const h = fixed + shown + (scroll ? 2 : 0), y0 = BOX.y0 + Math.max(0, Math.floor((BOX.y1 - BOX.y0 + 1 - h) / 2)), x0 = BOX.x, w = BOX.w;
  // the board behind it dims; the box: the palette's ground, a frame in its mid color (as the game's plain popups)
  g.fillStyle = rgba(C.bg, 0.6); g.fillRect(L.ox, L.oy + BOX.y0 * L.ch, SW * L.cw, (BOX.y1 - BOX.y0 + 1) * L.ch);
  const closeIt = () => p.help ? toggleHelp() : popClose();
  snkBox(x0, y0, w, h, { col: C.mid, title: ' ' + p.title + ' ', titleCol: p.titleFg || C.bright, titleBg: p.titleBg || null,   // (your question: your handle on your card's colors)
    close: p.ask ? null : closeIt, closeId: 'popclose', closeCol: C.accent });
  let y = y0 + (scroll ? 1 : 2);
  if (head.length) { for (const l of head) put(X, y++, l, C.text); y++; }
  // the hover: the whole option under the mouse, every row of it (Greg, 2026-12-02: only the row you were on lit up)
  const hovI = MOUSE && MOUSE.x > x0 && MOUSE.x < x0 + w - 1 ? (rows.slice(POP.top, POP.top + shown)[MOUSE.y - y - (scroll ? 1 : 0)] || {}).i : null;
  const hit = (yy, i) => { if (i == null || i < 0) return; const on = POP.focus === i, hv = hovI === i;
    if (on || hv) { g.fillStyle = rgba(C.accent, on ? 0.3 : 0.14); g.fillRect(L.ox + (x0 + 1) * L.cw, L.oy + yy * L.ch, (w - 2) * L.cw, L.ch); }
    hits.push({ x: x0 + 1, y: yy, w: w - 2, h: 1, id: 'pop' + i, fn: () => chooseStation(i) }); };
  // (the more rows: the game's own, engine/textboard.js scrollArea, a dark label on a chip)
  const more = (t, id, fn) => { if (!t) return; put(X, y, t, C.bg, true, C.mid); hits.push({ x: X, y, w: t.length, h: 1, id, fn }); };
  if (scroll) { more(POP.top > 0 ? '[ ^ ^ ^  more  ^ ^ ^ ]' : '', 'popup', () => { POP.top = Math.max(0, POP.top - 3); draw(); }); y++; }
  for (const r of rows.slice(POP.top, POP.top + shown)) { hit(y, r.i); for (const [x, t, col, bold, bg] of r.parts) put(x, y, t, col, !!bold, bg || null); y++; }
  if (scroll) { more(POP.top < POP.max ? '[ v v v  more  v v v ]' : '', 'popdn', () => { POP.top = Math.min(POP.max, POP.top + 3); draw(); }); y++; }
  // a tap on the box but not a row: a box only to read (the help, a sign or a note, an info box) goes, as the game's
  // cards do; one with picks stays. Off it, it closes, unless it needs an answer (your question, CAPTCHA: p.must).
  // (hits: the first one that holds the tap)
  hits.push({ x: x0, y: y0, w, h, id: 'popbox', fn: () => { if (p.help || p.read || p.info) closeIt(); } });
  hits.push({ x: 0, y: BOX.y0, w: SW, h: BOX.y1 - BOX.y0 + 1, id: 'popback', fn: () => { if (!p.ask && !p.must) closeIt(); } });
}
// A box's frame: the game's (GAME.box: engine/popup.js popupBox), drawn here in pixels, in SNEAKERNET's colors. Its
// fill is the palette's ground. Without a host (the Node build): a plain frame, no title on it.
function snkBox(x0, y0, w, h, o) {
  const g = K.g, L = K.L;
  const pen = { put: (x, y, s, col, bold, bg) => put(x, y, s, col, !!bold, bg || null), clear: () => {},
    fill: (x, y, ww, hh) => { g.fillStyle = C.bg; g.fillRect(L.ox + x * L.cw, L.oy + y * L.ch, ww * L.cw, hh * L.ch); },
    btn: (x, y, label, col, id, fn) => btn(x, y, label, id, fn, col) };
  if (GAME.box) return GAME.box(pen, x0, y0, w, h, o);
  pen.fill(x0, y0, w, h);
  put(x0, y0, '+' + '-'.repeat(w - 2) + '+', o.col); put(x0, y0 + h - 1, '+' + '-'.repeat(w - 2) + '+', o.col);
  for (let y = y0 + 1; y < y0 + h - 1; y++) { put(x0, y, '|', o.col); put(x0 + w - 1, y, '|', o.col); }
}
// CLOSE: in the training (Greg, 2026-11-25), DIALUP's popup closes as its OK does, and a station's (the task: the
// RE-UP, the chip rack, the terminal) won't close: a wrong move (deny). The ACTIONS menu closes as ever.
function popClose() {
  const p = S.popup;
  if (p && S.tut && isLine(p)) return chooseStation(0);
  if (p && S.tut && p.ask) return tutNo('', 'go on. ask me something.');   // (your question: pick one)
  if (p && S.tut && (p.kit || ['RE-UP', 'SKILL BOOK', 'TERMINAL', 'PICK A KIT'].includes(p.title))) return tutNo('', 'take it. go on.');
  S.popup = null; if (S.tut) tutCheck(); draw();   // (the training: a sign read and put away, the next beat's due)
}
// up / down: the focus through its rows; Enter: that one
function boxKey(k) {
  const p = S.popup; if (!p || isLine(p) || p.info) return false;
  const n = p.opts.length;
  if (k === 'arrowdown' || k === 'arrowup') { POP.focus = POP.focus < 0 ? (k === 'arrowdown' ? 0 : n - 1) : (POP.focus + (k === 'arrowdown' ? 1 : n - 1)) % n; draw(); return true; }
  if ((k === 'enter' || k === ' ') && POP.focus >= 0) { chooseStation(POP.focus); return true; }
  return false;
}
return { helpSeen, toggleHelp, DIALUP_CALLOUT, CO, isLine, coDraw, coOn, BOX, POP, boxDraw, boxKey, popClose, setRun: s => { S = s; } };
};
