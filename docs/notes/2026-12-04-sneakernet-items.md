# SNEAKERNET in the rest of the game: mods, chips, gear (2026-12-04)

Greg asked to prep the SNEAKERNET mods and chips we've talked about. This collects them in one place, with Claude's
proposals for the open parts. **Built 2026-12-04 (v16.64),** as below; check: tools/checks/tests/snk_items.js.

Where each goes was decided on 2026-11-29 (docs/DECK.md, "The deck section ... dropped for now"): BACKDOOR is a mod,
the CRASH chip is a CRASH chip, NO PROXY is a HEAT or BIOS chip.

**All of these stay hidden until SNEAKERNET is open** (`save.snkOpen`, after SYSOP's board job). None of them drop,
sell or show in the codex or the bench's BOOK before then. Code: a `snk: true` field on the item or chip, checked
where drops are picked (the way crew gear is: engine/hackers.js `gearAllowed`, the `crew` field).

## Decided so far (Greg, 2026-12-04)
- **The exotic is SKELETON KEY,** not BACKDOOR: there's a back door in the game already (THE BACK DOOR, DIALUP's way
  in). Claude takes it as version b, the hidden door in every corp, unless Greg says otherwise.
- **The CRASH chip: get out and the corp is beaten.**
- **The sneak gear:** not TRAPDOOR, WAR DIALER or ATDT (ATDT fits, but few people know it). Greg's ideas: PORT, OPEN
  PORT, CROWBAR, INJECT. Claude's take: **CROWBAR.** It pairs with SKELETON KEY: the key finds the hidden door, the
  crowbar makes your own. Names in the game are mostly net words (PING, PURGE), but the SHOE and the SOCK are
  physical too.
- **NO PROXY is in, with a better name.** Greg's ideas: HARDLINE, WETWIRE, BANDIT. Claude's take: **HARDLINE**, a
  direct line with nothing in between, so a trace finds you. BANDIT is a word in the player handle generator
  (data/personas.js NAME_B), so some handles have it; WETWIRE reads as a body mod. Greg: go with HARDLINE and CROWBAR.

## How a sneak into a corp works now (for reference)
- About 1 corp in 4 has `[ SNEAK ]` (engine/snk_nodes.js). Floors by the corp's level: 2, 2, 3, 3, 4.
- Payload out: the corp counts as beaten (its reward screen), plus CR and bonus REP.
- Out empty: the CR, then you play the corp as it is.
- Caught: you play the corp with +1 ICE a layer. Never a run end: it's a sock puppet, not you.

## 1. BACKDOOR (exotic mod)
Two versions came up:
- **a. Sneak any corp.** While you hold it, every corp has `[ SNEAK ]`. Simple, and strong.
- **b. A back door inside every corp** (Greg's later idea). One layer of every corp hides a BACKDOOR node, the way a
  LOOT node sits in a layer. Find and tap it: you sneak from that layer down to the boss. The floors are the layers
  left: found on layer 2 of a 5-layer corp, it's 3 floors (layers 3, 4 and 5). The payload out beats the corp.
  Caught: back in the corp at the layer you left, +1 ICE on each layer left.

**Claude's take: b.** It's the one we wrote down (DECK.md: "a sneak node on one layer of every corp"), it gives you
something to look for inside every corp, and it leaves `[ SNEAK ]` on the map special. Open bits:
- The node's look: a glyph of its own (a `▼`, as the map's SNEAK mark), or it looks like ICE until TRACER or a
  scan shows it.
