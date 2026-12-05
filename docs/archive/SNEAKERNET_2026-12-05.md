# SNEAKERNET: the subnet, a net inside the net

**Frozen 2026-12-05.** This is the old SNEAKERNET.md, the whole log of how the mode was planned and built (the
brainstorm, the demo, batches A to M, the merge). How it works now: docs/SNEAKERNET.md and docs/SNEAKERNET_FLOORS.md.
Open work: docs/BACKLOG.md. Code comments that cite a batch ("batch D") or a section ("More rooms") mean this file.

**Now (2026-12-04, v16.72):** built and in the game: `dist/sneakernet/`, opened by the game (engine/snk_host.js), its
way in DIALUP's quest NEW USER (EPISODE 1, the training; then THE BBS). Most of this doc is the log of how it got
here, so older names show up in it. The names now:
- **SKELETON KEY** is the exotic mod (was BACKDOOR). REMOTE is the passive (also was BACKDOOR). DEVELOPER is THE
  BOARD's post (was BACKDOOR).
- **HARDLINE** is the chip (was NO PROXY).
- **The demo page** (`dist/lab/sneakernet.html`) is retired (2026-11-28). Its code lives in `dist/sneakernet/`, and
  you try it in the game (the dev menu, `?snk=SEED`).

**Status (at the start):** a brainstorm. Nothing is built. Started 2026-11-17 from the meat notes ("net hack inspiration", BACKLOG
section 12). The mockups: `docs/mockups/sneakernet.html` (round 1: 5 takes) and `docs/mockups/sneakernet_v2.html`
(round 2: 5 VAULT FLOOR maps); the skill tree, roughed out: `docs/mockups/sneakernet_tree.html` (the kit list:
docs/SNEAKERNET_KIT.md).

**A playable demo** (Greg, 2026-11-23; retired 2026-11-28, now `dist/sneakernet/` in the game): `dist/lab/sneakernet.html` (moved from docs/mockups/ 2026-11-23), outside the game: it loads only the game's palettes (a [PAL] button in the footer) and its effects (FX.decrypt on floor names and the end screen). The real
screen (36 x 38, the 23 board rows are the floor, the tray rows hold the d-pad). F1 is THE RING by hand (the turning SCANNER,
a CAM, a patrol on the middle ring); F2 and F3 come from the seed (rooms, pillars, halls, CAMs with their cones,
patrols, the trash chute). Turn based with fog of war; stairs; the payload on F3 sets off
the alarm and shows your trail; out by your door (a clean job), the fire exit or the chute. Gear: FLARE, FRAG, UNIFORM. Patrols show their view (a faint orange cone, the way they last stepped).
`?seed=ABC` for a set seed.
Glyphs (Greg, 2026-11-23): a room's floor `·`, a hall `:`, where halls meet `o` (all the floor's color), a CAM `¢`.
**Ducts** (Greg, 2026-11-23): a layer under the floor. A vent is a hatch anywhere in a room's floor; the duct runs
under rooms, halls and walls to a vent in another room (2 on F2, 1 on F3). Once you've seen a vent, its duct's route
shows as a faint tint. USE on a vent: down in. Inside, the floor above dims, the ducts show as pipes (`═║╔`), your
chip is the duct color, nothing sees you, and a step costs 2 turns. USE at a vent: out. Where two ducts cross you can
switch.
Maybe later: **branching ducts.** For now a duct is one line with two vents, so it reads at a glance and stays a
scarce safe route. A branch would be cheap: a second duct that starts mid-pipe works like a crossing does now. It
could be the point of a special floor, like a MAINTENANCE LEVEL with a duct network.
Phone controls to try (Greg, 2026-11-23): the header's [UI] button steps through CLASSIC PAD, SWIPE (swipe anywhere),
TRACKPAD (drag on a box: a step a notch), ZONE PAD (four wedges, hold to walk) and STICK (a floating thumbstick).
All but CLASSIC hold USE and the gear together on the right, with no swap. `?ui=3` picks one.

Everything here is Claude's unless it says Greg. Greg's starting points:
- A NetHack-style dungeon: sewers, tunnels, data mines. Turn based, fog of war or a light. Get in and out in a number
  of turns. An oracle, a Sokoban pushing game, a mimic. Arrows, clicks, or a mini d-pad on a phone. (2026-11-15)
- A sneak-in mission: a stealth game. Sneak past cameras and security. Maybe you pick it instead of breaching a
  corp. (2026-11-17)
- A net inside the net, so it's all virtual. The game has goofy physical things in it already (the SHOE). (2026-11-17)
- It takes the same area as the tiles: the header (INT, CR) stays, and your gear still works (a FRAG). (2026-11-17)

## Decided so far (Greg, 2026-11-17)
- **The d-pad is needed.** A button swaps the whole tray for the controls (d-pad, USE, wait) and back:
  `[⇄ PAD]` / `[⇄ GEAR]`. The tray's rows hold the pad, so the map keeps its rows. (Round 2 has it.)
- **The sweep goes to THE VAULT FLOOR** (Greg liked it in PACKET PUSH). Round 2 has the turning arm (THE RING)
  and the beams that racks block (THE SERVER FARM).
- **Stairs** for going up and down floors.
- **More unique halls and room shapes.**
- **Tap a thing to get its info**, so the info lives on screen. Round 2: a 2-row info card above the controls; with
  nothing tapped it's the message line.
- **Get in, then get out.** You come in a door and usually leave by the same one. Alt doors are the other ways out.
- **The mode is first explained in a short crew quest: DIALUP's.** Once he's on your crew (5 calls, then his crew
  post on THE BOARD, 120 REP), the quest comes up. It takes you into a quest seed with a SNEAKERNET node and a short
  training; after it, SNEAKERNET nodes start showing up in your runs. (The plan: "The intro quest" below.)

## The intro quest: DIALUP, NEW USER (Claude's take, 2026-11-17)
Mashed with DIALUP's quest in docs/CREW_QUESTS.md. Why him: "slow to get going, deadly once he's in", "bad in clock
corps, great in big boards": a turn-based mode is his game. His rival SYSOP is already the subnet's floor boss, and
NEW USER already had THE BBS with a RULES page to read.
- **A heist in reverse.** You break in to pay SYSOP back the forty dollars (with interest), without him knowing.
- **Start:** DIALUP calls once he's crew: "i owe a guy. i can't knock on the front door. he'd ban me." He gives you the
  board's old phone number.
- **The quest seed:** one small sector, one node: THE BBS. Its only button is SNEAKERNET.
- **The training is the board's RULES:** a floor per rule. Rule 1: moving, and tapping things for info. Rule 2: a CAM.
  Rule 3: a sweep. Rule 4: SYSOP on his rounds. DIALUP types his tips between them, slowly.
- **The payload goes in:** leave the money in SYSOP's desk, then out by the door you came in (get in, get out).
- **The end:** SYSOP posts on THE BOARD: "who left this." DIALUP: "...good." **Reward:** SNEAKERNET nodes from now on
  (maybe DIALUP LVL 2 too).
- **Seeds:** the quest seed is its own (like HAD3S). In normal runs every seed makes the same map for everyone; the
  SNEAKERNET button (or node) just stays hidden until it's unlocked, and before that the node plays as a normal corp.
- **Later subnet quests:** KLUDGE's SPARE PARTS (the MUG off a sysadmin's desk; the SOCK), BRICK's THAW (a jailbreak
  floor), MOTHER's THE FILE (LEECH's office).
- **Decided (Greg, 2026-11-17):** NEW USER is where you're introduced to SNEAKERNET. How the rest of the quest goes,
  Greg will look over again.

## Round 2: five VAULT FLOOR maps (`docs/mockups/sneakernet_v2.html`)
1. **THE RING:** a core in a ring in a ring, the doors on different sides. The core's sweep is an arm that turns
   like a lighthouse, an eighth a turn. The alt exit is a vent: too tight for your pack slot.
2. **STAIRS:** B1 of 3, with the floor stack on the right. An L room with a CAM in its corner, a pillared hall
   (pillars to hide behind), a zigzag hall. Going down is safe; the floors above get a step worse while you're
   below.
3. **THE DUCTS:** ducts run through the walls between vents. Nothing sees you in one, but a step takes 2 turns and
   no gear fits. A round room, a cross room, a duct under everything to the alt exit.
4. **THE SERVER FARM:** beams from the walls move a row each turn; racks block them, and the cells behind a rack
   are safe. Maybe racks can be pushed, so you make your own shadow (PACKET PUSH meets the vault).
5. **GET OUT:** you have the payload and the alarm is on. Your trail shows the way back to your door. Alt exits,
   each with a catch: the FIRE EXIT (loud, less pay), the TRASH CHUTE (your pack gets shuffled), the WINDOW (needs a
   FLARE or a crew member). Your own door is a clean job. Idea: the alarm starts when you take the payload, so
   every run has a way-out half.
   **Decided (Greg, 2026-11-23):** getting out is getting out. No exit costs you anything by default (the chute's
   "pack gets shuffled" never meant anything). A job's own mod can change that: on an "unseen" job, say, the loud
   FIRE EXIT cuts your pay.

## Names
- **Decided (Greg, 2026-11-25): SNEAKERNET.** It was INFILTR8 till then; this note is the one place the old name is
  kept. A sneakernet is real old-computing talk: moving data by carrying it by hand (a floppy walked across the
  office), which is the mode: you walk a corp's OFFICEVERSE and carry the file out. The map's button reads **SNEAK**,
  beside BREACH. The rename went everywhere: the demo (`dist/lab/sneakernet.html`, its `neon.sneakernet.*` keys), this
  doc, the mockups, the code's names (`SNK_ITEMS`, `SNK_CHIPS`, `SNK_FEATS`; the chips' groups `snkp`, `snkk`; the
  passives NP1-NPM and the kits NK1-NK4, N for sneakerNet, since SP, SK and SN are taken in data/chips.js).
