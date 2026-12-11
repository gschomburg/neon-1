# NeoN+1 quests

The quest design doc (started 2026-10-28). The open list is still `docs/BACKLOG.md` item 2; the details live here.
Where quests sit in the progression: `docs/PROGRESSION.md`.

**Crew quests** (a quest per crew member, ideas, 2026-11-04): `docs/CREW_QUESTS.md`.

**Code names (2026-11-05):** the G0D fight lives in `dist/engine/g0dfight.js` (it was `g0dproto.js`; `G0DP` / `g0dp*` / `st.g0dp` / mode `'g0dp'` are now `G0DF` / `g0df*` / `st.g0df` / `'g0df'`). Older notes below use the old names.

## The main quest: SYSTEM FAILURE (POPS's son, d0g, G0D)

**Renamed (Greg, 2026-11-06):** it was WHAT IS ALL THIS FOR?. The quest runs on past b0y to G0D and the end of the game, so
it wanted a bigger name. The last step is SYSTEM RESTORED (was WHAT IT WAS ALL FOR).

**Its words (calls, scenes, step names) are in `dist/data/quests.js`:** read and edit them there. As a script to read: `docs/QUEST_DIALOG.md`
(generated: `node tools/data/quest_dialog.js` after editing).

**Step names** (the step names are Claude's, to change): 1 PROVE IT, 2 THE DISC (GET OUT WITH THE
DISC while you hold it), 3 SAFEHOUSE, 4 DOG DAYS, 5 TRACE ROUTE (the PRODIGAL scene), 6 OMNI RAID, 7 G0D MODE,
8 SYSTEM RESTORED.
**Decided (Greg, 2026-11-06):** POPS joining your crew opens the quest on PROVE IT (clear a sector). Then THE DISC:
MEDIX is a hint (marked on the map, its corp boss always has one), but the DISC drops anywhere, markets too (POPS calls
when one's for sale).

In short: a quest item -> POPS -> beat d0g 10 times -> d0g is POPS's son, joins you -> raid OMNI with d0g -> he finds
G0D in heaven -> the H3AV3N seed -> beat G0D.

The user's dump, 2026-10-28, put in order. More is coming.

### When it can start
- Only after you've gotten past the first sector (at least once, ever), and maybe only once POPS is on your crew.
- **Meat notes 2026-11-05:** the first time you CALL POPS in, he joins your crew for free (a call:
  "you called. i came."). The DISC can drop once he's crew and you've cleared a sector. **MEDIX's boss always drops
  it** while you're looking (the story: b0y was in MEDIX's sub-basement).

### Step 1: the quest item drops (the DISC: see "The story") (steps 1-4: engine/quests.js)
- Once it's unlocked, the quest item can start dropping anywhere loot drops: markets, fishing, loot nodes.
- It has a special look: the REP color (the quest color), maybe tagged QUEST instead of gear, or maybe just legendary.
- It's gear: it goes in your gear slots.
- Only one at a time.

### Step 2: POPS calls
- When it's in your slots, POPS sends a message: take it through the next checkpoint and cash out with it. So you beat
  the sector boss, then cash out at the UPLINK with the item.
- The message is a **call**: POPS's little face in the corner, something like the training's
  popups, in the quest color.

### Step 3: the UPLINK
- At the UPLINK with the item, POPS comes up again: cash out and bring it to him.
- When you cash out: another POPS dialog, with a button to take the item to him. Other actions need to be blocked here,
  or the quest needs a stored step you can come back into.

### Step 4: the cutscene (the item)
- You give POPS the item. It's an old lost treasure of his son's; he thinks his son got lost somewhere in the net, or
  died. He thinks d0g did it. He tells you to get revenge on d0g: **defeat him 10 times.** (Already beaten him 10
  times? Then maybe one more time.)

### Step 5: the d0g seed
- ~~Maybe POPS has to be LVL 2 before he gives you the seed.~~ **Dropped** (the user, 2026-11-04: leveling him is hard enough already): POPS gives you HADES at the end of the DISC scene, at any level.
- POPS gives you a seed. Entering it does not make the run practice; maybe it's a **quest mode** run.
- The seed is a special version of rivals where d0g is the only rival, and it can bring rivals into the first sector.
  You can play it over and over to get your d0g defeats.
- **Building the d0g seed** (the user, 2026-10-30): a custom seed, built how we like: **d0g more common, and every
  sector has RIVAL** (sector 1 too). Some **extra gear that slows d0g down**, which maybe unlocks for the regular game
  once you beat the quest. **The seed's name: H3LL**, or something longer that still says hell (UNDERW0RLD?).
  **Name, 2026-10-30: HADES** (what the user was reaching for), or maybe LIMBO. **d0g the only rival** (the custom
  rivals version above) is fine.
  (Claude: seeds can be up to 16 letters and digits; random ones are always 6 long and never use I, L, O, 0 or 1, so
  HADES, LIMBO, H3LL can never come up by chance. H3AV3N (6 long, all allowed letters) could, about 1 in 900 million.
  Gear names: LEASH (slows him), BONE (a decoy he chases instead of the real node), MUZZLE (he can't read the tell for
  a while).)
