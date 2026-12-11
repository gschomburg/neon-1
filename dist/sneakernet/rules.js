// NeoN+1 sneakernet/rules.js: SNEAKERNET's rules: the run (S: newRun, F, toFloor), the turn (act, tick, look: what
// you see), the clocks, ACTIONS and USE, gear and passives in the game's shapes (pass, lv, itemName), the feats' tally,
// and the ways out (leave). No drawing. Split out of sneakernet.js (code review F6). FLOOR SECURITY and the floor's
// moving parts (the units' steps, the ALERT meter and the ALARM, belts, fleas, mimics, crowds, knocks and locks) are
// sneakernet/security.js: tick and act call them through K.late; its numbers (PAT_PACE, TRIP_TURNS...) stay here.
// SNK.makeRules(K) (sneakernet/parts.js): made first of the parts; everything it takes from the others is looked up at
// a call (K.late, or K.CO, K.TUT_END_OPEN, K.helpOpen, K.STORE, K.TREE). From K: GAME, C, $, SND, openScreen, GEN, LOOK.
// It owns the run, S: newRun assigns it and tells every part (K.tellRun: PARTS.setRun). Its other lets, on K as get /
// set: clockOff, devReveal, timed, flashT, shakeT.
// Gives every name it declares (see the return).
// Loads before sneakernet.js.
'use strict';
NEON_FILES.push(['sneakernet/rules.js', 'v16.98']);
var SNK = window.SNK = window.SNK || {};

