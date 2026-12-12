# Effects library

Talked through with the user on 2026-11-04.

**Decided (Greg, 2026-11-04):** pull most of the ASCII effects into one shared library, with one locked-down way to apply them, so you can "add the glitch effect" anywhere in one line and change a look globally. Special cases stay special.

## What we have now

Most effects come down to "which cells + when + what happens to them". They share six building blocks, but each place builds its own copy:

- **Per-cell randomness:** 4+ hash functions (stripHash in engine/quests.js, h01, G0D_LOOKS.hs, the inline hash in glitchName).
- **Timelines and reveal order:** cutscene `at` / `dur`, flicker-in, type-on text.
- **On/off windows:** blink, tics, lights `period`, flicker.
- **Character swaps:** 3+ glitch sets (GLITCH_SET, GLITCH_CH, the mold ramps).
- **Color changes:** mixHex in engine/core.js, moldCol / moldMix.
- **Hiding and covering:** the cutscene's `taken` cells, CERBERUS and MYCONET pulling covered cells out of ctx.cells.
- Plus **motion:** slide, fly, spin, parallax.

The real one-offs: G0D's mold spread, CERBERUS's eyes, and the particles (they work in pixels, not cells).

## The plan

- **Named effects with settings** in one data file: `glitch`, `flicker-in`, `blink`, `pulse`, `tear`, `decrypt`, `lights`... Each has defaults (speed, how often, how much, characters, color).
- **Global look:** change `glitch`'s settings, and every place using `glitch` changes.
- **Local overrides:** a place can say "`glitch`, but rarer and in b0y's blue" without becoming its own effect.
- **Special behaviors stay special.** CERBERUS's eyes and the mold spread are game logic. They can use the shared blocks inside.

One way to attach them, anywhere:

- a cutscene layer: `{ n: 'sign', fx: ['cue', 'flicker'] }`
- a logo or card (d0g's tics on his rival card, death screen and cutscene, all the same)
- a rectangle of the screen ("glitch this area of the map for a second")
- a line of text (decrypting codex entries, glitchy loot names)
- later, asXii layer names: `sign [glitch]`

An **FX page in the neon editor**, like the g0d tab's mold slider: each effect playing on sample art, with its settings as sliders. Tune the global look there; try new effects there first.

## How it works

- `dist/engine/fx.js` is the library (`FX`): the building blocks (`hash`, `step`, `cycle`, `pick`, `easeOut`, `col`, `look`) and the effects built on them.
- `dist/data/fx.js` is the global look (`FX_LOOKS`): every effect's numbers, each with a comment. They used to be written inline in the cutscene code.
- `FX.look('glitch', { col: 'danger' })` gives the global settings with a place's own over them.
- Named so far: `reveal`, `flicker`, `glitch`, `cue`, `lights`, `blink`, `ember`, `spin`, `glow`, `tear`, `swap`, `burst`, `smoke`, `fog`, `progress`, `garble`. `tics` is `tear` + `swap` + `burst` together.
- Pointed at the library so far:
  - The cutscene strips (`buildStrip` in engine/quests.js). Checked: 2,028 sampled frames of DISC, PRODIGAL and HEAVEN'S GATE are identical before and after, and all 78 corps play the same.
  - Corrupted loot names (`glitchName` -> `FX.garble`).
  - G0D's mold glitch (`g0dGlitch` -> `FX.burstCells` with its own settings).
- Attach modes so far: a cutscene layer (its keys), a list of screen cells (`FX.burstCells`: any rectangle of the screen), a line of text (`FX.garble`).

**The rule for where an effect sits:** key its randomness to the content (a mark's place in its art layer, a letter's index in its line plus that line's seed, a logo's own rows), and only turn that into a screen position when drawing. Then scrolling, parallax, slides and text pushing things up all carry the effect along. Key to the screen only for things that sit on the glass and are brief (the mold glitch, bursts on screen cells). Fixed for slides in v14.37.

**Decided (Claude, 2026-11-05, for Greg to check):**
- The one hash is the cutscenes' old `stripHash`, so the cutscenes stay exactly as they were. The loot names and the mold glitch moved onto it, so different letters and spots glitch than before; the look is the same.
- One glitch set: `#%&@$!?*<>/=+`. The loot names lose the backslash they had.
- G0D's own hash (`G0D_LOOKS.hs`) stays for now. The mold spread, CERBERUS and the H3AV3N fight use it about 20 times, and their shapes were tuned by eye. Switching would change them.

**v14.33:** a hacker's tics live in `data/hackers.js` (`HACKERS.d0g.tics`; w00f is a copy, so he has them too). The cutscene logo, the rival card and the death screen all read them: `FX.tics` + `FX.putTics` for a block of text rows. The d -> b swap is in his name, so it shows on the card's name line and the cutscene's tag; the death screen has no name, so it gets the tears and bursts only.
- The breach screen, where a rival's logo is swapped for yours under DEFEATED, has no tics. Those rows are plain one-color panel lines; tics there need a new option in the text board.

**v14.34:** the neon editor's **FX tab**.
- One card per effect: its note, its settings as draggable number fields (the shared scrub fields), colors and characters as text, and revert.
- **show** puts up a place that uses the effect. That's the real thing, not sample art: a cutscene frame on a loop, d0g's rival card or death screen, or G0D's mold glitch. The garble card plays its own line.
- Edits go to the game live, and save writes `dist/data/fx.js` in place (Ctrl S, the same dist/data folder as training and economy).
- `tools/data/fx_file.js` reads and writes the file and holds each effect's note, settings and show list. `node tools/data/fx_file.js` is the round-trip check.
- **Decided (Claude, 2026-11-05):** the preview uses the real scenes rather than sample art, so what you tune is what plays. A new effect gets a show once a scene uses it.

## New effects

- New effects go where a place needs them (**Decided (Greg, 2026-11-05):** build the ones with a place to go; keep the other ideas). Each one: code in engine/fx.js, settings in data/fx.js, an entry in tools/data/fx_file.js LOOKS.
  - **Decrypt**, for the encrypted codex (BACKLOG 9). Unfound names are ciphertext (hex), at their real length. Up to `hint` (half) of the letters show through as you find more of that tab. A new find decodes the first time the codex shows it (`save.codexRead`; a save from before it counts everything found as read). A corp's tell is ciphertext until you breach it, then decodes once.
  - **The mold transition** (`moldwipe`), with the mold slider on the G0D tab (BACKLOG, G0D's fights: "the g0d tab grows"). At a mold level from 0 to 1 (`st.moldDev`; engine/effects.js `wipeMold`), the regular wipe gets blotches of mold scrolling in the fill, mold in the breakdown noise, and mold lingering on some of the new screen a moment. The mold glitch reads the same slider (0.5 = its normal size). At 0 the wipe is exactly as before. **v14.39:** the M0LD events turn it up (light 0.3, heavy 0.7), and the mold **lags behind**: the fill's blotches stay put as the new screen comes in and clear late, as an overlay after the wipe (`applyMoldLag`), so the wipe ends on time and taps work while it clears. **Decided (Greg, 2026-11-05):** the moldy bits are slower than the rest, so as it cranks up it's clear something weird is happening.
  - The intro pass bits (BACKLOG Polish): the logo decoding in (decrypt), noise in the log, the map drawing in with static, a burst on the handshake. Wait for the user: the intro pass comes after they've lived with it.
  - **G0D's eyes** (Greg's idea). `eyes`: red eyes in an area's blank spots (`FX.eyes(E, now, x, y, w, h, free, put)`, or over screen cells: `FX.eyeCells(cells, E, now, x, y, w, h)` gives the new list, eyes added); `anywhere` of them skip the clear-space rule and land on anything (v14.71); each glitches in, looks around, blinks, glitches out (`FX.eyeMarks`, one eye; the art: `FX.EYE_ART`). On the title. `eyewipe`: the transition at an eyes level (`st.eyesDev`, the G0D tab's slider; engine/effects.js `wipeEyes`, `applyEyeWipe`): red g / 0 / d letters in the fill and noise, eyes still on the glass that linger a little. The two share the eyes' look (color, in / out, blink, glitch).