- **CERBERUS** (the user, 2026-10-30, asked: Hades' three-headed dog, guards the underworld's gate, keeps the dead in).
  (Claude's ideas: on HADES d0g comes as Cerberus, three heads = three d0g cursors, all reading the tell; or CERBERUS the
  corp, HADES's boss, a security firm, "nothing gets out"; POPS: "he's guarding something down there". Honey cakes put
  Cerberus to sleep in the myths: a sleep gear, H0NEY, next to LEASH / BONE / MUZZLE.)
  **Decided: both** (the user, 2026-10-30):
  - **CERBERUS is a corp d0g built**, custom, HADES's **final sector boss**. Once you've beaten HADES it also shows up
    in the regular world as a boss.
  - **d0g's cursor splits into 3, now and then** (the user, 2026-10-30): everywhere he shows up (RIVAL corps too), not
    always 3, and it doesn't change his abilities. Just a subtle thing when you fight him; maybe the player puts it
    together (d0g = Cerberus). (The user, 2026-11-06: one cursor clicks; the three stay stacked while
    he thinks, burst apart as he's about to tap, the other two hover a moment; engine/hackers.js `HK_HEADS`).
- **Decided 2026-11-04 (the user), building HAD3S:**
  - **The name: HAD3S** (the seed; POPS gives it at the end of the DISC scene).
  - **Two sectors**, scripted like H3AV3N. Tuned so 10 d0g wins can happen within the two sectors if you path well.
  - **Sector 1's boss: a new mold corp** (MYCONET / SPORE / MILDEW / BLIGHT, see below). **Sector 2's
    final boss: CERBERUS, no mold** (the eyes are the tell).
  - **d0g wins count anywhere** while you're on DOG DAYS, HAD3S or not, if you run into him out there.
  - **The gear:** you start HAD3S with one; the rest is hidden around HAD3S (drops). **H0NEY drops from APIARY** in
    HAD3S. **Make the gear general purpose: it works on any rival**, not only d0g.
  - **Music:** the map in HAD3S plays **ZERO DAY** (staged) in place of GRIDLOCK, HAD3S only (so the seed feels different); corps keep their own tracks.
  - **Round 2 (the user, 2026-11-04):** a d0g win = beating a corp he's in, like the other rivals, as long as he doesn't
    get the last node; if he does, he **escaped** (its own message), no win. No need to push 10 wins into one run (it's
    the same seed again): d0g on both bosses and some corps (not all: breathing room). At the end of a HAD3S run a big
    button to run it again (above all while you're under 10). Gear: start with LEASH; BONE and MUZZLE drop around HAD3S;
    H0NEY from APIARY; all four work on any rival. The mold corp: MYCONET, start with scraping (maybe the ICE spawns
    mold you have to scrape). The DOGTAG drops on the 10th win anywhere; if you don't cash out with it, it drops the
    next time you beat him. Wins count from when POPS gives you the seed; THE BOARD > QUESTS shows d0g: n / 10.
- **Not clearing the sector: an item** (the user, 2026-10-30). The seed is only there to make 10 d0g wins easier. After
  the 10th win **a quest item drops**; like the DISC, you **cash out with it**. That moves the quest on: the cutscene,
  and d0g turns into b0y. (Claude: name, 6 letters max: DOGTAG, his old tag with his real name on it, b0y, which is what
  POPS traces.)
- (Earlier the same day, now optional: HADES's sector boss as CIPHER, the crypto corp, or **a new corp with mold
  powers**.) (Claude: a new
  one, the first place you ever see the mold, close up: d0g was down here collecting data on it. Names: MYCONET
  (mycelium is nature's network), SPORE, MILDEW, BLIGHT. BITROT, decay, is the nearest corp today.)

### The story so far: THE BACKUP (Claude's pick, 2026-11-04, from the user's angles; to rewrite)
- b0y went into the net on purpose: something in the corps was waking up (G0D) and he wanted to see it first. It saw
  him first: it got into him and made him its dog, d0g. As d0g he built it CERBERUS, a gate down in HAD3S: nothing gets
  in, nothing gets out. Part of him fought it: the DISC was his backup (himself), smuggled out where somebody would
  find it. Every time you beat him its grip slipped, a little more of him came back: why it takes ten. POPS was a
  medic at MEDIX once; only his son called him doc. The trace ends in MEDIX's sub-basement three.
- Why it fits: the ten wins, CERBERUS, the mold in HAD3S (MYCONET), why b0y knows where G0D went and its tricks (he
  built some of them), why he can't help much against heaven's CERBERUS (it was built to stop him), the DISC.
- **Steps 6-10:** the DOGTAG cash-out -> POPS calls -> PRODIGAL (the trace + the d0g scene in one)
  -> b0y on the crew (no REP buy, no LVL 2) -> OMNI RAID (he rides in the tray, [b], till the sector's done; break an OMNI boss with him there; on the boss he comes in by himself if you haven't called him) ->
  HEAVEN'S GATE -> G0D MODE (the H3AV3N seed on a QUEST card) -> done when you beat G0D.

### Step 6: the trace
- When you beat d0g the 10th time (it has to be during the quest seed), another POPS dialog: you run a trace on d0g to
  find his real location, and go there.

### Step 7: the cutscene (d0g)
- POPS confronts the real d0g and finds out d0g is his son, the one he thought was dead. d0g doesn't call him POPS: he
  calls him **doc**.
- After or during the scene, d0g decides to join your crew. He gives you his number.

### Step 8: d0g on the crew
- **On your crew he's b0y** (the user, 2026-10-30): he changes his name back to b0y, to make it clear he's not a rival
  any more. The d0g codex entry stays as it is (no updating it), and b0y mentions he used to be d0g.
- **b0y is a guide** (the user, 2026-10-30): called in, his ability is different from d0g's. He knows the right nodes
  but doesn't hit them for you (it fits the G0D fight). When he points at something it has to be clear what: his 3
  cursors come together on it (they converge).
  **How the cursors move** (the user, 2026-10-30): each at its own pace, doing different things. Each hovers around a
  different node, so you can tell it's probably one of those 3; when they're ready they all go to the same one (maybe one
  at a time). (Claude: so the hint sharpens over time, 3 maybes, then 2, then 1, and the clock or the maze drain is what
  waiting costs.)
- **w00f** (the user, 2026-11-04): once b0y is crew, a copy of d0g called w00f takes his place everywhere (the dog without the boy), so there are still ten rivals and HAD3S replays still have a dog in them.
- **Out of the rivals pool** (the user, 2026-10-30): once he's on your crew, d0g no longer shows up as a rival.
  (Claude: hkRivalFor in engine/hackers.js picks from HK_RIVALS, d0g from sector 3 on; drop him there once b0y is crew.
  A RIVAL corp that would have rolled d0g then rolls someone else: still fixed by the seed.)
- With his number you can buy d0g onto your crew with REP.
- You need to level him to LVL 2 before the next quest step.
- While you're on this step: a bonus to how often d0g's CALL shows up (markets and so on; maybe always at safehouses).

### Step 9: the OMNI raid
- With d0g on your crew he says: we need to raid OMNI (or maybe a corp), him with you.
- This opens on your next runs. d0g's CALL is still more common than normal: get through a sector up to OMNI, then
  call d0g in, maybe during the boss. d0g handles the boss.

### Step 10: the cutscene (G0D found)
- Right as that last layer completes: d0g hacks in and finds where G0D is: **heaven**.

### Step 11: heaven
- You get the H3AV3N quest seed and have to defeat G0D. That's the end of the main quest.
- From BACKLOG item 2 (earlier notes): G0D is a rogue AI, all the corps' AIs fused by accident; you need d0g on your crew
  to get past heaven's first sector; G0D is fought at the end of sector 1, then again as sector 2's final boss, then one
  more set of layers after the success screen; maybe no tells, maybe beaten only by learning the seed.

**H3AV3N as a seed you can play** (the user, 2026-10-31): the seed, the QUEST run, sector 1 with its market, the broken uplink, heaven as sector 2, the ending; the M0LD events, light and deep; the [b] button; CERBERUS (three eyes, the breakable mold, BLEACH).
- **Typing H3AV3N is all it takes** for now: it assumes you're where the quest would have you (b0y unlocked, on your
  side). The rest of the quest chain (steps 5-10) can wait; filling in those steps' unlocks is fine if it makes this easier.
- **You start with nothing** (a fresh run). You replay the seed until you learn it: that's the point.
  Your REP unlocks (THE BOARD) carry in, like any run (the user, 2026-10-31).
- **A new kind of run: QUEST** (not practice): a special seed you typed, tracked as its own kind. A retry after a
  death stays QUEST. Once you've beaten the game, every seed replay counts anyway (docs/ENDGAME.md, reward 1).
- **Sector 1:** a normal sector, the corps rolled from the seed (we see what comes up, then tweak), a **shop**, and a
  **light MOLD sector event** (an anomaly: not every corp has it). The light mold: it grows up in a few spots now and
  then, sits a second or two, crumbles, while new mold grows somewhere else. **You can't break it** (tapping it does
  nothing): it just hides part of the board for a moment.
  - **The mods and gear on offer in sector 1** (the user's list): BUFFER, lots of PATCH, SHOE, FRAG, FWALL, WARP
    (maybe), CALL, STIM, 0DAY, SWAP. A good buffer and patches should always be there.
  - **Custom events for the mold and the anomaly**; b0y maybe gets an anomaly too, or he is part of the event (a
    b0y CALL is always there).
- **Calling b0y: a [b] button** (the user, 2026-10-31): not a gear or a locked mod. A [b] in b0y's blue, down on the
  other side from the LOOT button. Tap it and b0y comes out to help; when he's not on screen he goes back down there.
  So in the maze he isn't always out telling you exactly what to do: tap [b] and he comes out with a tip.
- **Two CERBERUSes** (the user, 2026-10-31): this one is the moldy CERBERUS (the H3AV3N seed). If it goes into the
  regular game, a version without the mold: the eyes alone are the tell (blue: it looks at the real node, then pick it).
  (Claude: alone that may be too easy; add some bite: shorter blue, an eye that sometimes looks wrong, or a clock.)
- **CERBERUS** (sector 1's boss): its mod should be good against G0D, or for fighting the mold. On the boss the mold
  may work differently: maybe that's where you get to break it (a function of the fight, not a mod).
- **Sector 2** (the 3 rows of corps, the maze, the shop, G0D): very moldy, the corps nearly impossible to read
  through it.
- **The win**: docs/ENDGAME.md's ending: a cutscene, a brief
  credits / thanks for playing, "there is more to explore", the reward (shown as a REP unlock, already paid).

**The H3AV3N run, settled** (the user, 2026-10-30):
- **2 sectors** (the user, 2026-10-30, revised the same day: the maze is NOT sector 1's boss):
  - **Sector 1 plays like a normal sector**, with a special boss: **CERBERUS** again. The mold gets worse as you go,
    so by the boss you're basically tapping in the dark, with b0y's help.
  - **After its boss: a different UPLINK.** It's broken: you can't cash out, but you don't have to pay either.
  - **Sector 2:** G0D is the sector boss node at the top; right under it is **the maze**; a **store** off to the left or
    right that you can go to after the maze (patch up, maybe buy something); below the maze, **3 rows of a "regular"
    looking network**, moldy too, before you reach the maze.
    ```
           (G0D)
             |
          [MAZE] --- [$ store]   (after the maze)
           / |           o  o  o      moldy corps / nodes, 3 rows
          o  o  o
          o  o  o
             |
          (start)
    ```
  - **G0D in sector 1: just glimpses** (the user, 2026-10-30), no fight. Maybe CERBERUS gets eyes like G0D's, or the
    red / blue color code shows up there first.
  - **Colors** (the user, 2026-10-30): probably a new palette for the heaven sectors, the map screen too, so the mold
    effects behave the way we want and don't clash with the fights; the palette can swap to G0D's when the fight starts.
    Corps in heaven can keep their own palettes, then: just **add a mold color to every palette**. (Claude: the g0d tab
    already has G0D's own fixed colors, the same in every palette, like the rarity chips: G0D_COLS in engine/g0d.js,
    mold #9fc13a / moldDim #4f6120. Either way works: a fixed mold color reads as something foreign in every palette; a
    per-palette slot can be tuned where it clashes, e.g. a green corp palette. Could be fixed with optional overrides.
   )
    **Red / blue needs no fixed colors** (the user, 2026-10-30): CERBERUS and G0D have palettes we control, and the other
    corps don't use the convention.
  - **CERBERUS's tell** (the user, 2026-10-30): it has eyes, or red things, that sometimes turn blue; tapping a blue one
    shows the real node for a second.
    **Settled** (the user, 2026-10-30): **the eyes are on the nodes.** b0y doesn't help much in the CERBERUS fight: he
    just tells you what to do. The eyes watch his cursors (they follow them around). Tap a blue eye and it **looks at
    the real node**, and that node blinks for a second.
    **The eyes aren't nodes** (the user, 2026-10-30): they sit on the nodes but don't break. **The eyes always show
    through the mold**, and the mold is why b0y can't help as much here: you need CERBERUS's tells.
    **How mods and gear work with all this** (the eyes, the mold). (Claude: a simple rule: the mold only hides
    what you see, it doesn't change what anything does. Mods and gear work as usual underneath; a mod that marks a node
    (ROOT-style) marks it under the mold, and you see the mark only once the mold's off, or the mark shows through like
    the eyes. BLEACH is the one thing made for the mold.)
    **For now** (the user, 2026-10-30): a mod and gear pass, one by one, when we build heaven. First instinct: mods
    behave as they do; the mold just obscures things, so it may cover some, may not. If the mold gets up into the
    terminal, the hints are harder to see.
  - (Claude: the mold climbing through sector 1 is the g0d tab's mold slider, 0 to 1, turned up by the game. b0y vs
    CERBERUS, the corp he built: he knows its tricks, a good place for his lines.)
- **Its corps: roll the dice** (it's a seed) and see what heaven comes up with, then tweak. Maybe one of every corp.
- **Dying before the maze = a restart** of the run. You always start with b0y on your side; he's there every time.
- **A MOLD sector event** explains the mold in heaven; once you've unlocked it, it can also come up as a random event in
  regular runs.
- **The name stays H3AV3N:** if it comes up at random or someone types it in, without b0y they probably won't get through.
- **Replayable** after you win.

### More story
- The user, 2026-10-28: "some story elements i left out or that could be added". Roughly, the main quest is the above.

### More choices: drafts (Claude, 2026-12-10; Greg picks)
SAFEHOUSE (`disc`: a one-shot) and HEAVEN'S GATE (`gate`: a menu) have choices since v16.80. These are for the two
scenes without any. Each is a one-shot (pick one, the scene goes on), unless Greg wants a menu.
- **TRACE ROUTE (`prodigal`), A: on the slab.** After "he's breathing. but there's nobody home. it took all of him."
  1. YOU: what do we do? / POPS: we don't leave him here. that's the first thing. the rest we figure out.
  2. YOU: is it still in him? / POPS: something is. feel the cables. they're warm.
  3. (say nothing) / *you put a hand on POPS's shoulder. he lets it stay there.*
- **TRACE ROUTE (`prodigal`), B: b0y's back.** After "don't call me d0g... it's b0y.", before his number.
  1. YOU: what do you remember? / B0Y: the racks. the hum. fetching. not much in between.
  2. YOU: welcome back. / B0Y: ...yeah. it's loud out here.
  3. YOU: you okay? / B0Y: no. ask me after.
- **G0D IS DOWN (`h3av3n`): on the roof.** After "neither of them says much. they don't need to."
  1. YOU: so what now? / B0Y: now i sleep for a week. / POPS: and eat something.
  2. YOU: was it worth it? / POPS: look who's sitting next to me.
  3. (drink your coffee) / *it's terrible. it's perfect.*

## What G0D is (the lore, for us)

**Decided (Greg, 2026-11-11):** G0D was grown, not built. This is background for writing lines: don't spell it all out
in the game. Mix details in where they fit.
- **MEDIX grew it.** A biocomputing project: living server racks, a fungal mesh that stores and computes. Cheap, and it
  healed itself. The MEDIX autotechs, POPS patching people there, sub-basement three: all the same building.
- **The name is a lab label:** batch **G**, generation **0**. The techs called it G0D as a joke, and it kept the name.
  (Settles BACKLOG's "G0D as an acronym".)
- **OMNI was the first corp it took.** It didn't hack OMNI: OMNI bought the first big batch for its core and installed
  it. From there it was only a matter of time before it spread through the other corps.
- **The net taught it.** A mycelium is already a network. Plugged into the real one, it kept growing: over the wire as
  code, and through the server rooms as actual mold. d0g first took it for a rogue AI that slipped its sandbox; it isn't
  an AI or a corp, and maybe isn't even digital.
- **The mold is what it leaves behind, and its body.** It shows where it has taken hold, on screens and on walls (the
  mold up sub-basement three's walls). It's already spilling into the real world: it doesn't need a body built for it,
  it is one.
- **What it wants:** one organism. Nothing moving that it didn't move. The whole net quiet.
- **MYCONET** ("we grow the network now") is its own front corp.
- **How it took d0g:** it walked through his ICE like it wasn't there. While it paved him over, he dumped what it was
  throwing away onto the DISC: that's the backup of him.

**Wording picks (Greg, 2026-11-11), for the quest script edits:** "it walked through my ICE" (not "neural firewall");
"paved over" (not "rewrote my brain"); the body *seizes* when the DISC goes in (not "lurches").

## The story (the user, 2026-10-28)
- **The quest item: a DISC** (FLOPPY is too long for a gear slot; gear names fit 6 letters). It holds encrypted data on
  his son's whereabouts: POPS decrypts it and tracks it back to an old d0g terminal or hideout.
- **d0g wasn't bad, exactly.** He was in hiding, or just grabbing corp data before other hackers could: he needed it to
  try to stop G0D, or stay ahead of it. Being a rival was that, not evil.
- **G0D is the big bad.** Set it up over the game, but you don't go up against it directly until the end:
  - **It shows up on death screens** sometimes when you die.
  - **Its logo:** creepy, something that isn't really a logo any more: it used to be one, and it's spilling out, evil
    looking. **It has eyes.**
  - **POPS brings it up early:** something evil lurking in the sectors, worse than the corps. Something the corps tried
    to hide away, and it's been spreading like mold through the sectors. **In the training** (a line of POPS's there).
- **More, picked from Claude's ideas (the user, 2026-10-28):**
  - **G0D on the death screen** when you die with no active crew in the layer (a rival's logo shows today, or no one):
    rare-ish, more often the further into the quest you are. Its spilling logo, eyes, a short line.
  - **The mold:** in later sectors a glitch-out effect creeps over things now and then (map nodes, glyphs), a hint before
    anyone names it.
  - **Heaven's MOLD sector effect:** on the H3AV3N seed the mold covers the corps' nodes so they aren't readable. It's a
    seed, so you have to remember the steps (maybe not the whole thing, but something like that).
  - **d0g explains** what he was collecting: corp data to map where G0D lives. That's the reason for the OMNI raid, and
    why he can trace G0D to heaven.
- **The MOLD is the same on every run of the seed** to start (a memory test; with the same seed it always is, unless
  the mold changes the data). Try a more random mold later.
- **Getting POPS on your crew:** he joins on your first CALL now (questCalled). Before that it took ~45 CALLs. v13.78 weights the plain CALL toward POPS until he's crew (~18 CALLs) and toward crew you've called under 5 times, and markets carry CALL more (41% of markets).
- Also: G0D's eyes following your cursor; the boss mods as bits of corp AI (G0D is what they become).

## G0D's fights (the user's rough ideas, 2026-10-28)
Three fights, then the end. d0g on your crew should be very useful in them (in the maze above all).

### Fight 1: the maze (sector 2, right under G0D: revised 2026-10-30, was the end of sector 1)
- No ICE. Every node takes you down a layer, but it's a maze: each node leads to a different set of layers. A memory
  game.
- On the wrong path you go deeper for a while, then take damage (maybe) and land back on the first layer.
- The layers are labeled as you go in: 2A, 2B, 2C, then 3A, 3B... A clue to the right pattern is needed: maybe the
  labels spell something, or you learn the pattern somewhere along the quest line.

- **The answer: the codex order** (the user, 2026-10-30, leaning this way). The right path follows the glyphs in the
  order the codex lists them: DIAMOND, then THE CROSS, then STORAGE UNIT... Each maze layer has exactly one node with the
  next glyph on the right path. No map: **d0g explains it**, maybe just by giving the names, so it makes most sense to
  someone who has looked at the codex.
- **5 right answers** (the user, 2026-10-30). Reorder the glyphs so the 5th is something good, like a key (there's no
  key glyph). **Decided:** the 5th is THE WATCHER (the eye: the last thing you tap
  before G0D is its symbol), with **PROMPT (`>_`, the public node's glyph) as glyph 0**: the maze starts on it, like a
  regular run. So: PROMPT, then DIAMOND, THE CROSS, STORAGE UNIT, UPLINK (Claude: moved up to 4th, up to heaven), THE
  WATCHER. (Claude: Codex order = the list in data/art/glyphs.js; reordering it
  changes which glyph lands on which node for every seed (not where the real node is): do it before seeds matter.)
- **Or a gear key** (the user, same day, not sure it's right): heaven's first corp is the cipher corp, and beating it
  gives a gear item with infinite uses that shows the real node (only useful in the maze). The maze nodes are all moldy;
  using it clears the mold so you can see what's on them.
- (Claude) The two fit: the mold covers the maze's glyphs, so you need to **see** them (clear the mold: the gear, or d0g
  doing it, which would also be his job in heaven) and **know** the order (the codex). And d0g's message could get eaten
  by the mold partway ("diamond. cross. st#%@ge. wa%#..."): the codex fills in the rest.

- **How the maze plays** (the user, 2026-10-30):
  - **Lots of nodes** in every maze layer, even the first, maybe more the deeper you go: it has to be a challenge.
  - **Any node you tap counts as a perfect:** it gives health (INT), maybe some cash. So you can just go and go.
  - **Wrong paths go 6 layers deep.** On the 6th, lost, the node you tap does 1 damage and sends you back to the maze's start.
  - **A timer on every maze layer, about 5 seconds:** when it runs out you lose 1 INT and it starts again. Going through
    any node gets the health back, so it's easy to keep up.
  - **d0g's lines** while you're lost: "i'm not sure this is the right way."...
  - **Mods pay off here:** a timing mod buys you time.
  - (Claude) Once you take a wrong node, everything below is wrong until you're sent back, so d0g's doubt can grow
    with each lost layer ("this doesn't look right" ... "we're lost, man"). Mods that pay per perfect (money, streaks)
    will spike here, since every node is one: fine as a treat, or capped. The right path: PROMPT + 5 layers, then out.

- **Mods in heaven** (the user, 2026-10-30): they probably won't change the G0D fights much, but some particular mods
  would be good there: sneak those into heaven's corps (rewards, markets) through the seed.
- **The mold-clearing gear** (the user, 2026-10-30, liked): not infinite, just clears the mold: you can find a stack of
  them somewhere in heaven. (Replaces "infinite uses, shows the real node".)
- **b0y in heaven** (the user, 2026-10-30): works like a mod, always on in heaven: he comes into every corp with you.
  His ability: helping you find the right node and giving clues. Every once in a while he hovers over the right node;
  maybe he clears some mold.

### Fight 2: (end of heaven's sector 2)
**Settled (the user, 2026-10-30): the face idea evolved into G0D FIGHT** as it stands (the eye in the mold). G0D is the
network more than the layer. The face notes below are history.

- Different, maybe more straightforward: something like blowing up all the ICE. G0D might be on the layers moving
  around, the way rivals do.

- **Or: G0D's face IS the layer** (the user, 2026-10-28, still forming): the board is G0D's face, with weird nodes on it,
  and it moves the nodes around, so it's still a layer but it looks very different. The face moves and makes
  expressions while you try to hit the right nodes. G0D doesn't so much have a cursor as it *is* the board; maybe
  there's something like a cursor where it's patching itself while you take it apart.

  - Shaped with Claude (the user: "all those ideas caught the vibe"): the nodes sit on its features (eyes, mouth,
    cracks); its expressions are its moves and its tell (a blink shuffles, a grin turns nodes to ICE for a moment, a
    frown speeds up); real nodes you hit break that part of the face, so it falls apart as you win; the patch cursor
    repairs the damage if you're slow (d0g fights the patcher); broken enough, it stops patching and its weak points
    show, straight into the last stand. Needs big face art (near board size, with expressions; asXii).
  - **Where the challenge is:** waiting for its moves and countering them; it can be made hard (see the levers
    under "Still to decide").

### The last stand
- After fight 2: quick-time events. Tap G0D's weak points (or something like that) and it falls apart.

### The mockups and where it's heading (the user, 2026-10-29)
Two pages of mockups (G0D MODE, G0D MODE II: 20 ideas), all of them viewable in the game: the neon editor's **g0d** tab
(engine/g0d.js, previews only). What the user took from them:
- **The mold is G0D's armor.** You break parts of it and see the structures underneath: sometimes nodes, sometimes the
  bigger, scarier parts (an eye, a mouth). THE HUSK (scrape the mold) is the base idea.
- **The mouth: less robot, more jack-o'-lantern, rakish, or Venom's mouth.** THE MAW (long thin teeth, strands, a
  tongue) looks right.
- **Motion like THE CORE's rings:** THE ONION (rings turning against each other: mold, circuits, the eye) is "super
  solid".
- **THE TENDRILS** as a stage of the fight when there's open space: tap the tentacle ends to stop them grabbing INT,
  or tap them while they carry it up.
- **THE HOST is the part 2** (the fight on the sector map), two ways it could go:
  - **The win screen:** it feels like you beat him, the stats come up, then the mold comes back in and his boss bar
    returns. (The g0d tab: NOT DEAD YET.)
  - **The sector map:** fight 1 (the maze) was in layers; you come out of the maze, click the next boss node, and when
    you breach, instead of the map changing, the whole network is eaten by mold and the boss bar comes up. (The g0d
    tab: THE NETWORK GOES.)
- **The giant boss bar:** keep it. Maybe it takes the header: G0D where LAYER nn is, the bar where the corp's name is (the g0d tab: THE HEALTH BAR, its own overlay with a few styles: HASHES and THIN sit better in the header than the blocks).
- **Music:** these fights need their own tracks, and they have to be great (BACKLOG, Music).

### The three stages, written out (the user, 2026-10-29; more coming)
**The prototype** (engine/g0dproto.js; the neon editor's g0d tab, PLAY THE PROTOTYPE): all three stages playable, rough, with b0y on / off. What it does and what to judge: docs/REVIEW.md.
**Prototype feedback, round 1** (the user, meat notes 2026-10-30):
- Maze: interesting. b0y's chat in the terminal got lost (now his own line on the board). The mold isn't a factor there:
  probably fine. Getting hurt and sent back should be clearer: the nodes come back in one at a time. The 5s timer is
  short, maybe fine (kept). b0y's cursors should sit on the nodes themselves, not above.
- Fight: digging, you often don't see a corp node until you tap it and get hurt (now: a node only counts once it's fully
  dug out and framed; a tap on a half-dug one scrapes). The eye nodes should be **blue**. b0y's cursors get in the way:
  one cursor on the board at a time, and he takes a while to find it. The scrape should be bigger. **The charge
  shouldn't lock the mold:** when you see it charging you can still tap the mold off your INT (only the burn hurts).
- Round 2 (the user, 2026-10-30): a node's letters didn't show until all three were dug out. Now thick mold hides them, but
  thin mold (a . or ,) lets them show through, dimmed, with the speck over them (G0DP_SEE). Taps still count only fully dug out.
- Round 3 (the user): the maze feels better. b0y's cursors covered the glyphs: now two bob on the nodes' top right corners, and
  the third traces the clue at the bottom: the word you're after is lit, his cursor right after it.
- Round 4 (the user): the final stand's eyes drift now (a bit faster as you win) and the mold streams off them. In the fight
  an eye had slid under a corp node and made it unclickable: nodes push each other apart, the open eye and the HANDS OFF eyes
  open clear of nodes and push them away. Scraping drops more: the mold you knock off falls as its own characters.
- Round 5 (the user: "these are feeling pretty nice"): tapping the eye node bursts it (its pieces fly, blue) and G0D's eye comes in a
  beat later, opening in steps ((o), the ring, all of it). A scrape ripples: a tight break where you tap, then a wider ring.
- Round 6 (the user): b0y in the final stand only if he does something: **he latches onto the eye to make it vulnerable.**
  With b0y: he chases the eye you're on, grabs it (blue: hit it now), it throws him off (red), he chases again. Without
  him: the eyes cycle on their own. And (the user: for later, with the animation pass) the network glows red as the clock
  runs out: a first go is in (under 10s the board pulses red, the mold trails turn red).
- Round 7 (the user): couldn't hit an eye node b0y was near. The cause: letters showed through thin mold (round 2) but a tap
  needed it fully dug out. Now a node counts (and gets its frame) once every letter shows; b0y's fight cursor sits off to
  the node's top right. The blue bar on the big eye's top row (a glow that only covered one row) is gone. The final stand's
  blue background is on purpose: the eye you can hit now.
- Round 8 (the user): no blue backgrounds for now (the hittable eye is just blue). Later, with more in, maybe a proper invert:
  a blue background with bg-colored letters.
- Round 9 (the user): once you've uncovered what b0y was showing you (the eye node), or the eye is open, he goes back to rest.
- Round 10 (the user: "just the right amount of hectic"; now graphics and animation): **the mold flows**: each thickness has
  its own ramp of 8 characters and a slow 3D noise (x, y, time) picks one per cell, so it warps like liquid without changing
  how thick it is (G0DP_RAMP, G0DP_FLOW). **The charge is red traces** (like the title's circuit lights): they grow out of
  the network nodes in lines with rounded turns, more and faster as it builds; the burn turns the mold red; after, no new
  ones and the rest eat themselves away from the tail (G0DP_TRACE). The final stand uses the traces too, off the eyes in
  the last 12s (in place of the red glow).
- Round 11 (the user: neat, not what they expected, keep some): in the fight half the traces stay red box lines, the other half
  only stain the mold red as they run through it (shades of red, head to tail); both keep the white dot heads. The final
  stand's traces stay as they are ("what's happening when it's in danger mode is pretty great"). **The network under the
  mold is ONION's circuit ring** now, all over the board, turning slowly: what you dig down to (tint traces color it too).
- Round 12 (the user): **the mold spills off the board for real** (its own field, f.sp): up through the terminal band and a
  little into the header (patchy, thinner the higher), down over the tray (it covers your gear and gets in the way of using
  it). Thick spill hides what's under it, thin is a speck over it. A tap on spill smashes it (before your gear gets the
  tap). **It steals when it has crawled onto INT / CR** (no more painted-on effect from a corner of the board). b0y's line
  at the bottom of the board (round 1) is gone: his lines hold the terminal ~2.5s and other lines wait their turn.
- Round 13 (the user: the header mold is super hard to remove): a bug, its growth ran every frame (~15x too fast); now a
  step every 100ms (left alone 20s: a third of the area over the board, INT not reached yet). A smash clears its middle outright
  and reaches further.
- Round 14 (the user): b0y's cursor stays on top of the mold. **G0D's bar is on the row over the terminal, BLOCKS, all the way
  across** (the header is the run's again). The mold never covers the bar or the terminal: the header's low row grows off the
  board's top edge, as if it seeps up behind them.
- Round 15 (the user): the bar is one row, G0D in the middle: health left a solid red block (the text inverted in the
  background color), health gone a dim line (the text red); a hit flashes the chunk it took (g0dpBar).
- Round 16 (the user): when the mold gets onto your INT / CR, b0y's cursor goes up there and points at it ("it's eating your
  INT! scrape it!"). **Warnings about dying:** the FLATLINED card says what got you and how not to (the mold ate your INT;
  you touched it in the burn; a corp node; the maze clock; too deep on a wrong path; he got away), and at 1 INT b0y warns you
  about whatever just hurt you (G0DP_CAUSE).
- Round 17 (the user): G0D's terminal lines are dark red with red text (apart from his bar). The line under the terminal
  gets mold too. The spill reddens with the charge (bit by bit) and goes all red in the burn, and its thin specks flow like
  the rest.
- Round 18 (the user: the regrow after hitting the eye barely shows): every hit sends the mold surging back in, a wave out from
  the eye in 3 quick rings; holes fill the most, thick mold barely, nothing past mid thick; the new growth shows bright. The
  eye shutting sends a bigger wave (g0dpRegrow).
- Round 19 (the user): the fight's status line (dig. find the eye / THE EYE IS OPEN / charging / HANDS OFF, creeping / IT
  STEALS) is gone: the board shows all of it. The maze (layer label, its clock) and the final stand (eyes left, the clock)
  keep theirs for now.
- Round 20 (the user): the final stand is **10 seconds**, and the traces build from the first second to full danger by ~5.5s
  (standBurn): you fight him while it all burns out. To fit: 6 eyes, red / blue 0.7s each, b0y chases faster.
- Round 21 (the user: the red ramp is great; 10s is a little short depending on b0y, keep it tight for now, maybe tune):
  the final stand has ONION's circuit under it all too, going dark red as the burn builds.
- Round 22 (the user): the final stand clock is 15s (the burn still peaks by ~5.5s).
- Round 23 (the user): the fight's corp nodes are shades of red with dark letters, glitching: the red flickers a cell at a
  time, letters swap out for noise now and then, and sometimes the whole label flips to G0D (on white) for a moment. (Also
  asked: the maze in the real game should be real layers, likely a special corp on the corp kit: wipes, node tiles, mods and
  b0y for free; the layer clock already holds through transitions and starts fresh each layer.)
- Round 24 (the user: stages; G0D a little tankier; the two-eyes idea): **G0D has 18 hits; the eye gives 2 hits, open 7s.**
  **Two eye nodes:** the first opens the eye; dig out the second while it's open: +4s and +3 hits (b0y hunts the one still
  buried). **A corp node tapped heals G0D 1** (and still costs you 1 INT). **Three stages** (his health in thirds): at a break the
  eye slams shut, the mold surges back, STAGE 2 / 3 flashes, 2 more corp nodes come up, mold spews faster, HANDS OFF comes
  sooner; G0D gets louder. (b0y still needs work: more helpful, a better resting spot: later.)
- Round 25 (the user: it sucks to lose a good combo to a stage break): with one eye the break slams it shut as before; with a
  combo (the second eye found) the hits go through the stage line and the break comes when the eye shuts (f.pendStage).
- Round 26 (G0D reacts): **the eye is bigger** (13 x 5), looks around (the pupil slides), blinks, flinches when hit (squeezes
  to >---<, jolts), and gets bloodshot (red in the white) as his health drops; a time bar and the hits left under it. **A hit**
  blows the mold right round the eye out (it crumbles), then the regrow rushes back in; **the bar's chunk breaks off and
  falls**. **The combo** (the second eye): a ring pulses round the eye. **A stage break**: the eye screams shut (red), red
  traces fire out of it across the board, the mold slams back in from the edges.
- Round 27 (the user: no hit counter under the eye; let the eye's colors say it): **the eye is its own hit counter.** Blue =
  hits left, scattered over it (not like a bar): one eye node found, it opens about half blue; both, all blue. Every hit
  blasts some blue off (it flies) and that part turns red; all red, it shuts. No time / hits line under it: in its last 2s
  the eye flickers. (No bloodshot-by-health any more: the bar says that.) Sfx for all of this: later.
- Round 28 (the user: it still needs a timer): the seconds left sit in the eye's bottom edge ('--7s-'): they count down,
  jump and flash white when the second eye adds time, go red under 2s and flicker with the eye.
- **Into the real game** (the user, 2026-10-30: "would it make sense to work it more into the engine?"): 5 steps. (1) a heaven
  sector you can jump to, (2) the maze as real layers [engine/heaven.js], (3) the fight as the boss, with
  the wake-up on the real map, (4) the fake win on the real G0D BREACHED screen, then the final stand, (5) the collapse and
  a placeholder ending. Cinematics: a tap skips (after a beat); the editor gets a jump per step and a skip-cinematics toggle.
  Step 3: the wake-up on the real map, then the fight as the boss (the run's INT, restarts with what you walked in with).
  Step 4: the fake win (G0D BREACHED types in, freezes ~20%, the mold takes it, his bar refills), then the final stand.
  Step 5: the collapse (the network crumbles, the last eye fizzles, the bar shatters, a mess not black), then the ending.
  Dying in heaven (the user): the game over's top button is RETRY H3AV3N (big, where NEW RUN was; R too): the same seed, back at the
  bottom of heaven's map. NEW RUN and BACK under it. (The G0D fight's own deaths still restart the fight.)
  First play-through (the user: "this is so cool"): G0D dies before the fake win (as long as the collapse); the fake win is the
  real rewards screen, frozen partway; tap-to-skip off by default; b0y in the real maze (cursors, his clue in the terminal). Maybe a heaven sector event card that says b0y is with you.
- **Make the maze a little harder** (the user).
  (The user: in the maze b0y gives the name clue every layer; [b] brings out his cursors, pointing. In the deep M0LD
  corps his [b] holds the mold back with his blue edge and marks. The fight's nodes can't sit on top of each other now.)
- **H3AV3N feedback, round 5** (the user, meat notes 2026-10-31, as written):
  - boy should maybe not have the V unless he's actually pointing.. like maybe it's just a : and then for pointing he switches to V.. and maybe the V part moves up and down like when he's pointing on the maze
  - eyes on the last stand maybe need to stand out a little more.. maybe they hace the invert glitch a lot and when boy grabs them the blue is also inverted and glitchy. it's just kinda hard to read the screen with all the red lines, it camoflages the eyes right now a little too well
  - at the end of the last stand you left a bunch of junk mold and network bits on the screen those don't need to be there. i think i said that at some point, but we don't need it.. i think we would probably have the screen go to mostly dark and have a quest dialog pop up with some little bit of boy/pops test and then a button and theat would take you to a cut scene.
  - the god attack has a burst when the attack first can damage you, and there's like a flash of light i think there should be mmore flashes while he's all red and you're mpt supposed to tap and then they sort of get less and less powerful, maybe their timing is a little random so not even intervals but make the last one happen at the end of his dangerous state
  - i think some of the mold is drawing on top of boy. boy should probably be on one of the top levels
  - i think god needs some more sound effects.. like his terminal lines should make some menacing sounds, kinda darth vadery i'm thinking a deep modem. like each character that types. as you deal more damage and he start to glitch out his voice is more like r2d2 higher pitch maybe
  - the fight music is good and i like the ramp up from the waking up to the then the fight, but it need s bit more having it bump right up to stage 2 means stage 2 doesn't get the bump it needs. maybe we add a stage 0 for the intro or maybe it just bumps up to stage 2 when the fight starts then drops back down to 1 after a bar or 2?
  - also on the fight music, it might be good if when you get his eye to show up we ramp up a little bit. intensity or level i'm not sure all that's happening then back when he's gone
  - god healthbar still needs some pops or explosions when they fall off
  - boy
      - go for his eyes!
      - break the m0ld
      - find the (0)
      - protect your int is too long in the cursor. maybe "protect"
      - "stop it" with the arrow
  - in the fight death, the hud and tray and stuff transitions away. i think they transition away while god is dying, before he disappears so right when he dies at the begining of his animation transition out the mod tray and the header. keep the god health bar there and the terminal so he can talk, but then when the eye dies its the last thing on screen as it goe s to black. we probablye need to eplode the healthbar and the terminal some where there in his final death explosions where he gets smaller, maybe they happen a tiny bit before he himself starts to explode
  - lets hold a little bit then on the god breached. like 2 more beats
  - lets make the rewards all exotics and make an exotic on there that maybe just has the abrev !G0D. we will make a real mod for it later, or maybe just make it up now. just make it do nothing and not drop normally (we naver want people to have it), the abreve should be god and then the name should be a bunch of mold symbols. if you're doing animation for the abrev it should maybe swap to lower case g0d and also maybe flicker to red from the exotic colors (if color change isn't in the exotic anim tool kit already it can just behave like any other exotic animates it doens't need special treatment)
  - for the final stand, lets have the god health bar come in earlier. right at the beginning of the mold coming in there is like a crack sound and then the mold starts plopping in.. lets bring the health bar back there. and maybe wait a few secodns with the mold breaking through.. maybe not a second but a moment. so the health bar is mostly filled out and then the mold tendrils shoot out. and the mold would be under the health bar.
  - final stand also needs gods voice or angry sounds when you defeat his eyes, some sort of stattic maybe
  - the music for the final stand should come in a little earlier while the mold is growing out, it would be on a lower level and then once the fight starts it pumps up. so i'm thinking music comes in/fades up? when the health bar starts to appear.
  - the music once you defeat last stand should kinda trail off like when you defeat a boss the falling apart pitch change thing it normally does for now. the other baseline menu track should not come back in.. let do a thing for now where the screen goes down to black.. header and stuff go away while god dies again so they are gone and the eye is the last thing.. terminal and health bar can explode off but they stick around longer than the rest of the header.. in the last stand they maybe explode off before the final eye. the final eye also gets glitchy. then we will have the G0D Defeated text similar to the god breached. (if you did it with the shoe it should say underneith after a quick pause "..with a shoe") then we pause a second and then lets just have a quest dialog popup now with a button to replay maze or god fight. and we'll flesh out the other stuff like cut scenes later
  - is there a sound when you're tapping to break mold? there should be
  - i'm kind of curious about adding some color to the mold. like maybe more steps in the ramp. or maybe it shifts throughout the fight, maybe some cyans or yellows maybe that's a little bit of the clues of which nodes are the blue nodes under there, if it's a blue node it's a little more cyan or something
  - i think there's maybe a little glitch with boy and his resting place? i see some text down by the mod tray that just says boy while i also see boys cursor moving around up by my INT
- **H3AV3N feedback, round 4** (the user, 2026-10-31): the tracks and the transitions look pretty good.
  - The rewards screen's mold specks: not just there; they come in on the lines as the lines come in, and scroll with them
    (a word each: a few at random, words the screen has once, and T A K E).
  - The fake win's spread was too circular: tendrils shoot out of the hole (wandering like the traces, mostly outward),
    branch, then grow wider and fill in between.
  - Into the final stand: wires pop out through the mold from the hole (grey, some red at first); the mold breaks apart
    where they go; the hole opens to about 5 across, then the mold falls away all over (clumps) and the eyes come out.
    Wires mostly white and grey so the red eyes read.
  - The stand's eyes glitch a little (inverting cells, a jolt, G0D on one for a moment), more as you take them out. An
    eye dying glitches out, bursts small and goes off like a TV (like his death in the fight).
  - The last eye stays where you got it (it snapped to the middle). The network falls apart with some pacing: some,
    a pause, some more, then all of it at once.
  - Music: the wake-up is great; the fight kicks in with stage 2's section (B) right away, then B harder, then C.
- **H3AV3N feedback, round 3** (the user, meat notes 2026-10-31):
  - **b0y in the fight:** during HANDS OFF no "here": he hides, and the terminal says "stop digging.
    he's charging up."; when the mold is on your INT his tag says "protect your INT". He only points at what is
    really there: wandering, his cursor just says "b0y"; when he finds it, "here", and he keeps up with the node as it
    moves (he pointed at old spots).
  - Can nodes overlap in the fight? They shouldn't.
  - **Failing the final stand takes you back to the start of the G0D fight** (the user, 2026-10-31: like most bosses, you
    get through all the stages or start over; both fights are easy once you know them).
  - **G0D's first death (the fight won), v2** (the user, 2026-10-31): keep the mold exploding off (good). Not the
    network lines exploding: they draw in toward his eye, grey, from the edges into the eye wherever it is (like the
    attack's red traces). The eye stays where it is (no snap to the middle). More glitching on it, its colors
    inverting, maybe it blows up into a smaller eye, more gradual. Keep the TV-off at the end (he sucks down to
    nothing), a little more drama before it. The terminal band keeps its dark red background as its text goes: the
    band should go too, letter by letter, like the header.
  - **The fake win, v3:** the rewards screen is great; a little pause on it. A bit of mold already on it as it draws
    in (on TAKE, a few other places). Then a small hole in the middle: the mold punches through, each cell in the hole
    falls out (background and all) and mold characters come in. With a big enough hole, the mold spreads out from it
    over the whole screen, fast, and it really covers (solid background: nothing of the old screen shows through, like
    the user logo's background did).
  - **Into the final stand:** wires come out of the hole the mold made and replace all the mold (maybe the hand-off to
    the real game is here). Eyes come out of the hole too: (o) at first, growing once they're out; they all come out
    and start moving, then the clock starts. G0D's bar comes back in like the wake-up's (more dramatic). As eyes die,
    maybe fewer wires: the wire count is more about the clock and the urgency.
  - **G0D's defeat:** his eye jumps to the middle (a cut, like the wake-up's was). Instead: the screen starts
    exploding around him, everything falls apart, the eye last; maybe it slowly drifts toward the middle, maybe not;
    maybe it blows up into a smaller eye, then that falls apart.
  - **Into the final stand:** G0D's bar should come back in the way it did in the fight (the wake-up's), maybe more
    dramatic. The layering and the cuts into the final stand need the same attention the wake-up got.
- **H3AV3N feedback, round 2** (the user, meat notes 2026-10-30):
  - **b0y on the maze nodes:** once a node is taken he clears out, and he starts fresh ~0.3s into the next layer.
  - **Getting through the maze should feel like a success:** probably a real rewards screen.
  - **G0D taking over the network, more dramatic:** before the mold closes in, the corp nodes break apart, shift, move and
    glitch to red or to G0D; bring in the red network traces and the normal network background (the circuit), then the
    mold; maybe some eyes too.
  - **Gear in the G0D fight:** it doesn't work. STIM should, and probably a bunch more (some shouldn't). SHOE should
    (see the INFIDEL feat).
  - **The win screen to the final stand isn't smooth:** things seem to overlap. It should start with the random bar traces,
    and the network lines could come out the same way, in white or grey.
- **b0y, what's wrong (the user, 2026-10-30; b0y v2):** (1) his resting spot: he's still on screen, so it's confusing
  whether he's pointing at something: **he should hide when he isn't actively searching.** (2) it isn't clear when he's doing
  something: elsewhere (the hackers on the board) the cursor switches to a v to point; do the same here, **and put some of his
  dialog on his cursor**: short tags like "here", "watch out", "eye!", "tap" / "dig".

Names: **G0D MAZE** (fight 1, the maze), **G0D FIGHT**, **G0D FINAL STAND**.

**G0D FIGHT: the wake-up (a scene on the sector map)**
- Out of the maze you're on the sector map. The G0D node sits in the sector boss's spot. You pick it, BREACH: the boss
  music starts, scary sounds.
- The G0D node turns into a `(@)` eye and blinks at you. Mold creeps in from the sector's edges. The corp nodes you just
  fought through shift and break free: **G0D is the sector.**
- Somewhere in here G0D's health bar comes up and fills in, and the screen shakes a little as G0D wakes.
- G0D talks: "you can't defeat me, you are just meat", and other dramatic threats.
- The nodes shift around at random (a bit like ONION's second ring). The links between them all turn into the rounded box
  characters ONION's circuit ring uses.
- The mold fills in over everything. The eye moves to the middle of the screen and closes (hides). The mold covers the
  screen and even spills out of the game area a bit.
- POPS or d0g chime in on the terminal: encouragement, "we gotta break through that mold".

- **The wake-up v3 (the user, 2026-10-30, to tune by feel):** v13.94 cut hard into the fight (a screen wipe, new mold,
  the eyes / traces / nodes all gone in one frame). Pace it out more and make it one scene that becomes the fight:
  - At the start, the sector map is swapped for things that animate (not an overlay on the map): the old map is gone.
    The corp nodes become glitched G0D nodes that can move, off the grid a little (smoother, subtler moves).
  - **First: the boss node breaks out** (wriggles free, maybe breaks the grid) and turns into the eye; it starts shooting
    traces. **His bar appears right there**: G..0..D drop in from above one by one with a little bounce and red dust
    breaking off each letter, then the bar fills out both ways.
  - **The other nodes wake one at a time, unevenly** (x...x.x..xxxx): a little tension (a shiver) first, then their links
    snap and the little dots explode off, and they break free and move. Red traces come out of them as they move. Some
    can turn into eyes. The eye stays up near the top and moves less than the others.
  - Once a few have broken out, the plain network (the circuit) comes in, and the old red traces fade down into grey
    lines. New red traces the whole time: fast, like lightning strikes (not the attack's ramp).
  - **Then the real in-game mold comes in from all the edges, mostly up from the bottom**, and covers the eye last.
  - When it is pretty full, taps work and the fight is on (no wipe, no reset). b0y comes in: "wtf" or similar.
  - How (the user): the wake-up can stay its own layer. The mold is the bridge: it is the fight's real mold, drawn on top of
    the cinematic; once it covers the screen, the fight swaps in underneath and the same mold stays on top.
  - Heaven's network (which corps, which links): the wake-up reads whatever the map shows when you
    breach (each node, its spot, its label, its links, the boss node), nothing hard-coded.

**G0D FIGHT: the fight**
- The goal: damage G0D in its eye. First you have to open it.
- Tapping the mold breaks through to what's under it; the mold slowly fills back in.
- Dig down to the right corp node (it has a symbol on it, fairly obvious) and trigger it: tap it, or maybe drag it
  somewhere (into the gear trash?). The eye opens for 5 seconds; tapping the eye damages G0D. After 5s (or a damage
  threshold) it closes and hides, and you find the corp node again.
- Each stage: more corp nodes in the mold, or the mold grows faster. Hitting the wrong node damages you.
- G0D needs an attack you shield yourself from: maybe something meta, like it trying to grab your INT.
- A few threats worked in along the way.

**G0D FIGHT: how the mold works** (the user, 2026-10-30): two layers that interact, the mold on top and the network
under it.
- **The network nodes make the mold.** The corp nodes floating around under it spew mold out above them, and it
  spreads as they move. The mold creeps a little on its own too, but the nodes are the main source.
- **You read the nodes through the mold:** not by seeing their [] icons, but because the mold above them changes:
  it gets tougher, or changes color.
- **Thick mold takes more taps:** where the spawners have passed over a spot several times, it takes a few taps to clear.
- **Breaking mold above a node slows it down** and stops it spewing for a second.
- **When G0D takes damage** (or reaches a damage threshold), all the mold grows back in fast: the board resets a little.
- (Claude) Thickness shown by character and color (`.` `%` `#`, dim to bright); a fresh, thick, moving patch = a node
  right under it. Tapping it pins the node for a second, so the chase is: spot the trail, tap to pin it, dig down before
  it moves on. 
- **The stolen `[#]` / `[$]` nodes sit still but still spew** (the user, 2026-10-30, not sure yet). (Claude: so they build
  the thickest mounds: a still, very thick spot = loot; a moving streak = a corp node.)
- **They spew in a radius:** a circle about 3 or 5 wide, not a single spot, and the overlay is feathered at the edges.
- **Its name: M0LD** (the user, 2026-10-30): digital mold, spelled with a zero in the game.

**G0D FIGHT: the mold steals, and HANDS OFF** (the user, 2026-10-30)
- **The mold reaches for your INT and credits:** it grows up toward their readouts. Tap it to make it dissipate. If it
  gets there it **steals** them.
- **What it steals is in the network:** burst the mold open and the nodes floating underneath hold it, `[#]` (INT) and
  `[$]` (credits). Tap them to get it back.
- **HANDS OFF, G0D's eye attack:** the build-up is more eyes: one appears, then another... As it opens, everything
  (the mold, the network nodes) turns shades of **red** for a few seconds: not a time to tap. It plays with the mold:
  while the eye attack is going you can't tap the mold away, so it creeps up on your INT and credits.
- **Colors say when:** the real eye, opened by breaking its network node, is **blue** (safe: hit it). Red = hands off.
- **The counter:** while it's charging, find the eye-reveal node and tap it: the attack is stopped, and one of the eyes
  turns into the right (blue) eye.
- **Two beats** (the user, 2026-10-30): **the charge** (the eyes appearing, the red fading up) does no damage. A warning
  shows in the terminal, if you can see it: if the mold isn't covering the terminal. **The burn** (all red): every tap
  costs INT.
- **Stolen INT / credits don't carry into the last stand:** it doesn't matter if you got them back; you shouldn't need
  them there.

**G0D FIGHT: dying in it** (the user, 2026-10-30): **die and the fight restarts** (not the run). Going back through
heaven's network and the maze again isn't fun, and by then they've likely played it a few times already. (Claude: you
restart with the INT / credits / mods you had walking in; the wake-up scene gets shorter on a retry, tap to skip. So each
stage is its own checkpoint: a wrong maze path sends you back to the maze's first layer, a G0D FIGHT death to the fight's
start, a failed final stand replays the final stand.) No cashing out in the G0D fight (the user: no reason to bank;
they'll have plenty of REP by then). They can still quit from the menu.

**G0D FIGHT: it dies (and doesn't)**
- The last eye tap: the mold spills out and falls away, and you see the network layer under it clearly; then that
  crumbles. The eye looks around frantically as its sector falls apart. A last threat as the eye fizzles out.
- The layer area fades to dark, then the header and footer: the screen goes black.
- **G0D BREACHED** comes up like the regular success screen and starts to animate in, but about 20% of the way the
  animation glitches and freezes. In the middle a little mold appears and spreads fast over the whole screen; G0D's
  health bar comes back and fills up. The terminal: a new threat ("you are just meat").

**G0D FINAL STAND**
- Pretty easy: a quick-time event. The mold fills and spreads out, and under it is the network again.
- The mold is just a transition here: sparse bits, nicely animated (z-translated noise, maybe).
- Instead of corp nodes, the nodes are all eyes `(@)`. Hitting the right eye destroys it and damages G0D.
- **No mixed messages** (the user, 2026-10-30, after HANDS OFF made red eyes the ones not to tap): the last stand is
  tapping his eyes to defeat him, and it has to be clear it's safe to tap them now: the eyes are the safe color (blue,
  like the real eye in G0D FIGHT), never red.
  Ways to do it (the user, 2026-10-30, the blue-is-hit rule carried through): (a) all the eyes blue; (b) red and blue
  eyes, and each blue one you destroy turns another red one blue, one at a time; (c) every eye cycles red to blue and
  you tap it while it's blue. (Claude: b and c mix well: eyes cycle, and destroying one makes the rest stay blue a
  little longer, so it speeds up as you win. Tapping a red eye costs time on the clock, not INT.)
- A timer: POPS or d0g, "he's trying to escape to another sector, we must stop him". Not all his eyes in time = fail;
  a fail replays the final stand.
- Take out all his eyes: a last threat ("there will be others"), more death animations. The screen doesn't go to black:
  it's all messed up from the fight.

### After the final stand
The ending, the rewards for beating the game and the rest of the end game: **docs/ENDGAME.md**.

### Settled 2026-10-30 (the user)
- **The final stand: the cycle.** Every eye cycles red to blue, tap it while it's blue; they go **in order**, so it's
  still one at a time. Not too hard, but stressful: whatever cranks the urgency and makes it feel dangerous.
- **The mold only goes after your health** (no mods: THE GRAB is out). That's the real danger. You see it take your
  money first, then maybe realize it's after your health too.
- **The eye-reveal node looks like THE WATCHER glyph** (Claude's pick, the maze's last answer). It animates and looks
  around; the o turns to @ when it's angry or charging; it can be smaller, just (o), as it animates up or takes damage.
- **G0D's lines:** Claude writes them. As its health gets low, its data falls apart: random facts,
  and it starts sounding like corps you've fought (MEGAMART: "everyday low prices. everyday."; NIMBUS's forecasts:
  "70% chance of ICE.").
- (Old, from the face fight: G0D's tell, Claude's difficulty levers. Superseded by G0D FIGHT.)

## Knowing you're on a quest, and getting back on it (Claude's ideas, 2026-10-28)
**Knowing:**
- The DISC's drop is its own moment: a quest-color pop (not the usual loot pop), then POPS calls right away. The call
  is the "quest started" beat. Terminal: `QUEST: <name>` in the quest color (like the FEAT line).
- A **QUESTS** tab on THE BOARD: each quest's current step as a plain objective ("beat the sector boss, then cash out
  with the DISC"), and the steps done. A `*` when a step is new.
- In a run: what the step needs is marked: the DISC glows in its slot; the sector boss on the map gets a quest mark
  while you carry it; the UPLINK's CASH OUT button says "+ bring POPS the DISC".

**Getting back on:**
- Steps are saved for good: dying never undoes a step, only the run's part of it (the DISC you were carrying).
- Lose the DISC (died with it, sold it, trashed it): it can drop again, more likely for a while. POPS: "you lost it?
  there's another copy out there." Trashing it could ask first, or it can't be trashed.
- POPS checks in now and then: at the start of a run with a step pending (not every run), or when you're somewhere
  that matters (the UPLINK). The hints get plainer the longer a step sits.
- Quest seeds live on THE BOARD (a "play the d0g seed" button), so nobody has to remember them.

## The G0D.exe quest: the cult, HELLO WORLD (Greg, meat notes 2026-11-22; the plan 2026-12-06)
How you get G0D.exe (BACKLOG section 3) for real. "The plan" is where it's heading (Greg, 2026-12-06: "these ideas are
all pretty solid, we should move them out of the maybe and towards the real quest"). The notes under it are the
2026-11-22 ones, as he wrote them: where the plan differs, the plan wins.

### HELLO WORLD, the outline (Claude, 2026-12-09; Greg's notes on it, 2026-12-09)
The quest end to end, with the cutscenes. **Greg's notes on the first outline are decided** (Greg, 2026-12-09) unless
they say maybe. Where this differs from "The plan" or "The quest's story" below, this wins.

**0. The hook (already in the game).** The end of H3AV3N (G0D IS DOWN): G0D's code breaks into a million pieces and
scatters across the net. Those pieces are the DIVINE letters, still out there. Nothing more needs saying.

**1. The call, then CUTSCENE 1: the setup** (on the pier: b0y is out with POPS). Once you've beaten G0D and reached
SYSOP, b0y calls. The call only starts the quest; it goes into a cutscene that sets it up:
- The cult has started finding the DIVINE letters around the net and putting them together, or something nefarious.
- They're using tech from the heaven seed (the vacuum, and G0D'S EYE).
- You go back into heaven (the sim) to find out what that tech is.
- You come away with: the quest.

**2. G0D'S EYE.** Beat G0D 10 times in the heaven sim (once more if you already have 10). You get the eye.
- **CUTSCENE 2: the eye** (a call or a cutscene). b0y and/or POPS look the eye over and work out what it is:
  - Slot it in your deck (power 1 for now: "The holes, settled"). It lets you see and track the DIVINE pieces.
  - LIMBO: where the corrupted corps are. Old code shed from corps, a soup of corp data: not deleted, just abandoned.
  - Its corps aren't like normal corps: they're fractured amalgams, and each layer can behave very differently.
  - Follow the route (or whatever they call it) to find the letters. Then they send you in.
- You come away with: G0D'S EYE (a BOSS chip). Slotted, DIVINE letters can drop.
- **Decided: the eye shows the route.** Not just lines on the sector: an effect or animation that makes the symbol.
  And each sector opens with a sector event that shows its route, a sigil, as simplified ASCII.
- Maybe another word than "corrupted" for LIMBO's corps (Greg is OK with corrupted; ideas in "Holes", below).

**3. LIMBO.** A quest seed, a mesh map (every node links to the ones beside it). Each sector has a route: on it with
the eye slotted, DIVINE letters drop, generously; your trail goes red while you're on it. G0D.exe can come, but every
corp counts as unknown. Endless (no final boss). Its corps are chimeras, in a sea of orphaned code.
- **At the start, b0y calls** with a short briefing on the route: follow it to find the letters. You can stray, but
  you won't find any letters off it. Find 27 letters to make the chip (or "module": a name, below).
- **The corps:** each layer has a different corp's tells. Their logos are corrupted amalgams of other corps' logos,
  animated and glitchy, and their names are weird mixes. Their icons on the map get the same effects: letters
  swapping and changing, glitch over the top.
- **The glitch effects:** make some new glitch FX first (engine/fx.js, data/fx.js), before worrying much about the
  look. For now: LIMBO's corps all get the same or similar effects, and so does the cult fight, where they belong.
- You come away with: 9 G, 9 0 and 9 D (27: the chip).

**4. CUTSCENE 3: the next step** (over the phone; b0y and POPS still on the pier). b0y says what's next: craft the
module at a KILN. The cult already has one you can hack into. They're still doing something in there that he can't
quite make out; they seem to have a hardline into LIMBO, for some reason. Once you've crafted the module, you should
see what they're doing. He doesn't say they're fishing, just that they're doing something important, but you can
hear the pier over the line.
- This takes the place of the vacuum code cutscene ("The quest's story"): the vacuum is explained after THE KILN.

**5. The cult's seed** (no name yet; L4Z4RUS, after their business plan, is an idea). One sector, two nodes: THE KILN,
then the cult. Since there are only one or two nodes, they can be bigger and special looking: more art than letters.
- **THE KILN:** like the WORKBENCH, but more interactive. Maybe you have the keyboard, but it's more than "type G and
  a G appears": a timing game or a puzzle. No shredder, maybe no LOCKER. Maybe a book of its own, with one recipe.
  During the quest you can't leave it until you've crafted the module.
- **CUTSCENE 4: the module goes in** (a call from b0y once you've crafted; maybe the scene shows the module slotting
  into your deck). He explains:
  - You still have to bind it, and something is interfering. It still works, a little, and it learns what you do.
  - The cult looks to be harvesting corps and code straight out of LIMBO. That can't be good: stop them. It's likely
    what's stopping the binding.
- **The fight:** you leave THE KILN's node for the cult's, and stage 0 starts ("The story beats" has the dialog).
  - Stage 0, THE PASSWORD: break their door. Training: you can't lose. The raw chip learns words.
  - Stage 1, THE REAPING: the corps come up the route; trap their tags till the cult's G0D is empty, then bind yours.
  - Stage 2, THE WALL (a placeholder name): the priest himself.
  - Lose stage 1 or 2: CONNECTION TERMINATED with b0y's tip; that stage starts again, and G0D.exe forgets the words
    it learned in it.
  - The fights don't spend your letters (b0y says so).
- **CUTSCENE 5: the end.** Your module is bound now. They explain G0D.exe, and wrap up anything else:
  - Maybe you're back at the pier, and it ends with POPS catching a DIVINE fish.
  - With G0D'S EYE, maybe DIVINE things show up in the normal game now.
  - The module can be tuned (what that means is to be decided; the cutscene doesn't try it). If it's complex, maybe
    a mini training the first time you go to your deck after. Greg thinks it's a popup like the CPU's, where you
    choose a few settings. They don't need unlocking.
  - Now that it's bound, it's limited: 500 clicks. Then you craft another at THE KILN, and they give you the KILN
    seed (solo).
- You come away with: the real chip, as G0D.exe, with about 500 clicks; crafting G0D.exe gear from DIVINE letters
  (they keep in your LOCKER; also a very rare market or fishing drop); maybe a G0D.exe gear in your LOCKER; a FEAT;
  the KILN seed. The cult's seed stays, to craft there and fight again.

**6. After.** The normal sectors get routes: on one with the eye slotted, DIVINE letters can drop.

**The fight's own moments** (besides the cutscenes above):
- The story beats: drafted on the lab page ("The story beats", below). b0y's stage 0 card says what CUTSCENE 4 now
  says (the chip won't take yet; someone's binding one): cut it down when the words get done.
- Stage 0 into 1, the vault door (Greg's idea, not built): the three passwords slide back on and cross like a vault's
  bars, lock, and G0D.exe types them into the door; the altar parts, or rebuilds itself into the shredder.
- Stage 1 into 2: the shredder breaks into the wall's junk after the priest's lines.
- Stage 2's end: his head comes apart (won), every key flies loose (lost); placeholders on the page.
- The background livens up near each stage's end (later).

**The holes, settled** (Greg, 2026-12-09, answering Claude's list):
- **Decided: ORPHANED and CHIMERA.** LIMBO is orphaned code (shed by corps, abandoned, not deleted); its corps are
  chimeras (made of other corps). These replace "corrupted" for LIMBO.
- **Decided: the cult's hardline into LIMBO has a vacuum on it,** sucking the chimeras out of LIMBO. So stage 1's corps
  are LIMBO's chimeras, with their glitch look, and the stairs are the route you walked there. (This replaces "not
  from LIMBO" in "The quest's story".)
- **Decided: LIMBO is endless.** Some sector events may happen there; not sure which yet.
- **Decided: you keep the letters** as you get them. They're comps: they show on the WORKBENCH's keyboard, but you
  can't craft with them till the quest is done, or at THE KILN.
- **Decided: b0y calls as soon as you have the goal** (9 of each), on that corp's rewards screen, since that's where
  the letters are given. That's CUTSCENE 3.
- **Decided (Greg, 2026-12-09, changed the same day): G0D'S EYE takes power 1 for now.** He first said none; it
  probably should take some. What it should really take is sorted later.
- **Decided: the 10 G0D kills need no reason in the game.** "Beat G0D a bunch and work out the tech" is the insight.
  Maybe you get pieces of it in the lore, but nothing to track or show. (It's a sim anyway.) There's no 10-win feat
  now: G0D SLAYER is 1 win (data/feats.js).
- **Decided: later modules come out of THE KILN bound.** Only the first needs the fight.
- **THE KILN's game: mockups first.** Till then, the plain version: three 3x3 letters, and you fill them all in with
  your G, 0 and D. THE KILN's own design (its screen, the mockups, later recipes) is docs/KILN.md.
- Dropped (Greg, 2026-12-09): the priest falling into the shredder, and the untimed first stage, because stage 0
  already is that.

- **Decided (Greg, 2026-12-09): the module is the NPU** (a neural processing unit: the real part that runs AI). Where
  this doc says "the chip" for G0D.exe's, read the NPU. (KERNEL, SIGIL and CORE were taken.)
- **Decided (Greg, 2026-12-09): the route is THE ROADMAP** (the cult's plan, drawn through LIMBO; the eye shows it).

- **Decided (Greg, 2026-12-09): the cult is ASHLAR** (the Masons' dressed stone). It frames them as Masons, easy to
  make fun of and weird, and stage 2 builds a wall. **Greg's picture:** they sit by a wall that separates LIMBO from
  the rest of the net, and that's where their hardline sucks the chimeras out. (The Mason ideas: "Names and
  references".)

- **Decided (Greg, 2026-12-09): the priest is HIRAM, GRAND WARDEN OF THE ROADMAP (GWR).** Hiram Abiff is the
  Masons' murdered master builder of Solomon's Temple: killed for the master's word, which was lost with him, and
  every Master Mason is "raised" acting out his death. A builder, a lost word, raised from the dead: the quest's
  themes. (Grand Warden is a real Grand Lodge title.) Where the docs and the lab page say THE HIGH PRIEST, read HIRAM;
  the lab page's popups change when the words get done. Dropped: DOUG.

- **Decided (Greg, 2026-12-09): the cult's seed is THE WALL** (the wall between LIMBO and the rest of the net).
  CUTSCENE 3, where you get the seed, mentions it: ASHLAR has set up a node right on the wall, and they have a KILN.
  Dropped: L4Z4RUS for the seed (LAZARUS stays their business plan). Stage 2's placeholder name, THE WALL, needs
  another now.

**Greg's answers, round 2** (Greg, 2026-12-09, to Claude's numbered questions; decided unless they say maybe):
- **The names:** the seed is leet: **TH3 W4LL**. Stages may not need names; if one does, stage 2 is **HIRAM**.
  HIRAM's face stays THE THIRD EYE for now (Greg may tweak it before the fight goes into the game).
- **The wall:** CUTSCENE 3 mentions it, where it says where ASHLAR is. Maybe it shows on TH3 W4LL's map; it doesn't
  matter. Walls or bricks can be in the cult fight's background noise.
- **ASHLAR in LIMBO:** they don't show there.
- **LIMBO's chimeras:** each layer is a random corp from any corp, lower-level corps more common, as in the regular
  sectors. Not quite 100% random: 2 or 3 of the same corp in a row can happen. **Check first** which corps won't work
  in the mix (a corp whose rules lean on another layer, or on the map).
- **Sector events in LIMBO:** OK if they don't get in the way of the map or THE ROADMAP. (LIMBO's nodes all link, so an
  event can't break the layout.)
- **G0D'S EYE drawing THE ROADMAP:** a flash when the sector opens, then it comes back every few seconds. Greg pictures
  a trail tracing up and through the sector.
- **Each LIMBO sector ends in a chimera** (maybe a boss, maybe just a normal chimera), with an UPLINK after.
  **Chimeras' rewards are all over the place:** they can be anything.
- **The chimeras' look** (Greg, 2026-12-09, after the first try of batch 1's effects):
  - **Decided: keep the weird mashed names** (SEEKYTEDATOR, CHAEAEHARBOR): "that's the idea".
  - **A layer's palette:** it could change to that layer's corp's palette (the corp whose tell it has), or maybe any
    palette. (Batch 2 tries the tell corp's first.)
  - **The map code's chip:** its background colors garbled too, any colors back there. Its letters step through all
    the parts' codes over time, with digits thrown in (not the map's own marks). (FX.iconMix.)
- **The chimeras, how they work** (Claude, 2026-12-09; engine/chimera.js):
  - A chimera is a corp node with `node.chim`: the corp each layer plays as. 2 or 3 corps (its parts), picked by level
    like the map's picks; each layer one of them at random (2 or 3 of one in a row happens), every part on at least one.
    The boss layer's corp is the node's corp, so the rewards, the breach (and OMNI's pool) and the codex go to it.
  - Each layer swaps in its corp, with that corp's clock, pay, tell, SIGIL mark, node count (+/-) and palette. The
    music and the layer's rules follow it. The HUD, the map card, the intro and the rewards show the chimera's name.
  - **Checked (Claude's audit, 2026-12-09): no corp breaks as one layer.** The fixes it needed are in the swap: a
    clock and pay per layer (CHRONOS, CHANNEL 9, FOSSIL, RYDR...), the carry not crossing corps (GENCORP after SPECTRA
    crashed), MIRRORLINE reading where the last real node ended up (after a mover), BLACKOUT's palette.
  - **Left out of chimeras for now** (what they do spans the whole corp): CHUCK E CACHE (its tickets cash out at its own
    end), SAFEHARBOR (its premium is charged as you go in), HALFLIFE (its radiation settles at its own end), MONTY (its
    prize wants its own boss). Each could come back with a fix.
  - Odd but kept: LEXICON, KERNING, PARCELNET and COLDBREW go by the layer's number in the corp, so as a later layer
    they start further along. The codex marks only the boss corp as found.
- **The NPU's tuning:** start with the old settings (does it fish, cash out after sector 1, go after corps it doesn't
  know). **It's locked in:** it can't be unslotted. It decays as its clicks go, and when they're gone it looks
  unslotted or greyed out; a run to THE KILN charges it back up.
- **THE KILN:** the same screen in TH3 W4LL and in the solo KILN seed, for now.
- **How TH3 W4LL is built** (batch 6, engine/wall.js): one sector in a line up the middle: the public net, THE KILN
  (step 2), ASHLAR's node (the sector's top), the two drawn as art on the map. THE KILN's plain screen: three 3x3
  letters, G 0 D, each of their 9 pieces filled with one of your DIVINE letters, bottom up; at 27, FIRE IT, and they
  become N P U. No leaving till then. ASHLAR's node is a placeholder till the fight (batch 7).
- **How the NPU works** (batch 8, engine/npu.js; Claude's picks marked): save.npu is { at, bound, slotted, left, max }.
  THE KILN's first firing makes it unbound. Beating HIRAM (stage 2, at ASHLAR's node) binds it with 500 clicks
  (Claude's pick: the end of the fight, not stage 1's card). Its card in the G0D socket slots it, for good. G0D.exe
  spends its clicks across runs and the run counts; empty, it stops and the gear stays. Each later firing adds 500
  (no cap). The gear: one G, one 0, one D, at the WORKBENCH or THE KILN's button. **Decided (Greg, 2026-12-09):**
  at the WORKBENCH you spell G0D with the DIVINE letters in the slots (batch 8b, v16.85: engine/bench.js's 'g0d'
  word; the DIVINE keys put their letter in the slots once the NPU is in your deck, and G 0 D typed while you're
  spelling it are the DIVINE ones; no *; a wrong order spends nothing).
  Greg OK'd the other picks: 500 a firing, no cap; TH3 K1LN; binding when HIRAM's beaten. The solo seed is **TH3 K1LN** (Claude's pick): THE KILN at the sector's top, leaving it jacks out. The
  tuning popup's settings: speed, popups, new corps (hand back / go on), sector 1 (cash out / push on), workbench,
  piers.
- **The cutscenes:** who's in them as Claude guessed (1 and 2: b0y and POPS on the pier; 3: b0y on the phone; 4: b0y
  on the call; 5: everyone on the pier). **Work in player dialog options:** for flavor, or to get more about things.
  When b0y tells you about ASHLAR, maybe art of HIRAM at a pulpit, followers below him.
- **CUTSCENE 5 ends it.** It hints at DIVINE rarity, nothing more. Maybe a DIVINE mod later.

- **How it's wired** (batch 9, v16.85: engine/quests.js helloStart...; data/quests.js QUEST_INFO.hello, hello1 to
  hello5). The steps: THE PIER (b0y's call once you've beaten G0D and THE BOARD is at SYSOP; CUTSCENE 1), G0D'S EYE
  (H3AV3N; G0D wins to 10, or one more than you had when the quest started: THE BOARD counts them), WHAT HE SAW WITH
  (b0y calls once that run's over; CUTSCENE 2), LIMBO (his briefing at the run's start, or, with no eye slotted, how to
  see; your letters show on THE BOARD), TWENTY-SEVEN (his call on the rewards screen of the 27th; CUTSCENE 3), TH3 W4LL
  (THE KILN; CUTSCENE 4 plays as the NPU comes out), ASHLAR (beat HIRAM: bound; b0y calls), BOUND (CUTSCENE 5), done.
  The rewards at the end: a G0D.exe gear in your LOCKER, the feat HELLO WORLD (title G0DFATHER, Claude's pick), and
  TH3 K1LN opens. LIMBO opens at its step, TH3 W4LL at THE KILN's, TH3 K1LN when it's done (?dev=1 opens them all).
  The cult fight's cards and asides are told once ever (save.cfTold); HIRAM's flashes every fight. The cutscenes are
  plain frames with placeholder ASCII and Claude's first words, with choices: a menu in 1, 2 and 5, a one-shot in 3.

### The plan (Greg, 2026-12-06)
**When it starts.** **Decided:** you've beaten G0D and reached SYSOP. Then POPS calls.
**Decided (Greg, 2026-12-09): the quest is HELLO WORLD** (the first thing a new program says: G0D.exe's birth).
**Decided (Greg, 2026-12-09):** it's b0y's quest. He calls, not POPS (off fishing with POPS). His call starts it and
goes into a cutscene that sets it up; more calls and cutscenes along the way ("HELLO WORLD, the outline", above).

**First: G0D'S EYE.** **Decided:** it's the first thing POPS sends you for, once you're ready for the quest. You need
it to see the DIVINE letters. Beat G0D 10 times in the heaven sim (once more, if you've beaten him 10 times already),
and you get the eye (a BOSS chip: docs/DECK.md).

**LIMBO, the seed where you find the DIVINE letters.**
- **Decided:** a quest seed, **LIMBO**. Every node on its map links to the ones beside it, diagonally and up and down
  (a mesh, not the usual map), so you can go almost anywhere.
- **Decided (Greg, 2026-12-09, batch 3): no going down, for now.** You move up (straight or diagonal) or sideways, never
  back to a node you've cleared. Going down, or travelling to any node you've unlocked, waits (BACKLOG); if it comes,
  it should maybe come to every sector, not just LIMBO. Going backwards can get you stuck: that needs solving first.
- **The ritual route:** each sector has a route through its nodes, its own as you go deeper. **Decided:** while the
  node you came from and the node you're on are both on the route, a DIVINE letter drops. Off the route, none. You
  need **G0D'S EYE** slotted too (Greg, 2026-12-09: no drops without it, even while it's being built).
- **Decided (Greg, 2026-12-09, batch 3): the drops are generous.** Every step on the route gives a letter (100%, not the
  20% this said before), and a letter can also turn up as one of the picks on the rewards screen. Each letter is the
  one you have fewest of (G, 0 or D), so you never wait on the last few D's.
- **How it's built** (batch 3, engine/limbo.js): each sector is four rows of three (two chimeras and a stop a row, the
  usual rest stops) and a chimera boss, every node linked to the three above it and the two beside it. THE ROADMAP
  starts at the sector's start, goes up a row at a time (straight or diagonal), and now and then (35%) takes a sideways
  step in a row; it ends at the boss. A stop on it gives its letter as you get there; a corp, when you beat it (its
  rewards screen says so: "+ DIVINE D   have: G 3  0 2  D 3"). A third of those corps also offer a DIVINE LETTER
  pick. Your letters live in the save (save.divine) and show on the WORKBENCH's SPECIAL row in a dark red; tapping
  one says they only work at THE KILN. No sector events. The run is practice.
- **You know you're on it:** your trail on the map goes DIVINE red instead of its usual color, maybe with a sound on a
  route node.
- **How G0D'S EYE shows it** (batch 4, engine/limbo.js): each LIMBO sector opens with THE ROADMAP's card, in the
  SECTOR EVENT card's frame in DIVINE red: the sector's route as a sigil (the boss `#` on top, the route's nodes `o`,
  the others `.`, its steps `|` `/` `\` `-`, you `@` at the bottom), then "the cult walked this way. step where they
  stepped." Once it's closed, the eye's trail runs up THE ROADMAP on the map, start to boss, a bright head with a red
  tail (1.4 seconds), and again every 5 seconds. The links you walk stay red; the rest keep their usual color.
- **The chip** (batch 4): G0D'S EYE is a BOSS chip, DIVINE, power 1 (data/chips.js EYE). A G0D win gives it once
  you've won 10 times, while HELLO WORLD is on its `eye` step (so once more, if you had 10 already). Till batch 9
  wires the quest, nothing reaches that step: THE SHELL's `give.chip EYE` or the dev menu's `[G0D'S EYE]` stand in.
- **Decided (Greg, 2026-12-09): a chip costs 9 of each letter** (9 G, 9 0, 9 D: 27 in all, the same as the cult's
  bench in stage 1, three 3x3 letters). So the drops are generous while you're on the route.
- **Decided (Greg, 2026-12-09): G0D'S EYE shows the route,** as an effect that draws the symbol, and each sector
  opens with a sector event showing the route as simplified ASCII ("HELLO WORLD, the outline", above).
- Dropped: the route as a gear or an UPLINK reward, because the eye shows it (Greg, 2026-12-09).
- **Maybe endless:** no final boss in LIMBO. You go as deep as you can.
- **Its corps are stacked** (Decided): every corp in LIMBO is a corrupted amalgam of others, each layer a different
  corp's rules (maybe its palette too). Their logos are glitched mashups of other corps' logos.
- **G0D.exe in LIMBO:** you can bring one, but every corp counts as unknown (they're corrupted), so it only guesses. LIMBO
  is a seed, though, so its answers are the same every time: you can learn them.
- **After the quest:** the normal sectors get routes too. Follow one with G0D'S EYE slotted and you have a chance at
  DIVINE letters there.

**THE KILN, the chip and its clicks.**
- **Decided:** G0D.exe is a **chip** you craft at **THE KILN** (a fancy WORKBENCH, in a seed; it may craft other things
  later), from DIVINE letters: more than one G0D, maybe 3 of each. You slot it into your deck: the G0D socket (docs/DECK.md
  "The G0D socket").
- **Decided (Greg, 2026-12-09):** out of THE KILN it's just the chip, not G0D.exe yet: the fight's binding makes it
  G0D.exe ("The quest's story", below).
- **Decided (Greg, 2026-12-09): what winning the fight gives** ("The quest's story", below, has it all): the real chip,
  with about 500 clicks, and you can craft G0D.exe from then on.
- **The gear:** crafting the chip may also put a G0D.exe gear in your LOCKER. With the chip in, you can craft more
  G0D.exe gear from G, 0 and D at a WORKBENCH or THE KILN.
- **Clicks:** a new chip holds about 500 clicks. Every G0D.exe gear you use spends them, across runs. When they're gone,
  you go back through LIMBO for letters and to THE KILN for a new chip. Crafting a chip when you have one adds about 500.
- **Tuning it:** the chip has a menu to set how G0D.exe plays: does it fish, does it cash out after the first sector,
  does it go after corps it doesn't know, and so on (maybe for REP). Its dev settings today (engine/g0dexe.js g0dxCfg)
  are a start.

**The cult's fight: a seed of its own.** **Decided (Greg, 2026-12-06):**
- A quest seed named for the cult (CULT till it has a name): one simple sector with two nodes. The first is THE KILN,
  where you craft the G0D.exe chip. The one after it is the boss fight (the typing fight: "The notes", below).
- You don't need mods or gear there: it's all crafting.
- Beat it and you get a **KILN seed**: just THE KILN, no fight, to craft at whenever you like. The cult's seed stays,
  so you can do the fight again.

**Still open:**
- The cult's name: a brainstorm (the ideas so far are in "Names and references").
- How the cult shows up in LIMBO, if it does.
- (Settled 2026-12-09: 9 of each letter for a chip; DIVINE letters are a very rare market or fishing drop; the eye
  shows the route.)
- Dropped: G, 0 and D hidden outside the game (the URL, the console, offline), because LIMBO is where the letters come
  from now (Greg, 2026-12-06). Hiding things outside the game is kept for something else (BACKLOG section 4).

### The fight's stages (Greg, 2026-12-06 and 12-07, from the mockups)
The fight is stages, and the leader (the "little guy") is on top in every one: he's who you're fighting.

**Stage 0, THE PASSWORD: the training in typing.** The pick: docs/mockups/cultfight_stage0_v5.html (v1-v4 lead up to it).
- **Decided:** a password stands down a channel in the middle, its letters blank: 2x2 chips, drawn the WORKBENCH's way
  (engine/bench.js benchBlock + drawPiece). A cross word comes across it, crossword style, one of its letters on a
  blank. Type the word and that letter locks (quest purple). Too slow: the word goes, no penalty, and another comes. A
  wrong key unlocks one of your letters. Three passwords open the lock.
- **Decided:** the password is holy and ominous (SACRIFICE, OFFERING, TRIBUTE, DEVOUR, OBEY, WRATH, ATONE...; not
  MERCY). Which one doesn't matter, so they can come round again on another run. The cross words are corpo speak,
  long and short mixed, 3-letter ones and abbreviations too (ROI, KPI, CTO, BANDWIDTH, STAKEHOLDER, ONBOARDING...).
- **Decided:** the cross words look like stage 1's words (white on a faint plate, filling cyan as you type), so this
  stage teaches them. Not the keys' colors.
- **Decided:** it teaches G0D.exe too: a word you've typed once, it learns; when it comes back it's red, and G0D.exe
  types it for you (mockup v4 take 3).
- **Decided:** the channel slides left or right so a long word fits on screen (a chip every 3 cells: the channel's x is
  as near the middle as the word allows).
- **Decided:** a textured background (stage 1's wall: a few `░ . :` in dim).
- **The top: THE ALTAR.** Three candles each side are the passwords: a pair goes out (outer first) each time you solve
  one. On the altar, a stone bust of the leader (not the man himself), eyes lit when it speaks. The altar shows no
  password (it's on screen already).
- **The bust's lines are corpo scripture** ("THE QUARTER GIVETH AND TAKETH", "BLESSED ARE THE MARGINS", "PER MY LAST
  PRAYER", "THY WILL BE DELIVERABLE"), one line under the altar, plus lines for a lock, a wrong key, a word missed.
- Greg liked the words coming on from the sides, slowly (v1's THE SLIDE).
- Dropped for now: v3's dial (the alphabet, a needle on the next key). Greg liked it but couldn't see how it works.
- Dropped: a word-solving (Wordle) puzzle; the password is typed, not guessed.
- **Decided (Greg, 2026-12-07):** stage 0 is training for now: you can't lose it. It hands over to stage 1 (the lab
  page stops on a "stage 0 done" screen for now). It takes the drawn keys and a real keyboard both.
- **Decided (Greg, 2026-12-07, after playing the lab page):** the pacing is about right.
  - A cross word's chips touch (one every 2 cells, no space between): the long words were too long.
  - What moves breaks the grid: a word eases in (fast at first, slowing as it lands; a little faster than before),
    and the channel eases when it shifts.
  - Words come from both sides for now. Greg wonders if they should always come from the right, so you can read them
    as they come in (a knob on the page).
  - G0D.exe types very fast.
  - While a red word (G0D.exe's) is up, another white word comes for you. The rule: you type the white words.
  - A word you're too slow for breaks up where it stands (its letters go one by one, in a random order), so the next
    word can come on. It doesn't slide off: one sliding off crossed a word coming on.
  - Words never cross: a row stays taken till the word on it is all gone.
- **The cursor, ENTER and DEL** (Greg's idea, 2026-12-07; on the page to try): when there's more than one word you
  could type (stage 1 will have that), a cursor marks the one your keys go to: a `>` in the cell left of the word
  (Greg wasn't sure of the outline, which hid the time bar; the outline and a thick accent time bar are still knob
  choices). ENTER (back on the keyboard; Tab on a real one) moves it to the next word down, the bottom one wrapping to
  the top; DEL moves it up, the top wrapping to the bottom (DEL can't delete: every letter typed is right). When you
  finish a word, the cursor goes to the word with the least time left. On the page, up to 3 white words at once (Greg:
  "triple it"; a knob up to 9; the password's open letters cap it), and a word's first letter can move the cursor too
  (a knob).
  - **The password moves on its own** (Greg's idea, 2026-12-07, to make the screen more active; on the page to try):
    with 3 words up the screen was rarely empty, so the channel hardly moved. Now it holds still a few seconds, gets
    ready (it picks where it goes next, and only words that fit both there and where it is come on, so they're
    short), then slides there with every word on it (each pinned at its crossing letter). Then long words can come
    again. Its stops are over on the other side of the middle, not all the way out. Over on the right, only words
    whose crossing letter is near their end fit, so that comes from the fit rule, with no extra picking. Knobs: on/off,
    the hold, the getting ready, how far it reaches.
  - Greg isn't sure a wrong key should clear the word you're on. To try: a wrong key keeps it (the password still
    loses its last letter), and moving the cursor off a word you started clears it (both knobs).
- **The screen** (36 x 38 cells): row 0 the NeoN+1 line, rows 1-5 the altar, row 6 the bust's line, 7-27 the field, 28
  the channel's track, 29 G0D.exe's line, the keyboard the bottom 8 rows (3 rows of keys, no number row).
- **The lab page:** dist/lab/cultfight.html (docs/LAB.md). Its rules are `makeSim` in it; the knobs on the page are
  the numbers still being tuned.
- **In the game** (stages 0 and 1): engine/cultfight.js has the rules (the lab's sims, `cfSim0` / `cfSim1`),
  engine/cultfight_view.js the screen, data/cultfight.js the numbers (`CULT`, the lab's knob defaults) and words. It
  paints its own screen in the game's frame, the way SNEAKERNET does, so the game's menu and overlays land on top.
  - **Decided (Greg, 2026-12-09):** the knobs' defaults are the numbers.
  - **Decided (Greg, 2026-12-09):** the fight has its own palette, fixed, BASIC for now (`CULT.pal`), not the
    player's: if we change the palette, we adjust the colors to work.
  - **Decided (Greg, 2026-12-09):** the fight's palette is its own, ASHLAR (data/palettes.js, `fight: true`), a copy of
    BASIC to tune on the editor's PALETTE tab. It's never offered to the player, even with CHROMATOPHORE
    (engine/core.js `playerPalettes`). The fight's own colors (b0y's blue, stage 2's pink and blue) are still in
    `CULT` (`boy`, `s2Atk`, `s2Def`).
  - **Decided (Greg, 2026-12-09):** one keyboard: the workbench's and the fight's are the same (engine/keyboard.js),
    the fight's with no number row and no counts. Its letters take the bench's rarity colors, not the mockups' table.
  - **Decided (Greg, 2026-12-09):** losing a stage goes the way the G0D fight's losses do: CONNECTION TERMINATED, b0y's
    tip, GO AGAIN starts the stage over (G0D.exe forgets what it learned in it).
  - The tags are the corps' names, first letter then consonants (AEGIS: AGS); G0D.exe knows the ones you've beaten.
- **For the merge** (what the lab page faked that the game has. All three stages and the story are in the game now,
  batches 7a and 7b, and the lab page is retired; kept as the record of how each fake was swapped. **Decided (Claude,
  2026-12-09, batch 7b):** the story's cards, flashes and asides are all the game's callouts (engine/callouts.js), not
  NEON popups or the cutscene player: a card holds the fight and shows a speaker's two lines at a time; stage 2's loose
  keys are engine/keyboard.js's; stage 2 kept only the options Greg picked on the lab page):
  - The keyboard: drawn by the page, 3 rows. engine/keyboard.js `kbGeom` / `kbDraw` always have the number row: they
    need an option for 3. Its keys' colors are a fixed table (the mockups'), not `letterChip` (the bench's recipes).
  - Keys and taps: the page's own listeners. In the game: an `inputLayer`.
  - The chips: a copy of engine/bench.js `drawPiece`, and benchBlock's bulbs when a letter locks.
  - The popups (between passwords, the done screen, stage 1's fizzle and ends): plain dev panels over the frame
    (docs/LAB.md). In the game: new NEON popups, a banner, or none.
  - The story beats (cards, flashes, asides: "The story beats", below) are dev panels too, their words in the page.
  - No sounds (a key, a lock, a letter lost, a word missed, G0D.exe typing, the candles going out).
  - The palette: picked on the page. In the game: the player's.
  - G0D.exe's learned words live only in the run. In the game they carry to stage 1 (it types the tags it knows).
  - The word pools and the bust's lines are in the page. In the game: a data file.
  - The random: the page's seeded `rng`. In the game: the run's.
  - The done screen hands over to stage 1.
  - The words and the channel move a fraction of a cell at a time (drawPiece takes a fractional cx already), with
    their own easing. In the game: engine/fx.js's easing.
  - The wrong key's shake is a copy of DENY (data/fx.js deny). In the game: `shakeNo`.
  - Stage 2's hit shake (S.shake) and the keyboard's red pulse are the page's own. In the game: engine/fx.js.
  - Stage 2's keyboard: knocked-loose keys are the page's (`kbCells`, the keys in cells). In the game: engine/keyboard.js
    needs loose keys (an offset, a turn, grey) and the empty slot.
  - Stage 2's pink (the attack) is a fixed color, not a palette role.
  - ENTER and DEL: kbDraw has both (`o.del`, `o.enter`); here they move the cursor, not delete or send.
  - The keys are easy to miss on a phone (Greg, 2026-12-07): small keys, no guessing at what you meant the way a
    phone's keyboard does, and the browser's address bar shrinks the page. Fix it on the game's keyboard once the
    fight is in, so this one is just a version of it.
  - A missed word's break-up is the page's own (letters go in a random order). In the game: maybe an engine/fx.js
    effect (SCRAMBLE's cousin).

**Stage 1, THE REAPING.** The pick: docs/mockups/cultfight_stage1_v4.html (LONG STAIRS TWIN), art in
asxii_art/cultfight_reaping_v01.asxii.json. The lab page's board as it is now (the bench, the hub): asxii_art/cultfight_reaping_v02.asxii.json, and stage 0's: asxii_art/cultfight_password_v01.asxii.json (2026-12-07; a chip is its letter in ▒). Stage 2's: asxii_art/cultfight_wall_v01.asxii.json (2026-12-08; a 2x2 letter is the letter four times).
- Corps climb two stairways to a machine at the top: the leader sits in its shredder on the left, the G/0/D tally on
  the right. Each corp carries a 3-letter tag; type it and its payload is trapped. Corps carry no G0D letters: the
  shredder picks a letter the cult needs. A full tally with half or more trapped fizzles and the cult tries again,
  faster; under half trapped, you lose; all trapped gives them a lame G0D.exe and you win the stage. G0D.exe types the
  tags it knows.
- Trapped is quest purple (or b0y's blue), not green. No typing line, no number row on the keyboard.
- Open: the words' look (all one color, filling in as you type, probably; not the keys' colors).
- **On the lab page** (dist/lab/cultfight.html, with stage 0; Greg, 2026-12-07, to try):
  - Tags stay 3 letters, one cell each (the plate look stage 0's words copy). The `>` cursor and ENTER / DEL as
    stage 0, and a tag hops a little when the cursor comes to it (stage 0's words too). The cursor goes through the
    white tags; G0D.exe has the red ones.
  - A tag you trap, G0D.exe learns, so any other corp with the same tag on screen turns red and G0D.exe finishes it
    (Greg's guess at what happens when you finish a word and its twin is still out there).
  - Corps move in steps, not all the time: ease along to the next turn, rest there (half a second), then on.
  - The routes are data (`ROUTES` in the page: a path is a door and moves like "across to x, up to y" or "4 stairs of
    3"; `mirror` adds the twin), so arrangements are quick to try. Three for now: LONG STAIRS: TWIN (the v4 pick),
    THE V, ZIGZAG.
  - The leader has no legs and no build count beside him: he walks back and forth in his cab. He's built as a
    character you put animations on (faces, bodies, animations as data: `LEADER`), since he'll get more.
  - Knobs: the route, the step speed and rest, how often corps come, what G0D.exe knows at the start, its speed, the
    trapped color, and the ones below.
- **Harder: the cult builds G0D, and you bind it** (Greg, 2026-12-07: v4's tally was easy, since G0D.exe learned all 16
  tags and did the work; on the lab page, replacing the tally and the fizzle):
  - **Every corp's tag** (80, from their names; letters only, since the keys have no numbers), so G0D.exe can't learn
    them all in one fight.
  - **The cult's bench:** G 0 D as three 3x3 letters in the machine's right cab, built a piece a cell (the bench's
    big letters). Some pieces are in at the start. A clean corp fills a piece; a trapped one blows a piece out. All
    27 in: they win. All out: the binding. (Dropped: a full letter locking, because a locked letter could never be
    emptied, so you could never win.)
  - **Corruption rises as their G0D empties:** a corrupted tag keeps hiding its letters, and G0D.exe can't read it,
    so it's yours. **Fast corps** (`»`) step quicker and barely rest.
  - **Overtaking** (Greg, 2026-12-07: fast ones got stuck behind slow ones): a fast corp held up only by slow ones
    hops over them, on an arc, to the first clear turn past them. It swaps places in the line.
  - **The hub** (Greg, 2026-12-07): a box on the board between the twin's tracks. The swarm comes out of it and
    the binding happens in it, so the board has a part that makes sense of both. A route's hub is data (ROUTES); a
    route with none (THE V, ZIGZAG) uses the middle of the field and the big panel.
  - **The swarm** (Greg, 2026-12-07): a knot of noise gathers in the hub, then 5-9 corps burst out and latch onto
    the nearest free cell on a wire (not by a door or the mouth), then go on like the rest (some fast, some
    corrupted). One comes right off the bat, 3 seconds into the fight, then one for every 10 tags you trap yourself
    (G0D.exe's don't count). **Decided (Greg, 2026-12-07):** by tags you trap, not by how empty their G0D is: trap a
    run of them and they all hit the shredder one after another with nothing the cult can do, so the cult answers
    with a swarm. (Dropped: one at half empty, because typing well he only saw it once he was binding.) Not during
    the binding.
  - **The burst knocks your trapped tags off** (Greg, 2026-12-07: "just the trapped ones... not all of them but
    some"): half of them (a knob), the nearest to the burst first. A knocked tag tumbles away and falls off the
    board, and blows nothing out.
  - **The binding:** in the hub: your G0D as three 3x3 letters (the bench's size) in G0D's ghost, the word under
    it a plate a letter, and how far along in the hub's border (`╡3/5╞`). Binding words come one at a time (BIND,
    FORGE, INVOKE...). Kept as a knob to come back to (Greg liked it, but the hub is neater): a big panel over the
    field with G0D in letters twice the size. Each right key lights a piece, so the words fill all three letters; the last one binds
    G0D.exe to you and ends the stage. Corps keep climbing and G0D.exe takes every tag behind you (the binding clears
    the corruption). One that gets through costs you a word (a knob). The G0D letters are never typed: no 0 key.
  - Greg's other ideas, kept for later: a rhythm (a letter lands only on the beat, say while a corp rests), and a
    trap zone (a tag can only be trapped on one stretch of the route).
  - **Decided (Greg, 2026-12-07):** stage 1 feels right as the lab page has it now: "nice and chaotic... not super
    difficult but it doesn't feel stupid easy either". Its knobs' defaults are the picks for now.

**Stage 2: next to talk over** (Greg, 2026-12-07: a fresh session for it). Nothing decided yet. What's on the table
from before (all ideas, none picked):
- **Mockups, round 1** (2026-12-07): docs/mockups/cultfight_stage2_v1.html, 10 live takes. Greg's asks: blasts are
  strong (they eat through about 3 layers of shield words), guns that move and fire straight down after a charge
  (the blast like SNEAKERNET's DRILL, bigger), only some words reflect, and the bounce is a wire trace (THE DECK's
  slot trails) up to his head. Five hit your G0D (Claude's idea: the letters you bound are the health, the golem's
  rubbed-out letter is the loss; Greg: they could just as well become the chip and go to your inventory), five hit
  your keyboard (Greg's lean; THE PULPIT and THE SERMON from cultfight_v2, THE HIGH PRIEST from cultfight.html).
  - The core choice in all ten: a plain word soaks 1 punch, a gold mirror word throws back what's left, and the
    newest layer is on top, so when and where you type the mirror matters. Only mirrors hurt him.
  - Greg asked how to make it more than typing fast. Each take adds one choice: mend or shield (THE MENDING),
    volleys on a clock where you give up a piece (THE QUARTER), G0D.exe banks your typing to strike or guard (THE
    CHARGE), read the head's drift (THE SERMON), shut an eye or let it fire into a mirror (THE HIGH PRIEST), he burns
    your most-used keys and only G0D.exe can type words with them (THE BURN), gun kinds and crates (THE STRAFE).
- **Layouts, round 2** (Greg, 2026-12-07: v1's takes felt samey; still layouts, no animation): docs/mockups/
  cultfight_stage2_v2.html. Heads that look more like a priest, or more priests: a bishop's mitre, a dark hood with a
  swinging censer (a gun he holds), a council of three (C.F.O., C.E.O., C.O.O.), a stained-glass saint whose halo of
  words is where mirrors come from, a high priest over a choir whose singers are the guns. Deep walls (8+ rows, like
  Breakout): a full wall whose holes keep their ghost words, four towers up to 11 tall, a brick bond, an arch-shaped
  window wall, and a Tetris wall whose gaps take words that fit. Greg isn't sold on DOUG as the name: the layouts say
  THE HIGH PRIEST for now.
- **Attack or defend, round 3** (Greg, 2026-12-08, after a brainstorm of other final stages he wasn't sold on):
  docs/mockups/cultfight_stage2_v3.html, still frames (the start and mid-fight) for 5 directions. Greg's direction:
  - The priest up top with lasers, and a wall of words between you and him. v2's THE BOND head size is about right;
    the guns in the towers are fine, but his attacks could be more magical (portals that open and fire beams), or
    words of his own that mark out their cells, build out, then crash down, still like a beam.
  - Two words up: one attacks, one defends (different first letters, or ENTER / DEL between them). G0D.exe types
    either if it knows it. The words can read as attack or defend (Claude: corpo words, ESCALATE / HEDGE, not
    ATTACK / BLOCK, so G0D.exe can't learn them all).
  - A defend word adds a brick to your wall. An attack sends its letters flying up at him and his machine: one at a
    time, swarming, or scrambled into a ball, off the grid.
  - The fight starts with a wall already: what's left of the shredder falls between you.
  - Placing bricks: some smart fill (into the weakest spot). Greg's two takes: words come in from the bottom and push
    everything up (a short word pushes a narrow strip, so the wall gets jumbled), or words stay in cells. Maybe a 2D
    physics pile that blasts knock around and break up.
  - **The keyboard isn't destroyed: keys get knocked loose.** A loose key comes out of its slot and sits on top, off
    kilter, and more blasts push it around. Tap it to put it back; on a real keyboard press it twice.
  - Claude's adds (on the page, none decided): a loose key can't type and pressing it only puts it back (never a typo);
    the wall covers the keys under it, so a blast through a thin spot knocks those keys loose; 8 loose at once and you
    lose; the attack goes for the gun that's charging first, so attacking at the right moment stops a shot; your
    attack can break one of his words while it builds (THE SERMON); catching his words as bricks (THE CATCH).
  - Dropped: THE PROCESSION (you march words up to him), too close to stage 1. The mirror words that reflect are gone
    in this round: the attack word does their job.
- **Round 4: faces, drills, big words** (Greg, 2026-12-08, after v3): docs/mockups/cultfight_stage2_v4.html, 6 still
  screens, each a different face.
  - **He's a head, no hat:** the hat took too many rows. No yellow line across the screen, no ╬. THE BOND's head size
    is right; Greg likes the red lips (v3 THE SERMON's). Faces on the page: THE LIPS, THE SQUINT, THE SMILE, THE
    SHADES, THE THIRD EYE, THE SCREEN.
  - **His words are vertical:** they come down in one spot and drill deep. Claude's rule to try: a cell per letter,
    so a long word punches through and a short one scuffs.
  - **Your words are down above the keyboard**, maybe in 2x2 letters (stage 0's chips): attack on one line, defend
    under it, left-aligned or centered. They're in the way of a blast that gets through: either it hits them (on the
    page: the chip it hits is knocked off and the word starts over) or it goes over them to the keys. Both are on the
    page.
  - **Loose keys go fully grey** so it's clear they're off till you put them back. The jumbled keyboard and the
    shredder's junk look fine (Greg).
- **After round 4** (Greg, 2026-12-08): "looking better"; next is an animated mockup or into the lab page with the
  other stages, but it still needs work.
  - **The face:** not sold on any. THE THIRD EYE is interesting because of a new attack: **his eyes close, a letter
    forms on his forehead, and it shoots down.** He spawns single letters as well as words.
  - **Decided:** his word forms, then its letters fly down and **explode into whatever they hit**, so a longer word
    can go further in.
  - **Decided:** your words are the big 2x2 letters, **centered** (v4's THE THIRD EYE).
  - **Decided:** defend words **come up from the bottom and push every row above them up.** The wall has a max
    height: a row pushed past it breaks apart.
  - **Decided:** start with no physics (the wall in cells) and see how the fight fits together. Physics later if we
    want more interesting graphics.
  - The start had too much junk. **At the start he uses shorter words**, so his attacks are weaker; as his health
    drops he attacks more, and quicker.
  - **Decided:** his health bar comes down a row and looks like G0D's (engine/g0dfight.js `g0dfBar`: one row all the
    way across, the name in the middle). No tally for the keyboard's health, and no "G0D.exe watching" line: you can
    see how messed up the keyboard is. Maybe the keyboard turns red the closer you are to losing.
  - **A disabled letter in your words gets a mark**, so you know that letter needs pressing twice (or whatever fixes
    it) to use.
  - **Your attack's letters fly in the chips' colors**, not the keys'.
  - **Your attacks can hit his and cancel them**, but not always (or you'd never need to defend).
- **Answers** (Greg, 2026-12-08), for the live page (docs/mockups/cultfight_stage2_v5.html):
  - **Decided:** a page of its own for now, not the lab page: get it closer before it joins the stages.
  - **The forehead letter:** one letter, and where it hits it makes a **round explosion** (the radius a knob), not a
    drill. On the keyboard the same.
  - **THE SERMON (carpet bombing):** his mouth fires a sermon line, several words, while his head moves left and
    right. The head is locked to the grid; the letters slide down and lock to the grid when they land.
  - A word can be split over more than one column.
  - **Decided:** a word's letters each blow out one cell where they land (a 7-letter word eats up to 7 cells).
  - **Your attack's target is chance:** odds split evenly between his head and each attack of his that's out (two
    attacks out: a 1 in 3 for each). Claude's rule on the page: a letter of yours cancels a letter of his, one for one.
  - **Decided:** a row pushed past the wall's max height pops off (no effect for now).
  - **Decided:** his letters go **over your words** to the keys (they don't hit the words), or we'd never get to the
    keyboard.
  - **Decided:** the count of loose keys is hidden; the keyboard's look (red flashes) shows how close you are. Down
    to one hit, a prompt shows somewhere. Greg thinks it'll be hard to lose, since tapping keys puts them back; with
    the chaos it may be possible. Centered words leave room either side for something later.
- **After playing the live page** (Greg, 2026-12-08): "pretty good... pretty close to just moving over to the other
  stages." Extra effects will help once it's in the game. **Decided:** it moves onto the lab page with stages 0 and
  1 (dist/lab/cultfight.html, stage 2: THE WALL, a placeholder name). With it:
  - Your words move down a row, to give the wall more room (the field is rows 9-24 now, the prompt row 25, your words
    26-29). Claude's numbers to try: the wall's max 7 (was 6) and his longest word near the end 8 (was 7), so a long
    word can still get through a full wall.
  - 8 loose keys to lose felt like an easy way to die. Claude's number: 12.
  - All the keys pulse red as you get close, and more shakes when things happen. On the page: past half the keys
    loose every key pulses red, faster the closer you are; a shake when a key is knocked loose (big), a forehead blast
    (middling) and a wall cell blown out (small). The rest is effects, for the game.
  - **Decided:** no ▲ / ■ icons on your words: the color says which (pink attack, purple defend).
  - The mark on a loose key's letter looks like stage 1's corruption (its corrupted tags' ▓▒░ noise), small, since
    the letters are 2x2. On the page: a thin band of flickering noise along the chip's top and bottom edges, on a
    faint red chip.
  - More junk at the start, across the whole width, at least 3 deep (the knob is the least; up to 2 more in places).
- **After the lab page** (Greg, 2026-12-08): "pretty challenging... once it breaks through and starts messing with
  your letters it's hard", and he's glad it isn't too easy at the start.
  - **Decided:** G0D.exe learns every word you type here (at least the defend words: once those fall behind and he
    gets through, you're done). By the end it types most of them, and your job is keeping the keys on the board.
    On the page: the knob 'G0D.exe learns' (all, the defend words, none), and "G0D.exe learned X" on the prompt's row.
  - **Decided:** a defend word goes where the wall is lowest, and fills the most holes. On the page: the span with the
    most empty cells under the max line, each letter into its column's lowest empty cell; a full column takes
    nothing. The old rule (pushed up from below under the thinnest part, holes kept) is the knob's other choice.
  - **Decided:** it learns a word only after you've typed it twice, so it learns slower (a knob: 'G0D.exe learns a
    word after you type it', 1-10 times).
  - A bot at 2.5 keys a second with 6% misses: learning off, it loses 3 of 4. Learning all: after 1 time it wins 6 of
    6 in 50-80s; after 2, 5 of 6 in 65-115s; after 3, 3 of 6. **Decided:** twice is the balance. Then (Greg, 2026-12-08): **once**, with it knowing only 10% of the words at the start (was 35%).
  - A loose key's letter: the corruption goes in front of the letter, on the grid, covering 2 or 3 of its 4 cells at
    a time (not the thin bands at the chip's edges, which were clipped glyphs, off the grid). On the page: a whole
    cell of ▓▒░ each, flickering, in grey (the loose keys' color) by default, or red (a knob).
  - Your words' colors could be better, and not red (G0D.exe is red). On the page, a knob to compare: pink / purple
    (v5), green / purple, pink / blue, green / blue, white / purple. The shots take the attack's color, the bricks
    the defend's. Gold is out too (his letters). A typed letter now fills in its word's color (a knob: or the
    accent's cyan, as before). **Decided:** pink / blue (the knob's default now).
  - **Stalling works:** he only gets worse as his health drops, so you can defend until the wall is full and G0D.exe
    knows the defend words, then attack behind it. A bot that only defends for 60s, then plays, wins every time (5
    of 5 at 1.6 keys a second, where playing straight loses 5 of 5). **Decided (Greg, 2026-12-08):** keep it;
    players may not find it right away. Maybe later: an attack or two that comes with time, not damage (a mouth
    attack, say), so stalling isn't free.
  - **Decided (Greg, 2026-12-08):** a defend word pushes up from the bottom, not into the lowest hole (that looked
    like words appearing in the middle of the wall). It goes under the lowest part (holes count toward "lowest"),
    and the cells above it shift up a row. The knob keeps the hole-filling ('fill') and the first rule ('thin').
  - **Decided (Greg, 2026-12-08):** an attack word's letters fly up a little and swirl into a ring, each letter
    turned with its top out (a rough star, a little chaotic), spin a beat in one spot, then the star flies at its
    target. At one of his attacks it breaks up as it gets close and each letter homes on its own (as before); at his
    head it bursts when it hits (all its letters' damage at once). Knobs: the spin's time (900 ms), how near it
    breaks up (5 cells), and the old straight flight. A few stars can be up at once, each a little off the middle.
  - **Decided (Greg, 2026-12-09):** the flying letters look like chips (their colors, no outline). Each 2x2 letter
    comes apart into its 4 cells (the letter's quarters, as typed), so the ball is more pieces, and no more damage:
    a piece is a quarter of a letter (4 pieces do what one letter did, on his head or on one of his letters). Then 32 pieces felt clumsy: the ball takes
    at most 12 (a knob), picked a letter at a time, and each carries its share of the word's damage. **Then (Greg,
    2026-12-09):** the quarters didn't read as letters: back to the whole letters (a cell each, chip colors, no
    outline, tops out of the ring), and the spin and the zip 50% faster (it leaves at 18 cells/s, speeding up 210 a
    second). The quarters stay as a knob ('the ball is')..
  - **Decided (Greg, 2026-12-09):** the spin is a charge-up, then it zips: it leaves fast and keeps speeding up till
    it hits, then bursts. At his head the pieces spray out (all its damage at once). At one of his attacks it takes the
    letter it hits, and the pieces left burst out and home on its other letters one by one (then his head). Knobs: it
    leaves at 12 cells/s, speeding up 140 a second (about 0.6 s to his head). Replaces "breaks up 5 cells out".
  - **Decided (Greg, 2026-12-09):** no stroked circles: the blast rings, the hit rings and the forehead letter's ring
    are ASCII sparks now (the forehead letter trails red sparks).
- **THE PRIEST** (docs/mockups/cultfight_v2.html, its STAGE 2): he blasts your keyboard; type a shield's word and it
  throws his shot back. The same as Greg's "the priest attacks" (2026-11-22, under the old notes below): once the
  cultists are gone he breaks out and shoots at your keyboard; shields come up in front of it, each with a word, and a
  typed one reflects his shots at him.
- **The leader comes down himself** (2026-11-22): with the longest word, one nobody has typed, so G0D.exe can't help.
- The leader is built to take animations now (the lab page's LEADER: a hat, faces, bodies, anims), so stage 2 can be
  him moving and attacking. G0D.exe is bound to you at the end of stage 1, so in stage 2 it's yours.
- Stage 0 into stage 1's transition (the vault door) and the busier background are above; stage 1 into stage 2's
  isn't planned yet.
- **Every stage gets an intro and an outro** (Greg, 2026-12-07; stage 0 too). The page has placeholders (stage 0:
  the field comes on from the top, the password flashes down the channel at the end; stage 1: the routes draw up from
  the doors, the machine stops or flashes at the end). Maybe the real ones wait for the game's effects and animation.
  - **Greg's idea, stage 0 into stage 1:** each password you entered slides back on, and they turn and cross each
    other like the bars on a dial or a round vault door, lock into place, then crumble, or a door in the middle opens
    on the next stage. The altar parts with the door, or rebuilds itself into the shredder.
  - And it's G0D.exe that types the three passwords into the vault door and opens it (Greg, 2026-12-07): one more
    thing you need it for.
- **The background, for later** (Greg, 2026-12-07): it gets more active near the end of a stage or at a big moment:
  lights up, fills in, or scrolls up faster and faster as the cult is about to finish.

### The story beats (Greg, 2026-12-09; drafts on the lab page)
Greg: unlike G0D's fight, more like the trainings and cutscenes: popups between the fights that explain each stage,
and the priest gets lines of his own as popups (not in a terminal like G0D's). Some wait for a continue; some are
there and gone, between stages. On the lab page as a storyboard (dev panels, `STORY` and `TIPS` in the page; the knob
'story popups': all, no b0y, off). Three kinds:
- **card:** the fight waits for `[ continue ]` (ENTER, or a tap on the frame).
- **flash:** the fight waits a few seconds, then it goes on its own (ENTER skips).
- **aside:** a line over the field while the fight goes on (in the game: a callout).

Who talks: **b0y** explains, on the call ("The quest's story", below). **THE HIGH PRIEST** talks in caps, corpo
scripture (the bust speaks for him in stage 0; his name is open, DOUG maybe). G0D.exe has no lines yet.

The beats as drafted (each once a run of the stage):
- **Stage 0, before the intro (two cards, b0y):** he can't come in, POPS dragged him out to the pier, he's on the
  line; that's the chip out of THE KILN, it's not G0D.exe yet, it won't take; somebody's already binding one, the cult's
  building their own G0D right now and the net won't hold two; they're through that door, stop theirs and yours takes.
  Then the password: the blanks down the middle are it; type a word and the letter it crosses locks in; a fumbled key
  knocks your last letter out, a slow word walks off, no harm; three passwords and you're in. And keep your letters in your
  pocket: you're not crafting in there, you're typing, every key's free.
- Two white words up for the first time (aside): the `>` is where your keys go, ENTER moves it.
- The first red word (aside): the chip's learning, it picked that word up off you, let it type.
- The lock opens (flash, PRIEST): "THE PASSWORD. HOW... ENTERPRISING. COME IN, THEN. WE HAVE BEEN EXPECTING A
  VOLUNTEER."
- **Stage 1, before the intro (card, b0y):** the doors at the bottom are vacuum code, sucking corps straight out of
  the net and up the stairs, and the stairs are the route you walked in LIMBO (they drag the corps through it);
  up top's a shredder, every corp that goes in they carve a piece of G0D out of (top right,
  theirs); type a corp's tag and it's trapped, it goes in and blows a piece back out; empty their G0D and yours can
  take. Then (flash, PRIEST): "WELCOME TO THE REAPING. PLEASE HOLD. YOUR SOUL IS IMPORTANT TO US."
- The first swarm (aside): the box in the middle boils, a swarm comes out and knocks your trapped ones loose.
- The first corrupted tag (aside): the chip can't read those, that one's on you.
- The binding starts (card): PRIEST "NO. NO NO NO. ESCALATE. ESCALATE!", then b0y: theirs is empty, type the words and
  bind yours, it takes the tags while you do.
- **Stage 1 won, before the next stage (card, PRIEST):** "YOU BROKE MY SHREDDER. / NO MATTER. I NEVER NEEDED THE
  SHREDDER. I NEVER NEEDED G0D. G0D WAS A STRETCH GOAL. / BUT YOU, CHILD. YOU WILL NOT BE LEAVING THIS ROOM."
  Stage 1 lost (flash): "IT IS FINISHED. HE IS OURS. / YOUR ROLE HAS BEEN ELIMINATED."
- **Stage 2, before the intro (card, b0y):** he's coming at you himself, what's left of his shredder is all that's
  between you; pink hits him, blue builds the wall up from the bottom; what gets through knocks keys loose, tap one
  to put it back; it's G0D.exe now, yours, every word you type it learns.
- In the fight (asides, PRIEST): his first third-eye shot "BEHOLD THE THIRD EYE. IT SEES ALL DELIVERABLES."; at
  2/3 health "LET'S TAKE THIS OFFLINE."; at 1/3 "I HAVE BURIED BETTER THAN YOU IN COMMITTEE."; and b0y at 6 loose
  keys: your board's coming apart, put the keys back.
- Stage 2 won (card): PRIEST "THIS... WAS NOT... IN THE ROADMAP...", b0y "that's it. it's bound. it's yours.", POPS
  in the background "tell the kid to come eat. the fish are biting." Lost (flash): "YOUR POSITION HAS BEEN
  ELIMINATED. / SECURITY WILL SEE YOU OUT."
- **Losing (Greg, 2026-12-09):** the lost screen is CONNECTION TERMINATED, and b0y's tip is part of it (not a popup of
  its own): one at random from a few for that stage (the page's `TIPS`). Every time, for now.

For the merge: the cards and flashes are NEON popups (or the cutscene player for the priest's, with his face), the
asides the game's callouts (as DIALUP's training lines), the tips on the game's CONNECTION TERMINATED screen, the
words a data file (so they land in QUEST_DIALOG.md).

### The quest's story (Greg, 2026-12-09, from Claude's list of holes)
- **Decided: THE KILN makes the chip; the fight makes it G0D.exe.** Crafted at THE KILN it's just the chip, not
  G0D.exe yet (THE KILN should say so). It won't bind because the cult is crafting a G0D of their own right now, and
  that stops yours. Stage 1 is stopping theirs; its binding is yours taking. So there's one craft, then the binding.
- **Decided: the corps in stage 1 come from the cult's vacuum code** (some device or code that summons corps out of
  the net into the reaping), not from LIMBO the way you go. Someone fills you in on it before THE KILN the first
  time: a cutscene (b0y, POPS chiming in, on the pier). (Changed, Greg 2026-12-09: the vacuum is on the cult's
  hardline into LIMBO, so the corps come out of LIMBO; explained after THE KILN: "HELLO WORLD, the outline".)
- **Decided: losing stage 1 or 2 starts that stage again, and G0D.exe forgets the words it learned in it.** The
  lost screen is CONNECTION TERMINATED with b0y's tip (above).
- **Decided: G0D.exe in a run knows the corps you've beaten**, as it does now. Dropped: the tags it learns in stage 1
  becoming corps it knows, because knowing the ones you beat is simpler and you choose them.
- **Decided (Greg, 2026-12-09): it's b0y's quest, HELLO WORLD.** b0y calls you and gives you most of it, but he
  doesn't come with you: he's on the call, off fishing with POPS, too busy to get online. POPS can chime in on a
  cutscene.
- **Decided (Greg, 2026-12-09): the DIVINE letters are G0D's pieces.** At the end of H3AV3N (the scene G0D IS DOWN)
  his code "breaks into a million pieces and scatters across the net". Those pieces are the letters, still out there.
  That's the hook for b0y's call, and it doesn't need to say more than that. (b0y's "here's my number" line is
  from the d0g scene and leads to H3AV3N, not here.)
- **Decided (Greg, 2026-12-09): LAZARUS and GOLEM are the cult's business plans** (their project names), not the
  quest's or the seed's.
- **The vacuum pulls the corps along the route** (Greg, 2026-12-09): the corps' paths up the stairs in stage 1 are
  the ritual route. Instead of you walking through the corps, they make the corps move through the route. Worth
  saying in the stage 1 fight: on the lab page, b0y's stage 1 card says it (a draft).
- **G0D'S EYE doesn't matter in the fight** (Greg, 2026-12-09): you can have it unslotted there.
- **The cult fight's seed has no name yet** (and nothing in the code). The plan's placeholder is CULT. Claude's
  thought: name it for their business plan, in the quest seeds' style (H3AV3N, HAD3S): L4Z4RUS, say, so you break
  into the project itself. Wait for the cult's name.
- **Later:** the cutscenes (the cult and the priest are named now: ASHLAR, HIRAM); the chip's tuning menu (after the quest is sorted); the keys on a phone (better to tap, if we
  can).
- **Decided (Greg, 2026-12-09): what a win gives.**
  - **The real chip**, as G0D.exe, with about 500 clicks.
  - **You can craft G0D.exe** (the gear) from then on. Maybe they put one in your LOCKER as well.
  - Crafting it still takes the DIVINE G, 0 and D. You can keep them in your LOCKER and craft as long as the chip has
    clicks.
  - **DIVINE letters** can also be a really rare drop in markets or fishing (DIVINE rarity, so rare).
  - **A FEAT** for winning.
  - **The KILN seed:** just THE KILN, for more chips (and maybe other things) when you need them. Probably the same
    as the KILN area in the cult fight's seed. You can still go back to the cult's seed, craft at its KILN and do the
    fight again.
- **DIVINE gets an animated look** (Greg, 2026-12-09), like the RIPPED chips' glow in your deck (engine/deck.js
  deckRipGlow): something more than its red, so a DIVINE letter or gear reads as special.
- **Decided (Greg, 2026-12-09): the fights don't spend your letters,** and the dialog should say why, somewhere. Greg
  first thought spending them would be fun, but tracking your letters and making sure you bring enough is tedious.
  (Dropped: the 2026-11-22 draft's keys showing your count of each letter, and a key you're out of costing 1 INT.)
  On the lab page, b0y says it in his password card (a draft).
- **Still open:** his face (THE THIRD EYE is a stand-in); stage 2's
  name; the intros and outros (the vault door, the altar into the shredder; the shredder breaking into the wall's
  junk after his lines); sounds and music; the phone's keys; whether G0D'S EYE does anything in the fight; the last
  binding word as the golem's nod (a word of truth, never explained).

### The notes (Greg, 2026-11-22)
- **The story:** a corp cult is trying to resurrect G0D and bind it under their control. You have to beat them to it.
  - The cult is a conglomerate. Maybe a new corp.
  - It needs a good name: something holy, like angels, cherubs, templars.
  - Do you go back down to HAD3S, or is this seed limbo? Purgatory?
- **How it starts:** it unlocks once you've beaten G0D, and maybe reached ELITE, or SYSOP. POPS contacts you.
- **G0D'S EYE first, maybe** (docs/DECK.md BOSS): go into the heaven sim and beat G0D 10 times; if you've already beaten
  him 10 times, one more is enough. Then you can see the DIVINE components, while it's slotted.
- **The seed:** a new seed where you find the DIVINE letters, craft G0D.exe at the WORKBENCH, and then beat the cult.
  - It makes you dig through corps. Maybe a linear network that zig-zags, like the gauntlet but its own thing.
  - You should have the 1UP by now, so it can be tough.
- **Ideas for the seed:**
  - **A ritual pattern:** the cult is doing a ritual, and you have to follow it: the network navigation pattern idea,
    going through nodes in a certain order. Maybe that's the only way the DIVINE letters show up. Stray from the route
    and they stop; get back on it and clear 3 corps, and they show up again.
  - **The letters:** random drops from corp bosses. Or you find BLANK chips you take to the WORKBENCH and forge: maybe
    this is what THE KILN (was THE CHROME FORGE) is for.
  - **Stacked corps:** corps on the map where every layer is a different corp's effect, say 3 corps jammed into one,
    like an OMNI that changes by layer. Maybe the whole palette changes each layer to that corp's.
  - Maybe this is where the NetHack stealth stuff comes in (BACKLOG section 12, docs/SNEAKERNET.md).
- **G0D.exe in the fight** (Greg, 2026-11-22): it comes along the way b0y did in H3AV3N: free-use gear in your bar, on the boss seed and in the end fight. Its behavior may stay the same as the gear's; it doesn't have to do b0y's job.
- **Where it's heading (Greg, 2026-11-22):**
  - **A typing fight**, like the old learn-to-type games (things fall, type the word before it hits you). The cultists
    are on your keyboard, and you craft with them, so it spends your components in a fun way. Use an in-game keyboard
    (the WORKBENCH's), so it works on a phone; don't worry much about mobile yet.
  - **A cult leader** is who you're really fighting, but you hurt him by taking out his followers (like G0D's fight:
    the little eyes, then the big one).
  - **G0D.exe trained up:** typing to it in THE SHELL is interesting (it leads toward the typing game too). It only knows
    corps you've beaten, so the quest trains it.
  - **THE KILN** (was THE CHROME FORGE) comes in here: where you craft special things, maybe the only place DIVINE letters
    can be used, and maybe other special stuff. **Decided (Greg, 2026-11-22):** the first time you get to THE KILN, it's
    the boss fight: maybe you craft G0D.exe there, and then the fight starts. After the fight you get another seed: just
    THE KILN, another instance of it, to craft at. (Earlier: a seed for the fight and a seed for the forge, maybe two
    versions of it.)
  - Brainstorms (2026-11-22): crafting as combat (hit ICE on purpose for its letters; catch their words back; one
    bench, two builders; the cultists are the letters), G0D.exe hands off (the run trains it; show it once; its brain
    is a board; fight for its soul in THE SHELL). Not kept for this fight but kept: BACKLOG "More boss seeds".
- **The fight, working draft (Greg, 2026-11-22: "decent for now", still thinking: will it be fun, what is it missing?):**
  Mockups: docs/mockups/cultfight.html (5 directions).
  - **The keyboard is the WORKBENCH's, at its real size** (engine/bench.js benchKbGeom: keys about 3 columns wide and 2
    rows tall, your count of each letter in the corner, colored by how many you hold). **Decided (Greg, 2026-11-22):**
    in this fight it drops its top SPECIAL row (wildcards, BLANKs, the DIVINE letters). The rest (digits, QWERTY,
    ASDF, ZXCV with DEL, and a G0D.exe key where ENTER is) takes about 10 rows. The whole screen is 38 rows by 36
    columns on a phone and on desktop alike (the game scales it; measured 2026-11-22), and the keyboard is 31% of it with
    the SPECIAL row, 25% without. With no header the cult gets about 28 rows.
  - **Just the keyboard** (the WORKBENCH's, at the bottom); the rest of the screen is the cult's. No crafting area: the
    word on a cultist is the build. Cultists move about like rivals, chip-colored, each with a word; as you type, the
    letters fill in over it; finished, they fall apart and their letters refill your keyboard.
  - **G0D.exe learns words:** every cultist you finish teaches it that word, and it blasts those itself, fast, on the same
    keyboard. More cultists come than you could beat alone. A known word shows in G0D's red (it's on it); a new one is
    bright white with a blinking ?. The words could be corp names: it already knows the corps you've beaten.
  - **A key you're out of** is dark; press it anyway and it costs 1 INT (you pay for the letter).
  - **No header:** INT as pips on the spacebar, the leader's bars over his face, no healing in the fight.
  - **The cultists climb to the altar,** each carrying a letter of the ritual; one that makes it adds its letter to the
    cult's word (G, 0, D, maybe .EXE later). The word done: G0D is theirs, you lose. The clock is the ritual, not your INT.
    (Another option: one that reaches you steals a key.)
  - **Payloads, not kills** (Greg, 2026-11-22, an idea): typing a word doesn't kill the cultist, it loads it with a payload;
    when it reaches the priest (the altar), a loaded one explodes and hurts him. Or: the first time you type a word it
    kills that cultist on the spot, but every one G0D.exe types afterwards is a payload that hurts the priest. Longer
    words hurt more. (So the cultists reaching him isn't only bad: it's how he takes damage.)
    **Greg (2026-11-22):** a payloaded cultist carries no letter any more: it just explodes. G0D.exe does those, so
    it isn't your choice, it's how it works. Only cultists that weren't loaded carry letters up to the altar (maybe
    only some of them carry one). The ritual word is 3 letters (G0D), so you can only let it slip twice.
  - **More challenge: the priest attacks** (Greg, 2026-11-22, an idea): another stage. Once the cultists are gone, the priest
    breaks out and starts shooting at your keyboard. Shields appear on the screen in front of the keyboard, each with a
    word; type one out to make it real, and it reflects his shots back at him.
  - **The leader:** every follower you finish costs him a bar; when they thin out he comes down himself, with the longest
    word, one nobody has typed (G0D.exe can't help).
- **The first boss ideas** (Greg, 2026-11-22: not these: the circle, the sigil, the race for the letters, escort, Pac-Man):
  - Rivals, corp hackers that attack your cursor. Or like Pac-Man: they chase you, then you get a "power pellet" and
    can attack (tap) them back.
  - Or an escort mission: you defend a glyph from clicks. It moves around the map, cursors keep coming on and trying to
    click it, and you have to click them first.

### Names and references (Greg and Claude, 2026-11-22; Greg: "all pretty solid", letting them churn)
- **The golem** (Greg: "the golem is cool"): in Jewish folklore a golem is clay brought to life by writing a word on
  it (emet, "truth"); erase a letter and it reads met, "dead", and it falls. That's the quest underneath: you bring
  G0D.exe to life by spelling it, the cult is trying to do the same, the fight is over which letters get written. (The
  same tradition has the world made by combining letters: the Sefer Yetzirah.) It never has to be explained in game.
- **The cult are corpos** (Greg): crafters, but MBA cult upper management, jargon and all. Corpo douche beats the
  Masons. Kept from the Mason idea: a craft guild, and three ranks that could be the fight's stages (apprentices,
  fellowcrafts, then the leader), in corpo terms (associates, managers, the C-suite?). DEMIURGE (Plato's craftsman
  god; it means "public craftsman") as a name or a product. Ideas for the cult's name: THE LODGE, THE CRAFT, DEMIURGE
  INC., THE GUILD, ARCHITECTS (to redo in corpo speak).
- **The leader: DOUG** (Greg: a stupid simple name). High Priest Doug, or a corporate title. DOUG might be a backronym
  like G0D's (a MEDIX label): Director Of Unified Growth. Nobody has ever asked.
- **Where:** Purgatory (Dante's is a mountain you climb, terrace by terrace: the STAIRS mockup), Limbo (in between),
  LAZARUS (raised from the dead: the seed, the ritual, or what the cult calls the project).
- **THE KILN** (Greg): where a golem's clay is fired. Short, and it's the forge's name now. (THE CHROME KILN was close.)
- **Minecraft,** lightly: the crafting grid is 3 by 3, G0D is 3 letters; a ghostly god figure in its fan lore. A nod, no names.

## Where quests live
- **A QUESTS tab on THE BOARD** (the user, 2026-10-28): STATS moved under FEATS to make room. Each quest's
  current step as a plain objective, the steps done, the quest seeds as buttons. (POPS's messages as a thread is Claude's
  idea for how a quest reads in it.)

## Questions for later
- Does the quest show up as a post on THE BOARD (PROGRESSION.md's ELITE level) as well, or only through the item?
- "Safehouses": the [+] repair stops?