- Which layer: random, never the boss layer. Never the last layer before the boss either, so it saves at least 2.
- Tapping it is free (it isn't ICE). It isn't the real node, so it doesn't clear the layer.

## 2. The CRASH chip (CRASH socket)
Greg: die in a corp and you're dropped into its SNEAKERNET for one last chance. Get all the way out to survive.
Proposal, working name **SAFE MODE** (also: LAST CALL, DEAD DROP, FAILSAFE):
- You hit 0 INT in a corp: instead of the run ending, you're in that corp's building, on its top floor.
- Only your own door counts as out. The FIRE EXIT, the chute and THE ROOF are locked, or gone, on this sneak.
- No payload to take: you're just getting out.
- Out: back in the run with full INT, the corp counts as beaten (or: back at the start of that corp? Greg's call).
- Caught: the run ends, as the death would have.
- Once a sector (Greg). The stick could show its charge.
- HARDCORE turns it off with the other CRASH chips.
- With CHECKPOINT or the 1UP also slotted: only one chip fits CRASH, so there's no clash.

## 3. The sneak gear (a mini BACKDOOR)
Greg: a gear that lets you sneak from the layer you're on, without finding the node. Use it in a corp: you sneak
from there down to the boss, the same as BACKDOOR (b). One use.
- Names from the old tech (docs/archive/SNEAKERNET_2026-12-05.md "The old tech"): **TRAPDOOR**, **DIAL-IN**, **WAR DIALER**, **ATDT**
  (the modem's dial command: "ATtention, Dial, Tone").
- Rarity: epic, to sit under the exotic. Found in caches and markets once SNEAKERNET is open.

## 4. Other ideas we had (from docs/SNEAKERNET.md and docs/DECK.md)
- **NO PROXY** (a HEAT or BIOS chip): you go in without a stand-in. Sneaks pay much more, but caught is a real
  death.
- **+++ATH0** (SNEAKERNET gear): the old modem hang-up string. A patrol drops offline for a few turns, like DARTS.
- **\*70** (a kit item or a chip): turns off CALL WAITING, a hazard that would drop your line. (The hazard isn't
  built.)
- **SOMEONE PICKED UP** (a hazard): noise on the line, and a patrol comes to look.
- Bigger ways in, not items (docs/archive/SNEAKERNET_2026-12-05.md "Slotting it into a run"; BACKLOG has them): THE BACK DOOR (a rest stop with a sneak, like THE
  PIER), THE INSIDE JOB (a sneak before a sector boss softens the fight), THE GETAWAY (a vault floor after a boss),
  THE THIEF'S STASH (THE FENCE's back room), a JOB on a sector card, crew heists, a daily heist with a leaderboard.

## What REP buys for SNEAKERNET
- THE DRUM: its skills, augments and terminal packs (all REP).
- Nothing on THE BOARD yet. The ADMIN / DEV tier (BACKLOG) is still open.

## As built (v16.64)
- **SKELETON KEY** (exotic mod, slot `door`): on one layer of every plain corp (not a sector boss, not SIMON-style
  pattern or door corps), any layer but the boss's, one ICE is a door `[▼]` in the REP color. A tap sneaks you in from
  there: a floor for each layer left, the boss's too (2 to 4). Payload out: the corp beaten (as a map SNEAK: no boss
  mod), CR and bonus REP. Out empty: back on that layer, the door gone. Caught: back on it, +1 ICE on every layer left.
  ICE lockers (PURGE, SNIFFER...) pass the door over (engine/run.js lockTile).
- **CROWBAR** (epic gear): the same, from the layer you're on. Not on a boss layer or a sector boss.
- **SAFE MODE** (CRASH chip SM0, epic, power 2): die in a plain corp, once a sector: you come to on the building's bottom
  floor (floors by the corp's level), no payload anywhere, and only your own door on F1 opens (the FIRE EXIT and THE
  ROOF say no). Out: the corp beaten, full INT. Caught, or LEAVE: the run ends. It's tried after CONTINUE and the 1UP.
- **HARDLINE** (HEAT chip HL1, epic, power 0): every corp sneak (map, SKELETON KEY, CROWBAR) pays x2 CR and REP;
  caught ends the run (no CRASH chip catches it). Not THE BBS, not SAFE MODE.
- **Hidden till SNEAKERNET is open:** `snk` on the entries; engine/mods.js snkShown (drops, markets, the codex),
  engine/deck.js deckHidden (chip drops, the codex, THE SHELL's give). Not on the bench for now (its list is made once).
- **Where SNEAKERNET never goes** (Greg: "disable it on some corps, like the maze in heaven"): G0D's own corps (the
  MAZE, CERBERUS, G0D; HAD3S's MYCONET), sector bosses, THE BBS's corp, the quest seeds (H3AV3N, HAD3S), anywhere in heaven
  however you got there (so SAFE MODE can't get you past G0D), the training run, multiplayer. One rule for every way in: engine/snk_nodes.js snkCorpOk, snkRunOk. Inside a corp, also not SIMON
  (pattern) or MONTY (doors), where a tap means something else.
- Dev: the dev menu's `[sneak: all]` / THE SHELL's `snk.all`, and THE SHELL's give for the mod, gear and chips.

## Round 2 (Greg, 2026-12-04; v16.65)
- **SKELETON KEY's door is a node of its own, not ICE** (Greg: ICE EATER and the key cancel each other out). It still
  takes one ICE's place on the grid, but nothing counts it as ICE: not the candidates, not the rivals, not the lockers,
  and ICE EATER clears the layer without it. So it's always optional. Only on a layer of 3+ nodes, with at least one
  ICE left beside it. Dropped: a separate button for it, and a node added to the grid (more work, same result).
- **THIEF:** a tap on the door isn't an ICE hit, so it takes nothing. A win from inside carries what it stole (and
  BRUTE FORCE's count) on to the end, so the mods go to THE FENCE as ever. Rivals there don't count as beaten (Greg:
  fine).
- **SAFE MODE with ZOMBIE:** out with half the rot. **With BLOOD MONEY:** out with credits for 5 hits (more each sector),
  or what you had if that's more.
- **A sneak win's rewards:** the corp's full reward screen, the same as a breach, plus the CR carried out and the
  bonus REP. Loot nodes on the layers you skip are missed (Greg: fine). A sneak-won corp counts as beaten everywhere
  (Greg: fine).
- **Idea, for later (Greg):** a chip that gives extra loot items on the reward screen after a sneak win.

## Round 3: the floor looks like the layer you left (Greg, 2026-12-04; v16.66)
- **3 in 4,** a sneak from inside a corp gets THE LAYER built from the game's layer you were on: a room on each of its
  nodes' cells (a smaller layer centered in the 4 x 4), open floor where it had none.
  - SKELETON KEY and CROWBAR: it's F1. Your door is on the floor of the room you came in by (SKELETON KEY: the node you
    tapped; CROWBAR: one of the others). The layer's real node has the stairs down: you're through to the next layer.
  - SAFE MODE: it's the bottom floor, where you come to; the real node is the vault.
  - Otherwise floors come out as they always did, and THE LAYER is still a vault floor now and then.
- **The ICE you broke on the layer is broken in there:** most of its walls down, some to rubble (THE TRASH's junk),
  dark, no guard, no CAM, no station. Stairs aren't in broken rooms (the real node is never broken).
- Not done: holes in the floor (SNEAKERNET has none yet); corrupted loot (not a thing in SNEAKERNET: Greg, maybe not).
- Code: sneakernet/gen.js floorLayer's L, sneakernet.js newRun (LAYER_FROM), engine/snk_nodes.js snkLayerOf.