- Ideas with no place yet, kept (the user: "rain could be cool"): **rain** (a scene's weather, maybe the DISC city), **color cycling**, **dither fades**.
- Maybe: tics on the breach screen's rival logo (see above).

## The mask: where an effect sits (v14.38)

**Decided (Greg, 2026-11-05):** not painted mask layers ("we don't need to be that specific"). Instead: pick an area, and the effect shows in drifting noise patches there, with a density (how much is covered, swinging up and down) and an intensity read off the noise (strongest in a patch's middle). The plan for polishing: Greg names an area and an effect, then turns density or strength up or down.

- `FX.mask(W, X, Y, now, t)`: a cell's strength 0-1, from smooth value noise (`FX.noise2`; `FX.noise1` swings the density over time). Settings in data/fx.js `mask`: scale (blob size), drift, density, swing, swingMs, soft (the edge fade), strength, fade (ms to come in: any effect on a mask fades in), seed; a place adds `rect: [x, y, w, h]`.
- Keyed to the content (the art's cells), so the patches ride along with scrolling.
- Effects that take one (`where`): **glitch** (`rate` x strength, all along), **flicker** (blinks off `share` x strength), **tint** (new: the color pulls toward col, `amount` x strength).
- In a cutscene layer: `{ n: 'a_skyline', glitch: { where: { rect: [0, 8, 20, 10], density: 0.5 } }, tint: { col: 'danger', where: true } }`.
- On a screen: `FX.apply(cells, 'glitch', { where: {...} }, now, t, origin)`.
- The FX tab's MASK and TINT cards play a live preview: grey = strength, sample art glitching and tinting on it.

## Floors, pulses and pinned pics (v16.04, PRODIGAL's new art)

**Decided (Greg, 2026-11-29):** PRODIGAL's trace down to d0g is drawn the SNEAKERNET way, with fog of war, POPS leading and you behind. Red runs along d0g's wires on the slab. His face stays up for the rest of the scene. The upload sits on his chest: blue goes in along the wires as it fills, and red comes out as the mold pushes it back. The 000 on his hood counts the upload, his b flickers to a d, and the mold fades from "...doc?" to "it's b0y."

These are cutscene layer options, in engine/scene_floor.js and engine/cutscene.js buildStrip. PULSE and DECAY are effects in the library (engine/fx.js `FX.pulseAt`, `FX.decay`; their looks in data/fx.js, on the FX tab), so anything can use them.

**Decided (Greg, 2026-11-29):** keep the wire pulse, and make it an effect we can reuse. The mold coming off b0y thins down the way the weaker mold does, to `.`, churning as it goes. The full list is in the comment over QUEST_SCENES in data/quests.js.

- `floor`: the layer drawn as a SNEAKERNET floor (its glyphs and colors copy sneakernet/look.js), walked: `{ pops: waypoints, you, delay, down, shown, cam }`. With `down`, they wait on the stairs until the next floor comes up, then they're gone. Fog of war: what you can see now is bright, what you've seen is dim, and the rest is dark. The frame waits for the walk to end.
- `clip: [[x, y, w, h]]`: only the marks in those rects. This splits one save layer into several floors.
- `pulse` (the PULSE effect): lights running along the layer's wires, into a point or out of it. Use `{ upload: true, in, out }` to follow an upload.
- `sub: [[from, to, share]]`, `meter: '000'` (the upload's percent, then glitchy digits), `fade` (the DECAY effect: 0-1 of it gone, each mark thinning down the set first; at 0 it just churns).
- `pic.pin`: the pic stays put. The frames after it take its text's place, one at a time, and each frame's `look: { layer: settings }` changes its layers. A `fade` in a look eases in.
- `upload.at`: the bar sits inside the pic, on that canvas row.

## SNEAKERNET's effects, in the library (v16.06)

**Decided (Greg, 2026-11-29):** SNEAKERNET's effects pass starts by moving what it already has into the library, so the library works with it. Fog of war and the CAM stay in SNEAKERNET: they're its rules. The survey: docs/notes/2026-11-29-sneakernet-effects-survey.md.

- SNEAKERNET reaches the library through its host, as `GAME.FX` (it doesn't touch the game's globals). Its Node build gets the same FX.
- **SCRAMBLE** (`FX.scramble(word, x, y, step)`): ECHO's walls, the seed's letters made new each turn.
- **SWEEP** (`FX.sweepOn(k, x, w)`): LOADING's wipe across the floor.
- **BOOM** (`FX.boom(t, put, ink)`): a CHARGE's or a MINE's marks flying out. `ink` maps a palette name to a color, so a place with its own palette draws it in that palette.
- **BREATHE** (`FX.breathe(now, period)`): the training's boxes, THE LOADOUT's title.
- **CARD COLORS** (`FX.card(kind, now, text, row, rows, seed, o)`, v16.23): a player color that moves (data/palettes.js styles, `fx`), one row of a card at a time, from the time and the cell alone. BOREALIS (`aurora`: bands of color drifting across), CORRUPT (`corrupt`: d0g's glitch now and then), SIGNAL (`signal`: a noise blob washing over), BLOOM (`bloom`: mold creeping in and dying back), KABOOM (`kaboom`: cells heat up and fall apart, the game's crumble), CHROME (`shine`), PLASMA (`embers`), VOID (`stars`), MATRIX (`rain`), SUNSET (`shift`), AMBER (`tech`), LAGOON (`ripple`), RUST (`patina`), LAVA (`magma`), STEEL (`sheen`), MINT (`sparkle`), BUBBLEGUM (`bubbles`), CANDY (`melon`), BLOOD (`bleed`: drips over its letters; ROUGE's till 2026-12-10, when ROUGE became ROUGELIKE, open and still), COBALT (`scan`), BRUISE (`blotch`), LILAC (`petals`). Some share a way of moving (aliases in CARD_FX) with their own settings. Drawn through engine/multiplayer.js `styleFx`: your card on THE BOARD > YOU and its color picker, logo blocks (the boss rewards, the intro), your name's one line (the title screen, the end screens). Settings: data/fx.js, the same keys; the editor's FX tab shows each on your card.
- **TWINKLE** (`FX.twinkle(now, seed, spots)`, v16.17): glints that come and go at a set of spots. A quest item: around the LOOT bag's `[£]` while you carry one, and its row in the bag.
- The shake isn't in the library (it's pixels: engine/effects.js). DENY uses the game's `shake()` through `host.shake`, with a new `'no'` style (side to side).
- Each card on the FX tab has a show button that opens SNEAKERNET with it (engine/editor.js `fxsnk`).

## Chimeras (HELLO WORLD batch 1, 2026-12-09)

LIMBO's corps are chimeras, made of 2 or 3 corps (docs/quests/hello_world.md "HELLO WORLD, the outline"). Greg asked for new
glitch effects first, shared by LIMBO and the cult fight. Each draws from the time and the chimera's seed alone, and
hands back which part (k) each mark came from, so the caller colors it in that corp's colors (k = -1: a glitch mark).

- **SPLICE** (`FX.splice(arts, S, now, seed, put)`): the logo, cut from the parts' logos in bands top to bottom (each
  stretched to the tallest, centered in the widest). Now and then a band shows another part, a seam slips a row, a row
  tears a cell; the rows by a seam glitch. Settings: data/fx.js `splice`.
- **MASH** (`FX.mash(names, seed)`): a name from the parts' names: the front of the first, the middle of any between,
  the back of the last. 15 letters at most.
- **MIXNAME** (`FX.mixName(base, names, M, now, seed)`): the name's letters flicker now and then to the letter at that
  spot in a part's name; a few glitch. Settings: `mixname`.
- **ICONMIX** (`FX.iconMix(codes, I, now, seed, pool)`): the map code, each letter stepping through the parts' codes (jumping now and then; digits, not the map's own marks, as glitches; its chip a color from `pool`, garbled;
  Greg, 2026-12-09). Settings: `iconmix`.
- The dev screen `[ chimeras ]` (engine/dev.js `openChimeraFx`) shows them on random chimeras; it's each card's show on
  the FX tab (engine/editor.js `fxchimera`). A part's color is its corp's accent, or its text when the accent is too
  dark (`chimeraInk`).

## The cult fight's effects, in the library (2026-12-09)

The effects and audio pass, step 1 (docs/FX_AUDIO.md). The cult fight came in from its lab page with its effects as its
own code. They're in the library now, each with a card on the FX tab (its show opens the dev's fight at a stage:
engine/editor.js `fxcult`). The fight draws in pixels and fractions of a cell (its own frame), so each gives numbers
back and the place draws. Anything random takes the place's own `rnd`, so a seeded fight plays the same. The move
changed no frame: the fight's three stages, played by a bot (and a lazy one, to miss words and lose keys), were
fingerprinted before and after, 1458 frames, all the same.

- **LIGHT-UP** (`FX.lightUp(p, age, seed, look, hash)`): a block's pieces coming on one by one, glitching their colors
  as they do. The fight's chips (`cfChip`), the WORKBENCH's bulbs (engine/bench.js `benchBlock`, on its own hash, so
  its bulbs keep their order, plus its lagging bulb) and THE KILN's pieces (engine/wall.js: all at once, glitching
  more). Settings: `lightup`.