- (Before that:) the action's name was the button next to BREACH, and **the SUBNET** for the place.
- Others: BACKDOOR, the UNDERNET, CRAWLSPACE, SUBLEVEL, the INTRANET (a corp's own net, where the staff live),
  LATERAL (as in lateral movement), DEEPNET, `/dev/null`, ROOTKIT.
- Floors could have their own names: FLOOR, SUBNET 2/4, `../`, the depth in hex.

## The fiction: why a net has rooms
- A corp's network has a public face (the layers you breach) and an inside: the intranet the staff use. SNEAKERNET is
  getting into that inside without setting anything off.
- The inside is drawn the way the corp's sysadmins pictured it. Lazy admins made it look like an office, with doors
  and halls. Weird corps made weird ones. That's why there are rooms, cameras and a shoe: the metaphors leaked.
- So every corp's subnet can look like the corp. BLACKOUT's is dark. CIPHER's is in symbols. APIARY's is a hive.
  STREAMFLIX's is a set of TV channels you walk between.
- The corp's tell leaks too. Whatever hides the real node in a layer hides something in the subnet: the safe room,
  the watched room, the way out. Players who know the tells sneak better. This is the hook that ties it to the
  main game.

## Where it shows up (pick one or more)
1. **SNEAKERNET instead of BREACH** (Greg's note). On a corp node you get both buttons. Breach is the guessing game
   you know. SNEAKERNET is the sneak. Either way the corp counts as beaten.
2. **The sub-basement of a corp you nuked** (the 11-15 note). NUKE wipes the corp, and the ruins open a way down.
3. **A map node of its own** (`[▼]`?): a SUBNET node, like a data cache or a pier. Optional, and a little rich.
4. **Quest places.** A quest sends you in for something: the DISC, a crew member's file, G0D's source.
5. **Secret ones.** The SHOE's (mockup 5). A cheat code from THE BYTE. A crack in a boss's layer.

My pick: start with 1, since the choice on the corp node is the strongest idea. Add 4 and 5 once the mode exists.

```
 +=======================+
 |    B R E A C H        |
 |   - 5 layers, ICE -   |
 +=======================+
 +=======================+
 |  I N F I L T R 8      |
 |  - 3 floors, quiet -  |
 +=======================+
```

## Slotting it into a run: 10 ideas (Claude's take, 2026-11-24)
Greg asked how SNEAKERNET goes into the game, now the demo plays well. These are the five places above, checked
against what the demo has become, plus new ones. Not decided.

**The rule for failing (all 10 use it):**
- INT is the run's INT. You go in with what you have and come out with what's left. No separate health.
- **INT 0 inside is a real death**, the same as in a corp, and the 1UP works the same way. So a heist is a real risk
  without any new death rules.
- **BUSTED:** the backup clock or the way-out ALARM runs out and you're grabbed. Either way you're thrown out to the
  map. You lose what you're carrying (the payload and the loot) but keep your INT and your kit. The run goes on.
- **Walking out empty:** go back out your own door without the payload. You keep the loot you found and nothing else.
- **Falling off the roof** stays the run ending (Greg's).

1. **NEW USER, the intro** (decided already). The demo's pieces fit the board's RULES:
   - Rule 1: moving, the stick and tapping for info.
   - Rule 2: a CAM and the ALERT meter.
   - Rule 3: THE RING's SCANNER.
   - Rule 4: SYSOP walking his rounds, a patrol you can't take down.

   The payload goes *in*: USE at his desk drops the money. Then the way out has no alarm, and the challenge is not
   being seen at all. Reward: SNEAKERNET unlocked. The MEDIX basement scene (BACKLOG) can foreshadow it.
2. **THE BACK DOOR, a rest stop on the map** (`[▼]`, the old idea 3). It's like THE PIER: a mini game in place of a
   cache, optional, 1 to 2 floors.
   - Rewards: CR, a gear pick and a chip rack.
   - Failing: BUSTED and back to the map.
   - The PIER already shows how a mini game slots in (`map.js` swaps a cache for a pier), so this is the cheapest real
     way in. **The one to build first after the quest.**
3. **SNEAKERNET instead of BREACH on a corp** (idea 1, refined).
   - Only some corps offer it: a door mark on the node, about 1 in 4, seeded.
   - The floor count follows the corp's level: LV1-2 is 1 floor, LV3-4 is 2, LV5 is 3.
   - The building is drawn in the corp's look, and its tell hides the payload's room.
   - Winning: the corp counts as beaten, and you get the payload and the tell in the codex, but no boss mod.
   - **New:** BUSTED doesn't end it. You're back at the node, and BREACH is still there, but they're expecting you:
     +1 ICE a layer. So a failed sneak costs you something without killing the run.
4. **THE INSIDE JOB, before a sector boss** (new). A side node next to the sector boss, the way THE FENCE sits there.
   - Each thing you pull off inside takes something away from the boss fight: CAMS OFF makes one layer's ICE go
     dead, the payload takes away the boss's trick, and a GHOST takes a layer away.
   - The boss stays a BREACH, but the heist is how you soften it. This is the "blackmail" reward, aimed at the boss
     that most needs it.
5. **THE GETAWAY, after a boss** (new; the "way out" round 2 mockup, and the meat note about "a layer you were just
   in").
   - Beat a corp's boss and its vault opens for one floor, laid out on THE LAYER floor (as a layer, to the cell).
   - The ICE you broke isn't there, and the alarm is already going: there's only a way-out half.
   - Grab what you can, then get out. Optional, a few turns, a little extra loot. Every piece of it is built already.
6. **THE THIEF'S STASH** (new). In a STICKY FINGERS sector, THE FENCE sells your stolen mods back. Now you can break
   into its back room instead.
   - The payload is your stolen mods, free.
   - BUSTED: the FENCE won't deal with you this sector.
   - It ties the mode to an anomaly that's already in the game.
7. **A JOB on a sector card** (new; SECTOR_EVENTS.md).
   - A sector event deals a JOB: "a vault in this sector. the payload is X." For example: a 1UP part, an exotic, a
     crew member's file.
   - One corp in the sector gets the SNEAKERNET button for the job.
   - This puts heists in a run only some of the time, so they stay special.
8. **Crew heists** (idea 4: the quests). Each one gets a set floor, the way THE RING is set:
   - **KLUDGE's SPARE PARTS:** the MUG off a sysadmin's desk.
   - **MOTHER's THE FILE:** LEECH's office as a heist, not a boss layer.
   - **BRICK's THAW**, new: a jailbreak. The payload is a person who follows you a step behind and can be seen. That
     makes it an escort job.
   - **The G0D.exe quest's** digging through corps could put a DIVINE letter in a vault.
9. **THE JOB BOARD, a daily heist** (new). A heist from the title screen (or a post on THE BOARD): the same seed for
   everyone that day, and a leaderboard. On the board:
   - turns taken,
   - GHOST or not,
   - what you got out with.

   Seed boards and greglytics are already there. It's also where people learn the mode with nothing at stake, and
   where you'd test new floor types first.
10. **The kit goes in THE DECK** (new; Loadouts in "Kit" below). The heist passives become a chip group in THE DECK, and
    the loadouts become KIT chips, the way they're built already (`snkp`, `snkk`).
    - You earn them by playing it: a first GHOST, a first roof getaway, 10 heists.
    - What you slot is what you bring in, and the CHIP RACKS let you try ones you haven't earned yet.

    This is the progression, so heists have a long-term point beyond one run.

Saved for later: **secret subnets** (idea 5). These are SOLE.NET (the SHOE on a port), a cheat code from THE BYTE, and
a crack in a boss layer. It's best once the mode is already familiar. **The ruins under a NUKEd corp** (idea 2) is
close to THE GETAWAY, so it's folded into that one. A NUKE could open the same vault, dark, with its CAMs dead.

**Order, if we go this way:** 1 (the quest), then 2 (the rest stop), then 10 (the deck, so it has a point), then 3 or
5, then the rest.

**Decided (Greg, 2026-11-24), from the 10:**
- **NEW USER is the intro.** It starts with a quick **training sim** (the RULES floors), then the real heist at
  THE BBS. The sim is its own piece, so it can be reused: replayed later, or as the mode's how-to.
- **Once it's unlocked: a SNEAKERNET node next to a corp on the map.** It's not a sector event card. It's a side node
  beside the corp, the way THE FENCE sits by the boss. Greg thinks the map has room.
  - Beat it, and that's beating the corp.
  - Fail it, and you have to play the corp, which now has more ICE (they know you're coming).
- **Failing doesn't end your run.** This replaces "INT 0 inside is a real death" in the rule above. What you send in
  isn't you (see the lore below), so its INT isn't your INT.
- **A chip can make it count:** much more pay, but getting caught is a real death. The working name is NO PROXY (built as HARDLINE, v16.64).
- **The kit goes in THE DECK,** in a new section at the bottom with 2 or 3 slots. It's for SNEAKERNET things, and maybe
  fishing things too. Or it's a module that works like CREW: you set it up from what REP has unlocked, with no chips
  to find. Not settled yet; see the deck section below.

### Why getting caught doesn't kill you (the lore; ideas, Greg's first)
What goes in is a stand-in, not you. Its INT is its own, and losing it only cuts the link. Some ways to say it:
1. **A ROBOT** (Greg's): you drive a bot in. In net terms it's a **crawler**, a bot that walks a site's pages. The
   joke: the corp's `robots.txt` says DISALLOW, and you ignore it. Caught: the bot is wiped.
2. **A SOCK PUPPET** (Claude's pick): online, a sock puppet is a fake account, and the intranet is staff space, so
   you go in logged in as a staff member who doesn't exist. The SOCK is already a joke in the game. Caught: the
   account is **BANNED**, and you're thrown off.
   - It explains the extra ICE: they found the fake account and locked the front door.
   - It explains losing the payload: the account was carrying it.
   - It explains the UNIFORM: you're dressed as staff anyway.
3. **A FORK of you:** a copy of your process sent in (in code, `fork()` makes a child process). Caught: the child is
   killed, and you, the parent, carry on. It fits "another cyber space version of you".
4. **A CONSTRUCT** (Greg's): a body built for the inside, with its own INT. It's tougher against ICE than you are,
   and it doesn't feel much like an account.
5. **A PROXY:** you connect through a stand-in, so the trace stops at it. It's why the chip is NO PROXY: go in
   without one, and a trace finds you.

**DIALUP's line for getting caught, whichever one:** the screen says `NO CARRIER` (what an old modem said when the line
dropped). It's how his quest teaches it, and it's a better end screen than BUSTED.

**Claude's take:** a SOCK PUPPET (2) that you dial in through a PROXY (5). The fail screen is `NO CARRIER`, the chip is
NO PROXY, and getting caught means the account is BANNED, which is why the corp has more ICE.
**Changed (Claude, 2026-11-24):** `NO CARRIER` is already DIALUP's sign-off line in `data/hackers.js`. As the fail
screen it would read as him hanging up, so the fail screen is **BANNED**. It fits the quest: SYSOP's lines are already
"NEW USER. read the rules." (when he shows up) and "banned." (when he gets you). DIALUP can't go in himself because
SYSOP knows him ("he'd ban me"). So you log in as a NEW USER who doesn't exist: a sock puppet.

### The old tech (lore, Claude's take, 2026-11-24, for Greg to pick from)
Greg: it's DIALUP, so the tech is old, like Rogue and NetHack. Old tech is how you get round their security, and
"he's slow" is why time only moves when you do.

**SNEAKERNET is a door.** On a BBS, a *door* was an outside program the board ran for you, most often a turn-based game
with a daily limit of turns. SNEAKERNET is SYSOP's door game from 1994. DIALUP's copy still runs, and it draws any
network you dial into the only way a 1994 door can: in ASCII, as rooms. That's why every corp's inside looks like a
roguelike. It changes the earlier fiction ("drawn the way the sysadmins pictured it").

**Greg (2026-11-24): is it a real old game we hack into?** Like an old metaverse or Second Life still running on a
port in the corp's firmware, that gets you into their systems: an early metaverse in squalor. The door is fine, and
it's the same vibe.
**Claude's take, joining the two: SYSOP's world.**
- **What it is:** in 1994 SYSOP made his board a place you walk round, not just menus. Call it **OFFICEVERSE**, or
  WORLDSPACE, or OFFICE 3D; avoid the real ones' names (Habitat, CyberTown).
- **How it got into the corps:** in the 90s boom he sold it to them as a "virtual office", and every corp built its
  intranet in it. The VAULT is a room, a file server is a safe, and the admin console is a TERMINAL.
- **Why it's still there:** the boom ended and the staff stopped logging in, but nobody shut the port. It's still
  running, wired to the real systems underneath.
- That's why his lore line, "thinks the whole net is his board", is true: his engine is in every corp.
- **The client:** the door is DIALUP's old client for it.
  - **Unregistered,** it only connects to SYSOP's own demo world. That's the shareware episode, and the training sim.
  - **Registered,** it connects to any host running the engine: SNEAKERNET nodes in your runs. So paying the forty
    dollars is what unlocks the mode.
- **The rules, in its terms:**
  - The server is so old it has no clock of its own. It only updates when a client sends something, so nothing moves
    until you do.
  - The fog is the world not loaded yet.
  - Getting caught: your sock puppet account is BANNED from the world.
- **The squalor:** a dead mall online.
  - The textures are glitched, half-loaded and stretched.
  - "UNDER CONSTRUCTION" signs hang over the closed wings, and doors are broken links.
  - The chat rooms are empty. Avatars stand where staff went AFK in 1999.
  - Faded in-world ads are on the walls, a place for ADS.md's secret ads.
- **What's in it, in its terms:**
  - The patrols are security bots nobody switched off. The GUARDs are moderator bots.
  - The CAMs are the world's spectator cams, and they still feed the corp's security.
  - The ducts are the engine's dev tunnels (noclip). The hoverpad is the world's teleport pad.
  - The loot caches are inventory people left behind. The HONEYPOT is a griefer's trap.
  - The VENDING machine takes the world's old money.
  - The RIVALS are the few users still logged in.
- **The tell:** each corp skinned its own world, which is why each one looks like its corp (as in "The fiction").

**Why the old tech gets you in:**
- **Nobody watches the modem pool.** A corp's security watches its fast lines. A 2400 baud call on a dial-in number
  they forgot comes in under it. You find the number by **war dialing** (calling every number to find the modems).
  The ad in step 1 of DIALUP's quest could be that.
- **Why time only moves when you do:** the line is so slow that the world only updates when your next packet lands.
  A step is a packet, and nothing moves in between. DIALUP's line is already "give him a minute. he's connecting."
  SPRINTER's free step is a burst.
- **The fog is the screen not drawn yet.** ANSI art painted in line by line, and what you haven't been near hasn't
  come down the line. FLARE could be a **REDRAW** (Ctrl L redraws a terminal's screen).
- **The clock is your time left on the call.** BBSes gave each user so many minutes a day: "your time on this call
  has expired." TIMED mode is that.

**What's in there, in old tech terms:**
- **CAMs are a sysop snooping.** A sysop could watch a user's session live from his own screen.
- **Patrols are the other users online,** and moderators. A GUARD is a co-sysop.
- **Floors are the board's areas:** the file areas and message bases.
- **The payload is a transfer:** a ZMODEM progress bar while you stand on it.
- **LEECH** is already a rival, and on a BBS a leech was a user who only downloaded and never uploaded.

**Gear and hazards (ideas):**
- **+++ATH0** (gear): the old hang-up string. Some modems hung up when they got it. A patrol drops offline for a few
  turns, like DARTS.
- **CALL WAITING** (a hazard): a beep that drops your line, unless you dialed **\*70** first (a kit item, or a chip).
- **SOMEONE PICKED UP** (a hazard): someone in the house picks up the phone. Noise on the line, so a patrol comes to
  look.

**What you smuggle in, instead of forty dollars:**
1. **The REGISTRATION** (Claude's pick). The forty dollars was the shareware fee for SYSOP's door, SNEAKERNET. DIALUP
   has played it unregistered for 30 years: "UNREGISTERED. day 11,315 of 30." He's too proud to just pay, and SYSOP
   would ban him on sight anyway, so you sneak the registration in.
   - **The training sim is the shareware episode:** "EPISODE 1 of 3. register for the full game." It's free, it's
     short, and it can come back any time.
   - **The reward makes sense in the story:** once it's registered, you have the full game, which is SNEAKERNET nodes in
     your runs.
   - It keeps the forty dollars, as the classic shareware price.
2. **His RATIO.** DIALUP downloaded for years and never uploaded, so his ratio has been in the red since 1994. You
   sneak in the upload that makes up for it: the missing PART 4 OF 4 in the file area. It ties in LEECH.
3. **THE COURIER.** He borrowed SYSOP's prize modem in 1994 and never gave it back. Sneak it back onto his desk. It's
   a goofy physical thing, like the SHOE.
4. **The high score.** DIALUP cheated his way to the top of SYSOP's door game in 1994. Sneak in and put SYSOP's name
   back at number one. It's the most reverse heist of them all, but it's less funny.

**Decided (Greg, 2026-11-25): every run opens with a kit pick,** most likely a choice between 2 things: 2 default kits,
or your deck's kit. You set your kit up in the deck, mostly. The training's version is simplified: it shows 2 kits and
makes you take the one that shows off what it's teaching (GHOST, for its passive). The training's kit gives only a
passive, and the gear comes on the way (docs/NEW_USER.md).

### The deck section (Claude's take; dropped for now)
**Decided (Greg, 2026-11-29):** no side-games band for now. THE DRUM (skills) and THE LOADOUT (the kit, each sneak)
cover what it was for, and there aren't enough good side-game chip ideas to fill sockets of their own. A SNEAKERNET
chip or mod goes where it already belongs:
- **BACKDOOR** (now SKELETON KEY, v16.64; the exotic mod: a sneak node on one layer of every corp): a mod.
- **The CRASH chip** (die in a corp: you're dropped into its SNEAKERNET to keep going; fail and you're dead): CRASH.
- **NO PROXY** (now HARDLINE, v16.64; sneaks pay much more; caught is a real death): HEAT, or BIOS.
- The fishing chips stay where they are (DANGEROUS CATCH in OVERVOLT, PIER PASS in BIOS).
It can come back if a pile of good side-game chips turns up.

Dropped for now: the band below, because THE DRUM and THE LOADOUT do its job.

The deck has a band for each kind of thing. This one would be for the side games: call it **AUX**, or **SIDE JOBS**.
It goes at the bottom, as Greg said, with 3 sockets. It mixes Greg's two ideas:
- **1 KIT socket, set up like a CREW jack** (no chip to find): pick a loadout REP has unlocked (GHOST, HACKER, BRUTE,
  RUNNER, and the ones you earn). It's what your puppet goes in with.
- **2 chip sockets** for the side games' chips: SNEAKERNET passives (FADE, TAGGED, the rest of `SNK_CHIPS`), and
  the fishing chips that sit elsewhere now (DANGEROUS CATCH in OVERVOLT, PIER PASS in BIOS). Moving them frees the
  main slots for run chips.
- NO PROXY would go in one of the chip sockets too.

## How a run inside plays
- **Turn based.** Nothing moves until you do. Phone friendly, and it gives you time to think, like the layers do.
- **The trace clock is turns.** `TURN 12/40`. At 40 you're found: the alarm goes and you have a few turns to get out
  before you take damage each turn. This is Greg's "get in and out in a number of turns".
- **The goal:** reach the payload ($), then the exit (>). Or skip the payload and just pass through (less pay).
- **Fog of war.** You see your room. Rooms you've seen stay dim. A light (FLARE) or a PING shows more.
- **NOISE.** A meter. Running (moving 2 cells a turn), fighting, and loud gear fill it. Noise pulls daemons to you.
  Waiting a turn lets it drain.
- **Getting seen.** A camera that sees you starts a short count (`!`, then `!!`). Break its line of sight before it
  ends, or the floor goes on alert. Seen at alert: -1 INT.
- **INT is your life here too.** 0 INT is the same death as in a corp. No new health system.
- **Floors.** 2 to 4, a few minutes each. The same seed always makes the same floors (seed boards still work).

## Sneaking or fighting?
My recommendation: **mostly sneaking, with fighting as the loud way out.**
- You can always fight. Bump a daemon to hit it. It works, but it's noisy, and noise brings the rest.
- Gear is your real weapon. A FRAG kills what's in a 3x3, opens walls, and is very loud.
- A GHOST run (never seen, nothing fought) is the PERFECT of this mode: better pay, maybe a feat.
- So there are three ways through every floor: sneak, fight, or blow it up. That's what keeps it from being only a
  puzzle.

Dropped (for now): a full roguelike fight system with stats, levels and weapons. It's a lot of new rules, and the
game's strength is short, readable choices.

## What's in there
### Security (the stealth side)
- **CAM** (`◉`): a cone that turns a step each turn. Stops for a turn when it sees something.
- **SWEEP** (`═`): a line that crosses a room one row each turn. Packets and walls block it.
- **SCANNER** (`S`; Greg, 2026-11-23, was THE ARM): a narrow beam. Caught in it, you're spotted at once: an alert
  (-1 INT, no clean job, the patrols come), with no grace turn like a CAM's. Not a searchlight: that's just another
  CAM. In the demo it spins on a pivot in THE RING's core. It could also be mounted on a wall and slide back and
  forth along it, sweeping the room the other way (built since: the wall SCANNER, batch M).
- **TRIPWIRE** (`┄`): a line you can't step on. You can see it only from close up, or with a light.
- **PRESSURE TILE**: one in a hall. It tells the nearest daemon where you are.
- **LOCKED DOOR**: a password (found on a sticky note in a room), a key card, a pushing puzzle, or a FRAG.
- **CAPTCHA DOOR**: pick the right glyph out of 4 (the corp's tell!). Wrong: noise.
- **HONEYPOT**: a `$` that's an alarm. The mimic Greg wanted.

### Daemons (the things that move)
- **WATCHDOG** (`&`): follows your trail, a step behind where you were. A BONE sends it off.
- **SPIDER** (`¤`): sits still and webs the cells around it. Walk through a web and you lose a turn.
- **PATROL** (`P`): walks a fixed loop. Learn the loop and slip by.
- **TRACER** (`T`): goes to wherever the last noise was. Throw something and it goes there.
- **MIMIC**: a `$`, a door, a SOCK. Wakes up when you touch it.
- **SYSOP** (`@` in red): a person, the floor's boss. Walks between rooms, reads your noise, opens any door. Seen by
  a SYSOP: you're out.
- **PAPERCLIP**: an old office helper. It follows you, offering help. Its help is loud. You can't hit it.
- **RIVALS**: the game's rival hackers, in the subnet too, racing you for the payload. LEASH, MUZZLE and EXORCIST work.
- **Corp twists:** HYDRA's daemons split when hit. BLACKOUT's are invisible past 2 cells. SIMON's patrol loops play a
  tune. APIARY's are bees that swarm toward noise.

### Rooms and set pieces
- **THE ORACLE** (Greg's): a terminal or an old chatbot. Ask it one question per floor ("where is the payload?",
  "what does the TOE want?"). It answers in riddles, or in the corp's tell.
- **THE PUSH ROOM** (Greg's Sokoban): push packets onto ports to open the firewall (mockup 3).
- **THE SERVER FARM:** rows of racks to hide between, with a sweep crossing.
- **THE BREAK ROOM:** a vending machine (spend CR on gear), a coffee machine (+1 INT, but it's loud).
- **THE CUBICLES** (Greg, 2026-11-23): a room of desks and cubicle walls: **low cover**. You see over it, but
  crouched right behind it, CAMs and patrols can't see you. (The rule: low cover blocks a view of you only if you're
  next to it, on the far side. It never blocks your own view.)
- **Terminals in rooms** (Greg, 2026-11-23): a terminal can be just part of a room, like a LIGHT SWITCH on a wall.
  It doesn't need a room of its own. See the terminals in Kit.
- **THE CEO'S OFFICE:** the best payload, the most security.
- **THE TRASH:** deleted files. Junk, and once in a while something good (the recycle bin, of course).
- **A DATA MINE** (from the 11-15 note): you dig in the dark, with a light that runs down.
- **A STAIRCASE MADE OF CABLES** between floors.
- **THE WAREHOUSE** (Greg, meat notes 2026-11-22 and 2026-11-23; BACKLOG §12): a factory with a conveyor. PARCELNET or
  MEGAMART.
  - Every turn the belt moves its boxes one cell along. Boxes block sight, like a pillar, so your cover moves. Stay in
    a box's shadow while a CAM watches the room. When a box reaches the end, you're out in the open.
  - **Ride it:** step onto the belt and it carries you a cell each turn, as well as your own step. It can be a way into
    another room, through a hatch in the wall, or down a chute to the next floor.
  - **The smasher** (the point of it: the ride has to end, so you have to get off): at the end of the belt a press comes down every few turns. Get off before you reach it, or time it.
    It costs INT, or it's the end of the run.
  - With a CARDBOARD BOX (kit) on, you ride the belt as a box. CAMs don't look twice.

### Your gear in there
Most gear already has a meaning that carries over. The tray stays on screen, and you use it the same way.
- **FRAG:** a 3x3 blast. Kills daemons, opens walls, very loud.
- **SHOE:** finally does something. Throw it: it makes noise where it lands, and TRACERs and WATCHDOGs go look.
  (And in mockup 5 it turns out to have a subnet of its own.)
- **PING:** shows what's in a room you're not in.
- **SPLIT:** shows half the floor's map.
- **0DAY:** marks the payload.
- **FWALL:** blocks the next hit or the next time you're seen.
- **SHAKE:** every daemon takes a random step.
- **TILT:** every daemon slides to one side of its room.
- **FREEZE / SLOMO:** daemons skip turns.
- **FLARE:** lights the floor for a few turns.
- **TUNNEL:** step through one wall.
- **WARP:** a random spot on the floor (good luck).
- **REWIND:** +5 turns on the trace clock (it gives seconds in a layer; here it gives turns).
- **BONE / LEASH / MUZZLE:** WATCHDOGs and rivals, as in a corp.
- **CALL:** a crew member comes along. BRICK takes a hit. b0y shows the payload. NANA heals. KLUDGE tapes a door shut
  behind you.
- **New ones (maybe):** DISGUISE (one camera ignores you), SPOOF (a daemon thinks you're a daemon), CRATE (you hide
  in it, and it moves when you do).

## Kit: what you bring in (Greg, 2026-11-23)
The game's gear won't all port over: ZOMBIE, TRACER and lots of others mean nothing on a floor. So SNEAKERNET gets
its own kit, picked before you go in. Ways to do that (pick one or mix):
- **Set loadouts:** choose one of 3 or 4 bags, each with a style. GHOST (DART GUN, LOOP TAPE, CLOAK, FLARE), BRUTE
  (CHARGE x3, TASER, MED KIT), TRICKSTER (NOISEMAKER x2, SMOKE, HOLO DECOY, GRAPPLE).
- **A counter at the door:** buy kit with CR before going in, a few slots to fill.
- **Both:** a set loadout, plus one slot you buy.
- A short list of game gear that does mean something here could still come in (FRAG, FLARE, SHOE, PING, FREEZE);
  see "Your gear in there" above.

**Leaning (Greg, 2026-11-23): a mini game, easy in and out.** Low difficulty, little to learn, little prep.
- **Preset loadouts:** pick one and it just gives you the kit. No shop and no slots to fill.
- **Pickups:** you find more kit lying about on the floor during a run.
- **Terminals:** many of the ideas below aren't things you carry. They're things a terminal does. Find a terminal,
  hack it, and pick one thing (each terminal is used once). For example:
  - **LIGHTS OUT:** this floor goes dark (FUSE PULL). It needs lit and dark rooms.
  - **CAMS OFF:** every CAM on this floor goes dead for a while (JAMMER / EMP / LOOP TAPE).
  - **MAP:** shows the floor's walls and doors (BLUEPRINT), or every way out (EXIT MAP).
  - **WHERE'S THE PAYLOAD:** marks it on the floor.
  - **FIRE DRILL**, **PHONE RING:** the patrols go where you send them.
  - **UNLOCK:** opens the locked doors on the floor (once doors are in).
- So the ideas below split three ways: kit you carry (DART GUN, SMOKE, NOISEMAKER, UNIFORM...), things you pick up
  on the floor, and terminal actions.
- The demo is harder than this. Things to tune down: patrols move 2 steps a turn after the payload, so you can't
  outrun them (make it 1); one CAM alert sends every patrol after you (make it the nearest); 4 INT (6?); CAMs see 14
  cells (10?); once the alarm runs out, -1 INT every turn (every 3 turns?).

FLARE stays. FRAG needs a new name in here, since FRAG is already the game's gear: **CHARGE**, BREACH, PIPE BOMB, C4.
FLARE is game gear too, so it may want its own name as well (GLOWSTICK?).

### 50 ideas, to cut down
Names are 15 characters or less. Greg's are marked.

**Seeing**
1. **FLARE:** the whole floor, for 6 turns. (in the demo)
2. **GLOWSTICK:** drop it. It lights 5 cells round where it lies, for the rest of the floor.
3. **NIGHT VISION:** you see twice as far, for 10 turns.
4. **SONAR:** shows everything that moves, through walls, for 1 turn. A little noise.
5. **BLUEPRINT:** the floor's walls and doors, not what's in the rooms.
6. **KEYHOLE:** stand at a door and see the room behind it.
7. **PERISCOPE:** see round a corner, from a cell next to you.
8. **BUG:** stick it on a wall. You see its room from anywhere on the floor.
9. **CAM TAP:** put it on a CAM: you see what the CAM sees.
10. **HEARTBEAT:** before you take the stairs, see where the next floor's patrols are.

**Not being seen** (Greg: something to stop cameras, and more stealth)
11. **DART GUN** (Greg's): puts a patrol to sleep for 8 turns. 3 darts, range 6.
12. **JAMMER** (Greg's): a CAM goes dead for 10 turns.
13. **SPRAY CAN:** blinds a CAM for good, but a patrol that walks by sees the paint and comes looking.
14. **LOOP TAPE:** a CAM plays an old loop and doesn't see you for 12 turns.
15. **CLOAK:** unseen for 4 turns. You can't use anything while it's on.
16. **CARDBOARD BOX:** hide in it. Standing still, you're a box. Moving while seen: caught.
17. **SOFT SHOES:** your steps make no noise (once noise is in).
18. **UNIFORM:** patrols ignore you unless they're right next to you, for 15 turns. (Greg likes it; in the demo, x2.)
19. **SPOOF BADGE:** a CAM reads you as staff, once per CAM.
20. **HOLO DECOY:** a copy of you appears; the CAMs and patrols go after it.
21. **SHADOW SUIT:** in a cell no light falls on, CAMs past 4 cells don't see you.

**Distractions** (Greg: a smoke grenade, and something you send off)
22. **SMOKE** (Greg's): a 3x3 cloud for 6 turns. Nothing sees through it, you included.
23. **NOISEMAKER** (Greg's): throw it up to 6 cells. Patrols go look.
24. **RC CAR** (Greg's "send off"): you drive it for a few turns instead of yourself. Patrols chase it.
25. **DRONE:** fly it over walls; it sees for you, and it's loud if it crashes.
26. **PHONE RING:** a phone rings in a room you pick. The nearest patrol goes to answer it.
27. **FIRE DRILL:** every patrol heads for the fire exit for 10 turns. The fire exit is then a loud way out.
28. **GLITTER:** CAM cones in the room jump about at random for 6 turns.
29. **FUSE PULL:** the lights go out. Everyone sees 3 cells, you too.
30. **COIN:** flick it 3 cells. A small noise, but free: you have 5.

**Moving**
31. **GRAPPLE:** zip to any cell in a straight line, up to 6 away.
32. **VENT KEY:** make a vent in the wall next to you. If there's a duct behind it, you're in.
33. **LOCKPICK:** opens a locked door. Takes 3 turns.
34. **ADRENALINE:** 2 steps a turn, for 5 turns.
35. **ROPE:** go down a floor from where you stand. No stairs needed.
36. **BLINK:** swap places with a thing you can see.
37. **KNEE PADS:** duct steps cost 1 turn, not 2.

**Breaking things**
38. **CHARGE** (FRAG, renamed): blows the 3x3 round you. Loud. (in the demo)
39. **THERMITE:** burns through one wall cell, quietly, over 3 turns.
40. **BREACH:** a line of 5 through walls, in the way you face.
41. **EMP:** every CAM and SCANNER within 6 cells goes dead for 12 turns. Patrols are stunned for 2.
42. **TASER:** a patrol next to you is out for 6 turns.
43. **SNARE:** lay it down. A patrol that steps in it is stuck for 8 turns.
44. **CALTROPS:** a 3x3 patrols cross at half speed.

**Time and the trace**
45. **COFFEE:** +20 turns on the trace clock.
46. **SCRAMBLER:** +15 turns on the alarm countdown.
47. **MED KIT:** +1 INT.

**The job**
48. **FAKE PAYLOAD:** leave it where the real one was. The alarm waits 10 turns.
49. **SECOND BAG:** carry a second payload out (if bonus loot rooms come in).
50. **LOOKOUT:** a crew member at your door. On the way out, they call out patrols near the exit.
51. **GETAWAY VAN:** one way out (the fire exit or the chute) counts as a clean job, once.
52. **EXIT MAP:** shows every way out on this floor.

### Halls in the demo (Greg, 2026-11-23)
Two generated halls sometimes ran side by side, and you couldn't tell where they crossed. Now a hall avoids running
beside another one: side-by-side stretches dropped from about 2.2 to 0.2 per floor over 2,000 floors. Where halls
meet or split there's a ◇ junction mark. Inside a doubled stretch, where it still happens, no mark is drawn.

### From playing the demo: not built yet (Greg, 2026-11-23)
- **Real doors.** Right now a `+` is only a gap: you, patrols and every view go straight through. The idea:
  - Doors start closed, and a closed door blocks sight, so you can't see into a room until you open it.
  - Step into a closed door to open it (that's your turn). Taking a turn to close it behind you breaks a chasing
    patrol's line of sight.
  - Patrols open doors on their rounds. An open door you didn't open tells you something went through.
  - Later: locked doors, opened with a LOCKPICK, a key card, or a CHARGE.
- **Patrol line of sight.** Done in the demo: the cone shows, 90 degrees wide, the way the patrol last stepped.
  **The turn warning** (built 2026-11-24): a `?` over a patrol the turn before it turns round at the end of its round,
  so trailing one is a skill. Still open (with the tuning): the cone's angle ignores the cells being twice as tall,
  though its range doesn't, so it's a little off up and down (CAMs share the code).
  **Pace** (Greg, 2026-11-24): on its round a patrol steps every other turn (`PAT_PACE = 2`), so you can catch one up
  from behind. It still looks every turn. Chasing you, or with the alarm up or the payload in your bag, it moves every
  turn (two steps with the alarm or payload, as before). Patrols are staggered so they don't all rest on the same turn.
- **Takedown** (built 2026-11-24): step into a patrol from behind or the side (by the way it's facing) and it's out,
  quietly, for 30 turns (it's your turn; no alert). A dim `P`: it doesn't move or see, you can step over it, and when it
  comes to it picks its round up again. From the front, it catches you (-1 INT), as ever; a stunned one goes down from
  any side. The DART GUN and the TASER are then for patrols you can't get behind.
- **Lit and dark rooms.** In the demo you just see a set distance: a circle 15 cells across and about 7 rows up and
  down, blocked by walls. Light plays no part. The idea is to make light the rule:
  - **A lit room:** once you're at its door, or can see in, you see all of it. But the CAMs and patrols in it see you at
    full range.
  - **A dark room or hall:** you see 3 or 4 cells, and so do they. Dark hides you, but you're half blind, and a patrol
    can be right on you.
  - So crossing a lit room is the tense part, and the dark halls are where you slip around.
  - Kit that gets a job from this: FUSE PULL (lights out), GLOWSTICK (a light of your own), SHADOW SUIT, SPRAY CAN,
    NIGHT VISION.
  - A room's light could come with its type: THE SERVER FARM is bright, THE BREAK ROOM has a switch, THE CEO'S OFFICE
    is lit. The fiction: a lit room is part of the net in use, a dark one is idle memory.
  - **The power** (Greg, 2026-11-24): killing the power (a terminal's LIGHTS OUT, a FUSE PULL) also **stops the
    belts**. So it's a trade: the floor goes dark, but the crates stop moving (still cover, but now cover that stays
    put) and the belt won't carry you anywhere. And the other side of it: with the belt stopped you can walk back
    along it, upstream, the way it wouldn't let you before (a belt as a route either way). Open: does the power run anything else (the SCANNER, a factory's
    tanks humming, CAMs on their own batteries or not)?
- **Effects** (Greg, 2026-11-23, after Cogmind's ASCII particle effects: its lasers and blasts are animated characters
  on the grid). SNEAKERNET can use the game's effects library (engine/fx.js; the lab page loads it):
  - THE SCANNER: a bright beam that leaves a short fading trail as it turns, not a jump an eighth a turn.
  - DART GUN, TASER: a quick streak from you to the target (`-` `=` `─`), a spark where it hits.
  - CHARGE (FRAG): a ring of characters that grows and breaks into glitch marks; walls crumble to rubble.
  - EMP: a wave of noise rolling out, the CAMs flickering out one after another.
  - A CAM's alert: its cone flashes, a `!` pops and fades.
  - Down a vent: the floor above dissolves into noise as the pipes come in (the game's decrypt).
  - THE BELT (Greg, 2026-11-24): animate it a bit, so it reads as moving (the marks were made plain and still: `>`
    `<` `v` `^`). Crates sliding a cell over the turn, not jumping; the press `X` thumping down as a crate's crushed.

### The floor generator: procedural, with checks (Claude's take, 2026-11-23)
- Hand-picking seeds doesn't last: a seed only means something to the generator that made it. Change the generator
  and every seed makes a different floor.
- So: the game stays procedural. The **floor viewer** (the demo's dev panel) shows a dozen floors at once, to find
  what goes wrong. Each problem becomes a **check** the generator runs, and a floor that fails is thrown out and
  made again ("every room reachable", "no CAM sees the stairs", "the payload room has cover").
- Fixed layouts are for special floors only (a story floor, a boss floor), saved as data, like THE RING.
- **Rooms by BSP** (binary space partitioning, built 2026-11-23): the floor cut in two, each half again, a room in each
  piece. Rooms spread over the whole floor; halls join neighbours.
- **Order** (Greg, 2026-11-23): these are office buildings, so floors want some structure, but not every floor, or
  they get dull and lose their corners. Each floor gets an order from its seed (about 3 in 10 orderly, half mixed, 1 in
  5 messy). Order is the chance that rooms side by side line up (same top and bottom walls), that rows of cuts line
  up across the floor, and that two neighbours' doors face each other with a straight hall between.
- **Room shapes** (built 2026-11-23): a room is a set of floor cells, with walls drawn round whatever shape they make.
  Box, cut corners (reads rounder), L (the inside corner is a blind spot), split (a wall across with a gap: two
  chambers), and big halls (BSP keeps two pieces' room as one, with pillar rows). Doors, CAMs (in inside corners),
  vents and spots all work from the cells. Still to come: cross, ring (a room in a room), gallery (long and thin).
- **Roles and placement** (built 2026-11-23): each room gets a role from where it sits: start (stairs up), goal (stairs
  down, or the payload), hub (3+ doors), side (1 door), way. CAMs go in the goal, hubs and rooms on the way through,
  in an inside corner, aimed at a door or the payload; never in the start room, never sweeping the arrival stairs.
  Patrols walk between the goal and hubs, not through the start room. The floor is placed again (up to 12 goes)
  till the shortest way through crosses a CAM's sweep or a patrol's walk.
- **Room types** (built 2026-11-23): **THE VAULT** is F3's goal: one way in (its other doors walled up, if every room
  can still be reached), the payload at the back, a CAM on it. **THE SERVER FARM**: a big room on the way, rows of
  racks (`▒`: nothing sees or walks through) with an aisle round the edge; about 1 floor in 4. Halls left leading
  nowhere are pruned.
- **Closets, nooks, and things in rooms** (Greg, 2026-11-23; built the same day):
  - **Closets:** a tiny room (1 x 2, 2 x 1 or 2 x 2 inside), one door, built out from a room's wall or off a hall.
    The chute goes in one half the time; a duct can come up in one. Later: loot, a terminal.
  - **Nooks:** the same off a hall, open (no door): 1 or 2 cells, out of the way of a patrol looking down the hall.
  - **THE RESTROOM:** stalls along one wall (thin walls, open at the front): duck into one.
  - **THE FACTORY:** a big room with a tank in the middle (two side by side in a wide one): a rounded box, `░`
    inside. The big rooms take turns: server farm, cubicles, factory. Later: THE WAREHOUSE's belt.
  - **Plants** (`Y`; you step into one and hide, as in the atrium's beds: Greg, 2026-11-24) in the corners of some plain rooms; a **statue** (`&`) in the middle of some hubs.
    **Decided (Greg, 2026-11-23):** plain characters for things where we can (`Y`, `&`, like `P` and `S`). Greg likes
    `§`: keep it for something. (`&` was the WATCHDOG's in the daemon ideas above: that one needs another mark.)
  - Nothing put in a room may shut part of it off (each one checked; a plant and a pillar once did together).
  - Dropped for now: chairs (clutter you can walk through, nothing to play with).
- **Building types** (Greg, 2026-11-23; built the same day): the seed lays a floor out; the building type sets the odds
  of what's in it, how big its rooms run, and how orderly it is. **OFFICE** (cubicles, restrooms, plants, a lobby
  statue; tidy), **INDUSTRIAL** (big halls, factories; messy), **DATA CENTER** (server farms, sometimes two; tidy). In
  the demo the seed picks one (AUTO) or the dev panel and the floor viewer force one. **In the game the corp you're in
  picks it** (PARCELNET or MEGAMART industrial, SEEKR or LEDGER an office...), so a corp's floors feel like that corp.
- **More rooms and shapes** (Greg's ideas 2026-11-23, built 2026-11-24):
  - **THE LAB:** islands of benches (`=`, low cover). A **LAB** building type (MEDIX's): labs on half its floors.
    Later: cabinets, a clean room you need gear for.
  - **THE ATRIUM:** a plant bed (`"`) in each corner and a statue in the middle. You **step into** a bed and hide in
    it: a CAM or a patrol sees you there only from right next to you (the potted plants you hide behind). An
    office's room, mostly: on a third of office floors.
  - **THE WAREHOUSE** (built 2026-11-24): a belt (`>` `<` `v` `^`, the way it goes). Each turn it moves everything on
    it a cell: crates (chips: a lowercase letter on the crate color, for what's in them, meaning for later; moving
    cover, nothing sees or walks through one) and you. Stepping with it is 2 cells a turn. Its last cell is THE PRESS
    (a red `X`; **Decided, Greg 2026-11-24:** plain marks, chips for the crates): crates are crushed there,
    and you're **shoved off to the side, unhurt** (**Decided, Greg 2026-11-24:** it doesn't hurt you; anything behind
    you has to move on). Patrols wait for a crate to pass. Industrial floors, mostly.
    **Room to room** (Greg, 2026-11-24): a belt works a little like a duct you can see. It starts in the warehouse and
    ends in another room, at cells anywhere in them, turns corners in rooms, and goes straight through a wall (a hatch)
    or the gap between two rooms (open: no walls either side; Greg didn't like the walled tunnels). It never crosses a hall or a
    door, nor runs beside one, and never goes into the vault or a closet. Ducts still run under it. Half the industrial
    floors get one. Later: a belt down a chute to the next floor.
  - **Shapes:** cross (a plus), ring (a corridor round a core, one way in: THE RING's idea, in big rooms), gallery (a
    long room 3 across). A room rolls only among the shapes that fit it (rolling among all and falling back to a box
    made boxes 55% and the new ones all but never). Now: box 37%, L 27%, cut 18%, split 11%, cross 5%, ring and
    gallery 1% each (they need a big room).
  **The vault's duct** (Greg, 2026-11-23): half the F3 floors, the one duct runs into the vault, a second way in over
  the guarded door. Never from the start room or one close to it, so the vent has to be found. Otherwise no duct
  reaches the vault.
- **THE CUBICLES** (built 2026-11-23): L-shaped desks (`▄`), 4 x 3 a cubicle, an aisle round the edge. **Low cover:**
  you see over a desk; a CAM or a patrol does too, unless you're right next to it on the far side. CAM cones show the
  shadow behind each desk. A floor's biggest room takes turns being the server farm or the cubicles; cubicles on
  about 1 floor in 6 (they need a 10 x 7 room). Room labels in the viewer sit on a plain run of wall.
- The plan: the viewer; even room placement (BSP); things placed with purpose (CAMs on doors and the payload,
  patrols between the rooms that matter); then room types (terminals, THE CUBICLES, THE SERVER FARM, THE WAREHOUSE).

### Stations, light and doors (Greg, 2026-11-24; built the same day)
- **Stations:** solid things you USE from beside them: a popup of choices, pick one (or a number key), and it's
  spent; CLOSE spends nothing. (The demo's popup is a stand-in: **in the game, use the game's own popups**, their
  style and how they work; Greg, 2026-11-24.) A USE on the tile you stand on (stairs, a vent, a way out) comes first, then a station
  beside you, then an open door beside you.
  - **`T` TERMINAL:** CAMS OFF (every CAM on the floor, 25 turns), MAP (the floor's layout and its ducts), or LIGHTS
    OUT (the power, 25 turns). **Set in a wall** (Greg, 2026-11-24: not free standing): a cell of a room's wall in a
    straight run, used from the room's floor in front of it, with nothing to stand on behind it; it blocks sight as a
    wall does, and the wall joins up to it.
  - **`L` LOOT CACHE:** one of two finds to carry out (CR); the end screen counts your haul.
  - **`R` RE-UP:** +1 INT, or +1 of a piece of gear.
  - **`B` BAG SWAP:** your gear for a bag: GHOST (UNIFORMs, FLAREs), BRUTE (FRAGs), SCOUT (FLAREs). The start of the
    preset loadouts.
  - Placing: every floor a terminal at least. Tech buildings more terminals (a data center 2.5 a floor, a lab 2),
    industrial ones more caches (1.3) and bags; an office a mix. A closet of 2 cells or more if there is one, else a
    room's floor against its wall: never by a door, never shutting part of a room off.
- **Light:** a room is lit or dark. Lit: a server farm, the vault, a lab, the cubicles, a factory, a warehouse, an
  atrium; a restroom half the time; a plain room by the building's odds (an office 60%, industrial 35%); the room you
  come in by, always. Halls and closets are dark. In the light, all see far; in the dark, CAMs and patrols see 5,
  you 7 (the dark's on the sneaker's side). A lit room you can see has a faint warm wash.
- **The power:** LIGHTS OUT (a terminal) cuts it for 25 turns: every room dark, the belts stopped (walk back along one).
  CAMs run on, on batteries, but in the dark they see only close up.
- **Real doors:** closed till opened; a closed door blocks sight, so a room's unknown till you open it. Step into one to
  open it (that's your turn); USE beside an open one shuts it (a chasing patrol loses sight of you). Patrols open doors
  on their rounds and leave them open (`/`): a door you didn't open, someone's been through.

### Special floors and set pieces (for when we get to the custom ones)
- **THE ROOF** (Greg, 2026-11-24): a special exit **floor**, not a room. Stairs up from the top floor come out on the
  roof, and somewhere on it is a **hoverpad** (`H`): call the hover and hold out the few turns till it lands. Being
  outside: no rooms, no walls, just a low edge round it and rooftop things to hide behind (AC units, a water tank, the
  stairwell hut, antennas); long sight lines, so cover counts most here. Its watchers: a drone or a searchlight
  sweeping (as the SCANNER does), not CAMs. Its look: a different edge mark (a parapet), gravel for the floor, the sky
  past the edge. The run's shape: down to the vault, then up and out by your door, or all the way up to the roof:
  farther, but the cleaner way out. Its own generator: open space, an edge, scattered blocks, a stairwell, a pad.
- **THE SORTING HUB** (Greg, 2026-11-26; built the same day, see the end of this entry; the name and shape are Claude's take, to check): a warehouse
  floor, as THE MAZE building is a floor of mazes. A big room in the middle (THE HUB: the sorter, crates coming and
  going) and rooms round it, with belts running between them: some **in** from the outer rooms to the hub, some
  **out** from the hub to others. So the belts are the floor's roads: ride one out to the far room, hide behind its
  crates, or go against it the slow way. Greg's idea came from the floor viewer's room view, which draws a lot of
  warehouse rooms at once, each with its belt.
  - The shape: 4 to 6 rooms round the hub, 3 to 5 belts, each into or out of a different side of the hub (so they
    don't cross); a PRESS at the end of each one that goes out; halls as usual for walking. The goal (the stairs down
    or the payload) in an outer room the belts reach.
  - Odds: a building of its own (like THE MAZE, about 5 in 100), most at home in INDUSTRIAL. Its name for a corp:
    PARCELNET or MEGAMART (the backlog's warehouse note).
  - Today a floor gets one belt at most (`warehouse()` lays one and stops), so this needs belts that start or end in
    the same room and keep clear of each other.
  - **Built 2026-11-26** (`sortingHub`, building `sorting`): 1 in 5 of the INDUSTRIAL floors (`SORTING_CHANCE`, its
    own draw, so no other floor changed), about 5 in 100 in all; the dev panel's building list and the floor viewer's
    SET PIECES can force it. The hub is the big room nearest the middle; 3 to 5 belts, in and out by turns, each
    meeting the hub on the side facing its room. More, smaller rooms than an industrial (rooms for the belts to
    reach). **Its belts may cross a hall,** straight over, one cell, never beside a door (the halls ring the hub, and
    without it most floors got 1 or 2 belts); a plain WAREHOUSE's belt still never does. Over 120 floors: 3 belts 84,
    4 belts 33, 5 belts 3. The rooms they reach are WAREHOUSEs.
- **Dropped: windows** (Greg, 2026-11-24). Ideas were: outside windows that light a room, a window exit needing a
  ROPE, a drone looking in from outside; inside glass walls you see through but can't walk through. Dropped because
  they add fiddly rules for little play. (The roof took the "outside" part of the idea.)

### Playtest notes, round 2 (Greg, 2026-11-24; not built yet)
- **The way-in clock is far too short.** 150 turns barely gets you to the payload if you rush straight there, with no
  waiting. Being urged on is good, but not being seen needs time to plan. Ideas: more turns; a clock per floor, set
  from how long the quickest route takes; no clock on the way in at all; or the clock as a mode for the map.
- **The way-out alarm stays** (it makes sense), but 45 turns is too short to get back out. It should always give you
  enough to reach at least the nearest way out (the fire exit), so work it out from the route. A **decoy loot item**
  could delay it.
- **Being spotted:** could bring a new patrol in from a door, or at least send the guards to where you were seen. A
  terminal command could shut the alarm off.
- **Crates:** parts you can steal; or the letters of the corp you're in; or a **box you hide in and walk about in**
  (Metal Gear style), which gets into moving crates around.
- **Cones:** they feel odd and very hard to sneak past. Try them narrower; maybe a patrol sees in a straight line,
  not a cone. Fix the cell-shape skew too.
- **Effects:** later.
- **Special floors:** soon.
- **Difficulty:** patrols are about right now (with every-other-turn pace). The 8-turn chase is fine. Starting INT is
  fine. **CAMs are the hard part.** Ways round them: a loadout that keeps CAMs from seeing you for your first 2
  rounds, or ways to disable them. Leaning towards terminal commands knocking things out **for good**.
- **Built from this (2026-11-24):**
  - **No clock on the way in.** **TIMED** is a mode (dev panel, or T; remembered): each floor gets its own clock,
    3x its quickest route (about 150-170 turns a floor). Out: -1 INT every 3 turns.
  - **The way-out ALARM** is 1.5x the quickest way out from the payload (the nearest exit, up the stairs if need be)
    plus 10. Over 200 seeds: 18 to 154 turns, median 79 (was 45 flat).
  - **Tripping an alarm** (a CAM's good look, the SCANNER) on the way in: the patrols head for where you were, and an
    **ALERT** clock starts (20 turns). Run out, and a **backup patrol** comes in by the stairs and walks out to that
    spot and back (2 a floor at most).
  - **TERMINAL:** CAMS OFF is now **for good** (that floor). New: **ALARM OFF** (stops an ALERT, patrols stand
    down); on the way out it's **ALARM DELAY** (+20 turns). LIGHTS OUT stays 25 turns.
  - **Cones:** a patrol's is 50 degrees (was 90). Angles are measured on screen now (cells are tall), so cones look
    right up and down; CAMs too.
- **PEEK** (Greg, 2026-11-24; built the same day): lean round a corner or into a doorway without stepping out.
  PEEK (a button, or Q), then a way: you see from that cell as well as yours, till you step. A closed door: you crack
  it and look through; it stays shut. It's a turn; WAIT keeps looking. Watchers still see you only where you stand
  (later, maybe: one right by the peek cell spots you). A dashed box marks the cell.
- **Loadouts, first four** (Greg, 2026-11-24; built the same day). A passive plus two kinds of gear, picked in a popup
  at the start of a run (the last pick comes first; CLOSE keeps it). The BAG SWAP station changes your whole loadout.
  - **GHOST:** LOOP (a CAM needs 3 turns on you, not 2). UNIFORM x2, SMOKE x2 (a 3x3 cloud for 6 turns that nothing
    sees through).
  - **HACKER:** ROOT (2 picks per terminal). JAMMER x3 (the nearest CAM you can see is dead for 10 turns), FLARE x2.
  - **BRUTE:** HEAVY HANDS (takedowns last 60 turns, and work from the front if the patrol hasn't seen you).
    DARTS x3 (the nearest patrol you can see, within 10, is out for 15 turns), MED KIT x1.
  - **RUNNER:** SPRINTER (the way-out ALARM is 50% longer). NOISE x3 (throw it up to 6 cells, then the patrols near
    where it lands go to look), FLARE x2.
  - **Dropped for now: CHARGE / FRAG** (Greg): explosions don't break objects yet, so DARTS took its place. The FRAG
    code is still there; no loadout carries it.
- **The ALERT meter** (Greg, 2026-11-24; built the same day). Being seen doesn't hurt. It fills a meter in the header
  (`ALERT ■■□`), one meter for the whole run.
  - +1 when a CAM gets a good look, or when a patrol first spots you (it still chases).
  - **Full (3): the alarm trips.** The patrols head for you, the backup timer starts (20 turns, then a patrol comes
    in by the stairs), and the meter empties.
  - **It fades:** -1 after 30 turns of nobody seeing you.
  - **A takedown by hand clears it.** So does the terminal's ALARM OFF. (DARTS don't clear it.)
  - **INT goes only to contact:** a patrol catching you, the SCANNER's beam, a clock running out.
  - **The SCANNER is a hazard now:** its beam burns you (-1 INT) and doesn't raise the meter.
  - Ideas: passives that make the meter longer (`S.heatMax`).
- **Built in the game's shapes, to port over** (Greg, 2026-11-24: "not reinventing the wheel"). Still one file, but:
  - **Gear:** `SNK_ITEMS`, the shape of `data/mods.js` `ITEMS` (`key`, `name`, `rarity`, `desc`, `tip`), with its
    numbers on the entry. What each does: `GEAR_USE[key]` (as the game's effects live in engine/, by key).
  - **Passives and loadouts:** `SNK_CHIPS`, chip lines in `data/chips.js`'s shape (`[name, group, rarity, power,
    desc, face, tip, numbers]`). Passives are group `snkp` (NP1-NP4); loadouts are KITs, group `snkk` (NK1-NK4),
    like the game's KNIGHT and CARE PACKAGE (`kit: 1`), with their passive and gear on the line. Code checks a passive
    with `pass('NP3')` and reads its numbers from there. Power, faces and rarities are first guesses.
  - Porting: the items go to `mods.js` (names can grow to 15 characters there), the chips to `chips.js` (a group or
    two for SNEAKERNET), and `GEAR_USE` / the `pass()` spots become engine hooks.
- **Dev-styled UI for what will change** (Greg, 2026-11-24): screens the game will redo get plain HTML dev forms, not
  the grid. First one: the LOADOUT pick at the start of a run (scrolls, full text for each passive and item).
- **CUSTOM loadout** (Greg, 2026-11-24; built the same day): the form has two tabs, PREDEFINED and CUSTOM. CUSTOM is
  2 passive dropdowns (not the same one twice) and 2 gear dropdowns, each showing its text once picked. A gear slot
  gives the item's `stack` (what a preset gives: DARTS 3, FLARE 2, MED KIT 1...); the same item in both slots, twice as
  many. No FRAG. Custom gets 2 passives to the presets' 1, so it's the stronger pick for now. Your picks and the tab
  are remembered.
- **ACTIONS: the tray's one contextual button** (Greg, 2026-11-24; built the same day). It replaced USE and PEEK.
  It lists everything you can do right there: what you stand on (stairs, a way out, a vent), a station or an open
  door beside you, a PEEK each way there's an edge to lean round, a CAM or SCANNER to wreck (SABOTEUR). With one, the
  button is that thing (`[ PEEK ► ]`, `[ DOWN ]`); with more, `[ ACTIONS 3 ]` opens a menu. Enter does the same.
  **PEEK is contextual now:** only by a door, or where a wall beside you ends, and only if leaning shows 3+ new cells.
- **The STICK is the default control** (Greg, 2026-11-24): the neatest, but the most hidden. To do: make sure people
  know about it (not now).
  **Decided (Greg, 2026-11-24):** the default stick is drawn as STICK 12 (kites + arrows, `dist/lab/stick_mockups.html`).
  On a touch screen, STICK 3-13 are drawn half again as big (they were small on a phone); the walk distance is the same.
- **Phone pass, built 2026-11-24** (Greg's playtest on a phone):
  - **Tap snap:** one cell is hard to hit with a finger. On a touch screen, a tap that isn't right on something takes
    the nearest thing worth tapping (anything but floor and walls) within `TAP_SNAP` (1.5 rows: about 3 cells across).
    A step drops what you'd tapped.
  - **Lockdown, a light pass:** no text selection, no long-press callout, no tap flash, no pinch zoom on the board.
    The game will need its own; redo it there.
  - **The tray is four across** (SWIPE and the sticks): `[WAIT] [ACTIONS] [GEAR 1] [GEAR 2]`, boxes 9 wide. On a touch
    screen, ACTIONS (when it would do its one thing) and the gear take two taps, as the game's buttons: the first
    picks it (lit, AGAIN, and the message says what it does), the second does it. WAIT is one tap. A mouse or a key:
    at once. CLASSIC, TRACKPAD and ZONE PAD keep the old tray.
  - Not done, left as is for now: the terminal's popup nearer the buttons; the [?] legend down in the tray; the
    actions that show on the info card (LONG ARM's GRAB).
  - **The backup clock** (a tripped ALERT) is now enough to get out from where you are, and half again (`tripTurns`:
    `OUT_PACE`), never under 20. The way-out ALARM already was (1.5 times the way out, plus 10).
  - **2 kinds of gear, at most** (`GEAR_SLOTS`). RE-UP and VENDING only ever topped up what you carry; TURNCOAT's
    UNIFORM now only comes if you have room.
  - **CHIP RACKS** (◊, a station): you find more passives on the floors. About 1 floor in 2 (`CHIP_CHANCE`). It offers
    2 you don't have; take one and it's yours for the run. No cap on how many you hold.
  - **YOUR KIT:** tap your kit's name in the HUD: your passives and gear, to read.
- **Decided (Greg, 2026-11-24):** you walk over a LOOT CACHE, a RE-UP, a BAG SWAP and a CHIP RACK, and USE them on
  them or beside them. The machines (VENDING, COFFEE) and the TERMINAL in its wall still stop you.
- **Unseen, built 2026-11-24** (Greg): one place decides if a watcher that has you in view sees you (`spotted()`):
  - **FADE** (passive, epic): the moment a CAM or a patrol would see you, you fade instead: unseen 10 turns, then 75
    to charge again (Greg: 50 to 100).
  - **STILL** (passive): wait 2 turns in a row somewhere dark and nothing sees you, till you move.
  - **SHADOW** (passive): in the dark, only something right next to you sees you.
  - **GLITCH** (passive): CAMs never see you.
  - **CLOAK** (gear, 1): unseen 5 turns; a takedown or using a station breaks it.
  - Unseen, the @ goes grey. Contact still counts: a patrol walking into you, the SCANNER's beam.
- **TAGGED, reworked (Greg, 2026-11-24):** marks stay on the unit. Tap a patrol, guard or drone you can see, then TAG
  (the info card). From then on you see it live, through walls, with an arrow the way it faces (a blue wash on it).
  3 at once; a 4th drops the oldest. CAMs you've seen stay marked, as before.
- **Set floors: EPISODE 1 and THE BBS** (Greg, 2026-11-25; built the same day). DIALUP's quest (docs/NEW_USER.md),
  to try out in the demo, kept apart from the game's styles.
  - `?seed=TRAINING` or `?seed=BBS`, or the dev panel's buttons. The floor viewer lists all four floors.
  - The floors are made by hand (`setFloor`: rooms, dark areas, signs, stations, CAMs, units, ducts, a captcha).
  - New tiles: a sign `¶` (a rule, set in a wall; tap it to read) and an AFK avatar `☺`.
  - New units: a dumb GUARD (`dumb`: it never looks about) and SYSOP (`§` in red, Greg 2026-11-25: was `@`, too like you). SYSOP seeing you, or touching you,
    is BANNED at once, and he can't be taken down.
  - In training, a catch or a full ALERT puts you back where the last beat started, and the ALARM never hurts.
  - THE BBS: you bring the envelope `✉` in; the payload's cell is the REGISTRATIONS tray, and stepping on it drops the
    envelope. No alarm follows.
- **The cover line** (Greg, 2026-11-25; built the same day). Step into cover and the message line says so: "desks:
  half cover." (next to low cover: it only hides you from a watcher on its far side) or "a plant: full cover." (in a
  plant: hidden unless something's right by you). It speaks once, not on every step along a row of desks, and only if
  that turn had nothing else to say. `coverNote`. Dropped for now: HUD shields, or a COVERED / EXPOSED check, because
  the line is enough.
- **To retune later (Greg, 2026-11-24):** GUARDs came on top of the patrols, and THE VAULT feels dense with units now.
  Keep it for now; look at the counts again once more is in.
- **Decided (Greg, 2026-11-24):** a LOOT CACHE you take from is gone (its cell is floor again). With REMOTE (was BACKDOOR), every
  terminal you've seen and can still hack stays lit on the map, out of sight too; a spent one dims as before.
- **Ten more passives, built 2026-11-24** (NP5-NPE; see `SNK_CHIPS`): LOW PROFILE (seen at 60% range), NIGHT EYES
  (dark sight 7 → 9 → 11 the longer you're in the dark), TURNCOAT (a takedown gives +1 UNIFORM), KNEE PADS (duct steps
  1 turn), EARS (patrols within 6 show through walls), DODGE (50%: a grab or the SCANNER misses), COOL HEAD (ALERT
  meter 5), TAGGED (watchers you've seen stay marked, dimmed, a patrol with the way it faced), REMOTE, was BACKDOOR (tap any
  TERMINAL you've seen, anywhere on the floor: HACK), SABOTEUR (wreck a CAM or the SCANNER: step into it, or WRECK from
  beside it). And SPRINTER now also makes every second step in a row free (nothing else moves); anything else costs a
  full turn and starts the count again, so moving never locks you out of an action.
- **Every popup is a dev popup now** (Greg, 2026-11-24): the stations (TERMINAL, LOOT CACHE, RE-UP, BAG SWAP), the
  ACTIONS menu and the help are plain HTML over the game, like the LOADOUT form: any length of text, scrolling. Once the
  options and their limits settle, they come into the game in its own UI.
- **The terminal's pool** (Greg, 2026-11-24; built the same day). Each terminal offers 4 commands from a pool (its own
  draw from the seed: the same terminal, the same list): CAMS OFF, ALARM OFF / DELAY, MAP, LIGHTS OUT, LOCKDOWN (every
  patrol and guard frozen 15 turns), FIRE DRILL (patrols head for the nearest way out, 10 turns), RECALL (the patrol
  nearest you walks off the floor), REVERSE BELTS (warehouse floors), FRIENDLY CAMS. A command only shows where it means
  something. **ROOTKIT** (a passive): every terminal offers all of them. (ROOT is still the 2-picks one.)
  - **PHONE RING** (Greg, 2026-11-24; built the same day): pick it, and every room you've seen shows a phone (`#`).
    Tap one (anywhere in that room) and the nearest patrol or guard, by walking distance, goes to answer it, then back
    to its round. Esc: no call.
- **FRIENDLY CAMS** (Greg): the floor's CAMs don't raise the ALERT, and you see what they see, live (their view is
  green). What you see through them counts as seen: BLINDER, JAMMER and LONG ARM work through them. (DARTS don't: a
  dart needs a line from you.)
- **BLINDER** (gear, Greg): blind the nearest patrol or guard you can see, 10 turns. Blind, it sees nothing, stumbles
  a step now and then, and you can take it down from any side. Not CAMs or the SCANNER. (Shown in the rare color.)
- **GUARD** (`G`, a new unit, Greg): stands its post a few cells off the way through, looking at it, and looks about
  (ahead, left, ahead, right). Seeing you, it gives chase, then goes back to its post. One per generated floor.
- **LONG ARM** (a passive, Greg): take loot you can see from any distance (through a friendly CAM too): a LOOT CACHE,
  or the payload itself (the ALARM's length then counts from where you are). Tap it, then GRAB.
  **Decided (Greg, 2026-12-04):** it uses stations too: tap one you can see, then USE (a TERMINAL: HACK). Not the
  TELEPORTER or the COFFEE, which take you standing there. REMOTE keeps what LONG ARM can't do: any TERMINAL you've
  seen, from anywhere, out of sight too.
- **Fixed:** since SPRINTER went in, taking the payload left it on the map and didn't clear the backup timer (a
  comment had swallowed the line). Now one function, `takePayload`.
- **Notes, 2026-11-24 (Greg):**
  - **Decoy loot is a passive,** not gear: taking the payload, the ALARM waits a few turns before it starts (more
    time to get going). Built (batch J: sneakernet/data/chips.js).
  - **PEEK and plants:** plants don't block sight (yours or theirs: `see: 1`), so there's nothing to lean round; no
    peek from inside or beside one is needed.
  - **Noise:** your footsteps make no noise; no crouch or sneak mechanic, and it may not need one. Bombs and the like
    could make noise, later.
  - **Set pieces and room types come next** (Greg will have Claude work on them soon): THE ROOF and its hoverpad, the
    wall-mounted SCANNER room, and the set-piece ideas above (THE ORACLE, THE PUSH ROOM, THE BREAK ROOM, THE CEO'S
    OFFICE, THE TRASH, A DATA MINE, A STAIRCASE MADE OF CABLES; security pieces like the SWEEP, TRIPWIRE, PRESSURE
    TILE, CAPTCHA DOOR, HONEYPOT).
- **Set pieces and rooms: the batches** (Greg asked, 2026-11-24; Claude builds them in order, one commit each.
  "Claude's take" marks a call made without Greg, to check):
  1. **Rooms:** THE BREAK ROOM (a vending machine: trade loot CR for gear; a coffee machine: +1 INT, but loud, +1
     ALERT), THE CEO'S OFFICE (a big desk, the best loot cache, a CAM inside).
  2. **Floor security:** PRESSURE TILE (in halls, seen only close up; step on one: +1 ALERT and the nearest unit comes
     to it), CAPTCHA DOOR (a locked door; ACTIONS: pick its glyph out of 4; the right one is on a STICKY NOTE in another
     room; wrong: +1 ALERT and they shuffle).
  3. **Things that move:** HONEYPOT (now and then a loot cache is a mimic: it wakes into a slow `M` that chases you and
     hits for 2 INT), FLEA (gear: a scout bot; see the meat notes below).
  4. **The chutes:** not ways out any more. Every chute drops you into THE TRASH, a room on the floor below; you can't
     go back up it. Junk to hide behind, a cache of mostly junk.
  5. **Floors:** THE DATA MINE (a building: dark, lots of halls and ducts, lots of loot), THE LAYER (a vault floor like
     a game layer: one big room, little rooms inside it like nodes; one holds the payload).
  6. **THE ROOF** (above F1; see Special floors).
- **All 6 batches built 2026-11-24.** What came out, and Claude's takes to check:
  1. **THE BREAK ROOM** (about 1 floor in 6): a vending machine `V` (30 CR of loot a go, for +1 of a gear you carry;
     use it as often as you can pay; the end screen's loot is what's left) and a coffee machine `c` (+1 INT, +1 ALERT),
     a table. **THE CEO'S OFFICE** (about 1 in 9): a mid-size room, a desk, a plant, a cache of rich finds (95-160 CR),
     a CAM on the far wall. ACTIONS now lists every station beside you.
  2. **PRESSURE TILES** (`¤`, about 1.4 a floor): on the halls of the way through; you spot one within 3 cells (or by
     FLARE). **CAPTCHA DOORS** (`?`, about 1 floor in 5): a CEO's office if it has one door, else a side room; the
     sticky note `n` is in another room (tap it in sight to read it). Claude's take: a patrol passing through opens it,
     and an open door stays open, so you can slip in behind one.
  3. **HONEYPOT** (about 1 floor in 14): a loot cache that's an `M`; it comes for you anywhere on the floor, a step
     every other turn; takedowns, DARTS and BLINDER work on it. **FLEA**: in the custom loadout's gear list; drawn `f`.
  4. **THE TRASH**: on the vault floor (390 in 400); F2's chute lands you in it (no trash room: at the stairs). Claude's
     take: F1 has no chute; the chute is a shortcut down now, not a way out.
  5. **THE DATA MINE** (1 building in 10): about 66 hall cells a floor (an office: 46), 4 ducts, 3 or so caches, about
     1 room in 5 lit. **THE LAYER** (about 1 vault floor in 5; the dev panel's building list has it): **laid out as a
     game layer, to the cell** (Greg, 2026-11-24: match the layers; the first try's nodes were Claude's guess, a 4 x 3
     grid nudged off true). 4 x 4 nodes, each a 7 x 5 tile, gaps of 2 across and 1 down (TILE_W, TILE_H, GAP_X, GAP_Y;
     x 1 + col * 9, y row * 6): 34 x 23, the whole board, so no room is left over (the 2 spare columns are a hall down
     each side). A tile's border is the node's walls; its 5 x 3 inside, where a layer draws the glyph, is the floor.
     8 to 12 nodes on cells drawn at random, the rest empty open floor, as a layer (Greg: not every cell has one;
     the game: n at most 12, CONFIG.maxNodes). The payload's node is the farthest from the stairs. **The empty cells**
     (Greg, 2026-11-24) get set pieces: a layer floor is OFFICE (plants to hide in, a pair of cubicles, pillars,
     benches, or bare) or INDUSTRIAL (about 1 in 3: a whole cell a 7 x 5 block of machinery, about 2.5 a floor; else
     pillars or benches).
  6. **THE ROOF**: up the stairs `▲` in THE RING's bottom right. A parapet `▓`, AC units, roof vents (low cover), a
     water tank, antennas; the stairwell hut; the hoverpad `H`. CALL HOVER on the pad (+1 ALERT, and everything up
     there heads for the pad), 6 turns, then BOARD: out (a clean job if nobody saw you). Two searchlights (CAMs on the
     parapet) and a DRONE `D` looping the roof. Claude's take: it's lit (night, but open sky). In the dev panel's floor
     list and the floor viewer (THE ROOF) since 2026-11-24.
     **Round 2** (Greg, 2026-11-24: "is the roof randomized at all?" It was only its cover): now from the seed,
     - **its shape:** the board less 0 to 2 corner notches (an L, a step: 2 roofs in 3);
     - **its edge:** parapet with 2 to 4 gaps of **open edge** (`▁`, red). Step off one and you **fall**: the run's over
       (Greg's). Patrols and drones never go there;
     - **its kind:** PLANT (AC units, a cooling tower, the tank), GARDEN (planters to hide in, benches, statues), SOLAR
       (rows of panels `≡`: low cover, lanes between), MIXED;
     - **the hut** near any corner, **the pad** well away from it, **1 or 2 sheds** (little rooms with a door: a cache,
       a terminal or a re-up inside);
     - **watchers by size:** a full roof 2 drones (an outer and an inner loop) and 3 searchlights; a notched one 1 and 2.
- **From the meat notes** (Greg, filed 2026-11-24):
  - **Already built:** watchers you've seen stay marked, even from another room (the TAGGED passive; the note
    suggests it for everyone, so maybe it's not a passive); PEEK into a door you walk up to, as an action (ACTIONS).
  - **The way in as a map:** a map like a normal layer, with glyphs you walk round; the glyphs are rooms you go into.
    Maybe it even is a layer you were just in: ICE you broke isn't there, or you know which room is the "real" node,
    and that's where the loot is. Also: a map that looks like a deck, somehow.
  - **Pause a CAM's turning** (gear or a terminal command).
  - **Ducts toned down** when you're not in them (you see through them, over the rooms).
  - **Effects:** tech blobs, or wires.
  - **Wires you can cut:** a simpler way to kill the power than a terminal's LIGHTS OUT, maybe from range with a weapon.
  - **The STICK, more squared off.** Taps: tap yourself to USE (not wait); tap anything that's not something to wait.
  - **MIMICS,** more hacker themed: a loot node that turns into a slow enemy that chases you and hits hard. Rare.
  - **Training:** it's going to need one (with teaching the stick).
  - **FLEA** (gear): a tiny CAM bot you let go. It moves 3 cells a turn and scouts ahead for you; nothing sees it. It
    stops to watch a patrol or a CAM when it finds one. Let go, it heads the way you were going; it goes under doors,
    keeps out of ducts, and otherwise wanders a little at random.
- (The passive ideas from round 2 are all built: TAGGED, REMOTE (was BACKDOOR), LOW PROFILE, NIGHT EYES, SPRINTER's free step,
  TURNCOAT, KNEE PADS, EARS, DODGE, SABOTEUR. So are both terminal ideas, REVERSE BELTS and FRIENDLY CAMS, and the
  contextual PEEK. PEEK from inside a plant: dropped, plants don't block sight, so there's nothing to peek round.)
- **Loadouts (later, just ideas):** a mix of passives plus 1 or 2 gear items. Unlocked by playing SNEAKERNET, or in the
  main game. Could need its own deck-style screen, or sit at the bottom of the deck as chips.

### Open questions answered (Greg, 2026-11-25)
- **Patrols after the payload: one cell a turn** (built 2026-11-25). They were 2, so you couldn't outrun them; now
  they just stop resting (a step every turn, not every other). Greg: the hard part is really the way-out timer, but it's
  had its changes already; leave it here.
- **HONEYPOT, for later:** it opens when you try to use it or step on it. With jump-scare effects when it goes off.
  Maybe a FLEA sets one off too, or other things.
- **Guard and patrol counts:** still fine; tune once SNEAKERNET is in the game.
- **The terminal popup on a phone, and the like:** adjust once it's in the game, with the real UI.
- **The deck band:** it ties into the skill tree; worked through with it (`docs/SNEAKERNET_KIT.md` is the list of
  every passive and gear, to make notes on).

### From the meat notes, 2026-11-25 (Greg): the batches
Filed from `docs/meat_notes.md`. The actionable ones are in batches; Claude builds a batch when Greg says, one commit
each. The rest are for discussion, below them.

**Batch A: fixes (small).**
- [x] **A1. Tapping a thing right next to you.** It tried to step there instead of showing its info, on a phone too.
  An `n` sticky note next to your `@` couldn't be read. **Decided (Greg, 2026-11-25):** no tap-to-step at all. The
  stick, swipe, the pad and the keys move you; a tap is always its info card. Done 2026-11-25.
- [x] **A2. Read a sticky note from ACTIONS** when you're next to it (READ NOTE; no turn). Done 2026-11-25.
- [x] **A3. PEEK doesn't show where it should.** Done 2026-11-25.
  - Between two walls at a corner: Greg stood with a room above and a room below him, at their corners (a room
    inside a room, maybe breaking the rule), and got no PEEK.
  - Round a hall's corner: no PEEK either. Look at `look()`'s `peekDirs` rule.
  - **What it was:** PEEK showed only when leaning out showed 3 or more cells you couldn't see, walls included. A
    dark hall's corner seldom does: you see 1 or 2 cells round it already, and in the dark you see 7 across but only 3
    or so down. Now it counts open floor only: 2 cells in a room (`PEEK_MORE`), 1 in a hall. Over 25 seeds, at the
    hall corners where leaning shows anything, PEEK went from about half to 263 of 273. Between two rooms' corners
    (THE LAYER's gaps, 30 floors) it was fine already: 487 of 493. Where it's missing there, there's nothing new to
    see (most often, the room past the corner is dark).
- [x] **A4. The fire exit's button says EXIT** (ACTIONS, the tray). Its info card still says FIRE EXIT. Done
  2026-11-25.
- [x] **A5. Taps for WAIT and ACTIONS** (done 2026-11-25; double tap: 350ms, `DOUBLE_TAP_MS`) (Greg, 2026-11-25; the rules are Claude's take, to check):
  - Once on any cell: its info card (no tap-to-step since A1).
  - Twice (about 300ms, the same cell) on something that's no use (floor, a wall): WAIT.
  - Twice on something useful (a unit, a station, a CAM, a door, a note, the stairs): just its info, no wait.
  - Once on yourself: your info card (it's a WAIT now). Twice on yourself: ACTIONS (its one thing, or the menu), or a
    WAIT if there's nothing to do.
  - The tray's WAIT button stays.

**Batch B: new passives and gear.**
- [x] **B1. A passive that lights up the loot.** When you reach a floor, its LOOT CACHEs show, and they stay lit when
  you can't see them. A HONEYPOT doesn't light up (it's a mimic). Names: SCAVENGER, LOOT RADAR, MAGPIE. **Built
  2026-11-25 as MAGPIE** (`NPL`, rare), in the custom loadout and the chip racks.
- [x] **B2. ECHO.** The whole floor, without a FLARE, but as scrambled letters: you see the shapes (where the rooms
  and halls are), not what's in them. A passive, or maybe an upgrade that's always on. **Built 2026-11-25 as a
  passive** (`NPM`, rare). Claude's take: only the outlines scramble (walls, doors, halls), and the letters shift
  each turn; a room's inside stays blank, so you see where the rooms are, not what's in them. Filled in, it was a
  wall of letters.
- [x] **B3. A counter to PRESSURE TILES.** All three, built 2026-11-25. TILES OFF: every tile on the floor, dead and
  shown. JAMMER: also kills the tiles you've found within its range (it works with no CAM in sight, then). FLEA:
  disarms a tile it runs over. Greg's options, any of them:
  - the FLEA disarms one it crosses;
  - what works on CAMs knocks them out too (JAMMER, EMP);
  - a TERMINAL command: TILES OFF (this floor's pressure tiles, for good).

**Batch C: feats (when SNEAKERNET goes into the game; the game's feats are `data/feats.js`).**
Built in the demo 2026-11-25 (`SNK_FEATS`, in the game's feat shape, so they port as lines). The demo keeps its own
record in the browser (`neon.sneakernet.record`). A feat says so on the message line, and YOUR KIT lists them all, done
or how far. The training counts only for its own feat, as the game's practice runs don't count.
- [x] **Hidden till SNEAKERNET is unlocked,** mostly (the merge: shown once it's open or you've played EPISODE 1). (The game's side: on the port.)
- [x] **I LIVE HERE:** hide in a plant for 20 turns in a row.
- [x] **SNAKE** (a title): 30 takedowns, all told. Claude's take: takedowns by hand only, not DARTS.
- [x] **Hide in a box:** built as CARDBOARD (10 turns in a box: sneakernet/data/feats.js).
- **Decided (Greg, 2026-11-26): no more feats till the merge.** Once SNEAKERNET is in NEON, add a few more (hide in a
  box among them).
- [x] (built with the merge: FIRST JUMP, FREE YOUR MIND, BELIEVE, THE DOOR, WHITE RABBIT) **Escape feats, for the merge (Greg, 2026-11-27):** one for getting off THE ROOF, maybe an extra one for
  jumping off it (a ROPE or GRAPPLE at LVL 2, off THE EDGE), and maybe more for the other ways out. Greg: Matrix
  quotes would be funny for one or both ("free your mind", "he's beginning to believe", "I can only show you the
  door"), and some of them should give titles. The list (Greg, 2026-11-27: these, no plain OFF THE ROOF one):
  - **NOBODY MAKES THE FIRST JUMP:** fall off THE ROOF (the run ends). A joke feat for the fall, so the jump has a
    setup.
  - **FREE YOUR MIND** (title THE ONE): jump off THE EDGE and get out.
  - **BEGINNING TO BELIEVE:** jump off and get out, having fallen before (NOBODY MAKES THE FIRST JUMP first).
  - **I CAN ONLY SHOW YOU THE DOOR:** out the way you came in (LEAVE), with the payload, nobody saw you.
  - **FOLLOW THE WHITE RABBIT** (title WHITE RABBIT): down THE CHUTE into THE TRASH.
  - Other titles to give out: RED PILL, OPERATOR.
- [x] **PEOPLE MOVER:** ride belts 50 cells, all told.
- [x] **The training:** READ THE RULES, title NEW_USER, for finishing EPISODE 1.

### The kit and the tree: the build batches (2026-11-25)
From the kit talk (`docs/SNEAKERNET_KIT.md`: the decisions; `docs/mockups/sneakernet_tree.html`: the tree, SYMMETRIC;
`docs/mockups/skilltree_ui.html`: the screen). All in the demo first. Claude builds a batch when Greg says, one commit
each, in this order: each one leans on the ones before it.

**Batch D: the way out (the reinforcement alarm).** Six skills lean on it, so it goes first.
- [x] **D1. The ALARM brings security, it doesn't kill you.** Done 2026-11-25: a patrol in by the way in (F1 your
  door, below that the stairs), walking to where the payload was (or the stairs down), then one every 10 turns
  (`REINF_EVERY`), 6 at most a floor (`REINF_MAX`); the HUD counts BACKUP IN. The TIMED floor clock does the same.
  Not in the training or THE BBS. The clock stays; when it runs out, nothing hurts you.
  Instead, every 10 turns after you take the payload a new patrol or guard comes onto your floor. Maybe a new unit
  that comes in and heads for the vault, then after you (Greg's idea).
- [x] **D2. Units come onto a floor by the stairs** (D1's reinforcements; later SOCK PUPPET, PAGER). A unit can move
  between floors: walks to the stairs, takes them, carries on. A patrol that ends up off its round walks back to it,
  across floors too; a guard stays where it is. Done 2026-11-25: they come in by the stairs (D1). Walking between
  floors waits for SOCK PUPPET (H7), the one thing that needs it.
- [x] **D3. The FIRE EXIT's pay cut goes** (done 2026-11-25: it was only ever in the end line) (Greg: don't punish the only exit that works; hurting, it's the sensible
  way out).
- [x] **D4. ALARM DELAY** (done 2026-11-25: +20 on the count to the next) (the TERMINAL command) holds off the next reinforcements.
- [x] **D5. Play it, then tune:** is getting back to your door now reasonable? (The reason for all of D.)
  **Decided (Greg, 2026-11-27): good enough for now.** He played some and got back out to the exit, so it is at
  least possible. Fully leveled it will be easy to get out, and that is fine: careless, you can still die. No
  thorough playtest now; maybe its own test runs later.

**Batch E: the passives that are built, brought in line.**
- [x] **E1. NIGHT EYES:** its full 11 in the dark at once. Done 2026-11-25.
- [x] **E2. SABOTEUR:** wrecks a PRESSURE TILE you've found, from beside it. Done 2026-11-25.
- [x] **E3. STILL:** anywhere, after 3 turns still (was the dark only, after 2).
- [x] **E4. ECHO:** also patrols within 5 cells, through walls, dimmed (the old EARS, shorter).
- [x] **E5. EARS becomes PAGER:** a unit that spawns, comes onto your floor or wakes shows in its colors for 1 turn,
  wherever it is, then greys out (needs D for the spawns).
- [x] **E6. TAGGED:** no limit; a tagged unit that's out shows its z; every one you knock out is tagged by itself.
- [x] **E7. SPRINTER splits:** the free second step stays SPRINTER (an augment); the longer alarm is HEAD START (a
  skill: `NPN`). Done 2026-11-25 (E3-E8); the training's chip rack offers ECHO or TAGGED now (ECHO shows the patrols
  near you, as EARS did).
- [x] **E8. HEAVY HANDS splits:** I, takedowns last 60; II, from the front if it hasn't seen you.  (II is `NPO`.)
- [x] **E9. LONG ARM:** KNOCK from a distance too (after G1), and with SABOTEUR wreck anything you can see. The WRECK
  is done 2026-11-25 (tap a CAM, the SCANNER or a found tile you can see: WRECK); the KNOCK too (tap a wall you can
  see: KNOCK there).

**Batch F: the TERMINAL, in packs.**
- [x] **F1. Slots:** BASICS (free: MAP, ALARM DELAY, PHONE RING) gives 2; each pack you own (SECURITY, FACILITIES,
  ADMIN) gives 1 of its own; plus the BONUS, 1 random command not on the list, owned or not, always. Done
  2026-11-25 (`TERM_PACKS`, `termOffer`): the same terminal, the same picks (the seed). ALARM split in two: ALARM DELAY
  (BASICS, once you have the payload) and ALARM OFF (ADMIN, before it). Set floors keep their own lists. Till the
  tree (J) you own every pack. Before the payload BASICS is often just MAP (DELAY needs the payload, PHONE RING two
  rooms you've seen).
- [x] **F2. ROOT** 2 picks (as now). **ROOTKIT:** every command you own, plus the BONUS.
- [x] **F3. FACILITIES** is down to LIGHTS OUT and FIRE DRILL (PHONE RING went to BASICS): a third command, later?
  Done: REVERSE BELTS, a command that was in no pack.

**Batch G: new things to do, and on the map.**
- [x] **G1. KNOCK** (an action anyone has): beside a wall, like PEEK; patrols near come to look. **LOUD KNOCK:** it
  carries farther.
- [x] **G2. CARDBOARD BOXES** on the map: anyone hides in one, like a plant. **BOX WALK:** walk in it (seen moving:
  caught). The box feat (Batch C) can go in.
- [x] **G3. Locked doors** past the CAPTCHA, always with a way through. **LOCKPICK:** 3 turns beside one.
- [x] **G4. DEADBOLT:** a door you close behind you takes them 5 turns to get through.
- [x] **G5. KEYHOLE:** PEEK at a door shows the room behind it only with this skill (the demo does it for everyone
  now).
- **Batch G, done 2026-11-25** (one commit). The numbers: KNOCK reaches 8, LOUD KNOCK 14, as a NOISE (the cones'
  measure: rows count double); not in the training. Boxes: 1 or 2 a floor, in a room against a wall, off the way and
  the patrols' rounds (about 1 a floor over 40); the CARDBOARD feat (10 turns in a box). Locked doors: a closet's
  door, half the floors that have one (a dead end, so never the way through; about 1 floor in 10), red; from inside
  it opens; LOCKPICK opens it or a CAPTCHA DOOR in 3 turns; patrols can't. DEADBOLT: CLOSE DOOR bolts it, 5 turns for
  whoever comes. KEYHOLE: no PEEK at a closed door without it. Passives: LOUD KNOCK `NPP`, BOX WALK `NPQ`, DEADBOLT
  `NPR`, KEYHOLE `NPS`, LOCKPICK `NPT`. Boxes and locks use their own seeded draws, so the seeds' floors didn't change.

**Batch H: the new skills and augments.**
- [x] **H1. TOUGH:** +1 INT (5).
- [x] **H2. DUCT RAT:** the ducts within 5 show; drop into one from anywhere over it (out only at a vent? open).
- [x] **H3. LOADING SCREEN:** the whole floor wipes in for a moment as you arrive.
- [x] **H4. WIRETAP:** every patrol within 9, live, through walls.
- [x] **H5. BOUNCER:** a patrol that walks into you goes down instead (no INT). The STILL + BOUNCER combo.
- [x] **H6. SPAM:** once a floor, fake @s all over it for 8 turns; anything that sees one goes after it.
- [x] **H7. SOCK PUPPET:** swap places with the last unit you knocked out, any floor, no limit (needs D2). A patrol
  waking from a takedown needs a way back to its round (it would jump there now: `patStep`).
- **Batch H, done 2026-11-25** (one commit). TOUGH `NPU` (the INT max is `S.intMax` now); DUCT RAT `NPV` (ducts within
  5 known; DROP IN from ACTIONS over one; out only at a vent); LOADING SCREEN `NPW` (the floor wipes in and out over
  1.6s as you arrive: draw only, nothing's marked seen. **Changed (Greg, 2026-11-26; built): it wanted more as an epic
  augment.** A stairs you've seen (up, down, to THE ROOF) is now a live camera too: all round, as far as a lit
  room, stopped by walls, so its room stays in view the whole time, units and all. Good for scouting your way back
  out. **Changed the same day (Greg):** every stairs on the floor was too much; only ones you've seen, any way that
  marks the map (you, a FLEA, a BUG, a PEEK, a friendly CAM). The flash doesn't count (it marks nothing). The other ideas, kept
  for later: the units you saw in the flash leave a dim ghost; or ACTIONS: RELOAD, once a floor, flashes it again);
  WIRETAP `NPX` (9, live, red); BOUNCER `NPY`; SPAM `NPZ`
  (ACTIONS, once a floor: 6 decoys, 8 turns); SOCK PUPPET `NP0` (ACTIONS: your last KO, from a takedown, DARTS or
  BOUNCER). Every knockout goes through `knockedOut` (TAGGED tags it; it's your last KO). A waking patrol now routes
  back to its round (no jump). One moved to another floor walks to the stairs and takes them (`walkHome`); floors
  you're not on stand still, so it waits there till you're back. A guard's post is where it wakes. This is D2's
  walking between floors too.

**Batch I: gear.**
- [x] **I1. New:** HOLO DECOY, BUG (sight, as a FLEA's), SNARE (catches all that walk in, a few turns), EMP, ADRENALINE,
  GRAPPLE, ROPE (a hole to the floor below, the nearest good spot; the bottom floor: a sewer?), DRILL (a line of 5
  through walls; was BREACH).
- [x] **I2. FRAG becomes CHARGE** (FRAG is the game's gear).
- [x] **I3. LAG** (HEAD START's second gear, in BEACON's place): everything else moves every other turn, 6 turns.
  Claude's pick: Greg to say.
- [x] **I4. GEAR LVL 2,** two sets: QUIET (FLARE, SMOKE, UNIFORM, FLEA, JAMMER, CLOAK) and LOUD (EMP, DARTS, BLINDER,
  NOISE, GRAPPLE).
- **Batch I, done 2026-11-25** (one commit). The new tools, names 7 at most (the tray): HOLO (thrown as NOISE; 10
  turns; the first patrol to see it raises the ALERT; one that reaches it, it's gone), BUG (ø: sees all round, live,
  counts as seen), SNARE (*: the first one in springs it, 6 turns, anything in it is stuck), EMP (CAMs and the SCANNER
  dead 12, patrols stunned 2), ADRENAL (ADRENALINE: 5 turns, every second step free), GRAPPLE (zip 6; LVL 2: USE it
  at THE TRASH to go up the chute. **Changed (Greg, 2026-11-26; built):** from anywhere in THE TRASH, not just the
  spot you landed: the chute's end is drawn `▴` (in the legend), aim the GRAPPLE and tap it, or USE), ROPE (down to the nearest clear cell below; not the bottom floor), DRILL (up to 5
  wall cells, the way you pick; noisy. **Fixed (Greg, 2026-11-26):** a hall has no walls of its own, it's floor cut
  through empty space, so a room wall by a hall is `#`, then empty, then the hall; the DRILL stopped at the empty cell
  and left a notch. It cuts both now. **Changed (Greg, 2026-11-26):** it runs its whole 5, across a hall and on through the wall
  past it; it keeps only the cuts up to the last floor it reached (no dead ends), and isn't spent if it reaches none), LAG (6 turns, they move every other one; **Decided (Greg, 2026-11-26):** kept). CHARGE: the
  name only (the key is still frag). LVL 2: each tool's lv2 numbers, on with its set (S.lvl2: the tree, batch J); the
  FLEA's tile disarm is LVL 2 now.

**Batch J: the tree itself, in the demo.**
- [x] **J1. REP and owning:** the demo keeps a pretend REP and what you've bought (`neon.sneakernet.*`), with a dev
  button for REP.
- [x] **J2. The tree screen:** the one Greg picks from `skilltree_ui.html`. **Picked (Greg, 2026-11-27): THE DRUM**
  (`docs/mockups/skilltree_drum_v6.html`), with its TOOLS tab, and THE LOADOUT beside it. **Decided: after the merge.**
  The demo keeps its dev forms (SKILL TREE, LOADOUT) through the merge; the two screens are made in neon's own parts
  (the text board, drawSubTabs, drawBox, the palettes) in a pass after it, not built twice.
  - **Round 2 (Greg, 2026-11-26):** he liked 2 (THE WEB: the most its own thing) and 4 (THE CHIP RACK: compressed and
    it still works). `docs/mockups/skilltree_ui_v2.html`: four takes on THE WEB, scrolling both ways (A THE BOARD, the
    deck's circuit board; B THE SKY, constellations; C THE LINES, a subway map; D THE SPREAD, the deck's cards), and
    one far out (E THE TOWER: a 3D wireframe tower in OFFICEVERSE 3D, a tree on each face). Greg's note on round 1:
    the web's links slid against its nodes as it scrolled (each placed from the scroll, rounded on its own); in round 2
    each layout is drawn once on a sheet and the view moves by whole cells. Rounded corners and ╱ ╲ in the links.
  - **Round 3 (Greg, 2026-11-26):** the tower is "super cool"; he likes THE LINES' color coding; not a fan of the lines
    in most (THE SKY too jagged, THE BOARD too smooth). Asked for: a glyph-sized bit of art per tree, in its middle;
    THE WEB again with a third zoom (a node in one cell) and links that don't jump about (dots, or `*`); more 3D, like
    a cube with a tree on five sides and a map on the sixth. `docs/mockups/skilltree_ui_v3.html`: A THE WEB (three
    zooms), B THE HIVE (a honeycomb: the cells touching are the links), C THE CUBE (the map on top), D THE SHAFT (up a
    lift shaft, a tree on each wall, a floor per tier), E THE GLOBE (five lands, you at the pole). Each tree has its
    color and an icon (5 by 2 up close, one glyph far off: ∞ ◎ ⌘ ♦ »); links are dots, • lit.
    `asxii_art/skilltree_web_v01.asxii.json`: A at its names zoom, for Greg to work on (links, nodes, icons layers).
  - **Round 4 (Greg, 2026-11-27):** THE WEB looks too much like a leaf; other systems with five parts? He liked the org
    chart and the network diagram ideas. `docs/mockups/skilltree_layouts_v4.html`, layouts only, drawn whole: A THE
    ORG CHART (you the CEO, departments, the capstone the corner office), B THE NETWORK (you the router; switch, two
    racks, a mainframe), C THE FLOOR PLAN (a wing per tree off the lobby, rooms down a corridor, doors open once
    owned), D THE DIAL (a safe's dial, rings per tier), E THE STAR (a pentagram, its lines the links).
  - **Round 5 (Greg, 2026-11-27):** he liked THE DIAL. One tree on screen at a time, laid out like a branch of the
    climb (root at the bottom, branches up either side, capstone at the top), the top of a dial whose middle is off the
    bottom of the screen. Drag sideways to turn it: the tree swings off, its nodes shrinking as in the tower, the next
    swings on, and it locks onto a tree when you let go. All five trees are buttons along the bottom, sliding as it
    turns. Not really a dial underneath: a sideways scroll with an effect. `docs/mockups/skilltree_dial_v5.html`,
    three takes on the effect: A THE DIAL (turns round a middle under the screen), B THE SLIDE (a scroll, the top
    leading, the pieces sinking in), C THE DRUM (the tower's turn, a face at a time).
  - **Round 6 (Greg, 2026-11-27):** THE DRUM, turned round: capstone at the bottom, root at the top, the trees' buttons
    up top too, as names (a tree's name is its root's). The tree you're on isn't in the list: its root drops out of
    it into place, and goes back up as you turn off. Every node in its tree's color; the rarity colors aren't
    important. Shorter roots: TERM: SECURITY and HEAD START are long; maybe QUICK, and TERMINAL or SECURITY.
    `docs/mockups/skilltree_drum_v6.html` uses SECURITY and QUICK (tree and root both). The demo and the game still
    have the old names: open, waiting on Greg's pick.
  - **Round 6b (Greg, 2026-11-27):** shorter names (in the mockup only so far): no TERM: on the commands (SECURITY,
    FACILITIES, ADMIN; their text says "unlocks TERMINAL commands: ..."), LOADING SCREEN is LOADING, LOW PROFILE is
    LOW PRO, HEAVY HANDS I/II are HANDS I/II. Brackets by kind: [skill], {augment}, (commands). Lit links are a bold *.
    Still to pick: carry the names into the demo and the game.
  - **Round 6c (Greg, 2026-11-27):** the icons tall and thin for the drum (3 across, 3 or 4 down, centered in the
    tree), and each one's far-off character should look like it (TOUGH's old barbell was an H that shrank to a ♦).
    Two each, with a picker on the page: LOOP tape loop § or hood Ω; ECHO ping or sonar ◎; SECURITY server ▤ or
    padlock ◘; TOUGH dumbbell I or shield ▼; QUICK chevrons » or bolt ↯. Greg drew his own set (ASCII, the file's
    last layer): far off, each is its middle character. The drum uses it.
  - **Round 6d (Greg, 2026-11-27):** where the tools show. The title is tabs, [ SKILLS ] [ TOOLS ]. TOOLS is the same
    drum; under each root its tools in unlock order (first buy, second buy, the LVL 2 its last row gives, then the
    three everyone has), in the tree's color, lit once you have them; a tap shows one on the card. Tapping a tree's
    icon on SKILLS puts the tree on the card: a line on what it's about, its tools, and [ SEE TOOLS ].
  - **Decided (Greg, 2026-11-27): LVL 2 is per tree.** A row 3 buy in a tree gives LVL 2 to all of that tree's own
    tools, and nothing else: no QUIET and LOUD sets reaching across trees, so each tree's tools are its own business.
    The drum mockup shows it. (The demo that still used the sets is retired.) Nine tree tools have no LVL 2 yet; the mockup's ideas (LV2_IDEA, marked "an idea" on the card): HOLO 16
    turns, BOX folds back up, BUG sees 12, SNARE holds 10, DRILL 8 cells, CHARGE 5x5, ADRENAL 8 turns, ROPE climbs
    back up, LAG 10 turns. And the everyone tools (FLARE, NOISE, MED KIT) are in no tree, so they'd lose the LVL 2
    FLARE and NOISE have now: open.
  - **Decided (Greg, 2026-11-27):** FLARE, NOISE and MED KIT come out of the gear unlocks: everyone has them from the
    start, so the TOOLS tab leaves them off. LVL 2 is one entry per tree ("LVL 2: EVERY LOOP TOOL", a row 3 buy), not
    a list; each tool's card has its LVL 2 on a line of its own (and its name gets a + once it's at LVL 2).
  - **Decided (Greg, 2026-11-27):** your first LVL 2, in any tree, also levels up FLARE, NOISE and MED KIT. Nothing
    on the skill screen says so; their own names and texts do: MED KIT+, +2 INT, not 1 (FLARE+: 11 turns, NOISE+: 10
    cells, as now). Still to do, in the demo, with the per-tree LVL 2: MED KIT gets an lv2 (int: 2); FLARE and NOISE
    leave the QUIET and LOUD sets; and a tool at LVL 2 shows a + and its LVL 2 numbers wherever its name and text
    show (the tray, the loadout form, SUPPLY DROP, VENDING, the gear list), not the fixed desc.
  - **Round 6e (Greg, 2026-11-27): LOOP is renamed HIDDEN.** LOW PRO (HIDE or HIDDEN; the mockup has HIDDEN, code
    HID) becomes the tree's root and its name; LOOP moves to LOW PRO's spot (row 1, the right branch, under SHADOW).
    In the drum mockup only; the demo and the game still have LOOP as the root.
  - **Round 6f (Greg, 2026-11-27): SECURITY is renamed HACK** (the tree and its root, code HAK). The trees, in the
    mockup: HIDDEN, ECHO, HACK, TOUGH, QUICK.
  - [x] **Into the demo (2026-11-27):** `dist/lab/sneakernet.html` has the names (HIDDEN the root with LOOP in its old
    spot, HACK, QUICK, FACILITIES, ADMIN, LOADING, HANDS I/II; the kits' texts; the packs' "unlocks TERMINAL
    commands"), LVL 2 per tree (`lvl2Now`: a key per tree with a row 3 buy, and `basic` for the first; `lv` asks
    `toolTree`; the tools' QUIET/LOUD tags gone), and MED KIT's LVL 2 (+2 INT). An old save with LOOP but not the new
    root gets the root. Checked: `tools/checks/lab_check.js` (GRAPPLE's LVL 2 by its tree now; MED KIT +1, +2 with
    basic). Not yet: a + on a tool's name at LVL 2 (the tray's names are 7 at most: MED KIT+ is 8), the nine LVL 2
    ideas, the drum and the loadout screens (the merge's).
  - **The LVL 2 ideas, Greg's take (2026-11-27):** all fine. BOX: pick up any box (yours or one you find: a found one
    can't leave its room now) and fold it out again elsewhere. ROPE: climb back up it, a chute you carry, both ways
    (strong: maybe one climb, or a turn or two to climb). CHARGE (it blows walls, CAMs and patrols in the 3x3 already;
    no kit or CUSTOM has it yet): not a bigger blast but a **mine**: use it, or lay it where you stand and it goes off
    when a patrol steps next to it. And a LVL 2 can just be more of a tool at the start, where bigger numbers aren't
    much use. How (Greg and Claude): the tray's CHARGE still blows where you stand; at LVL 2, ACTIONS (what can be done
    where you are) adds LAY A MINE (one charge). BOX the same way: on any box, ACTIONS: PICK UP.
  - **Decided (Greg, 2026-11-28): DRILL isn't LOUD** (no red tray button), and its LVL 2 is quieter too: heard
    within 4, not 8 (`lv2.heard`), as well as 8 cells.
  - [x] **The nine LVL 2s, in the demo (2026-11-27):** HOLO 16 turns, BUG sees 12, SNARE holds 10, DRILL 8 cells,
    ADRENAL 8 turns, LAG 10 turns (their `lv2`, read through `lv`); BOX: ACTIONS: PICK UP BOX, in any box (back into
    your tools, if there's a slot); ROPE: the rope hangs where you land (`§`), ACTIONS: CLIMB ROPE, back up through
    the hole, any number of times; CHARGE: ACTIONS: LAY A MINE (`*`), it blows when a patrol comes next to it (the
    same blast as the tray's: `blast`, `mineCheck` at the end of a turn) and doesn't hurt you. Checked in
    `tools/checks/lab_check.js`. Not yet: the tools' texts still give their LVL 1 numbers; a tap on a mine or a rope
    says nothing yet; no kit or CUSTOM has CHARGE (no blowing things up yet), so the mine is only for a found one.
  - [x] **The small gaps, before the merge (2026-11-27):** a tool at LVL 2 reads so everywhere its name and text show
    (`itemName`, `itemTip`, `itemDesc`: MED KIT+, its LVL 2 tip, and a "LVL 2:" line in its text, there before you
    have it too, "(yours)" once you do; each tool's `lv2.more` / `lv2.tip`); the tray's box is 7 wide, so it says
    `x2 LV2` under the name. A tap on a mine or a rope says what it is. Checked: lab_check (MED KIT's name, tip, text
    at LVL 1 and 2). CHARGE: CUSTOM can take it now, once TOUGH's row 1 is bought (Greg, 2026-11-27: he thought
    it could already); still in no kit.
  - **Decided (Greg, 2026-11-27): the skill tree keeps its own palette.** It's reached from the deck and is a popup,
    so it opens in its own colors whatever the player's palette, like a modal. The tree colors stay as the mockup has
    them (they mean something): HIDDEN accent, ECHO money, HACK rep, TOUGH danger, QUICK green. Its palette: a
    hidden entry in `dist/data/palettes.js` (BASIC's values) plus one extra color for QUICK's green. Claude's take:
    make that an optional slot, as `hidden` and `font` are (`tools/data/palette_file.js` already writes optional
    keys), set only on the tree's palette; anything else reading it falls back to accent. Not every palette needs it.
    To see once it's built: the screen changes color coming in from the deck (a moment, or a flash?).
  - **The loadout screen (Greg, 2026-11-27):** the start of a run, in the game's parts (no dropdowns in neon). Sub-tabs:
    a kit for each tree (GHOST, SPOTTER, HACKER, BRUTE, RUNNER), then CUSTOM; each a short sentence and the same rows,
    AUG, AUG, TOOL, TOOL, SKILLS, so they compare. A kit has one augment (its second AUG row reads "custom only", so
    it's plain they're less than CUSTOM), the two skills it lends, two tools. CUSTOM steps each slot with [<] [>]
    (the deck ROM's stepper) through the augments you own and the tools you have. A tap on a row puts it on the card.
    In `docs/mockups/skilltree_drum_v6.html` (THE LOADOUT), on the drum's save. Then (Greg): more like neon. The
    sub-tabs are the trees' icons (and a sixth, CUSTOM's), in neon's sub-tab strip; the big button is neon's (+===+),
    and not JACK IN (you're jacked in already, in the main game; this goes a level deeper): OFFICEVERSE, "- dive in -"
    under it, for now. It uses the tree colors, so it's on the skill tree's own palette too (or the palettes grow a
    color).
  - [x] **GRAPPLE LVL 2 gets you off THE ROOF (Greg, 2026-11-27; in the demo the same day).** Every gap in the parapet (THE EDGE,
    `o`) is an exit while you carry a LVL 2 GRAPPLE: walk off it and you're out, safe, as if you'd made the hover.
    Maybe you can aim the GRAPPLE at a gap and zip there too; that counts as having one, even if it was your last (the
    zip that uses it up still gets you out). (Without it, stepping off is still the fall that ends
    the run: "Falling off the roof stays the run ending" above.) Its LVL 2 line then reads more like "off the roof,
    and back up the chute", if both stay. **ROPE at LVL 2 too** (Greg): walk off THE EDGE with one and you climb down
    the side, out. Built: walking off with either (it is spent: `edgeTool`, `roofOut`, a clean job if nobody saw you,
    as the hover), or a GRAPPLE zipped at the edge; checked in `tools/checks/lab_check.js`.
- [x] **J3. Loadouts from what you own:** custom takes 2 augments; skills are always on; gear only what your trees have
  unlocked (a tree's first buy, then its second; FLARE, NOISE, MED KIT for everyone). GEAR LVL 2 in either tree (the
  first last-row buy in LOOP or ECHO; TOUGH or HEAD START).
- [x] **J4. The presets:** a taste of one tree each, 1 augment plus skills they lend you (GHOST: LOOP, HACKER:
  SECURITY, BRUTE: TOUGH, RUNNER: HEAD START, and a fifth for ECHO, SPOTTER?). The good and medium pairs go here.
- **Batch J, done 2026-11-25** (one commit), but J2's look: the demo's SKILL TREE is a dev form, as its other
  popups (dev panel: SKILL TREE, +100 REP, RESET TREE; the LOADOUT form has a SKILL TREE button too). The game's
  screen waits on Greg's pick from `docs/mockups/skilltree_ui.html`. REP: a finished run pays 40 for a clean job, 25
  seen, 5 empty handed (a placeholder), shown on the end screen; kept in `neon.sneakernet.tree`. Skills you own are
  on in every run (not the training, which has its own kit). A kit: its augment, the skills it lends, its tools
  (HACKER lends TERM: SECURITY). CUSTOM: 2 of your augments (or none), tools from what your trees unlocked. The
  presets: GHOST (LOOP: SHADOW), HACKER (SECURITY: GLITCH), BRUTE (TOUGH: TURNCOAT), RUNNER (HEAD START: SPRINTER),
  SPOTTER (ECHO: TAGGED). The packs come from the tree now (they were all yours before). DECOY LOOT (`NQ1`, +8
  turns on the ALARM) was the one passive the tree needed that wasn't built.
  - **Changed (Greg, 2026-11-25): no REP in the demo for now.** The SKILL TREE is boxes to tick: ticked, it's yours,
    and what it needs too; unticked, it goes, and what needs it. The prices stay on the nodes to read. No REP from
    runs, no +100 REP button.
- **The stations, looked at again (Greg, 2026-11-25; done the same day):**
  - **CHIP RACK:** 2 skills you don't have and 1 augment, any of the tree's; pick one, yours for the run, on top of
    your loadout (and its 2 augments). The training's rack keeps its own two.
  - **BAG SWAP:** dropped (your whole loadout for a kit's: not needed). Where one would go, a RE-UP, so the seeds'
    floors keep their draws.
  - **RE-UP** (INT or +1 tool) and the **TERMINAL** stay.
  - **LOOT CACHE** (Greg, 2026-11-25): no choosing; you find what's in it (a find and its value). It counts only if
    you get out: the end screen tallies it; in the game, it turns into real rewards when you cash out (loot, chips, a
    bonus: not the exact finds).
    - **Idea (Greg, 2026-11-25): exceptions,** something hidden in there for a quest, or a chip: you know you have it
      and you want to get out with it. That's maybe more a payload than a loot cache (a second `$`, as the two-payload
      maps).
  - **VENDING and COFFEE** (Greg): no credits to spend in here any more. They're ROOT's now (SECURITY's first skill):
    with it, free, once each machine; without it, locked.
  - **ROOT runs a belt backwards** (Greg, 2026-11-26, as the machines): on or by a belt, ACTIONS: REVERSE BELT, that
    belt, a turn, as often as you like. The terminal's REVERSE BELTS (FACILITIES) still does every belt on the floor.

**For discussion (not batched):**
- **SNEAKERNET from inside a corp's layer.** This is how you'd get the glyph maps (THE LAYER floor): trigger a
  SNEAKERNET run right there, on a layer, and you get its glyph floor to dig through. Maybe every layer is a floor, so the
  deeper you go, the more rooms.
  - Get through, and it's the same as breaching the corp, however you did it.
  - Fail, and you're back on the layer you went in from, maybe with some INT lost.
  - What triggers it: a chip, some gear, or a CRASH chip.
  - It ties in with "The way in as a map" above.
  - **Decided (Greg, 2026-11-25): an EXOTIC MOD.** With it, every corp you play has one SNEAK node on one of its
    layers: an ICE with a special mark on its border. It's never the real node. Tap it and you sneak into that layer:
    its floor, and you keep on climbing from there. Which layer: random, maybe earlier on deeper runs. The rewards and
    how you get round (whether every layer turns into a floor, so you can go back up) get decided when SNEAKERNET goes
    into the game. Claude's take on going back up: each layer below the one you dropped into is a floor, and you
    can climb back up as far as the floor you came in on, not past it (those layers are behind you).
  - **Its name** (Greg, 2026-11-25): BACKDOOR, if it weren't taken. SNEAKERNET's BACKDOOR passive is renamed REMOTE
    (or TELECOM, EXTENSION; done in the demo), but **BACKDOOR is also a post on THE BOARD** (SYSOP tier, v15.41: the
    dev.start one), so the mod needs another name, or that post a new one. Claude's: SIDE DOOR, SERVICE DOOR, STAFF
    ENTRANCE, TRAPDOOR, CRAWLSPACE.
    **Decided (Greg, 2026-11-25): the mod is BACKDOOR.** (Renamed SKELETON KEY when it was built, v16.64.) The post is renamed DEVELOPER (engine/save.js; its key stays
    `backdoor`, so saves keep it), maybe to move to a DEV tier of its own after SYSOP later (docs/PROGRESSION.md).
  - ~~The mod drops only after the training.~~ **Changed (Greg, 2026-11-25): it can drop any time,** before the
    training too: finding a marked ICE and tapping it to see is a good way to discover SNEAKERNET. To be worked
    through; not built:
    - **Dropped (Greg, 2026-12-04): a briefing for a first sneak without the training, because every way in (THE BBS, SKELETON KEY, CROWBAR, SAFE MODE, the ▼ on corps) comes after the training.** The items that let you in stay hidden till SNEAKERNET is open (v16.64), so the mod no longer drops first.
    - ~~A short briefing, in the game~~ (Claude's take): the first time you tap a sneak node without the training, a
      few popups before the floor, then a normal floor (no tasks, no locks): what this is (the corp's old OFFICEVERSE,
      turn based), moving, WAIT and tapping, red means seen and the ALERT meter, the way out and what getting caught
      costs. Once only, and skippable. Maybe a task line or two in that first floor ("get to the stairs").
    - **Who says it: Decided (Greg, 2026-11-25): DIALUP.** If you don't know him yet (he's not on your crew), he
      introduces himself first: "i'll be your operator today." (The same goes for the training.) Dropped: a 1994
      help screen, POPS.
    - **After the run, it points you at the training.**
    - **READ THE RULES, a quest of its own** (Greg: separate from DIALUP's; the shape is Claude's take):
      - It starts the first time you meet SNEAKERNET (the briefing, or the mod dropping): one step, play EPISODE 1.
      - It's from OFFICEVERSE's own system ("NEW USER DETECTED. PLEASE READ THE RULES."), so no crew is needed.
      - Reward: the READ THE RULES feat and the NEW_USER title (built in the demo), maybe a first kit for the deck's
        kit socket. **Greg (2026-11-25):** you should get something for SNEAKERNET: maybe it unlocks a legendary chip,
        a kit or the like, as well as the feat and title.
    - **A CRASH chip for it** (Greg, 2026-11-25, as talked through before): when you'd die in a corp, it shunts you
      into that corp's SNEAKERNET to try to keep going. Fail there and you're dead.
      - DIALUP's quest: its EPISODE 1 step ticks itself if READ THE RULES is done, and starts it if it isn't. Either
        way, the training is done once.
- **DIALUP or your crew in the game as a cursor,** moving round the floor: a player 2. Gear or a passive.
  **Decided (Greg, 2026-11-25), for when SNEAKERNET is in the game:**
  - Your crew show on the map as a cursor. They don't take turns as you do; they just do things for you, by
    themselves. For example: turn off CAMs or patrols; add things to the floor (plants for cover, loot, a chip drop);
    reveal a radius round their cursor, like a FLARE.
  - It works with your active crew (the ones plugged into the deck), and maybe only a couple of the crew do it.
  - Maybe it's part of their LVL 2 upgrades.
  - You call them in with a terminal command, or a new phone mark on the map. **Not a gear, and no gear reused.**
  - **Not multiplayer.** Multiplayer in here could be fun, but it's a whole other rabbit hole, not for a long time,
    if ever.
- **Passives as a skill tree in the deck,** not only a pick of 2. You unlock them with REP and then you have them.
  There could still be some chips you slot for your kit, but some passives just become part of the tree. It's also an
  excuse to put a skill tree in the game somewhere.
  - **Claude's take (2026-11-25), to choose between** (Greg asked which was meant):
    - **One tree** (Claude's): on THE BOARD, three branches (EYES: TAGGED, EARS, ECHO, MAGPIE; GHOST: SHADOW, STILL,
      FADE, GLITCH; HANDS: HEAVY HANDS, ROOT, SABOTEUR, REMOTE). A node bought with REP unlocks that passive for
      good. Your kit (the deck's kit socket) picks 1 or 2 of what you've unlocked, plus gear. Chip racks in a run lend
      you ones you haven't unlocked.
    - **A tree per chip:** each passive levels up (TAGGED I: 3 marks; II: 5; III: their cones show too). You slot the
      chip, at its level.
    - **Both:** the big tree unlocks a passive; more REP levels it up. One tree is simpler to show; levels give each
      chip more depth, and a lot more numbers to balance.
- **The name:** settled, SNEAKERNET (see "Names").
- **Two loadouts:** one for getting in, one for getting out, swapped when you take the payload.
  **Decided (Greg, 2026-11-25): not two loadouts.** Something to help you get out, as a pick of 2, when you take the
  payload: more time on the clock, run faster, and so on. Not built yet; later.
- **The training, any time** (Claude's take, 2026-11-25, from Greg's questions): you can play it whenever you like (the
  QUESTS tab, or HOW TO PLAY, as the other trainings); nothing blocks it. DIALUP's quest needs it: its EPISODE 1 step
  is the training, so if you've done it already, the step ticks itself and the quest goes straight on to THE BBS.
  The exotic mod doesn't wait for it (changed, above): a short briefing covers you till you've played it, and READ THE
  RULES (a quest of its own) points you at it.

### From the meat notes, 2026-11-25, round 2 (Greg)
- **TAKEDOWNS as an action.** Greg: "it might be good if those were also considered an action or became an action if
  you're next to a guard or patrol"; "i have a hard time knowing if i took a guard out or not."
  - **The rules in the demo now:**
    - Step into a patrol from behind or the side: TAKEDOWN. It's free, it's out 30 turns, and it clears your ALERT.
    - Step into one from the front: it grabs you, -1 INT, and it's stunned 3 turns.
    - It walks into you: the same, -1 INT, and it's stunned 3 turns.
    - A stunned or blind one goes down from any side, free.
    - Being seen costs no INT; it fills the ALERT meter.
    - A knocked-out one is drawn as a dim P.
  - **Greg's take (2026-11-25), not settled:** bumping a guard or patrol knocks it out. If it sees you, you take INT
    damage, or something like it. If it walks into you, you take 1 damage, and then you still need an action to knock
    it out, which costs an INT.
  - **Claude's take, to settle:**
    - Add **TAKE DOWN** to ACTIONS whenever a patrol or guard is next to you, focused like USE when you're by a
      station. Stepping into it still works, as a shortcut.
    - Make the result plain: a flash on the cell, the P turns to a **z**, and a countdown, like the CAMs' "off 6", so
      you can tell at a glance it's out and for how long.
    - Costs: from behind or the side, free (the reward for sneaking). From the front, it's a scuffle: -1 INT, and it
      goes down (Greg's "bump knocks it out"; the INT is the price of being seen).
    - It walks into you: -1 INT, and it's stunned 3 turns, as now. In those 3 turns TAKE DOWN is free, since you've
      already paid. Greg's version charges a second INT for it; with only 4 INT, that's half your bar for one patrol.
      That's the one call left to make.
  - **Decided (Greg, 2026-11-25), built the same day:** Claude's take, with no second INT: a stunned one goes down
    free. ACTIONS offers **TAKE DOWN ►** (the button reads KO ►) beside any patrol or guard that's up, with its cost
    in the note; stepping into it does the same (`takeDown`). From the front: -1 INT, and it still goes down (in the
    training it catches you, as before). A knocked-out one is a **z**, and tapping it shows its turns left. The
    training's guard beat says ACTIONS: TAKE DOWN.
  - **For the effects pass (Greg, 2026-11-25):** animate the z. Moved to docs/BACKLOG.md, Polish: the juice pass
    (2026-11-26), next to SNEAKERNET's sound and music passes.
- **PIGEON NET** (Greg, 2026-11-25): "just a random thing", another name for a sneakernet (real: RFC 1149, IP over
  avian carriers). Greg likes calling something a PIGEON somewhere.
  - Claude's ideas, to pick from:
    - **PIGEON, a gear:** send the payload out on its own. It flies to the exit slowly, and if a CAM sees it, it's
      shot down and dropped where it fell. You walk out light (no trace clock?).
    - A crew cursor's name (above).
    - A DIALUP line: "the old way. pigeons. 2 packets a day, and they come back."
- **BEEPER** (Greg, 2026-11-25, misc notes): a nod to old tech.
  - Claude's ideas: DIALUP briefs you by BEEPER in NEW USER (a number to call back, then the phone); a gear that
    beeps loudly when a patrol is near (a decoy that goes off by itself?); or an ad (a 2-way BEEPER, "now 1-way").

### More rooms, and what's left (Greg, 2026-11-25)
- **Decided:** **two payloads** are a random add-on, some maps, not every one. **F1 shouldn't always be the same**
  (it's THE RING, by hand, now). **More random rooms, not more set pieces:** room types the corps can share (a
  KITCHEN fits BURGERTRON and others). In the game, a corp's palette goes on its SNEAKERNET (already a big change);
  **music** maybe a track per kind of building (INDUSTRIAL, LAB...), not per corp, the corp choosing the kind (MEDIX:
  a LAB). Most of that comes with the merge.
- **Rewards (decided):** the normal breach rewards, plus bonus REP for getting out: more for going all the way out
  your door, more for not being seen or raising the alarm much. You still cash out at an UPLINK.
- **Batch K: ten room types** (Greg's ideas, Claude's takes; built in the demo the same day, each with its own odds by
  building, from their own seeded draws so the seeds' other rooms don't change):
  - [x] **THE STACKS** (industrial, data mine): spines of pallets with blocks sticking off them, like stacked I's: lots
    of little places to hide.
  - [x] **THE ARCHIVE** (office, data): rows of shelves (works for shop aisles: MEGAMART).
  - [x] **THE PIPEWORKS** (industrial, data mine): machines piped to each other and the walls. Pipes: you go under
    them, nothing sees through.
  - [x] **THE FISHBOWL** (office, lab): a glass box in the middle of a room. Glass: you can't get through, but
    everything sees through it.
  - [x] **THE KITCHEN** (office, industrial: BURGERTRON's): counter islands, low cover.
  - [x] **THE CAGE** (industrial, data): a chain-link pen of stacks, one way in. Chain link works as glass.
  - [x] **THE ELECTRICAL ROOM** (any): a JUNCTION BOX (USE: the floor's power off 25 turns, once; another way to LIGHTS
    OUT) and pipes.
    A JUNCTION BOX is set in a wall, as a TERMINAL (Greg, 2026-11-25), and turns up in other rooms too: 4 floors in 10
    get one somewhere (`JBOX_CHANCE`; about half of all floors have one, counting the electrical rooms).
  - [x] **TELEPORTERS** (lab, data): a pad in each of two rooms; USE one, you're on the other (Greg: something fun, like
    the belts).
  - [x] **THE CLEAN ROOM** (lab: MEDIX's): glass partitions, a see-through maze.
  - [x] **THE MAILROOM** (office): pigeonholes (a PIGEON somewhere at last), short shelves in a grid.
  - How often, over 240 floors: ELECTRICAL 52, ARCHIVE 38, TELEPORTERS 34 (pairs), KITCHEN 22, MAILROOM 17,
    PIPEWORKS 16, STACKS 13, FISHBOWL 13, CLEAN ROOM 10, CAGE 3. The big ones (STACKS, ARCHIVE, PIPEWORKS, FISHBOWL,
    CAGE, CLEAN ROOM) take turns with the old big rooms (servers, cubicles, factory...), so **the seeds' floors
    changed** (2026-11-25); the small ones come after. A room a type names but can't fit anything in stays plain.
  - Tiles: glass '¦' (no way through, sees through), pipes '≈' (walk under, blocks sight), a stack '■', shelves
    '▬', a JUNCTION BOX '±', a TELEPORTER pad '○'. In the legend too.
- **Note (Greg, 2026-11-25): no skill is for a lit room;** they all lean on the dark (SHADOW, NIGHT EYES, STILL was).
  (2026-11-26: SHADOW now puts a lit room out for 6 turns as you step in: docs/SNEAKERNET_KIT.md.)
  Probably fine; a thought for later (say, seen at less range in a crowd of desks, or a lit room's CAM slower to look).
- **Batch L, next** (prepped 2026-11-26, with Greg's meat notes of the same day; not built yet):
  - [x] **L1. Two payloads,** a random add-on, some maps: an easy `$` on F2, a better one at the bottom; either starts
    the ALARM. (Quest items could ride on it: something you know you're carrying.)
  - [x] **L2. F1 from the generator,** not always THE RING: a way in (your door), the roof stairs, a fire exit.
  - [x] **L3. The training's lines brought up to date:** the ALARM brings SECURITY now; KNOCK, boxes, locked doors, the
    HEAVY and the WATCHDOG aren't in it. A line or two each, or READ THE RULES covers them.
  - L1-L3 done 2026-11-26: a second payload 1 run in 3, on F2 in a dead end (the opening line says so; taking the
    second starts the ALARM again from there; the end screen says 'with both'). F1 generated 3 runs in 4, THE RING the
    4th: your door where its stairs up would be, roof stairs in another room, a fire exit in an outside wall. The
    training's ALARM line: SECURITY comes when it runs out.
  - [x] **L4. Rooms** (Greg, meat notes 2026-11-26). Done 2026-11-26: beds ▭ (hide in one); slot machines 7 (a pull:
    nothing much, a tool, INT, a find, now and then a JACKPOT; loud, the patrols near come; open to anyone); the BANK
    VAULT, a dead end with 3-4 rich caches, its door a CAPTCHA (the note elsewhere) or a lock; THE MAZE, maze walls in a
    big room (long shallow ones too: maze halls), more than one way through, an edge corridor, the doors joined in;
    and **THE MAZE building** (6 in 100: big rooms, two of them mazes; teleporters). Over 415 floors: ARCADE 38,
    BARRACKS 25, BANK 27, MAZE 17, CASINO 5, ENGINEERING BAY 4, AUTO SHOP 2 (they want big rooms).
    - **THE BARRACKS:** rows of beds; hide in one (as a plant).
    - **THE AUTO SHOP / ENGINEERING BAY:** big blocks (cars on lifts, a pit), tool benches.
    - **THE CASINO / ARCADE** (the same layout): rows of machines. Gamble at one, as VENDING: a random reward. Loud:
      it draws the patrols.
    - **A BANK VAULT:** an extra vault with lots of loot, not only the payload; or extra loot vaults.
    - **A MAZE** for the weirder corps, more "virtual video gamey": a floor that's a maze of halls, lots of dead ends,
      a few rooms.
  - [x] **L5. Crowds** (done 2026-11-26: STAFF ☺, as the still AFK avatars; more in a CASINO, ARCADE, KITCHEN, ATRIUM,
    BREAK ROOM; about half the floors, 4 or 5 a floor; to tune) (Greg): extra NPCs that wander at random, block sight and don't raise the ALERT; you and the
    patrols walk through them, and you can hide in them, as a plant that moves. (The AFK avatars, ☺, are the still
    kind.)
  - **Decided (Greg, 2026-11-26):** the CASINO's machines are open to anyone (no ROOT). The MAZE is a big floor feature:
    a couple of rooms and the rest maze joining them, not one way through (several), or a big room with maze walls
    inside it. Ducts still run under it.
  - For the merge: does THE SHELL work in here? Probably; deal with it once it's in NEON (Greg). Done (2026-11-28):
    it works, with a sneakernet group of commands (docs/SHELL.md).
- **Decided (Greg, 2026-11-26): DUCT RAT is in only;** out at a vent, as everyone.
- **The tree's screen:** Greg likes all five mockups and has notes on them; no pick yet.
- **Batch M (Greg, 2026-11-25): deadlier security, scanners in rooms, set rooms.** Built the same day (see below).
  - [x] **M1. The alarm's units:** SECURITY comes in as more than patrols. **HEAVY** (`Ħ`): heavily armed; you can't
    knock it out (no TAKE DOWN, DARTS or BOUNCER), catching you costs 2 INT. Coming in it heads for the vault, or for
    the last noise it heard, so it's easy to get round. **WATCHDOG** (`d`): fast (2 steps a turn), follows your trail
    to you, and easily distracted: any noise near (KNOCK, NOISE, a HOLO, a DRILL) and it's off to sniff that out. It
    can be taken down. The waves go PATROL, HEAVY, WATCHDOG, then any.
  - [x] **M2. The wall SCANNER:** a head on a room's wall that slides along it a cell a turn, its beam straight across
    the room till something stops it. Only in a big room with things in it to hide behind (racks, stacks, shelves,
    pillars), so you can time it. Burned: -1 INT, as the other scanner. SABOTEUR wrecks it from beside its head; an
    EMP stops it.
  - **Two on different walls** (Greg, 2026-11-26): a big room (12 x 8 or more) that gets a wall SCANNER, 1 in 3, gets a
    second on another wall, the two sliding opposite ways; where beams cross, a ╋. A floor holds a list now (f.wscans).
    Over 400 floors: 60 with one, 11 with two. A spinning one can share the room too (the rules don't stop it: Greg
    liked it).
  - **Beams:** they go through glass (it hides nothing), and do nothing to units (the corp's own). **FRIENDLY BEAMS**
    (Greg, 2026-11-26), a TERMINAL command in FACILITIES (its 4th): the floor's SCANNERS work for you: their beams
    don't burn you, and any guard or patrol they sweep is stunned 3 turns. They turn green.
  - [x] **M3. Spinning SCANNERS in rooms** (as THE RING's): the same rules, a big room with things in it; one a floor
    at most.
  - Dropped: **TRIPWIRE** (Greg: it's a hidden pressure tile, or a row of them; not as into it).
  - [x] **M4. Set rooms** (Greg): not whole floors, a room that's always the same shape and the same things, dropped into
    a floor that has room for it: THE BOARDROOM, THE ORACLE (an old chatbot: ask it one thing a floor), THE SERVER
    CORE (a ring of racks round a cache, one gap).
  - **How often, over 160 floors:** wall SCANNERs 25, spinning 11; set rooms 18 (ORACLE 10, SERVER CORE 5,
    BOARDROOM 3: they want a room bigger than their layout, all plain floor). The set rooms take their turn with the big
    rooms. THE ORACLE: WHERE IS IT? (marks the payload), SHOW ME. (everything for 2 turns), WHO WATCHES? (the CAMs);
    one question, then it's done.
  - **Plain letters** (Greg, 2026-11-25): HEAVY is H, WATCHDOG W, THE ORACLE 0. The ORACLE's three questions: fine
    for now. **A WATCHDOG chases a FLEA** within 5 (it's a dog; catching it, the FLEA's gone): FLEAs are dog bait.
  - **The marks, Greg's pass (2026-11-25):** the CARDBOARD BOX is a cardboard chip with its taped top (┼), and you
    in it turn cardboard too; the JUNCTION BOX is J (± looked like a locked door); PIPES are rounded box borders,
    joined up between the machines and the walls; a TELEPORTER is [*]: its pad, its housing either side (full cover);
    tools you put down are lowercase (FLEA f, BUG b, SNARE s); a LOOT CACHE is £. **Then (2026-11-26):** the
    spinning SCANNER is a solid diamond ◆ (no keyboard letters; the wall one's a triangle), so the CHIP RACK is S;
    PIPES are ≈ again (the box borders read as walls), and they hide you as a plant does (full cover under them). The wall SCANNER's head, glass, shelves and stacks stay.
  - For later: more units (SPIDER, TRACER, PAPERCLIP, RIVALS), and the corp twists (a lot, corp by corp).
  - **THE PUSH ROOM** (Greg's Sokoban, mockup 3): not now (Greg, 2026-11-25): a later task, or just inspiration.
    It would be a set room (a fixed layout, so it always works out): crates to push, ports, a door that opens.
  - [x] **Sort the [?] legend** (Greg, 2026-11-26; done the same day: you first, then this order). Group what's already there by position only, with
    no headings: the ways through first (doors, stairs, ducts and vents, the exits), then units and other enemy
    things (patrols, CAMs, SCANNERS...), then the things you hide in (plants, beds, pipes, the box...). The rest
    after. The list is `LEGEND` in `dist/sneakernet/sneakernet.js` (the help popup).

### THE RING from the seed, and the break room's machines (Greg, 2026-11-26; built the same day)
- **THE RING varies now** (`floorRing(seed)`, its own draws). The three rings stay; the rest comes from the seed:
  - the way in on any side; each ring's doors on other sides than the ring outside it's (1 or 2 into the middle
    ring), so you always walk round. The fire exit on another side; the stairs to THE ROOF far round the outer ring;
    the stairs down in the core, far from its door.
  - the patrol walks the middle ring (3 in 4) or the outer one, either way round; 1 CAM (2 about 1 in 3), in a corner
    of any ring; the core's SCANNER spins (4 in 5) or is a wall SCANNER on the core's top or bottom wall.
  - pillars (one or two of: the outer corners, the outer sides, the middle ring, the core, none), plants in corners,
    a terminal in the outer wall (7 in 10), 1 to 3 loot caches (a rich one in the core half the time), a re-up, ducts
    (7 in 10), a CARDBOARD BOX (half the time), a belt along the outer ring (1 in 5). Each only where every cell stays
    reachable and the patrol's walk stays clear.
  - The viewer's THE RING pick goes by the seed now (◄ ►, REROLL), and PLAY IT plays that seed with THE RING as F1.
- **The break room's VENDING and COFFEE are set in its walls,** as a terminal is (they crowded the table). Both block
  sight now (COFFEE used to be see-through). THE MALL's VENDING moved into the shops' wall too. Floors with a break
  room come out a little different from before.
- **The 777s** are slot machines: THE CASINO's rows (THE ARCADE uses the same 7 for its cabinets).

## The merge plan (2026-11-27)
**Decided (Greg, 2026-11-27):**
- **REP is the game's REP.** A run that gets out by your own door pays a good chunk, and it's REP you still have to
  cash out (as the run's REP is, at an UPLINK). The tree is bought with it.
- **The kit is a module like CREW** in THE DECK: set up from what you've unlocked, no chips to find. A few special
  chips that affect SNEAKERNET can go in the deck's existing chip slots. For the merge: a small new area at the bottom
  of the board (not the peripherals).
- **The demo page retires after the merge** (keeping both is too much). Quick ways in for testing go in the game's
  own dev menu (as `[ go fishing ]` is).
- **The intro first:** NEW USER (the training, then THE BBS) stands alone; then the node beside a corp.
- **Keep SNEAKERNET separate from NEON's code** as much as it can be. It's self-contained; its augments and tools
  are like NEON's mods and chips but never work with them, so they don't go into `data/mods.js` or `data/chips.js`
  (a change to a mod shouldn't mean testing SNEAKERNET again). A shared shape is fine. What should be shared is the
  plumbing: drawing, input, sound, palettes, the save.

**How (Claude's take):**
- **Its own folder and one global:** `dist/sneakernet/`, its data in `data/` and its code in `engine/`, every file
  inside one namespace, `SNK` (web.md's pattern), so its names can't clash with the game's globals (the demo's `S`,
  `F`, `T`, `at`, `set`, `lv`, `GLYPH`... would, loaded beside them). Fishing is the counter-example: it reads
  `ITEMS` and is hooked into eight engine files.
- **One seam each way.** The game knows: `SNK.start(job, done)` (a job: the training, THE BBS, a corp's node), and,
  while `st.mode === 'snk'`, `SNK.frame` / `SNK.tap` / `SNK.key`; plus the deck module's area. SNEAKERNET knows only
  a small `SNK_HOST` the game gives it: the palette and the text grid, sound, REP to the run's pending REP, its save
  (one key in the game's save: the tree, the custom loadout, its record), and back to the map with the result.
- **Inside, split by job:** the floor and room generator (a seed and a room type in, a grid out: no game state; the
  editor's viewer uses it too), the turn rules, the tools (`GEAR_USE`), the drawing, the dev forms (SKILL TREE,
  LOADOUT) till the real screens.
- **Feats:** its data lives in its folder; the game's feat list takes them through the seam (they show on THE BOARD
  with the rest).
- **Checks:** `lab_check.js`'s checks become a game test (`tools/checks/tests/`), and the generator's seeds are
  checked in Node too, as now.

**Steps, each leaving everything working:**
1. [~] **Lift it out.** Done (2026-11-27): the demo's code is `dist/sneakernet/sneakernet.js` (`SNK.boot(host)`,
   nothing runs on load) and its data `dist/sneakernet/data/` (items, chips, trees, feats); the demo page and the
   game's `index.html` load them; all checks pass. Next: untangle the engine into files a piece at a time, the floor
   generator first (the editor's viewer needs it), as the later steps need them. **The generator: done (2026-11-28):**
   `dist/sneakernet/gen.js`, `SNK.makeGen(host)`: the floors (F1 and THE RING, F2 on, THE LAYER, THE ROOF, the set
   floors), the rooms and their fills, the placing (CAMs, patrols, stations, crowds, locks, boxes), halls and ducts,
   sight (`los`, `losLow`, `camSweeps`) and routes, the room sheets, the map's size. 133 declarations moved as they were
   (about 1760 lines; sneakernet.js is about 2580 now). It looks at the run only through `host.state` (a CAM's sweep,
   inRect); the dev settings go through `setBuilding` / `setRingPick`. Checked: 153 builds the same before and after
   (40 seeds' runs and roofs, the set runs, every room sheet), and `snk_check.js` builds seeds with the generator alone.
   Then **the look** (2026-11-28): `dist/sneakernet/look.js`, `SNK.makeLook(GEN)`: the glyphs (walls, belts, machines,
   crates, CAMs, the SCANNERS, units), the tiles' colors, and the floor viewer's picture (`drawFloorCard(cvs, f, fs, C,
   labels, tf)`: the palette and the labels as arguments). `inCone` joined the generator's sight.
   Then (2026-11-28) a floor's own queries joined the generator (`doorOpen`, `captchaAt`, `wscanBeam` and its cells,
   `phoneRooms`, `exitNear`, `ductLink`, `nearestTrail`, `unlock`, `wreckAt`...), and `pipeGlyph` the look. **That's the
   end of the clean splits:** what's left in sneakernet.js (about 2400 lines) is the running game: the run's state (`S`),
   the turn rules, input, drawing, the screens, the dev panel. Splitting it further means giving its parts an API to
   share that state; worth it only when a part needs to live somewhere else. The plan: the demo's code moves into `dist/sneakernet/` under `SNK`, and the demo page loads those files
   instead of carrying them (no change in play: lab_check passes). Then the game's `index.html` loads them too, with
   nothing hooked up yet: no clash, the game's checks unchanged.
2. [~] **A SNEAKERNET screen in the game:** a dev menu button to jump in (any floor, the training, THE BBS).
   Done (2026-11-27). First as a layer of its own over the game; then (Greg: the game's cutscenes, popups and
   banners have to be able to come up over it, and a layer would sit on top of them) **drawn into the game's own
   frame**: `render.js` calls `snkPaint` where a screen draws (after the clear and the shake, before the game's
   cells), `scene.js` draws no screen of its own while `st.snk`, so the game's overlays land on top of it as on any
   screen, and it uses the game's layout and font. SNEAKERNET's drawing code is as it was (it paints the game's
   canvas, `SNK.paint(g)`, instead of its own); its taps come from the game's canvas and wait while an overlay or
   the menu is up. Its HTML (dev forms, popups) is `dist/sneakernet/dom.js`, every rule scoped to `#snk`.
   `SNK.start({ seed })` / `SNK.stop()`; the game's side is `engine/snk_host.js` (`snkOpen`, `?snk=SEED` opens the
   game straight into it, the palette back on close); the dev menu's `[ sneakernet ]`; out by its DEV panel's EXIT
   TO NEON. Checked: `tools/checks/tests/sneakernet.js` (it paints in the game's frames, a tap takes, the menu over
   it). A lab-like page again would need only a small painter of its own (its demo page still paints itself).
   Then (2026-11-28): a run's result screen has `[ BACK  OUT ]` under SAME SEED / NEW SEED (back to NEON; only in
   the game); the dev menu has a row `[sneakernet] [training] [the BBS]`; its music is the game's, its own place in
   `MUSIC_FOR` (`sneakernet`: LOOK BEHIND YOU, a first pick for Greg to change), the level from `SNK.mood()`:
   sneaking 1, a patrol chasing 2, the ALARM (or the payload in hand) 3, the result 0, the ALERT meter as urgency.
3. [x] **NEW USER:** DIALUP's crew quest, the training, THE BBS. Done (2026-11-28): `engine/forty.js` (how it
   went: docs/NEW_USER.md "Status"). SNEAKERNET runs for the game as a job: `SNK.start({ seed, job })`, its end
   screen just `[ CONTINUE ]`, and the host's `done(result)` gets `SNK.result()` (win, banned, dropped, seen...);
   `snkOpen(seed, job, onDone)` on the game's side.
4. [x] **The node beside a corp:** beat it and the corp's beaten; fail it and the corp has more ICE; the rewards and the
   REP for your own door. Done (2026-11-28): `engine/snk_nodes.js`. **Decided (Greg, 2026-11-28):**
   - **A mark on the corp,** as THE BBS: a `▼` by it on the map, `[ BREACH ]` and `[ SNEAK ]` side by side on its
     card. Not a node of its own.
   - **About 1 corp in 4,** by the seed, never a sector boss, once NEW USER is done (`save.snkOpen`).
   - **Floors by the corp's level:** LV1-2 2, LV3-4 3, LV5 4 (`SNK_NODE.floors`). The last has the payload.
   - **The loot you carry out is CR, for now.** Greg's ideas for later: a mod that turns it into loot, and now and then
     extra rewards for sneaking rather than breaching; all of it on the reward screen.

   How it plays: the payload out is the corp beaten (its reward screen), the CR, and bonus REP into the run's REP
   (`SNK_NODE.rep`, Claude's numbers: your own door 8, another way out 4, plus 4 never seen or 2 seen once or twice;
   a corp's breach is about 3 + its layers + perfects). Out without it: the CR, then the corp as it is. Caught (or
   fell): nothing, and the corp with +1 ICE a layer. One try a corp a run. SNEAKERNET's side: `SNK.start` takes
   `floors` and `name`; `SNK.result()` says `out`, `exit` (door, fire, roof) and `cr`. Dev menu: `[ways in: on]`.
   Checked: `tools/checks/tests/snk_nodes.js`.
   - **Closed mid-sneak** (fixed 2026-11-28): going in saves `run.pending = { kind: 'snk' }`; the resume
     (engine/menus.js resumeRun) goes into the corp as it is, as out empty handed. No second try, so a closed game
     can't undo a sneak going badly. THE BBS the same.
   - **Not yet:** the building in the corp's look, its tell hiding the payload's room, the crew as cursors. (Since
     done: NO PROXY as HARDLINE, the exotic mod as SKELETON KEY, v16.64. Dropped (Greg, 2026-12-04): a briefing for a first sneak without the training, because every way in (THE BBS, SKELETON KEY, CROWBAR, SAFE MODE, the ▼ on corps) comes after the training.)
5. [x] **The meta:** the tree and the loadout in the game's save, bought with REP (the dev forms still); the CREW-like
   module in a new area at the bottom of THE DECK; the feats. Done (2026-11-28):
   - **The save:** one key, `save.snk` (`owned`: the tree's nodes; `kit`; `custom`), through the host's `store`.
     SNEAKERNET's UI settings (palette, controls, help seen) stay in the browser, as the demo's.
   - **REP:** the game's (`save.rep`, through the host's `rep`). In the game the tree form buys: tick a node you can
     reach and it's yours, at its price (`SNK.TIER_COST`: 10, 15, 70, 25, 100; about 1650 for all 40). No refunds.
     The demo keeps its tick-to-have form.
   - **THE DECK:** a SNEAKERNET jack (it was at the bottom, under BS2; since 2026-11-29 it's on the left between the CREW
     JACKS and UPL: `DECK_PARTS` `snk`, drawn live, not in the board's art):
     `+=SNK=+`, your skills owned of 40. Dim and LOCKED till NEW USER opens it; then its card has
     `[ SKILL TREE ]` (and a second tap opens it), the tree form by itself over the deck (`SNK.openTree`; the root
     goes modal, the game's keys wait: `st.snkForm`). The kit's still picked as you go in (its dev form). The real
     screens (THE DRUM, THE LOADOUT) are step 7. Its spot could be redrawn into the board's art in asXii later.
   - **The feats:** SNEAKERNET's (`sneakernet/data/feats.js`) join the game's FEATS (engine/snk_host.js), their own
     group on THE BOARD (SNEAKERNET), counting the game's stats as `snk:` + its stat (the host's `tally`). Shown once
     it's open or you've played EPISODE 1. The escape feats are in too, their names cut to fit the game's 16 (the full
     lines are what they say when you get them): FIRST JUMP (fall off THE ROOF), FREE YOUR MIND (title THE ONE: jump
     off THE EDGE and get out), BELIEVE (that, having fallen once: `save.snk.fell`), THE DOOR (out your
     own door with the payload, unseen), WHITE RABBIT (title WHITE RABBIT: down THE CHUTE).
   - Checked: `tools/checks/tests/snk_meta.js`.
   - SNEAKERNET reads its save again each time it opens (SNK.start, SNK.openDrum: `storeReload`), so a wipe
     mid-session shows. (Fixed 2026-11-28.)
6. [x] **Retire the demo page;** its checks live in the game's tests. Done (2026-11-28): `dist/lab/sneakernet.html` is in
   `_trash/`; its checks (`lab_check.js`) are `tools/checks/snk_check.js`, run in the game (SNEAKERNET opened with
   `snkOpen`, the same seeds, tools, passives, room viewer and palettes, and the floors still the same in Node). Ways in
   for testing: the dev menu (`[sneakernet] [training] [the BBS]`, `[40 dollars: ...]`, `[ways in]`) and
   `index.html?snk=SEED`. SNEAKERNET's DEV panel (the floor viewer, its settings) is still there inside it. The code
   that let it run without the game (its own canvas and save) stays for the Node build in snk_check.js.
7. [~] **After the merge:** THE DRUM and THE LOADOUT in neon's own parts, the floor viewer as an editor tab, the tree
   tool. **The floor viewer as an editor tab: in (2026-11-28):** the neon editor's SNEAKERNET FLOORS tab (under "look
   up"; `tools/editor/sneakernet.js`): the in-game viewer's picks (`VIEW_PICKS`, `viewFloor`: gen.js) built and drawn with
   no game running (gen.js, look.js; any of the game's palettes, `SNK.palOf`), seeds stepped with < > or the arrows,
   a building forced, labels; PLAY IT opens the seed in SNEAKERNET in the game frame (engine/editor.js `TEST.snk`).
   Checked: `tools/checks/editor_check.js` (every pick on two seeds, PLAY IT). The in-game viewer stays in SNEAKERNET's
   DEV panel.
   **The tree tool: in (2026-11-28), as an editor tab.** **Decided (Greg, 2026-11-28):** a viewer, not an editor: the
   current data in an easier interface, in the neon editor; click any part for what it does at LVL 1 and LVL 2; no
   notes on nodes. The SNEAKERNET TREE tab (`tools/editor/snktree.js`): the five trees as cards (root, two branches,
   capstone, each node's cost and kind by its brackets), each tree's tools under it and EVERYONE's; a node's card (its
   text, kind, row, cost, needs; the first and second buys' tools; a row 3 node's LVL 2), a tool's (LVL 1, LVL 2, what
   unlocks each). Read straight from `dist/sneakernet/data/` (trees, chips, items), in the skill tree's colors.
   Dropped: the plain-dev-style mockup as its own page in `tools/` (`docs/mockups/sneakernet_tree.html`), because the
   editor tab does the job and reads the live data. **Step 7 is done.**
   **Then the popups, in NEON's UI (Greg, 2026-11-28: "the popups for the sneak training should be in dialup's style,
   not pops"):** nothing in a run is HTML now.
   - DIALUP's training lines are the game's callouts (engine/callouts.js, lent through the host's `callout`): his green
     tag (`#9dff3c` on `#0a1a0a`), his face, his name; each line comes in a row at a time, its arrow on the beat's first
     thing; a tap anywhere or a key goes on; DENY shakes it. His task: the small callout on the message line, his face
     and "> do this" (a long one scrolls, as the game's tickers); it blocks nothing. The gold boxes stay.
   - Every other popup (a station's, ACTIONS, YOUR KIT, the training's kit pick) and the [?] help: a NEON box drawn over
     the board (its title, its line, numbered rows with their notes, [ CLOSE ]; up / down and Enter, 1-9, Esc; it
     scrolls when it's long). The help no longer opens on its own in the training (DIALUP does the telling).
   - Checked: `tools/checks/tests/snk_training.js`.
   **Then the game's menu over it (Greg, 2026-11-28: "does the main neon menu open over sneaker net?" It didn't):**
   - Its NeoN+1 (top left) is the game's menu button, as in a run, and Esc opens it when nothing's out (a popup, the
     help, an aim). The menu is the game's own, SNEAKERNET's version (engine/snk_host.js `snkPauseLines`): the palette,
     effects, music and sound, and **[ LEAVE SNEAKERNET ]** (tap twice) in place of ABANDON RUN. (Its SHELL row came after: below.)
   - **Decided (Greg, 2026-11-28):** leaving partway is "dropped": `SNK.stop()` with `over: false`, which each job
     already takes. A corp's sneak: you breach the corp. THE BBS: the corp itself, no ban. The training: nothing, dial
     in again. What you carried is lost.
   - While the game's menu or one of its overlays (a feat card, a scene) is up, its keys are the game's alone, as its
     taps already were (engine/input.js stops them reaching SNEAKERNET; a tap that shuts one doesn't land in the run).
     M and N still mute and stop the music in a run.
   - Also in: SNEAKERNET follows a palette changed in the menu; reduced effects: no DENY shake; DENY plays the game's
     deny sound; P (the clock) and T (TIMED), the demo's aids, only on a run with no job (the dev menu's).
   - Checked: `tools/checks/tests/snk_menu.js`.
   **Then sounds, stats, the help, THE SHELL (Greg, 2026-11-28: "we will want sounds, if you want to do an initial
   pass you can... quick analytics might be nice. first run fix sounds good. also... if the shell works"):**
   - Sounds, a first pass to tune: `sneakernet/sound.js` (`SNK.makeSound(host)`), on the game's own voices
     (`host.synth`: engine/sound.js `Sound.synth`, tone and noise on its bus, so volume and mute hold). It watches
     a snapshot of the run each draw (sneakernet.js `snkSnap`) and plays what changed: a step (soft; muffled in a
     duct), a door, stairs, a vent, seen (!), the ALERT meter up, the alarm, hurt, the payload, a find, a takedown, a
     tool used, a TERMINAL or station, the end (win, out, lost), DIALUP's lines, a box and its rows. A wall bump and a
     locked door are played where they happen. One big sound a turn at most.
   - Stats (greglytics, engine/stats.js): `snk_end` when it closes on a job (the result, left partway too, exit, seen,
     turns, secs, floors, kit, CR) and `snk_buy` on THE DRUM. Not the dev menu's free runs, not a cheated run.
   - The help's "seen" is in the save now (`save.snk.help`), not this browser's; it opens on the first run that isn't
     the training (it never did after the training before).
   - THE SHELL: opens in SNEAKERNET, and has a sneakernet group (docs/SHELL.md).
   - Checked: `tools/checks/tests/snk_extras.js`.
   **Then the input router (Greg, 2026-11-28: "do the input, it sounds a little jank"):** SNEAKERNET's taps and keys no
   longer rely on its listeners coming after the game's. The game's input is a stack of layers (engine/input.js
   `inputLayer`), and SNEAKERNET is one (`host.input`), under THE SHELL and "another tab has the game", off while the
   game's menu or an overlay is up. No `stopPropagation` tricks left. Checked: `tools/checks/tests/input_router.js`.
   The first piece of the architecture pass (docs/BACKLOG.md; docs/notes/2026-11-28-big-addon-lessons.md).
   **THE DRUM and THE LOADOUT: in (2026-11-28),** from the round 6 mockup (`docs/mockups/skilltree_drum_v6.html`)
   on SNEAKERNET's real data:
   - `dist/sneakernet/drum.js` (`SNK.makeDrum`) and `loadout.js` (`SNK.makeLoadout`): each a screen that sneakernet.js
     draws in place of a run (`SCREEN`), in the game's frame, in the skill tree's own palette (`SNK.TREE_PAL`, with
     green for QUICK; Greg, 2026-11-27), taking the taps, a drag, the wheel and the keys.
   - **THE DRUM** opens from THE DECK's SNEAKERNET jack (its card's `[ SKILL TREE ]`, or a second tap: engine/snk_host.js
     `snkTree` -> `SNK.openDrum`). SKILLS and TOOLS, drag or tap a name to turn, a node's card with `[ BUY n REP ]` (the
     game's REP, its buy and deny sounds), a tree's card from its icon. `[< BACK]` (or Esc) is back to the deck.
   - **THE LOADOUT** is the start of every run in the game (in place of the kit form): a tab per tree's kit (its icon) and
     CUSTOM (`[<] [>]` step its augments and tools), the card for the row you touched, `O F F I C E V E R S E` to dive
     in. `[< BACK]` leaves without going in (a sneak: you play the corp as it is; THE BBS: the same).
   - The trees' icons (Greg's) and lines are in `sneakernet/data/trees.js` (`icon`, `about`); the kits' lines in
     loadout.js (`SNK.KIT_ABOUT`). Six chips' short codes caught up with the renames (HH1, QIK, LDG, ROT, MAG, COL).
   - The demo's forms (the tree form, the kit form) are still in SNEAKERNET's DEV panel, and in Node (snk_check.js).
   - Checked: `tools/checks/tests/snk_meta.js` (the drum: buy, turn, TOOLS, BACK; the loadout: a kit, CUSTOM).
   - **Hover and keys** (2026-11-28): a mouse over a button lights it faintly (the mockup's); Tab or Up / Down step a
     focus through the buttons in reading order (a stronger cyan; gold stays a pick's), Enter / Space press it, Esc is
     BACK. THE DRUM: Left / Right turn it. THE LOADOUT: a row's focus shows its card; Left / Right step a CUSTOM row,
     else change tabs; Enter with nothing focused dives in. (`SNK.navMark`, `navStep`, `navPress` in drum.js.)

## For the merge: the tools come too (Greg, 2026-11-26)
- When SNEAKERNET moves into NEON proper, some of its dev tools move with it:
  - **The floor viewer** (the demo's dev panel, `dist/lab/sneakernet.html`): useful. It goes into the neon editor
    (`tools/neon_editor.html`) as a tab.
  - **The room viewer (built 2026-11-26):** in the floor viewer's list (ROOMS, SHAPES). One room type, as many
    copies as fit (AUTO, or 1 to 9), each its own size and draws, filled by the same code the floors use
    (`roomSheet`, `VIEW_ROOMS`). A copy whose fill didn't take is labelled "plain". The list also has the SET PIECES:
    THE RING (PLAY IT finds a seed whose F1 is THE RING), THE LAYER and THE MAZE building. `lab_check.js` checks
    every room type and shape takes, and every pick in the list draws.
  - **The interactive skill tree,** the first one in the plain dev style (`docs/mockups/sneakernet_tree.html`),
    not the neon-styled mockups (`docs/mockups/skilltree_ui.html`). It doesn't need to be in the editor, but it
    should be its own tool in `tools/`.
- **Keep it in mind now:** when a choice about modularity comes up while we wrap the demo up, pick the one that
  makes these easy to lift out. That means the floor and room generator can run on its own (a seed and a room type
  in, a grid out, no game state needed), the viewer's drawing doesn't lean on the demo's screen, and the tree's data
  sits apart from its page.

## Rewards
- **Decided (Greg, 2026-11-25): the normal breach rewards, plus bonus REP for getting out** (more for your own door,
  more for being seen little). Cash out at an UPLINK as ever. (What's below was the first take.)
- **The corp counts as beaten**, as if you'd breached it: the map, the codex and the sector all treat it the same.
- **No boss mod.** Instead, you get the payload, and the payload is the point:
  - **Chips for THE DECK** (docs/DECK.md). The subnet is a natural chip source: you're stealing hardware secrets.
  - **The corp's tell, written in the codex**, even if you've never breached it. Sneaking in teaches you how it
    thinks.
  - **CR**, more for a GHOST run.
  - **Files for quests:** a crew member's record, a piece of G0D's story, a password for something later.
  - **Blackmail:** a file that makes the next corp in that sector weaker (it fires its ICE).
- **The trade:** breaching gives a boss mod and the fight. Sneaking in gives a chip, the tell and info. Each run you
  choose what you need.

## The screen
- The subnet takes the board's rows. The header (INT, CR, the trace clock in place of LAYER) and the tray stay.
- The play area on a phone is about 14 rows by 36. A floor bigger than that scrolls with you.
- **Controls:** tap a cell next to you to step; tap farther and you walk there one turn per step (you stop if
  something new comes into view). Swipe for a step. Keyboard: arrows, or hjkl. Space waits a turn.
- **The d-pad** (Greg's idea): an option, since it takes 3 rows (mockup 4). Tap-to-step may be enough.
- **A message line:** one row for what just happened (`the WATCHDOG heard it.`), as a ticker when it's long.

## The 5 mockups (round 1)
1. **THE VAULT FLOOR:** rooms and halls, a CAM's cone, a patrol, the payload, the exit. The full roguelike version.
2. **NODE ROOMS:** the corp's tile grid, but each node is a room you walk into. Closed rooms are fogged. The tell
   hides the watched room. The cheapest to build: it reuses the tiles.
3. **PACKET PUSH:** Greg's Sokoban: packets onto ports, with a sweep crossing the room.
4. **DAEMONS:** a fight. Bump to hit, a FRAG blast, a 3-line log, and the d-pad.
5. **SOLE.NET (the weird one):** you threw the SHOE and it landed on a port. The level is the shoe: the laces are
   walls, the eyelet is the camera, LINT drifts at you, the SOCK is a mimic, THE TOE is the boss, and you leave by
   the tongue.

## How to build it small first
1. NODE ROOMS (mockup 2) as SNEAKERNET on a corp node: the tile grid, turns, one CAM type, one patrol type, the payload,
   the exit. Gear that already works on nodes (PING, SPLIT, FRAG) mostly works here as is.
2. Then real rooms and halls (mockup 1) with a small generator, and fog.
3. Then puzzles (mockup 3) and the daemons list, corp by corp.
4. Then the secret ones (mockup 5).

## Questions for Greg
- Is SNEAKERNET a choice on every corp, or only some corps (or only once you've unlocked it)?
- Does the boss layer count? Sneaking in could skip the boss, or end at the boss's door (a breach of one layer).
- Which mockup is closest to what you pictured?
- How long should one take? My guess is 2 to 4 minutes, about the same as a corp.
- Sneaking only, a little fighting, or real fighting?
- Multiplayer: skip it here, or everyone in the subnet at once, taking turns?
