// NeoN+1 sneakernet/sneakernet.js: SNEAKERNET, the heist mode (docs/SNEAKERNET.md). Moved here from the demo page
// (dist/lab/sneakernet.html, retired: the merge's step 6) as it was, the first step of the merge ("The merge plan"). Kept
// apart from the game's code: one global, SNK, and nothing runs till SNK.boot(host) is called. host: what it takes from
// the game (engine/snk_host.js snkHost: the palette, the effects, the canvas and grid, its save, REP, the record). Needs
// the game's data/palettes.js, engine/core.js, data/fx.js and engine/fx.js loaded first, its own sneakernet/data/
// (items, chips, trees, feats: SNK.ITEMS...) and dom.js (its HTML). Without a canvas from the host (tools/checks/
// snk_check.js's Node build) it draws on its own and keeps its own save in this browser, as the demo did.
// Now (code review F6) it's the boot: its root and canvas, the palette and the grid, the screens (THE DRUM, THE
// LOADOUT), then K and the parts (sneakernet/parts.js: the rules, the tree, the tools, the stations, the drawing,
// input, the box, the dev panel, the viewer, the tour, the training), and SNK.start / stop / result / mood / dev.
'use strict';
NEON_FILES.push(['sneakernet/sneakernet.js', 'v16.98']);
var SNK = window.SNK = window.SNK || {};   // (var: every SNEAKERNET file says this line; works with the checks' window too)
SNK.boot = function (GAME) {
// the floor generator (sneakernet/gen.js), its names here as they were
const GEN = SNK.makeGen({ state: () => S });
const { wscanBeam, room, passable, wscanCells, wscanAt, wscanOver, captchaAt, doorOpen, phoneRooms, exitNear, ductLink, nearestTrail, unlock, wreckAt, SET_BLD, VIEW_PICKS, viewFloor, inCone, SET_FLOORS, LINE_H, CHAR_W, VIEW_SHAPES, SW, hashStr, rngFrom, T, newFloor, inb, at, set, box, opaque, DARK_SEE, litAt, RING_CHANCE, floorOne, PAY2_CHANCE, secondPayload, floorRing, EP1, inRect, runCells, setFloor, floorEp1a, floorEp1b, floorMall, floorBackOffice, SET_RUNS, camAt, SHAPES, SHAPE_FITS, shapeRoom, drawRoom, D4, shuffled, ROOM_TYPES, roomDoors, roomRoles, vaultRoom, vaultSpot, pruneHalls, serverFarm, cubicles, closets, factory, restroom, lab, wallStation, ROOM_ODDS, BIG_ROOMS, fillRoom, bigRoomsFor, moreRooms, JBOX_CHANCE, bay, slots, mazeRoom, SET_ROOMS, SET_ROOM_CHANCE, placeSetRoom, stampSetRoom, SCAN_ODDS, cover, placeScanners, WSCAN_TWO, jboxIn, roomFor, putIn, ROOM_FILL, breakRoom, ceoOffice, placeHoneypot, placeTiles, CAPTCHA_GLYPHS, placeCaptcha, trashRoom, ceoCam, atrium, warehouse, SORTING_CHANCE, sortingHub, beltRoute, roomJoined, decor, LIT_TYPES, lightRooms, wallSpots, placeStations, CHIP_CHANCE, phoneAt, unitName, camSweeps, placeCams, placePats, watched, ORDER, BUILDINGS, pickBuilding, BSP, bspRooms, LAYER_CHANCE, LAYER_TILE, floorLayer, ROOF_KINDS, floorRoof, floorGen, hall, doorOn, routeHall, corner, outerWall, VAULT_DUCT, ducts, junctions, bfs, route, cam, pat, losLow, los, CROWD_ODDS, placeCrowd, placeLocks, placeBoxes, placeGuard, CRATE_LETTERS, putCrate, viewOne, viewFill, VIEW_ROOMS, VIEW_GRIDS, roomSheet, SH, MAP_Y, MW, MH, DARK_SEE_YOU } = GEN;
const LOOK = SNK.makeLook(GEN);   // (how floors look: sneakernet/look.js)
const { pipeGlyph, JUNC_GLYPH, HALL_GLYPH, rgba, WALLISH, wsHead, unitGlyph, ARM_DIRS, ARM_GLYPH, armBeam, armCells, lockAt, wallGlyph, CAM_GLYPH, beltGlyph, crateLetter, machineGlyph, GLYPH, TCOL } = LOOK;
'use strict';
// its own root (dom.js): the markup and CSS, in a <div id="snk"> on the page, hidden till SNK.start
SNK.booted = true;
{ const css = document.createElement('style'); css.textContent = SNK.CSS; (document.head || document.body).appendChild(css); }
const ROOT = document.createElement('div'); ROOT.id = 'snk'; ROOT.hidden = true; ROOT.innerHTML = SNK.HTML; document.body.appendChild(ROOT);
const $ = id => document.getElementById(id);
if (GAME.canvas) ROOT.classList.add('hosted');
// the DEV button and panel: hidden unless you're a dev (no host: the Node build's, always). Off till this says so, on every
// screen (THE DRUM, THE LOADOUT too: their own draws skip devSync. Code review 2026-12-11 S1)
const devClass = () => ROOT.classList.toggle('dev-ok', !GAME.dev || !!GAME.dev());
devClass();   // (hosted: its own canvas hidden; the root lets taps through to the game's, its forms don't)
// ---------- the screen: the game's grid (docs/LAYOUT.md) ----------
// The colors: the game's palette (GAME.C, set by applyPalette), plus a few of the demo's own made from it.
const C = {};
const PALS = Object.keys(GAME.PALETTES);
let pal = 0;
try { pal = Math.max(0, PALS.indexOf(localStorage.getItem('neon.sneakernet.pal'))); } catch (e) { /* private mode */ }
{ const q = (GAME.query || new URLSearchParams('')).get('pal'); if (q && PALS.includes(q)) pal = PALS.indexOf(q); }
if (GAME.palKey && PALS.includes(GAME.palKey)) pal = PALS.indexOf(GAME.palKey);   // (in the game: the player's palette)
function setPal(i) {
  pal = (i + PALS.length) % PALS.length; GAME.applyPalette(PALS[pal], true);
  const P = GAME.C, was = Object.assign({}, C);
  Object.assign(C, SNK.palOf(P, GAME.CHIPS));   // (look.js: the editor's floor cards make theirs the same way)
  // (the message keeps a color, not a slot: move it to the same slot in the new palette)
  try { if (S && S.msgCol) { const k = Object.keys(was).find(k => was[k] === S.msgCol); if (k) S.msgCol = C[k]; } } catch (e) { /* (the first call: S isn't there yet) */ }
  try { localStorage.setItem('neon.sneakernet.pal', PALS[pal]); } catch (e) { /* private mode */ }
}
setPal(pal);
// Where it draws: its own canvas (the demo page), or, hosted (in the game: host.canvas), the game's canvas, painted
// inside the game's frame (SNK.paint, below): the game's layout and font, and the game's overlays on top of it.
const cv = document.getElementById('cv'); let g = cv.getContext('2d');
const IN = GAME.canvas || cv;   // (where its taps come from)
const mine = () => SNK.on && !(GAME.blocked && GAME.blocked());   // (hosted: not while the game's menu or an overlay is up)
// its sounds (sneakernet/sound.js: on the game's voices, host.synth; none without them). draw() hands it snkSnap.
const SND = SNK.makeSound ? SNK.makeSound(GAME) : { watch() {}, play() {}, reset() {} };
let L = {};
function layout() {
  if (GAME.layout) { const G0 = GAME.layout(); L = { fs: G0.fs, cw: G0.cw, ch: G0.chh, ox: G0.ox, oy: G0.oy }; return; }   // (hosted: the game's grid)
  const dpr = window.devicePixelRatio || 1, w = innerWidth, h = innerHeight;
  const fs = Math.min(w / (SW * CHAR_W), h / (SH * LINE_H));
  cv.width = w * dpr; cv.height = h * dpr; cv.style.width = w + 'px'; cv.style.height = h + 'px';
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  L = { fs, cw: fs * CHAR_W, ch: fs * LINE_H, ox: (w - SW * fs * CHAR_W) / 2, oy: (h - SH * fs * LINE_H) / 2 };
}
addEventListener('resize', () => { layout(); draw(); });

// ---------- the rules: sneakernet/rules.js (made at the end of boot, first of the parts) ----------
let S;   // (the run: rules.js newRun makes it, and tells main as it tells the parts: PARTS.setRun)

// ---------- the screens (the merge's step 7): THE DRUM and THE LOADOUT ----------
// A screen takes the whole frame in the skill tree's own palette (SNK.TREE_PAL), and the taps, drags and keys, in place
// of the run: THE DRUM (sneakernet/drum.js) from THE DECK (SNK.openDrum), THE LOADOUT (sneakernet/loadout.js) at the
// start of a run in the game (newRun). The demo's forms (the kit form, the tree form) stay for the DEV panel and Node.
let SCREEN = null, SCR = null, SG = null;
const screenEnv = () => ({
  box: GAME.box || null,   // (the game's box frame, engine/popup.js popupBox: THE LOADOUT's picker)
  put: (x, y, s, col, bold) => put(x, y, s, col, bold),
  fill: (x, y, w, h, col, a = 1) => { g.globalAlpha = a; g.fillStyle = col; g.fillRect(L.ox + x * L.cw, L.oy + y * L.ch, w * L.cw + 0.5, h * L.ch + 0.5); g.globalAlpha = 1; },
  TREES: SKILL_TREES, NODES, CHIPS: SNK_CHIPS, ITEMS: SNK_ITEMS, PACK_INFO, KITS, breathe: GAME.FX.breathe,   // (the game's BREATHE: THE LOADOUT's title)
  owns, canBuy, buy: buyNode, rep: () => GAME.rep ? GAME.rep.have() : K.TREE.rep,
  ownedAugs, ownedSkills, tools: customTools, custom: K.custom, itemDesc: it => itemDesc(it),
  sound: ok => { if (GAME.sound) GAME.sound(ok ? 'buy' : 'deny'); },
});
function openScreen(kind) {
  if (kind === 'drum') SCR = SNK.makeDrum(Object.assign(screenEnv(), { close: () => SNK.stop() }));
  else SCR = SNK.makeLoadout(Object.assign(screenEnv(), { kit: S.kit, back: () => SNK.stop(),
    go: k => { floorWipe(); if (k === 'CUSTOM') setCustom(); else setLoadout(k); closeScreen(); say(kitName() + ': ' + kitLine(), C.rep); look(); draw(); } }));
  SCREEN = kind; SG = null; draw();
}
function closeScreen() { SCREEN = null; SCR = null; SG = null; }
function drawScreen() {
  const now = performance.now(), tut = !!(S && S.tut && SCREEN === 'loadout');   // (the training's kit pick: training.js trainLoadout)
  g.fillStyle = SNK.TREE_PAL.bg; g.fillRect(0, 0, innerWidth, innerHeight);
  if (tut) K.PULSE = tutPulseRects(F(), [], now);   // (draw.js: what put() draws pulsing)
  { const s = SCREEN === 'drum' && TOUR.step(); if (s && s.at && TOUR.said()) { const u = 1 - Math.cos(now / PULSE_MS * Math.PI * 2); K.PULSE = [{ x: s.at.sx, y: s.at.sy, w: s.at.w, h: s.at.h, s: 1 + PULSE_WIDE * u }]; } }   // (THE DRUM's tour: his task's target pulses)
  SCR.draw(now);
  K.PULSE = [];   // (the callouts draw plain)
  if (tut) coDraw(now);
  if (SCREEN === 'drum' && TOUR.busy()) TOUR.draw(now);   // (DIALUP's tour of THE DRUM)
  if (!GAME.canvas) requestAnimationFrame(draw);   // (hosted, the game paints every frame)
}
// its input: a tap (on the lift, not moved) goes to its buttons; a drag sideways turns THE DRUM
function screenDown(ev) { if (S && S.tut && isLine(S.popup)) { coOn(); return draw(); }   // (the training: his line over it, a tap is NEXT / OK)
  if (SCREEN === 'drum' && TOUR.lineUp()) { TOUR.on(); return draw(); }   // (THE DRUM's tour: the same)
  SG = { id: ev.pointerId, x0: ev.clientX, moved: false }; try { IN.setPointerCapture(ev.pointerId); } catch (e) { /* fine */ } if (SCR.dragStart) SCR.dragStart(); }
function screenMove(ev) { if (SCR && SCR.hover) SCR.hover(ev.pointerType === 'mouse' ? cellAt(ev) : null); if (!SG || ev.pointerId !== SG.id) return; const dx = ev.clientX - SG.x0; if (Math.abs(dx) > 6) SG.moved = true; if (SG.moved && SCR.drag) SCR.drag(dx / L.cw); }
function screenUp(ev) { const s0 = SG; SG = null; if (!SCR) return; if (SCR.dragEnd) SCR.dragEnd(); if (!s0 || s0.moved) return; const c = cellAt(ev); SCR.tap(c.x, c.y); }

// ---------- drawing: sneakernet/draw.js (made at the end of boot, first of the parts) ----------
// ---------- the [?] help and the popups: sneakernet/box.js (made at the end of boot) ----------
let helpOpen = false;   // (the [?] help is up: box.js toggleHelp)
let MOUSE = null;   // (a mouse's cell: the hover on a box's rows)
const wrap = SNK.wrap;   // (drum.js)

// ---------- input: sneakernet/input.js (made at the end of boot) ----------

// ---------- the dev panel: sneakernet/dev.js; the floor viewer: sneakernet/viewer.js (made at the end of boot) ----------

// start and stop (the merge, step 2): start shows SNEAKERNET (its own root, over the page) and starts a run (opts.seed,
// or a new one); stop hides it and tells the host (host.done). The demo starts it once and never stops it.
// opts.job: the game's reason for the run (a quest's: 'ep1', 'bbs'): its end screen has only [ CONTINUE ], back with the
// result (SNK.result). No job (the dev menu, ?snk=): SAME SEED / NEW SEED / BACK OUT, as the demo.

SNK.start = (opts = {}) => { devClass(); devSwitches(opts.job); storeReload(); ROOT.hidden = false; SNK.on = true; SNK.job = opts.job || null; SNK.runOpts = { floors: opts.floors, name: opts.name, account: opts.account, crash: !!opts.crash, layer: opts.layer || null }; if (GAME.palKey && PALS.includes(GAME.palKey)) setPal(PALS.indexOf(GAME.palKey)); layout(); devPlace(); devColors(); newRun(String(opts.seed || newSeed()).toUpperCase(), SNK.runOpts); if (document.fonts) document.fonts.ready.then(draw); };
// SNK.paint(g): hosted, the game calls it inside its frame (engine/render.js), with its own canvas context
let palSeen = null;   // (the game's palette, last seen: changed in its menu, SNEAKERNET follows)
SNK.paint = (gg) => { if (!SNK.on) return; if (GAME.palKey && GAME.palKey !== palSeen) { palSeen = GAME.palKey; if (PALS.includes(palSeen) && PALS[pal] !== palSeen) setPal(PALS.indexOf(palSeen)); }
  const g0 = g; g = gg; SNK.painting = true; try { layout(); draw(); } finally { g = g0; SNK.painting = false; } };
// SNK.openDrum(opts): THE DRUM by itself (THE DECK's SNEAKERNET jack: engine/snk_host.js snkTree). Its BACK stops it.
// opts.train: DIALUP's tour of it (below).
SNK.openDrum = (opts = {}) => { devClass(); storeReload(); ROOT.hidden = false; SNK.on = true; SNK.job = null; layout(); openScreen('drum'); TOUR.start(opts.train && opts.train.line); };
// ---------- the parts (sneakernet/parts.js): K, the names they share ----------
// (made here, at the end: every const above is set. A let a part changes or reads as it changes is a get / set pair.)
const K = {
  GAME, C, SW, MAP_Y, MH, CAM_GLYPH, ARM_GLYPH, rgba, PALS, ROOT, GEN, LOOK, IN, $, SND, wrap,
  mine, devClass, setPal, drawScreen, openScreen, screenDown, screenMove, screenUp,
  get g() { return g; }, get L() { return L; }, get pal() { return pal; }, get SCREEN() { return SCREEN; }, get SCR() { return SCR; },
  get helpOpen() { return helpOpen; }, set helpOpen(v) { helpOpen = v; }, get MOUSE() { return MOUSE; }, set MOUSE(v) { MOUSE = v; },
};
const PARTS = SNK.makeParts(K);
K.late = PARTS.late;
K.tellRun = PARTS.setRun;   // (rules.js newRun: a new S, to every part)
PARTS.add({ setRun: s => { S = s; } });   // (main's own S: the screens, SNK.result, SNK.dev...)
// ---------- the rules (sneakernet/rules.js) ----------
// (first: every other part takes its verbs as it's made)
const RULES = PARTS.add(SNK.makeRules(K));
const { newSeed, wakeMimic, itemName, itemTip, itemDesc, SNK_ITEMS, SNK_CHIPS, KITS, setPassives, youDark, tagUnit, unitLook,
  camLook, meLook, MAX_INT, toggleClock, toggleTimed, outTurns, trip, sockPuppet, newRun, F, say, deny, look, act,
  peek, takePayload, tick, use, actions, doAction, leaveBy, leave } = RULES;
// ---------- THE SKILL TREE, the save, the kits (sneakernet/tree.js) ----------
// (next: it loads the save, and the parts after it take its verbs as they're made)
const { SKILL_TREES, NODES, PACK_INFO, toolTree, storeSave, saveTree, storeReload, owns, canBuy, ownedSkills, ownedAugs, toolsUnlocked, lvl2Now, buyNode, runRep,
  tickNode, openTree, closeTree, kitName, kitLine, setLoadout, setCustom, customTools, openLoadouts, customPick, kitTab, closeLoadouts, openKit } = PARTS.add(SNK.makeTree(K));
// ---------- your tools (sneakernet/gear.js) ----------
const { useGear, booms, pop, boom, spend, throwHolo, grappleCells, grappleTap, grapple, grappleUp, drill, throwNoise, layMine, climbRope, pickUpBox, mineCheck } = PARTS.add(SNK.makeGear(K));
// ---------- the terminal and the stations (sneakernet/stations.js) ----------
const { TERM_CMDS, ownedPacks, stationBeside, stationsBeside, openStation, chooseStation } = PARTS.add(SNK.makeStations(K));
// ---------- drawing (sneakernet/draw.js) ----------
// (first: the parts after it draw with its put and btn)
const { put, btn, draw, floorWipe, burstAt } = PARTS.add(SNK.makeDraw(K));
// ---------- input (sneakernet/input.js) ----------
// (first: the box and the dev panel read its UIS as they're made. Its ui and G stay its own: K.ui, K.G)
const { UIS, nextUI, cellAt, dirOf, stickDead, STICK_LOOKS, infoAt, mapTap, snapTap, tapWorth } = PARTS.add(SNK.makeInput(K));
// ---------- the [?] help and the popups (sneakernet/box.js) ----------
// (before THE DRUM's tour and THE TRAINING: they take DIALUP_CALLOUT, CO and isLine as they're made)
const { helpSeen, toggleHelp, DIALUP_CALLOUT, CO, isLine, coDraw, coOn, POP, boxDraw, boxKey, popClose } = PARTS.add(SNK.makeBox(K));
// ---------- the dev panel (sneakernet/dev.js) ----------
const { goFloor, goRoof, devSync, devPlace, devColors, devSwitches, devCheat } = PARTS.add(SNK.makeDev(K));
// ---------- the floor viewer (sneakernet/viewer.js) ----------
const { V, viewerShow, openViewer, closeViewer, viewerStep, toggleLabels, setBuilding } = PARTS.add(SNK.makeViewer({ GEN, LOOK, C, $, run: () => S, newSeed, newRun, goFloor, goRoof, say }));
// ---------- THE DRUM's tour (sneakernet/tour.js) ----------
const TOUR = SNK.makeTour({ get callout() { return GAME.callout; }, style: DIALUP_CALLOUT, scr: () => SCR });
K.TOUR = TOUR;
SNK.drumTour = () => TOUR.step() ? { step: TOUR.step().id, line: TOUR.lineUp() } : null;   // (for a check)
// ---------- THE TRAINING (sneakernet/training.js) ----------
// (made last: it takes the closure's verbs as they are. Nothing in boot calls its names before this line.)
const TRAIN = SNK.makeTraining({ GAME, at, inb, inRect, camAt, route, D4, EP1, SW, MAP_Y, F, say, deny, look, draw, setPassives, closeScreen, SND, CO, isLine, rgba, C,
  scr: () => SCR, screen: () => SCREEN, helpOpen: () => helpOpen, g: () => g, L: () => L, flash: () => { K.flashT = performance.now(); },
  showScreen: (kind, scr) => { SCR = scr; SCREEN = kind; SG = null; }, screenEnv });
PARTS.add(TRAIN);
const { TRAIN_LITE, SCREEN_CO_ROW, tutNo, tutDone, tutLocked, tutBeat, tutGlimpse, glimpseDraw, dialupSay, TUT_END_OPEN, tutEnd, tutCheck, taskOn, PULSE_MS, PULSE_WIDE, tutPulseRects, trainingCaught } = TRAIN;
SNK.stop = () => { closeScreen(); TOUR.stop(); if (!SNK.on) return; const r = SNK.result(), job = SNK.job; SNK.on = false; SNK.job = null; ROOT.hidden = true; if (GAME.done) GAME.done(r, job); };
// SNK.result(): how the run went, for the host (host.done gets it on stop). over: it has a result (else you left it
// partway: the DEV panel's EXIT). win; banned (THE BBS: SYSOP or a bot got you); sysop (SYSOP himself); dropped (THE
// BBS: the envelope's in the tray); seen (times you were seen); training, bbs (the set runs).
SNK.result = () => { if (!S) return null; const o = S.over;
  return { seed: S.seed, over: !!o, win: !!(o && o.win), banned: !!(o && o.head === 'B A N N E D'), sysop: !!(o && o.sysop), dropped: !!S.dropped,
    seen: S.alerts || 0, turns: S.turn, training: !!S.training, bbs: !!S.bbs,
    out: !!(o && o.out), exit: o && o.out ? S.exitBy || null : null, cr: o && o.out ? S.lootCr || 0 : 0,
    head: o ? o.head : null, floors: S.floors.length, kit: S.kit || null, cheat: !!S.cheat }; };   // (head: the end screen's; floors, kit: for the game's stats, engine/stats.js statSnkEnd)   // (out: got out, payload or not; exit: door, fire, roof; cr: the loot you carried out)
// SNK.mood(): how tense the run is, for the host's music (engine/boot.js musicState): heat 0..1 (the ALERT meter), chase
// (a patrol is after you), alarm (tripped, or you've got the payload), over (the result is up)
SNK.mood = () => { if (!SNK.on || !S) return null; const f = F();
  return { heat: S.heatMax ? Math.min(1, (S.heat || 0) / S.heatMax) : 0, chase: !!(f && (f.pats || []).some(p => p.chase > 0 && !(p.ko > 0) && !p.dead)), alarm: !!(S.have || (f && f.trip > 0)), over: !!S.over, training: !!S.training }; };
// SNK.dev: the dev side, for the game's SHELL (engine/shell.js, its sneakernet group). Each needs a run up (else it
// throws, which the shell prints in red) and returns a line to print. Cheats, so the run's record goes quiet: S.cheat.
const devRun = () => { if (!SNK.on || !S || SCREEN) throw new Error('no SNEAKERNET run up'); if (S.over) throw new Error('the run is over'); S.cheat = true; return S; };
SNK.dev = {
  reveal: on => { devRun(); K.devReveal = on == null ? !K.devReveal : on; look(); draw(); return 'show all: ' + (K.devReveal ? 'ON' : 'OFF'); },
  floor: n => { devRun(); if (n === 'roof' || n === 'r') { if (!S.roof) throw new Error('no roof on this run'); goRoof(); return 'THE ROOF'; }
    const i = Math.round(+n) - 1; if (!(i >= 0 && i < S.floors.length)) throw new Error('floors: 1-' + S.floors.length + (S.roof ? ', or roof' : '')); goFloor(i); return 'F' + (i + 1); },
  payload: () => { devRun(); const i = S.floors.findIndex(g => g.payload); if (i < 0) throw new Error('no payload left'); if (i !== S.fi || S.onRoof) goFloor(i); takePayload(F()); look(); draw(); return 'yours. the ALARM is on.'; },
  win: () => { devRun(); if (!S.have && S.floors.some(g => g.payload)) { const i = S.floors.findIndex(g => g.payload); const f = S.floors[i]; f.payload && takePayload(f); }
    leaveBy('door', 'C L E A N   J O B', 'out the door, with it. (dev)'); return 'out.'; },
  int: n => { devRun(); S.intMax = Math.max(S.intMax || MAX_INT, Math.round(n)); S.int = Math.max(1, Math.round(n)); draw(); return 'INT ' + S.int + '/' + S.intMax; },
  calm: () => { devRun(); const f = F(); S.heat = 0; f.trip = 0; S.alarm = S.have ? Math.max(S.alarm, 99) : S.alarm; for (const p of f.pats) p.chase = 0; say('(dev) all calm.', C.money); draw(); return 'ALERT 0, no chase, no trip.'; },
  clock: () => { devRun(); toggleClock(); return 'clock: ' + (K.clockOff ? 'stopped' : 'running'); },
  gear: (k, n) => { devRun(); if (!SNK_ITEMS[k]) throw new Error('no such tool: ' + k); const it = SNK_ITEMS[k], c = Math.max(1, Math.round(n || it.stack || 1)), g = S.gear.find(x => x.key === k);
    if (g) g.n += c; else if (S.gear.length < 4) S.gear.push({ key: k, n: c }); else S.gear[3] = { key: k, n: c };   // (the tray is four across)
    draw(); return itemName(it) + ' x' + (g ? g.n : c); },
  tools: () => Object.keys(SNK_ITEMS).map(k => [k, itemName(SNK_ITEMS[k])]),
};
window.__demo = { get hits() { return K.hits; }, sockPuppet: () => sockPuppet(), grapple: (dx, dy) => grapple(dx, dy), wakeMimic: (x, y) => { const f = F(); f.stations.set(x + ',' + y, { kind: 'L', mimic: true }); set(f, x, y, 'L'); wakeMimic(f, x + ',' + y); }, meLook: now => meLook(F(), now), unitLook, camLook: (c, now) => camLook(F(), c, now), get booms() { return booms; }, get co() { return CO; }, coOn, toggleHelp, get helpOpen() { return helpOpen; }, get pop() { return POP; }, boxKey, goRoof, itemText: k => [itemName(SNK_ITEMS[k]), itemTip(SNK_ITEMS[k]), itemDesc(SNK_ITEMS[k])], chooseStation, setBuilding, sight: { los, losLow, newFloor, set }, openViewer, viewerShow, roomSheet, floorRing, VIEW_ROOMS, VIEW_SHAPES, V,get S() { return S; }, deny, boom: (x, y) => { boom(x, y); draw(); }, replayLoad: () => { S.floorKey = null; draw(); }, act, use, useGear, newRun, setPal, PALS, draw, goFloor, setReveal: v => { K.devReveal = v; look(); draw(); }, outTurns, toggleTimed, get timed() { return K.timed; }, peek, actions, doAction, pickLoadout: k => SCREEN === 'loadout' ? SCR.go() : closeLoadouts(k), get screen() { return SCREEN; }, get scr() { return SCR; }, givePassives: ks => { S.passives = ks; setPassives(); look(); }, youDark, TERM: TERM_CMDS, phoneRooms, phoneAt, mapTap, grabPayload: () => { takePayload(F()); tick(); look(); draw(); }, setUi: lk => { K.ui = UIS.findIndex(u => u.look === lk); draw(); }, openKit, openStation, snapTap, tapWorth, trip: () => trip(F()), get L() { return L; }, SNK_CHIPS, tagUnit, tree: { get TREE() { return K.TREE; }, set TREE(v) { K.TREE = v; }, NODES, buyNode, ownedSkills, ownedAugs, toolsUnlocked, lvl2Now, setLoadout, KITS, ownedPacks, leave, openTree, tickNode }, taskOn: () => taskOn(), glimpse: (x, y) => tutGlimpse(F(), [x, y]), tutHl: () => { const b = tutBeat(); return b && b.hl ? b.hl(F()) : null; }, pulseNow: () => tutPulseRects(F(), K.hits, performance.now()), tutBeat: () => tutBeat() };   // (for tools/checks/snk_check.js and the game's tests)
};
