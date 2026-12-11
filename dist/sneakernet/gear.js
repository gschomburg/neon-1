// NeoN+1 sneakernet/gear.js: what your tools do (GEAR_USE: each tool's use, from SNK_ITEMS' numbers), the aimed ones
// (HOLO, GRAPPLE and its cells, DRILL, NOISE), CHARGE's mines and blasts, the ROPE, the BOX, and the pops and booms
// the drawing shows (booms). Split out of sneakernet.js (code review F6).
// SNK.makeGear(K) (sneakernet/parts.js): made after tree.js, before the parts that take its verbs as they're made
// (stations, draw, input). From K: GAME, C, GEN, LOOK, SNK_ITEMS, GEAR_SLOTS, ARROW, main's verbs (F, say, look, tick,
// toFloor, lv, canClimb, knockedOut, roofOut); draw at a call.
// Gives { GEAR_USE, useGear, booms, pop, boom, spend, throwHolo, grappleCells, grappleTap, grapple, grappleUp, drill,
// throwNoise, blast, layMine, climbRope, pickUpBox, mineCheck, setRun }.
// Loads before sneakernet.js.
'use strict';
NEON_FILES.push(['sneakernet/gear.js', 'v16.98']);
var SNK = window.SNK = window.SNK || {};

SNK.makeGear = (K) => {
const { GAME, C, SNK_ITEMS, GEAR_SLOTS, ARROW, F, say, look, tick, toFloor, lv, canClimb, knockedOut, roofOut } = K;
const { D4, MAP_Y, MH, MW, T, at, los, opaque, passable, set, unitName } = K.GEN;
const { wallGlyph } = K.LOOK;
const { draw } = K.late;
let S = null;   // (the run: setRun)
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
    // (a HEAVY: no. The no-target line was commented out with this one till 2026-12-04: a DART with nobody in range threw)
    const p = nearest(f.pats.filter(p => !p.dead && !(p.ko > 0) && !p.heavy && los(f, S.x, S.y, p.x, p.y)), it.range);
    if (!p) { say('no PATROL in range (' + it.range + ').', C.mid); return false; }
    S.dartFx = { x0: S.x, y0: S.y, x1: p.x, y1: p.y, t: performance.now(), fi: S.fi };   // (its streak: drawFrame, data/fx.js moves)
    knockedOut(f, p, lv(it, 'ko')); say('DART: the PATROL drops. out ' + lv(it, 'ko') + ' turns.', C.accent);
  },
  box(f) { if (at(f, S.x, S.y) !== '.' || (f.stations && f.stations.get(S.x + ',' + S.y)) || (f.beltAt && f.beltAt.has(S.x + ',' + S.y))) { say('no room for a box here: plain floor only.', C.mid); return false; }
    set(f, S.x, S.y, 'X'); say('BOX: you fold it out and get in. keep still.', C.money); },
  medkit(f, it) { if (S.int >= S.intMax) { say('INT is full.', C.mid); return false; } const n = lv(it, 'int'); S.int = Math.min(S.intMax, S.int + n); say('MED KIT: +' + n + ' INT.', C.green); },   // (LVL 2: +2)
  // (NOISE: pick the way first, as a PEEK; throwNoise spends it)
  noise() { S.aim = S.aim === 'NOISE' ? null : 'NOISE'; say(S.aim ? 'NOISE: throw it which way?' : 'no NOISE.', S.aim ? C.accent : C.mid); return false; },
  // (batch I1) HOLO, GRAPPLE, DRILL: pick the way first, as NOISE (aimed spends it)
  holo() { S.aim = S.aim === 'HOLO' ? null : 'HOLO'; say(S.aim ? 'HOLO: throw it which way?' : 'no HOLO.', S.aim ? C.accent : C.mid); return false; },
  grapple() { S.aim = S.aim === 'GRAPPLE' ? null : 'GRAPPLE'; say(S.aim ? 'GRAPPLE: tap a lit cell.' + (canClimb(F()) ? ' or the chute ▴: up it.' : '') : 'no GRAPPLE.', S.aim ? C.accent : C.mid); return false; },
  drill() { S.aim = S.aim === 'DRILL' ? null : 'DRILL'; say(S.aim ? 'DRILL: which wall?' : 'no DRILL.', S.aim ? C.accent : C.mid); return false; },
  bug(f, it) { if ((f.bugs || []).some(b => b.x === S.x && b.y === S.y)) { say('there\'s a BUG here already.', C.mid); return false; } (f.bugs = f.bugs || []).push({ x: S.x, y: S.y }); say('BUG: stuck down. you see all round it, from now on.', C.accent); },
  snare(f, it) { f.snares = f.snares || new Map(); if (f.snares.has(S.x + ',' + S.y)) { say('a SNARE\'s here already.', C.mid); return false; } f.snares.set(S.x + ',' + S.y, { t: null }); say('SNARE: laid. the first one in springs it.', C.accent); },
  emp(f, it) {
    const r = lv(it, 'range'), near = (x, y) => Math.hypot(x - S.x, (y - S.y) * 2) <= r * 2;
    S.empFx = { x: S.x, y: S.y, t: performance.now(), r, fi: S.fi };   // (the game's RING, engine/fx.js: drawFrame)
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
    toFloor(S.fi + 1, false, best);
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
  toFloor(S.fi - 1, false, r.up);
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
// a trap going off (a SNARE, a PRESSURE TILE): a small quick BOOM, a cell round, no noise of its own (data/fx.js marks)
const pop = (x, y) => { S.popN = (S.popN || 0) + 1; const M = GAME.FX.look('marks'); booms.push({ x, y, t: performance.now(), B: { ms: M.pop, spread: 0, ch: M.popCh, col: M.popCol, col2: M.popCol, turn: 1 } }); };
const boom = (x, y, delay = 0) => { booms.push({ x, y, t: performance.now() + delay }); if (S) F().noise = { x, y, t: S.turn }; };   // (delay: drawn later, the DRILL's at its far end once it's through)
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
// Where GRAPPLE can take you (Greg, 2026-12-06: tap it, the cells light up, tap one and you zip there): each of the 4
// ways out, a cell at a time, as far as grapple() goes that way. { x, y, dx, dy, n } (n: cells to it). The same rule
// as grapple()'s loop: change both together.
function grappleCells(f) {
  const it = SNK_ITEMS.grapple, out = [];
  for (const [dx, dy] of D4) { let x = S.x, y = S.y;
    for (let i = 0; i < it.range; i++) { const nx = x + dx, ny = y + dy;
      if (S.onRoof && at(f, nx, ny) === 'o' && lv(it, 'roof')) { out.push({ x: nx, y: ny, dx, dy, n: i + 1 }); break; }   // (LVL 2: THE EDGE)
      if (!T[at(f, nx, ny)].walk || opaque(f, nx, ny) || f.pats.some(p => !p.dead && p.x === nx && p.y === ny)) break;
      x = nx; y = ny; out.push({ x, y, dx, dy, n: i + 1 }); } }
  return out;
}
// a tap while GRAPPLE aims: a lit cell zips you there (the chute's end climbs it, LVL 2); anywhere else puts it away
function grappleTap(c) {
  const f = F(), mx = c.x, my = c.y - MAP_Y;
  S.aim = null; S.info = null;
  if (f.trash && mx === f.trash.x && my === f.trash.y && canClimb(f)) return grappleUp();
  const t = grappleCells(f).find(g => g.x === mx && g.y === my);
  if (t) return grapple(t.dx, t.dy, t.n);
  say('GRAPPLE: put away.', C.mid); draw();
}
function grapple(dx, dy, max = Infinity) {   // (max: stop after that many cells, a tapped one: grappleTap)
  const f = F(), it = SNK_ITEMS.grapple; let x = S.x, y = S.y;
  for (let i = 0; i < Math.min(it.range, max); i++) { const nx = x + dx, ny = y + dy;
    if (S.onRoof && at(f, nx, ny) === 'o' && lv(it, 'roof')) { if (!spend('grapple')) return draw(); S.x = nx; S.y = ny; return roofOut('off the edge on your GRAPPLE'); }   // (LVL 2: THE EDGE is a way out, your last one too)
    if (!T[at(f, nx, ny)].walk || opaque(f, nx, ny) || f.pats.some(p => !p.dead && p.x === nx && p.y === ny)) break; x = nx; y = ny; }
  if (x === S.x && y === S.y) { say('nothing to zip to that way.', C.mid); return draw(); }
  if (!spend('grapple')) return draw();
  // (the game's GRAPPLE look, data/fx.js grapple: the line shoots out to where it catches, then you zip along it,
  // easing in and out, the line taking itself in behind you. Greg, 2026-12-04)
  const G = GAME.FX.look('grapple'), now = performance.now();
  S.grappleFx = { x0: S.x, y0: S.y, x1: x, y1: y, t: now, fi: S.fi };
  S.slide = { x: S.x, y: S.y, t: now + G.shoot, ms: G.zip, ease: 'inout' }; S.x = x; S.y = y; say('GRAPPLE: zip.', C.accent); tick(); look(); draw();
}
// GRAPPLE, LVL 2: up the chute from THE TRASH, to the chute on the floor above
function grappleUp() {
  const up = S.floors[S.fi - 1], k = up && (() => { for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) if (at(up, x, y) === 'K') return [x, y]; })();
  if (!k || !spend('grapple')) return draw();
  toFloor(S.fi - 1, false, k); say('GRAPPLE: up the chute, F' + (S.fi + 1) + '.', C.accent); tick(); look(); draw();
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
  // (the look, before the cut: each cell's wall as it was, for the beam to reach along: the game's DRILL, engine/fx.js)
  const D = GAME.FX.look('drill'), cells = [];
  for (let i = 1; i < last; i++) { const cx = S.x + dx * i, cy = S.y + dy * i, c0 = at(f, cx, cy); cells.push({ x: cx, y: cy, was: c0 === '#' ? wallGlyph(f, cx, cy) : c0 === ' ' ? ' ' : null }); }
  S.drillFx = { t: performance.now(), fi: S.fi, cells, across: dx !== 0 };
  if (D.shake > 0 && GAME.shake) setTimeout(() => GAME.shake(D.shake, 220), cells.length * D.step);
  let n = 0; for (let i = 1; i < last; i++) if (cut(S.x + dx * i, S.y + dy * i)) { set(f, S.x + dx * i, S.y + dy * i, '.'); n++; }
  const x = S.x + dx * last, y = S.y + dy * last;   // (the noise is where it comes out, the far end)
  for (const p of f.pats) if (!p.dead && !(p.ko > 0) && !p.sysop && Math.hypot(p.x - x, (p.y - y) * 2) <= lv(it, 'heard')) { p.chase = 6; p.lx = x; p.ly = y; }   // (LVL 2: quieter, 4: Greg, 2026-11-28)
  boom(x, y, cells.length * D.step); say('DRILL: through ' + n + ' of wall. noisy.', C.money); tick(); look(); draw();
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
return { GEAR_USE, useGear, booms, pop, boom, spend, throwHolo, grappleCells, grappleTap, grapple, grappleUp, drill, throwNoise, blast, layMine, climbRope,
  pickUpBox, mineCheck, setRun: s => { S = s; } };
};
