# FORTY DOLLARS: all the copy, in order

**Open for review (Greg, 2026-12-01).** Every quest card, call, scene, popup and end screen in FORTY DOLLARS, in the
order you meet them, with what each beat is for. Claude's copy pass is in: the lines here are the proposed ones, not
what's in the game yet. The game's current lines are in `docs/QUEST_DIALOG.md` (generated) and the code.

**Reviewing:** edit lines in place, delete or ~~strike~~ ones to cut, and put notes on their own line starting `>>`.
Then ask Claude to "apply the copy doc": it carries the changes into the code. Beats that need code as well as words
are marked **(needs code)**.

**Tags:** **NEW** (not in the game), **REWRITTEN**, **KEPT** (as it is, or near enough). *Point:* what the beat is for.

---

## The pass: what was unclear, and what changed

Reading it through in order, four places lose you:
1. **The start never says the plan.** DIALUP says he owes SYSOP forty bucks, "long story", and asks for a phone
   number. You don't learn you're going to pay him in secret till after the dial-up scene, and the reason it has to be
   secret only comes at the end of the training. **Now:** the first call says the whole plan in four lines: he's used
   SYSOP's software unpaid since 1994, he's banned, he wants to pay, and SYSOP can't know it's him.
2. **Why the ads?** "keep my CALL in your gear and keep your eyes on the ads" doesn't say what you're looking for.
   **Now:** an old OFFICEVERSE ad has the number; carry his CALL and he listens in on the line.
3. **The dial-up scene is a phone and a title page** (your meat notes). Nothing says you're logging in, or that you
   get an account. **Now:** DIALUP says what you're calling; a NEW USER sign-up screen makes the account (NEW_USER, on
   screen); it ends on "we're in. your account's set up. let's run you through the training", with your reply.
   The call after it (`dialupSock`) shrinks to where the button is.
4. **The heist's job is never spelled out where you need it.** THE BBS opens on "NEW USER. read the rules." with no
   word on where the envelope goes. **Now:** DIALUP's call after the training says it (the tray, his desk, downstairs),
   and THE BBS's first line says it again.

