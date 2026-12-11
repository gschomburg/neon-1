// NeoN+1 sneakernet/look.js: how SNEAKERNET's floors look, on their own: the glyphs (walls, belts, machines, crates,
// CAMs, the SCANNERS, units), the tiles' colors, and the floor viewer's picture of a whole floor (drawFloorCard). Moved
// out of sneakernet.js as they were (the merge's step 7), so the neon editor can draw a floor without SNEAKERNET running.
// SNK.makeLook(GEN): GEN from SNK.makeGen (sneakernet/gen.js). drawFloorCard(cvs, f, fs, C, labels, tf): C, a palette (the
// game's, or the editor's copy of it).
// Loads after sneakernet/gen.js, before sneakernet.js.
'use strict';
NEON_FILES.push(['sneakernet/look.js', 'v16.98']);
var SNK = window.SNK = window.SNK || {};

// SNEAKERNET's colors from one of the game's palettes (data/palettes.js: p) and its rarity chips (chips): what
// drawFloorCard's C wants: the neon editor's (from a palette's data), and the game's (sneakernet.js setPal: from the
// game's live C and CHIPS). Its mix is the game's mixHex (engine/core.js), so both come out the same.
SNK.palOf = (p, chips) => {
  const mix = (a, b, t) => '#' + [1, 3, 5].map(i => (v => Math.round(v + (parseInt(b.slice(i, i + 2), 16) - v) * t))(parseInt(a.slice(i, i + 2), 16)).toString(16).padStart(2, '0')).join('');
  return { bg: p.bg, dim: p.dim, mid: p.mid, text: p.text, bright: p.bright, accent: p.accent, danger: p.danger, money: p.money, rep: p.rep || p.accent,
    rare: p.rare || chips.rare.bg, green: p.common || chips.common.bg, leg: chips.legendary.bg, seen: mix(p.bg, p.dim, 0.45) };
};

SNK.makeLook = (GEN) => {
const { LINE_H, CHAR_W, T, at, opaque, ROOM_TYPES, route, MW, MH, inCone, wscanBeam, ductLink } = GEN;
const JUNC_GLYPH = 'o', HALL_GLYPH = ':';   // (a hall's floor, and where halls meet: the floor's color)
const rgba = (hex, a) => 'rgba(' + [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)).join(',') + ',' + a + ')';
const WALLISH = '#+EFTIVC';   // what joins up into box-drawn walls (a terminal's in a wall now, the break room's machines, and a set floor's signs; the chute, K, sits on a room's floor: not a wall. Greg, H3SDQ4)
const wsHead = w => w.by > 0 ? '▼' : w.by < 0 ? '▲' : w.bx > 0 ? '►' : '◄';   // (its head points the way its beam goes)
const unitGlyph = p => p.heavy ? 'H' : p.dog ? 'W' :   // (plain letters, Greg 2026-11-25)
  p.sysop ? '§' : p.mimic ? 'M' : p.drone ? 'D' : p.guard ? 'G' : 'P';
// THE SCANNER (Greg, 2026-11-23; was THE ARM): a narrow beam from its pivot, 8 ways round, till a wall stops it. Caught
// in it: burned, -1 INT (Greg, 2026-11-24: it hurts; it doesn't raise the ALERT). (Later: one on a wall that slides back and forth: SNEAKERNET.md.)
const ARM_DIRS = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
// its look: its pivot, and its beam drawn the way it points now (across, down, or on a slant)
const ARM_GLYPH = '◆',   // (a solid diamond: the wall one's a triangle. Greg, 2026-11-26)
  armBeam = f => '━╲┃╱━╲┃╱'[f.arm.dir];
function armCells(f) {
  const a = f.arm; if (!a || a.off > 0) return [];
  const [dx, dy] = ARM_DIRS[a.dir], out = [];
  for (let i = 1; i < 14; i++) { const x = a.x + dx * i, y = a.y + dy * Math.ceil(i / (dx ? 2 : 1)); if (opaque(f, x, y)) break; out.push([x, y]); }   // (a diagonal climbs a row every 2 columns: cells are tall)
  return out;
}

