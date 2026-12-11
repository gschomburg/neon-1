// NeoN+1 sneakernet/sneakernet.js: SNEAKERNET, the heist mode (docs/SNEAKERNET.md). Moved here from the demo page
// (dist/lab/sneakernet.html, retired: the merge's step 6) as it was, the first step of the merge ("The merge plan"). Kept
// apart from the game's code: one global, SNK, and nothing runs till SNK.boot(host) is called. host: what it takes from
// the game (engine/snk_host.js snkHost: the palette, the effects, the canvas and grid, its save, REP, the record). Needs
// the game's data/palettes.js, engine/core.js, data/fx.js and engine/fx.js loaded first, its own sneakernet/data/
// (items, chips, trees, feats: SNK.ITEMS...) and dom.js (its HTML). Without a canvas from the host (tools/checks/
// snk_check.js's Node build) it draws on its own and keeps its own save in this browser, as the demo did.
'use strict';
NEON_FILES.push(['sneakernet/sneakernet.js', 'v16.97']);
var SNK = window.SNK = window.SNK || {};   // (var: every SNEAKERNET file says this line; works with the checks' window too)
SNK.boot = function (GAME) {
// the floor generator (sneakernet/gen.js), its names here as they were
const GEN = SNK.makeGen({ state: () => S });
const { wscanBeam, room, passable, wscanCells, wscanAt, wscanOver, captchaAt, doorOpen, phoneRooms, exitNear, ductLink, nearestTrail, unlock, wreckAt, SET_BLD, VIEW_PICKS, viewFloor, inCone, SET_FLOORS, LINE_H, CHAR_W, VIEW_SHAPES, SW, hashStr, rngFrom, T, newFloor, inb, at, set, box, opaque, DARK_SEE, litAt, RING_CHANCE, floorOne, PAY2_CHANCE, secondPayload, floorRing, EP1, inRect, runCells, setFloor, floorEp1a, floorEp1b, floorMall, floorBackOffice, SET_RUNS, camAt, SHAPES, SHAPE_FITS, shapeRoom, drawRoom, D4, shuffled, ROOM_TYPES, roomDoors, roomRoles, vaultRoom, vaultSpot, pruneHalls, serverFarm, cubicles, closets, factory, restroom, lab, wallStation, ROOM_ODDS, BIG_ROOMS, fillRoom, bigRoomsFor, moreRooms, JBOX_CHANCE, bay, slots, mazeRoom, SET_ROOMS, SET_ROOM_CHANCE, placeSetRoom, stampSetRoom, SCAN_ODDS, cover, placeScanners, WSCAN_TWO, jboxIn, roomFor, putIn, ROOM_FILL, breakRoom, ceoOffice, placeHoneypot, placeTiles, CAPTCHA_GLYPHS, placeCaptcha, trashRoom, ceoCam, atrium, warehouse, SORTING_CHANCE, sortingHub, beltRoute, roomJoined, decor, LIT_TYPES, lightRooms, wallSpots, placeStations, CHIP_CHANCE, phoneAt, unitName, camSweeps, placeCams, placePats, watched, ORDER, BUILDINGS, pickBuilding, BSP, bspRooms, LAYER_CHANCE, LAYER_TILE, floorLayer, ROOF_KINDS, floorRoof, floorGen, hall, doorOn, routeHall, corner, outerWall, VAULT_DUCT, ducts, junctions, bfs, route, cam, pat, losLow, los, CROWD_ODDS, placeCrowd, placeLocks, placeBoxes, placeGuard, CRATE_LETTERS, putCrate, viewOne, viewFill, VIEW_ROOMS, VIEW_GRIDS, roomSheet, SH, MAP_Y, MW, MH, DARK_SEE_YOU } = GEN;
const LOOK = SNK.makeLook(GEN);   // (how floors look: sneakernet/look.js)
const { pipeGlyph, JUNC_GLYPH, HALL_GLYPH, rgba, WALLISH, wsHead, unitGlyph, ARM_DIRS, ARM_GLYPH, armBeam, armCells, lockAt, wallGlyph, CAM_GLYPH, beltGlyph, crateLetter, machineGlyph, GLYPH, TCOL } = LOOK;
// the floor viewer's picture: the game's palette, V.labels, the caption's size
const drawFloorCard = (cvs, f, fs) => LOOK.drawFloorCard(cvs, f, fs, C, V.labels, parseFloat(getComputedStyle($('v-cap')).fontSize) || 14);
'use strict';
// its own root (dom.js): the markup and CSS, in a <div id="snk"> on the page, hidden till SNK.start
SNK.booted = true;
{ const css = document.createElement('style'); css.textContent = SNK.CSS; (document.head || document.body).appendChild(css); }
const ROOT = document.createElement('div'); ROOT.id = 'snk'; ROOT.hidden = true; ROOT.innerHTML = SNK.HTML; document.body.appendChild(ROOT);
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
  Object.assign(C, { bg: P.bg, dim: P.dim, mid: P.mid, text: P.text, bright: P.bright, accent: P.accent, danger: P.danger, money: P.money, rep: P.rep,
    rare: P.rare, green: P.common, leg: GAME.CHIPS.legendary.bg, seen: GAME.mixHex(P.bg, P.dim, 0.45) });   // (the editor makes the same: look.js SNK.palOf. Change both together)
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

// ---------- the seed ----------
const newSeed = () => Array.from({ length: 6 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(Math.random() * 32)]).join('');

// ---------- tiles ----------
const INFO = {
  '#': ['WALL', 'it blocks you, and what sees.'], '.': ['FLOOR', ''], '+': ['A DOOR', 'closed: blocks sight. step in to open.'],
  '<': ['STAIRS UP', 'USE: up a floor.'], '>': ['STAIRS DOWN', 'USE: down a floor.'], 'E': ['THE WAY IN', 'your door. leave by it: a clean job.'],
  'F': ['FIRE EXIT', 'USE: out now. loud: less pay.'], 'K': ['TRASH CHUTE', 'USE: down into THE TRASH, a floor below. no way back up it.'],
  'p': ['PILLAR', 'hide behind it. nothing sees through.'], 'v': ['VENT', 'a hatch to the ducts. USE: in, or out.'], 'r': ['RACKS', 'servers. nothing sees through: hide in the rows.'], 'd': ['DESKS', 'low cover: hide right behind one.'], 'g': ['A PLANT', 'step in: hidden unless right by you.'],
  'u': ['A STATUE', 'nothing sees through it.'], '=': ['A BENCH', 'low cover: hide right behind it.'],
  '"': ['PLANT BEDS', 'step in: hidden unless right by you.'],
  'T': ['A TERMINAL', 'USE beside it: one thing it can do.'], 'L': ['A LOOT CACHE', 'USE on or by it: whatever\'s in it. it counts if you get out.'],
  'R': ['A RE-UP', 'USE on or by it: INT, or a tool.'], 'Q': ['A SKILL BOOK', 'USE on or by it: 2 skills and an augment; one is yours, for the run.'],'B': ['A BAG SWAP', 'USE on or by it: trade your tools for a bag.'],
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
  'I': ['A SIGN', ''], 'A': ['AN AFK AVATAR', 'idle since 1999. it sees nothing.'],
};

// ---------- a floor ----------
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

// ---------- THE TRAINING: its beats (docs/NEW_USER.md, "The training floors") ----------
// THE KIT PICK (Greg, 2026-12-02: "they should really be the same thing... maybe the one in the training only shows 2"):
// the real kit picker, THE LOADOUT (sneakernet/loadout.js), with two kits: SYSOP's LITE ones (named so they aren't taken
// for the real GHOST and BRUTE: no augment, no tools, a skill on loan). DIALUP's lines go over it (drawScreen), then his
// "> pick GHOST LITE" prompt; diving in with BRUTE LITE shakes, and he says why in the prompt (tutNo).
const TRAIN_LITE = {
  NK1: { name: 'GHOST LITE', about: "SYSOP's demo GHOST: LOOP on loan. no augment, no tools: you find those on the way in.", lend: ['NP1'] },
  NK3: { name: 'BRUTE LITE', about: "SYSOP's demo BRUTE: HANDS I on loan. no augment, no tools: you find those on the way in.", lend: ['NP3'] },
};
// (where things sit on THE LOADOUT, for his lines: sneakernet/loadout.js draw. The tabs side by side from x 0, 5 wide,
// 3 tall; the rows at 12-20; the dive-in button 29 wide at 3, rows 22-25; the card from row 29, a row lower than usual for his prompt)
const LO_TABS = { sx: 0, sy: 3, w: 11, h: 3 }, LO_GHOST = { sx: 0, sy: 3, w: 5, h: 3 }, LO_TOOLS = { sx: 0, sy: 16, w: 36, h: 3 }, LO_CARD = { sx: 0, sy: 29, w: 36, h: 1 }, LO_DIVE = { sx: 3, sy: 22, w: 29, h: 4 };
const SCREEN_CO_ROW = 27;   // (his prompt over THE LOADOUT: on the line between the button and the card, covering neither)
function trainLoadout() {
  SCR = SNK.makeLoadout(Object.assign(screenEnv(), { KITS: Object.keys(TRAIN_LITE), lite: TRAIN_LITE, kit: 'NK1', back: () => {}, go: trainGo }));
  SCREEN = 'loadout'; SG = null;
}
function trainGo(k) {
  if (k !== 'NK1') return tutNo('not that kit.', 'not that one. BRUTE\'s for walking through people. we\'re not here to punch anybody... yet.');
  closeScreen(); S.kit = k; S.kitPicked = true; S.passives = [...TRAIN_LITE[k].lend]; setPassives();   // (the skill on loan only: no gear yet)
  say('GHOST LITE: LOOP. tools come later.', C.rep); look(); tutCheck(); draw();
}
// A wrong move in the training (Greg, 2026-12-02: "not that kit" shakes; his word on it goes in his prompt, as POPS's
// "ouch. not that one." does): the screen shakes, `short` on the message line, and DIALUP says `quip` in his prompt for a
// moment. No prompt up: it all goes on the message line.
function tutNo(short, quip) {
  const p = CO.pop, now = performance.now();
  if (quip && p && p.mini && taskOn()) { p.altFull = quip; p.altT = now; p.altUntil = now + Math.max(2200, quip.length * 55); if (GAME.sound) GAME.sound('talk'); return deny(short); }
  return deny([short, quip ? 'DIALUP: "' + quip + '"' : ''].filter(Boolean).join(' '));
}
// ONE THING IN FOCUS (Greg, 2026-11-25): a beat's box is on the one thing that's next, unless two things each lead on.
// Away from it: the thing. On it (or beside it, for a station): the ACTIONS button. Walk off and it moves back.
const onIt = p => S.x === p[0] && S.y === p[1] && !S.inDuct;
const byIt = p => onIt(p) || (!S.inDuct && D4.some(([i, j]) => S.x === p[0] + i && S.y === p[1] + j));
const useAt = (p, near = byIt) => near(p) ? [{ hit: 'use' }] : [p];
// WHAT A LINE POINTS AT (Greg, 2026-12-02: arrows on lines that didn't need them, or on the wrong thing): a beat's lines
// point at nothing, but its last, which points at its task (hl). at: { line index: f => [targets] } for one that should
// (null: nothing). on: { line index: f => ... } runs as that line comes up (a GLIMPSE: tutGlimpse).
// THE COPY PASS (Greg, 2026-12-02: "it still feels clunky"): one idea a popup, short enough to see the room round it;
// you try things as he tells you (walk, WAIT); the FLARE first in the dark room, then its cover one thing at a time.
// (The words are in docs/NEW_USER_COPY.md too: change both together.)
const HUD_INT = () => [{ sx: SW - 9, sy: 2, w: 4 + S.intMax }], HUD_ALERT = () => [{ sx: 8, sy: 3, w: 6 + S.heatMax }], MSG_ROW = () => [{ sx: 0, sy: 6, w: SW }];
const guardAt = f => { const g = f.pats.find(p => p.guard); return g ? [[g.x, g.y]] : []; };
const patrolAt = f => { const p = f.pats.find(p => !p.guard && S.vis[p.y][p.x]); return p ? [[p.x, p.y]] : []; };
// the trail's cell nearest you (the 'out' beat's arrow): the way you came in, as drawn (drawFrame's trail)
const trailNear = f => { const tr = f.trail.slice(0, f.trailIn == null ? f.trail.length : f.trailIn).filter(([x, y]) => at(f, x, y) === '.' && (S.vis[y][x] || f.seen[y][x]) && !(x === S.x && y === S.y));
  tr.sort((a, b) => Math.hypot(a[0] - S.x, (a[1] - S.y) * 2) - Math.hypot(b[0] - S.x, (b[1] - S.y) * 2)); return tr.slice(0, 1); };
const TUT = [
  // the intro, then the kit pick (as POPS does it: one idea a popup; NEXT between them)
  { id: 'intro', floor: 0, when: () => true, lines: [
    '...eeeee-kshhhh. there. connected.\n\nhold the line. it\'s 2400 baud. everything takes a second.',
    'this is OFFICEVERSE. not a place: a program. SYSOP wrote it in 1994. an office you walk around in, instead of a menu you scroll.',
    // (Greg, 2026-12-02: DIALING IN has him say "not a menu. it's a place": you call him on it)
    { ask: [['didn\'t you just say it was a place?', 'it\'s a program that\'s a place. keep up.']] },
    'the corps loved it. every one of them bought a copy and built their insides in it.',
    'then everybody stopped logging in, and nobody shut it off. those copies are still running. still wired to everything.',
    // (Greg, 2026-12-02: the back door joke's gone; the back door itself is the story: the patch)
    'that\'s SNEAKERNET. you dial into a corp\'s old OFFICEVERSE and walk right in. through my back door, once it works again.',
    'this one\'s SYSOP\'s own copy: the free demo, EPISODE 1. nothing in here is real, so mess up all you like.',
    // your question (Greg, 2026-12-01; docs/NEW_USER_COPY.md): a pick closes it, and his answer is the next line (tutLines)
    { ask: [['if i die in OFFICEVERSE, do i die in real life?', 'what do you think this is, a movie? you get booted out, and you breach the corp the old-fashioned way.\n\nand they ban the account. i have to make you a new one.'],
      ['are they going to charge me when the trial runs out?', 'don\'t worry about it. once my patch is in, that\'s taken care of.'],
      ['this looks worse than i remember. can we install graphics mods?', 'no. it\'s 1994 in there. those polygons are load-bearing.']] },
    'save your questions till we\'re done. where was i?',
    'right. it\'s turn based, like the old games. nothing moves till you do. take your time. i always did.',
  ] },
  // the kit pick, on THE LOADOUT (trainLoadout: it opens with the beat; his lines point at its parts)
  { id: 'kit', floor: 0, when: () => true, kit: true, act: 'pick GHOST LITE', done: () => S.kitPicked,
    hl: () => SCR && SCR.kitFor && SCR.tab === SCR.kitFor.indexOf('NK1') ? [LO_DIVE] : [LO_GHOST], lines: [
    'first, a kit. this is your LOADOUT. you\'ll see it at the start of every job.',
    'a tab up here for each kit.',
    'every kit is the same rows: an AUGMENT, TOOLS, SKILLS. touch one and the card down here says what it does.',
    'real pros build their own, from the skills and tools in their DECK. you get SYSOP\'s LITE kits: no augment, no tools. you find those on the way in.',
    'for the demo, take GHOST LITE. it\'s built for sneaking. then dive in.',
  ], at: { 0: () => [], 1: () => [LO_TABS], 2: () => [LO_CARD], 3: () => [LO_TOOLS] } },
  // (INT, Greg, 2026-12-01: what a real job costs you; the training never takes it. "a guard's grab" read wrong: they taser you)
  { id: 'start', floor: 0, when: () => true, lines: [
    'remember: in here you\'re NEW_USER. if they catch you, they ban the account. not you.',
    'on a real job you\'ve got INT, top right. a guard tasers you: that\'s one. a SCANNER\'s beam: one. run out and the job\'s over.',
    'in here nobody tasers anybody. get caught and you just go back a room.',
    'they added new controls in 1.4: a stick. press anywhere and it comes up under your finger. drag the way you want to go.',
    'WASD and the arrow keys still work. every step you take is a turn.\n\ngo on. walk around a bit.',
  ], at: { 1: HUD_INT }, act: 'take a few steps', hl: () => [], done: () => S.turn - S.tut.turn0 >= 3 },
  // (Greg, 2026-12-02: you try it as he tells you: a few steps, then a WAIT or two)
  { id: 'wait', floor: 0, when: () => true, lines: [
    'good. you can stand still, too. WAIT lets a turn go by: the WAIT button (·) in your tray, or space.',
  ], act: 'WAIT a couple of turns', hl: () => [{ hit: 'wait' }], done: () => (S.tut.waits || 0) >= 2 },
  { id: 'sign', floor: 0, when: () => true, lines: [
    'sometimes waiting\'s the best move there is.',
    'you can tap anything to see what it is: walls, doors, bots, signs.',
    'start with that sign on the wall (¶). SYSOP\'s rules. he loves it when people read the rules.',
  ], act: 'tap the sign (¶) to read it', hl: () => [EP1.signA], done: () => S.tut.read },
  { id: 'supply1', floor: 0, when: () => true, lines: [
    'SYSOP leaves supplies lying around. that R is a RE-UP.',
    'stand on it and hit ACTIONS. ACTIONS does whatever can be done right where you are.',
  ], at: { 0: () => [EP1.supply1] }, act: 'stand on the RE-UP (R), ACTIONS', hl: () => useAt(EP1.supply1, onIt), done: f => f.stations.get(EP1.supply1 + '').used },
  { id: 'toB', floor: 0, when: () => true, lines: [
    'a FLARE. a TOOL is one use each. it sits in your tray, down at the bottom.',
    'hang on to it. you\'ll want it in the next room.',
  ], at: { 0: () => [{ hit: 'gflare' }] }, act: 'through the door (+) to the next room', hl: () => [[9, 16]], done: () => inRect(EP1.B) },
  // (Greg, 2026-12-02: the FLARE at the start of the dark room, then the cover, one thing a popup, lit up)
  { id: 'dark', floor: 0, when: () => inRect(EP1.B), lines: [
    'dark in here. you can\'t see far in the dark. neither can they.\n\nthe dark is on your side.',
    'but you don\'t walk a room blind. a FLARE lights the whole floor for a few turns, right through the walls.',
  ], act: 'use your FLARE: tap it in the tray', hl: () => [{ hit: 'gflare' }], done: () => S.flare > 0 },
  { id: 'cover', floor: 0, when: () => true, lines: [
    'there. now: things to hide behind.',
    'a desk (▄) is HALF COVER. stand right next to it and it hides you from whoever\'s on the other side.',
    'a plant (Y) is FULL COVER. step into it, and only something right beside you can see you.',
    'a pillar (▪) blocks everything. nothing sees through it.',
    'step into cover and the line up top tells you which kind.',
  ], at: { 1: () => EP1.desks, 2: () => [EP1.plant], 3: () => [EP1.pillar], 4: MSG_ROW } },
  { id: 'cam', floor: 0, when: () => S.vis[EP1.cam1[1]][EP1.cam1[0]], lines: [
    'and that\'s why you light a room. see that? a CAM (¢). the red is where it\'s looking. it sweeps back and forth.',
    'two turns in its cone and it gets a good look. that\'s a box on your ALERT meter, up top.',
    // (Greg, 2026-12-02: what a tripped alarm does: trip(), and the job's pay: engine/snk_nodes.js SNK_NODE.rep)
    'fill all three and the ALARM trips. every bot on the floor comes for where you were, backup\'s on the clock, and the job pays less.',
    'in here, it just sends you back a room.',
    'your kit\'s passive, LOOP, buys you a turn: a CAM needs three looks, not two.',
    'keep to the desks. wait for it to swing away, then move.',
    // (Greg, 2026-12-02: PEEK here, where a door you can't see past first comes up; it's been on ACTIONS all along)
    'and once the FLARE\'s out: stand in a doorway, ACTIONS: PEEK. you lean out and look, without stepping out.',
  ], at: { 0: () => [EP1.cam1], 1: HUD_ALERT, 4: () => [{ hit: 'kit' }] }, act: 'get past the CAM: out the door at the top', hl: () => S.y >= 12 ? [EP1.doorCD] : [[27, 8]], done: () => S.fi === 0 && S.x >= 20 && S.y <= 11 },   // (past the CAM room: the hall up, or the guard post. Not "the GUARD's in sight": the FLARE shows him from the dark room)
  { id: 'guard', floor: 0, when: f => { const g = f.pats.find(p => p.guard); return g && S.vis[g.y][g.x]; }, lines: [
    'a GUARD (G). guards stand at a post and look around.',
    'this one hasn\'t looked around since \'99. on a real job they look around a lot more.',
    'get behind it, then ACTIONS: TAKE DOWN. or just step into it. it\'s out for a while, and your ALERT meter clears.',
    'from the front it\'s a fight: it still goes down, but it costs you INT. so, the back.',
  ], at: { 0: guardAt }, act: 'take the GUARD down from behind', hl: guardAt, done: f => f.pats.some(p => p.guard && p.ko > 0) },
  { id: 'toE', floor: 0, when: () => true, act: 'on down the hall to the next room', hl: () => S.x >= 19 ? [[19, 5]] : [[12, 5]], done: () => S.vis[EP1.chips[1]][EP1.chips[0]] },
  { id: 'chips', floor: 0, when: f => S.vis[EP1.chips[1]][EP1.chips[0]], lines: [
    'a SKILL BOOK (S). he leaves them lying around.',
    'read one and you learn a PASSIVE: always on, for the rest of the run. you\'ll find these in the corps too.',
    'this one\'s got two. ECHO: the floor\'s shape, and patrols near you, through the walls. TAGGED: mark a bot and see it anywhere.\n\neither one helps downstairs.',
    'tap your kit\'s name, top left, any time. it lists your passives and your tools.',
  ], at: { 0: () => [EP1.chips], 3: () => [{ hit: 'kit' }] }, act: 'read the SKILL BOOK (S): pick a passive', hl: () => useAt(EP1.chips), done: f => f.stations.get(EP1.chips + '').used },
  { id: 'stairs', floor: 0, when: () => true, lines: [
    'files are downstairs. they always are.',
    'stairs (▼): stand on them, then ACTIONS: DOWN. you come back up the same way.',
  ], act: 'go down the stairs (▼)', hl: () => useAt(EP1.stairs, onIt), done: () => S.fi === 1 },
  // (Greg, 2026-12-02: the TERMINAL's line was too long to see the room round it: two)
  { id: 'hack', floor: 1, when: () => true, lines: [
    'rule five\'s my favorite.\n\n...you\'ll notice there\'s no rule five on the wall.',
    'see that CAM? it\'s watching the way out. we could sneak past it.\n\nor we turn it off.',
    'a TERMINAL (T), over there. stand next to one, hit ACTIONS, and pick a command.',
    'each one\'s good for one command, then it locks you out. pick CAMS OFF.',
    'get to it behind the shelves and the desks, where the CAM can\'t see you.',
  ], at: { 1: () => [EP1.cam2], 2: () => [EP1.term], 3: () => [EP1.term] }, on: { 2: f => tutGlimpse(f, EP1.term) }, act: 'kill the CAM: the TERMINAL (T), CAMS OFF', hl: () => useAt(EP1.term), done: f => camAt(f, EP1.cam2).off > 0 },
  { id: 'toHall', floor: 1, when: () => true, act: 'out the door on (+)', hl: () => [EP1.doorL], done: () => S.vis[EP1.supply2[1]][EP1.supply2[0]] },
  { id: 'darts', floor: 1, when: f => S.vis[EP1.supply2[1]][EP1.supply2[0]], lines: [
    'another RE-UP. DARTS this time.',
    'a DART puts the nearest patrol you can see to sleep. quiet. it does wake up again.',
  ], at: { 0: () => [EP1.supply2] }, act: 'take the DARTS from the RE-UP (R)', hl: () => useAt(EP1.supply2), done: f => f.stations.get(EP1.supply2 + '').used },
  { id: 'toLoop', floor: 1, when: () => true, act: 'on through the next door (+)', hl: () => [[21, 3]], done: f => f.pats.some(p => !p.guard && S.vis[p.y][p.x]) },
  { id: 'patrol', floor: 1, when: f => f.pats.some(p => !p.guard && S.vis[p.y][p.x]), lines: [
    'a PATROL (P). bots. they\'ve been walking that loop since \'99.\n\nthey\'re tired. they\'re not blind.',
    'a patrol looks the way it walks: the orange. if it sees you, it chases. if it catches you, it costs you INT.',
    'ways past: wait for its back. take it down from behind, like the guard. or put it to sleep with a DART.',
    'or the vent (▫) in the corner: a duct under the floor. nothing sees you down there, but every step takes 2 turns.',
    // (Greg, 2026-12-02: KNOCK comes in here, as a way round a patrol; the training holds it back till now: actions())
    'and a new one: KNOCK. stand by a wall, or anything solid, and ACTIONS: KNOCK. the patrols near come to look. pull it off its loop, then go round.',
    // (Greg, 2026-12-02: the LOOT CACHE was never pointed out)
    'see the £ in the corner? a LOOT CACHE. whatever\'s in it counts if you get out. worth a detour.',
  ], at: { 0: patrolAt, 2: () => [{ hit: 'gdarts' }], 3: () => [EP1.vent], 5: () => [EP1.loot] }, act: 'get past the PATROL to the door at the bottom', hl: f => S.inDuct ? [] : [[28, 13], EP1.vent, ...(S.gear.some(g => g.key === 'darts' && g.n > 0) && f.pats.some(p => !p.guard && !(p.ko > 0) && S.vis[p.y][p.x]) ? [{ hit: 'gdarts' }] : [])], done: () => S.y >= 14 },
  { id: 'captcha', floor: 1, when: () => S.vis[EP1.captcha[1]][EP1.captcha[0]], lines: [
    'locked. a CAPTCHA DOOR (?). stand next to it, ACTIONS, and pick the right glyph. pick wrong and your ALERT goes up.',
    'he never could remember a password. somebody wrote it on a STICKY NOTE (n), back in the loop room. tap it to read it.',
  ], at: { 0: () => [EP1.captcha] }, act: 'open the CAPTCHA DOOR: the sticky note (n) has it', hl: () => S.tut.note ? useAt(EP1.captcha) : [EP1.note], done: f => !f.captcha.get(EP1.captcha + '').locked },   // (S.tut.note: you've read it, before this beat too: tutCheck)
  // (Greg, 2026-12-02: "the rule he banned me for" is gone from here: you don't upload in the demo)
  { id: 'payload', floor: 1, when: f => f.payload && S.vis[f.payload.y][f.payload.x], lines: [
    'there. the file ($). on a real job, that\'s the PAYLOAD: what you came in for.',
    'the second you take it, an ALARM starts counting down, top right.',
    'on a real job, when it hits zero, SECURITY comes in. more every few turns, and smarter than these old drones.\n\nso don\'t stick around.',
  ], at: { 0: () => [EP1.payload] }, act: 'take the file ($)', hl: () => [EP1.payload], done: () => S.have },
  // (Greg, 2026-12-02: the trail gets an arrow, and he says up front it's not the way out today)
  { id: 'out', floor: null, when: () => true, lines: [
    'go. ...don\'t run. well. run a little.',
    'see the dots (•)? your trail: the way you came in.',
    // (Greg, 2026-12-01: push the clean ways out; the bonuses are engine/snk_nodes.js SNK_NODE.rep)
    'on a real job, a good sneaker follows it back out their own door (⌂). that pays best. more if nobody saw you and nothing tripped.',
    'door too hot? go up. every corp has a ROOF. call the hover and hold out till it lands. it pays the same as the door.',
    'today, skip all that. take the FIRE EXIT (◘): out now, but loud. everybody hears it.',
  ], at: { 1: trailNear }, act: 'out the FIRE EXIT (◘)', hl: () => onIt(EP1.fire) || (S.fi === 0 && onIt([5, 21])) ? [{ hit: 'use' }] : S.fi === 1 ? [EP1.fire] : [[5, 21]], done: () => S.over },   // (Greg, 2026-12-01: the demo points at the fire exit; your door still ends it, if you went back up)
];
// the training's locks (Greg, 2026-11-25): a door shut till a beat's done ([door, floor, the beat])
const TUT_LOCKS = [[[9, 16], 0, 'supply1'], [[19, 17], 0, 'cover'], [[19, 5], 0, 'guard'], [EP1.doorL, 1, 'hack'], [[21, 3], 1, 'darts']];
const tutDone = id => S.tut && S.tut.done.has(id);
const tutLocked = (f, x, y) => !!S.tut && TUT_LOCKS.some(([[dx, dy], fl, id]) => dx === x && dy === y && S.floors[fl] === f && !tutDone(id));
const tutBeat = () => S.tut && TUT[S.tut.i];
// a beat's lines, one popup each (as POPS: one idea a popup), NEXT between them; after the last, its kit pick or its task
// A line can be your question (Greg, 2026-12-01): { ask: [[what you ask, his answer]...] }. It's a box titled with your
// handle, on your card's colors (host.you); pick one and it closes, and his answer is the next line. You have to pick
// (CLOSE is a wrong move: popClose).
function tutLines(b, i) {
  const last = i === b.lines.length - 1, l = b.lines[i];
  const next = () => { if (!last) { tutLines(b, i + 1); return draw(); } tutCheck(); draw(); };
  if (l && l.ask) {
    const you = GAME.you ? GAME.you() : { name: 'YOU' };
    S.popup = { title: you.name, titleFg: you.fg, titleBg: you.bg, line: '', plain: true, ask: true,
      opts: l.ask.map(([q, a], n) => [q, '', () => { if (l.ask.length > 1) S.tut.asked0 = n; S.popup = { title: 'DIALUP', kind: 'line', line: a, plain: true, opts: [[last ? 'OK' : 'NEXT', '', next]] }; draw(); }]) };   // (asked0: the end's questions ask it again)
    return;
  }
  const at = b.at && b.at[i] !== undefined ? b.at[i] : last ? b.hl : null;
  if (b.on && b.on[i]) b.on[i](F());
  // (beat: a GLIMPSE stays lit through the beat's lines)
  S.popup = { title: 'DIALUP', kind: 'line', line: l, plain: true, at, beat: b.id, opts: [[last ? 'OK' : 'NEXT', '', next]] };
  if (S.glimpse && !S.glimpse.pop) S.glimpse.pop = S.popup;   // (lit while this line's up: glimpseDraw)
}
// A GLIMPSE (Greg, 2026-12-02: F2 talks about a TERMINAL you can't see yet): the room round a thing, lit while
// DIALUP's line about it is up; click on and it fades back to dark (GLIMPSE_FADE). The thing stays seen, so its box
// goes on breathing. Nothing moves while he talks, so the lit map can stand in for S.vis till it goes.
const GLIMPSE_FADE = 350;
function tutGlimpse(f, [tx, ty]) {
  const ro = f.roomOf && f.roomOf.get(tx + ',' + ty), cells = ro ? ro.cells : [[tx, ty]], keep = S.vis, lit = keep.map(r => r.slice());
  for (const [x, y] of cells) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (inb(x + i, y + j)) lit[y + j][x + i] = true;   // (and its walls)
  f.seen[ty][tx] = true; S.vis = lit;
  S.glimpse = { keep, lit, pop: null, out: 0, cells: lit.flatMap((r, y) => r.map((v, x) => v && !keep[y][x] && !(x === tx && y === ty) ? [x, y] : null)).filter(Boolean) };
}
// each frame, after the map: the line's gone? the lit cells fade to the ground, then S.vis goes back. True: draw again.
function glimpseDraw(now) {
  const G0 = S.glimpse; if (!G0) return false;
  if (S.vis !== G0.lit) { S.glimpse = null; return false; }   // (a turn's look() took over)
  if (S.popup === G0.pop || (G0.pop && G0.pop.beat && isLine(S.popup) && S.popup.beat === G0.pop.beat)) return false;   // (the rest of its beat's lines too)
  if (!G0.out) G0.out = now;
  const k = Math.min(1, (now - G0.out) / GLIMPSE_FADE);
  if (k >= 1) { S.vis = G0.keep; S.glimpse = null; return true; }
  g.fillStyle = rgba(C.bg, k); for (const [x, y] of G0.cells) g.fillRect(L.ox + x * L.cw, L.oy + (MAP_Y + y) * L.ch, L.cw, L.ch);
  return true;
}
// DIALUP's lines, one popup each (NEXT, then OK), then `then`
function dialupSay(lines, then) {
  const go = i => { const last = i === lines.length - 1;
    S.popup = { title: 'DIALUP', kind: 'line', line: lines[i], plain: true, opts: [[last ? 'OK' : 'NEXT', '', () => { if (!last) go(i + 1); else then(); draw(); }]] }; };
  go(0);
}
// DIALUP's questions, at the end (Greg, 2026-12-01; docs/NEW_USER_COPY.md): a menu you come back to. Ask any; his
// answer, then the menu again, with what you've asked dimmed (boxRows p.dim). The last one ends it: the end screen
// (leave). It's your question box (tutLines' ask), so CLOSE is a wrong move here too (popClose).
const TUT_END_OPEN = ["that's the demo. got questions? ask. it's a local call."];
const TUT_END = [
  ['what are we doing all this for?', () => ["the patch. we get it onto SYSOP's board, and it goes out to every copy of OFFICEVERSE. my back door works again.",
    'then you dial into a real corp with the same login, and you sneak in instead of breaching it.']],
  // (asked at the start too, asked0 0: he's heard it)
  ['if i die in OFFICEVERSE, do i die in real life?', () => S.tut.asked0 === 0 ? ['...we did this one.', 'no. you get booted, and you breach it the old-fashioned way.\n\nand i make you a new account. again.']
    : [TUT[0].lines.find(l => l.ask && l.ask.length > 1).ask[0][1]]],
  ['i was having fun breaching corps the old way.', () => ['the old way. listen to you. click click tap. loot boxes. exotic skins out of a slot machine.',
    'you know what i did for DOOMSDAY II? stood in line at midnight. in the rain. went home and sat in the download queue till sunrise.\n\n2400 baud. the progress bar went backwards twice. i loved every minute of it.',
    'relax. you can still breach and tap all you want.\n\nbut a runner who knows a little history, who can actually sneak? that\'s worth something.']],
  // (Greg, 2026-12-02: the next job is only for the quest's run; played again from HOW TO PLAY, how to find a sneak)
  ['ok. let\'s get this show on the road.', () => GAME.onQuest && !GAME.onQuest() ? ['right. out on the NET, a ▼ next to a corp means it\'s got an OFFICEVERSE.', 'tap the corp and pick SNEAK. i\'ll call when you\'re in.']
    : ["right. the job: my patch, onto SYSOP's board.", "next run, his board's on your map: a ▼ next to a corp in sector 1. tap it and SNEAK. i'll call when you're in."], true],
];
function tutEnd(done) {
  const you = GAME.you ? GAME.you() : { name: 'YOU' }, asked = S.tut.endAsked = S.tut.endAsked || new Set();
  S.popup = { title: you.name, titleFg: you.fg, titleBg: you.bg, line: '', plain: true, ask: true, dim: asked,
    opts: TUT_END.map(([q, a, last], n) => [q, '', () => { asked.add(n); dialupSay(a(), last ? done : () => tutEnd(done)); }]) };
}
// after a look (and after an OK): the beat in hand. Not said yet and due: say it (or the kit pick). Said, and done (or
// nothing to do): on to the next, and check that one too.
function tutCheck() {
  if (!S.tut || S.over) return;
  const f = F();
  // the STICKY NOTE, read any time on F2 (a tap, READ NOTE: each checks after): the CAPTCHA beat points at the door
  if (S.info && S.fi === 1 && S.info.x === EP1.note[0] && S.info.y === EP1.note[1]) S.tut.note = true;
  for (let n = 0; n < TUT.length; n++) {
    const b = tutBeat(); if (!b) return;
    if (!S.tut.said) {
      if (S.popup || S.form || !(b.floor == null || b.floor === S.fi) || !b.when(f)) return;
      S.tut.said = true; S.cp = { fi: S.fi, x: S.x, y: S.y }; S.tut.turn0 = S.turn; S.tut.waits = 0;   // (turn0, waits: the walk and WAIT beats count from here)
      if (b.kit && !SCREEN) trainLoadout();   // (the kit pick: THE LOADOUT first, his lines over it)
      if (b.lines) { tutLines(b, 0); return; }
    }
    if (b.kit && !b.done(f) && !SCREEN) { trainLoadout(); return; }   // (gone without a pick: again)
    if (S.popup && (isLine(S.popup) || S.popup.ask)) return;   // (still on its popup, or your question)
    if (b.done && !b.done(f)) return;                   // (its task isn't done yet)
    S.tut.done.add(b.id); S.tut.i++; S.tut.said = false;
  }
}
// the task: DIALUP's small callout under the map, blocking nothing (coDraw). The kit pick's box doesn't stop it: it's
// what the task is about.
const taskOn = () => { const b = tutBeat(); return !!(S && S.tut && !S.over && S.tut.said && b && b.act && !S.popup && !S.form && b.done && !b.done(F())); };
// WHAT HE POINTS AT PULSES (Greg, 2026-12-02: as the game's trainings do it, engine/callouts.js buildTutorial: the
// thing itself grows and shrinks, in place of the old box round it). The beat in hand's targets: a map cell you've
// seen, a screen rect ({ sx, sy, w }: the HUD), or a button ({ hit }: found in the last frame's hits). drawFrame
// works them out first (PULSE), and put() draws whatever falls in one scaled round its middle.
// (The sizes: engine/callouts.js pulses a tile 0.045 and a pulse target 0.09; a map cell is small, so more.)
const PULSE_MS = 1100, PULSE_ONE = 0.12, PULSE_WIDE = 0.05;
let PULSE = [];
function tutTargets(f) {
  const b = tutBeat(); if (!b || !S.tut.said || S.over || helpOpen || (b.floor != null && b.floor !== S.fi)) return [];
  if (isLine(S.popup)) return S.popup.at ? S.popup.at(f) || [] : [];
  return !S.popup && b.hl && taskOn() ? b.hl(f) : [];
}
function tutPulseRects(f, lastHits, now) {
  if (!S || !S.tut) return [];
  const out = [];
  for (const t of tutTargets(f)) {
    if (Array.isArray(t)) { const [x, y] = t; if (S.vis[y][x] || f.seen[y][x]) out.push({ x, y: MAP_Y + y, w: 1, h: 1 }); }
    else if (t.hit) { const h = lastHits.find(h => h.id === t.hit); if (h) out.push({ x: h.x, y: h.y, w: h.w, h: h.h || 1 }); }
    else if (t.sx != null) out.push({ x: t.sx, y: t.sy, w: t.w, h: t.h || 1 });
  }
  const u = 1 - Math.cos(now / PULSE_MS * Math.PI * 2);
  for (const r of out) r.s = 1 + (r.w * r.h === 1 ? PULSE_ONE : PULSE_WIDE) * u;
  return out;
}
// caught in training (a patrol's grab, a full ALERT): back to where the last beat started. Nothing's lost.
function trainingCaught(why) {
  const cp = S.cp || { fi: 0, ...F().start };
  S.fi = cp.fi; S.x = cp.x; S.y = cp.y; S.inDuct = false; S.peek = null; S.heat = 0; S.slide = null;
  for (const f of S.floors) { f.trip = 0; for (const p of f.pats) { p.chase = 0; p.stun = 0; p.back = p.path && route(f, p.x, p.y, p.path[p.i][0], p.path[p.i][1]); } }
  say(why + ' back you go.', C.danger); flashT = performance.now(); SND.play('hurt'); S.caughtN = (S.caughtN || 0) + 1;   // (caughtN: sound.js skips the step back)
}
// THE BBS: SYSOP saw you (or you walked into him), or your INT ran out. Banned.
function banned(line) {
  S.over = { win: false, head: 'B A N N E D', sysop: /SYSOP/.test(line), lines: [line, 'SYSOP: "banned."', 'DIALUP: "i\'ll make a new one."'] };   // (3 lines, 32 wide: leave(). sysop: SNK.result)
}

// ---------- F2, F3: from the seed ----------
// one belt the other way (ROOT, beside it; the terminal's REVERSE BELTS does every belt on the floor)
function reverseBelt(f, b) { b.cells.reverse(); b.cells.forEach(([x, y], i) => f.beltAt.set(x + ',' + y, { b, i })); say('ROOT: the belt hums, stops, and runs the other way.', C.accent); tick(); look(); draw(); }
// FRIENDLY BEAMS: a unit in a beam is stunned 3 (SYSOP aside)
function beamStun(f, cells) { const on = new Set(cells.map(c => c + '')); for (const p of f.pats) if (!p.dead && !(p.ko > 0) && !p.sysop && on.has(p.x + ',' + p.y)) { if (!(p.stun > 0) && S.vis[p.y][p.x]) say('the SCANNER sweeps the ' + unitName(p) + '. stunned.', C.accent); p.stun = Math.max(p.stun || 0, 3); p.chase = 0; } }
// THE CEO'S OFFICE (Greg, 2026-11-24): a side room (one door), the best loot cache (rich finds), a big desk, a plant;
// a CAM inside, watching it (placed with the others: ceoCam). About 1 floor in 4 (B.ceo).
const CEO_FINDS = [['THE CEO\'S BONUS', 140], ['MERGER PLANS', 120], ['A GOLD CREDSTICK', 110], ['BOARD MINUTES', 95], ['THE SLUSH FUND', 160], ['A PRIVATE KEY', 130]];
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
// A STICKY NOTE, read (ACTIONS: READ NOTE, or a tap on one you can see): what it says, in a box (Greg, 2026-12-02: on the
// info line up top, nobody saw it). No turn. S.info too: the training's CAPTCHA beat counts it read (tutCheck).
function readNote(f, x, y) {
  S.info = infoAt(f, x, y); tutCheck();
  if (S.vis[y][x] && !S.popup) S.popup = { title: 'A STICKY NOTE', line: S.info.text, plain: true, read: true, opts: [] };
  draw();
}
// A SIGN, read (a tap): SYSOP's rule in a small box (Greg, 2026-12-02: on the info line, under DIALUP's prompt, nobody saw
// it). No turn. The training's sign beat counts RULE 1 read (S.tut.read).
function readSign(f, x, y) {
  const sg = f.signs.get(x + ',' + y);
  S.info = infoAt(f, x, y);
  if (S.tut && S.fi === 0 && x === EP1.signA[0] && y === EP1.signA[1]) S.tut.read = true;
  if (!S.popup) S.popup = { title: sg[0], line: sg[1], plain: true, read: true, opts: [] };
  draw();
}
function tryCaptcha(f, k) {
  const c = f.captcha.get(k), [x, y] = k.split(',').map(Number);
  S.popup = { title: 'CAPTCHA', must: true, line: 'which glyph opens it? (someone wrote it down: a STICKY NOTE somewhere.) wrong: +1 ALERT.', plain: true, opts: c.opts.map(g => [g, '', () => {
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
// GRAPPLE LVL 2 (Greg, 2026-11-26): from anywhere in THE TRASH, aim the GRAPPLE and tap the chute's end ▴ (or USE):
// up the chute to the floor above. Was: only standing on the spot you landed.
function canClimb(f) {
  return !!(lv(SNK_ITEMS.grapple, 'chute') && S.fi > 0 && f.trash && f.trashRoom && f.trashRoom.set.has(S.x + ',' + S.y) && !S.inDuct && S.gear.some(g => g.key === 'grapple' && g.n > 0));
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
  b.crushT = performance.now(); flashT = performance.now();
  say('the PRESS shoves you off the belt.', C.money);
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
const SNK_ITEMS = SNK.ITEMS;   // (data/items.js)
// SNK_CHIPS: data/chips.js's shape, one line each: [name, group, rarity, power, what it does, face (top, bottom),
// tip, its numbers]. Two groups: 'snkp' a PASSIVE, 'snkk' a LOADOUT (a KIT, as the game's KNIGHT and CARE PACKAGE:
// numbers.kit, with its passive and gear on the line, where the game's kits keep theirs in engine/deck.js). Power and
// faces are first guesses. Where each passive works (search for its key): pass('NP1') LOOP, tick; NP2 ROOT,
// chooseStation; NP3 HANDS I, act; NP4 SPRINTER, act; NP5 HIDDEN (was LOW PROFILE), tick (seenRange); NP6 NIGHT EYES, look
// (youDark); NP7 TURNCOAT, act; NP8 KNEE PADS, act; NP9 PAGER, draw (was EARS); NPA DODGE, dodged(); NPB COOL HEAD, setPassives;
// NPC TAGGED, tagUnit, look and draw; NPD REMOTE, draw (the info card's HACK); NPE SABOTEUR, actions and act (wreck);
// NPF ROOTKIT, stationMenu; NPG LONG ARM, draw (the info card's GRAB).
const SNK_CHIPS = SNK.CHIPS;   // (data/chips.js)
const KITS = Object.keys(SNK_CHIPS).filter(k => SNK_CHIPS[k][1] === 'snkk');
const PASSIVES = Object.keys(SNK_CHIPS).filter(k => SNK_CHIPS[k][1] === 'snkp');
// a passive's numbers, if it's one you have (null if not): if (pass('NP3')) ... pass('NP3').ko
const pass = k => S.passives.includes(k) ? SNK_CHIPS[k][7] : null;
const gearList = g => Object.entries(g).map(([k, n]) => itemName(SNK_ITEMS[k]) + ' x' + n).join(', ');
// You carry 2 kinds of gear at most (Greg, 2026-11-24): a RE-UP or VENDING only tops up what you have, and TURNCOAT's
// UNIFORM only comes if you have room. (A CUSTOM loadout's 2 slots, or a preset's 2 kinds: the same 2.)
const GEAR_SLOTS = 2;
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
const SKILL_TREES = SNK.TREES;   // (data/trees.js)
const EVERYONE_TOOLS = SNK.EVERYONE_TOOLS;   // (data/trees.js)
const toolTree = (key) => { const t = SKILL_TREES.find(t => t.tools.includes(key) || t.tools2.includes(key)); return t ? t.key : 'basic'; };   // (S.lvl2's key for a tool)
const PACK_INFO = SNK.PACK_INFO;   // (data/trees.js)
const TIER_COST = SNK.TIER_COST;   // (data/trees.js)
const NODES = {};
for (const t of SKILL_TREES) {
  NODES[t.root] = { tree: t, tier: 0, needs: [] };
  for (const B of [t.L, t.R]) B.forEach((id, k) => { NODES[id] = { tree: t, tier: k + 1, needs: [k ? B[k - 1] : t.root] }; });
  NODES[t.cap] = { tree: t, tier: 4, needs: [t.L[2], t.R[2]] };
}
for (const [id, n] of Object.entries(NODES)) { n.id = id; n.aug = n.tier === 2 || n.tier === 4; n.cost = TIER_COST[n.tier]; n.name = PACK_INFO[id] ? PACK_INFO[id][0] : SNK_CHIPS[id][0]; n.text = PACK_INFO[id] ? PACK_INFO[id][1] : SNK_CHIPS[id][4]; }
// In the game (the merge, step 5): the tree, the kit and the custom loadout live in the game's save (host.store: one
// key, save.snk), bought with the game's REP (host.rep). The demo keeps its own, in this browser.
let STORE = GAME.store ? (GAME.store.load() || {}) : null;
const storeSave = () => { if (GAME.store) GAME.store.save(STORE); };
let TREE = { rep: 0, owned: [] };
if (STORE) { if (Array.isArray(STORE.owned)) TREE.owned = STORE.owned.filter(k => NODES[k]); }
else try { const t = JSON.parse(localStorage.getItem('neon.sneakernet.tree')); if (t && Array.isArray(t.owned)) TREE = { rep: t.rep | 0, owned: t.owned.filter(k => NODES[k]) }; } catch (e) { /* none yet, or private mode */ }
if (TREE.owned.includes('NP1') && !TREE.owned.includes('NP5')) TREE.owned.push('NP5');   // (a save from before HIDDEN: LOOP was the root, so it had LOOP without the new root)
const saveTree = () => { if (STORE) { STORE.owned = TREE.owned.slice(); return storeSave(); } try { localStorage.setItem('neon.sneakernet.tree', JSON.stringify(TREE)); } catch (e) { /* private mode */ } };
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
  if (GAME.rep) { if (!GAME.rep.spend(n.cost)) return 'not enough REP: ' + n.cost + ' (you have ' + GAME.rep.have() + ').'; }   // (the game's REP)
  else { if (TREE.rep < n.cost) return 'not enough REP: ' + n.cost + '.'; TREE.rep -= n.cost; }
  TREE.owned.push(id); saveTree(); if (GAME.bought) GAME.bought(id, n.cost, TREE.owned.length); return n.name + ': yours.';   // (bought: the game's stats)
}
// a run's REP (finished, not the training or THE BBS): a placeholder, to tune
const runRep = () => S.have ? (S.alerts ? 25 : 40) : 5;
// the tree form (the DEV panel's; the game's is THE DRUM)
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
  $('tree-rep').textContent = GAME.rep ? 'REP: ' + GAME.rep.have() + '. tick one you can reach to buy it. skills are always on; augments go in a loadout.' + (treeMsg ? ' ' + treeMsg : '')
    : 'tick a skill to have it (and what it needs). no REP in the demo yet. skills are always on; augments go in a loadout.';
  $('tree-list').innerHTML = SKILL_TREES.map(t => '<div class="t-tree"><h3>' + t.name + ' · ' + treeCount(t) + '/8</h3><div class="t-grid">' + node(t.root, true)
    + [0, 1, 2].map(k => node(t.L[k]) + node(t.R[k])).join('') + node(t.cap, true) + '</div><p class="t-tools">TOOLS: ' + t.tools.join(', ').toUpperCase() + (treeCount(t) >= 1 ? ' (yours)' : ' (the first buy)')
    + '; then ' + t.tools2.map(k => SNK_ITEMS[k].name).join(', ') + (treeCount(t) >= 2 ? ' (yours)' : ' (the second)') + '</p></div>').join('');
  $('tree-form').hidden = false; if (S) S.form = true;
}
function closeTree() { $('tree-form').hidden = true; treeMsg = ''; if (S) { S.form = !$('kit-form').hidden; if (!S.training) { const g = S.gear; setLoadout(S.kit); S.gear = g; } draw(); } }   // (your skills now; your tools as they were)
const kitName = () => S.kit === 'CUSTOM' ? SNK.customName(custom) : S.training && TRAIN_LITE[S.kit] ? TRAIN_LITE[S.kit].name : SNK_CHIPS[S.kit][0];
// the kit, on the message line (Greg, 2026-12-04: the whole list didn't fit): only its augments; the rest is in YOUR KIT
const kitAugs = () => S.passives.filter(k => NODES[k] && NODES[k].aug);
const kitLine = () => (kitAugs().map(k => SNK_CHIPS[k][0]).join(' + ') || 'no augment') + '.';
// your skills, always on; plus a kit's or your own picks. The tree's packs: yours, and any a kit lends.
function applyKit(extra, lentPacks) {
  S.passives = [...new Set([...ownedSkills(), ...extra.filter(k => !k.startsWith('pk:'))])];
  S.lentPacks = (lentPacks || []).map(k => k.slice(3)); S.lvl2 = lvl2Now(); setPassives();
}
function setLoadout(k) {
  if (k === 'CUSTOM') return setCustom();
  const lo = SNK_CHIPS[k][7]; S.kit = k; applyKit([lo.aug || lo.passive, ...(lo.lend || [])], (lo.lend || []).filter(x => x.startsWith('pk:')));
  S.gear = Object.entries(lo.gear).map(([key, n]) => ({ key, n }));
  if (STORE) { STORE.kit = k; storeSave(); } else try { localStorage.setItem('neon.sneakernet.kit', k); } catch (e) { /* private mode */ }
}
// THE CUSTOM LOADOUT (Greg, 2026-11-24): 2 passives (not the same one twice) and 2 gear slots. A slot gives the item's
// stack (SNK_ITEMS: as many as a preset gives); the same item in both slots: twice as many. CHARGE too (Greg, 2026-11-27).
// Remembered (neon.sneakernet.custom).
// (batch J: the augments are the ones you own, or none ('-'); the tools, the ones your trees have unlocked)
const CUSTOM_GEAR = Object.keys(SNK_ITEMS);   // (all of them: was all but the loud ones, CHARGE)
const customTools = () => toolsUnlocked().filter(k => CUSTOM_GEAR.includes(k));
let custom = { p: ['-', '-'], g: ['flare', 'noise'] };
// the game's save again (each time it opens: SNK.start, SNK.openDrum), so a wipe or a reload of the save mid-session shows
function storeReload() {
  if (!GAME.store) return;
  STORE = GAME.store.load() || {};
  TREE.owned = (Array.isArray(STORE.owned) ? STORE.owned : []).filter(k => NODES[k]);
  const c = STORE.custom; custom = c && Array.isArray(c.p) && Array.isArray(c.g) ? c : { p: ['-', '-'], g: ['flare', 'noise'] };
}
if (STORE) { const c = STORE.custom; if (c && Array.isArray(c.p) && Array.isArray(c.g)) custom = c; }
else try { const c = JSON.parse(localStorage.getItem('neon.sneakernet.custom')); if (c && Array.isArray(c.p) && Array.isArray(c.g)) custom = c; } catch (e) { /* none yet, or private mode */ }
function customFix() {   // (what you no longer own drops out)
  custom.p = custom.p.map(k => ownedAugs().includes(k) ? k : '-'); if (custom.p[0] !== '-' && custom.p[0] === custom.p[1]) custom.p[1] = '-';
  custom.g = custom.g.map(k => customTools().includes(k) ? k : customTools()[0]);
}
function setCustom() {
  customFix(); S.kit = 'CUSTOM'; applyKit(custom.p.filter(k => k !== '-'));
  const g = {}; for (const k of custom.g) g[k] = (g[k] || 0) + SNK_ITEMS[k].stack;
  S.gear = Object.entries(g).map(([key, n]) => ({ key, n }));
  if (STORE) { STORE.kit = 'CUSTOM'; STORE.custom = custom; storeSave(); }
  else try { localStorage.setItem('neon.sneakernet.kit', 'CUSTOM'); localStorage.setItem('neon.sneakernet.custom', JSON.stringify(custom)); } catch (e) { /* private mode */ }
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
// the nearest way out for a patrol (FIRE DRILL): a fire exit or chute on the floor, else the stairs up
function ringRoom(f, o) {
  S.ring = false;
  const at0 = phoneAt(f, o);
  const d = bfs(f, at0[0], at0[1]), units = f.pats.filter(p => !p.dead && !(p.ko > 0) && !(p.blind > 0) && !p.leave && d[p.y][p.x]);
  const p = units.sort((a, b) => d[a.y][a.x] - d[b.y][b.x])[0];
  if (!p) { say('the phone rings. nobody comes.', C.mid); return draw(); }
  p.chase = Math.max(12, d[p.y][p.x] + 4); p.lx = at0[0]; p.ly = at0[1]; p.stun = 0;
  say('the phone rings. a ' + unitName(p) + ' goes to answer it.', C.accent); draw();
}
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
  // a set floor's RE-UP (EPISODE 1: Greg, 2026-12-01, in place of its SUPPLY DROPs): its one tool, new to you or not
  if (kind === 'R' && (f.stations.get(key) || {}).gear) { const st = f.stations.get(key), it = SNK_ITEMS[st.gear], have = gear(st.gear), room = have || S.gear.length < GEAR_SLOTS;
    return { title: 'RE-UP', line: room ? 'one tool in it. tap it to take it.' : 'no room: ' + GEAR_SLOTS + ' kinds of tool at most.', opts: room ? [['+' + st.n + ' ' + itemName(it), itemDesc(it), () => { if (have) have.n += st.n; else S.gear.push({ key: st.gear, n: st.n }); say('RE-UP: +' + st.n + ' ' + itemName(it) + '. it\'s in the tray.', C.green); }]] : [] }; }
  if (kind === 'R') return { title: 'RE-UP', line: 'one of these.', opts: [
    ['+1 INT', 'INT ' + S.int + '/' + S.intMax, () => { S.int = Math.min(S.intMax, S.int + 1); say('RE-UP: +1 INT.', C.green); }],
    ...S.gear.map(({ key: k }) => ['+1 ' + SNK_ITEMS[k].name, 'you have ' + gear(k).n, () => { gear(k).n++; say('RE-UP: +1 ' + SNK_ITEMS[k].name + '.', C.green); }])] };
  if (kind === 'B') return { title: 'BAG SWAP', line: 'your loadout for another (all new).', opts: loadoutOpts(S.kit) };
  // A CHIP RACK: 2 passives you don't have (its own draw, from the seed); take one and it's yours for the run
  // a CHIP RACK (Greg, 2026-11-25): 2 skills you don't have and 1 augment, any (the tree's); pick one, yours for the
  // rest of the run, on top of your loadout (its 2 augments too). A set floor's rack: its own chips.
  if (kind === 'Q') { const st = f.stations.get(key), rr = rngFrom(hashStr(S.seed + ':chip:' + key + ':' + S.fi)), not = k => !S.passives.includes(k);
    const skills = Object.keys(NODES).filter(k => !k.startsWith('pk:') && !NODES[k].aug), augs = Object.keys(NODES).filter(k => NODES[k].aug);
    const pick = st.chips || (st.chips = [...shuffled(skills, rr).filter(not).slice(0, 2), ...shuffled(augs, rr).filter(not).slice(0, 1)]);
    return { title: 'SKILL BOOK', line: 'pick one: yours for the rest of the run, on top of your loadout.', opts: pick.filter(not).map(k => [SNK_CHIPS[k][0] + (NODES[k] && NODES[k].aug ? ' (augment)' : ' (skill)'), SNK_CHIPS[k][4], () => { S.passives.push(k); setPassives(); say('LEARNED: ' + SNK_CHIPS[k][0] + '. ' + SNK_CHIPS[k][6], C.rare); }]) }; }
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
// (Greg, 2026-12-04: a list, a line each, sorted and colored by tree: the augments, the skills, the tools; tap one for
// what it does, shown over the list. p.mine: boxRows and boxDraw draw it so)
function openKit() {
  const NT = SKILL_TREES.length, treeOf = k => NODES[k] ? SKILL_TREES.indexOf(NODES[k].tree) : NT;
  const toolOf = k => { const i = SKILL_TREES.findIndex(t => t.tools.includes(k) || t.tools2.includes(k)); return i < 0 ? NT : i; };
  const tcol = i => i < NT ? C[SNK.TREE_COLS[i]] || C.text : C.text, byTree = fn => (a, b) => fn(a) - fn(b);
  const augs = kitAugs().sort(byTree(treeOf)), skills = S.passives.filter(k => !augs.includes(k)).sort(byTree(treeOf));
  const items = augs.map(k => ['AUG', SNK_CHIPS[k][0], tcol(treeOf(k)), SNK_CHIPS[k][4]])
    .concat(skills.map(k => ['SKILL', SNK_CHIPS[k][0], tcol(treeOf(k)), SNK_CHIPS[k][4]]))
    .concat([...S.gear].sort(byTree(g => toolOf(g.key))).map(g => ['TOOL', itemName(SNK_ITEMS[g.key]) + ' x' + g.n, tcol(toolOf(g.key)), itemDesc(SNK_ITEMS[g.key])]))
    .concat(GAME.tally ? [] : SNK_FEATS.map(ft => ['FEAT', ft.name + (REC.done.includes(ft.id) ? ' (done)' : ' (' + Math.min(ft.n, REC.stats[ft.stat] || 0) + '/' + ft.n + ')'), C.rep, ft.text + (ft.title ? ' title: ' + ft.title + '.' : '')]));
  S.popup = { title: 'YOUR KIT: ' + kitName(), mine: items, sel: 0, line: '', opts: items.map(it => [it[1], it[3]]) };   // (the feats: batch C)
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
  if (p.mine) { p.sel = i; POP.focus = i; return draw(); }   // (YOUR KIT: that one's text, over the list)
  if (p.plain) { S.popup = null; return p.opts[i][2](); }   // (the ACTIONS menu: each does its own turn)
  p.opts[i][2]();
  // ROOT: a terminal gives more picks (the same turn's worth: one tick for all of them)
  p.n = (p.n || 0) + 1;
  if (p.kind === 'T' && pass('NP2') && p.n < pass('NP2').picks) { f.stations.get(p.key).used = true; p.opts.splice(i, 1); p.line = 'ROOT: one more.'; look(); return draw(); }
  if (p.keep) { S.popup = null; tick(); look(); return draw(); }   // (VENDING: not spent; each go a turn)
  f.stations.get(p.key).used = true; S.popup = null;
  // (a LOOT CACHE you've taken from is gone: Greg, 2026-11-24)
  if (p.kind === 'L') { const [x, y] = p.key.split(',').map(Number); set(f, x, y, '.'); f.stations.delete(p.key); }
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
const HOVER_TURNS = 6;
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
function toggleClock() { clockOff = !clockOff; devCheat(); say(clockOff ? 'the clock is paused: no trace, no alarm countdown.' : 'the clock is running.', C.money); draw(); }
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
    S.x = p.x; S.y = p.y; p.x = mx; p.y = my; S.fi = fi; S.floorT = performance.now(); floorWipe(); floorClock(there);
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
const KNOCK_ON = new Set(['#', 'r', 'p', 'u', 'm', 'q', 'h', 'd', '=', 'j', '[', ']', 'x', 'w', 'V', 'C', 'T', '7', 'Z', 'J']);
const knockable = c => KNOCK_ON.has(c);
const KNOCK_RANGE = 8;   // (as the cones measure: across, rows count double. LOUD KNOCK: 14, a NOISE's)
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
// In the game's shape (data/feats.js: id, name, text, stat, n, title, say), so they port as lines. In the game they stay
// hidden till SNEAKERNET is unlocked. Here: a record of its own (neon.sneakernet.record: the numbers, and the feats done),
// kept in this browser; the training counts only for its own feat (as the game's practice runs don't count).
// The CARDBOARD feat (hide in a box: sneakernet/data/feats.js) counts here.
const SNK_FEATS = SNK.FEATS;   // (data/feats.js)
const REC = (() => { try { return JSON.parse(localStorage.getItem('neon.sneakernet.record')) || {}; } catch (e) { return {}; } })();
REC.stats = REC.stats || {}; REC.done = REC.done || [];
// add to a number (or, best: keep the higher), then any feat it finishes: done, and said
function tally(stat, v = 1, best = false) {
  if (S && S.training && stat !== 'infTrained') return;
  if (S && S.cheat) return;   // (THE SHELL's cheats, SNK.dev: the run counts for nothing)
  if (GAME.tally) return GAME.tally(stat, v, best);   // (in the game: its record and its feats, THE BOARD's: engine/snk_host.js)
  const was = REC.stats[stat] || 0, now = best ? Math.max(was, v) : was + v;
  if (now === was) return;
  REC.stats[stat] = now;
  for (const ft of SNK_FEATS) if (ft.stat === stat && now >= ft.n && !REC.done.includes(ft.id)) {
    REC.done.push(ft.id); flashT = performance.now();
    say('FEAT: ' + ft.name + '.' + (ft.title ? ' title: ' + ft.title + '.' : ''), C.money);
  }
  try { localStorage.setItem('neon.sneakernet.record', JSON.stringify(REC)); } catch (e) { /* private mode */ }
}
let runCount = 0;
const LAYER_FROM = 0.75;   // (how often a sneak from inside a corp gets the layer you left as a floor: Greg, 2026-12-04)
function newRun(seed, opts = {}) {
  // (a set run: EP1, the training; BBS, the real heist. Their floors are made by hand: SET_RUNS)
  // opts.floors: how many (2 to 4; default 3: a corp's building, by its level: engine/snk_nodes.js). The last has the
  // payload. opts.name: whose building (the opening line).
  const sr = SET_RUNS[seed], nf = Math.max(2, Math.min(4, opts.floors || 3));
  const floors = sr ? sr.floors.map(fn => fn()) : [floorOne(seed), ...Array.from({ length: nf - 1 }, (_, i) => floorGen(seed, i + 2, i + 2 === nf))], roof = sr ? null : floorRoof(seed);
  // from inside a corp (opts.layer: the game's layer you left; engine/snk_nodes.js snkLayerOf; Greg, 2026-12-04): 3 in
  // 4, F1 is THE LAYER laid out as it (SKELETON KEY, CROWBAR: in at your door, down at its real node), or for SAFE MODE
  // the bottom floor is (gen.js floorLayer's L). A draw of its own, so the floors otherwise come out as they did.
  if (!sr && opts.layer && rngFrom(hashStr(seed + ':fromlayer'))() < LAYER_FROM) {
    if (opts.crash) floors[floors.length - 1] = floorLayer(seed, floors.length, Object.assign({}, opts.layer, { at: 'vault' }));
    else floors[0] = floorLayer(seed, 1, Object.assign({}, opts.layer, { at: 'top' }));
  }
  if (!sr && floors.length > 2) secondPayload(seed, floors[1]);   // (batch L1: now and then a second payload, on F2; not when F2 is the last)
  S = { seed, floors, roof, onRoof: false, fi: 0, x: floors[0].start.x, y: floors[0].start.y, int: MAX_INT, turn: 0, alarm: 0, have: false, alerts: 0,
    msg: sr ? sr.msg : (opts.name ? opts.name + '. ' : 'SNEAKERNET. ') + 'in by the door. the payload is on F' + floors.length + '.' + (floors.length > 2 && floors[1].payload ? ' and one on F2.' : ''), msgCol: C.accent, msgT: performance.now(), floorT: performance.now(), info: null, mode: 'pad',
    gear: [], heat: 0, heatMax: HEAT_MAX, quiet: 0, flare: 0, uniform: 0, over: null, vis: null, inDuct: false,
    training: seed === 'TRAINING', bbs: seed === 'BBS', envelope: seed === 'BBS', account: opts.account || 'NEW_USER' };   // (account: THE BBS's sock puppet, NEW_USER2 after a ban: engine/forty.js)
  S.runN = ++runCount;   // (a run of its own, the same seed again too: sound.js starts fresh)
  if (S.bbs && S.account !== 'NEW_USER') S.msg += ' (you: ' + S.account + '. the old one got banned.)';
  // SAFE MODE (the game's CRASH chip; engine/snk_nodes.js snkCrash, Greg 2026-12-04): you died in the corp and came to
  // on its bottom floor. No payload anywhere; up to F1 and out your own door, the one way out (use: the FIRE EXIT and
  // THE ROOF won't open). Out is the win (leave).
  if (opts.crash) {
    S.crash = true; for (const fl of floors) fl.payload = null;
    S.fi = floors.length - 1; { const a = floors[S.fi].up || floors[S.fi].start; S.x = a.x; S.y = a.y; }
    S.msg = 'SAFE MODE: you came to on F' + floors.length + '. up to F1, out your own door. nothing else opens.'; S.msgCol = C.danger;
  }
  if (S.training) {   // (no loadout to pick: the gear and a passive come on the way. GHOST under the hood, not remembered as your pick)
    S.kit = 'NK1'; S.passives = []; setPassives(); S.gear = [];   // (round 2: nothing to start; a FLARE, a passive and DARTS come on the way)
    S.tut = { i: 0, said: false, done: new Set() }; S.cp = { fi: 0, x: S.x, y: S.y };
    helpOpen = false;   // (DIALUP does the telling here: the help doesn't open on its own)
    $('kit-form').hidden = true;   // (a loadout form still open from the run before: gone)
  } else {
    helpOpen = !helpSeen();   // (the first run that isn't the training: the help, once it's dived into)
    let kit = KITS[0]; try { const k = STORE ? STORE.kit : localStorage.getItem('neon.sneakernet.kit'); if (KITS.includes(k) || k === 'CUSTOM') kit = k; } catch (e) { /* private mode */ }
    setLoadout(kit); if (GAME.canvas) openScreen('loadout'); else openLoadouts();   // (in the game: THE LOADOUT; the demo's form in Node)
  }
  floorClock(F());
  devCheat();   // (show all or the stopped clock on: the run counts for nothing)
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
const SHAKE_MS = 300, SHAKE_CELLS = 0.6;   // (how long, and how far: drawFrame's own, or the game's shake through the host)
let shakeT = -1e9;
function deny(text) {
  flashT = performance.now(); if (text) say(text, C.danger);
  if (GAME.deny) GAME.deny(); else if (GAME.shake) GAME.shake(SHAKE_CELLS, SHAKE_MS, 'no'); else shakeT = flashT;   // (in the game: its one wrong-move shake, data/fx.js deny; on its own, its own)
  CO.nudge = performance.now();   // (DIALUP's callout shakes too: the game's T.nudge)
  if (GAME.sound) GAME.sound('deny');   // (in the game: its deny)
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
  else if (S.tut) S.tut.waits = (S.tut.waits || 0) + 1;   // (the training's WAIT beat counts them)
  const f = F();
  S.boxMoved = false;   // (BOX WALK: set again below if you carry it this step)
  if (dx || dy) {
    const nx = S.x + dx, ny = S.y + dy, c = at(f, nx, ny);
    if (S.inDuct) { if (!ductLink(f, S.x, S.y, nx, ny)) { say('the duct doesn\'t go that way.', C.mid); return draw(); } }
    else if (c === 'o' && edgeTool()) { const k = edgeTool(); spend(k); S.x = nx; S.y = ny; return roofOut('down the side on your ' + SNK_ITEMS[k].name); }   // (ROPE or GRAPPLE at LVL 2: Greg, 2026-11-27)
    else if (c === 'o') { S.x = nx; S.y = ny; fellNow(); S.over = { win: false, head: 'F E L L', lines: ['you stepped off the edge of the roof.', 'a long way down. turns: ' + S.turn] }; return draw(); }   // (THE ROOF's open edge: Greg, 2026-11-24)
    else if (pass('NPE') && sabotageTargets(f).some(a => a.cam ? a.cam.x === nx && a.cam.y === ny : a.arm && f.arm.x === nx && f.arm.y === ny)) return wreck(f, sabotageTargets(f).find(a => a.cam ? a.cam.x === nx && a.cam.y === ny : a.arm));   // (SABOTEUR: step into it. Not a PRESSURE TILE: stepping on one sets it off; WRECK it from beside it)
    else if (!T[c].walk) { say(c === 'p' ? 'a pillar.' : c === 'x' ? 'a crate.' : 'a wall.', C.mid); SND.play('bump'); return draw(); }
    else if (c === '+' && tutLocked(f, nx, ny)) return tutNo('locked.', 'not yet.');   // (a training lock: TUT_LOCKS)
    else if (c === '+' && !doorOpen(f, nx, ny) && lockAt(f, nx, ny)) { const l = lockAt(f, nx, ny); if (l.room.has(S.x + ',' + S.y)) { unlock(f, nx, ny); say('it opens from this side.', C.text); tick(); look(); return draw(); } say('locked.' + (pass('NPT') ? ' ACTIONS: PICK LOCK.' : ' a LOCKPICK would do it.'), C.money); SND.play('locked'); return draw(); }   // (batch G3: from inside, it opens)
    else if (c === '+' && !doorOpen(f, nx, ny) && captchaAt(f, nx, ny)) { say('locked: a CAPTCHA. ACTIONS: try it.', C.money); SND.play('locked'); return draw(); }   // (no turn: you just found it's locked)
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
  if (f.payload && S.x === f.payload.x && S.y === f.payload.y && S.bbs) { if (S.envelope) { S.envelope = false; S.dropped = true; f.payload = null; say('credstick in the tray. now out.', C.money); } }   // (THE BBS: a heist in reverse. No alarm)
  else if (f.payload && S.x === f.payload.x && S.y === f.payload.y && !S.have) takePayload(f);
  else if (!S.over && (dx || dy)) {
    const c = at(f, S.x, S.y);
    if (c === 'v') say(S.inDuct ? 'a vent. USE climbs out.' : 'a vent. USE drops into the duct.', C.rare);
    else if (S.inDuct) { /* (under the floor: what's up there isn't yours to use) */ }
    else if ('<>EFK'.includes(c)) say(INFO[c][0].toLowerCase() + '. USE ' + (c === '<' ? 'goes up.' : c === '>' ? 'goes down.' : 'leaves.'), C.accent);
    else if ('LRBQ'.includes(c) && f.stations.get(S.x + ',' + S.y) && !f.stations.get(S.x + ',' + S.y).used) say(INFO[c][0].toLowerCase() + '. ACTIONS: use it.', C.accent);   // (one you walk over)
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
  // the trail drawn is the way in (Greg, 2026-12-01): each floor's, as long as it is now. f.trail goes on growing (a
  // WATCHDOG follows it to you); the draw stops at trailIn.
  if (!S.have) for (const g of [...S.floors, S.roof]) if (g) g.trailIn = (g.trail || []).length;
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
    if (c.off > 0) { if (!--c.off) c.backT = performance.now(); continue; }   // (a TERMINAL or an EMP turned it off; backT: back on, it decrypts in: camLook)
    if (c.rest > 0) { c.rest--; continue; }
    if (!c.fixed) { c.a0 = c.a; c.aT = performance.now(); c.k++; c.a = c.base + Math.sin(c.k * Math.PI / 4) * (Math.PI / 3); }   // (a fixed CAM, a set floor's, doesn't turn; a0, aT: its cone swings over, drawFrame)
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
      // (p.sawT: the turn it last saw you; this turn, it's chasing: drawFrame unitLook)
      if (sees) { const fresh = !p.chase; p.chase = 8; p.sawT = S.turn; S.quiet = 0; p.lx = S.x; p.ly = S.y; if (fresh) heatUp(f, 'a PATROL saw you. it\'s coming.'); }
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
        // SYSOP at his own CAPTCHA DOOR, still locked: he turns back to his desk (Greg, 2026-12-02: he stood in it, every
        // time you opened it). Solved, he's out on his whole round.
        if (p.sysop && !p.loop && at(f, ...p.path[ni]) === '+' && !doorOpen(f, ...p.path[ni]) && captchaAt(f, ...p.path[ni])) { p.d = -p.d; ni = p.i + p.d; }
        const [nx, ny] = p.path[ni];
        if (patStep(f, p, nx, ny)) p.i = ni;   // (a crate in the way: it waits; a closed door: it opens it)
      }
      // (batch I1) the HOLO: the first patrol to see it raises the ALERT; one that gets to it, it flickers out
      if (f.holo && !p.sysop) { if (p.x === f.holo.x && p.y === f.holo.y) { f.holo = null; say('the HOLO flickers out.', C.mid); } else if (!f.holo.seen && inCone(f, p.x, p.y, Math.atan2(p.fy, p.fx), PAT_HALF, PAT_RANGE, f.holo.x, f.holo.y)) { f.holo.seen = true; p.chase = 6; p.lx = f.holo.x; p.ly = f.holo.y; heatUp(f, 'a PATROL saw the HOLO.'); } }
      // a SNARE: the first one in springs it; anything in it while it's sprung is stuck
      { const s = f.snares && f.snares.get(p.x + ',' + p.y); if (s) { if (s.t == null) { s.t = lv(SNK_ITEMS.snare, 'turns'); pop(p.x, p.y); if (S.vis[p.y][p.x]) say('SNARE: got one.', C.accent); } p.stun = Math.max(p.stun || 0, s.t); p.chase = 0; break; } }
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
// USE: stairs, the ways out
const canUse = f => { const c = at(f, S.x, S.y); return c === 'v' || (!S.inDuct && ('<>EFK'.includes(c) || !!stationBeside(f) || !!doorBeside(f))); };
function use() {
  if (S.over) return;
  const aim0 = S.aim; S.peek = null; S.aim = null; S.ring = false;   // (USE is doing something: no more leaning out, no call to place)
  const f = F(), c = at(f, S.x, S.y);
  if (c === 'v') { S.inDuct = !S.inDuct; say(S.inDuct ? 'down into the duct. nothing sees you. 2 turns a step.' : 'up and out of the vent.', C.rare); tick(); look(); return draw(); }
  if (S.inDuct) { say('in a duct: climb out at a vent.', C.mid); return draw(); }
  // THE ROOF: up from F1's roof stairs; down from the roof's hut, back to them. The pad: call the hover, then board it.
  if (S.crash && ((c === '<' && !S.onRoof && S.fi === 0) || c === 'F')) return deny("SAFE MODE: it won't open. your own door, F1.");   // (SAFE MODE: only your own door)
  if (c === '<' && !S.onRoof && S.fi === 0) { S.onRoof = true; S.floorT = performance.now(); floorWipe(); const n = F(); S.x = n.down.x; S.y = n.down.y; floorClock(n); say('up and out: THE ROOF.', C.accent); tick(); look(); return draw(); }
  if (c === '>' && S.onRoof) { S.onRoof = false; S.floorT = performance.now(); floorWipe(); const n = F(); S.x = n.roofAt.x; S.y = n.roofAt.y; floorClock(n); say('back down to F1: ' + n.name + '.', C.accent); tick(); look(); return draw(); }
  if (c === 'H' && S.onRoof) {
    if (S.hoverReady) return leaveBy('roof', S.alerts ? 'O F F   T H E   R O O F' : 'C L E A N   J O B', S.have ? 'the hover lifts you off the roof, with it.' + (S.alerts ? '' : ' nobody saw a thing.') : 'off the roof by hover, empty handed.');
    if (!(S.hover > 0)) return callHover(f);
    say('the hover\'s coming: ' + S.hover + ' turns. hold out.', C.money); return draw();
  }
  if (c === '>' && S.tut && !tutDone('chips')) return tutNo('not yet.', 'the skill book first.');   // (the training: the stairs wait for the SKILL BOOK)
  if (c === '>') { S.fi++; S.floorT = performance.now(); floorWipe(); const n = F(); S.x = n.up.x; S.y = n.up.y; floorClock(n); say('down to F' + (S.fi + 1) + ': ' + n.name + '.', C.accent); tick(); look(); return draw(); }
  if (c === '<') { S.fi--; S.floorT = performance.now(); floorWipe(); const n = F(); S.x = n.down.x; S.y = n.down.y; floorClock(n); say('up to F' + (S.fi + 1) + ': ' + n.name + '.', C.accent); tick(); look(); return draw(); }
  if (c === 'E') return leaveBy('door', S.have ? (S.alerts ? 'O U T' : 'C L E A N   J O B') : 'O U T', S.have ? (S.alerts ? 'out the way you came, with it. they saw you, though.' : 'in and out the same door, with it. nobody saw a thing.') : 'out, empty handed.');
  if (c === 'F') return leaveBy('fire', 'L O U D   E X I T', S.have ? 'out the fire exit, with it. every daemon heard.' : 'out the fire exit, empty handed. loud.');
  // THE CHUTE: down into THE TRASH, a floor below (no trash room: the stairs up there). Not a way out any more.
  if (aim0 === 'GRAPPLE' && canClimb(f)) { return grappleUp(); }   // (GRAPPLE LVL 2: up the chute, from anywhere in THE TRASH)
  if (c === 'K' && S.fi + 1 < S.floors.length) { tally('chute'); S.fi++; S.floorT = performance.now(); floorWipe(); const n = F(), at0 = n.trash || n.up; S.x = at0.x; S.y = at0.y; floorClock(n); say('down the chute. you land in THE TRASH.', C.accent); tick(); look(); return draw(); }
  { const sb = stationBeside(f); if (sb) return openStation(f, sb.key, sb.st); }
  { const d = doorBeside(f); if (d) { f.open.delete(d + ''); say('you close the door.', C.text); tick(); look(); return draw(); } }
  say('nothing to USE here. (stairs, a way out, a station)', C.mid); draw();
}
// ACTIONS (Greg, 2026-11-24): the tray's one contextual button. Everything you can do right here, right now, as
// [label, note, do it, short label]: what you stand on (stairs, a way out, a vent), a station or an open door beside
// you, a PEEK each way there's an edge to lean round (peekDirs, worked out in look()), a CAM or the SCANNER beside you
// to wreck (SABOTEUR). One: the button is that thing. More: it opens a menu of them (a plain popup).
const STATION_NAME = { '7': 'SLOTS', Z: 'ORACLE', J: 'JUNCTION', O: 'TELEPORT', T: 'TERMINAL', L: 'LOOT CACHE', R: 'RE-UP', B: 'BAG SWAP', Q: 'SKILL BOOK', V: 'VENDING', C: 'COFFEE' };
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
  // THE PAYLOAD beside you: take it from there, a turn, as stepping on it does (Greg, 2026-12-02: it could be walked
  // over but not used from next to it). THE BBS: the credstick into the tray.
  if (f.payload && !S.have && D4.some(([i, j]) => f.payload.x === S.x + i && f.payload.y === S.y + j) && (!S.bbs || S.envelope))
    out.push(S.bbs ? ['DROP IT IN', 'the credstick, into the tray', () => { tick(); if (!S.over && f.payload) { S.envelope = false; S.dropped = true; f.payload = null; say('credstick in the tray. now out.', C.money); } look(); draw(); }, 'DROP IN']
      : ['TAKE PAYLOAD', 'grab it from here: the ALARM starts', () => { tick(); if (!S.over && f.payload) takePayload(f); look(); draw(); }, 'TAKE']);
  for (const [i, j] of D4) if (at(f, S.x + i, S.y + j) === 'N') { const nx = S.x + i, ny = S.y + j; out.push(['READ NOTE', 'what it says', () => readNote(f, nx, ny), 'READ']); }   // (A2: no turn, as a tap)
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
  // KNOCK (batch G1): beside a wall, anyone (the training: once DIALUP's told you, at the patrol); the patrols near come to look (LOUD KNOCK: farther)
  if ((!S.training || tutDone('toLoop')) && D4.some(([i, j]) => knockable(at(f, S.x + i, S.y + j)))) out.push(['KNOCK', 'on it: the patrols near come to look', () => knock(f, S.x, S.y), 'KNOCK']);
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
// THE EDGE, jumped with a ROPE or a GRAPPLE (the escape feats: FREE YOUR MIND; BEGINNING TO BELIEVE once you've fallen)
const roofOut = (how) => { tally('edgeOut'); if (fellBefore()) tally('believe'); return roofLeave(how); };
const roofLeave = (how) => leaveBy('roof', S.alerts ? 'O F F   T H E   R O O F' : 'C L E A N   J O B', S.have ? how + ', with it.' + (S.alerts ? '' : ' nobody saw a thing.') : how + ', empty handed.');
// how you got out (SNK.result exit: door, fire, roof), for the host's REP (engine/snk_nodes.js: more for your own door)
const leaveBy = (by, head, line) => { S.exitBy = by; if (by === 'door' && S.have && !S.alerts && !S.training) tally('ghostDoor'); return leave(head, line); };   // (ghostDoor: I CAN ONLY SHOW YOU THE DOOR)
// a fall off THE ROOF (NOBODY MAKES THE FIRST JUMP), remembered for BEGINNING TO BELIEVE (the game's save: save.snk.fell)
function fellNow() { tally('fell'); if (STORE) { STORE.fell = true; storeSave(); } }
const fellBefore = () => STORE ? !!STORE.fell : (REC.stats.fell || 0) > 0;
function leave(head, line) {
  // EPISODE 1 ends on the shareware screen; THE BBS on whether the envelope's in, and whether anyone saw you
  // (the end screen: 3 lines at most, 32 wide each, or they run into each other and the buttons)
  // (first DIALUP's questions, at the exit: tutEnd. Then the end screen: no quest in it, the training stands alone. Greg, 2026-12-01)
  if (S.training && S.tut && !S.tut.ended) { S.tut.ended = true; dialupSay(TUT_END_OPEN, () => tutEnd(() => leave(head, line))); return draw(); }
  if (S.training) { tally('infTrained'); S.over = { win: true, head: 'E P I S O D E   1', lines: ['thanks for playing EPISODE 1.', 'EPISODES 2-3: registered only.', 'see you on the board.'] }; return draw(); }
  if (S.bbs) { S.over = S.dropped ? (S.alerts ? { win: true, head: 'P A I D', lines: ['SYSOP: "...DIALUP."', 'paid in full. still banned.', 'DIALUP: "he plugged it in."'] }
    : { win: true, head: 'R E G I S T E R E D', lines: ['SYSOP: "who left this."', 'REGISTERED TO: ' + S.account, 'DIALUP: "...good."'] })
    : { win: false, head: 'O U T', lines: ['out, credstick still on you.', 'DIALUP: "...you didn\'t drop it?"'] }; return draw(); }
  if (S.crash) { head = 'R E B O O T'; line = 'out your own door. you wake up.'; }   // (SAFE MODE: out is the win)
  const loot = crLeft();   // (your finds: yours now you're out)
  if (S.payN > 1) line = line.replace(/with it/, 'with both');
  S.lootCr = loot;   // (SNK.result cr: the host pays it)
  S.over ={ win: S.have || !!S.crash, out: true, head, lines: [line, 'turns: ' + S.turn + '   seen: ' + S.alerts + '   INT: ' + S.int + '/' + S.intMax].concat(loot ? ['loot: ' + (S.loot || []).length + ' finds, ' + loot + ' CR'] : []) }; draw();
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
    S.fi++; S.x = best[0]; S.y = best[1]; S.floorT = performance.now(); floorWipe(); S.slide = null; floorClock(F());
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
  S.fi--; S.x = r.up[0]; S.y = r.up[1]; S.slide = null; S.floorT = performance.now(); floorWipe(); floorClock(F());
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
  S.fi--; S.x = k[0]; S.y = k[1]; S.slide = null; S.floorT = performance.now(); floorWipe(); floorClock(F()); say('GRAPPLE: up the chute, F' + (S.fi + 1) + '.', C.accent); tick(); look(); draw();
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
  owns, canBuy, buy: buyNode, rep: () => GAME.rep ? GAME.rep.have() : TREE.rep,
  ownedAugs, ownedSkills, tools: customTools, custom, itemDesc: it => itemDesc(it),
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
  const now = performance.now(), tut = !!(S && S.tut && SCREEN === 'loadout');   // (the training's kit pick: trainLoadout)
  g.fillStyle = SNK.TREE_PAL.bg; g.fillRect(0, 0, innerWidth, innerHeight);
  if (tut) PULSE = tutPulseRects(F(), [], now);
  { const s = SCREEN === 'drum' && dtStep(); if (s && s.at && DT.said) { const u = 1 - Math.cos(now / PULSE_MS * Math.PI * 2); PULSE = [{ x: s.at.sx, y: s.at.sy, w: s.at.w, h: s.at.h, s: 1 + PULSE_WIDE * u }]; } }   // (THE DRUM's tour: his task's target pulses)
  SCR.draw(now);
  PULSE = [];   // (the callouts draw plain)
  if (tut) coDraw(now);
  if (SCREEN === 'drum' && (DT || DCO.pop || DCO.leaving)) dtDraw(now);   // (DIALUP's tour of THE DRUM)
  if (!GAME.canvas) requestAnimationFrame(draw);   // (hosted, the game paints every frame)
}
// its input: a tap (on the lift, not moved) goes to its buttons; a drag sideways turns THE DRUM
function screenDown(ev) { if (S && S.tut && isLine(S.popup)) { coOn(); return draw(); }   // (the training: his line over it, a tap is NEXT / OK)
  if (SCREEN === 'drum' && dtLineUp()) { dtOn(); return draw(); }   // (THE DRUM's tour: the same)
  SG = { id: ev.pointerId, x0: ev.clientX, moved: false }; try { IN.setPointerCapture(ev.pointerId); } catch (e) { /* fine */ } if (SCR.dragStart) SCR.dragStart(); }
function screenMove(ev) { if (SCR && SCR.hover) SCR.hover(ev.pointerType === 'mouse' ? cellAt(ev) : null); if (!SG || ev.pointerId !== SG.id) return; const dx = ev.clientX - SG.x0; if (Math.abs(dx) > 6) SG.moved = true; if (SG.moved && SCR.drag) SCR.drag(dx / L.cw); }
function screenUp(ev) { const s0 = SG; SG = null; if (!SCR) return; if (SCR.dragEnd) SCR.dragEnd(); if (!s0 || s0.moved) return; const c = cellAt(ev); SCR.tap(c.x, c.y); }

// ---------- drawing ----------
let hits = [];
function put(x, y, s, col = C.text, bold = false, bg = null) {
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
const burstAt = (x, y, chars, col, power) => { if (GAME.burst) GAME.burst(L.ox + (x + 0.5) * L.cw, L.oy + (y + 0.5) * L.ch, chars, col, power); };
// a mark smaller than a cell, see-through (alpha 0-1), at a cell's middle (x, y fractional): the z's off a sleeper
function putSmall(x, y, ch, col, sc, a) {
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

// LOADING (was LOADING SCREEN; batch H3): a new floor (or the roof) wipes in whole for a moment, then out; S.vis is all of it,
// up to the wipe's edge, for the draw only (drawFrame)
// what sneakernet/sound.js watches (its watch() says what each is): the run, boiled down to numbers and flags
function snkSnap() {
  const f = F(), sts = f.stations ? [...f.stations.values()] : [], box = S.popup && !isLine(S.popup) ? S.popup.title : helpOpen ? 'HELP' : null;
  return { seed: S.seed + ':' + (S.runN || 0) + ':' + (S.caughtN || 0), fi: S.fi, roof: !!S.onRoof, x: S.x, y: S.y, duct: !!S.inDuct, alerts: S.alerts || 0, heat: S.heat || 0, trip: f.trip || 0,
    int: S.int, payN: S.payN || 0, loot: (S.loot || []).length, chips: (S.passives || []).length, ko: f.pats.filter(p => p.dead || p.ko > 0).length, mimics: f.pats.filter(p => p.mimic).length,
    drill: S.drillFx ? S.drillFx.t : 0, drillN: S.drillFx ? S.drillFx.cells.length : 0, emp: S.empFx ? S.empFx.t : 0, grapple: S.grappleFx ? S.grappleFx.t : 0, dart: S.dartFx ? S.dartFx.t : 0,
    pops: S.popN || 0, crush: S.crushN || 0, captchas: f.captcha ? [...f.captcha.values()].filter(c => !c.locked).length : 0, cover: coverOf(f),
    uniFlip: S.uniform > 0 && S.uniform <= GAME.FX.look('status').flipTurns,
    gear: S.gear.reduce((n, g) => n + g.n, 0), doors: f.open ? f.open.size : 0, used: sts.filter(s => s.used).length,
    over: S.over ? S.over.head : null, win: !!(S.over && S.over.win), out: !!(S.over && S.over.out),
    line: S.popup && isLine(S.popup) ? S.popup.line : null, box, focus: box ? POP.focus : null };
}
function draw() {
  if (SCREEN && SCR) { if (GAME.canvas && !SNK.painting) return; return drawScreen(); }   // (THE DRUM, THE LOADOUT)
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
  devSync();
  const now = performance.now();
  const lastHits = hits; hits = [];
  PULSE = S.tut ? tutPulseRects(F(), lastHits, now) : [];   // (what DIALUP points at: put() draws it pulsing)
  g.fillStyle = C.bg; g.fillRect(0, 0, innerWidth, innerHeight);
  // (DENY: the whole screen shakes side to side, dying away over SHAKE_MS)
  const shk = now - shakeT < SHAKE_MS && !(GAME.reduced && GAME.reduced()) ? Math.sin((now - shakeT) / 22) * (1 - (now - shakeT) / SHAKE_MS) * L.cw * SHAKE_CELLS : 0;   // (the same as the game's 'no' shake, engine/render.js: change both together)
  g.save(); g.translate(shk, 0);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  const f = F();
  // header and HUD (rows 0-4)
  put(0, 0, 'NeoN+1', C.accent, true); if (GAME.menu) hits.push({ x: 0, y: 0, w: 6, h: 1, id: 'menu', fn: () => GAME.menu() });   // (in the game: its menu, as in a run: engine/snk_host.js snkPauseLines)
  if (!SNK.job) btn(SW - 7, 0, '[ NEW ]', 'new', () => newRun(newSeed()));   // (a quest's job: this run, no other) if (!['swipe', 'stick'].includes(UIS[ui].key)) btn(SW - 11, 0, '[?]', 'help', toggleHelp);   // (SWIPE, the sticks: down in the tray)
  // THE ALARM (Greg, 2026-12-04: the palette's danger color): the rules go danger, breathing; the clock blinks
  const A = GAME.FX.look('alarm'), alarmOn = !clockOff && (S.have || f.trip > 0), alarmBlink = alarmOn && Math.floor(now / A.blink) % 2 === 1;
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
  if (S.have) { const s = (S.waves && !S.training ? 'BACKUP IN ' : 'OUT IN ') + String(S.alarm).padStart(2, '0'); put(SW - s.length, 3, s, clockOff ? C.mid : alarmBlink ? C.bg : C.danger, false, alarmBlink ? C.danger : null); }   // (batch D: after the first patrol, the next one's count)
  else if (f.trip > 0) { const s = `BACKUP IN ${String(f.trip).padStart(2, '0')}`; put(SW - s.length, 3, s, clockOff ? C.mid : alarmBlink ? C.bg : C.danger, false, alarmBlink ? C.danger : null); }
  else if (timed && f.clock != null) putR(3, f.clock > 0 ? `FLOOR CLOCK ${String(f.clock).padStart(3, '0')}` : 'FLOOR CLOCK OUT', clockOff ? C.mid : f.clock > 0 ? C.money : C.danger);
  else putR(3, clockOff ? 'PAUSED' : `TURN ${String(S.turn).padStart(3, '0')}`, C.mid);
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
  const mt = Math.min(S.msg.length, Math.floor((now - S.msgT) / 18)), red = now - flashT < 300;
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
  const u = UIS[ui].key;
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
    const look = u === 'stick' && UIS[ui].look;
    if (look) { g.save(); STICK_LOOKS[look](g, G.x0, G.y0, G.dir, G.cx, G.cy, Math.max(0, 1 - (performance.now() - G.last) / 180)); g.restore(); }   // (STICK 3, 4, 9, 12, 13)
    else {
      if (u === 'stick') { g.strokeStyle = rgba(C.accent, 0.35); g.beginPath(); g.arc(G.x0, G.y0, stickDead() * 2, 0, Math.PI * 2); g.stroke(); g.strokeStyle = rgba(C.accent, 0.15); g.beginPath(); g.arc(G.x0, G.y0, stickDead(), 0, Math.PI * 2); g.stroke(); }
      g.fillStyle = rgba(C.accent, 0.45); g.beginPath(); g.arc(G.cx, G.cy, L.cw * 0.9, 0, Math.PI * 2); g.fill();
    }
  }
  boxDraw(now);   // (a station's popup, ACTIONS, YOUR KIT, the help: drawn)
  g.restore();   // (the shake)
  const pulsing = PULSE.length > 0; PULSE = [];   // (not past this frame: the callouts and the screens draw plain)
  coDraw(now);   // (DIALUP's callouts: over everything, as the game's)
  if (glimpsing || sk < 1 || nk < 1 || (S.over && now - S.over.t0 < DECRYPT_MS * 1.5) || booms.some(b => now - b.t < GAME.FX.look('boom').ms) || S.drillFx || S.empFx || S.grappleFx || S.dartFx || (f.crateSlide && f.crateSlide.size) || (f.smoke && f.smoke.size) || pass('NPM') || alarmOn || f.pats.some(p => !p.dead && p.ko > 0 && S.vis[p.y][p.x]) || now - S.msgT < 1200 || now - flashT < 300 || now - shakeT < SHAKE_MS || pulsing) requestAnimationFrame(draw);   // (pulsing: what DIALUP points at)
}
// ---------- help: the [?] popup (Greg, 2026-11-23: the legend and the how-to don't need to be on screen all the time) ----------
// Over the map: every mark and what it is, then how the controls you're on work. Opens on its own the first time.
// Seen once, kept: in the game, in its save (host.store: save.snk.help, Greg 2026-11-28: a new save shows it again;
// it was this browser's); the demo, this browser's. Asked at each run's start (newRun), not the training's.
let helpOpen = false;
const helpSeen = () => { if (STORE) return !!STORE.help; try { return localStorage.getItem('neon.sneakernet.help') === 'seen'; } catch (e) { return false; } };
function markHelp() { if (STORE) { if (!STORE.help) { STORE.help = 1; storeSave(); } return; } try { localStorage.setItem('neon.sneakernet.help', 'seen'); } catch (e) { /* private mode */ } }
function toggleHelp() { helpOpen = !helpOpen; markHelp(); draw(); }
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
  const f = F(), t = S.popup && S.popup.at ? (S.popup.at(f) || [])[0] : null; if (!t) return null;   // (the line's: tutLines)
  if (Array.isArray(t)) return f.seen[t[1]] && f.seen[t[1]][t[0]] ? { x: t[0], y: MAP_Y + t[1], w: 1, h: 1 } : null;
  if (t.hit) { const h = hits.find(h => h.id === t.hit); return h ? { x: h.x, y: h.y, w: h.w, h: h.h || 1 } : null; }
  if (t.sx != null) return { x: t.sx, y: t.sy, w: t.w, h: t.h || 1 };
  return null;
}
function coDraw(now) {
  const CA = GAME.callout; if (!CA || !S) return;
  const b = tutBeat(), line = isLine(S.popup) ? S.popup : null, task = !line && !helpOpen && taskOn() ? b : null, src = line || (task ? 'task:' + b.id : null);
  if (src !== CO.src) {   // (a new one: the last one folds away as it comes in)
    if (CO.pop && CO.pop.lay) CO.leaving = { pop: CO.pop, t0: now };
    CO.pop = !src ? null : line ? Object.assign({ t0: now, ok: true, text: line.line }, DIALUP_CALLOUT) : Object.assign({ t0: now, mini: true, act: b.act, row: SCREEN ? SCREEN_CO_ROW : CO_ROW }, DIALUP_CALLOUT);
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
let MOUSE = null;   // (a mouse's cell: hover)
function boxRows(p) {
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
  const p = S.popup && !isLine(S.popup) ? S.popup : helpOpen ? { title: 'HOW TO PLAY', line: '', help: true, opts: [] } : null;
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
  const pen = { put: (x, y, s, col, bold, bg) => put(x, y, s, col, !!bold, bg || null), clear: () => {},
    fill: (x, y, ww, hh) => { g.fillStyle = C.bg; g.fillRect(L.ox + x * L.cw, L.oy + y * L.ch, ww * L.cw, hh * L.ch); },
    btn: (x, y, label, col, id, fn) => btn(x, y, label, id, fn, col) };
  if (GAME.box) return GAME.box(pen, x0, y0, w, h, o);
  pen.fill(x0, y0, w, h);
  put(x0, y0, '+' + '-'.repeat(w - 2) + '+', o.col); put(x0, y0 + h - 1, '+' + '-'.repeat(w - 2) + '+', o.col);
  for (let y = y0 + 1; y < y0 + h - 1; y++) { put(x0, y, '|', o.col); put(x0 + w - 1, y, '|', o.col); }
}
// up / down: the focus through its rows; Enter: that one
function boxKey(k) {
  const p = S.popup; if (!p || isLine(p) || p.info) return false;
  const n = p.opts.length;
  if (k === 'arrowdown' || k === 'arrowup') { POP.focus = POP.focus < 0 ? (k === 'arrowdown' ? 0 : n - 1) : (POP.focus + (k === 'arrowdown' ? 1 : n - 1)) % n; draw(); return true; }
  if ((k === 'enter' || k === ' ') && POP.focus >= 0) { chooseStation(POP.focus); return true; }
  return false;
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
{ const q = (GAME.query || new URLSearchParams('')).get('ui'); if (q && +q >= 1 && +q <= UIS.length) ui = +q - 1; }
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
  if (S.aim === 'GRAPPLE') return grappleTap(c);   // (GRAPPLE aiming: a lit cell, the chute's end at LVL 2, or put away. onDown sends it here first)
  if (S.ring) { const o = phoneRooms(f).find(o => o.set.has(mx + ',' + my)); if (o) return ringRoom(f, o); }   // (PHONE RING: a tap anywhere in a room with a #)
  const now = performance.now(), dbl = !!lastTap && now - lastTap.t < DOUBLE_TAP_MS && lastTap.x === mx && lastTap.y === my, me = mx === S.x && my === S.y;
  lastTap = dbl ? null : { x: mx, y: my, t: now };   // (a third tap starts again)
  if (me && dbl) { S.info = null; return actions().length ? doAction() : act(0, 0); }
  if (dbl && !tapWorth(f, mx, my)) { S.info = null; return act(0, 0); }   // (the cell tapped, not the one a phone's tap snapped to)
  if (g0 && g0.touch && !me && !tapWorth(f, mx, my)) { const s = snapTap(f, g0.x0, g0.y0); if (s) { S.info = infoAt(f, s[0], s[1]); tutCheck(); return draw(); } }
  // (no tap-to-step next to you any more, Greg 2026-11-25: the stick, swipe, the pad and the keys move you; a tap is
  // always "what's this?", so a thing right next to you reads too)
  if (at(f, mx, my) === 'N' && S.vis[my][mx]) return readNote(f, mx, my);
  if (at(f, mx, my) === 'I' && (S.vis[my][mx] || f.seen[my][mx]) && f.signs && f.signs.get(mx + ',' + my)) return readSign(f, mx, my);
  S.info = infoAt(f, mx, my); tutCheck(); draw();   // (the training: a tap can be its task: read the sign. It doesn't take a turn, so check now)
}
// hold to walk (ZONE PAD, STICK): the first step at once, the next after a beat, then quicker
function holdTick() {
  if (G && (!mine() || SCREEN || S.popup)) return dropStick();   // (something came up over the board: the stick goes, and the finger's up won't come to us)
  // (a mouse held still: the stick comes up after STICK_HOLD, so you can see it's there. Greg, 2026-12-02)
  if (G && !G.live && !G.touch && UIS[ui].key === 'stick' && performance.now() - G.t0 >= STICK_HOLD) { G.live = true; G.held = true; draw(); }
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
const onDown = ev => { if (!mine()) return;
  if (SCREEN) return screenDown(ev);
  if (S && isLine(S.popup)) { coOn(); return draw(); }   // (DIALUP's line: a tap anywhere is NEXT / OK)
  const c = cellAt(ev);
  const h = hits.find(h => h.fn && c.y >= h.y && c.y < h.y + (h.h || 1) && c.x >= h.x && c.x < h.x + h.w);
  if (h) { if (ev.pointerType !== 'mouse') ev.preventDefault(); return h.fn(ev); }
  if (hits.some(h => c.y >= h.y && c.y < h.y + (h.h || 1) && c.x >= h.x && c.x < h.x + h.w)) return S.tut ? deny('not now.') : undefined;   // (a dimmed button: nothing, not a step. The training says so)
  if (helpOpen) return toggleHelp();
  if (S.popup) return;   // (a tap off its buttons: nothing)
  if (S.over || G) return;
  if (S.aim === 'GRAPPLE') return grappleTap(c);   // (GRAPPLE aiming: a tap picks a lit cell, or puts it away; no stick)
  // (IN, not cv: hosted, cv is SNEAKERNET's own hidden canvas, and a capture there sent a mouse's release away from us:
  // the stick stayed up and kept steering. Greg, 2026-12-02)
  try { IN.setPointerCapture(ev.pointerId); } catch (e) { /* fine */ }
  const u = UIS[ui].key;
  // live: the stick is drawn. A finger: at once, under it. A mouse: once it drags (STICK_SLOP), so a click on a thing is
  // only a click, with no ring popping up round it (Greg, 2026-12-02: clicking fought the stick)
  G = { id: ev.pointerId, t0: performance.now(), touch: ev.pointerType !== 'mouse', live: ev.pointerType !== 'mouse', x0: ev.clientX, y0: ev.clientY, ax: ev.clientX, ay: ev.clientY, cx: ev.clientX, cy: ev.clientY, cell: c, pad: onPad(c), dir: null, steps: 0, total: 0, last: -1e9, timer: null };
  if (u === 'zone' && G.pad) { const d = zoneDir(ev); if (d === 'wait') act(0, 0); else { G.timer = setInterval(holdTick, 30); setDir(d); } }
  if (u === 'stick') G.timer = setInterval(holdTick, 30);
  draw();
};
const onMove = ev => { if (!mine()) return;
  if (SCREEN) return screenMove(ev);
  if (ev.pointerType === 'mouse' && !G) { const c = cellAt(ev); if (!MOUSE || c.x !== MOUSE.x || c.y !== MOUSE.y) { MOUSE = c; if (S && (S.popup || helpOpen)) draw(); } }   // (the hover on a box's rows)
  if (!G || ev.pointerId !== G.id) return;
  if (!G.touch && !(ev.buttons & 1)) return liftFinger(ev, true);   // (a mouse with no button down: its release went somewhere else. The stick goes)
  G.cx = ev.clientX; G.cy = ev.clientY;
  const u = UIS[ui].key;
  if (!G.live && Math.hypot(ev.clientX - G.x0, ev.clientY - G.y0) >= STICK_SLOP) G.live = true;
  if (u === 'track' && G.pad) {
    const dx = ev.clientX - G.ax, dy = ev.clientY - G.ay;
    if (Math.max(Math.abs(dx), Math.abs(dy)) >= notch()) { const d = dirOf(dx, dy); G.ax = ev.clientX; G.ay = ev.clientY; G.total++; act(d[0], d[1]); }
    else draw();
  } else if (u === 'zone' && G.pad && G.timer) {
    const d = zoneDir(ev); setDir(d === 'wait' ? null : d);
  } else if (u === 'stick') {
    if (!G.live) return;
    const dx = ev.clientX - G.x0, dy = ev.clientY - G.y0;
    setDir(Math.hypot(dx, dy) >= stickDead() ? dirOf(dx, dy) : null);
  }
};
function dropStick() { if (!G) return; clearInterval(G.timer); G = null; draw(); }
const STICK_SLOP = 6;   // px a mouse drags before the stick comes up
const STICK_HOLD = 500;   // ms a mouse holds still before it comes up anyway (and then a let-go isn't a click)
function liftFinger(ev, cancel) {
  if (!G || ev.pointerId !== G.id) return;
  const g0 = G; clearInterval(g0.timer); G = null;
  if (cancel || S.over) return draw();
  const u = UIS[ui].key, dx = ev.clientX - g0.x0, dy = ev.clientY - g0.y0, far = Math.hypot(dx, dy) >= swipeMin();
  if (u === 'track' && g0.pad) { if (!g0.total) { if (far) { const d = dirOf(dx, dy); act(d[0], d[1]); } else act(0, 0); } return draw(); }
  if (u === 'zone' && g0.pad) return draw();
  if (u === 'stick') { if (!g0.total && !far && !g0.held) mapTap(g0.cell, g0); return draw(); }
  if (u === 'swipe' && far) { const d = dirOf(dx, dy); return act(d[0], d[1]); }
  if (!far) return mapTap(g0.cell, g0);
  draw();
}
// (a phone: no long-press menu on the board, no pinch zoom in iOS Safari, which ignores touch-action for that)
IN.addEventListener('contextmenu', ev => { if (SNK.on) ev.preventDefault(); });
for (const t of ['gesturestart', 'gesturechange']) addEventListener(t, ev => ev.preventDefault());
const onUp = ev => { if (!mine()) return; if (SCREEN) { dropStick(); return screenUp(ev); } liftFinger(ev, false); };
IN.addEventListener('pointerleave', ev => { if (SCREEN && SCR && SCR.hover) SCR.hover(null); });   // (the mouse off the screen: no hover)
const onWheel = ev => { if (!mine()) return; if (SCREEN && SCR.wheel) return SCR.wheel(ev.deltaY || ev.deltaX); if (S && (S.popup || helpOpen) && POP.max) { POP.top = Math.max(0, Math.min(POP.max, POP.top + Math.sign(ev.deltaY))); draw(); } };   // (a box that scrolls: a notch, a row)   // (THE DRUM: a notch, a tree)
const onCancel = ev => { if (SNK.on) liftFinger(ev, true); };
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
  if (f.payload && f.payload.x === x && f.payload.y === y) return S.bbs ? { x, y, glyph: '$', name: 'THE REGISTRATIONS TRAY', text: 'step on it, or ACTIONS beside it: the credstick goes in.' } : { x, y, glyph: '$', name: 'THE PAYLOAD', text: 'step on it, or ACTIONS beside it: yours, and the alarm goes. then out.' };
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
const onKey = ev => {
  if (!SNK.on) return;   // (shown or not: the keys are SNEAKERNET's only while it's on)
  if (SCREEN && S && S.tut && isLine(S.popup)) { ev.preventDefault(); coOn(); return draw(); }   // (the training: his line over THE LOADOUT, any key is on)
  if (SCREEN === 'drum' && dtLineUp() && ev.key !== 'Escape') { ev.preventDefault(); dtOn(); return draw(); }   // (THE DRUM's tour: his line, any key is on; Esc still goes BACK)
  if (SCREEN) { if (SCR && SCR.key(ev.key, ev.shiftKey)) ev.preventDefault(); return; }   // (THE DRUM, THE LOADOUT: theirs)
  if (ev.target && ev.target.closest && ev.target.closest('#dev, #v-floor')) return;   // (in the viewer, its buttons keep the arrow keys)
  if (!$('viewer').hidden) { if (ev.key === 'Escape') closeViewer(); if (ev.key === 'ArrowRight') viewerStep(1); if (ev.key === 'ArrowLeft') viewerStep(-1); if (ev.key === 'r' || ev.key === 'R') { V.seeds[V.i] = newSeed(); viewerShow(); } if (ev.key === 'l' || ev.key === 'L') toggleLabels(); return; }   // (the dev panel's controls take their own keys)
  const k = ev.key.toLowerCase();
  if (k === '?' || k === '/') return toggleHelp();
  if (S.form) { if (k === 'escape') closeLoadouts(); else if (kitTabNow === 'pre' && ev.target.tagName !== 'SELECT' && /^[1-9]$/.test(k) && KITS[+k - 1]) closeLoadouts(KITS[+k - 1]); return; }   // (the loadout form: its own keys)
  if (helpOpen) { if (k === 'escape' || k === 'enter' || k === ' ') { ev.preventDefault(); toggleHelp(); } return; }
  if (S.popup && isLine(S.popup)) { ev.preventDefault(); if (k === 'escape' || k === 'enter' || k === ' ' || k.length === 1) coOn(); return draw(); }   // (DIALUP's line: on)
  if (S.popup && boxKey(k)) { ev.preventDefault(); return; }
  if (helpOpen && POP.max && (k === 'arrowdown' || k === 'arrowup')) { ev.preventDefault(); POP.top = Math.max(0, Math.min(POP.max, POP.top + (k === 'arrowdown' ? 1 : -1))); return draw(); }
  if (S.popup) { if (k === 'escape') { popClose(); } else if (/^[1-9]$/.test(k)) chooseStation(+k - 1); else if ((k === 'enter' || k === ' ') && S.popup.opts.length === 1) { ev.preventDefault(); chooseStation(0); } else if ((k === 'enter' || k === ' ') && S.popup.read) { ev.preventDefault(); popClose(); } else if (S.tut && k.length > 0 && !['shift', 'control', 'alt', 'meta'].includes(k)) tutNo('', 'read it first.'); return; }   // (the training: a key the popup doesn't take, said so)   // (one choice, as DIALUP's OK: Enter or space too)
  const mv = { arrowup: [0, -1], w: [0, -1], k: [0, -1], arrowdown: [0, 1], s: [0, 1], j: [0, 1], arrowleft: [-1, 0], a: [-1, 0], h: [-1, 0], arrowright: [1, 0], d: [1, 0], l: [1, 0] }[k];
  if (mv) { ev.preventDefault(); return act(mv[0], mv[1]); }
  if (k === ' ' || k === '.') { ev.preventDefault(); return act(0, 0); }
  if (k === 'enter' || k === 'e' || k === '>' || k === '<') return doAction();
  if (/^[1-4]$/.test(k)) return S.gear[+k - 1] && useGear(S.gear[+k - 1].key);   // (your gear, in the tray's order)
  if (k === 'p' && !SNK.job) return toggleClock();   // (the demo's aids: not on a job from the game, a quest's or a corp's)
  if (k === 't' && !SNK.job) return toggleTimed();
  if (k === 'g') { S.mode = S.mode === 'pad' ? 'gear' : 'pad'; return draw(); }
  if (k === 'escape') { if (GAME.menu && !S.ring && !S.info && !S.aim) return GAME.menu();   // (nothing to put away: the game's menu, as Esc in a run)
    if (S.ring) say('no call.', C.mid); S.info = null; S.aim = null; S.ring = false; return draw(); }
};
// In the game: a layer in its input router (host.input: engine/input.js inputLayer), so the game's menu, overlays and
// THE SHELL come first with no listener order to get right. On its own (the Node build): its own listeners, as the demo.
if (GAME.input) GAME.input({ down: onDown, move: onMove, up: onUp, cancel: onCancel, wheel: onWheel, key: onKey });
else {
  IN.addEventListener('pointerdown', onDown); IN.addEventListener('pointermove', onMove); IN.addEventListener('pointerup', onUp);
  IN.addEventListener('pointercancel', onCancel); IN.addEventListener('wheel', onWheel); addEventListener('keydown', onKey);
}

// ---------- the dev panel ----------
const $ = id => document.getElementById(id);
function goFloor(i) {   // to another floor, at the stairs you'd come in by (down: its stairs up; up: its stairs down)
  if ((i === S.fi && !S.onRoof) || S.over) return;   // (on the roof, S.fi is still 0: F1 is somewhere to go)
  const n = S.floors[i], at0 = S.onRoof && n.roofAt ? n.roofAt : S.onRoof || i > S.fi ? n.up : n.down;
  S.fi = i; S.onRoof = false; S.inDuct = false; S.peek = null; S.aim = null; S.ring = false; S.floorT = performance.now(); floorWipe(); floorClock(n);
  if (at0) { S.x = at0.x; S.y = at0.y; } else { S.x = n.start.x; S.y = n.start.y; }
  say('F' + (i + 1) + ': ' + n.name + '. (dev)', C.money); look(); draw();
}
// (dev) straight up to THE ROOF, at its stairs down
function goRoof() {
  if (S.onRoof || S.over || !S.roof) return;
  S.onRoof = true; S.inDuct = false; S.peek = null; S.aim = null; S.ring = false; S.floorT = performance.now(); floorWipe();
  const n = F(); S.x = n.down.x; S.y = n.down.y; floorClock(n);
  say('RF: ' + n.name + '. (dev)', C.money); look(); draw();
}
let devFloorList = '';   // (the floor dropdown's options, as last written)
function devSync() {   // the controls show the game as it is (keys and the game change things too)
  ROOT.classList.toggle('dev-job', !!SNK.job); devClass();   // (dom.js: a player's, not a dev's)
  const set = (id, k, v) => { if ($(id)[k] !== v) $(id)[k] = v; };   // (only on a change: an open dropdown stays open)
  set('dev-pal', 'value', String(pal)); set('dev-ui', 'value', String(ui)); set('dev-clock', 'checked', clockOff); set('dev-timed', 'checked', timed); set('dev-reveal', 'checked', devReveal);
  const fl = $('dev-floor'), want = S && S.floors.map((n, i) => '<option value="' + i + '">F' + (i + 1) + ' ' + n.name + '</option>').join('') + (S.roof ? '<option value="roof">RF THE ROOF</option>' : '');   // (THE ROOF too: goRoof. A set run has none)
  if (S && devFloorList !== want) { fl.innerHTML = want; devFloorList = want; }
  if (S) { set('dev-floor', 'value', S.onRoof ? 'roof' : String(S.fi)); set('dev-up', 'disabled', S.fi === 0); set('dev-down', 'disabled', S.fi === S.floors.length - 1); }
}
function devPlace() {
  const side = L.ox >= 260, b = $('dev-btn'), p = $('dev');   // (room for the panel beside the game?)
  ROOT.classList.toggle('dev-side', side);
  for (const k of ['left', 'right', 'top', 'width', 'height']) { b.style[k] = ''; p.style[k] = ''; }
  if (side) return;   // (the CSS places them)
  const right = L.ox + SW * L.cw;
  b.style.right = (innerWidth - right) + 'px'; b.style.top = (L.oy + 37 * L.ch) + 'px'; b.style.height = L.ch + 'px';   // the footer's right end (free)
  p.style.left = L.ox + 'px'; p.style.width = (SW * L.cw) + 'px'; p.style.top = (L.oy + MAP_Y * L.ch) + 'px';             // across the map
}
function devColors() { const d = ROOT.style; for (const k of ['bg', 'dim', 'mid', 'text', 'accent', 'money', 'bright']) d.setProperty('--' + k, C[k]); }
$('dev-pal').innerHTML = PALS.map((k, i) => '<option value="' + i + '">' + GAME.PALETTES[k].name + '</option>').join('');
$('dev-ui').innerHTML = UIS.map((u, i) => '<option value="' + i + '">' + (i + 1) + ' ' + u.name + '</option>').join('');
$('dev-btn').addEventListener('click', () => { const p = $('dev'); p.hidden = !p.hidden; try { localStorage.setItem('neon.sneakernet.dev', p.hidden ? '0' : '1'); } catch (e) { /* private mode */ } devSync(); });
$('dev-pal').addEventListener('change', e => { setPal(+e.target.value); devColors(); draw(); });
$('dev-ui').addEventListener('change', e => { ui = +e.target.value - 1; nextUI(); });
$('dev-clock').addEventListener('change', () => toggleClock());
$('dev-timed').addEventListener('change', () => toggleTimed());
$('kit-list').addEventListener('click', ev => { const b = ev.target.closest('[data-kit]'); if (b) closeLoadouts(b.dataset.kit); });
$('kit-close').addEventListener('click', () => closeLoadouts());
// CLOSE: in the training (Greg, 2026-11-25), DIALUP's popup closes as its OK does, and a station's (the task: the
// RE-UP, the chip rack, the terminal) won't close: a wrong move (deny). The ACTIONS menu closes as ever.
function popClose() {
  const p = S.popup;
  if (p && S.tut && isLine(p)) return chooseStation(0);
  if (p && S.tut && p.ask) return tutNo('', 'go on. ask me something.');   // (your question: pick one)
  if (p && S.tut && (p.kit || ['RE-UP', 'SKILL BOOK', 'TERMINAL', 'PICK A KIT'].includes(p.title))) return tutNo('', 'take it. go on.');
  S.popup = null; if (S.tut) tutCheck(); draw();   // (the training: a sign read and put away, the next beat's due)
}
for (const k of ['pre', 'custom']) $('kt-' + k).addEventListener('click', () => kitTab(k));
for (const [w, i] of [['p', 0], ['p', 1], ['g', 0], ['g', 1]]) $('kc-' + w + i).addEventListener('change', e => customPick(w, i, e.target.value));
$('kc-use').addEventListener('click', () => closeLoadouts('CUSTOM'));
$('dev-floor').addEventListener('change', e => e.target.value === 'roof' ? goRoof() : goFloor(+e.target.value));
$('dev-up').addEventListener('click', () => goFloor(S.fi - 1));
$('dev-down').addEventListener('click', () => goFloor(S.fi + 1));
$('dev-reveal').addEventListener('change', e => { devReveal = e.target.checked; devCheat(); look(); draw(); });
// the SKILL TREE (batch J)
$('tree-list').addEventListener('change', ev => { const b = ev.target.closest('[data-node]'); if (!b) return;
  if (GAME.rep) { treeMsg = b.checked ? buyNode(b.dataset.node) : 'bought is bought.'; openTree(); return; }   // (in the game: a tick buys, with REP; no taking back)
  tickNode(b.dataset.node, b.checked); openTree(); });
$('tree-close').addEventListener('click', closeTree);
$('dev-tree').addEventListener('click', openTree);
$('kit-tree').addEventListener('click', openTree);
$('dev-treeclear').addEventListener('click', () => { if (!confirm('reset the SKILL TREE? (REP back to 0, nothing owned)')) return; TREE = { rep: 0, owned: [] }; saveTree(); if (S && !S.training) { const g = S.gear; setLoadout(S.kit); S.gear = g; } say('the SKILL TREE is reset.', C.mid); draw(); });
$('dev-ep1').addEventListener('click', () => newRun('TRAINING'));   // (the set runs: also ?seed=TRAINING, ?seed=BBS)
$('dev-bbs').addEventListener('click', () => newRun('BBS'));
$('dev-exit').hidden = !GAME.done; $('dev-exit').addEventListener('click', () => SNK.stop());   // (in the game: back to it)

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
// the shapes, bare (shapeRoom with want): the smallest that fits each (SHAPE_FITS, walls in)
// the viewer's list: the floors (in the page), then the set pieces, the rooms and the shapes
{ const og = (label, opts) => '<optgroup label="' + label + '">' + opts.map(([v, t]) => '<option value="' + v + '">' + t + '</option>').join('') + '</optgroup>';   // (the picks: gen.js VIEW_PICKS)
  $('v-floor').innerHTML = VIEW_PICKS.map(([label, opts]) => label === 'FLOORS' ? opts.map(([v, t]) => '<option value="' + v + '">' + t + '</option>').join('') : og(label, opts)).join(''); }
function viewerShow() {
  const v = $('v-floor').value, n = +v, setF = SET_FLOORS[v];   // (a set floor: the same every time, no seed)
  const rk = /^(room|shape):/.test(v) ? v : null;   // (the room viewer)
  $('v-title').textContent = rk ? 'ROOM VIEWER' : 'FLOOR VIEWER'; $('v-count').hidden = !rk; $('v-bld').hidden = !!rk || v === 'ring' || !!SET_BLD[v]; $('v-play').disabled = !!rk;
  while (V.i >= V.seeds.length) V.seeds.push(newSeed());   // (past the last: a new one)
  const seed = V.seeds[V.i], stage = document.querySelector('#viewer .v-stage');
  const fl = viewFloor(seed, v, $('v-count').value);   // (gen.js: as a run builds it; a building's piece, that building)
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
    ' · shapes ' + Object.entries(fl.rooms.reduce((m, o) => (m[o.big ? 'big ' + o.shape : o.shape] = (m[o.big ? 'big ' + o.shape : o.shape] || 0) + 1, m), {})).map(([k, v]) => v + ' ' + k).join(', ') + ' · ' + (fl.roof ? 'THE ROOF: ' + fl.roofKind.toUpperCase() : fl.building ? BUILDINGS[fl.building].name : 'THE RING (set by hand)') + (GEN.buildingPick === 'auto' ? '' : ' (set)') + (fl.order == null ? '' : ' · order ' + fl.order + (fl.order >= 0.9 ? ' (orderly)' : fl.order <= 0.1 ? ' (messy)' : ' (mixed)'));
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
  GEN.setBuilding(v); $('dev-bld').value = v; $('v-bld').value = v;
  if (rerun && S) { const fi = S.fi; newRun(S.seed); if (fi) goFloor(fi); say('building: ' + (v === 'auto' ? 'AUTO (the seed picks)' : BUILDINGS[v].name) + '.', C.money); }
}
$('dev-bld').addEventListener('change', e => setBuilding(e.target.value, true));
$('v-bld').addEventListener('change', e => { setBuilding(e.target.value, false); viewerShow(); });
$('v-reroll').addEventListener('click', () => { V.seeds[V.i] = newSeed(); viewerShow(); });
$('v-labels').addEventListener('click', toggleLabels);
$('v-labels').textContent = V.labels ? 'LABELS ON' : 'LABELS OFF';
$('v-count').addEventListener('change', viewerShow);
$('v-play').addEventListener('click', () => { const v = $('v-floor').value, n = +v; closeViewer();
  if (v === 'ring') { GEN.setRingPick(true); try { newRun(V.seeds[V.i]); } finally { GEN.setRingPick(false); } return; }   // (that seed, its F1 THE RING)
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

// start and stop (the merge, step 2): start shows SNEAKERNET (its own root, over the page) and starts a run (opts.seed,
// or a new one); stop hides it and tells the host (host.done). The demo starts it once and never stops it.
// opts.job: the game's reason for the run (a quest's: 'ep1', 'bbs'): its end screen has only [ CONTINUE ], back with the
// result (SNK.result). No job (the dev menu, ?snk=): SAME SEED / NEW SEED / BACK OUT, as the demo.
// The dev switches (show all, the stopped clock, TIMED, a forced building) are off in the game's own runs (a job), and a
// run without one that has them on counts for nothing (S.cheat). Code review 2026-12-11 S2.
function devSwitches(job) {
  if (job) { clockOff = false; devReveal = false; timed = false; if (GEN.setBuilding) { GEN.setBuilding('auto'); GEN.setRingPick(false); } }
  else try { timed = localStorage.getItem('neon.sneakernet.timed') === '1'; } catch (e) { /* private mode */ }
}
function devCheat() { if (S && (clockOff || devReveal)) S.cheat = true; }
SNK.start = (opts = {}) => { devClass(); devSwitches(opts.job); storeReload(); ROOT.hidden = false; SNK.on = true; SNK.job = opts.job || null; SNK.runOpts = { floors: opts.floors, name: opts.name, account: opts.account, crash: !!opts.crash, layer: opts.layer || null }; if (GAME.palKey && PALS.includes(GAME.palKey)) setPal(PALS.indexOf(GAME.palKey)); layout(); devPlace(); devColors(); newRun(String(opts.seed || newSeed()).toUpperCase(), SNK.runOpts); if (document.fonts) document.fonts.ready.then(draw); };
// SNK.paint(g): hosted, the game calls it inside its frame (engine/render.js), with its own canvas context
let palSeen = null;   // (the game's palette, last seen: changed in its menu, SNEAKERNET follows)
SNK.paint = (gg) => { if (!SNK.on) return; if (GAME.palKey && GAME.palKey !== palSeen) { palSeen = GAME.palKey; if (PALS.includes(palSeen) && PALS[pal] !== palSeen) setPal(PALS.indexOf(palSeen)); }
  const g0 = g; g = gg; SNK.painting = true; try { layout(); draw(); } finally { g = g0; SNK.painting = false; } };
// SNK.openDrum(opts): THE DRUM by itself (THE DECK's SNEAKERNET jack: engine/snk_host.js snkTree). Its BACK stops it.
// opts.train: DIALUP's tour of it (below).
SNK.openDrum = (opts = {}) => { devClass(); storeReload(); ROOT.hidden = false; SNK.on = true; SNK.job = null; layout(); openScreen('drum'); DT = opts.train ? { line: opts.train.line, i: -1 } : null; if (DT) dtNext(); };
// ---------- THE DRUM's tour (Greg, 2026-12-06) ----------
// The deck's SNEAKERNET tour (engine/tutorial.js snkDeckTutScript) has you tap SKILL TREE, and DIALUP carries on in here:
// turn the drum, the trees' themes, skills, augments, then TOOLS, then BACK to the deck (where he signs off). The words
// are the game's (data/tutorial.js, the s_ lines: opts.train.line(id) gives { text, act }). A step with text: his line,
// pointing at `at` (in cells); a tap or a key: on. One with `done`: his "do this" pill (act) on the line over the card,
// and the drum answers as ever; done: on. Drawn with the game's callouts, as the training's (coDraw).
const DRUM_TOUR = [
  { id: 's_drum', at: { sx: 21, sy: 3, w: 14, h: 1 } },   // (the trees' names, up top: the two on the right)
  { id: 's_turn', done: () => SCR.tree !== DT.tree0 },
  { id: 's_themes', at: { sx: 1, sy: 28, w: 34, h: 1 } },   // (the tree's card)
  { id: 's_skills' }, { id: 's_augs' }, { id: 's_term' },
  { id: 's_totools', done: () => SCR.tab === 'tools', at: { sx: 19, sy: 1, w: 9, h: 1 } },   // (drum.js draw: [ TOOLS ])
  { id: 's_tools' },
  { id: 's_back', done: () => false, at: { sx: 0, sy: 0, w: 8, h: 1 } },   // (BACK: SNK.stop ends the tour with the drum)
];
let DT = null;   // { line, i, said (its text is done), tree0 }
const DRUM_CO_ROW = 26;   // (his pill: on THE DRUM's "drag to turn" row (sneakernet/drum.js draw), which says the same; not over the card)
const DCO = { pop: null, leaving: null, nudge: 0, src: null };   // (its callouts' holder, as CO)
const dtStep = () => DT && DRUM_TOUR[DT.i];
const dtLineUp = () => { const s = dtStep(); return !!(s && !DT.said && DT.line(s.id).text); };
function dtNext() {   // on to the next step (or the next half of this one: its line said, now its task)
  const s = dtStep();
  if (s && !DT.said && s.done && DT.line(s.id).text) { DT.said = true; DT.tree0 = SCR && SCR.tree; return; }
  DT.i++; DT.said = false;
  if (!dtStep()) { DT = null; return; }
  DT.tree0 = SCR && SCR.tree;
  if (!DT.line(dtStep().id).text) DT.said = true;   // (a task with no line: straight to its pill)
}
function dtDraw(now) {
  const CA = GAME.callout; if (!CA) return;
  if (DT && DT.said && dtStep().done && dtStep().done()) dtNext();
  const s = dtStep(), line = s && !DT.said, src = s ? s.id + (line ? ':line' : ':task') : null;
  if (src !== DCO.src) {
    if (DCO.pop && DCO.pop.lay) DCO.leaving = { pop: DCO.pop, t0: now };
    const l = s && DT.line(s.id);
    DCO.pop = !s ? null : line ? Object.assign({ t0: now, ok: true, text: l.text }, DIALUP_CALLOUT) : Object.assign({ t0: now, mini: true, act: l.act || '', row: DRUM_CO_ROW }, DIALUP_CALLOUT);
    DCO.src = src;
  }
  if (DCO.leaving) { const te = now - DCO.leaving.t0; if (te > CA.exitMs(DCO.leaving.pop)) DCO.leaving = null; else CA.draw(DCO, DCO.leaving.pop, now, te); }
  if (DCO.pop) { const a = s && s.at; DCO.pop.lay = CA.layout(DCO.pop, DCO.pop.mini || !a ? null : { x: a.sx, y: a.sy, w: a.w, h: a.h }); CA.draw(DCO, DCO.pop, now, -1); }
}
function dtOn() {   // a tap or a key on his line: the whole line first (still coming in), then on
  const p = DCO.pop, CA = GAME.callout;
  if (p && CA && p.lay) { const now = performance.now(); if (CA.skip(p, now)) return; if (now - p.t0 - CA.times(p).done < 250) return; }
  dtNext();
}
SNK.drumTour = () => DT ? { step: dtStep().id, line: dtLineUp() } : null;   // (for a check)
SNK.stop = () => { closeScreen(); DT = null; DCO.pop = null; DCO.leaving = null; DCO.src = null; if (!SNK.on) return; const r = SNK.result(), job = SNK.job; SNK.on = false; SNK.job = null; ROOT.hidden = true; if (GAME.done) GAME.done(r, job); };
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
  reveal: on => { devRun(); devReveal = on == null ? !devReveal : on; look(); draw(); return 'show all: ' + (devReveal ? 'ON' : 'OFF'); },
  floor: n => { devRun(); if (n === 'roof' || n === 'r') { if (!S.roof) throw new Error('no roof on this run'); goRoof(); return 'THE ROOF'; }
    const i = Math.round(+n) - 1; if (!(i >= 0 && i < S.floors.length)) throw new Error('floors: 1-' + S.floors.length + (S.roof ? ', or roof' : '')); goFloor(i); return 'F' + (i + 1); },
  payload: () => { devRun(); const i = S.floors.findIndex(g => g.payload); if (i < 0) throw new Error('no payload left'); if (i !== S.fi || S.onRoof) goFloor(i); takePayload(F()); look(); draw(); return 'yours. the ALARM is on.'; },
  win: () => { devRun(); if (!S.have && S.floors.some(g => g.payload)) { const i = S.floors.findIndex(g => g.payload); const f = S.floors[i]; f.payload && takePayload(f); }
    leaveBy('door', 'C L E A N   J O B', 'out the door, with it. (dev)'); return 'out.'; },
  int: n => { devRun(); S.intMax = Math.max(S.intMax || MAX_INT, Math.round(n)); S.int = Math.max(1, Math.round(n)); draw(); return 'INT ' + S.int + '/' + S.intMax; },
  calm: () => { devRun(); const f = F(); S.heat = 0; f.trip = 0; S.alarm = S.have ? Math.max(S.alarm, 99) : S.alarm; for (const p of f.pats) p.chase = 0; say('(dev) all calm.', C.money); draw(); return 'ALERT 0, no chase, no trip.'; },
  clock: () => { devRun(); toggleClock(); return 'clock: ' + (clockOff ? 'stopped' : 'running'); },
  gear: (k, n) => { devRun(); if (!SNK_ITEMS[k]) throw new Error('no such tool: ' + k); const it = SNK_ITEMS[k], c = Math.max(1, Math.round(n || it.stack || 1)), g = S.gear.find(x => x.key === k);
    if (g) g.n += c; else if (S.gear.length < 4) S.gear.push({ key: k, n: c }); else S.gear[3] = { key: k, n: c };   // (the tray is four across)
    draw(); return itemName(it) + ' x' + (g ? g.n : c); },
  tools: () => Object.keys(SNK_ITEMS).map(k => [k, itemName(SNK_ITEMS[k])]),
};
window.__demo = { get hits() { return hits; }, grapple: (dx, dy) => grapple(dx, dy), wakeMimic: (x, y) => { const f = F(); f.stations.set(x + ',' + y, { kind: 'L', mimic: true }); set(f, x, y, 'L'); wakeMimic(f, x + ',' + y); }, meLook: now => meLook(F(), now), unitLook, camLook: (c, now) => camLook(F(), c, now), get booms() { return booms; }, get co() { return CO; }, coOn, toggleHelp, get helpOpen() { return helpOpen; }, get pop() { return POP; }, boxKey, goRoof, itemText: k => [itemName(SNK_ITEMS[k]), itemTip(SNK_ITEMS[k]), itemDesc(SNK_ITEMS[k])], chooseStation, setBuilding, sight: { los, losLow, newFloor, set }, openViewer, viewerShow, roomSheet, floorRing, VIEW_ROOMS, VIEW_SHAPES, V,get S() { return S; }, deny, boom: (x, y) => { boom(x, y); draw(); }, replayLoad: () => { S.floorKey = null; draw(); }, act, use, useGear, newRun, setPal, PALS, draw, goFloor, setReveal: v => { devReveal = v; look(); draw(); }, outTurns, toggleTimed, get timed() { return timed; }, peek, actions, doAction, pickLoadout: k => SCREEN === 'loadout' ? SCR.go() : closeLoadouts(k), get screen() { return SCREEN; }, get scr() { return SCR; }, givePassives: ks => { S.passives = ks; setPassives(); look(); }, youDark, TERM: TERM_CMDS, phoneRooms, phoneAt, mapTap, grabPayload: () => { takePayload(F()); tick(); look(); draw(); }, setUi: lk => { ui = UIS.findIndex(u => u.look === lk); draw(); }, openKit, openStation, snapTap, tapWorth, trip: () => trip(F()), get L() { return L; }, SNK_CHIPS, tagUnit, tree: { get TREE() { return TREE; }, set TREE(v) { TREE = v; }, NODES, buyNode, ownedSkills, ownedAugs, toolsUnlocked, lvl2Now, setLoadout, KITS, ownedPacks, leave, openTree, tickNode }, taskOn: () => taskOn(), glimpse: (x, y) => tutGlimpse(F(), [x, y]), tutHl: () => { const b = tutBeat(); return b && b.hl ? b.hl(F()) : null; }, pulseNow: () => tutPulseRects(F(), hits, performance.now()), tutBeat: () => tutBeat() };   // (for tools/checks/snk_check.js and the game's tests)
};
