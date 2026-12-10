# THE KILN

THE KILN is where you craft special things. It's a fancy WORKBENCH, out on its own node. Today it crafts one thing,
the NPU, from 9 G, 9 0 and 9 D (the DIVINE letters). Later it may craft more. This doc is the place itself: its
screen, its game and its recipes. HELLO WORLD's story around it (the NPU, the binding, the fight) is in
docs/QUESTS.md "HELLO WORLD, the outline". Open work is in docs/BACKLOG.md.

## Where it is
- **TH3 W4LL** (the cult's seed, HELLO WORLD): THE KILN is the sector's middle node, before ASHLAR's. During the quest
  you can't leave it until you've crafted the NPU.
- **TH3 K1LN** (the solo seed, opened when HELLO WORLD is done): just THE KILN, at the sector's top. Leaving it jacks
  you out.
- Both use the same screen, for now. The code is engine/wall.js (the plain version: three 3x3 letters you fill with
  your G, 0 and D, then FIRE IT).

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

## Later recipes (Greg, 2026-12-10, a brainstorm, not for now)
- A next-level CPU, exotic or DIVINE.
- Turning regular comps into DIVINE ones.
- Crafting a whole level: you type in characters like a seed, and THE KILN makes that seed and drops an extra layer
  of stuff onto it.
