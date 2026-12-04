// NeoN+1 sneakernet/gen.js: SNEAKERNET's floor generator, on its own (the merge's step 7: docs/SNEAKERNET.md "For the
// merge: the tools come too"): a seed (and a room type) in, a floor out, no game state needed. Moved out of
// sneakernet.js as it was. SNK.makeGen(host) gives every name below (sneakernet.js takes them all back at the top of its
// boot); host.state: the run, when there is one (a CAM's sweep and inRect look at where you are). The dev settings it
// reads (buildingPick, ringPick) are set with setBuilding / setRingPick.
// Loads after sneakernet/data/, before sneakernet.js.
'use strict';
NEON_FILES.push(['sneakernet/gen.js', 'v16.73']);
var SNK = window.SNK = window.SNK || {};

SNK.makeGen = (host = {}) => {
const runS = () => (host.state ? host.state() : null);   // (the run, or null: the editor, the checks)
const SW = 36, SH = 38, MAP_Y = 8, MW = 36, MH = 23;   // the board: rows 8-30, 36 x 23
const LINE_H = 1.22, CHAR_W = 0.6;   // (a cell's height and width, in em: how a room gets cut; the drawing uses them too)
const hashStr = s => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
const rngFrom = n => () => { n |= 0; n = n + 0x6D2B79F5 | 0; let t = Math.imul(n ^ n >>> 15, 1 | n); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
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
};
function newFloor(name) {
  const t = Array.from({ length: MH }, () => Array(MW).fill(' '));
  return { halls: new Set(), ducts: [], under: new Map(), name, t, seen: Array.from({ length: MH }, () => Array(MW).fill(false)), cams: [], pats: [], arm: null, payload: null, up: null, down: null, trail: [] };
}
const inb = (x, y) => x >= 0 && y >= 0 && x < MW && y < MH;
const at = (f, x, y) => inb(x, y) ? f.t[y][x] : ' ';
const set = (f, x, y, c) => { if (inb(x, y)) f.t[y][x] = c; };
// a box that always draws its walls (THE RING's rings sit inside each other)
function box(f, x, y, w, h) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) set(f, i, j, i === x || j === y || i === x + w - 1 || j === y + h - 1 ? '#' : '.'); }
// a closed door blocks sight (REAL DOORS, below); an open one doesn't
const opaque = (f, x, y) => !T[at(f, x, y)].see || (at(f, x, y) === '+' && !(f.open && f.open.has(x + ',' + y))) || !!(f.smoke && f.smoke.get(x + ',' + y) > 0) || !!(f.crowdAt && f.crowdAt.has(x + ',' + y));   // (SMOKE: useGear; a CROWD: batch L5)
// LIGHT (Greg, 2026-11-23/24): a cell is lit if its room's lights are on (f.lit: a lit room's floor and the walls
// round it; THE RING, F1, is lit all over) and the power's on. In the dark everyone (you, CAMs, patrols) sees only
// DARK_SEE (by the same measure as the cones: across, and rows count double); in the light, as far as they can.
const DARK_SEE = 5, DARK_SEE_YOU = 7;   // (you see a little farther in the dark than they do: the dark is on the sneaker's side)
const litAt = (f, x, y) => !(f.powerOff > 0) && !(f.out && f.out.has(x + ',' + y)) && (f.litAll || (f.lit && f.lit.has(x + ',' + y)));   // (f.out: rooms SHADOW put out, shadowStep)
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

