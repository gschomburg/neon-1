# NeoN+1 quest dialog

Every quest's calls and scenes, as a script. **This file is generated:** the words live in `dist/data/quests.js`.
Edit them there, then run `node tools/data/quest_dialog.js` to rewrite this file.

## SYSTEM FAILURE

From POPS.

### Steps

1. **PROVE IT**: POPS is on your crew now. beat a sector boss and show him what you've got.
2. **THE DISC**: POPS wants an old DISC found. try MEDIX: its corp boss always has one. it can turn up anywhere loot drops, markets too.
   - Holding the item, **GET OUT WITH THE DISC**: you have the DISC. beat the sector boss, then CASH OUT at the UPLINK with it.
   - After losing the item: you lost the DISC. another copy is out there. try MEDIX again, or any loot node, market or the PIER.
3. **SAFEHOUSE**: you cashed out with the DISC. take it to POPS.
4. **DOG DAYS**: start a run with the seed POPS gave you, HAD3S, and beat d0g ten times: finish a corp he's in before he takes its last node. he counts anywhere you find him.
5. **TRACE ROUTE**: POPS got a hit on the serial on the DOGTAG. go see him.
6. **OMNI RAID**: b0y rides with you ([b]) till the sector's done. call him in on the OMNI boss and break it with him there.
7. **G0D MODE**: start a run with the seed H3AV3N and beat G0D. b0y goes with you.
8. **SYSTEM RESTORED**: you beat G0D. POPS has his boy back.

### Calls

**joined**

> **POPS:** you called. i came. that's how a crew works, kid.  
> **POPS:** i'm on yours now. no charge.  
> **POPS:** my own calls'll turn up in markets and loot.  
> **POPS:** clear a sector and we'll talk. something's off in the net lately. i want to know you can handle it.  

**sector**

> **POPS:** that's a sector. not bad, kid.  
> **POPS:** i've been watching the net. corps going quiet. something growing in the logs, like mold.  
> **POPS:** MEDIX runs hottest. break MEDIX if you see it.  
> **POPS:** and keep an eye out for any MEDIX tech. there might be some data we can scrape.  

**shop**

> **POPS:** kid. that DISC in the market. it's a MEDIX archive.  
> **POPS:** buy it. i'm good for it. mostly.  

**found**: You pick up the DISC for the first time.

> **POPS:** kid. that disc you just picked up.  
> **POPS:** i recognize that hash. don't lose it.  
> **POPS:** take it through the next checkpoint: beat the sector boss and CASH OUT at the UPLINK with it.  
> **POPS:** then bring it to me.  

**foundOld**: You pick up the DISC again (you had one before).

> **POPS:** the disc. you've got it again.  
> **POPS:** beat the sector boss, CASH OUT at the UPLINK with it.  

**foundAgain**: You pick up the DISC after dying with one.

> **POPS:** you lost it last time. there was another copy out there.  
> **POPS:** this time: sector boss, then CASH OUT with it.  

**foundDead**

> **POPS:** kid. that disc you found.  
> **POPS:** i recognize that hash. next time... don't die with it.  
> **POPS:** there's another copy out there.  

**uplink**: You reach the UPLINK with the DISC.

> **POPS:** you made the checkpoint with the disc.  
> **POPS:** CASH OUT here and bring it to me.  

**deliver**: The results, after cashing out with the DISC. Buttons: [ TAKE IT TO POPS ] / [ LATER ].

> **POPS:** you made it out with the disc.  
> **POPS:** come by the safehouse. let's see what's on it.  

**dogtag**

> **POPS:** that's ten.  
> **POPS:** he dropped something. an old tag, with a serial scratched into it.  
> **POPS:** CASH OUT with it. i'll run a trace.  

**leash**

> **POPS:** one more thing. you're going in with a LEASH.  
> **POPS:** when d0g shows up in a corp, use it. he moves at half speed for the rest of that corp.  
> **POPS:** there's more gear like it down there. pick it up.  

**tagUplink**

> **POPS:** you've got his tag.  
> **POPS:** CASH OUT here and bring it to me.  

**traced**

> **POPS:** you got it out. good.  
> **POPS:** i ran the serial. i got a hit.  
> **POPS:** come by. now.  

**raid**

> **B0Y:** it's me. b0y.  
> **B0Y:** OMNI was the first corp it took. from there it was only a matter of time before it spread through the rest.  
> **B0Y:** i'm riding with you till we get there: tap [b] in a corp and i'm in.  

