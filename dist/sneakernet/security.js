// NeoN+1 sneakernet/security.js: FLOOR SECURITY and the floor's own moving parts: the units' steps (patrols, the
// HEAVY and the WATCHDOG, the mimics), what sees you (spotted, the looks: unitLook, camLook, meLook, the cover you're in),
// the ALERT meter and the ALARM (heatUp, trip, backup, reinforce), the belts, the FLEAs, the crowds, the PRESSURE TILES,
// SHADOW's blackout, SABOTEUR, TAGGED, SPAM, SOCK PUPPET, KNOCK and LOCKPICK, the hover call. No drawing. Split out of
// sneakernet/rules.js (code review F6), which keeps the run, the turn (tick calls these), ACTIONS and the ways out.
// SNK.makeSecurity(K) (sneakernet/parts.js): made right after the rules, so the parts after it take its names as they're
// made; rules.js calls them through K.late. From K: rules.js's verbs and numbers (say, pass, tick, PAT_PACE...), GEN's
// and LOOK's names, and the later parts' (K.late). K.flashT starts the hit flash. The run (S): setRun.
// Loads before sneakernet.js.
'use strict';
NEON_FILES.push(['sneakernet/security.js', 'v16.98']);
var SNK = window.SNK = window.SNK || {};

SNK.makeSecurity = (K) => {
const { GAME, C, INFO, flareAt, lv, SNK_ITEMS, pass, seenRange, HOVER_TURNS, OUT_PACE, TRIP_TURNS, TRIP_MAX, PAT_HALF,
  PAT_RANGE, PAT_PACE, outTurns, REINF_MAX, KNOCK_RANGE, tally, F, toFloor, say, hurt, look, tick, ARROW } = K;
const { D4, MAP_Y, MH, MW, T, at, bfs, captchaAt, doorOpen, inCone, litAt, los, nearestTrail, pat, putCrate, route,
  set, shuffled, unitName, unlock } = K.GEN;
const { CAM_GLYPH, crateLetter, lockAt, rgba, unitGlyph } = K.LOOK;
const { boom, burstAt, dirOf, draw, pop, trainingCaught } = K.late;
let S = null;   // (the run: setRun)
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
// one belt the other way (ROOT, beside it; the terminal's REVERSE BELTS does every belt on the floor)
function reverseBelt(f, b) { b.cells.reverse(); b.cells.forEach(([x, y], i) => f.beltAt.set(x + ',' + y, { b, i })); say('ROOT: the belt hums, stops, and runs the other way.', C.accent); tick(); look(); draw(); }
// FRIENDLY BEAMS: a unit in a beam is stunned 3 (SYSOP aside)
function beamStun(f, cells) { const on = new Set(cells.map(c => c + '')); for (const p of f.pats) if (!p.dead && !(p.ko > 0) && !p.sysop && on.has(p.x + ',' + p.y)) { if (!(p.stun > 0) && S.vis[p.y][p.x]) say('the SCANNER sweeps the ' + unitName(p) + '. stunned.', C.accent); p.stun = Math.max(p.stun || 0, 3); p.chase = 0; } }
function wakeMimic(f, key) {
  const [x, y] = key.split(',').map(Number);
  f.stations.delete(key); set(f, x, y, '.');
  const m = pat([[x, y]], true); Object.assign(m, { mimic: true, fx: Math.sign(S.x - x), fy: Math.sign(S.y - y), wakeT: performance.now() }); f.pats.push(m);
  // (the jump scare: it sheds the loot it was dressed as, the screen jumps; its look: unitLook, its sound: sound.js honeypot)
  { const H = GAME.FX.look('honeypot'); burstAt(x, MAP_Y + y, ['L', 'L', '$', '#', ':', '.', ',', "'"], C.money, 0.7); if (GAME.shake && H.shake > 0) GAME.shake(H.shake, 300); }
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
  // When it turns it heads for a door it can see down that way, one it didn't just come through: on THE LAYER's little
  // rooms (one door each) turning at random kept it in circles for its whole battery (Greg, 2026-12-06).
  const isDoor = (fl, x, y) => at(f, x, y) === '+' && fl.door !== x + ',' + y;
  const doorWay = (fl, i, j) => { for (let k = 1, x = fl.x, y = fl.y; k <= 8; k++) { x += i; y += j; if (!ok(x, y)) return false; if (isDoor(fl, x, y) || isDoor(fl, x + j, y + i) || isDoor(fl, x - j, y - i)) return true; } return false; };
  for (const fl of f.fleas) {
    if (--fl.t <= 0) { fl.dead = true; continue; }
    const watching = f.pats.some(p => !p.dead && Math.hypot(p.x - fl.x, (p.y - fl.y) * 2) <= it.sight && los(f, fl.x, fl.y, p.x, p.y)) || f.cams.some(c => !c.dead && Math.hypot(c.x - fl.x, (c.y - fl.y) * 2) <= it.sight && los(f, fl.x, fl.y, c.x, c.y));
    fl.watch = watching; if (watching) continue;
    for (let s = 0; s < it.speed; s++) {
      if (!ok(fl.x + fl.dx, fl.y + fl.dy) || Math.random() < 0.15) {
        const dirs = D4.filter(([i, j]) => ok(fl.x + i, fl.y + j)), fwd = dirs.filter(([i, j]) => !(i === -fl.dx && j === -fl.dy));
        const doors = dirs.filter(([i, j]) => doorWay(fl, i, j));
        const pick = doors.length ? doors : fwd.length ? fwd : dirs; if (!pick.length) break;
        [fl.dx, fl.dy] = pick[Math.floor(Math.random() * pick.length)];
      }
      fl.x += fl.dx; fl.y += fl.dy;
      if (at(f, fl.x, fl.y) === '+') { fl.door = fl.x + ',' + fl.y; fl.doorN = 9; }   // (through it: it won't head back for this one for 9 steps,
      else if (fl.doorN && --fl.doorN === 0) fl.door = null;                         // a room's look; then it can, for a room with one door)
      { const t = f.ptiles && f.ptiles.get(fl.x + ',' + fl.y); if (t && t.armed && lv(SNK_ITEMS.flea, 'disarm')) {   // (LVL 2 now: batch I4)
        t.armed = false; t.known = true; if (S.vis[fl.y][fl.x]) say('the FLEA trips a PRESSURE TILE. dead now.', C.accent); } }   // (B3: a FLEA disarms a tile it crosses, quietly)
    }
  }
  if (f.fleas.some(fl => fl.dead)) { f.fleas = f.fleas.filter(fl => !fl.dead); say('a FLEA\'s battery dies.', C.mid); }
}
// ---------- FLOOR SECURITY (Greg, 2026-11-24) ----------
function spotTiles(f) {   // (look(): within 3, or a FLARE)
  if (!f.ptiles) return;
  for (const [k, t] of f.ptiles) { if (t.known) continue; const [x, y] = k.split(',').map(Number); if (S.vis[y][x] && (flareAt(x, y) || Math.hypot(x - S.x, (y - S.y) * 2) <= 4)) { t.known = true; say('a PRESSURE TILE in the floor. don\'t step on it.', C.money); } }
}
function stepTile(f) {
  const t = !S.inDuct && f.ptiles && f.ptiles.get(S.x + ',' + S.y); if (!t || !t.armed) return;
  // GLITCH (Greg, 2026-11-26): the security system doesn't see you, tiles neither. It stays armed; you know where it is now
  if (pass('NPK')) { if (!t.glitched) say('GLITCH: a PRESSURE TILE. it doesn\'t feel a thing.', C.rare); t.glitched = true; t.known = true; return; }
  // SABOTEUR (Greg, 2026-12-04: a tile's in its list as a CAM is: step onto one you've found and you cut it, quietly)
  if (pass('NPE') && t.known) { t.armed = false; say('SABOTEUR: you step on the PRESSURE TILE and cut its wire. dead.', C.accent); return; }
  t.armed = false; t.known = true; pop(S.x, S.y);
  const d = bfs(f, S.x, S.y), p = f.pats.filter(p => !p.dead && !(p.ko > 0) && !(p.blind > 0) && !p.leave && d[p.y][p.x]).sort((a, b) => d[a.y][a.x] - d[b.y][b.x])[0];
  if (p) { p.chase = Math.max(10, d[p.y][p.x] + 4); p.lx = S.x; p.ly = S.y; }
  heatUp(f, 'click. a PRESSURE TILE.' + (p ? ' someone\'s coming.' : ''));
}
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
        if (i + 1 >= last) { b.crushT = performance.now(); if (S.vis[c[last][1]] && S.vis[c[last][1]][c[last][0]]) { S.crushN = (S.crushN || 0) + 1; burstAt(c[last][0], MAP_Y + c[last][1], [letter, letter, '#', '.', ','], C.leg, 0.5); pop(c[last][0], c[last][1]); } continue; }   // (onto the press: crushed. THE PRESS thumps: drawFrame)
        set(f, c[i + 1][0], c[i + 1][1], 'x'); (f.crates = f.crates || new Map()).set(c[i + 1][0] + ',' + c[i + 1][1], letter);
        (f.crateSlide = f.crateSlide || new Map()).set(c[i + 1][0] + ',' + c[i + 1][1], { x, y, t: performance.now() });   // (it slides over: drawFrame)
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
  b.crushT = performance.now(); K.flashT = performance.now();
  say('the PRESS shoves you off the belt.', C.money);
}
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
function wreck(f, a) {
  if (a.tile) { a.tile.armed = false; say('you pry up the PRESSURE TILE and cut its wire. dead.', C.accent); }
  else if (a.wscan) { f.wscans = f.wscans.filter(w => w !== a.wscan); say('you wreck the WALL SCANNER. for good.', C.accent); }
  else if (a.cam) { a.cam.dead = true; say('you wreck the CAM. for good.', C.accent); }
  else { f.arm = null; say('you wreck the SCANNER. for good.', C.accent); }
  tick(); look(); draw();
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
function callHover(f) {
  S.hover = HOVER_TURNS;
  for (const p of f.pats) if (!p.dead && !(p.ko > 0)) { p.chase = HOVER_TURNS + 6; p.lx = f.pad.x; p.ly = f.pad.y; }
  heatUp(f, 'you call the hover. it\'s loud. ' + HOVER_TURNS + ' turns: hold out.');
  tick(); look(); draw();
}
// Where halls meet or split: a hall cell with 3 or 4 ways on (a door counts), and not inside a 2 x 2 of floor (where two
// halls do still run side by side, every cell has 3 ways on: no mark there). draw() shows them as JUNC_GLYPH.
// THE COVER LINE (Greg, 2026-11-25): stepping into cover says so on the message line ("desks: half cover."), once (not every step along a
// row of desks). FULL: in a plant (`hide`, inCone: hidden unless right by you). HALF: next to low cover (`low`,
// losLow: it hides you only from a watcher on its far side). Both rules live in inCone / losLow; this only names them.
// the cover you're in: 'full' (on a plant, in a box...), 'half' (low cover next to you), or null. The same rules as
// coverNote below (your @'s brightness shows it: drawFrame)
function coverOf(f) {
  if (S.inDuct) return null;
  if (T[at(f, S.x, S.y)].hide) return 'full';
  for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const d = at(f, S.x + i, S.y + j); if ((i || j) && T[d] && T[d].low) return 'half'; }
  return null;
}
// A unit's look now (drawFrame), its state in its own cell (Greg, 2026-12-04: no marks outside it; on time, not turns:
// data/fx.js patrols). Out: x; asleep: z. Stunned: its letter swaps with a *. Chasing (it saw you this turn): a
// danger wash. Searching (going to where it last saw or heard something): its letter swaps with a ?, on the search
// color's wash. Blind: rare blue. TAGGED: a blue wash.
function unitLook(p, now) {
  const P = GAME.FX.look('patrols'), alt = Math.floor(now / P.swap) % 2 === 1, g0 = unitGlyph(p);
  if (p.dead) return { ch: 'x', col: C.dim, bg: null };
  if (p.ko > 0) return { ch: 'z', col: C.dim, bg: null };
  // a HONEYPOT waking (Greg, 2026-12-04: a jump scare): its L grows, turns into the M, and settles (data/fx.js honeypot)
  if (p.mimic && p.wakeT) { const H = GAME.FX.look('honeypot'), q = (now - p.wakeT) / H.ms; if (q < 1) return { ch: q < H.swap ? 'L' : 'M', col: C.danger, bg: rgba(C.danger, 0.3), sc: 1 + (H.scale - 1) * Math.sin(Math.PI * q) }; }
  const chasing = p.chase > 0 && p.sawT === S.turn, searching = p.chase > 0 && !chasing, turning = !chasing && !searching && turnsNext(p);
  const ch = p.stun ? (alt ? '*' : g0) : chasing && alt ? '!' : searching && alt ? '?' : turning && alt ? ARROW(...dirOf(-p.fx, -p.fy)) : g0;
  const col = p.blind > 0 ? C.rare : p.stun ? C.mid : searching && ch === '?' ? C[P.search] || P.search : turning && ch !== g0 ? C.money : C.danger;
  const bg = chasing ? rgba(C.danger, 0.25) : searching ? rgba(C[P.search] || P.search, 0.2) : p.tagged ? rgba(C.rare, 0.25) : null;
  return { ch, col, bg, chasing, searching, turning };
}
// the TURN WARNING (Greg, 2026-11-24): a patrol about to turn round at the end of its round, the turn before (it steps
// next turn: PAT_PACE, in the tick). In its cell: its letter swaps with an arrow the way it'll face.
const turnsNext = p => !p.dead && !(p.ko > 0) && !p.stun && !(p.blind > 0) && !p.chase && !(p.back && p.back.length > 1) && !p.loop && p.path && (p.i + p.d >= p.path.length || p.i + p.d < 0)
  && (S.alarm > 0 || S.have || (p.beat + 1) % PAT_PACE === 0);
