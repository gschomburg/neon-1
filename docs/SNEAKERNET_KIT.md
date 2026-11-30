# SNEAKERNET kit: every passive and every gear

A working list for Greg to go through and make notes on (2026-11-25). What's built is in the demo,
`dist/lab/sneakernet.html` (`SNK_CHIPS`, `SNK_ITEMS`). The ideas come from docs/SNEAKERNET.md: "Kit: what you bring
in", its "50 ideas, to cut down", and the playtest notes. The groups are a first sort, Claude's: move things about.
Write notes under any item, on its **Notes:** line.

- **Built:** in the demo. The code is its id there (NP passives, NK kits).
- **Idea:** not built.
- **Term:** it's a TERMINAL command now. It could become a passive or gear as well.

>> having a knock action might be a good additon. you need to be next to a wall so similar to peek? it lures guards and patrols maybe there's an addtional stealth passvie or gear that allows a knock a distance away from you, maybe skills that increase the range of the knock sound to get more patrols?

## Passives

### STEALTH: not being seen
- **LOOP** (NP1, rare, built): a CAM needs 3 turns on you for a good look, not 2. GHOST kit's passive.
  Notes:
  >> skill
- **LOW PROFILE** (NP5, rare, built): CAMs and patrols only see you at 60% of their range.
  Notes:
  >> skill
- **COOL HEAD** (NPB, rare, built): the ALERT meter holds 5, not 3, before the alarm trips.
  Notes:
  >> skill
- **FADE** (NPH, epic, built): the moment a CAM or patrol would see you, you fade instead: unseen 10 turns, then 75 to
  charge.
  Notes:
  >> kit
- **STILL** (NPI, rare, built): wait 2 turns in a row somewhere dark and nothing sees you, till you move.
  Notes:
  >> kit : this might be better if it's not for the dark, maybe you gotta wait 1 more turn
- **SHADOW** (NPJ, rare, built): in the dark, nothing sees you unless it's right next to you (CAMs too; a patrol
  walking into you and the SCANNER's beam still count). **And the lights die where you go (Greg, 2026-11-26; built):**
  step into a lit room (not a closet) and it's dark for 6 turns, each time you come in. Folded into SHADOW, not
  NIGHT EYES, so you have to pick it: SHADOW was weak on its own, and this is strong, so it shouldn't come free.
  Notes:
  >> kit
- **GLITCH** (NPK, rare, built): CAMs never see you. Patrols still do. **And PRESSURE TILES don't feel you (Greg,
  2026-11-26; built):** step on one and nothing happens (no ALERT, no patrol coming); it shows as found, and stays armed.
  Notes:
  >> kit pretty powerful
- **SHADOW SUIT** (idea): in a cell no light falls on, CAMs past 4 cells don't see you. (Close to SHADOW now.)
  Notes:
  >> yea shadow trump this we can drop it
- **SOFT SHOES** (idea): your steps make no noise. (Waits on noise, which isn't in.)
  Notes:
  >> yeah i think we have a pretty good set of stuff without dealing with noise as a step mechanic. i think noise can be a thing with explosions, but that's more of a lure mechanic and only is for drawing things attention. we can drop this

### EYES: seeing and knowing
- **NIGHT EYES** (NP6, rare, built): the longer you're in the dark, the farther you see in it (7, then 9, then 11).
  Notes:
  >> skill
- **EARS** (NP9, rare, built): patrols within 6 cells show through walls, dimmed.
  Notes:
  >> skill or maybe we make it a little more powerful and make it kit increase range
- **TAGGED** (NPC, rare, built): tap a unit you can see, then TAG: you see it live, through walls, with the way it
  faces (3 at once). CAMs you've seen stay marked.
  Notes:
  >> kit with no limits
- **MAGPIE** (NPL, rare, built): every LOOT CACHE on the floor shows when you arrive, and stays lit. Not HONEYPOTs.
  Notes:
  >> skill
- **ECHO** (NPM, rare, built): the unseen floor's outlines (walls, doors, halls) show as scrambled letters.
  **Changed (Greg, 2026-11-26; built):** it shows in a duct too, and fills the rooms' floors as well (fainter than the
  walls and halls, so the shape still reads). The characters are the run's seed, repeated along the rows, in upper and
  lower case, with about 1 in 4 scrambled to a digit each turn (`echoGlyph`).
  Notes:
  >> skill
- **HEARTBEAT** (idea): before you take the stairs, see where the next floor's patrols are.
  Notes:
  >> not super interesting we can drop

>> maybe a kit option that give you a very brief view of the floor when you arrive like a flare but not even for a turn just like a transiiton that wipes over the floor when it comes in. that would be a kit level

### HACK: terminals and machines
- **ROOT** (NP2, rare, built): each TERMINAL gives you 2 picks, not 1. HACKER kit's passive.
  Notes:
  >> skill probably
- **ROOTKIT** (NPF, rare, built): every TERMINAL offers all its commands, not a few.
  Notes:
  >> maybe break up the terminal commands into skills and then this one becomes a skill
- **REMOTE** (NPD, epic, built; was BACKDOOR, renamed 2026-11-25, or TELECOM / EXTENSION): hack any TERMINAL you've
  seen, from anywhere on the floor: tap it, then HACK.
  Notes:
  >> kit
- **SABOTEUR** (NPE, rare, built): wreck a CAM or the SCANNER for good: step into it, or WRECK it from beside it.
  Notes:
  >> kit probably, but maybe make it a little more powerful like you can do it from more of a distance or maybe the idea is just to pair it with remote or that long arm one to do it? yea that's probably the way to go.

### MUSCLE: takedowns and taking hits
- **HEAVY HANDS** (NP3, rare, built): takedowns last 60 turns, not 30, and work from the front if the patrol hasn't
  seen you. BRUTE kit's passive.
  Notes:
>> skill it could have 2 steps
- **TURNCOAT** (NP7, rare, built): a patrol you take down by hand gives you its UNIFORM (+1).
  Notes:
  >> kit
- **DODGE** (NPA, rare, built): half the time, a patrol's grab or the SCANNER's beam misses you.
  Notes:
  >> kit or skill

>> there's probably a few other miscle ones we could come up with here or maybe the move ones fit here

### MOVE: getting round, and getting out
- **SPRINTER** (NP4, rare, built): the way-out ALARM runs 50% longer, and every second step in a row is free. RUNNER
  kit's passive.
  Notes:
  >> this is maybe 2 different skills or a skill and a kit
- **KNEE PADS** (NP8, common, built): a step in a duct costs 1 turn, not 2.
  Notes:
  >> skill
- **LONG ARM** (NPG, epic, built): take loot you can see from any distance (a LOOT CACHE, or the payload itself).
  Notes:
  >> kit and we make it do more than just loot, like if you have sabotuer it maybe works too and through cameras!
- **DECOY LOOT** (idea, Greg 2026-11-24: a passive, not gear; built, batch J): when you take the payload, the ALARM waits a few turns
  before it starts.
  Notes:
  >> skill probably

### Not passives, but kit-ish (decided or open)
- **The getaway pick** (decided, Greg 2026-11-25; not built): taking the payload offers a pick of 2 helps for the way
  out (more time on the clock, run faster...).
  Notes:
  >> probably won't need
- **The crash chip** (Greg, 2026-11-25): a CRASH chip that, when you'd die in a corp, shunts you into its SNEAKERNET
  to try to keep going; fail there and you're dead.
  Notes:
  >> still good
- **BACKDOOR, the exotic mod** (decided, Greg 2026-11-25): a SNEAK node on one layer of every corp. (THE BOARD's old
  BACKDOOR post is DEVELOPER now.)
  Notes:
  >> still good

## Kits (the presets now)
- **GHOST** (NK1, built): LOOP; UNIFORM x2, SMOKE x2.
- **HACKER** (NK2, built): ROOT; JAMMER x3, FLARE x2.
- **BRUTE** (NK3, built): HEAVY HANDS; DARTS x3, MED KIT x1.
- **RUNNER** (NK4, built): SPRINTER; NOISE x3, FLARE x2.
  Notes:

## Gear

>> long note on gear. i think gear could also have upgrades in the skill tree, flares seeing more. fleas being more powerful. maybe it would just be a single buy to upgrade gear to lvl 2 gear?

### SEEING
- **FLARE** (common, built): the whole floor lit for 6 turns: you see everything on it. **Changed (Greg, 2026-11-26;
  built): 7 turns (LVL 2: 11), and the last 3 it dies back in to you:** you see 85%, then 70%, then 40% of the way to
  the floor's farthest corner (`FLARE_FADE`). The ORACLE's SHOW ME doesn't fade.
  Notes:
- **FLEA** (rare, built): a tiny CAM bot that scouts ahead (3 cells a turn, under doors); nothing sees it. It stops
  to watch a patrol or CAM. It disarms a PRESSURE TILE it crosses.
  Notes:
  >> the disarm pressure plate could be the lvl 2 gear
- **GLOWSTICK** (idea): drop it: 5 cells round it lit, for the rest of the floor.
  Notes:
  >> i think this is good but lets make it function like a remote camera you see all the stuff around it live: gear that functions like a dropped camera, like a duplicate you it has full 360 vision
- **NIGHT VISION** (idea): you see twice as far, 10 turns.
  Notes:
  >> nah
- **SONAR** (idea): everything that moves, through walls, for a turn. A little noise.
  Notes:
  >> nah already have skills
- **BLUEPRINT** (idea; Term: MAP): the floor's walls and doors, not what's in the rooms.
  Notes:
  >> maybe it's a kit or there's already kind of skills and kits that do this.. i also think there's a terminal command that's like a flare. maybe it is more limited like this describes
- **KEYHOLE** (idea): stand at a door and see the room behind it. (PEEK at a door does this now.)
>> this is a skill level thing i like it
  Notes:
- **PERISCOPE** (idea): see round a corner from a cell next to you. (PEEK does this now.)
  Notes:
  >> peek replaced this
- **BUG** (idea): stick it on a wall: you see its room from anywhere on the floor.
  Notes:
  >> that's the cam idea i threw into glowstick. bug is a better name for it
- **CAM TAP** (idea; Term: FRIENDLY CAMS): put it on a CAM: you see what it sees.
  Notes:
  >> friendly cam already does
- **EXIT MAP** (idea): every way out on this floor.
  Notes:
  >> nah

### NOT BEING SEEN
- **UNIFORM** (rare, built): patrols take you for staff for 15 turns, unless they're right next to you.
  Notes:
  >> it's good, maybe lvl 2 increases duration, maybe ltos of the gear upgrades are just duration
- **SMOKE** (common, built): a 3x3 cloud for 6 turns; nothing sees through it, you included.
  Notes:
  >> i've never used but seems fine
- **CLOAK** (epic, built): nothing sees you for 5 turns; a takedown or a station breaks it.
  Notes:
  >> prolly good
- **JAMMER** (rare, built): the nearest CAM you can see goes dead 10 turns, and the PRESSURE TILES you've found in its
  range die for good.
  Notes:
  >> sure
- **LOOP TAPE** (idea): a CAM plays an old loop and doesn't see you for 12 turns.
  Notes:
  >> nah jammer basically does it
- **SPRAY CAN** (idea): blinds a CAM for good, but a patrol that walks by sees the paint and comes looking.
  Notes:
  >> nah
