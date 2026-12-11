# SNEAKERNET: the heist mode

How SNEAKERNET works now, and Greg's decisions on it. Checked against the code 2026-12-05 (v16.74).
- How floors are made (buildings, rooms, set floors, the generator): [SNEAKERNET_FLOORS.md](SNEAKERNET_FLOORS.md).
- Every passive and tool, with Greg's notes: [SNEAKERNET_KIT.md](SNEAKERNET_KIT.md).
- The way in, DIALUP's quest NEW USER: [NEW_USER.md](NEW_USER.md). The items that open it from inside a corp:
  [notes/2026-12-04-sneakernet-items.md](notes/2026-12-04-sneakernet-items.md).
- Open work and unbuilt ideas: [BACKLOG.md](BACKLOG.md) only.
- The whole history (the brainstorm, the demo, batches A to M, the merge, the rejected takes):
  [archive/SNEAKERNET_2026-12-05.md](archive/SNEAKERNET_2026-12-05.md). Code comments that cite a batch ("batch D") or
  an old section ("More rooms") mean that file.

## What it is
A turn-based stealth heist inside a corp. You walk its building floor by floor, in ASCII, as a roguelike: fog of war,
CAMs, patrols, ducts, terminals. Get to the payload (`$`) on the bottom floor, then get out. Nothing moves till you
do. Sneaking is the game; takedowns and loud tools are the way out of a jam, not a fight system.

**Names (current):**
- **SNEAKERNET** (Greg, 2026-11-25; was INFILTR8). A sneakernet is moving data by carrying it by hand. The map's
  button reads **SNEAK**, beside BREACH.
- **SKELETON KEY** is the exotic mod (was BACKDOOR). **REMOTE** is the passive (was BACKDOOR). **DEVELOPER** is
  THE BOARD's post (was BACKDOOR; its save key stays `backdoor`). **HARDLINE** is the chip (was NO PROXY).
- The code's names: `SNK_ITEMS`, `SNK_CHIPS`, `SNK_FEATS`; the passives NP*/NQ* and the kits NK* (N for sneakerNet:
  SP, SK and SN are taken in data/chips.js).

## The fiction
**Decided (Greg, 2026-11-24 and 25):**
- **OFFICEVERSE is SYSOP's world.** In 1994 SYSOP made his board a place you walk round, then sold it to the corps
  in the 90s boom as a "virtual office". Every corp built its intranet in it. The boom ended, nobody shut the port,
  and it's still running, wired to the real systems. That's why his lore line ("thinks the whole net is his board")
  is true. A dead mall online: half-loaded textures, closed wings, AFK avatars standing where staff left in 1999.
- **SNEAKERNET is the door:** SYSOP's 1994 door game, and DIALUP's old client for OFFICEVERSE. Unregistered, it
  only connects to SYSOP's demo world (EPISODE 1, the training). Registered, it connects to any corp running the
  engine. Paying SYSOP the forty dollars (THE BBS, by sneaking the registration in) is what unlocks the mode.
- **Old tech is how you get in.** The server is so old it only updates when a client sends something: a step is a
  packet, so nothing moves till you do. The fog is the world not loaded yet.
- **What goes in isn't you:** a sock puppet, a NEW USER account that doesn't exist, dialed in through a proxy. Its
  INT isn't your INT, so getting caught never ends your run. Caught, the account is **BANNED** (SYSOP's own word;
  `NO CARRIER` is DIALUP's sign-off line in data/hackers.js, so it isn't the fail screen). That's also why a corp
  you got caught in has more ICE: they found the account and locked the front door.
- **HARDLINE** (a chip) is going in without the proxy: much more pay, and caught is a real death.