- **WAVE** (`FX.wave(since, i)`): a word's letters swell in turn when the cursor lands on it. Settings: `wave`.
- **BREAK-UP** (`FX.breakOrder(n, rnd)`, `FX.brokenOff(order, i, k)`): a missed word's letters come off in a random
  order.
- **RING AND ZIP** (`FX.ringSpin`, `FX.ringPlace`, `FX.zipStep`): letters fly up into a spinning ring, tops out, then
  the ring zips at a target, faster and faster. How long it spins and how fast it zips stay the fight's (CULT
  `s2SpinMs`, `s2Zip`, `s2Accel`). Settings: `ringzip`.
- **SPARKS** (`FX.sparks`, `FX.puff`, `FX.sparkTick`, `FX.sparkAlpha`): bursts of ASCII bits with gravity, and a puff
  off a wall cell. Settings: `sparks`. In the fight they're the screen's: the rules send `sparks`, `puff` and
  `spray` events, and engine/cultfight_view.js `cfOn` makes the bits on its own random (`st.cf.fx`), so tuning a spark
  never changes how the fight plays (tests/cultfight checks it). Dropped: folding them into BOOM, because BOOM is marks from one cell over a set
  time, on the grid, and these are free bits that fall.
- **TUMBLE** (`FX.tumble(t, spin, i, n)`): a word knocked loose, its letters drifting apart and fading (stage 1's tags
  the swarm knocks off). Settings: `tumble`. The game's falling bits (engine/effects.js) stay too: they're pixels, for
  a whole screen falling out.
