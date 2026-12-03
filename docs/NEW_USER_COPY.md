# NEW USER: all the copy, in order

**Open for review (Greg, 2026-12-01).** Every quest card, call, scene, popup and end screen in NEW USER (was FORTY
DOLLARS), in the order you meet them, with what each beat is for. Claude's copy pass is in: the lines here are the
proposed ones, not what's in the game yet. The game's current lines are in `docs/QUEST_DIALOG.md` (generated) and the
code.

**In the game (v16.50, 2026-12-01):** all of it, start to end. The art marked below has Claude's placeholders (v16.51), to redraw in asXii
(asxii_art/n_cutscene_05_forty: credstick, dooropen, signup, signfill, created, update, sending, port, stickin, light).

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
on a credstick. So you register a fake account, NEW_USER, and the credstick has a little extra on it: the
patch. SYSOP plugs it in to take the money, and the patch goes with it. It has to be unseen: if he knows who sent it,
he checks the stick.

**The year is 2018** (SPEC §1, canon). So OFFICEVERSE is 24 years old, not thirty, and DIALUP's door has been locked
for 18 years. (The old lines said "thirty years" and "day 11,315": both fixed below.)

**Kept:** SYSOP banned DIALUP in '96 (for leeching: RULE 7 on the wall), so DIALUP can't log in as himself; the
sock-puppet account; the training; THE BBS heist in reverse; both endings (SYSOP thinks he just got paid).

**Renamed (Greg, 2026-12-01):** the quest is **NEW USER**: the account it makes you, and SYSOP's line for you ("NEW
USER. read the rules."). Dropped: FORTY DOLLARS (the money's still in it), WELCOME TO OFFICEVERSE (too long for the
quest list; it's THE MALL's sign), OFFICEVERSE 94, PATCH TUESDAY.