**mazeIntro**

> **POPS:** G0D's maze. i've been in here before. in my head.  
> **POPS:** every layer, one node is the way on. the rest go nowhere.  
> **POPS:** the way is the codex order: prompt, diamond, the cross, storage unit, uplink, the watcher.  
> **POPS:** six right and we're out. go wrong and it lets us wander, then throws us back to the start. lost? tap [b].  

**raidHint**

> **B0Y:** that's me, down there. in a corp, tap [b] and i'm in. once a corp.  

**helloCall**

> **POPS:** it's b0y. you busy?  
> **POPS:** i'm out on the pier with POPS. he's teaching me to fish. it's going about how you'd think.  
> **POPS:** something's come up. about G0D. come down when you can.  

**helloEye**

> **POPS:** that's enough of him. you've got his eye now: it's in your deck's chips.  
> **POPS:** bring it down to the pier. we want a look.  

**helloLimbo**

> **POPS:** you're in. this is LIMBO.  
> **POPS:** THE ROADMAP shows when the sector opens. follow it: every step on it gives a letter. off it, nothing.  
> **POPS:** nine of each. then get out. it goes down forever. you don't.  

**helloBlind**

> **POPS:** you're in LIMBO, but you're blind.  
> **POPS:** slot G0D'S EYE in your deck's BOSS socket. without it there's no road, and no letters.  

**helloLetters**

> **POPS:** that's nine of each. twenty-seven.  
> **POPS:** get somewhere quiet. we need to talk.  

**helloBound**

> **POPS:** you did it. HIRAM's down, and the NPU took.  
> **POPS:** come down to the pier when you're out.  

### Scenes

#### G0D IS DOWN: H3AV3N (`h3av3n`)

*G0D comes apart the way a corp does when you breach it: all at once, then nothing. its code breaks into a million pieces and scatters across the net, too small to think.*

*the mold goes with it. sector by sector the corps come back on, in their own colors, like nothing ever happened.*

*the next morning, on POPS's roof. two mugs of burnt coffee. the sun coming up over a net with nobody watching it.*

**B0Y:** doc.

**POPS:** kid.

*neither of them says much. they don't need to.*

Your roof, a choice:

1. **YOU:** so what now?
   - **B0Y:** now i sleep for a week.
   - **POPS:** and eat something.
2. **YOU:** was it worth it?
   - **POPS:** look who's sitting next to me.
3. **YOU:** ...
   - *POPS slides his mug over. it's terrible. it's perfect.*

**B0Y:** here. i pulled this out of MEDIX on my way out of sub-basement three. the autotechs brought me back with it more times than i can count.

**B0Y:** a 1UP. it's a chip now: slot it in your deck, in CRASH. go down with it and it brings you back to the start of the corp, the way you went in. it charges up again every sector.

**POPS:** and now that the mold's gone, the seeds hold still. type one in and the net comes up the same, every time. send one to a friend. see who gets deeper.

**POPS:** i've kept a log of every run you've made. your best ones are in there. run them again. see how deep you get.

**B0Y:** come on, doc. let's go crack a corp.

**POPS:** one. then breakfast.

*G0D's mark is still burned into a few old terminals, an eye that doesn't see anything anymore. it's yours now. wear it.*

*and you? you've got a seed to type in.*

#### SYSTEM FAILURE: step 3: SAFEHOUSE (`disc`)

*POPS's safehouse is a back room behind a laundromat that closed years ago. the sign still flickers OPEN.*

*inside it smells like solder and burnt coffee. three monitors, two of them dead. a faded futon. cables everywhere, taped down where people trip.*

**POPS:** you brought it. let's see it.

*you hand him the DISC. his hands shake, just a little. you've never seen them do that.*

*the DISC goes in. an old drive coughs, then spins up.*

**POPS:** ...this was my boy's. he carried it everywhere.

**POPS:** he went into the net years back. never came out.

*he doesn't look at you while he says it. he's looking at the label.*

Your son, a choice:

1. **YOU:** what was he like?
   - **POPS:** fast. never listened. smarter than me, and he knew it.
   - **POPS:** he called me doc. nobody else ever did.
2. **YOU:** i'm sorry.
   - **POPS:** don't be sorry. be useful.
