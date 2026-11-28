// NeoN+1 sneakernet/sneakernet.js: SNEAKERNET, the heist mode (docs/SNEAKERNET.md). Moved here from
// dist/lab/sneakernet.html (the demo) as it was, the first step of the merge ("The merge plan"). Kept apart from the
// game's code: one global, SNK, and nothing runs till SNK.boot(host) is called. host: what it takes from the game
// (for now the demo page's GAME: the palette C, PALETTES, CHIPS, applyPalette, mixHex, FX). Needs the game's
// data/palettes.js, engine/core.js, data/fx.js and engine/fx.js loaded first, and the demo page's DOM (for now).
'use strict';
NEON_FILES.push(['sneakernet/sneakernet.js', 'v16.02']);
var SNK = window.SNK = window.SNK || {};   // (var: every SNEAKERNET file says this line; works with the checks' window too)
SNK.boot = function (GAME) {
'use strict';
// ---------- the screen: the game's grid (docs/LAYOUT.md) ----------
const SW = 36, SH = 38, MAP_Y = 8, MW = 36, MH = 23;   // the board: rows 8-30, 36 x 23
const LINE_H = 1.22, CHAR_W = 0.6;
// The colors: the game's palette (GAME.C, set by applyPalette), plus a few of the demo's own made from it.
const C = {};
const PALS = Object.keys(GAME.PALETTES);
let pal = 0;
try { pal = Math.max(0, PALS.indexOf(localStorage.getItem('neon.sneakernet.pal'))); } catch (e) { /* private mode */ }
{ const q = new URLSearchParams(location.search).get('pal'); if (q && PALS.includes(q)) pal = PALS.indexOf(q); }
function setPal(i) {
  pal = (i + PALS.length) % PALS.length; GAME.applyPalette(PALS[pal], true);
  const P = GAME.C, was = Object.assign({}, C);
  Object.assign(C, { bg: P.bg, dim: P.dim, mid: P.mid, text: P.text, bright: P.bright, accent: P.accent, danger: P.danger, money: P.money, rep: P.rep,
    rare: P.rare, green: P.common, leg: GAME.CHIPS.legendary.bg, seen: GAME.mixHex(P.bg, P.dim, 0.45) });
  // (the message keeps a color, not a slot: move it to the same slot in the new palette)
  try { if (S && S.msgCol) { const k = Object.keys(was).find(k => was[k] === S.msgCol); if (k) S.msgCol = C[k]; } } catch (e) { /* (the first call: S isn't there yet) */ }
  try { localStorage.setItem('neon.sneakernet.pal', PALS[pal]); } catch (e) { /* private mode */ }
}
setPal(pal);
const rgba = (hex, a) => 'rgba(' + [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)).join(',') + ',' + a + ')';
const cv = document.getElementById('cv'), g = cv.getContext('2d');
let L = {};
function layout() {
  const dpr = window.devicePixelRatio || 1, w = innerWidth, h = innerHeight;
  const fs = Math.min(w / (SW * CHAR_W), h / (SH * LINE_H));
  cv.width = w * dpr; cv.height = h * dpr; cv.style.width = w + 'px'; cv.style.height = h + 'px';
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  L = { fs, cw: fs * CHAR_W, ch: fs * LINE_H, ox: (w - SW * fs * CHAR_W) / 2, oy: (h - SH * fs * LINE_H) / 2 };
}
addEventListener('resize', () => { layout(); draw(); });

// ---------- the seed ----------
const hashStr = s => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
const rngFrom = n => () => { n |= 0; n = n + 0x6D2B79F5 | 0; let t = Math.imul(n ^ n >>> 15, 1 | n); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const newSeed = () => Array.from({ length: 6 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(Math.random() * 32)]).join('');

// ---------- tiles ----------
// ' ' void (outside everything)  '#' wall  '.' floor  '+' door  '<' stairs up  '>' stairs down  'E' the way in
// 'F' fire exit  'K' trash chute  'p' pillar  'v' vent (a hatch in a room's floor: the ducts are a layer under the floor,
// f.ducts / f.under, not tiles)
const T = {
  'k': { walk: 1, see: 1, hide: 1 }, '7': { walk: 0, see: 0, station: 1 },   // (batch L4: a bed, hide in it; a slot machine)
  'Z': { walk: 0, see: 1, station: 1 },
  '[': { walk: 0, see: 0 }, ']': { walk: 0, see: 0 },   // (a TELEPORTER's housing, either side of its pad: full cover)   // (THE ORACLE's old chatbot: batch M4)
  // (batch K's rooms: glass / chain link: no way through, no hiding behind; pipes: go under, nothing sees through;
  // a stack of pallets; shelves; a junction box (a station, on the wall); a teleporter pad (a station you stand on))
  '|': { walk: 0, see: 1 }, '~': { walk: 1, see: 0, hide: 1 }, 'q': { walk: 0, see: 0 }, 'h': { walk: 0, see: 0 }, 'J': { walk: 0, see: 0, station: 1 }, 'O': { walk: 1, see: 1, station: 1 },
  'X': { walk: 1, see: 1, hide: 1 },   // (a CARDBOARD BOX, batch G2: step in to hide, as a plant; BOX WALK carries it)
  ' ': { walk: 0, see: 0 }, '#': { walk: 0, see: 0 }, '.': { walk: 1, see: 1 }, '+': { walk: 1, see: 1 }, '<': { walk: 1, see: 1 },
  '>': { walk: 1, see: 1 }, 'E': { walk: 1, see: 1 }, 'F': { walk: 1, see: 1 }, 'K': { walk: 1, see: 1 }, 'p': { walk: 0, see: 0 },
  'v': { walk: 1, see: 1 }, 'r': { walk: 0, see: 0 }, 'd': { walk: 0, see: 1, low: 1 }, 'g': { walk: 1, see: 1, hide: 1 }, '=': { walk: 0, see: 1, low: 1 }, '"': { walk: 1, see: 1, hide: 1 }, 'b': { walk: 1, see: 1 }, 'x': { walk: 0, see: 0 },
  'T': { walk: 0, see: 0, station: 1 },   // (a terminal's set in a wall: blocks sight as one)
  // (a LOOT CACHE, a RE-UP, a BAG SWAP, a CHIP RACK: things on the floor you walk over, Greg 2026-11-24; USE them on or
  // beside them. The machines (VENDING, COFFEE) and the TERMINAL in its wall still stop you.)
  'L': { walk: 1, see: 1, station: 1 }, 'R': { walk: 1, see: 1, station: 1 }, 'B': { walk: 1, see: 1, station: 1 },
  'Q': { walk: 1, see: 1, station: 1 },   // (a CHIP RACK: a passive to add, Greg 2026-11-24)
  // (the set pieces' things, 2026-11-24: a vending machine and a coffee machine (THE BREAK ROOM: both set in its wall
  // since 2026-11-26, so neither sees through), a sticky note (the
  // CAPTCHA DOOR's answer), junk (THE TRASH: low cover), the hoverpad (THE ROOF: stand on it))
  'V': { walk: 0, see: 0, station: 1 }, 'C': { walk: 0, see: 0, station: 1 }, 'N': { walk: 0, see: 1, station: 1 }, 'j': { walk: 0, see: 1, low: 1 }, 'H': { walk: 1, see: 1 }, 'w': { walk: 0, see: 1 }, 'o': { walk: 0, see: 1 }, 's': { walk: 0, see: 1, low: 1 }, 'u': { walk: 0, see: 0 }, 'm': { walk: 0, see: 0 },
  // (the set floors, 2026-11-25: a sign in a wall, a rule to tap and read; an AFK avatar, idle since 1999: in the way,
  // but nothing to it)
  'I': { walk: 0, see: 0 }, 'A': { walk: 0, see: 1 },
  'S': { walk: 1, see: 1, station: 1 },   // (a SUPPLY DROP: gear to take, EPISODE 1. Walk over it, as a cache)
};
const WALLISH = '#+EFTIVC';   // what joins up into box-drawn walls (a terminal's in a wall now, the break room's machines, and a set floor's signs; the chute, K, sits on a room's floor: not a wall. Greg, H3SDQ4)
const INFO = {
  '#': ['WALL', 'it blocks you, and what sees.'], '.': ['FLOOR', ''], '+': ['A DOOR', 'closed: blocks sight. step in to open.'],
  '<': ['STAIRS UP', 'USE: up a floor.'], '>': ['STAIRS DOWN', 'USE: down a floor.'], 'E': ['THE WAY IN', 'your door. leave by it: a clean job.'],
  'F': ['FIRE EXIT', 'USE: out now. loud: less pay.'], 'K': ['TRASH CHUTE', 'USE: down into THE TRASH, a floor below. no way back up it.'],
  'p': ['PILLAR', 'hide behind it. nothing sees through.'], 'v': ['VENT', 'a hatch to the ducts. USE: in, or out.'], 'r': ['RACKS', 'servers. nothing sees through: hide in the rows.'], 'd': ['DESKS', 'low cover: hide right behind one.'], 'g': ['A PLANT', 'step in: hidden unless right by you.'],
  'u': ['A STATUE', 'nothing sees through it.'], '=': ['A BENCH', 'low cover: hide right behind it.'],
  '"': ['PLANT BEDS', 'step in: hidden unless right by you.'],
  'T': ['A TERMINAL', 'USE beside it: one thing it can do.'], 'L': ['A LOOT CACHE', 'USE on or by it: whatever\'s in it. it counts if you get out.'],
  'R': ['A RE-UP', 'USE on or by it: INT, or a tool.'], 'Q': ['A CHIP RACK', 'USE on or by it: 2 skills and an augment; one is yours, for the run.'],'B': ['A BAG SWAP', 'USE on or by it: trade your tools for a bag.'],
  'V': ['A VENDING MACHINE', 'USE beside it: +1 of a tool you carry. it takes ROOT.'], 'C': ['A COFFEE MACHINE', 'USE beside it: +1 INT. loud: +1 ALERT. it takes ROOT.'],
  'N': ['A STICKY NOTE', 'someone wrote a password on it.'], 'w': ['THE PARAPET', 'the roof\'s edge. a long way down.'], 'o': ['THE EDGE', 'no parapet here. step off it: you fall. (ROPE or GRAPPLE at LVL 2: down the side, out.)'], 's': ['SOLAR PANELS', 'low cover: hide right behind a row.'], 'j': ['JUNK', 'deleted files, piled up. low cover.'], 'H': ['THE HOVERPAD', 'stand on it, USE: call the hover. then hold out.'],
  'b': ['THE BELT', 'it carries you. off before the X.'], 'x': ['A CRATE', 'on the belt. nothing sees through.'], 'm': ['A TANK', 'machinery. nothing sees through it.'], ' ': ['', ''],
  '|': ['GLASS', 'no way through it. and nothing\'s hidden behind it.'], '~': ['PIPES', 'duck under them: full cover, as a plant. nothing sees through.'],
  'q': ['A STACK', 'pallets. nothing sees through: hide in the gaps.'], 'h': ['SHELVES', 'nothing sees through.'],
  'J': ['A JUNCTION BOX', 'set in the wall. USE beside it: the floor\'s power off, 25 turns. once.'], 'O': ['A TELEPORTER', 'USE on it: you\'re on the other pad.'],
  '[': ['A TELEPORTER', 'its housing. nothing sees through: hide behind it.'], ']': ['A TELEPORTER', 'its housing. nothing sees through: hide behind it.'],
  'k': ['A BED', 'step in: full cover, as a plant.'], '7': ['A SLOT MACHINE', 'USE beside it: one pull. loud.'],
  'Z': ['THE ORACLE', 'an old chatbot. USE beside it: ask it one thing.'],
  'X': ['A CARDBOARD BOX', 'step in and stand still: full cover. (BOX WALK: walk in it; seen moving, you\'re seen.)'],
  'I': ['A SIGN', ''], 'S': ['A SUPPLY DROP', 'ACTIONS on or by it: tools to take.'], 'A': ['AN AFK AVATAR', 'idle since 1999. it sees nothing.'],
};

// ---------- a floor ----------
function newFloor(name) {
  const t = Array.from({ length: MH }, () => Array(MW).fill(' '));
  return { halls: new Set(), ducts: [], under: new Map(), name, t, seen: Array.from({ length: MH }, () => Array(MW).fill(false)), cams: [], pats: [], arm: null, payload: null, up: null, down: null, trail: [] };
}
const inb = (x, y) => x >= 0 && y >= 0 && x < MW && y < MH;
const at = (f, x, y) => inb(x, y) ? f.t[y][x] : ' ';
const set = (f, x, y, c) => { if (inb(x, y)) f.t[y][x] = c; };
function room(f, x, y, w, h) {   // walls round it, floor in it (an existing floor cell stays floor: rooms can overlap)
  for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) {
    const edge = i === x || j === y || i === x + w - 1 || j === y + h - 1;
    if (edge) { if (at(f, i, j) === ' ') set(f, i, j, '#'); } else set(f, i, j, '.');
  }
}
// a box that always draws its walls (THE RING's rings sit inside each other)
function box(f, x, y, w, h) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) set(f, i, j, i === x || j === y || i === x + w - 1 || j === y + h - 1 ? '#' : '.'); }
const passable = (f, x, y) => !!T[at(f, x, y)].walk;
// a closed door blocks sight (REAL DOORS, below); an open one doesn't
const opaque = (f, x, y) => !T[at(f, x, y)].see || (at(f, x, y) === '+' && !(f.open && f.open.has(x + ',' + y))) || !!(f.smoke && f.smoke.get(x + ',' + y) > 0) || !!(f.crowdAt && f.crowdAt.has(x + ',' + y));   // (SMOKE: useGear; a CROWD: batch L5)
// LIGHT (Greg, 2026-11-23/24): a cell is lit if its room's lights are on (f.lit: a lit room's floor and the walls
// round it; THE RING, F1, is lit all over) and the power's on. In the dark everyone (you, CAMs, patrols) sees only
// DARK_SEE (by the same measure as the cones: across, and rows count double); in the light, as far as they can.
const DARK_SEE = 5, DARK_SEE_YOU = 7;   // (you see a little farther in the dark than they do: the dark is on the sneaker's side)
const litAt = (f, x, y) => !(f.powerOff > 0) && !(f.out && f.out.has(x + ',' + y)) && (f.litAll || (f.lit && f.lit.has(x + ',' + y)));   // (f.out: rooms SHADOW put out, shadowStep)
// SHADOW's blackout (Greg, 2026-11-26): step into a lit room (not a closet) and its lights die for a while (SHADOW's
// out). Each time you come in, so a room that's come back on goes out again. f.outs: { o, cells, t }; f.out: their cells.
function shadowStep(f) {
  if (f.outs && f.outs.length) {
    for (const b of f.outs) b.t--;
    for (const b of f.outs) if (b.t <= 0 && b.o.set.has(S.x + ',' + S.y)) say('the lights in here come back on.', C.money);
    f.outs = f.outs.filter(b => b.t > 0); f.out = new Set(f.outs.flatMap(b => b.cells));
  }
  const ro = !S.inDuct && pass('NPJ') && f.roomOf ? f.roomOf.get(S.x + ',' + S.y) : null;
  if (ro && ro !== S.shadowRoom && ro.role !== 'closet' && litAt(f, S.x, S.y)) {
    const cells = []; for (const [x, y] of ro.cells) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) cells.push((x + i) + ',' + (y + j));   // (its floor and the walls round it, as f.lit has them)
    (f.outs = f.outs || []).push({ o: ro, cells, t: pass('NPJ').out }); f.out = new Set(f.outs.flatMap(b => b.cells));
    say('SHADOW: the lights in here die. ' + pass('NPJ').out + ' turns.', C.rare);
  }
  S.shadowRoom = ro || null;
}

// ---------- F1: THE RING (by hand: round 2's map 1) ----------
// A core in a ring in a ring. The way in is at the bottom of the outer ring; every ring's door is on another side.
// The core's SCANNER (f.arm) turns, an eighth a turn; walls stop its beam. The stairs down are in the core.
// F1 (Greg, 2026-11-26: not always the same; batch L2): from the generator 3 runs in 4, THE RING the 4th. A generated
// F1: your door where its stairs up would be (you start beside it), stairs up to THE ROOF in another room, a fire exit
// in an outside wall.
const RING_CHANCE = 0.25;
function floorOne(seed) {
  const r = rngFrom(hashStr(seed + ':f1')), roll = r(); if (ringPick || roll < RING_CHANCE) return floorRing(seed);
  const f = floorGen(seed, 1, false), u = f.up, rooms = f.rooms || [];
  set(f, u.x, u.y, 'E');
  const st = D4.map(([i, j]) => [u.x + i, u.y + j]).find(([x, y]) => at(f, x, y) === '.') || [u.x, u.y]; f.start = { x: st[0], y: st[1] }; delete f.up;
  const startRoom = rooms.find(o => o.set.has(u.x + ',' + u.y)), downRoom = f.down && rooms.find(o => o.set.has(f.down.x + ',' + f.down.y));
  for (const o of shuffled(rooms.filter(o => o !== startRoom && o !== downRoom && o.role !== 'closet' && o.type !== 'vault'), r)) {
    const c = shuffled(o.cells.filter(([x, y]) => at(f, x, y) === '.' && D4.every(([i, j]) => T[at(f, x + i, y + j)].walk || at(f, x + i, y + j) === '#')), r)[0];
    if (c) { set(f, c[0], c[1], '<'); if (roomJoined(f, o)) { f.roofAt = { x: c[0], y: c[1] }; break; } set(f, c[0], c[1], '.'); }
  }
  const wall = outerWall(f, rooms.filter(o => o !== startRoom && o !== downRoom), r); if (wall) set(f, wall.x, wall.y, 'F');
  f.name = f.name || 'THE LOBBY'; return f;
}
// a second payload (batch L1): 1 run in 3, on F2, in a dead end, as far from the stairs down as it can be. Either one
// starts the ALARM; the other's still there for the taking. (S.payN: how many you took)
const PAY2_CHANCE = 1 / 3;
function secondPayload(seed, f) {
  const r = rngFrom(hashStr(seed + ':pay2')); if (r() > PAY2_CHANCE || !f || f.payload) return;
  const side = (f.rooms || []).filter(o => o.role === 'side' && o.type !== 'closet'), pool = side.length ? side : (f.rooms || []).filter(o => o.role !== 'start' && o.role !== 'closet');
  const cells = pool.flatMap(o => o.cells).filter(([x, y]) => at(f, x, y) === '.' && !(f.stations && f.stations.get(x + ',' + y)) && !f.pats.some(p => p.x === x && p.y === y));
  if (!cells.length) return;
  const far = f.up ? (([x, y]) => Math.abs(x - f.up.x) + Math.abs(y - f.up.y)) : () => 0, best = cells.sort((a, b) => far(b) - far(a)).slice(0, 6), [x, y] = best[Math.floor(r() * best.length)];
  f.payload = { x, y }; f.payload2 = true;
}
// THE RING from the seed (Greg, 2026-11-26): the same three rings, but what's in them varies. Its own draws (':ring').
//   - the way in on any side; each ring's doors on other sides than the one outside it (1 or 2 into the middle ring),
//     so you always walk round. The fire exit on another side; the stairs to THE ROOF far round the outer ring; the
//     stairs down in the core, far from its door.
//   - the patrol walks the middle ring (3 in 4) or the outer one, either way round. 1 CAM (now and then 2), in a corner
//     of any ring. The core's SCANNER spins (4 in 5) or is a wall SCANNER sliding along its top or bottom wall.
//   - pillars (corners, sides, the middle ring, the core, or none), plants in corners, a terminal in the outer wall,
//     1 to 3 loot caches (a rich one in the core now and then), a re-up, ducts, a CARDBOARD BOX, now and then a belt
//     along the outer ring. Each thing only where it leaves every cell reachable and the patrol's walk clear.
// ringPick: the viewer's PLAY IT forces F1 to be THE RING for that seed.
let ringPick = false;
function floorRing(seed = 'RING') {
  const r = rngFrom(hashStr(seed + ':ring')), ri = (a, b) => a + Math.floor(r() * (b - a + 1)), pick = a => a[Math.floor(r() * a.length)];
  const f = newFloor('THE RING'); f.litAll = true; f.stations = new Map(); f.belts = []; f.beltAt = new Map(); f.beltPhase = 0; f.beltR = rngFrom(hashStr(seed + ':belts:1'));
  const OUT = [1, 0, 34, 23], MID = [5, 3, 26, 17], CORE = [10, 6, 16, 11];   // the outer ring, the middle ring, the core (x, y, w, h: walls in)
  box(f, ...OUT); box(f, ...MID); box(f, ...CORE);
  const SIDES = ['n', 's', 'e', 'w'], STEP = { n: [0, 1], s: [0, -1], e: [-1, 0], w: [1, 0] };   // (STEP: from a door, inward)
  // the cells of a box's wall on one side, m in from its corners
  const along = ([x, y, w, h], s, m) => { const out = []; if (s === 'n' || s === 's') for (let i = x + m; i <= x + w - 1 - m; i++) out.push([i, s === 'n' ? y : y + h - 1]); else for (let j = y + m; j <= y + h - 1 - m; j++) out.push([s === 'w' ? x : x + w - 1, j]); return out; };
  const inBox = ([x, y, w, h], cx, cy) => cx > x && cx < x + w - 1 && cy > y && cy < y + h - 1;
  // the doors
  const eSide = pick(SIDES), e = pick(along(OUT, eSide, 4)); set(f, e[0], e[1], 'E'); f.start = { x: e[0] + STEP[eSide][0], y: e[1] + STEP[eSide][1] };
  const midSides = shuffled(SIDES.filter(s => s !== eSide), r).slice(0, r() < 0.5 ? 2 : 1);
  for (const s of midSides) { const d = pick(along(MID, s, 3)); set(f, d[0], d[1], '+'); }
  const coreSide = pick(SIDES.filter(s => !midSides.includes(s))), cd = pick(along(CORE, coreSide, 3)); set(f, cd[0], cd[1], '+');
  // the rings as rooms (their floor), for the stations, the ducts and the viewer's labels
  const ringRoom = (test, label, role) => { const cells = []; for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) if (at(f, x, y) === '.' && test(x, y)) cells.push([x, y]);
    const o = { cells, set: new Set(cells.map(c => c + '')), label, role, shape: 'ring', x: 0, y: 0, w: 0, h: 0 }; let best = 1e9;
    for (const [x, y] of cells) { const d = Math.hypot(x - 18, (y - 11) * 2); if (d < best) { best = d; o.mid = { x, y }; } } o.cx = o.mid.x; o.cy = o.mid.y; return o; };
  const outer = ringRoom((x, y) => inBox(OUT, x, y) && !inBox(MID, x, y) && !(x >= 5 && x <= 30 && y >= 3 && y <= 19), 'outer ring', 'start');
  const middle = ringRoom((x, y) => inBox(MID, x, y) && !(x >= 10 && x <= 25 && y >= 6 && y <= 16), 'middle ring', 'way');
  const core = ringRoom((x, y) => inBox(CORE, x, y), 'the core', 'goal');
  const rooms = [outer, middle, core]; for (const o of rooms) o.doors = roomDoors(f, o);
  // the core's SCANNER: spinning in the middle, or (1 in 5) a wall one on a core wall without the door
  const wsSide = r() < 0.2 ? pick(['n', 's'].filter(s => s !== coreSide)) : null;
  if (wsSide) { const y = wsSide === 'n' ? 6 : 16; f.wscans = [{ ax: 'x', x: ri(12, 23), y, lo: 11, hi: 24, d: r() < 0.5 ? 1 : -1, bx: 0, by: wsSide === 'n' ? 1 : -1 }]; }
  else { set(f, 18, 11, 'p'); f.arm = { x: 18, y: 11, dir: ri(0, 7) }; }
  // the stairs down: the core, far from its door, off the SCANNER's pivot
  { const dd = bfs(f, cd[0], cd[1]), opts = core.cells.filter(([x, y]) => at(f, x, y) === '.' && Math.abs(x - 18) + Math.abs(y - 11) > 2).sort((a, b) => dd[b[1]][b[0]] - dd[a[1]][a[0]]).slice(0, 8), [x, y] = pick(opts);
    set(f, x, y, '>'); f.down = { x, y }; }
  // the fire exit: another side of the outer wall
  const fs = pick(SIDES.filter(s => s !== eSide)), fe = pick(along(OUT, fs, 4)); set(f, fe[0], fe[1], 'F');
  // the patrol's walk (a loop round the middle of its ring), from the far side of it, either way round
  const loopRect = (x0, y0, x1, y1) => { const p = []; for (let x = x0; x <= x1; x++) p.push([x, y0]); for (let y = y0 + 1; y <= y1; y++) p.push([x1, y]); for (let x = x1 - 1; x >= x0; x--) p.push([x, y1]); for (let y = y1 - 1; y > y0; y--) p.push([x0, y]); return p; };
  f.ringPatrol = r() < 0.75 ? 'middle' : 'outer';
  let loop = f.ringPatrol === 'middle' ? loopRect(7, 5, 28, 17) : loopRect(3, 2, 32, 20);
  if (r() < 0.5) loop.reverse();
  { const far = loop.reduce((bi, c, i) => Math.abs(c[0] - f.start.x) + Math.abs(c[1] - f.start.y) > Math.abs(loop[bi][0] - f.start.x) + Math.abs(loop[bi][1] - f.start.y) ? i : bi, 0); loop = loop.slice(far).concat(loop.slice(0, far)); }
  const onLoop = new Set(loop.map(c => c + ''));
  const byWay = (x, y) => D4.some(([i, j]) => '+EF<>'.includes(at(f, x + i, y + j)));
  const free = (x, y) => at(f, x, y) === '.' && !onLoop.has(x + ',' + y) && !byWay(x, y) && !(x === f.start.x && y === f.start.y);
  const allJoined = () => { const d = bfs(f, f.start.x, f.start.y); for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) if (T[at(f, x, y)].walk && !d[y][x]) return false; return true; };
  const put = (x, y, c) => { if (!free(x, y)) return false; set(f, x, y, c); if (allJoined()) return true; set(f, x, y, '.'); return false; };
  // a belt now and then (1 in 5): along the outer ring's top or bottom, by the outer wall, on a side with no way out in it
  const beltSides = ['n', 's'].filter(s => s !== eSide && s !== fs);
  if (beltSides.length && r() < 0.2) {
    const y = pick(beltSides) === 'n' ? 1 : 21, len = ri(12, 18), x0 = ri(4, 31 - len), cells = [];
    for (let x = x0; x < x0 + len; x++) cells.push([x, y]);
    if (r() < 0.5) cells.reverse();
    if (cells.every(([x, y]) => free(x, y))) { const b = { cells }; cells.forEach(([x, y], i) => { set(f, x, y, 'b'); f.beltAt.set(x + ',' + y, { b, i }); });
      for (let i = 2; i < cells.length - 2; i += 3 + ri(0, 1)) putCrate(f, cells[i][0], cells[i][1], r);
      if (allJoined()) f.belts.push(b); else for (const [x, y] of cells) { set(f, x, y, '.'); f.beltAt.delete(x + ',' + y); } }
  }
  // the stairs up to THE ROOF: the outer ring, far round it from the way in (f.roofAt: not f.up, which is where you come down to)
  { const d0 = bfs(f, f.start.x, f.start.y), opts = outer.cells.filter(([x, y]) => free(x, y)).sort((a, b) => d0[b[1]][b[0]] - d0[a[1]][a[0]]).slice(0, 12), [x, y] = pick(opts);
    set(f, x, y, '<'); f.roofAt = { x, y }; }
  f.pats.push(pat(loop, true));
  // the CAMs: a corner of a ring, looking along it (a core corner: at the core's middle)
  const CAMS = [[2, 1, 0.35], [33, 1, Math.PI - 0.35], [2, 21, -0.35], [33, 21, 0.35 - Math.PI], [6, 4, 0.35], [29, 4, Math.PI - 0.35], [6, 18, -0.35], [29, 18, 0.35 - Math.PI],
    ...[[11, 7], [24, 7], [11, 15], [24, 15]].map(([x, y]) => [x, y, Math.atan2((11 - y) * 2, 18 - x)])];
  for (const [x, y, a] of shuffled(CAMS, r).filter(([x, y]) => free(x, y)).slice(0, r() < 0.35 ? 2 : 1)) f.cams.push(cam(f, x, y, a));
  const camAt = (x, y) => f.cams.some(c => c.x === x && c.y === y);
  // pillars: one of the layouts, each pillar only where it fits
  const PILLARS = { corners: [[9, 2], [26, 2], [9, 20], [26, 20]], sides: [[18, 2], [17, 20], [3, 11], [32, 11]], middle: [[8, 8], [8, 14], [27, 8], [27, 14]], core: [[13, 9], [22, 9], [13, 13], [22, 13]], none: [] };
  for (const k of shuffled(Object.keys(PILLARS), r).slice(0, r() < 0.3 ? 2 : 1)) for (const [x, y] of PILLARS[k]) if (!camAt(x, y)) put(x, y, 'p');
  // plants: in the rings' corners (a cell with walls on two sides)
  { const corners = shuffled([outer, middle].flatMap(o => o.cells).filter(([x, y]) => free(x, y) && !camAt(x, y) && D4.filter(([i, j]) => at(f, x + i, y + j) === '#').length >= 2), r);
    for (const [x, y] of corners.slice(0, ri(2, 6))) put(x, y, 'g'); }
  // the stations: a terminal in the outer wall (it has nothing behind it), loot, a re-up
  if (r() < 0.7) { const s = wallSpots(f, outer).filter(([x, y]) => !byWay(x, y)); if (s.length) { const [x, y] = pick(s); set(f, x, y, 'T'); f.stations.set(x + ',' + y, { kind: 'T', used: false }); } }
  for (let k = 0, n = ri(1, 3); k < n; k++) wallStation(f, pick([outer, middle]), 'L', r);
  if (r() < 0.5) wallStation(f, core, 'L', r, { rich: true });
  if (r() < 0.4) wallStation(f, pick([outer, middle]), 'R', r);
  // ducts (ring to ring), and a CARDBOARD BOX now and then
  if (r() < 0.7) ducts(f, rooms, r, ri(1, 2), null);
  if (r() < 0.5) placeBoxes(f, rooms, [], seed);
  f.rooms = rooms; f.roomOf = new Map(); for (const o of rooms) for (const [x, y] of o.cells) f.roomOf.set(x + ',' + y, o);
  return f;
}

// ---------- SET FLOORS: EPISODE 1 (the training) and THE BBS (Greg, 2026-11-25; docs/FORTY_DOLLARS.md) ----------
// Floors made by hand, the same every time: newRun('TRAINING') plays the training sim (EPISODE 1), newRun('BBS') the real heist; the
// floor viewer shows all four. Built with box() and set(), as THE RING is. A spec: rooms (a label for the viewer, and
// the wall's bounds), dark rects, signs (a wall cell: a rule you tap to read), stations, CAMs, units, ducts, captcha.
// (The coordinates are shared with the training's beats below, EP1: change both together.)
const EP1 = {
  A: [2, 13, 8, 20], B: [10, 13, 18, 20], C: [20, 13, 33, 20], D: [20, 3, 33, 7], E: [5, 3, 11, 9],   // F1's rooms (the floor inside)
  signA: [1, 15], supply1: [7, 14], desks: [[13, 15], [14, 15]], plant: [17, 19], pillar: [12, 18], cam1: [33, 20], doorCD: [27, 12], guard: [27, 5],
  chips: [10, 8], stairs: [7, 4],
  land: [2, 2, 13, 10], loop: [22, 2, 34, 12], vault: [22, 17, 34, 20],   // F2's
  cam2: [12, 10], term: [10, 1], doorL: [14, 3], supply2: [17, 3], vent: [22, 2], loot: [34, 12], captcha: [28, 16], note: [35, 7],
  payload: [28, 19], fire: [35, 18], up: [3, 3],
};
const inRect = (r, x = S.x, y = S.y) => x >= r[0] && x <= r[2] && y >= r[1] && y <= r[3];
// the cells along straight runs between waypoints (a patrol's walk, a duct)
function runCells(pts) {
  const out = [];
  for (let i = 0; i < pts.length - 1; i++) { let [x, y] = pts[i]; const [x1, y1] = pts[i + 1];
    while (x !== x1 || y !== y1) { out.push([x, y]); x += Math.sign(x1 - x); y += Math.sign(y1 - y); } }
  out.push(pts[pts.length - 1]); return out;
}
// the rest of a set floor, from its spec
function setFloor(f, spec) {
  f.stations = new Map(); f.ptiles = new Map(); f.captcha = new Map(); f.open = new Set(); f.signs = new Map(); f.set = true;
  f.beltR = rngFrom(hashStr(f.name));
  for (const [x, y, title, text] of spec.signs || []) { set(f, x, y, 'I'); f.signs.set(x + ',' + y, [title, text]); }
  for (const [x, y, kind, extra] of spec.stations || []) { set(f, x, y, kind); f.stations.set(x + ',' + y, Object.assign({ kind, used: false }, extra || {})); }
  for (const [x, y, a, fixed] of spec.cams || []) f.cams.push(Object.assign(cam(f, x, y, a), fixed ? { fixed: true } : {}));   // (fixed: it doesn't sweep, tick)
  for (const pts of spec.halls || []) for (const [x, y] of runCells(pts)) { if (at(f, x, y) === ' ') set(f, x, y, '.'); f.halls.add(x + ',' + y); }
  for (const [x, y, fx, fy, extra] of spec.guards || []) { const p = pat([[x, y]], true); Object.assign(p, { guard: true, fx, fy, base: [fx, fy], tw: 0 }, extra || {}); f.pats.push(p); }
  for (const [pts, loop, extra] of spec.pats || []) { const p = pat(runCells(pts), loop); Object.assign(p, extra || {}); f.pats.push(p); }
  for (const pts of spec.ducts || []) { const cells = runCells(pts), duct = { cells, known: false }; f.ducts.push(duct);
    set(f, pts[0][0], pts[0][1], 'v'); const e = pts[pts.length - 1]; set(f, e[0], e[1], 'v');
    for (const [x, y] of cells) { const k = x + ',' + y; f.under.set(k, (f.under.get(k) || []).concat(duct)); } }
  for (const [x, y] of spec.tiles || []) f.ptiles.set(x + ',' + y, { armed: true, known: false });
  if (spec.captcha) { const [dx, dy, nx, ny, glyph] = spec.captcha; set(f, nx, ny, 'N'); f.captcha.set(dx + ',' + dy, { glyph, opts: [glyph, ...CAPTCHA_GLYPHS.filter(g => g !== glyph).slice(0, 3)].sort(), locked: true, note: nx + ',' + ny }); }
  // the rooms: each a label (the viewer's tag) and its floor cells; lit, unless it's in spec.dark
  f.rooms = (spec.rooms || []).map(([label, x0, y0, x1, y1]) => {
    const cells = []; for (let y = y0 + 1; y < y1; y++) for (let x = x0 + 1; x < x1; x++) if (T[at(f, x, y)].walk) cells.push([x, y]);
    return { label, x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1, cells, set: new Set(cells.map(c => c + '')), mid: { x: (x0 + x1) >> 1, y: (y0 + y1) >> 1 }, role: 'set' };
  });
  f.roomOf = new Map(); for (const o of f.rooms) for (const [x, y] of o.cells) f.roomOf.set(x + ',' + y, o);
  f.lit = new Set();
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) if (!(spec.dark || []).some(r => inRect(r, x, y))) f.lit.add(x + ',' + y);
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) { const c = at(f, x, y); if (c === '<') f.up = { x, y }; if (c === '>') f.down = { x, y }; }
  return f;
}
// EPISODE 1, F1: THE LOBBY (Greg, 2026-11-25: round 2). Your door (a supply drop: a FLARE), a dark room (the hiding
// places; the FLARE shows the CAM ahead), a CAM room; a hall up to a short guard post (a dumb GUARD, its back to you: a
// takedown); a hall to the stairwell (a CHIP RACK: pick a passive), the stairs.
function floorEp1a() {
  const f = newFloor('THE LOBBY');
  box(f, 1, 12, 9, 10); box(f, 9, 12, 11, 10); box(f, 19, 12, 16, 10); box(f, 19, 2, 16, 7); box(f, 4, 2, 9, 9);
  set(f, 5, 21, 'E'); f.start = { x: 5, y: 20 };
  set(f, 9, 16, '+'); set(f, 19, 17, '+'); set(f, ...EP1.doorCD, '+'); set(f, 27, 8, '+'); set(f, 19, 5, '+'); set(f, 12, 5, '+');
  for (const [x, y] of EP1.desks) set(f, x, y, 'd'); set(f, ...EP1.plant, 'g'); set(f, ...EP1.pillar, 'p');
  for (const [x, y] of [[23, 15], [24, 15], [23, 18], [24, 18], [28, 16], [29, 16], [28, 19], [29, 19]]) set(f, x, y, 'd');
  set(f, 21, 20, 'g'); set(f, ...EP1.stairs, '>');
  for (const x of [22, 25, 29, 32]) set(f, x, 4, '=');   // (benches the guard stares past)
  return setFloor(f, {
    rooms: [['your door', 1, 12, 9, 21], ['the dark room', 9, 12, 19, 21], ['the cam room', 19, 12, 34, 21], ['the guard post', 19, 2, 34, 8], ['the stairwell', 4, 2, 12, 10]],
    halls: [[[27, 9], [27, 11]], [[13, 5], [18, 5]]],
    dark: [[10, 13, 18, 20]],
    signs: [[1, 15, 'RULE 1: READ THE RULES.', 'welcome, NEW USER. tap things.'], [14, 21, 'RULE 2: NO LURKING.', 'lurkers will be seen. -SYSOP'],
      [27, 2, 'RULE 3: RESPECT THE MODS.', 'the mods are always watching.'], [8, 2, 'FILE AREAS: DOWNSTAIRS.', 'mind the step.']],
    stations: [[...EP1.supply1, 'S', { gear: 'flare', n: 1 }], [...EP1.chips, 'Q', { chips: ['NPM', 'NPC'] }]],   // (ECHO or TAGGED: both help with F2's patrol; ECHO was EARS, batch E)
    cams: [[...EP1.cam1, Math.atan2(-16, -6)]],
    guards: [[...EP1.guard, 0, -1, { dumb: true }]],   // (a dumb GUARD: never looks about, its back to the door you come in by)
  });
}
// EPISODE 1, F2: THE FILE AREAS (round 2). The landing is split by a wall: a CAM on its bottom wall stares at the door
// on and doesn't turn, so you kill it: the TERMINAL, reached behind shelves and desks. A hall (a supply drop: DARTS) to
// a PATROL's loop round the shelves (a vent in its corner: a duct round the loop), a hall down to the vault's CAPTCHA
// DOOR (its glyph on a sticky note in the loop room), the payload and the FIRE EXIT.
function floorEp1b() {
  const f = newFloor('THE FILE AREAS');
  box(f, 1, 1, 14, 11); box(f, 21, 1, 15, 13); box(f, 21, 16, 15, 6);
  for (let y = 2; y <= 7; y++) set(f, 8, y, '#');   // (the wall that splits the landing: round its foot, the CAM's side)
  for (let y = 5; y <= 8; y++) set(f, 10, y, 'r'); set(f, 10, 3, 'd'); set(f, 11, 3, 'd');   // (the cover to the terminal)
  set(f, ...EP1.up, '<'); set(f, ...EP1.doorL, '+'); set(f, 21, 3, '+'); set(f, 28, 13, '+'); set(f, ...EP1.captcha, '+'); set(f, ...EP1.fire, 'F');
  for (let y = 5; y <= 9; y++) for (let x = 25; x <= 31; x++) set(f, x, y, 'r');   // (the shelves the patrol walks round)
  f.payload = { x: EP1.payload[0], y: EP1.payload[1] };
  return setFloor(f, {
    rooms: [['the landing', 1, 1, 14, 11], ['the loop', 21, 1, 35, 13], ['the vault', 21, 16, 35, 21]],
    halls: [[[15, 3], [20, 3]], [[28, 14], [28, 15]]],
    signs: [[5, 11, 'RULE 4: NO HACKING.', 'terminals are for staff only.'], [28, 1, 'RULE 6: STAY ON TOPIC.', 'off-topic users will be removed.'], [24, 21, 'RULE 7: NO LEECHING.', 'upload before you download.']],
    stations: [[...EP1.term, 'T', { cmds: ['camsoff', 'map', 'alarmoff', 'lights'] }], [...EP1.supply2, 'S', { gear: 'darts', n: 2 }], [...EP1.loot, 'L']],
    cams: [[...EP1.cam2, Math.atan2(-14, 2), true]],   // (fixed, on the door on)
    pats: [[[[33, 11], [23, 11], [23, 3], [33, 3], [33, 10]], true]],
    ducts: [[EP1.vent, [22, 14], [28, 14], [28, 15]]],
    captcha: [...EP1.captcha, ...EP1.note, 'Ψ'],
  });
}
// THE BBS, F1: THE MALL. OFFICEVERSE's welcome screen as a dead mall: a fountain, a chat pit, AFK avatars, a closed food
// court, the shops. Two moderator bots (GUARDs), a CAM, a TERMINAL; the stairs down at the back, past a PRESSURE TILE.
function floorMall() {
  const f = newFloor('THE MALL');
  box(f, 6, 6, 24, 16); box(f, 14, 1, 9, 6); box(f, 1, 10, 6, 8); box(f, 29, 8, 7, 12);
  set(f, 17, 21, 'E'); f.start = { x: 17, y: 20 };
  set(f, 18, 6, '+'); set(f, 6, 14, '+'); set(f, 29, 14, '+'); set(f, 20, 3, '>');
  for (let y = 12; y <= 13; y++) for (let x = 16; x <= 18; x++) set(f, x, y, 'u');   // (the fountain)
  for (const [x, y] of [[15, 11], [19, 11], [15, 14], [19, 14]]) set(f, x, y, '"');
  for (const [x, y] of [[9, 15], [10, 15], [11, 15], [9, 16], [9, 17], [10, 17], [11, 17]]) set(f, x, y, '=');   // (the chat pit)
  for (const [x, y] of [[10, 16], [24, 9], [26, 17], [13, 19], [32, 16]]) set(f, x, y, 'A');   // (AFK since 1999)
  for (const [x, y] of [[7, 7], [28, 7], [7, 20], [28, 20]]) set(f, x, y, 'g');
  for (const [x, y] of [[2, 12], [3, 12], [4, 15]]) set(f, x, y, 'j');
  return setFloor(f, {
    rooms: [['the atrium', 6, 6, 29, 21], ['maintenance', 14, 1, 22, 6], ['the food court', 1, 10, 6, 17], ['the shops', 29, 8, 35, 19]],
    dark: [[2, 11, 5, 16]],
    signs: [[14, 21, 'WELCOME TO OFFICEVERSE!', 'the office of the future.'], [6, 12, 'THE FOOD COURT', 'UNDER CONSTRUCTION. opens 1996.'], [32, 8, 'SHOPS: OPEN 24/7', 'all sales final. since 1999.']],
    stations: [[10, 6, 'T'], [2, 16, 'L'], [35, 9, 'V']],   // (the VENDING machine in the shops' wall, as the break rooms' are)
    cams: [[17, 7, Math.PI / 2]],
    guards: [[12, 12, 1, 0], [23, 13, -1, 0]],
    tiles: [[18, 4]],
  });
}
// THE BBS, F2: THE BACK OFFICE. The file areas (rows of shelves, dark), SYSOP's office behind a CAPTCHA DOOR (its
// glyph on a sticky note), his desk and the REGISTRATIONS tray (the payload's spot: you drop, not take). SYSOP walks
// from his desk out round the file areas and back.
function floorBackOffice() {
  const f = newFloor('THE BACK OFFICE');
  box(f, 1, 16, 9, 7); box(f, 1, 1, 24, 16); box(f, 24, 4, 12, 12);
  set(f, 3, 19, '<'); set(f, 5, 16, '+'); set(f, 24, 9, '+');
  for (const y of [4, 5, 8, 9, 12, 13]) for (const x0 of [3, 14]) for (let x = x0; x < x0 + 8; x++) set(f, x, y, 'r');   // (the shelves)
  for (let x = 29; x <= 32; x++) set(f, x, 8, 'd'); set(f, 34, 14, 'g');
  f.payload = { x: 30, y: 7 };   // (the REGISTRATIONS tray: S.bbs drops the envelope here)
  return setFloor(f, {
    rooms: [['the stairs', 1, 16, 9, 22], ['the file areas', 1, 1, 24, 16], ['SYSOP\'s office', 24, 4, 35, 15]],
    dark: [[2, 2, 23, 15]],
    signs: [[30, 4, 'SYSOP. KNOCK FIRST.', 'no, really. knock.'], [12, 1, 'FILE AREAS 1-12', 'ratio enforced: 1 up, 4 down.']],
    stations: [[9, 19, 'T']],
    cams: [[23, 2, Math.PI]],
    guards: [[12, 3, 0, 1]],
    pats: [[[[31, 6], [26, 6], [26, 9], [23, 9], [23, 14], [12, 14], [12, 7]], false, { sysop: true }]],
    tiles: [[12, 10]],
    captcha: [24, 9, 1, 10, 'Ж'],
  });
}
const SET_RUNS = {
  TRAINING: { floors: [floorEp1a, floorEp1b], msg: 'EPISODE 1. connecting...' },
  BBS: { floors: [floorMall, floorBackOffice], msg: 'NEW USER. read the rules.' },
};
// the floor viewer's set floors
const SET_FLOORS = { ep1a: floorEp1a, ep1b: floorEp1b, mall: floorMall, office: floorBackOffice };

// ---------- THE TRAINING: its beats (docs/FORTY_DOLLARS.md, "The training floors") ----------
// As the game's own trainings (engine/tutorial.js, Greg 2026-11-25): DIALUP's popup blocks till you OK it (say, with
// how under it); then a TASK, a small line over the map that blocks nothing, stays till it's done (act, done), with a
// box round what it's about (hl: map cells, a screen rect, or { hit } a button). The beats go in order: each waits
// for its when, then speaks. Some doors are locked till a beat's done (TUT_LOCKS: a training lock, not a real one).
// A beat that speaks is a checkpoint: caught in training, you're back where it started (trainingCaught).
// The first beat is the kit pick: two kits, and it makes you take the training's (a passive, no gear: the gear comes
// on the way). (The game's runs will open with a pick too: two default kits, or your deck's. docs/FORTY_DOLLARS.md)
const camAt = (f, [x, y]) => f.cams.find(c => c.x === x && c.y === y);
const TRAIN_KIT_LINE = 'DIALUP: "for the demo, take GHOST. it\'s built for sneaking."';
const TRAIN_KITS = [['NK1', 'GHOST'], ['NK3', 'BRUTE']];
function trainKitPopup(line) {
  S.popup = { title: 'PICK A KIT', line, plain: true, opts: TRAIN_KITS.map(([k, name]) => { const c = SNK_CHIPS[k], p = SNK_CHIPS[c[7].passive];
    return [name, p[0] + ' (passive): ' + p[4], () => {
      if (k !== 'NK1') { trainKitPopup('DIALUP: "not that one. BRUTE\'s for walking through people. we\'re not here to punch anybody."'); return deny('not that kit.'); }   // (deny after: it draws the new line)
      S.kit = k; S.kitPicked = true; S.passives = [c[7].passive]; setPassives();   // (the passive only: no gear yet)
      say('GHOST: ' + p[0] + '. tools come later.', C.rep); tutCheck(); draw(); }]; }) };
}
// ONE THING IN FOCUS (Greg, 2026-11-25): a beat's box is on the one thing that's next, unless two things each lead on.
// Away from it: the thing. On it (or beside it, for a station): the ACTIONS button. Walk off and it moves back.
const onIt = p => S.x === p[0] && S.y === p[1] && !S.inDuct;
const byIt = p => onIt(p) || (!S.inDuct && D4.some(([i, j]) => S.x === p[0] + i && S.y === p[1] + j));
const useAt = (p, near = byIt) => near(p) ? [{ hit: 'use' }] : [p];
const TUT = [
  // the intro, then the kit pick (as POPS does it: one idea a popup; NEXT between them)
  { id: 'kit', floor: 0, when: () => true, kit: true, act: 'pick a kit', done: () => S.kitPicked, hl: () => [], lines: [
    '...eeeee-kshhhh. there. connected.\n\nhold the line. it\'s 2400 baud. everything takes a second.',
    'this is OFFICEVERSE. not a place: a program. SYSOP wrote it in 1994. an office you walk around in, instead of a menu you scroll.',
    'the corps loved it. every one of them bought a copy and built their insides in it. then everybody stopped logging in, and nobody shut it off.\n\nthose copies are still running. still wired to everything.',
    'that\'s SNEAKERNET. you dial into a corp\'s old OFFICEVERSE and walk in the back door. find the file, get out, and nobody sees you.',
    'this one\'s SYSOP\'s own copy: the free demo, EPISODE 1. the real ones are inside the corps.\n\nnothing in here is real, so mess up all you like. get caught and you just go back a room.',
    'it\'s turn based, like the old games. nothing moves till you do. take your time. i always did.',
    'every time you go in, you pick a KIT first. a kit is a PASSIVE that\'s always on, and sometimes TOOLS.\n\nyou start with a couple. play more, find CHIPS, and you build better ones in your DECK.',
  ] },
  { id: 'start', floor: 0, when: () => true, lines: [
    'you\'re logged in as NEW_USER. a brand new account.\n\nthat\'s the trick: if they catch an account, they ban the account. not you.',
    'move with the stick or the arrow keys. one step is one turn.\n\nWAIT (space) lets a turn go by without moving. sometimes that\'s the best move there is.',
    'you can tap anything to see what it is: walls, doors, bots, signs.\n\nstart with that sign on the wall. SYSOP\'s rules. he loves it when people read the rules.',
  ], act: 'tap the sign on the wall (¶) to read it', hl: () => [EP1.signA], done: () => S.info && S.info.x === EP1.signA[0] && S.info.y === EP1.signA[1] },
  { id: 'supply1', floor: 0, when: () => true, lines: [
    'SYSOP leaves supplies lying around. that ♦ is a SUPPLY DROP.\n\nstand on it and hit ACTIONS. ACTIONS does whatever can be done right where you are.',
  ], act: 'take the supply drop (♦): stand on it, ACTIONS', hl: () => useAt(EP1.supply1), done: f => !f.stations.has(EP1.supply1 + '') },
  { id: 'toB', floor: 0, when: () => true, lines: [
    'a FLARE. a TOOL is one use each, and it sits in your tray, down at the bottom.\n\nhang on to it for a second. next room.',
  ], act: 'go through the door (+) to the next room', hl: () => [[9, 16]], done: () => inRect(EP1.B) },
  { id: 'dark', floor: 0, when: () => inRect(EP1.B), lines: [
    'dark in here. good.\n\nin the dark you can\'t see as far. neither can they. the dark is on your side.',
    'things to hide behind: a desk (▄) is HALF COVER. stand right next to it and it hides you from whoever\'s on the far side.',
    'a plant (Y) is FULL COVER: step into it and only something right beside you can see you. a pillar (▪) blocks everything.\n\nstep into cover and the line up top tells you which kind.',
  ], hl: () => [...EP1.desks, EP1.plant, EP1.pillar] },
  { id: 'flare', floor: 0, when: () => inRect(EP1.B), lines: [
    'can\'t see a thing past that door. you don\'t walk into a room blind. light it up.',
    'a FLARE lights the whole floor for a few turns, right through the walls.\n\ntap it in your tray. on a phone, tap twice: once to pick it, once to use it.',
  ], act: 'use your FLARE (the tray)', hl: () => [{ hit: 'gflare' }], done: () => S.flare > 0 },
  { id: 'cam', floor: 0, when: () => S.vis[EP1.cam1[1]][EP1.cam1[0]], lines: [
    'see that? a CAM (¢). the red is where it\'s looking. it sweeps back and forth.',
    'two turns in its cone and it gets a good look. that\'s a box on your ALERT meter, up top. fill all three and the alarm trips.\n\nin the demo, that just sends you back.',
    'your GHOST kit\'s passive, LOOP, buys you a turn: a CAM needs three looks, not two.\n\nkeep to the desks. wait for it to swing away. then move. lurk where it isn\'t looking.',
  ], act: 'get past the CAM: out the door at the top, up the hall', hl: () => S.y >= 12 ? [EP1.doorCD] : [[27, 8]], done: f => inRect(EP1.D) || f.pats.some(p => p.guard && S.vis[p.y][p.x]) },
  { id: 'guard', floor: 0, when: f => { const g = f.pats.find(p => p.guard); return g && S.vis[g.y][g.x]; }, lines: [
    'a GUARD (G). guards stand at a post and look around.\n\nthis one hasn\'t looked around since \'99.',
    'get behind it, then ACTIONS: TAKE DOWN (or just step into it). it\'s out for a while, a z, and it clears your ALERT meter too.\n\nfrom the front, it grabs you. so, the back.',
  ], act: 'take the GUARD down from behind: ACTIONS', hl: f => { const g = f.pats.find(p => p.guard); return g ? [[g.x, g.y]] : []; }, done: f => f.pats.some(p => p.guard && p.ko > 0) },
  { id: 'toE', floor: 0, when: () => true, act: 'on down the hall to the next room', hl: () => S.x >= 19 ? [[19, 5]] : [[12, 5]], done: () => S.vis[EP1.chips[1]][EP1.chips[0]] },
  { id: 'chips', floor: 0, when: f => S.vis[EP1.chips[1]][EP1.chips[0]], lines: [
    'a CHIP RACK (S). he leaves his chips lying around.\n\na chip is another PASSIVE: always on, for the rest of the run. you\'ll find racks like this in the corps too.',
    'two to pick from. ECHO: the floor\'s shape, and patrols near you through the walls. TAGGED: mark a bot and see it anywhere.\n\neither one helps downstairs.',
    'tap your kit\'s name, top left, any time. it lists your passives and your tools.',
  ], act: 'pick a passive at the CHIP RACK (S)', hl: () => useAt(EP1.chips), done: f => f.stations.get(EP1.chips + '').used },
  { id: 'stairs', floor: 0, when: () => true, lines: [
    'files are downstairs. they always are.\n\nstairs (▼): stand on them, then ACTIONS: DOWN. you come back up the same way.',
  ], act: 'go down the stairs (▼)', hl: () => useAt(EP1.stairs, onIt), done: () => S.fi === 1 },
  { id: 'hack', floor: 1, when: () => true, lines: [
    'rule five\'s my favorite.\n\n...you\'ll notice there\'s no rule five on the wall.',
    'that CAM doesn\'t sweep. it just stares at the door. you\'re not getting past it. so you turn it off.',
    'a TERMINAL (T). stand next to one, hit ACTIONS, and pick a command. each terminal is good for one, then it locks you out.\n\nget to it behind the shelves and the desks, where the CAM can\'t see you.',
  ], act: 'kill the CAM: the TERMINAL (T), CAMS OFF', hl: () => useAt(EP1.term), done: f => camAt(f, EP1.cam2).off > 0 },
  { id: 'toHall', floor: 1, when: () => true, act: 'out the door on (+)', hl: () => [EP1.doorL], done: () => S.vis[EP1.supply2[1]][EP1.supply2[0]] },
  { id: 'darts', floor: 1, when: f => S.vis[EP1.supply2[1]][EP1.supply2[0]], lines: [
    'another drop. DARTS this time.\n\na dart puts the nearest patrol you can see to sleep. quiet. it does wake up again.',
  ], act: 'take the DARTS (♦)', hl: () => useAt(EP1.supply2), done: f => !f.stations.has(EP1.supply2 + '') },
  { id: 'toLoop', floor: 1, when: () => true, act: 'on through the next door (+)', hl: () => [[21, 3]], done: f => f.pats.some(p => !p.guard && S.vis[p.y][p.x]) },
  { id: 'patrol', floor: 1, when: f => f.pats.some(p => !p.guard && S.vis[p.y][p.x]), lines: [
    'a PATROL (P). they\'re bots. they\'ve been walking that loop since \'99.\n\nthey\'re tired. they\'re not blind.',
    'a patrol looks the way it walks: the orange. if it sees you, it chases. if it catches you, that\'s a grab.',
    'ways past: wait for its back. take it down from behind, like the guard. put it to sleep with a DART.\n\nor the vent (▫) in the corner: a duct under the floor. nothing sees you down there, but every step takes 2 turns.',
  ], act: 'get past the PATROL to the door at the bottom', hl: f => S.inDuct ? [] : [[28, 13], EP1.vent, ...(S.gear.some(g => g.key === 'darts' && g.n > 0) && f.pats.some(p => !p.guard && !(p.ko > 0) && S.vis[p.y][p.x]) ? [{ hit: 'gdarts' }] : [])], done: () => S.y >= 14 },
  { id: 'captcha', floor: 1, when: () => S.vis[EP1.captcha[1]][EP1.captcha[0]], lines: [
    'locked. a CAPTCHA DOOR (?). stand next to it, ACTIONS, and pick the right glyph.\n\npick wrong and your ALERT goes up.',
    'he never could remember a password. somebody wrote it on a STICKY NOTE (n), back in the loop room.\n\ntap it to read it.',
  ], act: 'open the CAPTCHA DOOR: the sticky note (n) has it', hl: () => { if (S.info && S.info.x === EP1.note[0] && S.info.y === EP1.note[1]) S.tut.note = true; return S.tut.note ? useAt(EP1.captcha) : [EP1.note]; }, done: f => !f.captcha.get(EP1.captcha + '').locked },
  { id: 'payload', floor: 1, when: f => f.payload && S.vis[f.payload.y][f.payload.x], lines: [
    'there. the file ($). in a real job, that\'s the PAYLOAD: what you came in for.',
    'the second you take it, an ALARM starts counting down, top right. when it runs out, SECURITY comes in, and more of it every few turns. so: out, before then.\n\nyour trail (•) shows the way you came in.',
  ], act: 'take the file ($)', hl: () => [EP1.payload], done: () => S.have },
  { id: 'out', floor: null, when: () => true, lines: [
    'go. ...don\'t run. well. run a little.',
    'the FIRE EXIT (◘) is right here: out now, but it\'s loud.\n\nyour door (⌂), back up the stairs, is the clean way out. either one ends the demo.',
  ], act: 'get out: the FIRE EXIT (◘), or your door (⌂)', hl: () => onIt(EP1.fire) || (S.fi === 0 && onIt([5, 21])) || (S.fi === 1 && onIt(EP1.up)) ? [{ hit: 'use' }] : S.fi === 1 ? [EP1.fire, EP1.up] : [[5, 21]], done: () => S.over },
];
// the training's locks (Greg, 2026-11-25): a door shut till a beat's done ([door, floor, the beat])
const TUT_LOCKS = [[[9, 16], 0, 'supply1'], [[19, 17], 0, 'flare'], [[19, 5], 0, 'guard'], [EP1.doorL, 1, 'hack'], [[21, 3], 1, 'darts']];
const tutDone = id => S.tut && S.tut.done.has(id);
const tutLocked = (f, x, y) => !!S.tut && TUT_LOCKS.some(([[dx, dy], fl, id]) => dx === x && dy === y && S.floors[fl] === f && !tutDone(id));
const tutBeat = () => S.tut && TUT[S.tut.i];
// a beat's lines, one popup each (as POPS: one idea a popup), NEXT between them; after the last, its kit pick or its task
function tutLines(b, i) {
  const last = i === b.lines.length - 1;
  S.popup = { title: 'DIALUP', line: b.lines[i], plain: true, opts: [[last ? 'OK' : 'NEXT', '', () => { if (!last) { tutLines(b, i + 1); return draw(); } if (b.kit) trainKitPopup(TRAIN_KIT_LINE); tutCheck(); draw(); }]] };
}
// after a look (and after an OK): the beat in hand. Not said yet and due: say it (or the kit pick). Said, and done (or
// nothing to do): on to the next, and check that one too.
function tutCheck() {
  if (!S.tut || S.over) return;
  const f = F();
  for (let n = 0; n < TUT.length; n++) {
    const b = tutBeat(); if (!b) return;
    if (!S.tut.said) {
      if (S.popup || S.form || !(b.floor == null || b.floor === S.fi) || !b.when(f)) return;
      S.tut.said = true; S.cp = { fi: S.fi, x: S.x, y: S.y };
      if (b.lines) { tutLines(b, 0); return; }
      if (b.kit) { trainKitPopup(TRAIN_KIT_LINE); return; }
    }
    if (b.kit && !b.done(f) && !S.popup) { trainKitPopup('DIALUP: "pick one. we haven\'t got all night."'); return; }   // (closed without a pick: again)
    if (S.popup && S.popup.title === 'DIALUP') return;   // (still on its popup)
    if (b.done && !b.done(f)) return;                   // (its task isn't done yet)
    S.tut.done.add(b.id); S.tut.i++; S.tut.said = false;
  }
}
// the task line: small, over the top of the map, blocking nothing (an HTML line, as the dev popups)
const taskOn = () => { const b = tutBeat(); return !!(S && S.tut && !S.over && S.tut.said && b && b.act && !S.popup && !S.form && b.done && !b.done(F())); };
function syncTask() {
  const b = tutBeat(), on = taskOn();
  const el = $('tut-task'); el.hidden = !on; if (!on) return;
  const txt = 'DIALUP: ' + b.act; if (el.textContent !== txt) el.textContent = txt;
  el.style.left = L.ox + 'px'; el.style.top = (L.oy + MAP_Y * L.ch) + 'px'; el.style.width = (SW * L.cw) + 'px';
}
// the boxes (Greg, 2026-11-25: a border round the thing, not an arrow): the beat in hand's cells you've seen, a screen
// rect ({ sx, sy, w }: the HUD), or a button ({ hit }: found in hits, so draw() calls this after the tray)
// (Greg, 2026-11-25: they breathe, as the game's trainings pulse what they point at: the box grows a little and fades
// up and down, about every 1.6s. tutPulse keeps draw() going while one's up)
const tutPulse = () => !!(S && S.tut && !S.over && S.tut.said && tutBeat() && tutBeat().hl && !S.popup);
function tutBoxes(f) {
  const b = tutBeat(); if (!b || !S.tut.said || !b.hl || (b.floor != null && b.floor !== S.fi)) return;
  const k = (Math.sin(performance.now() / 260) + 1) / 2, pad = 1 + k * L.cw * 0.35;   // (0..1: out and bright, in and faint)
  const box1 = (x, y, w, h) => { g.strokeStyle = rgba(C.money, 0.35 + 0.65 * k); g.lineWidth = 2; g.strokeRect(L.ox + x * L.cw + 1 - pad, L.oy + y * L.ch + 1 - pad, w * L.cw - 2 + pad * 2, h * L.ch - 2 + pad * 2); };
  for (const t of b.hl(f)) {
    if (Array.isArray(t)) { const [x, y] = t; if (S.vis[y][x] || f.seen[y][x]) box1(x, MAP_Y + y, 1, 1); }
    else if (t.hit) { const h = hits.find(h => h.id === t.hit); if (h) box1(h.x, h.y, h.w, h.h); }
    else box1(t.sx, t.sy, t.w, 1);
  }
}
// caught in training (a patrol's grab, a full ALERT): back to where the last beat started. Nothing's lost.
function trainingCaught(why) {
  const cp = S.cp || { fi: 0, ...F().start };
  S.fi = cp.fi; S.x = cp.x; S.y = cp.y; S.inDuct = false; S.peek = null; S.heat = 0; S.slide = null;
  for (const f of S.floors) { f.trip = 0; for (const p of f.pats) { p.chase = 0; p.stun = 0; p.back = p.path && route(f, p.x, p.y, p.path[p.i][0], p.path[p.i][1]); } }
  say(why + ' back you go.', C.danger); flashT = performance.now();
}
// THE BBS: SYSOP saw you (or you walked into him), or your INT ran out. Banned.
function banned(line) {
  S.over = { win: false, head: 'B A N N E D', lines: [line, 'SYSOP: "banned."', 'DIALUP: "i\'ll make a new one."'] };   // (3 lines, 32 wide: leave())
}

// ---------- F2, F3: from the seed ----------
// Rooms by BSP (bspRooms: the floor cut in pieces, a room in each), some with pillars, joined by halls: the pairs the cuts
// made (each cut joins its two sides, so it all joins up), plus a loop or two. A door where a hall meets a wall.
// F2: stairs up and down, ducts between two vents, the trash chute. F3: stairs up, the payload in the far room, the fire
// exit on an outside wall.
// ROOM SHAPES (Greg, 2026-11-23): a room is a set of floor cells (o.cells, o.set), inside its box (o.x, o.y, o.w, o.h:
// the walls' outer edge). Its walls are drawn round whatever the cells make (drawRoom), so doors, CAMs and spots work
// from the cells, not the box. o.mid: the cell nearest its middle (where walking distances are measured from).
//   box   the whole box
//   cut   its four inside corners cut off (it reads rounder)
//   L     a corner of it cut away (the inside corner is a blind spot)
//   split a wall across it with a gap: two chambers (peek round the gap)
//   cross its four corners cut away: a plus, arms to hide in
//   ring  a room in a room: a corridor round a core, one way into the core (THE RING's idea)
//   gallery  long and thin: the box cut down to 3 across (a hall-like room, good for a sweeping CAM)
//   (big: a big hall, from BSP: two pieces' room as one; a box or cut, with pillars more often)
const SHAPES = { box: 0.24, cut: 0.12, L: 0.24, split: 0.18, cross: 0.1, ring: 0.06, gallery: 0.06 };   // (the odds, among the shapes that fit the room)
// what a shape needs (iw, ih: the room's inside). A room rolls only among the shapes it fits (rolling among all of them
// and falling back to a box made boxes 55%, and cross, ring and gallery all but never: most rooms are small).
const SHAPE_FITS = {
  box: () => true, cut: (iw, ih) => iw >= 3 && ih >= 3, L: (iw, ih) => iw >= 5 && ih >= 3, split: (iw, ih) => iw >= 9 || ih >= 5,
  cross: (iw, ih) => iw >= 7 && ih >= 4, ring: (iw, ih) => iw >= 9 && ih >= 6, gallery: (iw, ih) => (iw >= 12 && ih >= 5) || (ih >= 9 && iw >= 5 && iw < 12),
};
function shapeRoom(o, r, want = null) {   // (want: that shape only, if it fits, else a box: the room viewer's. The same draws either way)
  const ri = (a, b) => a + Math.floor(r() * (b - a + 1)), x0 = o.x + 1, y0 = o.y + 1, iw = o.w - 2, ih = o.h - 2;
  // (a big hall: a box, or rounder: cut, cross, ring)
  const fits = Object.entries(SHAPES).filter(([k]) => SHAPE_FITS[k](iw, ih) && (!o.big || ['box', 'cut', 'cross', 'ring'].includes(k)) && (!want || k === want));
  let roll = r() * fits.reduce((t, [, p]) => t + p, 0), shape = 'box';
  for (const [k, p] of fits) { if (roll < p) { shape = k; break; } roll -= p; }
  const out = new Set();   // inside the box, but not the room's floor
  if (shape === 'cut') for (const [x, y] of [[x0, y0], [x0 + iw - 1, y0], [x0, y0 + ih - 1], [x0 + iw - 1, y0 + ih - 1]]) out.add(x + ',' + y);
  else if (shape === 'L' && iw >= 5 && ih >= 3) {   // (the arms left: 2 cells wide at least)
    const cw = ri(Math.ceil(iw * 0.35), iw - 2), chh = ri(Math.max(1, Math.ceil(ih * 0.35)), ih - 2), cx = r() < 0.5 ? x0 : x0 + iw - cw, cy = r() < 0.5 ? y0 : y0 + ih - chh;
    for (let y = cy; y < cy + chh; y++) for (let x = cx; x < cx + cw; x++) out.add(x + ',' + y);
  } else if (shape === 'split' && (iw >= 9 || ih >= 5)) {
    const gap = r() < 0.5 ? 1 : 2;
    if (iw >= 9 && (ih < 5 || r() < 0.5)) { const px = x0 + ri(3, iw - 4), gy = ri(y0 + 1, y0 + ih - 1 - gap); for (let y = y0; y < y0 + ih; y++) if (y < gy || y >= gy + gap) out.add(px + ',' + y); }
    else { const py = y0 + ri(2, ih - 3), gx = ri(x0 + 1, x0 + iw - 1 - gap); for (let x = x0; x < x0 + iw; x++) if (x < gx || x >= gx + gap) out.add(x + ',' + py); }
  } else if (shape === 'cross' && SHAPE_FITS.cross(iw, ih)) {
    const cw = Math.max(1, Math.floor(iw * 0.3)), ch = Math.max(1, Math.floor(ih * 0.3));
    for (const [cx, cy] of [[x0, y0], [x0 + iw - cw, y0], [x0, y0 + ih - ch], [x0 + iw - cw, y0 + ih - ch]]) for (let y = cy; y < cy + ch; y++) for (let x = cx; x < cx + cw; x++) out.add(x + ',' + y);
  } else if (shape === 'ring' && SHAPE_FITS.ring(iw, ih)) {
    // the core's wall, a corridor 1 wide inside the room's, with one gap (not at a corner) into the core
    const ax = x0 + 1, ay = y0 + 1, bx = x0 + iw - 2, by = y0 + ih - 2, ring = [];
    for (let x = ax; x <= bx; x++) ring.push([x, ay], [x, by]);
    for (let y = ay + 1; y < by; y++) ring.push([ax, y], [bx, y]);
    const sides = ring.filter(([x, y]) => !((x === ax || x === bx) && (y === ay || y === by))), gap = sides[ri(0, sides.length - 1)];
    for (const [x, y] of ring) if (x !== gap[0] || y !== gap[1]) out.add(x + ',' + y);
  } else if (shape === 'gallery' && ((iw >= 12 && ih >= 5) || (ih >= 9 && iw >= 5 && iw < 12))) {
    // cut down to 3 across, in the middle of the box (the box shrinks to fit, so its walls and doors follow)
    if (iw >= 12 && ih >= 5) { const ny = y0 + Math.floor((ih - 3) / 2); o.y = ny - 1; o.h = 5; o.cy = ny + 1; }
    else { const nx = x0 + Math.floor((iw - 3) / 2); o.x = nx - 1; o.w = 5; o.cx = nx + 1; }
  } else if (shape !== 'cut') shape = 'box';
  if (shape === 'gallery') { o.shape = shape; o.cells = []; o.set = new Set();
    for (let y = o.y + 1; y < o.y + o.h - 1; y++) for (let x = o.x + 1; x < o.x + o.w - 1; x++) { o.cells.push([x, y]); o.set.add(x + ',' + y); }
    let best = 1e9; for (const [x, y] of o.cells) { const d = Math.hypot(x - o.cx, (y - o.cy) * 2); if (d < best) { best = d; o.mid = { x, y }; } }
    return; }
  o.shape = shape; o.cells = []; o.set = new Set();
  for (let y = y0; y < y0 + ih; y++) for (let x = x0; x < x0 + iw; x++) if (!out.has(x + ',' + y)) { o.cells.push([x, y]); o.set.add(x + ',' + y); }
  let best = 1e9; for (const [x, y] of o.cells) { const d = Math.hypot(x - o.cx, (y - o.cy) * 2); if (d < best) { best = d; o.mid = { x, y }; } }
}
// floor in the room's cells, a wall on every empty cell round them (a split's wall is one of those)
function drawRoom(f, o) {
  for (const [x, y] of o.cells) set(f, x, y, '.');
  for (const [x, y] of o.cells) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (!o.set.has((x + i) + ',' + (y + j)) && at(f, x + i, y + j) === ' ') set(f, x + i, y + j, '#');
}
// ---------- ROLES, TYPES, PLACEMENT (Greg, 2026-11-23) ----------
// A room's ROLE comes from where it sits: start (the stairs up), goal (the stairs down; the payload on F3), hub (3 doors or
// more: routes pass through), side (1 door: a dead end), way (the rest). Room TYPES pick roles that fit them (THE VAULT is
// F3's goal; THE SERVER FARM a big room on the way). CAMs and patrols are placed by role (placeCams, placePats).
const D4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
// A shuffle from the seed (Fisher-Yates: one draw an item). Never sort(() => r() - 0.5): how often a sort calls its
// comparator differs between engines, so Chrome and Node drew different numbers and built different floors from one
// seed (found 2026-11-23, seed MNHDB4: the text dumps and stats didn't match the browser). A new array.
function shuffled(a, r) { const out = a.slice(); for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; } return out; }
const ROOM_TYPES = {   // what a type is called (the viewer's labels, a tap's info)
  vault: ['THE VAULT', 'the payload. one way in, watched.'],
  servers: ['THE SERVER FARM', 'rows of racks: nothing sees through.'],
  cubicles: ['THE CUBICLES', 'desks: low cover. hide behind one.'],
  restroom: ['THE RESTROOM', 'stalls: duck into one.'],
  factory: ['THE FACTORY', 'a tank in the middle. go round it.'],
  closet: ['A CLOSET', 'a dead end. a place to hide.'],
  nook: ['A NOOK', 'out of the way of the hall.'],
  lab: ['THE LAB', 'benches: low cover.'],
  atrium: ['THE ATRIUM', 'plant beds: step in to hide.'],
  warehouse: ['THE WAREHOUSE', 'a belt of crates. ride it.'],
  sorter: ['THE SORTING HUB', 'belts in, belts out. everything comes through here.'],
  breakroom: ['THE BREAK ROOM', 'vending and coffee. the coffee\'s loud.'],
  ceo: ['THE CEO\'S OFFICE', 'the best loot on the floor. watched.'],
  shed: ['A SHED', 'a little room on the roof. something inside.'],
  node: ['A NODE', 'one of the layer\'s nodes. one of them holds the payload.'],
  // (batch K)
  stacks: ['THE STACKS', 'pallets in rows, blocks sticking off them: little places to hide.'],
  archive: ['THE ARCHIVE', 'rows of shelves. nothing sees through.'],
  pipeworks: ['THE PIPEWORKS', 'machines and pipes. duck under a pipe: nothing sees through.'],
  fishbowl: ['THE FISHBOWL', 'a glass office. everyone sees in.'],
  kitchen: ['THE KITCHEN', 'counters: low cover.'],
  cage: ['THE CAGE', 'a chain-link pen, one way in. it hides nothing.'],
  electrical: ['THE ELECTRICAL ROOM', 'a JUNCTION BOX: the floor\'s power.'],
  teleporter: ['A TELEPORTER ROOM', 'a pad. it goes to the other one.'],
  cleanroom: ['THE CLEAN ROOM', 'glass partitions: a maze you can see right through.'],
  // (batch L4)
  barracks: ['THE BARRACKS', 'rows of beds. get in one: nobody looks twice.'],
  autoshop: ['THE AUTO SHOP', 'cars on lifts, tool benches.'],
  engbay: ['THE ENGINEERING BAY', 'rigs on stands, tool benches.'],
  casino: ['THE CASINO', 'rows of slot machines. a pull is loud.'],
  arcade: ['THE ARCADE', 'rows of cabinets. a go is loud.'],
  bank: ['A BANK VAULT', 'loot, a lot of it. locked: its CAPTCHA, or a LOCKPICK.'],
  maze: ['THE MAZE', 'walls in walls. more than one way through.'],
  boardroom: ['THE BOARDROOM', 'a long table, the chairs round it. the loot at the head.'],
  core: ['THE SERVER CORE', 'a ring of racks round a cache. one way in.'],
  oracle: ['THE ORACLE', 'an old chatbot on a plinth. it knows things.'],
  mailroom: ['THE MAILROOM', 'pigeonholes. nothing sees through them.'],
  trash: ['THE TRASH', 'where the chutes land. junk, and now and then something good.'],
};
function roomDoors(f, o) { const out = [], seen = new Set(); for (const [x, y] of o.cells) for (const [i, j] of D4) { const k = (x + i) + ',' + (y + j); if (at(f, x + i, y + j) === '+' && !seen.has(k)) { seen.add(k); out.push({ x: x + i, y: y + j }); } } return out; }
function roomRoles(f, rooms, first, far) {
  for (const o of rooms) { o.doors = roomDoors(f, o); o.role = o === first ? 'start' : o === far ? 'goal' : o.doors.length >= 3 ? 'hub' : o.doors.length <= 1 ? 'side' : 'way'; }
}
// THE VAULT: F3's goal. One way in: its other doors are walled up, each only if every room can still be reached.
function vaultRoom(f, rooms, o, first, dist) {
  o.type = 'vault';
  const keep = o.doors.slice().sort((a, b) => (dist[a.y][a.x] || 1e9) - (dist[b.y][b.x] || 1e9))[0];
  for (const d of o.doors) if (d !== keep) {
    set(f, d.x, d.y, '#');
    const d0 = bfs(f, first.mid.x, first.mid.y);
    if (!rooms.every(q => d0[q.mid.y][q.mid.x])) set(f, d.x, d.y, '+');   // (that one's needed: back it goes)
  }
  o.doors = roomDoors(f, o);
}
// the payload: far in from the vault's door (one of the 3 farthest floor cells)
function vaultSpot(f, o, r) {
  const d0 = o.doors[0] ? bfs(f, o.doors[0].x, o.doors[0].y) : null;
  const opts = o.cells.filter(([x, y]) => at(f, x, y) === '.').sort((a, b) => d0 ? (d0[b[1]][b[0]] || 0) - (d0[a[1]][a[0]] || 0) : 0).slice(0, 3);
  const [x, y] = opts[Math.floor(r() * opts.length)] || [o.mid.x, o.mid.y];
  return { x, y };
}
// a hall cell with one way on, or none (a walled-up door's hall; a stub): gone, till there are none. And a door with
// nothing outside it any more (its hall went that way) is a wall again (Greg, 2026-11-23, seed 9DM432 F3: the vault's
// walled-up door took the hall, and the server farm's door at the other end was left opening onto nothing).
function pruneHalls(f, halls) {
  for (let more = true; more;) {
    more = false;
    for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) if (at(f, x, y) === '+' && D4.filter(([i, j]) => T[at(f, x + i, y + j)].walk).length <= 1) { set(f, x, y, '#'); more = true; }
    for (const k of [...halls]) { const [x, y] = k.split(',').map(Number); if (D4.filter(([i, j]) => T[at(f, x + i, y + j)].walk).length <= 1) { set(f, x, y, ' '); halls.delete(k); more = true; } }
  }
}
// THE SERVER FARM: a big room on the way (not the start or the goal) full of rows of racks, an aisle round the edge
// (a rack only where the room's floor is all round it, so a door or a gap is never blocked), gaps every few cells
// (minW, minH: a data center's extra server farms make do with smaller rooms)
function serverFarm(f, rooms, r, p = 0.75, minW = 10, minH = 7) {
  const opts = rooms.filter(o => !o.type && o.role !== 'start' && o.role !== 'goal' && o.role !== 'closet' && (o.shape === 'box' || o.shape === 'cut') && o.w >= minW && o.h >= minH);
  if (!opts.length || r() > p) return;
  const o = shuffled(opts, r).sort((a, b) => (b.big ? 1 : 0) - (a.big ? 1 : 0))[0], x0 = o.x + 1, y0 = o.y + 1;
  o.type = 'servers';
  const all8 = (x, y) => { for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (!o.set.has((x + i) + ',' + (y + j))) return false; return true; };
  for (let y = y0 + 1; y < y0 + o.h - 3; y += 2) for (let x = x0 + 1; x < x0 + o.w - 3; x++) if ((x - x0 - 1) % 5 !== 4 && all8(x, y) && at(f, x, y) === '.') set(f, x, y, 'r');
}
// THE CUBICLES: a room (not the start or the goal; a hub is fine) of L-shaped desks, 4 wide by 3 tall a cubicle, an
// aisle round the edge (a desk only where the room's floor is all round it). In the biggest room that fits, 3 in 4.
//   ▄▄▄·
//   ▄···
//   ····
function cubicles(f, rooms, r, p = 0.75) {
  const opts = rooms.filter(o => !o.type && o.role !== 'start' && o.role !== 'goal' && (o.shape === 'box' || o.shape === 'cut') && o.w >= 10 && o.h >= 7);   // (10 x 7: 2 cubicles side by side, and the aisle round them)
  if (!opts.length || r() > p) return;
  const o = opts.sort((a, b) => b.w * b.h - a.w * a.h)[0], x0 = o.x + 2, y0 = o.y + 2;
  o.type = 'cubicles';
  const all8 = (x, y) => { for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (!o.set.has((x + i) + ',' + (y + j))) return false; return true; };
  for (let y = y0; y < o.y + o.h - 2; y++) for (let x = x0; x < o.x + o.w - 2; x++) {
    const ux = (x - x0) % 4, uy = (y - y0) % 3;
    if (((uy === 0 && ux < 3) || (uy === 1 && ux === 0)) && all8(x, y) && at(f, x, y) === '.') set(f, x, y, 'd');
  }
}
// ---------- CLOSETS, NOOKS, AND THINGS IN ROOMS (Greg, 2026-11-23) ----------
// A CLOSET: a small room (1 x 2, 2 x 1 or 2 x 2 inside) with one door, built out from a room's wall (the door into that
// room) or off a hall (the door onto the hall). A NOOK: the same off a hall, open (no door): out of the way of anyone
// looking down the hall. All of them only where there's nothing (void) for them and their walls. They join rooms with
// role 'closet' (CAMs and patrols leave them be); the chute goes in one half the time, and ducts can come up in them.
function closets(f, rooms, halls, r) {
  const DIRS = [[0, -1], [0, 1], [1, 0], [-1, 0]];
  const voidAll = cells => cells.every(([x, y]) => inb(x, y) && at(f, x, y) === ' ');
  // try a closet from the door cell (dx, dy outward); open: a nook (no door). Its cells and the walls round them
  // (but the door's own line) must be void now.
  function tryOne(x, y, dx, dy, open, onRoom = false) {   // (onRoom: built on a room's wall, its door in it)
    const px = dy ? 1 : 0, py = dx ? 1 : 0, w = r() < 0.5 ? 1 : 2, d = open ? 1 + (r() < 0.4 ? 1 : 0) : (r() < 0.5 ? 1 : 2);
    const shift = w === 2 && r() < 0.5 ? -1 : 0, cells = [];
    for (let k = 1; k <= d; k++) for (let j = 0; j < w; j++) cells.push([x + dx * k + px * (j + shift), y + dy * k + py * (j + shift)]);
    const set0 = new Set(cells.map(c => c + '')), ring = [];
    for (const [cx, cy] of cells) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const k = (cx + i) + ',' + (cy + j); if (!set0.has(k) && !(cx + i === x && cy + j === y)) ring.push([cx + i, cy + j]); }
    // (the ring may touch the door's wall line only where that's wall already: a room's wall; off a hall, void)
    const onDoorLine = (a, b) => dx ? a === x : b === y;
    const okRing = ring.every(([a, b]) => inb(a, b) && (at(f, a, b) === ' ' || (at(f, a, b) === '#' && onDoorLine(a, b))));
    // and a gap round its walls: nothing built right against them (two walls side by side draw as a comb: Greg,
    // SQHRB8 F2), but the room wall it's built on (a closet on a room), and halls (a hall can run beside a wall)
    const ringSet = new Set(ring.map(c => c + '')), margin = [];
    for (const [a, b] of ring) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const k = [a + i, b + j] + ''; if (!ringSet.has(k) && !set0.has((a + i) + ',' + (b + j)) && !(a + i === x && b + j === y)) margin.push([a + i, b + j]); }
    const behind = (a, b) => dx ? (dx > 0 ? a < x : a > x) : (dy > 0 ? b < y : b > y);   // (the room's side of the door line)
    const okMargin = margin.every(([a, b]) => !inb(a, b) || at(f, a, b) === ' ' || halls.has(a + ',' + b) || (onRoom && (onDoorLine(a, b) || behind(a, b))));
    if (!voidAll(cells) || !okRing || !okMargin) return null;
    const o = { cells, set: new Set(cells.map(([a, b]) => a + ',' + b)), mid: { x: cells[0][0], y: cells[0][1] }, role: 'closet', type: open ? 'nook' : 'closet', shape: 'box',
      x: Math.min(...cells.map(c => c[0])) - 1, y: Math.min(...cells.map(c => c[1])) - 1, w: 0, h: 0, doors: [] };
    o.w = Math.max(...cells.map(c => c[0])) - o.x + 2; o.h = Math.max(...cells.map(c => c[1])) - o.y + 2; o.cx = o.mid.x; o.cy = o.mid.y;
    drawRoom(f, o);
    set(f, x, y, open ? '.' : '+');
    if (open) o.cells.push([x, y]), o.set.add(x + ',' + y);   // (a nook's mouth is part of it)
    else o.doors = [{ x, y }];
    return o;
  }
  const out = [];
  // on rooms: a door in a straight run of the room's wall, the room's floor behind it, no door beside it
  for (const o of shuffled(rooms, r)) {
    if (out.filter(c => c.type === 'closet').length >= 2 || r() > 0.5) continue;
    for (let t = 0; t < 30; t++) {   // (the gap round its walls rules out a lot of spots: more tries)
      const [cx, cy] = o.cells[Math.floor(r() * o.cells.length)], [dx, dy] = DIRS[Math.floor(r() * 4)], x = cx + dx, y = cy + dy, px = dy ? 1 : 0, py = dx ? 1 : 0;
      if (at(f, cx, cy) !== '.' || at(f, x, y) !== '#' || at(f, x + px, y + py) !== '#' || at(f, x - px, y - py) !== '#') continue;
      if (!o.set.has((cx + px) + ',' + (cy + py)) || !o.set.has((cx - px) + ',' + (cy - py))) continue;
      const c = tryOne(x, y, dx, dy, false, true); if (c) { c.on = o; out.push(c); break; }
    }
  }
  // off halls: a closet now and then, and up to 3 nooks
  const hallCells = shuffled([...halls].map(k => k.split(',').map(Number)), r);
  let hc = r() < 0.6 ? 1 : 0, nk = 1 + Math.floor(r() * 3);
  for (const [hx, hy] of hallCells) {
    if (!hc && !nk) break;
    const [dx, dy] = DIRS[Math.floor(r() * 4)], x = hx + dx, y = hy + dy;
    if (!inb(x, y) || at(f, x, y) !== ' ') continue;
    // (the door or the mouth: with void either side of it, so it's a side pocket, not the hall going on)
    const px = dy ? 1 : 0, py = dx ? 1 : 0;
    if (at(f, x + px, y + py) !== ' ' || at(f, x - px, y - py) !== ' ') continue;
    const open = !hc || (nk && r() < 0.6), c = tryOne(x, y, dx, dy, open);
    if (c) { out.push(c); if (open) nk--; else hc--; }
  }
  rooms.push(...out);
}
// THE FACTORY: a big room (not the start or the goal) with a round tank in the middle, or two side by side; an aisle
// round them (2 cells at the sides, 1 above and below). 3 in 4 floors that have the room (11 x 7 or bigger).
function factory(f, rooms, r, p = 0.75) {
  const opts = rooms.filter(o => !o.type && o.role !== 'start' && o.role !== 'goal' && o.role !== 'closet' && (o.shape === 'box' || o.shape === 'cut') && o.w >= 11 && o.h >= 7);
  if (!opts.length || r() > p) return;
  const o = opts.sort((a, b) => b.w * b.h - a.w * a.h)[0], iw = o.w - 2, ih = o.h - 2;
  o.type = 'factory';
  const two = iw >= 18, tw = Math.min(two ? 7 : 9, two ? Math.floor((iw - 6) / 2) : iw - 4), th = Math.min(5, ih - 2);
  if (tw < 3 || th < 3) { o.type = null; return; }
  // (a rounded box, tw x th, centred on cx, cy: machineGlyph gives it round corners. An oval came out like a bottle:
  // its top and bottom rows were one cell, a neck)
  const tank = (cx, cy) => { const x0 = Math.round(cx - (tw - 1) / 2), y0 = Math.round(cy - (th - 1) / 2);
    for (let y = y0; y < y0 + th; y++) for (let x = x0; x < x0 + tw; x++) if (o.set.has(x + ',' + y) && at(f, x, y) === '.') set(f, x, y, 'm'); };
  const cy = o.y + 1 + (ih - 1) / 2;
  if (two) { tank(o.x + 1 + 2 + (tw - 1) / 2, cy); tank(o.x + o.w - 2 - 2 - (tw - 1) / 2, cy); }
  else tank(o.x + 1 + (iw - 1) / 2, cy);
}
// THE RESTROOM: stalls along the top or bottom wall: thin walls 2 long, every other cell, open at the front. A mid-size
// room, on the side of things if it can be. About 1 floor in 3.
function restroom(f, rooms, r, p = 0.35) {
  const opts = rooms.filter(o => !o.type && o.role !== 'start' && o.role !== 'goal' && o.role !== 'closet' && o.shape === 'box' && o.w >= 7 && o.w <= 13 && o.h >= 5 && o.h <= 8);
  if (!opts.length || r() > p) return;
  const o = (opts.filter(q => q.role === 'side').length ? opts.filter(q => q.role === 'side') : opts)[0], x0 = o.x + 1, top = r() < 0.5;
  o.type = 'restroom';
  const wy = top ? o.y : o.y + o.h - 1, dy = top ? 1 : -1;
  for (let x = x0 + 1; x <= x0 + o.w - 4; x += 2) {
    if (at(f, x, wy) !== '#' || at(f, x - 1, wy) === '+' || at(f, x + 1, wy) === '+') continue;   // (never across a door)
    if (at(f, x, wy + dy) === '.' && at(f, x, wy + 2 * dy) === '.') { set(f, x, wy + dy, '#'); set(f, x, wy + 2 * dy, '#'); o.set.delete(x + ',' + (wy + dy)); o.set.delete(x + ',' + (wy + 2 * dy)); }
  }
  o.cells = o.cells.filter(([x, y]) => o.set.has(x + ',' + y));
}
// THE LAB: islands of benches (3 long, a gap of 2, rows 3 apart), an aisle round them (a bench only where the room's
// floor is all round it, and only if the room stays joined up). Low cover, like desks.
function lab(f, rooms, r, p = 0.5) {
  const opts = rooms.filter(o => !o.type && o.role !== 'start' && o.role !== 'goal' && o.role !== 'closet' && (o.shape === 'box' || o.shape === 'cut') && o.w >= 9 && o.h >= 6);
  if (!opts.length || r() > p) return;
  const o = opts[Math.floor(r() * opts.length)], x0 = o.x + 1, y0 = o.y + 1;
  o.type = 'lab';
  const all8 = (x, y) => { for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (!o.set.has((x + i) + ',' + (y + j))) return false; return true; };
  for (let y = y0 + 1; y < o.y + o.h - 2; y += 3) for (let x = x0 + 1; x < o.x + o.w - 2; x++) if ((x - x0 - 1) % 5 < 3 && all8(x, y) && at(f, x, y) === '.') { set(f, x, y, '='); if (!roomJoined(f, o)) set(f, x, y, '.'); }
}
// a station against a room's wall (not by a door, not shutting the room off): for the set-piece rooms. f.stations.
function wallStation(f, o, kind, r, extra = {}) {
  const opts = shuffled(o.cells.filter(([x, y]) => at(f, x, y) === '.' && D4.some(([i, j]) => at(f, x + i, y + j) === '#') && !D4.some(([i, j]) => '+<>EFKvTLRBQVCNJOZ7|'.includes(at(f, x + i, y + j)))), r);
  for (const [x, y] of opts) { set(f, x, y, kind); if (roomJoined(f, o)) { (f.stations = f.stations || new Map()).set(x + ',' + y, Object.assign({ kind, used: false }, extra)); return [x, y]; } set(f, x, y, '.'); }
  return null;
}
// ---------- BATCH K: TEN MORE ROOMS (Greg, 2026-11-25; SNEAKERNET.md "More rooms") ----------
// Room types the corps share, each with its odds by building (ROOM_ODDS), in a shuffled order, from their own draws
// (rr). Each takes an untyped room that fits, puts its things only where the room's floor is all round (so a door or
// a gap is never blocked), and gives back anything that cuts the room up (roomJoined).
const ROOM_ODDS = {
  office:     { archive: 0.4, fishbowl: 0.5, kitchen: 0.35, mailroom: 0.4, electrical: 0.3, arcade: 0.3, bank: 0.3 },
  industrial: { stacks: 0.75, pipeworks: 0.65, cage: 0.4, kitchen: 0.25, electrical: 0.5, barracks: 0.4, autoshop: 0.5, casino: 0.2, bank: 0.25 },
  data:       { fishbowl: 0.3, electrical: 0.5, cage: 0.3, teleporter: 0.3, archive: 0.25, arcade: 0.25, bank: 0.3, maze: 0.1 },
  lab:        { cleanroom: 0.65, fishbowl: 0.4, teleporter: 0.45, electrical: 0.3, kitchen: 0.15, engbay: 0.5, barracks: 0.25, bank: 0.2 },
  datamine:   { stacks: 0.45, pipeworks: 0.45, cage: 0.3, electrical: 0.5, teleporter: 0.2, maze: 0.15, barracks: 0.3, bank: 0.35 },
  maze:       { maze: 1, maze2: 0.85, teleporter: 0.4, bank: 0.3, electrical: 0.3 },   // (THE MAZE building: the weirder corps')
  sorting:    { stacks: 0.5, pipeworks: 0.35, electrical: 0.4, barracks: 0.3, kitchen: 0.2, cage: 0.2 },   // (THE SORTING HUB: an industrial's, fewer big rooms: the belts have them)
};
const BIG_ROOMS = ['stacks', 'archive', 'pipeworks', 'fishbowl', 'cage', 'cleanroom', 'autoshop', 'engbay', 'casino', 'arcade', 'maze', 'maze2'];   // (they want a big room: they take turns with the old big ones)
// a fill, then: a room it named but put nothing in is a plain room again
function fillRoom(k, f, rooms, rr) { ROOM_FILL[k](f, rooms, rr); for (const o of rooms) if (o.type === k && !o.cells.some(([x, y]) => 'q|h~mdJO[k7#L'.includes(at(f, x, y)))) o.type = null; }
const bigRoomsFor = (bk, rr) => { const odds = ROOM_ODDS[bk] || {}; return shuffled(Object.keys(odds).filter(k => BIG_ROOMS.includes(k)), rr).filter(k => rr() < odds[k]); };
function moreRooms(f, rooms, rr, bk) {
  const odds = ROOM_ODDS[bk] || {};
  for (const k of shuffled(Object.keys(odds).filter(k => !BIG_ROOMS.includes(k)), rr)) if (rr() < odds[k]) fillRoom(k, f, rooms, rr);
  // a JUNCTION BOX in some room's wall, now and then (Greg, 2026-11-25: set in a wall, as a terminal; not only the
  // electrical room's)
  if (rr() < JBOX_CHANCE) for (const o of shuffled(rooms.filter(o => o.role !== 'closet' && o.type !== 'vault' && o.type !== 'electrical'), rr)) if (jboxIn(f, o, rr)) break;
  placeScanners(f, rooms, rr, bk);   // (batch M2, M3)
}
const JBOX_CHANCE = 0.4;
function bay(f, rooms, rr, type) { const o = roomFor(rooms, rr, 10, 7); if (!o) return; o.type = type;
  const cy = o.y + Math.floor(o.h / 2) - 1, xs = o.w >= 15 ? [o.x + 2, o.x + o.w - 7] : [o.x + Math.floor(o.w / 2) - 2];
  let n = 0; for (const x0 of xs) for (let y = cy; y < cy + 2; y++) for (let x = x0 + 1; x < x0 + 5; x++) if (putIn(f, o, x, y, 'm')) n++;
  if (n < 6) { for (const [x, y] of o.cells) if (at(f, x, y) === 'm') set(f, x, y, '.'); o.type = null; return; }
  for (let x = o.x + 2; x < o.x + o.w - 2; x++) if ((x - o.x) % 4 !== 0) putIn(f, o, x, o.y + o.h - 3, 'd'); }
function slots(f, rooms, rr, type) { const o = roomFor(rooms, rr, 9, 6); if (!o) return; o.type = type; let n = 0;
  for (let y = o.y + 2; y < o.y + o.h - 2; y += 3) for (let x = o.x + 2; x < o.x + o.w - 2; x++) if ((x - o.x - 2) % 4 < 3 && putIn(f, o, x, y, '7')) { (f.stations = f.stations || new Map()).set(x + ',' + y, { kind: '7', used: false }); n++; }
  if (!n) o.type = null; }
function mazeRoom(f, rooms, rr) {
  const o = roomFor(rooms, rr, 9, 6, true, 99, 99, false); if (!o) return;   // (long shallow rooms too: maze halls)
  const x0 = o.x + 1, y0 = o.y + 1, x1 = o.x + o.w - 2, y1 = o.y + o.h - 2, was = new Map();
  // (a cut room: square its corners back up first. A cut corner took one of the maze's nodes away, and the walls round
  // it never opened: a lump of wall in the corner. Greg, 2026-11-26, seed 6ZYE3M F1 and F2)
  if (o.shape === 'cut') { for (const [x, y] of [[x0, y0], [x1, y0], [x0, y1], [x1, y1]]) if (!o.set.has(x + ',' + y) && at(f, x, y) === '#') { set(f, x, y, '.'); o.set.add(x + ',' + y); o.cells.push([x, y]);
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (at(f, x + i, y + j) === ' ') set(f, x + i, y + j, '#'); }   // (the box's own corner: void till now)
    o.shape = 'box'; }
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (o.set.has(x + ',' + y)) { was.set(x + ',' + y, at(f, x, y)); if (at(f, x, y) === '.') set(f, x, y, '#'); }
  // nodes on every other cell; a walk from one to the next, knocking out the wall between (a backtracker)
  const node = (x, y) => x >= x0 && x <= x1 && y >= y0 && y <= y1 && (x - x0) % 2 === 0 && (y - y0) % 2 === 0 && was.get(x + ',' + y) === '.';
  const start = [x0, y0], seen = new Set([start + '']), stack = [start]; set(f, x0, y0, '.');
  while (stack.length) { const [x, y] = stack[stack.length - 1], next = shuffled(D4, rr).map(([i, j]) => [x + i * 2, y + j * 2]).filter(([a, b]) => node(a, b) && !seen.has(a + ',' + b));
    if (!next.length) { stack.pop(); continue; } const [a, b] = next[0]; seen.add(a + ',' + b); set(f, (x + a) / 2, (y + b) / 2, '.'); set(f, a, b, '.'); stack.push([a, b]); }
  // more than one way: knock out 1 in 7 of the walls left between two open cells
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (at(f, x, y) === '#' && was.get(x + ',' + y) === '.' && rr() < 1 / 7 && ((at(f, x - 1, y) === '.' && at(f, x + 1, y) === '.') || (at(f, x, y - 1) === '.' && at(f, x, y + 1) === '.'))) set(f, x, y, '.');
  // (an even width or height leaves a last row or column past the nodes, all wall: open it, a corridor round that edge)
  if ((y1 - y0) % 2 === 1) for (let x = x0; x <= x1; x++) if (was.get(x + ',' + y1) === '.') set(f, x, y1, '.');
  if ((x1 - x0) % 2 === 1) for (let y = y0; y <= y1; y++) if (was.get(x1 + ',' + y) === '.') set(f, x1, y, '.');
  // every door in: from the cell inside it, straight on till it meets the maze
  for (const d of o.doors || []) { let [x, y] = [d.x, d.y]; const [i, j] = D4.find(([i, j]) => o.set.has((d.x + i) + ',' + (d.y + j))) || [0, 0]; if (!i && !j) continue;
    for (let k = 0; k < 4; k++) { x += i; y += j; if (!o.set.has(x + ',' + y)) break; const open = at(f, x, y) === '.'; set(f, x, y, '.'); if (open && k) break; } }
  if (!roomJoined(f, o)) { for (const [k, c] of was) { const [x, y] = k.split(',').map(Number); set(f, x, y, c); } return; }
  o.type = 'maze';
}
// one belt the other way (ROOT, beside it; the terminal's REVERSE BELTS does every belt on the floor)
function reverseBelt(f, b) { b.cells.reverse(); b.cells.forEach(([x, y], i) => f.beltAt.set(x + ',' + y, { b, i })); say('ROOT: the belt hums, stops, and runs the other way.', C.accent); tick(); look(); draw(); }
// SET ROOMS (Greg, 2026-11-25; batch M4): not whole floors, a room that's always the same shape and the same things,
// stamped into a room with space for all of it (every cell of it on the room's plain floor), and only if the room
// stays whole. One a floor, now and then. In a layout: '.' floor (it must be clear), and the tiles; 'L' a LOOT CACHE.
const SET_ROOMS = {
  boardroom: { b: ['office', 'data', 'lab'], rows: ['...........', '.=========.', '.ddddddddd.', '.=========.', '.....L.....'] },
  core:      { b: ['data', 'datamine', 'lab', 'industrial'], rows: ['.......', '.rrrrr.', '.r...r.', '.r.L.r.', '.r...r.', '.rr.rr.', '.......'] },
  oracle:    { b: ['office', 'data', 'lab', 'industrial', 'datamine'], rows: ['.......', '.=...=.', '...Z...', '.=...=.', '.......'] },
};
const SET_ROOM_CHANCE = 0.75;
function placeSetRoom(f, rooms, rr, bk) {
  const kinds = Object.keys(SET_ROOMS).filter(k => SET_ROOMS[k].b.includes(bk)); if (!kinds.length || rr() > SET_ROOM_CHANCE) return;
  const k = kinds[Math.floor(rr() * kinds.length)], L = SET_ROOMS[k].rows, H = L.length, W = L[0].length;
  for (const o of shuffled(rooms.filter(o => !o.type && o.role !== 'start' && o.role !== 'goal' && o.role !== 'closet' && o.w - 2 >= W && o.h - 2 >= H), rr)) if (stampSetRoom(f, o, k)) return;
}
// set room k into room o, as near its middle as it fits; false if it doesn't (placeSetRoom, and the room viewer)
function stampSetRoom(f, o, k) {
  const L = SET_ROOMS[k].rows, H = L.length, W = L[0].length;
  const spots = []; for (let y0 = o.y + 1; y0 + H <= o.y + o.h - 1; y0++) for (let x0 = o.x + 1; x0 + W <= o.x + o.w - 1; x0++) spots.push([x0, y0]);
  spots.sort((a, b) => Math.hypot(a[0] + W / 2 - o.mid.x, a[1] + H / 2 - o.mid.y) - Math.hypot(b[0] + W / 2 - o.mid.x, b[1] + H / 2 - o.mid.y));   // (the middle first)
  for (const [x0, y0] of spots) {
    let fits = true; for (let j = 0; j < H && fits; j++) for (let i = 0; i < W && fits; i++) if (!o.set.has((x0 + i) + ',' + (y0 + j)) || at(f, x0 + i, y0 + j) !== '.') fits = false;
    if (!fits) continue;
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if (L[j][i] !== '.') set(f, x0 + i, y0 + j, L[j][i]);
    if (!roomJoined(f, o)) { for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) set(f, x0 + i, y0 + j, '.'); continue; }
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if ('LZ'.includes(L[j][i])) (f.stations = f.stations || new Map()).set((x0 + i) + ',' + (y0 + j), { kind: L[j][i], used: false });
    o.type = k; return true;
  }
  return false;
}
// SCANNERS IN ROOMS (Greg, 2026-11-25; batch M2, M3): only in a big room with things in it to get behind (4 or more
// cells nothing sees through: racks, stacks, shelves, pillars, a machine), so it can be timed. The wall one: a head on
// the room's top (or bottom) wall, sliding a cell a turn, its beam straight across. The spinning one: THE RING's, in a
// room's middle (one a floor: f.arm). Not the start, the vault or a closet.
const SCAN_ODDS = { data: [0.6, 0.35], lab: [0.55, 0.35], industrial: [0.5, 0.3], sorting: [0.5, 0.3], datamine: [0.5, 0.3], office: [0.35, 0.2] };   // [wall, spinning]
const cover = (f, o) => o.cells.filter(([x, y]) => !T[at(f, x, y)].see && at(f, x, y) !== '#').length;
function placeScanners(f, rooms, rr, bk) {
  const [pw, ps] = SCAN_ODDS[bk] || [0, 0], ok = o => o.role !== 'start' && o.role !== 'closet' && o.type !== 'vault' && cover(f, o) >= 3;
  f.wscans = [];
  if (rr() < pw) for (const o of shuffled(rooms.filter(o => ok(o) && o.w >= 9 && o.h >= 6), rr)) {
    const two = o.w >= 12 && o.h >= 8 && rr() < WSCAN_TWO;   // (now and then two, on different walls: their beams cross. Greg, 2026-11-26)
    for (const [side, bx, by] of shuffled([['t', 0, 1], ['b', 0, -1], ['l', 1, 0], ['r', -1, 0]], rr)) {
      const across = bx === 0, line = across ? (side === 't' ? o.y : o.y + o.h - 1) : (side === 'l' ? o.x : o.x + o.w - 1), lo = across ? o.x + 1 : o.y + 1, hi = across ? o.x + o.w - 2 : o.y + o.h - 2;
      // (the longest run of plain wall, the room's floor in front, 5 cells or more: it slides along that)
      let best = null, run = null; for (let a = lo; a <= hi + 1; a++) { const x = across ? a : line, y = across ? line : a, ok = a <= hi && at(f, x, y) === '#' && o.set.has((x + bx) + ',' + (y + by));
        if (ok) run = run ? [run[0], a] : [a, a]; else { if (run && (!best || run[1] - run[0] > best[1] - best[0])) best = run; run = null; } }
      if (best && best[1] - best[0] >= 4) { const a = best[0] + Math.floor(rr() * (best[1] - best[0])); f.wscans.push({ ax: across ? 'x' : 'y', x: across ? a : line, y: across ? line : a, lo: best[0], hi: best[1], d: f.wscans.length ? -1 : 1, bx, by }); if (f.wscans.length >= (two ? 2 : 1)) break; }
    }
    if (f.wscans.length) break;
  }
  if (!f.arm && rr() < ps) for (const o of shuffled(rooms.filter(o => ok(o) && o.w >= 10 && o.h >= 7), rr)) {
    const c = o.cells.filter(([x, y]) => at(f, x, y) === '.' && D4.every(([i, j]) => at(f, x + i, y + j) === '.')).sort((a, b) => Math.hypot(a[0] - o.mid.x, a[1] - o.mid.y) - Math.hypot(b[0] - o.mid.x, b[1] - o.mid.y))[0];
    if (!c) continue; set(f, c[0], c[1], 'p'); if (!roomJoined(f, o)) { set(f, c[0], c[1], '.'); continue; }
    f.arm = { x: c[0], y: c[1], dir: Math.floor(rr() * 8) }; break;
  }
}
const wsHead = w => w.by > 0 ? '▼' : w.by < 0 ? '▲' : w.bx > 0 ? '►' : '◄';   // (its head points the way its beam goes)
const WSCAN_TWO = 1 / 3;
// FRIENDLY BEAMS: a unit in a beam is stunned 3 (SYSOP aside)
function beamStun(f, cells) { const on = new Set(cells.map(c => c + '')); for (const p of f.pats) if (!p.dead && !(p.ko > 0) && !p.sysop && on.has(p.x + ',' + p.y)) { if (!(p.stun > 0) && S.vis[p.y][p.x]) say('the SCANNER sweeps the ' + unitName(p) + '. stunned.', C.accent); p.stun = Math.max(p.stun || 0, 3); p.chase = 0; } }
// a wall SCANNER's beam: from its head, straight across, till something stops it; wscanCells: all of a floor's
function wscanBeam(f, w) {
  if (w.off > 0) return [];
  const out = []; for (let x = w.x + w.bx, y = w.y + w.by; x > 0 && y > 0 && x < MW - 1 && y < MH - 1; x += w.bx, y += w.by) { if (opaque(f, x, y)) break; out.push([x, y]); }
  return out;
}
const wscanCells = f => (f.wscans || []).flatMap(w => wscanBeam(f, w));
const wscanAt = (f, x, y) => (f.wscans || []).find(w => w.x === x && w.y === y);   // (a head there)
const wscanOver = (f, x, y) => (f.wscans || []).find(w => wscanBeam(f, w).some(([a, b]) => a === x && b === y));   // (a beam over it)
function jboxIn(f, o, rr) { const s = wallSpots(f, o); if (!s.length) return null; const [x, y] = s[Math.floor(rr() * s.length)]; set(f, x, y, 'J'); (f.stations = f.stations || new Map()).set(x + ',' + y, { kind: 'J', used: false }); return [x, y]; }
// a room for a type: untyped, not the start, the goal or a closet, a box (or cut) at least w x h; the biggest, or any
// (any: an L, a split or a cross too: putIn's checks keep it whole. Not for the glass boxes, which want a rectangle)
function roomFor(rooms, rr, w, h, big = true, maxW = 99, maxH = 99, any = true) {
  const opts = rooms.filter(o => !o.type && o.role !== 'start' && o.role !== 'goal' && o.role !== 'closet' && (o.shape === 'box' || o.shape === 'cut' || (any && o.shape !== 'ring' && o.shape !== 'gallery')) && o.w >= w && o.h >= h && o.w <= maxW && o.h <= maxH);
  if (!opts.length) return null;
  return big ? opts.sort((a, b) => b.w * b.h - a.w * a.h)[0] : opts[Math.floor(rr() * opts.length)];
}
// put c at (x, y) if the room's floor is all round it and it's plain floor; give it back if it cuts the room up
function putIn(f, o, x, y, c, check = true) {
  for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (!o.set.has((x + i) + ',' + (y + j))) return false;
  if (at(f, x, y) !== '.') return false;
  set(f, x, y, c); if (check && !roomJoined(f, o)) { set(f, x, y, '.'); return false; } return true;
}
const ROOM_FILL = {
  // THE BARRACKS (batch L4): beds 2 long in rows; you hide in one, as a plant
  barracks(f, rooms, rr) { const o = roomFor(rooms, rr, 7, 5, false); if (!o) return; o.type = 'barracks';
    for (let y = o.y + 2; y < o.y + o.h - 2; y += 2) for (let x = o.x + 2; x < o.x + o.w - 2; x++) if ((x - o.x - 2) % 3 < 2) putIn(f, o, x, y, 'k', false); },
  // THE AUTO SHOP / ENGINEERING BAY: a car or two (a rounded box, 4 x 2) and benches along a wall
  autoshop(f, rooms, rr) { bay(f, rooms, rr, 'autoshop'); },
  engbay(f, rooms, rr) { bay(f, rooms, rr, 'engbay'); },
  // THE CASINO / ARCADE: rows of machines, 3 on and a gap
  casino(f, rooms, rr) { slots(f, rooms, rr, 'casino'); },
  arcade(f, rooms, rr) { slots(f, rooms, rr, 'arcade'); },
  // A BANK VAULT: a dead end with 3 or 4 rich caches on its walls; its door a CAPTCHA (the note in another room) or a lock
  bank(f, rooms, rr) { const o = shuffled(rooms.filter(o => !o.type && o.role === 'side' && o.doors && o.doors.length === 1 && o.cells.length >= 12), rr)[0]; if (!o) return; o.type = 'bank';
    let n = 0; for (let k = 0; k < 4; k++) if (wallStation(f, o, 'L', rr, { rich: true })) n++;
    if (!n) { o.type = null; return; }
    const d = o.doors[0], others = rooms.filter(q => q !== o && q.role !== 'closet' && q.role !== 'goal'), at0 = others.length && wallStation(f, others[Math.floor(rr() * others.length)], 'N', rr);
    if (at0) { f.stations.delete(at0 + ''); const opts = shuffled(CAPTCHA_GLYPHS, rr).slice(0, 4); (f.captcha = f.captcha || new Map()).set(d.x + ',' + d.y, { glyph: opts[Math.floor(rr() * 4)], opts, locked: true, note: at0 + '' }); }
    else (f.locks = f.locks || new Map()).set(d.x + ',' + d.y, { room: o.set }); },
  // THE MAZE (Greg, 2026-11-26): a big room with maze walls inside it, more than one way through (a few walls knocked
  // out after), its doors joined in. The MAZE building has two (maze2); ducts still run under.
  maze(f, rooms, rr) { mazeRoom(f, rooms, rr); },
  maze2(f, rooms, rr) { mazeRoom(f, rooms, rr); },
  // THE STACKS: rows of pallets (spines), a block sticking off every few cells, up then down: little nooks
  stacks(f, rooms, rr) { const o = roomFor(rooms, rr, 9, 7); if (!o) return; o.type = 'stacks';
    for (let y = o.y + 3; y < o.y + o.h - 2; y += 4) for (let x = o.x + 2; x < o.x + o.w - 2; x++) {
      if ((x - o.x - 2) % 7 === 6) continue;   // (a gap in the row, to cross)
      putIn(f, o, x, y, 'q'); const k = x - o.x - 2; if (k % 3 === 1) putIn(f, o, x, y + (k % 6 === 1 ? -1 : 1), 'q'); } },
  // THE ARCHIVE: rows of shelves, a gap in the middle of a long one
  archive(f, rooms, rr) { const o = roomFor(rooms, rr, 7, 5, false); if (!o) return; o.type = 'archive'; const mid = o.x + Math.floor(o.w / 2);
    for (let y = o.y + 2; y < o.y + o.h - 2; y += 2) for (let x = o.x + 2; x < o.x + o.w - 2; x++) if (!(o.w > 12 && Math.abs(x - mid) <= 0)) putIn(f, o, x, y, 'h'); },
  // THE PIPEWORKS: a machine or two (a rounded box: 'm'), piped to the nearest side wall and to each other
  pipeworks(f, rooms, rr) { const o = roomFor(rooms, rr, 9, 6); if (!o) return; o.type = 'pipeworks';
    const cy = o.y + Math.floor(o.h / 2), xs = o.w >= 16 ? [o.x + 3, o.x + o.w - 6] : [o.x + Math.floor(o.w / 2) - 1];
    let n = 0; for (const x0 of xs) for (let y = cy - 1; y <= cy; y++) for (let x = x0; x < x0 + 3; x++) if (putIn(f, o, x, y, 'm')) n++;
    if (n < 4) { for (const [x, y] of o.cells) if (at(f, x, y) === 'm') set(f, x, y, '.'); o.type = null; return; }   // (no room for a machine: not a pipeworks)
    const pipe = (a, b, y) => { for (let x = Math.min(a, b); x <= Math.max(a, b); x++) if (at(f, x, y) === '.' && o.set.has(x + ',' + y)) set(f, x, y, '~'); };
    pipe(o.x + 1, xs[0] - 1, cy - 1); pipe(xs[xs.length - 1] + 3, o.x + o.w - 2, cy); if (xs.length > 1) pipe(xs[0] + 3, xs[1] - 1, cy + 1 - 1);
    for (let x = xs[0]; x < xs[0] + 3; x++) if (at(f, x, cy - 2) === '.' && rr() < 0.5) set(f, x, cy - 2, '~'); },
  // THE FISHBOWL: a glass box in the room, a door gap in its side
  fishbowl(f, rooms, rr) { const o = roomFor(rooms, rr, 9, 7, true, 99, 99, false); if (!o) return; o.type = 'fishbowl';
    const x0 = o.x + 3, x1 = o.x + o.w - 4, y0 = o.y + 2, y1 = o.y + o.h - 3, gap = rr() < 0.5 ? [x0, Math.floor((y0 + y1) / 2)] : [x1, Math.floor((y0 + y1) / 2)];
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if ((x === x0 || x === x1 || y === y0 || y === y1) && !(x === gap[0] && y === gap[1])) putIn(f, o, x, y, '|', false);
    if (!roomJoined(f, o)) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (at(f, x, y) === '|') set(f, x, y, '.'); },
  // THE KITCHEN: counter islands (low cover), 4 long, in rows
  kitchen(f, rooms, rr) { const o = roomFor(rooms, rr, 7, 5, false, 16, 10); if (!o) return; o.type = 'kitchen';
    for (let y = o.y + 2; y < o.y + o.h - 2; y += 3) for (let x = o.x + 2; x < o.x + o.w - 2; x++) if ((x - o.x - 2) % 6 < 4) putIn(f, o, x, y, 'd'); },
  // THE CAGE: a chain-link pen (as glass) in a corner, stacks inside, one way in
  cage(f, rooms, rr) { const o = roomFor(rooms, rr, 10, 8, true, 99, 99, false); if (!o) return; o.type = 'cage';
    const w = Math.min(7, o.w - 5), hh = Math.min(5, o.h - 4), right = rr() < 0.5, x0 = right ? o.x + o.w - 2 - w : o.x + 2, y0 = o.y + 2, x1 = x0 + w - 1, y1 = y0 + hh - 1, gx = right ? x0 : x1, gy = y0 + Math.floor(hh / 2);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if ((x === x0 || x === x1 || y === y0 || y === y1) && !(x === gx && y === gy)) putIn(f, o, x, y, '|', false);
    if (!roomJoined(f, o)) { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (at(f, x, y) === '|') set(f, x, y, '.'); return; }
    for (let y = y0 + 1; y < y1; y++) for (let x = x0 + 1; x < x1; x++) if ((x + y) % 3 === 0 && Math.abs(x - gx) + Math.abs(y - gy) > 1) putIn(f, o, x, y, 'q'); },   // (each stack only if the pen stays reachable)
  // THE ELECTRICAL ROOM: a JUNCTION BOX on a wall, pipes along another
  electrical(f, rooms, rr) { const o = roomFor(rooms, rr, 6, 5, false, 12, 8); if (!o) return; o.type = 'electrical';
    if (!jboxIn(f, o, rr)) { o.type = null; return; }
    for (let x = o.x + 1; x < o.x + o.w - 1; x++) { const y = o.y + 1; if (at(f, x, y) === '.' && rr() < 0.7) set(f, x, y, '~'); } },
  // TELEPORTERS: a pad in each of two rooms (any two that fit), each to the other
  teleporter(f, rooms, rr) { const a = roomFor(rooms, rr, 5, 4, false); if (!a) return; a.type = 'teleporter'; const b = roomFor(rooms, rr, 5, 4, false); if (!b) { a.type = null; return; } b.type = 'teleporter';
    // (the pad, its housing [ ] either side: a cell with floor left and right of it, and above or below to step on from)
    const undo = c => { if (c) for (let i = -1; i <= 1; i++) set(f, c[0] + i, c[1], '.'); };
    const pad = o => { for (const [x, y] of shuffled(o.cells.filter(([x, y]) => at(f, x, y) === '.' && at(f, x - 1, y) === '.' && at(f, x + 1, y) === '.' && o.set.has((x - 1) + ',' + y) && o.set.has((x + 1) + ',' + y) && (T[at(f, x, y - 1)].walk || T[at(f, x, y + 1)].walk)), rr)) {
      set(f, x - 1, y, '['); set(f, x, y, 'O'); set(f, x + 1, y, ']'); if (roomJoined(f, o)) return [x, y]; undo([x, y]); } return null; };
    const p = pad(a), q = pad(b); if (!p || !q) { undo(p); undo(q); a.type = b.type = null; return; }
    (f.stations = f.stations || new Map()).set(p + '', { kind: 'O', used: false, to: q + '' }); f.stations.set(q + '', { kind: 'O', used: false, to: p + '' }); },
  // THE CLEAN ROOM: glass partitions every 4 columns, the gap at the top, then the bottom: a see-through maze
  cleanroom(f, rooms, rr) { const o = roomFor(rooms, rr, 9, 6); if (!o) return; o.type = 'cleanroom'; let k = 0;
    for (let x = o.x + 4; x < o.x + o.w - 3; x += 4, k++) for (let y = o.y + 1; y < o.y + o.h - 1; y++) if (k % 2 ? y !== o.y + o.h - 2 : y !== o.y + 1) putIn(f, o, x, y, '|'); },
  // THE MAILROOM: pigeonholes: shelves 2 long in a grid
  mailroom(f, rooms, rr) { const o = roomFor(rooms, rr, 6, 5, false, 14, 10); if (!o) return; o.type = 'mailroom';
    for (let y = o.y + 2; y < o.y + o.h - 2; y += 2) for (let x = o.x + 2; x < o.x + o.w - 2; x++) if ((x - o.x - 2) % 3 < 2) putIn(f, o, x, y, 'h'); },
};
// THE BREAK ROOM (Greg, 2026-11-24): a mid-size room off the way (a side room if it can be): a VENDING machine (trade
// loot CR for gear, as often as you can pay) and a COFFEE machine (+1 INT, but loud: +1 ALERT), a table in the middle.
// About 1 floor in 3 (B.breakroom).
function breakRoom(f, rooms, r, p = 0.35) {
  const opts = rooms.filter(o => !o.type && o.role !== 'start' && o.role !== 'goal' && o.role !== 'closet' && (o.shape === 'box' || o.shape === 'cut') && o.w >= 7 && o.w <= 14 && o.h >= 5 && o.h <= 9);
  if (!opts.length || r() > p) return;
  const sides = opts.filter(o => o.role === 'side'), o = (sides.length ? sides : opts)[Math.floor(r() * (sides.length ? sides : opts).length)];
  o.type = 'breakroom';
  const { x, y } = o.mid;
  for (const dx of [-1, 0, 1]) if (o.set.has((x + dx) + ',' + y) && at(f, x + dx, y) === '.' && D4.every(([i, j]) => o.set.has((x + dx + i) + ',' + (y + j)))) { set(f, x + dx, y, '='); if (!roomJoined(f, o)) set(f, x + dx, y, '.'); }
  // the machines set in the wall, as a terminal (Greg, 2026-11-26: on the floor, with the table, the room was crowded)
  for (const k of ['V', 'C']) { const s = wallSpots(f, o); if (s.length) { const [x, y] = s[Math.floor(r() * s.length)]; set(f, x, y, k); (f.stations = f.stations || new Map()).set(x + ',' + y, { kind: k, used: false }); } }
}
// THE CEO'S OFFICE (Greg, 2026-11-24): a side room (one door), the best loot cache (rich finds), a big desk, a plant;
// a CAM inside, watching it (placed with the others: ceoCam). About 1 floor in 4 (B.ceo).
const CEO_FINDS = [['THE CEO\'S BONUS', 140], ['MERGER PLANS', 120], ['A GOLD CREDSTICK', 110], ['BOARD MINUTES', 95], ['THE SLUSH FUND', 160], ['A PRIVATE KEY', 130]];
function ceoOffice(f, rooms, r, p = 0.25) {
  // (a side room, one door, if there's one big enough; else a room with 2 doors: side rooms that size were rare)
  // (an office, not a hall: 140 cells at most, and no belt through it)
  const fit = o => !o.type && o.role !== 'start' && o.role !== 'goal' && o.role !== 'closet' && (o.shape === 'box' || o.shape === 'cut') && o.w >= 7 && o.h >= 5 && o.w * o.h <= 140
    && !o.cells.some(([x, y]) => f.beltAt && f.beltAt.has(x + ',' + y));
  const sides = rooms.filter(o => fit(o) && o.role === 'side'), opts = sides.length ? sides : rooms.filter(o => fit(o) && o.doors.length <= 2);
  if (!opts.length || r() > p) return;
  const o = opts.sort((a, b) => b.w * b.h - a.w * a.h)[0];
  o.type = 'ceo';
  const { x, y } = o.mid;
  for (const dx of [-1, 0, 1]) if (at(f, x + dx, y) === '.' && D4.every(([i, j]) => o.set.has((x + dx + i) + ',' + (y + j)))) { set(f, x + dx, y, 'd'); if (!roomJoined(f, o)) set(f, x + dx, y, '.'); }
  wallStation(f, o, 'L', r, { rich: true });
  const corner = o.cells.find(([cx, cy]) => at(f, cx, cy) === '.' && D4.filter(([i, j]) => !o.set.has((cx + i) + ',' + (cy + j))).length === 2 && !D4.some(([i, j]) => at(f, cx + i, cy + j) === '+'));
  if (corner) { set(f, corner[0], corner[1], 'g'); if (!roomJoined(f, o)) set(f, corner[0], corner[1], '.'); }
}
// ---------- THINGS THAT MOVE (Greg, 2026-11-24) ----------
// HONEYPOT: now and then (B.honeypot, about 1 floor in 6) a LOOT CACHE is a mimic. Open it (or GRAB it from afar) and
// it wakes: +1 ALERT, and it's an M that comes for you wherever you are on the floor, slowly (a step every other
// turn), and hits hard (-2 INT). You can take it down, dart it or blind it, as a patrol.
function placeHoneypot(f, r, p = 0.15) {
  const caches = [...f.stations.values()].filter(s => s.kind === 'L' && !s.rich);
  if (caches.length && r() < p) caches[Math.floor(r() * caches.length)].mimic = true;
}
function wakeMimic(f, key) {
  const [x, y] = key.split(',').map(Number);
  f.stations.delete(key); set(f, x, y, '.');
  const m = pat([[x, y]], true); Object.assign(m, { mimic: true, fx: Math.sign(S.x - x), fy: Math.sign(S.y - y) }); f.pats.push(m);
  heatUp(f, 'the LOOT CACHE was a HONEYPOT. it\'s awake.');
  tick(); look(); draw();
}
// a mimic's turn (tick): every other turn a step toward you; on you, it hits for 2
function mimicStep(f, p) {
  if (S.inDuct || (p.mt = !p.mt)) return;
  const r = route(f, p.x, p.y, S.x, S.y); if (r && r.length > 1) patStep(f, p, r[1][0], r[1][1]);
  if (p.x === S.x && p.y === S.y) {
    if (dodged()) { p.stun = 1; return say('the HONEYPOT lunges and misses. DODGE.', C.money); }
    p.stun = 3; S.int--; hurt('> the HONEYPOT bites. -2 INT.');
  }
}
// FLEA (gear): a scout bot. Let go, it heads the way you last stepped, 3 cells a turn; it goes under doors, keeps to
// the floor (no ducts), and turns at random now and then or when it's blocked. Nothing sees it. It stops to watch
// when a patrol, guard or CAM comes into its view. You see what it sees (look()). Its battery: 40 turns.
function fleasStep(f) {
  if (!f.fleas) return;
  const it = SNK_ITEMS.flea, ok = (x, y) => T[at(f, x, y)].walk && !T[at(f, x, y)].duct;
  for (const fl of f.fleas) {
    if (--fl.t <= 0) { fl.dead = true; continue; }
    const watching = f.pats.some(p => !p.dead && Math.hypot(p.x - fl.x, (p.y - fl.y) * 2) <= it.sight && los(f, fl.x, fl.y, p.x, p.y)) || f.cams.some(c => !c.dead && Math.hypot(c.x - fl.x, (c.y - fl.y) * 2) <= it.sight && los(f, fl.x, fl.y, c.x, c.y));
    fl.watch = watching; if (watching) continue;
    for (let s = 0; s < it.speed; s++) {
      if (!ok(fl.x + fl.dx, fl.y + fl.dy) || Math.random() < 0.15) {
        const dirs = D4.filter(([i, j]) => ok(fl.x + i, fl.y + j)), fwd = dirs.filter(([i, j]) => !(i === -fl.dx && j === -fl.dy));
        const pick = (fwd.length ? fwd : dirs); if (!pick.length) break;
        [fl.dx, fl.dy] = pick[Math.floor(Math.random() * pick.length)];
      }
      fl.x += fl.dx; fl.y += fl.dy;
      { const t = f.ptiles && f.ptiles.get(fl.x + ',' + fl.y); if (t && t.armed && lv(SNK_ITEMS.flea, 'disarm')) {   // (LVL 2 now: batch I4)
        t.armed = false; t.known = true; if (S.vis[fl.y][fl.x]) say('the FLEA trips a PRESSURE TILE. dead now.', C.accent); } }   // (B3: a FLEA disarms a tile it crosses, quietly)
    }
  }
  if (f.fleas.some(fl => fl.dead)) { f.fleas = f.fleas.filter(fl => !fl.dead); say('a FLEA\'s battery dies.', C.mid); }
}
// ---------- FLOOR SECURITY (Greg, 2026-11-24) ----------
// PRESSURE TILES: 1 or 2 a floor, in the halls on the way through (not beside a door). You spot one only close up (3
// cells, or a FLARE); spotted, it stays marked. Step on one (you, not a patrol): it clicks, +1 ALERT, and the nearest
// patrol or guard comes to it. Then it's spent. f.ptiles: cell -> { armed, known }.
function placeTiles(f, r, way) {
  f.ptiles = new Map();
  const opts = shuffled(way.filter(([x, y]) => f.halls.has(x + ',' + y) && !D4.some(([i, j]) => '+v'.includes(at(f, x + i, y + j)))), r);
  for (const [x, y] of opts.slice(0, 1 + Math.floor(r() * 2))) f.ptiles.set(x + ',' + y, { armed: true, known: false });
}
function spotTiles(f) {   // (look(): within 3, or a FLARE)
  if (!f.ptiles) return;
  for (const [k, t] of f.ptiles) { if (t.known) continue; const [x, y] = k.split(',').map(Number); if (S.vis[y][x] && (flareAt(x, y) || Math.hypot(x - S.x, (y - S.y) * 2) <= 4)) { t.known = true; say('a PRESSURE TILE in the floor. don\'t step on it.', C.money); } }
}
function stepTile(f) {
  const t = !S.inDuct && f.ptiles && f.ptiles.get(S.x + ',' + S.y); if (!t || !t.armed) return;
  // GLITCH (Greg, 2026-11-26): the security system doesn't see you, tiles neither. It stays armed; you know where it is now
  if (pass('NPK')) { if (!t.glitched) say('GLITCH: a PRESSURE TILE. it doesn\'t feel a thing.', C.rare); t.glitched = true; t.known = true; return; }
  t.armed = false; t.known = true;
  const d = bfs(f, S.x, S.y), p = f.pats.filter(p => !p.dead && !(p.ko > 0) && !(p.blind > 0) && !p.leave && d[p.y][p.x]).sort((a, b) => d[a.y][a.x] - d[b.y][b.x])[0];
  if (p) { p.chase = Math.max(10, d[p.y][p.x] + 4); p.lx = S.x; p.ly = S.y; }
  heatUp(f, 'click. a PRESSURE TILE.' + (p ? ' someone\'s coming.' : ''));
}
// CAPTCHA DOOR: a locked door (the CEO's office's, if there is one, else a side room's), about 2 floors in 5. ACTIONS
// beside it: pick its glyph out of 4. The right one is on a STICKY NOTE (n) in another room (tap it, in sight, to
// read it). Wrong: +1 ALERT, and the 4 shuffle. A patrol has the code: it opens the door on its way, and an open door
// is open. f.captcha: door cell -> { glyph, opts, locked, note }.
const CAPTCHA_GLYPHS = ['Ω', '§', '¥', '∆', '◊', 'Ψ', 'Ж', 'Ξ'];
const captchaAt = (f, x, y) => { const c = f.captcha && f.captcha.get(x + ',' + y); return c && c.locked ? c : null; };
function placeCaptcha(f, rooms, r, p = 0.4) {
  f.captcha = f.captcha || new Map();   // (keep a BANK VAULT's: batch L4)
  if (r() > p) return;
  const o = rooms.find(q => q.type === 'ceo' && q.doors.length === 1) || shuffled(rooms.filter(q => q.role === 'side' && !q.type && q.doors.length === 1 && q.cells.length >= 6), r)[0];
  if (!o) return;
  const others = rooms.filter(q => q !== o && q.role !== 'closet' && q.role !== 'goal'), at0 = others.length && wallStation(f, others[Math.floor(r() * others.length)], 'N', r);
  if (!at0) return;
  f.stations.delete(at0 + '');   // (a note isn't a station: you read it, from wherever you see it)
  const opts = shuffled(CAPTCHA_GLYPHS, r).slice(0, 4), glyph = opts[Math.floor(r() * 4)], d = o.doors[0];
  f.captcha.set(d.x + ',' + d.y, { glyph, opts, locked: true, note: at0 + '' });
}
function tryCaptcha(f, k) {
  const c = f.captcha.get(k), [x, y] = k.split(',').map(Number);
  S.popup = { title: 'CAPTCHA', line: 'which glyph opens it? (someone wrote it down: a STICKY NOTE somewhere.) wrong: +1 ALERT.', plain: true, opts: c.opts.map(g => [g, '', () => {
    if (g === c.glyph) { c.locked = false; (f.open = f.open || new Set()).add(k); say('CAPTCHA: ' + g + '. the door opens.', C.accent); }
    else { c.opts = shuffled(c.opts, Math.random); heatUp(f, 'wrong glyph. the CAPTCHA beeps.'); }
    tick(); look(); draw(); }]) };
  draw();
}
// THE TRASH (Greg, 2026-11-24): where the chutes go. Not a way out any more: a chute drops you into THE TRASH on the
// floor below (F2's chute: F3), and there's no going back up it. A mid-size room off the way (not the start, the goal or
// a typed room), dark: piles of junk (low cover) and a cache of deleted files, mostly junk, now and then something good.
// f.trash: where you land.
const TRASH_FINDS = [['A BROKEN DRIVE', 5], ['OLD MEMOS', 8], ['A STAINED KEYCARD', 15], ['SHREDDED PAYROLL', 10], ['A DELETED BACKUP', 90]];
function trashRoom(f, rooms, r) {
  // (a mid-size box if there is one; else any plain room but the start and the goal: a chute always has somewhere to land)
  let opts = rooms.filter(o => !o.type && o.role !== 'start' && o.role !== 'goal' && o.role !== 'closet' && (o.shape === 'box' || o.shape === 'cut') && o.w >= 7 && o.h >= 5 && o.w * o.h <= 160);
  if (!opts.length) opts = rooms.filter(o => !o.type && o.role !== 'start' && o.role !== 'goal' && o.role !== 'closet');
  if (!opts.length) return;
  const sides = opts.filter(o => o.role === 'side'), o = (sides.length ? sides : opts)[Math.floor(r() * (sides.length ? sides : opts).length)];
  o.type = 'trash';
  const inner = shuffled(o.cells.filter(([x, y]) => at(f, x, y) === '.' && D4.every(([i, j]) => o.set.has((x + i) + ',' + (y + j)) && at(f, x + i, y + j) !== '+')), r);
  let n = 0; for (const [x, y] of inner) { if (n >= 3 + Math.floor(r() * 3)) break; set(f, x, y, 'j'); if (roomJoined(f, o)) n++; else set(f, x, y, '.'); }
  wallStation(f, o, 'L', r, { trash: true });
  const land = o.cells.filter(([x, y]) => at(f, x, y) === '.').sort((a, b) => Math.hypot(a[0] - o.mid.x, a[1] - o.mid.y) - Math.hypot(b[0] - o.mid.x, b[1] - o.mid.y))[0];
  if (land) { f.trash = { x: land[0], y: land[1] }; f.trashRoom = o; }   // (the chute's end, drawn ▴; GRAPPLE LVL 2 climbs it from anywhere in the room: canClimb)
}
// GRAPPLE LVL 2 (Greg, 2026-11-26): from anywhere in THE TRASH, aim the GRAPPLE and tap the chute's end ▴ (or USE):
// up the chute to the floor above. Was: only standing on the spot you landed.
function canClimb(f) {
  return !!(lv(SNK_ITEMS.grapple, 'chute') && S.fi > 0 && f.trash && f.trashRoom && f.trashRoom.set.has(S.x + ',' + S.y) && !S.inDuct && S.gear.some(g => g.key === 'grapple' && g.n > 0));
}
// the CEO's office's CAM: on its wall, facing in (after the other CAMs: they're placed again on each go)
function ceoCam(f, rooms) {
  const o = rooms.find(q => q.type === 'ceo'); if (!o) return;
  const walls = [];
  for (const [x, y] of o.cells) for (const [i, j] of D4) { const wx = x + i, wy = y + j; if (at(f, wx, wy) === '#' && !D4.some(([a, b]) => at(f, wx + a, wy + b) === '+') && !f.cams.some(c => c.x === wx && c.y === wy)) walls.push([wx, wy]); }
  if (!walls.length) return;
  const [wx, wy] = walls.sort((a, b) => Math.hypot(b[0] - o.mid.x, (b[1] - o.mid.y) * 2) - Math.hypot(a[0] - o.mid.x, (a[1] - o.mid.y) * 2))[0];   // (the far wall: it sees the whole room)
  f.cams.push(cam(f, wx, wy, Math.atan2((o.mid.y - wy) * 2, o.mid.x - wx)));
}
// THE ATRIUM: a room (a hub if there is one) with a plant bed in each corner, a cell in from the walls (2 or 3 wide, 2
// deep), and a statue in the middle. Beds you walk into: in one, CAMs and patrols see you only from right next to you.
function atrium(f, rooms, r, p = 0.3) {
  const opts = rooms.filter(o => !o.type && o.role !== 'start' && o.role !== 'goal' && o.role !== 'closet' && (o.shape === 'box' || o.shape === 'cut') && o.w >= 9 && o.h >= 6);
  if (!opts.length || r() > p) return;
  const hubs = opts.filter(o => o.role === 'hub'), o = (hubs.length ? hubs : opts)[Math.floor(r() * (hubs.length ? hubs : opts).length)], x0 = o.x + 1, y0 = o.y + 1, iw = o.w - 2, ih = o.h - 2;
  o.type = 'atrium';
  const bw = iw >= 12 ? 3 : 2, bh = 2;
  for (const [bx, by] of [[x0 + 1, y0 + 1], [x0 + iw - 1 - bw, y0 + 1], [x0 + 1, y0 + ih - 1 - bh], [x0 + iw - 1 - bw, y0 + ih - 1 - bh]])
    for (let y = by; y < by + bh; y++) for (let x = bx; x < bx + bw; x++) if (o.set.has(x + ',' + y) && at(f, x, y) === '.') set(f, x, y, '"');
  const { x, y } = o.mid; let clear = true;
  for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (!o.set.has((x + i) + ',' + (y + j)) || at(f, x + i, y + j) !== '.') clear = false;
  if (clear) { set(f, x, y, 'u'); if (!roomJoined(f, o)) set(f, x, y, '.'); }
}
// REAL DOORS (Greg, 2026-11-17/24): closed till someone opens them; a closed one blocks sight (opaque). f.open: the
// open ones. You open one by stepping into it (your turn), close one with USE beside it (a chasing patrol loses
// sight of you). A patrol opens one in its way (its step) and leaves it open: a door you didn't open says someone went by.
const doorOpen = (f, x, y) => !!(f.open && f.open.has(x + ',' + y));
// a patrol's step to (nx, ny): a crate in the way, it waits; a closed door, it opens it (that's the step). True if it moved.
function patStep(f, p, nx, ny) {
  if (at(f, nx, ny) === 'x') return false;
  if (at(f, nx, ny) === '+' && !doorOpen(f, nx, ny) && (lockAt(f, nx, ny) || captchaAt(f, nx, ny))) return false;   // (locked: batch G3)
  { const k = nx + ',' + ny, b = f.bolts && f.bolts.get(k); if (b && !doorOpen(f, nx, ny)) { if (b > 1) { f.bolts.set(k, b - 1); return false; } f.bolts.delete(k); } }   // (DEADBOLT: it works at it, then it gives: batch G4)
  if (at(f, nx, ny) === '+' && !doorOpen(f, nx, ny)) { (f.open = f.open || new Set()).add(nx + ',' + ny); return false; }
  p.fx = nx - p.x || p.fx; p.fy = ny - p.y; p.x = nx; p.y = ny; return true;
}
// an open door beside you, with nobody in it (to close)
function doorBeside(f) {
  for (const [i, j] of D4) { const x = S.x + i, y = S.y + j; if (at(f, x, y) === '+' && doorOpen(f, x, y) && !f.pats.some(p => !p.dead && p.x === x && p.y === y)) return [x, y]; }
  return null;
}
// THE WAREHOUSE (Greg, 2026-11-23/24): a belt that runs room to room, a little like a duct you can see. It starts in a
// room (the WAREHOUSE) and ends in another, at a cell anywhere in them; it turns corners in rooms, and goes straight
// through a wall (a hatch) or the gap between two rooms (a short tunnel, walled both sides). It never crosses a hall
// or a door (nor runs beside one), and never goes into the vault or a closet; ducts still run under it.
// Each turn (beltsStep) it moves everything on it a cell: crates (moving cover: nothing sees or walks through one),
// and you, if you're on it. Its last cell is the PRESS: a crate that gets there is crushed; you're shoved off the belt
// to the side, unhurt (anything behind you has to move on). New crates come on at its start now and then.
function warehouse(f, rooms, r, p = 0.5) {
  const ok = o => !o.type && o.role !== 'closet' && o.role !== 'start';
  const opts = rooms.filter(o => ok(o) && o.role !== 'goal' && o.cells.length >= 12);
  if (!opts.length || r() > p) return;
  const roomOfCell = new Map(); for (const o of rooms) for (const [x, y] of o.cells) roomOfCell.set(x + ',' + y, o);
  for (let t = 0; t < 12; t++) {
    const A = opts[Math.floor(r() * opts.length)];
    // B: another room near A (by their middles), that the belt may end in
    const Bs = rooms.filter(o => o !== A && ok(o) && Math.hypot(o.cx - A.cx, (o.cy - A.cy) * 2) < 30);
    if (!Bs.length) continue;
    const B = Bs[Math.floor(r() * Bs.length)];
    const inner = o => o.cells.filter(([x, y]) => at(f, x, y) === '.' && D4.every(([i, j]) => o.set.has((x + i) + ',' + (y + j))) && !D4.some(([i, j]) => at(f, x + i, y + j) === '+'));
    const sa = inner(A), sb = inner(B); if (!sa.length || !sb.length) continue;
    const s0 = sa[Math.floor(r() * sa.length)], e0 = sb[Math.floor(r() * sb.length)];
    const path = beltRoute(f, s0, e0, roomOfCell, ok);
    if (!path || path.length < 8 || path.length > 34) continue;
    A.type = 'warehouse';
    const b = { cells: path };
    // (across a gap between rooms it's open, no walls either side: Greg, 2026-11-24, didn't like the walled tunnels)
    path.forEach(([x, y], i) => { set(f, x, y, 'b'); f.beltAt.set(x + ',' + y, { b, i }); });
    for (let i = 2; i < path.length - 2; i += 3 + Math.floor(r() * 2)) if (roomOfCell.has(path[i] + '')) putCrate(f, path[i][0], path[i][1], r);   // (crates on it already, in rooms)
    f.belts.push(b);
    return;
  }
}
// THE SORTING HUB (Greg, 2026-11-26): a building of belts. The big room nearest the middle is THE HUB (type
// 'sorter'), and 3 to 5 belts run between it and the rooms round it, by turns in (from a room to the hub) and out
// (from the hub to a room). A belt is never laid over another (beltRoute only takes plain floor), so they don't
// cross; each ends at its PRESS as any belt does. Each meets the hub on the side facing its room, partway in from the
// middle, so the belts don't crowd each other there. False: not 3 belts, and floorGen tries the floor again.
const SORTING_CHANCE = 0.2;   // (of the INDUSTRIAL floors: about 5 in 100 of all floors; its own draw in floorGen)
function sortingHub(f, rooms, r) {
  const opts = rooms.filter(o => !o.type && o.role !== 'start' && o.role !== 'goal' && o.role !== 'closet' && o.shape !== 'ring' && o.shape !== 'gallery' && o.w >= 9 && o.h >= 6);
  if (!opts.length) return false;
  const mid = o => Math.hypot(o.cx - MW / 2, (o.cy - MH / 2) * 2), hub = opts.sort((a, b) => mid(a) - mid(b))[0];
  hub.type = 'sorter';
  const ok = o => (!o.type || o.type === 'sorter' || o.type === 'warehouse') && o.role !== 'closet' && o.role !== 'start';
  const roomOfCell = new Map(); for (const o of rooms) for (const [x, y] of o.cells) roomOfCell.set(x + ',' + y, o);
  // (a room's cells a belt may end on: plain floor with its room all round, no door beside, no belt beside)
  const inner = o => o.cells.filter(([x, y]) => at(f, x, y) === '.' && D4.every(([i, j]) => o.set.has((x + i) + ',' + (y + j)) && at(f, x + i, y + j) !== 'b') && !D4.some(([i, j]) => at(f, x + i, y + j) === '+'));
  const near = (cells, px, py) => cells.sort((a, b) => Math.hypot(a[0] - px, (a[1] - py) * 2) - Math.hypot(b[0] - px, (b[1] - py) * 2))[0];
  const want = 3 + Math.floor(r() * 3), others = shuffled(rooms.filter(o => o !== hub && ok(o)), r).sort((a, b) => Math.hypot(a.cx - hub.cx, (a.cy - hub.cy) * 2) - Math.hypot(b.cx - hub.cx, (b.cy - hub.cy) * 2));
  let laid = 0, ins = 0;
  for (const o of others) {
    if (laid >= want) break;
    // the hub's end: toward this room from the middle, about halfway to the wall (ux, uy: the way to it, rows double)
    const d = Math.hypot(o.cx - hub.cx, (o.cy - hub.cy) * 2) || 1, ux = (o.cx - hub.cx) / d, uy = (o.cy - hub.cy) * 2 / d;
    const hx = hub.cx + ux * hub.w / 4, hy = hub.cy + uy * hub.h / 4;
    // (a few goes: in or out as the count wants (by turns), then the other way; a new cell in the room each time)
    let path = null, into = false;
    for (let k = 0; k < 4 && !path; k++) {
      const hc = inner(hub), oc = inner(o); if (!hc.length || !oc.length) break;
      into = (ins <= laid - ins) !== (k % 2 === 1);
      const a = near(hc, hx, hy), b = oc[Math.floor(r() * oc.length)];
      path = into ? beltRoute(f, b, a, roomOfCell, ok, true) : beltRoute(f, a, b, roomOfCell, ok, true);
      if (path && (path.length < 6 || path.length > 40)) path = null;
    }
    if (!path) continue;
    if (into) ins++;
    if (!o.type && o.role !== 'goal') o.type = 'warehouse';
    const belt = { cells: path };
    path.forEach(([x, y], i) => { set(f, x, y, 'b'); f.beltAt.set(x + ',' + y, { b: belt, i }); });
    for (let i = 2; i < path.length - 2; i += 3 + Math.floor(r() * 2)) if (roomOfCell.has(path[i] + '')) putCrate(f, path[i][0], path[i][1], r);
    f.belts.push(belt); laid++;
  }
  return laid >= 3;
}
// the belt's way from s to e (a bucket queue over x, y and the way it's going): room floor costs 1, a turn 3 (only on
// room floor), a wall 4 and a gap 3 (straight through both: in one side, out the other). Never a hall, a door, or the
// cell beside one; never a room that isn't ok (the vault, a closet).
// cross: THE SORTING HUB's belts may go over a hall, straight across it, one cell (not beside a door): there the
// halls ring the hub, and a belt couldn't get out of it. A gap by a hall is open to them then too.
function beltRoute(f, s, e, roomOfCell, ok, cross = false) {
  const D = [[1, 0], [-1, 0], [0, 1], [0, -1]], best = new Map(), from = new Map(), buckets = [[[s[0], s[1], -1]]];
  const nearDoor = (x, y) => D.some(([i, j]) => at(f, x + i, y + j) === '+');
  const nearHall = (x, y) => D.some(([i, j]) => f.halls.has((x + i) + ',' + (y + j))) || nearDoor(x, y);
  const kind = (x, y) => {
    if (!inb(x, y)) return null;
    if (f.halls.has(x + ',' + y)) return cross && at(f, x, y) === '.' && !nearDoor(x, y) ? 'hall' : null;
    const c = at(f, x, y), o = roomOfCell.get(x + ',' + y);
    if (o) return ok(o) && c === '.' && !D.some(([i, j]) => at(f, x + i, y + j) === '+') ? 'room' : null;
    if (c === '#') return 'wall';
    if (c === ' ') return (cross ? nearDoor(x, y) : nearHall(x, y)) ? null : 'gap';
    return null;
  };
  best.set(s + ',-1', 0);
  for (let cost = 0; cost < buckets.length && cost < 400; cost++) for (const [x, y, d] of buckets[cost] || []) {
    if (best.get(x + ',' + y + ',' + d) !== cost) continue;
    if (x === e[0] && y === e[1]) { const path = []; let k = x + ',' + y + ',' + d; while (k) { const [a, b] = k.split(',').map(Number); path.unshift([a, b]); k = from.get(k); } return path; }
    const here = kind(x, y);
    D.forEach(([i, j], nd) => {
      if (here !== 'room' && d >= 0 && nd !== d) return;   // (straight on through a wall or a gap)
      if (d >= 0 && nd === (d ^ 1)) return;                // (never straight back)
      const nx = x + i, ny = y + j, kk = kind(nx, ny); if (!kk) return;
      if (kk === 'hall' && (f.halls.has(x + ',' + y) || f.halls.has((nx + i) + ',' + (ny + j)))) return;   // (over a hall one cell across, never along it)
      if (kk === 'wall' && !(['#', '+'].includes(at(f, nx + j, ny + i)) && ['#', '+'].includes(at(f, nx - j, ny - i)))) return;   // (through a straight run of wall, not a corner)
      const c = cost + (kk === 'room' ? 1 : kk === 'wall' ? 4 : 3) + (d >= 0 && nd !== d ? 3 : 0), key = nx + ',' + ny + ',' + nd;
      if (best.has(key) && best.get(key) <= c) return;
      best.set(key, c); from.set(key, x + ',' + y + ',' + d); (buckets[c] = buckets[c] || []).push([nx, ny, nd]);
    });
  }
  return null;
}
// a turn of the belts (from tick): downstream first, so what's ahead has moved on before what's behind it moves
function beltsStep(f) {
  if (!f.belts || !f.belts.length || f.powerOff > 0) return;   // (the power's out: the belts stand still, and you can walk back along one)
  f.beltPhase = (f.beltPhase || 0) + 1;
  for (const b of f.belts) {
    const c = b.cells, last = c.length - 1;
    for (let i = last; i >= 0; i--) {
      const [x, y] = c[i], you = !S.inDuct && S.x === x && S.y === y;
      if (at(f, x, y) === 'x') {
        const letter = crateLetter(f, x, y);
        set(f, x, y, 'b'); if (f.crates) f.crates.delete(x + ',' + y);
        if (i + 1 >= last) { b.crushT = performance.now(); continue; }   // (onto the press: crushed)
        set(f, c[i + 1][0], c[i + 1][1], 'x'); (f.crates = f.crates || new Map()).set(c[i + 1][0] + ',' + c[i + 1][1], letter);
      } else if (you) {
        if (i >= last - 1) { shoveOff(f, b, c[last]); continue; }        // (onto the press, or on it: shoved off)
        S.slide = { x: S.x, y: S.y, t: performance.now() }; S.x = c[i + 1][0]; S.y = c[i + 1][1]; tally('beltCells');   // (PEOPLE MOVER)
      }
    }
    // a new crate at the start, now and then, with room behind it
    const [sx, sy] = c[0];
    if (at(f, sx, sy) === 'b' && at(f, c[1][0], c[1][1]) === 'b' && !(S.x === sx && S.y === sy) && f.beltR() < 0.3) putCrate(f, sx, sy, f.beltR);
  }
}
// the press shoves you off the belt: to a free cell beside its last stretch, else back along the belt
function shoveOff(f, b, [px, py]) {
  const [qx, qy] = b.cells[b.cells.length - 2] || [px - 1, py], side = qx === px ? [[1, 0], [-1, 0]] : [[0, -1], [0, 1]];
  const opts = side.map(([i, j]) => [px + i, py + j]).filter(([x, y]) => T[at(f, x, y)].walk && at(f, x, y) !== 'b' && !(f.beltAt && f.beltAt.has(x + ',' + y)));
  const [nx, ny] = opts.length ? opts[Math.floor(f.beltR() * opts.length)] : b.cells[Math.max(0, b.cells.length - 3)];
  S.slide = { x: S.x, y: S.y, t: performance.now() }; S.x = nx; S.y = ny;
  b.crushT = performance.now(); flashT = performance.now();
  say('the PRESS shoves you off the belt.', C.money);
}
// a room's floor all joined up (a thing just put in it didn't cut part of it off)
function roomJoined(f, o) {
  const free = o.cells.filter(([x, y]) => T[at(f, x, y)].walk); if (!free.length) return true;
  const seen = new Set([free[0] + '']), q = [free[0]];
  while (q.length) { const [x, y] = q.pop(); for (const [i, j] of D4) { const k = [x + i, y + j] + ''; if (!seen.has(k) && o.set.has((x + i) + ',' + (y + j)) && T[at(f, x + i, y + j)].walk) { seen.add(k); q.push([x + i, y + j]); } } }
  return free.every(c => seen.has(c + ''));
}
// PLANTS in the corners of some plain rooms (you step into one and hide, as in an atrium's beds: Greg, 2026-11-24), a STATUE
// in the middle of some hubs (a lobby)
function decor(f, rooms, r, B = { plants: 0.18, statue: 0.5 }) {
  for (const o of rooms) {
    if (o.type || o.role === 'closet') continue;
    // racks along a wall (B.racksIn: a data center): 2 to 4 in a row, a cell in from a corner, never in front of a door,
    // each one only if the room stays joined up
    if (B.racksIn && o.role !== 'start' && r() < B.racksIn) {
      const sides = shuffled([[0, -1], [0, 1], [1, 0], [-1, 0]], r);
      for (const [dx, dy] of sides) {
        // the floor cells along that wall (a wall the other side of them), in order along it
        const run = o.cells.filter(([x, y]) => at(f, x, y) === '.' && !o.set.has((x + dx) + ',' + (y + dy)) && !D4.some(([i, j]) => at(f, x + i, y + j) === '+'))
          .sort((a, b) => dx ? a[1] - b[1] : a[0] - b[0]);
        if (run.length < 4) continue;
        const n = 2 + Math.floor(r() * 3), s0 = 1 + Math.floor(r() * Math.max(1, run.length - n - 1));
        for (const [x, y] of run.slice(s0, s0 + n)) { set(f, x, y, 'r'); if (!roomJoined(f, o)) set(f, x, y, '.'); }
        break;
      }
    }
    if (r() < B.plants) {   // (0.35 put plants on 88% of floors: too many; the building's odds now)
      const corners = shuffled(o.cells.filter(([x, y]) => at(f, x, y) === '.' && (!o.set.has((x - 1) + ',' + y) || !o.set.has((x + 1) + ',' + y)) && (!o.set.has(x + ',' + (y - 1)) || !o.set.has(x + ',' + (y + 1)))
        && !D4.some(([i, j]) => at(f, x + i, y + j) === '+')), r).slice(0, 1 + Math.floor(r() * 2));
      for (const [x, y] of corners) { set(f, x, y, 'g'); if (!roomJoined(f, o)) set(f, x, y, '.'); }
    }
    if (o.role === 'hub' && o.w >= 9 && o.h >= 6 && r() < B.statue) {
      const { x, y } = o.mid;
      let clear = true; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (!o.set.has((x + i) + ',' + (y + j)) || at(f, x + i, y + j) !== '.') clear = false;
      if (clear) { set(f, x, y, 'u'); if (!roomJoined(f, o)) set(f, x, y, '.'); }
    }
  }
}
// LIGHT, by room: the busy rooms are lit (a server farm, the vault, a lab, the cubicles, a factory, a warehouse, an
// atrium), a restroom half the time, a plain room by the building's odds; halls and closets dark. f.lit: the lit
// rooms' floor and the walls round it.
const LIT_TYPES = { servers: 1, vault: 1, lab: 1, cubicles: 1, factory: 1, warehouse: 1, atrium: 1, restroom: 0.5, breakroom: 1, ceo: 1 };
function lightRooms(f, rooms, r, p = 0.5, dark = false) {   // (dark: a building's typed rooms go by its odds too: THE DATA MINE)
  f.lit = new Set();
  for (const o of rooms) {
    if (o.role === 'closet') continue;
    o.lit = r() < (o.type && !dark ? (LIT_TYPES[o.type] ?? p) : p) || o.role === 'start';   // (the room you come in by: always lit, to get your bearings)
    if (o.lit) for (const [x, y] of o.cells) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) f.lit.add((x + i) + ',' + (y + j));
  }
}
// ---------- STATIONS (Greg, 2026-11-24) ----------
// A TERMINAL (T), a LOOT CACHE (L), a RE-UP (R), a BAG SWAP (B): solid things you USE from beside them; a popup of
// choices, pick one, and it's spent. Every floor gets a terminal at least (B.st: a building's counts). A closet is the
// spot they like (a cache, a re-up or a bag most of all); else a room's floor against its wall, never by a door, never
// shutting part of the room off. f.stations: cell -> { kind, used }.
// a spot in a room's wall for a thing set in it (a TERMINAL, a JUNCTION BOX): a cell of the wall in a straight run,
// the room's floor in front, nothing you could stand on behind it (you use it from the one room), no door, way out
// or station beside it. (placeStations' terminals, batch K's junction boxes)
function wallSpots(f, o) {
  const opts = [];
  for (const [cx, cy] of o.cells) for (const [dx, dy] of D4) {
    const x = cx + dx, y = cy + dy, px = dy ? 1 : 0, py = dx ? 1 : 0;
    if (at(f, cx, cy) !== '.' || at(f, x, y) !== '#' || at(f, x + px, y + py) !== '#' || at(f, x - px, y - py) !== '#') continue;
    if (T[at(f, x + dx, y + dy)].walk || f.halls.has((x + dx) + ',' + (y + dy))) continue;
    if (D4.some(([i, j]) => '+EFTLRBQVCNJO'.includes(at(f, x + i, y + j)) || '+EF'.includes(at(f, x + px * 2 * i, y + py * 2 * i)))) continue;
    opts.push([x, y]);
  }
  return opts;
}
function placeStations(f, rooms, r, st = { T: [1, 1], L: 0.3, R: 0.3, B: 0.3 }) {
  f.stations = f.stations || new Map();   // (a set-piece room may have put its own in already)
  const kinds = [];
  for (let k = 0, n = st.T[0] + Math.floor(r() * (st.T[1] - st.T[0] + 1)); k < n; k++) kinds.push('T');
  // (BAG SWAP dropped, Greg 2026-11-25: where one would go, a RE-UP, so the floors keep their draws)
  for (const k of ['L', 'L2', 'L3', 'R', 'B']) if (st[k] && r() < st[k]) kinds.push(k === 'L2' || k === 'L3' ? 'L' : k === 'B' ? 'R' : k);
  if (r() < (st.Q ?? CHIP_CHANCE)) kinds.push('Q');   // (a CHIP RACK: any building, CHIP_CHANCE a floor)
  // (a closet of 2 cells or more: in a closet of 1, the station would fill it, and its door would open onto it)
  const closets = shuffled(rooms.filter(o => o.type === 'closet' && o.cells.length >= 2), r), plain = rooms.filter(o => o.role !== 'closet');
  for (const kind of kinds) {
    let placed = false;
    // a TERMINAL is set in a wall (Greg, 2026-11-24: not free standing): a cell of a room's wall in a straight run (wall
    // either side of it along the wall), the room's floor in front of it, nothing you could stand on behind it (so you
    // use it from the one room), and no door, way out or other station beside it
    if (kind === 'T') {
      for (let t = 0; t < 40 && !placed; t++) {
        const o = plain[Math.floor(r() * plain.length)], opts = wallSpots(f, o);
        if (!opts.length) continue;
        const [x, y] = opts[Math.floor(r() * opts.length)];
        set(f, x, y, 'T'); f.stations.set(x + ',' + y, { kind, used: false }); placed = true;
      }
      if (placed) continue;
    }
    // a closet first (a terminal less often: they're for the rooms)
    if (closets.length && r() < (kind === 'T' ? 0.25 : 0.7)) {
      const o = closets.shift(), cell = o.cells.find(([x, y]) => at(f, x, y) === '.' && !(o.doors[0] && Math.abs(o.doors[0].x - x) + Math.abs(o.doors[0].y - y) === 1 && o.cells.length > 1));
      if (cell) { set(f, cell[0], cell[1], kind); f.stations.set(cell + '', { kind, used: false }); placed = true; }
    }
    for (let t = 0; t < 40 && !placed; t++) {
      const o = plain[Math.floor(r() * plain.length)];
      const opts = o.cells.filter(([x, y]) => at(f, x, y) === '.' && D4.some(([i, j]) => at(f, x + i, y + j) === '#') && !D4.some(([i, j]) => '+<>EFKvTLRBQVCNJOZ7|'.includes(at(f, x + i, y + j)) || (f.beltAt && f.beltAt.has((x + i) + ',' + (y + j)))));
      if (!opts.length) continue;
      const [x, y] = opts[Math.floor(r() * opts.length)];
      set(f, x, y, kind);
      if (!roomJoined(f, o)) { set(f, x, y, '.'); continue; }
      f.stations.set(x + ',' + y, { kind, used: false }); placed = true;
    }
  }
}
// what each does: its popup's title, a line, and its choices (each: a label, and what happens). Choosing spends it.
const crLeft = () => (S.loot || []).reduce((t, [, v]) => t + v, 0);   // (what your finds are worth: it counts if you get out)
const LOOT_FINDS = [['A CREDSTICK', 40], ['PAYROLL DATA', 60], ['A KEYCARD DUMP', 30], ['SOURCE CODE', 70], ['PASSWORDS', 35], ['A PROTOTYPE', 80], ['CUSTOMER LISTS', 45], ['A SERVER KEY', 55]];
// ---------- gear, passives and loadouts: in the game's shapes, so they port over (Greg, 2026-11-24) ----------
// SNK_ITEMS: data/mods.js ITEMS's shape (key, name, rarity, desc, tip; codex later), plus the item's numbers on its
// entry (stack: how many a loadout slot gives). What each does: GEAR_USE[key], below. Names: 7 characters at most here (the tray's buttons); the game's
// limit is 15. Rarities are first guesses.
// LVL 2 (batch I4; per tree, Greg 2026-11-27): a tool uses its lv2 numbers once its own tree's LVL 2 is unlocked (a
// row 3 buy in that tree: S.lvl2[tree key], from lvl2Now). FLARE, NOISE and MED KIT are no tree's: your first LVL 2,
// in any tree, levels them (S.lvl2.basic). lv(it, k): the number to use. (Depends on: SKILL_TREES' tools lists.)
// THE FLARE DYING (Greg, 2026-11-26): its last turns, the light closes in on you: a share of the floor's reach from
// where you are (its farthest corner, rows counting double as everywhere). [3 turns left, 2, 1]. The ORACLE's SHOW ME
// doesn't fade (S.flareFade: a FLARE's).
const FLARE_FADE = [0.85, 0.7, 0.4];
function flareAt(x, y) {
  if (!(S.flare > 0)) return false;
  if (!S.flareFade || S.flare > FLARE_FADE.length) return true;
  const reach = Math.max(...[[0, 0], [MW - 1, 0], [0, MH - 1], [MW - 1, MH - 1]].map(([cx, cy]) => Math.hypot(cx - S.x, (cy - S.y) * 2)));
  return Math.hypot(x - S.x, (y - S.y) * 2) <= reach * FLARE_FADE[FLARE_FADE.length - S.flare];
}
// How a tool reads (Greg, 2026-11-27): at LVL 2 its name gets a + (MED KIT+), its tip its LVL 2 numbers, and its text
// a LVL 2 line (its lv2.more; shown before you have it too, so a loadout shows what's coming). By the tree as it is
// now (lvl2Now): the run's S.lvl2 is the same, taken at its start. The tray's box is 7 wide: it says LV2 under it.
const atLv2 = it => !!(it.lv2 && lvl2Now()[toolTree(it.key)]);
const itemName = it => it.name + (atLv2(it) ? '+' : '');
const itemTip = it => (atLv2(it) && it.lv2.tip) || it.tip;
const itemDesc = it => it.desc + (it.lv2 && it.lv2.more ? (atLv2(it) ? ' LVL 2 (yours): ' : ' LVL 2: ') + it.lv2.more : '');
const lv = (it, k) => S && S.lvl2 && S.lvl2[toolTree(it.key)] && it.lv2 && it.lv2[k] != null ? it.lv2[k] : it[k];
const SNK_ITEMS = {
  flare:   { key: 'flare', name: 'FLARE', rarity: 'common', desc: 'light the whole floor: for 7 turns you see everything on it.', tip: 'the floor, 7 turns', stack: 2, turns: 7, lv2: { turns: 11, more: 'lasts 11 turns, not 7.', tip: 'the floor, 11 turns' } },
  uniform: { key: 'uniform', name: 'UNIFORM', rarity: 'rare', desc: 'patrols take you for staff for 15 turns: they walk on by unless they\'re right next to you. any chase stops.', tip: 'patrols pass you by', stack: 2, turns: 15, lv2: { turns: 25, more: 'lasts 25 turns, not 15.' } },
  smoke:   { key: 'smoke', name: 'SMOKE', rarity: 'common', desc: 'a 3x3 cloud round you for 6 turns. nothing sees through it: not CAMs, not patrols, not you.', tip: 'a 3x3 cloud, 6 turns', stack: 2, turns: 6, size: 1, lv2: { size: 2, more: 'a 5x5 cloud, not 3x3.', tip: 'a 5x5 cloud, 6 turns' } },
  jammer:  { key: 'jammer', name: 'JAMMER', rarity: 'rare', desc: 'the nearest CAM you can see (within 14) goes dead for 10 turns.', tip: 'a CAM dead 10 turns', stack: 3, turns: 10, range: 14, lv2: { turns: 20, more: 'dead 20 turns, not 10.', tip: 'a CAM dead 20 turns' } },
  darts:   { key: 'darts', name: 'DARTS', rarity: 'rare', desc: 'a dart gun: the nearest patrol you can see (within 10) drops, out for 15 turns. quiet.', tip: 'a PATROL out 15', stack: 3, ko: 15, range: 10, lv2: { ko: 25, more: 'out 25 turns, not 15.', tip: 'a PATROL out 25' } },
  medkit:  { key: 'medkit', name: 'MED KIT', rarity: 'common', desc: 'patch yourself up: +1 INT. works in a duct.', tip: '+1 INT', stack: 1, int: 1, duct: true, lv2: { int: 2, more: '+2 INT, not 1.', tip: '+2 INT' } },
  noise:   { key: 'noise', name: 'NOISE', rarity: 'common', desc: 'throw it up to 6 cells, the way you pick (a wall stops it). patrols within 14 of where it lands go to look.', tip: 'throw: patrols look', stack: 3, range: 6, heard: 14, lv2: { range: 10, more: 'throws 10 cells, not 6.' } },
  blinder: { key: 'blinder', name: 'BLINDER', rarity: 'rare', desc: 'blind the nearest patrol or guard you can see (through a friendly CAM too) for 10 turns. blind, it sees nothing and stumbles about now and then; take it down from any side. not CAMs or the SCANNER.', tip: 'blind one, 10 turns', stack: 2, turns: 10, lv2: { turns: 15, more: 'blind 15 turns, not 10.', tip: 'blind one, 15 turns' } },
  flea:    { key: 'flea', name: 'FLEA', rarity: 'rare', desc: 'a tiny CAM bot. let it go and it scouts ahead the way you were going, 3 cells a turn, under doors, turning at random now and then. nothing sees it. it stops to watch when it finds a patrol, guard or CAM. you see what it sees. 40 turns of battery.', lv2: { disarm: true, more: 'it disarms the PRESSURE TILEs it finds.' }, tip: 'a scout bot, 40 turns', stack: 2, speed: 3, turns: 40, sight: 8 },
  cloak:   { key: 'cloak', name: 'CLOAK', rarity: 'epic', desc: 'nothing sees you for 5 turns: not CAMs, not patrols. a takedown or using a station breaks it. a patrol can still walk into you.', tip: 'unseen, 5 turns', stack: 1, turns: 5, lv2: { turns: 8, more: 'unseen 8 turns, not 5.', tip: 'unseen, 8 turns' } },
  // (no kit has CHARGE: Greg, 2026-11-24, no blowing things up till objects break properly. CUSTOM can take it once
  // TOUGH's row 1 is bought: Greg, 2026-11-27)
  // (CHARGE was FRAG, batch I2: FRAG is the main game's. The key stays.)
  frag:    { key: 'frag', name: 'CHARGE', rarity: 'common', desc: 'blows the 3x3 round you: walls, CAMs, patrols. LOUD: every patrol comes.', tip: 'blows the 3x3. loud', stack: 2, loud: true, lv2: { mine: true, more: 'ACTIONS: LAY A MINE: it blows when a patrol comes near.' } },
  // (batch I1: the new tools; names 7 at most, the tray's)
  holo:    { key: 'holo', name: 'HOLO', rarity: 'rare', desc: 'a HOLO DECOY: throw it up to 6 cells, the way you pick. a copy of you, 10 turns. it makes a noise: patrols within 14 go to look. the first one to see it raises the ALERT.', tip: 'a fake you, 10 turns', stack: 2, range: 6, heard: 14, turns: 10, lv2: { turns: 16, more: 'the copy lasts 16 turns, not 10.', tip: 'a fake you, 16 turns' } },
  bug:     { key: 'bug', name: 'BUG', rarity: 'rare', desc: 'stick it where you stand: a little CAM that sees all round it, live, from then on. what it sees counts as seen.', tip: 'a CAM of your own', stack: 2, sight: 8, lv2: { sight: 12, more: 'it sees 12 round it, not 8.' } },
  snare:   { key: 'snare', name: 'SNARE', rarity: 'rare', desc: 'lay it where you stand. the first patrol to step in springs it: for 6 turns, anything that walks in is stuck till it lets go.', tip: 'a trap, 6 turns', stack: 2, turns: 6, lv2: { turns: 10, more: 'it holds them 10 turns, not 6.', tip: 'a trap, 10 turns' } },
  emp:     { key: 'emp', name: 'EMP', rarity: 'epic', desc: 'every CAM and the SCANNER within 6 go dead for 12 turns; patrols within 6 are stunned 2.', tip: 'machines dead 12', stack: 1, range: 6, turns: 12, stun: 2, lv2: { range: 10, more: 'reaches 10, not 6.' } },
  adren:   { key: 'adren', name: 'ADRENAL', rarity: 'rare', desc: 'ADRENALINE: for 5 turns, every second step is free.', tip: 'fast, 5 turns', stack: 2, turns: 5, duct: true, lv2: { turns: 8, more: 'lasts 8 turns, not 5.', tip: 'fast, 8 turns' } },
  grapple: { key: 'grapple', name: 'GRAPPLE', rarity: 'rare', desc: 'zip up to 6 cells in a straight line, the way you pick, as far as it\'s clear. a turn.', tip: 'zip 6 cells', stack: 2, range: 6, lv2: { chute: true, roof: true, more: 'up the chute from THE TRASH, and off the edge of THE ROOF: out.' } },
  rope:    { key: 'rope', name: 'ROPE', rarity: 'rare', desc: 'a hole in the floor and a rope: down to the floor below, the nearest clear spot under you. not on the bottom floor.', tip: 'down a floor', stack: 1, lv2: { climb: true, roof: true, more: 'climb back up it (ACTIONS), and off the edge of THE ROOF: out.' } },
  drill:   { key: 'drill', name: 'DRILL', rarity: 'rare', desc: 'drill through the wall the way you pick, up to 5 cells, out into the room or hall past it. noisy: patrols within 8 come to look.', tip: 'through 5 of wall', stack: 2, range: 5, heard: 8, lv2: { range: 8, more: 'through 8 cells of wall, not 5.', tip: 'through 8 of wall' } },
  lag:     { key: 'lag', name: 'LAG', rarity: 'epic', desc: 'LAG SPIKE: for 6 turns, everything else on the floor moves every other turn.', tip: 'they move half, 6', stack: 1, turns: 6, lv2: { turns: 10, more: 'lasts 10 turns, not 6.', tip: 'they move half, 10' } },
  // (Greg, 2026-11-26: a box of your own, where you need it; a found one can't leave its room through a door)
  box:     { key: 'box', name: 'BOX', rarity: 'common', desc: 'fold out a CARDBOARD BOX where you stand (plain floor). in it, standing still: full cover, as a plant. it stays when you step out; with BOX WALK it comes along.', tip: 'a box, where you stand', stack: 2, lv2: { pickup: true, more: 'ACTIONS: PICK UP BOX, in any box.' } },
};
// SNK_CHIPS: data/chips.js's shape, one line each: [name, group, rarity, power, what it does, face (top, bottom),
// tip, its numbers]. Two groups: 'snkp' a PASSIVE, 'snkk' a LOADOUT (a KIT, as the game's KNIGHT and CARE PACKAGE:
// numbers.kit, with its passive and gear on the line, where the game's kits keep theirs in engine/deck.js). Power and
// faces are first guesses. Where each passive works (search for its key): pass('NP1') LOOP, tick; NP2 ROOT,
// chooseStation; NP3 HANDS I, act; NP4 SPRINTER, act; NP5 HIDDEN (was LOW PROFILE), tick (seenRange); NP6 NIGHT EYES, look
// (youDark); NP7 TURNCOAT, act; NP8 KNEE PADS, act; NP9 PAGER, draw (was EARS); NPA DODGE, dodged(); NPB COOL HEAD, setPassives;
// NPC TAGGED, tagUnit, look and draw; NPD REMOTE, draw (the info card's HACK); NPE SABOTEUR, actions and act (wreck);
// NPF ROOTKIT, stationMenu; NPG LONG ARM, draw (the info card's GRAB).
const SNK_CHIPS = {
  NP1: ['LOOP', 'snkp', 'rare', 1, 'CAMs are slow to place you: a CAM needs 3 turns on you for a good look, not 2.', ['[~]', 'LOP'], 'CAMs need 3 turns.', { looks: 3 }],
  NP2: ['ROOT', 'snkp', 'rare', 1, 'root access: each TERMINAL gives you 2 picks, not 1. and the BREAK ROOM\'s machines work for you, free: VENDING and COFFEE, once each. and a belt by you runs backwards when you say.', ['[>]', 'RT_'], '2 picks a terminal.', { picks: 2 }],
  NP3: ['HANDS I', 'snkp', 'rare', 1, 'your takedowns last 60 turns, not 30.', ['[#]', 'HVY'], 'takedowns: 60 turns.', { ko: 60 }],
  NP4: ['SPRINTER', 'snkp', 'rare', 1, 'every second step in a row is free: nothing else moves. anything but a step costs a full turn, as ever.', ['[»]', 'SPR'], 'every 2nd step free.', { free: 2 }],
  // (the rest: Greg's ideas, 2026-11-24)
  NP5: ['HIDDEN', 'snkp', 'rare', 1, 'harder to spot: CAMs and patrols only see you at 60% of their range.', ['[_]', 'HID'], 'seen at 60% range.', { seen: 0.6 }],
  NP6: ['NIGHT EYES', 'snkp', 'rare', 1, 'you see far in the dark: 11, from the moment you step into it.', ['[o]', 'NGT'], 'see farther in the dark.', { range: 11 }],
  NP7: ['TURNCOAT', 'snkp', 'rare', 1, 'every patrol you take down by hand gives you its UNIFORM (+1).', ['[P]', 'TRN'], 'takedowns: +1 UNIFORM.', { uniform: 1 }],
  NP8: ['KNEE PADS', 'snkp', 'common', 1, 'a step in a duct costs 1 turn, not 2.', ['[=]', 'KNE'], 'ducts: 1 turn a step.', { duct: 1 }],
  NP9: ['PAGER', 'snkp', 'rare', 1, 'it beeps when someone shows up: a unit that comes onto your floor, or wakes up, shows in its colors for a turn, wherever it is. then it greys out where it was.', ['[)]', 'PGR'], 'see who comes in, or wakes.', { ghost: 30 }],
  NPA: ['DODGE', 'snkp', 'rare', 1, 'half the time a patrol\'s grab or the SCANNER\'s beam misses you (a missed grab: the patrol stumbles a turn).', ['[~]', 'DDG'], '50%: a catch misses.', { chance: 0.5 }],
  NPB: ['COOL HEAD', 'snkp', 'rare', 1, 'the ALERT meter holds 5, not 3, before the alarm trips.', ['[■]', 'CLH'], 'ALERT meter 5.', { meter: 5 }],
  NPC: ['TAGGED', 'snkp', 'rare', 1, 'tap a patrol, guard or drone you can see, then TAG: you see where it is from then on, through walls, and the way it faces. no limit. every one you knock out is tagged by itself. CAMs you\'ve seen stay marked.', ['[¢]', 'TAG'], 'tag units: see them live.', {}],
  NPD: ['REMOTE', 'snkp', 'epic', 2, 'hack any TERMINAL you\'ve seen, from anywhere on the floor: tap it, then HACK.', ['[T]', 'RMT'], 'hack seen terminals.', {}],
  NPE: ['SABOTEUR', 'snkp', 'rare', 1, 'wreck a CAM or the SCANNER for good: step into it, or WRECK it from beside it (ACTIONS). a PRESSURE TILE you\'ve found too, from beside it.', ['[x]', 'SAB'], 'wreck CAMs, SCANNER, tiles.', {}],
  NPF: ['ROOTKIT', 'snkp', 'rare', 1, 'every TERMINAL offers every command you own, not one a pack, and its BONUS. (goes well with ROOT: 2 picks.)', ['[#]', 'RKT'], 'terminals: all yours.', {}],
  NPG: ['LONG ARM', 'snkp', 'epic', 2, 'take loot you can see from any distance (through a friendly CAM too): a LOOT CACHE, or the payload itself. tap it, then GRAB. tap a wall you can see: KNOCK on it. with SABOTEUR: tap a CAM, the SCANNER or a found tile, then WRECK.', ['[$]', 'LNG'], 'grab loot you can see.', {}],
  // (unseen: Greg, 2026-11-24. Where they work: spotted(); FADE's clock, tick; STILL's wait, act)
  NPH: ['FADE', 'snkp', 'epic', 2, 'the moment a CAM or a patrol would see you, you fade instead: nothing sees you for 10 turns. then it takes 75 turns to charge again.', ['[ ]', 'FAD'], 'seen: you fade, 10 turns.', { turns: 10, recharge: 75 }],
  NPI: ['STILL', 'snkp', 'rare', 1, 'wait 3 turns in a row, anywhere, and nothing sees you till you move.', ['[.]', 'STL'], 'wait 3: unseen.', { wait: 3 }],
  NPJ: ['SHADOW', 'snkp', 'rare', 1, 'in the dark, nothing sees you unless it\'s right next to you. and the lights die where you go: step into a lit room and it\'s dark for 6 turns.', ['[%]', 'SHD'], 'lit rooms go dark; seen up close.', { out: 6 }],
  NPK: ['GLITCH', 'snkp', 'rare', 1, 'CAMs never see you, and PRESSURE TILES don\'t feel you. patrols still do.', ['[/]', 'GLT'], 'CAMs and tiles miss you.', {}],
  // (Greg, meat notes 2026-11-25: batch B)
  NPL: ['MAGPIE', 'snkp', 'rare', 1, 'every LOOT CACHE on a floor shows the moment you get there, and stays lit out of sight. a HONEYPOT doesn\'t show: it\'s no cache.', ['[L]', 'MGP'], 'see every loot cache.', {}],
  NPM: ['ECHO', 'snkp', 'rare', 1, 'the whole floor, as an echo: its shape in scrambled characters, walls and floors, not what\'s in them. in a duct too. and patrols within 5 cells show through walls, dimmed.', ['[?]', 'ECH'], 'the floor\'s shape; near patrols.', { range: 5 }],
  // (batch E: the splits. HEAD START was SPRINTER's longer ALARM; HEAVY HANDS II was HEAVY HANDS's front)
  NPN: ['QUICK', 'snkp', 'rare', 1, 'the way-out ALARM runs 50% longer before SECURITY comes.', ['[+]', 'HED'], 'ALARM +50%.', { alarm: 1.5 }],
  NPO: ['HANDS II', 'snkp', 'rare', 1, 'take one down from the front too, if it hasn\'t seen you: no scuffle, no INT.', ['[#]', 'HH2'], 'takedowns from the front.', {}],
  // (batch G: new things to do)
  NPP: ['LOUD KNOCK', 'snkp', 'rare', 1, 'your KNOCK carries: patrols within 14 come to look, not 8 (as far as a NOISE).', ['[!]', 'KNK'], 'KNOCK: carries far.', { range: 14 }],
  NPQ: ['BOX WALK', 'snkp', 'rare', 1, 'walk in a CARDBOARD BOX: it comes with you. standing still you\'re a box; seen moving, you\'re seen.', ['[□]', 'BOX'], 'carry the box.', {}],
  NPR: ['DEADBOLT', 'snkp', 'rare', 1, 'a door you close is bolted: anything after you takes 5 turns to get through it.', ['[‡]', 'DBT'], 'closed doors: 5 turns.', { turns: 5 }],
  NPS: ['KEYHOLE', 'snkp', 'rare', 1, 'PEEK at a closed door: you see the room behind it.', ['[o]', 'KEY'], 'PEEK through doors.', {}],
  NPT: ['LOCKPICK', 'snkp', 'rare', 1, 'open a locked door, or a CAPTCHA DOOR: 3 turns beside it (ACTIONS).', ['[/]', 'LCK'], 'pick locks: 3 turns.', { turns: 3 }],
  // (batch H: the new skills and augments)
  NPU: ['TOUGH', 'snkp', 'rare', 1, '+1 INT: you go in with 5, not 4.', ['[+]', 'TUF'], 'INT 5.', { int: 1 }],
  NPV: ['DUCT RAT', 'snkp', 'rare', 1, 'the ducts within 5 of you show, found or not, and you can drop into one from anywhere over it (ACTIONS). out only at a vent.', ['[▫]', 'RAT'], 'see ducts; drop in anywhere.', { range: 5 }],
  NPW: ['LOADING', 'snkp', 'epic', 2, 'as you come onto a floor, the whole of it wipes in for a moment, then it\'s gone. remember what you saw. and a stairs you\'ve seen is a live camera: its room stays in view.', ['[▒]', 'LDS'], 'a floor flashes in; stairs seen, on camera.', { ms: 1600 }],
  NPX: ['WIRETAP', 'snkp', 'epic', 2, 'every patrol within 9 cells shows through walls, live.', ['[)]', 'WIR'], 'patrols within 9, live.', { range: 9 }],
  NPY: ['BOUNCER', 'snkp', 'epic', 2, 'a patrol that walks into you goes down instead: no INT lost, and it\'s out as a takedown.', ['[#]', 'BNC'], 'walked into: it drops.', {}],
  NPZ: ['SPAM', 'snkp', 'epic', 2, 'ACTIONS: 6 fake you\'s pop up round the floor for 8 turns. anything that sees one goes after it. they don\'t raise the ALERT. then 40 turns to charge again.', ['[@]', 'SPM'], 'fake @s; 40 to charge.', { decoys: 6, turns: 8, recharge: 40 }],
  NP0: ['SOCK PUPPET', 'snkp', 'legendary', 3, 'swap places with the last patrol or guard you knocked out, on any floor, even once it\'s up again (ACTIONS). as often as you like: each swap costs a takedown. it lands where you were: out cold, or dazed 3 turns.', ['[&]', 'SOK'], 'swap with your last KO.', {}],
  // (batch J: DECOY LOOT, the one the tree needed)
  NQ1: ['DECOY LOOT', 'snkp', 'rare', 1, 'take the payload and the ALARM waits: 8 more turns before SECURITY.', ['[$]', 'DCY'], 'ALARM: +8 turns.', { wait: 8 }],
  // (batch J: a kit is a taste of one tree: 1 augment, skills it lends you, tools. passive: what the training's kit
  // gives, and the old one-passive kits; aug and lend are the tree's)
  NK1: ['GHOST', 'snkk', 'rare', 2, 'a KIT from HIDDEN: SHADOW, and it lends you HIDDEN and LOOP. 2 UNIFORMs, 2 SMOKEs.', ['[@]', 'GST'], 'SHADOW. UNIFORM x2, SMOKE x2.', { kit: 1, passive: 'NP1', aug: 'NPJ', lend: ['NP1', 'NP5'], gear: { uniform: 2, smoke: 2 } }],
  NK2: ['HACKER', 'snkk', 'rare', 2, 'a KIT from HACK: GLITCH, and it lends you ROOT and HACK. 3 JAMMERs, 2 FLAREs.', ['[@]', 'HKR'], 'GLITCH. JAMMER x3, FLARE x2.', { kit: 1, passive: 'NP2', aug: 'NPK', lend: ['NP2', 'pk:sec'], gear: { jammer: 3, flare: 2 } }],
  NK3: ['BRUTE', 'snkk', 'rare', 2, 'a KIT from TOUGH: TURNCOAT, and it lends you HANDS I and II. 3 DARTS, a MED KIT.', ['[@]', 'BRT'], 'TURNCOAT. DARTS x3, MED KIT.', { kit: 1, passive: 'NP3', aug: 'NP7', lend: ['NP3', 'NPO'], gear: { darts: 3, medkit: 1 } }],
  NK4: ['RUNNER', 'snkk', 'rare', 2, 'a KIT from QUICK: SPRINTER, and it lends you QUICK and KNEE PADS. 3 NOISEs, 2 FLAREs.', ['[@]', 'RNR'], 'SPRINTER. NOISE x3, FLARE x2.', { kit: 1, passive: 'NP4', aug: 'NP4', lend: ['NPN', 'NP8'], gear: { noise: 3, flare: 2 } }],
  NK5: ['SPOTTER', 'snkk', 'rare', 2, 'a KIT from ECHO: TAGGED, and it lends you ECHO and PAGER. 2 FLEAs, 2 FLAREs.', ['[@]', 'SPT'], 'TAGGED. FLEA x2, FLARE x2.', { kit: 1, passive: 'NPM', aug: 'NPC', lend: ['NPM', 'NP9'], gear: { flea: 2, flare: 2 } }],
};
const KITS = Object.keys(SNK_CHIPS).filter(k => SNK_CHIPS[k][1] === 'snkk');
const PASSIVES = Object.keys(SNK_CHIPS).filter(k => SNK_CHIPS[k][1] === 'snkp');
// a passive's numbers, if it's one you have (null if not): if (pass('NP3')) ... pass('NP3').ko
const pass = k => S.passives.includes(k) ? SNK_CHIPS[k][7] : null;
const gearList = g => Object.entries(g).map(([k, n]) => itemName(SNK_ITEMS[k]) + ' x' + n).join(', ');
// You carry 2 kinds of gear at most (Greg, 2026-11-24): a RE-UP or VENDING only tops up what you have, and TURNCOAT's
// UNIFORM only comes if you have room. (A CUSTOM loadout's 2 slots, or a preset's 2 kinds: the same 2.)
const GEAR_SLOTS = 2;
// CHIP RACKS (Greg, 2026-11-24): you start with your loadout's passives and can find more on the floors. The chance a
// floor gets one (a building's st.Q can change it).
const CHIP_CHANCE = 0.5;
// what the passives set up front: COOL HEAD's longer ALERT meter
function setPassives() { S.heatMax = pass('NPB') ? pass('NPB').meter : HEAT_MAX; S.heat = Math.min(S.heat || 0, S.heatMax - 1);
  // TOUGH (batch H1): the INT max; gaining it (a CHIP RACK) gives you the point too
  const m = MAX_INT + (pass('NPU') ? pass('NPU').int : 0); if (S.intMax == null) S.intMax = MAX_INT; if (m > S.intMax) S.int += m - S.intMax; S.intMax = m; S.int = Math.min(S.int, m); }
// how far you see in the dark: NIGHT EYES, its full range at once (Greg, 2026-11-25: no waiting for your eyes to
// adjust; it was 7, 9, 11 every 3 turns. S.darkT, turns in the dark, is still counted in tick, for now unused)
const youDark = () => { const n = pass('NP6'); return n ? n.range : DARK_SEE_YOU; };
// how far a watcher sees YOU: HIDDEN (was LOW PROFILE) cuts it
const seenRange = r => r * (pass('NP5') ? pass('NP5').seen : 1);
// UNSEEN (Greg, 2026-11-24): a watcher (a CAM, w.kind 'cam'; a patrol, guard or drone, 'pat') has you in its view:
// does it see you? Not in a CLOAK or a FADE; not a CAM with GLITCH; not in the dark after a STILL wait; not in the
// dark from more than a step off with SHADOW. Else FADE, if it's charged, goes off instead (FADE's numbers). Contact
// still counts: a patrol walking into you, the SCANNER's beam.
function spotted(f, w, kind) {
  const dark = !litAt(f, S.x, S.y);
  if (S.cloak > 0 || S.fade > 0) return false;
  if (kind === 'cam' && pass('NPK')) return false;
  if (pass('NPI') && (S.still || 0) >= pass('NPI').wait) return false;   // (STILL: anywhere, batch E3; was the dark only)
  if (pass('NPJ') && dark && Math.max(Math.abs(w.x - S.x), Math.abs(w.y - S.y)) > 1) return false;
  if (pass('NPH') && !(S.fadeCd > 0)) { S.fade = pass('NPH').turns; S.fadeCd = pass('NPH').turns + pass('NPH').recharge; say('FADE: it almost had you. you\'re gone: ' + S.fade + ' turns.', C.rare); return false; }
  return true;
}
// TAGGED (Greg, 2026-11-24: marks that stay on the unit): tag one you've tapped; past TAGGED's max, the oldest drops.
// No turn spent. draw() shows a tagged unit wherever it is.
function tagUnit(f, p) {
  if (p.tagged) { p.tagged = 0; say('untagged.', C.mid); return draw(); }
  const on = f.pats.filter(q => q.tagged && !q.dead).sort((a, b) => a.tagged - b.tagged);
  if (on.length >= (pass('NPC').max || Infinity)) { on[0].tagged = 0; }   // (no limit now: batch E6)
  p.tagged = (S.tagN = (S.tagN || 0) + 1);
  say('TAGGED: the ' + unitName(p) + '. you\'ll see it wherever it goes.' + (on.length >= (pass('NPC').max || Infinity) ? ' (the oldest tag dropped)' : ''), C.rare); draw();
}
const unseen = () => S.cloak > 0 || S.fade > 0;   // (the @ shows it)
// DODGE: does this hit miss?
const dodged = () => !!pass('NPA') && Math.random() < pass('NPA').chance;
// SABOTEUR: the CAMs, the SCANNER and the PRESSURE TILES you've found right beside you (8 ways: CAMs sit in the walls).
// (The tiles: Greg, 2026-11-25. Only from beside one: stepping on it still sets it off.)
function sabotageTargets(f) {
  if (!pass('NPE') || S.inDuct) return [];
  const near = (x, y) => Math.max(Math.abs(x - S.x), Math.abs(y - S.y)) === 1, out = [];
  for (const c of f.cams) if (!c.dead && near(c.x, c.y)) out.push({ name: 'CAM', cam: c });
  if (f.arm && near(f.arm.x, f.arm.y)) out.push({ name: 'SCANNER', arm: true });
  for (const w of f.wscans || []) if (near(w.x, w.y)) out.push({ name: 'SCANNER', wscan: w });   // (the wall ones, batch M2)
  for (const [k, t] of f.ptiles || []) { const [x, y] = k.split(',').map(Number); if (t.known && t.armed && near(x, y)) out.push({ name: 'TILE', tile: t }); }
  return out;
}
// what SABOTEUR could wreck at (x, y), whatever the distance (LONG ARM's WRECK)
function wreckAt(f, x, y) {
  const c = f.cams.find(c => !c.dead && c.x === x && c.y === y); if (c) return { name: 'CAM', cam: c };
  if (f.arm && f.arm.x === x && f.arm.y === y) return { name: 'SCANNER', arm: true };
  { const w = wscanAt(f, x, y); if (w) return { name: 'SCANNER', wscan: w }; }
  const t = f.ptiles && f.ptiles.get(x + ',' + y); if (t && t.known && t.armed) return { name: 'TILE', tile: t };
  return null;
}
function wreck(f, a) {
  if (a.tile) { a.tile.armed = false; say('you pry up the PRESSURE TILE and cut its wire. dead.', C.accent); }
  else if (a.wscan) { f.wscans = f.wscans.filter(w => w !== a.wscan); say('you wreck the WALL SCANNER. for good.', C.accent); }
  else if (a.cam) { a.cam.dead = true; say('you wreck the CAM. for good.', C.accent); }
  else { f.arm = null; say('you wreck the SCANNER. for good.', C.accent); }
  tick(); look(); draw();
}
// ---------- THE SKILL TREE (batch J; docs/mockups/sneakernet_tree.html, the SYMMETRIC layout) ----------
// Five trees, each a root, two branches of three (skill, augment, skill), a capstone that needs both. A node is a
// passive (SNK_CHIPS) or a TERM pack ('pk:'). Bought with REP (the demo's own, kept in neon.sneakernet.tree; a
// finished run pays some). Skills are always on in every run; augments go in a loadout (a kit: 1; custom: 2).
// A tree's first buy unlocks its tools, its second its stronger ones; LVL 2: a row 3 buy in a tree, for that tree's
// tools (and your first one, for FLARE, NOISE and MED KIT: lv, above). The training and THE BBS: as they were.
// (Greg, 2026-11-27, from docs/mockups/skilltree_drum_v6.html: LOOP's tree is HIDDEN, LOW PROFILE renamed and its
// root, LOOP in its old spot; SECURITY is HACK; HEAD START is QUICK; the TERM: packs lost their TERM:.)
const SKILL_TREES = [
  { key: 'hidden', name: 'HIDDEN', root: 'NP5', L: ['NPB', 'NPH', 'NPQ'], R: ['NP1', 'NPJ', 'NP6'], cap: 'NPI', tools: ['smoke', 'uniform', 'holo', 'box'], tools2: ['cloak'] },   // (BOX: 2026-11-26, with BOX WALK)
  { key: 'echo', name: 'ECHO', root: 'NPM', L: ['NPL', 'NPW', 'NPS'], R: ['NP9', 'NPC', 'NPV'], cap: 'NPX', tools: ['flea'], tools2: ['bug'] },
  { key: 'hack', name: 'HACK', root: 'pk:sec', L: ['NP2', 'NPE', 'pk:fac'], R: ['pk:admin', 'NPK', 'NPF'], cap: 'NPD', tools: ['jammer', 'snare'], tools2: ['emp'] },
  { key: 'tough', name: 'TOUGH', root: 'NPU', L: ['NP3', 'NP7', 'NPO'], R: ['NPT', 'NPG', 'NPA'], cap: 'NPY', tools: ['darts', 'blinder'], tools2: ['drill', 'frag'] },
  { key: 'quick', name: 'QUICK', root: 'NPN', L: ['NP8', 'NP4', 'NQ1'], R: ['NPP', 'NPZ', 'NPR'], cap: 'NP0', tools: ['adren', 'grapple'], tools2: ['rope', 'lag'] },
];
const EVERYONE_TOOLS = ['flare', 'noise', 'medkit'];
const toolTree = (key) => { const t = SKILL_TREES.find(t => t.tools.includes(key) || t.tools2.includes(key)); return t ? t.key : 'basic'; };   // (S.lvl2's key for a tool)
const PACK_INFO = { 'pk:sec': ['HACK', 'unlocks TERMINAL commands: CAMS OFF, FRIENDLY CAMS, TILES OFF.'], 'pk:fac': ['FACILITIES', 'unlocks TERMINAL commands: LIGHTS OUT, FIRE DRILL, REVERSE BELTS, FRIENDLY BEAMS.'], 'pk:admin': ['ADMIN', 'unlocks TERMINAL commands: LOCKDOWN, RECALL, ALARM OFF.'] };
const TIER_COST = [10, 15, 70, 25, 100];   // (root, first skill, augment, last skill, capstone: the mockup's prices)
const NODES = {};
for (const t of SKILL_TREES) {
  NODES[t.root] = { tree: t, tier: 0, needs: [] };
  for (const B of [t.L, t.R]) B.forEach((id, k) => { NODES[id] = { tree: t, tier: k + 1, needs: [k ? B[k - 1] : t.root] }; });
  NODES[t.cap] = { tree: t, tier: 4, needs: [t.L[2], t.R[2]] };
}
for (const [id, n] of Object.entries(NODES)) { n.id = id; n.aug = n.tier === 2 || n.tier === 4; n.cost = TIER_COST[n.tier]; n.name = PACK_INFO[id] ? PACK_INFO[id][0] : SNK_CHIPS[id][0]; n.text = PACK_INFO[id] ? PACK_INFO[id][1] : SNK_CHIPS[id][4]; }
let TREE = { rep: 0, owned: [] };
try { const t = JSON.parse(localStorage.getItem('neon.sneakernet.tree')); if (t && Array.isArray(t.owned)) TREE = { rep: t.rep | 0, owned: t.owned.filter(k => NODES[k]) }; } catch (e) { /* none yet, or private mode */ }
if (TREE.owned.includes('NP1') && !TREE.owned.includes('NP5')) TREE.owned.push('NP5');   // (a save from before HIDDEN: LOOP was the root, so it had LOOP without the new root)
const saveTree = () => { try { localStorage.setItem('neon.sneakernet.tree', JSON.stringify(TREE)); } catch (e) { /* private mode */ } };
const owns = id => TREE.owned.includes(id);
const canBuy = id => !owns(id) && NODES[id].needs.every(owns);
const ownedSkills = () => TREE.owned.filter(k => !NODES[k].aug && !k.startsWith('pk:'));
const ownedAugs = () => TREE.owned.filter(k => NODES[k].aug);
const treeCount = t => [t.root, ...t.L, ...t.R, t.cap].filter(owns).length;
const toolsUnlocked = () => EVERYONE_TOOLS.concat(...SKILL_TREES.map(t => [...(treeCount(t) >= 1 ? t.tools : []), ...(treeCount(t) >= 2 ? t.tools2 : [])]));
const lvl2Now = () => { const o = {}; for (const t of SKILL_TREES) if (owns(t.L[2]) || owns(t.R[2])) o[t.key] = o.basic = true; return o; };   // (each tree with a row 3 buy; basic: any)
function buyNode(id) {
  const n = NODES[id];
  if (owns(id)) return 'you have it.';
  if (!canBuy(id)) return 'needs ' + n.needs.filter(k => !owns(k)).map(k => NODES[k].name).join(' + ') + '.';
  if (TREE.rep < n.cost) return 'not enough REP: ' + n.cost + '.';
  TREE.rep -= n.cost; TREE.owned.push(id); saveTree(); return n.name + ': yours.';
}
// a run's REP (finished, not the training or THE BBS): a placeholder, to tune
const runRep = () => S.have ? (S.alerts ? 25 : 40) : 5;
// the tree form
let treeMsg = '';
// (Greg, 2026-11-25: no REP in the demo yet, so a box to tick: ticked, it's yours, and what it needs too; unticked,
// it goes, and what needs it. The prices stay on the nodes, to read.)
function tickNode(id, on) {
  if (on) { for (const k of NODES[id].needs) if (!owns(k)) tickNode(k, true); if (!owns(id)) TREE.owned.push(id); }
  else { TREE.owned = TREE.owned.filter(k => k !== id); for (const k of Object.keys(NODES)) if (owns(k) && NODES[k].needs.includes(id)) tickNode(k, false); }
  saveTree();
}
function openTree() {
  const node = (id, wide) => { const n = NODES[id], st = owns(id) ? 'own' : canBuy(id) ? 'can' : 'lock';
    return '<label class="t-node ' + st + (n.aug ? ' aug' : '') + (wide ? ' wide' : '') + '"><b><input type="checkbox" data-node="' + id + '"' + (owns(id) ? ' checked' : '') + '> ' + n.name + (n.tier === 4 ? ' (capstone)' : '') + '</b>'
      + n.cost + ' REP' + (n.aug ? ' · augment' : PACK_INFO[id] ? ' · TERM pack' : ' · skill') + '<br>' + n.text + '</label>'; };
  $('tree-rep').textContent = 'tick a skill to have it (and what it needs). no REP in the demo yet. skills are always on; augments go in a loadout.';
  $('tree-list').innerHTML = SKILL_TREES.map(t => '<div class="t-tree"><h3>' + t.name + ' · ' + treeCount(t) + '/8</h3><div class="t-grid">' + node(t.root, true)
    + [0, 1, 2].map(k => node(t.L[k]) + node(t.R[k])).join('') + node(t.cap, true) + '</div><p class="t-tools">TOOLS: ' + t.tools.join(', ').toUpperCase() + (treeCount(t) >= 1 ? ' (yours)' : ' (the first buy)')
    + '; then ' + t.tools2.map(k => SNK_ITEMS[k].name).join(', ') + (treeCount(t) >= 2 ? ' (yours)' : ' (the second)') + '</p></div>').join('');
  $('tree-form').hidden = false; if (S) S.form = true;
}
function closeTree() { $('tree-form').hidden = true; treeMsg = ''; if (S) { S.form = !$('kit-form').hidden; if (!S.training) { const g = S.gear; setLoadout(S.kit); S.gear = g; } draw(); } }   // (your skills now; your tools as they were)
const kitName = () => S.kit === 'CUSTOM' ? 'CUSTOM' : SNK_CHIPS[S.kit][0];
const kitLine = () => S.passives.map(p => SNK_CHIPS[p][0]).join(' + ') + '. ' + S.gear.map(g => itemName(SNK_ITEMS[g.key]) + ' x' + g.n).join(', ') + '.';
// your skills, always on; plus a kit's or your own picks. The tree's packs: yours, and any a kit lends.
function applyKit(extra, lentPacks) {
  S.passives = [...new Set([...ownedSkills(), ...extra.filter(k => !k.startsWith('pk:'))])];
  S.lentPacks = (lentPacks || []).map(k => k.slice(3)); S.lvl2 = lvl2Now(); setPassives();
}
function setLoadout(k) {
  if (k === 'CUSTOM') return setCustom();
  const lo = SNK_CHIPS[k][7]; S.kit = k; applyKit([lo.aug || lo.passive, ...(lo.lend || [])], (lo.lend || []).filter(x => x.startsWith('pk:')));
  S.gear = Object.entries(lo.gear).map(([key, n]) => ({ key, n }));
  try { localStorage.setItem('neon.sneakernet.kit', k); } catch (e) { /* private mode */ }
}
// THE CUSTOM LOADOUT (Greg, 2026-11-24): 2 passives (not the same one twice) and 2 gear slots. A slot gives the item's
// stack (SNK_ITEMS: as many as a preset gives); the same item in both slots: twice as many. CHARGE too (Greg, 2026-11-27).
// Remembered (neon.sneakernet.custom).
// (batch J: the augments are the ones you own, or none ('-'); the tools, the ones your trees have unlocked)
const CUSTOM_GEAR = Object.keys(SNK_ITEMS);   // (all of them: was all but the loud ones, CHARGE)
const customTools = () => toolsUnlocked().filter(k => CUSTOM_GEAR.includes(k));
let custom = { p: ['-', '-'], g: ['flare', 'noise'] };
try { const c = JSON.parse(localStorage.getItem('neon.sneakernet.custom')); if (c && Array.isArray(c.p) && Array.isArray(c.g)) custom = c; } catch (e) { /* none yet, or private mode */ }
function customFix() {   // (what you no longer own drops out)
  custom.p = custom.p.map(k => ownedAugs().includes(k) ? k : '-'); if (custom.p[0] !== '-' && custom.p[0] === custom.p[1]) custom.p[1] = '-';
  custom.g = custom.g.map(k => customTools().includes(k) ? k : customTools()[0]);
}
function setCustom() {
  customFix(); S.kit = 'CUSTOM'; applyKit(custom.p.filter(k => k !== '-'));
  const g = {}; for (const k of custom.g) g[k] = (g[k] || 0) + SNK_ITEMS[k].stack;
  S.gear = Object.entries(g).map(([key, n]) => ({ key, n }));
  try { localStorage.setItem('neon.sneakernet.kit', 'CUSTOM'); localStorage.setItem('neon.sneakernet.custom', JSON.stringify(custom)); } catch (e) { /* private mode */ }
}
const loadoutOpts = skip => KITS.filter(k => k !== skip).map(k => { const c = SNK_CHIPS[k], p = SNK_CHIPS[c[7].aug || c[7].passive];
  return [c[0] + ': ' + p[6].replace(/\.$/, ''), gearList(c[7].gear), () => { setLoadout(k); say(c[0] + ': ' + p[0] + '. ' + gearList(c[7].gear) + '.', C.rep); }]; });
// THE TERMINAL'S COMMANDS (Greg, 2026-11-24): a pool, in packs (TERM_PACKS, termOffer; stationMenu). Each:
// name, note (any length: the popup is a dev form), when it's on offer (when), what it does (run).
const TERM_CMDS = {
  camsoff: { name: 'CAMS OFF', note: 'every CAM on this floor goes dead, for good.', when: f => f.cams.some(c => !c.dead && c.off !== Infinity),
    run: f => { for (const c of f.cams) c.off = Infinity; say('TERMINAL: this floor\'s CAMs are off for good.', C.accent); } },
  // (ALARM split in two, batch F: DELAY is BASICS' and works once you have the payload; OFF is ADMIN's, before it)
  delay: { name: 'ALARM DELAY', note: 'holds off the next SECURITY: +20 turns.', when: () => S.have,
    run: f => { S.alarm += 20; say('TERMINAL: SECURITY is held off. +20 turns.', C.accent); } },
  alarmoff: { name: 'ALARM OFF', note: 'clears the ALERT meter and any backup on its way. the patrols stand down.', when: () => !S.have,
    run: f => { f.trip = 0; S.heat = 0; for (const p of f.pats) p.chase = 0; say('TERMINAL: ALERT clear. they stand down.', C.accent); } },
  map: { name: 'MAP', note: 'this floor\'s layout and its ducts.', when: () => true,
    run: f => { for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) if (at(f, x, y) !== ' ') f.seen[y][x] = true; for (const d of f.ducts) d.known = true; say('TERMINAL: the floor\'s map is yours.', C.accent); } },
  lights: { name: 'LIGHTS OUT', note: 'the power\'s off for 25 turns: every room dark, the belts stop.', when: () => true,
    run: f => { f.powerOff = 25; say('TERMINAL: the power\'s out. 25 turns.', C.accent); } },
  lockdown: { name: 'LOCKDOWN', note: 'every patrol and guard on this floor freezes where it stands for 15 turns. frozen, they see nothing; take them from any side.', when: f => f.pats.some(p => !p.dead),
    run: f => { for (const p of f.pats) if (!p.dead) { p.stun = 15; p.chase = 0; } say('TERMINAL: LOCKDOWN. they\'re frozen, 15 turns.', C.accent); } },
  drill: { name: 'FIRE DRILL', note: 'every patrol heads for the nearest way out (the fire exit, the chute, or the stairs up) for 10 turns.', when: f => f.pats.some(p => !p.dead && !p.guard),
    run: f => { for (const p of f.pats) if (!p.dead && !p.guard) { const e = exitNear(f, p); if (e) { p.chase = 10; p.lx = e[0]; p.ly = e[1]; } } say('TERMINAL: FIRE DRILL. the patrols head out.', C.accent); } },
  recall: { name: 'RECALL', note: 'the patrol nearest you is called off the floor: it walks to the nearest way out and is gone.', when: f => f.pats.some(p => !p.dead && !p.leave),
    run: f => { const p = f.pats.filter(p => !p.dead && !p.leave).sort((a, b) => Math.hypot(a.x - S.x, a.y - S.y) - Math.hypot(b.x - S.x, b.y - S.y))[0]; p.leave = true; p.chase = 0; say('TERMINAL: RECALL. one ' + unitName(p) + ' is called away.', C.accent); } },
  belts: { name: 'REVERSE BELTS', note: 'every belt on this floor runs the other way (the press moves to the other end).', when: f => f.belts && f.belts.length > 0,
    run: f => { for (const b of f.belts) { b.cells.reverse(); b.cells.forEach(([x, y], i) => f.beltAt.set(x + ',' + y, { b, i })); } say('TERMINAL: the belts run backwards.', C.accent); } },
  ring: { name: 'PHONE RING', note: 'ring a phone in any room you\'ve seen: pick it on the map (each shows a #). the nearest patrol or guard goes to answer it.', when: f => f.pats.some(p => !p.dead) && phoneRooms(f).length > 1,
    run: f => { S.ring = true; say('PHONE RING: tap a # to ring it.', C.accent); } },
  tiles: { name: 'TILES OFF', note: 'this floor\'s pressure tiles go dead, for good, and they show on your map.', when: f => !!f.ptiles && [...f.ptiles.values()].some(t => t.armed),
    run: f => { for (const t of f.ptiles.values()) { t.armed = false; t.known = true; } say('TERMINAL: the pressure tiles are off.', C.accent); } },
  // (Greg, 2026-11-26: FACILITIES') the SCANNERS work for you: no burn for you; a unit a beam sweeps, stunned 3
  beams: { name: 'FRIENDLY BEAMS', note: 'this floor\'s SCANNERS work for you: their beams don\'t burn you, and any guard or patrol they sweep is stunned 3 turns.', when: f => !f.friendlyBeams && (!!f.arm || (f.wscans || []).length > 0),
    run: f => { f.friendlyBeams = true; say('TERMINAL: the SCANNERS are yours. they sweep the staff now.', C.accent); } },
  friendly: { name: 'FRIENDLY CAMS', note: 'this floor\'s CAMs work for you: they don\'t raise the ALERT, and you see what they see, live. what you see through them counts as seen (BLINDER, JAMMER).', when: f => !f.friendly && f.cams.some(c => !c.dead),
    run: f => { f.friendly = true; say('TERMINAL: the CAMs are yours. you see what they see.', C.accent); } },
};
// THE PACKS (Greg, 2026-11-25; SNEAKERNET.md batch F): the commands come in packs, bought on the tree (HACK). A
// terminal offers 2 of BASICS (free), 1 of each pack you own, and the BONUS: 1 more, any command not on the list
// already, owned or not. ROOTKIT: every command you own, and the BONUS. ROOT: 2 picks. (REVERSE BELTS is
// FACILITIES' third, now PHONE RING's in BASICS.) Till the tree's in the demo (batch J), you own every pack.
const TERM_PACKS = { basics: ['map', 'delay', 'ring'], sec: ['camsoff', 'friendly', 'tiles'], fac: ['lights', 'drill', 'belts', 'beams'], admin: ['lockdown', 'recall', 'alarmoff'] };
const ownedPacks = () => S.packs || [...new Set([...TREE.owned.filter(k => k.startsWith('pk:')).map(k => k.slice(3)), ...(S.lentPacks || [])])];   // (batch J: the tree's, and a kit's)
// a terminal's offer: [command, bonus?]. Its own order, from the seed: the same terminal, the same picks.
function termOffer(f, key, st) {
  const can = k => TERM_CMDS[k] && TERM_CMDS[k].when(f);
  if (st.cmds) return st.cmds.filter(can).map(k => [k, false]);   // (a set floor's terminal: its own list, by hand)
  const order = shuffled(Object.keys(TERM_CMDS), rngFrom(hashStr(S.seed + ':term:' + key + ':' + S.fi)));
  const from = (list, n) => order.filter(k => list.includes(k) && can(k)).slice(0, n);
  const owned = ['basics', ...ownedPacks()].flatMap(p => TERM_PACKS[p]);
  const list = pass('NPF') ? owned.filter(can) : [...from(TERM_PACKS.basics, 2), ...ownedPacks().flatMap(p => from(TERM_PACKS[p], 1))];
  const bonus = order.find(k => can(k) && !list.includes(k));
  return list.map(k => [k, false]).concat(bonus ? [[bonus, true]] : []);
}
// PHONE RING (Greg, 2026-11-24): pick it, and every room you've seen shows a phone (#, at its middle); tap one (anywhere
// in that room) and the nearest patrol or guard (by walking) goes to answer it, then back to its round. Esc: no call.
const phoneRooms = f => (f.rooms || []).filter(o => o.role !== 'closet' && o.cells.some(([x, y]) => f.seen[y][x]));
// where a room's phone sits: its middle if that's floor (a ring or cross room's middle may not be), else the floor
// cell nearest it
const phoneAt = (f, o) => { const ok = o.cells.filter(([x, y]) => T[at(f, x, y)].walk && at(f, x, y) !== 'x'); return (ok.length ? ok : o.cells).slice().sort((a, b) => Math.hypot(a[0] - o.mid.x, a[1] - o.mid.y) - Math.hypot(b[0] - o.mid.x, b[1] - o.mid.y))[0]; };
function ringRoom(f, o) {
  S.ring = false;
  const at0 = phoneAt(f, o);
  const d = bfs(f, at0[0], at0[1]), units = f.pats.filter(p => !p.dead && !(p.ko > 0) && !(p.blind > 0) && !p.leave && d[p.y][p.x]);
  const p = units.sort((a, b) => d[a.y][a.x] - d[b.y][b.x])[0];
  if (!p) { say('the phone rings. nobody comes.', C.mid); return draw(); }
  p.chase = Math.max(12, d[p.y][p.x] + 4); p.lx = at0[0]; p.ly = at0[1]; p.stun = 0;
  say('the phone rings. a ' + unitName(p) + ' goes to answer it.', C.accent); draw();
}
// the nearest way out for a patrol (FIRE DRILL): a fire exit or chute on the floor, else the stairs up
function exitNear(f, p) {
  const d = bfs(f, p.x, p.y); let best = null;
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) if (d[y][x] && 'FK<E'.includes(at(f, x, y)) && (!best || d[y][x] < d[best[1]][best[0]])) best = [x, y];
  return best;
}
const unitName = p => p.heavy ? 'HEAVY' : p.dog ? 'WATCHDOG' : p.sysop ? 'SYSOP' : p.mimic ? 'HONEYPOT' : p.drone ? 'DRONE' : p.guard ? 'GUARD' : 'PATROL';
const unitGlyph = p => p.heavy ? 'H' : p.dog ? 'W' :   // (plain letters, Greg 2026-11-25)
  p.sysop ? '§' : p.mimic ? 'M' : p.drone ? 'D' : p.guard ? 'G' : 'P';
function stationMenu(kind, f, key) {
  const gear = k => S.gear.find(g => g.key === k);
  if (kind === 'T') {
    // the packs (termOffer): BASICS, a slot a pack, the BONUS; ROOTKIT: every command you own
    const st = f.stations.get(key), list = termOffer(f, key, st);
    return { title: 'TERMINAL', line: 'one thing, then it locks you out.' + (pass('NPF') ? ' ROOTKIT: every command you own.' : ''), opts: list.map(([k, bonus]) => { const c = TERM_CMDS[k]; return [(typeof c.name === 'function' ? c.name() : c.name) + (bonus ? ' · BONUS' : ''), (bonus ? 'a BONUS: not one of yours, this once. ' : '') + (typeof c.note === 'function' ? c.note() : c.note), () => c.run(f)]; }) };
  }
  // THE BREAK ROOM's machines. VENDING: your loot's CR for +1 of a gear you carry (CR_LEFT), again and again (keep: not
  // spent). COFFEE: +1 INT, but loud (+1 ALERT).
  // the BREAK ROOM's machines (Greg, 2026-11-25): ROOT gets you into them, free, once each; without it they're locked
  if ((kind === 'V' || kind === 'C') && !pass('NP2')) return { title: kind === 'V' ? 'VENDING' : 'COFFEE', line: 'locked. it takes ROOT (SECURITY) to talk to it.', info: true, opts: [] };
  if (kind === 'V') return { title: 'VENDING', line: 'ROOT: it\'s on the house. one thing.', opts: S.gear.map(({ key: k }) => ['+1 ' + itemName(SNK_ITEMS[k]), itemTip(SNK_ITEMS[k]) + '. you have ' + S.gear.find(g => g.key === k).n + '.', () => { S.gear.find(g => g.key === k).n++; say('VENDING: +1 ' + SNK_ITEMS[k].name + '.', C.money); }]) };
  if (kind === 'C') return { title: 'COFFEE', line: 'it\'s an old machine. it makes a racket.', opts: [['DRINK', '+1 INT. loud: +1 ALERT.', () => { S.int = Math.min(S.intMax, S.int + 1); heatUp(f, 'the coffee machine hisses. +1 INT.'); }]] };
  if (kind === 'L') { const st = f.stations.get(key), pick = st.finds || (st.finds = shuffled(st.rich ? CEO_FINDS : st.trash ? TRASH_FINDS : LOOT_FINDS, f.beltR).slice(0, 2));
    return { title: 'LOOT CACHE', line: 'room for one of them.', opts: pick.map(([n, v]) => [n, v + ' CR', () => { (S.loot = S.loot || []).push([n, v]); say('you take ' + n.toLowerCase() + ': ' + v + ' CR.', C.money); }]) }; }
  // A SLOT MACHINE (batch L4; open to anyone, Greg 2026-11-26): one pull, loud (the patrols near come to look), and
  // a random thing: nothing much, a tool, INT, a find, now and then a jackpot
  if (kind === '7') { const [mx, my] = key.split(',').map(Number); return { title: 'SLOT MACHINE', line: 'one pull. it\'s loud.', opts: [['PULL', 'and see', () => {
    boom(mx, my); for (const p of f.pats) if (!p.dead && !(p.ko > 0) && !p.sysop && Math.hypot(p.x - mx, (p.y - my) * 2) <= 14) { p.chase = 6; p.lx = mx; p.ly = my; }
    const v = Math.random();
    if (v < 0.4) say('the reels spin. nothing. and everyone heard it.', C.mid);
    else if (v < 0.65) { const k = S.gear.length ? S.gear[Math.floor(Math.random() * S.gear.length)] : null; if (k) { k.n++; say('SLOTS: +1 ' + SNK_ITEMS[k.key].name + '. loud, though.', C.money); } else say('SLOTS: a token. useless. loud.', C.mid); }
    else if (v < 0.8) { S.int = Math.min(S.intMax, S.int + 1); say('SLOTS: +1 INT. loud, though.', C.green); }
    else if (v < 0.95) { (S.loot = S.loot || []).push(['A CUP OF TOKENS', 25]); say('SLOTS: a cup of tokens (25 CR). loud.', C.money); }
    else { (S.loot = S.loot || []).push(['THE JACKPOT', 200]); say('JACKPOT. 200 CR. and the whole floor heard.', C.money); }
  }]] }; }
  // THE ORACLE (batch M4): ask it one thing (then it's done): where the payload is, everything for a moment, or the eyes
  if (kind === 'Z') return { title: 'THE ORACLE', line: 'ASK ME ONE THING. ONE.', opts: [
    ['WHERE IS IT?', 'the payload', () => { if (S.have) return say('ORACLE: "YOU HAVE IT. WHY ARE YOU STILL HERE."', C.rep); if (!f.payload) return say('ORACLE: "NOT ON THIS FLOOR. DEEPER. ALWAYS DEEPER."', C.rep);
      const p = f.payload; for (let y = p.y - 2; y <= p.y + 2; y++) for (let x = p.x - 3; x <= p.x + 3; x++) if (inb(x, y)) f.seen[y][x] = true;
      say('ORACLE: "IT WAITS ' + (Math.abs(p.x - S.x) > Math.abs(p.y - S.y) * 2 ? (p.x > S.x ? 'EAST' : 'WEST') : (p.y > S.y ? 'SOUTH' : 'NORTH')) + '. I HAVE MARKED IT."', C.rep); }],
    ['SHOW ME.', 'everything, for a moment', () => { if (!(S.flare > 2)) S.flareFade = false; S.flare = Math.max(S.flare || 0, 2); say('ORACLE: "BEHOLD."', C.rep); }],
    ['WHO WATCHES?', 'the eyes on this floor', () => { const n = f.cams.filter(c => !c.dead).length + (f.arm ? 1 : 0) + (f.wscans || []).length; for (const c of f.cams) if (!c.dead) f.seen[c.y][c.x] = true; say('ORACLE: "' + n + ' EYE' + (n === 1 ? '' : 'S') + '. ' + (n ? 'I HAVE SHOWN YOU WHERE THEY HANG.' : 'NONE. HOW RESTFUL.') + '"', C.rep); }],
  ] };
  // (batch K) a JUNCTION BOX: the power, once; a TELEPORTER: to its other pad (not spent)
  if (kind === 'J') return { title: 'JUNCTION BOX', line: 'a fat red switch.', opts: [['POWER OFF', 'every room dark for 25 turns, the belts stopped.', () => { f.powerOff = 25; say('the JUNCTION BOX clunks. the power\'s out, 25 turns.', C.accent); }]] };
  if (kind === 'O') { const st = f.stations.get(key); return { title: 'TELEPORTER', line: 'it hums.', keep: true, opts: [['GO', 'to the other pad.', () => { const [x, y] = st.to.split(',').map(Number); S.x = x; S.y = y; S.slide = null; say('zap. the other pad.', C.rare); }]] }; }
  if (kind === 'R') return { title: 'RE-UP', line: 'one of these.', opts: [
    ['+1 INT', 'INT ' + S.int + '/' + S.intMax, () => { S.int = Math.min(S.intMax, S.int + 1); say('RE-UP: +1 INT.', C.green); }],
    ...S.gear.map(({ key: k }) => ['+1 ' + SNK_ITEMS[k].name, 'you have ' + gear(k).n, () => { gear(k).n++; say('RE-UP: +1 ' + SNK_ITEMS[k].name + '.', C.green); }])] };
  // a SUPPLY DROP (EPISODE 1): its one piece of gear, into a free slot or onto what you carry
  if (kind === 'S') { const st = f.stations.get(key), it = SNK_ITEMS[st.gear], have = gear(st.gear), room = have || S.gear.length < GEAR_SLOTS;
    return { title: 'SUPPLY DROP', line: room ? 'take it.' : 'no room: ' + GEAR_SLOTS + ' kinds of tool at most.', opts: room ? [[itemName(it) + ' x' + st.n, itemDesc(it), () => { if (have) have.n += st.n; else S.gear.push({ key: st.gear, n: st.n }); say('you take ' + itemName(it) + ' x' + st.n + '. it\'s in the tray.', C.money); }]] : [] }; }
  if (kind === 'B') return { title: 'BAG SWAP', line: 'your loadout for another (all new).', opts: loadoutOpts(S.kit) };
  // A CHIP RACK: 2 passives you don't have (its own draw, from the seed); take one and it's yours for the run
  // a CHIP RACK (Greg, 2026-11-25): 2 skills you don't have and 1 augment, any (the tree's); pick one, yours for the
  // rest of the run, on top of your loadout (its 2 augments too). A set floor's rack: its own chips.
  if (kind === 'Q') { const st = f.stations.get(key), rr = rngFrom(hashStr(S.seed + ':chip:' + key + ':' + S.fi)), not = k => !S.passives.includes(k);
    const skills = Object.keys(NODES).filter(k => !k.startsWith('pk:') && !NODES[k].aug), augs = Object.keys(NODES).filter(k => NODES[k].aug);
    const pick = st.chips || (st.chips = [...shuffled(skills, rr).filter(not).slice(0, 2), ...shuffled(augs, rr).filter(not).slice(0, 1)]);
    return { title: 'CHIP RACK', line: 'pick one: yours for the rest of the run, on top of your loadout.', opts: pick.filter(not).map(k => [SNK_CHIPS[k][0] + (NODES[k] && NODES[k].aug ? ' (augment)' : ' (skill)'), SNK_CHIPS[k][4], () => { S.passives.push(k); setPassives(); say('CHIP: ' + SNK_CHIPS[k][0] + '. ' + SNK_CHIPS[k][6], C.rare); }]) }; }
}
// the start of a run: pick a loadout. A DEV FORM (Greg, 2026-11-24): plain HTML over the game, scrolling, any length
// of text, since the game will get its own screen for this. CLOSE keeps the one ticked: your last pick.
function openLoadouts() {
  const row = (k, n) => { const it = SNK_ITEMS[k]; return '<li><b>' + itemName(it) + ' x' + n + '</b> <i>' + it.rarity + '</i><br>' + itemDesc(it) + '</li>'; };
  $('kit-list').innerHTML = KITS.map(k => { const c = SNK_CHIPS[k], p = SNK_CHIPS[c[7].aug || c[7].passive], lend = (c[7].lend || []).map(x => NODES[x] ? NODES[x].name : x);
    return '<button type="button" class="kit' + (k === S.kit ? ' on' : '') + '" data-kit="' + k + '"><span class="kit-name">' + c[0] + '</span>'
      + '<span class="kit-pass"><b>' + p[0] + '</b> (augment) ' + p[4] + (lend.length ? '<br>lends you: <b>' + lend.join(', ') + '</b>' : '') + '</span><ul>' + Object.entries(c[7].gear).map(([g, n]) => row(g, n)).join('') + '</ul></button>'; }).join('');
  // the CUSTOM tab: 2 passive dropdowns, 2 gear dropdowns, each with its text under it
  const opt = (k, name) => '<option value="' + k + '">' + name + '</option>';
  customFix();
  for (const i of [0, 1]) {
    $('kc-p' + i).innerHTML = opt('-', '- none -') + ownedAugs().map(k => opt(k, SNK_CHIPS[k][0])).join(''); $('kc-p' + i).value = custom.p[i];
    $('kc-g' + i).innerHTML = customTools().map(k => opt(k, itemName(SNK_ITEMS[k]) + ' x' + SNK_ITEMS[k].stack)).join(''); $('kc-g' + i).value = custom.g[i];
  }
  $('kc-note').textContent = 'your skills are always on: ' + (ownedSkills().map(k => SNK_CHIPS[k][0]).join(', ') || 'none yet (the SKILL TREE)') + '. 2 augments (you own ' + ownedAugs().length + '), 2 tool slots.';
  customShow();
  $('kit-close').textContent = 'KEEP ' + kitName();
  kitTab(kitTabNow);
  $('kit-form').hidden = false; S.form = true;
}
// the custom tab's texts, and the passives can't match (each dropdown greys out the other's pick)
function customShow() {
  for (const i of [0, 1]) {
    const p = SNK_CHIPS[custom.p[i]], it = SNK_ITEMS[custom.g[i]];
    for (const o of $('kc-p' + i).options) o.disabled = o.value !== '-' && o.value === custom.p[1 - i];
    $('kc-p' + i + '-d').innerHTML = p ? '<b>' + p[0] + '</b> <i>' + p[2] + '</i><br>' + p[4] : '<i>buy augments on the SKILL TREE.</i>';
    $('kc-g' + i + '-d').innerHTML = '<b>' + itemName(it) + ' x' + it.stack + '</b> <i>' + it.rarity + '</i><br>' + itemDesc(it);
  }
  const g = {}; for (const k of custom.g) g[k] = (g[k] || 0) + SNK_ITEMS[k].stack;
  $('kc-sum').textContent = 'you go in with: ' + (custom.p.filter(k => k !== '-').map(k => SNK_CHIPS[k][0]).join(' + ') || 'no augment') + ', your skills. ' + gearList(g) + '.';
}
function customPick(which, i, v) {
  custom[which][i] = v;
  if (which === 'p' && v !== '-' && custom.p[0] === custom.p[1]) custom.p[1 - i] = '-';   // (never the same augment twice)
  for (const j of [0, 1]) $('kc-p' + j).value = custom.p[j];
  customShow();
}
// the form's two tabs: PREDEFINED and CUSTOM (remembered)
let kitTabNow = 'pre'; try { if (localStorage.getItem('neon.sneakernet.kittab') === 'custom') kitTabNow = 'custom'; } catch (e) { /* private mode */ }
function kitTab(t) {
  kitTabNow = t; try { localStorage.setItem('neon.sneakernet.kittab', t); } catch (e) { /* private mode */ }
  $('kit-list').hidden = t !== 'pre'; $('kit-custom').hidden = t !== 'custom';
  for (const k of ['pre', 'custom']) $('kt-' + k).classList.toggle('on', k === t);
}
function closeLoadouts(k) {
  if (k) setLoadout(k);
  $('kit-form').hidden = true; S.form = false;
  say(kitName() + ': ' + kitLine(), C.rep); draw();
}
// the station next to you (not spent), if any
function stationBeside(f) { return stationsBeside(f)[0] || null; }
// every one beside you (ACTIONS lists each: a VENDING machine and a COFFEE machine side by side, say)
function stationsBeside(f) {
  const out = [];
  for (const [i, j] of [[0, 0], ...D4]) { const k = (S.x + i) + ',' + (S.y + j), st = f.stations && f.stations.get(k); if (st && !st.used) out.push({ key: k, st }); }   // ([0, 0]: the one you stand on)
  return out;
}
// YOUR KIT (Greg, 2026-11-24: a way to see your passives, as the legend): tap your kit's name in the HUD. Just to read.
function openKit() {
  S.popup = { title: 'YOUR KIT: ' + kitName(), line: 'what you have on you. (CHIP RACKS, S, add passives.)', info: true,
    opts: S.passives.map(k => ['PASSIVE: ' + SNK_CHIPS[k][0], SNK_CHIPS[k][4]]).concat(S.gear.map(g => [itemName(SNK_ITEMS[g.key]) + ' x' + g.n, itemDesc(SNK_ITEMS[g.key])]))
      .concat(SNK_FEATS.map(ft => ['FEAT: ' + ft.name + (REC.done.includes(ft.id) ? ' (done)' : ' (' + Math.min(ft.n, REC.stats[ft.stat] || 0) + '/' + ft.n + ')'), ft.text + (ft.title ? ' title: ' + ft.title + '.' : '')])) };   // (the feats: batch C)
  draw();
}
// A LOOT CACHE (Greg, 2026-11-25): no choosing; you find what's in it. Its value counts only if you get out (the end
// screen; in the game, turned into real rewards when you cash out).
function takeLoot(f, key, st) {
  const [n, v] = (st.finds || shuffled(st.rich ? CEO_FINDS : st.trash ? TRASH_FINDS : LOOT_FINDS, f.beltR))[0];
  (S.loot = S.loot || []).push([n, v]); say('you find ' + n.toLowerCase() + ' (' + v + ' CR). it counts if you get out.', C.money);
  const [x, y] = key.split(',').map(Number); set(f, x, y, '.'); f.stations.delete(key); tutCheck && tutCheck(); tick(); look(); draw();
}
function openStation(f, key, st) { if (S.cloak > 0) { S.cloak = 0; say('the CLOAK drops as you reach for it.', C.money); } if (st.mimic) return wakeMimic(f, key); if (st.kind === 'L') return takeLoot(f, key, st); S.popup = Object.assign(stationMenu(st.kind, f, key), { key, kind: st.kind }); draw(); }
function chooseStation(i) {
  const p = S.popup, f = F(); if (!p || !p.opts[i] || p.info) return;
  if (p.plain) { S.popup = null; return p.opts[i][2](); }   // (the ACTIONS menu: each does its own turn)
  p.opts[i][2]();
  // ROOT: a terminal gives more picks (the same turn's worth: one tick for all of them)
  p.n = (p.n || 0) + 1;
  if (p.kind === 'T' && pass('NP2') && p.n < pass('NP2').picks) { f.stations.get(p.key).used = true; p.opts.splice(i, 1); p.line = 'ROOT: one more.'; look(); return draw(); }
  if (p.keep) { S.popup = null; tick(); look(); return draw(); }   // (VENDING: not spent; each go a turn)
  f.stations.get(p.key).used = true; S.popup = null;
  // (a LOOT CACHE you've taken from is gone: Greg, 2026-11-24)
  if (p.kind === 'L' || p.kind === 'S') { const [x, y] = p.key.split(',').map(Number); set(f, x, y, '.'); f.stations.delete(p.key); }
  tick(); look(); draw();
}
// can a CAM at (x, y) facing a see (tx, ty) as it sweeps (its cone plus its sweep: 90 degrees either way)?
const camSweeps = (f, x, y, a, tx, ty) => { const d = Math.hypot(tx - x, (ty - y) * 2); if (d === 0 || d > (litAt(f, tx, ty) ? 14 : DARK_SEE)) return false;
  let diff = Math.atan2((ty - y) * 2, tx - x) - a; diff = Math.atan2(Math.sin(diff), Math.cos(diff)); if (T[at(f, tx, ty)].hide && !(S && S.boxMoved && tx === S.x && ty === S.y) && Math.max(Math.abs(tx - x), Math.abs(ty - y)) > 1) return false;
  return Math.abs(diff) <= Math.PI / 2 && losLow(f, x, y, tx, ty); };
// CAMs: in the goal first, then hubs, then rooms on the way through (the shortest walk), never the start. Each in an inside
// corner, aimed at what matters in its room (the payload, or a door), and never one that sweeps over the stairs you arrive by.
function placeCams(f, rooms, r, n, way) {
  const onWay = new Set(way.map(([x, y]) => x + ',' + y));
  const rank = o => ({ goal: 0, hub: 1, way: 2, side: 3 }[o.role] ?? 9) - (o.cells.some(([x, y]) => onWay.has(x + ',' + y)) ? 0.6 : 0) + r() * 1.2;
  for (const o of rooms.filter(o => o.role !== 'start' && o.role !== 'closet').map(o => [o, rank(o)]).sort((a, b) => a[1] - b[1]).map(p => p[0])) {
    if (f.cams.length >= n) break;
    const targets = (f.payload && o.set.has(f.payload.x + ',' + f.payload.y) ? [f.payload] : []).concat(o.doors);
    const corners = o.cells.filter(([x, y]) => at(f, x, y) === '.' && (!o.set.has((x - 1) + ',' + y) || !o.set.has((x + 1) + ',' + y)) && (!o.set.has(x + ',' + (y - 1)) || !o.set.has(x + ',' + (y + 1))));
    const opts = [];
    for (const [x, y] of corners) for (const t of targets) {
      const d = Math.hypot(t.x - x, (t.y - y) * 2), a = Math.atan2((t.y - y) * 2, t.x - x);   // (screen angle: inCone and camSweeps measure it so)
      if (d >= 3 && d <= 13 && los(f, x, y, t.x, t.y) && !(f.up && camSweeps(f, x, y, a, f.up.x, f.up.y))) opts.push({ x, y, a, pay: t === f.payload });
    }
    if (!opts.length) continue;
    const pool = opts.some(p => p.pay) ? opts.filter(p => p.pay) : opts;   // (in the vault: on the payload)
    const c = pool[Math.floor(r() * pool.length)];
    f.cams.push(cam(f, c.x, c.y, c.a));
  }
}
// patrols: the first walks between the goal and a hub (or a room on the way); the next between hubs and the rest. Not
// through the room you arrive in, if it can help it.
function placePats(f, rooms, r, n, first, spot) {
  const pick = a => a[Math.floor(r() * a.length)], goal = rooms.find(o => o.role === 'goal');
  const mid = rooms.filter(o => o.role === 'hub' || o.role === 'way'), hubs = rooms.filter(o => o.role === 'hub');
  for (let p = 0, tries = 0; p < n && tries < 40; tries++) {
    const a = p === 0 ? goal : pick(hubs.length ? hubs : mid.length ? mid : rooms.filter(o => o !== first && o.role !== 'closet'));
    const big = rooms.filter(o => o.role !== 'closet');
    const b = pick((p === 0 ? (hubs.length ? hubs : mid) : big).filter(o => o !== a && o !== first)) || pick(big.filter(o => o !== a));
    if (!a || !b || a === b) continue;
    const sa = spot(a), sb = spot(b), path = route(f, sa.x, sa.y, sb.x, sb.y);
    if (!path || path.length <= 6) continue;
    if (tries < 25 && path.some(([x, y]) => first.set.has(x + ',' + y))) continue;
    f.pats.push(pat(path, false)); p++;
  }
}
// is the way through watched: does a CAM's sweep or a patrol's walk touch it?
function watched(f, way) {
  const walk = new Set(f.pats.flatMap(p => p.path.map(([x, y]) => x + ',' + y)));
  return way.some(([x, y]) => walk.has(x + ',' + y) || f.cams.some(c => camSweeps(f, c.x, c.y, c.base, x, y)));
}
// BSP (binary space partitioning): cut the floor in two, and each half in two again, till the pieces are about room
// size; a room in each piece, filling most of it. So rooms spread over the whole floor (no big empty patches), and
// their sizes vary with their pieces. Each cut also says which rooms are neighbours: links joins the nearest pair across
// it (the halls follow those, so it all joins up; a piece left empty just has no link).
// A floor's ORDER (Greg, 2026-11-23: these are office buildings, they want a little structure; but not every floor,
// or they get dull and lose their corners): 0-1, from the seed. It's the chance, each time, that
//   - a room fills its piece's full height (or width), so it lines up with the room beside it (bspRooms),
//   - a cut reuses the line its sibling was cut at, so rows run across the floor (bspRooms),
//   - two rooms that overlap get doors that face each other, a straight hall between (hall).
// [share of floors (cumulative), order]: about 3 in 10 orderly, half mixed, 1 in 5 messy (as before).
const ORDER = { orderly: [0.3, 0.9], mixed: [0.8, 0.5], messy: [1, 0.1] };
// BUILDING TYPES (Greg, 2026-11-23): the seed lays a floor out; the building sets the odds of what's in it. In the game
// it'd come from the corp you're in (PARCELNET, MEGAMART: industrial; SEEKR, LEDGER: an office...); in the demo the
// seed picks one, or the dev panel / the viewer forces one. Each odd: the chance that room type (or thing) goes in,
// when a room fits it. order: the shares of orderly and mixed floors (the rest messy), as ORDER's.
//   servers2, servers3: a data center's second and third server farms (in smaller rooms, 8 x 6 and up).
//   racksIn: the chance a plain room gets a short row of racks along a wall (a data center's racks spill over).
//   lab, lab2: THE LAB, and a second one (a LAB building: MEDIX's). atrium: THE ATRIUM (an office's, mostly).
//   st: the stations: T, terminals [at least, at most] (one on every floor); L (L2: a second), R, B: the chance of a
//   loot cache, a re-up, a bag swap. Tech buildings have more terminals, industrial ones more caches and bags.
//   lit: the chance a plain room's lights are on (a room with a type has its own; halls and closets are dark).
//   bsp: changes to BSP's settings: an industrial building has more big halls (and so more room for a factory), a
//   data center bigger rooms than an office (room for its server farms).
const BUILDINGS = {
  // THE DATA MINE (Greg, 2026-11-24): a data center gone dark and dug out: small rooms (so lots of halls), more loops
  // and ducts, nearly every room dark, and loot everywhere (L, L2, L3).
  layer:      { name: 'THE LAYER (vault floors)', share: 0 },   // (never picked by the seed: floorGen draws it for vault floors; the dev panel can force it)
  datamine:   { name: 'DATA MINE',   share: 0.1, lit: 0.1, dark: true, st: { T: [1, 2], L: 0.95, L2: 0.9, L3: 0.8, R: 0.5, B: 0.3 }, warehouse: 0, lab: 0, atrium: 0, servers: 0.7, servers2: 0.4, racksIn: 0.6, cubicles: 0, factory: 0, restroom: 0.1, plants: 0.02, statue: 0.05, breakroom: 0.1, ceo: 0, order: [0.2, 0.6], bsp: { stopArea: 120, stopChance: 0.25, bigChance: 0.02 }, ducts: 4, loops: [3, 5] },
  // THE MAZE (batch L4): big rooms, turned into mazes (ROOM_ODDS.maze); the weirder corps'
  maze:       { name: 'THE MAZE',    share: 0.06, lit: 0.3, st: { T: [1, 2], L: 0.6, L2: 0.4, R: 0.5 }, warehouse: 0, lab: 0, atrium: 0, servers: 0.1, servers2: 0, cubicles: 0.1, factory: 0, restroom: 0.1, plants: 0.05, statue: 0.2, order: [0.3, 0.7], bsp: { bigChance: 0.8, bigArea: 360 } },
  office:     { name: 'OFFICE',      share: 0.22, lit: 0.6, st: { T: [1, 2], L: 0.4, R: 0.4, B: 0.3 }, warehouse: 0, lab: 0.1, atrium: 0.7, servers: 0.4,  servers2: 0,   cubicles: 0.9,  factory: 0,    restroom: 0.5,  plants: 0.25, statue: 0.6, order: [0.45, 0.85], bsp: {} },
  industrial: { name: 'INDUSTRIAL',  share: 0.25, lit: 0.35, st: { T: [1, 1], L: 0.9, L2: 0.4, R: 0.5, B: 0.7 }, warehouse: 0.85, lab: 0.1, atrium: 0.05,  servers: 0.15, servers2: 0,   cubicles: 0.15, factory: 0.95, restroom: 0.35, plants: 0.05, statue: 0.1, order: [0.15, 0.55], bsp: { bigChance: 0.7, bigArea: 520 }, minRooms: 4 },
  // THE SORTING HUB (Greg, 2026-11-26): belts in and out of a middle room (sortingHub). Never picked by share: 1 in
  // 5 of the INDUSTRIAL floors (SORTING_CHANCE, in floorGen); the dev panel can force it. Its own belts, so no WAREHOUSE.
  sorting:    { name: 'THE SORTING HUB', share: 0, lit: 0.35, st: { T: [1, 1], L: 0.9, L2: 0.4, R: 0.5, B: 0.7 }, warehouse: 0, lab: 0, atrium: 0, servers: 0.1, servers2: 0, cubicles: 0.1, factory: 0.4, restroom: 0.3, plants: 0.05, statue: 0.05, order: [0.3, 0.7], bsp: { bigChance: 0.3, bigArea: 520, stopChance: 0.3 }, minRooms: 7 },   // (more, smaller rooms than an industrial: rooms for the belts to reach)
  data:       { name: 'DATA CENTER', share: 0.22, lit: 0.5, st: { T: [2, 3], L: 0.3, R: 0.4, B: 0.2 }, warehouse: 0.1, lab: 0.15, atrium: 0.1, servers: 0.95, servers2: 0.9, servers3: 0.5, racksIn: 0.5, cubicles: 0.2,  factory: 0.1,  restroom: 0.25, plants: 0.1,  statue: 0.3, order: [0.5, 0.9],   bsp: { bigChance: 0.4, bigArea: 450 } },
  lab:        { name: 'LAB',         share: 0.15, lit: 0.6, st: { T: [2, 2], L: 0.4, R: 0.6, B: 0.3 }, warehouse: 0.05, lab: 0.95, lab2: 0.7, atrium: 0.3, servers: 0.3, servers2: 0, cubicles: 0.15, factory: 0.05, restroom: 0.3, plants: 0.3, statue: 0.2, order: [0.4, 0.85], bsp: {} },
};
let buildingPick = 'auto';   // (the dev panel's and the viewer's choice: 'auto', or a key of BUILDINGS)
function pickBuilding(r) { const v = r(); if (buildingPick !== 'auto') return buildingPick; let acc = 0; for (const [k, b] of Object.entries(BUILDINGS)) { acc += b.share; if (v < acc) return k; } return 'office'; }
const BSP = {
  minW: 10, minH: 7,     // the smallest piece: a 7 x 5 room, and a gap round it for halls (a cell of gap on each side)
  stopArea: 190,         // a piece this small (in cells) may stop being cut: bigger rooms, fewer of them
  stopChance: 0.45,
  bigChance: 0.12,       // a piece up to bigArea may stop as one big hall (THE WAREHOUSE, THE CUBICLES later)
  bigArea: 400,
  emptyChance: 0,        // a piece left empty now and then (0.08 left big holes: empty 9x6 patches went 0.2 -> 1.8 a floor)
};
function bspRooms(r, order = 0, tweak = {}) {
  const P = Object.assign({}, BSP, tweak);   // (a building can change these: bigger rooms in an industrial one)
  const ri = (a, b) => a + Math.floor(r() * (b - a + 1)), rooms = [], links = [];
  const near = (A, B) => { let best = null, bd = 1e9; for (const a of A) for (const b of B) { const d = Math.hypot(a.cx - b.cx, (a.cy - b.cy) * 2); if (d < bd) { bd = d; best = [a, b]; } } return best; };
  function cut(x, y, w, h, depth, share = {}) {   // (share: what this piece's sibling did, to copy)
    const canV = w >= P.minW * 2, canH = h >= P.minH * 2;
    const big = depth >= 1 && w * h > P.stopArea && w * h <= P.bigArea && r() < P.bigChance;
    if (big || (!canV && !canH) || (depth >= 2 && w * h <= P.stopArea && r() < P.stopChance)) {
      if (depth >= 2 && r() < P.emptyChance) return [];
      // the room: most of the piece, a cell of gap inside its edges
      let rw = ri(Math.max(7, Math.floor((w - 2) * 0.6)), w - 2), rh = ri(Math.max(5, Math.floor((h - 2) * 0.6)), h - 2);
      let rx = x + 1 + ri(0, w - 2 - rw), ry = y + 1 + ri(0, h - 2 - rh);
      // order: the full height of the piece (it lines up with the room beside it), sometimes the full width too
      if (r() < order) { ry = y + 1; rh = h - 2; }
      if (r() < order * 0.6) { rx = x + 1; rw = w - 2; }
      if (big) { rx = x + 1; ry = y + 1; rw = w - 2; rh = h - 2; }   // (a big hall fills its piece)
      const o = { x: rx, y: ry, w: rw, h: rh, cx: rx + Math.floor(rw / 2), cy: ry + Math.floor(rh / 2), piece: { x, y, w, h }, big };
      rooms.push(o); return [o];
    }
    // cut across the longer side as it looks (a cell is about twice as tall as wide)
    const vert = canV && (!canH || (w * CHAR_W > h * LINE_H ? r() < 0.8 : r() < 0.2));
    let A, B;
    // order: cut at the line the sibling piece was cut at (same way, same place), so the rows run on across
    const same = share.vert === vert && share.at != null && r() < order, kids = {};
    if (vert) { let k = same ? share.at - x : ri(P.minW, w - P.minW); if (k < P.minW || k > w - P.minW) k = ri(P.minW, w - P.minW);
      share.vert = true; share.at = x + k; A = cut(x, y, k, h, depth + 1, kids); B = cut(x + k, y, w - k, h, depth + 1, kids); }
    else { let k = same ? share.at - y : ri(P.minH, h - P.minH); if (k < P.minH || k > h - P.minH) k = ri(P.minH, h - P.minH);
      share.vert = false; share.at = y + k; A = cut(x, y, w, k, depth + 1, kids); B = cut(x, y + k, w, h - k, depth + 1, kids); }
    if (A.length && B.length) links.push(near(A, B));
    return A.concat(B);
  }
  cut(0, 0, MW, MH, 0);
  return { rooms, links };
}
// THE LAYER (Greg, 2026-11-24): a vault floor laid out as one of the game's layers, to the cell. A layer is a 4 x 4 grid
// of nodes, each a 7 x 5 tile, gaps of 2 across and 1 down: 34 x 23, the whole board (docs/LAYOUT.md; engine/core.js
// TILE_W TILE_H GAP_X GAP_Y; engine/screen.js tileOrigin: x 1 + col * 9, y row * 6). Here each tile is a node's room:
// its border the walls, the 5 x 3 inside (where a layer draws the glyph) the floor; the gaps between are the halls, and
// the 2 spare columns a hall down each side. 8 to 12 nodes on cells drawn at random, the others empty (open floor), as a
// layer has (Greg, 2026-11-24: not every cell has one). One is the real one: the payload, behind a
// CAPTCHA half the time (its sticky note in another node). Others hold loot, a re-up, a GUARD (ICE), a terminal in a
// wall; the rest are empty, decoys. Patrols walk the halls, CAMs on node walls watch them, ducts run node to node, the
// fire exit's at the right-hand edge. The halls are dark; the nodes are lit. About 1 vault floor in 5 (LAYER_CHANCE),
// or the dev panel's building THE LAYER.
const LAYER_CHANCE = 0.2;
const LAYER_TILE = { w: 7, h: 5, gx: 2, gy: 1, x0: 1 };   // (the game's TILE_W, TILE_H, GAP_X, GAP_Y, and L.gx on a 36-wide board)
function floorLayer(seed, n) {
  const r = rngFrom(hashStr(seed + ':layer:' + n)), Ly = LAYER_TILE;
  const f = newFloor('THE LAYER'); f.building = 'layer'; f.order = 1; f.belts = []; f.beltAt = new Map(); f.beltPhase = 0; f.beltR = rngFrom(hashStr(seed + ':belts:' + n));
  f.halls = new Set(); f.junc = new Set(); f.stations = new Map(); f.captcha = new Map(); f.ptiles = new Map();
  // the halls: every cell; then the 16 tiles over them
  const big = { cells: [], set: new Set(), x: 0, y: 0, w: MW, h: MH, shape: 'box', role: 'hub', mid: { x: 18, y: 11 }, doors: [] };
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) set(f, x, y, '.');
  // (not every cell has a node, as in a layer: the game puts n nodes on cells drawn at random, n at most 12,
  // CONFIG.maxNodes (engine/run.js corpPlan, engine/layers.js genLayer). A vault floor is deep in: 8 to 12. An empty
  // cell is open floor, part of the halls.)
  const nodes = [], cellsUsed = shuffled([...Array(16).keys()], r).slice(0, 8 + Math.floor(r() * 5)).sort((a, b) => a - b);
  for (const cell of cellsUsed) { const row = Math.floor(cell / 4), col = cell % 4;
    const x0 = Ly.x0 + col * (Ly.w + Ly.gx), y0 = row * (Ly.h + Ly.gy);
    const o = { cells: [], set: new Set(), x: x0, y: y0, w: Ly.w, h: Ly.h, shape: 'box', role: 'side', type: 'node', mid: { x: x0 + 3, y: y0 + 2 }, row, col };
    for (let y = y0; y < y0 + Ly.h; y++) for (let x = x0; x < x0 + Ly.w; x++) {
      const inner = x > x0 && x < x0 + Ly.w - 1 && y > y0 && y < y0 + Ly.h - 1; set(f, x, y, inner ? '.' : '#');
      if (inner) { o.cells.push([x, y]); o.set.add(x + ',' + y); }
    }
    o.cx = o.mid.x; o.cy = o.mid.y;
    // its door: the middle of a side that faces a hall (not the board's top or bottom edge)
    const sides = [[x0, y0 + 2], [x0 + Ly.w - 1, y0 + 2]].concat(row > 0 ? [[x0 + 3, y0]] : [], row < 3 ? [[x0 + 3, y0 + Ly.h - 1]] : []);
    const [dx, dy] = sides[Math.floor(r() * sides.length)];
    set(f, dx, dy, '+'); o.doors = [{ x: dx, y: dy }];
    nodes.push(o);
  }
  // THE EMPTY CELLS (Greg, 2026-11-24): set pieces in the gaps. A layer floor is OFFICE (plants to hide in, a pair of
  // cubicles, pillars, benches, or bare) or INDUSTRIAL (about 1 in 3: a whole cell a block of machinery, else pillars or
  // benches). Each stays inside its 7 x 5, so the halls round it stay open. f.layerKind.
  f.layerKind = r() < 0.35 ? 'industrial' : 'office';
  const fills = {
    plants: (x0, y0) => { for (const [i, j] of [[1, 1], [5, 1], [1, 3], [5, 3]]) set(f, x0 + i, y0 + j, 'g'); set(f, x0 + 3, y0 + 2, 'g'); },
    cubicles: (x0, y0) => { for (const [i, j] of [[1, 1], [2, 1], [3, 1], [1, 2], [3, 3], [4, 3], [5, 3], [5, 2]]) set(f, x0 + i, y0 + j, 'd'); },
    pillars: (x0, y0) => { set(f, x0 + 2, y0 + 2, 'p'); set(f, x0 + 4, y0 + 2, 'p'); },
    benches: (x0, y0) => { for (let i = 2; i <= 4; i++) { set(f, x0 + i, y0 + 1, '='); set(f, x0 + i, y0 + 3, '='); } },
    machine: (x0, y0) => { for (let j = 0; j < Ly.h; j++) for (let i = 0; i < Ly.w; i++) set(f, x0 + i, y0 + j, 'm'); },
    bare: () => {},
  };
  const kinds = f.layerKind === 'industrial' ? ['machine', 'machine', 'pillars', 'benches', 'bare'] : ['plants', 'cubicles', 'cubicles', 'pillars', 'benches', 'bare'];
  for (let cell = 0; cell < 16; cell++) if (!cellsUsed.includes(cell)) fills[kinds[Math.floor(r() * kinds.length)]](Ly.x0 + (cell % 4) * (Ly.w + Ly.gx), Math.floor(cell / 4) * (Ly.h + Ly.gy));
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) if (at(f, x, y) === '.' && !nodes.some(o => o.set.has(x + ',' + y))) { big.cells.push([x, y]); big.set.add(x + ',' + y); }
  const rooms = [big, ...nodes];
  // the stairs up, the left-hand hall; the real node, the farthest from them; the fire exit, the right-hand hall
  f.up = { x: 0, y: 11 }; set(f, 0, 11, '<');
  const d = bfs(f, f.up.x, f.up.y);
  const real = nodes.slice().sort((a, b) => (d[b.mid.y][b.mid.x] || 0) - (d[a.mid.y][a.mid.x] || 0))[0];
  real.type = 'vault'; real.role = 'goal'; f.payload = { x: real.mid.x, y: real.mid.y };
  const others = shuffled(nodes.filter(o => o !== real), r);
  set(f, MW - 1, [5, 11, 17][Math.floor(r() * 3)], 'F');
  // in the other nodes, in this order while there are nodes left (7 at the fewest): loot, a GUARD (ICE), loot, the
  // terminal, a GUARD, the CAPTCHA's note, a re-up, loot, a GUARD; the rest empty, decoys
  const guardIn = o => { const dd = o.doors[0], ax = dd.x - o.mid.x, ay = dd.y - o.mid.y, [fx, fy] = Math.abs(ax) >= Math.abs(ay) * 2 ? [Math.sign(ax), 0] : [0, Math.sign(ay)];
    const g = pat([[o.mid.x, o.mid.y]], true); Object.assign(g, { guard: true, fx, fy, base: [fx, fy], tw: 0 }); f.pats.push(g); };
  const termIn = o => { const tx = o.x + 2 + Math.floor(r() * 3), ty = o.doors[0].y === o.y ? o.y + Ly.h - 1 : o.y;   // (in its top or bottom wall: not the door's)
    if (at(f, tx, ty) === '#') { set(f, tx, ty, 'T'); f.stations.set(tx + ',' + ty, { kind: 'T', used: false }); } };
  const noteIn = o => { if (r() >= 0.5) return; const at0 = wallStation(f, o, 'N', r); if (!at0) return;   // (half the time: the real node behind a CAPTCHA)
    f.stations.delete(at0 + ''); const opts = shuffled(CAPTCHA_GLYPHS, r).slice(0, 4), dd = real.doors[0]; f.captcha.set(dd.x + ',' + dd.y, { glyph: opts[Math.floor(r() * 4)], opts, locked: true, note: at0 + '' }); };
  const jobs = [o => wallStation(f, o, 'L', r), guardIn, o => wallStation(f, o, 'L', r), termIn, guardIn, noteIn, o => wallStation(f, o, 'R', r), o => wallStation(f, o, 'L', r), guardIn];
  others.forEach((o, i) => { if (jobs[i]) jobs[i](o); });
  // two patrols corner to corner through the halls; CAMs on node walls over the halls between the rows, looking down them
  for (const [a, b] of [[[0, 0], [MW - 1, MH - 1]], [[MW - 1, 0], [0, MH - 1]]]) { const p = route(f, a[0], a[1], b[0], b[1]); if (p && p.length > 6) f.pats.push(pat(p, false)); }
  for (const o of shuffled(nodes.filter(o => o.row < 3 && o !== real && at(f, o.x + 3, o.y + Ly.h - 1) === '#'), r).slice(0, 2)) f.cams.push(cam(f, o.x + 3, o.y + Ly.h - 1, Math.PI / 2));
  // ducts: node to node; the light: the nodes lit, the halls dark
  ducts(f, rooms, r, 2, d);
  f.lit = new Set(); for (const o of nodes) { o.lit = true; for (const [x, y] of o.cells) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) f.lit.add((x + i) + ',' + (y + j)); }
  f.rooms = rooms; f.roomOf = new Map(); for (const o of rooms) for (const [x, y] of o.cells) f.roomOf.set(x + ',' + y, o);
  return f;
}
/// THE ROOF (Greg, 2026-11-24; SNEAKERNET.md, Special floors): up the stairs from F1 (THE RING's bottom right). Outside: no
// halls, gravel, and things to hide behind. From the seed, more each time (Greg: "is the roof randomized at all?"):
//   - its SHAPE: the whole board less 0 to 2 corner notches (an L, a step). Its EDGE: a parapet (w, you see over it)
//     with gaps in it, open EDGE (o): step off and you fall, the run's over. Nothing else goes near it.
//   - its KIND: PLANT (AC units, a cooling tower, the water tank), GARDEN (planters to hide in, benches, statues),
//     SOLAR (rows of panels: low cover, lanes between), or MIXED (a bit of each).
//   - the stairwell HUT near a corner; THE HOVERPAD (H, 3 x 3) well away from it; 1 or 2 SHEDS (little rooms with a
//     door: a cache, a terminal or a re-up inside).
//   - its watchers: SEARCHLIGHTs (CAMs on the parapet, 2 or 3) and DRONEs (D, patrols that loop it, 1 or 2): more on a
//     bigger roof.
// Stand on the pad: CALL HOVER (loud: +1 ALERT, and everything up here heads for the pad), hold out HOVER_TURNS, then
// BOARD: out, the cleaner way (a clean job if nobody saw you). Not in S.floors: S.roof, S.onRoof (F()).
const HOVER_TURNS = 6;
const ROOF_KINDS = ['plant', 'garden', 'solar', 'mixed'];
function floorRoof(seed) {
  const r = rngFrom(hashStr(seed + ':roof')), ri = (a, b) => a + Math.floor(r() * (b - a + 1));
  const f = newFloor('THE ROOF'); f.roof = true; f.order = 1; f.litAll = true; f.halls = new Set(); f.junc = new Set(); f.stations = new Map(); f.captcha = new Map(); f.ptiles = new Map(); f.rooms = [];
  f.roofKind = ROOF_KINDS[Math.floor(r() * ROOF_KINDS.length)];
  // the shape: the board, less a notch or two out of its corners
  const inRoof = Array.from({ length: MH }, () => Array(MW).fill(true));
  for (const [cx, cy] of shuffled([[0, 0], [1, 0], [0, 1], [1, 1]], r).slice(0, ri(0, 2))) {
    const w = ri(6, 13), h = ri(4, 8), x0 = cx ? MW - w : 0, y0 = cy ? MH - h : 0;
    for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) inRoof[y][x] = false;
  }
  const isIn = (x, y) => inb(x, y) && inRoof[y][x];
  // the edge: a roof cell with outside (or the board's edge) next to it, 8 ways. Parapet, but for 2 to 4 gaps (open edge)
  const edge = [];
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) if (isIn(x, y)) {
    let out = false; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (!isIn(x + i, y + j)) out = true;
    if (out) edge.push([x, y]); else set(f, x, y, '.');
  }
  const gaps = shuffled(edge, r).slice(0, ri(2, 4));
  for (const [x, y] of edge) set(f, x, y, gaps.some(([gx, gy]) => Math.abs(gx - x) + Math.abs(gy - y) <= 2) ? 'o' : 'w');
  // free: a w x h block (and a cell of clear round it) all plain roof, and 2 or more from the edge
  const clear = (x0, y0, w, h, m = 1) => { for (let y = y0 - m; y < y0 + h + m; y++) for (let x = x0 - m; x < x0 + w + m; x++) if (at(f, x, y) !== '.') return false;
    for (let y = y0 - 2; y < y0 + h + 2; y++) for (let x = x0 - 2; x < x0 + w + 2; x++) if ('wo'.includes(at(f, x, y)) || !isIn(x, y)) return false; return true; };
  const place = (w, h, draw, tries = 60, near = null) => {
    for (let t = 0; t < tries; t++) {
      const x0 = near ? near[0] + ri(-4, 4) : ri(2, MW - 3 - w), y0 = near ? near[1] + ri(-3, 3) : ri(2, MH - 3 - h);
      if (clear(x0, y0, w, h)) { draw(x0, y0); return [x0, y0]; }
    }
    return null;
  };
  // the stairwell hut near a corner (its door on the side facing in), the pad well away from it
  const box = (x0, y0, w, h, door) => { for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) set(f, x, y, x === x0 || y === y0 || x === x0 + w - 1 || y === y0 + h - 1 ? '#' : '.'); set(f, door[0], door[1], '+'); };
  const hutAt = (x0, y0) => { const left = x0 < MW / 2; box(x0, y0, 5, 5, [left ? x0 + 4 : x0, y0 + 2]); set(f, x0 + 2, y0 + 2, '>'); f.down = { x: x0 + 2, y: y0 + 2 }; };
  let hut = null;
  for (const c of shuffled([[4, 3], [MW - 9, 3], [4, MH - 8], [MW - 9, MH - 8]], r)) { hut = place(5, 5, hutAt, 40, c); if (hut) break; }
  if (!hut) hut = place(5, 5, hutAt, 400);
  f.start = f.down;
  { const spots = [];
    for (let y = 2; y < MH - 4; y++) for (let x = 2; x < MW - 4; x++) if (clear(x, y, 3, 3)) spots.push([x, y, Math.hypot(x - f.down.x, (y - f.down.y) * 2)]);
    spots.sort((a, b) => b[2] - a[2]);
    const [px, py] = spots[Math.floor(r() * Math.max(1, Math.ceil(spots.length * 0.3)))] || [MW - 8, 10];
    for (let y = py; y < py + 3; y++) for (let x = px; x < px + 3; x++) set(f, x, y, 'H');
    f.pad = { x: px + 1, y: py + 1 }; }
  // sheds: little rooms with a door, something inside
  for (let k = 0, n = ri(1, 2); k < n; k++) {
    const w = ri(5, 7), h = ri(4, 5);
    place(w, h, (x0, y0) => {
      const sides = [[x0 + Math.floor(w / 2), y0], [x0 + Math.floor(w / 2), y0 + h - 1], [x0, y0 + Math.floor(h / 2)], [x0 + w - 1, y0 + Math.floor(h / 2)]];
      box(x0, y0, w, h, sides[Math.floor(r() * 4)]);
      const o = { cells: [], set: new Set(), x: x0, y: y0, w, h, shape: 'box', role: 'side', type: 'shed', mid: { x: x0 + Math.floor(w / 2), y: y0 + Math.floor(h / 2) } };
      for (let y = y0 + 1; y < y0 + h - 1; y++) for (let x = x0 + 1; x < x0 + w - 1; x++) { o.cells.push([x, y]); o.set.add(x + ',' + y); }
      f.rooms.push(o); wallStation(f, o, ['L', 'T', 'R'][Math.floor(r() * 3)], r);
    });
  }
  // the kind's things
  const fill = (w, h, c, n) => { for (let k = 0; k < n; k++) place(w, h, (x0, y0) => { for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) set(f, x, y, c); }); };
  const kind = f.roofKind;
  if (kind === 'plant') { fill(4, 3, 'm', 1); fill(3, 3, 'm', 1); for (let k = 0; k < 9; k++) fill(2, 1 + Math.floor(r() * 2), 'p', 1); fill(1, 1, '=', 3); }
  if (kind === 'garden') { for (let k = 0; k < 6; k++) fill(2, 2, 'g', 1); fill(3, 1, '=', 4); fill(1, 1, 'u', 2); }
  if (kind === 'solar') { const rows = ri(3, 5); for (let k = 0; k < rows; k++) fill(ri(6, 10), 1, 's', 1); fill(2, 1, 'p', 3); }
  if (kind === 'mixed') { fill(4, 3, 'm', 1); for (let k = 0; k < 5; k++) fill(2, 1 + Math.floor(r() * 2), 'p', 1); fill(1, 1, '=', 4); fill(2, 2, 'g', 2); fill(1, 1, 'u', 2); }
  // the watchers: drones loop the roof (an outer ring, and an inner one on a big roof); searchlights on the parapet
  const area = inRoof.flat().filter(Boolean).length, big = area > 760;   // (big: no notches, or hardly)
  const nearCell = (tx, ty) => { let best = null, bd = 1e9; for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) if (at(f, x, y) === '.' && isIn(x, y)) { const d = Math.hypot(x - tx, (y - ty) * 2); if (d < bd) { bd = d; best = [x, y]; } } return best; };
  const loopAt = inset => { const pts = [[inset, inset], [MW - 1 - inset, inset], [MW - 1 - inset, MH - 1 - inset], [inset, MH - 1 - inset]].map(([x, y]) => nearCell(x, y)), out = [];
    for (let i = 0; i < 4; i++) { const a = pts[i], b = pts[(i + 1) % 4], p = a && b && route(f, a[0], a[1], b[0], b[1]); if (!p) return null; out.push(...p.slice(i ? 1 : 0)); }
    out.pop(); return out.length > 8 ? out : null; };
  for (const inset of big ? [2, 7] : [2]) { const l = loopAt(inset); if (l) { const d = pat(l, true); d.drone = true; d.i = Math.floor(r() * l.length); [d.x, d.y] = l[d.i]; f.pats.push(d); } }
  const walls = shuffled(edge.filter(([x, y]) => at(f, x, y) === 'w' && D4.some(([i, j]) => at(f, x + i, y + j) === '.')), r);
  const lights = [];
  for (const [x, y] of walls) { if (lights.length >= (big ? 3 : 2)) break; if (lights.some(([a, b]) => Math.hypot(a - x, (b - y) * 2) < 20)) continue; lights.push([x, y]); f.cams.push(cam(f, x, y, Math.atan2((MH / 2 - y) * 2, MW / 2 - x))); }
  return f;
}
function callHover(f) {
  S.hover = HOVER_TURNS;
  for (const p of f.pats) if (!p.dead && !(p.ko > 0)) { p.chase = HOVER_TURNS + 6; p.lx = f.pad.x; p.ly = f.pad.y; }
  heatUp(f, 'you call the hover. it\'s loud. ' + HOVER_TURNS + ' turns: hold out.');
  tick(); look(); draw();
}
function floorGen(seed, n, last, bk0 = null, depth = 0) {
  // THE LAYER: a vault floor now and then (its own draw, so the other floors come out as they did), or picked
  if (last && (bk0 === 'layer' || (!bk0 && buildingPick === 'layer') || (!bk0 && buildingPick === 'auto' && rngFrom(hashStr(seed + ':layer?' + n))() < LAYER_CHANCE))) return floorLayer(seed, n);
  if (bk0 === 'layer') bk0 = 'office';   // (not a vault floor: an office)
  const r = rngFrom(hashStr(seed + ':' + n)), ri = (a, b) => a + Math.floor(r() * (b - a + 1));
  // the building: picked once (a retry below is the same building: picking it each time let a building whose floors
  // fail more often, industrial, lose out to the others)
  let bk = bk0 || pickBuilding(r); if (bk === 'layer') bk = 'office';   // (THE LAYER is a vault floor only: an office above it)
  // THE SORTING HUB: an INDUSTRIAL floor, now and then (its own draw, so the other floors come out as they did)
  if (!bk0 && bk === 'industrial' && buildingPick === 'auto' && rngFrom(hashStr(seed + ':sorting?' + n))() < SORTING_CHANCE) bk = 'sorting';
  const B = BUILDINGS[bk];
  for (let tries = 0; tries < 40; tries++) {
    const f = newFloor(last ? 'THE VAULT' : 'THE STACKS'), st = r();
    f.building = bk; f.belts = []; f.beltAt = new Map(); f.beltPhase = 0;
    f.beltR = rngFrom(hashStr(seed + ':belts:' + n));   // (the belts' own draws, in play: the same seed plays the same)
    f.order = st < B.order[0] ? ORDER.orderly[1] : st < B.order[1] ? ORDER.mixed[1] : ORDER.messy[1];
    const { rooms, links } = bspRooms(r, f.order, B.bsp);
    if (rooms.length < (B.minRooms || 5)) continue;
    rooms.forEach(o => { shapeRoom(o, r); drawRoom(f, o); });
    rooms.sort((a, b) => a.cx - b.cx || a.cy - b.cy);   // (rooms[0], the leftmost, gets the stairs up)
    // a loop or two: a pair of near rooms the cuts didn't join
    const joined = new Set(links.map(([a, b]) => rooms.indexOf(a) + '-' + rooms.indexOf(b)).concat(links.map(([a, b]) => rooms.indexOf(b) + '-' + rooms.indexOf(a))));
    const near = [];
    rooms.forEach((a, i) => rooms.forEach((b, j) => { if (i < j && !joined.has(i + '-' + j)) near.push([a, b, Math.hypot(a.cx - b.cx, (a.cy - b.cy) * 2)]); }));
    near.sort((p, q) => p[2] - q[2]);
    { const lp = B.loops || [1, 2]; for (const [a, b] of shuffled(near.slice(0, lp[1] + 2), r).slice(0, ri(lp[0], lp[1]))) links.push([a, b]); }   // (B.loops: a DATA MINE has more)
    const halls = new Set();
    if (!links.slice(0, rooms.length - 1).every(([a, b]) => hall(f, a, b, r, halls))) continue;   // (the chain has to join up)
    for (const [a, b] of links.slice(rooms.length - 1)) hall(f, a, b, r, halls);
    { const d0 = bfs(f, rooms[0].mid.x, rooms[0].mid.y, c => T[c].walk && !T[c].duct || c === 'p'); if (!rooms.every(o => o.cells.every(([x, y]) => d0[y][x]))) continue; }   // (every cell of every room: a split's far chamber too)
    // the start (the stairs up) and the goal (the stairs down, or the payload): the room farthest from it by walking
    const first = rooms[0], dist = bfs(f, first.mid.x, first.mid.y);
    const far = rooms.slice(1).sort((a, b) => (dist[b.mid.y][b.mid.x] || 0) - (dist[a.mid.y][a.mid.x] || 0))[0];
    if (!dist[far.mid.y][far.mid.x]) continue;   // (not joined up: try again)
    roomRoles(f, rooms, first, far);
    if (last) vaultRoom(f, rooms, far, first, dist);   // (F3's goal: THE VAULT, one way in)
    pruneHalls(f, halls);                               // (halls that lead nowhere now, gone, and their doors)
    roomRoles(f, rooms, first, far);                    // (so again: a room's doors may have changed)
    closets(f, rooms, halls, r);                        // (closets on rooms and off halls, nooks off halls)
    f.halls = halls; f.junc = junctions(f, halls);
    if (bk === 'sorting' && !sortingHub(f, rooms, r)) continue;   // (THE SORTING HUB: its belts first, before the rooms fill)
    // (the big-room types take turns going first: one floor's best room is a server farm, another's the cubicles or
    // the factory)
    // (batch K: the big new rooms take turns with these, at random places in the order, from their own draws (rr2):
    // the seeds' floors changed with it, 2026-11-25)
    const rr2 = rngFrom(hashStr(seed + ':rooms2')), fills = shuffled([[serverFarm, B.servers], [cubicles, B.cubicles], [factory, B.factory], [lab, B.lab || 0], [atrium, B.atrium || 0], [warehouse, B.warehouse || 0]], r);
    for (const k of bigRoomsFor(bk, rr2)) fills.splice(Math.floor(rr2() * (fills.length + 1)), 0, [() => fillRoom(k, f, rooms, rr2), 1]);
    fills.splice(Math.floor(rr2() * (fills.length + 1)), 0, [() => placeSetRoom(f, rooms, rr2, bk), 1]);   // (batch M4: a set room takes its turn too)
    for (const [fill, p] of fills) fill(f, rooms, r, p);
    lab(f, rooms, r, B.lab2 || 0);   // (a LAB building's second)
    serverFarm(f, rooms, r, B.servers2 || 0, 8, 6); serverFarm(f, rooms, r, B.servers3 || 0, 8, 6);   // (a data center's second and third)
    restroom(f, rooms, r, B.restroom); breakRoom(f, rooms, r, B.breakroom ?? 0.35); ceoOffice(f, rooms, r, B.ceo ?? 0.25); if (last) trashRoom(f, rooms, r); decor(f, rooms, r, B);
    moreRooms(f, rooms, rr2, bk);   // (batch K's small rooms: after the rest)
    // pillars in the big rooms (not in a room with a type: it has its own things)
    // (only where the room's floor is all round it: a pillar never closes a gap or a corner; and never one that, with a
    // plant already in the corner, shuts a cell in: R75 F2)
    const pillar = (o, x, y) => { if ([[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].every(([i, j]) => o.set.has((x + i) + ',' + (y + j))) && at(f, x, y) === '.') { set(f, x, y, 'p'); if (!roomJoined(f, o)) set(f, x, y, '.'); } };
    for (const o of rooms) if (!o.type && o.w >= 10 && o.h >= 6 && r() < (o.big ? 0.9 : 0.6) && (o.shape === 'box' || o.shape === 'cut')) for (let i = o.x + 2; i < o.x + o.w - 2; i += 3) { pillar(o, i, o.y + 2); if (o.h >= 7) pillar(o, i, o.y + o.h - 3); }
    const spot = o => { for (let k = 0; k < 30; k++) { const [x, y] = o.cells[ri(0, o.cells.length - 1)]; if (at(f, x, y) === '.') return { x, y }; } return { x: o.mid.x, y: o.mid.y }; };
    f.up = spot(first); set(f, f.up.x, f.up.y, '<');
    if (last) {
      f.payload = vaultSpot(f, far, r);
      const wall = outerWall(f, rooms.filter(o => o !== first && o !== far), r); if (wall) set(f, wall.x, wall.y, 'F');
    } else {
      f.down = spot(far); set(f, f.down.x, f.down.y, '>');
      const mid = rooms.filter(o => o !== first && o !== far);
      const cl = mid.filter(o => o.role === 'closet'), pool = cl.length && r() < 0.5 ? cl : mid;   // (a closet half the time)
      if (pool.length) { const o = pool[ri(0, pool.length - 1)], s = spot(o); set(f, s.x, s.y, 'K'); }
    }
    ducts(f, rooms, r, B.ducts || (last ? 1 : 2), dist);
    placeStations(f, rooms, r, B.st);
    placeCaptcha(f, rooms, r, B.captcha ?? 0.4);   // (after the stations: its note goes on a wall, as they do)
    placeHoneypot(f, r, B.honeypot ?? 0.15);
    lightRooms(f, rooms, r, B.lit, B.dark);
    // CAMs and patrols, placed with purpose (placeCams, placePats); a few goes till the way through is watched
    const goal = f.payload || f.down, way = route(f, f.up.x, f.up.y, goal.x, goal.y) || [];
    for (let k = 0; k < 12; k++) {
      f.cams = []; f.pats = [];
      placeCams(f, rooms, r, last ? 3 : 2, way);
      placePats(f, rooms, r, last ? 2 : 1, first, spot);
      if (watched(f, way)) break;
    }
    placeGuard(f, rooms, r, way, first); ceoCam(f, rooms); placeTiles(f, r, way);
    placeBoxes(f, rooms, way, seed); placeLocks(f, rooms, seed); placeCrowd(f, rooms, seed, bk);   // (batch G: their own draws, so the seeds' floors don't change)
    f.rooms = rooms; f.roomOf = new Map(); for (const o of rooms) for (const [x, y] of o.cells) f.roomOf.set(x + ',' + y, o);
    return f;
  }
  // (40 goes and nothing: the seed again, a little changed; after 3 of those, an office, whose floors always come)
  if (depth >= 8) throw new Error('floorGen: no floor for ' + seed);
  return floorGen(seed + 'x', n, last, depth >= 3 ? 'office' : bk, depth + 1);
}
// A hall from a to b: a door on the side of each room that faces the other (not by a corner), and between them a path
// through the empty space (and halls already there): it goes round rooms, likes straight runs, and keeps off walls.
function hall(f, a, b, r, halls) {
  // order: two rooms side by side (or one over the other) that overlap get their doors on the same row (column),
  // facing, so the hall runs straight from one to the other
  let wa = null, wb = null;
  if (r() < (f.order || 0)) {
    const lo = (p, q) => Math.max(p, q), span = (o, ax) => ax === 'y' ? [o.y + 2, o.y + o.h - 3] : [o.x + 2, o.x + o.w - 3];
    const side = a.x + a.w <= b.x ? ['e', 'w', 'y'] : b.x + b.w <= a.x ? ['w', 'e', 'y'] : a.y + a.h <= b.y ? ['s', 'n', 'x'] : b.y + b.h <= a.y ? ['n', 's', 'x'] : null;
    if (side) { const [p0, p1] = span(a, side[2]), [q0, q1] = span(b, side[2]), m0 = lo(p0, q0), m1 = Math.min(p1, q1);
      if (m0 <= m1) { const at0 = m0 + Math.floor(r() * (m1 - m0 + 1)); wa = { side: side[0], at: at0 }; wb = { side: side[1], at: at0 }; } }
  }
  let da = doorOn(f, a, b, r, halls, wa), db = doorOn(f, b, a, r, halls, wb);
  if (!da || !db) return false;
  const path = routeHall(f, da, db, halls);
  if (!path) return false;
  set(f, da.x, da.y, '+'); set(f, db.x, db.y, '+');
  for (const [x, y] of path) { set(f, x, y, '.'); halls.add(x + ',' + y); }
  return true;
}
function doorOn(f, o, to, r, halls, want) {   // (want: { side, at }: that side, at that row or column, if it can)
  const dx = to.cx - o.cx, dy = to.cy - o.cy, horiz = Math.abs(dx) > Math.abs(dy) * 1.5;
  const sides = horiz ? [dx > 0 ? 'e' : 'w', dy > 0 ? 's' : 'n'] : [dy > 0 ? 's' : 'n', dx > 0 ? 'e' : 'w'];
  if (want) sides.unshift(want.side);
  const free = (x, y) => at(f, x, y) === ' ' || halls.has(x + ',' + y), wallish = (x, y) => '#+'.includes(at(f, x, y));
  const DIR = { n: [0, -1], s: [0, 1], e: [1, 0], w: [-1, 0] };
  for (const sd of sides) {
    // a wall cell on that side of one of the room's floor cells, open beyond it, and not by a corner (the room's floor
    // goes on along the wall both ways, and so does the wall)
    const [dx2, dy2] = DIR[sd], px = dy2 ? 1 : 0, py = dx2 ? 1 : 0, opts = [];
    for (const [cx, cy] of o.cells) {
      const x = cx + dx2, y = cy + dy2, ox = x + dx2, oy = y + dy2;
      if (at(f, cx, cy) !== '.' || !wallish(x, y) || !free(ox, oy)) continue;
      if (!o.set.has((cx + px) + ',' + (cy + py)) || !o.set.has((cx - px) + ',' + (cy - py)) || !wallish(x + px, y + py) || !wallish(x - px, y - py)) continue;
      if (at(f, x, y) !== '+' && (at(f, x + px, y + py) === '+' || at(f, x - px, y - py) === '+')) continue;   // (never a new door right beside a door: use that one)
      opts.push({ x, y, ox, oy, door: at(f, x, y) === '+' });
    }
    if (want && sd === want.side && !want.tried) { want.tried = true; const hit = opts.find(p => (sd === 'n' || sd === 's' ? p.x : p.y) === want.at); if (hit) return hit; continue; }   // (no door there: on as usual)
    const old = opts.filter(p => p.door);   // a door already on that side: share it
    if (old.length) return old[0];
    if (opts.length) return opts[Math.floor(r() * opts.length)];
  }
  return null;
}
// the cheapest path: 1 a step, +3 a turn, +2 next to a wall (bucket queue over x, y and the way you're going).
// A door that has a hall already: the new one joins that hall wherever it meets it (Greg, 2026-11-23, seed 9SYPUX: one
// ran on beside the other to the same door, and no junction showed). So it starts from anywhere on the hall at its own
// door, and stops at the first cell of the hall at the other: a junction, not two halls side by side.
function routeHall(f, s, t, halls) {
  const ok = (x, y) => inb(x, y) && (at(f, x, y) === ' ' || halls.has(x + ',' + y) || (x === t.ox && y === t.oy));
  const nearWall = (x, y) => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([i, j]) => '#+'.includes(at(f, x + i, y + j)));
  // (a new cell beside a hall that's there already costs a lot: two halls side by side read as one wide one)
  const nearHall = (x, y) => !halls.has(x + ',' + y) && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([i, j]) => halls.has((x + i) + ',' + (y + j)));
  const D = [[1, 0], [-1, 0], [0, 1], [0, -1]], best = new Map(), from = new Map(), buckets = [[]];
  // the hall a door's outside cell is on (all of it, joined), or just that cell
  const joined = (x, y) => { if (!halls.has(x + ',' + y)) return [[x, y]]; const out = [[x, y]], seen = new Set([x + ',' + y]);
    for (let i = 0; i < out.length; i++) for (const [a, b] of D) { const k = (out[i][0] + a) + ',' + (out[i][1] + b); if (halls.has(k) && !seen.has(k)) { seen.add(k); out.push([out[i][0] + a, out[i][1] + b]); } } return out; };
  const goal = new Set(joined(t.ox, t.oy).map(([x, y]) => x + ',' + y));
  for (const [x, y] of joined(s.ox, s.oy)) { buckets[0].push([x, y, -1]); best.set(x + ',' + y + ',-1', 0); }
  for (let cost = 0; cost < buckets.length && cost < 600; cost++) for (const [x, y, d] of buckets[cost] || []) {
    if (best.get(x + ',' + y + ',' + d) !== cost) continue;
    if (goal.has(x + ',' + y)) { const path = []; let k = x + ',' + y + ',' + d; while (k) { const [px, py] = k.split(',').map(Number); path.unshift([px, py]); k = from.get(k); } return path; }
    D.forEach(([i, j], nd) => {
      const nx = x + i, ny = y + j; if (!ok(nx, ny)) return;
      const c = cost + 1 + (d >= 0 && d !== nd ? 3 : 0) + (nearWall(nx, ny) && !(nx === t.ox && ny === t.oy) ? 2 : 0) + (nearHall(nx, ny) ? 8 : 0), key = nx + ',' + ny + ',' + nd;
      if (best.has(key) && best.get(key) <= c) return;
      best.set(key, c); from.set(key, x + ',' + y + ',' + d); (buckets[c] = buckets[c] || []).push([nx, ny, nd]);
    });
  }
  return null;
}
const corner = (f, x, y) => { const w = (i, j) => '#+'.includes(at(f, i, j)); return (w(x - 1, y) || w(x + 1, y)) && (w(x, y - 1) || w(x, y + 1)); };
// a wall cell on the outside of one of these rooms (void beyond it): the fire exit
function outerWall(f, rooms, r) {   // (a wall cell with the room's floor on one side and nothing on the other)
  for (const o of shuffled(rooms, r)) {
    const opts = [];
    for (const [cx, cy] of o.cells) for (const [dx, dy] of [[0, -1], [0, 1], [1, 0], [-1, 0]]) { const x = cx + dx, y = cy + dy; if (at(f, cx, cy) === '.' && at(f, x, y) === '#' && at(f, x + dx, y + dy) === ' ') opts.push({ x, y }); }
    if (opts.length) return opts[Math.floor(r() * opts.length)];
  }
  return null;
}
// THE DUCTS (Greg, 2026-11-23): a layer under the floor. A vent is a hatch anywhere in a room's floor; the duct runs
// under anything (rooms, halls, walls) to a vent in another room, with a bend or two. f.ducts: [{ cells, known }];
// f.under: cell -> the ducts there (two where they cross). A duct is known (drawn as a tint) once you've seen one of its vents. In one: engine of use().
// THE VAULT's duct (Greg, 2026-11-23): on F3, half the time the duct runs into the vault: a second way in, over the
// guarded door. Never from the start room, nor from a room close to it (its walk from the start: a third of the vault's
// at least), so it has to be found. The other half, no duct reaches the vault.
const VAULT_DUCT = 0.5;
function ducts(f, rooms, r, n, dist) {
  const vault = rooms.find(o => o.type === 'vault'), start = rooms.find(o => o.role === 'start');
  const walk = o => dist ? dist[o.mid.y][o.mid.x] || 0 : 0;
  const toVault = vault && r() < VAULT_DUCT, farEnough = o => o !== start && (!vault || walk(o) >= walk(vault) / 3);
  const ventAt = o => { for (let k = 0; k < 30; k++) { const [x, y] = o.cells[Math.floor(r() * o.cells.length)];
    if (at(f, x, y) === '.' && !(f.payload && f.payload.x === x && f.payload.y === y)) return { x, y }; } return null; };
  for (let d = 0, tries = 0; d < n && tries < 40; tries++) {
    let a = rooms[Math.floor(r() * rooms.length)], b = rooms[Math.floor(r() * rooms.length)];
    if (toVault && d === 0 && tries < 30) { a = vault; const opts = rooms.filter(o => o !== vault && farEnough(o)); if (!opts.length) continue; b = opts[Math.floor(r() * opts.length)]; }
    if (a === b) continue;
    if (vault && (a === vault || b === vault) && (a === start || b === start)) continue;   // (never the start room to the vault)
    if (vault && !toVault && (a === vault || b === vault)) continue;   // (the vault gets its duct only when it's its turn: VAULT_DUCT)
    const va = ventAt(a), vb = ventAt(b); if (!va || !vb) continue;
    // a Z: across to a middle column, down, across (or down, across, down)
    const cells = [], add = (x, y) => { const l = cells[cells.length - 1]; if (!l || l[0] !== x || l[1] !== y) cells.push([x, y]); };
    const walk = (x0, y0, x1, y1) => { for (let x = x0; x !== x1; x += Math.sign(x1 - x0)) add(x, y0); for (let y = y0; y !== y1; y += Math.sign(y1 - y0)) add(x1, y); add(x1, y1); };
    if (r() < 0.5) { const mx = Math.min(va.x, vb.x) + Math.floor(r() * (Math.abs(va.x - vb.x) + 1)); walk(va.x, va.y, mx, va.y); walk(mx, va.y, mx, vb.y); walk(mx, vb.y, vb.x, vb.y); }
    else { const my = Math.min(va.y, vb.y) + Math.floor(r() * (Math.abs(va.y - vb.y) + 1)); walk(va.x, va.y, va.x, my); walk(va.x, my, vb.x, my); walk(vb.x, my, vb.x, vb.y); }
    if (cells.length < 8) continue;
    // (not alongside another duct: side by side they read as one, and you'd step from one to the other. Crossing is fine.)
    if (cells.filter(([x, y]) => !f.under.has(x + ',' + y) && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([i, j]) => f.under.has((x + i) + ',' + (y + j)))).length > 2) continue;
    set(f, va.x, va.y, 'v'); set(f, vb.x, vb.y, 'v');
    const duct = { cells, known: false }; f.ducts.push(duct);
    for (const [x, y] of cells) { const k = x + ',' + y; f.under.set(k, (f.under.get(k) || []).concat(duct)); }
    d++;
  }
}
// two cells on the same duct (a step in a duct, and a pipe's join, only go along one; where two cross, you can switch)
const ductLink = (f, x0, y0, x1, y1) => { const a = f.under.get(x0 + ',' + y0) || [], b = f.under.get(x1 + ',' + y1) || []; return a.some(d => b.includes(d)); };
// a duct cell's pipe: joins to its neighbours on the same duct (the same order as wallGlyph)
function pipeGlyph(f, x, y) {
  const u = (i, j) => ductLink(f, x, y, i, j);
  const k = (u(x, y - 1) ? 1 : 0) | (u(x, y + 1) ? 2 : 0) | (u(x + 1, y) ? 4 : 0) | (u(x - 1, y) ? 8 : 0);
  return ['═', '║', '║', '║', '═', '╚', '╔', '╠', '═', '╝', '╗', '╣', '═', '╩', '╦', '╬'][k];
}
// Where halls meet or split: a hall cell with 3 or 4 ways on (a door counts), and not inside a 2 x 2 of floor (where two
// halls do still run side by side, every cell has 3 ways on: no mark there). draw() shows them as JUNC_GLYPH.
const JUNC_GLYPH = 'o', HALL_GLYPH = ':';   // (a hall's floor, and where halls meet: the floor's color)
function junctions(f, halls) {
  const J = new Set(), w = (x, y) => T[at(f, x, y)].walk && !T[at(f, x, y)].duct;
  for (const k of halls) {
    const [x, y] = k.split(',').map(Number);
    if ([[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([i, j]) => w(x + i, y + j)).length < 3) continue;
    if ([[-1, -1], [1, -1], [-1, 1], [1, 1]].some(([i, j]) => w(x + i, y) && w(x, y + j) && w(x + i, y + j))) continue;
    J.add(k);
  }
  return J;
}
// walking distance from a cell (patrols' and the generator's)
function bfs(f, sx, sy, ok = c => T[c].walk && !T[c].duct) {
  const d = Array.from({ length: MH }, () => Array(MW).fill(0)), q = [[sx, sy]]; d[sy][sx] = 1;
  while (q.length) { const [x, y] = q.shift(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy; if (inb(nx, ny) && !d[ny][nx] && ok(at(f, nx, ny))) { d[ny][nx] = d[y][x] + 1; q.push([nx, ny]); } } }
  return d;
}
function route(f, sx, sy, tx, ty, ok) {
  const d = bfs(f, sx, sy, ok); if (!d[ty][tx]) return null;
  const path = [[tx, ty]]; let x = tx, y = ty;
  while (d[y][x] > 1) { for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy; if (inb(nx, ny) && d[ny][nx] === d[y][x] - 1) { x = nx; y = ny; break; } } path.unshift([x, y]); }
  return path;
}

// ---------- what moves ----------
// CAM: a cone (60 degrees, 7 cells) that sweeps 60 degrees each way, 30 a turn. Seen 2 turns running: an alert.
const cam = (f, x, y, a) => ({ x, y, base: a, a, k: 0, seen: 0, rest: 0 });
// PATROL: walks its path (a loop, or there and back). It sees 5 cells ahead in a 90-degree cone; seeing you, it
// comes after you for a while. On you: -1 INT, and it's stunned 3 turns.
const pat = (path, loop) => ({ path, loop, i: 0, d: 1, x: path[0][0], y: path[0][1], fx: 1, fy: 0, chase: 0, lx: 0, ly: 0, stun: 0 });
// a cell is in a cone from (x, y): within range (a cell is about twice as tall as wide: dy counts double) and angle
function inCone(f, x, y, a, half, range, tx, ty) {
  const dx = tx - x, dy = (ty - y) * 2, d = Math.hypot(dx, dy);
  if (d === 0 || d > (litAt(f, tx, ty) ? range : Math.min(range, DARK_SEE))) return false;   // (in the dark, close up only)
  // (the angle on screen too: dy counts double, so a cone looks as wide up and down as across. Greg, 2026-11-24;
  // camSweeps does the same)
  let diff = Math.atan2(dy, dx) - a; diff = Math.atan2(Math.sin(diff), Math.cos(diff));
  if ((T[at(f, tx, ty)].hide || (f.crowdAt && f.crowdAt.has(tx + ',' + ty))) && !(S && S.boxMoved && tx === S.x && ty === S.y) && Math.max(Math.abs(tx - x), Math.abs(ty - y)) > 1) return false;   // (in plant beds, or a CROWD: hidden; a box you're walking in: not)
  return Math.abs(diff) <= half && losLow(f, x, y, tx, ty);
}
// THE COVER LINE (Greg, 2026-11-25): stepping into cover says so on the message line ("desks: half cover."), once (not every step along a
// row of desks). FULL: in a plant (`hide`, inCone: hidden unless right by you). HALF: next to low cover (`low`,
// losLow: it hides you only from a watcher on its far side). Both rules live in inCone / losLow; this only names them.
function coverNote(f, quiet) {
  let note = null, key = null;
  const c = at(f, S.x, S.y);
  if (T[c].hide) { key = 'full:' + c; note = INFO[c][0].toLowerCase() + ': full cover.'; }
  else for (let j = -1; j <= 1 && !key; j++) for (let i = -1; i <= 1 && !key; i++) {
    const d = at(f, S.x + i, S.y + j);
    if ((i || j) && T[d] && T[d].low) { key = 'half:' + d; note = INFO[d][0].toLowerCase() + ': half cover.'; }
  }
  if (key && key !== S.coverKey && quiet) say(note, C.green);
  S.coverKey = key;
}
// LOW COVER (Greg, 2026-11-23): desks. You see over them (look() uses los). A CAM or a patrol sees over them too, unless
// what it's looking at is right next to one, on the far side: crouched behind it. (inCone and camSweeps use this.)
function losLow(f, x0, y0, x1, y1) {
  let dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1, err = dx + dy, x = x0, y = y0;
  for (;;) {
    if (x === x1 && y === y1) return true;
    if (!(x === x0 && y === y0)) { if (opaque(f, x, y)) return false; if (T[at(f, x, y)].low && Math.max(Math.abs(x - x1), Math.abs(y - y1)) <= 1) return false; }
    const e2 = 2 * err; if (e2 >= dy) { err += dy; x += sx; } if (e2 <= dx) { err += dx; y += sy; }
  }
}
// line of sight: no opaque cell between (the end cell itself may be a wall: you see walls)
function los(f, x0, y0, x1, y1) {
  let dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1, err = dx + dy, x = x0, y = y0;
  for (;;) {
    if (x === x1 && y === y1) return true;
    if (!(x === x0 && y === y0) && opaque(f, x, y)) return false;
    const e2 = 2 * err; if (e2 >= dy) { err += dy; x += sx; } if (e2 <= dx) { err += dx; y += sy; }
  }
}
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
const MAX_INT = 4;
// CLOCKS (Greg, 2026-11-24). The way in: no clock, unless TIMED (a mode: the dev panel, or T): then each floor gets its
// own, FLOOR_PACE times its quickest route (stairs to stairs, or to the payload). The way out: the ALARM, OUT_PACE
// times the quickest way out from the payload (outTurns: the nearest exit, up the stairs if need be), plus OUT_SPARE.
// Tripping the alarm (the ALERT meter full: heatUp) starts TRIP_TURNS on that floor: run out, and a new patrol comes
// in by the stairs (TRIP_MAX a floor). A TERMINAL's ALARM OFF stops it.
const FLOOR_PACE = 3, OUT_PACE = 1.5, OUT_SPARE = 10, TRIP_TURNS = 20, TRIP_MAX = 2;
const HEAT_MAX = 3, HEAT_FADE = 30;   // the ALERT meter (heatUp): its length, and the quiet turns it takes to drop 1
const STEP_MS = 110;
const DECRYPT_MS = 500;   // a floor's name, and the end screen's heading, decrypt in (the game's FX.decrypt)
const PAT_HALF = Math.PI * 25 / 180, PAT_RANGE = 10;   // a patrol's view: 50 degrees wide (Greg, 2026-11-24; was 90), the way it last stepped (draw() shows it)
const PAT_PACE = 2;         // a patrol on its round steps once every PAT_PACE turns (1 = every turn)
const KO_TURNS = 30;       // a TAKEDOWN: how long a patrol's out   // how long the @ takes to slide one step
let S;
// the clock toggle (a demo aid, Greg 2026-11-23): off, the turn count and the alarm stand still, so nothing traces you.
// Cams and patrols still move. It stays as you set it across new runs.
let clockOff = false;
let devReveal = false;   // the dev panel's "show all"
function toggleClock() { clockOff = !clockOff; say(clockOff ? 'the clock is paused: no trace, no alarm countdown.' : 'the clock is running.', C.money); draw(); }
// TIMED (a mode, remembered): the way in has a clock per floor
let timed = false; try { timed = localStorage.getItem('neon.sneakernet.timed') === '1'; } catch (e) { /* private mode */ }
function toggleTimed() {
  timed = !timed; try { localStorage.setItem('neon.sneakernet.timed', timed ? '1' : '0'); } catch (e) { /* private mode */ }
  if (S) floorClock(F());
  say(timed ? 'TIMED: each floor has a clock.' : 'untimed: no clock on the way in.', C.money); draw();
}
// a floor's clock, set the first time you're on it in TIMED: FLOOR_PACE times its quickest route
function floorClock(f) {
  if (!timed || f.clock != null) return;
  const a = f.up || f.start, b = f.payload || f.down, r = a && b && route(f, a.x, a.y, b.x, b.y);
  f.clock = Math.max(30, Math.ceil((r ? r.length - 1 : 30) * FLOOR_PACE));
}
// the quickest way out from (x, y) on floor fi, in turns: the nearest exit here (and the USE), or up the stairs and on
// (the ALARM's length uses it: OUT_PACE, OUT_SPARE)
function outTurns(fi, x, y) {
  const f = S.floors[fi], d = bfs(f, x, y); let best = Infinity;
  for (let j = 0; j < MH; j++) for (let i = 0; i < MW; i++) if (d[j][i] && 'EF'.includes(at(f, i, j))) best = Math.min(best, d[j][i]);
  if (fi > 0 && f.up && d[f.up.y][f.up.x]) { const n = S.floors[fi - 1]; if (n.down) best = Math.min(best, d[f.up.y][f.up.x] + outTurns(fi - 1, n.down.x, n.down.y)); }
  return best;
}
// THE ALERT METER (Greg, 2026-11-24): being seen doesn't hurt; it fills the meter, for the whole run. A CAM's good look
// or a patrol spotting you: +1. Full (S.heatMax): the alarm trips (trip) and the meter empties. It fades: -1 after
// HEAT_FADE turns unseen. A takedown by hand clears it; so does a TERMINAL's ALARM OFF. (INT goes only to contact: a
// patrol catching you, the SCANNER's beam, a clock running out.)
function heatUp(f, why) {
  S.alerts++; S.quiet = 0; S.heat = (S.heat || 0) + 1; flashT = performance.now();
  if (S.heat < S.heatMax) return say(why + ' ALERT ' + S.heat + '/' + S.heatMax + '.', C.danger);
  if (S.training) return trainingCaught('ALERT full: caught.');
  S.heat = 0; say(why + ' ALERT full.', C.danger); trip(f);
}
// a tripped alarm: the patrols come for where you were; TRIP_TURNS on the clock (the way in only: the way out has the ALARM)
function trip(f) {
  for (const p of f.pats) if (!(p.ko > 0)) { p.chase = 8; p.lx = S.x; p.ly = S.y; }
  if (S.have || f.trip > 0) return;
  f.trip = tripTurns(); f.tx = S.x; f.ty = S.y; say('ALARM tripped. backup in ' + f.trip + ' turns.', C.danger);
}
// the backup clock (Greg, 2026-11-24): always enough to get out from where you are, and half again (OUT_PACE), and
// never less than TRIP_TURNS. (THE ROOF: TRIP_TURNS; outTurns doesn't know it.)
function tripTurns() {
  const out = S.onRoof ? Infinity : outTurns(S.fi, S.x, S.y);
  return isFinite(out) ? Math.max(TRIP_TURNS, Math.ceil(out * OUT_PACE)) : TRIP_TURNS;
}
// the trip clock ran out: a new patrol in by the stairs, out to where you were seen and back, on its round from then on
function backup(f) {
  f.trips = (f.trips || 0) + 1;
  const a = f.up || f.start; let r = a && route(f, a.x, a.y, f.tx, f.ty);
  if (r && r.length < 2) { const n = D4.map(([i, j]) => [a.x + i, a.y + j]).find(([x, y]) => T[at(f, x, y)].walk && !T[at(f, x, y)].duct); r = n && [[a.x, a.y], n]; }   // (seen at the stairs: it paces there)
  if (f.trips > TRIP_MAX || !r) return say('the ALERT\'s run out. they\'re looking for you.', C.danger);
  const p = pat(r, false); p.beat = 0; f.pats.push(p); say('the ALERT\'s run out. backup is in.', C.danger);
}
// THE ALARM'S UNITS (Greg, 2026-11-25; batch M1). A HEAVY: you can't knock it out; it goes for the vault (where the
// payload was) or the last noise it heard (f.noise, newer than it came in), so it's easy to get round; it sees as a
// patrol and, seeing you, comes for you; catching you costs 2 INT. A WATCHDOG: 2 steps a turn along your trail
// (f.trail, from where it picks it up: p.ti), easily led off: a noise within 14 and it goes to sniff it out for a few
// turns; it bites (-1 INT) and can be taken down.
const nearestTrail = (f, x, y) => { let best = 0, bd = Infinity; (f.trail || []).forEach(([a, b], i) => { const d = Math.abs(a - x) + Math.abs(b - y); if (d < bd) { bd = d; best = i; } }); return best; };
function secUnit(f, p) {
  const sees = !S.inDuct && inCone(f, p.x, p.y, Math.atan2(p.fy, p.fx), PAT_HALF, seenRange(PAT_RANGE), S.x, S.y) && spotted(f, p, 'pat');
  if (sees) { const fresh = !(p.chase > 0); p.chase = 8; p.lx = S.x; p.ly = S.y; S.quiet = 0; if (fresh) heatUp(f, 'a ' + unitName(p) + ' saw you.'); }
  const heard = f.noise && f.noise.t >= (p.heardT || 0) && Math.hypot(f.noise.x - p.x, (f.noise.y - p.y) * 2) <= 28 ? f.noise : null;
  const steps = p.dog ? 2 : 1;
  for (let s = 0; s < steps; s++) {
    let tx, ty;
    if (p.chase > 0) { p.chase--; tx = p.lx; ty = p.ly; }
    else if (p.dog && (f.fleas || []).some(fl => Math.max(Math.abs(fl.x - p.x), Math.abs(fl.y - p.y)) <= 5)) {   // (a FLEA within 5: it's a dog. Greg, 2026-11-25)
      const fl = f.fleas.filter(fl => Math.max(Math.abs(fl.x - p.x), Math.abs(fl.y - p.y)) <= 5).sort((a, b) => Math.abs(a.x - p.x) + Math.abs(a.y - p.y) - Math.abs(b.x - p.x) - Math.abs(b.y - p.y))[0];
      if (fl.x === p.x && fl.y === p.y || Math.abs(fl.x - p.x) + Math.abs(fl.y - p.y) === 1) { f.fleas = f.fleas.filter(q => q !== fl); if (S.vis[p.y][p.x]) say('the WATCHDOG catches the FLEA. crunch.', C.money); p.ti = nearestTrail(f, p.x, p.y); break; }
      tx = fl.x; ty = fl.y; }
    else if (heard && !(p.dog && p.sniff > 0 && p.sx === heard.x && p.sy === heard.y)) { tx = heard.x; ty = heard.y; if (p.x === tx && p.y === ty) { p.heardT = S.turn + 1; if (p.dog) { p.sniff = 4; p.sx = tx; p.sy = ty; } } }
    else if (p.dog && p.sniff > 0) { p.sniff--; if (!p.sniff) { p.ti = nearestTrail(f, p.x, p.y); p.heardT = S.turn + 1; } break; }
    else if (p.dog) { const tr = f.trail || []; while (p.ti < tr.length - 1 && tr[p.ti][0] === p.x && tr[p.ti][1] === p.y) p.ti++; const c = tr[Math.min(p.ti, tr.length - 1)] || [S.x, S.y]; tx = c[0]; ty = c[1]; }
    else { const to = S.payAt && S.payAt.fi === S.fi ? S.payAt : f.down || f.up; tx = to.x; ty = to.y; }
    if (tx == null || (p.x === tx && p.y === ty)) break;
    const r = route(f, p.x, p.y, tx, ty); if (r && r.length > 1) patStep(f, p, r[1][0], r[1][1]); else break;
    if (p.x === S.x && p.y === S.y && !S.inDuct) {
      if (dodged()) { p.stun = 1; say('the ' + unitName(p) + ' lunges and misses. DODGE.', C.money); break; }
      p.stun = 3; p.chase = 0;
      if (p.heavy) { hurt('> the HEAVY slams you. -1 INT.'); if (!S.over) hurt('> the HEAVY slams you. -2 INT.'); }
      else hurt('> the WATCHDOG bites. -1 INT.');
      break;
    }
  }
}
// SECURITY (batch D): a patrol comes onto the floor by its way in (F1: your door; lower floors: the stairs from above)
// and walks to where the job is (the vault floor: where the payload was; the others: the stairs down), there and
// back, every turn with the ALARM up (hurry). At most REINF_MAX a floor. p.arrived: PAGER will show it (batch E).
const REINF_EVERY = 10, REINF_MAX = 6;
function reinforce(f, pre = '') {
  if (f.pats.filter(p => p.reinf && !p.dead).length >= REINF_MAX) return;
  const a = S.fi === 0 ? f.start : f.up; if (!a) return;
  let at0 = [a.x, a.y];
  if (S.x === a.x && S.y === a.y) { const n = D4.map(([i, j]) => [a.x + i, a.y + j]).find(([x, y]) => T[at(f, x, y)].walk && !T[at(f, x, y)].duct); if (n) at0 = n; }   // (you're on it: it comes in beside you)
  const to = S.payAt && S.payAt.fi === S.fi ? S.payAt : f.down || f.payload || a;
  let r = route(f, at0[0], at0[1], to.x, to.y);
  if (!r || r.length < 2) { const n = D4.map(([i, j]) => [at0[0] + i, at0[1] + j]).find(([x, y]) => T[at(f, x, y)].walk && !T[at(f, x, y)].duct); r = n ? [at0, n] : [at0]; }   // (nowhere to go: it paces)
  const p = pat(r, false); p.beat = 0; p.reinf = true; p.arrived = p.pageT = S.turn; f.pats.push(p);   // (pageT: PAGER shows it)
  // (batch M1: the waves go PATROL, HEAVY, WATCHDOG, then any of them)
  const w = S.waves || 0, kind = w < 3 ? ['pat', 'heavy', 'dog'][w] : ['pat', 'heavy', 'dog'][Math.floor(Math.random() * 3)];
  if (kind === 'heavy') { p.heavy = true; p.heardT = S.turn; }
  if (kind === 'dog') { p.dog = true; p.ti = nearestTrail(f, p.x, p.y); }
  S.waves = (S.waves || 0) + 1; flashT = performance.now();
  say(pre + 'SECURITY: a' + (p.heavy ? ' HEAVY' : p.dog ? ' WATCHDOG' : ' patrol') + ' in by the ' + (S.fi === 0 ? 'door' : 'stairs') + '.', C.danger);
}
// ---------- batch H ----------
// a unit goes down (a takedown, DARTS, BOUNCER): out ko turns; TAGGED tags it; it's your last KO (SOCK PUPPET)
function knockedOut(f, p, ko) {
  p.ko = ko; p.chase = 0; p.stun = 0; p.blind = 0;
  if (pass('NPC') && !p.tagged) p.tagged = (S.tagN = (S.tagN || 0) + 1);   // (TAGGED: knocked out, it's tagged: you see it wake. batch E6)
  if (!S.onRoof) S.lastKO = { fi: S.fi, p };
}
// SPAM (batch H6): decoys on open floor cells, away from you
function spam(f) {
  const it = pass('NPZ'), cells = [];
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) if (at(f, x, y) === '.' && Math.hypot(x - S.x, (y - S.y) * 2) > 10) cells.push([x, y]);
  f.spam = { cells: shuffled(cells, Math.random).slice(0, it.decoys), t: it.turns + 1 }; S.spamCd = it.recharge + 1;   // (+1: this turn's tick)
  say('SPAM: you, everywhere. ' + it.turns + ' turns.', C.accent); tick(); look(); draw();
}
// SOCK PUPPET (batch H7): you and your last KO trade places, floors too. It stays out where you stood and wakes
// there: a patrol walks back to its round (walkHome, across floors); a guard's post is where it wakes.
// (Greg, 2026-11-26) The last one you knocked out, even once it's up again: the limit is that it's the last. Awake,
// it lands dazed (stunned 3, so it doesn't see you as you go).
function sockPuppet() {
  const { fi, p } = S.lastKO, here = F(), there = S.floors[fi], mx = S.x, my = S.y, up = !(p.ko > 0);
  if (fi === S.fi) { S.x = p.x; S.y = p.y; p.x = mx; p.y = my; }
  else {
    there.pats = there.pats.filter(q => q !== p); here.pats.push(p);
    if (!p.guard && p.homeFi == null) p.homeFi = fi;
    S.x = p.x; S.y = p.y; p.x = mx; p.y = my; S.fi = fi; S.floorT = performance.now(); floorClock(there);
  }
  if (p.homeFi != null && S.floors.indexOf(here) === p.homeFi) p.homeFi = null;   // (back on its own floor: no walk home)
  if (p.guard) { p.path = [[p.x, p.y]]; p.i = 0; }   // (a guard's post: where it lies now)
  if (up) { p.stun = Math.max(p.stun || 0, 3); p.chase = 0; }
  S.lastKO = null; S.slide = null;
  say('SOCK PUPPET: you log in as the ' + unitName(p) + '. it\'s ' + (up ? 'dazed, 3 turns,' : 'out cold') + ' where you stood.', C.accent);
  tick(); look(); draw();
}
// a patrol off its own floor (p.homeFi) walks to the stairs toward it, and takes them; on its own floor, back to its
// round. Floors you're not on stand still, so it waits there till you come back. True: it moved this turn.
function walkHome(f, p) {
  const fi = S.floors.indexOf(f); if (fi < 0) return false;
  if (fi === p.homeFi) { p.homeFi = null; p.back = route(f, p.x, p.y, p.path[p.i][0], p.path[p.i][1]); return false; }
  const up = p.homeFi < fi, st = up ? f.up : f.down; if (!st) { p.homeFi = null; return false; }
  const r = route(f, p.x, p.y, st.x, st.y);
  if (r && r.length > 1) { patStep(f, p, r[1][0], r[1][1]); return true; }
  const next = S.floors[up ? fi - 1 : fi + 1], arrive = up ? next.down : next.up; if (!next || !arrive) { p.homeFi = null; return false; }
  p.gone = true; const q = Object.assign({}, p, { gone: false, x: arrive.x, y: arrive.y, chase: 0, back: null }); next.pats.push(q);
  if (S.lastKO && S.lastKO.p === p) S.lastKO.p = q;
  if (S.vis[p.y][p.x]) say('the ' + unitName(p) + ' takes the stairs ' + (up ? 'up' : 'down') + '.', C.money);
  return true;
}
// ---------- batch L5: CROWDS (Greg, meat notes 2026-11-26) ----------
// Staff who wander at random. They block sight (nothing sees past one: you neither), raise no alarm, and you and the
// patrols walk through them; stand among them and you're hidden, as in a plant that moves. More in a CASINO, an ARCADE,
// a KITCHEN, an ATRIUM. f.crowd: { x, y }; f.crowdAt: where they are (opaque, inCone).
const CROWD_ODDS = { office: [0.6, 5], lab: [0.5, 3], data: [0.4, 3], industrial: [0.4, 3], sorting: [0.4, 3], datamine: [0.2, 2], maze: [0.3, 3] };   // [the chance, how many]
function placeCrowd(f, rooms, seed, bk) {
  f.crowd = []; f.crowdAt = new Set(); const r = rngFrom(hashStr(seed + ':crowd')), [p, n] = CROWD_ODDS[bk] || [0, 0];
  const busy = rooms.filter(o => ['casino', 'arcade', 'kitchen', 'atrium', 'breakroom'].includes(o.type));
  const pool = (busy.length && r() < 0.7 ? busy : rooms.filter(o => o.role !== 'closet' && o.role !== 'start' && o.type !== 'vault')).flatMap(o => o.cells).filter(([x, y]) => at(f, x, y) === '.' && !(f.stations && f.stations.get(x + ',' + y)));
  if (r() > p && !busy.length) return;
  for (const [x, y] of shuffled(pool, r).slice(0, busy.length ? n + 2 : n)) { f.crowd.push({ x, y }); f.crowdAt.add(x + ',' + y); }
}
function crowdStep(f) {
  if (!f.crowd || !f.crowd.length) return;
  for (const c of f.crowd) { if (Math.random() < 0.4) continue; const opts = D4.map(([i, j]) => [c.x + i, c.y + j]).filter(([x, y]) => at(f, x, y) === '.' && !f.crowdAt.has(x + ',' + y)); if (!opts.length) continue;
    const [x, y] = opts[Math.floor(Math.random() * opts.length)]; f.crowdAt.delete(c.x + ',' + c.y); c.x = x; c.y = y; f.crowdAt.add(x + ',' + y); }
}
// ---------- batch G: KNOCK, locks, boxes ----------
// KNOCK (batch G1): on a wall; the patrols and guards within its range (rows count double) go to look where it came
// from: (x, y), your cell, or the floor beside a wall LONG ARM knocked on. A turn.
const KNOCK_RANGE = 8;   // (as the cones measure: across, rows count double. LOUD KNOCK: 14, a NOISE's)
function knock(f, x, y) {
  const range = pass('NPP') ? pass('NPP').range : KNOCK_RANGE; let n = 0;
  for (const p of f.pats) if (!p.dead && !(p.ko > 0) && !p.sysop && !p.leave && Math.hypot(p.x - x, (p.y - y) * 2) <= range) { p.chase = 6; p.lx = x; p.ly = y; n++; }
  boom(x, y);
  say('KNOCK KNOCK. ' + (n ? n + (n > 1 ? ' come' : ' comes') + ' to look.' : 'nobody near to hear.'), C.money);
  tick(); look(); draw();
}
// LOCKED DOORS (batch G3): a closet's door now and then (a dead end: never the way through), f.locks: door -> { room }.
// From inside it opens; LOCKPICK opens it (and a CAPTCHA DOOR) from beside it. Patrols can't open one (patStep).
const lockAt = (f, x, y) => f.locks && f.locks.get(x + ',' + y) || null;
function unlock(f, x, y) { f.locks.delete(x + ',' + y); (f.open = f.open || new Set()).add(x + ',' + y); }
function pickLock(f, x, y) {
  for (let k = 0; k < pass('NPT').turns && !S.over; k++) tick();
  if (S.over) return draw();
  if (lockAt(f, x, y)) unlock(f, x, y); else { const c = captchaAt(f, x, y); if (c) { c.locked = false; (f.open = f.open || new Set()).add(x + ',' + y); } }
  say('LOCKPICK: click. it opens.', C.accent); look(); draw();
}
function placeLocks(f, rooms, seed) {
  f.locks = f.locks || new Map(); const r = rngFrom(hashStr(seed + ':locks'));
  if (r() > 0.5) return;
  const cl = rooms.filter(o => o.type === 'closet' && o.doors.length === 1 && !(f.captcha && f.captcha.has(o.doors[0].x + ',' + o.doors[0].y)));
  const withSt = cl.filter(o => o.cells.some(([x, y]) => f.stations.get(x + ',' + y))), pool = withSt.length ? withSt : cl;
  if (!pool.length) return;
  const o = pool[Math.floor(r() * pool.length)], d = o.doors[0];
  f.locks.set(d.x + ',' + d.y, { room: o.set });
}
// CARDBOARD BOXES (batch G2): 1 or 2 a floor, in a room against a wall, off the way through and off the patrols'
// rounds, not by a door
function placeBoxes(f, rooms, way, seed) {
  const r = rngFrom(hashStr(seed + ':boxes')), onWay = new Set(way.map(c => c + '')), onPat = new Set(f.pats.flatMap(p => p.path.map(c => c + '')));
  const ok = ([x, y]) => at(f, x, y) === '.' && !f.halls.has(x + ',' + y) && !onWay.has(x + ',' + y) && !onPat.has(x + ',' + y) && !f.stations.get(x + ',' + y) && !(f.ptiles && f.ptiles.get(x + ',' + y))
    && D4.some(([i, j]) => at(f, x + i, y + j) === '#') && !D4.some(([i, j]) => at(f, x + i, y + j) === '+') && !f.pats.some(p => p.x === x && p.y === y);
  const cells = shuffled(rooms.filter(o => o.role !== 'closet' && o.role !== 'start').flatMap(o => o.cells).filter(ok), r);
  for (const [x, y] of cells.slice(0, 1 + (r() < 0.5 ? 1 : 0))) set(f, x, y, 'X');
}
// ---------- FEATS (Greg, meat notes 2026-11-25: SNEAKERNET.md batch C) ----------
// In the game's shape (data/feats.js: id, name, text, stat, n, title, say), so they port as lines. In the game they stay
// hidden till SNEAKERNET is unlocked. Here: a record of its own (neon.sneakernet.record: the numbers, and the feats done),
// kept in this browser; the training counts only for its own feat (as the game's practice runs don't count).
// Waiting on the CARDBOARD BOX (not built): a feat for hiding in one.
const SNK_FEATS = [
  { id: 'cardboard', name: 'CARDBOARD', text: 'hide in a box for 10 turns in a row.', stat: 'bestBox', n: 10, say: 'a box. nobody looks twice at a box.' },   // (batch G2)
  { id: 'ilivehere', name: 'I LIVE HERE', text: 'hide in a plant for 20 turns in a row.', stat: 'bestPlant', n: 20, say: 'you\'re part of the decor now.' },
  { id: 'snake', name: 'SNAKE', text: 'take down 30 patrols, all told.', stat: 'takedowns', n: 30, title: 'SNAKE', say: 'kept you waiting, huh?' },
  { id: 'peoplemover', name: 'PEOPLE MOVER', text: 'ride the belts 50 cells, all told.', stat: 'beltCells', n: 50, say: 'mind the gap.' },
  { id: 'readrules', name: 'READ THE RULES', text: 'finish the training: EPISODE 1.', stat: 'infTrained', n: 1, title: 'NEW_USER', say: 'SYSOP would be proud. he won\'t say so.' },
];
const REC = (() => { try { return JSON.parse(localStorage.getItem('neon.sneakernet.record')) || {}; } catch (e) { return {}; } })();
REC.stats = REC.stats || {}; REC.done = REC.done || [];
// add to a number (or, best: keep the higher), then any feat it finishes: done, and said
function tally(stat, v = 1, best = false) {
  if (S && S.training && stat !== 'infTrained') return;
  const was = REC.stats[stat] || 0, now = best ? Math.max(was, v) : was + v;
  if (now === was) return;
  REC.stats[stat] = now;
  for (const ft of SNK_FEATS) if (ft.stat === stat && now >= ft.n && !REC.done.includes(ft.id)) {
    REC.done.push(ft.id); flashT = performance.now();
    say('FEAT: ' + ft.name + '.' + (ft.title ? ' title: ' + ft.title + '.' : ''), C.money);
  }
  try { localStorage.setItem('neon.sneakernet.record', JSON.stringify(REC)); } catch (e) { /* private mode */ }
}
function newRun(seed) {
  // (a set run: EP1, the training; BBS, the real heist. Their floors are made by hand: SET_RUNS)
  const sr = SET_RUNS[seed];
  const floors = sr ? sr.floors.map(fn => fn()) : [floorOne(seed), floorGen(seed, 2, false), floorGen(seed, 3, true)], roof = sr ? null : floorRoof(seed);
  if (!sr) secondPayload(seed, floors[1]);   // (batch L1: now and then a second payload, on F2)
  S = { seed, floors, roof, onRoof: false, fi: 0, x: floors[0].start.x, y: floors[0].start.y, int: MAX_INT, turn: 0, alarm: 0, have: false, alerts: 0,
    msg: sr ? sr.msg : 'SNEAKERNET. in by the door. the payload is on F3.' + (floors[1] && floors[1].payload ? ' and one on F2.' : ''), msgCol: C.accent, msgT: performance.now(), floorT: performance.now(), info: null, mode: 'pad',
    gear: [], heat: 0, heatMax: HEAT_MAX, quiet: 0, flare: 0, uniform: 0, over: null, vis: null, inDuct: false,
    training: seed === 'TRAINING', bbs: seed === 'BBS', envelope: seed === 'BBS' };
  if (S.training) {   // (no loadout to pick: the gear and a passive come on the way. GHOST under the hood, not remembered as your pick)
    S.kit = 'NK1'; S.passives = []; setPassives(); S.gear = [];   // (round 2: nothing to start; a FLARE, a passive and DARTS come on the way)
    S.tut = { i: 0, said: false, done: new Set() }; S.cp = { fi: 0, x: S.x, y: S.y };
    $('kit-form').hidden = true;   // (a loadout form still open from the run before: gone)
  } else {
    let kit = KITS[0]; try { const k = localStorage.getItem('neon.sneakernet.kit'); if (KITS.includes(k) || k === 'CUSTOM') kit = k; } catch (e) { /* private mode */ }
    setLoadout(kit); openLoadouts();
  }
  floorClock(F());
  look();
  draw();
}
const F = () => S.onRoof ? S.roof : S.floors[S.fi];   // (THE ROOF isn't in S.floors: up the stairs from F1, S.onRoof)
function say(text, col = C.text) { S.msg = text; S.msgCol = col; S.msgT = performance.now(); }
function hurt(text) {
  if (S.training) return trainingCaught(text.replace(/^> /, '').replace(/ -1 INT\.?/, ''));   // (training: nothing's lost)
  if (S.bbs && S.int <= 1) { S.int = 0; return banned('your INT ran out.'); }
  S.int--; say(text + (S.int > 0 ? '' : ''), C.danger); flashT = performance.now();
  if (S.int <= 0) S.over = { win: false, head: 'T R A C E D', lines: ['they found you. the job is off.', 'turns: ' + S.turn] };
}
let flashT = -1e9;   // (the last hit: long ago)
// DENY (Greg, 2026-11-25, the training): something you tried isn't allowed. The screen (or a popup's box) shakes, the
// message line flashes red, and it says why. For the demo's training; the game will use its error lines its own way.
const SHAKE_MS = 300;
let shakeT = -1e9;
function deny(text) {
  shakeT = flashT = performance.now(); if (text) say(text, C.danger);
  const pop = $('pop'), box = pop && pop.firstElementChild;
  if (box && box.classList && !pop.hidden) { box.classList.remove('denied'); void box.offsetWidth; box.classList.add('denied'); }
  draw();
}

const PEEK_MORE = 2;   // (a PEEK is offered when leaning out shows this many cells of open floor you can't see now: look())
// what you see: line of sight, about 14 across, 7 down (a FLARE: all of it)
function look() {
  const f = F(), vis = Array.from({ length: MH }, () => Array(MW).fill(false)), dark = youDark();   // (NIGHT EYES)
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
    if (S.inDuct ? x === S.x && y === S.y : flareAt(x, y) || Math.hypot(x - S.x, (y - S.y) * 2) <= (litAt(f, x, y) ? 15 : dark) && los(f, S.x, S.y, x, y)) { vis[y][x] = true; f.seen[y][x] = true; }
  }
  // where a PEEK is worth it (ACTIONS shows one each way): an edge to lean round, a door (open or shut), or the end of
  // a wall beside you; and leaning there shows at least PEEK_MORE cells of open floor you can't see now (A3, Greg
  // 2026-11-25: it was 3 cells of anything, walls too, and a dark hall's corner seldom showed 3: no PEEK round most of
  // them)
  S.peekDirs = [];
  if (!S.inDuct && S.flare <= 0) for (const [dx, dy] of D4) {
    const tx = S.x + dx, ty = S.y + dy, tc = at(f, tx, ty); if (!T[tc].walk || T[tc].duct || (tx === (S.peek && S.peek.x) && ty === (S.peek && S.peek.y))) continue;
    const edge = (tc === '+' && (doorOpen(f, tx, ty) || !!pass('NPS'))) || [[dy, dx], [-dy, -dx]].some(([px, py]) => opaque(f, S.x + px, S.y + py) && !opaque(f, tx + px, ty + py));
    if (!edge) continue;
    let more = 0; const need = f.halls.has(tx + ',' + ty) ? 1 : PEEK_MORE;   // (a dark hall's corner: one new cell is worth it)
    for (let y = 0; y < MH && more < need; y++) for (let x = 0; x < MW && more < need; x++) if (!vis[y][x] && T[at(f, x, y)].walk && !(x === tx && y === ty) && Math.hypot(x - tx, (y - ty) * 2) <= (litAt(f, x, y) ? 15 : dark) && los(f, tx, ty, x, y)) more++;
    if (more >= need) S.peekDirs.push([dx, dy]);
  }
  // FRIENDLY CAMS (a TERMINAL): what each live CAM sees right now, you see too (and it counts as seen: BLINDER, LONG ARM)
  if (f.friendly) for (const c of f.cams) if (!c.dead && !(c.off > 0))
    for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) if (!vis[y][x] && (x === c.x && y === c.y || inCone(f, c.x, c.y, c.a, Math.PI / 6, 14, x, y))) { vis[y][x] = true; f.seen[y][x] = true; }
  // BUGs (batch I1): all round, live, as a FLEA sees (its sight, less in the dark)
  for (const b of f.bugs || []) for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) if (!vis[y][x] && Math.hypot(x - b.x, (y - b.y) * 2) <= (litAt(f, x, y) ? lv(SNK_ITEMS.bug, 'sight') * 2 : DARK_SEE) && los(f, b.x, b.y, x, y)) { vis[y][x] = true; f.seen[y][x] = true; }
  // FLEAs: what each sees (its sight, less in the dark), from where it is
  for (const fl of f.fleas || []) { const it = SNK_ITEMS.flea;
    for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) if (!vis[y][x] && Math.hypot(x - fl.x, (y - fl.y) * 2) <= (litAt(f, x, y) ? it.sight : DARK_SEE) && los(f, fl.x, fl.y, x, y)) { vis[y][x] = true; f.seen[y][x] = true; } }
  // PEEK: what you see from the cell you're leaning into, too
  if (S.peek && !S.inDuct) { const { x: px, y: py } = S.peek;
    for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) if (!vis[y][x] && Math.hypot(x - px, (y - py) * 2) <= (litAt(f, x, y) ? 15 : dark) && los(f, px, py, x, y)) { vis[y][x] = true; f.seen[y][x] = true; } }
  // LOADING (was LOADING SCREEN; Greg, 2026-11-26: it wanted more): a stairs (up, down, to THE ROOF) you've seen is a live camera,
  // all round, as far as you'd see in a lit room, stopped by walls: its room stays in view, units and all. Seen any
  // way that marks the map (you, a FLEA, a BUG, a PEEK, a friendly CAM); not the flash, which marks nothing. (Every
  // stairs on the floor was too much.) After the others, so a stairs seen this turn counts this turn.
  if (pass('NPW')) for (let sy = 0; sy < MH; sy++) for (let sx = 0; sx < MW; sx++) if ((at(f, sx, sy) === '<' || at(f, sx, sy) === '>') && f.seen[sy][sx])
    for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) if (!vis[y][x] && Math.hypot(x - sx, (y - sy) * 2) <= 15 && los(f, sx, sy, x, y)) { vis[y][x] = true; f.seen[y][x] = true; }
  if (pass('NPV')) for (const d of f.ducts) if (!d.known && d.cells.some(([x, y]) => Math.max(Math.abs(x - S.x), Math.abs(y - S.y)) <= pass('NPV').range)) d.known = true;   // (DUCT RAT: batch H2)
  for (const d of f.ducts) if (!d.known) { const [a, b] = [d.cells[0], d.cells[d.cells.length - 1]]; if (vis[a[1]][a[0]] || vis[b[1]][b[0]]) d.known = true; }
  S.vis = devReveal ? vis.map(row => row.map(() => true)) : vis;
  // TAGGED: the CAMs you've seen stay marked (the units: you TAG them by hand, tagUnit)
  spotTiles(f);   // (a PRESSURE TILE close up: spotted)
  for (const c of f.cams) if (S.vis[c.y][c.x]) c.tag = true;
  tutCheck();   // (EPISODE 1: DIALUP's next beat, if one's due)
}

// a turn: you did something (a step, a wait); then everything else steps
function act(dx, dy) {
  if (S.over) return;
  S.armed = null;   // (a tray button picked for a second tap: dropped)
  S.still = dx || dy ? 0 : (S.still || 0) + 1;   // (STILL: waits in a row)
  if (dx || dy) S.info = null;   // (a step drops what you'd tapped: Greg, 2026-11-24)
  if (S.aim) { const a = S.aim; S.aim = null; if (dx || dy) return a === 'PEEK' ? peek(dx, dy) : a === 'HOLO' ? throwHolo(dx, dy) : a === 'GRAPPLE' ? grapple(dx, dy) : a === 'DRILL' ? drill(dx, dy) : throwNoise(dx, dy); say('no ' + a + '.', C.mid); return draw(); }   // (the way you pick: a PEEK, or where the NOISE goes)
  if (dx || dy) { S.peek = null; S.lastDir = [dx, dy]; }   // (a step ends a PEEK; a WAIT keeps looking. lastDir: where a FLEA heads)
  const f = F();
  S.boxMoved = false;   // (BOX WALK: set again below if you carry it this step)
  if (dx || dy) {
    const nx = S.x + dx, ny = S.y + dy, c = at(f, nx, ny);
    if (S.inDuct) { if (!ductLink(f, S.x, S.y, nx, ny)) { say('the duct doesn\'t go that way.', C.mid); return draw(); } }
    else if (c === 'o' && edgeTool()) { const k = edgeTool(); spend(k); S.x = nx; S.y = ny; return roofOut('down the side on your ' + SNK_ITEMS[k].name); }   // (ROPE or GRAPPLE at LVL 2: Greg, 2026-11-27)
    else if (c === 'o') { S.x = nx; S.y = ny; S.over = { win: false, head: 'F E L L', lines: ['you stepped off the edge of the roof.', 'a long way down. turns: ' + S.turn] }; return draw(); }   // (THE ROOF's open edge: Greg, 2026-11-24)
    else if (pass('NPE') && sabotageTargets(f).some(a => a.cam ? a.cam.x === nx && a.cam.y === ny : a.arm && f.arm.x === nx && f.arm.y === ny)) return wreck(f, sabotageTargets(f).find(a => a.cam ? a.cam.x === nx && a.cam.y === ny : a.arm));   // (SABOTEUR: step into it. Not a PRESSURE TILE: stepping on one sets it off; WRECK it from beside it)
    else if (!T[c].walk) { say(c === 'p' ? 'a pillar.' : c === 'x' ? 'a crate.' : 'a wall.', C.mid); return draw(); }
    else if (c === '+' && tutLocked(f, nx, ny)) return deny('locked. DIALUP: "not yet."');   // (a training lock: TUT_LOCKS)
    else if (c === '+' && !doorOpen(f, nx, ny) && lockAt(f, nx, ny)) { const l = lockAt(f, nx, ny); if (l.room.has(S.x + ',' + S.y)) { unlock(f, nx, ny); say('it opens from this side.', C.text); tick(); look(); return draw(); } say('locked.' + (pass('NPT') ? ' ACTIONS: PICK LOCK.' : ' a LOCKPICK would do it.'), C.money); return draw(); }   // (batch G3: from inside, it opens)
    else if (c === '+' && !doorOpen(f, nx, ny) && captchaAt(f, nx, ny)) { say('locked: a CAPTCHA. ACTIONS: try it.', C.money); return draw(); }   // (no turn: you just found it's locked)
    else if (c === '+' && !doorOpen(f, nx, ny)) { (f.open = f.open || new Set()).add(nx + ',' + ny); say('you open the door.', C.text); tick(); look(); return draw(); }   // (opening it is your turn)
    // TAKEDOWN: stepping into a patrol is the shortcut for ACTIONS' TAKE DOWN (takeDown, below).
    { const p = !S.inDuct && f.pats.find(q => !q.dead && !(q.ko > 0) && q.x === nx && q.y === ny);
      if (p) return takeDown(f, p); }
    // BOX WALK (batch G2): in a box, step onto plain floor and the box comes with you (seen moving, you're seen)
    if (pass('NPQ') && !S.inDuct && at(f, S.x, S.y) === 'X' && c === '.' && !f.stations.get(nx + ',' + ny)) { set(f, S.x, S.y, '.'); set(f, nx, ny, 'X'); S.boxMoved = true; }
    S.slide = { x: S.x, y: S.y, t: performance.now() };   // (draw() slides the @ over from here)
    S.x = nx; S.y = ny;
    f.trail.push([nx, ny]);
  }
  let turns = S.inDuct ? (pass('NP8') ? pass('NP8').duct : 2) : 1;   // (KNEE PADS)
  // SPRINTER: every second step in a row is free (anything else, a wait too, starts the count again: tick)
  if (dx || dy) { S.stepRun = (S.stepRun || 0) + 1; if (pass('NP4') && S.stepRun % pass('NP4').free === 0) turns = 0; if (S.adren > 0 && (S.adrenStep = !S.adrenStep)) turns = 0; }   // (ADRENALINE: batch I1)
  S.inStep = !!(dx || dy);
  const msgT0 = S.msgT;   // (the cover line below only speaks if this turn had nothing else to say)
  for (let k = 0; k < turns && !S.over; k++) tick();
  S.inStep = false;
  // the payload
  stepTile(f);   // (a PRESSURE TILE under you?)
  if (f.payload && S.x === f.payload.x && S.y === f.payload.y && S.bbs) { if (S.envelope) { S.envelope = false; S.dropped = true; f.payload = null; say('envelope in the tray. now out.', C.money); } }   // (THE BBS: a heist in reverse. No alarm)
  else if (f.payload && S.x === f.payload.x && S.y === f.payload.y && !S.have) takePayload(f);
  else if (!S.over && (dx || dy)) {
    const c = at(f, S.x, S.y);
    if (c === 'v') say(S.inDuct ? 'a vent. USE climbs out.' : 'a vent. USE drops into the duct.', C.rare);
    else if (S.inDuct) { /* (under the floor: what's up there isn't yours to use) */ }
    else if ('<>EFK'.includes(c)) say(INFO[c][0].toLowerCase() + '. USE ' + (c === '<' ? 'goes up.' : c === '>' ? 'goes down.' : 'leaves.'), C.accent);
    else if ('LRBQS'.includes(c) && f.stations.get(S.x + ',' + S.y) && !f.stations.get(S.x + ',' + S.y).used) say(INFO[c][0].toLowerCase() + '. ACTIONS: use it.', C.accent);   // (one you walk over)
    else coverNote(f, S.msgT === msgT0);
  }
  look();
  draw();
}
// PEEK (Greg, 2026-11-24): lean round a corner or into a doorway without stepping out. It's in ACTIONS only where
// there's an edge to lean round (look(): S.peekDirs), one each way. You see from that cell as well as yours (look()),
// till you step. Watchers still only see you where you stand. It's a turn; WAIT keeps looking. A closed door: you
// crack it and look through (it stays shut).
function peek(dx, dy) {
  const f = F(), x = S.x + dx, y = S.y + dy, c = at(f, x, y);
  if (!T[c].walk || T[c].duct) { say('a wall: nothing to look round.', C.mid); return draw(); }
  S.peek = { x, y };
  say(c === '+' && !doorOpen(f, x, y) ? 'door cracked. WAIT: keep looking.' : 'you lean out. WAIT: keep looking.', C.accent);
  tick(); look(); draw();
}
// THE PAYLOAD: it's yours, the ALARM starts (stepping on it, or LONG ARM from afar: the way out is counted from you)
function takePayload(f) {
  const out = outTurns(S.fi, S.x, S.y);
  S.have = true; S.payN = (S.payN || 0) + 1; S.payAt = { fi: S.fi, x: f.payload.x, y: f.payload.y }; f.payload = null; f.trip = 0;   // (payAt: where SECURITY heads, batch D)
  S.alarm = Math.ceil((Math.ceil((isFinite(out) ? out : 40) * OUT_PACE) + OUT_SPARE) * (pass('NPN') ? pass('NPN').alarm : 1)) + (pass('NQ1') ? pass('NQ1').wait : 0);   // (DECOY LOOT: batch J)   // (HEAD START: longer; batch E7, was SPRINTER's)
  say(S.payN > 1 ? 'the second one. the ALARM starts again from here.' : 'you have it. ALARM. get out: your trail shows the way.' + (S.floors.some(g => g.payload) ? ' (there\'s another.)' : ''), C.danger); flashT = performance.now();
}
function tick() {
  const f = F();
  if (!clockOff) S.turn++;
  if (!S.inStep) S.stepRun = 0;   // (SPRINTER's run of steps: broken by anything else)
  if (S.hover > 0 && !--S.hover) { S.hoverReady = true; say('the hover\'s down on the pad. get on it: BOARD.', C.green); }   // (THE ROOF)
  S.plantT = !S.inDuct && T[at(f, S.x, S.y)].hide && at(f, S.x, S.y) !== 'X' ? (S.plantT || 0) + 1 : 0; if (S.plantT) tally('bestPlant', S.plantT, true);   // (I LIVE HERE)
  S.boxT = !S.inDuct && at(f, S.x, S.y) === 'X' && !S.boxMoved ? (S.boxT || 0) + 1 : 0; if (S.boxT) tally('bestBox', S.boxT, true);   // (CARDBOARD)
  shadowStep(f);   // (SHADOW: before the dark count and before anything looks for you this turn)
  S.darkT = litAt(f, S.x, S.y) || S.inDuct ? 0 : (S.darkT || 0) + 1;   // (turns in the dark: NIGHT EYES used to grow with it; unused now)
  if (S.flare > 0) S.flare--;
  if (S.uniform > 0 && !--S.uniform) say('the UNIFORM is off. patrols see you again.', C.money);
  if (S.cloak > 0 && !--S.cloak) say('the CLOAK is off. they can see you.', C.money);
  if (S.fade > 0 && !--S.fade) say('FADE is over. you\'re back. (charging: ' + S.fadeCd + ' turns)', C.money);
  if (S.fadeCd > 0 && !--S.fadeCd && pass('NPH')) say('FADE is charged.', C.rare);
  if (S.spamCd > 0 && !--S.spamCd && pass('NPZ')) say('SPAM is charged.', C.accent);
  if (clockOff) { /* (paused: no countdown, no trace) */ }
  // THE WAY OUT (Greg, 2026-11-25; SNEAKERNET.md batch D): the ALARM running out doesn't hurt you, it brings security:
  // a patrol in by the way in (reinforce), and another every REINF_EVERY turns (S.alarm counts to the next one; ALARM
  // DELAY adds to it). The training and THE BBS: none (it just runs out).
  else if (S.have && !S.training && !S.bbs) { if (S.alarm > 0) S.alarm--; if (S.alarm === 0) { reinforce(f); S.alarm = REINF_EVERY; } }
  else if (S.alarm > 0) S.alarm--;
  // the way in: TIMED's floor clock (out: security comes, as the ALARM's does); and a tripped alarm's clock
  if (!clockOff && !S.have && timed && f.clock != null) {
    f.clock--;
    if (f.clock <= 0 && -f.clock % REINF_EVERY === 0) reinforce(f, f.clock === 0 ? 'this floor\'s clock is out. ' : '');
  }
  if (!clockOff && f.trip > 0 && !--f.trip) backup(f);
  if (!clockOff && S.heat > 0 && ++S.quiet >= HEAT_FADE) { S.heat--; S.quiet = 0; say('quiet a while: the ALERT drops to ' + S.heat + '/' + S.heatMax + '.', C.money); }
  if (f.smoke) for (const [k, t] of f.smoke) { if (t <= 1) f.smoke.delete(k); else f.smoke.set(k, t - 1); }   // (SMOKE clears)
  if (f.powerOff > 0 && !--f.powerOff) say('the power\'s back. lights on, belts running.', C.money);
  beltsStep(f); fleasStep(f); crowdStep(f);
  // the arm turns
  // the wall SCANNER (batch M2): a cell a turn, back and forth; caught in its beam: burned, as the spinning one
  for (const w of f.wscans || []) { if (w.off > 0) w.off--; else { w[w.ax] += w.d; if (w[w.ax] >= w.hi || w[w.ax] <= w.lo) w.d = -w.d;
    if (f.friendlyBeams) beamStun(f, wscanBeam(f, w));
    else if (!S.inDuct && wscanBeam(f, w).some(([x, y]) => x === S.x && y === S.y)) { if (dodged()) say('the SCANNER sweeps past you. DODGE.', C.money); else { hurt('> the SCANNER beam burns you. -1 INT.'); if (S.over) return; } } } }
  if (f.arm && f.arm.off > 0) f.arm.off--;   // (EMP)
  else if (f.arm) { f.arm.dir = (f.arm.dir + 1) % 8; if (f.friendlyBeams) beamStun(f, armCells(f)); else if (!S.inDuct && armCells(f).some(([x, y]) => x === S.x && y === S.y)) { if (dodged()) say('the SCANNER beam sweeps past you. DODGE.', C.money); else { hurt('> the SCANNER beam burns you. -1 INT.'); if (S.over) return; } } }   // (it hurts; it doesn't raise the ALERT: Greg, 2026-11-24)
  // LAG SPIKE (batch I3): every other turn, nothing else moves
  if (S.adren > 0) S.adren--;
  if (f.snares) for (const [k, s] of f.snares) if (s.t != null && --s.t <= 0) f.snares.delete(k);   // (a sprung SNARE lets go)
  if (f.holo && --f.holo.t <= 0) f.holo = null;
  if (S.lag > 0 && S.lag-- % 2 === 0) return;
  // cameras sweep, and look
  for (const c of f.cams) {
    if (c.dead) continue;
    if (c.off > 0) { c.off--; continue; }   // (a TERMINAL turned it off)
    if (c.rest > 0) { c.rest--; continue; }
    if (!c.fixed) { c.k++; c.a = c.base + Math.sin(c.k * Math.PI / 4) * (Math.PI / 3); }   // (a fixed CAM, a set floor's: it doesn't turn)
    if (!S.inDuct && !f.friendly && inCone(f, c.x, c.y, c.a, Math.PI / 6, seenRange(14), S.x, S.y) && spotted(f, c, 'cam')) {   // (HIDDEN: seenRange; unseen: spotted)
      c.seen++; S.quiet = 0;
      if (c.seen < (pass('NP1') ? pass('NP1').looks : 2)) say('a CAM has you. ! get out of its cone.', C.money);   // (LOOP: it takes 3 turns)
      else { c.seen = 0; c.rest = 1; heatUp(f, '!! the CAM got a good look.'); }
    } else c.seen = 0;
  }
  // SPAM (batch H6): a patrol that sees a decoy goes after it (no ALERT); they last the turns
  if (f.spam) { if (--f.spam.t <= 0) f.spam = null; else for (const p of f.pats) if (!p.dead && !(p.ko > 0) && !(p.stun > 0) && !(p.blind > 0) && !p.sysop && !(p.chase > 0 && p.lx === S.x && p.ly === S.y)) {
    const d = f.spam.cells.find(([x, y]) => inCone(f, p.x, p.y, Math.atan2(p.fy, p.fx), PAT_HALF, PAT_RANGE, x, y)); if (d) { p.chase = 4; p.lx = d[0]; p.ly = d[1]; } } }
  // patrols
  // (one step a turn at most, Greg 2026-11-25: with the alarm up or the payload in your bag it was 2, and you couldn't
  // outrun them. Now they just stop resting: a step every turn)
  const steps = 1, hurry = S.alarm > 0 || S.have;
  for (const p of f.pats) {
    if (p.dead) continue;
    if (p.ko > 0) { if (!--p.ko) { p.chase = 0; p.pageT = S.turn; if (!p.guard && p.homeFi == null) p.back = route(f, p.x, p.y, p.path[p.i][0], p.path[p.i][1]); if (S.vis[p.y][p.x]) say('a PATROL comes to.', C.money); else if (pass('NP9')) say('PAGER: a ' + unitName(p) + ' wakes up.', C.money); } continue; }   // (pageT: PAGER)   // (knocked out: nothing; then back to its round)
    if (p.stun > 0) { p.stun--; continue; }
    if (p.homeFi != null && walkHome(f, p)) continue;   // (SOCK PUPPET moved it: it walks back to its own floor first)
    if (p.heavy || p.dog) { secUnit(f, p); if (S.over) return; continue; }   // (batch M1: their own ways)
    // BLINDER: it sees nothing, and now and then stumbles a step; then it finds its way back to its round
    if (p.blind > 0) {
      p.blind--; p.chase = 0;
      if (Math.random() < 0.3) { const to = D4.map(([a, b]) => [p.x + a, p.y + b]).filter(([x, y]) => T[at(f, x, y)].walk && !T[at(f, x, y)].duct && !(x === S.x && y === S.y)); if (to.length) { const [x, y] = to[Math.floor(Math.random() * to.length)]; patStep(f, p, x, y); } }
      if (!p.blind) { p.back = route(f, p.x, p.y, p.path[p.i][0], p.path[p.i][1]); if (S.vis[p.y][p.x]) say('the ' + unitName(p) + ' can see again.', C.money); }
      continue;
    }
    if (p.mimic) { mimicStep(f, p); if (S.over) return; continue; }   // (a HONEYPOT: it only ever comes for you)
    // RECALL: it walks to the nearest way out (exitNear: stairs up, a fire exit, the chute) and is gone
    if (p.leave) {
      if (!p.exit) p.exit = exitNear(f, p) || [p.x, p.y];
      const r = route(f, p.x, p.y, p.exit[0], p.exit[1]);
      // (at the stairs, or beside them: out it goes, even if you're standing on them)
      if (!r || r.length <= 2) { p.gone = true; if (S.vis[p.y][p.x]) say('the ' + unitName(p) + ' leaves the floor.', C.money); }
      else patStep(f, p, r[1][0], r[1][1]);
      continue;
    }
    // (on its round a patrol steps every PAT_PACE turns, so you can close in; it still looks every turn.
    // Chasing, or with the alarm up or the payload in your bag, it moves every turn. The ? warning reads p.beat too.)
    if (p.beat == null) p.beat = f.pats.indexOf(p);   // (staggered, so they don't all pause together)
    const rests = !hurry && !(p.chase > 0) && ++p.beat % PAT_PACE !== 0;
    for (let s = 0; s < steps; s++) {
      // (in a UNIFORM a patrol walks past you: only right next to you does it look twice)
      const sees = !S.inDuct && inCone(f, p.x, p.y, Math.atan2(p.fy, p.fx), PAT_HALF, seenRange(PAT_RANGE), S.x, S.y) && !(S.uniform > 0 && Math.abs(p.x - S.x) + Math.abs(p.y - S.y) > 1) && spotted(f, p, 'pat');
      if (sees && p.sysop) { banned('SYSOP saw you.'); return; }   // (THE BBS: no ALERT meter for him)
      if (sees) { const fresh = !p.chase; p.chase = 8; S.quiet = 0; p.lx = S.x; p.ly = S.y; if (fresh) heatUp(f, 'a PATROL saw you. it\'s coming.'); }
      if (rests && !(p.chase > 0)) break;   // (a resting beat: it looked, it stays put)
      if (p.chase > 0) {
        p.chase--;
        const r = route(f, p.x, p.y, p.lx, p.ly);
        if (r && r.length > 1) { patStep(f, p, r[1][0], r[1][1]); }
        else p.chase = 0;
        if (!p.chase) { p.back = route(f, p.x, p.y, p.path[p.i][0], p.path[p.i][1]); }
      } else if (p.back && p.back.length > 1) {
        if (patStep(f, p, p.back[1][0], p.back[1][1])) p.back.shift();   // (a crate or a closed door in the way: it waits, or opens it)
      } else if (p.guard) {
        // a GUARD stands its post and looks about: ahead, left, ahead, right
        p.back = null;
        if (!p.dumb && ++p.tw % GUARD_TURN === 0) { const [bx, by] = p.base; p.look = ((p.look || 0) + 1) % 4; [p.fx, p.fy] = [[bx, by], [by, -bx], [bx, by], [-by, bx]][p.look]; }
      } else {
        p.back = null;
        let ni = p.i + p.d;
        if (ni >= p.path.length || ni < 0) { if (p.loop) ni = (ni + p.path.length) % p.path.length; else { p.d = -p.d; ni = p.i + p.d; } }
        const [nx, ny] = p.path[ni];
        if (patStep(f, p, nx, ny)) p.i = ni;   // (a crate in the way: it waits; a closed door: it opens it)
      }
      // (batch I1) the HOLO: the first patrol to see it raises the ALERT; one that gets to it, it flickers out
      if (f.holo && !p.sysop) { if (p.x === f.holo.x && p.y === f.holo.y) { f.holo = null; say('the HOLO flickers out.', C.mid); } else if (!f.holo.seen && inCone(f, p.x, p.y, Math.atan2(p.fy, p.fx), PAT_HALF, PAT_RANGE, f.holo.x, f.holo.y)) { f.holo.seen = true; p.chase = 6; p.lx = f.holo.x; p.ly = f.holo.y; heatUp(f, 'a PATROL saw the HOLO.'); } }
      // a SNARE: the first one in springs it; anything in it while it's sprung is stuck
      { const s = f.snares && f.snares.get(p.x + ',' + p.y); if (s) { if (s.t == null) { s.t = lv(SNK_ITEMS.snare, 'turns'); if (S.vis[p.y][p.x]) say('SNARE: got one.', C.accent); } p.stun = Math.max(p.stun || 0, s.t); p.chase = 0; break; } }
      if (p.x === S.x && p.y === S.y && !S.inDuct) {
        if (dodged()) { p.stun = 1; say('a PATROL grabs at you and misses. DODGE.', C.money); break; }   // (DODGE: it stumbles a turn)
        if (p.sysop) { banned('SYSOP walked into you.'); return; }
        if (pass('NPY') && !p.mimic && !p.heavy) { knockedOut(f, p, pass('NP3') ? pass('NP3').ko : KO_TURNS); tally('takedowns'); say('it walks into you and drops. BOUNCER.', C.accent); break; }   // (BOUNCER: batch H5)
        p.stun = 3; p.chase = 0; hurt('> a PATROL caught you. -1 INT.'); if (S.over) return; break; }
    }
  }
  if (f.pats.some(p => p.gone)) f.pats = f.pats.filter(p => !p.gone);   // (RECALLed off the floor)
  mineCheck(f);   // (CHARGE LVL 2: once they've moved)
}
// GUARD (Greg, 2026-11-24): stands its post, turning every GUARD_TURN of its beats to look about (tick). One a floor
// (F2, F3), a few cells off the way through, looking at it (placeGuard). Seeing you, it gives chase, then goes back.
const GUARD_TURN = 2;
function placeGuard(f, rooms, r, way, first) {
  const onWay = new Set(way.map(([x, y]) => x + ',' + y)), inRoom = new Set(rooms.filter(o => o !== first && o.role !== 'closet').flatMap(o => o.cells.map(([x, y]) => x + ',' + y))), opts = [];
  for (let i = 3; i < way.length - 2; i += 2) { const [wx, wy] = way[i];
    for (const [dx, dy] of D4) for (let k = 2; k <= 4; k++) { const x = wx + dx * k, y = wy + dy * k, key = x + ',' + y;
      if (!inb(x, y) || at(f, x, y) !== '.' || onWay.has(key) || !inRoom.has(key) || f.pats.some(p => p.x === x && p.y === y) || !los(f, x, y, wx, wy)) continue;
      opts.push([x, y, -dx, -dy]); } }
  if (!opts.length) return;
  const [x, y, fx, fy] = opts[Math.floor(r() * opts.length)], g = pat([[x, y]], true);
  Object.assign(g, { guard: true, fx, fy, base: [fx, fy], tw: 0 }); f.pats.push(g);
}
// USE: stairs, the ways out
const canUse = f => { const c = at(f, S.x, S.y); return c === 'v' || (!S.inDuct && ('<>EFK'.includes(c) || !!stationBeside(f) || !!doorBeside(f))); };
function use() {
  if (S.over) return;
  const aim0 = S.aim; S.peek = null; S.aim = null; S.ring = false;   // (USE is doing something: no more leaning out, no call to place)
  const f = F(), c = at(f, S.x, S.y);
  if (c === 'v') { S.inDuct = !S.inDuct; say(S.inDuct ? 'down into the duct. nothing sees you. 2 turns a step.' : 'up and out of the vent.', C.rare); tick(); look(); return draw(); }
  if (S.inDuct) { say('in a duct: climb out at a vent.', C.mid); return draw(); }
  // THE ROOF: up from F1's roof stairs; down from the roof's hut, back to them. The pad: call the hover, then board it.
  if (c === '<' && !S.onRoof && S.fi === 0) { S.onRoof = true; S.floorT = performance.now(); const n = F(); S.x = n.down.x; S.y = n.down.y; floorClock(n); say('up and out: THE ROOF.', C.accent); tick(); look(); return draw(); }
  if (c === '>' && S.onRoof) { S.onRoof = false; S.floorT = performance.now(); const n = F(); S.x = n.roofAt.x; S.y = n.roofAt.y; say('back down to F1: ' + n.name + '.', C.accent); tick(); look(); return draw(); }
  if (c === 'H' && S.onRoof) {
    if (S.hoverReady) return leave(S.alerts ? 'O F F   T H E   R O O F' : 'C L E A N   J O B', S.have ? 'the hover lifts you off the roof, with it.' + (S.alerts ? '' : ' nobody saw a thing.') : 'off the roof by hover, empty handed.');
    if (!(S.hover > 0)) return callHover(f);
    say('the hover\'s coming: ' + S.hover + ' turns. hold out.', C.money); return draw();
  }
  if (c === '>' && S.tut && !tutDone('chips')) return deny('DIALUP: "the chip first."');   // (the training: the stairs wait for the CHIP RACK)
  if (c === '>') { S.fi++; S.floorT = performance.now(); const n = F(); S.x = n.up.x; S.y = n.up.y; floorClock(n); say('down to F' + (S.fi + 1) + ': ' + n.name + '.', C.accent); tick(); look(); return draw(); }
  if (c === '<') { S.fi--; S.floorT = performance.now(); const n = F(); S.x = n.down.x; S.y = n.down.y; say('up to F' + (S.fi + 1) + ': ' + n.name + '.', C.accent); tick(); look(); return draw(); }
  if (c === 'E') return leave(S.have ? (S.alerts ? 'O U T' : 'C L E A N   J O B') : 'O U T', S.have ? (S.alerts ? 'out the way you came, with it. they saw you, though.' : 'in and out the same door, with it. nobody saw a thing.') : 'out, empty handed.');
  if (c === 'F') return leave('L O U D   E X I T', S.have ? 'out the fire exit, with it. every daemon heard.' : 'out the fire exit, empty handed. loud.');
  // THE CHUTE: down into THE TRASH, a floor below (no trash room: the stairs up there). Not a way out any more.
  if (aim0 === 'GRAPPLE' && canClimb(f)) { return grappleUp(); }   // (GRAPPLE LVL 2: up the chute, from anywhere in THE TRASH)
  if (c === 'K' && S.fi + 1 < S.floors.length) { S.fi++; S.floorT = performance.now(); const n = F(), at0 = n.trash || n.up; S.x = at0.x; S.y = at0.y; floorClock(n); say('down the chute. you land in THE TRASH.', C.accent); tick(); look(); return draw(); }
  { const sb = stationBeside(f); if (sb) return openStation(f, sb.key, sb.st); }
  { const d = doorBeside(f); if (d) { f.open.delete(d + ''); say('you close the door.', C.text); tick(); look(); return draw(); } }
  say('nothing to USE here. (stairs, a way out, a station)', C.mid); draw();
}
// ACTIONS (Greg, 2026-11-24): the tray's one contextual button. Everything you can do right here, right now, as
// [label, note, do it, short label]: what you stand on (stairs, a way out, a vent), a station or an open door beside
// you, a PEEK each way there's an edge to lean round (peekDirs, worked out in look()), a CAM or the SCANNER beside you
// to wreck (SABOTEUR). One: the button is that thing. More: it opens a menu of them (a plain popup).
const STATION_NAME = { '7': 'SLOTS', Z: 'ORACLE', J: 'JUNCTION', O: 'TELEPORT', S: 'SUPPLY', T: 'TERMINAL', L: 'LOOT CACHE', R: 'RE-UP', B: 'BAG SWAP', Q: 'CHIP RACK', V: 'VENDING', C: 'COFFEE' };
const ARROW = (dx, dy) => dx > 0 ? '►' : dx < 0 ? '◄' : dy > 0 ? '▼' : '▲';
function actions() {
  if (!S || S.over) return [];
  const f = F(), c = at(f, S.x, S.y), out = [];
  if (c === 'v') out.push([S.inDuct ? 'CLIMB OUT' : 'DUCT', S.inDuct ? 'up and out of the vent' : 'down into the duct', use, S.inDuct ? 'OUT' : 'DUCT']);
  if (S.inDuct) return out;
  const tile = { '>': ['DOWN', 'the stairs down'], '<': ['UP', 'the stairs up'], E: ['LEAVE', 'out the way you came'], F: ['EXIT', 'the fire exit: out now. loud: less pay'], K: ['CHUTE', 'down into THE TRASH, a floor below'] }[c];
  if (tile) out.push([tile[0], tile[1], use, tile[0]]);
  if (c === 'H' && S.onRoof) out.push(S.hoverReady ? ['BOARD', 'the hover: off the roof', use, 'BOARD'] : S.hover > 0 ? ['WAIT FOR IT', 'the hover: ' + S.hover + ' turns', () => act(0, 0), 'HOLD ' + S.hover] : ['CALL HOVER', 'loud: +1 ALERT, and they all come. then hold out ' + HOVER_TURNS + ' turns', use, 'CALL']);
  for (const sb of stationsBeside(f)) if (STATION_NAME[sb.st.kind]) out.push([STATION_NAME[sb.st.kind], 'use it', () => openStation(f, sb.key, sb.st), STATION_NAME[sb.st.kind]]);
  for (const [i, j] of D4) { const k = (S.x + i) + ',' + (S.y + j); if (captchaAt(f, S.x + i, S.y + j) && !doorOpen(f, S.x + i, S.y + j)) out.push(['CAPTCHA', 'the locked door: pick its glyph', () => tryCaptcha(f, k), 'CAPTCHA']); }
  for (const [i, j] of D4) if (at(f, S.x + i, S.y + j) === 'N') { const nx = S.x + i, ny = S.y + j; out.push(['READ NOTE', 'what it says', () => { S.info = infoAt(f, nx, ny); tutCheck(); draw(); }, 'READ']); }   // (A2: no turn, as a tap)
  for (const [i, j] of D4) { const p = f.pats.find(q => !q.dead && !(q.ko > 0) && !q.sysop && !q.heavy && q.x === S.x + i && q.y === S.y + j);   // (TAKE DOWN: takeDown; SYSOP isn't one)
    if (p) { const front = (S.x - p.x) * p.fx + (S.y - p.y) * p.fy > 0 && !(p.stun > 0) && !(p.blind > 0) && !(pass('NPO') && !p.chase);
      out.push(['TAKE DOWN ' + ARROW(i, j), front ? 'from the front: a scuffle, -1 INT' : 'quietly: out ' + (pass('NP3') ? pass('NP3').ko : KO_TURNS) + ' turns, ALERT clear', () => takeDown(f, p), 'KO ' + ARROW(i, j)]); } }
  const d = doorBeside(f); if (d) out.push(['CLOSE DOOR', pass('NPR') ? 'shut it and bolt it: 5 turns for anyone after you' : 'shut it: nothing sees through', () => { f.open.delete(d + ''); if (pass('NPR')) (f.bolts = f.bolts || new Map()).set(d + '', pass('NPR').turns); say(pass('NPR') ? 'you shut the door and bolt it. DEADBOLT.' : 'you close the door.', C.text); tick(); look(); draw(); }, 'CLOSE']);   // (DEADBOLT: batch G4)
  // DUCT RAT (batch H2): over a duct, not at a vent: drop in
  if (pass('NPV') && !S.inDuct && at(f, S.x, S.y) !== 'v' && (f.under.get(S.x + ',' + S.y) || []).length) out.push(['DROP IN', 'into the duct under you (out at a vent)', () => { S.inDuct = true; say('DUCT RAT: you pry up the floor and drop in.', C.rare); tick(); look(); draw(); }, 'DROP IN']);
  // SPAM (batch H6): a recharge, not once a floor (Greg, 2026-11-26). Charging, it's still on the list, and says how long
  if (pass('NPZ') && !S.inDuct && !S.training) out.push(S.spamCd > 0 ? ['SPAM', 'charging: ' + S.spamCd + ' turns', () => { say('SPAM is charging: ' + S.spamCd + ' turns.', C.mid); draw(); }, 'SPAM ' + S.spamCd]
    : ['SPAM', 'fake @s all over the floor, ' + pass('NPZ').turns + ' turns. then ' + pass('NPZ').recharge + ' to charge', () => spam(f), 'SPAM']);
  // SOCK PUPPET (batch H7): the last one you knocked out, while it's out, on any floor
  if (pass('NP0') && S.lastKO && !S.lastKO.p.dead && !S.inDuct && !S.onRoof && !S.training) out.push(['SOCK PUPPET', 'swap with the ' + unitName(S.lastKO.p) + ' you knocked out' + (S.lastKO.p.ko > 0 ? '' : ' (awake)') + (S.lastKO.fi !== S.fi ? ' (F' + (S.lastKO.fi + 1) + ')' : ''), sockPuppet, 'SWAP']);
  // ROOT (Greg, 2026-11-26, as the machines): on or by a belt, run it the other way (that belt; a turn; any number of times)
  if (pass('NP2') && !S.inDuct && f.beltAt) { const b = [[0, 0], ...D4].map(([i, j]) => f.beltAt.get((S.x + i) + ',' + (S.y + j))).find(Boolean); if (b) out.push(['REVERSE BELT', 'ROOT: this belt runs the other way', () => reverseBelt(f, b.b), 'REVERSE']); }
  // KNOCK (batch G1): beside a wall, anyone; the patrols near come to look (LOUD KNOCK: farther)
  if (!S.training && D4.some(([i, j]) => at(f, S.x + i, S.y + j) === '#')) out.push(['KNOCK', 'on the wall: the patrols near come to look', () => knock(f, S.x, S.y), 'KNOCK']);
  // LOCKPICK (batch G3): a locked door or a CAPTCHA DOOR beside you, 3 turns
  if (pass('NPT')) for (const [i, j] of D4) { const x = S.x + i, y = S.y + j; if (at(f, x, y) === '+' && !doorOpen(f, x, y) && (lockAt(f, x, y) || captchaAt(f, x, y))) out.push(['PICK LOCK', pass('NPT').turns + ' turns: it opens', () => pickLock(f, x, y), 'PICK']); }
  for (const [dx, dy] of S.peekDirs || []) out.push(['PEEK ' + ARROW(dx, dy), 'lean out and look, without stepping out', () => peek(dx, dy), 'PEEK ' + ARROW(dx, dy)]);
  for (const a of sabotageTargets(f)) out.push(['WRECK ' + a.name, 'out for good. quiet', () => wreck(f, a), 'WRECK']);
  // LVL 2 tools (Greg, 2026-11-27): CHARGE lays a MINE, BOX picks up any box, ROPE climbs back up
  { const g = S.gear.find(x => x.key === 'frag'); if (g && g.n > 0 && lv(SNK_ITEMS.frag, 'mine') && !(f.mines || []).some(m => m.x === S.x && m.y === S.y)) out.push(['LAY A MINE', 'a CHARGE, here: it blows when a patrol comes near', () => layMine(f), 'MINE']); }
  if (c === 'X' && lv(SNK_ITEMS.box, 'pickup')) out.push(['PICK UP BOX', 'fold it back into your tools', () => pickUpBox(f), 'PICK UP']);
  { const r = (f.ropes || []).find(q => q.x === S.x && q.y === S.y); if (r && S.fi > 0 && lv(SNK_ITEMS.rope, 'climb')) out.push(['CLIMB ROPE', 'back up through the hole', () => climbRope(r), 'CLIMB']); }
  return out;
}
// TAKEDOWN (Greg, 2026-11-24; an action too, 2026-11-25): a patrol or guard beside you. From behind or the side (the
// way it's facing: fx, fy) it's out, quietly, KO_TURNS, and it clears the ALERT. A stunned or blind one goes down from
// any side, free (Greg, 2026-11-25: walked into you, you've paid your INT already). From the front it's a scuffle:
// -1 INT, but it still goes down (in the training, it catches you: back to the checkpoint). Drawn as a z while it's out.
// Your turn. Stepping into it does the same (act).
function takeDown(f, p) {
  if (p.heavy) { say('the HEAVY doesn\'t go down. not by hand.', C.danger); return draw(); }   // (batch M1)
  if (p.sysop) { banned('you walked into SYSOP.'); return draw(); }   // (THE BBS: no taking him down)
  const front = (S.x - p.x) * p.fx + (S.y - p.y) * p.fy > 0;   // (you're on the side it's facing)
  let scuffle = '';
  if (front && !(p.stun > 0) && !(p.blind > 0) && !(pass('NPO') && !p.chase)) {   // (HANDS II: from the front too, if it hasn't seen you)
    if (dodged()) scuffle = 'it grabs at you and misses: DODGE. ';
    else {
      if (S.training) { p.stun = 3; p.chase = 0; }
      hurt('> the ' + unitName(p) + ' saw you coming. -1 INT.'); if (S.over || S.training) { look(); return draw(); }
      scuffle = 'a scuffle: -1 INT. ';
    }
  }
  tally('takedowns');   // (SNAKE)
  const ko = pass('NP3') ? pass('NP3').ko : KO_TURNS; knockedOut(f, p, ko); S.cloak = 0;   // (a takedown breaks a CLOAK)
  p.blind = 0; say(scuffle + 'you knock the ' + unitName(p) + ' out. ' + ko + ' turns.' + (S.heat ? ' ALERT clear.' : ''), scuffle && !/DODGE/.test(scuffle) ? C.danger : C.accent); S.heat = 0;   // (a takedown clears the ALERT meter: Greg)
  if (pass('NP7')) { const u = S.gear.find(g => g.key === 'uniform') || (S.gear.length < GEAR_SLOTS ? (S.gear.push({ key: 'uniform', n: 0 }), S.gear[S.gear.length - 1]) : null); if (u) { u.n += pass('NP7').uniform; say(S.msg + ' +1 UNIFORM.', C.accent); } else say(S.msg + ' no room for its UNIFORM.', C.accent); }   // (TURNCOAT; GEAR_SLOTS)
  tick(); look(); return draw();
}
// the button's label: the one action, or ACTIONS and how many (inside the brackets: w wide)
function actLabel(w) {
  const list = actions(), s = list.length === 1 ? list[0][3] : list.length ? 'ACTIONS ' + list.length : 'ACTIONS';
  const pad = w - s.length, l = Math.max(0, Math.floor(pad / 2));
  return '[' + ' '.repeat(l) + s + ' '.repeat(Math.max(0, pad - l)) + ']';
}
function doAction() {
  const list = actions(); if (S.popup || S.form) return;
  if (!list.length) { say('nothing to do here.', C.mid); return draw(); }
  if (list.length === 1) return list[0][2]();
  S.popup = { title: 'ACTIONS', line: 'what now?', opts: list, plain: true }; draw();
}
// OFF THE EDGE (Greg, 2026-11-27): a ROPE or a GRAPPLE at LVL 2 makes THE ROOF's open edge a way out, as the hover:
// walk off it with one (it's spent), or zip a GRAPPLE at it (your last one too). A clean job if nobody saw you.
const edgeTool = () => ['rope', 'grapple'].find(k => lv(SNK_ITEMS[k], 'roof') && S.gear.some(g => g.key === k && g.n > 0));
const roofOut = (how) => leave(S.alerts ? 'O F F   T H E   R O O F' : 'C L E A N   J O B', S.have ? how + ', with it.' + (S.alerts ? '' : ' nobody saw a thing.') : how + ', empty handed.');
function leave(head, line) {
  // EPISODE 1 ends on the shareware screen; THE BBS on whether the envelope's in, and whether anyone saw you
  // (the end screen: 3 lines at most, 32 wide each, or they run into each other and the buttons)
  if (S.training) { tally('infTrained'); S.over = { win: true, head: 'E P I S O D E   1', lines: ['thanks for playing EPISODE 1.', 'register for the full game:', 'send $40 to SYSOP, PO BOX 1994.'] }; return draw(); }
  if (S.bbs) { S.over = S.dropped ? (S.alerts ? { win: true, head: 'P A I D', lines: ['SYSOP: "...DIALUP."', 'paid in full. still banned.', 'seen: ' + S.alerts + '   turns: ' + S.turn] }
    : { win: true, head: 'R E G I S T E R E D', lines: ['SYSOP: "who left this."', 'REGISTERED TO: NEW_USER', 'DIALUP: "...good."'] })
    : { win: false, head: 'O U T', lines: ['out, envelope still on you.', 'DIALUP: "...you didn\'t drop it?"'] }; return draw(); }
  const loot = crLeft();   // (your finds: yours now you're out)
  if (S.payN > 1) line = line.replace(/with it/, 'with both');
  S.over ={ win: S.have, head, lines: [line, 'turns: ' + S.turn + '   seen: ' + S.alerts + '   INT: ' + S.int + '/' + S.intMax].concat(loot ? ['loot: ' + (S.loot || []).length + ' finds, ' + loot + ' CR'] : []) }; draw();
}
// the nearest you can see of a list, within range (rows count double, as the cones)
const nearest = (list, range) => list.filter(o => S.vis[o.y][o.x] && Math.hypot(o.x - S.x, (o.y - S.y) * 2) <= range).sort((a, b) => Math.hypot(a.x - S.x, (a.y - S.y) * 2) - Math.hypot(b.x - S.x, (b.y - S.y) * 2))[0];
// what each item does (SNK_ITEMS has its text and numbers): (f, it) => false if it can't be used now (not spent, no turn)
const GEAR_USE = {
  flare(f, it) { S.flare = lv(it, 'turns'); S.flareFade = true; say('FLARE: the whole floor, for ' + lv(it, 'turns') + ' turns.', C.money); },
  cloak(f, it) { S.cloak = lv(it, 'turns'); say('CLOAK: nothing sees you. ' + lv(it, 'turns') + ' turns.', C.rare); },
  uniform(f, it) { S.uniform = lv(it, 'turns'); for (const p of f.pats) p.chase = 0; say('UNIFORM: patrols take you for staff, ' + lv(it, 'turns') + ' turns. not up close.', C.money); },
  smoke(f, it) {
    f.smoke = f.smoke || new Map();
    const n = lv(it, 'size'); for (let y = S.y - n; y <= S.y + n; y++) for (let x = S.x - n; x <= S.x + n; x++) if (T[at(f, x, y)].walk) f.smoke.set(x + ',' + y, it.turns);   // (LVL 2: 5x5)
    say('SMOKE: nothing sees through it. ' + it.turns + ' turns.', C.money);
  },
  jammer(f, it) {
    // (and the PRESSURE TILES you've found within its range go dead for good: B3, Greg 2026-11-25)
    const tiles = f.ptiles ? [...f.ptiles].filter(([k, t]) => { const [x, y] = k.split(',').map(Number); return t.armed && t.known && Math.hypot(x - S.x, (y - S.y) * 2) <= it.range; }) : [];
    for (const [, t] of tiles) t.armed = false;
    const c = nearest(f.cams.filter(c => !c.dead && !(c.off > 0)), it.range);
    if (!c && !tiles.length) { say('no CAM in sight.', C.mid); return false; }
    if (c) { c.off = lv(it, 'turns'); c.seen = 0; }
    say('JAMMER: ' + (c ? 'that CAM is dead ' + lv(it, 'turns') + ' turns' : '') + (c && tiles.length ? '; ' : '') + (tiles.length ? tiles.length + ' tile' + (tiles.length > 1 ? 's' : '') + ' dead' : '') + '.', C.accent);
  },
  flea(f, it) {
    const [dx, dy] = S.lastDir || [1, 0];
    (f.fleas = f.fleas || []).push({ x: S.x, y: S.y, dx, dy, t: it.turns, watch: false });
    say('a FLEA skitters off ' + ARROW(dx, dy) + '. you see what it sees.', C.accent);
  },
  blinder(f, it) {
    const p = nearest(f.pats.filter(p => !p.dead && !(p.ko > 0) && !(p.blind > 0)), 99); if (!p) { say('nothing in sight to blind.', C.mid); return false; }
    p.blind = lv(it, 'turns'); p.chase = 0; p.back = null; say('BLINDER: the ' + unitName(p) + ' can\'t see. ' + lv(it, 'turns') + ' turns.', C.accent);
  },
  darts(f, it) {
    // (a dart needs a line from you: not through a friendly CAM's view)
    const p = nearest(f.pats.filter(p => !p.dead && !(p.ko > 0) && !p.heavy && los(f, S.x, S.y, p.x, p.y)), it.range);   // (a HEAVY: no) if (!p) { say('no PATROL in range (' + it.range + ').', C.mid); return false; }
    knockedOut(f, p, lv(it, 'ko')); say('DART: the PATROL drops. out ' + lv(it, 'ko') + ' turns.', C.accent);
  },
  box(f) { if (at(f, S.x, S.y) !== '.' || (f.stations && f.stations.get(S.x + ',' + S.y)) || (f.beltAt && f.beltAt.has(S.x + ',' + S.y))) { say('no room for a box here: plain floor only.', C.mid); return false; }
    set(f, S.x, S.y, 'X'); say('BOX: you fold it out and get in. keep still.', C.money); },
  medkit(f, it) { if (S.int >= S.intMax) { say('INT is full.', C.mid); return false; } const n = lv(it, 'int'); S.int = Math.min(S.intMax, S.int + n); say('MED KIT: +' + n + ' INT.', C.green); },   // (LVL 2: +2)
  // (NOISE: pick the way first, as a PEEK; throwNoise spends it)
  noise() { S.aim = S.aim === 'NOISE' ? null : 'NOISE'; say(S.aim ? 'NOISE: throw it which way?' : 'no NOISE.', S.aim ? C.accent : C.mid); return false; },
  // (batch I1) HOLO, GRAPPLE, DRILL: pick the way first, as NOISE (aimed spends it)
  holo() { S.aim = S.aim === 'HOLO' ? null : 'HOLO'; say(S.aim ? 'HOLO: throw it which way?' : 'no HOLO.', S.aim ? C.accent : C.mid); return false; },
  grapple() { S.aim = S.aim === 'GRAPPLE' ? null : 'GRAPPLE'; say(S.aim ? 'GRAPPLE: which way?' + (canClimb(F()) ? ' or tap the chute ▴: up it.' : '') : 'no GRAPPLE.', S.aim ? C.accent : C.mid); return false; },
  drill() { S.aim = S.aim === 'DRILL' ? null : 'DRILL'; say(S.aim ? 'DRILL: which wall?' : 'no DRILL.', S.aim ? C.accent : C.mid); return false; },
  bug(f, it) { if ((f.bugs || []).some(b => b.x === S.x && b.y === S.y)) { say('there\'s a BUG here already.', C.mid); return false; } (f.bugs = f.bugs || []).push({ x: S.x, y: S.y }); say('BUG: stuck down. you see all round it, from now on.', C.accent); },
  snare(f, it) { f.snares = f.snares || new Map(); if (f.snares.has(S.x + ',' + S.y)) { say('a SNARE\'s here already.', C.mid); return false; } f.snares.set(S.x + ',' + S.y, { t: null }); say('SNARE: laid. the first one in springs it.', C.accent); },
  emp(f, it) {
    const r = lv(it, 'range'), near = (x, y) => Math.hypot(x - S.x, (y - S.y) * 2) <= r * 2;
    let n = 0; for (const c of f.cams) if (!c.dead && near(c.x, c.y)) { c.off = Math.max(c.off || 0, it.turns); c.seen = 0; n++; }
    if (f.arm && near(f.arm.x, f.arm.y)) { f.arm.off = it.turns; n++; }
    for (const w of f.wscans || []) if (near(w.x, w.y)) { w.off = it.turns; n++; }
    let s = 0; for (const p of f.pats) if (!p.dead && !(p.ko > 0) && near(p.x, p.y)) { p.stun = Math.max(p.stun || 0, it.stun); s++; }
    boom(S.x, S.y);
    say('EMP: ' + n + ' machine' + (n === 1 ? '' : 's') + ' dead ' + it.turns + ' turns' + (s ? ', ' + s + ' stunned' : '') + '.', C.accent);
  },
  adren(f, it) { S.adren = lv(it, 'turns'); S.adrenStep = false; say('ADRENALINE: every second step free, ' + S.adren + ' turns.', C.green); },   // (LVL 2: 8)
  rope(f, it) {
    if (S.onRoof || S.fi + 1 >= S.floors.length) { say('nothing below this floor. (a sewer, someday?)', C.mid); return false; }
    const n = S.floors[S.fi + 1]; let best = null;
    for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) if (at(n, x, y) === '.' && !n.pats.some(p => p.x === x && p.y === y)) { const d = Math.hypot(x - S.x, (y - S.y) * 2); if (!best || d < best[2]) best = [x, y, d]; }
    if (!best) { say('nowhere clear below.', C.mid); return false; }
    (n.ropes = n.ropes || []).push({ x: best[0], y: best[1], up: [S.x, S.y] });   // (it hangs there: LVL 2 climbs it, ACTIONS)
    S.fi++; S.x = best[0]; S.y = best[1]; S.floorT = performance.now(); S.slide = null; floorClock(F());
    say('ROPE: through the floor, down to F' + (S.fi + 1) + '.' + (lv(it, 'climb') ? ' it stays: climb back up it.' : ''), C.accent);
  },
  lag(f, it) { S.lag = lv(it, 'turns'); say('LAG SPIKE: they\'re moving at half speed. ' + S.lag + ' turns.', C.rare); },   // (LVL 2: 10)
  frag(f) { blast(f, S.x, S.y); say('CHARGE: a hole in everything near you. LOUD: they\'re all coming.', C.danger); },
};
// CHARGE's blast (the tray's, where you stand; or a MINE's, where it lies): the 3x3 round it, walls and plants to floor
// (never the building's edge), CAMs and patrols in it gone; then every patrol on the floor comes to look.
function blast(f, cx, cy) {
  for (let y = cy - 1; y <= cy + 1; y++) for (let x = cx - 1; x <= cx + 1; x++) {
    if ('#p'.includes(at(f, x, y)) && x > 0 && y > 0 && x < MW - 1 && y < MH - 1) set(f, x, y, '.');
    for (const c of f.cams) if (c.x === x && c.y === y) c.dead = true;
    for (const p of f.pats) if (p.x === x && p.y === y) p.dead = true;
  }
  for (const p of f.pats) { p.chase = 10; p.lx = cx; p.ly = cy; }
  boom(cx, cy);
}
// CHARGE, LVL 2 (Greg, 2026-11-27): ACTIONS: LAY A MINE (a charge) where you stand. It goes off when a patrol steps
// next to it (or onto it): the same blast (tick). It doesn't hurt you, as a CHARGE doesn't.
function layMine(f) {
  if (!spend('frag')) return draw();
  (f.mines = f.mines || []).push({ x: S.x, y: S.y }); say('MINE: laid. the first patrol to come near sets it off.', C.danger); tick(); look(); draw();
}
// ROPE, LVL 2: the rope you came down hangs where you landed; ACTIONS: CLIMB ROPE, back up through the hole (a turn,
// any number of times: a chute you carry, both ways)
function climbRope(r) {
  S.fi--; S.x = r.up[0]; S.y = r.up[1]; S.slide = null; S.floorT = performance.now();
  say('ROPE: back up, F' + (S.fi + 1) + '.', C.accent); tick(); look(); draw();
}
// BOX, LVL 2: in any CARDBOARD BOX (yours, or one you found), ACTIONS: PICK UP. It folds back into your tools (room
// for it: a BOX slot already, or a free one), to fold out again anywhere
function pickUpBox(f) {
  const g = S.gear.find(x => x.key === 'box');
  if (!g && S.gear.length >= GEAR_SLOTS) { say('no room: ' + GEAR_SLOTS + ' kinds of tool at most.', C.mid); return draw(); }
  if (g) g.n++; else S.gear.push({ key: 'box', n: 1 });
  set(f, S.x, S.y, '.'); say('BOX: folded up. yours to fold out again.', C.money); tick(); look(); draw();
}
function mineCheck(f) {
  for (const m of [...(f.mines || [])]) if (f.pats.some(p => !p.dead && !p.sysop && Math.max(Math.abs(p.x - m.x), Math.abs(p.y - m.y)) <= 1)) {
    f.mines = f.mines.filter(q => q !== m); blast(f, m.x, m.y); say('MINE: it goes off. LOUD: they\'re all coming.', C.danger);
  }
}
function useGear(k) {
  if (S.over) return;
  const g0 = S.gear.find(x => x.key === k), it = SNK_ITEMS[k]; if (!g0 || g0.n <= 0) { say('none left.', C.mid); return draw(); }
  if (S.inDuct && !it.duct) { say('not in a duct.', C.mid); return draw(); }
  if (GEAR_USE[k](F(), it) === false) return draw();
  g0.n--; tick(); look(); draw();
}
const booms = [];
// a boom: drawn (booms), and heard: f.noise, where and when (batch M1: the HEAVY and the WATCHDOG go to it)
const boom = (x, y) => { booms.push({ x, y, t: performance.now() }); if (S) F().noise = { x, y, t: S.turn }; };
// (batch I1) the aimed tools: spend one, then a turn
const spend = k => { const g0 = S.gear.find(x => x.key === k); if (!g0 || g0.n <= 0) return null; g0.n--; return g0; };
function throwHolo(dx, dy) {
  const f = F(), it = SNK_ITEMS.holo; let x = S.x, y = S.y;
  for (let i = 0; i < it.range; i++) { const nx = x + dx, ny = y + dy; if (!T[at(f, nx, ny)].walk || opaque(f, nx, ny)) break; x = nx; y = ny; }
  if (x === S.x && y === S.y) { say('a wall: nowhere to throw it.', C.mid); return draw(); }
  if (!spend('holo')) return draw();
  f.holo = { x, y, t: lv(it, 'turns'), seen: false };   // (LVL 2: 16) f.noise = { x, y, t: S.turn }; let n = 0;
  for (const p of f.pats) if (!p.dead && !(p.ko > 0) && !p.sysop && Math.hypot(p.x - x, (p.y - y) * 2) <= it.heard) { p.chase = 8; p.lx = x; p.ly = y; n++; }
  say('HOLO: a copy of you, talking loud. ' + (n ? n + ' come' + (n > 1 ? '' : 's') + ' to look.' : 'nobody near.'), C.rep); tick(); look(); draw();
}
function grapple(dx, dy) {
  const f = F(), it = SNK_ITEMS.grapple; let x = S.x, y = S.y;
  for (let i = 0; i < it.range; i++) { const nx = x + dx, ny = y + dy;
    if (S.onRoof && at(f, nx, ny) === 'o' && lv(it, 'roof')) { if (!spend('grapple')) return draw(); S.x = nx; S.y = ny; return roofOut('off the edge on your GRAPPLE'); }   // (LVL 2: THE EDGE is a way out, your last one too)
    if (!T[at(f, nx, ny)].walk || opaque(f, nx, ny) || f.pats.some(p => !p.dead && p.x === nx && p.y === ny)) break; x = nx; y = ny; }
  if (x === S.x && y === S.y) { say('nothing to zip to that way.', C.mid); return draw(); }
  if (!spend('grapple')) return draw();
  S.slide = { x: S.x, y: S.y, t: performance.now() }; S.x = x; S.y = y; say('GRAPPLE: zip.', C.accent); tick(); look(); draw();
}
// GRAPPLE, LVL 2: up the chute from THE TRASH, to the chute on the floor above
function grappleUp() {
  const up = S.floors[S.fi - 1], k = up && (() => { for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) if (at(up, x, y) === 'K') return [x, y]; })();
  if (!k || !spend('grapple')) return draw();
  S.fi--; S.x = k[0]; S.y = k[1]; S.slide = null; S.floorT = performance.now(); say('GRAPPLE: up the chute, F' + (S.fi + 1) + '.', C.accent); tick(); look(); draw();
}
// (Greg, 2026-11-26) A hall has no walls of its own: it's floor cut through the empty space (' '), and that space is
// what reads as its wall. So the DRILL cuts wall and empty space alike. It runs its whole range (5 cells), across a
// hall or a room it comes out in and on through the wall past it, stopping at anything else (glass, a machine, the
// map's edge). It keeps only the cuts up to the last floor it reached, so it never leaves a dead end or digs out
// into nothing; not spent if it reaches no floor at all. The wall must be right next to you.
function drill(dx, dy) {
  const f = F(), it = SNK_ITEMS.drill, cut = (x, y) => { const c = at(f, x, y); return c === '#' || c === ' '; };
  if (!cut(S.x + dx, S.y + dy)) { say('no wall that way.', C.mid); return draw(); }
  let last = 0;   // (the farthest step that's floor you can walk on)
  for (let i = 1; i <= lv(it, 'range'); i++) { const nx = S.x + dx * i, ny = S.y + dy * i;   // (LVL 2: 8)
    if (nx <= 0 || ny <= 0 || nx >= MW - 1 || ny >= MH - 1) break;
    if (cut(nx, ny)) continue; if (passable(f, nx, ny)) { last = i; continue; } break; }
  if (!last) { say('too thick: the DRILL can\'t get through that way.', C.mid); return draw(); }
  if (!spend('drill')) return draw();
  let n = 0; for (let i = 1; i < last; i++) if (cut(S.x + dx * i, S.y + dy * i)) { set(f, S.x + dx * i, S.y + dy * i, '.'); n++; }
  const x = S.x + dx * last, y = S.y + dy * last;   // (the noise is where it comes out, the far end)
  for (const p of f.pats) if (!p.dead && !(p.ko > 0) && !p.sysop && Math.hypot(p.x - x, (p.y - y) * 2) <= it.heard) { p.chase = 6; p.lx = x; p.ly = y; }
  boom(x, y); say('DRILL: through ' + n + ' of wall. noisy.', C.money); tick(); look(); draw();
}
// NOISE: thrown up to its range that way (a wall stops it); the patrols near where it lands go to look
function throwNoise(dx, dy) {
  const f = F(), g0 = S.gear.find(x => x.key === 'noise'), it = SNK_ITEMS.noise; if (!g0 || g0.n <= 0) return draw();
  let x = S.x, y = S.y;
  for (let i = 0; i < lv(it, 'range'); i++) { const nx = x + dx, ny = y + dy; if (!T[at(f, nx, ny)].walk || opaque(f, nx, ny)) break; x = nx; y = ny; }   // (LVL 2: 10)
  if (x === S.x && y === S.y) { say('a wall: nowhere to throw it.', C.mid); return draw(); }
  g0.n--; let n = 0;
  for (const p of f.pats) if (!p.dead && !(p.ko > 0) && Math.hypot(p.x - x, (p.y - y) * 2) <= it.heard) { p.chase = 6; p.lx = x; p.ly = y; n++; }
  boom(x, y);
  say('NOISE: a clatter. ' + (n ? n + ' PATROL' + (n > 1 ? 's go' : ' goes') + ' to look.' : 'nobody near to hear.'), C.money);
  tick(); look(); draw();
}

// ---------- drawing ----------
let hits = [];
function put(x, y, s, col = C.text, bold = false, bg = null) {
  g.font = `${bold ? 800 : 400} ${L.fs}px "JetBrains Mono", Consolas, monospace`;
  [...s].forEach((c, i) => {
    const px = L.ox + (x + i) * L.cw, py = L.oy + y * L.ch;
    if (bg) { g.fillStyle = bg; g.fillRect(px, py, L.cw + 0.5, L.ch + 0.5); }
    if (c !== ' ') { g.fillStyle = col; g.fillText(c, px + L.cw / 2, py + L.ch / 2 + L.fs * 0.06); }
  });
}
const putR = (y, s, col, bold) => put(SW - [...s].length, y, s, col, bold);
// (bold, as in the game: headings and names. The map's marks, buttons, the HUD and messages are plain. Greg, 2026-11-24:
// the map's pieces were bold and felt heavy; bold can come back on one that has to pop.)
function btn(x, y, s, id, fn, col = C.accent, on = true) {
  put(x, y, s, on ? col : C.dim);
  hits.push({ x, y, w: [...s].length, h: 1, id, fn: on ? fn : null });
}
// a tray box (the four across): column i of 4, 9 wide, rows 33-36, a name and a line under it. Picked (S.armed): filled.
function trayBox(i, label, sub, id, fn, col, on) {
  const x = i * 9, lit = on && id && S.armed === id, c = on ? col : C.dim, mid = s => { s = s.slice(0, 7); const l = Math.floor((7 - s.length) / 2); return ' '.repeat(l) + s + ' '.repeat(7 - s.length - l); };
  put(x, 33, '┌───────┐', c); put(x, 36, '└───────┘', c);
  put(x, 34, '│', c); put(x + 8, 34, '│', c); put(x, 35, '│', c); put(x + 8, 35, '│', c);
  put(x + 1, 34, mid(label), lit ? C.bg : c, false, lit ? c : null); put(x + 1, 35, mid(lit ? 'AGAIN' : sub), lit ? C.bg : on ? C.mid : C.dim, false, lit ? c : null);   // (picked: tap AGAIN)
  hits.push({ x, y: 33, w: 9, h: 4, id, fn: on ? fn : null });
}
// TWO TAPS ON A PHONE (Greg, 2026-11-24, as the game's own buttons): the first tap picks it and says what it does, the
// second does it. A mouse click or a key: at once. Anything else you do (a step, a wait, a tap on the map) drops the pick.
function armTap(id, fn, it) {
  return ev => {
    if (!ev || ev.pointerType === 'mouse' || S.armed === id) { S.armed = null; return fn(); }
    S.armed = id;
    const a = actions()[0];
    say(it ? itemName(it) + ': ' + itemTip(it) + '.' : a ? a[0] + ': ' + a[1] + '.' : '', C.accent); draw();
  };
}
const rule = y => put(0, y, '- '.repeat(18).trimEnd(), C.dim);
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
// CRATES are chips (Greg, 2026-11-24): a lowercase letter on the crate color, saying what's in it. What the letters
// mean is for later (gear, credits, loot...); for now any of these. The letter rides with its crate (f.crates).
const CRATE_LETTERS = 'abcdefghkmnprstwxyz';
function putCrate(f, x, y, r) { set(f, x, y, 'x'); (f.crates = f.crates || new Map()).set(x + ',' + y, CRATE_LETTERS[Math.floor(r() * CRATE_LETTERS.length)]); }
const crateLetter = (f, x, y) => (f.crates && f.crates.get(x + ',' + y)) || 'x';
function machineGlyph(f, x, y) {
  const m = (i, j) => at(f, i, j) === 'm', n = m(x, y - 1), s0 = m(x, y + 1), e = m(x + 1, y), w = m(x - 1, y);
  if (n && s0 && e && w) return '░';
  if (s0 && e && !n && !w) return '╭'; if (s0 && w && !n && !e) return '╮'; if (n && e && !s0 && !w) return '╰'; if (n && w && !s0 && !e) return '╯';
  if ((n || s0) && !(e && w)) return '│';
  return e || w ? '─' : '●';
}
// ECHO (NPM; Greg, 2026-11-26): what an unseen cell shows as. The run's seed, repeated along the rows (a step on each
// row down), in upper and lower case; each turn about 1 in 4 of them scrambles to a digit. In a duct too.
function echoGlyph(x, y) {
  const s = String(S.seed || 'ECHO').replace(/[^A-Za-z0-9]/g, '') || 'ECHO', h = hashStr(x + ',' + y + ':' + S.turn);
  const ch = (h & 7) < 2 ? String((h >>> 3) % 10) : s[(x + y * 3) % s.length];
  return (h >>> 8) & 1 ? ch.toLowerCase() : ch.toUpperCase();
}
// its color: walls, doors and halls brighter (the outlines), the rooms' floors fainter. Tinted toward the accent
// (Greg, 2026-11-26: a T, a J or a dim G in a wall read as a real thing); the sweep idea waits for the effects pass.
const echoCol = (f, x, y, c) => rgba(mixHex(C.mid, C.accent, 0.4), WALLISH.includes(c) || f.halls.has(x + ',' + y) ? 0.6 : 0.13);
const GLYPH = { '.': '·', '+': '+', '<': '▲', '>': '▼', 'E': '⌂', 'F': '◘', 'K': '▾', 'p': '▪', 'v': '▫', 'r': '▒', 'd': '▄', 'g': 'Y', 'u': '&', '=': '=', '"': '"', 'b': '>', 'x': 'x', 'T': 'T', 'L': '£', 'R': 'R', 'B': 'B', 'Q': 'S', 'V': 'V', 'C': 'c', 'N': 'n', 'j': '%', 'H': 'H', 'w': '▓', 'o': '▁', 's': '≡', 'I': '¶', 'A': '☺', 'S': '♦', 'X': '□', '|': '¦', '~': '≈', 'q': '■', 'h': '▬', 'J': 'J', 'O': '*', 'Z': '0', '[': '[', ']': ']', 'k': '▭', '7': '7' };
// the tiles' colors, by palette slot (looked up as it draws, so a palette switch takes)
const TCOL = { '.': 'dim', '+': 'text', '<': 'bright', '>': 'bright', 'E': 'accent', 'F': 'green', 'K': 'green', 'p': 'mid', 'v': 'rare', 'r': 'mid', 'd': 'mid', 'g': 'green', 'u': 'bright', '=': 'mid', '"': 'green', 'b': 'mid', 'x': 'leg', 'T': 'accent', 'L': 'money', 'R': 'green', 'B': 'rep', 'Q': 'rare', 'm': 'mid', '#': 'mid', 'V': 'money', 'C': 'rare', 'N': 'money', 'j': 'mid', 'H': 'accent', 'w': 'dim', 'o': 'danger', 's': 'rare', 'I': 'money', 'A': 'mid', 'S': 'money', 'X': 'money', '|': 'rare', '~': 'mid', 'q': 'mid', 'h': 'mid', 'J': 'money', 'O': 'rare', 'Z': 'rep', '[': 'rare', ']': 'rare', 'k': 'text', '7': 'money' };

// LOADING (was LOADING SCREEN; batch H3): a new floor (or the roof) wipes in whole for a moment, then out; S.vis is all of it,
// up to the wipe's edge, for the draw only (drawFrame)
function draw() {
  if (!S) return;
  const now = performance.now(), fk = S.fi + (S.onRoof ? 'r' : '');
  if (S.floorKey !== fk) { S.floorKey = fk; S.loadT = now; }
  const it = pass('NPW'), k = it && !S.inDuct && S.vis ? (now - (S.loadT || 0)) / it.ms : 1;
  if (k >= 1) return drawFrame();
  const keep = S.vis, edge = k < 0.35 ? k / 0.35 : k < 0.7 ? 1 : 1 - (k - 0.7) / 0.3, cut = Math.round(edge * MW);
  S.vis = keep.map((row, y) => row.map((v, x) => v || (k < 0.7 ? x < cut : x >= MW - cut)));
  try { drawFrame(); } finally { S.vis = keep; }
  requestAnimationFrame(draw);
}
function drawFrame() {
  devSync();
  const now = performance.now();
  hits = [];
  g.fillStyle = C.bg; g.fillRect(0, 0, innerWidth, innerHeight);
  // (DENY: the whole screen shakes side to side, dying away over SHAKE_MS)
  const shk = now - shakeT < SHAKE_MS ? Math.sin((now - shakeT) / 22) * (1 - (now - shakeT) / SHAKE_MS) * L.cw * 0.6 : 0;
  g.save(); g.translate(shk, 0);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  const f = F();
  // header and HUD (rows 0-4)
  put(0, 0, 'NeoN+1', C.accent, true); btn(SW - 7, 0, '[ NEW ]', 'new', () => newRun(newSeed())); if (!['swipe', 'stick'].includes(UIS[ui].key)) btn(SW - 11, 0, '[?]', 'help', toggleHelp);   // (SWIPE, the sticks: down in the tray)
  rule(1);
  put(0, 2, S.onRoof ? 'RF   ' : `F${S.fi + 1}/${S.floors.length} `, C.text); const nk = Math.min(1, (now - S.floorT) / DECRYPT_MS);   // (the game's DECRYPT, engine/fx.js: the name comes clear)
  put(5, 2, nk < 1 ? GAME.FX.decrypt(f.name, nk, S.fi, now, true) : f.name, C.bright, true);
  put(SW - 9, 2, 'INT ', C.mid); put(SW - 5, 2, '#'.repeat(Math.max(0, S.int)) + '-'.repeat(Math.max(0, S.intMax - Math.max(0, S.int))), S.int <= 1 ? C.danger : C.accent);
  btn(0, 3, kitName(), 'kit', openKit, C.accent);   // (tap: YOUR KIT, your passives and gear)
  // the ALERT meter (heatUp): a box a step, filled as you're seen
  put(8, 3, 'ALERT', C.mid); put(14, 3, '■'.repeat(S.heat) + '□'.repeat(S.heatMax - S.heat), S.heat ? C.danger : C.dim);
  if (S.have || S.envelope) put(15 + S.heatMax, 3, S.envelope ? '✉' : '$', C.money);   // (the payload's in your pack; THE BBS: the envelope you're bringing in)
  if (S.have) putR(3, (S.waves && !S.training ? 'BACKUP IN ' : 'OUT IN ') + String(S.alarm).padStart(2, '0'), clockOff ? C.mid : C.danger);   // (batch D: after the first patrol, the next one's count)
  else if (f.trip > 0) putR(3, `BACKUP IN ${String(f.trip).padStart(2, '0')}`, clockOff ? C.mid : C.danger);
  else if (timed && f.clock != null) putR(3, f.clock > 0 ? `FLOOR CLOCK ${String(f.clock).padStart(3, '0')}` : 'FLOOR CLOCK OUT', clockOff ? C.mid : f.clock > 0 ? C.money : C.danger);
  else putR(3, clockOff ? 'PAUSED' : `TURN ${String(S.turn).padStart(3, '0')}`, C.mid);
  rule(4);
  // the info card (rows 5 and 7) round the message line (row 6)
  const inf = S.info;
  if (inf) { put(0, 5, inf.glyph, C.bg, false, C.accent); put(2, 5, inf.name, C.bright, true); put(0, 7, inf.text.slice(0, SW), C.mid);
    // REMOTE (was BACKDOOR): a TERMINAL you've seen, anywhere on the floor: HACK it from here
    const k = inf.x + ',' + inf.y, st = f.stations && f.stations.get(k);
    if (pass('NPD') && st && st.kind === 'T' && !st.used && f.seen[inf.y][inf.x] && !S.inDuct && !S.over) btn(SW - 10, 5, '[  HACK  ]', 'hack', () => { S.info = null; openStation(f, k, st); }, C.accent);
    // TAGGED: a unit you tapped (seen): TAG it, or UNTAG it
    if (pass('NPC') && inf.unit && !inf.unit.dead && !S.over) btn(SW - 10, 5, inf.unit.tagged ? '[ UNTAG  ]' : '[  TAG   ]', 'tag', () => tagUnit(f, inf.unit), C.rare);
    // LONG ARM + SABOTEUR (batch E9): a CAM, the SCANNER or a found PRESSURE TILE you can see, from anywhere: WRECK it
    if (pass('NPG') && pass('NPE') && S.vis[inf.y][inf.x] && !S.inDuct && !S.over) { const t = wreckAt(f, inf.x, inf.y); if (t) btn(SW - 10, 5, '[ WRECK  ]', 'wreck', () => { S.info = null; wreck(f, t); }, C.accent); }
    // LONG ARM (batch E9): KNOCK on a wall you can see, from anywhere: the patrols near it come to look there
    if (pass('NPG') && S.vis[inf.y][inf.x] && at(f, inf.x, inf.y) === '#' && !S.inDuct && !S.over && !S.training) { const n = D4.map(([i, j]) => [inf.x + i, inf.y + j]).find(([x, y]) => T[at(f, x, y)].walk && S.vis[y][x]); if (n) btn(SW - 10, 5, '[ KNOCK  ]', 'knock', () => { S.info = null; knock(f, n[0], n[1]); }, C.money); }
    // LONG ARM: a LOOT CACHE or the payload you can see (through a friendly CAM too), from anywhere: GRAB it
    if (pass('NPG') && S.vis[inf.y][inf.x] && !S.inDuct && !S.over) {
      if (st && st.kind === 'L' && !st.used) btn(SW - 10, 5, '[  GRAB  ]', 'grab', () => { S.info = null; openStation(f, k, st); }, C.money);
      else if (f.payload && f.payload.x === inf.x && f.payload.y === inf.y) btn(SW - 10, 5, '[  GRAB  ]', 'grab', () => { S.info = null; takePayload(f); tick(); look(); draw(); }, C.money);
    } }
  else put(0, 5, 'tap anything for its info. [?]: help', C.dim);   // (the legend and the controls' how-to: the [?] popup)
  const mt = Math.min(S.msg.length, Math.floor((now - S.msgT) / 18)), red = now - flashT < 300;
  put(0, 6, ' '.repeat(SW), C.bg, false, red ? C.danger : S.msgCol === C.danger ? C.danger : C.seen);
  put(0, 6, ('> ' + S.msg).slice(0, Math.min(SW, mt + 2)), red || S.msgCol === C.danger ? C.bg : S.msgCol);
  // the floor (rows 8-30)
  const camCells = new Set(), armSet = new Set(armCells(f).map(([x, y]) => x + ',' + y)), wsSet = new Map((f.wscans || []).flatMap(w => wscanBeam(f, w).map(([x, y]) => [x + ',' + y, w])));
  for (const c of f.cams) if (!c.dead && !(c.off > 0)) for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) if (S.vis[y][x] && inCone(f, c.x, c.y, c.a, Math.PI / 6, 14, x, y)) camCells.add(x + ',' + y);
  const patCells = new Set();
  for (const p of f.pats) if (!p.dead && !p.stun && !(p.ko > 0) && !(p.blind > 0) && !p.mimic && S.vis[p.y][p.x]) for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) if (S.vis[y][x] && inCone(f, p.x, p.y, Math.atan2(p.fy, p.fx), PAT_HALF, PAT_RANGE, x, y)) patCells.add(x + ',' + y);
  const trail = new Set(S.have ? f.trail.map(([x, y]) => x + ',' + y) : []);
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
    const c = at(f, x, y), vis = S.vis[y][x], seen = f.seen[y][x];
    if (c !== ' ' && !vis && !seen && pass('NPM')) {   // (ECHO: the shape, not the thing. walls, doors, halls brighter; the rooms' floors fainter)
      put(x, MAP_Y + y, echoGlyph(x, y), echoCol(f, x, y, c)); continue; }
    if (c === ' ' || (!vis && !seen)) continue;
    const k0 = x + ',' + y;
    let ch = c === '+' && doorOpen(f, x, y) ? '/' : c === '#' ? wallGlyph(f, x, y) : c === 'm' ? machineGlyph(f, x, y) : c === 'b' ? beltGlyph(f, x, y) : c === 'x' ? crateLetter(f, x, y) : c === '.' && f.halls.has(k0) ? (f.junc && f.junc.has(k0) ? JUNC_GLYPH : HALL_GLYPH) : GLYPH[c] || c;
    if (c === 'X') ch = '┼';   // (a CARDBOARD BOX: its taped top, on a cardboard chip, below)
    let col = T[c].station && f.stations && f.stations.get(x + ',' + y) && f.stations.get(x + ',' + y).used ? C.dim : c === 'b' && ch === 'X' ? C.danger : c === 'x' || c === 'X' || c === 'E' ? C.bg : C[TCOL[c]] || C.text, bg = c === 'x' && vis ? C.leg : c === 'X' ? (vis ? C.money : rgba(C.money, 0.35)) : c === 'E' ? (vis ? C.green : rgba(C.green, 0.35)) : null;   // (YOUR DOOR: dark on a green chip, as the fire exit reads: Greg)   // (the press: red. a crate: a chip, its letter on the crate color)
    if (c === '+' && vis && lockAt(f, x, y)) col = C.danger;   // (a locked door: batch G3)
    if (!vis) { col = c === '.' ? C.seen : C.dim;
      if (c === 'T' && pass('NPD') && f.stations.get(k0) && !f.stations.get(k0).used) col = C[TCOL.T]; }   // (REMOTE: a terminal you can still hack stays lit, out of sight too: Greg, 2026-11-24)
    else {
      const k = x + ',' + y;
      if (litAt(f, x, y) && !f.litAll && c !== 'x') bg = rgba(C.money, 0.05);   // (lit: a faint warm wash)
      if (patCells.has(k)) bg = S.uniform > 0 ? rgba(C.money, 0.08) : rgba(C.leg, 0.13);   // (a patrol's view: orange, fainter than a CAM's)
      if (camCells.has(k) && c !== 'x') bg = rgba(f.friendly ? C.green : C.danger, 0.2);   // (FRIENDLY CAMS: their view, green)
      if (armSet.has(k)) { ch = armBeam(f); col = f.friendlyBeams ? C.green : C.danger; }
      else if (wsSet.has(k)) { const w = wsSet.get(k), other = (f.wscans || []).some(o => o !== w && wscanBeam(f, o).some(([a, b]) => a + ',' + b === k)); ch = other ? '╋' : w.bx ? '━' : '┃'; col = f.friendlyBeams ? C.green : C.danger; }   // (two beams cross: ╋)   // (the wall SCANNER's beam)
      if (trail.has(k) && c === '.') { ch = '•'; col = C.rep; }
    }
    // a CAPTCHA DOOR, shut and locked: a ? (a PRESSURE TILE you've spotted: ¤, dim once it's gone off)
    if (c === '+' && tutLocked(f, x, y)) col = vis ? C.danger : C.dim;   // (a training lock: red till its task is done)
    if (c === '+' && !doorOpen(f, x, y) && f.captcha && f.captcha.get(k0) && f.captcha.get(k0).locked) { ch = '?'; col = vis ? C.money : C.dim; }
    { const pt = f.ptiles && f.ptiles.get(k0); if (pt && pt.known) { ch = '¤'; col = pt.armed && vis ? C.danger : C.dim; } }
    put(x, MAP_Y + y, ch, col, false, bg);   // (the map's marks are plain: Greg, 2026-11-24)
  }
  // the ducts: a known one is a tint on the floor; down in one, the world above dims and the ducts show as pipes
  if (S.inDuct) { g.fillStyle = rgba(C.bg, 0.6); g.fillRect(L.ox, L.oy + MAP_Y * L.ch, SW * L.cw, MH * L.ch); }
  // (ECHO in a duct: over the dimming, or it'd all but vanish; the pipes go on top)
  if (S.inDuct && pass('NPM')) for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) { const c = at(f, x, y); if (c !== ' ' && !S.vis[y][x] && !f.seen[y][x]) put(x, MAP_Y + y, echoGlyph(x, y), echoCol(f, x, y, c)); }
  // (each cell once: where two ducts cross, the tint doesn't double up and look like one over the other; Greg)
  const ductCells = new Map(); for (const d of f.ducts) if (d.known || devReveal) for (const [x, y] of d.cells) ductCells.set(x + ',' + y, [x, y]);
  for (const [x, y] of ductCells.values()) {
    if (S.inDuct) { put(x, MAP_Y + y, ' ', C.bg, false, C.bg); put(x, MAP_Y + y, at(f, x, y) === 'v' ? GLYPH.v : pipeGlyph(f, x, y), C.rare, false, rgba(C.rare, 0.18)); }
    else { g.fillStyle = rgba(C.rare, 0.16); g.fillRect(L.ox + x * L.cw, L.oy + (MAP_Y + y) * L.ch, L.cw, L.ch); }
  }
  // the pieces: each one's cell cleared to the background first, so the floor's mark under it doesn't show through
  // (Greg, 2026-11-24: a patrol's P sat on a floor dot). A tint (a chasing patrol's) goes over the cleared cell.
  const piece = (x, y, ch, col, tint) => { put(x, MAP_Y + y, ' ', C.bg, false, C.bg); put(x, MAP_Y + y, ch, col, false, tint || null); };
  if (f.payload && (S.vis[f.payload.y][f.payload.x] || f.seen[f.payload.y][f.payload.x])) piece(f.payload.x, f.payload.y, '$', C.money);
  if (f.arm && S.vis[f.arm.y][f.arm.x]) piece(f.arm.x, f.arm.y, ARM_GLYPH, f.friendlyBeams ? C.green : C.danger);
  for (const w of f.wscans || []) if (S.vis[w.y][w.x] || f.seen[w.y][w.x]) piece(w.x, w.y, wsHead(w), w.off > 0 ? C.dim : f.friendlyBeams ? C.green : C.danger);
  // TAGGED: the watchers you've seen, out of sight now: dimmed, where you last saw them (a patrol: with an arrow the
  // way it faced). EARS: patrols near you show through walls, dimmed.
  if (pass('NPC')) {
    for (const c of f.cams) if (c.tag && !c.dead && !S.vis[c.y][c.x]) piece(c.x, c.y, CAM_GLYPH, C.dim);
    for (const p of f.pats) if (p.tagged && !p.dead && !S.vis[p.y][p.x]) { piece(p.x, p.y, p.ko > 0 ? 'z' : unitGlyph(p), C.mid, rgba(C.rare, 0.25)); const [dx, dy] = dirOf(p.fx, p.fy), ax = p.x + dx, ay = p.y + dy; if ((dx || dy) && inb(ax, ay) && !S.vis[ay][ax] && T[at(f, ax, ay)].walk) piece(ax, ay, ARROW(dx, dy), C.mid); }   // (a tagged unit: live, through walls)
  }
  if (pass('NPL') && f.stations) for (const [k, st] of f.stations) if (st.kind === 'L' && !st.used && !st.mimic) { const [x, y] = k.split(',').map(Number); if (!S.vis[y][x]) piece(x, y, '£', C.money); }   // (MAGPIE: every cache, out of sight too)
  // ECHO (batch E4): patrols within its range show through walls, dimmed (the old EARS, shorter)
  if (pass('NPM')) for (const p of f.pats) if (!p.dead && !S.vis[p.y][p.x] && Math.max(Math.abs(p.x - S.x), Math.abs(p.y - S.y)) <= pass('NPM').range) piece(p.x, p.y, p.ko > 0 ? 'z' : unitGlyph(p), C.mid);
  // WIRETAP (batch H4): patrols within its range, live, through walls
  if (pass('NPX') && !S.inDuct) for (const p of f.pats) if (!p.dead && !S.vis[p.y][p.x] && Math.max(Math.abs(p.x - S.x), Math.abs(p.y - S.y)) <= pass('NPX').range) piece(p.x, p.y, p.ko > 0 ? 'z' : unitGlyph(p), p.ko > 0 ? C.mid : C.danger, rgba(C.danger, 0.12));
  // the tools on the floor (batch I1): a HOLO, your BUGs, your SNAREs
  if (f.holo) piece(f.holo.x, f.holo.y, '@', rgba(C.rep, 0.8));
  for (const b of f.bugs || []) if (!(b.x === S.x && b.y === S.y)) piece(b.x, b.y, 'b', C.green);
  // THE TRASH: the chute's end, where you land (GRAPPLE LVL 2 goes back up it; it pulses while you're aiming one)
  if (f.trash && (S.vis[f.trash.y][f.trash.x] || f.seen[f.trash.y][f.trash.x]) && !(f.trash.x === S.x && f.trash.y === S.y) && !f.pats.some(p => !p.dead && p.x === f.trash.x && p.y === f.trash.y)) piece(f.trash.x, f.trash.y, '▴', S.aim === 'GRAPPLE' && canClimb(f) ? C.accent : C.green);
  if (f.snares) for (const [k, s] of f.snares) { const [x, y] = k.split(',').map(Number); if (!(x === S.x && y === S.y) && !f.pats.some(p => p.x === x && p.y === y)) piece(x, y, 's', s.t != null ? C.accent : C.money); }
  // your MINEs (CHARGE LVL 2) and the ROPEs you came down (ROPE LVL 2 climbs them)
  for (const m of f.mines || []) if (!(m.x === S.x && m.y === S.y)) piece(m.x, m.y, '*', C.danger);
  for (const r of f.ropes || []) if (!(r.x === S.x && r.y === S.y) && !f.pats.some(p => !p.dead && p.x === r.x && p.y === r.y)) piece(r.x, r.y, '§', lv(SNK_ITEMS.rope, 'climb') ? C.money : C.mid);
  // a CROWD (batch L5): staff, wandering
  for (const c of f.crowd || []) if (S.vis[c.y][c.x] || (c.x === S.x && c.y === S.y)) { if (!(c.x === S.x && c.y === S.y)) piece(c.x, c.y, '☺', C.text); }
  // SPAM's decoys (batch H6)
  if (f.spam) for (const [x, y] of f.spam.cells) piece(x, y, '@', rgba(C.accent, 0.55));
  // PAGER (batch E5, was EARS): a unit that came in or woke this turn (p.pageT) shows in its colors, wherever it is;
  // after, it greys out where it was (p.pageAt) for a while, as a FLARE's leftovers, till you see it
  if (pass('NP9') && !S.inDuct) for (const p of f.pats) if (!p.dead && p.pageT != null && !S.vis[p.y][p.x]) {
    if (S.turn === p.pageT) { p.pageAt = [p.x, p.y]; piece(p.x, p.y, unitGlyph(p), C.danger); }
    else if (p.pageAt && S.turn - p.pageT <= pass('NP9').ghost && !S.vis[p.pageAt[1]][p.pageAt[0]]) piece(p.pageAt[0], p.pageAt[1], unitGlyph(p), C.dim);
  }
  for (const c of f.cams) if (S.vis[c.y][c.x]) piece(c.x, c.y, c.dead ? 'x' : CAM_GLYPH, c.dead || c.off > 0 ? C.dim : f.friendly ? C.green : c.seen ? C.money : C.danger);
  // a knocked-out one you saw stays a z where you last saw it, out of sight too, till you see that spot again: then
  // it's there or it isn't (Greg, 2026-11-25). p.zAt: where you saw it out.
  for (const p of f.pats) {
    if (p.dead) { p.zAt = null; continue; }
    if (S.vis[p.y][p.x] && p.ko > 0) p.zAt = [p.x, p.y];
    else if (p.zAt && S.vis[p.zAt[1]][p.zAt[0]]) p.zAt = null;
    if (p.zAt && !S.vis[p.zAt[1]][p.zAt[0]]) piece(p.zAt[0], p.zAt[1], 'z', C.dim);
  }
  // patrols P, guards G: a z knocked out (Greg, 2026-11-25: a dim P read as awake), mid stunned (LOCKDOWN too), rare blind
  for (const p of f.pats) if (S.vis[p.y][p.x]) piece(p.x, p.y, p.dead ? 'x' : p.ko > 0 ? 'z' : unitGlyph(p), p.dead || p.ko > 0 ? C.dim : p.blind > 0 ? C.rare : p.stun ? C.mid : C.danger, p.chase && !(p.ko > 0) ? rgba(C.danger, 0.25) : p.tagged && !p.dead ? rgba(C.rare, 0.25) : null);   // (TAGGED: a blue wash)
  // the TURN WARNING (Greg, 2026-11-24): a ? over a patrol the turn before it turns round at the end of its round
  for (const p of f.pats) if (S.vis[p.y][p.x] && !p.dead && !(p.ko > 0) && !p.stun && !(p.blind > 0) && !p.chase && !(p.back && p.back.length > 1) && !p.loop && (p.i + p.d >= p.path.length || p.i + p.d < 0)
    && (S.alarm > 0 || S.have || (p.beat + 1) % PAT_PACE === 0))   // (it steps next turn: PAT_PACE, in the tick)
    put(p.x, MAP_Y + p.y - 1 >= MAP_Y ? MAP_Y + p.y - 1 : MAP_Y + p.y + 1, '?', C.money);
  for (const c of f.cams) if (c.seen && S.vis[c.y][c.x] && !c.dead) put(c.x, MAP_Y + c.y - 1 >= MAP_Y ? MAP_Y + c.y - 1 : MAP_Y + c.y + 1, '!', C.money);
  // the @ slides a step over (STEP_MS) instead of popping. It's a chip: the bg color on its own color (accent; in a duct
  // the rare blue, in a UNIFORM gold, hit: red), so it reads in every palette, light ones too.
  const sk = S.slide ? Math.min(1, (now - S.slide.t) / STEP_MS) : 1, se = 1 - (1 - sk) * (1 - sk);
  const ax = sk < 1 ? S.slide.x + (S.x - S.slide.x) * se : S.x, ay = sk < 1 ? S.slide.y + (S.y - S.slide.y) * se : S.y;
  // (unseen: a CLOAK or a FADE, or STILL in the dark: the @ goes grey, an outline of you)
  const hid = unseen() || (pass('NPI') && (S.still || 0) >= pass('NPI').wait);
  put(ax, MAP_Y + ay, '@', hid ? C.mid : C.bg, false, red ? C.danger : at(f, S.x, S.y) === 'X' && !S.inDuct ? C.money : hid ? rgba(C.mid, 0.25) : S.inDuct ? C.rare : S.uniform > 0 ? C.money : C.accent);
  for (const b of booms) { const k = (now - b.t) / 500; if (k < 1) for (const [dx, dy] of [[-2, 0], [2, 0], [0, -1], [0, 1], [-1, -1], [1, -1], [-1, 1], [1, 1]]) put(b.x + Math.round(dx * (1 + k)), MAP_Y + b.y + Math.round(dy * (1 + k)), '*', k < 0.5 ? C.money : C.danger); }
  if (S.info && S.info.x != null) { const px = L.ox + S.info.x * L.cw, py = L.oy + (MAP_Y + S.info.y) * L.ch; g.strokeStyle = C.accent; g.lineWidth = 1; g.strokeRect(px + 0.5, py + 0.5, L.cw - 1, L.ch - 1); }
  // PHONE RING: a # in each room you've seen, to tap
  if (S.ring) for (const o of phoneRooms(f)) { const [x, y] = phoneAt(f, o); put(x, MAP_Y + y, '#', C.bg, false, C.accent); }
  // FLEAs: an f (bright while it's stopped to watch something)
  for (const fl of f.fleas || []) put(fl.x, MAP_Y + fl.y, 'f', fl.watch ? C.money : C.accent);
  // SMOKE: a haze over its cells
  if (f.smoke) { g.fillStyle = rgba(C.text, 0.3); for (const k of f.smoke.keys()) { const [x, y] = k.split(',').map(Number); if (S.vis[y][x]) g.fillRect(L.ox + x * L.cw, L.oy + (MAP_Y + y) * L.ch, L.cw, L.ch); } }
  // the cell you're leaning into (a PEEK): a dashed box
  if (S.peek) { const px = L.ox + S.peek.x * L.cw, py = L.oy + (MAP_Y + S.peek.y) * L.ch; g.save(); g.setLineDash([2, 2]); g.strokeStyle = C.accent; g.lineWidth = 1; g.strokeRect(px + 0.5, py + 0.5, L.cw - 1, L.ch - 1); g.restore(); }
  // row 31: how this UI works
  // the tray rows (32-36): the pad, or the gear
  const u = UIS[ui].key;
  if (u === 'swipe' || u === 'stick') {
    // FOUR ACROSS (Greg, 2026-11-24): [WAIT] [ACTIONS] [GEAR 1] [GEAR 2], boxes 9 wide, rows 33-36. On a touch screen
    // ACTIONS (when it would do its one thing) and the gear take two taps: the first picks it (lit), the second does it
    // (armTap). WAIT is one tap. The how-to line goes above them.
    btn(3, 32, '[?]', 'help', toggleHelp);   // (the help, over WAIT: Greg, 2026-11-24. No how-to line: the help has it)
    const list = actions(), one = list.length === 1;
    trayBox(0, 'WAIT', '·', 'wait', () => act(0, 0), C.mid, true);
    trayBox(1, one ? list[0][3].slice(0, 7) : 'ACTIONS', list.length > 1 ? list.length + ' here' : one ? 'do it' : '-', 'use', one ? armTap('use', doAction) : doAction, C.accent, list.length > 0);
    for (let i = 0; i < GEAR_SLOTS; i++) {
      const gr = S.gear[i];
      if (!gr) { trayBox(2 + i, '-', '', null, null, C.dim, false); continue; }
      const it = SNK_ITEMS[gr.key];
      trayBox(2 + i, it.name, 'x' + gr.n + (atLv2(it) ? ' LV2' : ''), 'g' + gr.key, armTap('g' + gr.key, () => useGear(gr.key), it), it.loud ? C.danger : C.money, gr.n > 0);
    }
  } else if (u !== 'classic') {
    // the condensed tray: USE and the gear stacked on the right, no swap
    put(22, 32, '- '.repeat(7), C.dim);
    btn(24, 33, actLabel(10), 'use', doAction, C.accent, actions().length > 0);
    S.gear.forEach((gr, i) => btn(24, 34 + i, `[${SNK_ITEMS[gr.key].name.padEnd(7)} x${gr.n}]`, 'g' + gr.key, () => useGear(gr.key), SNK_ITEMS[gr.key].loud ? C.danger : C.money, gr.n > 0));
    const live = G && G.pad;
    if (u === 'track') {
      const col = live ? C.accent : C.mid;
      put(0, 32, '┌' + '─'.repeat(19) + '┐', col);
      for (let r = 33; r <= 35; r++) { put(0, r, '│', col); put(20, r, '│', col); }
      put(0, 36, '└' + '─'.repeat(19) + '┘', col);
      put(4, 34, 'drag  ·  tap', C.dim);
    } else if (u === 'zone') {
      const lit = d => live && G.dir && G.dir[0] === d[0] && G.dir[1] === d[1] ? C.accent : C.mid;
      put(0, 32, '╲', C.dim); put(10, 32, '▲', lit([0, -1])); put(20, 32, '╱', C.dim);
      put(5, 33, '╲', C.dim); put(15, 33, '╱', C.dim);
      put(0, 34, '◄', lit([-1, 0])); put(10, 34, '·', C.mid); put(20, 34, '►', lit([1, 0]));
      put(5, 35, '╱', C.dim); put(15, 35, '╲', C.dim);
      put(0, 36, '╱', C.dim); put(10, 36, '▼', lit([0, 1])); put(20, 36, '╲', C.dim);
    }
  } else if (S.mode === 'pad') {
    put(0, 32, '- '.repeat(18).trimEnd(), C.dim);
    btn(7, 33, '[ ▲ ]', 'up', () => act(0, -1));
    btn(1, 34, '[ ◄ ]', 'left', () => act(-1, 0)); btn(7, 34, '[ · ]', 'wait', () => act(0, 0), C.mid); btn(13, 34, '[ ► ]', 'right', () => act(1, 0));
    btn(7, 35, '[ ▼ ]', 'down', () => act(0, 1));
    btn(22, 33, actLabel(10), 'use', doAction, C.accent, actions().length > 0);
    btn(22, 35, '[ ⇄ TOOLS]', 'swap', () => { S.mode = 'gear'; draw(); }, C.mid);
    put(0, 36, 'wasd, space wait, enter: actions', C.dim);
  } else {
    put(0, 32, '- '.repeat(18).trimEnd(), C.dim);
    S.gear.forEach((gr, i) => { const it = SNK_ITEMS[gr.key]; btn(1, 33 + i, `[${it.name.padEnd(7)} x${gr.n}]`, 'g' + gr.key, () => useGear(gr.key), it.loud ? C.danger : C.money, gr.n > 0); put(14, 33 + i, ((atLv2(it) ? 'LV2: ' : '') + itemTip(it)).slice(0, SW - 14), C.mid); });   // (LV2: the box's name is 7 at most)
    btn(26, 36, '[ ⇄ PAD ]', 'swap', () => { S.mode = 'pad'; draw(); }, C.mid);
    put(0, 36, 'keys 1 2 3, g swaps', C.dim);
  }
  // the footer (row 37)
  put(0, 37, 'seed ' + S.seed, C.dim);   // (the DEV button sits at the right of this row)
  if (S.tut && !S.over) tutBoxes(f);
  // over: the result over the floor
  if (S.over) {
    g.fillStyle = rgba(C.bg, 0.82); g.fillRect(L.ox, L.oy + MAP_Y * L.ch, SW * L.cw, MH * L.ch);
    if (!S.over.t0) S.over.t0 = now;
    const y0 = MAP_Y + 8, hd = S.over.head, hk = Math.min(1, (now - S.over.t0) / (DECRYPT_MS * 1.5));
    put(Math.floor((SW - hd.length) / 2), y0, hk < 1 ? GAME.FX.decrypt(hd, hk, 9, now, true) : hd, S.over.win ? C.money : S.over.head.startsWith('T R A') ? C.danger : C.accent, true);
    S.over.lines.forEach((l, i) => { const w = wrap(l, 32); w.forEach((s, j) => put(Math.floor((SW - s.length) / 2), y0 + 2 + i * 2 + j, s, C.text)); });
    btn(9, y0 + 8, '[ SAME SEED ]', 'again', () => newRun(S.seed)); btn(9, y0 + 10, '[ NEW  SEED ]', 'again2', () => newRun(newSeed()));
  }
  // a finger on the trackpad, or the stick's ring and knob
  if (G && G.cx != null && ((u === 'track' && G.pad) || u === 'stick')) {
    g.lineWidth = 2;
    const look = u === 'stick' && UIS[ui].look;
    if (look) { g.save(); STICK_LOOKS[look](g, G.x0, G.y0, G.dir, G.cx, G.cy, Math.max(0, 1 - (performance.now() - G.last) / 180)); g.restore(); }   // (STICK 3, 4, 9, 12, 13)
    else {
      if (u === 'stick') { g.strokeStyle = rgba(C.accent, 0.35); g.beginPath(); g.arc(G.x0, G.y0, stickDead() * 2, 0, Math.PI * 2); g.stroke(); g.strokeStyle = rgba(C.accent, 0.15); g.beginPath(); g.arc(G.x0, G.y0, stickDead(), 0, Math.PI * 2); g.stroke(); }
      g.fillStyle = rgba(C.accent, 0.45); g.beginPath(); g.arc(G.cx, G.cy, L.cw * 0.9, 0, Math.PI * 2); g.fill();
    }
  }
  g.restore();   // (the shake)
  syncPopup(); syncHelp(); syncTask();   // (HTML popups over the canvas)
  if (sk < 1 || nk < 1 || (S.over && now - S.over.t0 < DECRYPT_MS * 1.5) || booms.some(b => now - b.t < 500) || now - S.msgT < 1200 || now - flashT < 300 || now - shakeT < SHAKE_MS || tutPulse()) requestAnimationFrame(draw);   // (tutPulse: a training box breathing)
}
// ---------- help: the [?] popup (Greg, 2026-11-23: the legend and the how-to don't need to be on screen all the time) ----------
// Over the map: every mark and what it is, then how the controls you're on work. Opens on its own the first time.
let helpOpen = false;
try { helpOpen = localStorage.getItem('neon.sneakernet.help') !== 'seen'; } catch (e) { helpOpen = true; }
function toggleHelp() { helpOpen = !helpOpen; try { localStorage.setItem('neon.sneakernet.help', 'seen'); } catch (e) { /* private mode */ } draw(); }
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
  ['$', 'PAYLOAD', C.money], ['T', 'TERMINAL', C.accent], ['J', 'JUNCTION', C.money], ['£', 'LOOT', C.money], ['R', 'RE-UP', C.green], ['S', 'CHIP RACK', C.rare],
  ['V', 'VENDING', C.money], ['c', 'COFFEE', C.rare], ['7', 'SLOTS', C.money], ['n', 'STICKY NOTE', C.money], ['0', 'ORACLE', C.rep],
  ['f', 'YOUR FLEA', C.accent], ['b', 'YOUR BUG', C.green], ['s', 'SNARE', C.money], ['z', 'OUT COLD', C.dim],
  ['▪', 'PILLAR', C.mid], ['▒', 'RACKS', C.mid], ['&', 'STATUE', C.bright], ['░', 'TANK', C.mid], ['¦', 'GLASS', C.rare], ['■', 'STACK', C.mid], ['▬', 'SHELVES', C.mid], ['▓', 'PARAPET', C.dim], ['a', 'CRATE', C.bg, C.leg],
];
// THE HELP, as a dev popup (HTML): the legend in the game's colors, how the controls work, the keys
let helpShown = null;
function syncHelp() {
  $('help-pop').hidden = !helpOpen; if (!helpOpen) { helpShown = null; return; }
  const key = ui + ':' + pal; if (helpShown === key) return; helpShown = key;
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  $('help-legend').innerHTML = LEGEND().map(([ch, name, col, bg]) => '<div><i style="color:' + col + (bg ? ';background:' + bg : '') + '">' + esc(ch) + '</i>' + esc(name) + '</div>').join('');
  $('help-ui').textContent = 'CONTROLS: ' + UIS[ui].name; $('help-hint').textContent = UIS[ui].hint;
}
// A STATION'S POPUP (and the ACTIONS menu), as a dev popup (HTML): its title, a line, its choices (1, 2, 3... or a tap),
// and CLOSE (nothing spent). Built again when what's in it changes (ROOT takes one out).
let popShown = '';
function syncPopup() {
  const p = S && S.popup; $('pop').hidden = !p;
  if (!p) { popShown = ''; return; }
  const key = p.title + '|' + p.line + '|' + p.opts.map(o => o[0]).join('|'); if (key === popShown) return; popShown = key;
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  $('pop-title').textContent = p.title; $('pop-line').textContent = p.line;
  $('pop-opts').innerHTML = p.opts.map(([label, note], i) => '<button type="button" class="pop-opt" data-i="' + i + '"><b>' + (i + 1) + '. ' + esc(label) + '</b><span>' + esc(note) + '</span></button>').join('');
}
const wrap = (s, w) => { const out = []; let l = ''; for (const word of s.split(' ')) { if ((l + ' ' + word).trim().length > w) { out.push(l); l = word; } else l = (l + ' ' + word).trim(); } if (l) out.push(l); return out; };

// ---------- input ----------
function cellAt(ev) { return { x: Math.floor((ev.clientX - L.ox) / L.cw), y: Math.floor((ev.clientY - L.oy) / L.ch) }; }
// The UIs to try on a phone (Greg, 2026-11-23). The header's [UI] button steps through them; ?ui=2 picks one.
//   CLASSIC PAD: the d-pad, and [⇄ GEAR] swaps the tray to the gear.
//   SWIPE: swipe anywhere: one step that way (on the lift). Double tap an empty spot: wait; double tap @: ACTIONS.
//   TRACKPAD: the box on the left. Drag on it: a step each notch you drag (a flick is one). Tap it: wait.
//   ZONE PAD: the left of the tray is cut in four wedges; touch one: a step, hold: keep going. The middle: wait.
//   STICK: touch anywhere, drag past the ring: a step, hold: keep going. Like a floating thumbstick.
// All but CLASSIC hold USE, FLARE and FRAG together on the right: no swap.
const UIS = [
  { key: 'classic', name: 'CLASSIC PAD', hint: 'the arrows step, · waits. [⇄ TOOLS] swaps the pad for your tools and back.' },
  { key: 'swipe', name: 'SWIPE', hint: 'swipe anywhere: a step that way. double tap an empty spot, or WAIT: wait. double tap @: ACTIONS.' },
  { key: 'track', name: 'TRACKPAD', hint: 'drag on the box: a step for each notch you drag (a flick is one). tap the box: wait.' },
  { key: 'zone', name: 'ZONE PAD', hint: 'touch a side of the pad: a step that way. hold it: keep walking. the middle: wait.' },
  { key: 'stick', name: 'STICK', hint: 'touch anywhere and drag past the ring: a step. hold: keep walking. slide round to turn.' },
  // (STICK 3, 4, 9, 12, 13, Greg 2026-11-24: the same stick, drawn as a 4-way pad: dist/lab/stick_mockups.html's looks
  // by those numbers)
  ...[[3, 'plus + arrows'], [4, 'zones'], [9, 'zones + arrows'], [12, 'kites + arrows'], [13, 'arrowheads']].map(([n, what]) => ({ key: 'stick', look: n, name: 'STICK ' + n, hint: 'a stick drawn as a pad (' + what + '): touch anywhere and drag past the middle: a step. hold: keep walking.' })),
];
let ui = 0, G = null;   // G: the finger that's down
// (the STICK is the default, Greg 2026-11-24: the neatest, but the most hidden, so it needs telling about; later.
// Drawn as STICK 12, Greg 2026-11-24)
ui = UIS.findIndex(u => u.look === 12);
try { const v = localStorage.getItem('neon.sneakernet.ui'); if (v != null) ui = Math.max(0, Math.min(UIS.length - 1, +v || 0)); } catch (e) { /* private mode */ }
{ const q = new URLSearchParams(location.search).get('ui'); if (q && +q >= 1 && +q <= UIS.length) ui = +q - 1; }
function nextUI() {
  ui = (ui + 1) % UIS.length; S.mode = 'pad';
  try { localStorage.setItem('neon.sneakernet.ui', ui); } catch (e) { /* private mode */ }
  say('UI ' + (ui + 1) + ': ' + UIS[ui].name + '.', C.money); draw();
}
const swipeMin = () => Math.max(14, L.cw * 1.4);   // less than this is a tap
const notch = () => Math.max(22, L.cw * 2.6);       // the trackpad: a step each this far
const stickDead = () => Math.max(16, L.cw * 1.8);   // the stick: past this ring, you walk
// STICK 3-13's drawn size: half again as big on a touch screen (Greg, 2026-11-24: small on a phone, fine on desktop).
// Only the drawing grows; you still walk once you're past stickDead().
const TOUCH = (() => { try { return matchMedia('(pointer: coarse)').matches; } catch (e) { return false; } })();
const stickPad = () => stickDead() * (TOUCH ? 1.5 : 1);
// STICK 3, 4, 9, 12, 13's looks: dist/lab/stick_mockups.html's looks by the same numbers (Greg, 2026-11-24: keep
// those; change one, change both). Each: (g, cx, cy: where you touched; dir: [dx, dy] or null; fx, fy: your finger;
// pulse: 1 just as a step goes, to 0)
const STICK_LOOKS = (() => {
  const DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]], same = (a, b) => a && b && a[0] === b[0] && a[1] === b[1];
  const at = (cx, cy, [dx, dy], f, s) => [cx + dx * f - dy * s, cy + dy * f + dx * s];   // (forward f, sideways s)
  const line = (g, pts, col, w = 2) => { g.strokeStyle = col; g.lineWidth = w; g.lineJoin = 'round'; g.lineCap = 'round'; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); };
  const fill = (g, pts, col) => { g.fillStyle = col; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); };
  const armCol = (d, dir, p) => same(d, dir) ? rgba(C.accent, 0.75 + 0.25 * p) : rgba(C.accent, 0.3);
  const knob = (g, fx, fy, a = 0.45) => { g.fillStyle = rgba(C.accent, a); g.beginPath(); g.arc(fx, fy, L.cw * 0.6, 0, Math.PI * 2); g.fill(); };
  const arrows = (g, cx, cy, dir, p, f) => { for (const d of DIRS) { const on = same(d, dir); line(g, [at(cx, cy, d, f - 5, -6), at(cx, cy, d, f + 1 + (on ? 2 * p : 0), 0), at(cx, cy, d, f - 5, 6)], armCol(d, dir, p), on ? 2.5 : 1.5); } };
  const square = (g, cx, cy, Q) => { line(g, [[cx - Q, cy - Q], [cx + Q, cy - Q], [cx + Q, cy + Q], [cx - Q, cy + Q], [cx - Q, cy - Q]], rgba(C.accent, 0.3));
    line(g, [[cx - Q, cy - Q], [cx + Q, cy + Q]], rgba(C.accent, 0.18), 1); line(g, [[cx + Q, cy - Q], [cx - Q, cy + Q]], rgba(C.accent, 0.18), 1); };
  const zone = (cx, cy, dir, Q) => [[cx, cy], at(cx, cy, dir, Q, -Q), at(cx, cy, dir, Q, Q)];
  const kite = (cx, cy, d, K) => [[cx, cy], at(cx, cy, d, K / 2, -K / 2), at(cx, cy, d, K, 0), at(cx, cy, d, K / 2, K / 2)];
  return {
    3: (g, cx, cy, dir, fx, fy, p) => { const D = stickPad(), a = D * 0.6, R = D * 2;   // the plus outline, an arrow in each arm
      const pts = []; for (const d of DIRS) pts.push(at(cx, cy, d, a, -a), at(cx, cy, d, R, -a), at(cx, cy, d, R, a)); pts.push(pts[0]);
      line(g, pts, rgba(C.accent, 0.3)); arrows(g, cx, cy, dir, p, R - 7); knob(g, fx, fy); },
    4: (g, cx, cy, dir, fx, fy, p) => { const D = stickPad(), Q = D * 2;   // the zones: a square cut by its diagonals
      if (dir) fill(g, zone(cx, cy, dir, Q), rgba(C.accent, 0.12 + 0.08 * p));
      square(g, cx, cy, Q); g.strokeStyle = rgba(C.accent, 0.18); g.lineWidth = 1; g.strokeRect(cx - D * 0.7, cy - D * 0.7, D * 1.4, D * 1.4);
      knob(g, fx, fy); },
    9: (g, cx, cy, dir, fx, fy, p) => { const D = stickPad(), Q = D * 2;   // the zones, an arrow in each
      if (dir) fill(g, zone(cx, cy, dir, Q), rgba(C.accent, 0.12 + 0.08 * p));
      square(g, cx, cy, Q); arrows(g, cx, cy, dir, p, Q * 0.68); knob(g, fx, fy); },
    12: (g, cx, cy, dir, fx, fy, p) => { const D = stickPad(), K = D * 2.4, m = K / 2;   // the kites (the zones turned 45), an arrow in each
      if (dir) fill(g, kite(cx, cy, dir, K), rgba(C.accent, 0.12 + 0.08 * p));
      line(g, [[cx, cy - K], [cx + K, cy], [cx, cy + K], [cx - K, cy], [cx, cy - K]], rgba(C.accent, 0.3));
      line(g, [[cx - m, cy - m], [cx + m, cy + m]], rgba(C.accent, 0.18), 1); line(g, [[cx + m, cy - m], [cx - m, cy + m]], rgba(C.accent, 0.18), 1);
      arrows(g, cx, cy, dir, p, K * 0.62); knob(g, fx, fy); },
    13: (g, cx, cy, dir, fx, fy, p) => { const D = stickPad(), R = D * 2;   // four arrowheads: outlined; the live one fills
      for (const d of DIRS) { const on = same(d, dir), tri = [at(cx, cy, d, D * 0.9, -D * 0.55), at(cx, cy, d, R * 1.05 + (on ? 3 * p : 0), 0), at(cx, cy, d, D * 0.9, D * 0.55)];
        if (on) fill(g, tri, rgba(C.accent, 0.35 + 0.25 * p)); line(g, tri.concat([tri[0]]), armCol(d, dir, p), on ? 2.5 : 1.5); }
      knob(g, fx, fy); },
  };
})();
const dirOf = (dx, dy) => Math.abs(dx) > Math.abs(dy) ? [Math.sign(dx), 0] : [0, Math.sign(dy)];
const onPad = c => c.x <= 21 && c.y >= 32;          // the left of the tray (TRACKPAD, ZONE PAD)
// a tap on the floor: on you, a wait; anywhere else, what it is
// TAP SNAP (Greg, 2026-11-24: one cell is hard to hit with a finger). On a touch screen, a tap that isn't right on
// something (or on you) takes the nearest thing worth tapping within TAP_SNAP rows of the finger: anything but floor
// and walls (a station, a door, a unit, a CAM, cover...). Rows: a cell's height, so about 3 cells across, 1.5 up and down.
const TAP_SNAP = 1.5;
function tapWorth(f, x, y) {
  if (!inb(x, y) || (x === S.x && y === S.y) || (!S.vis[y][x] && !f.seen[y][x]) || '# w'.includes(at(f, x, y))) return false;
  const i = infoAt(f, x, y);
  return !!i.name && !['WALL', 'DUCT', 'UNKNOWN', 'YOU'].includes(i.name) && !(at(f, x, y) === '.' && i.glyph === GLYPH['.']);
}
function snapTap(f, px, py) {
  const R = TAP_SNAP * L.ch, cx = (px - L.ox) / L.cw, cy = (py - L.oy) / L.ch - MAP_Y;
  let best = null, bd = Infinity;
  for (let y = Math.floor(cy - TAP_SNAP - 1); y <= Math.ceil(cy + TAP_SNAP + 1); y++) for (let x = Math.floor(cx - R / L.cw - 1); x <= Math.ceil(cx + R / L.cw + 1); x++) {
    const d = Math.hypot((x + 0.5 - cx) * L.cw, (y + 0.5 - cy) * L.ch);
    if (d <= R && d < bd && tapWorth(f, x, y)) { best = [x, y]; bd = d; }
  }
  return best;
}
// TAPS (Greg, 2026-11-25; SNEAKERNET.md batch A5): once, anywhere: what it is (you too). Twice on the same cell, quickly:
// on something that's no use (floor, a wall), a WAIT; on yourself, ACTIONS (or a WAIT if there's nothing to do); on a
// useful thing, just its info again.
const DOUBLE_TAP_MS = 350;
let lastTap = null;
function mapTap(c, g0) {
  const mx = c.x, my = c.y - MAP_Y, f = F();
  if (!inb(mx, my)) return;
  S.armed = null;
  if (S.aim === 'GRAPPLE' && f.trash && mx === f.trash.x && my === f.trash.y && canClimb(f)) { S.aim = null; S.info = null; return grappleUp(); }   // (GRAPPLE LVL 2: tap the chute's end)
  if (S.ring) { const o = phoneRooms(f).find(o => o.set.has(mx + ',' + my)); if (o) return ringRoom(f, o); }   // (PHONE RING: a tap anywhere in a room with a #)
  const now = performance.now(), dbl = !!lastTap && now - lastTap.t < DOUBLE_TAP_MS && lastTap.x === mx && lastTap.y === my, me = mx === S.x && my === S.y;
  lastTap = dbl ? null : { x: mx, y: my, t: now };   // (a third tap starts again)
  if (me && dbl) { S.info = null; return actions().length ? doAction() : act(0, 0); }
  if (dbl && !tapWorth(f, mx, my)) { S.info = null; return act(0, 0); }   // (the cell tapped, not the one a phone's tap snapped to)
  if (g0 && g0.touch && !me && !tapWorth(f, mx, my)) { const s = snapTap(f, g0.x0, g0.y0); if (s) { S.info = infoAt(f, s[0], s[1]); tutCheck(); return draw(); } }
  // (no tap-to-step next to you any more, Greg 2026-11-25: the stick, swipe, the pad and the keys move you; a tap is
  // always "what's this?", so a thing right next to you reads too)
  S.info = infoAt(f, mx, my); tutCheck(); draw();   // (the training: a tap can be its task: read the sign. It doesn't take a turn, so check now)
}
// hold to walk (ZONE PAD, STICK): the first step at once, the next after a beat, then quicker
function holdTick() {
  if (!G || !G.dir || S.over) return;
  const now = performance.now(), wait = G.steps === 0 ? 0 : G.steps === 1 ? 380 : 190;
  if (now - G.last < wait) return;
  G.last = now; G.steps++; G.total++; act(G.dir[0], G.dir[1]);
}
function setDir(d) {
  if (!d || !G.dir || d[0] !== G.dir[0] || d[1] !== G.dir[1]) G.steps = 0;
  G.dir = d; holdTick(); draw();
}
function zoneDir(ev) {   // the wedge under the finger; the middle is a wait
  const nx = (ev.clientX - (L.ox + 10.5 * L.cw)) / (10.5 * L.cw), ny = (ev.clientY - (L.oy + 34.5 * L.ch)) / (2.5 * L.ch);
  return Math.hypot(nx, ny) < 0.3 ? 'wait' : dirOf(nx, ny);
}
cv.addEventListener('pointerdown', ev => {
  const c = cellAt(ev);
  const h = hits.find(h => h.fn && c.y >= h.y && c.y < h.y + (h.h || 1) && c.x >= h.x && c.x < h.x + h.w);
  if (h) { if (ev.pointerType !== 'mouse') ev.preventDefault(); return h.fn(ev); }
  if (hits.some(h => c.y >= h.y && c.y < h.y + (h.h || 1) && c.x >= h.x && c.x < h.x + h.w)) return S.tut ? deny('not now.') : undefined;   // (a dimmed button: nothing, not a step. The training says so)
  if (helpOpen) return toggleHelp();
  if (S.popup) return;   // (a tap off its buttons: nothing)
  if (S.over || G) return;
  try { cv.setPointerCapture(ev.pointerId); } catch (e) { /* fine */ }
  const u = UIS[ui].key;
  G = { id: ev.pointerId, touch: ev.pointerType !== 'mouse', x0: ev.clientX, y0: ev.clientY, ax: ev.clientX, ay: ev.clientY, cx: ev.clientX, cy: ev.clientY, cell: c, pad: onPad(c), dir: null, steps: 0, total: 0, last: -1e9, timer: null };
  if (u === 'zone' && G.pad) { const d = zoneDir(ev); if (d === 'wait') act(0, 0); else { G.timer = setInterval(holdTick, 30); setDir(d); } }
  if (u === 'stick') G.timer = setInterval(holdTick, 30);
  draw();
});
cv.addEventListener('pointermove', ev => {
  if (!G || ev.pointerId !== G.id) return;
  G.cx = ev.clientX; G.cy = ev.clientY;
  const u = UIS[ui].key;
  if (u === 'track' && G.pad) {
    const dx = ev.clientX - G.ax, dy = ev.clientY - G.ay;
    if (Math.max(Math.abs(dx), Math.abs(dy)) >= notch()) { const d = dirOf(dx, dy); G.ax = ev.clientX; G.ay = ev.clientY; G.total++; act(d[0], d[1]); }
    else draw();
  } else if (u === 'zone' && G.pad && G.timer) {
    const d = zoneDir(ev); setDir(d === 'wait' ? null : d);
  } else if (u === 'stick') {
    const dx = ev.clientX - G.x0, dy = ev.clientY - G.y0;
    setDir(Math.hypot(dx, dy) >= stickDead() ? dirOf(dx, dy) : null);
  }
});
function liftFinger(ev, cancel) {
  if (!G || ev.pointerId !== G.id) return;
  const g0 = G; clearInterval(g0.timer); G = null;
  if (cancel || S.over) return draw();
  const u = UIS[ui].key, dx = ev.clientX - g0.x0, dy = ev.clientY - g0.y0, far = Math.hypot(dx, dy) >= swipeMin();
  if (u === 'track' && g0.pad) { if (!g0.total) { if (far) { const d = dirOf(dx, dy); act(d[0], d[1]); } else act(0, 0); } return draw(); }
  if (u === 'zone' && g0.pad) return draw();
  if (u === 'stick') { if (!g0.total && !far) mapTap(g0.cell, g0); return draw(); }
  if (u === 'swipe' && far) { const d = dirOf(dx, dy); return act(d[0], d[1]); }
  if (!far) return mapTap(g0.cell, g0);
  draw();
}
// (a phone: no long-press menu on the board, no pinch zoom in iOS Safari, which ignores touch-action for that)
cv.addEventListener('contextmenu', ev => ev.preventDefault());
for (const t of ['gesturestart', 'gesturechange']) addEventListener(t, ev => ev.preventDefault());
cv.addEventListener('pointerup', ev => liftFinger(ev, false));
cv.addEventListener('pointercancel', ev => liftFinger(ev, true));
function infoAt(f, x, y) {
  const vis = S.vis[y][x], seen = f.seen[y][x];
  if (!vis && !seen) return { x, y, glyph: '?', name: 'UNKNOWN', text: 'not seen yet.' };
  if (x === S.x && y === S.y) return { x, y, glyph: '@', name: 'YOU', text: S.inDuct ? 'in a duct: unseen. 2 turns a step.' : 'INT ' + S.int + '/' + S.intMax + '.' + (S.uniform > 0 ? ' in UNIFORM: ' + S.uniform + ' turns.' : '') };
  // your MINE (CHARGE LVL 2) and the ROPE you came down (ROPE LVL 2 climbs it)
  if ((f.mines || []).some(m => m.x === x && m.y === y)) return { x, y, glyph: '*', name: 'YOUR MINE', text: 'a CHARGE, laid. it blows when a patrol comes next to it. loud.' };
  if ((f.ropes || []).some(r => r.x === x && r.y === y)) return { x, y, glyph: '§', name: 'YOUR ROPE', text: lv(SNK_ITEMS.rope, 'climb') ? 'up through the hole you cut. stand on it, ACTIONS: CLIMB ROPE.' : 'the rope you came down. no climbing back up it (ROPE LVL 2 can).' };
  if (f.trash && x === f.trash.x && y === f.trash.y && !(vis && f.pats.some(p => !p.dead && p.x === x && p.y === y))) return { x, y, glyph: '▴', name: 'CHUTE END', text: 'where the chute drops you, from the floor above.' + (lv(SNK_ITEMS.grapple, 'chute') ? ' GRAPPLE LVL 2: aim it, then tap this. back up.' : ' no way back up it.') };
  if (vis) {
    if (f.crowdAt && f.crowdAt.has(x + ',' + y) && !(x === S.x && y === S.y)) return { x, y, glyph: '☺', name: 'STAFF', text: 'they wander. nothing sees past them. stand among them: hidden.' };
    const p = f.pats.find(p => p.x === x && p.y === y && !p.dead); if (p) return { x, y, unit: p, glyph: p.ko > 0 ? 'z' : unitGlyph(p), name: unitName(p), text: p.sysop ? 'SYSOP himself. seen by him: BANNED.' : p.ko > 0 ? 'out cold: ' + p.ko + ' turns.' : p.dumb && p.guard ? 'stares at a wall. take it down.' : p.blind > 0 ? 'blind: ' + p.blind + ' turns. take it from any side.' : p.stun > 0 ? 'frozen: ' + p.stun + ' turns. take it down from any side.' : p.mimic ? 'a loot node that bit back. slow; hits for 2.' : p.drone && !p.chase ? 'flies its loop round the roof. sees like a patrol.' : p.chase ? 'after you. break its line of sight.' : p.guard ? 'stands its post, looks about. from behind: take it down.' : 'walks its round. from behind: take it down.' };
    const c = f.cams.find(c => c.x === x && c.y === y && !c.dead); if (c) return { x, y, glyph: CAM_GLYPH, name: 'CAM', text: 'sweeps a cone. 2 turns in it: +1 ALERT.' };
    if (f.arm && f.arm.x === x && f.arm.y === y) return { x, y, glyph: ARM_GLYPH, name: 'SCANNER', text: 'a narrow beam. turns an eighth a turn.' };
    { const w = wscanAt(f, x, y); if (w) return { x, y, glyph: wsHead(w), name: 'WALL SCANNER', text: 'it slides along the wall, a cell a turn. its beam goes straight across.' }; }
    { const w = wscanOver(f, x, y); if (w) return { x, y, glyph: w.bx ? '━' : '┃', name: 'WALL SCANNER', text: f.friendlyBeams ? 'its beam. yours: it stuns the staff.' : 'its beam. in it: burned, -1 INT.' }; }
    if (armCells(f).some(([ax, ay]) => ax === x && ay === y)) return { x, y, glyph: armBeam(f), name: 'SCANNER', text: 'its beam. in it: burned, -1 INT.' };
  }
  { const d = (f.under.get(x + ',' + y) || []).some(d => d.known); if (d && at(f, x, y) !== 'v') return { x, y, glyph: pipeGlyph(f, x, y), name: 'DUCT', text: 'under the floor. in and out by a vent.' }; }
  if (f.payload && f.payload.x === x && f.payload.y === y) return S.bbs ? { x, y, glyph: '$', name: 'THE REGISTRATIONS TRAY', text: 'step on it: the envelope goes in.' } : { x, y, glyph: '$', name: 'THE PAYLOAD', text: 'take it and the alarm goes. then out.' };
  { const sg = at(f, x, y) === 'I' && f.signs && f.signs.get(x + ',' + y); if (sg) return { x, y, glyph: '¶', name: sg[0], text: sg[1] }; }   // (a set floor's sign: a rule)
  const c = at(f, x, y), i = INFO[c] || ['', ''], ro = f.roomOf && f.roomOf.get(x + ',' + y);
  if (c === '.' && ro && ro.type) return { x, y, glyph: GLYPH[c], name: ROOM_TYPES[ro.type][0], text: ROOM_TYPES[ro.type][1] + (vis ? '' : ' (seen before)') };
  if (c === '+' && doorOpen(f, x, y)) return { x, y, glyph: '/', name: 'AN OPEN DOOR', text: 'USE beside it: close it.' };
  if (c === '+' && tutLocked(f, x, y)) return { x, y, glyph: '+', name: 'A LOCKED DOOR', text: 'training: do what DIALUP asks first.' };
  if (c === '+' && !doorOpen(f, x, y) && lockAt(f, x, y)) return { x, y, glyph: '+', name: 'A LOCKED DOOR', text: pass('NPT') ? 'LOCKPICK: ACTIONS beside it, ' + pass('NPT').turns + ' turns.' : 'locked. a LOCKPICK gets you in. from the inside, it opens.' };
  if (c === '+' && captchaAt(f, x, y)) return { x, y, glyph: '?', name: 'A CAPTCHA DOOR', text: 'locked. ACTIONS beside it: pick its glyph.' };
  if (c === 'N') { const cp = f.captcha && [...f.captcha.values()].find(q => q.note === x + ',' + y); return { x, y, glyph: 'n', name: 'A STICKY NOTE', text: vis && cp ? 'it says: ' + cp.glyph + '  (a CAPTCHA\'s answer)' : 'too far off to read.' }; }
  { const pt = f.ptiles && f.ptiles.get(x + ',' + y); if (pt && pt.known) return { x, y, glyph: '¤', name: 'A PRESSURE TILE', text: pt.armed ? 'step on it: +1 ALERT, and someone comes.' : 'it\'s gone off. safe now.' }; }
  { const bt = c === 'b' && f.beltAt && f.beltAt.get(x + ',' + y); if (bt && bt.i === bt.b.cells.length - 1) return { x, y, glyph: 'X', name: 'THE PRESS', text: 'crushes crates. shoves you off.' }; }
  return { x, y, glyph: c === '#' ? wallGlyph(f, x, y) : c === 'm' ? machineGlyph(f, x, y) : c === 'b' ? beltGlyph(f, x, y) : c === 'x' ? crateLetter(f, x, y) : GLYPH[c] || c, name: c === 'x' ? 'A CRATE: ' + crateLetter(f, x, y) : i[0], text: i[1] + (vis ? '' : ' (seen before)') };
}
addEventListener('keydown', ev => {
  if (ev.target && ev.target.closest && ev.target.closest('#dev, #v-floor')) return;   // (in the viewer, its buttons keep the arrow keys)
  if (!$('viewer').hidden) { if (ev.key === 'Escape') closeViewer(); if (ev.key === 'ArrowRight') viewerStep(1); if (ev.key === 'ArrowLeft') viewerStep(-1); if (ev.key === 'r' || ev.key === 'R') { V.seeds[V.i] = newSeed(); viewerShow(); } if (ev.key === 'l' || ev.key === 'L') toggleLabels(); return; }   // (the dev panel's controls take their own keys)
  const k = ev.key.toLowerCase();
  if (k === '?' || k === '/') return toggleHelp();
  if (S.form) { if (k === 'escape') closeLoadouts(); else if (kitTabNow === 'pre' && ev.target.tagName !== 'SELECT' && /^[1-9]$/.test(k) && KITS[+k - 1]) closeLoadouts(KITS[+k - 1]); return; }   // (the loadout form: its own keys)
  if (helpOpen) { if (k === 'escape' || k === 'enter' || k === ' ') { ev.preventDefault(); toggleHelp(); } return; }
  if (S.popup) { if (k === 'escape') { popClose(); } else if (/^[1-9]$/.test(k)) chooseStation(+k - 1); else if ((k === 'enter' || k === ' ') && S.popup.opts.length === 1) { ev.preventDefault(); chooseStation(0); } else if (S.tut && k.length > 0 && !['shift', 'control', 'alt', 'meta'].includes(k)) deny('DIALUP: "read it first."'); return; }   // (the training: a key the popup doesn't take, said so)   // (one choice, as DIALUP's OK: Enter or space too)
  const mv = { arrowup: [0, -1], w: [0, -1], k: [0, -1], arrowdown: [0, 1], s: [0, 1], j: [0, 1], arrowleft: [-1, 0], a: [-1, 0], h: [-1, 0], arrowright: [1, 0], d: [1, 0], l: [1, 0] }[k];
  if (mv) { ev.preventDefault(); return act(mv[0], mv[1]); }
  if (k === ' ' || k === '.') { ev.preventDefault(); return act(0, 0); }
  if (k === 'enter' || k === 'e' || k === '>' || k === '<') return doAction();
  if (/^[1-4]$/.test(k)) return S.gear[+k - 1] && useGear(S.gear[+k - 1].key);   // (your gear, in the tray's order)
  if (k === 'p') return toggleClock();
  if (k === 't') return toggleTimed();
  if (k === 'g') { S.mode = S.mode === 'pad' ? 'gear' : 'pad'; return draw(); }
  if (k === 'escape') { if (S.ring) say('no call.', C.mid); S.info = null; S.aim = null; S.ring = false; return draw(); }
});

// ---------- the dev panel ----------
const $ = id => document.getElementById(id);
function goFloor(i) {   // to another floor, at the stairs you'd come in by (down: its stairs up; up: its stairs down)
  if ((i === S.fi && !S.onRoof) || S.over) return;   // (on the roof, S.fi is still 0: F1 is somewhere to go)
  const n = S.floors[i], at0 = S.onRoof && n.roofAt ? n.roofAt : S.onRoof || i > S.fi ? n.up : n.down;
  S.fi = i; S.onRoof = false; S.inDuct = false; S.peek = null; S.aim = null; S.ring = false; S.floorT = performance.now(); floorClock(n);
  if (at0) { S.x = at0.x; S.y = at0.y; } else { S.x = n.start.x; S.y = n.start.y; }
  say('F' + (i + 1) + ': ' + n.name + '. (dev)', C.money); look(); draw();
}
// (dev) straight up to THE ROOF, at its stairs down
function goRoof() {
  if (S.onRoof || S.over || !S.roof) return;
  S.onRoof = true; S.inDuct = false; S.peek = null; S.aim = null; S.ring = false; S.floorT = performance.now();
  const n = F(); S.x = n.down.x; S.y = n.down.y; floorClock(n);
  say('RF: ' + n.name + '. (dev)', C.money); look(); draw();
}
let devFloorList = '';   // (the floor dropdown's options, as last written)
function devSync() {   // the controls show the game as it is (keys and the game change things too)
  const set = (id, k, v) => { if ($(id)[k] !== v) $(id)[k] = v; };   // (only on a change: an open dropdown stays open)
  set('dev-pal', 'value', String(pal)); set('dev-ui', 'value', String(ui)); set('dev-clock', 'checked', clockOff); set('dev-timed', 'checked', timed); set('dev-reveal', 'checked', devReveal);
  const fl = $('dev-floor'), want = S && S.floors.map((n, i) => '<option value="' + i + '">F' + (i + 1) + ' ' + n.name + '</option>').join('') + (S.roof ? '<option value="roof">RF THE ROOF</option>' : '');   // (THE ROOF too: goRoof. A set run has none)
  if (S && devFloorList !== want) { fl.innerHTML = want; devFloorList = want; }
  if (S) { set('dev-floor', 'value', S.onRoof ? 'roof' : String(S.fi)); set('dev-up', 'disabled', S.fi === 0); set('dev-down', 'disabled', S.fi === S.floors.length - 1); }
}
function devPlace() {
  const side = L.ox >= 260, b = $('dev-btn'), p = $('dev');   // (room for the panel beside the game?)
  document.body.classList.toggle('dev-side', side);
  for (const k of ['left', 'right', 'top', 'width', 'height']) { b.style[k] = ''; p.style[k] = ''; }
  if (side) return;   // (the CSS places them)
  const right = L.ox + SW * L.cw;
  b.style.right = (innerWidth - right) + 'px'; b.style.top = (L.oy + 37 * L.ch) + 'px'; b.style.height = L.ch + 'px';   // the footer's right end (free)
  p.style.left = L.ox + 'px'; p.style.width = (SW * L.cw) + 'px'; p.style.top = (L.oy + MAP_Y * L.ch) + 'px';             // across the map
}
function devColors() { const d = document.documentElement.style; for (const k of ['bg', 'dim', 'mid', 'text', 'accent', 'money', 'bright']) d.setProperty('--' + k, C[k]); }
$('dev-pal').innerHTML = PALS.map((k, i) => '<option value="' + i + '">' + GAME.PALETTES[k].name + '</option>').join('');
$('dev-ui').innerHTML = UIS.map((u, i) => '<option value="' + i + '">' + (i + 1) + ' ' + u.name + '</option>').join('');
$('dev-btn').addEventListener('click', () => { const p = $('dev'); p.hidden = !p.hidden; try { localStorage.setItem('neon.sneakernet.dev', p.hidden ? '0' : '1'); } catch (e) { /* private mode */ } devSync(); });
$('dev-pal').addEventListener('change', e => { setPal(+e.target.value); devColors(); draw(); });
$('dev-ui').addEventListener('change', e => { ui = +e.target.value - 1; nextUI(); });
$('dev-clock').addEventListener('change', () => toggleClock());
$('dev-timed').addEventListener('change', () => toggleTimed());
$('kit-list').addEventListener('click', ev => { const b = ev.target.closest('[data-kit]'); if (b) closeLoadouts(b.dataset.kit); });
$('kit-close').addEventListener('click', () => closeLoadouts());
$('pop-opts').addEventListener('click', ev => { const b = ev.target.closest('[data-i]'); if (b) chooseStation(+b.dataset.i); });
// CLOSE: in the training (Greg, 2026-11-25), DIALUP's popup closes as its OK does, and a station's (the task: the
// supply drop, the chip rack, the terminal) won't close: a wrong move (deny). The ACTIONS menu closes as ever.
function popClose() {
  const p = S.popup;
  if (p && S.tut && p.title === 'DIALUP') return chooseStation(0);
  if (p && S.tut && (p.kit || ['SUPPLY DROP', 'CHIP RACK', 'TERMINAL', 'PICK A KIT'].includes(p.title))) return deny('DIALUP: "take it. go on."');
  S.popup = null; draw();
}
$('pop-close').addEventListener('click', popClose);
$('pop').addEventListener('pointerdown', ev => { if (ev.target === $('pop') && S.tut) deny('DIALUP: "read it first."'); });   // (the training: a tap off the popup, said so)
$('help-close').addEventListener('click', () => toggleHelp());
$('help-pop').addEventListener('click', ev => { if (ev.target === $('help-pop')) toggleHelp(); });   // (a tap outside the box closes it, as before)
for (const k of ['pre', 'custom']) $('kt-' + k).addEventListener('click', () => kitTab(k));
for (const [w, i] of [['p', 0], ['p', 1], ['g', 0], ['g', 1]]) $('kc-' + w + i).addEventListener('change', e => customPick(w, i, e.target.value));
$('kc-use').addEventListener('click', () => closeLoadouts('CUSTOM'));
$('dev-floor').addEventListener('change', e => e.target.value === 'roof' ? goRoof() : goFloor(+e.target.value));
$('dev-up').addEventListener('click', () => goFloor(S.fi - 1));
$('dev-down').addEventListener('click', () => goFloor(S.fi + 1));
$('dev-reveal').addEventListener('change', e => { devReveal = e.target.checked; look(); draw(); });
// the SKILL TREE (batch J)
$('tree-list').addEventListener('change', ev => { const b = ev.target.closest('[data-node]'); if (b) { tickNode(b.dataset.node, b.checked); openTree(); } });
$('tree-close').addEventListener('click', closeTree);
$('dev-tree').addEventListener('click', openTree);
$('kit-tree').addEventListener('click', openTree);
$('dev-treeclear').addEventListener('click', () => { if (!confirm('reset the SKILL TREE? (REP back to 0, nothing owned)')) return; TREE = { rep: 0, owned: [] }; saveTree(); if (S && !S.training) { const g = S.gear; setLoadout(S.kit); S.gear = g; } say('the SKILL TREE is reset.', C.mid); draw(); });
$('dev-ep1').addEventListener('click', () => newRun('TRAINING'));   // (the set runs: also ?seed=TRAINING, ?seed=BBS)
$('dev-bbs').addEventListener('click', () => newRun('BBS'));

// ---------- the floor viewer (Greg, 2026-11-23) ----------
// One generated floor at a time, as big as the window lets it be: the whole floor as the generator made it (patrols at
// their start, with their walks; CAM cones; ducts), its seed and counts under it. ◄ ► (or the arrow keys, or a swipe)
// slide to the floor before or after; past the last one there's always a new one. To find what the generator gets
// wrong; each find becomes a check it runs (docs/SNEAKERNET.md). PLAY IT starts that seed on that floor.
const V = { seeds: [], i: 0, labels: true };
try { V.labels = localStorage.getItem('neon.sneakernet.vlabels') !== 'off'; } catch (e) { /* private mode */ }
function toggleLabels() {
  V.labels = !V.labels; $('v-labels').textContent = V.labels ? 'LABELS ON' : 'LABELS OFF';
  try { localStorage.setItem('neon.sneakernet.vlabels', V.labels ? 'on' : 'off'); } catch (e) { /* private mode */ }
  viewerShow();
}
function drawFloorCard(cvs, f, fs) {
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
  const tf = parseFloat(getComputedStyle($('v-cap')).fontSize) || 14;
  x.font = '400 ' + tf + 'px "JetBrains Mono", Consolas, monospace'; x.textAlign = 'left'; x.textBaseline = 'alphabetic';
  if (V.labels) for (const o of f.rooms || []) {
    const label = o.label ? o.label : o.role === 'closet' ? '' : o.type ? ROOM_TYPES[o.type][0].replace(/^THE /, '').toLowerCase() : o.role === 'way' ? '' : o.role;
    if (!label) continue;
    const w = x.measureText(label).width + 6, lx = o.x * cw + 2, by = o.y > 0 ? o.y * ch - 2 : (o.y + 1) * ch + tf;
    x.fillStyle = rgba(C.bg, 0.85); x.fillRect(lx - 3, by - tf, w, tf + 4);
    x.fillStyle = o.type || o.label ? C.money : C.mid; x.fillText(label, lx, by);
  }
}
// ---------- the room viewer (Greg, 2026-11-26) ----------
// The floor viewer's other half, in its list (ROOMS, SHAPES): one room type, as many copies as fit on the board, each
// its own size and draws from the seed, filled by the same code the floors use (so a copy is what a floor would get,
// give or take its neighbours). Each copy: a box in its piece of the board, 1 or 2 doors (a cell of hall outside), its
// role from its doors (a BANK VAULT wants a dead end: 1 door). A copy whose fill didn't take is labelled "plain".
// [min w, min h, max w, max h]: the room's outer size, walls in, as each fill asks for it; then how it's filled.
// For the merge it goes to the neon editor with the floor viewer (docs/SNEAKERNET.md, "For the merge").
const viewOne = fn => (f, rooms, o, r) => fn(f, [o], r, 1);
const viewFill = k => (f, rooms, o, r) => fillRoom(k, f, [o], r);
const VIEW_ROOMS = {
  servers: [10, 7, 99, 99, viewOne(serverFarm)], cubicles: [10, 7, 99, 99, viewOne(cubicles)], factory: [11, 7, 99, 99, viewOne(factory)],
  restroom: [7, 5, 13, 8, viewOne(restroom)], lab: [9, 6, 99, 99, viewOne(lab)], atrium: [9, 6, 99, 99, viewOne(atrium)],
  breakroom: [7, 5, 14, 9, viewOne(breakRoom)], ceo: [7, 5, 14, 10, viewOne(ceoOffice)], trash: [7, 5, 16, 10, viewOne(trashRoom)],
  // (two-room ones: each call takes rooms that are still plain; a WAREHOUSE's belt ends in a plain room)
  warehouse: [7, 5, 99, 99, (f, rooms, o, r) => { if (!o.type) warehouse(f, rooms, r, 1); }],
  teleporter: [5, 4, 99, 99, (f, rooms, o, r) => { if (!o.type) fillRoom('teleporter', f, rooms.filter(q => !q.type), r); }],
  barracks: [7, 5, 99, 99, viewFill('barracks')], autoshop: [10, 7, 99, 99, viewFill('autoshop')], engbay: [10, 7, 99, 99, viewFill('engbay')],
  casino: [9, 6, 99, 99, viewFill('casino')], arcade: [9, 6, 99, 99, viewFill('arcade')], bank: [6, 5, 99, 99, viewFill('bank')],
  maze: [9, 6, 99, 99, viewFill('maze')], stacks: [9, 7, 99, 99, viewFill('stacks')], archive: [7, 5, 99, 99, viewFill('archive')],
  pipeworks: [9, 6, 99, 99, viewFill('pipeworks')], fishbowl: [9, 7, 99, 99, viewFill('fishbowl')], kitchen: [7, 5, 16, 10, viewFill('kitchen')],
  cage: [10, 8, 99, 99, viewFill('cage')], electrical: [6, 5, 12, 8, viewFill('electrical')], cleanroom: [9, 6, 99, 99, viewFill('cleanroom')],
  mailroom: [6, 5, 14, 10, viewFill('mailroom')],
  // (the SET ROOMS: their layout and a wall round it, at least)
  ...Object.fromEntries(Object.keys(SET_ROOMS).map(k => [k, [SET_ROOMS[k].rows[0].length + 2, SET_ROOMS[k].rows.length + 2, 99, 99, (f, rooms, o) => stampSetRoom(f, o, k)]])),
};
// the shapes, bare (shapeRoom with want): the smallest that fits each (SHAPE_FITS, walls in)
const VIEW_SHAPES = { box: [7, 5], cut: [7, 5], L: [7, 5], split: [11, 7], cross: [9, 6], ring: [11, 8], gallery: [14, 7] };
const VIEW_GRIDS = { 1: [1, 1], 2: [2, 1], 3: [3, 1], 4: [2, 2], 6: [3, 2], 9: [3, 3] };
// key: 'room:servers' or 'shape:ring'; count: a key of VIEW_GRIDS, or 'auto' (as many as fit, at their smallest)
function roomSheet(seed, key, count = 'auto') {
  const [kind, k] = key.split(':'), spec = kind === 'shape' ? [...VIEW_SHAPES[k], 99, 99, null] : VIEW_ROOMS[k], [mw, mh, xw, xh, fill] = spec;
  const r = rngFrom(hashStr(seed + ':' + key)), ri = (a, b) => a + Math.floor(r() * (b - a + 1));
  const fits = c => { const [gc, gr] = VIEW_GRIDS[c]; return Math.floor(MW / gc) - 2 >= mw && Math.floor(MH / gr) - 2 >= mh; };
  const n = count === 'auto' ? [9, 6, 4, 3, 2, 1].find(fits) || 1 : +count, [gc, gr] = VIEW_GRIDS[n];
  const f = newFloor(kind === 'shape' ? k.toUpperCase() + ' ROOMS' : ROOM_TYPES[k][0]);
  f.belts = []; f.beltAt = new Map(); f.beltPhase = 0; f.beltR = rngFrom(hashStr(seed + ':belts:' + key)); f.stations = new Map();
  const rooms = [];
  for (let gy = 0; gy < gr; gy++) for (let gx = 0; gx < gc; gx++) {
    const px = Math.floor(gx * MW / gc), py = Math.floor(gy * MH / gr), pw = Math.floor((gx + 1) * MW / gc) - px, ph = Math.floor((gy + 1) * MH / gr) - py;
    const cw = Math.min(xw, pw - 2), chh = Math.min(xh, ph - 2); if (cw < 5 || chh < 4) continue;
    const w = cw < mw ? cw : ri(mw, cw), h = chh < mh ? chh : ri(mh, chh), x = px + 1 + ri(0, pw - 2 - w), y = py + 1 + ri(0, ph - 2 - h);
    const o = { x, y, w, h, cx: x + Math.floor(w / 2), cy: y + Math.floor(h / 2), big: false };
    shapeRoom(o, r, kind === 'shape' ? k : 'box'); drawRoom(f, o); rooms.push(o);
    // its doors: a wall cell in a straight run, the room's floor behind and either side, void out front (and no door beside)
    const want = k === 'bank' ? 1 : ri(1, 2);
    for (let d = 0; d < want; d++) {
      const opts = [];
      for (const [cx, cy] of o.cells) for (const [i, j] of D4) { const dx = cx + i, dy = cy + j, sx = j ? 1 : 0, sy = i ? 1 : 0;
        if (at(f, dx, dy) === '#' && at(f, dx + i, dy + j) === ' ' && at(f, dx + sx, dy + sy) === '#' && at(f, dx - sx, dy - sy) === '#' && o.set.has((cx + sx) + ',' + (cy + sy)) && o.set.has((cx - sx) + ',' + (cy - sy))) opts.push([dx, dy, i, j]); }
      if (!opts.length) break;
      const [dx, dy, i, j] = opts[Math.floor(r() * opts.length)]; set(f, dx, dy, '+'); set(f, dx + i, dy + j, '.'); f.halls.add((dx + i) + ',' + (dy + j));
    }
  }
  roomRoles(f, rooms, null, null);
  if (fill) for (const o of rooms) fill(f, rooms, o, r);
  ceoCam(f, rooms);   // (THE CEO'S OFFICE's CAM, as on a floor)
  lightRooms(f, rooms, r, 0.5);
  for (const o of rooms) o.label = (kind === 'shape' ? o.shape : o.type ? ROOM_TYPES[o.type][0].replace(/^THE /, '').toLowerCase() : 'plain') + ' ' + o.w + 'x' + o.h;
  f.rooms = rooms; f.roomOf = new Map(); for (const o of rooms) for (const [x, y] of o.cells) f.roomOf.set(x + ',' + y, o);
  f.took = rooms.filter(o => kind === 'shape' ? o.shape === k : o.type === k).length;
  return f;
}
// the viewer's list: the floors (in the page), then the set pieces, the rooms and the shapes
const SET_BLD = { layer: 'layer', mazeb: 'maze', sortb: 'sorting' };   // (the set pieces that are a building: the viewer forces it; layer's a vault floor, F3)
{ const NOT = ['vault', 'closet', 'nook', 'shed', 'node'], og = (label, opts) => '<optgroup label="' + label + '">' + opts.map(([v, t]) => '<option value="' + v + '">' + t + '</option>').join('') + '</optgroup>';
  $('v-floor').innerHTML += og('SET PIECES', [['ring', 'THE RING (F1, 1 run in 4)'], ['layer', 'THE LAYER (a vault floor)'], ['mazeb', 'THE MAZE (a building)'], ['sortb', 'THE SORTING HUB (a building)']]) +
    og('ROOMS', Object.keys(ROOM_TYPES).filter(k => !NOT.includes(k) && VIEW_ROOMS[k]).map(k => ['room:' + k, 'ROOM: ' + ROOM_TYPES[k][0]])) +
    og('SHAPES', Object.keys(VIEW_SHAPES).map(k => ['shape:' + k, 'SHAPE: ' + k])); }
function viewerShow() {
  const v = $('v-floor').value, n = +v, setF = SET_FLOORS[v];   // (a set floor: the same every time, no seed)
  const rk = /^(room|shape):/.test(v) ? v : null;   // (the room viewer)
  $('v-title').textContent = rk ? 'ROOM VIEWER' : 'FLOOR VIEWER'; $('v-count').hidden = !rk; $('v-bld').hidden = !!rk || v === 'ring' || !!SET_BLD[v]; $('v-play').disabled = !!rk;
  while (V.i >= V.seeds.length) V.seeds.push(newSeed());   // (past the last: a new one)
  const seed = V.seeds[V.i], stage = document.querySelector('#viewer .v-stage');
  let fl;
  if (rk) fl = roomSheet(seed, rk, $('v-count').value);
  else if (setF) fl = setF();
  else if (v === 'ring') fl = floorRing(seed);
  else if (SET_BLD[v]) {   // (as a run with that building picks it: PLAY IT sets the building, so the same seed is the same floor)
    const was = buildingPick; buildingPick = SET_BLD[v];
    try { fl = v === 'layer' ? floorGen(seed, 3, true) : floorGen(seed, 2, false); } finally { buildingPick = was; }
  } else fl = n === 4 ? floorRoof(seed) : n === 1 ? floorOne(seed) : floorGen(seed, n, n === 3);
  if (!setF && !rk && v !== 'ring' && (n === 2 || (SET_BLD[v] && v !== 'layer'))) secondPayload(seed, fl);   // (as newRun does: batch L1, its second payload now and then)
  // as big as fits: the stage less the two arrows
  const w = stage.clientWidth - 2 * 46 - 12, h = stage.clientHeight - 12;
  drawFloorCard($('v-cvs'), fl, Math.max(6, Math.min(w / (MW * CHAR_W), h / (MH * LINE_H))));
  if (rk) {
    const [kind, k] = rk.split(':');
    $('v-cap').innerHTML = (V.i + 1) + ' · <b>' + seed + '</b> · <b>' + fl.name + '</b>' + (kind === 'room' ? ': ' + ROOM_TYPES[k][1] : '') + ' · ' + fl.rooms.length + ' rooms, ' + fl.took + ' took' +
      (fl.cams.length ? ' · cams ' + fl.cams.length : '') + (fl.stations.size ? ' · stations ' + fl.stations.size : '') + (fl.belts.length ? ' · belts ' + fl.belts.length : '');
    $('v-prev').disabled = V.i === 0; return;
  }
  if (v === 'ring') {
    $('v-cap').innerHTML = (V.i + 1) + ' · <b>' + seed + '</b> · <b>THE RING</b> (F1, 1 run in 4) · cams ' + fl.cams.length + ' · the patrol: the ' + fl.ringPatrol + ' ring' +
      ' · ' + (fl.arm ? 'a spinning SCANNER' : 'a wall SCANNER') + ' · stations ' + fl.stations.size + ' · ducts ' + fl.ducts.length + (fl.belts.length ? ' · ' + (fl.belts.length > 1 ? fl.belts.length + ' belts' : 'a belt') : '') + ' · the way ' + Math.max(0, fl.route.length - 1) + ' steps';
    $('v-prev').disabled = V.i === 0; return;
  }
  if (setF) {
    $('v-cap').innerHTML = '<b>' + fl.name + '</b> · set by hand: the same every time · rooms ' + fl.rooms.length + ' · cams ' + fl.cams.length + ' · units ' + fl.pats.length +
      ' · ducts ' + fl.ducts.length + ' · signs ' + fl.signs.size + ' · the way ' + Math.max(0, fl.route.length - 1) + ' steps';
    $('v-prev').disabled = true; return;
  }
  fl.rooms = fl.rooms || [];   // (F1 as THE RING: set by hand, no room list)
  $('v-cap').innerHTML = (V.i + 1) + ' · <b>' + seed + '</b> · rooms ' + fl.rooms.length + ' · cams ' + fl.cams.length + ' · patrols ' + fl.pats.length +
    ' · ducts ' + fl.ducts.length + ' · junctions ' + (fl.junc ? fl.junc.size : 0) + ' · staff ' + (fl.crowd || []).length + (fl.payload2 ? ' · <b>a second payload</b>' : '') +
    ' · the way ' + Math.max(0, fl.route.length - 1) + ' steps' +
    ' · shapes ' + Object.entries(fl.rooms.reduce((m, o) => (m[o.big ? 'big ' + o.shape : o.shape] = (m[o.big ? 'big ' + o.shape : o.shape] || 0) + 1, m), {})).map(([k, v]) => v + ' ' + k).join(', ') + ' · ' + (fl.roof ? 'THE ROOF: ' + fl.roofKind.toUpperCase() : fl.building ? BUILDINGS[fl.building].name : 'THE RING (set by hand)') + (buildingPick === 'auto' ? '' : ' (set)') + (fl.order == null ? '' : ' · order ' + fl.order + (fl.order >= 0.9 ? ' (orderly)' : fl.order <= 0.1 ? ' (messy)' : ' (mixed)'));
  $('v-prev').disabled = V.i === 0;
}
function openViewer() { if (!V.seeds.length) V.seeds.push(newSeed()); $('viewer').hidden = false; viewerShow(); }
function closeViewer() { $('viewer').hidden = true; }
const viewerStep = d => { V.i = Math.max(0, V.i + d); viewerShow(); };
$('dev-viewer').addEventListener('click', openViewer);
$('v-prev').addEventListener('click', () => viewerStep(-1));
$('v-next').addEventListener('click', () => viewerStep(1));
$('v-floor').addEventListener('change', viewerShow);
// the building: AUTO (the seed picks) or one of BUILDINGS, for the viewer and for a new run (the dev panel rebuilds
// the run you're in on its seed, and keeps your floor)
const bldOpts = '<option value="auto">AUTO</option>' + Object.entries(BUILDINGS).map(([k, b]) => '<option value="' + k + '">' + b.name + '</option>').join('');
$('dev-bld').innerHTML = bldOpts; $('v-bld').innerHTML = bldOpts;
function setBuilding(v, rerun) {
  buildingPick = v; $('dev-bld').value = v; $('v-bld').value = v;
  if (rerun && S) { const fi = S.fi; newRun(S.seed); if (fi) goFloor(fi); say('building: ' + (v === 'auto' ? 'AUTO (the seed picks)' : BUILDINGS[v].name) + '.', C.money); }
}
$('dev-bld').addEventListener('change', e => setBuilding(e.target.value, true));
$('v-bld').addEventListener('change', e => { setBuilding(e.target.value, false); viewerShow(); });
$('v-reroll').addEventListener('click', () => { V.seeds[V.i] = newSeed(); viewerShow(); });
$('v-labels').addEventListener('click', toggleLabels);
$('v-labels').textContent = V.labels ? 'LABELS ON' : 'LABELS OFF';
$('v-count').addEventListener('change', viewerShow);
$('v-play').addEventListener('click', () => { const v = $('v-floor').value, n = +v; closeViewer();
  if (v === 'ring') { ringPick = true; try { newRun(V.seeds[V.i]); } finally { ringPick = false; } return; }   // (that seed, its F1 THE RING)
  if (SET_BLD[v]) { setBuilding(SET_BLD[v], false); newRun(V.seeds[V.i]); goFloor(v === 'layer' ? 2 : 1); return; }
  if (SET_FLOORS[v]) { newRun(v.startsWith('ep1') ? 'TRAINING' : 'BBS'); if (v === 'ep1b' || v === 'office') goFloor(1); return; }   // (a set floor: its run, on that floor)
  newRun(V.seeds[V.i]); if (n === 4) goRoof(); else goFloor(n - 1); });   // (4: THE ROOF)
$('v-close').addEventListener('click', closeViewer);
{ let sx = null;   // a swipe on the floor: left for the next, right for the one before
  $('v-cvs').addEventListener('pointerdown', e => { sx = e.clientX; });
  $('v-cvs').addEventListener('pointerup', e => { if (sx == null) return; const dx = e.clientX - sx; sx = null; if (Math.abs(dx) > 40) viewerStep(dx < 0 ? 1 : -1); }); }
addEventListener('resize', () => { if (!$('viewer').hidden) viewerShow(); });
try { if (localStorage.getItem('neon.sneakernet.dev') === '1') $('dev').hidden = false; } catch (e) { /* private mode */ }
addEventListener('resize', devPlace);

layout(); devPlace(); devColors();
const qs = new URLSearchParams(location.search).get('seed');
newRun((qs || newSeed()).toUpperCase());
if (document.fonts) document.fonts.ready.then(draw);
window.__demo = { goRoof, itemText: k => [itemName(SNK_ITEMS[k]), itemTip(SNK_ITEMS[k]), itemDesc(SNK_ITEMS[k])], chooseStation, setBuilding, sight: { los, losLow, newFloor, set }, openViewer, viewerShow, roomSheet, floorRing, VIEW_ROOMS, VIEW_SHAPES, V,get S() { return S; }, act, use, useGear, newRun, setPal, PALS, draw, goFloor, setReveal: v => { devReveal = v; look(); draw(); }, outTurns, toggleTimed, get timed() { return timed; }, peek, actions, doAction, pickLoadout: closeLoadouts, givePassives: ks => { S.passives = ks; setPassives(); look(); }, youDark, TERM: TERM_CMDS, phoneRooms, phoneAt, mapTap, grabPayload: () => { takePayload(F()); tick(); look(); draw(); }, setUi: lk => { ui = UIS.findIndex(u => u.look === lk); draw(); }, openKit, openStation, snapTap, tapWorth, trip: () => trip(F()), get L() { return L; }, SNK_CHIPS, tagUnit, tree: { get TREE() { return TREE; }, set TREE(v) { TREE = v; }, NODES, buyNode, ownedSkills, ownedAugs, toolsUnlocked, lvl2Now, setLoadout, KITS, ownedPacks, leave, openTree, tickNode }, taskOn: () => taskOn(), tutHl: () => { const b = tutBeat(); return b && b.hl ? b.hl(F()) : null; } };   // (for tools/checks/lab_check.js)   // (for a check)
};
