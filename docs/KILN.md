# THE KILN

THE KILN is where you craft special things. It's a fancy WORKBENCH, out on its own node. Today it crafts one thing,
the NPU, from 9 G, 9 0 and 9 D (the DIVINE letters). Later it may craft more. This doc is the place itself: its
screen, its game and its recipes. HELLO WORLD's story around it (the NPU, the binding, the fight) is in
docs/quests/hello_world.md "HELLO WORLD, the outline". Open work is in docs/BACKLOG.md.

## Where it is
- **TH3 W4LL** (the cult's seed, HELLO WORLD): THE KILN is the sector's middle node, before ASHLAR's. During the quest
  you can't leave it until you've crafted the NPU.
- **TH3 K1LN** (the solo seed, opened when HELLO WORLD is done): just THE KILN, at the sector's top. Leaving it jacks
  you out.
- Both use the same screen, for now: THE WHEEL (below, "As built").

## The screen
- **Decided (Greg, 2026-12-09):** it's like the WORKBENCH, but more interactive: a timing game or a puzzle, more than
  "type G and a G appears". No shredder, maybe no LOCKER, maybe its own one-recipe book.
- **Decided (Greg, 2026-12-10):** it has the bench's whole keyboard: the SPECIAL row (where the DIVINE keys are) and
  the number row. It needs some neat animation, but it doesn't have to be a full game.
- **Greg on mockups round 1 (2026-12-10, docs/mockups/kiln_v1.html, ten takes):**
  - The 3D takes (5's tray, 8 and 9) are the wrong kind of 3D: they turn and skew letters and chips on a canvas.
    He wants the kind the SNEAKERNET mockups had, still all ASCII characters on the grid.
  - 8, THE LAYERS, is interesting as an idea. Redo it in ASCII, like asXii's 3D block tool (its block lettering).
  - Don't build the screen around the NPU, since THE KILN may craft other things. A `RECIPE: NPU` line is better
    than the G/0/D tallies.
  - None of round 1 has the deck's feel. The next round should.
- Greg's directions going in (2026-12-10), for the next rounds:
  - A circuit board like the deck's, where you slot letters (1x1 or 2x2) instead of chips. Once they're all in, you
    build. Maybe a conveyor that slides along, and you hit the key when a slot is in the right spot.
  - A wheel like the dial in docs/mockups/cultfight_stage0_v3.html, spinning (or you spin it), the letters dropping
    into slots.
  - A factory: things come down and grab the letters as you put them on, like chip assembly. A press coming down.
  - Clay and firing, or a forge: molten letters poured into a mold.
- **Greg going into round 2 (2026-12-10):**
  - None of round 1 grabbed him. The firing is a good idea (it isn't how you'd make a chip), but it looked goofy and
    played too much like a game.
  - **Decided:** you can't really fail it. The result never fails in a way that loses your letters. If it fails at
    all, you get every letter back.
  - The dial, as several rings: fill the outside ring and they all move in. The filled one shrinks but stays a ring,
    inset, maybe turning the other way. Then a new ring comes outside. Each ring holds a mix of letters, so you have
    to type them in right.
  - Panning UIs like `docs/mockups/skilltree_ui_v2.html` A (THE BOARD) and B (THE SKY) give plenty of room, so try
    more circuit-board decks without worrying about space. Its E (THE TOWER) is what got him into the 3D, and it looks
    like a pot or a vase you'd fire in a kiln. Something there, but not its interaction.
  - The NPU's shape (the deck's: big, a sort of pentagon) could work in this UI and others.
  - Make a mockup live only where the idea needs it (a panning one has to pan). The keyboard stays fixed at the
    bottom, and only the area above it pans.
- **Round 2 (2026-12-10, docs/mockups/kiln_v2.html, ten live takes):** redos THE RINGS, THE FIRING (calm, it fires
  itself), THE LAYERS (ASCII blocks) and THE MOLD (ASCII 3D). New: THE BOARD and THE SKY (panning), THE WHEEL (the
  tower as a pot), THE WAFER, THE INGOT (the one that can fail, and it gives everything back) and THE MOUTH (the weird
  one: THE KILN is alive).
- **Greg on round 2 (2026-12-10):** he likes a bunch of them.
  - **Dropped:** 2 THE FIRING, because it still leans on a literal kiln and clay tablet, which is what he didn't like
    the first time. 3 THE LAYERS, because it's the wrong idea. 10 THE MOUTH: he loves it, but it's goofy, and it's
    not right.
  - **1 THE RINGS:** interesting. The tracks could be better if they weren't trying to be circles. Make each track a
    looped path, like stage 1's path in the cult fight but closed. When a loop is full, its letters move into a
    different inner loop (still roundish, just not a perfect circle). He's not sure it needs more work past that.
  - **4 THE BOARD:** the right idea, pretty good. It could stay as is for now. It needs a little more game to earn
    being so big.
  - **5 THE SKY:** he sees a lot of possibilities here. The recipe can BE the constellation's shape: another recipe
    loads another layout, at any size. It doesn't have to be the NPU's hexagon; it could be anything. The ending would
    make more sense as a reconfiguration than a shrink. It could use some game. It's very star and constellation now;
    it could go blueprint-like, or circuit-board-like the way the deck is. The pulsing glow on the letters is cool
    (see docs/LAYOUT.md "Color", glows).
  - **6 THE WHEEL:** pretty cool. He likes spinning it, and the ending is neat. It has the same upside as THE SKY:
    another recipe is another vase shape. It doesn't need to build up from the bottom: you can slot a letter anywhere
    on the pot while it's visible, and that part of the pot lights up. All lit: craft. Make the letters bigger so they
    read: 2x2 in the middle, shrinking to 1x1 as they turn away, then a `*` or the like round the back. No ring on
    one target: you can type any valid letter you can see, not one at a time.
  - **7 THE WAFER:** neat. Different layouts could make different things: the recipe is just which slots to fill.
    Keep the shimmer. It could have a slightly different overall layout. Maybe two zoom levels, like real chip work:
    today's view is zoomed in, and you could zoom out (and maybe still place letters zoomed out). It needs some game:
    today you can only fill the die it picks. Maybe tapping a die puts the letter it needs there, and typing still
    fills the one it picks.
  - **8 THE INGOT:** pretty cool. He likes the pull, and how pulling changes the ingot's shape as it comes up. He's
    been wanting more balance games and UI, like the fishing mechanic, and this is a good spot for one.
  - **9 THE MOLD:** fine. He likes the little lasers or pours as each letter goes in. That effect could show up on the
    others too, even at random: lasers shooting into the wheel, or the wafer lasering or welding a letter into place
    as you set it (docs/FX_AUDIO.md, LASER).
  - **The keyboard, in the game** (not these mockups): docs/LAYOUT.md "UI parts", the bench keyboard.
- **Round 3 (2026-12-10, docs/mockups/kiln_v3.html, seven live takes):** THE FIRING, THE LAYERS and THE MOUTH are gone.
  1 THE RINGS: three stair-stepped closed tracks; a full outside loop slides down onto the next loop in, which runs
  the other way. 2 THE BOARD: a clock pulse opens one bank at a time and the view rides with it; a bank filled in
  one visit is CLEAN. 3 THE BLUEPRINT (was THE SKY): the recipe is the shape, drawn on a blueprint; you draw it with a
  pen, a line to a dark node next to the pen per letter, and tap a lit node to lift the pen; BUILD folds it into rows.
  4 THE WHEEL: the whole pot from the start, any visible spot, a lit patch per letter, 2x2 / 1x1 / * by how it faces
  you, lasers weld each letter in (and touch up lit patches at random). 5 THE WAFER: tap any die, or type for the
  stepper's; zoom in and out (both work); the recipe is the mask. 6 THE INGOT: the pull is the reel's balance (hold
  to speed up, keep it in a wandering window; over necks and snaps, under swells). 7 THE MOLD: kept. 3, 4 and 5 have
  RECIPE buttons: the NPU, plus two made-up recipes (CPU+, 7 of each; DIVINE MOD, 5 of each) to show other layouts.
  Glows are cells now, and the round's LASER shows up on 2 to 5.
- **Greg on round 3's glows (2026-12-10):** the cell-block glow (on THE BLUEPRINT's letters, and the rest of round 3)
  is not the glow he meant. The one he liked is round 2 SKY's soft pulsing glow on each lit letter. "No gradients"
  didn't mean that one. Next round: bring the SKY's glow back on the letters, and drop the cell blocks.
