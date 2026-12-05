# SNEAKERNET's floors: how they're made

How `dist/sneakernet/gen.js` builds a floor, and the look (`look.js`). Checked against the code 2026-12-05 (v16.74).
The mode itself: [SNEAKERNET.md](SNEAKERNET.md). The history (how each piece came in, batch by batch, with its
numbers over N floors at the time): [archive/SNEAKERNET_2026-12-05.md](archive/SNEAKERNET_2026-12-05.md). Open work:
[BACKLOG.md](BACKLOG.md).

## The rule: procedural, with checks
(Claude's take, 2026-11-23, and how it's built.)
- A seed only means something to the generator that made it: change the generator and every seed makes a different
  floor. So the game stays procedural, and hand-made layouts are only for set floors (THE RING, the training, THE
  BBS) and set rooms.
- Problems found in the floor viewer become **checks** the generator runs; a floor that fails is placed again.
  Nothing put in a room may shut part of it off (`roomJoined`). Every room is reachable.
- **New things draw from their own seeded streams** (`rngFrom(hashStr(seed + ':crowd'))` and the like), so adding a
  thing doesn't change every seed's floors. When a change does (the big rooms taking turns, 2026-11-25), say so.
- Never `sort(() => r() - 0.5)`: engines call the comparator differently, so Chrome and Node built different floors
  from one seed. Use `shuffled` (one draw an item).