- **GATHER** (`FX.gather(k, f, put)`): a knot of noise that grows, then bursts (stage 1's swarm). Settings: `gather`.
- **COVER** (`FX.cover(t, i, n, put)`): noise over some of a thing's cells, so it shows through (stage 2's loose keys).
  Stage 1's corrupted tags use its marks. Settings: `cover`.
- **DANGER PULSE** (`FX.dangerPulse(fr, t)`): a throb past half the way to losing that quickens as it climbs (stage
  2's keyboard). Settings: `danger`.
- The building blocks came too: `FX.hs2` (the sine hash of two numbers: the fight's, THE DECK screen's), `FX.easeInOut`,
  `FX.rgba`.

## Trails and their ends (Greg, 2026-12-06)

**Decided (Greg, 2026-12-06):** THE DECK's slot burst is two library effects, so SNEAKERNET can use it later, and the
end can be swapped.

- **TRAILS** (`FX.trails(box, now, ok)`): lines shooting out of a box in rounded box lines (`╭─╮│`), a lit head and a
  fading tail. `ok(x, y)` says where they may go. `FX.trailCells(trail, now)` gives a trail's lit cells (and when it's
  ended and done); `FX.trailInk(col, j, tail)` its colors. Settings: data/fx.js `trails` (its `end` picks the end).
- **TRAIL ENDS** (`FX.trailEnd(kind, x, y, col, now, ok, have)`, then `FX.endCells(end, now, put)`): what a trail
  leaves where it stops. `tech` (a tech blob: scrambled, glows, dims to dots; data/fx.js `techend`), `crumble` (a lump
  breaking down, bits falling off it: `crumble`), `mold` (a spot of G0D's mold growing and thinning away: `moldend`).
- THE DECK uses both (engine/deck_screen.js `deckRoundSnakes`, `deckEnd`). The FX tab's show opens the deck and puts a
  chip in again and again (engine/editor.js `fxdeck`); each end's card shows it with that end.
- Two effects, not one (Greg left it open): so the end (tech, crumble, mold) swaps on its own.