- **Greg on round 3 (2026-12-10):**
  - **1 THE RINGS:** dragging the outside ring should move the inner rings too.
  - **2 THE BOARD:** fine. Less even layouts are worth a try, but it's fine as is.
  - **3 THE BLUEPRINT:** he'd like to see other layouts of shapes: just a pattern, or zigzags.
  - **4 THE WHEEL:** other 3D shapes, on the same spin: more polygonal, not even, something with spikes, something
    wavier.
  - **5 THE WAFER** and **6 THE INGOT:** fine. **Dropped: 7 THE MOLD**, because the others carry its laser.
  - New shapes and layouts sit beside the old ones (a button that swaps them), not in place of them.
- **Round 4 (2026-12-10, docs/mockups/kiln_v4.html, six live takes):** 1 THE RINGS: the three loops are geared (drag
  or ← → turns all three, each its own way, keeping step). 2 THE BOARD: a LAYOUT row, EVEN (round 3's) or SCATTER
  (seven banks of 2 to 5 sockets, off-center, bent traces). 3 THE BLUEPRINT: a SHAPE row, OUTLINE (round 3's),
  ZIGZAG, LATTICE, SPIRAL, each with any recipe. 4 THE WHEEL: a SHAPE row, ROUND (round 3's), FACETED (an uneven,
  twisting pentagon), SPIKED (seven uneven spikes), WAVY (winding ripples, and it leans). 5 and 6 as they were. The
  glow is round 2 SKY's again.
- **Greg on round 4 (2026-12-10):** all pretty neat. **THE BLUEPRINT and THE WHEEL are the front runners** for THE
  KILN. He still likes THE RINGS and THE WAFER, maybe for other places. THE BLUEPRINT: drop the blue palette; make the
  letters you can type next bigger (2x2 or 3x3), so the valid next letters stand out; the START label isn't needed;
  the smaller recipes are good. THE WHEEL: less pot and vase. Try fake geometry: a random point cloud, or a cylinder
  with its vertices pushed far in and out, weird triangles in 3D. Or a belt wrapped round a vertical spool, its
  vertices pushed in and out along the normal, not always the same height, so what comes round looks crumpled or
  jagged.
- **Round 4b (2026-12-10, the same kiln_v4.html):** THE BLUEPRINT in the game's dark greys, the next nodes 3x3 with a
  gold ring, no START label. THE WHEEL's SHAPE row adds CRUMPLE (a pushed-about cylinder), RIBBON (one pleated belt
  that rises and falls) and BELTS (a jagged belt for each band), drawn as triangles, front faces hiding what's
  behind. A 9-letter made-up recipe, SHARD (3 of each).
- **Decided (Greg, 2026-12-10): THE WHEEL is the winner** for THE KILN. He likes its inertia (flick it, it whirls and
  settles) and the mesh shapes CRUMPLE, RIBBON and BELTS; CRUMPLE or BELTS is the most interesting. The NPU's pot was
  too tall (letters cut off at the top): made shorter (H 3.2 to 2.6; CPU+ 3.0 to 2.5).
- **Greg (2026-12-10): BELTS geared, like THE RINGS.** Each belt turns its own way at its own speed (a share of the
  wheel's turn: 1, -1.4, 0.7, -0.9, 1.25 from the bottom), so a drag or a flick drives them all, inertia and all. A
  letter goes to a spot on a belt facing you now, whatever its belt is doing.
- **Greg on THE WHEEL (2026-12-10, later):** a little messy, letters overlap, still pretty good. CRUMPLE or BELTS.
  - **FIRE:** the belts and letters go down into the fire and disappear, like they're melting, and the item rises back
    up out of it. A line of molten blocks forms at the bottom, covers the characters as they go down, and the fired
    item slides out from behind it. Done in kiln_v4.html: the melt grows from the middle (3 rows), the pot keeps
    spinning, faster, as it sinks, and the part rises and cools from yellow to red; its name sits under it, over the
    melt (WH_FIRE has the beats). Then (Greg: fit it to the wheel, 3D-ish, not all the way across): the melt
    is a pool in the wheel's base, the base's own flattened ellipse, spreading from the middle, with a darker row of
    side under its front edge and the base's rim round it. The pot sinks into its surface; the part rises out of it.
  - **The FIRE and TAKE screens** need more work, but that can be done in the game, not the mockup.
  - **BELTS:** more dramatic offsets. Done: wider swings in and out, top and bottom edges pushed apart on their own
    (a belt tilts and twists), its middle wanders further up and down, each corner jitters.
  - **Recipes take other letters:** there are no other items yet, but a recipe could ask for any letter, not just the
    DIVINE ones: some DIVINE, plus the player's other comps. It matters when THE KILN goes in (which keys it rings,
    which chips the spots show, what it spends).
- **CRUMPLE and BELTS, the difference:** CRUMPLE is one closed skin: the bands share their rows of vertices (a band's
  top row is the next one's bottom), so it's continuous, and every vertex is pushed in and out and up and down on its
  own. BELTS gives each band its own top and bottom rows, so there are gaps between them; each column of a belt moves
  roughly together (one radius, then the edges pushed apart), and the belt's middle wanders up and down as it goes
  round. So CRUMPLE crumples like foil, and BELTS are separate strips that tilt and twist (and turn their own ways).
- **THE WHEEL's own page (2026-12-10):** `docs/mockups/kiln_wheel_v1.html`, split out of kiln_v4.html (round 4b, with
  the pool FIRE) for more tweaks: the same kit and THE WHEEL's take only. kiln_v4.html stays as it was.
- **Greg (2026-12-10): the pool needs depth.** At least two layers, one behind the shape and one in front, so the shape
  looks like it's going down into it. What's in the melt (or just over it) replaces its characters: the lava's color
  as the background, the character dark. Done on kiln_wheel_v1.html: the pool's back half (above its middle row) is
  drawn behind the pot, the front half in front; the pot's and the rising part's cells over the back half, or a row
  over the surface, are drawn as lava with their character near-black.
- **Greg (2026-12-10): the screen as NeoN lays it out.** No recipe bar or THE KILN title at the top: row 0 is
  `NeoN+1` and `[LEAVE >]`, and rows 1-3 stay empty in case the screen gets tabs. The recipe goes over the keyboard:
  three rows kept there, the middle one its name and letters (`NPU Gx9 0x9 Dx9`, no LIT count) with a `[RECIPE]`
  button that opens a box to pick one (no recipes in the game yet, so the rows are mostly held). The end's
  "ENTER: TAKE IT" is a plain `[ TAKE ]` button, not blinking. Two lasers a side, for welding. Done on
  kiln_wheel_v1.html: the machine is rows 4-22 now, the pots a little shorter (ROW0 17); a weld comes from the laser
  on its side nearest its row.
  **Decided (Greg, 2026-12-10):** when it goes into the game, use NeoN's own popups and parts wherever they fit (the
  recipe picker as a box in the screen, docs/LAYOUT.md "Popups"; the game's buttons and `[LEAVE >]`), not the
  mockup's stand-ins.

## Into the game (2026-12-10)
- **Decided (Greg, 2026-12-10): BELTS** is THE WHEEL's shape in the game (the shape is one word in data/kiln.js).
- **Decided (Greg, 2026-12-10):** it may not need messages at all. For now, use the game's message line, in the open
  rows 1-3 (they may hold tabs one day; not yet).
- **Decided (Greg, 2026-12-10): THE TAKE screen** is a new screen. Once the part is made (the NPU, or anything), the
  lava pool fades out and its space shows the part's info, like an item you click in a store: a couple of lines, not
  just its name. The store's bigger TAKE button, not a plain `[ TAKE ]`.
- The mockup's stand-ins and what they become: its keyboard copy is `kbDraw` (the SPECIAL row's DIVINE keys, real
  counts, `letterTier`); its colors are `CHIPS.divine`, `BENCH_DIVINE_LOOK` and the palette's roles; its chips are the
  game's piece cells; its glow and its zap are the library's GLOW and LASER (new); its sparks are `FX.sparks`; its log
  is `setMsg`; a miss is the game's shake and `Sound.deny`; `[LEAVE >]` is `wayOutBtn`; the recipe box is a popup (an
  overlay, its frame `popupBox`); its helpers are `hh`, `mulberry32`, `ease3`, `mixHex`; the reveal is the craft flow
  (`npuCraft`, `helloKiln`). The line drawing and the mesh are THE KILN's own (nothing in the game draws lines yet).