3. **YOU:** why didn't you go in after him?
   - **POPS:** i did. till i couldn't. the net doesn't give back what it takes.
   - **POPS:** ...till now, maybe.

**POPS:** it's encrypted. but there's a trail on it: an old terminal, somewhere deep.

**POPS:** and one name all over the logs. d0g.

*his jaw sets. the shake is gone.*

**POPS:** if d0g did something to my boy, i want him to feel it.

**POPS:** his trail runs down deep. somewhere the logs call HAD3S.

**POPS:** here. that's a seed: HAD3S. start a run with it and go hunting.

**POPS:** go find him. make him pay for it.

(after son 2) **POPS:** that's useful.

#### SYSTEM FAILURE: step 5: TRACE ROUTE (`prodigal`)

*POPS runs the serial off the DOGTAG. the trace bounces through three relays, then dives.*

**POPS:** every time you beat d0g, i was able to inject some sniffer packets. now i can see where it comes from.

**POPS:** it doesn't end in a corp. it ends under one. MEDIX. sub-basement three.

*MEDIX, after hours. the lights are out. POPS goes first.*

**POPS:** i worked here, a long time ago. i patched people up.

*one floor down. mold on the walls. the air is warm.*

*sub-basement three. the racks are still running down here, in the dark.*

*d0g is there, on a slab between the racks. cables run out of his arms and into the wall. thin. barely breathing.*

**POPS:** kid. kid, it's me.

*nothing. POPS checks his pulse, his eyes, the cables. his hands remember what to do, even if he doesn't.*

**POPS:** he's breathing. but there's nobody home. it took all of him.

Your slab, a choice:

1. **YOU:** what do we do?
   - **POPS:** we don't leave him here. that's the first thing. the rest we figure out.
2. **YOU:** is it still in him?
   - **POPS:** something is. feel the cables. they're warm.
3. **YOU:** ...
   - *you put a hand on POPS's shoulder. he lets it stay there.*

**POPS:** ...not all of him. the DISC. it was never a trail. it's him. a backup. he got it out before it took the rest.

**POPS:** i'll keep him breathing. i need you to run the restore protocols.

[ DISC >> b0y: the upload bar. A tap starts it; the mold pushes it back twice. ]

*you insert the DISC and begin the restore routines. the limp body seizes. something pushes back.*

**d0g:** no. this one is mine. you can't have hi-

**POPS:** kid. look at me.

*the eyes in the hood flicker. something in there is fighting something else.*

**d0g:** ...doc?

*nobody has called POPS that in years. only one person ever did.*

**d0g:** i found something under the corps. it was... waking up. at first i thought it was a rogue ai, some program that slipped its sandbox. by the time i saw how big it was, it was too late.

**d0g:** it isn't an ai or a corp. i'm not even sure it's digital. it's under all of them. every corp you've ever cracked, it was in there, watching you do it.

**d0g:** MEDIX grew it. right here. living racks for the server rooms. it was never supposed to think.

**d0g:** and it isn't staying in the net. look at the walls. this mold is what it leaves behind.

**d0g:** it doesn't want money. it wants the whole net quiet.

**d0g:** one mind. nothing moving that it didn't move.

**d0g:** it walked through my ICE like it wasn't there. it made me its dog. i built it a gate down here. CERBERUS. so nothing gets in. so nothing gets out.

**d0g:** while it paved me over, i dumped its garbage buffers onto that DISC. a copy of me, hidden where somebody would find it.

*POPS doesn't say anything. he just holds on to him.*

Your name, a choice:

1. **YOU:** d0g?
   - **B0Y:** don't call me that. that was its name for me.
   - **B0Y:** it's b0y.
2. **YOU:** who are you?
   - **B0Y:** not d0g. that was its name for me.
   - **B0Y:** it's b0y. doc's boy.
3. **YOU:** welcome back.
   - **B0Y:** ...yeah. it's loud out here.
   - **B0Y:** and it's b0y. not d0g. that was its name for me.

**B0Y:** it's still out there, and it knows your face now. here's my number. when you're ready, we go get it.

#### SYSTEM FAILURE: HEAVEN'S GATE (`gate`)

*OMNI's core comes apart. b0y is already in it, faster than you've ever seen anybody move.*

**B0Y:** it was here. for years. the corps were just its body.

**B0Y:** it moved. somewhere the corps can't touch. it calls it heaven.

Your gate, a menu you come back to (ask any; the one marked "ends it" goes on):

