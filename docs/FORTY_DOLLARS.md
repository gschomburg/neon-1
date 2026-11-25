# FORTY DOLLARS: DIALUP's quest, and the way into INFILTR8

**Status:** a design draft (Claude, 2026-11-24, from Greg's calls the same day). Nothing is built. Text outlines
only; once it's built, the words move to `dist/data/quests.js` and show up in QUEST_DIALOG.md, which is generated.
Background: docs/INFILTR8.md ("Slotting it into a run", the lore sections), docs/CREW_QUESTS.md (DIALUP: FORTY
DOLLARS). Everything here is Claude's unless it says Greg. Lines are first drafts.

## The short version
DIALUP owes SYSOP forty dollars: the registration fee for SYSOP's 1994 shareware, a walk-round world called
BOARDWALK (the name's a placeholder). DIALUP has played it unregistered for thirty years. He's too proud to pay, and
SYSOP would ban him on sight anyway. So you make a sock puppet account, learn the ropes in the free shareware
episode (the training sim), then sneak the registration onto SYSOP's desk without being seen. It's a heist in
reverse.
Once it's registered, DIALUP's client can dial into any corp still running BOARDWALK, so **INFILTR8 nodes start
showing up in your runs**, and the deck's new kit band opens.

## The lore it teaches
- **BOARDWALK:** SYSOP made his board a place you walk round, in 1994. In the 90s boom he sold it to the corps as a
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
5. **REGISTERED:** the client is the full version now. INFILTR8 nodes show up in your runs.

## How it runs
### Step 1: OLD FRIENDS
Nothing to do but play. Each time DIALUP is called into a corp and SYSOP turns up, they get a beat: SYSOP's taunt
softens ("...DIALUP?"), and the node denial stops (the counter, already built). On the 3rd, the call `dialupOwe`
comes after the corp.

### Step 2: THE NUMBER
- A secret ad (ADS.md) shows while you carry DIALUP's CALL: an old BBS listing or an ISP flyer. Somewhere in it is a
  phone number. Tap the number.
- Claude's take on the ad: **"BOARDWALK ONLINE: the office of the future! 2400 baud. call today."** It has the number,
  and in small print: "shareware. $40 to register."
- The tap plays the cutscene `dialtone`.

### Step 3: EPISODE 1 (the training sim)
- It opens from the quest card ([ DIAL IN ]), outside a run. It costs nothing, nothing is lost, and you can leave any
  time.
- It's SYSOP's demo world: **one floor**, clean and small (Greg, 2026-11-25). THE BOARD'S RULES are signs on its
  walls, and DIALUP types a tip the first time you meet each thing.
- After the quest, it stays on the QUESTS tab (or in help) as **EPISODE 1**, to replay any time.
- The loadout is set: the GHOST loadout (the sneaky preset: LOOP, UNIFORM x2, SMOKE x2), so there's nothing to pick
  yet. Picking a kit comes after, at the deck.
- The rough layout is in "The training floor" below.

### Step 4: REGISTER (the real heist)
- **Where:** in your next run, a quest node, **THE BBS** (`[▼]`, in the quest color), sits beside one of sector 1's
  corps. That's the same place INFILTR8 nodes go later, so the quest teaches the layout.
- **What it counts as:** SYSOP squats in that corp's BOARDWALK, so getting in is getting into the corp. Pull it off
  and the corp counts as beaten. That's the rule every INFILTR8 node will use.
- **BANNED:** you play the corp itself, with +1 ICE a layer (they know you're coming). The run goes on. THE BBS turns
  up again in your next run, and DIALUP makes another account (NEW_USER2, NEW_USER3...).
  **Decided (Greg, 2026-11-25):** a fail means waiting for another run. Until the quest is done, THE BBS is beside a
  sector 1 corp in every run.
- **The floors:** 2, set by hand (not generated), SYSOP's board in a dead office:
  - **F1, THE LOBBY:** the welcome screen as a room. An empty chat pit, a fountain, AFK avatars standing about,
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
- **INFILTR8 nodes** beside corps, in every run from now on.
- **The deck's kit band** opens (docs/DECK.md, the side games band), with the 4 preset kits to pick from.
- **EPISODE 1** stays on the QUESTS tab, to replay.
- **DIALUP LVL 2** (his post: "connects in 4s.").
- **SYSOP's post on THE BOARD** (from the first take): THE OLD BOARD, a REP unlock: read the rules of any corp before
  you go in (its codex entry, on the map).

## The training floor (rough pass)
**Decided (Greg, 2026-11-25):** one floor, not six, and the rules are subtle.
- It's a path through a few rooms, one new thing per room. That order teaches without telling you: each room shows a
  thing with nothing else going on, and the next room adds to it.
- The rules are **signs on the walls** (`n`, like a STICKY NOTE). Tap one and it reads. You never have to read them.
- DIALUP's tip types out **the first time you meet the thing**, not before. It's one line, and it bends the rule.
- If you're seen or caught, you start over from the last room's door. Nothing is lost.

The rooms, in order (each a real BBS rule):
1. **The door, READ THE RULES:** moving (the stick or the arrow keys), tapping a thing to read it, WAIT. There's
   nothing here to be afraid of.
   DIALUP: "tap things. everything here has a label. 1994 was very proud of its labels."
2. **NO LURKING:** a CAM turning over the room, with desks to crouch behind and a dark corner. It teaches the cone,
   the ALERT meter (`ALERT ■□□`), and getting out of sight before the second look.
   DIALUP: "lurk anyway. just lurk where it isn't looking."
3. **RESPECT THE MODERATORS:** a loop of hall with one patrol, then a GUARD at its post. It teaches their view, their
   loop, and the takedown from behind.
   DIALUP: "they're bots. they've been walking that loop since '99. they're tired."
4. **NO HACKING:** a CAM you can't get past, a TERMINAL to turn it off, and a vent round it as the other way. It
   teaches ACTIONS and your gear (UNIFORM, SMOKE).
   DIALUP: "rule five's my favorite." (There is no rule five on the wall. The signs skip from 4 to 6.)
5. **NO LEECHING:** a sample file at the end. Take it and the way-out ALARM starts, and your trail shows the way back.
   Out by the door you came in.
   DIALUP: "take it and go. he's got backups. he's got backups of his backups."

The SCANNER (NO FLOODING) is cut from training: it can be met for the first time in a run. Or a short beam could cross
the hall between two rooms.

The end of EPISODE 1 is the shareware screen: **"thank you for playing EPISODE 1 of BOARDWALK. EPISODES 2 and 3,
and dialing into other BOARDWALK hosts, are for registered users only. send $40 to:"** (SYSOP's address). DIALUP:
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
  BOARDWALK v1.4   (c) 1994 SYSOP SOFTWARE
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

## Open for Greg
- **The world's name:** BOARDWALK is a placeholder. Others: WORLDSPACE, OFFICE 3D.
- **The trigger:** the SYSOP counter (3 corps), or DIALUP's crew post plus 3 runs?
- **EPISODE 1 from the QUESTS tab, outside a run:** that's new, since the tab has no buttons that play things yet.
  Or it could be at a safehouse, mid-run.
- **Seen by SYSOP after the drop:** fail the step (Claude's take), or let it count as a third, sour ending?
- **The MEDIX basement scene** (BACKLOG) could foreshadow this: a panel of sneaking past a camera, in rooms.