// A CAM's look now, the same way (Greg, 2026-12-04: seen by a CAM, seen by a patrol: the same look, a danger wash and
// a !). Off (an EMP, a TERMINAL): glitching; back on: it decrypts back in (data/fx.js emp).
function camLook(f, c, now) {
  const E = GAME.FX.look('emp'), P = GAME.FX.look('patrols'), alt = Math.floor(now / P.swap) % 2 === 1;
  if (c.dead) return { ch: 'x', col: C.dim, bg: null };
  if (c.off > 0) return { ch: Math.floor(now / E.glitch) % 3 === 1 ? E.set[0] : CAM_GLYPH, col: C.dim, bg: null };
  if (c.backT && now - c.backT < E.decrypt) return { ch: GAME.FX.decrypt(CAM_GLYPH, (now - c.backT) / E.decrypt, c.x, now, true), col: C.mid, bg: null };
  if (f.friendly) return { ch: CAM_GLYPH, col: C.green, bg: null };
  if (c.seen) return { ch: alt ? '!' : CAM_GLYPH, col: C.danger, bg: rgba(C.danger, 0.25) };
  return { ch: CAM_GLYPH, col: C.danger, bg: null };
}
// your @'s look now (drawFrame): its chip color, brightness (0-1), glyph and heartbeat
function meLook(f, now, red = false) {
  const ST = GAME.FX.look('status'), hid = unseen() || (pass('NPI') && (S.still || 0) >= pass('NPI').wait), cov = coverOf(f);
  const chip = red ? C.danger : at(f, S.x, S.y) === 'X' && !S.inDuct ? C.money : S.inDuct ? C.rare : S.uniform > 0 ? C.money : C.accent;
  let lit = 1;
  if (cov === 'half') lit = Math.min(lit, ST.half);
  if (cov === 'full') lit = Math.min(lit, ST.full);
  if (hid) lit = Math.min(lit, ST.cloak + ST.pulse * GAME.FX.breathe(now));
  const me = S.uniform > 0 && !S.inDuct && !(S.uniform <= ST.flipTurns && Math.floor(now / ST.flip) % 2) ? 'P' : '@';
  return { chip, lit, me, cov, beat: S.int <= 1 && !red && GAME.FX.heartbeat(now) };
}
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
// THE ALERT METER (Greg, 2026-11-24): being seen doesn't hurt; it fills the meter, for the whole run. A CAM's good look
// or a patrol spotting you: +1. Full (S.heatMax): the alarm trips (trip) and the meter empties. It fades: -1 after
// HEAT_FADE turns unseen. A takedown by hand clears it; so does a TERMINAL's ALARM OFF. (INT goes only to contact: a
// patrol catching you, the SCANNER's beam, a clock running out.)
function heatUp(f, why) {
  S.alerts++; S.quiet = 0; S.heat = (S.heat || 0) + 1; K.flashT = performance.now();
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
  S.waves = (S.waves || 0) + 1; K.flashT = performance.now();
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
  if (fi === S.fi && !S.onRoof) { S.x = p.x; S.y = p.y; p.x = mx; p.y = my; }   // (on THE ROOF S.fi is still 0: F1 is another floor. Code review D3)
  else {
    there.pats = there.pats.filter(q => q !== p); here.pats.push(p);
    if (!p.guard && p.homeFi == null) p.homeFi = fi;
    toFloor(fi, false, { x: p.x, y: p.y }); p.x = mx; p.y = my;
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
function crowdStep(f) {
  if (!f.crowd || !f.crowd.length) return;
  for (const c of f.crowd) { if (Math.random() < 0.4) continue; const opts = D4.map(([i, j]) => [c.x + i, c.y + j]).filter(([x, y]) => at(f, x, y) === '.' && !f.crowdAt.has(x + ',' + y)); if (!opts.length) continue;
    const [x, y] = opts[Math.floor(Math.random() * opts.length)]; f.crowdAt.delete(c.x + ',' + c.y); c.x = x; c.y = y; f.crowdAt.add(x + ',' + y); }
}
// ---------- batch G: KNOCK, locks, boxes ----------
// KNOCK (batch G1): on a wall; the patrols and guards within its range (rows count double) go to look where it came
// from: (x, y), your cell, or the floor beside a wall LONG ARM knocked on. A turn.
// what you can KNOCK on (Greg, 2026-12-02: a wall, and anything solid: racks, a pillar, shelves, a desk...). Not glass,
// a door, or the roof's edge.
function knock(f, x, y) {
  const range = pass('NPP') ? pass('NPP').range : KNOCK_RANGE; let n = 0;
  for (const p of f.pats) if (!p.dead && !(p.ko > 0) && !p.sysop && !p.leave && Math.hypot(p.x - x, (p.y - y) * 2) <= range) { p.chase = 6; p.lx = x; p.ly = y; n++; }
  boom(x, y);
  say('KNOCK KNOCK. ' + (n ? n + (n > 1 ? ' come' : ' comes') + ' to look.' : 'nobody near to hear.'), C.money);
  tick(); look(); draw();
}
function pickLock(f, x, y) {
  for (let k = 0; k < pass('NPT').turns && !S.over; k++) tick();
  if (S.over) return draw();
  if (lockAt(f, x, y)) unlock(f, x, y); else { const c = captchaAt(f, x, y); if (c) { c.locked = false; (f.open = f.open || new Set()).add(x + ',' + y); } }
  say('LOCKPICK: click. it opens.', C.accent); look(); draw();
}
return { setRun: s => { S = s; }, shadowStep, reverseBelt, beamStun, wakeMimic, mimicStep, fleasStep, spotTiles,
  stepTile, patStep, doorBeside, beltsStep, shoveOff, spotted, tagUnit, unseen, dodged, sabotageTargets, wreck,
  callHover, coverOf, unitLook, turnsNext, camLook, meLook, coverNote, heatUp, trip, tripTurns, backup, secUnit,
  reinforce, knockedOut, spam, sockPuppet, walkHome, crowdStep, knock, pickLock };
};
