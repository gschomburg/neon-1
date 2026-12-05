# NEW USER: DIALUP's quest, and the way into SNEAKERNET

**The story changed (Greg, 2026-12-01):** the quest was FORTY DOLLARS, and DIALUP was paying a debt. Now the
forty-dollar registration carries DIALUP's patch for his Y2K-broken back door in OFFICEVERSE (SNEAKERNET is his door),
and the game's year is 2018. The new story and every line are in docs/NEW_USER_COPY.md; this draft below is the old
story, kept for how it was built.

`dist/engine/forty.js` runs it, the words are in
`dist/data/quests.js` (QUEST_INFO.dialup, the `dialup...` calls, the scenes `dialtone`, `registered`, `registeredSeen`)
and show up in QUEST_DIALOG.md, which is generated. The ad is `officeverse` in `dist/data/ads.js`. Checked:
`tools/checks/tests/forty.js`. To try it: the dev menu's `[40 dollars: ...]` sets the step (REGISTER: THE BBS is on the
next run's map). The design draft below (Claude, 2026-11-24) is what it was built from; how it was built, where it
differs:
- **The start:** the end of your 3rd run with DIALUP on your crew (the decided trigger). DIALUP's first call is
  rewritten for it (there's no SYSOP beat any more).
- **THE NUMBER:** the ad comes up at a map chance point, half the time, while you carry DIALUP's CALL (ads off too, as
  PH1SH's). Tap the number: DIALUP, the scene `dialtone`, DIALUP again, then EPISODE 1.
- **EPISODE 1:** `[ DIAL IN ]` on THE BOARD > QUESTS, any time but mid-corp. It plays the training; a play through
  moves you on. The step after the quest keeps the button, to replay it.
- **THE BBS:** a `▼` by one sector 1 corp. Its card has `[ BREACH ]` and `[ SNEAK ]` side by side (as PIER PASS).
  SNEAK plays THE BBS. Registered: the corp counts as beaten (its reward screen), then DIALUP's call and the scene
  (nobody saw you: `registered`; seen: `registeredSeen`). Banned: the corp, +1 ICE a layer. Out with the envelope: the
  corp as it is. One try a run; it's back next run.
- **The rewards:** DIALUP LVL 2, and `save.snkOpen` (SNEAKERNET's ways in, the merge's step 4). The kit band is the
  deck's SNEAKERNET slot (step 5).
- **Then (2026-11-28), the rest:**
  - **REGISTERED,** a feat (crew, once you know DIALUP), for finishing it. It opens **SYSOP's post, THE OLD BOARD** (a
    private message on THE BOARD's REP tab, 150 REP): on the map, a corp you've breached shows its tell on its card
    ("OLD BOARD: ..."), as its codex entry has it. Claude's take on "read the rules of any corp": only ones you've
    breached, since that's when the codex has the tell (OMNI'S EYE, a chip, shows every corp's). Easy to make it every
    corp if that's what was meant.
  - **A new account each ban:** NEW_USER, then NEW_USER2, NEW_USER3... (`questOf('dialup').bans`, engine/forty.js
    `fortyAccount`). THE BBS says who you're in as; its REGISTERED line and the scenes use the name.
  - **The scenes' art:** `asxii_art/n_cutscene_05_forty.asxii.json`, Claude's placeholders to redraw in asXii (the
    phone, the modem, the title page; SYSOP's office, the forty dollars and the note, DIALUP's screen; the CAM log).
    `node tools/data/scene_art.js` brings a redraw in.
**To test (Greg, 2026-11-25), in the SNEAKERNET demo** (then `dist/lab/sneakernet.html`; retired 2026-11-28, now the game's dev menu: `[training]`, `[the BBS]`, `[40 dollars: ...]`):
- **TRAINING** (EPISODE 1): the dev panel's button, or `?seed=TRAINING`. It plays both training floors.
  - It opens on a kit pick, and DIALUP makes you take GHOST. It gives only the passive (LOOP); the gear comes on
    the way.
  - DIALUP's lines come as the game's trainings do them (in the game, 2026-11-28: the game's callouts, in DIALUP's colors and face, not POPS's). First a popup that blocks till you OK it. Then a small task
    line over the map that blocks nothing and stays till you've done the task, with a gold box round what it's
    about.
  - Some doors are locked (red) till the task before them is done. The stairs wait for the chip rack.
  - **Blocked** (Greg, 2026-11-25): trying something the training doesn't allow (a locked door, the wrong kit, a key or
    a tap while DIALUP's popup is up, a dimmed button) shakes the screen (or the popup), flashes the message line red
    and says why there ("locked. DIALUP: "not yet.""). The game will use its error lines its own way; plan the error
    text here.
  - **DIALUP's copy, pass 2** (Greg, 2026-11-25: explain more, keep his voice). It's done the way POPS's trainings do
    it (data/tutorial.js): one idea a popup, NEXT between them, then the task. It opens on what OFFICEVERSE and
    SNEAKERNET are, says this is the free demo (EPISODE 1, nothing real, caught just sends you back a room) and that it's
    turn based. Then the kit: you pick one each time you go in, and you build better ones from chips in your deck.
    You're NEW_USER, a fresh account: get caught and they ban the account, not you. The words live in the demo's
    `TUT` (`lines`). The quotes in the room list below are the first pass.
  - **Always a next step** (Greg, 2026-11-25): where the next thing can't be seen yet, a walking task fills the gap
    ("go through the door (+) to the next room"), its box on the door to head for. A playthrough has no step without a
    popup or a task line.
  - **CLOSE in the training:** on DIALUP's popup it's his OK. On the task's own popup (the RE-UP, the chip rack,
    the terminal, the kit pick) it's a wrong move: it shakes and stays. Esc does the same.
  - **One thing in focus** (Greg, 2026-11-25): a task's box is on the one thing that's next, unless two things each
    lead on (the patrol: the door past it, the vent, your DARTS). Away from it, the box is on the thing; on it or beside
    it, on the ACTIONS button; walk off and it moves back. The CAPTCHA's box is on the sticky note till you've read
    it, then on the door.
  - **The boxes breathe:** they grow a little and fade up and down (about every 1.6s), as the game's trainings pulse
    what they point at.
  - Caught: back to where the beat started.
- **THE BBS:** the dev panel's button, or `?seed=BBS`. It plays THE MALL and THE BACK OFFICE with SYSOP, the envelope
  and the three endings.
- **The floor viewer** has all four floors (with PLAY IT). They're `floorEp1a`, `floorEp1b`, `floorMall` and
  `floorBackOffice` in the demo. The beats are `TUT`.
Background: docs/archive/SNEAKERNET_2026-12-05.md ("Slotting it into a run", the lore sections), docs/CREW_QUESTS.md (DIALUP: FORTY
DOLLARS). Everything here is Claude's unless it says Greg. Lines are first drafts.

## The short version
DIALUP owes SYSOP forty dollars: the registration fee for SYSOP's 1994 shareware, a walk-round world called
OFFICEVERSE. DIALUP has played it unregistered for thirty years. He's too proud to pay, and
SYSOP would ban him on sight anyway. So you make a sock puppet account, learn the ropes in the free shareware
episode (the training sim), then sneak the registration onto SYSOP's desk without being seen. It's a heist in
reverse.
Once it's registered, DIALUP's client can dial into any corp still running OFFICEVERSE, so **SNEAKERNET nodes start
showing up in your runs**, and the deck's new kit band opens.

## The lore it teaches
- **OFFICEVERSE:** SYSOP made his board a place you walk round, in 1994. In the 90s boom he sold it to the corps as a
  "virtual office", and they built their intranets in it. Then everyone stopped logging in, but nobody shut the port.
  It's still running, a dead mall, wired to the real systems.
- **SYSOP never left.** He still runs his board out of the back office of one corp's abandoned copy, as if he owns
  the place. ("Thinks the whole net is his board.")
- **The door:** DIALUP's old client for it. It's turn based because the server's so old it only updates when you send
  something: nothing moves until you do.
- **The sock puppet:** what goes in is a fake account, not you. Get caught and it's BANNED. You're thrown off, the run
  goes on, and the corp is on guard now.

## The voices
- **DIALUP:** lowercase, slow, with pauses. Old modem talk: "hold the line", "back in my day". In calls, his lines can
  type out slowly. Fond of SYSOP, and would never say so.
- **SYSOP:** a board admin who has seen everything. Short, flat, in rule-speak: "NEW USER. read the rules.", "ACCESS
  DENIED.", "thread locked.", "banned." (all already his in `data/hackers.js`). He shouts in capitals.
- **The client:** 1994 software. Copyright lines, nag screens, `PRESS ANY KEY`.

## When it can happen
- **DIALUP is on your crew** (hired through his crew post on THE BOARD).
- **The trigger (from the first take):** you've called DIALUP in 3 times in a corp SYSOP shows up in. That's where the
  counter already plays out: they're old friends, and SYSOP stops denying nodes. The count is hidden, like the other
  quests' counters.
- **Not gated** on the main quest (SYSTEM FAILURE). It can come up early or late. It's short, and it's the one way in
  to a whole mode, so it shouldn't wait on G0D.
- Claude's take: if the counter's too slow (SYSOP is one rival of many), a fallback is that **DIALUP's crew post
  itself starts it**, after your 3rd run with him on your crew.

## Steps (as the QUESTS tab would show them)
1. **OLD FRIENDS** (hidden): call DIALUP into a corp with SYSOP in it, 3 times.
2. **THE NUMBER:** DIALUP wants an old phone number. It turns up in an ad, while you carry his CALL. (He war-dialed
   for it, and the ad is where it rings.)
3. **EPISODE 1:** play the shareware episode on DIALUP's client. It's from the QUESTS tab, outside a run.
4. **REGISTER:** in your next run, THE BBS is on the map beside a corp in sector 1. Get in, leave the registration
   on SYSOP's desk, and get out unseen.
   - If you're BANNED: "you got banned. DIALUP's making a new account." THE BBS turns up again next run.
5. **REGISTERED:** the client is the full version now. SNEAKERNET nodes show up in your runs.

## How it runs
### Step 1: OLD FRIENDS
Nothing to do but play. Each time DIALUP is called into a corp and SYSOP turns up, they get a beat: SYSOP's taunt
softens ("...DIALUP?"), and the node denial stops (the counter). On the 3rd, the call `dialupOwe`
comes after the corp.

### Step 2: THE NUMBER
- A secret ad (ADS.md) shows while you carry DIALUP's CALL: an old BBS listing or an ISP flyer. Somewhere in it is a
  phone number. Tap the number.
- Claude's take on the ad: **"OFFICEVERSE ONLINE: the office of the future! 2400 baud. call today."** It has the number,
  and in small print: "shareware. $40 to register."
- The tap plays the cutscene `dialtone`.

### Step 3: EPISODE 1 (the training sim)
- It opens from the quest card ([ DIAL IN ]), outside a run. It costs nothing, nothing is lost, and you can leave any
  time.
- **Any time, not only here** (Claude's take, 2026-11-25; docs/archive/SNEAKERNET_2026-12-05.md "The training, any time"): it's also on
  the QUESTS tab or in HOW TO PLAY, as the other trainings are, and nothing blocks it. If you've done it before the quest
  gets here, this step ticks itself and the quest goes on to THE BBS.
- Dropped (Greg, 2026-12-05): READ THE RULES as a quest of its own, for meeting SNEAKERNET before the training,
  because every way in comes after the training now. READ THE RULES stays as the training's feat.
- It's SYSOP's demo world: **two floors**, clean and small (Greg, 2026-11-25). THE BOARD'S RULES are signs on its
  walls, and DIALUP types a tip the first time you meet each thing.
- After the quest, it stays on the QUESTS tab (or in help) as **EPISODE 1**, to replay any time.
- The loadout is set: the GHOST loadout (the sneaky preset: LOOP, UNIFORM x2, SMOKE x2), so there's nothing to pick
  yet. Picking a kit comes after, at the deck.
- The rough layout is in "The training floors" below.

### Step 4: REGISTER (the real heist)
- **Where:** in your next run, a quest node, **THE BBS** (`[▼]`, in the quest color), sits beside one of sector 1's
  corps. That's the same place SNEAKERNET nodes go later, so the quest teaches the layout.
- **What it counts as:** SYSOP squats in that corp's OFFICEVERSE, so getting in is getting into the corp. Pull it off
  and the corp counts as beaten. That's the rule every SNEAKERNET node will use.
- **BANNED:** you play the corp itself, with +1 ICE a layer (they know you're coming). The run goes on. THE BBS turns
  up again in your next run, and DIALUP makes another account (NEW_USER2, NEW_USER3...).
  **Decided (Greg, 2026-11-25):** a fail means waiting for another run. Until the quest is done, THE BBS is beside a
  sector 1 corp in every run.
- **The floors:** 2, set by hand (not generated), SYSOP's board in a dead office:
  - **F1, THE MALL** (renamed 2026-11-25: the training's F1 is THE LOBBY): the welcome screen as a room. An empty chat pit, a fountain, AFK avatars standing about,
    UNDER CONSTRUCTION signs on the closed wings. Two moderator bots (GUARDs) and a CAM. A TERMINAL.
  - **F2, THE BACK OFFICE:** the file areas as shelves (low cover), and SYSOP's office at the far end. **SYSOP
    himself** walks his rounds between the file areas and his desk. You can't take him down, and if he sees you,
    you're BANNED at once (no ALERT meter). On his desk is the **REGISTRATIONS** tray.
- **The reverse payload:** you go in carrying the registration (an envelope, a quest item, in place of the payload).
  USE at the tray drops it. Nothing goes off, and no alarm starts. The way out is the hard part, because the job is to
  leave **unseen**:
  - Out by your door, and nobody saw you: the GHOST ending (a "ghost" run: never seen).
  - Seen on the way out by anyone but SYSOP (a CAM, a GUARD): it still counts, but you get the other ending (see the
    cutscene).
  - Seen by SYSOP: BANNED, even with the envelope already dropped. He keeps the money and doesn't know who sent it.
    Claude's take: the step still fails, so it can't be cheesed. DIALUP: "he cashed it, didn't he. ...try again."
- No ROOF or way-out ALARM here. It's a short, clean heist.

### Step 5: REGISTERED
The cutscene `registered`, then the rewards:
- **SNEAKERNET nodes** beside corps, in every run from now on.
- **The deck's kit band** opens (docs/DECK.md, the side games band), with the 4 preset kits to pick from.
- **EPISODE 1** stays on the QUESTS tab, to replay.
- **DIALUP LVL 2** (his post: "connects in 4s.").
- **SYSOP's post on THE BOARD** (from the first take): THE OLD BOARD, a REP unlock: read the rules of any corp before
  you go in (its codex entry, on the map).

## The training floors (rough pass)
**Decided (Greg, 2026-11-25):** one floor, not six, and the rules are subtle. **Then (Greg, 2026-11-25):** a second
floor, so you see how the stairs work; a few rooms each, every room bringing in one more thing.
- It's a path through a few rooms, one new thing per room. That order teaches without telling you: each room shows a
  thing with nothing else going on, and the next room adds to it.
- The rules are **signs on the walls** (`n`, like a STICKY NOTE). Tap one and it reads. You never have to read them.
- DIALUP's tip types out **the first time you meet the thing**, not before. It's one line, and it bends the rule.
- If you're seen or caught, you start over from the last room's door. Nothing is lost.

**Round 2 (Greg, 2026-11-25):**
- **Halls between some rooms.** The first three rooms join straight up. Then a hall leads to a shorter guard post,
  and another hall to the stairwell.
- **You start with no gear and no passive.** They come on the way:
  - a FLARE in your first room;
  - a CHIP RACK before the stairs (pick EARS or TAGGED);
  - DARTS just past F2's first room.
- **The F2 landing is split by a wall.** Its CAM sits on the bottom wall and stares at the door on. It doesn't turn,
  so you kill it from a TERMINAL you reach behind shelves and desks.
- **The vault door is a CAPTCHA DOOR,** because the quest's back office has one.
- The vent now gives a way round the patrol.

**F1, THE LOBBY (the rooms in order; each sign a real BBS rule):**
1. **Your door: READ THE RULES.**
   - It teaches moving (the stick or the arrow keys), tapping a thing to read it, and WAIT. Your door `⌂` is behind
     you.
   - A **RE-UP** `R` holds a FLARE (it was a supply drop, ♦, till 2026-12-01: a tile no corp has) (ACTIONS on it). Nothing here can hurt you.
   - DIALUP: "...connected. you're NEW_USER now. nobody knows it's me."
2. **The dark room: NO LURKING (1).**
   - It teaches dark and lit rooms, and cover: a desk you crouch behind, a plant you hide in, a pillar that blocks
     sight.
   - Then the **FLARE**: light the floor and see the CAM waiting in the next room.
   - DIALUP: "dark in here. good." Then: "can't see a thing past that door. light it up."
3. **The CAM room: NO LURKING (2).**
   - It teaches the CAM: its cone, the ALERT meter (`ALERT ■□□`), and getting out of sight before the second look.
     Use the hiding places from room 2. Its door at the top opens onto a hall.
   - DIALUP: "lurk anyway. just lurk where it isn't looking."
4. **The guard post (up the hall): RESPECT THE MODERATORS.**
   - It teaches the takedown, on a GUARD that's easy to get (Greg, 2026-11-25). This one is a dumb guard: it never
     looks about, and always has its back to the door you come in by. Walk up behind it and step into it.
   - A takedown clears the ALERT meter, so it also shows the way out of a bad spot.
   - DIALUP: "that one's been staring at the same wall since '99. go on."
5. **The stairwell (along a hall): GOING DOWN?**
   - A **CHIP RACK** `◊` lets you pick a passive for the run: EARS or TAGGED, either of which helps with F2's patrol.
     Tap your name in the HUD to read what you have.
   - Then the stairs `▼` (ACTIONS: DOWN).
   - DIALUP: "he leaves his chips lying about. take one." Then: "files are downstairs. they always are."

**F2, THE FILE AREAS:**

6. **The landing: NO HACKING.**
   - A wall splits it. Its CAM sits on the bottom wall, staring at the door on, and doesn't turn: you won't get past
     it. Kill it from the TERMINAL (CAMS OFF), reached up behind the shelves and the desks, out of its sight.
   - DIALUP: "rule five's my favorite." (No rule five is on the wall. The signs skip from 4 to 6.)
7. **The hall: a RE-UP** of DARTS.
   - DIALUP: "here. for the bots."
8. **The loop room: STAY ON TOPIC.**
   - It teaches the PATROL (Greg, 2026-11-25): its view, its loop. Wait for it to pass, take it out from behind (as
     with the guard upstairs), or use a DART. Or take the **vent** in the corner: a duct round the loop, unseen, 2
     turns a step.
   - A LOOT CACHE `L` sits off the loop, optional. The **sticky note** with the vault's glyph is on this room's wall.
   - DIALUP: "they're bots. they've been walking that loop since '99. they're tired."
9. **The hall down: the CAPTCHA DOOR.** Pick its glyph (ACTIONS); the sticky note has it. A wrong one is +1 ALERT.
   - DIALUP: "locked. he never could remember a password."
10. **The vault: NO LEECHING.**
   - It teaches the payload `$` (a sample file). Take it, and the way-out ALARM starts and your trail lights up.
   - The FIRE EXIT `◘` is here too, as the quick way out.
   - DIALUP: "take it and go. he's got backups. he's got backups of his backups."

**Getting out:** you can take the FIRE EXIT right there, or follow your trail back up the stairs `▲` and out by your
door `⌂`. Either one finishes it. So the stairs are taught both ways, and so is having more than one way out.

### Everything in SNEAKERNET, and where you first meet it
From the demo's legend and rules (2026-11-25). **T1/T2** = a training floor; **BBS** = the real heist (step 4);
**run** = first met in a run, and the info card is enough to explain it.

| Group | Thing | Where |
|---|---|---|
| Moving | moving (the stick, keys), WAIT, tap for info | T1 |
| | ACTIONS (the one button for what's beside you) | T1 (DOWN), T2 (HACK, the vent) |
| | doors `+` `/` | T1 |
| | PEEK (lean round a corner or into a door) | BBS |
| | YOUR KIT (tap your kit in the HUD) | T2, as DIALUP's tip once you have gear |
| Seeing | fog (seen, and remembered dim) | T1 |
| | lit and dark rooms | T1 |
| Hiding | cover you hide behind `*`: a desk, a bench, junk, solar panels | T1 (a desk) |
| | cover you hide in `**`: a plant, the beds | T1 (a plant) |
| | things that block sight: a pillar, racks, a crate | T1 (a pillar) |
| | the vent `▫` and its duct | T2 |
| Watchers | CAM `¢` (its cone, the second look) | T1 |
| | PATROL `P` (its loop, its view, the chase) | T2 |
| | GUARD `G` (a post; in training, a dumb one with its back to you) | T1 |
| | SCANNER (a beam that burns: time it) | run (THE RING) |
| | PRESSURE tile `¤` (seen close up) | BBS, one in a hall |
| | DRONE `D` | run (the roof) |
| | HONEYPOT `M` (a loot cache that bites) | run |
| | the backup patrol (in by the stairs once the ALERT trips) | run (DIALUP explains it the first time) |
| Being seen | the ALERT meter, and it fading | T1 |
| | the alarm tripping, and the backup clock | run |
| | contact (-1 INT: caught, the beam) | T2 (the patrol, if it gets you) |
| | the takedown | T1 |
| Using things | TERMINAL `T` (its commands) | T2 |
| | LOOT CACHE `L` | T2 |
| | STICKY NOTE `n` and CAPTCHA DOOR `?` | BBS (SYSOP's password on a sticky note) |
| | RE-UP `R`, BAG SWAP `B`, CHIP RACK `◊` | run |
| | VENDING `V`, COFFEE `c` (THE BREAK ROOM) | run |
| | gear (from your kit) | T2 |
| | passives (your kit, the chip racks) | run |
| The job | the payload `$` | T2 |
| | the way-out ALARM, and your trail | T2 |
| | your door `⌂` | T1, and the way out |
| | the stairs `▼` `▲` | T1, T2 |
| | the FIRE EXIT `◘` | T2 |
| | the CHUTE `▾` to THE TRASH | run |
| Special floors | THE ROOF: the hoverpad `H`, the edge `▁` (you fall), the parapet | run |
| | THE WAREHOUSE: belts `>`, the press `X`, crates | run |
| | THE LAYER, THE DATA MINE | run |

What's left out of training on purpose:
- **The SCANNER:** it's THE RING's thing. You meet it there first, and its info card explains it.
- **The backup clock:** it only matters once a run has gone wrong.
- **The special floors:** each explains itself on its first visit.

The BBS heist adds PEEK, a PRESSURE tile, and the sticky note and CAPTCHA door.

The end of EPISODE 1 is the shareware screen: **"thank you for playing EPISODE 1 of OFFICEVERSE. EPISODES 2 and 3,
and dialing into other OFFICEVERSE hosts, are for registered users only. send $40 to:"** (SYSOP's address). DIALUP:
"...yeah."

## Calls
Names like the quests.js keys. Lines are drafts.

**dialupOwe:** after OLD FRIENDS (the 3rd corp with both of them in it).
> **DIALUP:** ...you see how he went easy on me?
> **DIALUP:** that's 'cause he still thinks i'm good for it.
> **DIALUP:** forty bucks. 1994. long story.
> **DIALUP:** i need a phone number. an old one. keep my line handy and keep your eyes on the ads.

**dialupNumber:** you tap the number in the ad (before the cutscene `dialtone`).
> **DIALUP:** that's it. that's his board.
> **DIALUP:** ...it's still up. of course it's still up.

**dialupSock:** after `dialtone`, as EPISODE 1 opens up.
> **DIALUP:** he'd ban me the second i logged in. so you're not me. you're NEW_USER.
> **DIALUP:** that's a sock puppet. a fake account. if they catch it, they ban it. not you. never you.
> **DIALUP:** start with the free episode. learn the rules. he loves it when people read the rules.

**dialupEp1Done:** after EPISODE 1.
> **DIALUP:** not bad for a new user.
> **DIALUP:** now the real board. next run, i'll put it on your map. you'll be carrying the forty. plus interest.
> **DIALUP:** in, drop it on his desk, out. he can't know it was me.

**dialupBanned:** after a ban at THE BBS.
> **DIALUP:** ...banned. yeah. he's quick with that.
> **DIALUP:** go play the corp the old way. i'll make you a new account for next time.

**dialupBannedSysop:** after a ban by SYSOP himself, with the envelope already dropped.
> **DIALUP:** he cashed it, didn't he.
> **DIALUP:** ...he'll think it's a trick now. we go again.

**sysopEnter:** SYSOP's first line on THE BBS (in its message line).
> **SYSOP:** NEW USER. read the rules.

**sysopBan:** SYSOP catches you.
> **SYSOP:** banned.

## Cutscenes (strip scenes; the art is asXii work for later)
### `dialtone`: THE NUMBER
*a phone off the hook. a dial tone, then the number tapped out: ten beeps. a ring. two. three.*
*then the screech: eeeeee-kshhhhh. a progress bar crawls across. 300... 1200... 2400.*
*the screen paints in, line by line, in ANSI: a title page.*
```
  OFFICEVERSE v1.4   (c) 1994 SYSOP SOFTWARE
  THE OFFICE OF THE FUTURE
  -- UNREGISTERED --  day 11,315 of 30
  PRESS ANY KEY
```
**DIALUP:** day eleven thousand. he never put a hard stop in it. soft touch.
**DIALUP:** ...don't tell him i said that.

### `registered`: REGISTERED (the end, in two takes)
**The GHOST take** (nobody saw you):
*SYSOP's office, empty. the envelope in the tray. a chair turns.*
**SYSOP:** ...
*he opens it. forty dollars, and a note: "interest."*
*THE BOARD, a new post, from SYSOP:*
**SYSOP:** who left this.
*a cut to DIALUP's screen, the client's title page. the nag line flickers and changes:*
```
  -- REGISTERED TO: NEW_USER --
```
**DIALUP:** ...good.

**The SEEN take** (a CAM or a GUARD saw you, SYSOP didn't):
*the same office, the same envelope. SYSOP pulls up the cam log, and watches a sock puppet leave by the front door.*
**SYSOP:** NEW_USER. joined today. no posts.
**SYSOP:** ...DIALUP.
*THE BOARD, a new post:*
**SYSOP:** paid in full. still banned.
**DIALUP:** ...fair.

## Greg's calls
- **The world's name: Decided (Greg, 2026-11-25): OFFICEVERSE.** It was BOARDWALK, the placeholder (this line is
  the one place that name's kept). Renamed in the demo and the docs. Ideas it beat: OFFICE 3D, 2ND OFFICE, OFFICE.WRL,
  DESKTOP 3D, TELEOFFICE. CUBICLE 95 became the ad's newer rival (data/ads.js).
- **The trigger: Decided (Greg, 2026-11-25): DIALUP on your crew, then 3 runs.** Needing a rival and a crew member in
  the same corp was too hard to pull off, and you'd never know it set anything off. Claude's take on when: DIALUP
  calls at the end of your 3rd run with him on your crew (the run-end screen), so the quest is waiting when you next
  start. (The SYSOP counter is dropped.)
- **EPISODE 1 from the QUESTS tab, outside a run:** that's new, since the tab has no buttons that play things yet.
  Or it could be at a safehouse, mid-run. (It's playable any time now: docs/archive/SNEAKERNET_2026-12-05.md, "The training, any
  time".)
- **Seen by SYSOP after the drop: Decided (Greg, 2026-11-25): it's a fail.**
- **The stand-in: Decided (Greg, 2026-11-25): SOCK PUPPET** is the angle and the name (NEW_USER, BANNED).
- **The MEDIX basement scene: Decided (Greg, 2026-11-25), for after the merge.** Not interactive: an animation. Your
  `@` and POPS (a yellow chip `P`) walk through a couple of rooms and down into the server room, where d0g is (a red,
  glitchy chip `d`), drawn as SNEAKERNET is: the fog, what you can see, the cones.