// ---------- SET FLOORS: EPISODE 1 (the training) and THE BBS (Greg, 2026-11-25; docs/NEW_USER.md) ----------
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
const inRect = (r, x = runS().x, y = runS().y) => x >= r[0] && x <= r[2] && y >= r[1] && y <= r[3];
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
// EPISODE 1, F1: THE LOBBY (Greg, 2026-11-25: round 2). Your door (a RE-UP: a FLARE), a dark room (the hiding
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
    stations: [[...EP1.supply1, 'R', { gear: 'flare', n: 1 }], [...EP1.chips, 'Q', { chips: ['NPM', 'NPC'] }]],   // (ECHO or TAGGED: both help with F2's patrol; ECHO was EARS, batch E)
    cams: [[...EP1.cam1, Math.atan2(-16, -6)]],
    guards: [[...EP1.guard, 0, -1, { dumb: true }]],   // (a dumb GUARD: never looks about, its back to the door you come in by)
  });
}
// EPISODE 1, F2: THE FILE AREAS (round 2). The landing is split by a wall: a CAM on its bottom wall sweeps the way out
// on (Greg, 2026-12-01: it used to stare and never turn), so you kill it: the TERMINAL, reached behind shelves and desks. A hall (a RE-UP: DARTS) to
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
    // (Greg, 2026-12-02: the duct came up in the hall and covered it; now it ends in a cubby, one cell left of the hall's top)
    halls: [[[15, 3], [20, 3]], [[28, 14], [28, 15]], [[27, 14], [27, 14]]],
    signs: [[5, 11, 'RULE 4: NO HACKING.', 'terminals are for staff only.'], [28, 1, 'RULE 6: STAY ON TOPIC.', 'off-topic users will be removed.'], [24, 21, 'RULE 7: NO LEECHING.', 'upload before you download.']],
    stations: [[...EP1.term, 'T', { cmds: ['camsoff', 'map', 'alarmoff', 'lights'] }], [...EP1.supply2, 'R', { gear: 'darts', n: 2 }], [...EP1.loot, 'L']],
    cams: [[...EP1.cam2, Math.atan2(-14, 2)]],   // (it sweeps, as every CAM: Greg, 2026-12-01. Its sweep never reaches the TERMINAL or the cells beside it; the way there is the bottom row, then up behind the shelves)
    pats: [[[[33, 11], [23, 11], [23, 3], [33, 3], [33, 10]], true]],
    ducts: [[EP1.vent, [22, 14], [27, 14]]],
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
// As the game's own trainings (engine/tutorial.js, Greg 2026-11-25): DIALUP's popup blocks till you OK it (say, with
// how under it); then a TASK, a small line over the map that blocks nothing, stays till it's done (act, done), with a
// box round what it's about (hl: map cells, a screen rect, or { hit } a button). The beats go in order: each waits
// for its when, then speaks. Some doors are locked till a beat's done (TUT_LOCKS: a training lock, not a real one).
// A beat that speaks is a checkpoint: caught in training, you're back where it started (trainingCaught).
// The first beat is the kit pick: two kits, and it makes you take the training's (a passive, no gear: the gear comes
// on the way). (The game's runs will open with a pick too: two default kits, or your deck's. docs/NEW_USER.md)
const camAt = (f, [x, y]) => f.cams.find(c => c.x === x && c.y === y);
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
const WSCAN_TWO = 1 / 3;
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
// PRESSURE TILES: 1 or 2 a floor, in the halls on the way through (not beside a door). You spot one only close up (3
// cells, or a FLARE); spotted, it stays marked. Step on one (you, not a patrol): it clicks, +1 ALERT, and the nearest
// patrol or guard comes to it. Then it's spent. f.ptiles: cell -> { armed, known }.
function placeTiles(f, r, way) {
  f.ptiles = new Map();
  const opts = shuffled(way.filter(([x, y]) => f.halls.has(x + ',' + y) && !D4.some(([i, j]) => '+v'.includes(at(f, x + i, y + j)))), r);
  for (const [x, y] of opts.slice(0, 1 + Math.floor(r() * 2))) f.ptiles.set(x + ',' + y, { armed: true, known: false });
}
// CAPTCHA DOOR: a locked door (the CEO's office's, if there is one, else a side room's), about 2 floors in 5. ACTIONS
// beside it: pick its glyph out of 4. The right one is on a STICKY NOTE (n) in another room (tap it, in sight, to
// read it). Wrong: +1 ALERT, and the 4 shuffle. A patrol has the code: it opens the door on its way, and an open door
// is open. f.captcha: door cell -> { glyph, opts, locked, note }.
const CAPTCHA_GLYPHS = ['Ω', '§', '¥', '∆', '◊', 'Ψ', 'Ж', 'Ξ'];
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
// CHIP RACKS (Greg, 2026-11-24): you start with your loadout's passives and can find more on the floors. The chance a
// floor gets one (a building's st.Q can change it).
const CHIP_CHANCE = 0.5;
// where a room's phone sits: its middle if that's floor (a ring or cross room's middle may not be), else the floor
// cell nearest it
const phoneAt = (f, o) => { const ok = o.cells.filter(([x, y]) => T[at(f, x, y)].walk && at(f, x, y) !== 'x'); return (ok.length ? ok : o.cells).slice().sort((a, b) => Math.hypot(a[0] - o.mid.x, a[1] - o.mid.y) - Math.hypot(b[0] - o.mid.x, b[1] - o.mid.y))[0]; };
const unitName = p => p.heavy ? 'HEAVY' : p.dog ? 'WATCHDOG' : p.sysop ? 'SYSOP' : p.mimic ? 'HONEYPOT' : p.drone ? 'DRONE' : p.guard ? 'GUARD' : 'PATROL';
// can a CAM at (x, y) facing a see (tx, ty) as it sweeps (its cone plus its sweep: 90 degrees either way)?
const camSweeps = (f, x, y, a, tx, ty) => { const d = Math.hypot(tx - x, (ty - y) * 2); if (d === 0 || d > (litAt(f, tx, ty) ? 14 : DARK_SEE)) return false;
  let diff = Math.atan2((ty - y) * 2, tx - x) - a; diff = Math.atan2(Math.sin(diff), Math.cos(diff)); if (T[at(f, tx, ty)].hide && !((RS => RS && RS.boxMoved && tx === RS.x && ty === RS.y)(runS())) && Math.max(Math.abs(tx - x), Math.abs(ty - y)) > 1) return false;
  return Math.abs(diff) <= Math.PI / 2 && losLow(f, x, y, tx, ty); };
// a cell is in a cone from (x, y): within range (a cell is about twice as tall as wide: dy counts double) and angle
function inCone(f, x, y, a, half, range, tx, ty) {
  const dx = tx - x, dy = (ty - y) * 2, d = Math.hypot(dx, dy);
  if (d === 0 || d > (litAt(f, tx, ty) ? range : Math.min(range, DARK_SEE))) return false;   // (in the dark, close up only)
  // (the angle on screen too: dy counts double, so a cone looks as wide up and down as across. Greg, 2026-11-24;
  // camSweeps does the same)
  let diff = Math.atan2(dy, dx) - a; diff = Math.atan2(Math.sin(diff), Math.cos(diff));
  if ((T[at(f, tx, ty)].hide || (f.crowdAt && f.crowdAt.has(tx + ',' + ty))) && !((RS => RS && RS.boxMoved && tx === RS.x && ty === RS.y)(runS())) && Math.max(Math.abs(tx - x), Math.abs(ty - y)) > 1) return false;   // (in plant beds, or a CROWD: hidden; a box you're walking in: not)
  return Math.abs(diff) <= half && losLow(f, x, y, tx, ty);
}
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
// L (Greg, 2026-12-04): the game's layer you just left, sneaking in from inside a corp (SKELETON KEY, CROWBAR: F1,
// at: 'top') or dying in it (SAFE MODE: the bottom floor, at: 'vault'). { cols, rows, at, nodes: [{ col, row, real,
// broken, door }] } (engine/snk_nodes.js snkLayerOf). Its nodes are the rooms, on their own cells (a smaller layer
// centered in the 4 x 4). The real node: on F1 the stairs down (you're through to the next layer), on a vault floor
// the payload. SKELETON KEY's door: your door, in that room, on its floor. The ICE you broke on the layer: broken
// rooms, most of their walls down (some to rubble), dark, nothing in them (no guard, no CAM, no station).
const LAYER_CHANCE = 0.2;
const LAYER_TILE = { w: 7, h: 5, gx: 2, gy: 1, x0: 1 };   // (the game's TILE_W, TILE_H, GAP_X, GAP_Y, and L.gx on a 36-wide board)
function floorLayer(seed, n, L = null) {
  const fromL = L && L.nodes && L.nodes.length ? L : null, top = !!(fromL && L.at === 'top');
  const r = rngFrom(hashStr(seed + ':layer:' + n + (fromL ? ':' + L.at : ''))), Ly = LAYER_TILE;
  const f = newFloor('THE LAYER'); f.building = 'layer'; f.order = 1; f.belts = []; f.beltAt = new Map(); f.beltPhase = 0; f.beltR = rngFrom(hashStr(seed + ':belts:' + n));
  f.halls = new Set(); f.junc = new Set(); f.stations = new Map(); f.captcha = new Map(); f.ptiles = new Map();
  // the halls: every cell; then the 16 tiles over them
  const big = { cells: [], set: new Set(), x: 0, y: 0, w: MW, h: MH, shape: 'box', role: 'hub', mid: { x: 18, y: 11 }, doors: [] };
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) set(f, x, y, '.');
  // (not every cell has a node, as in a layer: the game puts n nodes on cells drawn at random, n at most 12,
  // CONFIG.maxNodes (engine/run.js corpPlan, engine/layers.js genLayer). A vault floor is deep in: 8 to 12. An empty
  // cell is open floor, part of the halls.)
  const srcAt = new Map();
  if (fromL) { const ox = Math.max(0, Math.floor((4 - Math.min(4, fromL.cols || 4)) / 2)), oy = Math.max(0, Math.floor((4 - Math.min(4, fromL.rows || 4)) / 2));
    for (const nd of fromL.nodes) srcAt.set(Math.min(3, nd.row + oy) * 4 + Math.min(3, nd.col + ox), nd); }
  const nodes = [], cellsUsed = fromL ? [...srcAt.keys()].sort((a, b) => a - b) : shuffled([...Array(16).keys()], r).slice(0, 8 + Math.floor(r() * 5)).sort((a, b) => a - b);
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
    o.src = srcAt.get(cell) || null;
    // broken (the ICE you broke on the layer): most of the walls down, some of them to rubble; the corners stand
    if (o.src && o.src.broken && !o.src.real) { o.broken = true;
      for (let y = y0; y < y0 + Ly.h; y++) for (let x = x0; x < x0 + Ly.w; x++) {
        const edge = x === x0 || x === x0 + Ly.w - 1 || y === y0 || y === y0 + Ly.h - 1, corner = (x === x0 || x === x0 + Ly.w - 1) && (y === y0 || y === y0 + Ly.h - 1);
        if (edge && !corner) { const k = r(); if (k < 0.6) set(f, x, y, '.'); else if (k < 0.8) set(f, x, y, 'j'); } } }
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
  // the stairs up, the left-hand hall (on F1: up to THE ROOF); the real node, the farthest from them (or the layer's own);
  // the fire exit, the right-hand hall
  set(f, 0, 11, '<'); if (top) f.roofAt = { x: 0, y: 11 }; else f.up = { x: 0, y: 11 };
  const d = bfs(f, 0, 11);
  const real = (fromL && nodes.find(o => o.src && o.src.real)) || nodes.slice().sort((a, b) => (d[b.mid.y][b.mid.x] || 0) - (d[a.mid.y][a.mid.x] || 0))[0];
  real.role = 'goal';
  let entry = null;
  if (top) {   // F1: the real node has the stairs down; your door in SKELETON KEY's room (CROWBAR: one of the others)
    real.type = 'stairs'; set(f, real.mid.x, real.mid.y, '>'); f.down = { x: real.mid.x, y: real.mid.y };
    entry = nodes.find(o => o.src && o.src.door && o !== real) || shuffled(nodes.filter(o => o !== real && !o.broken), r)[0] || shuffled(nodes.filter(o => o !== real), r)[0];
    if (entry) { entry.type = 'entry'; set(f, entry.mid.x, entry.mid.y, 'E');
      const st = D4.map(([i, j]) => [entry.mid.x + i, entry.mid.y + j]).find(([x, y]) => at(f, x, y) === '.') || [entry.mid.x, entry.mid.y]; f.start = { x: st[0], y: st[1] }; }
  } else { real.type = 'vault'; f.payload = { x: real.mid.x, y: real.mid.y }; }
  const others = shuffled(nodes.filter(o => o !== real && o !== entry && !o.broken), r);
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
  for (const o of shuffled(nodes.filter(o => o.row < 3 && o !== real && !o.broken && at(f, o.x + 3, o.y + Ly.h - 1) === '#'), r).slice(0, 2)) f.cams.push(cam(f, o.x + 3, o.y + Ly.h - 1, Math.PI / 2));
  // ducts: node to node; the light: the nodes lit, the halls dark
  ducts(f, rooms, r, 2, d);
  // (a broken node: dark)
  f.lit = new Set(); for (const o of nodes) { if (o.broken) continue; o.lit = true; for (const [x, y] of o.cells) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) f.lit.add((x + i) + ',' + (y + j)); }
  f.rooms = rooms; f.roomOf = new Map(); for (const o of rooms) for (const [x, y] of o.cells) f.roomOf.set(x + ',' + y, o);
  return f;
}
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
// CRATES are chips (Greg, 2026-11-24): a lowercase letter on the crate color, saying what's in it. What the letters
// mean is for later (gear, credits, loot...); for now any of these. The letter rides with its crate (f.crates).
const CRATE_LETTERS = 'abcdefghkmnprstwxyz';
function putCrate(f, x, y, r) { set(f, x, y, 'x'); (f.crates = f.crates || new Map()).set(x + ',' + y, CRATE_LETTERS[Math.floor(r() * CRATE_LETTERS.length)]); }
// The floor viewer's other half, in its list (ROOMS, SHAPES): one room type, as many copies as fit on the board, each
// its own size and draws from the seed, filled by the same code the floors use (so a copy is what a floor would get,
// give or take its neighbours). Each copy: a box in its piece of the board, 1 or 2 doors (a cell of hall outside), its
// role from its doors (a BANK VAULT wants a dead end: 1 door). A copy whose fill didn't take is labelled "plain".
// [min w, min h, max w, max h]: the room's outer size, walls in, as each fill asks for it; then how it's filled.
// For the merge it goes to the neon editor with the floor viewer (docs/SNEAKERNET.md, "For the merge").
const viewOne = fn => (f, rooms, o, r) => fn(f, [o], r, 1);
const viewFill = k => (f, rooms, o, r) => fillRoom(k, f, [o], r);
const VIEW_SHAPES = { box: [7, 5], cut: [7, 5], L: [7, 5], split: [11, 7], cross: [9, 6], ring: [11, 8], gallery: [14, 7] };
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
// ---------- a floor's own queries: what's where, open, in a beam (moved from sneakernet.js; they never touch the run) ----------
// a wall SCANNER's beam: from its head, straight across, till something stops it; wscanCells: all of a floor's
function wscanBeam(f, w) {
  if (w.off > 0) return [];
  const out = []; for (let x = w.x + w.bx, y = w.y + w.by; x > 0 && y > 0 && x < MW - 1 && y < MH - 1; x += w.bx, y += w.by) { if (opaque(f, x, y)) break; out.push([x, y]); }
  return out;
}
function room(f, x, y, w, h) {   // walls round it, floor in it (an existing floor cell stays floor: rooms can overlap)
  for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) {
    const edge = i === x || j === y || i === x + w - 1 || j === y + h - 1;
    if (edge) { if (at(f, i, j) === ' ') set(f, i, j, '#'); } else set(f, i, j, '.');
  }
}
const passable = (f, x, y) => !!T[at(f, x, y)].walk;
const wscanCells = f => (f.wscans || []).flatMap(w => wscanBeam(f, w));
const wscanAt = (f, x, y) => (f.wscans || []).find(w => w.x === x && w.y === y);   // (a head there)
const wscanOver = (f, x, y) => (f.wscans || []).find(w => wscanBeam(f, w).some(([a, b]) => a === x && b === y));   // (a beam over it)
const captchaAt = (f, x, y) => { const c = f.captcha && f.captcha.get(x + ',' + y); return c && c.locked ? c : null; };
// REAL DOORS (Greg, 2026-11-17/24): closed till someone opens them; a closed one blocks sight (opaque). f.open: the
// open ones. You open one by stepping into it (your turn), close one with USE beside it (a chasing patrol loses
// sight of you). A patrol opens one in its way (its step) and leaves it open: a door you didn't open says someone went by.
const doorOpen = (f, x, y) => !!(f.open && f.open.has(x + ',' + y));
// what SABOTEUR could wreck at (x, y), whatever the distance (LONG ARM's WRECK)
function wreckAt(f, x, y) {
  const c = f.cams.find(c => !c.dead && c.x === x && c.y === y); if (c) return { name: 'CAM', cam: c };
  if (f.arm && f.arm.x === x && f.arm.y === y) return { name: 'SCANNER', arm: true };
  { const w = wscanAt(f, x, y); if (w) return { name: 'SCANNER', wscan: w }; }
  const t = f.ptiles && f.ptiles.get(x + ',' + y); if (t && t.known && t.armed) return { name: 'TILE', tile: t };
  return null;
}
// PHONE RING (Greg, 2026-11-24): pick it, and every room you've seen shows a phone (#, at its middle); tap one (anywhere
// in that room) and the nearest patrol or guard (by walking) goes to answer it, then back to its round. Esc: no call.
const phoneRooms = f => (f.rooms || []).filter(o => o.role !== 'closet' && o.cells.some(([x, y]) => f.seen[y][x]));
function exitNear(f, p) {
  const d = bfs(f, p.x, p.y); let best = null;
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) if (d[y][x] && 'FK<E'.includes(at(f, x, y)) && (!best || d[y][x] < d[best[1]][best[0]])) best = [x, y];
  return best;
}
// two cells on the same duct (a step in a duct, and a pipe's join, only go along one; where two cross, you can switch)
const ductLink = (f, x0, y0, x1, y1) => { const a = f.under.get(x0 + ',' + y0) || [], b = f.under.get(x1 + ',' + y1) || []; return a.some(d => b.includes(d)); };
// THE ALARM'S UNITS (Greg, 2026-11-25; batch M1). A HEAVY: you can't knock it out; it goes for the vault (where the
// payload was) or the last noise it heard (f.noise, newer than it came in), so it's easy to get round; it sees as a
// patrol and, seeing you, comes for you; catching you costs 2 INT. A WATCHDOG: 2 steps a turn along your trail
// (f.trail, from where it picks it up: p.ti), easily led off: a noise within 14 and it goes to sniff it out for a few
// turns; it bites (-1 INT) and can be taken down.
const nearestTrail = (f, x, y) => { let best = 0, bd = Infinity; (f.trail || []).forEach(([a, b], i) => { const d = Math.abs(a - x) + Math.abs(b - y); if (d < bd) { bd = d; best = i; } }); return best; };
function unlock(f, x, y) { f.locks.delete(x + ',' + y); (f.open = f.open || new Set()).add(x + ',' + y); }

// ---------- the floor viewer's picks (the in-game viewer, sneakernet.js; the neon editor's tab, tools/editor/sneakernet.js) ----------
// VIEW_PICKS: [group, [[pick, label]...]]. A pick: '1'..'4' (F1, F2, F3, THE ROOF), a set floor (SET_FLOORS), 'ring',
// a set piece that's a building (SET_BLD), 'room:<type>', 'shape:<shape>'. viewFloor(seed, pick, count): its floor, as
// a run builds it (F2: its second payload now and then; a building's piece: that building forced for the one floor).
const SET_BLD = { layer: 'layer', mazeb: 'maze', sortb: 'sorting' };   // (the set pieces that are a building: the viewer forces it; layer's a vault floor, F3)
const VIEW_NOT = ['vault', 'closet', 'nook', 'shed', 'node'];   // (room types the room viewer leaves out)
const VIEW_PICKS = [
  ['FLOORS', [['1', 'F1 THE LOBBY'], ['2', 'F2 THE STACKS'], ['3', 'F3 THE VAULT'], ['4', 'THE ROOF'], ['ep1a', 'TRAINING: F1 THE LOBBY'], ['ep1b', 'TRAINING: F2 THE FILE AREAS'], ['mall', 'THE BBS: F1 THE MALL'], ['office', 'THE BBS: F2 THE BACK OFFICE']]],
  ['SET PIECES', [['ring', 'THE RING (F1, 1 run in 4)'], ['layer', 'THE LAYER (a vault floor)'], ['mazeb', 'THE MAZE (a building)'], ['sortb', 'THE SORTING HUB (a building)']]],
  ['ROOMS', Object.keys(ROOM_TYPES).filter(k => !VIEW_NOT.includes(k) && VIEW_ROOMS[k]).map(k => ['room:' + k, 'ROOM: ' + ROOM_TYPES[k][0]])],
  ['SHAPES', Object.keys(VIEW_SHAPES).map(k => ['shape:' + k, 'SHAPE: ' + k])],
];
function viewFloor(seed, v, count = 'auto') {
  const n = +v, setF = SET_FLOORS[v];
  if (/^(room|shape):/.test(v)) return roomSheet(seed, v, count);
  if (setF) return setF();
  if (v === 'ring') return floorRing(seed);
  let fl;
  if (SET_BLD[v]) { const was = buildingPick; buildingPick = SET_BLD[v]; try { fl = v === 'layer' ? floorGen(seed, 3, true) : floorGen(seed, 2, false); } finally { buildingPick = was; } }
  else fl = n === 4 ? floorRoof(seed) : n === 1 ? floorOne(seed) : floorGen(seed, n, n === 3);
  if (n === 2 || (SET_BLD[v] && v !== 'layer')) secondPayload(seed, fl);   // (as newRun does)
  return fl;
}

