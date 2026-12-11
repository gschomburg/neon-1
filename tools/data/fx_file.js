// NeoN+1 tools/data/fx_file.js: writes and reads dist/data/fx.js (the effects' settings, FX_LOOKS), and says what each
// setting is (LOOKS: label, kind, note; and where the effect shows, for the neon editor's FX tab).
//   node tools/data/fx_file.js        rewrites the file in its own format (a check that it round-trips)
//
// Kinds: ms = milliseconds; share = 0-1 (a chance, or a part of something); num = a plain number; cells = a distance in
// cells; pair = two numbers; col = a palette name (accent, danger, money...), '#hex', or 'ink:<hacker>'; chars = a few
// characters; sound = a Sound.* name; set = one of the shared character sets (SETS), not edited per effect.
// Needs tools/data/data_file_core.js loaded first in a page (node requires it).
(function (root) {
  const mod = typeof module !== 'undefined' ? module : null;
  const C = mod && mod.exports ? require('./data_file_core.js') : root.NEON_DATA_FILE;
  // The shared character sets: written once at the top of the file, used by name in the looks.
  const SETS = [
    { name: 'FX_GLITCH', label: 'glitch characters', note: 'the glitch characters (one set everywhere: glitch, cue, garble)' },
    { name: 'FX_NOISE', label: 'noise characters', note: 'the softer noise a burst flashes to (mold, d0g\'s tics)' },
  ];
  // Where an effect shows, for the tab's "show" buttons: a cutscene frame, d0g's card / death screen, the mold glitch.
  const DISC_CITY = { label: 'DISC: the laundromat', scene: 'disc', frame: 1 }, DISC_POPS = { label: 'DISC: POPS', scene: 'disc', frame: 3 };
  const DISC_HEAD = { label: 'DISC: POPS up close', scene: 'disc', frame: 6 }, DISC_SLOT = { label: 'DISC: the slot', scene: 'disc', frame: 5 };
  const DISC_D0G = { label: 'DISC: d0g\'s logo', scene: 'disc', frame: 10 }, PROD_ROOM = { label: 'PRODIGAL: the slab', scene: 'prodigal', frame: 8 };
  const PROD_SLAB = PROD_ROOM, PROD_FIGHT = { label: 'PRODIGAL: G0D fights the upload', scene: 'prodigal', frame: 15 }, PROD_END = { label: 'PRODIGAL: the mold going', scene: 'prodigal', frame: 29 };
  const PROD_EYES = { label: 'PRODIGAL: the eyes', scene: 'prodigal', frame: 17 }, GATE = { label: 'GATE', scene: 'gate', frame: 1 };
  const CODEX = { label: 'the codex', codex: true }, MOLDWIPE = { label: 'a transition (at the G0D tab\'s mold level)', moldwipe: true };
  const TITLE = { label: 'the title screen', title: true }, EYEWIPE = { label: 'a transition (at the G0D tab\'s eyes level)', eyewipe: true };
  const YOU = { label: 'your card (THE BOARD > YOU)', you: true };   // (the editor shows the card color that uses it)
  const CARD = { label: 'd0g\'s rival card', card: 'd0g' }, DEATH = { label: 'd0g\'s death screen', death: 'd0g' }, MOLD = { label: 'mold glitch (G0D)', g0d: 'glitch' };
  // SNEAKERNET's shows (engine/editor.js fxsnk): a run with an augment on, a boom by you, the training
  const SNK_ECHO = { label: 'SNEAKERNET: ECHO', snk: 'echo' }, SNK_LOADING = { label: 'SNEAKERNET: LOADING', snk: 'loading' };
  const SNK_BOOM = { label: 'SNEAKERNET: a boom', snk: 'boom' }, SNK_TRAINING = { label: 'SNEAKERNET: the training', snk: 'training' };
  // THE DECK's slot burst (engine/editor.js fxdeck): the dev deck, a chip going in; end: which trail end it leaves
  const DECK_SLOT = { label: 'THE DECK: a chip going in', deck: 'slot' }, DECK_SLOT_TECH = { label: 'THE DECK: a chip going in (tech ends)', deck: 'slot', end: 'tech' };
  const DECK_SLOT_CRUMBLE = { label: 'THE DECK: a chip going in (crumble ends)', deck: 'slot', end: 'crumble' }, DECK_SLOT_MOLD = { label: 'THE DECK: a chip going in (mold ends)', deck: 'slot', end: 'mold' };
  // The chimeras' effects (engine/editor.js fxchimera): the dev screen of random chimeras (engine/dev.js openChimeraFx)
  const CHIMERAS = { label: 'chimeras (a dev screen)', chimera: true };
  // HELLO WORLD's cult fight (engine/editor.js fxcult): the dev's fight, at a stage
  // THE KILN (the testing tab's HELLO WORLD jump: engine/editor.js hello)
  const KILN_SHOW = { label: 'THE KILN', hello: 'kiln' };
  const CULT0 = { label: 'the cult fight: stage 0', cult: 0 }, CULT1 = { label: 'the cult fight: stage 1', cult: 1 }, CULT2 = { label: 'the cult fight: stage 2', cult: 2 };
  const f = (k, kind, label, extra) => Object.assign({ k, kind, label }, extra || {});
  const LOOKS = [
    { key: 'reveal', title: 'DRAWING IN', show: [DISC_CITY, PROD_ROOM],
      note: 'each mark lands at its own moment: `pos` of it from where it is (top or bottom first), `jitter` random. It flashes `flashCol` for the first `flash` of the draw-in. boxMs: a logo\'s color block flickers in.',
      fields: [f('pos', 'share', 'by position'), f('jitter', 'share', 'random'), f('flash', 'share', 'flash for'), f('flashCol', 'col', 'flash color'), f('boxMs', 'ms', 'logo block flicker')] },
    { key: 'mask', title: 'MASK (where an effect sits)', show: [], preview: 'mask',
      note: 'an effect with `where` only shows in drifting patches of noise, strongest in their middles. `scale` = blob size (cells), `drift` = how they move (cells a second), `density` = how much is covered, swinging up and down by `swing` over about `swingMs`; `soft` = the edge fade; `strength` = the most it gets; `fade` = ms to come in. A place can add rect: [x, y, w, h] to keep it in a box (in its art\'s cells).',
      fields: [f('scale', 'cells', 'blob size'), f('drift', 'pair', 'drift x / y', { step: 0.1 }), f('density', 'share', 'covers'), f('swing', 'share', 'swings by'), f('swingMs', 'ms', 'swing over'),
        f('soft', 'share', 'soft edge'), f('strength', 'share', 'strength'), f('fade', 'ms', 'fade in'), f('seed', 'num', 'seed')] },
    { key: 'flicker', title: 'FLICKER', show: [DISC_CITY, PROD_ROOM],
      note: 'drawing in: for the first `window` of a mark\'s draw-in, it blinks (share of the time off, every ms). With `where` (a mask): marks in it blink off share x strength of the time, all along.',
      fields: [f('window', 'share', 'for'), f('ms', 'ms', 'every'), f('share', 'share', 'off')] },
    { key: 'glitch', title: 'GLITCH', show: [DISC_D0G, GATE],
      note: 'drawing in: for the first `window`, a mark is a random glitch character in col, new every ms. With `where` (a mask): marks in it glitch `rate` x strength of the time, all along.',
      fields: [f('window', 'share', 'for'), f('ms', 'ms', 'every'), f('set', 'set', 'characters', { set: 'FX_GLITCH' }), f('col', 'col', 'color'), f('sound', 'sound', 'sound'), f('vol', 'share', 'volume'), f('rate', 'share', 'rate on a mask')] },
    { key: 'tint', title: 'TINT', show: [], preview: 'mask',
      note: 'with `where` (a mask): marks in it pull toward col, `amount` x strength of the way (without one: the whole layer).',
      fields: [f('col', 'col', 'color'), f('amount', 'share', 'amount')] },
    { key: 'cue', title: 'CUE', show: [DISC_CITY],
      note: 'marks stay dark until a word types in, then glitch on for `glitchMs` (hidden `hide` of the time, swapped `swap` of it), then flicker now and then (`share` of the `every` windows, one frame in 3 of `flickMs`).',
      fields: [f('col', 'col', 'color'), f('glitchMs', 'ms', 'glitching on'), f('hideMs', 'ms', 'hide every'), f('hide', 'share', 'hidden'), f('swapMs', 'ms', 'swap every'), f('swap', 'share', 'swapped'),
        f('set', 'set', 'characters', { set: 'FX_GLITCH' }), f('every', 'ms', 'then flicker every'), f('share', 'share', 'flicker chance'), f('flickMs', 'ms', 'flicker frame'), f('sound', 'sound', 'sound')] },
    { key: 'lights', title: 'LIGHTS', show: [DISC_CITY, DISC_POPS, PROD_ROOM],
      note: 'windows and LEDs (ch). Each goes off `off` of the time, re-rolled every `rate` ms; `pulse` of them breathe instead (once a `period`, from breathe[0] up by breathe[1]); `level` = how bright; offCh = the mark when off.',
      fields: [f('col', 'col', 'color'), f('rate', 'ms', 're-roll every'), f('off', 'share', 'off'), f('period', 'ms', 'breathe every'), f('level', 'share', 'brightness'), f('breathe', 'pair', 'breathe from / by', { step: 0.05 })] },
    { key: 'blink', title: 'BLINK', show: [DISC_POPS, DISC_HEAD],
      note: 'marks (match) swap to `to` for `ms`, once an `every` (drifting up to `drift` of it); `twice` = the chance of a double blink.',
      fields: [f('every', 'ms', 'every'), f('ms', 'ms', 'for'), f('drift', 'share', 'drift'), f('twice', 'share', 'double blink')] },
    { key: 'tics', title: 'TICS', show: [DISC_D0G, CARD, DEATH, PROD_EYES],
      note: 'a glitchy logo (d0g): tear + swap + burst together, in col. A hacker\'s own tics are in data/hackers.js.',
      fields: [f('col', 'col', 'color')] },
    { key: 'tear', title: 'TEAR', show: [DISC_D0G, CARD, DEATH],
      note: 'now and then a row jumps a cell sideways for `ms` (share of the rows, once an `every`).',
      fields: [f('every', 'ms', 'every'), f('ms', 'ms', 'for'), f('share', 'share', 'rows')] },
    { key: 'swap', title: 'SWAP', show: [DISC_D0G, CARD],
      note: 'marks swap to their pair (tics.swap: [[from, to]]) for `ms`, `share` of the `every` windows.',
      fields: [f('every', 'ms', 'every'), f('ms', 'ms', 'for'), f('share', 'share', 'chance')] },
    { key: 'burst', title: 'BURST', show: [DISC_D0G, CARD, DEATH, MOLD],
      note: 'a little cluster flashes to noise for `ms`, once an `every`; radius size[0] + up to size[1] (cells are twice as tall as wide, so it\'s round); `gaps` = share of cells in it left alone.',
      fields: [f('every', 'ms', 'every'), f('ms', 'ms', 'for'), f('size', 'pair', 'radius + up to', { step: 0.1 }), f('gaps', 'share', 'gaps'), f('set', 'set', 'characters', { set: 'FX_NOISE' }), f('col', 'col', 'color')] },
    { key: 'ember', title: 'EMBER', show: [DISC_POPS],
      note: 'one mark glows up to col and back over `ms`, once an `every` (a cigarette\'s tip).',
      fields: [f('col', 'col', 'color'), f('every', 'ms', 'every'), f('ms', 'ms', 'for')] },
    { key: 'glow', title: 'GLOW', show: [DISC_CITY],
      note: 'a lamp\'s cone down from (x, y): `rows` deep, `spread` cells out per row, a wash of `alpha`. It comes on at `after` of the draw-in and stutters (dims to `dimTo`) `flickShare` of the `flickMs` windows. The marks in the cone are lit toward col: srcMix / srcBase for the lamp itself, `lit` at the top of the cone.',
      fields: [f('col', 'col', 'color'), f('spread', 'cells', 'spread'), f('alpha', 'share', 'wash'), f('after', 'share', 'on at'), f('flickMs', 'ms', 'stutter every'), f('flickShare', 'share', 'stutter chance'),
        f('dimTo', 'share', 'stutter to'), f('srcMix', 'share', 'lamp mix'), f('srcBase', 'share', 'lamp base'), f('lit', 'share', 'cone light')] },
    { key: 'smoke', title: 'SMOKE', show: [DISC_POPS, DISC_HEAD],
      note: 'puffs off (x, y), one every `every`, drifting (dx, dy) over `life` and fading to the background.',
      fields: [f('every', 'ms', 'a puff every'), f('life', 'ms', 'lasts'), f('dx', 'cells', 'drift x'), f('dy', 'cells', 'drift y'), f('wobble', 'cells', 'wobble'), f('fade', 'share', 'fade')] },
    { key: 'fog', title: 'FOG', show: [DISC_CITY],
      note: 'a band of dots (density) and colons (colons of the dots), drifting `drift` columns a second.',
      fields: [f('density', 'share', 'density'), f('colons', 'share', 'colons'), f('drift', 'num', 'drift')] },
    { key: 'spin', title: 'SPIN', show: [],
      note: 'marks (ch) cycle through `set`, a step every ms (a drive spinning up), once it\'s in and `after` more. (No scene uses it now.)',
      fields: [f('set', 'chars', 'cycle'), f('ms', 'ms', 'step every'), f('after', 'ms', 'after')] },
    { key: 'progress', title: 'PROGRESS', show: [DISC_SLOT],
      note: 'marks light up top to bottom over `ms`: the head cycles `head` (headMs), then all of them `done` (doneMs).',
      fields: [f('col', 'col', 'color'), f('at', 'ms', 'starts at'), f('ms', 'ms', 'takes'), f('head', 'chars', 'head'), f('headMs', 'ms', 'head step'), f('headCol', 'col', 'head color'), f('done', 'chars', 'done'), f('doneMs', 'ms', 'done step')] },
    { key: 'pulse', title: 'PULSE', show: [PROD_SLAB, PROD_FIGHT],
      note: 'lights running along a layer\'s wires (its `wires` marks), into a point or out of it: each run of wire counts its cells from its end nearest the point. A pulse is `len` cells long, one every `gap` cells, moving `speed` cells a second, in col, with a glow of `alpha` behind it. A layer gives pulse: { to: [x, y], dir: \'in\' or \'out\' } and anything it wants different (or a list of them, at once).',
      fields: [f('col', 'col', 'color'), f('speed', 'num', 'speed'), f('gap', 'cells', 'every'), f('len', 'cells', 'length'), f('alpha', 'share', 'glow'), f('wires', 'chars', 'wires')] },
    { key: 'decay', title: 'DECAY', show: [PROD_END],
      note: 'a layer going away (a layer\'s fade: 0-1 of it gone; the mold off b0y): each mark thins down `set` (thick to thin, then gone) over the last `band` of its life, churning a step every `ms`, and dims `dim` of the way to the background. `churn` of the whole marks churn too, so it\'s never still.',
      fields: [f('set', 'chars', 'thick to thin'), f('band', 'share', 'thins over'), f('ms', 'ms', 'churn every'), f('churn', 'share', 'whole marks churn'), f('dim', 'share', 'dims')] },
    // SNEAKERNET's (its effects pass, step 1, 2026-11-29): it reaches them through its host, GAME.FX
    { key: 'scramble', title: 'SCRAMBLE', show: [SNK_ECHO],
      note: 'marks as noise made from a word (a seed), new every step (SNEAKERNET\'s ECHO: the floor you haven\'t seen, as the seed\'s letters, new each turn). `digits` of them are digits, `lower` lower case. ECHO draws them `mix` of the way from mid to accent, walls and halls at `strong`, floors at `faint`.',
      fields: [f('digits', 'share', 'digits'), f('lower', 'share', 'lower case'), f('mix', 'share', 'toward accent'), f('strong', 'share', 'walls'), f('faint', 'share', 'floors')] },
    { key: 'sweep', title: 'SWEEP', show: [SNK_LOADING],
      note: 'a band across an area, showing what\'s under it (SNEAKERNET\'s LOADING: a new floor wipes in whole, then out). It fills in from the left over `fill` of the time, holds for `hold`, then clears from the left. How long it takes is the place\'s own (LOADING\'s ms). Within `churn` cells of the moving edge, LOADING churns the floor you haven\'t seen (glitch characters, in col), so it lands on the real thing and falls back to dark (or ECHO).',
      fields: [f('fill', 'share', 'fills over'), f('hold', 'share', 'holds for'), f('churn', 'cells', 'churns over'), f('col', 'col', 'churn color'), f('set', 'set', 'characters', { set: 'FX_GLITCH' })] },
    { key: 'echoscan', title: 'ECHO SCAN', show: [SNK_ECHO],
      note: 'a front down an area, a pass every `period` (taking `ms` of it), `ragged` rows uneven by column (SNEAKERNET\'s ECHO: its letters change as the front passes, and within `band` rows of it `glitch` of them are glitch characters, in col).',
      fields: [f('period', 'ms', 'a pass every'), f('ms', 'ms', 'a pass takes'), f('band', 'num', 'band rows'), f('ragged', 'num', 'ragged rows'), f('glitch', 'share', 'glitching'), f('col', 'col', 'color'), f('set', 'set', 'characters', { set: 'FX_GLITCH' })] },
    { key: 'heartbeat', title: 'HEARTBEAT', show: [],
      note: 'two quick blinks once a `period`, `ms` each, `gap` apart: the HUD\'s INT bar at 1 left, and SNEAKERNET\'s @ at 1 INT.',
      fields: [f('period', 'ms', 'once every'), f('ms', 'ms', 'a blink'), f('gap', 'ms', 'second blink at')] },
    { key: 'status', title: 'YOUR @ (SNEAKERNET)', show: [],
      note: 'your @\'s statuses, each on a channel of its own so they stack (Greg, 2026-12-04). Brightness: in full cover the chip at `full`, half cover `half`, CLOAKed (or unseen) `cloak`, pulsing `pulse` more on BREATHE. The glyph: in a UNIFORM you\'re a P; its last `flipTurns` turns it flips with the @ every `flip` ms. Size: at 1 INT it grows to `beat` on the HEARTBEAT.',
      fields: [f('full', 'share', 'full cover'), f('half', 'share', 'half cover'), f('cloak', 'share', 'cloaked'), f('pulse', 'share', 'cloak pulses'), f('flip', 'ms', 'flips every'), f('flipTurns', 'num', 'flips for (turns)'), f('beat', 'num', 'grows to')] },
    { key: 'patrols', title: 'PATROLS (SNEAKERNET)', show: [],
      note: 'a unit\'s state, in its own cell (Greg, 2026-12-04): stunned, its letter swaps with a *; searching (going to where it last saw or heard something), with a ? in the `search` color, on a wash of it; chasing (it sees you), a danger wash. A swap every `swap` ms.',
      fields: [f('swap', 'ms', 'swaps every'), f('search', 'col', 'searching')] },
    { key: 'emp', title: 'EMP (SNEAKERNET)', show: [],
      note: 'the EMP going off: a ring out to its range over `ms`, marks from `set` in col, thinning as it goes. A CAM it knocks out glitches (a glitch character swapping in every `glitch` ms) while it\'s off, and comes back on with a DECRYPT over `decrypt` ms.',
      fields: [f('ms', 'ms', 'ring takes'), f('set', 'chars', 'ring marks'), f('col', 'col', 'color'), f('glitch', 'ms', 'off CAM glitches every'), f('decrypt', 'ms', 'back on over')] },
    { key: 'alarm', title: 'ALARM (SNEAKERNET)', show: [],
      note: 'while the alarm\'s going (the payload\'s out, or the backup\'s coming): the HUD\'s rules turn the palette\'s danger color, breathing from `pulse` to full, and the clock blinks inverted every `blink` ms.',
      fields: [f('blink', 'ms', 'clock blinks every'), f('pulse', 'share', 'rules breathe from')] },
    { key: 'marks', title: 'MARKS (SNEAKERNET)', show: [],
      note: 'little marks, each in its own cell, swapping every `swap` ms: where a NOISE lands (and any noise the HEAVY and WATCHDOG go to), its `noise` marks for a turn; HOLO\'s decoy flickers to `holo`, more in its last `holoEnd` turns. A SNARE or PRESSURE TILE going off: a quick BOOM one cell round, `pop` ms, `popCh` in `popCol`.',
      fields: [f('swap', 'ms', 'swap every'), f('noise', 'chars', 'noise marks'), f('holo', 'share', 'HOLO flickers to'), f('holoEnd', 'num', 'HOLO fading (turns)'), f('pop', 'ms', 'trap pop'), f('popCh', 'chars', 'trap mark'), f('popCol', 'col', 'trap color')] },
    { key: 'grapple', title: 'GRAPPLE (SNEAKERNET)', show: [],
      note: 'the GRAPPLE: a line (one stroke, `width` of a cell, in col) shoots out to where it catches over `shoot` ms, then you zip along it over `zip` ms, easing in and out, the line taken in behind you.',
      fields: [f('shoot', 'ms', 'shoots out over'), f('zip', 'ms', 'you zip over'), f('col', 'col', 'color'), f('width', 'share', 'line width')] },
    { key: 'stations', title: 'STATIONS (SNEAKERNET)', show: [],
      note: 'used and unused, one look for every station (terminals, re-ups, loot, the machines): unused, its own color, breathing `glow` toward the background; used, it fades to dim over `fade` ms. A CAPTCHA door\'s ? glitches `captcha` of the time; solved, it decrypts into the open door over `decrypt` ms.',
      fields: [f('glow', 'share', 'unused breathes'), f('fade', 'ms', 'used fades over'), f('captcha', 'share', 'CAPTCHA glitches'), f('decrypt', 'ms', 'solved decrypts over')] },
    { key: 'moves', title: 'MOVES (SNEAKERNET)', show: [],
      note: 'things that moved between turns slide instead of jumping: a CAM turning its cone over `cam` ms, a crate along its belt over `crate` ms. A DART streaks to its PATROL over `dart` ms. THE PRESS thumps when it crushes a crate: it grows to `pressScale` and back over `press` ms, throwing bits.',
      fields: [f('cam', 'ms', 'CAM turns over'), f('crate', 'ms', 'crate slides over'), f('dart', 'ms', 'DART flies over'), f('press', 'ms', 'PRESS thumps over'), f('pressScale', 'num', 'PRESS grows to')] },
    { key: 'snksmoke', title: 'SMOKE (SNEAKERNET)', show: [],
      note: 'SMOKE: a haze at `alpha`, drifting `drift` more or less across it, a wave every `ms`; thinner its last turn.',
      fields: [f('alpha', 'share', 'haze'), f('drift', 'share', 'drifts'), f('ms', 'ms', 'a wave every')] },
    { key: 'honeypot', title: 'HONEYPOT (SNEAKERNET)', show: [],
      note: 'a HONEYPOT waking (Greg, 2026-12-04: a jump scare): its L grows to `scale` and back over `ms`, turning into the M `swap` of the way in, shedding bits as it goes, and the screen shakes `shake` cells. Its sound: sneakernet/sound.js honeypot.',
      fields: [f('ms', 'ms', 'takes'), f('scale', 'num', 'grows to'), f('swap', 'share', 'turns at'), f('shake', 'num', 'shake')] },
    { key: 'zzz', title: 'ZZZ', show: [],
      note: 'little z\'s drifting up off a sleeper (SNEAKERNET\'s OUT COLD): `count` at a time, each rising `rise` cells over `ms`, swaying `sway` cells, growing as it goes and fading out, in col.',
      fields: [f('ms', 'ms', 'each lasts'), f('count', 'num', 'at a time'), f('rise', 'cells', 'rises'), f('sway', 'cells', 'sways'), f('ch', 'chars', 'mark'), f('col', 'col', 'color')] },
    { key: 'drill', title: 'DRILL', show: [],
      note: 'SNEAKERNET\'s DRILL: a thin beam reaching out a cell every `step` ms along the cut (its head col2), then it blows out: each cell goes down through `blocks` over `blow` ms, and bits (`bit`) fly off it, `spread` cells. A little shake as it blows (`shake` cells; 0: none).',
      fields: [f('step', 'ms', 'a cell every'), f('blow', 'ms', 'blows out over'), f('blocks', 'chars', 'blocks'), f('bits', 'num', 'bits'), f('bit', 'chars', 'bit'), f('spread', 'cells', 'bits fly'), f('shake', 'num', 'shake'), f('col', 'col', 'color'), f('col2', 'col', 'head')] },
    { key: 'boom', title: 'BOOM', show: [SNK_BOOM],
      note: 'marks (ch) flying out from a cell over `ms`, `spread` cells farther by the end, in col, then col2 from `turn` of the way (SNEAKERNET\'s CHARGE and MINE).',
      fields: [f('ms', 'ms', 'takes'), f('spread', 'cells', 'spreads'), f('ch', 'chars', 'mark'), f('col', 'col', 'color'), f('col2', 'col', 'then'), f('turn', 'share', 'turns at')] },
    // the trails and their ends (THE DECK's slot burst; engine/fx.js trails, trailEnd)
    { key: 'trails', title: 'TRAILS', show: [DECK_SLOT],
      note: 'lines shooting out of something (THE DECK: a chip going in, in its rarity): count (from / to) of them, rounded box lines, each from a random cell on its edge heading away, `len` cells (from / to), turning `turn` of the steps, `stagger` ms apart, a cell every `ms` (from / to). The head is `glow` of the way to bright; a tail `tail` long fades out behind it. Where each one stops it leaves its `end`: tech, crumble or mold.',
      fields: [f('count', 'pair', 'lines / up to', { step: 1 }), f('len', 'pair', 'long / up to', { step: 1 }), f('turn', 'share', 'turns'), f('stagger', 'ms', 'apart'), f('ms', 'pair', 'a cell every / up to', { step: 1 }), f('tail', 'num', 'tail'), f('glow', 'share', 'head glow'), f('end', 'chars', 'end (tech, crumble, mold)')] },
    { key: 'techend', title: 'TRAIL END: TECH', show: [DECK_SLOT_TECH],
      note: 'a tech blob (one of `set`, split by |) where a trail stops, in its color: scrambled for `scramble`, then it glows (bold till `fade` of its life), dims from `fade`, and goes to dots at `dots`. It lasts `life` (from / to).',
      fields: [f('set', 'chars', 'blobs (|)'), f('life', 'pair', 'lasts / up to', { step: 10 }), f('scramble', 'ms', 'scrambled for'), f('fade', 'share', 'dims from'), f('dots', 'share', 'dots at')] },
    { key: 'crumble', title: 'TRAIL END: CRUMBLE', show: [DECK_SLOT_CRUMBLE],
      note: 'a lump where a trail stops, breaking down through `set` (whole to crumbs) in its color, dimming, and `bits` bits falling off it, up to `spread` cells to the side and `fall` rows down. It lasts `life` (from / to).',
      fields: [f('set', 'chars', 'whole to crumbs'), f('life', 'pair', 'lasts / up to', { step: 10 }), f('bits', 'num', 'bits'), f('spread', 'cells', 'to the side'), f('fall', 'cells', 'falls')] },
    { key: 'moldend', title: 'TRAIL END: MOLD', show: [DECK_SLOT_MOLD],
      note: 'a spot of G0D\'s mold where a trail stops (its own colors: MOLD), growing out to `size` cells over the first `grow` of its life, then thinning away over the last `thin`. Its marks: `set`, thick to thin. It lasts `life` (from / to).',
      fields: [f('set', 'chars', 'thick to thin'), f('life', 'pair', 'lasts / up to', { step: 10 }), f('size', 'cells', 'grows to'), f('grow', 'share', 'grows for'), f('thin', 'share', 'thins over')] },
    { key: 'breathe', title: 'BREATHE', show: [SNK_TRAINING],
      note: 'a 0-1 wave, out and back, once a `period` (SNEAKERNET\'s training boxes grow and fade on it; THE LOADOUT\'s title shines on its own, slower one).',
      fields: [f('period', 'ms', 'period')] },
    { key: 'twinkle', title: 'TWINKLE', show: [],
      note: 'glints that come and go: each of `count` goes through `ch` (`ms` a step), then waits `gap` ms and comes back at another spot (a quest item: the [£] while you carry one, its row in the LOOT bag).',
      fields: [f('ch', 'chars', 'steps'), f('ms', 'ms', 'a step'), f('gap', 'ms', 'then waits'), f('count', 'num', 'glints'), f('col', 'col', 'color')] },
    { key: 'shimmer', title: 'SHIMMER', show: [],
      note: 'a soft light runs along a line of text: `size` cells wide, `ms` to cross, once an `every`, at most `alpha` of the way to col (the main quest\'s name on THE BOARD > QUESTS).',
      fields: [f('every', 'ms', 'once an'), f('ms', 'ms', 'to cross'), f('size', 'cells', 'width'), f('alpha', 'share', 'strength'), f('col', 'col', 'color')] },
    // the card colors (data/palettes.js styles, fx; engine/fx.js CARD_FX), shown on THE BOARD > YOU
    { key: 'aurora', title: 'CARD: BOREALIS', show: [YOU],
      note: 'card colors are #hex (a card looks the same whatever the palette). Three bands (col, col2, col3) drift across, `size` cells wide, a pass every `ms`, a stripe running through them, at most `alpha`.',
      fields: [f('col', 'col', 'band 1'), f('col2', 'col', 'band 2'), f('col3', 'col', 'band 3'), f('size', 'cells', 'band size'), f('ms', 'ms', 'a pass'), f('alpha', 'share', 'strength')] },
    { key: 'corrupt', title: 'CARD: CORRUPT', show: [YOU],
      note: 'once an `every` (somewhere in it), for `ms`: `share` of the letters glitch (in col), and a row tears a cell sideways `tear` of the time (d0g\'s glitch). `small` of the flashes only hit a patch `r` cells across; after each, `spots` little patches stay glitched up to `after` longer, each on its own (an aftershock).',
      fields: [f('every', 'ms', 'every'), f('ms', 'ms', 'for'), f('share', 'share', 'letters'), f('tear', 'share', 'tears'), f('col', 'col', 'color'), f('small', 'share', 'patch only'), f('r', 'cells', 'patch size'), f('spots', 'num', 'aftershocks'), f('after', 'ms', 'they last up to')] },
    { key: 'signal', title: 'CARD: SIGNAL', show: [YOU],
      note: 'once an `every`, a blob of noise washes over the card for `ms` and fades: half of `size` across to all of it, bg col (at most `alpha`), its marks col2.',
      fields: [f('every', 'ms', 'every'), f('ms', 'ms', 'for'), f('size', 'cells', 'blob size'), f('alpha', 'share', 'strength'), f('col', 'col', 'wash'), f('col2', 'col', 'marks')] },
    { key: 'bloom', title: 'CARD: BLOOM', show: [YOU],
      note: '`blobs` patches of mold, each on its own clock (about `ms` a cycle): it grows for `grow` of it, a lumpy shape mostly under half of `size` cells, holds till `hold`, then dies back and comes up elsewhere. r1-r3: its colors, thin to thick; ch: its marks, thin to thick; col: its marks\' and the text\'s color.',
      fields: [f('ms', 'ms', 'a cycle'), f('grow', 'share', 'grows for'), f('hold', 'share', 'holds till'), f('size', 'cells', 'size'), f('blobs', 'num', 'blobs'), f('r1', 'col', 'thin'), f('r2', 'col', 'thicker'), f('r3', 'col', 'thickest'), f('ch', 'chars', 'marks'), f('col', 'col', 'color')] },
    { key: 'kaboom', title: 'CARD: KABOOM', show: [YOU],
      note: '`share` of the cells, now and then: they heat up over `heat` (col, then col2, at most `alpha`; the text glows hot), then pop: the letter and `bits` bits of noise fall apart and fly off (the game\'s crumble, at `power`), and the cell stays empty for `pop`, then rests `rest`.',
      fields: [f('heat', 'ms', 'heats up'), f('pop', 'ms', 'empty for'), f('rest', 'ms', 'rests'), f('share', 'share', 'cells'), f('alpha', 'share', 'glow'), f('col', 'col', 'warm'), f('col2', 'col', 'hot'), f('hot', 'col', 'the text, hot'), f('bits', 'num', 'extra bits'), f('power', 'share', 'how hard')] },
    { key: 'shine', title: 'CARD: CHROME SHINE', show: [YOU],
      note: 'a shine `size` cells wide sweeps across in `ms`, once an `every`, at most `alpha`.',
      fields: [f('every', 'ms', 'every'), f('ms', 'ms', 'sweeps in'), f('size', 'cells', 'width'), f('alpha', 'share', 'strength'), f('col', 'col', 'color')] },
    { key: 'embers', title: 'CARD: PLASMA EMBERS', show: [YOU],
      note: 'blobs of ember glow (a soft noise, `size` cells, drifting slowly) breathe in and out once an `ms` (col, at most `alpha`).',
      fields: [f('size', 'cells', 'blob size'), f('ms', 'ms', 'a breath'), f('alpha', 'share', 'strength'), f('col', 'col', 'color')] },
    { key: 'shift', title: 'CARD: SUNSET SHIFT', show: [YOU],
      note: 'the color shifts slowly toward col and back, once an `ms`, through a still noise `size` cells across: some spots get there sooner (`spread`: by how much). At most `alpha`.',
      fields: [f('col', 'col', 'shifts to'), f('ms', 'ms', 'and back in'), f('size', 'cells', 'noise size'), f('spread', 'num', 'out of step'), f('alpha', 'share', 'strength')] },
    { key: 'ripple', title: 'CARD: LAGOON RIPPLES', show: [YOU],
      note: 'water: a few waves roll across the background, sharp at their crests (col, at most `alpha`), `size` = how wide (cells), a pass about every `ms`.',
      fields: [f('col', 'col', 'crests'), f('ms', 'ms', 'a pass'), f('size', 'num', 'wave width'), f('alpha', 'share', 'strength')] },
    { key: 'patina', title: 'CARD: RUST PATINA', show: [YOU],
      note: 'patina (col) creeps in and out in patches `size` cells across, at most `alpha`, once an `ms`; `share` of the cells now and then flake off (the crumble, col2 and col, `bits` bits at `power`), empty for `flake`, then `gap`.',
      fields: [f('col', 'col', 'patina'), f('col2', 'col', 'rust'), f('size', 'cells', 'patch size'), f('ms', 'ms', 'creeps over'), f('alpha', 'share', 'strength'), f('share', 'share', 'flaking cells'), f('flake', 'ms', 'empty for'), f('gap', 'ms', 'then waits'), f('bits', 'num', 'extra bits'), f('power', 'share', 'how hard')] },
    { key: 'magma', title: 'CARD: LAVA MAGMA', show: [YOU],
      note: 'blobs of heat `size` cells across, breathing once an `ms`: col, then col2, their cores col3 (the letters there go dark); dark cracks (dark) where a second noise crosses its middle, `crack` thick.',
      fields: [f('col', 'col', 'warm'), f('col2', 'col', 'hot'), f('col3', 'col', 'white hot'), f('dark', 'col', 'cracks'), f('size', 'cells', 'blob size'), f('ms', 'ms', 'a breath'), f('crack', 'share', 'crack width')] },
    { key: 'sheen', title: 'CARD: STEEL SHEEN', show: [YOU],
      note: 'a bright line (col; letters under it ink) with a gradient `tail` cells behind it: it slides across in `ms`, holds `hold`, slides back, holds, then rests `rest`. At most `alpha`.',
      fields: [f('col', 'col', 'shine'), f('ink', 'col', 'letters under it'), f('ms', 'ms', 'a slide'), f('hold', 'ms', 'stops for'), f('rest', 'ms', 'then rests'), f('tail', 'cells', 'gradient'), f('alpha', 'share', 'strength')] },
    { key: 'sparkle', title: 'CARD: MINT SPARKLE', show: [YOU],
      note: 'like VOID\'s stars: `share` of the blank cells sparkle (through ch, `step` ms a step, then wait `gap`).',
      fields: [f('share', 'share', 'cells'), f('ch', 'chars', 'steps'), f('step', 'ms', 'a step'), f('gap', 'ms', 'then waits'), f('col', 'col', 'color')] },
    { key: 'bubbles', title: 'CARD: BUBBLEGUM BUBBLES', show: [YOU],
      note: '`count` bubbles (ch: small to big) float up the blank cells, a row every `rise`, wobbling, and pop partway (* in col2 for `popMs`); then `gap` before the next.',
      fields: [f('count', 'num', 'bubbles'), f('ch', 'chars', 'sizes'), f('rise', 'ms', 'a row every'), f('gap', 'ms', 'then waits'), f('popMs', 'ms', 'pop shows'), f('col', 'col', 'bubbles'), f('col2', 'col', 'pop')] },
    { key: 'melon', title: 'CARD: CANDY MELON', show: [YOU],
      note: 'like SUNSET: the color shifts slowly toward col (a watermelon green) and back, once an `ms`, through a still noise `size` cells across (`spread`: how out of step). At most `alpha`.',
      fields: [f('col', 'col', 'shifts to'), f('ms', 'ms', 'and back in'), f('size', 'cells', 'noise size'), f('spread', 'num', 'out of step'), f('alpha', 'share', 'strength')] },
    { key: 'scan', title: 'CARD: COBALT SCANLINE', show: [YOU],
      note: 'a CRT scanline (col) rolls down the card, a row every `ms`, a glow `tail` rows behind it, at most `alpha`; it flickers `flicker` of the time.',
      fields: [f('col', 'col', 'line'), f('ms', 'ms', 'a row every'), f('tail', 'num', 'glow rows'), f('alpha', 'share', 'strength'), f('flicker', 'share', 'flickers')] },
    { key: 'blotch', title: 'CARD: BRUISE BLOTCHES', show: [YOU],
      note: 'like PLASMA: blotches (col) `size` cells across, drifting, coming up and fading once an `ms`, at most `alpha`.',
      fields: [f('size', 'cells', 'blotch size'), f('ms', 'ms', 'a cycle'), f('alpha', 'share', 'strength'), f('col', 'col', 'color')] },
    { key: 'bleed', title: 'CARD: BLOOD BLEEDS', show: [YOU],
      note: 'it bleeds (THE SPILL\'s drips), over the letters: a drop forms on a letter (ch: forming, then falling) for `form`, falls a row every `fall` to the card\'s bottom, over letters and blanks, a trail (trail, col2) behind it; it stays `linger`. `count` drops, `gap` between.',
      fields: [f('count', 'num', 'drops'), f('ch', 'chars', 'drop'), f('trail', 'chars', 'trail'), f('form', 'ms', 'forms for'), f('fall', 'ms', 'a row every'), f('linger', 'ms', 'stays'), f('gap', 'ms', 'then waits'), f('col', 'col', 'drop'), f('col2', 'col', 'trail')] },
    { key: 'petals', title: 'CARD: LILAC PETALS', show: [YOU],
      note: 'petals (ch) fall through the blank cells, a row every `fall`, drifting left `drift` cells a row on a breeze, swaying a little; `count` of them, `gap` between, in col or col2.',
      fields: [f('count', 'num', 'petals'), f('ch', 'chars', 'petals'), f('fall', 'ms', 'a row every'), f('drift', 'num', 'drift a row'), f('gap', 'ms', 'then waits'), f('col', 'col', 'color'), f('col2', 'col', 'color 2')] },
    { key: 'tech', title: 'CARD: AMBER TECH', show: [YOU],
      note: 'the deck\'s tech blobs (set, split by |) pop up on the blank cells: `count` at a time in a row, each lasting `life` (its first `flash` in col2, then col), then `gap`, then somewhere else.',
      fields: [f('set', 'chars', 'blobs (|)'), f('count', 'num', 'a row'), f('life', 'ms', 'lasts'), f('gap', 'ms', 'then waits'), f('flash', 'ms', 'flashes for'), f('col', 'col', 'color'), f('col2', 'col', 'flash')] },
    { key: 'stars', title: 'CARD: VOID STARS', show: [YOU],
      note: '`share` of the blank cells twinkle: through ch, `step` ms a step, then wait `gap`.',
      fields: [f('share', 'share', 'cells'), f('ch', 'chars', 'steps'), f('step', 'ms', 'a step'), f('gap', 'ms', 'then waits'), f('col', 'col', 'color')] },
    { key: 'rain', title: 'CARD: MATRIX RAIN', show: [YOU],
      note: '`share` of the columns rain code (set) down the blank cells, a cell every `ms`, a tail `tail` long (col; its head col2).',
      fields: [f('share', 'share', 'columns'), f('ms', 'ms', 'a cell every'), f('tail', 'num', 'tail'), f('set', 'chars', 'code'), f('col', 'col', 'color'), f('col2', 'col', 'head')] },
    { key: 'decrypt', title: 'DECRYPT', show: [CODEX],
      note: 'text as ciphertext (the codex\'s unfound entries): letters are `set` characters, re-rolled every `idleMs` at rest, every `ms` while decoding. As you find more of a codex tab, up to `hint` of each unfound name shows through; a newly found one decodes over `dur`.',
      fields: [f('set', 'chars', 'cipher'), f('idleMs', 'ms', 'churn at rest'), f('ms', 'ms', 'churn decoding'), f('dur', 'ms', 'decode takes'), f('hint', 'share', 'shows through, all found')] },
    { key: 'moldwipe', title: 'MOLD TRANSITION', show: [MOLDWIPE],
      note: 'the screen transition with mold in it, at a mold level (0-1): `light` / `heavy` in a M0LD event\'s corps (H3AV3N), or the G0D tab\'s slider while it\'s on. At full mold: blotches (`blotch` cells across) of `fill` of the fill, `noise` of the breakdown noise, and `stay` of the new screen\'s marks held as mold up to `linger` ms longer. The fill\'s blotches lag behind: they stay put as the new screen comes in and clear up to `lag` ms later (taps work meanwhile).',
      fields: [f('set', 'set', 'characters', { set: 'FX_NOISE' }), f('fill', 'share', 'of the fill'), f('blotch', 'cells', 'blotch size'), f('noise', 'share', 'of the noise'), f('stay', 'share', 'lingers'), f('linger', 'ms', 'linger up to'),
        f('lag', 'ms', 'lags behind up to'), f('light', 'share', 'M0LD light'), f('heavy', 'share', 'M0LD heavy')] },
    { key: 'eyes', title: 'G0D\'S EYES', show: [TITLE],
      note: 'red eyes come and go in an area\'s blank spots (the title). A slot comes up every `every`; `share` of them get an eye, `big` / `mid` of them bigger ones (the rest small), living life[0] + up to life[1]. Each glitches in over `inMs` (each mark settling on its own), looks around (a glance every `look`) and blinks (once a `blinkEvery`, for `blinkMs`), glitches `glitch` of the time (a new mark every ms), and glitches out over the last `outMs`. Its rim is `rim` of the way from the background to col. `anywhere` of them skip the clear-space rule and land on anything, the UI too (0 = never, 1 = all of them). seed: another seed, other eyes.',
      fields: [f('every', 'ms', 'a slot every'), f('share', 'share', 'slots with an eye'), f('life', 'pair', 'lives + up to', { step: 50 }), f('inMs', 'ms', 'glitch in'), f('outMs', 'ms', 'glitch out'),
        f('look', 'ms', 'glance every'), f('blinkEvery', 'ms', 'blink every'), f('blinkMs', 'ms', 'blink for'), f('big', 'share', 'big ones'), f('mid', 'share', 'mid ones'),
        f('glitch', 'share', 'glitching'), f('ms', 'ms', 'glitch mark every'), f('set', 'set', 'characters', { set: 'FX_GLITCH' }), f('col', 'col', 'color'), f('rim', 'share', 'rim'), f('anywhere', 'share', 'anywhere'), f('seed', 'num', 'seed')] },
    { key: 'eyewipe', title: 'EYES TRANSITION', show: [EYEWIPE],
      note: 'G0D in the screen transition, at an eyes level (0-1): `chance` of the wipes get him at `level` (not in the intro or the training), or the G0D tab\'s eyes slider while it\'s on. At full: `count` eyes in the fill (`big` of them big), sitting still on the glass: they glitch in as the old screen goes, may blink once, and stay up to `linger` ms after the new screen\'s front passes them, then glitch out. `letters` of the fill and `noise` of the breakdown noise are red `word` letters. They look like G0D\'S EYES (its in / out, blink, glitch, color).',
      fields: [f('chance', 'share', 'wipes with him'), f('level', 'share', 'at level'), f('count', 'num', 'eyes'), f('big', 'share', 'big ones'), f('linger', 'ms', 'linger up to'), f('letters', 'share', 'letters in the fill'), f('noise', 'share', 'letters in the noise'), f('word', 'chars', 'letters')] },
    { key: 'tabslide', title: 'TAB SLIDE', show: [],
      note: 'Changing tabs (engine/effects.js tabSlide): the old page slides `dist` cells away and the new one slides in behind it, over the first `slide` of `ms`. A scramble front starts at `lead` on the trailing edge and sweeps the same way, lagging the slide: ahead of it the old page as it is (its edge crumbling to noise over `crumble` cells), under it a `band` of noise (cells wide), behind it the new page, each character settling in at its own point in the back half of the band, the back edge `ragged` cells either way row by row, the last of them up to `tail` cells past the band. The front eases out: fast, then slowing. It leaves the far edge as the time runs out. Off with REDUCED effects.',
      fields: [f('ms', 'ms', 'takes'), f('dist', 'num', 'cells'), f('slide', 'share', 'the slide takes'), f('lead', 'share', 'the scramble starts at'), f('band', 'num', 'scramble cells'), f('crumble', 'num', 'front crumbles over'), f('ragged', 'num', 'back edge ragged by'), f('tail', 'num', 'settling tail cells')] },
    { key: 'linewipe', title: 'LINE WIPE', show: [],
      note: "SNEAKERNET's way in and out (engine/effects.js THE LINE WIPE; Greg, 2026-12-04): top down, a row a step (`ms`), each fills with a color from an old 32-color palette (inverted over it), its new characters swap in, and the color clears `hold` steps later. `same` of the rows keep the last row's color. `stall` of the rows stop partway for stallSteps (from / to) steps, and the rows after wait. The old screen holds for `wait` before the new one's built. Off with REDUCED effects.",
      fields: [f('ms', 'ms', 'a step'), f('hold', 'num', 'color holds (steps)'), f('same', 'share', 'same color'), f('stall', 'share', 'rows that stall'), f('stallSteps', 'pair', 'stall steps / up to', { step: 1 }), f('wait', 'ms', 'old screen holds')] },
    { key: 'deny', title: 'DENY (a wrong move)', show: [],
      note: 'the screen shakes side to side, `cells` at most, dying away over `ms` (Greg, 2026-12-02: one shake for every wrong move: POPS\'s trainings, SNEAKERNET\'s; engine/effects.js shakeNo). Off with REDUCED effects.',
      fields: [f('cells', 'cells', 'how far'), f('ms', 'ms', 'takes')] },
    { key: 'garble', title: 'GARBLE', show: [],
      note: 'a line of text that won\'t hold still (corrupted loot names): it switches versions every `swapMs`, and `share` of its letters are glitch characters, re-rolled every ms.',
      fields: [f('ms', 'ms', 're-roll every'), f('swapMs', 'ms', 'version every'), f('share', 'share', 'glitched'), f('set', 'set', 'characters', { set: 'FX_GLITCH' })] },
    { key: 'splice', title: 'CHIMERA: SPLICE', show: [CHIMERAS],
      note: 'a chimera\'s logo (LIMBO\'s corps, the cult fight), cut from its parts\' logos in bands, a band a part, each in its corp\'s colors. Now and then (once an `every`, each its own time, for `ms`): a band shows another part (`swap` of the windows), a seam slips a row (`slip`), a row tears a cell sideways (`tear`). The rows by a seam glitch `rate` of the time, a new mark every glitchMs, in col.',
      fields: [f('every', 'ms', 'a window every'), f('ms', 'ms', 'open for'), f('swap', 'share', 'band swaps'), f('slip', 'share', 'seam slips'), f('tear', 'share', 'row tears'), f('rate', 'share', 'seams glitch'), f('glitchMs', 'ms', 'new glitch every'), f('set', 'set', 'characters', { set: 'FX_GLITCH' }), f('col', 'col', 'glitch color')] },
    { key: 'mixname', title: 'CHIMERA: MIXNAME', show: [CHIMERAS],
      note: 'a chimera\'s name, mashed from its parts\' names: each letter now and then (once an `every`, for `ms`, `swap` of the windows) turns into the letter at that spot in one of their names, in that corp\'s colors; `glitch` of the letters are glitch marks (new every glitchMs), in col.',
      fields: [f('every', 'ms', 'a window every'), f('ms', 'ms', 'open for'), f('swap', 'share', 'letters swap'), f('glitch', 'share', 'glitched'), f('glitchMs', 'ms', 'new glitch every'), f('set', 'set', 'characters', { set: 'FX_GLITCH' }), f('col', 'col', 'glitch color')] },
    { key: 'iconmix', title: 'CHIMERA: ICONMIX', show: [CHIMERAS],
      note: 'a chimera\'s code on the map: each letter steps through its parts\' codes (a part every `cycle`, each letter on its own clock), in that corp\'s colors, and now and then (once an `every`, for `ms`, `swap` of the windows) jumps to another; `glitch` of them are marks from `set` (digits: the map\'s own marks mean other things), new every glitchMs, in col. The chip behind each letter is any corp\'s color, a new one every bgMs.',
      fields: [f('cycle', 'ms', 'next part every'), f('every', 'ms', 'a window every'), f('ms', 'ms', 'open for'), f('swap', 'share', 'letters jump'), f('glitch', 'share', 'glitched'), f('glitchMs', 'ms', 'new glitch every'), f('set', 'chars', 'glitch marks'), f('col', 'col', 'glitch color'), f('bgMs', 'ms', 'new chip color every')] },
    // HELLO WORLD's cult fight's effects, moved into the library (engine/fx.js; the effects and audio pass, step 1)
    { key: 'lightup', title: 'LIGHT-UP', show: [CULT0],
      note: 'a block\'s pieces coming on (the cult fight\'s chips, the WORKBENCH\'s bulbs, THE KILN): each comes on at its own moment in the first `stagger` ms (THE KILN: all at once), and for the first `glitchMs` a piece swaps its colors `share` of the time (THE KILN: more), re-rolled every glitchStep.',
      fields: [f('stagger', 'ms', 'come on over'), f('glitchMs', 'ms', 'glitch for'), f('glitchStep', 'ms', 're-roll every'), f('share', 'share', 'glitched')] },
    { key: 'wave', title: 'WAVE', show: [CULT0, CULT1],
      note: 'the cursor lands on a word: each letter swells to 1 + `up` and settles over `ms`, a letter `step` ms after the one before.',
      fields: [f('ms', 'ms', 'a letter takes'), f('step', 'ms', 'next letter after'), f('up', 'num', 'swells by')] },
    { key: 'ringzip', title: 'RING AND ZIP', show: [CULT2],
      note: 'letters fly up into a spinning ring (over `rise` ms; it turns `spin` a ms, slower while they rise; each letter\'s radius wobbles `wobble` cells), then zip at a target, steering hard (`steer` ms to turn). How long it spins and how fast it zips are the fight\'s own (CULT s2SpinMs, s2Zip, s2Accel).',
      fields: [f('rise', 'ms', 'rise over'), f('spin', 'num', 'spin a ms', { step: 0.001 }), f('wobble', 'cells', 'wobble'), f('steer', 'ms', 'turns in')] },
    { key: 'sparks', title: 'SPARKS', show: [CULT2],
      note: 'a burst of ASCII bits (`set`; no stroked circles), kicked up `lift`, falling `fall` rows a second each second, fading over their last `fade` ms. A puff (a wall cell popping off) is a few slow bits from `puff`. How many and how fast are the place\'s.',
      fields: [f('set', 'chars', 'bits'), f('puff', 'chars', 'puff bits'), f('lift', 'num', 'kicked up'), f('fall', 'num', 'gravity'), f('fade', 'ms', 'fade over')] },
    { key: 'tumble', title: 'TUMBLE', show: [CULT1],
      note: 'a word knocked loose: its letters drift out from the middle, a cell every `spreadX` ms across and `spreadY` down, fading out over `life` (stage 1\'s tags the swarm knocks off).',
      fields: [f('life', 'ms', 'fades over'), f('spreadX', 'ms', 'a cell across every'), f('spreadY', 'ms', 'a row down every')] },
    { key: 'gather', title: 'GATHER', show: [CULT1],
      note: 'a knot of noise (`set`) that grows, then bursts: `n` marks at the start, `grow` more by the end, out to `r` cells, `rGrow` more by the end, `wide` times as wide as tall (stage 1\'s swarm).',
      fields: [f('n', 'num', 'marks'), f('grow', 'num', 'more by the end'), f('r', 'cells', 'out to'), f('rGrow', 'cells', 'more by the end'), f('wide', 'num', 'wider by'), f('set', 'chars', 'marks')] },
    { key: 'cover', title: 'COVER', show: [CULT2],
      note: 'noise over some of a thing\'s cells so it shows through (stage 2\'s loose keys, over your word\'s letters; stage 1\'s corrupted tags use its marks): every `ms`, `few` or `many` of its cells (`share` of the time few) get a mark of `set`.',
      fields: [f('ms', 'ms', 'new every'), f('few', 'num', 'few'), f('many', 'num', 'many'), f('share', 'share', 'few this often'), f('set', 'chars', 'marks')] },
    { key: 'danger', title: 'DANGER PULSE', show: [CULT2],
      note: 'a throb past `from` of the way to losing that quickens as it climbs (its beat `ms`, `quicken` less at the end): stage 2\'s keyboard, every key pulsing red.',
      fields: [f('from', 'share', 'starts at'), f('ms', 'num', 'beat'), f('quicken', 'num', 'quickens by')] },
    // THE KILN's (THE WHEEL: engine/kiln_view.js; docs/FX_AUDIO.md GLOW and LASER)
    { key: 'laser', title: 'LASER', show: [KILN_SHOW],
      note: 'a bright stream from a source into a cell as something is set there (a weld), or now and then as a machine\'s busywork: `flicker` of its cells a dot, re-rolled every flickMs; it fades `fade` of the way over its life; `hit` where it lands (in hitCol), `src` at the source.',
      fields: [f('flicker', 'share', 'dotted'), f('flickMs', 'ms', 're-roll every'), f('fade', 'share', 'fades by'), f('hit', 'chars', 'where it lands'), f('hitCol', 'col', 'its color'), f('src', 'chars', 'the source')] },
    { key: 'softglow', title: 'SOFT GLOW', show: [KILN_SHOW],
      note: 'a small soft round glow under a key letter or part (round 2 SKY\'s, not cell blocks; sparingly): `r` cells out, `a` strong, pulsing between `low` and full every pulseMs. A big group gets fainter ones, so it never blooms.',
      fields: [f('r', 'cells', 'reach'), f('a', 'share', 'strength'), f('low', 'share', 'pulse low'), f('pulseMs', 'ms', 'a pulse')] },
    { key: 'melt', title: 'MELT', show: [KILN_SHOW],
      note: 'a molten pool\'s cells (THE KILN\'s FIRE): each a mark of `set` on a color between lo and hi, its mark between hi and glint, re-rolled every ms (each column on its own clock, so it rolls); up to `back` brighter toward the back, where you see into it.',
      fields: [f('set', 'chars', 'marks'), f('ms', 'ms', 're-roll every'), f('back', 'share', 'brighter at the back'), f('lo', 'col', 'dark'), f('hi', 'col', 'hot'), f('glint', 'col', 'glint')] },
  ];
  const HEAD = [
    '// NeoN+1 data/fx.js: the named effects\' settings (the global look). engine/fx.js draws them; docs/EFFECTS.md is the plan.',
    '// The neon editor\'s FX tab edits this file (tools/data/fx_file.js writes it; the notes come from there).',
    '// Change a number here and every place using that effect changes. A place can override any of them for itself',
    '// (a cutscene layer: { n: \'logo\', glitch: { col: \'ink:b0y\' } }), without becoming its own effect.',
    '// Times are in ms. "share" = the chance (0-1) per cell or per window. "set" = the characters it swaps in.',
    "'use strict';",
  ];
  const quote = C.quote;
  const val = v => Array.isArray(v) ? '[' + v.map(val).join(', ') + ']' : typeof v === 'string' ? quote(v) : String(+v);
  const wrap = (text, w) => { const out = []; let line = ''; for (const word of text.split(' ')) { if (line && (line + ' ' + word).length > w) { out.push(line); line = word; } else line = line ? line + ' ' + word : word; } if (line) out.push(line); return out; };
  // The file's text, from { sets: { FX_GLITCH, FX_NOISE }, looks: FX_LOOKS } and the build stamp.
  function text(m, build) {
    const out = [...HEAD, C.stamp('data/fx.js', build), ''];
    for (const s of SETS) out.push(`const ${s.name} = ${quote(m.sets[s.name])};   // ${s.note}`);
    out.push('', 'const FX_LOOKS = {');
    for (const L of LOOKS) {
      wrap(L.title + ': ' + L.note, 114).forEach(l => out.push('  // ' + l));
      const parts = L.fields.map(F => F.kind === 'set' ? `${F.k}: ${F.set}` : `${F.k}: ${val(m.looks[L.key][F.k])}`);
      out.push(`  ${L.key}: { ${parts.join(', ')} },`);
    }
    out.push('};', '');
    return out.join('\n');
  }
  // { sets, looks }, from the file's text
  function parse(src) { return C.run(src, '{ sets: { FX_GLITCH, FX_NOISE }, looks: FX_LOOKS }'); }
  // a deep copy of just what LOOKS knows (what the editor edits and saves); a set field is left out (it's a shared set)
  function pick(m) {
    const o = { sets: {}, looks: {} };
    for (const s of SETS) o.sets[s.name] = m.sets[s.name];
    for (const L of LOOKS) { o.looks[L.key] = {}; for (const F of L.fields) if (F.kind !== 'set') o.looks[L.key][F.k] = JSON.parse(JSON.stringify(m.looks[L.key][F.k])); }
    return o;
  }
  // The looks with their shared sets filled in (what the game's FX_LOOKS holds).
  function expand(m) {
    const o = JSON.parse(JSON.stringify(m.looks));
    for (const L of LOOKS) for (const F of L.fields) if (F.kind === 'set') o[L.key][F.k] = m.sets[F.set];
    return o;
  }
  // anything in the file LOOKS doesn't know (a setting someone added by hand: it would be lost on save)
  function unknown(m) {
    const out = [];
    for (const [k, v] of Object.entries(m.looks)) {
      const L = LOOKS.find(x => x.key === k);
      if (!L) { out.push(k); continue; }
      for (const kk of Object.keys(v)) if (!L.fields.some(F => F.k === kk)) out.push(k + '.' + kk);
    }
    return out;
  }
  const T = { SETS, LOOKS, text, parse, pick, expand, unknown };
  C.expose(root, mod, 'NEON_FX_FILE', T);
  C.main(mod, 'usage: node tools/data/fx_file.js   (rewrites dist/data/fx.js in its own format: a round-trip check)', ({ fs, path, dist }) => {
    const file = path.join(dist, 'data', 'fx.js'), src = fs.readFileSync(file, 'utf8');
    const build = C.buildOf(src, 'data/fx.js');
    const m = parse(src), lost = unknown(m);
    if (lost.length) { console.log('fx.js has settings tools/data/fx_file.js does not know (add them to LOOKS): ' + lost.join(', ')); process.exit(1); }
    const out = text(m, build), back = parse(out);
    if (JSON.stringify(expand(pick(back))) !== JSON.stringify(expand(pick(m))) || JSON.stringify(back.looks) !== JSON.stringify(m.looks)) { console.log('round trip changed a value: not written'); process.exit(1); }
    fs.writeFileSync(file, out);
    console.log(`data/fx.js: ${LOOKS.length} effects, ${src === out ? 'unchanged' : 'rewritten'}`);
  });
})(this);