1. **YOU:** what is it, really?
   - **B0Y:** i was inside it for years and i still don't know.
   - **B0Y:** it never talked to me. it just wanted things, and i did them.
2. **YOU:** is any of it still in you?
   - **B0Y:** ...some. when it gets quiet i can hear it, like a fridge in another room.
   - **B0Y:** that's how i'll find it.
3. **YOU:** how's POPS?
   - **B0Y:** he made me eat soup. he watches me sleep. he thinks i don't notice.
   - **B0Y:** he's good. we're good.
4. **YOU:** so where is heaven? (ends it)

*on the screen: a gate, up past the clouds. mold all over it.*

**B0Y:** the way in is a seed. H3AV3N.

**B0Y:** i'll be with you the whole way. i know its tricks. i built some of them.

(after gate 2) **B0Y:** and if it calls me up there, don't let me answer.

## PAPERWORK

From ROOT.

### Steps

1. **A WORKBENCH**: something lives in your deck's SHELL sockets. its paperwork is a mess. get a WORKBENCH: it's a post on THE BOARD's REP tab.
2. **THE FINE PRINT**: shred things at a safehouse WORKBENCH. some of what comes out is lowercase: r, o, o, t. corrupted software always gives one.
3. **SIGN HERE**: you have the letters. spell r o o t at a WORKBENCH. (a * fills in for one.)
4. **MOVED IN**: ROOT is on your crew. THE SHELL is open: press ` (or tap [ SHELL ] in the pause menu).

### Calls

**rootPops**: The last line of POPS's deck call at USER, while ROOT isn't on your crew.

> **POPS:** and something's squatting in your shell sockets. not mine.  

**rootFine**: A SHELL socket's card before ROOT moves in (a ticker).

> **A SHELL SOCKET:** §1.1: this socket is leased. the lessee is unclear.  
> **A SHELL SOCKET:** §4.2: the paperwork is pending. do not touch the paperwork.  
> **A SHELL SOCKET:** §7: tenant requests lowercase only.  
> **A SHELL SOCKET:** §9.9: by reading this you agree to all of it.  

**rootFirst**: The first lowercase letter you shred: its QUEST card, with the letter in it.

> **QUEST CARD:** a component came out lowercase. it hums.  

**rootClosed**: You close PH1SH's spam ad (the first time).

> **POPS:** good instincts, kid.  
> **POPS:** that was PH1SH. he's a rival. never click links in ads.  

**rootBit**: You take PH1SH's bait (the first time).

> **POPS:** don't click links in ads, kid.  
> **POPS:** that was PH1SH. he took your letter and your credits. shred some more: it comes back.  

**rootBitAgain**: You take PH1SH's bait again.

> **POPS:** again? really?  

**rootAll**: You have all four letters.

> **POPS:** r o o t. all of it.  
> **POPS:** spell it at the bench and see who answers.  

**rootJoined**: ROOT joins, after the PAPERWORK scene.

> **ROOT:** root@deck:~# whoami  
> **ROOT:** ROOT. i live here now. it was always going to go this way.  
> **ROOT:** here. a chip. slot it in a SHELL socket and THE SHELL learns man: what a corp is, mid-layer.  

**rootShellHi**: THE SHELL, the first time you open it after ROOT joins.

> **THE SHELL:** ROOT: oh. you found the door.  
> **THE SHELL:** ROOT: help lists what you know. you know very little.  

**rootPending**: THE SHELL, before ROOT joins.

> **THE SHELL:** paperwork pending.  

### Scenes

#### PAPERWORK: step 3: SIGN HERE (`paperwork`)

*the bench takes the letters. then it stops. the screen fills with fine print, faster than you can read it.*

**ROOT:** finally. i have been living in your cache for six runs.

**ROOT:** section 4.2: the tenant gets the shell. the shell was always the tenant's. you signed. technically.

**ROOT:** that PH1SH has been trying to evict me for weeks. he's not a pest control company. he's a pest.

*something on the bench clicks into place. a prompt blinks: root@neon:~$*

**ROOT:** i'm on your crew now. you're welcome. press ` and we'll talk.

### PH1SH's spam ads

