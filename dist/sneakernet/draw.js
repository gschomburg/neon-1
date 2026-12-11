// NeoN+1 sneakernet/draw.js: SNEAKERNET's drawing, in the game's cells: put / btn / the tray's boxes (and hits, what a
// tap can hit this frame), ECHO, the sound snapshot (snkSnap), and draw() / drawFrame(): the header and HUD, the board
// (the floor, its units, beams, ducts, effects), the message line, the tray, the stick, the end card. Split out of
// sneakernet.js (code review F6).
// SNK.makeDraw(K) (sneakernet/parts.js): made first of the parts (the rest draw with its put and btn). From K: GAME,
// C, GEN, LOOK, main's numbers and verbs, and its changing lets as K.x: g, L (at each function's top), SCREEN, SCR,
// clockOff, devReveal, timed, helpOpen, shakeT, flashT; the later parts' names at a call (K.late, K.POP, K.UIS,
// K.STICK_LOOKS, K.G, K.ui). Its own: hits and PULSE (K.hits; K.PULSE for drawScreen).
// Gives { put, putR, putSmall, btn, draw, floorWipe, burstAt, hits, PULSE, setRun }.
// Loads before sneakernet.js.
'use strict';
NEON_FILES.push(['sneakernet/draw.js', 'v16.98']);
var SNK = window.SNK = window.SNK || {};

