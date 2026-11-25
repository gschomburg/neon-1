# SNEAKERNET kit: every passive and every gear

A working list for Greg to go through and make notes on (2026-11-25). What's built is in the demo,
`dist/lab/sneakernet.html` (`SNK_CHIPS`, `SNK_ITEMS`). The ideas come from docs/SNEAKERNET.md: "Kit: what you bring
in", its "50 ideas, to cut down", and the playtest notes. The groups are a first sort, Claude's: move things about.
Write notes under any item, on its **Notes:** line.

- **Built:** in the demo. The code is its id there (NP passives, NK kits).
- **Idea:** not built.
- **Term:** it's a TERMINAL command now. It could become a passive or gear as well.

## Passives

### STEALTH: not being seen
- **LOOP** (NP1, rare, built): a CAM needs 3 turns on you for a good look, not 2. GHOST kit's passive.
  Notes:
- **LOW PROFILE** (NP5, rare, built): CAMs and patrols only see you at 60% of their range.
  Notes:
- **COOL HEAD** (NPB, rare, built): the ALERT meter holds 5, not 3, before the alarm trips.
  Notes:
- **FADE** (NPH, epic, built): the moment a CAM or patrol would see you, you fade instead: unseen 10 turns, then 75 to
  charge.
  Notes:
- **STILL** (NPI, rare, built): wait 2 turns in a row somewhere dark and nothing sees you, till you move.
  Notes:
- **SHADOW** (NPJ, rare, built): in the dark, nothing sees you unless it's right next to you.
  Notes:
- **GLITCH** (NPK, rare, built): CAMs never see you. Patrols still do.
  Notes:
- **SHADOW SUIT** (idea): in a cell no light falls on, CAMs past 4 cells don't see you. (Close to SHADOW now.)
  Notes:
- **SOFT SHOES** (idea): your steps make no noise. (Waits on noise, which isn't in.)
  Notes:

### EYES: seeing and knowing
- **NIGHT EYES** (NP6, rare, built): the longer you're in the dark, the farther you see in it (7, then 9, then 11).
  Notes:
- **EARS** (NP9, rare, built): patrols within 6 cells show through walls, dimmed.
  Notes:
- **TAGGED** (NPC, rare, built): tap a unit you can see, then TAG: you see it live, through walls, with the way it
  faces (3 at once). CAMs you've seen stay marked.
  Notes:
- **MAGPIE** (NPL, rare, built): every LOOT CACHE on the floor shows when you arrive, and stays lit. Not HONEYPOTs.
  Notes:
- **ECHO** (NPM, rare, built): the unseen floor's outlines (walls, doors, halls) show as scrambled letters.
  Notes:
- **HEARTBEAT** (idea): before you take the stairs, see where the next floor's patrols are.
  Notes:

### HACK: terminals and machines
- **ROOT** (NP2, rare, built): each TERMINAL gives you 2 picks, not 1. HACKER kit's passive.
  Notes:
- **ROOTKIT** (NPF, rare, built): every TERMINAL offers all its commands, not a few.
  Notes:
- **REMOTE** (NPD, epic, built; was BACKDOOR, renamed 2026-11-25, or TELECOM / EXTENSION): hack any TERMINAL you've
  seen, from anywhere on the floor: tap it, then HACK.
  Notes:
- **SABOTEUR** (NPE, rare, built): wreck a CAM or the SCANNER for good: step into it, or WRECK it from beside it.
  Notes:

### MUSCLE: takedowns and taking hits
- **HEAVY HANDS** (NP3, rare, built): takedowns last 60 turns, not 30, and work from the front if the patrol hasn't
  seen you. BRUTE kit's passive.
  Notes:
- **TURNCOAT** (NP7, rare, built): a patrol you take down by hand gives you its UNIFORM (+1).
  Notes:
- **DODGE** (NPA, rare, built): half the time, a patrol's grab or the SCANNER's beam misses you.
  Notes:

### MOVE: getting round, and getting out
- **SPRINTER** (NP4, rare, built): the way-out ALARM runs 50% longer, and every second step in a row is free. RUNNER
  kit's passive.
  Notes:
- **KNEE PADS** (NP8, common, built): a step in a duct costs 1 turn, not 2.
  Notes:
- **LONG ARM** (NPG, epic, built): take loot you can see from any distance (a LOOT CACHE, or the payload itself).
  Notes:
- **DECOY LOOT** (idea, Greg 2026-11-24: a passive, not gear): when you take the payload, the ALARM waits a few turns
  before it starts.
  Notes:

### Not passives, but kit-ish (decided or open)
- **The getaway pick** (decided, Greg 2026-11-25; not built): taking the payload offers a pick of 2 helps for the way
  out (more time on the clock, run faster...).
  Notes:
- **The crash chip** (Greg, 2026-11-25): a CRASH chip that, when you'd die in a corp, shunts you into its SNEAKERNET
  to try to keep going; fail there and you're dead.
  Notes:
- **BACKDOOR, the exotic mod** (decided, Greg 2026-11-25): a SNEAK node on one layer of every corp. (THE BOARD's old
  BACKDOOR post is DEVELOPER now.)
  Notes:

## Kits (the presets now)
- **GHOST** (NK1, built): LOOP; UNIFORM x2, SMOKE x2.
- **HACKER** (NK2, built): ROOT; JAMMER x3, FLARE x2.
- **BRUTE** (NK3, built): HEAVY HANDS; DARTS x3, MED KIT x1.
- **RUNNER** (NK4, built): SPRINTER; NOISE x3, FLARE x2.
  Notes:

## Gear

### SEEING
- **FLARE** (common, built): the whole floor lit for 6 turns: you see everything on it.
  Notes:
- **FLEA** (rare, built): a tiny CAM bot that scouts ahead (3 cells a turn, under doors); nothing sees it. It stops
  to watch a patrol or CAM. It disarms a PRESSURE TILE it crosses.
  Notes:
- **GLOWSTICK** (idea): drop it: 5 cells round it lit, for the rest of the floor.
  Notes:
- **NIGHT VISION** (idea): you see twice as far, 10 turns.
  Notes:
- **SONAR** (idea): everything that moves, through walls, for a turn. A little noise.
  Notes:
- **BLUEPRINT** (idea; Term: MAP): the floor's walls and doors, not what's in the rooms.
  Notes:
- **KEYHOLE** (idea): stand at a door and see the room behind it. (PEEK at a door does this now.)
  Notes:
- **PERISCOPE** (idea): see round a corner from a cell next to you. (PEEK does this now.)
  Notes:
- **BUG** (idea): stick it on a wall: you see its room from anywhere on the floor.
  Notes:
- **CAM TAP** (idea; Term: FRIENDLY CAMS): put it on a CAM: you see what it sees.
  Notes:
- **EXIT MAP** (idea): every way out on this floor.
  Notes:

### NOT BEING SEEN
- **UNIFORM** (rare, built): patrols take you for staff for 15 turns, unless they're right next to you.
  Notes:
- **SMOKE** (common, built): a 3x3 cloud for 6 turns; nothing sees through it, you included.
  Notes:
- **CLOAK** (epic, built): nothing sees you for 5 turns; a takedown or a station breaks it.
  Notes:
- **JAMMER** (rare, built): the nearest CAM you can see goes dead 10 turns, and the PRESSURE TILES you've found in its
  range die for good.
  Notes:
- **LOOP TAPE** (idea): a CAM plays an old loop and doesn't see you for 12 turns.
  Notes:
- **SPRAY CAN** (idea): blinds a CAM for good, but a patrol that walks by sees the paint and comes looking.
  Notes:
- **CARDBOARD BOX** (idea, Greg's pick for later): hide in it; standing still you're a box; moving while seen, caught.
  Rides the belts as a box. (A feat waits on it.)
  Notes:
- **SPOOF BADGE** (idea): a CAM reads you as staff, once per CAM.
  Notes:
- **HOLO DECOY** (idea): a copy of you appears; CAMs and patrols go after it.
  Notes:

### DISTRACTIONS
- **NOISE** (common, built): throw it up to 6 cells; patrols near where it lands go to look.
  Notes:
- **COIN** (idea): flick it 3 cells. A small noise, but you have 5.
  Notes:
- **RC CAR** (idea): drive it a few turns instead of yourself; patrols chase it.
  Notes:
- **DRONE** (idea): fly it over walls; it sees for you; loud if it crashes.
  Notes:
- **GLITTER** (idea): CAM cones in the room jump about at random, 6 turns.
  Notes:
- **PHONE RING** (Term, built): ring a phone in a room you've seen; the nearest patrol goes to answer it.
  Notes:
- **FIRE DRILL** (Term, built): every patrol heads for the nearest way out, 10 turns.
  Notes:
- **LIGHTS OUT** (Term, built; FUSE PULL as gear): the power's off 25 turns: every room dark, the belts stop.
  Notes:

### TAKING THEM DOWN
- **DARTS** (rare, built): the nearest patrol you can see (within 10) is out 15 turns. Quiet.
  Notes:
- **BLINDER** (rare, built): the nearest patrol or guard you can see is blind 10 turns; take it from any side.
  Notes:
- **TASER** (idea): a patrol next to you is out 6 turns.
  Notes:
- **SNARE** (idea): lay it down; a patrol that steps in it is stuck 8 turns.
  Notes:
- **CALTROPS** (idea): a 3x3 patrols cross at half speed.
  Notes:
- **EMP** (idea): every CAM and SCANNER within 6 dead 12 turns; patrols stunned 2.
  Notes:
- **LOCKDOWN** (Term, built): every patrol and guard frozen 15 turns.
  Notes:
- **RECALL** (Term, built): the patrol nearest you walks off the floor.
  Notes:

### BREAKING THINGS
- **FRAG** (common, built; no kit carries it, explosions don't break things yet): blows the 3x3 round you. LOUD.
  Notes:
- **THERMITE** (idea): burns through one wall cell, quietly, over 3 turns.
  Notes:
- **BREACH** (idea): a line of 5 through walls, the way you face. (BREACH is the corp button's name too.)
  Notes:
- **TILES OFF** (Term, built): this floor's PRESSURE TILES dead for good, and shown.
  Notes:
- **CAMS OFF** (Term, built): every CAM on the floor dead for good.
  Notes:

### MOVING
- **GRAPPLE** (idea): zip to any cell in a straight line, up to 6 away.
  Notes:
- **VENT KEY** (idea): make a vent in the wall next to you; if there's a duct behind it, you're in.
  Notes:
- **LOCKPICK** (idea): opens a locked door, 3 turns. (Waits on locked doors past the CAPTCHA.)
  Notes:
- **ADRENALINE** (idea): 2 steps a turn, 5 turns. (A getaway pick, maybe.)
  Notes:
- **ROPE** (idea): down a floor from where you stand.
  Notes:
- **BLINK** (idea): swap places with a thing you can see.
  Notes:

### TIME, HEALTH, THE JOB
- **MED KIT** (common, built): +1 INT. Works in a duct.
  Notes:
- **COFFEE** (idea; a COFFEE machine is built: +1 INT, +1 ALERT): +20 turns on a clock.
  Notes:
- **SCRAMBLER** (idea; Term: ALARM DELAY): +15 turns on the alarm.
  Notes:
- **FAKE PAYLOAD** (idea; see DECOY LOOT above): leave it where the real one was; the alarm waits 10 turns.
  Notes:
- **SECOND BAG** (idea): carry a second payload out.
  Notes:
- **LOOKOUT** (idea): a crew member at your door calls out patrols near the exit. (The crew cursors may cover this.)
  Notes:
- **GETAWAY VAN** (idea): one way out (the fire exit, the chute) counts as clean, once.
  Notes:
