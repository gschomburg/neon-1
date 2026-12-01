# NEW USER: all the copy, in order

**Open for review (Greg, 2026-12-01).** Every quest card, call, scene, popup and end screen in NEW USER (was FORTY
DOLLARS), in the order you meet them, with what each beat is for. Claude's copy pass is in: the lines here are the
proposed ones, not what's in the game yet. The game's current lines are in `docs/QUEST_DIALOG.md` (generated) and the
code.

**In the game (v16.45, 2026-12-01):** everything from the start through EPISODE 1's end screen, with the dialog
choices (the scene's reply, the training's question). Not yet: the art marked below, and everything from
`dialupEp1Done` on (waiting on Greg's read).

**Reviewing:** edit lines in place, delete or ~~strike~~ ones to cut, and put notes on their own line starting `>>`.
Then ask Claude to "apply the copy doc": it carries the changes into the code. Beats that need code or art as well as
words are marked **(needs code)** / **(needs art)**.

**Tags:** **NEW** (not in the game), **REWRITTEN**, **KEPT** (as it is, or near enough). *Point:* what the beat is for.
Call names (`dialupOwe`...) are the code's keys, so "apply" knows where each line goes.

---

## The story now (Greg, 2026-12-01)

**Decided (Greg, 2026-12-01):** SYSOP is a rival, so paying him a debt was a soft reason to break into his place.
Now: in 1994 DIALUP wrote OFFICEVERSE's dial-in code for SYSOP, and left himself a **back door** in it. Every corp
bought a copy, so every corp has his door: that's what SNEAKERNET is. Then **Y2K**: the door checks the year with two
digits, '00 came out before '94, and it's been locked since New Year's 2000. The fix is a **patch** on SYSOP's own
board, which still pushes updates out to every copy.

**The payment is the patch.** SYSOP's board only takes uploads from registered users, and registering is 40cr,
mailed in with a key disk. So you register a fake account, NEW_USER, and the key disk has a little extra on
it. SYSOP takes the money and loads the disk. It has to be unseen: if he knows who sent it, he checks the disk.

**The year is 2018** (SPEC §1, canon). So OFFICEVERSE is 24 years old, not thirty, and DIALUP's door has been locked
for 18 years. (The old lines said "thirty years" and "day 11,315": both fixed below.)

**Kept:** SYSOP banned DIALUP in '96 (for leeching: RULE 7 on the wall), so DIALUP can't log in as himself; the
sock-puppet account; the training; THE BBS heist in reverse; both endings (SYSOP thinks he just got paid).

**Renamed (Greg, 2026-12-01):** the quest is **NEW USER**: the account it makes you, and SYSOP's line for you ("NEW
USER. read the rules."). Dropped: FORTY DOLLARS (the money's still in it), WELCOME TO OFFICEVERSE (too long for the
quest list; it's THE MALL's sign), OFFICEVERSE 94, PATCH TUESDAY.

---

## Before it starts

**DIALUP on your crew** (his crew post on THE BOARD > REP). Nothing says the quest is coming.
*Point:* none yet; the quest finds you. The count (3 runs with him) is hidden, as the other quests' counters are.

**DIALUP's codex lore** (REWRITTEN: the debt line was the old story)
> An old-timer who still hears the modem in his dreams. Slow to get going, deadly once he's in. Wrote the dialer for
> SYSOP's OFFICEVERSE in 1994, and never told him what else he wrote.

---

## The start: the end of your 3rd run with DIALUP on your crew

### Call: `dialupOwe` (REWRITTEN)
*Point:* the whole quest up front: what's broken, why it's his, why SYSOP can't know, and the first job.
> **DIALUP:** ...hold the line. you got a minute?
>
> **DIALUP:** 1994. SYSOP wrote a program called OFFICEVERSE. i wrote the part that dials in.
>
> **DIALUP:** and a back door, for me. every corp bought a copy. every copy has my door.
>
> **DIALUP:** then Y2K. my door checks the year with two digits. '00 comes before '94. it's been locked since new year's, 2000.
>
> **DIALUP:** the fix goes on his board. it updates every copy. but he can't know it's from me.
>
> **DIALUP:** first, his number. it was on an old ad, and they still run. watch the ads on the map. i'll be watching too.

*Was:* "there's a board i used to call. SYSOP's. 1994." / "i owe him forty bucks. long story." / "i need his number.
an old one. keep my CALL in your gear and keep your eyes on the ads."

*Applied (Greg's note):* no CALL on your belt needed; you just watch for the ad, and DIALUP pops in when it's up (below,
"DIALUP pops in"). (in the game, v16.45)

---

### QUEST card, step 1: THE NUMBER (REWRITTEN)
*Point:* the to-do, for when you come back to it later: where to look, what to tap.
> DIALUP needs SYSOP's old number. it's on an old ad for OFFICEVERSE. watch the ads on the map: when it comes up, tap the phone number.

---

## Step 1: THE NUMBER

### The ad: OFFICEVERSE ONLINE (REWRITTEN: 40cr)
*Point:* the find. A 1994 ad still running on the net; the number is the thing to tap. Its fine print sets up the
40cr registration.
```
*** OFFICEVERSE ONLINE ***
the office of the future!
   [ a little office ]
walk to work. from home.
2400 baud. 3D. in COLOR.
call today:
(212) 1101-0100
shareware. 40cr to register.
(c) 1994 SYSOP SOFTWARE
```
(1101-0100 is 212 in binary: it's also SYSOP's prank-call code on THE BYTE.)

*Applied (Greg's note):* the money is **40cr** everywhere now (the ad, the shareware screen, the envelope, the scenes),
the game's own currency. In the envelope it's a 40cr CREDSTICK (SNEAKERNET's loot already has credsticks).
>> Claude: the other way was $ as old money (1994's dollars, before credits). It'd fit the period, but it's a second
>> currency to explain. 40cr is simpler.

---

### NEW: DIALUP pops in over the ad (Greg, 2026-12-01)
*Point:* so you can't miss it: the ad's up, and he tells you what to tap. One line, in his colors, as THE BYTE's calls
come in. (in the game, v16.45: it pops up just after the ad, and you can't tap it; tap the ad's number)
> **DIALUP:** there. that's the one. tap the number.

---

### Call: `dialupNumber`, when you tap the number (REWRITTEN: one line added)
*Point:* the payoff of the hunt, and the cue for the scene.
> **DIALUP:** that's it. that's his board.
>
> **DIALUP:** ...it's still up. of course it's still up.
>
> **DIALUP:** let's call it.

---

### Scene: `dialtone`, now "DIALING IN" (REWRITTEN; your meat notes)
*Point:* you log in to OFFICEVERSE, and you get the fake account the whole quest runs on. It ends on what's next: the
training. Its title was "step 1: THE NUMBER", which read oddly when you replay it from step 2.

*title card:* **NEW USER** / **DIALING IN**
> **DIALUP:** his board's not a menu. it's a place. OFFICEVERSE. we're going in.

*a phone off the hook. a dial tone. ten beeps. a ring. two. three.*

*then the screech: eeeeee-kshhhhh. a bar crawls across the screen. 300... 1200... 2400.*

*the screen paints in, a line at a time. OFFICEVERSE. UNREGISTERED. day 8,812 of 30.* **(needs art: the title page's day)**
> **DIALUP:** day eight thousand. he never put a hard stop in it. soft touch.
>
> **DIALUP:** ...don't tell him i said that.

**NEW (Greg, 2026-12-01): you speak.** One line from you, no choice, in the dialog popup's style. (in the game, v16.45: your
handle, on your card's colors)
*Point:* you ask what the player's asking, so DIALUP's explanation is an answer, not a lecture.
> **YOU:** what are we doing here?

**NEW: DIALUP on OFFICEVERSE.**
*Point:* what OFFICEVERSE is, in his words, with a joke: the suits' idea that flopped, except at SQUALOR.
> **DIALUP:** OFFICEVERSE. the suits thought their people would love it. walk around the office from your couch. never clock out.
>
> **DIALUP:** nobody wanted to. it flopped everywhere. except SQUALOR. the stream lords moved in and never left.

**NEW: your reply** (Greg, 2026-12-01: three ways; it doesn't change what happens) (in the game, v16.45: what
you picked becomes your line in the scene; skip the scene and it's the first one)
*Point:* a beat of you as a person, and DIALUP reacting to it. Flavor only.
- **[ oh yeah. my dad told me about this. ]**
  > **DIALUP:** ...your dad.
  >
  > **DIALUP:** great. i'm a dad story now.
- **[ my old account still sends me birthday messages. ]**
  > **DIALUP:** you had an account? huh. look at you.
  >
  > **DIALUP:** don't use it. it's got your real name on it.
- **[ ok. ]**
  > **DIALUP:** ...that's what i like about you.

*a prompt blinks: LOGIN, or NEW USER?* **(needs art: the sign-up screen)**
> **DIALUP:** i can't log in as me. he banned me in '96. leeching. i'd be out before the screen's done drawing.
>
> **DIALUP:** so you sign up. a new user, on a trial account. a sock puppet's enough to get us in.

*NEW USER. the form fills in, a key at a time. HANDLE: NEW_USER. PASSWORD: ********. ACCOUNT CREATED.*
> **DIALUP:** there. NEW_USER. that's you in there.
>
> **DIALUP:** if they catch it, they ban the account. not you. never you.
>
> **DIALUP:** ok. we're in. new users start in the free demo: EPISODE 1.

**NEW (Greg, 2026-12-01): his next line goes by your reply** (in the game, v16.45)
*Point:* EPISODE 1 teaches getting around, whatever you said; your reply just colors how he says it.
- **After "my dad told me about this":**
  > **DIALUP:** it'll teach you how to get around in there. your dad never made it past the lobby.
- **After "my old account still sends me birthday messages":**
  > **DIALUP:** you remember how to get around in there? doesn't matter. new account, new user: you play the demo anyway.
- **After "ok":**
  > **DIALUP:** it'll teach you how to get around in there.

*Point:* where it is, and when: not now, mid-run. (Greg, 2026-12-01: not straight into it from here, that gets
confusing.)
> **DIALUP:** finish your run first. then dial in from THE BOARD, under QUESTS. i'll be there. holding the line.

>> Claude: the old "what is this?" choice at the end is gone (Greg: the question comes earlier now). "stream lords" is
>> for "twitch lords": Twitch is a real company, and the game keeps to made-up names. Swap it back if you like it.
>> Code: scenes need two new things for this, a line from YOU and a choice. They'd be the same popup, so one piece
>> of work.

---

### DIALUP's call after the scene, `dialupSock` (DROPPED: only his call; the QUEST card just below stays)
*Point:* it said where the button is. The scene's last line says it now, so the QUEST card comes straight after the
scene. (in the game, v16.45) The QUEST card stays (Greg, 2026-12-01): if you skipped the scene, it's what
tells you where to go.

~~**DIALUP:** EPISODE 1's on THE BOARD, under QUESTS: [ DIAL IN ]. any time you're not in a corp.~~

---

### QUEST card, step 2: EPISODE 1 (REWRITTEN)
> you're NEW_USER now: a fake account, so SYSOP won't know it's DIALUP. play the free demo, EPISODE 1, and learn how sneaking works. THE BOARD > QUESTS: [ DIAL IN ], any time you're not in a corp.

---

## Step 2: EPISODE 1 (the training)

*Point of the whole step:* SNEAKERNET's rules, one thing a room, with nothing on the line. DIALUP's popups come as the
game's trainings do (one idea a popup, then a task line). It's mostly KEPT: it was rewritten with you on 2026-11-25.
Changes are marked.

The QUESTS tab's button: **[ D I A L   I N ]**, `- (212) 1101-0100 -` under it.

---

### The intro and the kit (`kit` beat)
*Point:* what OFFICEVERSE and SNEAKERNET are (this answers "what is this?"), that the demo is safe, that it's turn
based, and what a kit is.
> **DIALUP:** ...eeeee-kshhhh. there. connected. hold the line. it's 2400 baud. everything takes a second.
>
> **DIALUP:** this is OFFICEVERSE. not a place: a program. SYSOP wrote it in 1994. an office you walk around in, instead of a menu you scroll.
>
> **DIALUP:** the corps loved it. every one of them bought a copy and built their insides in it. then everybody stopped logging in, and nobody shut it off. those copies are still running. still wired to everything.
>
> **DIALUP:** that's SNEAKERNET. you dial into a corp's old OFFICEVERSE and walk in the back door. my back door. once it works again. **(REWRITTEN: ties the mode to his door)**
>
> **DIALUP:** this one's SYSOP's own copy: the free demo, EPISODE 1. nothing in here is real, so mess up all you like. get caught and you just go back a room.

**NEW (Greg, 2026-12-01): your question** (a dialog tree in the training: you pick, it closes, his answer is the next
popup) (in the game, v16.45: your handle on top, in your card's colors; there's no CLOSE, so you have to pick one)
*Point:* a breather in a long run of explaining, and three jokes that each slip in a fact: being caught only costs an
account, the account's a trial, and OFFICEVERSE is old on purpose.
- **[ if i die in OFFICEVERSE, do i die in real life? ]**
  > **DIALUP:** what do you think this is, a movie? in here you go back a room. out there, they ban the account and we make a new one.
- **[ are they going to charge me when the trial runs out? ]**
  > **DIALUP:** don't worry about it. once my patch is in, that's taken care of.
- **[ this looks worse than i remember. can we install graphics mods? ]**
  > **DIALUP:** no. it's 1994 in there. those polygons are load-bearing.
- **If you try to close it (Esc), the line on the bottom:** DIALUP: "go on. ask me something."

*Then, whichever you asked (Greg's ease-in):*
> **DIALUP:** save your questions till we're done. where was i?
>
> **DIALUP:** right. it's turn based, like the old games. nothing moves till you do. take your time. i always did.
>
> **DIALUP:** pick one of these starter kits. they're decent. real pros make their own: unlock skills and tools in your DECK, then build yourself a pro kit. **(REWRITTEN: Greg's note; the old line said you pick a kit every time)**

*The kit pick:* **PICK A KIT**: GHOST / BRUTE. DIALUP: "for the demo, take GHOST. it's built for sneaking." BRUTE:
"not that one. BRUTE's for walking through people. we're not here to punch anybody... yet"

---

### The rooms (KEPT, except where marked)
*Point:* each room teaches one thing; the wall signs are SYSOP's rules (RULE 1 to 7, no rule 5).

*Applied (Greg's note: "make sure we update the symbols"):* checked against the game's glyphs (sneakernet/look.js):
every symbol in these lines is the real one (R ▄ Y ▪ ¢ G S ▼ T ▫ P ? n $ • ◘ ⌂ ¶). Only docs/NEW_USER.md's old draft had
stale ones (◊ for the chip rack, L for the loot cache: they're S and £ now).

*Your note: "each time you die/get caught in sneakernet should we increment the new_user"*
>> Claude: yes for a ban, no in the demo. In EPISODE 1 a catch sends you back a room, so no account is lost. A ban
>> at THE BBS already makes NEW_USER2, NEW_USER3. Doing it for every ban in a corp's SNEAKERNET too would make the
>> handle a running count of your bans (NEW_USER7). That's a nice bit of history, and it could go on your card.
>> **(needs code)**

1. **Your door** (`start`). Sign: **RULE 1: READ THE RULES.** "welcome, NEW USER. tap things."
   > **DIALUP:** remember: in here you're NEW_USER. they catch it, they ban the account. not you. **(REWRITTEN: the scene says it in full now)**
   >
   > **DIALUP:** in a real job you've got INT, top right. a guard's grab takes one. so does a scuffle, or a SCANNER's beam. run out and the job's over. in here, they just send you back a room. **(NEW, Greg 2026-12-01: INT, which the training never takes)**
   >
   > **DIALUP:** to move, press anywhere and drag: a stick comes up under your finger. or the arrow keys. one step is one turn. **(REWRITTEN: Greg's note, explain the stick)**
   >
   > **DIALUP:** WAIT (space) lets a turn go by without moving. sometimes that's the best move there is.
   >
   > **DIALUP:** you can tap anything to see what it is: walls, doors, bots, signs. start with that sign on the wall. SYSOP's rules. he loves it when people read the rules.

   *Task:* tap the sign on the wall (¶) to read it.
2. **The RE-UP** (`supply1`). (Greg, 2026-12-01: was a SUPPLY DROP, ♦, a tile only the training had. A RE-UP is in
   every corp. This one has just the FLARE; a corp's has +1 INT and +1 of each tool you carry.)
   > **DIALUP:** SYSOP leaves supplies lying around. that R is a RE-UP. stand on it and hit ACTIONS. ACTIONS does whatever can be done right where you are.

   *Task:* take the FLARE from the RE-UP (R): stand on it, ACTIONS.
   > **DIALUP:** a FLARE. a TOOL is one use each, and it sits in your tray, down at the bottom. hang on to it for a second. next room.

   *Task:* go through the door (+) to the next room.
3. **The dark room** (`dark`, `flare`). Sign: **RULE 2: NO LURKING.** "lurkers will be seen. -SYSOP"
   > **DIALUP:** dark in here. good. in the dark you can't see as far. neither can they. the dark is on your side.
   >
   > **DIALUP:** things to hide behind: a desk (▄) is HALF COVER. stand right next to it and it hides you from whoever's on the far side.
   >
   > **DIALUP:** a plant (Y) is FULL COVER: step into it and only something right beside you can see you. a pillar (▪) blocks everything. step into cover and the line up top tells you which kind.
   >
   > **DIALUP:** can't see a thing past that door. you don't walk into a room blind. light it up.
   >
   > **DIALUP:** a FLARE lights the whole floor for a few turns, right through the walls. tap it in your tray. on a phone, tap twice: once to pick it, once to use it.

   *Task:* use your FLARE (the tray).
4. **The CAM room** (`cam`).
   > **DIALUP:** see that? a CAM (¢). the red is where it's looking. it sweeps back and forth.
   >
   > **DIALUP:** two turns in its cone and it gets a good look. that's a box on your ALERT meter, up top. fill all three and the alarm trips. in the demo, that just sends you back.
   >
   > **DIALUP:** your GHOST kit's passive, LOOP, buys you a turn: a CAM needs three looks, not two. keep to the desks. wait for it to swing away. then move. lurk where it isn't looking.

   *Task:* get past the CAM: out the door at the top, up the hall.
5. **The guard post** (`guard`). Sign: **RULE 3: RESPECT THE MODS.** "the mods are always watching."
   > **DIALUP:** a GUARD (G). guards stand at a post and look around. this one hasn't looked around since '99.
   >
   > **DIALUP:** get behind it, then ACTIONS: TAKE DOWN (or just step into it). it's out for a while, a z, and it clears your ALERT meter too. from the front it's a scuffle: it goes down, but it costs you INT. so, the back. **(REWRITTEN: the real rule; "it grabs you" was only the training's)**

   *Task:* take the GUARD down from behind: ACTIONS. Then: on down the hall to the next room.
6. **The chip rack** (`chips`).
   > **DIALUP:** a CHIP RACK (S). he leaves his chips lying around. a chip is another PASSIVE: always on, for the rest of the run. you'll find racks like this in the corps too.
   >
   > **DIALUP:** two to pick from. ECHO: the floor's shape, and patrols near you through the walls. TAGGED: mark a bot and see it anywhere. either one helps downstairs.
   >
   > **DIALUP:** tap your kit's name, top left, any time. it lists your passives and your tools.

   *Task:* pick a passive at the CHIP RACK (S).
7. **The stairs** (`stairs`). Sign: **FILE AREAS: DOWNSTAIRS.** "mind the step."
   > **DIALUP:** files are downstairs. they always are. stairs (▼): stand on them, then ACTIONS: DOWN. you come back up the same way.

   *Task:* go down the stairs (▼).
8. **F2, the landing** (`hack`). Sign: **RULE 4: NO HACKING.** "terminals are for staff only."
   > **DIALUP:** rule five's my favorite. ...you'll notice there's no rule five on the wall.
   >
   > **DIALUP:** that CAM doesn't sweep. it just stares at the door. you're not getting past it. so you turn it off.
   >
   > **DIALUP:** a TERMINAL (T). stand next to one, hit ACTIONS, and pick a command. each terminal is good for one, then it locks you out. get to it behind the shelves and the desks, where the CAM can't see you.

   *Task:* kill the CAM: the TERMINAL (T), CAMS OFF. Then: out the door on (+).
9. **The hall** (`darts`).
   > **DIALUP:** another RE-UP. DARTS this time. a dart puts the nearest patrol you can see to sleep. quiet. it does wake up again.

   *Task:* take the DARTS from the RE-UP (R). Then: on through the next door (+).
10. **The loop room** (`patrol`). Sign: **RULE 6: STAY ON TOPIC.** "off-topic users will be removed."
    > **DIALUP:** a PATROL (P). they're bots. they've been walking that loop since '99. they're tired. they're not blind.
    >
    > **DIALUP:** a patrol looks the way it walks: the orange. if it sees you, it chases. if it catches you, that's a grab.
    >
    > **DIALUP:** ways past: wait for its back. take it down from behind, like the guard. put it to sleep with a DART. or the vent (▫) in the corner: a duct under the floor. nothing sees you down there, but every step takes 2 turns.

    *Task:* get past the PATROL to the door at the bottom.
11. **The CAPTCHA door** (`captcha`).
    > **DIALUP:** locked. a CAPTCHA DOOR (?). stand next to it, ACTIONS, and pick the right glyph. pick wrong and your ALERT goes up.
    >
    > **DIALUP:** he never could remember a password. somebody wrote it on a STICKY NOTE (n), back in the loop room. tap it to read it.

    *Task:* open the CAPTCHA DOOR: the sticky note (n) has it.
12. **The vault** (`payload`). Sign: **RULE 7: NO LEECHING.** "upload before you download."
    > **DIALUP:** there. the file ($). in a real job, that's the PAYLOAD: what you came in for.
    >
    > **DIALUP:** the second you take it, an ALARM starts counting down, top right. in a real job, when it runs out, SECURITY comes in. more every few turns. so: out, before then. **(REWRITTEN: nothing comes in the training)**
    >
    > **DIALUP:** your trail (•) marks the way you came in. follow it back out. **(REWRITTEN, Greg 2026-12-01: the trail is drawn up to the pickup now, the way in only)**
    >
    > **DIALUP:** ...the rule he banned me for. upload before you download. we'll be uploading. **(NEW: pays off the ban, and points at the job)**

    *Task:* take the file ($).
13. **Out** (`out`).
    > **DIALUP:** go. ...don't run. well. run a little.
    >
    > **DIALUP:** a good sneaker leaves the way they came in: your door (⌂), back up the stairs. out there, it pays best. more if nobody saw you and nothing tripped.
    >
    > **DIALUP:** door too hot? go up. every corp has a ROOF. call the hover and hold out till it lands. it pays the same as the door.
    >
    > **DIALUP:** the FIRE EXIT (◘)'s the quick way. out now, but it's loud. everybody hears it. but none of that matters right now. just go out the fire exit.

    *Task:* out the FIRE EXIT (◘). (Greg, 2026-12-01: the demo points there. Your door still ends it, if you went back up.)

    **(REWRITTEN, Greg 2026-12-01: push the clean ways out.)** The bonuses are real (engine/snk_nodes.js): your door or
    the ROOF 8 REP (the ROOF since v16.49, Greg: you still climb every floor and hold out for the hover), any other way 4; never seen +4, seen once or twice +2. The training has no ROOF; every corp's run does.

---

### The end screen: **E P I S O D E   1** (KEPT)
*Point:* the shareware nag: the 40cr is SYSOP's own price, and it's how the patch gets in.
> thanks for playing EPISODE 1.
> register for the full game:
> send 40cr to SYSOP, PO BOX 1994.

---

### Call: `dialupEp1Done` (REWRITTEN)
*Point:* the real job, spelled out: why you pay, where THE BBS is, where the envelope goes, the one way to fail.
> **DIALUP:** not bad for a new user.
>
> **DIALUP:** his board only takes uploads from registered users. so we register. a 40cr credstick and a key disk, in an envelope.
>
> **DIALUP:** the disk's got a little extra on it. he loads it, the patch goes out to every copy, and my door opens.
>
> **DIALUP:** next run, his real board's on your map. THE BBS: a ▼ next to a corp in sector 1. tap it and SNEAK.
>
> **DIALUP:** the envelope goes in the REGISTRATIONS tray on his desk, downstairs. drop it and get out. if he sees you, it's a ban. if he knows it's me, he checks the disk.

*Was:* "not bad for a new user." / "now the real board. next run, i'll put it on your map. you'll be carrying the
forty. plus interest." / "in, drop it on his desk, out. he can't know it was me."

---

### QUEST card, step 3: REGISTER (REWRITTEN)
> next run, THE BBS (▼) is next to a corp in sector 1. tap it and SNEAK. the envelope (a 40cr credstick, and DIALUP's patch on a key disk) goes in the tray on SYSOP's desk, F2. then get out. if SYSOP sees you, you're banned.

---

## Step 3: REGISTER (THE BBS)

*Point of the step:* the heist in reverse. Everything from the training, for real, with SYSOP walking his rounds.

**On the map:** a `▼` in the quest color by a sector 1 corp. Its card: **[ B R E A C H ]** **[ S N E A K ]**.

---

### The first line (REWRITTEN: the job added) (needs code: one string)
*Point:* SYSOP's welcome, and the job, once more, as you walk in.
> NEW USER. read the rules. (the envelope goes on SYSOP's desk, F2.)

After a ban: "(you: NEW_USER2. the old one got banned.)" (KEPT)

---

### THE MALL (F1) (KEPT)
*Point:* OFFICEVERSE's welcome screen as a dead mall. Two mod bots, a CAM, AFK avatars.
Signs: **WELCOME TO OFFICEVERSE!** "the office of the future." / **THE FOOD COURT** "UNDER CONSTRUCTION. opens 1996." /
**SHOPS: OPEN 24/7** "all sales final. since 1999."

---

### THE BACK OFFICE (F2) (KEPT, one line REWRITTEN)
*Point:* the file areas, the CAPTCHA door (its glyph on a sticky note), SYSOP's office, the tray. SYSOP walks his loop.
Signs: **SYSOP. KNOCK FIRST.** "no, really. knock." / **FILE AREAS 1-12** "ratio enforced: 1 up, 4 down."
- SYSOP's info card: "SYSOP himself. seen by him: BANNED."
- The tray's card: **THE REGISTRATIONS TRAY**: "step on it: the envelope goes in."
- Dropping it: "envelope in the tray. now out." → **"envelope in the tray. the disk's in there too. now out."**

---

### The end screens (REWRITTEN: two lines)
| How it went | Head | Lines |
|---|---|---|
| Out unseen, envelope in | **R E G I S T E R E D** | SYSOP: "who left this." / REGISTERED TO: NEW_USER / DIALUP: "...good." |
| Out, but a CAM or a bot saw you | **P A I D** | SYSOP: "...DIALUP." / paid in full. still banned. / **DIALUP: "he loaded the disk."** |
| Out, envelope still on you | **O U T** | out, envelope still on you. / DIALUP: "...you didn't drop it?" |
| Caught (SYSOP, or out of INT) | **B A N N E D** | SYSOP saw you. / SYSOP: "banned." / DIALUP: "i'll make a new one." |

(PAID's third line was "seen: 2   turns: 140", a stat line.)

---

### Call: `dialupBanned` (REWRITTEN: says THE BBS comes back)
*Point:* it's not over: what happens now (the corp, harder) and next (a new account, THE BBS again).
> **DIALUP:** ...banned. yeah. he's quick with that.
>
> **DIALUP:** play the corp the old way. they're awake now: more ICE.
>
> **DIALUP:** i'll make you a new account. THE BBS will be back next run.

---

### Call: `dialupBannedSysop`, banned after the drop (REWRITTEN)
*Point:* the envelope's in, but he saw you, so he checks the disk: it fails anyway (and can't be cheesed).
> **DIALUP:** he saw you. he'll pull that disk apart now.
>
> **DIALUP:** ...it's fine. i'll write another. we go again next run.

---

### Call: `dialupKept`, out with the envelope (REWRITTEN: says where the tray is)
> **DIALUP:** ...you didn't drop it?
>
> **DIALUP:** the tray's on his desk. downstairs. play the corp the old way, and we go again next run.

---

### Registered: the corp's reward screen, then the call `dialupPaid` (KEPT)
*Point:* the moment. [ SEE IT ] plays the ending; [ LATER ] skips to the last call.
> **DIALUP:** ...you did it.
>
> **DIALUP:** come see.

---

### Scene: `registered` (nobody saw you) (REWRITTEN: the disk)
*Point:* the payoff: SYSOP takes the money and loads the disk, never knowing who; every copy gets the patch.

*title card:* **NEW USER** / **REGISTERED**

*SYSOP's office, empty. the envelope in the tray. a chair turns.*
> **SYSOP:** ...

*he opens it. a 40cr credstick, a key disk, and a note: "interest."* **(needs art: a credstick, was bills)**
> **SYSOP:** who left this.

**NEW:** *he slides the disk in. the drive grinds. LOADING KEY... SENDING UPDATE TO 2,048 HOSTS.* **(needs art: his screen)**
> **SYSOP:** ...huh. big key.

*DIALUP's screen. the nag line flickers, and changes. REGISTERED TO: NEW_USER. under it, a line he hasn't seen since
1999: DOOR OPEN.*
> **DIALUP:** ...good.

---

### Scene: `registeredSeen` (a CAM or a bot saw you) (REWRITTEN: the last beat)
*Point:* the other payoff: he works out it was DIALUP, but thinks he only paid. The disk goes in anyway.

*title card:* **NEW USER** / **PAID IN FULL**

*the same office, the same envelope. SYSOP pulls up the cam log, and watches a sock puppet leave by the front door.*
> **SYSOP:** NEW_USER. joined today. no posts.
>
> **SYSOP:** ...DIALUP.

*THE BOARD, a new post, from SYSOP:*
> **SYSOP:** paid in full. still banned.

**NEW:** *behind him, the key disk is still in the drive. its light blinks.*
> **DIALUP:** ...fair.

---

### Call: `dialupDone` (REWRITTEN: what you got)
*Point:* the rewards, so you know what's new and where: SNEAKERNET in your runs, the deck's jack, DIALUP LVL 2.
> **DIALUP:** it took. eighteen years, and my door's open again. every copy.
>
> **DIALUP:** you'll see a ▼ next to some corps now. that's my door. SNEAK in instead of breaching.
>
> **DIALUP:** your DECK has a SNEAKERNET jack now too. skills, for REP.
>
> **DIALUP:** and me? i'm faster. connects in 4s. don't tell anyone.

*Was:* "the client says REGISTERED now. thirty years." / "his OFFICEVERSE is still wired into half the corps out
there. i can dial into any of 'em now." / "and i'm faster. connects in 4s. don't tell anyone."

---

### QUEST card, step 4: REGISTERED (REWRITTEN)
> SYSOP loaded the disk. DIALUP's back door is open again: SNEAKERNET (▼) shows up next to corps in your runs, and DIALUP is LVL 2. EPISODE 1 is here to play again.

---

### After: the feat and SYSOP's post
- **Feat REGISTERED** (REWRITTEN): "finish NEW USER: get DIALUP's patch onto SYSOP's board." Its card: SYSOP: "who
  left this." then a new post on THE BOARD, from SYSOP. (KEPT)
- **SYSOP's post, THE OLD BOARD** (150 REP) (KEPT): "SYSOP's old board, read-only: on the map, a corp you've breached
  shows its tell on its card."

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
- **The dialog popup in the scene** (Greg, 2026-12-01: decided, it goes in): a line from YOU, and a three-way reply. New code for scenes: one popup for both.
- **Straight into the training: Decided (Greg, 2026-12-01): no.** You finish your run, then [ DIAL IN ] on THE BOARD > QUESTS (the scene's last line says so).
- **New art** for the scenes (yours, in asXii, or Claude's placeholders first): the title page's day count, the NEW
  USER sign-up screen, SYSOP's screen sending the update, DOOR OPEN on DIALUP's screen, the disk in the drive.
- **The bug from your notes** (filed in BACKLOG): replaying a scene from QUESTS doesn't switch the music.