Smaller: the quest cards say what to tap and where; the ending call says what you got (SNEAKERNET's `▼` by corps, the
deck's SNEAKERNET jack). The story's the same, with one bit added: SYSOP banned DIALUP in '96, for leeching (RULE 7 on
THE BBS's wall is NO LEECHING, so it pays off there).

---

## Before it starts

**DIALUP on your crew** (his crew post on THE BOARD > REP). Nothing says the quest is coming.
*Point:* none yet; the quest finds you. The count (3 runs with him) is hidden, as the other quests' counters are.

---

## The start: the end of your 3rd run with DIALUP on your crew

### Call: `dialupOwe` (REWRITTEN)
*Point:* the whole quest in four lines: who SYSOP is, what's owed, why it's secret, and the first job. Everything after
this is the plan going ahead.
> **DIALUP:** ...hold the line. you got a minute?
> **DIALUP:** there's a board i used to call. SYSOP's. i've been running his software since 1994. never paid for it.
> **DIALUP:** forty dollars to register. he banned me in '96. leeching. long story.
> **DIALUP:** i want to pay him. but he can't know it was me.
> **DIALUP:** first, his number. it was on an old ad. they still run. carry my CALL and i'll listen in: when the ad comes up on the map, tap the number.

*Was:* "there's a board i used to call. SYSOP's. 1994." / "i owe him forty bucks. long story." / "i need his number. an
old one. keep my CALL in your gear and keep your eyes on the ads."

### QUEST card, step 1: THE NUMBER (REWRITTEN)
*Point:* the to-do, for when you come back to it later: what to carry, where to look, what to tap.
> DIALUP needs SYSOP's old number. it's on an ad for OFFICEVERSE. carry DIALUP's CALL in your gear, and when the ad comes up on the map, tap the phone number.

*Was:* "DIALUP wants an old phone number. keep his CALL in your gear and watch the ads: when it turns up, tap the number."

---

## Step 1: THE NUMBER

### The ad: OFFICEVERSE ONLINE (KEPT)
*Point:* the find. A 1994 ad still running on the net; the number is the thing to tap. Its fine print sets up the
forty dollars.
```
*** OFFICEVERSE ONLINE ***
the office of the future!
   [ a little office ]
walk to work. from home.
2400 baud. 3D. in COLOR.
call today:
(212) 1101-0100
shareware. $40 to register.
(c) 1994 SYSOP SOFTWARE
```
(1101-0100 is 212 in binary: it's also SYSOP's prank-call code on THE BYTE.)

### Call: `dialupNumber`, when you tap the number (REWRITTEN: one line added)
*Point:* the payoff of the hunt, and the cue for the scene.
> **DIALUP:** that's it. that's his board.
> **DIALUP:** ...it's still up. of course it's still up.
> **DIALUP:** let's call it.

### Scene: `dialtone`, now "DIALING IN" (REWRITTEN; your meat notes)
*Point:* you log in to OFFICEVERSE, and you get the fake account the whole quest runs on. It ends on what's next: the
training. Its title was "step 1: THE NUMBER", which read oddly when you replay it from step 2.

*title card:* **FORTY DOLLARS** / **DIALING IN**
> **DIALUP:** his board's not a menu. it's a place. OFFICEVERSE. we're going in.

*a phone off the hook. a dial tone. ten beeps. a ring. two. three.*

*then the screech: eeeeee-kshhhhh. a bar crawls across the screen. 300... 1200... 2400.*

*the screen paints in, a line at a time. OFFICEVERSE. UNREGISTERED. day 11,315 of 30.*
> **DIALUP:** day eleven thousand. he never put a hard stop in it. soft touch.
> **DIALUP:** ...don't tell him i said that.

**NEW:** *a prompt blinks: LOGIN, or NEW USER?* **(needs code: new art, the sign-up screen)**
> **DIALUP:** if i log in as me, he bans me before the screen's done drawing. so we don't.

*NEW USER. the form fills in, a key at a time. HANDLE: NEW_USER. PASSWORD: ********. ACCOUNT CREATED.*
> **DIALUP:** there. NEW_USER. a brand new account. that's you in there.
> **DIALUP:** if they catch it, they ban the account. not you. never you.
> **DIALUP:** ok. we're in. new users start in the free demo, EPISODE 1. let's run you through it.

**NEW: your reply** (your meat notes: "what is this?" or "ok.") **(needs code: a choice in a scene)**
- **[ what is this? ]**
  > **DIALUP:** an office you walk around in. SYSOP built it in '94, and every corp bought a copy.
  > **DIALUP:** the demo shows you better than i can. go on.
- **[ ok. ]**
  > **DIALUP:** ...that's what i like about you.

>> Claude: the choice is the one new piece of code here (a scene has no buttons yet). If it's too much, drop it and
>> keep the last line.

### Call: `dialupSock`, after the scene (REWRITTEN: was the account's explanation, which is in the scene now)
*Point:* where the button is. Just that.
> **DIALUP:** EPISODE 1's on THE BOARD, under QUESTS: [ DIAL IN ]. any time you're not in a corp.

>> Claude: or this call gets a [ DIAL IN ] button of its own, so you go straight from "let's run you through it" into
>> the training (needs code: small).

### QUEST card, step 2: EPISODE 1 (REWRITTEN)
> you're NEW_USER now: a fake account, so SYSOP won't know it's DIALUP. play the free demo, EPISODE 1, and learn how sneaking works. THE BOARD > QUESTS: [ DIAL IN ], any time you're not in a corp.

*Was:* "you're NEW_USER now, a fake account. play the free episode on DIALUP's client and learn the rules. off the
map, any time."

---

## Step 2: EPISODE 1 (the training)

*Point of the whole step:* SNEAKERNET's rules, one thing a room, with nothing on the line. DIALUP's popups come as the
game's trainings do (one idea a popup, then a task line). It's long, and it's mostly KEPT: it was rewritten with you on
2026-11-25. Changes are marked.

The QUESTS tab's button: **[ D I A L   I N ]**, `- (212) 1101-0100 -` under it.

### The intro and the kit (`kit` beat)
*Point:* what OFFICEVERSE and SNEAKERNET are (this answers "what is this?"), that the demo is safe, that it's turn
based, and what a kit is.
> **DIALUP:** ...eeeee-kshhhh. there. connected. hold the line. it's 2400 baud. everything takes a second.
> **DIALUP:** this is OFFICEVERSE. not a place: a program. SYSOP wrote it in 1994. an office you walk around in, instead of a menu you scroll.
> **DIALUP:** the corps loved it. every one of them bought a copy and built their insides in it. then everybody stopped logging in, and nobody shut it off. those copies are still running. still wired to everything.
> **DIALUP:** that's SNEAKERNET. you dial into a corp's old OFFICEVERSE and walk in the back door. find the file, get out, and nobody sees you.
> **DIALUP:** this one's SYSOP's own copy: the free demo, EPISODE 1. the real ones are inside the corps. nothing in here is real, so mess up all you like. get caught and you just go back a room.
> **DIALUP:** it's turn based, like the old games. nothing moves till you do. take your time. i always did.
> **DIALUP:** every time you go in, you pick a KIT first. a kit is a PASSIVE that's always on, and sometimes TOOLS. you start with a couple. play more, find CHIPS, and you build better ones in your DECK.

*The kit pick:* **PICK A KIT**: GHOST / BRUTE. DIALUP: "for the demo, take GHOST. it's built for sneaking." BRUTE:
"not that one. BRUTE's for walking through people. we're not here to punch anybody."

### The rooms (KEPT, except the first line)
*Point:* each room teaches one thing; the wall signs are SYSOP's rules (RULE 1 to 7, no rule 5).

1. **Your door** (`start`). Sign: **RULE 1: READ THE RULES.** "welcome, NEW USER. tap things."
   > **DIALUP:** remember: in here you're NEW_USER. they catch it, they ban the account. not you. **(REWRITTEN: the scene says it in full now)**
   > **DIALUP:** move with the stick or the arrow keys. one step is one turn. WAIT (space) lets a turn go by without moving. sometimes that's the best move there is.
   > **DIALUP:** you can tap anything to see what it is: walls, doors, bots, signs. start with that sign on the wall. SYSOP's rules. he loves it when people read the rules.
   *Task:* tap the sign on the wall (¶) to read it.
2. **The supply drop** (`supply1`).
   > **DIALUP:** SYSOP leaves supplies lying around. that ♦ is a SUPPLY DROP. stand on it and hit ACTIONS. ACTIONS does whatever can be done right where you are.
   > **DIALUP:** a FLARE. a TOOL is one use each, and it sits in your tray, down at the bottom. hang on to it for a second. next room.
3. **The dark room** (`dark`, `flare`). Sign: **RULE 2: NO LURKING.** "lurkers will be seen. -SYSOP"
   > **DIALUP:** dark in here. good. in the dark you can't see as far. neither can they. the dark is on your side.
   > **DIALUP:** things to hide behind: a desk (▄) is HALF COVER. stand right next to it and it hides you from whoever's on the far side.
   > **DIALUP:** a plant (Y) is FULL COVER: step into it and only something right beside you can see you. a pillar (▪) blocks everything. step into cover and the line up top tells you which kind.
   > **DIALUP:** can't see a thing past that door. you don't walk into a room blind. light it up.
   > **DIALUP:** a FLARE lights the whole floor for a few turns, right through the walls. tap it in your tray. on a phone, tap twice: once to pick it, once to use it.
4. **The CAM room** (`cam`).
   > **DIALUP:** see that? a CAM (¢). the red is where it's looking. it sweeps back and forth.
   > **DIALUP:** two turns in its cone and it gets a good look. that's a box on your ALERT meter, up top. fill all three and the alarm trips. in the demo, that just sends you back.
   > **DIALUP:** your GHOST kit's passive, LOOP, buys you a turn: a CAM needs three looks, not two. keep to the desks. wait for it to swing away. then move. lurk where it isn't looking.
5. **The guard post** (`guard`). Sign: **RULE 3: RESPECT THE MODS.** "the mods are always watching."
   > **DIALUP:** a GUARD (G). guards stand at a post and look around. this one hasn't looked around since '99.
   > **DIALUP:** get behind it, then ACTIONS: TAKE DOWN (or just step into it). it's out for a while, a z, and it clears your ALERT meter too. from the front, it grabs you. so, the back.
6. **The chip rack** (`chips`).
   > **DIALUP:** a CHIP RACK (S). he leaves his chips lying around. a chip is another PASSIVE: always on, for the rest of the run. you'll find racks like this in the corps too.
   > **DIALUP:** two to pick from. ECHO: the floor's shape, and patrols near you through the walls. TAGGED: mark a bot and see it anywhere. either one helps downstairs.
   > **DIALUP:** tap your kit's name, top left, any time. it lists your passives and your tools.
7. **The stairs** (`stairs`). Sign: **FILE AREAS: DOWNSTAIRS.** "mind the step."
   > **DIALUP:** files are downstairs. they always are. stairs (▼): stand on them, then ACTIONS: DOWN. you come back up the same way.
8. **F2, the landing** (`hack`). Sign: **RULE 4: NO HACKING.** "terminals are for staff only."
   > **DIALUP:** rule five's my favorite. ...you'll notice there's no rule five on the wall.
   > **DIALUP:** that CAM doesn't sweep. it just stares at the door. you're not getting past it. so you turn it off.
   > **DIALUP:** a TERMINAL (T). stand next to one, hit ACTIONS, and pick a command. each terminal is good for one, then it locks you out. get to it behind the shelves and the desks, where the CAM can't see you.
9. **The hall** (`darts`).
   > **DIALUP:** another drop. DARTS this time. a dart puts the nearest patrol you can see to sleep. quiet. it does wake up again.
10. **The loop room** (`patrol`). Sign: **RULE 6: STAY ON TOPIC.** "off-topic users will be removed."
    > **DIALUP:** a PATROL (P). they're bots. they've been walking that loop since '99. they're tired. they're not blind.
    > **DIALUP:** a patrol looks the way it walks: the orange. if it sees you, it chases. if it catches you, that's a grab.
    > **DIALUP:** ways past: wait for its back. take it down from behind, like the guard. put it to sleep with a DART. or the vent (▫) in the corner: a duct under the floor. nothing sees you down there, but every step takes 2 turns.
11. **The CAPTCHA door** (`captcha`).
    > **DIALUP:** locked. a CAPTCHA DOOR (?). stand next to it, ACTIONS, and pick the right glyph. pick wrong and your ALERT goes up.
    > **DIALUP:** he never could remember a password. somebody wrote it on a STICKY NOTE (n), back in the loop room. tap it to read it.
12. **The vault** (`payload`). Sign: **RULE 7: NO LEECHING.** "upload before you download."
    > **DIALUP:** there. the file ($). in a real job, that's the PAYLOAD: what you came in for.
    > **DIALUP:** the second you take it, an ALARM starts counting down, top right. when it runs out, SECURITY comes in, and more of it every few turns. so: out, before then. your trail (•) shows the way you came in.
    > **DIALUP:** ...this is the rule he banned me for. **(NEW: pays off "leeching" from the first call)**
13. **Out** (`out`).
    > **DIALUP:** go. ...don't run. well. run a little.
    > **DIALUP:** the FIRE EXIT (◘) is right here: out now, but it's loud. your door (⌂), back up the stairs, is the clean way out. either one ends the demo.

### The end screen: **E P I S O D E   1** (KEPT)
*Point:* the shareware nag, so the forty dollars is SYSOP's own price.
> thanks for playing EPISODE 1.
> register for the full game:
> send $40 to SYSOP, PO BOX 1994.

### Call: `dialupEp1Done` (REWRITTEN)
*Point:* the real job, spelled out: where THE BBS is, what you carry, where it goes, the one way to fail.
> **DIALUP:** not bad for a new user.
> **DIALUP:** now his real board. THE BBS. next run it's on your map: a ▼ next to a corp in sector 1. tap it and SNEAK.
> **DIALUP:** you'll carry the forty in an envelope. plus interest. it goes in the REGISTRATIONS tray on his desk. downstairs, past the files.
> **DIALUP:** drop it and get out. if SYSOP sees you, that's a ban. and he can't know it was me.

*Was:* "now the real board. next run, i'll put it on your map. you'll be carrying the forty. plus interest." / "in,
drop it on his desk, out. he can't know it was me."

### QUEST card, step 3: REGISTER (REWRITTEN)
> next run, THE BBS (▼) is next to a corp in sector 1. tap it and SNEAK. take the envelope to the tray on SYSOP's desk (F2), then get out. if SYSOP sees you, you're banned.

*Was:* "next run, THE BBS (▼) is beside a corp in sector 1. SNEAK in, drop the forty on SYSOP's desk, and get out
without SYSOP seeing you."

---

## Step 3: REGISTER (THE BBS)

*Point of the step:* the heist in reverse. Everything from the training, for real, with SYSOP walking his rounds.

**On the map:** a `▼` in the quest color by a sector 1 corp. Its card: **[ B R E A C H ]** **[ S N E A K ]**.

### The first line (REWRITTEN: the job added) (needs code: one string)
*Point:* SYSOP's welcome, and the job, once more, as you walk in.
> NEW USER. read the rules. (the envelope goes on SYSOP's desk, F2.)

After a ban: "(you: NEW_USER2. the old one got banned.)" (KEPT)

### THE MALL (F1) (KEPT)
*Point:* OFFICEVERSE's welcome screen as a dead mall. Two mod bots, a CAM, AFK avatars.
Signs: **WELCOME TO OFFICEVERSE!** "the office of the future." / **THE FOOD COURT** "UNDER CONSTRUCTION. opens 1996." /
**SHOPS: OPEN 24/7** "all sales final. since 1999."

### THE BACK OFFICE (F2) (KEPT)
*Point:* the file areas, the CAPTCHA door (its glyph on a sticky note), SYSOP's office, the tray. SYSOP walks his loop.
Signs: **SYSOP. KNOCK FIRST.** "no, really. knock." / **FILE AREAS 1-12** "ratio enforced: 1 up, 4 down."
- SYSOP's info card: "SYSOP himself. seen by him: BANNED."
- The tray's card: **THE REGISTRATIONS TRAY**: "step on it: the envelope goes in."
- Dropping it: "envelope in the tray. now out."

### The end screens (KEPT)
| How it went | Head | Lines |
|---|---|---|
| Out unseen, envelope in | **R E G I S T E R E D** | SYSOP: "who left this." / REGISTERED TO: NEW_USER / DIALUP: "...good." |
| Out, but a CAM or a bot saw you | **P A I D** | SYSOP: "...DIALUP." / paid in full. still banned. / seen: 2   turns: 140 |
| Out, envelope still on you | **O U T** | out, envelope still on you. / DIALUP: "...you didn't drop it?" |
| Caught (SYSOP, or out of INT) | **B A N N E D** | SYSOP saw you. / SYSOP: "banned." / DIALUP: "i'll make a new one." |

### Call: `dialupBanned` (REWRITTEN: says THE BBS comes back)
*Point:* it's not over: what happens now (the corp, harder) and next (a new account, THE BBS again).
> **DIALUP:** ...banned. yeah. he's quick with that.
> **DIALUP:** play the corp the old way. they're awake now: more ICE.
> **DIALUP:** i'll make you a new account. THE BBS will be back next run.

### Call: `dialupBannedSysop`, banned after the drop (KEPT)
*Point:* the money's in, but it fails anyway (so it can't be cheesed), and he'll be warier.
> **DIALUP:** he cashed it, didn't he.
> **DIALUP:** ...he'll think it's a trick now. we go again next run.

### Call: `dialupKept`, out with the envelope (REWRITTEN: says where the tray is)
> **DIALUP:** ...you didn't drop it?
> **DIALUP:** the tray's on his desk. downstairs. play the corp the old way, and we go again next run.

### Registered: the corp's reward screen, then the call `dialupPaid` (KEPT)
*Point:* the moment. [ SEE IT ] plays the ending; [ LATER ] skips to the last call.
> **DIALUP:** ...you did it.
> **DIALUP:** come see.

### Scene: `registered` (nobody saw you) (KEPT)
*Point:* the payoff: SYSOP gets paid, never knows who; DIALUP's client says REGISTERED after thirty years.

*title card:* **FORTY DOLLARS** / **REGISTERED**

*SYSOP's office, empty. the envelope in the tray. a chair turns.*
> **SYSOP:** ...

*he opens it. forty dollars, and a note: "interest."*
> **SYSOP:** who left this.

*DIALUP's screen. the nag line flickers, and changes. REGISTERED TO: NEW_USER.*
> **DIALUP:** ...good.

### Scene: `registeredSeen` (a CAM or a bot saw you) (KEPT)
*Point:* the other payoff: he works out it was DIALUP, and takes the money anyway.

*title card:* **FORTY DOLLARS** / **PAID IN FULL**

*the same office, the same envelope. SYSOP pulls up the cam log, and watches a sock puppet leave by the front door.*
> **SYSOP:** NEW_USER. joined today. no posts.
> **SYSOP:** ...DIALUP.

*THE BOARD, a new post, from SYSOP:*
> **SYSOP:** paid in full. still banned.
> **DIALUP:** ...fair.

### Call: `dialupDone` (REWRITTEN: says what you got)
*Point:* the rewards, so you know what's new and where: SNEAKERNET in your runs, the deck's jack, DIALUP LVL 2.
> **DIALUP:** the client says REGISTERED now. thirty years.
> **DIALUP:** and the full version dials out. his OFFICEVERSE is still wired into half the corps out there.
> **DIALUP:** you'll see a ▼ next to some corps now. that's a back door. SNEAK in instead of breaching.
> **DIALUP:** your DECK has a SNEAKERNET jack now too. skills, for REP.
> **DIALUP:** and me? i'm faster. connects in 4s. don't tell anyone.

*Was:* "the client says REGISTERED now. thirty years." / "his OFFICEVERSE is still wired into half the corps out
there. i can dial into any of 'em now." / "and i'm faster. connects in 4s. don't tell anyone."

### QUEST card, step 4: REGISTERED (REWRITTEN)
> SYSOP got paid. DIALUP's client is registered: SNEAKERNET (▼) shows up next to corps in your runs, and DIALUP is LVL 2. EPISODE 1 is here to play again.

### After: the feat and SYSOP's post (KEPT)
- **Feat REGISTERED:** "finish FORTY DOLLARS: get SYSOP his forty dollars." Its card: SYSOP: "who left this." then a
  new post on THE BOARD, from SYSOP.
- **SYSOP's post, THE OLD BOARD** (150 REP): "SYSOP's old board, read-only: on the map, a corp you've breached shows
  its tell on its card."

---

## Open for Greg
- **SYSOP's name** (your meat notes: "something more nerdy?"). SYSOP is his job title, and every BBS had one, which
  is the joke: he's *the* sysop. Two ways:
  - Keep SYSOP, and give him a handle he signs his posts with: "SYSOP (ANSI_LORD)".
  - Rename him: **ANSI_LORD**, **DUNGEONMASTR**, **MODEM_KING**, **CHMOD_777**, **LORD_BAUD** (your name list
    has "lord"). Claude's pick: keep SYSOP; it reads instantly, and the signs and lines lean on it ("SYSOP. KNOCK
    FIRST."). If he gets a handle, ANSI_LORD.
- **DIALUP and SYSOP are nearly the same green** (DIALUP `#9dff3c` on `#0a1a0a`, SYSOP `#9dff3c` on `#16300a`). Their
  call tags look the same. One of them wants another color.
- **The reply in the scene** ("what is this?" / "ok.") needs scenes to have buttons. Worth it, or drop it?
- **Straight into the training** from the call after the scene ([ DIAL IN ] on the call), or keep it on THE BOARD?
- **The bug from your notes** (filed in BACKLOG): replaying a scene from QUESTS doesn't switch the music.