- **CARDBOARD BOX** (idea, Greg's pick for later): hide in it; standing still you're a box; moving while seen, caught.
  Rides the belts as a box. (A feat waits on it.)
  Notes:
  >> i'm kind of thinking the box should be something on the map that you use. maybe there's a stealth skill unlock to allow you to hide in them and walk.. maybe you can normally hide in them like plants but you need the upgrade to walk
- **SPOOF BADGE** (idea): a CAM reads you as staff, once per CAM.
  Notes:
  >> nah
- **HOLO DECOY** (idea): a copy of you appears; CAMs and patrols go after it.
  Notes:
  >> yeah i think this one is good it makes noise and draw the patrols to it, it also raises the alarm once they see it

### DISTRACTIONS
- **NOISE** (common, built): throw it up to 6 cells; patrols near where it lands go to look.
  Notes:
  >> sure
- **COIN** (idea): flick it 3 cells. A small noise, but you have 5.
  Notes:
  >> nah
- **RC CAR** (idea): drive it a few turns instead of yourself; patrols chase it.
  Notes:
  >> nah this is kind of the flea idea
- **DRONE** (idea): fly it over walls; it sees for you; loud if it crashes.
  Notes:
  >> nah we already have seeing stuff. maybe if the drone actually shot at patrols or something with darts so you can drop it as you're running away?
- **GLITTER** (idea): CAM cones in the room jump about at random, 6 turns.
  Notes:
  >> nah
- **PHONE RING** (Term, built): ring a phone in a room you've seen; the nearest patrol goes to answer it.
  Notes:
  >> this is kinda like the knock but i like it
- **FIRE DRILL** (Term, built): every patrol heads for the nearest way out, 10 turns.
  Notes:
  >> yep
- **LIGHTS OUT** (Term, built; FUSE PULL as gear): the power's off 25 turns: every room dark, the belts stop.
  Notes:
  >> is there gear to do the same thing?

### TAKING THEM DOWN
- **DARTS** (rare, built): the nearest patrol you can see (within 10) is out 15 turns. Quiet.
  Notes:
  >> yep
- **BLINDER** (rare, built): the nearest patrol or guard you can see is blind 10 turns; take it from any side.
  Notes:
  >> yep
- **TASER** (idea): a patrol next to you is out 6 turns.
  Notes:
  >> nah kinda just the same as darts though right?
- **SNARE** (idea): lay it down; a patrol that steps in it is stuck 8 turns.
  Notes:
  >> this one is alright, maybe its actually a knock out or if it's a snare it catches anything for those 6 rounds so if there's multiple it catches all of them
- **CALTROPS** (idea): a 3x3 patrols cross at half speed.
  Notes:
  >> snare above kinda covers it
- **EMP** (idea): every CAM and SCANNER within 6 dead 12 turns; patrols stunned 2.
  Notes:
  >> powerful maybe a little more range.. maybe that's lvl 2
- **LOCKDOWN** (Term, built): every patrol and guard frozen 15 turns.
  Notes:
- **RECALL** (Term, built): the patrol nearest you walks off the floor.
  Notes:

### BREAKING THINGS
- **FRAG** (common, built; no kit carries it, explosions don't break things yet): blows the 3x3 round you. LOUD.
  Notes:
  >> fine as a weapon, i think you renamed this or it's on a list. i guess it can destroy stuff, it's pretty weird it's a radius around you and you don't get hurt, but i guess it's a game so it's fine
- **THERMITE** (idea): burns through one wall cell, quietly, over 3 turns.
  Notes:
  >> maybe just use breach below
- **BREACH** (idea): a line of 5 through walls, the way you face. (BREACH is the corp button's name too.)
  Notes:
  >> this seems good. maybe we call it drill instead since breach is a thing
- **TILES OFF** (Term, built): this floor's PRESSURE TILES dead for good, and shown.
  Notes:
  >> i like something built just to address pressure tiles so this one seems good
- **CAMS OFF** (Term, built): every CAM on the floor dead for good.
  Notes:
  >> keep as terminal

### MOVING
- **GRAPPLE** (idea): zip to any cell in a straight line, up to 6 away.
  Notes:
  >> interesting. maybe level 2 allow you grapple up a chute?
  (Built: LVL 2 climbs the chute from anywhere in THE TRASH; aim it and tap the chute's end `▴`. Greg, 2026-11-26.)
- **VENT KEY** (idea): make a vent in the wall next to you; if there's a duct behind it, you're in.
  Notes:
  >> nah
- **LOCKPICK** (idea): opens a locked door, 3 turns. (Waits on locked doors past the CAPTCHA.)
  Notes:
  >> maybe if we have locked doors, but locked doors create tricky things, we gotta make sure you can get through them. i would say lockpick becomes a skill and it takes time like you say here
- **ADRENALINE** (idea): 2 steps a turn, 5 turns. (A getaway pick, maybe.)
  Notes:
  >> maybe there's already the runner skill or kit but i like a temp version so you're not wasting a kit for it
- **ROPE** (idea): down a floor from where you stand.
  Notes:
  >> maybe a destructive version it makes a hole down to the next floor and we pick a spot on the next floor.. maybe it isn't random maybe it does try to put it close to the lower floor, but if there's actually nothing below the spot it bumps you to the nearest cvalid spot.. also wouldn't work on the lowest level? or maybe it busts you down to a hidden sewer floor?
- **BLINK** (idea): swap places with a thing you can see.
  Notes:
  >> i like a teleport idea but something like you drop a beacon and then can teleport to that beacon. it's more of an escape plan, but maybe too powerful

### TIME, HEALTH, THE JOB
- **MED KIT** (common, built): +1 INT. Works in a duct.
  Notes:
  >> sure
- **COFFEE** (idea; a COFFEE machine is built: +1 INT, +1 ALERT): +20 turns on a clock.
  Notes:
  >> i think this is built from the coffee machine
- **SCRAMBLER** (idea; Term: ALARM DELAY): +15 turns on the alarm.
  Notes:
  >> good on term maybe it should be more
- **FAKE PAYLOAD** (idea; see DECOY LOOT above): leave it where the real one was; the alarm waits 10 turns.
  Notes:
  >> nah already have decoy above
- **SECOND BAG** (idea): carry a second payload out.
  Notes:
  >> interesting.. yeah as a gear i could see it maybe. it just reopens the load out pick screen? you wouldn't allow the player to pick a loadout that also has this gear tho so its kinda weird.. unless it didn't open the screen it just let you choose one of the predefined loadouts/kits?
- **LOOKOUT** (idea): a crew member at your door calls out patrols near the exit. (The crew cursors may cover this.)
  Notes:
  >> yea this is a crew idea. i'm not sure how the crews work either as a skill or a gear.. i think it works as a gear you can bring in.. maybe also a action you can make on a terminal or a phone if you unlock a skill? it's not specific to a crew member this can be once we merge
- **GETAWAY VAN** (idea): one way out (the fire exit, the chute) counts as clean, once.
  Notes:
  >> chute isn't a way out anymore. i think we're moving away from there being a bad exit or at least from the main propper exit is the one you came in. because there's still not enoguh time without special skills to get all the way back to the entry way.

## Decided from the notes pass (Greg, 2026-11-25)
- **TOOLS, not gear** (Greg, 2026-11-25): what you carry in SNEAKERNET is TOOLS on screen. GEAR is the main game's, and
  these don't cross over. Done in the demo the same day: only the words you see (the tray's `[⇄ TOOLS]`, the loadout's
  TOOL 1 / TOOL 2, the stations); the code keeps its names (`S.gear`, `SNK_ITEMS`, `GEAR_SLOTS`). These docs still say
  gear in places: read it as tools.
The `>>` notes above are Greg's sort. What came of talking them through:
- **Gear upgrades:** not a buy for each piece. One skill-tree buy levels up a set of gear, or two buys, each for a
  set. Level 2s from the notes: FLEA disarms PRESSURE TILES (its level 2, not its base); UNIFORM lasts longer; EMP
  reaches farther; GRAPPLE goes up a chute; most of the rest last longer.
- **KNOCK:** an action beside a wall, like PEEK. It lures patrols and guards. A skill grows its range. LONG ARM lets
  you knock from a distance too.
- **The way out:** try to get all the way back out, or to a farther exit, but there has to be a reasonable way to do
  it.
  - Don't cut the pay for the only exit that works now, the fire door. If you're already hurting, it's the sensible
    way out. (So the FIRE EXIT's -30% goes.)
  - The real problem: the ALARM running out and killing you isn't satisfying. **Idea (Greg):** the clock stays, but
    what it does is bring in more security: a new guard or patrol on your floor every 10 turns. Maybe a new unit
    type that spawns and heads for the vault.
- **More than one payload:** some maps have two `$`, and nothing stops you taking both. Either one starts the ALARM,
  and it carries on as normal. For example, an easy `$` on F2, and a better one at the bottom; you can still snatch
  the F2 one on your way back. SECOND BAG isn't needed for that.
- **COFFEE (gear):** dropped. The COFFEE machine stays.
- **Names:** **SKILLS** are what you unlock on the tree, for good. **AUGMENTS** are the stronger passives you slot
  into a loadout, like LONG ARM (what the notes above call "kit"). Better names are welcome.
- **TERMINAL commands go on the tree too,** under HACK, as REP buys. They come in packs, a few commands a buy, which
  keeps the tree shorter. ALARM DELAY now holds off the next reinforcements.
- **The preset kits:** a taste. Each has one augment plus a skill or two you may not have unlocked yet. A custom
  loadout takes 2 augments, so once you've unlocked enough, yours beats the presets.
- **SPRINTER splits:** the free second step is an augment. (The longer clock is a skill.)
- **WIRETAP** (an augment; the name is Claude's): EARS, stronger. Every patrol in range shows through walls, live.
  Greg: good, a decent augment; 12 cells may be too much range (9 for now, to tune). EARS stays the skill.
- **EARS is PAGER now** (a skill, Greg 2026-11-25): it beeps when someone shows up. A unit that spawns (the
  reinforcements), walks onto your floor or wakes up (a takedown, DARTS) shows in its colors for 1 turn, wherever it
  is, then greys out where it was, as with a FLARE. It ties to the new way out. Nothing else does it: WIRETAP is live
  but near, TAGGED follows the ones you pick, LOADING SCREEN is the whole floor once as you arrive (and since 2026-11-26, a stairs you've seen is a live camera on its room). (The demo's "a
  PATROL comes to." only says so if you can see it.) The name is from the BEEPER note. Built: NP9 is PAGER (sneakernet/data/chips.js).
- **ECHO takes the near sense** (Greg): as well as the floor's outlines, patrols within 5 cells show through walls,
  dimmed (the old EARS, shorter). Some passive awareness without an augment.
- **WIRETAP stays as it is**, on its own now: every patrol within 9 cells, live, through walls.
- **TAGGED** (Greg): a tagged unit that's out shows its z. And every one you knock out is tagged by itself, so you see
  it wake. It overlaps PAGER a little, but it's an augment, so it steps on no one.
- **What counts as "you can see it"** (Greg and Claude, 2026-11-25): **SIGHT** is your eyes, a PEEK, a friendly CAM,
  a FLEA, and the BUG (when it's built). What they see counts as seen, so LONG ARM, BLINDER and the like work through
  them (in the demo the FLEA already does, as friendly CAMs do). **KNOWING** is TAGGED, WIRETAP, ECHO and PAGER: they
  show you where things are, but you can't act through them. TAGGED as sight would be too strong (one tag and LONG
  ARM, BLINDER and SABOTEUR reach across the floor).
- **NIGHT EYES: the full range at once** (Greg, 2026-11-25; built the same day): 11 in the dark from the moment you
  step into it. No waiting for your eyes to adjust (it was 7, then 9, then 11, every 3 turns).
- **SABOTEUR takes PRESSURE TILES too** (Greg, 2026-11-25; built in the demo the same day): one you've found, WRECK
  it from beside it (ACTIONS). Stepping on one still sets it off. (The other ways to kill tiles: TILES OFF, a JAMMER,
  a FLEA crossing it.)
- **SABOTEUR with REMOTE:** "through a terminal" was wrong (Greg). Open: with REMOTE, wreck any CAM you've ever seen
  on the floor from anywhere (the CAMs are networked; not the SCANNER), against LONG ARM's anything you can see now,
  CAMs and the SCANNER; or drop the REMOTE combo.
- **DUCT RAT** (a skill; Claude's extra): the ducts near you show, even unfound ones. Greg: a bit weak alone, so it
  also lets you drop into a duct from anywhere over it, not just at a vent. (Out anywhere too? Open.)
- **The extras stay** (Greg, 2026-11-25): no cutting yet. The tree is big (27 buys, about 3,000 REP), but they're
  ideas to keep.
- **What a TERMINAL offers** (Greg and Claude, 2026-11-25):
  - **BASICS** is a starter (free): 2 slots, from MAP, ALARM DELAY and PHONE RING (PHONE RING moves here from
    FACILITIES, so a first terminal is a real choice).
  - **Each pack you buy adds a slot,** always one of that pack's commands (picked at random inside it). You see what
    you paid for, and each pack's slot means something: SECURITY is the CAMs, ADMIN is the people.
  - **Plus the BONUS, always** (Greg's name: it may be one you own, so not a "loaner"): one random command that isn't
    on the list already, from all of them, owned or not. It's there at every stage, after ADMIN and with ROOTKIT too,
    so a buy only ever adds: ADMIN never costs you the BONUS. (Not only from packs you don't own: then buying the last
    pack would just swap it for that pack's slot and add nothing: Greg.)
  - So: nothing bought, 3 to pick from; each pack +1 (4, 5, 6). **ROOTKIT:** every command you own, plus the BONUS.
  - **1 pick;** ROOT makes it 2.
  - The training's and THE BBS's terminals are set by hand: none of this.
  - To watch: 6 is a lot to read on a phone. If it is, cap it and let the slots take turns.
- **Greg's tree** (2026-11-25, laid out and wired in the mockup; now its defaults). Five trees, by their roots:
  - **LOOP:** COOL HEAD → LOUD KNOCK → FADE → BOX WALK; LOW PROFILE → SHADOW → NIGHT EYES. STILL needs NIGHT EYES
    and BOX WALK.
  - **ECHO:** LOADING SCREEN → MAGPIE → SABOTEUR; TAGGED → PAGER → KEYHOLE. WIRETAP needs KEYHOLE and SABOTEUR.
  - **TERM: SECURITY** (BASICS is the free starter, on its own): GLITCH → ADMIN and FACILITIES → REMOTE (which also
    needs DECOY LOOT) → ROOTKIT.
  - **HEAD START:** ROOT → DECOY LOOT (into REMOTE, and GEAR LOUD).
  - **TOUGH:** HEAVY HANDS I → TURNCOAT → HEAVY HANDS II; LOCKPICK → LONG ARM → DODGE; KNEE PADS → SPRINTER → DUCT
    RAT. BOUNCER needs HEAVY HANDS II, DODGE and DUCT RAT.
  - **Two or more wires in: you need all of them** (Greg). The mockup already works that way.
  - **Decided (Greg, 2026-11-25): augments are bought on the tree,** steps on the way down. Buying one unlocks it for
    your loadout.
  - **Prices, weighted** (Greg): skills start at 10 and go up a little as you go down (10, 15, 20, 25, 30); augments
    50 to 100 (50, then +10 a step); a capstone (nothing below it) about 100: STILL, WIRETAP, BOUNCER, ROOTKIT. TERM
    packs price as skills; BASICS is free; GEAR LVL 2 is an auto unlock. The whole tree: about 1,500 REP. (The
    mockup's prices are worked out from depth in Greg's wiring.)
  - **Combos: cleared** (Greg). They exist, but mostly that's LONG ARM being strong: it goes with a lot. SABOTEUR with
    REMOTE is dropped. The one kept, for fun: **STILL + BOUNCER** (stand still, unseen; they walk into you and drop).
    The presets get the good pairs, maybe the medium ones, so there's a reason to unlock things yourself.
- **The SYMMETRIC layout** (Claude, 2026-11-25, from Greg: the trees came out lopsided; TOUGH's shape just worked):
  every tree the same shape, a root, two branches of three (skill → augment → skill), a capstone that needs both. 8
  nodes a tree, 40 in all. The mockup's default now; Greg's first layout loads from its LAYOUT list.
  - **LOOP:** COOL HEAD → FADE → BOX WALK | LOW PROFILE → SHADOW → NIGHT EYES | STILL.
  - **ECHO:** MAGPIE → LOADING SCREEN → KEYHOLE | PAGER → TAGGED → DUCT RAT | WIRETAP.
  - **SECURITY:** ROOT → SABOTEUR → FACILITIES | ADMIN → GLITCH → ROOTKIT | REMOTE.
  - **TOUGH:** HEAVY HANDS I → TURNCOAT → HEAVY HANDS II | LOCKPICK → LONG ARM → DODGE | BOUNCER.
  - **HEAD START:** KNEE PADS → SPRINTER → DECOY LOOT | LOUD KNOCK → SPAM → DEADBOLT | SOCK PUPPET. The getting-out
    tree: run fast, buy time, send them after ghosts, walk out as one of them. **Decided (Greg, 2026-11-25):**
    - **SPAM** (augment; Greg's super decoys): once a floor, fake @s all over the floor for 8 turns; anything that sees
      one goes after it; they don't raise the ALERT. **Changed (Greg, 2026-11-26; built): not once a floor, a
      recharge of 40 turns** (counted across floors, as FADE's). Charging, ACTIONS still lists it, with the turns left.
    - **DEADBOLT** (skill; Greg's door idea): a door you close behind you is locked; anything after you takes 5 turns
      to get through it.
    - **SOCK PUPPET** (capstone; Greg's Agent Smith take-over): swap places with the last patrol or guard you knocked
      out, on any floor (an ACTIONS entry). As often as you like: each swap costs a takedown. It stays out where you
      were and wakes there: knock out the guard by the exit on the way in and that's your way out, or swap a guard
      into a closet and it wakes up stuck there. Not broken, Greg: pulling a floor's patrols off one at a time costs a
      takedown each. No UNIFORM with it (Claude had one; too much with no limit).
    - **Changed (Greg, 2026-11-26; built): it's always the last one you knocked out, even once it's back up.** The
      limit is that it's the last: saving a swap back to F1 means knocking out nobody else on the way. Claude's take
      for an awake one: it lands where you stood dazed (stunned 3 turns), so it doesn't see you leave.
    - **Where a swapped unit goes when it wakes** (Greg, 2026-11-25; either way was fine): a **patrol walks back to
      its round**, across floors too: to the stairs, up or down, then back on its route (the same as a unit coming
      onto a floor for the reinforcements). Cheap to work out: the floors are small grids, one path to the stairs and
      one from them. (Fallback if it's ever a problem: it makes a small new loop where it woke.) A **guard stays
      where it wakes**: its post is wherever it stands (the closet joke). In practice the cross-floor swap is for
      getting back to the way in; anything else is shenanigans.
    - To fix when it's built: a patrol waking from a takedown has no way back yet (it never moved before); its next
      step would jump it onto its route (patStep). Route it back, as after a BLINDER (`p.back`).
    - The other teleports: only one in a tree. A terminal you've used (once; HACK territory), a random swap (no plan),
      and **phones** (jump between any phones on the floor, once you're at one: Greg likes it better than the
      terminal; needs phones built first: later, gear or a TERM command). Dropped: a BEACON you place (you'd always put
      it by the exit).
    - Kept for another slot: **LAG** (everything else moves every other turn for a while), glitching through walls.
  - Moved to fit: TOUGH's KNEE PADS branch to HEAD START (a real movement tree, not a bridge), DUCT RAT to ECHO
    (seeing ducts), LOUD KNOCK to HEAD START (a lure for getting out), SABOTEUR to SECURITY; REMOTE is SECURITY's
    capstone. Prices by depth: 10, 15, 70, 25, then 100; 330 a tree, about 1,650 in all.
  - A same-shape tree is one screen layout for all five in the neon UI, too.
- **Decided (Greg, 2026-11-25): GEAR LVL 2 unlocks in either tree** (option A): QUIET the first time you buy a
  last-row skill (row 4, above the capstone) in LOOP or ECHO; LOUD the same in TOUGH or HEAD START. Not wired to
  particular nodes. (Dropped: B, each tree leveling its own gear.)
- **The tree in the game's screen, round 1:** `docs/mockups/skilltree_ui.html`, five takes at 36 x 38, full screen
  (no header or tray), each ending in the same card (the picked skill, BUY): 1 TABS + a list (a sub-tab a tree), 2
  THE WEB (Path of Exile, simpler: the trees reach out from you; drag both ways; zoom out to 3-letter codes), 3 THE
  CLIMB (the sector map: each tree a climb, all five stacked), 4 THE CHIP RACK (all 40 on one screen as the deck's
  chips), 5 C:\SKILLS> (a DOS TREE listing). Colors: rows 1-2 rare, 3-4 epic, the capstone legendary (Greg: just a
  look). Tab names cut to fit: SECURITY is HACK, HEAD START is EXIT.
- **GEAR LVL 2 is an auto unlock,** not a buy (Greg): it comes by itself once you have what it's wired to. QUIET:
  NIGHT EYES and KEYHOLE (the LOOP and ECHO trees). LOUD: DECOY LOOT and HEAVY HANDS II. Maybe by a level in a tree
  instead of particular nodes.
- **Decided (Greg, 2026-11-25): gear unlocks in 2 steps a tree at most, no more.** There's already a lot to buy and
  keep track of. **Your first buy in a tree** unlocks its gear for your loadout; **your second buy in it, any node,**
  unlocks its stronger gear. No gear nodes on the tree: it's just the rule. The everyone gear is unlocked from the
  start. Claude's split, to check:
  - **Everyone:** FLARE, NOISE, MED KIT.
  - **LOOP:** SMOKE, UNIFORM, HOLO DECOY, BOX; then CLOAK.
  - **BOX** (Greg, 2026-11-26; built): a tool. Use it and a CARDBOARD BOX folds out where you stand (plain floor
    only: not a door, a station or a belt), with you in it. It stays when you step out; with BOX WALK it comes along.
    A found box can't leave its room (a carried box can't go through a door), so this is a box wherever you need one.
    2 a slot, common.
  - **ECHO:** FLEA; then BUG.
  - **SECURITY:** JAMMER, SNARE (a trap: security's own kit, turned round; Greg moved it off TOUGH); then EMP.
  - **HEAD START:** ADRENALINE, GRAPPLE; then ROPE, BEACON.
  - **TOUGH:** DARTS, BLINDER; then DRILL, CHARGE (was FRAG).
- (Before that) **Gear unlocks as you go down a tree** (Greg's idea, 2026-11-25): you don't get every gear at once.
  Claude's first take, staggered (dropped: too much to track):
  - Everyone starts with FLARE, NOISE and MED KIT.
  - **LOOP** (hiding): SMOKE, then UNIFORM, then CLOAK; HOLO DECOY.
  - **ECHO** (seeing): FLEA, then BUG.
  - **SECURITY** (hacking): JAMMER, then EMP.
  - **HEAD START** (getting out): ADRENALINE, then GRAPPLE, then ROPE or BEACON.
  - **TOUGH** (hands): DARTS, then BLINDER and SNARE, then DRILL and CHARGE (was FRAG).
  - How: AUTO nodes on the tree (you see them coming), or by how many buys you have in that tree (2, 4, 6: it
    doesn't care how the tree's wired).
- **The skill tree, roughed out:** the mockup `docs/mockups/sneakernet_tree.html`: drag the nodes about, hover for
  what each does, write notes, then COPY to hand back.
