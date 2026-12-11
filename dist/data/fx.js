// NeoN+1 data/fx.js: the named effects' settings (the global look). engine/fx.js draws them; docs/EFFECTS.md is the plan.
// The neon editor's FX tab edits this file (tools/data/fx_file.js writes it; the notes come from there).
// Change a number here and every place using that effect changes. A place can override any of them for itself
// (a cutscene layer: { n: 'logo', glitch: { col: 'ink:b0y' } }), without becoming its own effect.
// Times are in ms. "share" = the chance (0-1) per cell or per window. "set" = the characters it swaps in.
'use strict';
NEON_FILES.push(['data/fx.js', 'v16.99']);

const FX_GLITCH = '#%&@$!?*<>/=+';   // the glitch characters (one set everywhere: glitch, cue, garble)
const FX_NOISE = '%&#*;:';   // the softer noise a burst flashes to (mold, d0g's tics)

const FX_LOOKS = {
  // DRAWING IN: each mark lands at its own moment: `pos` of it from where it is (top or bottom first), `jitter`
  // random. It flashes `flashCol` for the first `flash` of the draw-in. boxMs: a logo's color block flickers in.
  reveal: { pos: 0.6, jitter: 0.4, flash: 0.07, flashCol: 'bright', boxMs: 60 },
  // MASK (where an effect sits): an effect with `where` only shows in drifting patches of noise, strongest in their
  // middles. `scale` = blob size (cells), `drift` = how they move (cells a second), `density` = how much is covered,
  // swinging up and down by `swing` over about `swingMs`; `soft` = the edge fade; `strength` = the most it gets;
  // `fade` = ms to come in. A place can add rect: [x, y, w, h] to keep it in a box (in its art's cells).
  mask: { scale: 6, drift: [0.8, -0.3], density: 0.4, swing: 0.15, swingMs: 4000, soft: 0.15, strength: 1, fade: 0, seed: 0 },
  // FLICKER: drawing in: for the first `window` of a mark's draw-in, it blinks (share of the time off, every ms). With
  // `where` (a mask): marks in it blink off share x strength of the time, all along.
  flicker: { window: 0.2, ms: 55, share: 0.5 },
  // GLITCH: drawing in: for the first `window`, a mark is a random glitch character in col, new every ms. With `where`
  // (a mask): marks in it glitch `rate` x strength of the time, all along.
  glitch: { window: 0.3, ms: 70, set: FX_GLITCH, col: 'bright', sound: 'static', vol: 0.35, rate: 0.4 },
  // TINT: with `where` (a mask): marks in it pull toward col, `amount` x strength of the way (without one: the whole
  // layer).
  tint: { col: 'danger', amount: 0.7 },
  // CUE: marks stay dark until a word types in, then glitch on for `glitchMs` (hidden `hide` of the time, swapped
  // `swap` of it), then flicker now and then (`share` of the `every` windows, one frame in 3 of `flickMs`).
  cue: { col: 'accent', glitchMs: 700, hideMs: 50, hide: 0.45, swapMs: 90, swap: 0.35, set: FX_GLITCH, every: 2600, share: 0.3, flickMs: 70, sound: 'neonOn' },
  // LIGHTS: windows and LEDs (ch). Each goes off `off` of the time, re-rolled every `rate` ms; `pulse` of them breathe
  // instead (once a `period`, from breathe[0] up by breathe[1]); `level` = how bright; offCh = the mark when off.
  lights: { col: 'accent', rate: 2000, off: 0.2, period: 2000, level: 1, breathe: [0.15, 0.85] },
  // BLINK: marks (match) swap to `to` for `ms`, once an `every` (drifting up to `drift` of it); `twice` = the chance
  // of a double blink.
  blink: { every: 4200, ms: 160, drift: 0.6, twice: 0.25 },
  // TICS: a glitchy logo (d0g): tear + swap + burst together, in col. A hacker's own tics are in data/hackers.js.
  tics: { col: 'danger' },
  // TEAR: now and then a row jumps a cell sideways for `ms` (share of the rows, once an `every`).
  tear: { every: 1900, ms: 110, share: 0.35 },
  // SWAP: marks swap to their pair (tics.swap: [[from, to]]) for `ms`, `share` of the `every` windows.
  swap: { every: 2600, ms: 320, share: 0.6 },
  // BURST: a little cluster flashes to noise for `ms`, once an `every`; radius size[0] + up to size[1] (cells are
  // twice as tall as wide, so it's round); `gaps` = share of cells in it left alone.
  burst: { every: 1300, ms: 190, size: [1.2, 2.2], gaps: 0.3, set: FX_NOISE, col: 'danger' },
  // EMBER: one mark glows up to col and back over `ms`, once an `every` (a cigarette's tip).
  ember: { col: 'danger', every: 5000, ms: 1300 },
  // GLOW: a lamp's cone down from (x, y): `rows` deep, `spread` cells out per row, a wash of `alpha`. It comes on at
  // `after` of the draw-in and stutters (dims to `dimTo`) `flickShare` of the `flickMs` windows. The marks in the cone
  // are lit toward col: srcMix / srcBase for the lamp itself, `lit` at the top of the cone.
  glow: { col: 'money', spread: 0.8, alpha: 0.12, after: 0.7, flickMs: 140, flickShare: 0.05, dimTo: 0.35, srcMix: 0.5, srcBase: 0.2, lit: 0.6 },
  // SMOKE: puffs off (x, y), one every `every`, drifting (dx, dy) over `life` and fading to the background.
  smoke: { every: 700, life: 2800, dx: -2, dy: -5, wobble: 0.7, fade: 0.85 },
  // FOG: a band of dots (density) and colons (colons of the dots), drifting `drift` columns a second.
  fog: { density: 0.15, colons: 0.35, drift: 0 },
  // SPIN: marks (ch) cycle through `set`, a step every ms (a drive spinning up), once it's in and `after` more. (No
  // scene uses it now.)
  spin: { set: '%#%&', ms: 160, after: 0 },
  // PROGRESS: marks light up top to bottom over `ms`: the head cycles `head` (headMs), then all of them `done`
  // (doneMs).
  progress: { col: 'accent', at: 0, ms: 1800, head: 'o0O@', headMs: 70, headCol: 'bright', done: 'o0', doneMs: 140 },
  // PULSE: lights running along a layer's wires (its `wires` marks), into a point or out of it: each run of wire
  // counts its cells from its end nearest the point. A pulse is `len` cells long, one every `gap` cells, moving
  // `speed` cells a second, in col, with a glow of `alpha` behind it. A layer gives pulse: { to: [x, y], dir: 'in' or
  // 'out' } and anything it wants different (or a list of them, at once).
  pulse: { col: 'danger', speed: 6, gap: 9, len: 3, alpha: 0.3, wires: '─│┌┐└┘├┤┬┴┼╭╮╰╯[]' },
  // DECAY: a layer going away (a layer's fade: 0-1 of it gone; the mold off b0y): each mark thins down `set` (thick to
  // thin, then gone) over the last `band` of its life, churning a step every `ms`, and dims `dim` of the way to the
  // background. `churn` of the whole marks churn too, so it's never still.
  decay: { set: '%&#*;:,.', band: 0.35, ms: 260, churn: 0.12, dim: 0.5 },
  // SCRAMBLE: marks as noise made from a word (a seed), new every step (SNEAKERNET's ECHO: the floor you haven't seen,
  // as the seed's letters, new each turn). `digits` of them are digits, `lower` lower case. ECHO draws them `mix` of
  // the way from mid to accent, walls and halls at `strong`, floors at `faint`.
  scramble: { digits: 0.25, lower: 0.5, mix: 0.4, strong: 0.6, faint: 0.13 },
  // SWEEP: a band across an area, showing what's under it (SNEAKERNET's LOADING: a new floor wipes in whole, then
  // out). It fills in from the left over `fill` of the time, holds for `hold`, then clears from the left. How long it
  // takes is the place's own (LOADING's ms). Within `churn` cells of the moving edge, LOADING churns the floor you
  // haven't seen (glitch characters, in col), so it lands on the real thing and falls back to dark (or ECHO).
  sweep: { fill: 0.35, hold: 0.35, churn: 3, col: 'accent', set: FX_GLITCH },
  // ECHO SCAN: a front down an area, a pass every `period` (taking `ms` of it), `ragged` rows uneven by column
  // (SNEAKERNET's ECHO: its letters change as the front passes, and within `band` rows of it `glitch` of them are
  // glitch characters, in col).
  echoscan: { period: 2000, ms: 700, band: 2, ragged: 1.5, glitch: 0.6, col: 'accent', set: FX_GLITCH },
  // HEARTBEAT: two quick blinks once a `period`, `ms` each, `gap` apart: the HUD's INT bar at 1 left, and SNEAKERNET's
  // @ at 1 INT.
  heartbeat: { period: 1400, ms: 90, gap: 200 },
  // YOUR @ (SNEAKERNET): your @'s statuses, each on a channel of its own so they stack (Greg, 2026-12-04). Brightness:
  // in full cover the chip at `full`, half cover `half`, CLOAKed (or unseen) `cloak`, pulsing `pulse` more on BREATHE.
  // The glyph: in a UNIFORM you're a P; its last `flipTurns` turns it flips with the @ every `flip` ms. Size: at 1 INT
  // it grows to `beat` on the HEARTBEAT.
  status: { full: 0.3, half: 0.6, cloak: 0.25, pulse: 0.15, flip: 450, flipTurns: 3, beat: 1.15 },
  // PATROLS (SNEAKERNET): a unit's state, in its own cell (Greg, 2026-12-04): stunned, its letter swaps with a *;
  // searching (going to where it last saw or heard something), with a ? in the `search` color, on a wash of it;
  // chasing (it sees you), a danger wash. A swap every `swap` ms.
  patrols: { swap: 600, search: 'money' },
  // EMP (SNEAKERNET): the EMP going off: a ring out to its range over `ms`, marks from `set` in col, thinning as it
  // goes. A CAM it knocks out glitches (a glitch character swapping in every `glitch` ms) while it's off, and comes
  // back on with a DECRYPT over `decrypt` ms.
  emp: { ms: 550, set: '~≈', col: 'rare', glitch: 300, decrypt: 450 },
  // ALARM (SNEAKERNET): while the alarm's going (the payload's out, or the backup's coming): the HUD's rules turn the
  // palette's danger color, breathing from `pulse` to full, and the clock blinks inverted every `blink` ms.
  alarm: { blink: 500, pulse: 0.6 },
  // MARKS (SNEAKERNET): little marks, each in its own cell, swapping every `swap` ms: where a NOISE lands (and any
  // noise the HEAVY and WATCHDOG go to), its `noise` marks for a turn; HOLO's decoy flickers to `holo`, more in its
  // last `holoEnd` turns. A SNARE or PRESSURE TILE going off: a quick BOOM one cell round, `pop` ms, `popCh` in
  // `popCol`.
  marks: { swap: 450, noise: '!:', holo: 0.35, holoEnd: 3, pop: 260, popCh: '*', popCol: 'danger' },
  // GRAPPLE (SNEAKERNET): the GRAPPLE: a line (one stroke, `width` of a cell, in col) shoots out to where it catches
  // over `shoot` ms, then you zip along it over `zip` ms, easing in and out, the line taken in behind you.
  grapple: { shoot: 160, zip: 280, col: 'accent', width: 0.12 },
  // STATIONS (SNEAKERNET): used and unused, one look for every station (terminals, re-ups, loot, the machines):
  // unused, its own color, breathing `glow` toward the background; used, it fades to dim over `fade` ms. A CAPTCHA
  // door's ? glitches `captcha` of the time; solved, it decrypts into the open door over `decrypt` ms.
  stations: { glow: 0.25, fade: 600, captcha: 0.08, decrypt: 450 },
  // MOVES (SNEAKERNET): things that moved between turns slide instead of jumping: a CAM turning its cone over `cam`
  // ms, a crate along its belt over `crate` ms. A DART streaks to its PATROL over `dart` ms. THE PRESS thumps when it
  // crushes a crate: it grows to `pressScale` and back over `press` ms, throwing bits.
  moves: { cam: 350, crate: 160, dart: 140, press: 320, pressScale: 1.5 },
  // SMOKE (SNEAKERNET): SMOKE: a haze at `alpha`, drifting `drift` more or less across it, a wave every `ms`; thinner
  // its last turn.
  snksmoke: { alpha: 0.3, drift: 0.35, ms: 900 },
  // HONEYPOT (SNEAKERNET): a HONEYPOT waking (Greg, 2026-12-04: a jump scare): its L grows to `scale` and back over
  // `ms`, turning into the M `swap` of the way in, shedding bits as it goes, and the screen shakes `shake` cells. Its
  // sound: sneakernet/sound.js honeypot.
  honeypot: { ms: 520, scale: 1.8, swap: 0.35, shake: 0.5 },
  // ZZZ: little z's drifting up off a sleeper (SNEAKERNET's OUT COLD): `count` at a time, each rising `rise` cells
  // over `ms`, swaying `sway` cells, growing as it goes and fading out, in col.
  zzz: { ms: 2200, count: 3, rise: 1.2, sway: 0.2, ch: 'z', col: 'text' },
  // DRILL: SNEAKERNET's DRILL: a thin beam reaching out a cell every `step` ms along the cut (its head col2), then it
  // blows out: each cell goes down through `blocks` over `blow` ms, and bits (`bit`) fly off it, `spread` cells. A
  // little shake as it blows (`shake` cells; 0: none).
  drill: { step: 45, blow: 420, blocks: '█▓▒░', bits: 4, bit: '·', spread: 1.5, shake: 0.3, col: 'money', col2: 'bright' },
  // BOOM: marks (ch) flying out from a cell over `ms`, `spread` cells farther by the end, in col, then col2 from
  // `turn` of the way (SNEAKERNET's CHARGE and MINE).
  boom: { ms: 500, spread: 1, ch: '*', col: 'money', col2: 'danger', turn: 0.5 },
  // TRAILS: lines shooting out of something (THE DECK: a chip going in, in its rarity): count (from / to) of them,
  // rounded box lines, each from a random cell on its edge heading away, `len` cells (from / to), turning `turn` of
  // the steps, `stagger` ms apart, a cell every `ms` (from / to). The head is `glow` of the way to bright; a tail
  // `tail` long fades out behind it. Where each one stops it leaves its `end`: tech, crumble or mold.
  trails: { count: [4, 7], len: [14, 20], turn: 0.15, stagger: 70, ms: [62, 79], tail: 5, glow: 0.55, end: 'tech' },
  // TRAIL END: TECH: a tech blob (one of `set`, split by |) where a trail stops, in its color: scrambled for
  // `scramble`, then it glows (bold till `fade` of its life), dims from `fade`, and goes to dots at `dots`. It lasts
  // `life` (from / to).
  techend: { set: 'o|#|=o=|[]|0x|::|<>|+|*|1o|=#', life: [900, 1400], scramble: 140, fade: 0.45, dots: 0.8 },
  // TRAIL END: CRUMBLE: a lump where a trail stops, breaking down through `set` (whole to crumbs) in its color,
  // dimming, and `bits` bits falling off it, up to `spread` cells to the side and `fall` rows down. It lasts `life`
  // (from / to).
  crumble: { set: '#%=:.', life: [900, 1400], bits: 3, spread: 1, fall: 2 },
  // TRAIL END: MOLD: a spot of G0D's mold where a trail stops (its own colors: MOLD), growing out to `size` cells over
  // the first `grow` of its life, then thinning away over the last `thin`. Its marks: `set`, thick to thin. It lasts
  // `life` (from / to).
  moldend: { set: '%&#*;:,.', life: [1400, 2000], size: 2.5, grow: 0.3, thin: 0.35 },
  // BREATHE: a 0-1 wave, out and back, once a `period` (SNEAKERNET's training boxes grow and fade on it; THE LOADOUT's
  // title shines on its own, slower one).
  breathe: { period: 1634 },
  // TWINKLE: glints that come and go: each of `count` goes through `ch` (`ms` a step), then waits `gap` ms and comes
  // back at another spot (a quest item: the [£] while you carry one, its row in the LOOT bag).
  twinkle: { ch: '.+*+.', ms: 110, gap: 900, count: 2, col: 'rep' },
  // SHIMMER: a soft light runs along a line of text: `size` cells wide, `ms` to cross, once an `every`, at most
  // `alpha` of the way to col (the main quest's name on THE BOARD > QUESTS).
  shimmer: { every: 3200, ms: 1100, size: 3, alpha: 0.75, col: 'bright' },
  // CARD: BOREALIS: card colors are #hex (a card looks the same whatever the palette). Three bands (col, col2, col3)
  // drift across, `size` cells wide, a pass every `ms`, a stripe running through them, at most `alpha`.
  aurora: { col: '#3dff9a', col2: '#2ad4ff', col3: '#b45cff', size: 9, ms: 5200, alpha: 0.6 },
  // CARD: CORRUPT: once an `every` (somewhere in it), for `ms`: `share` of the letters glitch (in col), and a row
  // tears a cell sideways `tear` of the time (d0g's glitch). `small` of the flashes only hit a patch `r` cells across;
  // after each, `spots` little patches stay glitched up to `after` longer, each on its own (an aftershock).
  corrupt: { every: 2600, ms: 260, share: 0.22, tear: 0.4, col: '#ff3b6b', small: 0.5, r: 3, spots: 2, after: 900 },
  // CARD: SIGNAL: once an `every`, a blob of noise washes over the card for `ms` and fades: half of `size` across to
  // all of it, bg col (at most `alpha`), its marks col2.
  signal: { every: 3400, ms: 1500, size: 5, alpha: 0.5, col: '#4a6a8a', col2: '#b8d8ff' },
  // CARD: BLOOM: `blobs` patches of mold, each on its own clock (about `ms` a cycle): it grows for `grow` of it, a
  // lumpy shape mostly under half of `size` cells, holds till `hold`, then dies back and comes up elsewhere. r1-r3:
  // its colors, thin to thick; ch: its marks, thin to thick; col: its marks' and the text's color.
  bloom: { ms: 9000, grow: 0.4, hold: 0.6, size: 7, blobs: 4, r1: '#4f6120', r2: '#6f8a2a', r3: '#9fc13a', ch: '.,:;%#', col: '#d8ff70' },
  // CARD: KABOOM: `share` of the cells, now and then: they heat up over `heat` (col, then col2, at most `alpha`; the
  // text glows hot), then pop: the letter and `bits` bits of noise fall apart and fly off (the game's crumble, at
  // `power`), and the cell stays empty for `pop`, then rests `rest`.
  kaboom: { heat: 1800, pop: 700, rest: 2600, share: 0.08, alpha: 0.75, col: '#ff9a3c', col2: '#ff4a1c', hot: '#fff3c0', bits: 3, power: 0.45 },
  // CARD: CHROME SHINE: a shine `size` cells wide sweeps across in `ms`, once an `every`, at most `alpha`.
  shine: { every: 3800, ms: 700, size: 2, alpha: 0.55, col: '#ffffff' },
  // CARD: PLASMA EMBERS: blobs of ember glow (a soft noise, `size` cells, drifting slowly) breathe in and out once an
  // `ms` (col, at most `alpha`).
  embers: { size: 4.5, ms: 2400, alpha: 0.45, col: '#ff5a1c' },
  // CARD: SUNSET SHIFT: the color shifts slowly toward col and back, once an `ms`, through a still noise `size` cells
  // across: some spots get there sooner (`spread`: by how much). At most `alpha`.
  shift: { col: '#e0408f', ms: 16000, size: 10, spread: 4, alpha: 0.7 },
  // CARD: LAGOON RIPPLES: water: a few waves roll across the background, sharp at their crests (col, at most `alpha`),
  // `size` = how wide (cells), a pass about every `ms`.
  ripple: { col: '#7fffe6', ms: 3600, size: 3, alpha: 0.4 },
  // CARD: RUST PATINA: patina (col) creeps in and out in patches `size` cells across, at most `alpha`, once an `ms`;
  // `share` of the cells now and then flake off (the crumble, col2 and col, `bits` bits at `power`), empty for
  // `flake`, then `gap`.
  patina: { col: '#3fa58c', col2: '#c4622d', size: 5, ms: 9000, alpha: 0.45, share: 0.02, flake: 600, gap: 5000, bits: 2, power: 0.3 },
  // CARD: LAVA MAGMA: blobs of heat `size` cells across, breathing once an `ms`: col, then col2, their cores col3 (the
  // letters there go dark); dark cracks (dark) where a second noise crosses its middle, `crack` thick.
  magma: { col: '#ff6a1c', col2: '#ffd23a', col3: '#fff6d8', dark: '#2a0600', size: 7, ms: 3400, crack: 0.022 },
  // CARD: STEEL SHEEN: a bright line (col; letters under it ink) with a gradient `tail` cells behind it: it slides
  // across in `ms`, holds `hold`, slides back, holds, then rests `rest`. At most `alpha`.
  sheen: { col: '#ffffff', ink: '#0e1a24', ms: 900, hold: 700, rest: 3200, tail: 7, alpha: 0.55 },
  // CARD: MINT SPARKLE: like VOID's stars: `share` of the blank cells sparkle (through ch, `step` ms a step, then wait
  // `gap`).
  sparkle: { share: 0.1, ch: '.+*+.', step: 120, gap: 2600, col: '#0f8f68' },
  // CARD: BUBBLEGUM BUBBLES: `count` bubbles (ch: small to big) float up the blank cells, a row every `rise`,
  // wobbling, and pop partway (* in col2 for `popMs`); then `gap` before the next.
  bubbles: { count: 8, ch: '.oO', rise: 380, gap: 1200, popMs: 180, col: '#ffffff', col2: '#5a0a3a' },
  // CARD: CANDY MELON: like SUNSET: the color shifts slowly toward col (a watermelon green) and back, once an `ms`,
  // through a still noise `size` cells across (`spread`: how out of step). At most `alpha`.
  melon: { col: '#4dff88', ms: 18000, size: 10, spread: 4, alpha: 0.32 },
  // CARD: COBALT SCANLINE: a CRT scanline (col) rolls down the card, a row every `ms`, a glow `tail` rows behind it,
  // at most `alpha`; it flickers `flicker` of the time.
  scan: { col: '#5a8cff', ms: 900, tail: 2, alpha: 0.4, flicker: 0.04 },
  // CARD: BRUISE BLOTCHES: like PLASMA: blotches (col) `size` cells across, drifting, coming up and fading once an
  // `ms`, at most `alpha`.
  blotch: { size: 5, ms: 5200, alpha: 0.5, col: '#7d2fa0' },
  // CARD: BLOOD BLEEDS: it bleeds (THE SPILL's drips), over the letters: a drop forms on a letter (ch: forming, then
  // falling) for `form`, falls a row every `fall` to the card's bottom, over letters and blanks, a trail (trail, col2)
  // behind it; it stays `linger`. `count` drops, `gap` between.
  bleed: { count: 9, ch: '\'"', trail: ':.', form: 700, fall: 300, linger: 600, gap: 1200, col: '#e0103a', col2: '#7a0a24' },
  // CARD: LILAC PETALS: petals (ch) fall through the blank cells, a row every `fall`, drifting left `drift` cells a
  // row on a breeze, swaying a little; `count` of them, `gap` between, in col or col2.
  petals: { count: 6, ch: 'o0O', fall: 520, drift: 1.4, gap: 900, col: '#ffffff', col2: '#8a4ad0' },
  // CARD: AMBER TECH: the deck's tech blobs (set, split by |) pop up on the blank cells: `count` at a time in a row,
  // each lasting `life` (its first `flash` in col2, then col), then `gap`, then somewhere else.
  tech: { set: 'o|#|=o=|[]|0x|::|<>|+|*|1o|=#', count: 1, life: 1100, gap: 2600, flash: 140, col: '#8a5a00', col2: '#ffe08a' },
  // CARD: VOID STARS: `share` of the blank cells twinkle: through ch, `step` ms a step, then wait `gap`.
  stars: { share: 0.12, ch: '.+*+.', step: 130, gap: 2400, col: '#cfc8ff' },
  // CARD: MATRIX RAIN: `share` of the columns rain code (set) down the blank cells, a cell every `ms`, a tail `tail`
  // long (col; its head col2).
  rain: { share: 0.3, ms: 140, tail: 3, set: '0123456789ABCDEF', col: '#1f8f3a', col2: '#b8ffc8' },
  // DECRYPT: text as ciphertext (the codex's unfound entries): letters are `set` characters, re-rolled every `idleMs`
  // at rest, every `ms` while decoding. As you find more of a codex tab, up to `hint` of each unfound name shows
  // through; a newly found one decodes over `dur`.
  decrypt: { set: '0123456789ABCDEF', idleMs: 700, ms: 50, dur: 1100, hint: 0.5 },
  // MOLD TRANSITION: the screen transition with mold in it, at a mold level (0-1): `light` / `heavy` in a M0LD event's
  // corps (H3AV3N), or the G0D tab's slider while it's on. At full mold: blotches (`blotch` cells across) of `fill` of
  // the fill, `noise` of the breakdown noise, and `stay` of the new screen's marks held as mold up to `linger` ms
  // longer. The fill's blotches lag behind: they stay put as the new screen comes in and clear up to `lag` ms later
  // (taps work meanwhile).
  moldwipe: { set: FX_NOISE, fill: 0.8, blotch: 4, noise: 0.7, stay: 0.35, linger: 500, lag: 1800, light: 0.3, heavy: 0.7 },
  // G0D'S EYES: red eyes come and go in an area's blank spots (the title). A slot comes up every `every`; `share` of
  // them get an eye, `big` / `mid` of them bigger ones (the rest small), living life[0] + up to life[1]. Each glitches
  // in over `inMs` (each mark settling on its own), looks around (a glance every `look`) and blinks (once a
  // `blinkEvery`, for `blinkMs`), glitches `glitch` of the time (a new mark every ms), and glitches out over the last
  // `outMs`. Its rim is `rim` of the way from the background to col. `anywhere` of them skip the clear-space rule and
  // land on anything, the UI too (0 = never, 1 = all of them). seed: another seed, other eyes.
  eyes: { every: 700, share: 0.45, life: [1400, 1600], inMs: 300, outMs: 280, look: 450, blinkEvery: 2300, blinkMs: 130, big: 0.08, mid: 0.35, glitch: 0.05, ms: 80, set: FX_GLITCH, col: 'danger', rim: 0.65, anywhere: 0, seed: 0 },
  // EYES TRANSITION: G0D in the screen transition, at an eyes level (0-1): `chance` of the wipes get him at `level`
  // (not in the intro or the training), or the G0D tab's eyes slider while it's on. At full: `count` eyes in the fill
  // (`big` of them big), sitting still on the glass: they glitch in as the old screen goes, may blink once, and stay
  // up to `linger` ms after the new screen's front passes them, then glitch out. `letters` of the fill and `noise` of
  // the breakdown noise are red `word` letters. They look like G0D'S EYES (its in / out, blink, glitch, color).
  eyewipe: { chance: 0.15, level: 1, count: 6, big: 0.25, linger: 600, letters: 0.05, noise: 0.15, word: 'g0d' },
  // TAB SLIDE: Changing tabs (engine/effects.js tabSlide): the old page slides `dist` cells away and the new one
  // slides in behind it, over the first `slide` of `ms`. A scramble front starts at `lead` on the trailing edge and
  // sweeps the same way, lagging the slide: ahead of it the old page as it is (its edge crumbling to noise over
  // `crumble` cells), under it a `band` of noise (cells wide), behind it the new page, each character settling in at
  // its own point in the back half of the band, the back edge `ragged` cells either way row by row, the last of them
  // up to `tail` cells past the band. The front eases out: fast, then slowing. It leaves the far edge as the time runs
  // out. Off with REDUCED effects.
  tabslide: { ms: 760, dist: 15, slide: 0.25, lead: 0.04, band: 24, crumble: 5, ragged: 4, tail: 10 },
  // LINE WIPE: SNEAKERNET's way in and out (engine/effects.js THE LINE WIPE; Greg, 2026-12-04): top down, a row a step
  // (`ms`), each fills with a color from an old 32-color palette (inverted over it), its new characters swap in, and
  // the color clears `hold` steps later. `same` of the rows keep the last row's color. `stall` of the rows stop
  // partway for stallSteps (from / to) steps, and the rows after wait. The old screen holds for `wait` before the new
  // one's built. Off with REDUCED effects.
  linewipe: { ms: 12, hold: 2, same: 0.45, stall: 0.12, stallSteps: [2, 4], wait: 60 },
  // DENY (a wrong move): the screen shakes side to side, `cells` at most, dying away over `ms` (Greg, 2026-12-02: one
  // shake for every wrong move: POPS's trainings, SNEAKERNET's; engine/effects.js shakeNo). Off with REDUCED effects.
  deny: { cells: 0.6, ms: 300 },
  // GARBLE: a line of text that won't hold still (corrupted loot names): it switches versions every `swapMs`, and
  // `share` of its letters are glitch characters, re-rolled every ms.
  garble: { ms: 120, swapMs: 1700, share: 0.12, set: FX_GLITCH },
  // CHIMERA: SPLICE: a chimera's logo (LIMBO's corps, the cult fight), cut from its parts' logos in bands, a band a
  // part, each in its corp's colors. Now and then (once an `every`, each its own time, for `ms`): a band shows another
  // part (`swap` of the windows), a seam slips a row (`slip`), a row tears a cell sideways (`tear`). The rows by a
  // seam glitch `rate` of the time, a new mark every glitchMs, in col.
  splice: { every: 2200, ms: 260, swap: 0.35, slip: 0.3, tear: 0.12, rate: 0.1, glitchMs: 90, set: FX_GLITCH, col: 'danger' },
  // CHIMERA: MIXNAME: a chimera's name, mashed from its parts' names: each letter now and then (once an `every`, for
  // `ms`, `swap` of the windows) turns into the letter at that spot in one of their names, in that corp's colors;
  // `glitch` of the letters are glitch marks (new every glitchMs), in col.
  mixname: { every: 1800, ms: 220, swap: 0.3, glitch: 0.04, glitchMs: 110, set: FX_GLITCH, col: 'danger' },
  // CHIMERA: ICONMIX: a chimera's code on the map: each letter steps through its parts' codes (a part every `cycle`,
  // each letter on its own clock), in that corp's colors, and now and then (once an `every`, for `ms`, `swap` of the
  // windows) jumps to another; `glitch` of them are marks from `set` (digits: the map's own marks mean other things),
  // new every glitchMs, in col. The chip behind each letter is any corp's color, a new one every bgMs.
  iconmix: { cycle: 1100, every: 1500, ms: 240, swap: 0.4, glitch: 0.1, glitchMs: 100, set: '0123456789', col: 'danger', bgMs: 650 },
  // LIGHT-UP: a block's pieces coming on (the cult fight's chips, the WORKBENCH's bulbs, THE KILN): each comes on at
  // its own moment in the first `stagger` ms (THE KILN: all at once), and for the first `glitchMs` a piece swaps its
  // colors `share` of the time (THE KILN: more), re-rolled every glitchStep.
  lightup: { stagger: 110, glitchMs: 260, glitchStep: 40, share: 0.12 },
  // WAVE: the cursor lands on a word: each letter swells to 1 + `up` and settles over `ms`, a letter `step` ms after
  // the one before.
  wave: { ms: 200, step: 55, up: 0.35 },
  // RING AND ZIP: letters fly up into a spinning ring (over `rise` ms; it turns `spin` a ms, slower while they rise;
  // each letter's radius wobbles `wobble` cells), then zip at a target, steering hard (`steer` ms to turn). How long
  // it spins and how fast it zips are the fight's own (CULT s2SpinMs, s2Zip, s2Accel).
  ringzip: { rise: 380, spin: 0.0128, wobble: 0.3, steer: 50 },
  // SPARKS: a burst of ASCII bits (`set`; no stroked circles), kicked up `lift`, falling `fall` rows a second each
  // second, fading over their last `fade` ms. A puff (a wall cell popping off) is a few slow bits from `puff`. How
  // many and how fast are the place's.
  sparks: { set: '*+·\',`.', puff: '·*\',', lift: 1.5, fall: 9, fade: 300 },
  // TUMBLE: a word knocked loose: its letters drift out from the middle, a cell every `spreadX` ms across and
  // `spreadY` down, fading out over `life` (stage 1's tags the swarm knocks off).
  tumble: { life: 1400, spreadX: 900, spreadY: 1200 },
  // GATHER: a knot of noise (`set`) that grows, then bursts: `n` marks at the start, `grow` more by the end, out to
  // `r` cells, `rGrow` more by the end, `wide` times as wide as tall (stage 1's swarm).
  gather: { n: 3, grow: 14, r: 0.6, rGrow: 2.4, wide: 1.6, set: '░▒▓' },
  // COVER: noise over some of a thing's cells so it shows through (stage 2's loose keys, over your word's letters;
  // stage 1's corrupted tags use its marks): every `ms`, `few` or `many` of its cells (`share` of the time few) get a
  // mark of `set`.
  cover: { ms: 110, few: 2, many: 3, share: 0.5, set: '▓▒░' },
  // DANGER PULSE: a throb past `from` of the way to losing that quickens as it climbs (its beat `ms`, `quicken` less
  // at the end): stage 2's keyboard, every key pulsing red.
  danger: { from: 0.5, ms: 180, quicken: 100 },
  // LASER: a bright stream from a source into a cell as something is set there (a weld), or now and then as a
  // machine's busywork: `flicker` of its cells a dot, re-rolled every flickMs; it fades `fade` of the way over its
  // life; `hit` where it lands (in hitCol), `src` at the source.
  laser: { flicker: 0.2, flickMs: 25, fade: 0.5, hit: '✱', hitCol: '#fff3c4', src: '◆' },
  // SOFT GLOW: a small soft round glow under a key letter or part (round 2 SKY's, not cell blocks; sparingly): `r`
  // cells out, `a` strong, pulsing between `low` and full every pulseMs. A big group gets fainter ones, so it never
  // blooms.
  softglow: { r: 2.7, a: 0.4, low: 0.7, pulseMs: 2100 },
  // MELT: a molten pool's cells (THE KILN's FIRE): each a mark of `set` on a color between lo and hi, its mark between
  // hi and glint, re-rolled every ms (each column on its own clock, so it rolls); up to `back` brighter toward the
  // back, where you see into it.
  melt: { set: '▓▒░▄', ms: 125, back: 0.5, lo: '#ff3b3b', hi: '#ff8a4a', glint: '#ffd84a' },
};