## As built (v16.86, 2026-12-10)
- **Code:** engine/kiln.js (the rules: the wheel, its spots, the spin, where a letter goes; no drawing, no game state),
  engine/kiln_view.js (the screen, st.mode 'kiln', in the game's cells and the player's palette; input layer 'kiln'),
  data/kiln.js (`KILN`: the numbers, the shape, the lasers, the colors; `KILN_RECIPES`: the recipes), engine/wall.js
  (the node, the save's fill, FIRE's start and the craft). The mockup, docs/mockups/kiln_wheel_v1.html, is done with.
- **The screen:** row 0 NeoN+1 (the menu) and `[LEAVE >]` (once the part's made, or always in TH3 K1LN); the message
  line on row 2; the machine rows 4-22 (the wheel's base row 17, two lasers a side); the recipe row 24 (`NPU`, each
  letter's chip and count, gold once they're all in, `[RECIPE]`); the bench keyboard from row 26, its SPECIAL row the
  recipe's DIVINE keys, ringed while a spot you can see wants them.
- **Playing it:** a letter (its DIVINE key, a plain key, or the real keyboard) flies off its key to the spot most
  facing you that wants it (one the screen shows first); it lands, a laser welds it in with sparks, its patch lights,
  and the clay thud climbs. Nothing facing you wants it: "spin it", a shake, nothing spent. Drag to spin (a flick
  whirls it and it settles), or ← →. Letters never overlap: the nearest are drawn first, and one that would cover a
  nearer one shrinks to 1x1 or waits round the back. All lit, ENTER (FIRE) fires it.
- **The save:** `save.kiln` keeps a count a letter and `at`, the spots they're in. A save from the plain KILN (counts
  only) fills spots to match.
- **FIRE:** the base fills with melt (the library's MELT), the wheel spins faster, heats and sinks; what's in the melt
  is drawn dark on it; the part rises and cools, with the SOFT GLOW under it; EMBERS a level up. Then the craft
  (npuCraft; HELLO WORLD's CUTSCENE 4).
- **THE TAKE screen:** the pool fades; under the part its name and three lines about it (made, or charged); the big
  TAKE box (ENTER too) puts it away and empties the wheel; `[ BUILD G0D.exe ]` on the recipe row once the NPU's in
  your deck.
- **Recipes:** one line each in data/kiln.js (only the NPU). A recipe may ask for any letter: DIVINE ones come from
  your DIVINE letters, others from your comps. `[RECIPE]` opens a box over the machine (an overlay:
  up / down and Enter pick, Esc or a tap off it closes it); you can't switch with letters in the wheel.

## Later recipes (Greg, 2026-12-10, a brainstorm, not for now)
- A next-level CPU, exotic or DIVINE.
- Turning regular comps into DIVINE ones.
- Crafting a whole level: you type in characters like a seed, and THE KILN makes that seed and drops an extra layer
  of stuff onto it.