// the dev settings (the DEV panel's and the viewer's)
const setBuilding = v => { buildingPick = v; }, setRingPick = v => { ringPick = v; };
return { wscanBeam, room, passable, wscanCells, wscanAt, wscanOver, captchaAt, doorOpen, phoneRooms, exitNear, ductLink, nearestTrail, unlock, wreckAt, SET_BLD, VIEW_PICKS, viewFloor, inCone, SET_FLOORS, VIEW_SHAPES, LINE_H, CHAR_W, SW, hashStr, rngFrom, T, newFloor, inb, at, set, box, opaque, DARK_SEE, litAt, RING_CHANCE, floorOne, PAY2_CHANCE, secondPayload, ringPick, floorRing, EP1, inRect, runCells, setFloor, floorEp1a, floorEp1b, floorMall, floorBackOffice, SET_RUNS, camAt, SHAPES, SHAPE_FITS, shapeRoom, drawRoom, D4, shuffled, ROOM_TYPES, roomDoors, roomRoles, vaultRoom, vaultSpot, pruneHalls, serverFarm, cubicles, closets, factory, restroom, lab, wallStation, ROOM_ODDS, BIG_ROOMS, fillRoom, bigRoomsFor, moreRooms, JBOX_CHANCE, bay, slots, mazeRoom, SET_ROOMS, SET_ROOM_CHANCE, placeSetRoom, stampSetRoom, SCAN_ODDS, cover, placeScanners, WSCAN_TWO, jboxIn, roomFor, putIn, ROOM_FILL, breakRoom, ceoOffice, placeHoneypot, placeTiles, CAPTCHA_GLYPHS, placeCaptcha, trashRoom, ceoCam, atrium, warehouse, SORTING_CHANCE, sortingHub, beltRoute, roomJoined, decor, LIT_TYPES, lightRooms, wallSpots, placeStations, CHIP_CHANCE, phoneAt, unitName, camSweeps, placeCams, placePats, watched, ORDER, BUILDINGS, buildingPick, pickBuilding, BSP, bspRooms, LAYER_CHANCE, LAYER_TILE, floorLayer, ROOF_KINDS, floorRoof, floorGen, hall, doorOn, routeHall, corner, outerWall, VAULT_DUCT, ducts, junctions, bfs, route, cam, pat, losLow, los, CROWD_ODDS, placeCrowd, placeLocks, placeBoxes, placeGuard, CRATE_LETTERS, putCrate, viewOne, viewFill, VIEW_ROOMS, VIEW_GRIDS, roomSheet, SH, MAP_Y, MW, MH, DARK_SEE_YOU, setBuilding, setRingPick, get buildingPick() { return buildingPick; }, get ringPick() { return ringPick; } };
};