## Ways in
Every way in waits for `save.snkOpen`, set when THE BBS is done (engine/forty.js).
1. **NEW USER** (DIALUP's crew quest; docs/NEW_USER.md): EPISODE 1, the training (must be won, no skip), then THE
   BBS, the first real sneak. The training can be played again any time from THE BOARD > QUESTS.
2. **The ▼ on the map:** about 1 corp in 4 (`SNK_NODE.odds`, by the seed), never a sector boss. Its card has
   `[ BREACH ]` and `[ SNEAK ]` side by side. **Decided (Greg, 2026-11-28):** a mark on the corp, not a node of its
   own. Floors by the corp's level: LV1-2 two, LV3-4 three, LV5 four (`SNK_NODE.floors`).
3. **From inside a corp:** SKELETON KEY (an exotic mod: one layer of every corp has a door `[▼]`) and CROWBAR (gear:
   from the layer you're on). SNEAKERNET from there down, a floor for each layer left, boss included (2 to 4). 3 times
   in 4 the first floor is built from the layer you left (`LAYER_FROM`): its nodes' cells, the real one, the ICE you
   already broke.
4. **SAFE MODE** (a CRASH chip): die in a corp (not a sector boss), once a sector, and you wake up on its bottom floor,
   no payload, only your own door out. Out: the corp beaten, full INT. Caught or LEAVE: dead, as you were.

**Never** (engine/snk_nodes.js `snkCorpOk`, `snkRunOk`; Greg, 2026-12-04): G0D's corps (the MAZE, CERBERUS, G0D),
HAD3S's MYCONET, anywhere in heaven, THE BBS's corp, the quest seeds, the training run, multiplayer. Not on a boss
layer from inside, and not SIMON's or MONTY's corps (a tap means something else there).

**Dropped (Greg, 2026-12-04):** a briefing for a first sneak without the training, because every way in comes after
the training. The items that let you in stay hidden till SNEAKERNET is open.

## How it turns out
| Result | A sneak from the map | From inside (SKELETON KEY, CROWBAR) |
|---|---|---|
| Payload out | the corp beaten (its reward screen), the CR, loot, bonus REP | the same |
| Out without it | the CR, then the corp as it is | back on the layer you left |
| Caught (traced, banned, fell) | nothing out; the corp with +1 ICE a layer | back on the layer, +1 ICE on every layer left |
| LEAVE partway (the menu) | "dropped": you breach the corp, what you carried is lost | the same |

- **Bonus REP** for the payload out (`SNK_NODE.rep`): 16 out your own door or THE ROOF, 8 any other way, plus 8 if
  never seen, or 4 if seen once or twice. It goes into the run's REP, cashed out at an UPLINK as ever. **Doubled
  (Greg, 2026-12-04):** a sneak takes much longer than its layers, so REP, CR (the loot you carry out, x2) and loot
  (2 items, leaning rare) are on top of the corp's reward screen and its boss loot.
- **HARDLINE:** a sneak's CR and REP x2; caught is a real death (no CRASH chip, no CONTINUE).
- **One try a corp a run.** Closing the game mid-sneak (`run.pending = { kind: 'snk' }`) resumes into the corp as it
  is, as out empty handed, so a closed game can't undo a sneak going badly. THE BBS the same.
- **Decided (Greg, 2026-11-24):** failing doesn't end your run. **Decided (Greg, 2026-11-23):** getting out is
  getting out: no way out costs you anything (the ROOF and your door just pay more REP).

## How a run plays
**Turns and INT.** One step, one action or one WAIT is a turn. You go in with 4 INT (`MAX_INT`; TOUGH: 5). INT goes
only to contact: a patrol catching you (-1), a HEAVY (-2), a HONEYPOT's bite (-2), a SCANNER's beam (-1). Being seen
costs nothing by itself: it fills the ALERT meter. INT 0 is caught.

**No clock on the way in.** TIMED is a dev aid (T, or the dev panel, on a run with no job): each floor gets 3 times
its quickest route, then -1 INT every 3 turns.

**Sight.**
- Rooms are lit or dark; halls and closets are dark. In the light, all see far. In the dark, CAMs and patrols see 5
  and you see 7: the dark's on the sneaker's side. A lit room you can see has a faint warm wash.
- Doors start closed, and a closed door blocks sight. Step into one to open it (that's your turn); CLOSE DOOR from
  beside it. Patrols open doors on their rounds and leave them open (`/`): someone's been through.
- A CAM needs 2 turns on you for a good look (LOOP: 3). A patrol sees a 50 degree cone, 10 cells, the way it last
  stepped. Angles are measured on screen (cells are twice as tall), so cones look right.
- Cover: **full** (a plant, plant beds, a bed, pipes, a box, a crowd of STAFF: hidden unless something's right next to
  you) and **half** (desks, benches, counters: it hides you only from a watcher on its far side, and you see over
  it). Stepping into cover says so on the message line ("a plant: full cover.").

**The ALERT meter** (Greg, 2026-11-24): `ALERT ■■□`, one meter for the run.
- +1 when a CAM gets a good look, or a patrol first spots you (it still chases), or a PRESSURE TILE, a CAPTCHA guess
  gone wrong, the COFFEE, calling the hover.
- -1 after 30 turns nobody sees you. A takedown by hand clears it; so does the terminal's ALARM OFF.
- **Full (3; COOL HEAD: 5): the alarm trips.** The patrols head for where you were seen, and a backup clock starts:
  long enough to get out from where you are and half again, never under 20 turns (`tripTurns`). Run out, and a
  backup patrol comes in by the stairs and walks out to that spot (2 a floor at most). The meter empties.

**The payload and the ALARM.** Taking the payload starts the way-out ALARM: 1.5 times the quickest way out, plus 10
(QUICK: 50% longer; DECOY LOOT: 8 more turns). Patrols stop resting (a step every turn). **Decided (Greg,
2026-11-25):** when it runs out, nothing hurts you: SECURITY comes, a unit every 10 turns, 6 a floor at most, in by
the floor's way in (F1 your door, below that the stairs) and out to where the payload was. The waves go PATROL, HEAVY,
WATCHDOG, then any. ALARM DELAY (a terminal) holds the next one off 20 turns. **Decided (Greg, 2026-11-27):** good
enough; fully levelled it's easy to get out, and that's fine: careless, you can still die. 1 run in 3 has a second
payload on F2; taking either starts the ALARM.

**Units.**
- **PATROL** `P`: walks a round, stepping every other turn (`PAT_PACE`) so you can catch one up from behind; it looks
  every turn. A `?` over it the turn before it turns round. Chasing you, or with the ALARM up, every turn.
- **GUARD** `G`: stands its post off the way through, looking about (ahead, left, ahead, right). Seeing you, it gives
  chase, then goes back. One per generated floor.
- **HEAVY** `H` (SECURITY): can't be knocked out; catching you costs 2 INT. It heads for the vault or the last noise,
  so it's easy to get round.
- **WATCHDOG** `W` (SECURITY): 2 steps a turn, follows your trail, and any noise near sends it off to sniff. It can
  be taken down. It chases a FLEA within 5 (FLEAs are dog bait).
- **DRONE** `D`: loops THE ROOF.
- **HONEYPOT** `M`: about 1 floor in 7, a LOOT CACHE is a mimic. Open it (or GRAB it from afar) and it wakes (a jump
  scare: data/fx.js `honeypot`), raises the ALERT, and comes for you anywhere on the floor, a step every other turn.
  Its bite: -2 INT. Takedowns, DARTS and BLINDER work on it.
- **SYSOP** `§` in red (THE BBS only): seeing or touching you is BANNED at once. He can't be taken down.
- **STAFF** `☺` wander at random: they block sight, raise nothing, and you and the patrols walk through them. Stand
  among them and you're hidden. The AFK avatars are the still kind.

**Takedowns** (decided, Greg, 2026-11-25). TAKE DOWN in ACTIONS (the button reads KO ►) beside any patrol or guard
that's up, or step into it. From behind or the side: free, out 30 turns (HANDS I: 60), and it clears your ALERT.
From the front: -1 INT, and it still goes down (HANDS II: free if it hasn't seen you). One that walks into you: -1
INT, and it's stunned 3 turns; a stunned or blind one goes down free from any side. A knocked-out one is a `z`; tap it
for its turns left. A waking patrol walks back to its round, across floors too. Every knockout is your last KO (SOCK
PUPPET) and tagged (TAGGED).

**Ways out.**
- **Your door** `⌂` on F1: a clean job if nobody saw you.
- **The fire exit** `◘`: its button reads EXIT. **Decided (Greg, 2026-11-25):** no pay cut for it.
- **THE ROOF**, up the stairs from F1: CALL HOVER on the pad `H` (+1 ALERT, and everything up there heads for the
  pad), hold out 6 turns, then BOARD. Pays as your door does. Walking off THE EDGE `▁` is a fall: caught. With a
  GRAPPLE or a ROPE at LVL 2 you go over the edge and out (`edgeTool`, `roofOut`).
- **The chute** `▾` isn't a way out: it drops you into THE TRASH on the floor below, no way back up (GRAPPLE LVL 2:
  aim at the chute's end `▴` from anywhere in THE TRASH).
- **In the training** a catch or a full ALERT puts you back where the last beat started, and the ALARM never hurts.

## Things to use
Stations are used from on or beside them (USE, or ACTIONS); a popup of choices, CLOSE spends nothing. **Decided
(Greg, 2026-11-24):** you walk over a LOOT CACHE, a RE-UP and a SKILL BOOK; the machines and anything set in a wall
stop you.
- **TERMINAL** `T`, set in a wall. Each one offers, from the seed (the same terminal, the same list): 2 of BASICS
  (free), 1 from each pack you own, and a BONUS (1 more, owned or not). ROOT: 2 picks. ROOTKIT: every command you own,
  plus the BONUS. A command only shows where it means something.

  | Pack | Commands |
  |---|---|
  | BASICS (free) | MAP (the floor and its ducts), ALARM DELAY (+20, once you have the payload), PHONE RING (a room you've seen: the nearest unit goes to answer) |
  | HACK | CAMS OFF (for good), FRIENDLY CAMS (they raise nothing and you see what they see), TILES OFF |
  | FACILITIES | LIGHTS OUT (25 turns: every room dark, the belts stop), FIRE DRILL (patrols head out, 10 turns), REVERSE BELTS, FRIENDLY BEAMS (SCANNERS burn the staff, not you) |
  | ADMIN | LOCKDOWN (every unit frozen 15 turns), RECALL (the patrol nearest you walks off the floor), ALARM OFF (before the payload) |

- **LOOT CACHE** `£`: you find what's in it (a find and its CR: 30 to 80; THE CEO'S OFFICE 95 to 160). It counts only
  if you get out. **Decided (Greg, 2026-11-24):** a cache you took from is gone.
- **RE-UP** `R`: +1 INT, or +1 of a tool you carry.
- **SKILL BOOK** `S` (was the CHIP RACK), about 1 floor in 2: 2 skills you don't have and 1 augment; take one, yours
  for the run.
- **VENDING** `V` and **COFFEE** `c` (THE BREAK ROOM, set in its walls): ROOT's (with it, free, once each machine;
  without, locked). VENDING: +1 of a tool you carry. COFFEE: +1 INT, +1 ALERT.
- **JUNCTION BOX** `J`, set in a wall: the floor's power off 25 turns, once.
- **TELEPORTER** `[*]`: USE one and you're on its pair.
- **THE ORACLE** `0`: one question a floor: WHERE IS IT? (marks the payload), SHOW ME. (everything for 2 turns), WHO
  WATCHES? (the CAMs).
- **Slot machines** `7`: a pull (nothing much, a tool, INT, a find, now and then a JACKPOT). Loud: the patrols near
  come. Open to anyone (Greg, 2026-11-26).
- **CAPTCHA DOOR** `?`: pick its glyph out of 4; the right one is on a STICKY NOTE `n` in another room (tap it in sight,
  or READ NOTE beside it). Wrong: +1 ALERT, and they shuffle. **Locked doors** (red `+`): LOCKPICK, 3 turns beside it;
  from inside a locked closet it just opens.
- **CARDBOARD BOX** `┼`: step in and stand still: full cover (BOX WALK: walk in it; seen moving, you're seen).
- **PRESSURE TILE** `¤`: seen only within 3 (or by FLARE). Step on one: +1 ALERT, and the nearest unit comes to it.
- **SCANNERS**: the spinning one `◆` (a narrow beam) and the wall one (a head sliding along a wall, its beam straight
  across). A beam burns you (-1 INT), raises nothing, goes through glass, and does nothing to units. SABOTEUR wrecks
  one from beside its head; an EMP stops it.
- **Ducts**: a vent `▫` is a hatch to a duct under the floor. Inside, nothing sees you and a step costs 2 turns
  (KNEE PADS: 1). Where two ducts cross you can switch. **Decided (Greg, 2026-11-26):** DUCT RAT drops you in from
  anywhere over one, but out is only at a vent.
- **Belts**: they carry you (and crates) a cell a turn; THE PRESS `X` at the end crushes crates and shoves you off to
  the side, unhurt (Greg, 2026-11-24). With the power off they stop, and you can walk back along one.

## Controls
- **Moving:** the STICK is the default (drawn as STICK 12: `dist/lab/stick_mockups.html`; Greg, 2026-11-24), plus
  SWIPE, TRACKPAD, ZONE PAD and CLASSIC PAD (`?ui=3` picks one); or the keyboard.
- **Taps** (decided, Greg, 2026-11-25): no tap-to-step. A tap is always that cell's info card. A double tap (350 ms)
  on nothing useful is WAIT; on yourself it's ACTIONS. On a touch screen a tap snaps to the nearest thing worth
  tapping within 1.5 rows (`TAP_SNAP`).
- **The tray**, four across: `[WAIT] [ACTIONS] [GEAR 1] [GEAR 2]`. On a touch screen ACTIONS and the gear take two
  taps (the first picks it and says what it does). Two kinds of gear at most (`GEAR_SLOTS`).
- **ACTIONS** (Greg, 2026-11-24): everything you can do right there: what you stand on, a station or door beside you,
  a PEEK, a KNOCK, a TAKE DOWN, a WRECK, the skills' actions. With one, the button is that thing (`[ PEEK ► ]`); with
  more, `[ ACTIONS 3 ]` opens a menu. Enter does the same.
- **PEEK** (Greg, 2026-11-24): lean round a corner or into a doorway; you see from that cell too, till you step. It
  only shows by a door or where a wall beside you ends, and only if leaning shows new floor (2 cells in a room, 1 in a
  hall). A closed door: only with KEYHOLE.
- **KNOCK** (anyone): beside a wall; patrols within 8 come to look (LOUD KNOCK: 14).
- **YOUR KIT**: tap your kit's name in the HUD: your passives, tools and feats.
- **The [?] legend**, sorted with no headings (Greg, 2026-11-26): you, the ways through, units and enemy things,
  what you hide in, the rest (`LEGEND` in sneakernet.js).
- **The game's menu:** its NeoN+1 (top left) or Esc opens the game's own menu, SNEAKERNET's lines
  (`snkPauseLines`): the palette, effects, music and sound, THE SHELL, and `[ LEAVE SNEAKERNET ]` (tap twice).
  M and N still mute and stop the music.

## The kit and the tree
**Decided (Greg, 2026-11-27):** REP is the game's REP, and the tree is bought with it. The kit is set up from what
you've unlocked, like CREW, with no chips to find. **Decided (Greg, 2026-11-29):** no side-games band in THE DECK:
THE DRUM and THE LOADOUT do its job, and a SNEAKERNET chip or mod goes where it already belongs (SKELETON KEY a mod,
SAFE MODE a CRASH chip, HARDLINE a chip).

**Five trees** (`sneakernet/data/trees.js`): a root, two branches of three, a capstone. Row 1 a skill, row 2 an
augment, row 3 a skill. Prices by row (`TIER_COST`): root 10, row 1 15, augment 70, row 3 25, capstone 100; about
1650 REP for all 40. No refunds. Skills you own are always on; augments are what a kit or CUSTOM picks.

| Tree | Root | Left branch | Right branch | Capstone | Tools (1st buy; 2nd buy) |
|---|---|---|---|---|---|
| HIDDEN | HIDDEN | COOL HEAD, FADE, BOX WALK | LOOP, SHADOW, NIGHT EYES | STILL | SMOKE, UNIFORM, HOLO, BOX; CLOAK |
| ECHO | ECHO | MAGPIE, LOADING, KEYHOLE | PAGER, TAGGED, DUCT RAT | WIRETAP | FLEA; BUG |
| HACK | HACK (pack) | ROOT, SABOTEUR, FACILITIES | ADMIN, GLITCH, ROOTKIT | REMOTE | JAMMER, SNARE; EMP |
| TOUGH | TOUGH | HANDS I, TURNCOAT, HANDS II | LOCKPICK, LONG ARM, DODGE | BOUNCER | DARTS, BLINDER; DRILL, CHARGE |
| QUICK | QUICK | KNEE PADS, SPRINTER, DECOY LOOT | LOUD KNOCK, SPAM, DEADBOLT | SOCK PUPPET | ADRENAL, GRAPPLE; ROPE, LAG |

- **Everyone has FLARE, NOISE and MED KIT** (Greg, 2026-11-27); THE DRUM's TOOLS tab leaves them off.
- **LVL 2 is per tree** (Greg, 2026-11-27): a row 3 buy gives LVL 2 to that tree's own tools, nothing else. Your first
  LVL 2 in any tree also levels FLARE, NOISE and MED KIT (MED KIT+: +2 INT). A tool at LVL 2 reads so wherever its
  name shows (`itemName`: a +, or `x2 LV2` in the tray). Some LVL 2s are new actions: BOX (PICK UP BOX), ROPE (CLIMB
  ROPE), CHARGE (LAY A MINE), GRAPPLE and ROPE (off THE ROOF's edge; GRAPPLE up the chute).
- **Decided (Greg, 2026-11-28):** DRILL isn't LOUD; at LVL 2 it's heard within 4, not 8.
- **GRAPPLE picks a cell** (Greg, 2026-12-06). Tap GRAPPLE and the cells it can reach light up (each of the 4 ways, as
  far as it's clear, up to 6). Tap one and you zip there and stop. A tap anywhere else puts it away, nothing spent; no
  stick while it aims. The keys still aim it a way, full length. (sneakernet.js grappleCells, grappleTap.)
- **CHARGE** is in no kit (Greg, 2026-11-24: no blowing things up till objects break properly). CUSTOM can take it
  once TOUGH's row 1 is bought.

**Kits** (`NK1`-`NK5`): a taste of one tree each: one augment, two skills on loan, two tools. A kit's second augment
row reads "custom only", so it's plain they're less than CUSTOM.

| Kit | Tree | Augment | Lends | Tools |
|---|---|---|---|---|
| GHOST | HIDDEN | SHADOW | HIDDEN, LOOP | UNIFORM x2, SMOKE x2 |
| SPOTTER | ECHO | TAGGED | ECHO, PAGER | FLEA x2, FLARE x2 |
| HACKER | HACK | GLITCH | ROOT, the HACK pack | JAMMER x3, FLARE x2 |
| BRUTE | TOUGH | TURNCOAT | HANDS I, HANDS II | DARTS x3, MED KIT |
| RUNNER | QUICK | SPRINTER | QUICK, KNEE PADS | NOISE x3, FLARE x2 |

**CUSTOM:** two augments you own, and two tools from what your trees have unlocked (each slot gives the tool's
`stack`; the same tool twice, twice as many).

**CUSTOM's name** (Greg, 2026-12-06; `SNK.customName`, sneakernet/loadout.js): not a name for every combo. Each
augment has a name, and the kit takes the first augment's: SHADOW SHINOBI, FADE WRAITH, TAGGED AHAB, LOADING
INSPECTOR, GLITCH PUNK, SABOTEUR MECHANIC, TURNCOAT MASK, LONG ARM LOCKJAW, SPRINTER RABBIT, SPAM JOHNNY. Some combos,
in any order, have names of their own; the first that matches wins, two augments first:
- Two augments: PHANTOM (SHADOW + FADE), ORACLE (TAGGED + LOADING), GREMLIN (GLITCH + SABOTEUR), BULLDOG (TURNCOAT +
  LONG ARM), BLUR (SPRINTER + SPAM), NOBODY (SHADOW + GLITCH), SLEEPER (TURNCOAT + SHADOW), MIRAGE (SPAM + FADE).
- An augment and a tool: FLASH (SPRINTER + ADRENAL), MOLE (TURNCOAT + UNIFORM), GECKO (SPRINTER + GRAPPLE), BLACKOUT
  (SABOTEUR + EMP), NARC (TAGGED + BUG).
- Two tools: FIREMAN (SMOKE + DRILL), RAMMAN (DRILL + CHARGE), DUTCH (SNARE + CHARGE), PAINTER (HOLO + SMOKE), COURIER
  (BOX + UNIFORM), DENTIST (MED KIT + DRILL), SHERPA (ROPE + GRAPPLE).
- No augment and no combo: TEMP. A name is 9 letters at most: the run's header puts ALERT after it.

**The screens** (built from the round 6 mockup, `docs/mockups/skilltree_drum_v6.html`):
- **THE DRUM** (`sneakernet/drum.js`), from THE DECK's SNEAKERNET jack: SKILLS and TOOLS, drag or tap a name to turn,
  a node's card with `[ BUY n REP ]`, a tree's card from its icon. The trees' icons are Greg's
  (asxii_art/skilltree_icons_v01.asxii.json; change both together).
- **THE LOADOUT** (`sneakernet/loadout.js`), the start of every run: a tab per kit and CUSTOM (`[<] [>]` steps its
  rows), the card for the row you touched, `O F F I C E V E R S E` to dive in. `[< BACK]` leaves without going in.
  **CUSTOM's picker** (Greg, 2026-12-06; like YOU's color picker): a tap on a row opens a list of what goes there,
  over the rows. A tap picks it, and the card under shows it with the list still up. A second tap on it, `[X]`
  or a tap off the box closes it, and the screen behind it dims (the game's box rules, docs/LAYOUT.md). The keys step
  it; Enter or Esc close it.
  The training shows two LITE kits (GHOST LITE, BRUTE LITE) and makes you take GHOST LITE.
- **Decided (Greg, 2026-11-27): the tree keeps its own palette** (`SNK.TREE_PAL`), whatever the player's: HIDDEN
  accent, ECHO money, HACK rep, TOUGH danger, QUICK green. The colors mean something.
- Hover lights a button; Tab or Up / Down step a focus, Enter presses, Esc is BACK.

**THE DECK's jack:** `+=SNK=+` on the left between the CREW JACKS and UPL (`DECK_PARTS` `snk`), your skills owned of
40. Dim and LOCKED till NEW USER opens it.

## Feats
SNEAKERNET's own (`sneakernet/data/feats.js`), in their own group on THE BOARD, shown once it's open or you've played
EPISODE 1. Their stats are the game's, `snk:` + the stat. Names fit the game's 16; the long lines are what they say.

| Feat | For | Title |
|---|---|---|
| CARDBOARD | hide in a box 10 turns in a row | |
| I LIVE HERE | hide in a plant 20 turns in a row | |
| SNAKE | 30 takedowns, all told (by hand) | SNAKE |
| PEOPLE MOVER | ride the belts 50 cells, all told | |
| FIRST JUMP | fall off THE ROOF | |
| FREE YOUR MIND | jump off THE EDGE and get out | THE ONE |
| BELIEVE | fall once, then jump off and get out | |
| THE DOOR | out your own door with the payload, unseen | |
| WHITE RABBIT | down THE CHUTE into THE TRASH | WHITE RABBIT |
| READ THE RULES | finish EPISODE 1 | NEW_USER |

The escape feats are Matrix lines (Greg, 2026-11-27).

## The merge plan
SNEAKERNET was built as a demo page (`dist/lab/sneakernet.html`, 2026-11-23) and merged into the game 2026-11-27 to 28
(v16.03; the steps: the archive). The demo page is retired. CLAUDE.md "Parts" has the working rules; this is why.

**Decided (Greg, 2026-11-27):** keep SNEAKERNET separate from NEON's code. Its augments and tools are like NEON's mods
and chips but never work with them, so they don't go into `data/mods.js` or `data/chips.js` (a change to a mod
shouldn't mean testing SNEAKERNET again). What's shared is the plumbing: drawing, input, sound, palettes, the save.

**The files** (`dist/sneakernet/`, one global `SNK`; every file starts `var SNK = window.SNK = window.SNK || {};`):
- `sneakernet.js`: the boot (its root, the palette and the grid, the screens THE DRUM and THE LOADOUT, then `K` and the
  parts below).
  `SNK.boot(host)`, then `SNK.start({ seed, job, floors, name, ... })` / `SNK.stop()`; `SNK.result()` says how it
  went (`out`, `exit`, `seen`, `cr`...).
- `gen.js` (`SNK.makeGen(host)`): the floors. A seed in, a floor out, no game state (only `host.state` may look at
  the run). `look.js` (`SNK.makeLook(GEN)`): the glyphs, the tiles' colors, `drawFloorCard`.
- Parts split out of sneakernet.js (code review F6), each `SNK.makeX(env)`, made in boot and its names taken back:
  `rules.js` (the rules: the run `S`, the turn, the units, FLOOR SECURITY, ACTIONS, the ways out; no drawing),
  `tree.js` (THE SKILL TREE, the save, the kits), `gear.js` (what your tools do), `stations.js` (the terminal, the stations' popups), `draw.js` (put / btn and the whole frame: the HUD, the board, the tray), `input.js` (the taps and keys, the walking UIs, what a cell is), `box.js` (the [?] help, DIALUP's lines and task, every popup's box), `dev.js` (the DEV panel, the dev switches), `training.js` (THE TRAINING: DIALUP's beats, what he points at, the locks), `viewer.js` (the floor viewer),
  `tour.js` (DIALUP's tour of THE DRUM). What they need of the closure's changing state comes as calls (`scr()`,
  `helpOpen()`...). The run, `S`, is the exception: training.js keeps its own, set by `setRun` from newRun (the one
  place `S` is assigned). The newer ones take one shared object instead, `K` (`parts.js`): main's values and functions,
  get / set pairs for its lets (`K.hits`, `K.g`, `K.helpOpen`...), and other parts' functions through `K.late`. A
  part's own let that others read goes on K as a getter (input.js's `K.ui`, `K.G`; draw.js's `K.hits`, `K.PULSE`). A part
  that needs `S` returns `setRun`; rules.js newRun (it owns `S`) calls `K.tellRun(S)` (`PARTS.setRun`), which tells
  every part, main and training.js too.
- `drum.js`, `loadout.js`: the two screens. `sound.js`: its sounds on the game's voices (`host.synth`), played from a
  snapshot of the run each draw (`snkSnap`). `dom.js`: its HTML, the dev side only (the DEV panel, the floor viewer,
  the dev forms).
- `data/`: items, chips (passives and kits), trees, feats.

**The game's side:** `engine/snk_host.js` (the host, `snkOpen`, `?snk=SEED`), `engine/snk_nodes.js` (the ▼, SNEAK,
the results, SKELETON KEY, CROWBAR, SAFE MODE, HARDLINE), `engine/forty.js` (NEW USER).
- It paints into the game's frame (`render.js` calls `snkPaint`; `scene.js` draws no screen while `st.snk`), so the
  game's overlays, cutscenes and banners land on top. Its input is a layer in the game's router (`host.input`).
- Its popups are drawn in the frame: DIALUP's training lines are the game's callouts in his colors; the rest a NEON
  box. Its effects are the game's library (`GAME.FX.*`); a new one goes in engine/fx.js and data/fx.js.
- **The save:** `save.snk` (the tree's `owned`, the `kit`, `custom`, `help` seen, `fell`), `save.snkOpen`,
  `save.snkAll` (dev: SNEAK on every corp). Read again each time it opens (`storeReload`). Its UI settings (the
  controls) stay in the browser.
- **Music:** the game's, its own place in `MUSIC_FOR` (`sneakernet`), the level from `SNK.mood()`: sneaking 1, a
  chase 2, the ALARM or the payload in hand 3.
- **Stats** (greglytics): `snk_end` when a job ends, `snk_buy` on THE DRUM. Not the dev menu's free runs.
- **THE SHELL:** a `snk.*` group (docs/SHELL.md). Anything that starts or ends a run under it calls `snkQuiet()`.
- **For testing:** the dev menu (`[sneakernet] [training] [the BBS]`, `[40 dollars: ...]`, `[ways in]`, `[sneak:
  all]`), `index.html?snk=SEED`, SNEAKERNET's DEV panel (the floor viewer, its settings), the neon editor's
  SNEAKERNET FLOORS and SNEAKERNET TREE tabs.
- **Checks:** `tools/checks/snk_check.js` (seeds, tools, passives, rooms, the floors the same in Node), and the test
  pages `sneakernet.js`, `snk_nodes.js`, `snk_meta.js`, `snk_training.js`, `snk_menu.js`, `snk_extras.js`.
- What the merge taught, for the next big add-on: docs/notes/2026-11-28-big-addon-lessons.md.

## Dropped
- A fight system with stats, levels and weapons, because the game's strength is short, readable choices.
- Noise from your own steps, and a crouch (Greg, 2026-11-24): bombs and the like make noise; walking doesn't.
- Windows (Greg, 2026-11-24): fiddly rules for little play. THE ROOF took the "outside" part.
- TRIPWIRE (Greg, 2026-11-25): it's a hidden pressure tile.
- Two loadouts, in and out (Greg, 2026-11-25): a pick of 2 when you take the payload instead (BACKLOG).
- The BAG SWAP station (Greg, 2026-11-25): a RE-UP stands where one would go.
- Credits to spend inside (Greg, 2026-11-25): VENDING and COFFEE are ROOT's.
- A REP pot of its own (Greg, 2026-11-27): it's the game's REP.
- The side-games band in THE DECK (Greg, 2026-11-29): THE DRUM and THE LOADOUT do its job.
- A first-sneak briefing (Greg, 2026-12-04): every way in comes after the training.
- HUD shields or a COVERED / EXPOSED check (Greg, 2026-11-25): the cover line is enough.
- The plain-dev tree mockup as its own tool (2026-11-28): the editor's SNEAKERNET TREE tab does the job.
- Multiplayer in here (Greg, 2026-11-25): a whole other rabbit hole.