// ---------- the run ----------
// LOCKED DOORS (batch G3): a closet's door now and then (a dead end: never the way through), f.locks: door -> { room }.
// From inside it opens; LOCKPICK opens it (and a CAPTCHA DOOR) from beside it. Patrols can't open one (patStep).
const lockAt = (f, x, y) => f.locks && f.locks.get(x + ',' + y) || null;
function wallGlyph(f, x, y) {
  const w = (i, j) => WALLISH.includes(at(f, i, j));
  const n = w(x, y - 1), s = w(x, y + 1), e = w(x + 1, y), wv = w(x - 1, y);
  const k = (n ? 1 : 0) | (s ? 2 : 0) | (e ? 4 : 0) | (wv ? 8 : 0);
  return ['▪', '│', '│', '│', '─', '└', '┌', '├', '─', '┘', '┐', '┤', '─', '┴', '┬', '┼'][k];
}
const CAM_GLYPH = '¢';
// a belt cell's look: the way it goes from there (> < v ^), the press at its end an X (Greg, 2026-11-24: plain marks)
function beltGlyph(f, x, y) {
  const at0 = f.beltAt && f.beltAt.get(x + ',' + y); if (!at0) return '>';
  const { b, i } = at0; if (i === b.cells.length - 1) return 'X';
  const [nx, ny] = b.cells[i + 1];
  return nx > x ? '>' : nx < x ? '<' : ny > y ? 'v' : '^';
}
const crateLetter = (f, x, y) => (f.crates && f.crates.get(x + ',' + y)) || 'x';
function machineGlyph(f, x, y) {
  const m = (i, j) => at(f, i, j) === 'm', n = m(x, y - 1), s0 = m(x, y + 1), e = m(x + 1, y), w = m(x - 1, y);
  if (n && s0 && e && w) return '░';
  if (s0 && e && !n && !w) return '╭'; if (s0 && w && !n && !e) return '╮'; if (n && e && !s0 && !w) return '╰'; if (n && w && !s0 && !e) return '╯';
  if ((n || s0) && !(e && w)) return '│';
  return e || w ? '─' : '●';
}
const GLYPH = { '.': '·', '+': '+', '<': '▲', '>': '▼', 'E': '⌂', 'F': '◘', 'K': '▾', 'p': '▪', 'v': '▫', 'r': '▒', 'd': '▄', 'g': 'Y', 'u': '&', '=': '=', '"': '"', 'b': '>', 'x': 'x', 'T': 'T', 'L': '£', 'R': 'R', 'B': 'B', 'Q': 'S', 'V': 'V', 'C': 'c', 'N': 'n', 'j': '%', 'H': 'H', 'w': '▓', 'o': '▁', 's': '≡', 'I': '¶', 'A': '☺', 'X': '□', '|': '¦', '~': '≈', 'q': '■', 'h': '▬', 'J': 'J', 'O': '*', 'Z': '0', '[': '[', ']': ']', 'k': '▭', '7': '7' };
// the tiles' colors, by palette slot (looked up as it draws, so a palette switch takes)
const TCOL = { '.': 'dim', '+': 'text', '<': 'bright', '>': 'bright', 'E': 'accent', 'F': 'green', 'K': 'green', 'p': 'mid', 'v': 'rare', 'r': 'mid', 'd': 'mid', 'g': 'green', 'u': 'bright', '=': 'mid', '"': 'green', 'b': 'mid', 'x': 'leg', 'T': 'accent', 'L': 'money', 'R': 'green', 'B': 'rep', 'Q': 'rare', 'm': 'mid', '#': 'mid', 'V': 'money', 'C': 'rare', 'N': 'money', 'j': 'mid', 'H': 'accent', 'w': 'dim', 'o': 'danger', 's': 'rare', 'I': 'money', 'A': 'mid', 'X': 'money', '|': 'rare', '~': 'mid', 'q': 'mid', 'h': 'mid', 'J': 'money', 'O': 'rare', 'Z': 'rep', '[': 'rare', ']': 'rare', 'k': 'text', '7': 'money' };
function drawFloorCard(cvs, f, fs, C, labels = true, tf = 14) {   // (C: a palette, as the game's; labels: the rooms' tags; tf: their size)
  const cw = fs * CHAR_W, ch = fs * LINE_H, dpr = window.devicePixelRatio || 1;
  cvs.width = MW * cw * dpr; cvs.height = MH * ch * dpr; cvs.style.width = MW * cw + 'px'; cvs.style.height = MH * ch + 'px';
  const x = cvs.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0);
  x.fillStyle = C.bg; x.fillRect(0, 0, MW * cw, MH * ch);
  x.strokeStyle = C.dim; x.lineWidth = 1; x.strokeRect(0.5, 0.5, MW * cw - 1, MH * ch - 1);   // (the floor's edge)
  x.textAlign = 'center'; x.textBaseline = 'middle';
  const cell = (cx, cy, c, col, bold) => { x.font = (bold ? 800 : 400) + ' ' + fs + 'px "JetBrains Mono", Consolas, monospace'; x.fillStyle = col; x.fillText(c, cx * cw + cw / 2, cy * ch + ch / 2 + fs * 0.06); };
  if (f.lit) for (const k of f.lit) { const [lx, ly] = k.split(',').map(Number); if (at(f, lx, ly) === '.') { x.fillStyle = rgba(C.money, 0.06); x.fillRect(lx * cw, ly * ch, cw, ch); } }   // (lit rooms)
  for (const [dx, dy] of new Map(f.ducts.flatMap(d => d.cells.map(c => [c + '', c]))).values()) { x.fillStyle = rgba(C.rare, 0.22); x.fillRect(dx * cw, dy * ch, cw, ch); }
  for (const c of f.cams) for (let yy = 0; yy < MH; yy++) for (let xx = 0; xx < MW; xx++) if (inCone(f, c.x, c.y, c.a, Math.PI / 6, 14, xx, yy)) { x.fillStyle = rgba(C.danger, 0.14); x.fillRect(xx * cw, yy * ch, cw, ch); }
  // the way through (Greg, 2026-11-23): the shortest walk from the stairs up to the payload (F3) or the stairs down (F2),
  // its floor marks in the accent color (over a patrol's red). f.route: its cells, for the caption.
  const goal = f.payload && !f.payload2 ? f.payload : f.down || f.payload, from = f.up || f.start;   // (a set floor's F1: from your door)
  f.route = goal && from ? route(f, from.x, from.y, goal.x, goal.y) || [] : [];
  const way = new Set(f.route.map(([px, py]) => px + ',' + py));
  const walk = new Set(f.pats.flatMap(p => p.path.map(([px, py]) => px + ',' + py)));   // (a patrol's walk: its floor marks go red; a CAM's view is the red wash)
  for (let yy = 0; yy < MH; yy++) for (let xx = 0; xx < MW; xx++) {
    const c = at(f, xx, yy); if (c === ' ') continue;
    const k = xx + ',' + yy, g0 = c === '#' ? wallGlyph(f, xx, yy) : c === 'm' ? machineGlyph(f, xx, yy) : c === 'b' ? beltGlyph(f, xx, yy) : c === 'x' ? crateLetter(f, xx, yy) : c === '.' && f.halls.has(k) ? (f.junc && f.junc.has(k) ? JUNC_GLYPH : HALL_GLYPH) : GLYPH[c] || c;
    const onWay = way.has(k) && '.+'.includes(c);
    if (c === 'x') { x.fillStyle = C.leg; x.fillRect(xx * cw, yy * ch, cw, ch); cell(xx, yy, g0, C.bg, false); continue; }   // (a crate: a chip)
    // (as the game draws them: a CARDBOARD BOX and YOUR DOOR as chips, PIPES joined up)
    if (c === 'X' || c === 'E') { x.fillStyle = c === 'X' ? C.money : C.green; x.fillRect(xx * cw, yy * ch, cw, ch); cell(xx, yy, c === 'X' ? '┼' : '⌂', C.bg, false); continue; }

    // (the viewer shows all of it: a CAPTCHA door's ?, every PRESSURE TILE's ¤, as the game does once you've found them)
    if (c === '+' && f.captcha && f.captcha.get(k)) { cell(xx, yy, '?', C.money, false); continue; }
    if (f.ptiles && f.ptiles.get(k)) { cell(xx, yy, '¤', C.danger, false); continue; }
    if (c === '+' && lockAt(f, xx, yy)) { cell(xx, yy, '+', C.danger, false); continue; }   // (a locked door: batch G3)
    if (f.stations && f.stations.get(k) && f.stations.get(k).mimic) { cell(xx, yy, 'L', C.danger, false); continue; }   // (a HONEYPOT: its L in red, here only)
    cell(xx, yy, g0, onWay ? C.accent : (c === 'b' && g0 === 'X') || (walk.has(k) && '.+'.includes(c)) ? C.danger : C[TCOL[c]] || C.text, false);
  }
  // (each piece on a cleared cell, as in the game)
  const piece = (px, py, c, col) => { x.fillStyle = C.bg; x.fillRect(px * cw, py * ch, cw, ch); cell(px, py, c, col); };
  if (f.payload) piece(f.payload.x, f.payload.y, '$', C.money);
  if (f.trash) piece(f.trash.x, f.trash.y, '▴', C.green);   // (THE TRASH: the chute's end, as the game draws it)
  for (const c of f.cams) piece(c.x, c.y, CAM_GLYPH, C.danger);
  // the SCANNERS (batch M): the spinning one's pivot and its beam now; the wall one's head and its beam
  if (f.arm) { for (const [ax, ay] of armCells(f)) cell(ax, ay, armBeam(f), rgba(C.danger, 0.6), false); piece(f.arm.x, f.arm.y, ARM_GLYPH, C.danger); }
  for (const w of f.wscans || []) { for (const [ax, ay] of wscanBeam(f, w)) cell(ax, ay, w.bx ? '━' : '┃', rgba(C.danger, 0.6), false); piece(w.x, w.y, wsHead(w), C.danger); }
  for (const c of f.crowd || []) piece(c.x, c.y, '☺', C.text);   // (STAFF: batch L5)
  for (const p of f.pats) piece(p.x, p.y, unitGlyph(p), C.danger);   // (P, G guard, D drone; a HONEYPOT's still a cache, L, till it wakes)
  // each room's type (gold) or role (grey): a little tag over its top-left corner, off the grid (Greg, 2026-11-24:
  // drawn into the wall's cells they read as part of the room), small, on a dark pill, like the caption under the
  // floor. A room on the top row: its tag just inside its top wall (above it would be off the floor).
  // (the size of the caption under the floor, read off it so the two always match; the LABELS button or L turns the
  // layer off: V.labels)
  x.font = '400 ' + tf + 'px "JetBrains Mono", Consolas, monospace'; x.textAlign = 'left'; x.textBaseline = 'alphabetic';
  if (labels) for (const o of f.rooms || []) {
    const label = o.label ? o.label : o.role === 'closet' ? '' : o.type ? ROOM_TYPES[o.type][0].replace(/^THE /, '').toLowerCase() : o.role === 'way' ? '' : o.role;
    if (!label) continue;
    const w = x.measureText(label).width + 6, lx = o.x * cw + 2, by = o.y > 0 ? o.y * ch - 2 : (o.y + 1) * ch + tf;
    x.fillStyle = rgba(C.bg, 0.85); x.fillRect(lx - 3, by - tf, w, tf + 4);
    x.fillStyle = o.type || o.label ? C.money : C.mid; x.fillText(label, lx, by);
  }
}
// ---------- the room viewer (Greg, 2026-11-26) ----------
// a duct cell's pipe: joins to its neighbours on the same duct (the same order as wallGlyph)
function pipeGlyph(f, x, y) {
  const u = (i, j) => ductLink(f, x, y, i, j);
  const k = (u(x, y - 1) ? 1 : 0) | (u(x, y + 1) ? 2 : 0) | (u(x + 1, y) ? 4 : 0) | (u(x - 1, y) ? 8 : 0);
  return ['═', '║', '║', '║', '═', '╚', '╔', '╠', '═', '╝', '╗', '╣', '═', '╩', '╦', '╬'][k];
}
return { pipeGlyph, JUNC_GLYPH, HALL_GLYPH, rgba, WALLISH, wsHead, unitGlyph, ARM_DIRS, ARM_GLYPH, armBeam, armCells, lockAt, wallGlyph, CAM_GLYPH, beltGlyph, crateLetter, machineGlyph, GLYPH, TCOL, drawFloorCard };
};