- The generator has no game state. It sees the run only through `host.state` (a CAM's sweep, inRect). That keeps it
  usable with no game running: the neon editor's SNEAKERNET FLOORS tab and `snk_check.js` in Node build floors with it.

## A run's floors
- The board: 36 x 23 (`MW`, `MH`), rows 8-30 of the screen; the tray rows below hold the controls.
- **F1:** from the generator 3 runs in 4: your door `⌂` where its stairs up would be, the stairs to THE ROOF in
  another room, a fire exit in an outside wall. THE RING the 4th (`RING_CHANCE`). **Decided (Greg, 2026-11-25):** F1
  shouldn't always be the same.
- **The middle floors:** the generator, a building each.
- **The last floor** (the vault floor) has the payload in THE VAULT. 1 in 5 of them is THE LAYER (`LAYER_CHANCE`).
  From inside a corp (SKELETON KEY, CROWBAR) the first floor is the layer you left, 3 times in 4.
- **A second payload** 1 run in 3 (`PAY2_CHANCE`), on F2 in a dead end, when F2 isn't the last.
- **THE ROOF** sits above F1. **THE TRASH** is a room on the floor below a chute.
- A corp's sneak has 2 to 4 floors by its level; set runs have their own (`SET_RUNS`: TRAINING, BBS).

## Laying a floor out
- **Rooms by BSP:** the floor cut in two, each half again, a room in each piece; halls join neighbours. Halls avoid
  running side by side; where they meet there's a junction mark. Halls leading nowhere are pruned.
- **Order** (Greg, 2026-11-23): offices want some structure, but not every floor. Each floor draws one (`ORDER`):
  orderly, mixed or messy, by the building's shares. Order is the chance that rooms side by side line up, that rows of
  cuts line up, and that two neighbours' doors face each other across a straight hall.
- **Shapes** (`SHAPES`, among the ones that fit the room): box 24%, L 24%, split 18%, cut corners 12%, cross 10%, ring
  6%, gallery 6%. A room is a set of floor cells with walls drawn round whatever shape they make. Big halls (two BSP
  pieces kept as one) get pillar rows more often.
- **Roles** by where a room sits: start (stairs up), goal (stairs down or the payload), hub (3+ doors), side (1 door),
  way. CAMs go in the goal, the hubs and rooms on the way through, in an inside corner, aimed at a door or the payload;
  never in the start room or sweeping the arrival stairs. Patrols walk between the goal and the hubs. The floor is
  placed again (up to 12 goes) till the shortest way through crosses a CAM's sweep or a patrol's walk.
- **THE VAULT:** the last floor's goal. One way in (its other doors walled up, if every room stays reachable), the
  payload at the back, a CAM on it. Half the vault floors (`VAULT_DUCT`), a duct runs into it, never from the start
  room or one near it.
- **Closets and nooks:** a closet is a tiny room (1 x 2 to 2 x 2 inside), one door, off a room or a hall; a nook is
  the same, open, off a hall. A closet may hold the chute, a duct's vent, a station, or a lock.
- **Ducts:** a layer under the floor, each one line with two vents in different rooms; where two cross you can
  switch. Once you've seen a vent, its duct shows as a faint tint.
- **Light:** typed rooms by their type (`LIT_TYPES`: the server farm, the vault, a lab, the cubicles, a factory, a
  warehouse, an atrium, the break room, the CEO's office; a restroom half the time); plain rooms by the building's
  `lit` odds; the room you come in by always. Halls and closets are dark.
- **Things in rooms:** plants `Y` in corners, a statue `&` in some hubs, crowds of STAFF (`CROWD_ODDS`, more in a
  CASINO, ARCADE, KITCHEN, ATRIUM or BREAK ROOM), pressure tiles on the halls of the way through, a CAPTCHA DOOR
  (a CEO's office with one door, else a side room; its sticky note in another room), locked closet doors (never the
  way through), cardboard boxes against a wall off the patrols' rounds, a HONEYPOT now and then, a GUARD.
- **Stations** (`placeStations`): every floor has a terminal; tech buildings more (a data center 2 to 3), industrial
  ones more caches. A SKILL BOOK on about 1 floor in 2 (`CHIP_CHANCE`). A JUNCTION BOX in some room's wall on 4 floors
  in 10 (`JBOX_CHANCE`). In a closet of 2+ cells if there is one, else against a room's wall; never by a door.

## Buildings
The seed lays a floor out; the building sets the odds of what's in it, how big its rooms run, and how orderly it is
(`BUILDINGS`). **Decided (Greg, 2026-11-23):** in the game the corp picks it, so a corp's floors feel like that corp.

| Building | Share | What it leans to |
|---|---|---|
| OFFICE | 22% | cubicles, an atrium, restrooms, plants, a lobby statue; tidy; lit 60% |
| INDUSTRIAL | 25% | big halls, factories, a warehouse belt; more caches; messy; lit 35% |
| DATA CENTER | 22% | server farms (two, sometimes three), racks spilling into plain rooms; tidy; more terminals |
| LAB | 15% | labs (two on most), MEDIX's |
| DATA MINE | 10% | small rooms, lots of halls and ducts, nearly all dark, loot everywhere |
| THE MAZE | 6% | big rooms turned into mazes, teleporters; the weirder corps |
| THE SORTING HUB | 1 in 5 industrial floors | belts in and out of a middle room |
| THE LAYER | (vault floors only) | a game layer, to the cell |

## Room types
**Decided (Greg, 2026-11-25):** more random rooms the corps can share, not more set pieces. Each type has its odds by
building (`ROOM_ODDS`). The big ones (`BIG_ROOMS`) take turns with the old big rooms; a room a type names but can't
fit anything in stays plain.
- **THE SERVER FARM:** rows of racks `▒` (nothing sees or walks through), an aisle round the edge.
- **THE CUBICLES:** L-shaped desks `▄`, low cover, 4 x 3 a cubicle. **THE LAB:** islands of benches `=`, low cover.
- **THE FACTORY:** a tank `░` in the middle (two in a wide one). **THE RESTROOM:** stalls along one wall.
- **THE ATRIUM:** plant beds `"` in the corners (step in: full cover), a statue in the middle.
- **THE WAREHOUSE:** a belt (`>` `<` `v` `^`) from the warehouse to another room, through a wall (a hatch) or the gap
  between two rooms; never across a hall or a door, never into the vault or a closet. Crates on it (a lowercase
  letter on the crate color: what's in them, meaning for later) are moving cover. THE PRESS `X` at its end.
- **THE BREAK ROOM:** VENDING and COFFEE set in its walls, a table. **THE CEO'S OFFICE:** a desk, a plant, a rich
  cache, a CAM on the far wall.
- **THE TRASH:** junk `%` to hide behind (low cover), a cache of mostly junk; the chute's landing.
- **THE STACKS** (pallet spines `■`, lots of little hiding spots), **THE ARCHIVE** (shelves `▬`; shop aisles too),
  **THE PIPEWORKS** (pipes `≈`: walk under, full cover), **THE FISHBOWL** (a glass `¦` box: no way through, nothing
  hidden), **THE KITCHEN** (counter islands, low cover), **THE CAGE** (a chain-link pen, one way in),
  **THE ELECTRICAL ROOM** (a JUNCTION BOX, pipes), **TELEPORTERS** (a pad in each of two rooms), **THE CLEAN ROOM**
  (glass partitions: a see-through maze), **THE MAILROOM** (pigeonholes).
- **THE BARRACKS** (beds `▭`, hide in one), **THE AUTO SHOP / ENGINEERING BAY** (big blocks, tool benches),
  **THE CASINO / ARCADE** (rows of slot machines `7`), **THE BANK VAULT** (a dead end with 3 or 4 rich caches, its
  door a CAPTCHA or a lock), **THE MAZE** (maze walls in a big room, more than one way through, an edge corridor;
  **decided, Greg 2026-11-26:** not one way through, and ducts still run under it).
- **Set rooms** (`SET_ROOMS`): always the same shape and things, dropped into a plain room big enough:
  THE BOARDROOM, THE SERVER CORE (a ring of racks round a cache, one gap), THE ORACLE.
- **SCANNERS in rooms** (`SCAN_ODDS`): only a big room with 3+ cells of cover to time it by, never the start, the
  vault or a closet. A wall SCANNER slides along the longest run of plain wall; a 12 x 8 room gets a second on
  another wall 1 time in 3 (`WSCAN_TWO`), the two sliding opposite ways. A spinning one, one a floor at most.

## Set floors
- **THE RING** (`floorRing(seed)`): a core in a ring in a ring. The three rings stay; the rest comes from the seed
  (Greg, 2026-11-26): the way in on any side, each ring's doors on other sides than the ring outside it, so you
  always walk round; the fire exit, the roof stairs far round the outer ring, the stairs down in the core; a patrol
  on the middle ring (3 in 4) or the outer; 1 or 2 CAMs; the core's SCANNER spinning (4 in 5) or a wall one; pillars,
  plants, a terminal, caches, ducts, a box, a belt now and then, each only where every cell stays reachable.
- **THE LAYER:** laid out as a game layer, to the cell (Greg, 2026-11-24: match the layers). 4 x 4 tiles, 7 x 5 each,
  gaps of 2 across and 1 down (`LAYER_TILE`: the game's TILE_W, TILE_H, GAP_X, GAP_Y), 34 x 23. 8 to 12 nodes on
  cells drawn at random (the game: 12 at most, CONFIG.maxNodes); a node's border is its walls. The payload's node is
  the farthest from the stairs. Empty cells get set pieces: OFFICE (plants, a pair of cubicles, pillars, benches,
  bare) or INDUSTRIAL (about 1 in 3: a 7 x 5 block of machinery).
- **THE ROOF** (`floorRoof(seed)`): the board less 0 to 2 corner notches; a parapet `▓` with 2 to 4 gaps of open edge
  `▁` (step off: you fall; units never go there). Its kind: PLANT (AC units, a cooling tower, the tank), GARDEN
  (planters to hide in, benches, statues), SOLAR (rows of panels `≡`, low cover), MIXED. The stairwell hut near a
  corner, the hoverpad `H` well away from it, 1 or 2 sheds (a cache, a terminal or a re-up inside). Watchers: on a
  full roof 2 drones and 3 searchlights (CAMs on the parapet); notched, 1 and 2. Lit (open sky).
- **THE SORTING HUB** (Greg, 2026-11-26): the big room nearest the middle is the hub; 3 to 5 belts, in and out by
  turns, each meeting the hub on the side facing its room. Its belts may cross a hall (one cell, never beside a door);
  a plain WAREHOUSE's never does. The rooms they reach are warehouses.
- **The training and THE BBS** (`setFloor`, by hand): EPISODE 1's two floors (`floorEp1a`, `floorEp1b`), THE BBS's
  THE MALL (OFFICEVERSE's welcome screen as a dead mall) and the back office. They add signs `¶` (a rule set in a wall:
  tap to read), AFK avatars, a dumb GUARD (it never looks about), SYSOP. Their story: docs/NEW_USER.md.

## The look
- **Decided (Greg, 2026-11-23):** plain characters for things where we can (`Y`, `&`, like `P` and `S`). Tools you
  put down are lowercase (FLEA `f`, BUG `b`, SNARE `s`). Greg likes `§`: SYSOP has it.
- The [?] legend (`LEGEND` in sneakernet.js) is the list of every mark and its color; the tiles' info lines are
  `INFO`. Change a glyph in look.js and the legend together.
- A floor's name and the end screen's heading decrypt in (`FX.decrypt`).

## The viewers
- **SNEAKERNET's DEV panel** (in a run): the floor viewer, a dozen floors at once, a building forced, labels, ROOMS
  and SHAPES (one room type, as many copies as fit, filled by the floors' own code: `roomSheet`, `VIEW_ROOMS`), the
  SET PIECES (THE RING, THE LAYER, THE MAZE building), PLAY IT.
- **The neon editor's SNEAKERNET FLOORS tab** (`tools/editor/sneakernet.js`): the same picks (`VIEW_PICKS`,
  `viewFloor`), drawn with no game running, any palette; PLAY IT opens the seed in the game
  (engine/editor.js `TEST.snk`). `tools/checks/editor_check.js` opens it headless.
- **Decided (Greg, 2026-11-26):** the generator runs on its own, and the viewer's drawing doesn't lean on the run's
  screen, so these tools keep working.

## Dropped
- Chairs (Greg, 2026-11-23): clutter you can walk through, nothing to play with.
- TRIPWIRE (Greg, 2026-11-25): a hidden pressure tile, or a row of them.
- Windows (Greg, 2026-11-24): fiddly rules for little play.
- Walled tunnels for belts between rooms (Greg, 2026-11-24): belts go through a hatch or an open gap.