SNK.makeRules = (K) => {
const { GAME, C, $, SND, openScreen } = K;
const { D4, DARK_SEE, DARK_SEE_YOU, EP1, MH, MW, SET_RUNS, T, at, bfs, captchaAt, doorOpen, ductLink, exitNear, floorGen, floorLayer, floorOne, floorRoof, hashStr, inCone, litAt, los, opaque, pat, rngFrom, route, secondPayload, set, shuffled, unitName, unlock, wscanBeam } = K.GEN;
const { armCells, lockAt } = K.LOOK;
const { backup, beamStun, beltsStep, boom, burstAt, callHover, climbRope, coverNote, crowdStep, devCheat, dialupSay, dirOf, dodged, doorBeside, draw, drill, fleasStep, floorWipe, grapple, grappleUp, heatUp, helpSeen, infoAt, knock, knockedOut, layMine, lvl2Now, mimicStep, mineCheck, openLoadouts, openStation, patStep, pickLock, pickUpBox, pop, reinforce, reverseBelt, sabotageTargets, secUnit, setLoadout, shadowStep, sockPuppet, spam, spend, spotTiles, spotted, stationBeside, stationsBeside, stepTile, storeSave, throwHolo, throwNoise, toolTree, trainingCaught, tutCheck, tutDone, tutEnd, tutLocked, tutNo, walkHome, wreck } = K.late;
// ---------- the seed ----------
const newSeed = () => Array.from({ length: 6 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(Math.random() * 32)]).join('');

// ---------- tiles ----------
const INFO = SNK.TILE_INFO;   // (each tile's name and words: sneakernet/data/tiles.js)

// ---------- a floor ----------

// ---------- F1: THE RING (by hand: round 2's map 1) ----------

// ---------- THE TRAINING: sneakernet/training.js (made at the end of boot, TRAIN) ----------
// THE BBS: SYSOP saw you (or you walked into him), or your INT ran out. Banned.
function banned(line) {
  S.over = { win: false, head: 'B A N N E D', sysop: /SYSOP/.test(line), lines: [line, 'SYSOP: "banned."', 'DIALUP: "i\'ll make a new one."'] };   // (3 lines, 32 wide: leave(). sysop: SNK.result)
}

// ---------- F2, F3: from the seed ----------
// THE CEO'S OFFICE (Greg, 2026-11-24): a side room (one door), the best loot cache (rich finds), a big desk, a plant;
// a CAM inside, watching it (placed with the others: ceoCam). About 1 floor in 4 (B.ceo).
const CEO_FINDS = [['THE CEO\'S BONUS', 140], ['MERGER PLANS', 120], ['A GOLD CREDSTICK', 110], ['BOARD MINUTES', 95], ['THE SLUSH FUND', 160], ['A PRIVATE KEY', 130]];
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
const HOVER_TURNS = 6;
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
const REINF_EVERY = 10, REINF_MAX = 6;
const KNOCK_ON = new Set(['#', 'r', 'p', 'u', 'm', 'q', 'h', 'd', '=', 'j', '[', ']', 'x', 'w', 'V', 'C', 'T', '7', 'Z', 'J']);
const knockable = c => KNOCK_ON.has(c);
const KNOCK_RANGE = 8;   // (as the cones measure: across, rows count double. LOUD KNOCK: 14, a NOISE's)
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
  K.tellRun(S);   // (the parts keep their own S, sneakernet/parts.js: the one place S is assigned, so a new one has to tell them too)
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
    K.helpOpen = false;   // (DIALUP does the telling here: the help doesn't open on its own)
    $('kit-form').hidden = true;   // (a loadout form still open from the run before: gone)
  } else {
    K.helpOpen = !helpSeen();   // (the first run that isn't the training: the help, once it's dived into)
    let kit = KITS[0]; try { const k = K.STORE ? K.STORE.kit : localStorage.getItem('neon.sneakernet.kit'); if (KITS.includes(k) || k === 'CUSTOM') kit = k; } catch (e) { /* private mode */ }
    setLoadout(kit); if (GAME.canvas) openScreen('loadout'); else openLoadouts();   // (in the game: THE LOADOUT; the demo's form in Node)
  }
  floorClock(F());
  devCheat();   // (show all or the stopped clock on: the run counts for nothing)
  look();
  draw();
}
const F = () => S.onRoof ? S.roof : S.floors[S.fi];   // (THE ROOF isn't in S.floors: up the stairs from F1, S.onRoof)
// To another floor (roof: THE ROOF; fi stays 0 there), standing at `at` ({ x, y }, [x, y], or a function of the new
// floor giving one): the wipe, its TIMED clock, and nothing carried over from the floor you left (a duct, a peek, an
// aim, PHONE RING's pick, a slide). Every way between floors comes through here (code review 2026-12-11 D3: there were
// 11 copies, and one had lost its clock, S6). Returns the new floor.
function toFloor(fi, roof, at) {
  S.fi = fi; S.onRoof = !!roof; S.inDuct = false; S.peek = null; S.aim = null; S.ring = false; S.slide = null;
  const n = F(), p = typeof at === 'function' ? at(n) : at;
  S.x = Array.isArray(p) ? p[0] : p.x; S.y = Array.isArray(p) ? p[1] : p.y;
  S.floorT = performance.now(); floorWipe(); floorClock(n);
  return n;
}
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
  K.CO.nudge = performance.now();   // (DIALUP's callout shakes too: the game's T.nudge)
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
    else if (c === '+' && tutLocked(f, nx, ny)) return tutNo('locked.', 'not yet.');   // (a training lock: training.js TUT_LOCKS)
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
  if (c === '<' && !S.onRoof && S.fi === 0) { toFloor(0, true, n => n.down); say('up and out: THE ROOF.', C.accent); tick(); look(); return draw(); }
  if (c === '>' && S.onRoof) { const n = toFloor(0, false, n => n.roofAt); say('back down to F1: ' + n.name + '.', C.accent); tick(); look(); return draw(); }
  if (c === 'H' && S.onRoof) {
    if (S.hoverReady) return leaveBy('roof', S.alerts ? 'O F F   T H E   R O O F' : 'C L E A N   J O B', S.have ? 'the hover lifts you off the roof, with it.' + (S.alerts ? '' : ' nobody saw a thing.') : 'off the roof by hover, empty handed.');
    if (!(S.hover > 0)) return callHover(f);
    say('the hover\'s coming: ' + S.hover + ' turns. hold out.', C.money); return draw();
  }
  if (c === '>' && S.tut && !tutDone('chips')) return tutNo('not yet.', 'the skill book first.');   // (the training: the stairs wait for the SKILL BOOK)
  if (c === '>') { const n = toFloor(S.fi + 1, false, n => n.up); say('down to F' + (S.fi + 1) + ': ' + n.name + '.', C.accent); tick(); look(); return draw(); }
  if (c === '<') { const n = toFloor(S.fi - 1, false, n => n.down); say('up to F' + (S.fi + 1) + ': ' + n.name + '.', C.accent); tick(); look(); return draw(); }
  if (c === 'E') return leaveBy('door', S.have ? (S.alerts ? 'O U T' : 'C L E A N   J O B') : 'O U T', S.have ? (S.alerts ? 'out the way you came, with it. they saw you, though.' : 'in and out the same door, with it. nobody saw a thing.') : 'out, empty handed.');
  if (c === 'F') return leaveBy('fire', 'L O U D   E X I T', S.have ? 'out the fire exit, with it. every daemon heard.' : 'out the fire exit, empty handed. loud.');
  // THE CHUTE: down into THE TRASH, a floor below (no trash room: the stairs up there). Not a way out any more.
  if (aim0 === 'GRAPPLE' && canClimb(f)) { return grappleUp(); }   // (GRAPPLE LVL 2: up the chute, from anywhere in THE TRASH)
  if (c === 'K' && S.fi + 1 < S.floors.length) { tally('chute'); toFloor(S.fi + 1, false, n => n.trash || n.up); say('down the chute. you land in THE TRASH.', C.accent); tick(); look(); return draw(); }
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
function fellNow() { tally('fell'); if (K.STORE) { K.STORE.fell = true; storeSave(); } }
const fellBefore = () => K.STORE ? !!K.STORE.fell : (REC.stats.fell || 0) > 0;
function leave(head, line) {
  // EPISODE 1 ends on the shareware screen; THE BBS on whether the envelope's in, and whether anyone saw you
  // (the end screen: 3 lines at most, 32 wide each, or they run into each other and the buttons)
  // (first DIALUP's questions, at the exit: tutEnd. Then the end screen: no quest in it, the training stands alone. Greg, 2026-12-01)
  if (S.training && S.tut && !S.tut.ended) { S.tut.ended = true; dialupSay(K.TUT_END_OPEN, () => tutEnd(() => leave(head, line))); return draw(); }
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
return { newSeed, INFO, banned, CEO_FINDS, readNote, readSign, tryCaptcha, TRASH_FINDS, canClimb, crLeft, LOOT_FINDS,
  FLARE_FADE, flareAt, atLv2, itemName, itemTip, itemDesc, lv, SNK_ITEMS, SNK_CHIPS, KITS, PASSIVES, pass,
  gearList, GEAR_SLOTS, setPassives, youDark, seenRange, HOVER_TURNS, MAX_INT, FLOOR_PACE, OUT_PACE, OUT_SPARE,
  TRIP_TURNS, TRIP_MAX, HEAT_MAX, HEAT_FADE, STEP_MS, DECRYPT_MS, PAT_HALF, PAT_RANGE, PAT_PACE, KO_TURNS,
  toggleClock, toggleTimed, floorClock, outTurns, REINF_EVERY, REINF_MAX, KNOCK_ON, knockable, KNOCK_RANGE,
  SNK_FEATS, REC, tally, LAYER_FROM, newRun, F, toFloor, say, hurt, SHAKE_MS, SHAKE_CELLS, deny, PEEK_MORE,
  look, act, peek, takePayload, tick, GUARD_TURN, canUse, use, STATION_NAME, ARROW, actions, takeDown,
  actLabel, doAction, edgeTool, roofOut, roofLeave, leaveBy, fellNow, fellBefore, leave,
  get clockOff() { return clockOff; }, set clockOff(v) { clockOff = v; }, get devReveal() { return devReveal; }, set devReveal(v) { devReveal = v; },
  get timed() { return timed; }, set timed(v) { timed = v; }, get flashT() { return flashT; }, set flashT(v) { flashT = v; }, get shakeT() { return shakeT; } };
};