- from **DECK SECURITY**: **WARNING: STOWAWAY** your deck has an unregistered tenant. [ REMOVE NOW ] / [ close ]
- from **PRIZE CENTER**: **YOU WON!!!** a FREE exotic mod. just verify this letter: [ CLAIM ] / [ close ]
- from **ACCOUNT TEAM**: **VERIFY YOUR ACCOUNT** odd activity on your bench. confirm this one: [ LOG IN ] / [ close ]
- from **h0t_s1ngl3s**: **HOT SINGLES** in your sector want to meet this letter. [ CHAT ] / [ close ]

## NEW USER

From DIALUP.

### Steps

1. **THE NUMBER**: DIALUP needs SYSOP's old number. it's on an old ad for OFFICEVERSE. watch the ads on the map: when it comes up, tap the phone number.
2. **EPISODE 1**: you're NEW_USER now: a fake account, so SYSOP won't know it's DIALUP. play the free demo, EPISODE 1, and learn how sneaking works. THE BOARD > QUESTS: [ DIAL IN ], any time you're not in a corp.
3. **REGISTER**: next run, THE BBS (▼) is next to a corp in sector 1. tap it and SNEAK. take the credstick (40cr, with DIALUP's patch on it) to the REGISTRATIONS tray on SYSOP's desk, F2. then get out. if SYSOP sees you, you're banned.
4. **REGISTERED**: SYSOP plugged in the credstick. DIALUP's back door is open again: SNEAKERNET (▼) shows up next to corps in your runs, and DIALUP is LVL 2. EPISODE 1 is here to play again.

### Calls

**dialupOwe**: The end of your 3rd run with DIALUP on your crew: the quest starts.

> **DIALUP:** ...hold the line. you got a minute?  
> **DIALUP:** 1994. SYSOP wrote a program called OFFICEVERSE 94. i wrote the part that dials in.  
> **DIALUP:** and a back door, for me. every corp bought a copy. every copy has my door.  
> **DIALUP:** then Y2K. my door checks the year with two digits. '00 comes before '94. it's been locked since new year's, 2000.  
> **DIALUP:** the fix goes on his board. it updates every copy. but he can't know it's from me.  
> **DIALUP:** first, his number. it was on an old ad, and they still run. watch the ads on the map. i'll be watching too.  

**dialupAd**: The OFFICEVERSE ONLINE ad comes up on the map: DIALUP pops in over it.

> **DIALUP:** there. that's the one. tap the number.  

**dialupNumber**: You tap the number in the ad. Then the scene, dialtone, then the QUEST card.

> **DIALUP:** that's it. that's his board.  
> **DIALUP:** ...it's still up. of course it's still up.  
> **DIALUP:** let's call it.  

**dialupBbs**: You SNEAK into THE BBS (over THE LOADOUT).

> **DIALUP:** his board only takes uploads from registered users. so we register: 40cr on a credstick, and my patch rides along on it.  
> **DIALUP:** the REGISTRATIONS tray, his desk, F2. dropping it trips nothing. but if HE sees you, it's a ban. if anything else does, he'll know it was me.  

**dialupBanned**: Banned at THE BBS (by a bot, or by SYSOP before the drop). You play the corp, +1 ICE a layer.

> **DIALUP:** ...banned. yeah. he's quick with that.  
> **DIALUP:** play the corp the old way. they're awake now: more ICE.  
> **DIALUP:** i'll make you a new account. THE BBS will be back next run.  

**dialupBannedSysop**: Banned at THE BBS by SYSOP, after the envelope went in.

> **DIALUP:** he saw you. he'll pull that stick apart now.  
> **DIALUP:** ...it's fine. i'll write another. we go again next run.  

**dialupKept**: Out of THE BBS by your door, the credstick still on you.

> **DIALUP:** ...you didn't drop it?  
> **DIALUP:** the tray's on his desk. downstairs. play the corp the old way, and we go again next run.  

**dialupPaid**: Registered: after the corp's reward screen. Buttons: [ SEE IT ] (the scene) / [ LATER ].

> **DIALUP:** ...you did it.  
> **DIALUP:** come see.  

**dialupDone**: After the registered scene.

> **DIALUP:** it took. eighteen years, and my door's open again. every copy.  
> **DIALUP:** you'll see a ▼ next to some corps now. that's my door. SNEAK in instead of breaching.  
> **DIALUP:** your DECK has a SNEAKERNET jack now. go look. skills, bought with REP, and on in every sneak.  
> **DIALUP:** own a few and you can build your own kit when you go in: CUSTOM. no more LITE. go earn some REP.  
> **DIALUP:** and me? i'm faster. connects in 4s. don't tell anyone.  

### Scenes

#### NEW USER: DIALING IN (`dialtone`)

**DIALUP:** SYSOP's board is not a menu. it's a place. OFFICEVERSE. we're going in.

*a phone off the hook. a dial tone. ten beeps. a ring. two. three.*

*then the screech: eeeeee-kshhhhh. a bar crawls across the screen. 300... 1200... 2400.*

*the screen paints in, a line at a time. OFFICEVERSE 94. UNREGISTERED. day 8,812 of 30.*

**DIALUP:** day eight thousand. he never put a hard stop in it. soft touch.

**DIALUP:** ...don't tell him i said that.

**YOU:** what are we doing here?

**DIALUP:** OFFICEVERSE. the suits thought their people would love it. walk around the office from your couch. never clock out.

**DIALUP:** nobody wanted to. it flopped everywhere. except SQUALOR. the stream lords moved in and never left.

Your reply, a choice:

1. **YOU:** oh yeah. my dad told me about this.
   - **DIALUP:** ...your dad.
   - **DIALUP:** great. i'm a dad story now.
2. **YOU:** my old account still sends me birthday messages.
   - **DIALUP:** you had an account? huh. look at you.
   - **DIALUP:** don't use it. it's got your real name on it.
3. **YOU:** ok.
   - **DIALUP:** ...that's what i like about you.

**DIALUP:** and most of the corps never took it off their nets. it's still in there, my back door with it.

**DIALUP:** get my door working again, and we sneak into their nets instead of breaching.

*a prompt blinks: LOGIN, or NEW USER?*

**DIALUP:** i can't log in as me. he banned me in '96. leeching. i'd be out before the screen's done drawing.

**DIALUP:** so you sign up. a new user, on a trial account. a sock puppet's enough to get us in.

*NEW USER. the form fills in, a key at a time.
HANDLE: NEW_USER
PASSWORD: ********
ACCOUNT CREATED.*

**DIALUP:** there. NEW_USER. that's you in there.

**DIALUP:** if they catch you, they ban the account. not you. never you.

**DIALUP:** ok. we're in. new users start in the free demo: EPISODE 1.

(after reply 1) **DIALUP:** it'll teach you how to get around in there. your dad never made it past the lobby.

(after reply 2) **DIALUP:** you remember how to get around in there? doesn't matter. new account, new user: you play the demo anyway.

(after reply 3) **DIALUP:** it'll teach you how to get around in there.

**DIALUP:** finish your run first. then dial in from THE BOARD, under QUESTS. i'll be there. holding the line.

#### NEW USER: REGISTERED (`registered`)

**DIALUP:** you're out. nobody saw a thing. now we wait for him to find it.

**DIALUP:** his office CAM's still on the board's feed. thirty years, he never locked it. pull up a chair.

*DIALUP's screen: CAM 03. SYSOP's office, two frames a second.*

*the desk. the REGISTRATIONS tray, the credstick in it. a chair turns.*

**SYSOP:** ...

**YOU:** that's him? that's SYSOP?

**DIALUP:** that's him. same chair since '94. ask me anything. we've got time.

Your spy, a choice:

1. **YOU:** does he ever leave that room?
   - **DIALUP:** not since '97. his mom brings his dinner down at six.
   - **DIALUP:** the stairs creak. that's why the CAM points at the door.
2. **YOU:** he looks lonely.
   - **DIALUP:** he runs a board nobody posts on. for thirty years. yeah.
   - **DIALUP:** don't feel bad for him. he banned me over four files.
3. **YOU:** can he see us?
   - **DIALUP:** it's a one-way feed.
   - **DIALUP:** ...probably. don't wave.

*he picks it up. a 40cr credstick, a note taped to it: "interest."*

**SYSOP:** who left this.

**DIALUP:** go on. plug it in. you know you want to.

*he plugs it in. 40CR RECEIVED. then, under it: SENDING UPDATE TO 2,048 HOSTS.*

**SYSOP:** ...huh. big stick.

**DIALUP:** that's my patch. every copy of OFFICEVERSE still plugged into a corp. two thousand and forty-eight doors.

**SYSOP:** MOM. somebody registered.

*from upstairs, faint: "that's nice, honey. dinner's at six."*

(after spy 1) **DIALUP:** told you.

*DIALUP's own screen now. the nag line flickers, and changes. REGISTERED TO: NEW_USER. under it, a line he hasn't seen since 1999: DOOR OPEN.*

**DIALUP:** ...good.

#### NEW USER: PAID IN FULL (`registeredSeen`)

*the same office, the same credstick. SYSOP pulls up the cam log, and watches a sock puppet leave by the front door.*

**SYSOP:** NEW_USER. joined today. no posts.

**SYSOP:** ...DIALUP.

*THE BOARD, a new post, from SYSOP:*

**SYSOP:** paid in full. still banned.

*behind him, the credstick's still plugged in. its light blinks.*

**DIALUP:** ...fair.

## HELLO WORLD

From b0y.

### Steps

1. **THE PIER**: b0y called. he's out on the pier with POPS. something about G0D. go see.
2. **G0D'S EYE**: beat G0D in the heaven sim, H3AV3N, till you've worked out his tech. then his eye is yours: a BOSS chip.
3. **WHAT HE SAW WITH**: you have G0D'S EYE. b0y and POPS want a look at it. go to the pier.
4. **LIMBO**: slot G0D'S EYE in your deck's BOSS socket and start a run with the seed LIMBO. follow THE ROADMAP: every step on it gives a DIVINE letter. 9 G, 9 0 and 9 D.
5. **TWENTY-SEVEN**: you have 27 DIVINE letters. b0y has a plan for them.
6. **TH3 W4LL**: start a run with the seed TH3W4LL. ASHLAR has a KILN on the wall. fire your 27 letters into a chip.
7. **THE NPU**: the NPU is out of THE KILN, but it won't bind. b0y has an idea why.
8. **ASHLAR**: start TH3W4LL again if you're out. ASHLAR's node is past THE KILN: break their door, stop the reaping, beat HIRAM. the fights don't spend your letters.
9. **BOUND**: HIRAM's down and the NPU is bound. b0y and POPS are at the pier.
10. **HELLO WORLD**: G0D.exe is yours: slot the NPU in your deck's G0D socket (tap it again to tune it). 500 clicks a charge. TH3K1LN charges it: 27 more letters. spell G 0 D at a WORKBENCH for G0D.exe gear.

### Calls

### Scenes

#### HELLO WORLD: THE PIER (`hello1`)

```
     o            o     
    /|\__,       /|\    
 ~~~/ \~~~~\~~~~~/ \~~~ 
 =|=====|=====|=====|=  
  ~   ~    ~    ~   ~   
```

*the pier, out at the edge of the net where nothing runs. POPS has a line in the water. b0y is sitting on a cooler.*

**POPS:** kid. pull up a bucket. they're not biting.

**B0Y:** remember G0D coming apart? a million pieces, all over the net. too small to think.

**B0Y:** somebody's picking them up.

Your who, a menu you come back to (ask any; the one marked "ends it" goes on):

1. **YOU:** who'd want pieces of G0D?
   - **B0Y:** a cult. ASHLAR. they think he was a god. the real kind.
   - **POPS:** they're masons, kid. they wear aprons. to a server farm.
2. **YOU:** what pieces?
   - **B0Y:** letters. G, 0, D. DIVINE ones: they're red, if you can see them.
   - **B0Y:** you can't. not yet.
3. **YOU:** how do you know all this?
   - **B0Y:** some of him is still in me. when it's quiet i can hear the pieces calling to each other.
   - **POPS:** he reads their forums.
4. **YOU:** so what do we do? (ends it)

**B0Y:** they're using tech they pulled out of heaven. a vacuum, and an eye. G0D's own eye.

**B0Y:** the heaven seed is still a sim of him. go back up. beat him till you've got the hang of his tech, then take the eye off him.

**POPS:** a few more times ought to do it. he never was one for learning.

*a bobber goes under. POPS doesn't notice.*

#### HELLO WORLD: G0D'S EYE (`hello2`)

```
    .-""""""""-.    
   /  .----.    \   
  | ( (@@) ) EYE |  
   \  '----'    /   
    '-........-'    
```

*the eye sits on the cooler lid between them. a BOSS chip, still warm. it looks at whoever is closest.*

**B0Y:** it doesn't see corps. it sees what they leave behind. code they shed and never deleted.

**B0Y:** slot it in your deck, BOSS socket. then you'll see the letters too.

**POPS:** and it's tracing something. a path.

Your eye, a menu you come back to (ask any; the one marked "ends it" goes on):

1. **YOU:** where are the letters?
   - **B0Y:** LIMBO. where orphaned code goes. not deleted, just left. a soup of old corps.
   - **B0Y:** the seed's LIMBO. the eye gets you a road through it.
2. **YOU:** what's in LIMBO?
   - **B0Y:** chimeras. corps stitched together out of old corps. every layer plays like a different one.
   - **POPS:** don't trust anything in there to stay what it is.
3. **YOU:** what's the path?
   - **B0Y:** the cult's. THE ROADMAP. they walked LIMBO picking up letters, the same way every time.
   - **B0Y:** step where they stepped and the letters come up. stray and you get nothing.
4. **YOU:** how many do i need? (ends it)

**B0Y:** nine of each. G, 0, D. twenty-seven. that's what a chip takes.

**POPS:** you can't use them yet. they'll sit on your WORKBENCH looking pretty.

**B0Y:** LIMBO goes down forever. you don't. get the letters, then get out.

#### HELLO WORLD: TWENTY-SEVEN (`hello3`)

*your line rings. surf in the background, and a reel clicking.*

**B0Y:** twenty-seven. that's a chip's worth.

**B0Y:** you can't just stack them up. they have to be fired, in a KILN.

**B0Y:** ASHLAR has one. they set up a node right on the wall between LIMBO and the rest of the net. the seed's TH3 W4LL.

Your wall, a choice:

1. **YOU:** a wall?
   - **B0Y:** nobody built it on purpose. it's where the dead code piles up against the live.
2. **YOU:** can i just walk in?
   - **B0Y:** the KILN isn't locked. they don't think anybody else can use it.
3. **YOU:** is POPS there?
   - **B0Y:** he's... busy.
   - *a reel screams somewhere behind him. POPS swears.*

**B0Y:** they're doing something else in there. they've got a hardline straight into LIMBO, and i can't make out what's on it.

**B0Y:** fire the chip first. then go and look.

*behind him, someone says "net." the line goes dead.*

#### HELLO WORLD: THE NPU (`hello4`)

```
   .-------------.   
  =|   N  P  U   |=  
  =|  .:::::::.  |=  
  =|  :::::::::  |=  
   '-------------'   
```

*THE KILN cools. what's left in the clay is a chip. a neural processing unit: the thing an AI runs on.*

**B0Y:** that's it. an NPU. G0D's letters, fired.

**B0Y:** it won't bind, though. it works, a little. it watches what you type, and it learns.

**B0Y:** something in there is binding one already. it's crowding yours out.

**YOU:** the cult?

**B0Y:** that hardline into LIMBO. there's a vacuum on it. they're sucking the chimeras straight out.

**B0Y:** harvesting corps, and feeding them to their own G0D. that can't be good.

**B0Y:** their node's past THE KILN. stop them and yours binds. the fights won't cost your letters.

#### HELLO WORLD: BOUND (`hello5`)

```
     o            o     
    /|\__,       /|\    
 ~~~/ \~~~~\~~~~~/ \~~~ 
 =|=====|=====|=====|=  
  ~   ~    ~    ~   ~   
```

*the pier again. evening now. POPS has three fish in the bucket. b0y has none.*

**B0Y:** HIRAM's quiet. their vacuum's off. and your NPU took.

**B0Y:** it's G0D.exe now. it plays for you: it watches what you do, and it does it faster.

**POPS:** on a short leash. five hundred clicks, then it's a paperweight.

**B0Y:** THE KILN charges it. twenty-seven more letters. here, the seed: TH3 K1LN. just the kiln, no cult.

Your end, a menu you come back to (ask any; the one marked "ends it" goes on):

1. **YOU:** can i tune it?
   - **B0Y:** tap the G0D socket on your deck. how fast it goes, whether it fishes, whether it takes on corps it doesn't know.
2. **YOU:** can i make more?
   - **B0Y:** a G, a 0 and a D at a WORKBENCH. spell it. one G0D.exe each.
   - **B0Y:** there's one in your LOCKER already. on the house.
3. **YOU:** what about ASHLAR?
   - **POPS:** they'll be back. cults always are.
   - **B0Y:** their node's still on the wall, if you want another go at HIRAM.
4. **YOU:** that's it? (ends it)

*POPS's line goes tight. he reels in something that glows a deep, wrong red.*

**POPS:** ...huh.

**B0Y:** doc. that's not a fish.