**Decided (Greg, 2026-12-02):** the program's full name is **OFFICEVERSE 94**, as CUBICLE 95's is (its rival's ad). It
says so on SYSOP's screens (`OFFICEVERSE 94 v1.4 (c)SYSOP`), the ad, the title page's line, and DIALUP's first
mention; after that it's plain OFFICEVERSE. Its version is 1.4 (the training's new controls came "in 1.4", not the
game's 16.30). The year all through is 2018 (eighteen years since Y2K).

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
> **DIALUP:** 1994. SYSOP wrote a program called OFFICEVERSE 94. i wrote the part that dials in.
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
*** OFFICEVERSE 94 ONLINE ***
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

*Applied (Greg's note):* the money is **40cr** everywhere now (the ad, the credstick, the scenes),
the game's own currency. You carry it as a 40cr CREDSTICK (no envelope, no disk: Greg, 2026-12-01) (SNEAKERNET's loot already has credsticks).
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
> **DIALUP:** SYSOP's board is not a menu. it's a place. OFFICEVERSE. we're going in.

*a phone off the hook. a dial tone. ten beeps. a ring. two. three.*

*then the screech: eeeeee-kshhhhh. a bar crawls across the screen. 300... 1200... 2400.*

*the screen paints in, a line at a time. OFFICEVERSE 94. UNREGISTERED. day 8,812 of 30.*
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

*Then, whichever you picked (NEW: Greg, 2026-12-02: why the door matters, before the sign-up):*
> **DIALUP:** and most of the corps never took it off their nets. it's still in there, my back door with it.
>
> **DIALUP:** get my door working again, and we sneak into their nets instead of breaching.

*a prompt blinks: LOGIN, or NEW USER?* **(needs art: the sign-up screen)**
> **DIALUP:** i can't log in as me. he banned me in '96. leeching. i'd be out before the screen's done drawing.
>
> **DIALUP:** so you sign up. a new user, on a trial account. a sock puppet's enough to get us in.

*NEW USER. the form fills in, a key at a time.* (then a row each: Greg, 2026-12-02)
```
HANDLE: NEW_USER
PASSWORD: ********
ACCOUNT CREATED.
```
> **DIALUP:** there. NEW_USER. that's you in there.
>
> **DIALUP:** if they catch you, they ban the account. not you. never you.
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
game's trainings do (one idea a popup, then a task line). It was rewritten with you on 2026-11-25.

**THE COPY PASS (Greg, 2026-12-02: "it still feels clunky"), in the game (v16.59):**
- One idea a popup. The long ones are split, so you can see the room round them.
- You try things as he tells you: a few steps, then two WAITs.
- His task line (the small one, his face and "> do this") sits under the map now, not on the message line, so the
  terminal and the info card show while you do it.
- What he points at pulses (it grows and shrinks), as in POPS's trainings, in place of the old box round it.
- A wrong move shakes, and his word on it goes in his task line ("not that one..."), as POPS's "ouch. not that one."
- The signs (SYSOP's rules) open in a small box when you tap them.
- Cut: the back door joke, and "the rule he banned me for" (you don't upload in the demo).

The QUESTS tab's button: **[ D I A L   I N ]**, `- (212) 1101-0100 -` under it.

---

### The intro and the kit (`kit` beat)
*Point:* what OFFICEVERSE and SNEAKERNET are (this answers "what is this?"), that the demo is safe, that it's turn
based, and what a kit is.
> **DIALUP:** ...eeeee-kshhhh. there. connected. hold the line. it's 2400 baud. everything takes a second.
>
> **DIALUP:** this is OFFICEVERSE. not a place: a program. SYSOP wrote it in 1994. an office you walk around in, instead of a menu you scroll.
>
> **Your question** (Greg, 2026-12-02: DIALING IN has him say "not a menu. it's a place"; one pick)
> - **[ didn't you just say it was a place? ]**
>   **DIALUP:** it's a program that's a place. keep up.
>
> **DIALUP:** the corps loved it. every one of them bought a copy and built their insides in it.
>
> **DIALUP:** then everybody stopped logging in, and nobody shut it off. those copies are still running. still wired to everything.
>
> **DIALUP:** that's SNEAKERNET. you dial into a corp's old OFFICEVERSE and walk right in. through my back door, once it works again.
>
> **DIALUP:** this one's SYSOP's own copy: the free demo, EPISODE 1. nothing in here is real, so mess up all you like.

~~**[ you want me to walk in your back door? ]**~~ *Dropped (Greg, 2026-12-02): the joke wasn't landing.*

**Your question** (Greg, 2026-12-01: a dialog tree in the training: you pick, it closes, his answer is the next popup;
your handle on top, in your card's colors; there's no CLOSE, so you have to pick one)
*Point:* a breather in a long run of explaining, and three jokes that each slip in a fact: being caught only costs an
account, the account's a trial, and OFFICEVERSE is old on purpose.
- **[ if i die in OFFICEVERSE, do i die in real life? ]**
  > **DIALUP:** what do you think this is, a movie? you get booted out, and you breach the corp the old-fashioned way. and they ban the account. i have to make you a new one.
- **[ are they going to charge me when the trial runs out? ]**
  > **DIALUP:** don't worry about it. once my patch is in, that's taken care of.
- **[ this looks worse than i remember. can we install graphics mods? ]**
  > **DIALUP:** no. it's 1994 in there. those polygons are load-bearing.
- **If you try to close it (Esc):** it shakes, DIALUP: "go on. ask me something."

*Then, whichever you asked:*
> **DIALUP:** save your questions till we're done. where was i?
>
> **DIALUP:** right. it's turn based, like the old games. nothing moves till you do. take your time. i always did.
>
*The kit pick: THE LOADOUT comes up (the real kit picker), with two kits: GHOST LITE and BRUTE LITE (SYSOP's demo kits:
no augment, no tools, a skill on loan). His lines go over it.*

> **DIALUP:** first, a kit. this is your LOADOUT. you'll see it at the start of every job.
>
> **DIALUP:** a tab up here for each kit. *(points at the tabs)*
>
> **DIALUP:** every kit is the same rows: an AUGMENT, TOOLS, SKILLS. touch one and the card down here says what it does. *(points at the card)*
>
> **DIALUP:** real pros build their own, from the skills and tools in their DECK. you get SYSOP's LITE kits: no augment, no tools. you find those on the way in. *(points at the TOOL rows)*
>
> **DIALUP:** for the demo, take GHOST LITE. it's built for sneaking. then dive in. *(points at GHOST LITE's tab, or the dive-in button once it's up)*

*The tabs say:* GHOST LITE: "SYSOP's demo GHOST: LOOP on loan. no augment, no tools: you find those on the way in."
BRUTE LITE: "SYSOP's demo BRUTE: HANDS I on loan. no augment, no tools: you find those on the way in." His task line:
**> pick GHOST LITE**. Diving in with BRUTE LITE: it shakes, and in his task line: "not that one. BRUTE's for walking
through people. we're not here to punch anybody... yet."

---

### The rooms
*Point:* each room teaches one thing; the wall signs are SYSOP's rules (RULE 1 to 7, no rule 5).

*Symbols:* checked against the game's glyphs (sneakernet/look.js): R ▄ Y ▪ ¢ G S ▼ T ▫ P ? n $ • ◘ ⌂ ¶ £ ·.

*Your note: "each time you die/get caught in sneakernet should we increment the new_user"*
>> Claude: yes for a ban, no in the demo. In EPISODE 1 a catch sends you back a room, so no account is lost. A ban
>> at THE BBS already makes NEW_USER2, NEW_USER3. Doing it for every ban in a corp's SNEAKERNET too would make the
>> handle a running count of your bans (NEW_USER7). That's a nice bit of history, and it could go on your card.
>> **(needs code)**

1. **Your door** (`start`).
   > **DIALUP:** remember: in here you're NEW_USER. if they catch you, they ban the account. not you.
   >
   > **DIALUP:** on a real job you've got INT, top right. a guard tasers you: that's one. a SCANNER's beam: one. run out and the job's over. *(points at INT. Greg, 2026-12-02: "a guard's grab" read wrong)*
   >
   > **DIALUP:** in here nobody tasers anybody. get caught and you just go back a room.
   >
   > **DIALUP:** they added new controls in 1.4: a stick. press anywhere and it comes up under your finger. drag the way you want to go.
   >
   > **DIALUP:** WASD and the arrow keys still work. every step you take is a turn. go on. walk around a bit.

   *Task:* take a few steps. *(3 turns)*
2. **WAIT** (`wait`). **NEW (Greg, 2026-12-02: try it as he says it)**
   > **DIALUP:** good. you can stand still, too. WAIT lets a turn go by: the WAIT button (·) in your tray, or space. *(points at WAIT)*

   *Task:* WAIT a couple of turns. *(2 WAITs)*
3. **The sign** (`sign`). Sign: **RULE 1: READ THE RULES.** "welcome, NEW USER. tap things." *(It opens in a small box.)*
   > **DIALUP:** sometimes waiting's the best move there is.
   >
   > **DIALUP:** you can tap anything to see what it is: walls, doors, bots, signs.
   >
   > **DIALUP:** start with that sign on the wall (¶). SYSOP's rules. he loves it when people read the rules.

   *Task:* tap the sign (¶) to read it.
4. **The RE-UP** (`supply1`). (A RE-UP is in every corp. This one has just the FLARE; a corp's has +1 INT and +1 of
   each tool you carry.)
   > **DIALUP:** SYSOP leaves supplies lying around. that R is a RE-UP.
   >
   > **DIALUP:** stand on it and hit ACTIONS. ACTIONS does whatever can be done right where you are.

   *Task:* stand on the RE-UP (R), ACTIONS.
   > **DIALUP:** a FLARE. a TOOL is one use each. it sits in your tray, down at the bottom.
   >
   > **DIALUP:** hang on to it. you'll want it in the next room.

   *Task:* through the door (+) to the next room.
5. **The dark room** (`dark`, `cover`). Sign: **RULE 2: NO LURKING.** "lurkers will be seen. -SYSOP"
   **(REWRITTEN, Greg 2026-12-02: the FLARE first, then the cover, one thing a popup, lit up)**
   > **DIALUP:** dark in here. you can't see far in the dark. neither can they. the dark is on your side.
   >
   > **DIALUP:** but you don't walk a room blind. a FLARE lights the whole floor for a few turns, right through the walls.

   *Task:* use your FLARE: tap it in the tray.
   > **DIALUP:** there. now: things to hide behind.
   >
   > **DIALUP:** a desk (▄) is HALF COVER. stand right next to it and it hides you from whoever's on the other side.
   >
   > **DIALUP:** a plant (Y) is FULL COVER. step into it, and only something right beside you can see you.
   >
   > **DIALUP:** a pillar (▪) blocks everything. nothing sees through it.
   >
   > **DIALUP:** step into cover and the line up top tells you which kind.
6. **The CAM room** (`cam`). *(The FLARE shows it from the dark room.)*
   > **DIALUP:** and that's why you light a room. see that? a CAM (¢). the red is where it's looking. it sweeps back and forth.
   >
   > **DIALUP:** two turns in its cone and it gets a good look. that's a box on your ALERT meter, up top.
   >
   > **DIALUP:** fill all three and the ALARM trips. every bot on the floor comes for where you were, backup's on the clock, and the job pays less. **(NEW, Greg 2026-12-02: what a tripped alarm does)**
   >
   > **DIALUP:** in here, it just sends you back a room.
   >
   > **DIALUP:** your kit's passive, LOOP, buys you a turn: a CAM needs three looks, not two.
   >
   > **DIALUP:** keep to the desks. wait for it to swing away, then move.
   >
   > **DIALUP:** and once the FLARE's out: stand in a doorway, ACTIONS: PEEK. you lean out and look, without stepping out. **(MOVED here, Greg 2026-12-02: it's been on ACTIONS all along)**

   *Task:* get past the CAM: out the door at the top.
7. **The guard post** (`guard`). Sign: **RULE 3: RESPECT THE MODS.** "the mods are always watching."
   > **DIALUP:** a GUARD (G). guards stand at a post and look around.
   >
   > **DIALUP:** this one hasn't looked around since '99. on a real job they look around a lot more.
   >
   > **DIALUP:** get behind it, then ACTIONS: TAKE DOWN. or just step into it. it's out for a while, and your ALERT meter clears.
   >
   > **DIALUP:** from the front it's a fight: it still goes down, but it costs you INT. so, the back.

   *Task:* take the GUARD down from behind. Then: on down the hall to the next room.
8. **The SKILL BOOK** (`chips`).
   > **DIALUP:** a SKILL BOOK (S). he leaves them lying around.
   >
   > **DIALUP:** read one and you learn a PASSIVE: always on, for the rest of the run. you'll find these in the corps too.
   >
   > **DIALUP:** this one's got two. ECHO: the floor's shape, and patrols near you, through the walls. TAGGED: mark a bot and see it anywhere. either one helps downstairs.
   >
   > **DIALUP:** tap your kit's name, top left, any time. it lists your passives and your tools.

   *Task:* read the SKILL BOOK (S): pick a passive.
9. **The stairs** (`stairs`). Sign: **FILE AREAS: DOWNSTAIRS.** "mind the step."
   > **DIALUP:** files are downstairs. they always are.
   >
   > **DIALUP:** stairs (▼): stand on them, then ACTIONS: DOWN. you come back up the same way.

   *Task:* go down the stairs (▼).
10. **F2, the landing** (`hack`). Sign: **RULE 4: NO HACKING.** "terminals are for staff only."
    > **DIALUP:** rule five's my favorite. ...you'll notice there's no rule five on the wall.
    >
    > **DIALUP:** see that CAM? it's watching the way out. we could sneak past it. or we turn it off.
    >
    > **DIALUP:** a TERMINAL (T), over there. stand next to one, hit ACTIONS, and pick a command. *(its room lights up while he talks about it)*
    >
    > **DIALUP:** each one's good for one command, then it locks you out. pick CAMS OFF.
    >
    > **DIALUP:** get to it behind the shelves and the desks, where the CAM can't see you.

    *Task:* kill the CAM: the TERMINAL (T), CAMS OFF. Then: out the door on (+).
11. **The hall** (`darts`).
    > **DIALUP:** another RE-UP. DARTS this time.
    >
    > **DIALUP:** a DART puts the nearest patrol you can see to sleep. quiet. it does wake up again.

    *Task:* take the DARTS from the RE-UP (R). Then: on through the next door (+).
12. **The loop room** (`patrol`). Sign: **RULE 6: STAY ON TOPIC.** "off-topic users will be removed."
    > **DIALUP:** a PATROL (P). bots. they've been walking that loop since '99. they're tired. they're not blind.
    >
    > **DIALUP:** a patrol looks the way it walks: the orange. if it sees you, it chases. if it catches you, it costs you INT.
    >
    > **DIALUP:** ways past: wait for its back. take it down from behind, like the guard. or put it to sleep with a DART.
    >
    > **DIALUP:** or the vent (▫) in the corner: a duct under the floor. nothing sees you down there, but every step takes 2 turns. *(the duct comes up in a cubby beside the hall now, not in it)*
    >
    > **DIALUP:** and a new one: KNOCK. stand by a wall, or anything solid, and ACTIONS: KNOCK. the patrols near come to look. pull it off its loop, then go round. **(REWRITTEN, Greg 2026-12-02: KNOCK as a way past. The training holds it back till here. KNOCK works on anything solid now, not only walls)**
    >
    > **DIALUP:** see the £ in the corner? a LOOT CACHE. whatever's in it counts if you get out. worth a detour. **(NEW, Greg 2026-12-02)**

    *Task:* get past the PATROL to the door at the bottom.
13. **The CAPTCHA door** (`captcha`).
    > **DIALUP:** locked. a CAPTCHA DOOR (?). stand next to it, ACTIONS, and pick the right glyph. pick wrong and your ALERT goes up.
    >
    > **DIALUP:** he never could remember a password. somebody wrote it on a STICKY NOTE (n), back in the loop room. tap it to read it.

    *(If you tapped the note before you got here, the training remembers, and points you at the door.)*

    *Task:* open the CAPTCHA DOOR: the sticky note (n) has it.
14. **The vault** (`payload`). Sign: **RULE 7: NO LEECHING.** "upload before you download."
    > **DIALUP:** there. the file ($). on a real job, that's the PAYLOAD: what you came in for.
    >
    > **DIALUP:** the second you take it, an ALARM starts counting down, top right.
    >
    > **DIALUP:** on a real job, when it hits zero, SECURITY comes in. more every few turns, and smarter than these old drones. so don't stick around.

    ~~**DIALUP:** ...the rule he banned me for. upload before you download. we'll be uploading.~~ *Dropped here (Greg,
    2026-12-02: you don't upload in the demo). Maybe at THE BBS, where you do.*

    *Task:* take the file ($).
15. **Out** (`out`). **(REWRITTEN, Greg 2026-12-02: the trail gets an arrow, and "not today" comes with it)**
    > **DIALUP:** go. ...don't run. well. run a little.
    >
    > **DIALUP:** see the dots (•)? your trail: the way you came in. *(points at it)*
    >
    > **DIALUP:** on a real job, a good sneaker follows it back out their own door (⌂). that pays best. more if nobody saw you and nothing tripped.
    >
    > **DIALUP:** door too hot? go up. every corp has a ROOF. call the hover and hold out till it lands. it pays the same as the door.
    >
    > **DIALUP:** today, skip all that. take the FIRE EXIT (◘): out now, but loud. everybody hears it.

    *Task:* out the FIRE EXIT (◘). (Your door still ends it, if you went back up.)

    The bonuses are real (engine/snk_nodes.js): your door or the ROOF 8 REP, any other way 4; never seen +4, seen once
    or twice +2. The training has no ROOF; every corp's run does.

---

### NEW: DIALUP's questions, at the end (Greg, 2026-12-01) (in the game, v16.50)
*Point:* the why, once the player's seen how. What it's all for, the joke from the start again, and DIALUP's rant about
the old days (which also says breaching isn't going away).

*How it works:* **a menu you come back to.** So far a choice has been one pick and on you go. This one comes back
after each answer, so you can ask everything. The questions you've asked go dim. **[ ok. let's get this show on the
road. ]** is always there, and it ends it. *When:* you've gone out the exit, before the end screen.

> **DIALUP:** that's the demo. got questions? ask. it's a local call.

- **[ what are we doing all this for? ]**
  > **DIALUP:** the patch. we get it onto SYSOP's board, and it goes out to every copy of OFFICEVERSE. my back door works again.
  >
  > **DIALUP:** then you dial into a real corp with the same login, and you sneak in instead of breaching it.
- **[ if i die in OFFICEVERSE, do i die in real life? ]** *(if you asked it at the start:)*
  > **DIALUP:** ...we did this one.
  >
  > **DIALUP:** no. you get booted, and you breach it the old-fashioned way. and i make you a new account. again.

  *(if you didn't:)* his first answer, word for word.
- **[ i was having fun breaching corps the old way. ]**
  > **DIALUP:** the old way. listen to you. click click tap. loot boxes. exotic skins out of a slot machine.
  >
  > **DIALUP:** you know what i did for DOOMSDAY II? stood in line at midnight. in the rain. went home and sat in the download queue till sunrise. 2400 baud. the progress bar went backwards twice. i loved every minute of it.
  >
  > **DIALUP:** relax. you can still breach and tap all you want. but a runner who knows a little history, who can actually sneak? that's worth something.
- **[ ok. let's get this show on the road. ]** *(ends it)*
  > **DIALUP:** right. the job: my patch, onto SYSOP's board. next run, his board's on your map: a ▼ next to a corp in sector 1. tap it and SNEAK. i'll call when you're in.

  **NEW (Greg, 2026-12-02): played again later** (HOW TO PLAY > TRAINING, once the quest is past EPISODE 1), the job's
  done or under way, so he says how to find a sneak instead:
  > **DIALUP:** right. out on the NET, a ▼ next to a corp means it's got an OFFICEVERSE.
  >
  > **DIALUP:** tap the corp and pick SNEAK. i'll call when you're in.

---

### The end screen: **E P I S O D E   1** (REWRITTEN, Greg's note: no quest stuff in the training)
*Point:* the shareware nag, as a joke, and nothing about the quest.
> thanks for playing EPISODE 1.
> EPISODES 2-3: registered only.
> see you on the board.

*Was:* "register for the full game:" / "send 40cr to SYSOP, PO BOX 1994."

---

### Call: `dialupEp1Done` (DROPPED, Greg 2026-12-01)
What it said moved: where THE BBS is, to the last answer above; the job and its stakes, to DIALUP's call when you
walk into THE BBS (below). And it's a credstick now, nothing else: no disk, no envelope.

---

### QUEST card, step 3: REGISTER (REWRITTEN: the credstick)
> next run, THE BBS (▼) is next to a corp in sector 1. tap it and SNEAK. take the credstick (40cr, with DIALUP's patch on it) to the REGISTRATIONS tray on SYSOP's desk, F2. then get out. if SYSOP sees you, you're banned.

---

## Step 3: REGISTER (THE BBS)

*Point of the step:* the heist in reverse. Everything from the training, for real, with SYSOP walking his rounds.

**On the map:** a `▼` in the quest color by a sector 1 corp. Its card: **[ B R E A C H ]** **[ S N E A K ]**.

---

### The first line (KEPT)
> NEW USER. read the rules.

After a ban: "(you: NEW_USER2. the old one got banned.)" (KEPT)

### NEW: DIALUP's call as you walk in (Greg, 2026-12-01: was `dialupEp1Done`) (in the game, v16.50: a regular call, over THE LOADOUT)
*Point:* the job, the back door said plainly, and the exact stakes, right when they matter. One call window, in his
colors, as his training lines look; two if it won't fit.
> **DIALUP:** his board only takes uploads from registered users. so we register: 40cr on a credstick, and my patch rides along on it.
>
> **DIALUP:** the REGISTRATIONS tray, his desk, F2. dropping it trips nothing. but if HE sees you, it's a ban. if anything else does, he'll know it was me.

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
- The tray's card: **THE REGISTRATIONS TRAY**: "step on it: the credstick goes in."
- Dropping it: "envelope in the tray. now out." → **"credstick in the tray. now out."**

---

### The end screens (REWRITTEN: two lines)
| How it went | Head | Lines |
|---|---|---|
| Out unseen, credstick in | **R E G I S T E R E D** | SYSOP: "who left this." / REGISTERED TO: NEW_USER / DIALUP: "...good." |
| Out, but a CAM or a bot saw you | **P A I D** | SYSOP: "...DIALUP." / paid in full. still banned. / **DIALUP: "he plugged it in."** |
| Out, credstick still on you | **O U T** | out, credstick still on you. / DIALUP: "...you didn't drop it?" |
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
*Point:* the credstick's in, but he saw you, so he checks the stick: it fails anyway (and can't be cheesed).
> **DIALUP:** he saw you. he'll pull that stick apart now.
>
> **DIALUP:** ...it's fine. i'll write another. we go again next run.

---

### Call: `dialupKept`, out with the credstick (REWRITTEN: says where the tray is)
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

### Scene: `registered` (nobody saw you) (REWRITTEN 2026-12-02: DIALUP watches it with you)
*Point:* the payoff: SYSOP plugs in the stick for his money, never knowing who; every copy gets the patch. Greg: it was
art, then a line saying what the art was. Now DIALUP watches it with you on SYSOP's own CAM, you get a choice, and SYSOP
has a mom.

*title card:* **NEW USER** / **REGISTERED**

> **DIALUP:** you're out. nobody saw a thing. now we wait for him to find it.
>
> **DIALUP:** his office CAM's still on the board's feed. thirty years, he never locked it. pull up a chair.

*DIALUP's screen: CAM 03. SYSOP's office, two frames a second.* (the CAM frame from PAID IN FULL)

*the desk. the REGISTRATIONS tray, the credstick in it. a chair turns.*
> **SYSOP:** ...
>
> **YOU:** that's him? that's SYSOP?
>
> **DIALUP:** that's him. same chair since '94. ask me anything. we've got time.

*You pick one:*
- **"does he ever leave that room?"** DIALUP: "not since '97. his mom brings his dinner down at six." / "the stairs creak. that's why the CAM points at the door."
- **"he looks lonely."** DIALUP: "he runs a board nobody posts on. for thirty years. yeah." / "don't feel bad for him. he banned me over four files."
- **"can he see us?"** DIALUP: "it's a one-way feed." / "...probably. don't wave."

*he picks it up. a 40cr credstick, a note taped to it: "interest."*
> **SYSOP:** who left this.
>
> **DIALUP:** go on. plug it in. you know you want to.

*he plugs it in. 40CR RECEIVED. then, under it: SENDING UPDATE TO 2,048 HOSTS.*
> **SYSOP:** ...huh. big stick.
>
> **DIALUP:** that's my patch. every copy of OFFICEVERSE still plugged into a corp. two thousand and forty-eight doors.
>
> **SYSOP:** MOM. somebody registered.

*from upstairs, faint: "that's nice, honey. dinner's at six."*
> **DIALUP:** told you. *(only if you asked whether he ever leaves the room)*

*DIALUP's own screen now. the nag line flickers, and changes. REGISTERED TO: NEW_USER. under it, a line he hasn't seen
since 1999: DOOR OPEN.*
> **DIALUP:** ...good.

---

### Scene: `registeredSeen` (a CAM or a bot saw you) (REWRITTEN: the last beat)
*Point:* the other payoff: he works out it was DIALUP, but thinks he only paid. The stick's plugged in anyway.

*title card:* **NEW USER** / **PAID IN FULL**

*the same office, the same credstick. SYSOP pulls up the cam log, and watches a sock puppet leave by the front door.*
> **SYSOP:** NEW_USER. joined today. no posts.
>
> **SYSOP:** ...DIALUP.

*THE BOARD, a new post, from SYSOP:*
> **SYSOP:** paid in full. still banned.

**NEW:** *behind him, the credstick's still plugged in. its light blinks.*
> **DIALUP:** ...fair.

---

### Call: `dialupDone` (REWRITTEN: what you got)
*Point:* the rewards, so you know what's new and where: SNEAKERNET in your runs, the deck's jack, DIALUP LVL 2.
> **DIALUP:** it took. eighteen years, and my door's open again. every copy.
>
> **DIALUP:** you'll see a ▼ next to some corps now. that's my door. SNEAK in instead of breaching.
>
> **DIALUP:** your DECK has a SNEAKERNET jack now. go look. skills, bought with REP, and on in every sneak.
>
> **DIALUP:** own a few and you can build your own kit when you go in: CUSTOM. no more LITE. go earn some REP.
>
> **DIALUP:** and me? i'm faster. connects in 4s. don't tell anyone.

*Was:* "the client says REGISTERED now. thirty years." / "his OFFICEVERSE is still wired into half the corps out
there. i can dial into any of 'em now." / "and i'm faster. connects in 4s. don't tell anyone."

---

### QUEST card, step 4: REGISTERED (REWRITTEN)
> SYSOP plugged in the credstick. DIALUP's back door is open again: SNEAKERNET (▼) shows up next to corps in your runs, and DIALUP is LVL 2. EPISODE 1 is here to play again.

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
  USER sign-up screen, SYSOP's screen sending the update, DOOR OPEN on DIALUP's screen, the credstick plugged in.
- **The bug from your notes** (filed in BACKLOG): replaying a scene from QUESTS doesn't switch the music.