SNK.makeDraw = (K) => {
const { GAME, C, F, SND, SNK_ITEMS, STATION_NAME, ARROW, DECRYPT_MS, GEAR_SLOTS, PAT_HALF, PAT_RANGE, SHAKE_CELLS, SHAKE_MS, STEP_MS, booms, wrap,
  atLv2, itemName, itemTip, kitName, knockable, lv, pass, newSeed, newRun, act, actLabel, actions, camLook, canClimb, coverOf, doAction, drawScreen, drill,
  grapple, grappleCells, knock, look, meLook, openKit, openStation, say, tagUnit, takePayload, tick, trip, unitLook, useGear, wreck } = K;
const { D4, MAP_Y, MH, MW, SW, T, at, box, cover, doorOpen, inCone, inb, litAt, phoneAt, phoneRooms, wreckAt, wscanBeam } = K.GEN;
const { ARM_GLYPH, CAM_GLYPH, GLYPH, HALL_GLYPH, JUNC_GLYPH, TCOL, WALLISH, armBeam, armCells, beltGlyph, crateLetter, lockAt, machineGlyph, pipeGlyph, rgba, unitGlyph, wallGlyph, wsHead } = K.LOOK;
const { boxDraw, coDraw, devSync, dirOf, glimpseDraw, isLine, stickDead, toggleHelp, tutLocked, tutPulseRects } = K.late;
let S = null;   // (the run: setRun)
let hits = [];   // (what a tap can hit, this frame: drawFrame starts it, put / btn / the box add to it)
// WHAT DIALUP POINTS AT, as drawn this frame (training.js tutPulseRects; THE DRUM's tour): put() draws what falls in one
// scaled round its middle. drawScreen (K.PULSE) and drawFrame set it, and empty it once the map is drawn.
let PULSE = [];
function put(x, y, s, col = C.text, bold = false, bg = null) {
  const g = K.g, L = K.L;
  g.font = GAME.font ? GAME.font(bold) : `${bold ? 800 : 400} ${L.fs}px "JetBrains Mono", Consolas, monospace`;   // (hosted: the game's font, the palette's)
  [...s].forEach((c, i) => {
    const px = L.ox + (x + i) * L.cw, py = L.oy + y * L.ch;
    if (bg) { g.fillStyle = bg; g.fillRect(px, py, L.cw + 0.5, L.ch + 0.5); }
    if (c === ' ') return;
    g.fillStyle = col;
    // (in what DIALUP points at, PULSE: drawn scaled round the target's middle, so the whole thing grows together)
    const cx = Math.round(x + i), cy = Math.round(y), r = PULSE.length ? PULSE.find(r => cx >= r.x && cx < r.x + r.w && cy >= r.y && cy < r.y + r.h) : null;
    if (!r) return g.fillText(c, px + L.cw / 2, py + L.ch / 2 + L.fs * 0.06);
    const mx = L.ox + (r.x + r.w / 2) * L.cw, my = L.oy + (r.y + r.h / 2) * L.ch;
    g.save(); g.translate(mx, my); g.scale(r.s, r.s); g.fillText(c, px + L.cw / 2 - mx, py + L.ch / 2 + L.fs * 0.06 - my); g.restore();
  });
}
const putR = (y, s, col, bold) => put(SW - [...s].length, y, s, col, bold);
// a new floor (stairs, a chute, the roof, a GRAPPLE, a swap): THE LINE WIPE off the last one, as in and out of a sneak
// (Greg, 2026-12-04; the host's: engine/snk_host.js wipe). Called before the new floor paints, so the old one's on screen.
const floorWipe = () => { if (GAME.wipe) GAME.wipe(); };
// the game's falling bits off a cell (host.burst: engine/snk_host.js); nothing without a host
const burstAt = (x, y, chars, col, power) => { if (GAME.burst) GAME.burst(K.L.ox + (x + 0.5) * K.L.cw, K.L.oy + (y + 0.5) * K.L.ch, chars, col, power); };
// a mark smaller than a cell, see-through (alpha 0-1), at a cell's middle (x, y fractional): the z's off a sleeper
function putSmall(x, y, ch, col, sc, a) {
  const g = K.g, L = K.L;
  if (a <= 0) return;
  g.save(); g.globalAlpha = Math.min(1, a); g.fillStyle = col; g.font = GAME.font ? GAME.font(false) : `400 ${L.fs}px "JetBrains Mono", Consolas, monospace`;
  g.translate(L.ox + x * L.cw + L.cw / 2, L.oy + y * L.ch + L.ch / 2 + L.fs * 0.06); g.scale(sc, sc); g.fillText(ch, 0, 0); g.restore();
}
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
// ECHO (NPM; Greg, 2026-11-26): what an unseen cell shows as. The run's seed, repeated along the rows (a step on each
// row down), in upper and lower case; each turn about 1 in 4 of them scrambles to a digit. In a duct too.
// (the game's SCRAMBLE effect, engine/fx.js; its settings, data/fx.js scramble, are on the neon editor's FX tab)
const echoGlyph = (x, y) => GAME.FX.scramble(S.seed, x, y, S.turn);
// ECHO, drawn: its letters change as the game's ECHO SCAN front passes down the floor (engine/fx.js scan; Greg,
// 2026-11-26: a sweep every ~2s, as NEON's glitches), glitching and brighter close to it
function echoPut(f, x, y, c, now) {
  const s = GAME.FX.scan(now, x, y, MH), E = GAME.FX.look('echoscan');
  put(x, MAP_Y + y, s.glitch || GAME.FX.scramble(S.seed, x, y, S.turn * 131 + s.n), s.near ? mixHex(echoCol(f, x, y, c), C[E.col] || E.col, s.near * 0.7) : echoCol(f, x, y, c));
}
// its color: walls, doors and halls brighter (the outlines), the rooms' floors fainter. Tinted toward the accent
// (Greg, 2026-11-26: a T, a J or a dim G in a wall read as a real thing); the sweep is echoPut's FX.scan, above.
const echoCol = (f, x, y, c) => { const E = GAME.FX.look('scramble'); return rgba(mixHex(C.mid, C.accent, E.mix), WALLISH.includes(c) || f.halls.has(x + ',' + y) ? E.strong : E.faint); };

// LOADING (was LOADING K.SCREEN; batch H3): a new floor (or the roof) wipes in whole for a moment, then out; S.vis is all of it,
// up to the wipe's edge, for the draw only (drawFrame)
// what sneakernet/sound.js watches (its watch() says what each is): the run, boiled down to numbers and flags
function snkSnap() {
  const f = F(), sts = f.stations ? [...f.stations.values()] : [], box = S.popup && !isLine(S.popup) ? S.popup.title : K.helpOpen ? 'HELP' : null;
  return { seed: S.seed + ':' + (S.runN || 0) + ':' + (S.caughtN || 0), fi: S.fi, roof: !!S.onRoof, x: S.x, y: S.y, duct: !!S.inDuct, alerts: S.alerts || 0, heat: S.heat || 0, trip: f.trip || 0,
    int: S.int, payN: S.payN || 0, loot: (S.loot || []).length, chips: (S.passives || []).length, ko: f.pats.filter(p => p.dead || p.ko > 0).length, mimics: f.pats.filter(p => p.mimic).length,
    drill: S.drillFx ? S.drillFx.t : 0, drillN: S.drillFx ? S.drillFx.cells.length : 0, emp: S.empFx ? S.empFx.t : 0, grapple: S.grappleFx ? S.grappleFx.t : 0, dart: S.dartFx ? S.dartFx.t : 0,
    pops: S.popN || 0, crush: S.crushN || 0, captchas: f.captcha ? [...f.captcha.values()].filter(c => !c.locked).length : 0, cover: coverOf(f),
    uniFlip: S.uniform > 0 && S.uniform <= GAME.FX.look('status').flipTurns,
    gear: S.gear.reduce((n, g) => n + g.n, 0), doors: f.open ? f.open.size : 0, used: sts.filter(s => s.used).length,
    over: S.over ? S.over.head : null, win: !!(S.over && S.over.win), out: !!(S.over && S.over.out),
    line: S.popup && isLine(S.popup) ? S.popup.line : null, box, focus: box ? K.POP.focus : null };
}
function draw() {
  if (K.SCREEN && K.SCR) { if (GAME.canvas && !SNK.painting) return; return drawScreen(); }   // (THE DRUM, THE LOADOUT)
  if (!S) return;
  if (GAME.canvas && !SNK.painting) return;   // (hosted: it draws when the game paints its frame, SNK.paint)
  SND.watch(snkSnap());   // (a sound for what changed since the last frame: sneakernet/sound.js)
  const now = performance.now(), fk = S.fi + (S.onRoof ? 'r' : '');
  if (S.floorKey !== fk) { S.floorKey = fk; S.loadT = now; }
  const it = pass('NPW'), k = it && !S.inDuct && S.vis ? (now - (S.loadT || 0)) / it.ms : 1;
  if (k >= 1) return drawFrame();
  const keep = S.vis;   // (the game's SWEEP effect, engine/fx.js: in from the left, a hold, out from the left)
  S.vis = keep.map((row, y) => row.map((v, x) => v || GAME.FX.sweepOn(k, x, MW)));
  S.loadNear = x => GAME.FX.sweepNear(k, x, MW); S.loadKeep = keep;   // (its edge churns the floor you haven't seen: drawFrame)
  try { drawFrame(); } finally { S.vis = keep; S.loadNear = null; S.loadKeep = null; }
  requestAnimationFrame(draw);
}
function drawFrame() {
  const g = K.g, L = K.L;
  devSync();
  const now = performance.now();
  const lastHits = hits; hits = [];
  PULSE = S.tut ? tutPulseRects(F(), lastHits, now) : [];   // (what DIALUP points at: put() draws it pulsing)
  g.fillStyle = C.bg; g.fillRect(0, 0, innerWidth, innerHeight);
  // (DENY: the whole screen shakes side to side, dying away over SHAKE_MS)
  const shk = now - K.shakeT < SHAKE_MS && !(GAME.reduced && GAME.reduced()) ? Math.sin((now - K.shakeT) / 22) * (1 - (now - K.shakeT) / SHAKE_MS) * L.cw * SHAKE_CELLS : 0;   // (the same as the game's 'no' shake, engine/render.js: change both together)
  g.save(); g.translate(shk, 0);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  const f = F();
  // header and HUD (rows 0-4)
  put(0, 0, 'NeoN+1', C.accent, true); if (GAME.menu) hits.push({ x: 0, y: 0, w: 6, h: 1, id: 'menu', fn: () => GAME.menu() });   // (in the game: its menu, as in a run: engine/snk_host.js snkPauseLines)
  if (!SNK.job) btn(SW - 7, 0, '[ NEW ]', 'new', () => newRun(newSeed()));   // (a quest's job: this run, no other) if (!['swipe', 'stick'].includes(K.UIS[ui].key)) btn(SW - 11, 0, '[?]', 'help', toggleHelp);   // (SWIPE, the sticks: down in the tray)
  // THE ALARM (Greg, 2026-12-04: the palette's danger color): the rules go danger, breathing; the clock blinks
  const A = GAME.FX.look('alarm'), alarmOn = !K.clockOff && (S.have || f.trip > 0), alarmBlink = alarmOn && Math.floor(now / A.blink) % 2 === 1;
  const arule = y => alarmOn ? put(0, y, '- '.repeat(18).trimEnd(), rgba(C.danger, A.pulse + (1 - A.pulse) * GAME.FX.breathe(now, A.blink * 4))) : rule(y);
  arule(1);
  put(0, 2, S.onRoof ? 'RF   ' : `F${S.fi + 1}/${S.floors.length} `, C.text); const nk = Math.min(1, (now - S.floorT) / DECRYPT_MS);   // (the game's DECRYPT, engine/fx.js: the name comes clear)
  put(5, 2, nk < 1 ? GAME.FX.decrypt(f.name, nk, S.fi, now, true) : f.name, C.bright, true);
  // INT lost: the #s it took fall off, as the game's INT bar's do (host.burst), and the screen jumps a little
  if (S.intShown == null) S.intShown = S.int;
  if (S.int < S.intShown) { for (let i = Math.max(0, S.int); i < S.intShown && i < S.intMax; i++) burstAt(SW - 5 + i, 2, ['#', '+', '=', '.', "'"], C.danger); if (GAME.shake) GAME.shake(0.35, 220); }
  S.intShown = S.int;
  put(SW - 9, 2, 'INT ', C.mid); put(SW - 5, 2, '#'.repeat(Math.max(0, S.int)) + '-'.repeat(Math.max(0, S.intMax - Math.max(0, S.int))), S.int <= 1 ? C.danger : C.accent);
  btn(0, 3, kitName(), 'kit', openKit, C.accent);   // (tap: YOUR KIT, your passives and gear)
  // the ALERT meter (heatUp): a box a step, filled as you're seen
  const alertX = Math.max(8, kitName().length + 1);   // (after the kit's name: CUSTOM's run to 9, INSPECTOR)
  put(alertX, 3, 'ALERT', C.mid); put(alertX + 6, 3, '■'.repeat(S.heat) + '□'.repeat(S.heatMax - S.heat), S.heat ? C.danger : C.dim);
  if (S.have || S.envelope) put(alertX + 7 + S.heatMax, 3, S.envelope ? '▬' : '$', C.money);   // (the payload's in your pack; THE BBS: the credstick you're bringing in, ▬: S.envelope, its old name)
  if (S.have) { const s = (S.waves && !S.training ? 'BACKUP IN ' : 'OUT IN ') + String(S.alarm).padStart(2, '0'); put(SW - s.length, 3, s, K.clockOff ? C.mid : alarmBlink ? C.bg : C.danger, false, alarmBlink ? C.danger : null); }   // (batch D: after the first patrol, the next one's count)
  else if (f.trip > 0) { const s = `BACKUP IN ${String(f.trip).padStart(2, '0')}`; put(SW - s.length, 3, s, K.clockOff ? C.mid : alarmBlink ? C.bg : C.danger, false, alarmBlink ? C.danger : null); }
  else if (K.timed && f.clock != null) putR(3, f.clock > 0 ? `FLOOR CLOCK ${String(f.clock).padStart(3, '0')}` : 'FLOOR CLOCK OUT', K.clockOff ? C.mid : f.clock > 0 ? C.money : C.danger);
  else putR(3, K.clockOff ? 'PAUSED' : `TURN ${String(S.turn).padStart(3, '0')}`, C.mid);
  arule(4);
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
    if (pass('NPG') && S.vis[inf.y][inf.x] && knockable(at(f, inf.x, inf.y)) && !S.inDuct && !S.over && !S.training) { const n = D4.map(([i, j]) => [inf.x + i, inf.y + j]).find(([x, y]) => T[at(f, x, y)].walk && S.vis[y][x]); if (n) btn(SW - 10, 5, '[ KNOCK  ]', 'knock', () => { S.info = null; knock(f, n[0], n[1]); }, C.money); }
    // LONG ARM: a LOOT CACHE, a machine or the payload you can see (through a friendly CAM too), from anywhere: GRAB
    // it, HACK it, USE it (Greg, 2026-12-04: machines too; REMOTE still has the reach: any seen TERMINAL, out of sight).
    // Not the TELEPORTER or the COFFEE: those take you standing there.
    if (pass('NPG') && S.vis[inf.y][inf.x] && !S.inDuct && !S.over) {
      if (st && !st.used && st.kind === 'L') btn(SW - 10, 5, '[  GRAB  ]', 'grab', () => { S.info = null; openStation(f, k, st); }, C.money);
      else if (st && !st.used && STATION_NAME[st.kind] && st.kind !== 'O' && st.kind !== 'C' && !(st.kind === 'T' && pass('NPD'))) btn(SW - 10, 5, st.kind === 'T' ? '[  HACK  ]' : '[  USE   ]', st.kind === 'T' ? 'hack' : 'reach', () => { S.info = null; openStation(f, k, st); }, C.accent);
      else if (f.payload && f.payload.x === inf.x && f.payload.y === inf.y) btn(SW - 10, 5, '[  GRAB  ]', 'grab', () => { S.info = null; takePayload(f); tick(); look(); draw(); }, C.money);
    } }
  else put(0, 5, 'tap anything for its info. [?]: help', C.dim);   // (the legend and the controls' how-to: the [?] popup)
  const mt = Math.min(S.msg.length, Math.floor((now - S.msgT) / 18)), red = now - K.flashT < 300;
  put(0, 6, ' '.repeat(SW), C.bg, false, red ? C.danger : S.msgCol === C.danger ? C.danger : C.seen);
  put(0, 6, ('> ' + S.msg).slice(0, Math.min(SW, mt + 2)), red || S.msgCol === C.danger ? C.bg : S.msgCol);
  // the floor (rows 8-30)
  const camCells = new Set(), armSet = new Set(armCells(f).map(([x, y]) => x + ',' + y)), wsSet = new Map((f.wscans || []).flatMap(w => wscanBeam(f, w).map(([x, y]) => [x + ',' + y, w])));
  // (a CAM's cone drawn swinging over from where it was, data/fx.js moves cam: only the look; what it sees is c.a)
  const camA = c => { const q = c.a0 != null ? (now - c.aT) / GAME.FX.look('moves').cam : 1; return q >= 1 ? c.a : c.a0 + (c.a - c.a0) * q * q * (3 - 2 * q); };
  for (const c of f.cams) if (!c.dead && !(c.off > 0)) { const a = camA(c); for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) if (S.vis[y][x] && inCone(f, c.x, c.y, a, Math.PI / 6, 14, x, y)) camCells.add(x + ',' + y); }
  const patCells = new Set();
  for (const p of f.pats) if (!p.dead && !p.stun && !(p.ko > 0) && !(p.blind > 0) && !p.mimic && S.vis[p.y][p.x]) for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) if (S.vis[y][x] && inCone(f, p.x, p.y, Math.atan2(p.fy, p.fx), PAT_HALF, PAT_RANGE, x, y)) patCells.add(x + ',' + y);
  const trail = new Set(S.have ? f.trail.slice(0, f.trailIn == null ? f.trail.length : f.trailIn).map(([x, y]) => x + ',' + y) : []);
  const crateSlides = [];
  const grapSet = S.aim === 'GRAPPLE' ? new Set(grappleCells(f).map(g => g.x + ',' + g.y)) : null;   // (where GRAPPLE can take you: lit)
  if (f.crateSlide) { const ms = GAME.FX.look('moves').crate; for (const [k, cs] of f.crateSlide) if (now - cs.t >= ms) f.crateSlide.delete(k); }   // (done ones go, seen or not: one left over kept the floor repainting)
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
    const c = at(f, x, y), vis = S.vis[y][x], seen = f.seen[y][x];
    if (c !== ' ' && !vis && !seen && pass('NPM')) {   // (ECHO: the shape, not the thing. walls, doors, halls brighter; the rooms' floors fainter)
      echoPut(f, x, y, c, now); continue; }
    if (c === ' ' || (!vis && !seen)) continue;
    const k0 = x + ',' + y;
    let ch = c === '+' && doorOpen(f, x, y) ? '/' : c === '#' ? wallGlyph(f, x, y) : c === 'm' ? machineGlyph(f, x, y) : c === 'b' ? beltGlyph(f, x, y) : c === 'x' ? crateLetter(f, x, y) : c === '.' && f.halls.has(k0) ? (f.junc && f.junc.has(k0) ? JUNC_GLYPH : HALL_GLYPH) : GLYPH[c] || c;
    if (c === 'X') ch = '┼';   // (a CARDBOARD BOX: its taped top, on a cardboard chip, below)
    let col = T[c].station && f.stations && f.stations.get(x + ',' + y) && f.stations.get(x + ',' + y).used ? C.dim : c === 'b' && ch === 'X' ? C.danger : c === 'x' || c === 'X' || c === 'E' ? C.bg : C[TCOL[c]] || C.text, bg = c === 'x' && vis ? C.leg : c === 'X' ? (vis ? C.money : rgba(C.money, 0.35)) : c === 'E' ? C.green : null;   // (YOUR DOOR: dark on a green chip, as the fire exit reads, out of sight too: it's your way out, Greg 2026-12-04)   // (the press: red. a crate: a chip, its letter on the crate color)
    if (c === '+' && vis && lockAt(f, x, y)) col = C.danger;   // (a locked door: batch G3)
    if (!vis) { col = c === '.' ? C.seen : c === 'E' ? C.bg : C.dim;
      if (c === 'T' && pass('NPD') && f.stations.get(k0) && !f.stations.get(k0).used) col = C[TCOL.T]; }   // (REMOTE: a terminal you can still hack stays lit, out of sight too: Greg, 2026-11-24)
    else {
      const k = x + ',' + y;
      // a chip tile (YOUR DOOR, a crate, a BOX: its glyph dark on its chip) keeps its chip under a view, tinted with it.
      // The wash in its place left the glyph dark on dark: YOUR DOOR went as SECURITY came in by it (Greg, 2026-12-06).
      const chip0 = 'xXE'.includes(c) && bg && bg[0] === '#' ? bg : null; let seen0 = null;
      if (litAt(f, x, y) && !f.litAll && c !== 'x') bg = rgba(C.money, 0.05);   // (lit: a faint warm wash)
      if (patCells.has(k)) { bg = S.uniform > 0 ? rgba(C.money, 0.08) : rgba(C.leg, 0.13); seen0 = S.uniform > 0 ? C.money : C.leg; }   // (a patrol's view: orange, fainter than a CAM's)
      if (camCells.has(k) && c !== 'x') { bg = rgba(f.friendly ? C.green : C.danger, 0.2); seen0 = f.friendly ? C.green : C.danger; }   // (FRIENDLY CAMS: their view, green)
      if (chip0) bg = seen0 ? mixHex(chip0, seen0, 0.4) : chip0;
      if (armSet.has(k)) { ch = armBeam(f); col = f.friendlyBeams ? C.green : C.danger; }
      else if (wsSet.has(k)) { const w = wsSet.get(k), other = (f.wscans || []).some(o => o !== w && wscanBeam(f, o).some(([a, b]) => a + ',' + b === k)); ch = other ? '╋' : w.bx ? '━' : '┃'; col = f.friendlyBeams ? C.green : C.danger; }   // (two beams cross: ╋)   // (the wall SCANNER's beam)
      if (trail.has(k) && c === '.') { ch = '•'; col = C.rep; }
    }
    if (grapSet && grapSet.has(k0)) { bg = rgba(C.accent, 0.3 + 0.15 * GAME.FX.breathe(now)); if (c === '.') col = C.accent; }   // (GRAPPLE: a cell you can zip to)
    // USED AND UNUSED, one look for every station (Greg, 2026-12-04; data/fx.js stations): unused, its own color,
    // breathing a little; used, it fades to dim (usedT: when it was first drawn used)
    { const sto = T[c].station && f.stations && f.stations.get(k0), M = GAME.FX.look('stations');
      if (sto && sto.used) { if (!sto.usedT) sto.usedT = now; const q = (now - sto.usedT) / M.fade; if (q < 1 && vis) col = mixHex(C[TCOL[c]] || C.text, C.dim, q); }
      else if (sto && vis && M.glow > 0 && col && col[0] === '#') col = mixHex(col, C.bg, M.glow * GAME.FX.breathe(now)); }
    // a CAPTCHA DOOR, shut and locked: a ? (a PRESSURE TILE you've spotted: ¤, dim once it's gone off)
    if (c === '+' && tutLocked(f, x, y)) col = vis ? C.danger : C.dim;   // (a training lock: red till its task is done)
    if (c === '+' && !doorOpen(f, x, y) && f.captcha && f.captcha.get(k0) && f.captcha.get(k0).locked) { ch = '?'; col = vis ? C.money : C.dim;
      const M = GAME.FX.look('stations'); if (vis && GAME.FX.hash(x, y, Math.floor(now / 120)) < M.captcha) { const gs = GAME.FX.look('echoscan').set; ch = gs[Math.floor(GAME.FX.hash(x, y, Math.floor(now / 60)) * gs.length)]; } }   // (it glitches now and then)
    { const cp = c === '+' && f.captcha && f.captcha.get(k0), M = GAME.FX.look('stations');   // (solved: the ? decrypts into the open door)
      if (cp && !cp.locked && doorOpen(f, x, y)) { if (!cp.openT) cp.openT = now; const q = (now - cp.openT) / M.decrypt; if (q < 1 && vis) { ch = GAME.FX.decrypt(ch, q, x + y, now, true); col = C.money; } } }
    { const pt = f.ptiles && f.ptiles.get(k0); if (pt && pt.known) { ch = '¤'; col = pt.armed && vis ? C.danger : C.dim; } }
    // LOADING's edge (the game's SWEEP, engine/fx.js sweepNear): the floor you haven't seen churns as it comes in and
    // as it goes (Greg, 2026-11-26: churn, land on the real thing, fall back to what was there)
    if (S.loadNear && !seen && !S.loadKeep[y][x]) { const nn = S.loadNear(x), SW0 = GAME.FX.look('sweep');
      if (nn > 0 && GAME.FX.hash(x, y, Math.floor(now / 50)) < 0.35 + 0.65 * nn) { ch = SW0.set[Math.floor(GAME.FX.hash(x, y, Math.floor(now / 50) + 7) * SW0.set.length)]; col = C[SW0.col] || SW0.col; } }
    // (a crate moving along its belt: the belt here, the crate drawn sliding over after the floor: crateSlides)
    if (c === 'x' && f.crateSlide && f.crateSlide.has(k0) && vis) { const cs = f.crateSlide.get(k0), q = (now - cs.t) / GAME.FX.look('moves').crate;
      if (q < 1) { crateSlides.push({ x0: cs.x, y0: cs.y, x, y, q, ch, col, bg }); ch = beltGlyph(f, x, y); col = C[TCOL.b] || C.text; bg = null; } }
    put(x, MAP_Y + y, ch, col, false, bg);   // (the map's marks are plain: Greg, 2026-11-24)
  }
  // the ducts: a known one is a tint on the floor; down in one, the world above dims and the ducts show as pipes
  if (S.inDuct) { g.fillStyle = rgba(C.bg, 0.6); g.fillRect(L.ox, L.oy + MAP_Y * L.ch, SW * L.cw, MH * L.ch); }
  // (ECHO in a duct: over the dimming, or it'd all but vanish; the pipes go on top)
  if (S.inDuct && pass('NPM')) for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) { const c = at(f, x, y); if (c !== ' ' && !S.vis[y][x] && !f.seen[y][x]) echoPut(f, x, y, c, now); }
  // (each cell once: where two ducts cross, the tint doesn't double up and look like one over the other; Greg)
  const ductCells = new Map(); for (const d of f.ducts) if (d.known || K.devReveal) for (const [x, y] of d.cells) ductCells.set(x + ',' + y, [x, y]);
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
  if (f.holo) { const M = GAME.FX.look('marks'), fl = GAME.FX.hash(f.holo.x, f.holo.y, Math.floor(now / 70)) < (f.holo.t <= M.holoEnd ? 0.45 : 0.12);   // (HOLO: it flickers, more as it runs down)
    piece(f.holo.x, f.holo.y, '@', rgba(C.rep, fl ? M.holo : 0.8)); }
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
  for (const c of f.cams) if (S.vis[c.y][c.x]) { const k = camLook(f, c, now); piece(c.x, c.y, k.ch, k.col, k.bg); }
  // a knocked-out one you saw stays a z where you last saw it, out of sight too, till you see that spot again: then
  // it's there or it isn't (Greg, 2026-11-25). p.zAt: where you saw it out. See it up and walking, and the z goes
  // (Greg, 2026-12-06).
  for (const p of f.pats) {
    if (p.dead) { p.zAt = null; continue; }
    if (S.vis[p.y][p.x]) p.zAt = p.ko > 0 ? [p.x, p.y] : null;
    else if (p.zAt && S.vis[p.zAt[1]][p.zAt[0]]) p.zAt = null;
    if (p.zAt && !S.vis[p.zAt[1]][p.zAt[0]]) piece(p.zAt[0], p.zAt[1], 'z', C.dim);
  }
  // a noise (a NOISE, a DRILL, a CHARGE: where the HEAVY and the WATCHDOG go), for a turn: its cell swaps with a mark
  if (f.noise && S.turn - f.noise.t <= 1 && (S.vis[f.noise.y][f.noise.x] || f.seen[f.noise.y][f.noise.x])) { const M = GAME.FX.look('marks'), i = Math.floor(now / M.swap) % (M.noise.length + 1);
    if (i < M.noise.length) piece(f.noise.x, f.noise.y, M.noise[i], C.money); }
  // patrols P, guards G: a z knocked out (Greg, 2026-11-25: a dim P read as awake), mid stunned (LOCKDOWN too), rare blind
  for (const p of f.pats) if (S.vis[p.y][p.x]) { const u = unitLook(p, now); if (u.sc) { piece(p.x, p.y, ' ', C.bg, u.bg); putSmall(p.x, MAP_Y + p.y, u.ch, u.col, u.sc, 1); } else piece(p.x, p.y, u.ch, u.col, u.bg); }
  // crates sliding along their belts (data/fx.js moves crate)
  for (const s of crateSlides) { const e = 1 - (1 - s.q) * (1 - s.q); put(s.x0 + (s.x - s.x0) * e, MAP_Y + s.y0 + (s.y - s.y0) * e, s.ch, s.col, false, s.bg); }
  // THE PRESS thumping as it crushes a crate (data/fx.js moves press)
  for (const b of f.belts || []) { const M = GAME.FX.look('moves'), q = b.crushT ? (now - b.crushT) / M.press : 1, [px, py] = b.cells[b.cells.length - 1];
    if (q < 1 && S.vis[py][px]) { piece(px, py, ' ', C.bg); putSmall(px, MAP_Y + py, beltGlyph(f, px, py), C.danger, 1 + (M.pressScale - 1) * Math.sin(Math.PI * q), 1); } }
  // a DART's streak, you to its PATROL (data/fx.js moves dart): a short line flying along
  if (S.dartFx) { const d = S.dartFx, q = (now - d.t) / GAME.FX.look('moves').dart;
    if (q >= 1 || d.fi !== S.fi) S.dartFx = null;
    else { const pxs = c => L.ox + (c + 0.5) * L.cw, pys = c => L.oy + (MAP_Y + c + 0.5) * L.ch, a = Math.max(0, q - 0.35), b0 = q;
      g.save(); g.strokeStyle = C.accent; g.lineWidth = Math.max(1, L.cw * 0.1); g.lineCap = 'round'; g.beginPath();
      g.moveTo(pxs(d.x0 + (d.x1 - d.x0) * a), pys(d.y0 + (d.y1 - d.y0) * a)); g.lineTo(pxs(d.x0 + (d.x1 - d.x0) * b0), pys(d.y0 + (d.y1 - d.y0) * b0)); g.stroke(); g.restore(); } }
  // the TURN WARNING (Greg, 2026-11-24): a ? over a patrol the turn before it turns round at the end of its round
  // (the TURN WARNING and a CAM's having seen you: in their own cell now, unitLook / camLook. Greg, 2026-12-04)
  // the @ slides a step over (STEP_MS) instead of popping. It's a chip: the bg color on its own color (accent; in a duct
  // the rare blue, in a UNIFORM gold, hit: red), so it reads in every palette, light ones too.
  // (a slide of its own: a GRAPPLE's zip waits for the line (t ahead), takes its ms and eases in and out)
  const sk = S.slide ? Math.max(0, Math.min(1, (now - S.slide.t) / (S.slide.ms || STEP_MS))) : 1, se = S.slide && S.slide.ease === 'inout' ? sk * sk * (3 - 2 * sk) : 1 - (1 - sk) * (1 - sk);
  // the GRAPPLE's line: one stroke from you to where it caught, shooting out, then taken in behind you as you zip
  if (S.grappleFx) { const Gf = S.grappleFx, G = GAME.FX.look('grapple'), k = (now - Gf.t) / G.shoot;
    if (Gf.fi !== S.fi || now - Gf.t > G.shoot + G.zip + 30) S.grappleFx = null;
    else { const e = Math.min(1, k), eo = 1 - (1 - e) * (1 - e), tx = Gf.x0 + (Gf.x1 - Gf.x0) * eo, ty = Gf.y0 + (Gf.y1 - Gf.y0) * eo;
      const fx = sk > 0 && S.slide ? S.slide.x + (S.x - S.slide.x) * se : Gf.x0, fy = sk > 0 && S.slide ? S.slide.y + (S.y - S.slide.y) * se : Gf.y0;
      const px = c => L.ox + (c + 0.5) * L.cw, py = c => L.oy + (MAP_Y + c + 0.5) * L.ch;
      g.save(); g.strokeStyle = C[G.col] || G.col; g.lineWidth = Math.max(1, L.cw * G.width); g.lineCap = 'round';
      g.beginPath(); g.moveTo(px(fx), py(fy)); g.lineTo(px(tx), py(ty)); g.stroke(); g.restore();
      if (k < 1) put(tx, MAP_Y + ty, '+', C[G.col] || G.col); } }
  const ax = sk < 1 ? S.slide.x + (S.x - S.slide.x) * se : S.x, ay = sk < 1 ? S.slide.y + (S.y - S.slide.y) * se : S.y;
  // YOUR @'S STATUSES (Greg, 2026-12-04): each on a channel of its own, so any of them can be on at once (data/fx.js
  // status). The chip's color: hit red, in a box gold, in a duct blue, in a UNIFORM gold, else accent. Its brightness:
  // cover (full, half), unseen (a CLOAK, a FADE, STILL in the dark: dim, pulsing). The glyph: a P in a UNIFORM,
  // flipping with the @ as it runs out. Its size: at 1 INT, the HUD's HEARTBEAT.
  const ST = GAME.FX.look('status'), { chip, lit, me, beat } = meLook(f, now, red);
  const ink = lit >= 1 ? (beat ? C.bright : C.bg) : rgba(chip, Math.min(1, lit + 0.4)), bg = lit >= 1 ? chip : rgba(chip, lit * 0.45);
  if (!beat) put(ax, MAP_Y + ay, me, ink, false, bg);
  else { put(ax, MAP_Y + ay, ' ', C.bg, false, bg); putSmall(ax, MAP_Y + ay, me, lit >= 1 ? ink : chip, ST.beat, 1); }
  // OUT COLD: little z's drifting up off a sleeper you can see (the game's ZZZ, engine/fx.js zzz; Greg, 2026-11-25)
  f.pats.forEach((p, i) => { if (!p.dead && p.ko > 0 && S.vis[p.y][p.x]) GAME.FX.zzz(now, i + 1, (dx, dy, ch, ink, sc, a) => putSmall(p.x + dx, MAP_Y + p.y + dy, ch, ink, sc, a), n => C[n] || n); });
  // the DRILL at work (the game's DRILL, engine/fx.js drill): the beam out along the cut, then it blows out
  if (S.drillFx && (S.drillFx.fi !== S.fi || !GAME.FX.drill(now - S.drillFx.t, S.drillFx.cells.length, S.drillFx.across,
    (i, dx, dy, ch, ink) => { const c = S.drillFx.cells[i]; if (dx || dy) put(c.x + dx, MAP_Y + c.y + dy, ch, ink); else piece(c.x, c.y, ch, ink); },
    i => { const c = S.drillFx.cells[i]; if (c.was && (S.vis[c.y][c.x] || f.seen[c.y][c.x])) piece(c.x, c.y, c.was, C[TCOL['#']] || C.text); }, n => C[n] || n))) S.drillFx = null;
  for (const b of booms) GAME.FX.boom(now - b.t, (dx, dy, ch, col) => put(b.x + dx, MAP_Y + b.y + dy, ch, col), n => C[n] || n, b.B);   // (b.B: a look of its own, a trap's pop)
  if (S.empFx && (S.empFx.fi !== S.fi || !GAME.FX.ring(now - S.empFx.t, S.empFx.r, (dx, dy, ch, ink) => { const x = S.empFx.x + dx, y = S.empFx.y + dy; if (inb(x, y)) put(x, MAP_Y + y, ch, ink); }, n => C[n] || n))) S.empFx = null;   // (the game's RING, engine/fx.js, in this palette)
  if (S.info && S.info.x != null) { const px = L.ox + S.info.x * L.cw, py = L.oy + (MAP_Y + S.info.y) * L.ch; g.strokeStyle = C.accent; g.lineWidth = 1; g.strokeRect(px + 0.5, py + 0.5, L.cw - 1, L.ch - 1); }
  // PHONE RING: a # in each room you've seen, to tap
  if (S.ring) for (const o of phoneRooms(f)) { const [x, y] = phoneAt(f, o); put(x, MAP_Y + y, '#', C.bg, false, C.accent); }
  // FLEAs: an f (bright while it's stopped to watch something)
  for (const fl of f.fleas || []) put(fl.x, MAP_Y + fl.y, 'f', fl.watch ? C.money : C.accent);
  // SMOKE: a haze over its cells
  if (f.smoke) { const SM = GAME.FX.look('snksmoke'); for (const [k, t] of f.smoke) { const [x, y] = k.split(',').map(Number);   // (it drifts: data/fx.js snksmoke)
    g.fillStyle = rgba(C.text, SM.alpha * (1 + SM.drift * Math.sin(now / SM.ms * 2 * Math.PI + x * 0.9 + y * 1.7) * Math.cos(now / SM.ms * 1.3 + x * 0.4 - y * 0.8)) * (t <= 1 ? 0.5 : 1)); if (S.vis[y][x]) g.fillRect(L.ox + x * L.cw, L.oy + (MAP_Y + y) * L.ch, L.cw, L.ch); } }
  // the cell you're leaning into (a PEEK): a dashed box
  if (S.peek) { const px = L.ox + S.peek.x * L.cw, py = L.oy + (MAP_Y + S.peek.y) * L.ch; g.save(); g.setLineDash([2, 2]); g.strokeStyle = C.accent; g.lineWidth = 1; g.strokeRect(px + 0.5, py + 0.5, L.cw - 1, L.ch - 1); g.restore(); }
  // row 31: how this UI works
  // the tray rows (32-36): the pad, or the gear
  const G = K.G, u = K.UIS[K.ui].key;   // (input.js: the finger that's down, the UI)
  if (u === 'swipe' || u === 'stick') {
    // FOUR ACROSS (Greg, 2026-11-24): [WAIT] [ACTIONS] [GEAR 1] [GEAR 2], boxes 9 wide, rows 33-36. On a touch screen
    // ACTIONS (when it would do its one thing) and the gear take two taps: the first picks it (lit), the second does it
    // (armTap). WAIT is one tap. The how-to line goes above them.
    // (the help, over WAIT: Greg, 2026-11-24. No how-to line: the help has it. The training: at the right, clear of
    // DIALUP's face on his prompt, CO_ROW)
    btn(S.training ? SW - 4 : 3, 32, '[?]', 'help', toggleHelp);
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
  const glimpsing = glimpseDraw(now);   // (the training's GLIMPSE fading out)
  // over: the result over the floor
  if (S.over) {
    g.fillStyle = rgba(C.bg, 0.82); g.fillRect(L.ox, L.oy + MAP_Y * L.ch, SW * L.cw, MH * L.ch);
    if (!S.over.t0) S.over.t0 = now;
    const y0 = MAP_Y + 8, hd = S.over.head, hk = Math.min(1, (now - S.over.t0) / (DECRYPT_MS * 1.5));
    put(Math.floor((SW - hd.length) / 2), y0, hk < 1 ? GAME.FX.decrypt(hd, hk, 9, now, true) : hd, S.over.win ? C.money : S.over.head.startsWith('T R A') ? C.danger : C.accent, true);
    S.over.lines.forEach((l, i) => { const w = wrap(l, 32); w.forEach((s, j) => put(Math.floor((SW - s.length) / 2), y0 + 2 + i * 2 + j, s, C.text)); });
    if (SNK.job) btn(9, y0 + 8, '[ CONTINUE  ]', 'leave', () => SNK.stop());   // (a job from the game, a quest's: one go, then back with the result)
    else {
      btn(9, y0 + 8, '[ SAME SEED ]', 'again', () => newRun(S.seed)); btn(9, y0 + 10, '[ NEW  SEED ]', 'again2', () => newRun(newSeed()));
      if (GAME.done) btn(9, y0 + 12, '[ BACK  OUT ]', 'leave', () => SNK.stop());   // (in the game: back to NEON)
    }
  }
  // a finger on the trackpad, or the stick's ring and knob
  if (G && G.cx != null && ((u === 'track' && G.pad) || (u === 'stick' && G.live))) {
    g.lineWidth = 2;
    const look = u === 'stick' && K.UIS[K.ui].look;
    if (look) { g.save(); K.STICK_LOOKS[look](g, G.x0, G.y0, G.dir, G.cx, G.cy, Math.max(0, 1 - (performance.now() - G.last) / 180)); g.restore(); }   // (STICK 3, 4, 9, 12, 13)
    else {
      if (u === 'stick') { g.strokeStyle = rgba(C.accent, 0.35); g.beginPath(); g.arc(G.x0, G.y0, stickDead() * 2, 0, Math.PI * 2); g.stroke(); g.strokeStyle = rgba(C.accent, 0.15); g.beginPath(); g.arc(G.x0, G.y0, stickDead(), 0, Math.PI * 2); g.stroke(); }
      g.fillStyle = rgba(C.accent, 0.45); g.beginPath(); g.arc(G.cx, G.cy, L.cw * 0.9, 0, Math.PI * 2); g.fill();
    }
  }
  boxDraw(now);   // (a station's popup, ACTIONS, YOUR KIT, the help: drawn)
  g.restore();   // (the shake)
  const pulsing = PULSE.length > 0; PULSE = [];   // (not past this frame: the callouts and the screens draw plain)
  coDraw(now);   // (DIALUP's callouts: over everything, as the game's)
  if (glimpsing || sk < 1 || nk < 1 || (S.over && now - S.over.t0 < DECRYPT_MS * 1.5) || booms.some(b => now - b.t < GAME.FX.look('boom').ms) || S.drillFx || S.empFx || S.grappleFx || S.dartFx || (f.crateSlide && f.crateSlide.size) || (f.smoke && f.smoke.size) || pass('NPM') || alarmOn || f.pats.some(p => !p.dead && p.ko > 0 && S.vis[p.y][p.x]) || now - S.msgT < 1200 || now - K.flashT < 300 || now - K.shakeT < SHAKE_MS || pulsing) requestAnimationFrame(draw);   // (pulsing: what DIALUP points at)
}
return { put, putR, putSmall, btn, draw, floorWipe, burstAt, get hits() { return hits; }, get PULSE() { return PULSE; }, set PULSE(v) { PULSE = v; },
  setRun: s => { S = s; } };
};
