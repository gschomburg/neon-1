# NeoN+1 backlog

The one list of open work: features to build, and ideas waiting their turn. Nothing here is built.
When something gets built, take it off this list and log it in SPEC.md's version log (§16n).
New ideas and "n:" notes go here; a loose word or a rough one-liner goes in "Loose ideas and words", near the end. Details live in the docs each item points to.

- Things for the user to look at or test: `docs/REVIEW.md`.
- This list before each cleanup, with the built items and their design history: `docs/archive/BACKLOG_2026-11-29.md`
  (and `BACKLOG_2026-11-07.md` before that). The older planning lists: `docs/archive/SPEC_backlog_2026-10.md`.

Cleaned up 2026-11-29: built items taken out, each checked against the code first (the SPEC version log has them); the
G0D.exe build notes, THE DECK's and SNEAKERNET's first plans and the done batches went to the archive. Open leftovers
kept, with their decisions.

## Batches (Claude, 2026-11-29: Greg asked for the little things in the queue, grouped)
Each item is described where it already sits below (or in the doc named). Pick a batch and say go. "Greg:" marks an
item that needs your call first. (The first batch, the small fixes, is done: v16.12.)
1. [x] G0D.exe's loose ends: done 2026-11-29 (v16.15, SPEC).
2. [x] Copy: done 2026-11-29 (v16.16). Left for Greg's calls: SYSTEM FAILURE step 2's name on the QUESTS page (THE
   DISC or MEDIX TECH: REVIEW), RTFM's line, emotes for more hackers (Enemy and ally hackers). Keyword colors: the UI pass.
3. [x] The editor's TESTING buttons: done 2026-11-29 (v16.16). Left: its update pass for the deck, chips, crew jacks and
   posts (Medium and small, the neon editor). Greg, if worth it: RUN: ALL <corp>, RUN: DEV1, the intro replays, the stats
   TESTER toggle.
4. [x] The deck, more to see: done 2026-11-29 (v16.17).
5. [x] **Card colors:** done 2026-11-30 (v16.23): the picker and 5 colors that move (BOREALIS, CORRUPT, SIGNAL, BLOOM,
   KABOOM), and CHROME, PLASMA, MATRIX and VOID move too. Greg: have a look, and tune them in the editor's FX tab.
6. [x] Sound: done 2026-11-29 (v16.17). Greg: have a listen (the dev menu's tracks page plays each one).
7. [x] Little fun bits: done 2026-11-29 (v16.17): the maze's call, the quest item's glint, several pets. **Decided
   (Greg, 2026-11-29):** every pet is out at once on the bar; they keep apart and nap together. (Changed 2026-11-30:
   batch 10, the pet button. Greg: "4 at a time might be a bit much".)
8. [~] **SNEAKERNET juice** (its effects pass, step 2; the effects go in engine/fx.js). Done 2026-12-04 (v16.67): the
   z's drifting up, ECHO's sweep, the DRILL's beam and blowout, LOADING's churn, and THE LINE WIPE in and out of a
   sneak. Greg: have a look, tune them on the FX tab (ZZZ, ECHO SCAN, DRILL, SWEEP, LINE WIPE).
   **Its next batches (Greg, 2026-12-04).** Rules for all of them: marks stay in their own cell (no characters outside
   it); a blink or swap runs on time (about a second), not on turns; colors come from the palette (danger, not red).
   - [x] **8a. Your @'s statuses.** Done 2026-12-04 (v16.68). Each status owns one channel, so any of them can be on at once without fighting:
     the glyph (UNIFORM: you're a P; the last 2 or 3 turns it flips between P and @), the brightness (full cover:
     dim; half cover: a little dim; CLOAK: dim, with a slow pulse), the scale (low INT: a scale pulse and a little
     blinking, as the game's INT bar does). Other statuses later take a free channel too.
   - [x] **8b. Patrols' states,** done 2026-12-04 (v16.68), in their own cell: patrolling plain; searching (going to where it last heard or saw
     you): its P swaps with a ? about once a second, or a bg color; chasing: its own bg. Stunned: its P swaps with a *.
   - [x] Done 2026-12-04 (v16.69), with the TURN WARNING and a CAM's ! moved into the cell, and seen by a CAM or a
     patrol one look (Greg). **8c. The ALARM** going off (the palette's danger color); **EMP** (a ring like BOOM; CAMs and beams in it
     glitch out, then come back with a DECRYPT); **NOISE** where it lands; **HOLO**'s decoy flickering; **SNARE /
     PRESSURE TILE** going off: a small quick BOOM, one cell round.
   - [x] Done 2026-12-04 (v16.70). **8d. GRAPPLE:** the line goes out (one stroke, or a staircase along the cells' edges), then you slide there,
     easing in and out, as a step slides.
   - [x] Done 2026-12-04 (v16.70). Dropped: THE DRUM's skill nodes (Greg, 2026-12-04: it doesn't need effects; it has
     its own turn and buy message). FLARE's edge left as it is (it already shrinks as it burns out). **8e. Used and unused, one look everywhere:** terminals, re-ups, loot, stations (and the skill nodes' style),
     told apart by color, a used one fading rather than cutting; a CAPTCHA's ? glitches and decrypts into a / when
     solved. **FLARE's edge**: if it gets one, make it a shared effect for lit areas' edges.
   - Not wanted: the payload and ADRENAL marks (Greg).
   - [x] **8f** done 2026-12-04 (v16.71): the CAM sweep, SMOKE, the DART streak (no TASER: a PATROL only hurts you by
     walking into you), the belts and crates, THE PRESS; with THE HONEYPOT's scare and INT lost as the game's. Done 2026-12-04 (v16.72):
     **sound round 2** for this batch's effects (the line wipe, DRILL, EMP, GRAPPLE, traps, CAPTCHA, stations, cover,
     the UNIFORM running out).
   Was left from before: the CAM sweep, smoke, HOLO flicker, the CAM's
   "!" popping, a DART / TASER streak, the belts and crates moving, the PRESS thumping (docs/SNEAKERNET.md "Juice").
   Dropped (Greg, 2026-12-04): a briefing for a first sneak without the training, because every way in (THE BBS, SKELETON KEY, CROWBAR, SAFE MODE, the ▼ on corps) comes after the training. HONEYPOT going off with a jump scare when you use it or
   step on it (docs/SNEAKERNET.md).
9. [x] **Small fixes** (meat notes, 2026-11-30): done 2026-11-30 (v16.18), all but b0y's card art (Greg's call):
   - The BLACK ICE anomaly's intro text runs off the edges: shorten it or wrap it.
   - The end screen's initials: tapping the big letter moves on to the next letter, the same as tapping up.
   - The corp rewards screen: drop "+ loot:", just `(GBP) L: duds, duds`.
   - A flipped sector (the boss up front, a store at the end): its button says JACK OUT; make it say UPLINK, since
     that's where it goes.
   - b0y's card art: update it (Greg: new art, or should Claude draft one in asXii?).
10. [x] **The pet button** (meat notes, 2026-11-30): done 2026-11-30 (v16.18). No key for [P] yet. A `[P]` button down in the lower left, where b0y's `[b]` sits on the
   H3AV3N quest; the buttons line up there, so `[P]` takes `[b]`'s place when b0y isn't around and moves over when he is.
   - It cycles through the pets you have, one on the bar at a time: the bug, the fish, the chick (not the COMPANION's
     pet or the GOAT), plus one "none" stop. With only the bug it's an on and off toggle.
   - A pet you get mid-run (an EGG) joins the cycle and becomes the one out; the one that was out hides.
   - The COMPANION: tapping its mod hides or shows its pet on screen, not its effect.
   - The GOAT: no toggle for now. It eats your stuff, so it should be easy to see.
   - So the bar holds at most 3: the one you picked, the COMPANION's and the GOAT. The keep apart and nap together code
     stays for those.
11. [x] **THE ARCHIVE's picker, and a chip for gear** (meat notes, 2026-11-30): done 2026-11-30 (v16.19). **Decided
   (Greg, 2026-11-30):** THE ARCHIVE is renamed MODBOX, the gear chip is GEARBOX (tier 4, 600 REP), stacks 4 / 3 / 2 / 1.
   - A second boot chip like THE ARCHIVE, for gear: every run starts with a stack of the gear you picked. Its name should
     match THE ARCHIVE (Greg said GEARBOX "or something"; ideas: THE VAULT, THE STOCKROOM, THE DEPOT). Greg asked if
     it's THE ARCHIVE's LVL II: he settled on two chips. Its post on THE BOARD: Greg, which tier and price?
   - The stack by rarity: 4 or 5 of a common, 2 or 3 of most things, 1 of a very strong one.
   - The picker: tapping PICK on the chip's card opens a popup. A scroll list of every mod (or gear) you can pick,
     sorted by rarity, like a store. Tap one: its info shows under the list, with an ASSIGN button that closes the
     popup. The gear chip's works the same.
   - THE CPU lists THE ARCHIVE (and the gear chip) beside STRAY and LOST LOOT, once you own it, slotted or not. If it
     isn't slotted, it says so. PICK there opens the same popup.
   - The pick stays when you take the chip out (save.archive does that today; the gear chip needs the same).
   - [x] Built v16.20. **Decided (Greg, 2026-11-30):** every tier unlocks once you have seen the gear (no tracking of tiers).
     GEARBOX could let you pick a higher tier of a gear (FRAG's rare version...), and the
     stack would follow that tier's rarity, so a stronger pick comes with fewer. MODBOX stays at the base tier (a mod has
     no charges to balance it). Not built: GEARBOX gives the base tier today.

### The UI pass (Greg, 2026-11-29: "kind of a bigger thing"; gather UI items here as they turn up)
- [x] Done 2026-11-30 (v16.35): HOW TO PLAY, THE CODEX, THE BOARD, the bench's sub-tabs, the market, QUESTS, the leaderboard (the bench's main tabs keep their wipe). **Sub-tabs in the arrow keys, then sliding between them** (Playtest notes, UI). **Decided (Greg, 2026-11-30):**
  - The slide: the content under the tabs slides about 10 cells left or right while its text scrambles, and the next
    page slides in and decrypts: like the big screen wipe, sideways, without so much of its pattern. Most tabs get it;
    skip any where it causes trouble.
  - The keys are a cursor: on the sub-tabs, up goes to the main tabs; left / right switch within the row you're on. In
    a list, up / down scroll it, and up from its top reaches the sub-tabs; left / right in a list with sub-tabs
    switch the sub-tab.
- [x] Closed 2026-11-30: left as it is (it has the REP colors already). **The FEAT box over the win page:** a solid background of its own (2. REP and THE BOARD, the BUYBACK line).
  **Decided (Greg, 2026-11-30):** he hadn't been bothered by it; feats should wear the feat / REP colors.
- [x] **THE SHELL on a narrow window:** checked 2026-11-30 (v16.33): it sizes to the game's column and fits at the
  narrowest headless window (504px; headless Chrome won't go narrower). Greg: a glance on your phone.
- [x] Closed 2026-11-30 (Greg: "that's fine for now"). **The training's "do this" pill** over the bench's log line now and then.
- [x] Done 2026-11-30 (v16.34). **Keyword colors** on HOW TO PLAY's other pages and the codex: ICE in red, credits in money, mod names in their
  rarity (started on THE BASICS, v13.75; Polish, Codex and menus). Greg, 2026-11-29: it needs a look, so it's here.
- [x] Built v16.23 (batch 5). **A color picker for your card** (Greg, 2026-11-29; batch 5, with the animated colors): THE BOARD > YOU > color keeps its [ < ] [ > ] arrows, and
  tapping the color's name opens a little popup with every card color in one grid: each a swatch, the name's first
  letter (or two) on its colors, side by side. The one you have gets an outline. Locked ones (CHROMATOPHORE) shown
  dimmed or locked. (27 colors today, 32 with the animated ones below: check it fits a phone's 23 rows.)
- [x] Done 2026-11-30 (v16.33): SHRED, THE FENCE, GEARBOX's tip; tests/benchwidth checks the bench's pages. **Text that isn't checked for width** (meat notes, 2026-11-30): LIFTED WALLET's line on the bench's gear SHRED
  page runs too long, and there are probably others. Sweep the bench's pages (and other screens) for lines drawn
  without a width check.
- **Greg's calls (decided 2026-11-30):** SACRIFICE becomes a big box beside PAY at the UPLINK: yes. The intro's NEWB /
  LEET screen: only on a fresh save. **Dropped:** the LOCKER's COMPS letters 3x2, because 2x2 is fine; showing the
  "rooted" mark, because tracking it is enough (keep tracking it). **Settled (Greg, 2026-11-30):** QUESTS is a list with the
  picked quest under it (v16.38), so no pinning; the INT bar's fold is fine as it is; the C.A.R.'s drive-only nodes: not needed.

### Effects to add (Greg, 2026-11-30: kept apart from the UI pass)
- **ICE EATER's feel:** a crunch sound when you eat an ICE, a chomp glyph on the node as it goes, and X-AXIS tinting
  the warned row and leaving it lit for the layer (docs/EXOTICS.md).

**Greg's calls first** (each one blocks its item): CORP TRAINING's name (NEWB?); THE BOARD's name; LEVERAGE's fix;
POPS's popup flicker, still there?; THE FENCE 10% off with BUYBACK
(price and level); where G0D's acronym slips out; SNEAKERNET's CAM pause, SABOTEUR +
REMOTE, DUCT RAT anywhere, its own wipes; music shifting per sector; G0D's voice in stage 3; G0D's mold and eyes, where.

(The stale items found 2026-11-29 are out, here and in the other docs: the archive has them.)

## THE SHELL and the deck: left over
Details: docs/DECK.md (SUDO, BOSS, Chips) and docs/SHELL.md. (give.chip, the SUDO commands, ripped chips, HCF'S CORE,
chips at the workbench and SELF DESTRUCT are built.)
- **CRON** and more BOSS chips: CRON brings back the refill every sector, and with it charges that last the whole run
  become the default. More big bosses to drop BOSS chips (Greg: "we will need to figure out more bosses").
  **Decided (Greg, 2026-11-21):** not yet. There's no boss for it, so charges keep refilling every sector for now.
- **`compile`:** THE SHELL makes a chip. **Decided (Greg, 2026-11-21):** a special, one-time thing inside a quest: you
  find something during a run, compile it in THE SHELL, then cash out with the chip. A special chip. Where it fits: later.
- **Chips for the empty groups:** UPLINK, PORTS (later; its card is cryptic for now). The CREW jacks and GLYPH take no
  chips: crew plug in, and the glyph has its bonus (Greg, 2026-11-22).
- **SPORE CELL and ADWARE** are built but BETA (they never drop) till there's a way to get them: SPORE CELL from the
  M0LD, ADWARE from an ad corp's boss (Greg, 2026-11-22).
- **THE BYTE's codes: go through them again** (Greg, 2026-12-01). Where they stand (engine/deck.js DECK_CODES,
  BYTE_CALLS; ideas in docs/DECK.md "THE BYTE"):
  - Working: OVERCLOCK `00001111`, DEL `01111111`, 42 `00101010` (a line), and the calls (v16.42): b0y `10110000`,
    SYSOP `11010100` (a prank call; it's 212, the number on DIALUP's ad).
  - **Broken promises:** OVERFLOW `11111111` and DOUBLE TIME `10000000` say "armed for your next run" and do nothing.
    Build them or change their lines.
  - **No hints:** the card says hints are around the game (logos, posts, G0D, the codex), but there's only one: KERNEL's
    logo has `0x2A` (42). Each working code wants one. SYSOP's has the ad.
  - MONO `00000001` is built (v16.43: a hidden palette). More whole-game effects
    (a constant glitch, chromatic aberration).
  - Calls for more crew (a line each, in their colors: one line in BYTE_CALLS).
- **The FUSE's place on the deck** (meat notes, Greg 2026-11-30): it sits up with the mk III parts, but it powers mk IV;
  it belongs down by the UPLINK. It's in the deck's art (asxii_art/deck_board_v07): move it there, then its coordinates
  (engine/deck.js DECK_PARTS fuse; engine/deck_screen.js, the FUSE's bput lines).

## Playtest notes (Greg's meat notes, from 2026-11-21)

### Training
- **Open:** a little flicker of POPS's popups between one and the next, now and then (Greg saw it at the start of
  "STORE puts things in it for later...", on desktop). The audit's likeliest cause, fixed after v15.59: the header row
  was a frozen copy while a popup was up and live between them (it's copied every frame now, its tints too); also a
  frame with no target kept the last place, and wipes don't lay popups out. Greg to look again.
- **Open: CORP TRAINING's name** (Greg, 2026-11-23): BASICS reads best, but the BASICS tab is right above it. NEWB?
- [x] **The error shake in POPS's trainings** (Greg, 2026-12-02: "yea we can add something in there"). One wrong-move
  shake for the whole game, DENY in data/fx.js (the neon editor's FX tab). A wrong tap in any of POPS's trainings
  shakes, and he says so in his "do this" line ("nope" in data/tutorial.js). SNEAKERNET uses the same shake. v16.60.
- [x] **The training's kit pick is THE LOADOUT** (Greg, 2026-12-02: "they should really be the same thing"). The real
  kit picker with two kits, GHOST LITE and BRUTE LITE (SYSOP's demo kits, named so they aren't taken for the real
  ones). v16.60. Greg hasn't played THE LOADOUT or CUSTOM yet: look them over.
- [x] **A training for the DECK's SNEAKERNET slot** (meat notes, Greg 2026-12-02). DIALUP calls the first time you
  open THE DECK with SNEAKERNET unlocked and offers the tour: where the slot is, SKILL TREE, skills, augments, the
  TERMINAL's commands, tools. On your own deck, in his colors. The s_ lines in the TRAINING tab; `deck.dialup` in THE
  SHELL replays it. v16.62. In HOW TO PLAY > TRAINING too, the fifth box, THE DRUM (SNEAKERNET skills) (hidden till the slot is open): v16.63.
- Dropped: unlocking SNEAKERNET's DECK slot sooner, because it wasn't needed for SYSOP's job (Greg, 2026-12-02).

### UI
- **A color picker popup for SETTINGS' palettes** (meat notes, Greg 2026-11-30), like the card colors'. There may be
  many more palettes and their names are longer: maybe a list, each with a chip of its background color.
- **Sub-tabs: slide between them, and arrow keys** (Greg, meat notes 2026-11-29). On a list with sub-tabs (THE BOARD's
  REP page, the BOOK, SHRED, the LOCKER), switching slides the content left or right. And the sub-tabs aren't in the
  keyboard's arrow-around yet (engine/keyboard.js): they should be. (The UI pass, at the top.)
- **THE BOARD's name:** "BBS board"? Or a better name for the whole section (it was up for a rename once). BBS = bulletin
  board system. More names (Greg, meat notes 2026-11-24): LEGACY, CLOUT.
- **The quest list** (Greg, meat notes 2026-11-24): once there are more quests, a short scroll area (about 5 lines) with
  the quest's info below it, in place of the < > arrows. And highlight the main quest while it's active (SYSTEM
  FAILURE). Wait till there are more quests.

### Quests and story
- **The MEDIX basement scene** should foreshadow the NetHack / SNEAKERNET stuff: maybe a second panel of sneaking through
  the basement past a camera, in rooms, looking like what that mode ends up as. (PRODIGAL, v16.04, does it for the
  trace to the sub-basement; the MEDIX scene itself is still as it was.)
- **NEW USER's copy pass** (Greg, 2026-12-01): docs/NEW_USER_COPY.md, every beat in order, Claude's rewrites
  in. Waiting on Greg's read, then "apply the copy doc" (some beats need code: the sign-up screen in the dial-up scene,
  a reply choice in a scene, THE BBS's first line).
- [x] **Bug: replaying a scene from QUESTS doesn't switch the music** (meat notes, Greg 2026-12-01: NEW USER's step 2).
  Fixed 2026-12-02, v16.54: NEW USER's three scenes had no track in SCENE_MUSIC at all (first play or replay); they
  play EVENT HORIZON now. tests/forty checks every scene has one.
- [x] **The REGISTERED cutscene is kind of lame** (meat notes, Greg 2026-12-02). Rewritten, v16.62: DIALUP watches it
  with you on SYSOP's own CAM and talks you through it; you ask about SYSOP (a choice); SYSOP calls up to his mom. Copy:
  docs/NEW_USER_COPY.md. PAID IN FULL (registeredSeen) is as it was.

### Balance
- **A new REP tier: ADMIN or DEV** (meat notes, Greg 2026-12-02): hidden until every other REP buy is bought;
  "developer" in it somewhere.
- **LEVERAGE** isn't a great exotic yet. Ideas: real debt without buying anything (take a loan, give your money away);
  let it go below -250 at the UPLINK.

## Big features: the next layer of the game

The user, 2026-10-26: these are the features still to flesh out. REP and quests tie together: some quests are
unlocked by REP, and some quests unlock REP.

### 1. Gear and scrap mods
**Greg, 2026-11-07:** "we are pretty good on gear for now."
- **New gear ideas** (Greg, meat notes 2026-11-22; ideas only):
  - (TAUNT, POSSESS and MEAT SHIELD are built, v16.01.)
  - **Deck power:** gear that gives your deck more power, for a corp or for some clicks.
  - **GHOST:** a G0D.exe-like helper, weaker: it lasts a corp, then burns out. It knows nothing, but has lots of INT,
    and clicks nodes itself. Or a crew member that does nothing but carry INT (for MEAT SHIELD). Or a ghost of your
    last run on this seed: it plays it the way you did, and on layers you passed it already knows the real node. Maybe
    only on a seed you just died on. (Claude: FORGET-ME-NOT already saves each seed's path, save.paths; the BOSS chip
    idea GHOST in docs/DECK.md is close.)
- **PACK RAT** (exotic; the gear top-up's big cousin, RELOAD is the built one): mod row = gear slots, rewards = gear,
  every stack +1 each corp (docs/EXOTICS.md, "All items").
- Exotic gear: only NUKE. Ideas: PARADOX / ENTANGLE / BITFLIP (below).
- **Codex hints for the gear reactions** (not written yet): GRAVITAS (TILT = a free gravity drop), ENTROPY (SHAKE
  sets off its shuffle). Could go in each corp's codex entry.
- **More corp mods -> gear?** (the user, 2026-10-27): only the tap-to-use ones moved (v13.62). Others that could: none
  picked yet.
- **Gear ideas (the user, 2026-10-27):**
  - **SHORT** (short circuit): fries 2 ICE that sit next to each other. (BLAST is an aimed 2x2, so SHORT is close to a
    small BLAST. Keep it only if it gets its own twist.)
- **THE WORKBENCH, what's still open** (built v14.12-v14.15; the whole design talk is in the archive):
  - Keyboard design tweaks and the line over it (the user: not sure yet). The look: off-white / beige Commodore
    colors (the user: leaning, just a note).
  - **DIVINE** red letters (from G0D; the bench's SPECIAL row waits for them); wildcards (*) from fishing
    (today only by shredding the corrupted software it brings up); a use for digits in mods (docs/DECK.md: a code with a digit makes a chip). Letter
    counts: no recipe uses I; digits 1-9 none; J, Q once.
  - [x] Done 2026-11-30 (v16.37): an [x] on each pinned row. **Unpin** (meat notes, 2026-11-30): the build page needs a way to take a pinned item off.
  - [x] Done 2026-11-30 (v16.37). **Corrupted software, a sure digit** (meat notes, 2026-11-30): shredding one always gives at least one number, or
    a * (rarer). Another way to get digits, with the three-of-a-kind idea below.
  - [x] Done 2026-11-30 (v16.37): three of a kind. **Letters, especially digits, are hard to get** (meat notes, 2026-11-30): 4, 6, 7, 8 and 9 are rare, and Greg has
    one 5. Idea: put three of the same letter in and get a random letter you don't have.
    **Decided (Greg, 2026-11-30):** three of a kind typed at BUILD (AAA, 777): the BUILD button says it gives you the
    component you have the least of. Not a recipe in the BOOK. ZZZ stays SNOOZE (the one code with a letter three
    times), so three Zs can't be traded. Pocket shredder: the same components as the bench.
  - **`* * *`: three wildcards** (Greg, 2026-11-21, an idea; not built). Today it lists the first three recipes that fit
    ("* FITS N: PICK ONE"), always the same three. Idea: three wildcards build something super good, and always the
    same thing, like an exotic mod or an exotic / BOSS chip. Maybe work it into a quest. Dropped for now: a random roll.
  - What a letter's rarity means once you craft with it (Greg, 2026-11-05: keep each letter's rarity, so the keyboard
    can show the colours).
  - How safehouse gear works (install anything? swap?). Leaning: you can't swap out an equipped mod; maybe you can
    only shred it, or unequip it.
- **Fishing mods** (Greg, 2026-11-11: could be fun): mods or gear that change fishing. **Dropped:** unlocking the PIER
  with a feat (Greg, 2026-11-11: not needed).
- **Gear to concept:** more gear with bonuses, even if it's only worth selling (SHARD and BOND are the first).
  Logged: ENTANGLE (link two nodes), exotic tiers of today's gear. EXOTICS.md has more. (PARADOX and DECODER moved
  to docs/DECK.md as the shell chips `undo` and `decode`.)

### 2. REP and THE BOARD
- **The plan: `docs/PROGRESSION.md`** (2026-10-28, screen mockups on a page). Much of it is built (THE BOARD, feats,
  crew, CALL gear). **Decided (Greg, 2026-11-11):** CALL rarity is fine (POPS joins on the first
  call; the other crew at 5). No questions left.
- **Ideas logged:**
  - Mod storage between runs (LOCKER exists: cash out, keep 1 mod a step lower): rent per run, 1-2 mods.
  - **Palettes unlock** by beating their corp (not built: SETTINGS offers every palette today). Big logos as unlocks.
  - **With the BUYBACK feat:** a REP unlock, THE FENCE 10% cheaper (Greg: price and level). The FEAT box over the win
    page: a solid background that isn't the screen's (the REP color?) (the UI pass).
  - [x] Done 2026-11-30 (v16.37): the TRASH and the PIER's THROW BACK (not KEEP WHAT I HAVE yet). **The pocket shredder** (meat notes, Greg 2026-11-30). **Decided (Greg, 2026-11-30):** a SYSOP REP post. The
    tray's TRASH becomes a shredder: gear you drop on it comes apart into components at your WORKBENCH. The same post
    turns other throw-aways into shreds: the PIER's THROW BACK becomes SHRED for gear and chips; maybe a reward's or a
    cache's KEEP WHAT I HAVE too (where it makes sense). Open: the same letters as the bench, or fewer.
  - **A cash-out shredder chip** (Claude, 2026-11-30: SELF DESTRUCT is the only chip that shreds, and only on a death):
    everything left on you shreds when you cash out. An idea, not decided.
  - [x] Done 2026-11-30 (v16.37). **LOST LOOT, reworked** (Greg, 2026-11-30). **Decided:** it's a shelf at the WORKBENCH that lasts, like the LOCKER
    (a separate tab). Only chips: one that comes with your belt full goes in (mostly rivals' ripped drops, PIER catches).
    It stays through deaths and cash outs; nothing comes home on its own. TAKE at a WORKBENCH puts one on your belt, and
    from there it's a belt chip: carry it to a cash out (a ripped one brings the heat then; its usual blurb says so, no
    popup). That closes the hole where a ripped chip in LOST came home with no heat. Holds 4 (the least worth keeping
    shreds when it's full), a SHRED button on the tab, the KEEP / SHRED switch stays, never from practice or training.

### 3. Quests and RPG elements
- **NEW USER needs work** (Greg's meat notes, 2026-11-30; docs/NEW_USER.md): the intro is hard to follow:
  having DIALUP and finding the ad isn't clear. Make it less cryptic. Maybe a good place for a dialog tree, so you can at
  least answer him. (Greg's note trails off: "having dialup and finding the ad feels is"... ask what it feels like.)
- **More than one quest at a time** (a quest log: a list that scrolls, the active quests, then the completed ones).
  **Decided (Greg, 2026-11-06):** wait until there's a second quest (probably the first crew quest). Until then,
  anything added to SYSTEM FAILURE shouldn't assume it's the only one.
- **The mold, more of it:** a short side quest that touches on it (the user's idea; held for now). Also: **MOLD as a
  sector event** (2026-10-30): once unlocked, it can come up as a random event in regular runs too.
- **Crew quests** (the user, 2026-11-04: a quest per crew member, some hidden): ideas in `docs/CREW_QUESTS.md` (each
  built on the crew member's counter-rival; ROOT and BRICK's unlock a crew member). To pick from.
- **Break a fellow hacker out of a corp:** one spot on the map is that corp; maybe offered after a stage, with the next
  stage built around it; you can turn it down; beating it unlocks the meta thing.
- **The call as an item** (expensive or random): more than a heal, e.g. a different level, or softening / cancelling
  the corp events. (Also: the deck's CREW jacks, docs/DECK.md.)
- **Challenge quests:** the first OMNI stage with few mods (none, or nothing above epic); carry a worthless scrap mod
  through 3 stages (BOX OF WIRES fits).
- **Hidden entrances:** a nuked / removed corp's node stays on the map and leads somewhere strange; a secret ad (or an
  ad + a mod you own) starts something (ADS.md "Secret ads"); ads you can buy from (a puppy for a quest); an emoji
  with a quest purpose.
- **The feel: FTL's quests and interactions.** Brainstorm together. **Random encounters, FTL style** (meat notes
  2026-11-06): you choose from 2 or 3 options, and you might get a reward.
- **Cutscene art:** random traces running up that aren't in the drawings; more color work; more art for the later
  frames maybe.
- **More quests** (the user, meat notes 2026-10-28):
  - **The symbol path:** you find a symbol that is a path through a network (a very simple treasure map). Go through a
    sector that way and you get a bonus, or the final node turns into a special boss. Needs a special sector map, e.g.:
    `.-.-X` / ` \.-.` / `   /` / `  .`
  - **POPS's old corp:** a quest that unlocks when you call POPS in the corp he used to work for.
  - **Safehouses need something cooler** (meat notes 2026-10-29): they keep some mods from a run you died in (that part: DECK.md's BLACK BOX), or offer
    crew CALL gear. Probably a REP unlock. Or simpler: a boosted safehouse, 2 INT and an item or two.
- **G0D:**
  - **G0D as an acronym:** **Decided (Greg, 2026-11-11):** a MEDIX lab label, batch G, generation 0 (QUESTS.md "What
    G0D is"). Still open: where the game lets that slip (a crash unit's label, a codex line, the ending's art).
  - **THE SPORE TONGUE's voice** (2026-11-11): G0D's lines growl as they type (a deep modem, engine/heaven.js). In stage
    3, when it stops speaking English, should it sound wetter and hissier? (docs/G0D_VOICE.md)
  - **The mold turned up as the quest goes on** (today: the M0LD events set it, v14.39).
  - **G0D flashing in on SECTOR CLEARED** now and then (meat notes 2026-10-29).
  - **G0D.exe** (built from the dev menu, v14.60-v14.62: engine/g0dexe.js; its design and build notes are in the
    archive). Open:
    - **The quest to get it** (Greg, meat notes 2026-11-22): a cult racing you to bind G0D; DIVINE letters, G0D'S
      EYE, a ritual route, stacked corps. docs/QUESTS.md "The G0D.exe quest: the cult". **Not a cheat (Greg,
      2026-11-21):** once it's the real way in, getting it stops making a run practice (engine/g0dexe.js g0dxSetup).
    - **After Greg watches it:** workbench building barely tried; tuning (the map scores, what it buys and rerolls,
      when it taps $ nodes, the 1s think at 1x). (Keys, the belt and the quest runs: done v16.15.)
    - **Its face** is a placeholder eye (data/art/faces.js `g0dexe`): redraw in the ART tab.

### 4. The end game (details: docs/ENDGAME.md)
- **The ending's leftovers:** the art (placeholders to redraw).
- **KITCHEN and ZER0** (the terminal's log in the ending) are only art today. Hide a seed or two in there that are
  real special seeds (the gauntlet, below, or fun made-up ones). **Decided (Greg, 2026-11-06):** not now; later.
- **An end game quest: from a hacking game to a hacker game** (Greg, 2026-11-06: "this and rebuilding god as a ai
  assistant i think would be interesting and take it up a notch"). After G0D, a quest that reaches outside the game:
  the PSYCHO MANTIS boss (section 7: go offline, a hidden word in the URL / tab title / console) and rebuilding G0D as
  your AI assistant (G0D.exe, section 3). Claude's thoughts, to talk through: the G, the 0 and the D (G0D.exe's pieces)
  could each be hidden that way (one in the page's URL, one in the console, one only while you're offline), and MANTIS
  guards the last one. Section 10 ("make it more of a hacking game") fits here too.
- **More boss seeds** (Greg, 2026-11-06: "i really like how the god boss turned out"; "all worth keeping around", he's
  thinking on them). Not a long quest like SYSTEM FAILURE: find a seed somewhere, two sectors of buildup, then a boss
  (like H3AV3N). Do the "per-seed definitions" cleanup (Medium and small) with the first one. Claude's ideas:
  - **TWIN:** it can only watch one window. Open the game in a second tab and hit it from behind. Hint: "i can only
    watch one of you." (The two-tab save guard it needed is built, v14.52.)
    - **How tabs talk (2026-11-07):** neither tab launches the other. Any tabs of the game in the same browser hear
      each other on a `BroadcastChannel` (engine/save.js TABS uses one). Not across browsers or a normal and a private
      window; across devices it's Firebase (multiplayer has it): a TWIN where your phone is the second window. A
      hidden tab barely runs (desktop timers ~1/s, no drawing; iOS freezes it), so each tab acts while you look at it
      and the shared state lives in the save. `window.open` isn't needed (phones block pop-ups without a tap).
      file://: Chrome lets local tabs talk, Firefox doesn't; test it.
    - **The fight:** desktop: two windows side by side, it faces the focused one, you strike from the other. Phone:
      switch tabs; the page knows you left (page visibility, SLEEPER's signal), it turns to the tab you're in, and the
      other one gets a few seconds' opening.
  - **PHREAK:** a phone phreak. It talks in keypad tones; you play them back (the Simon corp's idea). Weird-hard: it
    wants 2600 Hz, whistled or played into the mic (asks for the mic; phones too). Seed: a PIER catch, or a payphone node.
    - **The mic (Greg, 2026-11-06: analyze the frequency):** getUserMedia + an AnalyserNode (FFT ~8192 at 48 kHz: ~6 Hz a
      bin). It counts within ~±40 Hz of 2600, held ~1s, with a meter showing how close you are. 2600 is a high whistle:
      a tone app or another device counts too (that's phreaking). A way through without the mic (denied, or none): a
      keypad of the tones, harder but possible. Say on the prompt that it only measures pitch, nothing is recorded or
      sent. The mic needs a secure page (https is fine; test file://).
    - **The hint (Greg likes it):** the real 2600 trick came from a cereal box toy whistle. A made-up cereal ad: "free
      toy whistle inside!" The ad is where you find the seed.
    - More with the same pitch check: match the boss's tone to break a shield; hum its keypad tones back.
  - **The mic, more broadly** (Greg, 2026-11-06): pitch, loudness, silence and claps work offline in every browser
    (shout to break a shield, blow on the mic to clear mold, ICE that wakes at a noise, clap a rhythm). Speech to text:
    the browser's own (Web Speech API: Chrome / Edge send audio to Google / Microsoft, Safari to Apple or on device;
    needs the net; not Firefox, so a typed fallback). Fully offline: a small model in the browser (a 40-75 MB download).
    A paid service would need a server for the key (a PHP proxy on DreamHost): overkill for now. Speech to text is for
    the special moments: saying a password, talking back to G0D.exe or MANTIS.
  - **SLEEPER:** it can't see you when you close your eyes. Turn the screen off or switch apps and its guard drops
    (page visibility).
  - **CRON:** only there at a real time ("come back at 3:33"). Ties to the daily seed.
  - **OVERFLOW:** a buffer overflow. Its health counter wraps: heal it past its max and it rolls to zero. Or a long
    string typed into the seed field. (Section 10: something in the game you can hack.)
    - **The long seed (Greg, 2026-11-07):** seeds stay capped at 16 (`cleanSeed` cuts the rest), so normal seeds never
      break. OVERFLOW looks at the raw text before the cut: a `?seed=` link over 16 characters (or full of junk
      symbols) wakes him instead of being trimmed. In settings the seed box could let you type past its edge, the text
      glitching and spilling over the screen, and that wakes him too.
  - **SOURCE:** the word is in the page source / a code comment (desktop). Phones need the URL fallback (MANTIS): a
    stage of a fight, not a whole one.
  - **KONAMI:** too strong to beat, until you enter a cheat code mid-fight and the game's own dev menu opens against it.
    (Greg likes it, 2026-11-07; the dev menu as a terminal: section 10.)
  - **PHISHER:** a social engineer. It phishes you with fake prompts (session expired, enter your seed; a fake update;
    a fake CONTINUE), each with a tell (a typo, the wrong font); a fake costs you. The PHISH theme turned around.
  - **GHOST:** your own best run (REPLAYS) as a boss: it taps what you tapped; race yourself. Close to DOPPEL, at boss size.
  - **Kept for another quest or boss** (Greg, 2026-11-22, from the G0D.exe boss brainstorm): **COLLAPSE**, the seed's
    map crumbles from the bottom up and you run node to node ahead of it (each node a one-layer breach). **A quiz**, a real
    multiple-choice one (not glyph taps). **The deck as the board**: a boss fought on a circuit board like your deck,
    chips dragged in and out of its sockets (Greg likes it: "there should be some sort of thing where the deck is the board").
  - **Where the seeds turn up:** the ending's log (KITCHEN, ZER0), a hidden ad, a PHISH catch, a crew call, the codex's
    ciphertext, the console. A seed could also be a code on the deck's BYTE (docs/DECK.md).
  - Claude's picks: TWIN (works everywhere, nobody expects it), OVERFLOW (pure hacker logic), PHISHER (fits the story).
    PHREAK's whistle is the weird-hard one, like going offline.
- **An H3AV3N leaderboard** (replaying it after a win works already).
- **A gauntlet seed:** one of each corp, in order, in a single line (stores / fishing off the sides, no skipping corps).
  (GAUNTLET the sector event is built: one line, no choices, one market.)
- **A daily seed** and a daily leaderboard (none today): a pinned row on LEADERBOARD > SEEDS.
- **A mod you always start with:** moved to docs/DECK.md (the BOOT chip STARTER).

### 5. The map and run structure
- **Different markets** (the user, meat notes 2026-10-28): black market / grey market / open market.
  Another shop that sells only corp mods and gear, maybe dearer (meat notes 2026-11-15).
- More varied layouts: missing nodes, skip-lane links, sideways links, dead ends, other shapes per sector.
- Moving backwards / the frontier (pick any node linked to one you've visited), or allow clearing the whole map.
- Node count that keeps climbing; past the 4x4 grid (phones fit ~6 columns).
- More final bosses, each its own mechanic (OMNI is the only one).
- Long-run issues: power creep, a guaranteed heal each sector.
- **A portal node** (Greg, meat notes 2026-11-08): a sector node that takes you to a quest seed, or a portal to
  another random place or seed.
- **A pass on more store types and other non-corp map nodes** (Greg, 2026-11-21). In it:
  - **THE KILN** (was THE CHROME FORGE, was "the fuse node"; **Decided (Greg, 2026-11-22):** THE KILN, short): bring 2
    exotic mods, fuse them into an exotic chip (docs/DECK.md "Mashing 2 mods together"). It's tied to the G0D.exe quest
    now: the only place that crafts with DIVINE letters, on seeds of its own (docs/QUESTS.md "The G0D.exe quest").

### 6. Anomalies and sector events (design: `docs/SECTOR_EVENTS.md`)
- **Still open:** a THREAT level later; tying the sector boss to the
  event further (parked; it already carries the event's anomaly).
- **Overlapping events, still open:** more scales (quests, REP level: the user, 2026-11-04, 'quests or other things can
  start to scale those values'); the editor's TESTING picking a pair; turn RAT RACE / CHEF'S CHOICE down to 3-4 after
  the d0g quest is real (today the scale keys off beating d0g as a rival).
- **Decided (Greg, 2026-11-05):** don't worry about sector event balance or tiers for now; the recent updates (stacking,
  weights, scales) should even them out.
- **New event ideas** (meat notes 2026-11-06, later):
  - **More ads** (meat notes 2026-11-15): an event that brings up more ads, for when you want them: ads that heal
    you (moved to docs/DECK.md: the BIOS chip ADWARE), or hacking ads for loot.
- **Event tiers, later** (the user, 2026-10-30: not now): harder events only deeper. For now the rule stands: sector 1
  is clean, and from sector 2 any event can show up.

### 7. New corps
- **A graphics card corp** (Greg, meat notes 2026-11-25), an NVIDIA parody (a name of our own, not theirs: VRAMCORP,
  TENSORA, NVIDIOT).
  - **Decided (Greg, 2026-11-25):** it's **NVY** ("envy": NVIDIA's name is from *invidia*, Latin for envy). Three
    letters like a ticker, which also nods at AMD. Slogan: "green with NVY." It makes the decks too: KESSLER is its
    deck line (the mk V, always one mark better than yours), and the NVY KESSLER ad already runs (dist/data/ads.js
    `deckmk5`).
  - Idea: its rival is "the other 3 letters" (the AMD nod, already a joke in the ad). It could be a corp of its own
    later, or just a name NVY sneers at.
  - It makes graphics chips. The boss reward could be a legendary chip ("1080"); maybe its rewards are almost always
    chips.
  - Themes: parallel processing, multi-threading; the most valuable company, every price over-inflated.
  - Tells: a stock price; something with the graphics (the nodes change look).
  - Greg's tell idea: the real node is the one with the right glyph, and the glyphs swap round every node but the
    real one. So TRACER and the like only work until the glyph moves on. Close to what we have, but not the same:
    SH3LL moves the real node itself, and ENTROPY reshuffles every node with the tell going along with the real one.
- **A PSYCHO MANTIS boss** (the user, meat notes 2026-11-06; **Decided (Greg, 2026-11-06):** part of an end game quest,
  section 4): a boss that reaches outside the game: "unplug your internet", "open the inspector"? Talked through
  2026-11-06 (Greg: "i like the weird hard ones"):
  - **It reads your mind:** it knows where you'll tap (your cursor on desktop, your habits from the save), so playing
    normally can't beat it. FOURTH WALL already reads your save; this is the step past that (Mantis's port 2).
  - **Go offline:** "unplug your internet" (airplane mode on a phone). The browser sees it go offline; it loses you and
    can be beaten. Greg likes this one.
  - **A hidden word you type in** (Greg's idea for "the inspector"): the console alone won't do (phones have none, and
    browsers differ). Claude: put the word in several places at once, so every device has one: the address bar (the
    URL's #word: "look up"), the tab's title (a phone's tab switcher), and the console (a bonus for the curious on
    desktop). You type it in the seed's text field. (Copying it to the clipboard works too, but it overwrites what you
    had: probably not.)
  - Other outside tricks the browser can see: switching tabs, turning the phone, resizing, keyboard instead of a
    cursor. Fake-outs between phases: a fake crash, a fake update prompt, black with its name.
  - The trick has to be findable: after a couple of fails, a hint (b0y or POPS).
  - Open: how many phases.
- From CORPS.md, not built: UNICORN (very rare), MAGIC (stage magic), ALARMS, the chain corp, the case corp
  (upper / lower case), the stock market corp. CORPS.md marks every built corp `(built)` on its heading.
- From the old ideas list, not built: bad security (passwords that rotate: BUDGETWALL / PASSWORD123), the dating app
  (SPARKD, a catfish boss), an arms dealer (GUNMETAL), the punk corp (details to come from the user), sudoku /
  crossword. KERNEL (the seed corp) reseeding the map from its boss. THE CHOIR as a "ministry" (a per-corp word instead of "corp").
- A second boss mod for the corps that have one (71 corp mods left; 11 corps give boss gear instead, v13.62).
- **CHUCK E. CACHE has a 1UP in its logo** (meat notes 2026-11-06): do something with that once 1UPs are unlocked? **Decided (Greg, 2026-11-15):** a mod, not a deck chip.
- **A corp with a denser grid** (Greg, 2026-11-23: "a corp that had a 1/2 or 3/4 grid tile size"). The 4 x 4 board
  sets the whole 36 x 38 screen (docs/LAYOUT.md section 1), so the board area (34 x 23) has to stay as it is. Dropped:
  adding more and more nodes as you go deeper, because the game feels good at 16 (Greg, 2026-11-23). The grids that
  fit the board area:

  | Grid | Node | Gaps (across, down) | Board |
  |---|---|---|---|
  | 4 x 4 (today) | 7 x 5: frame + 5 x 3 glyph | 2, 1 | 34 x 23 |
  | 5 x 5 | 6 x 3 | 1, 2 | 34 x 23 |
  | 6 x 6 | 5 x 3: the glyph only | 1, 1 | 35 x 23 (36 is allowed) |
  | 8 x 8 | 3 x 2: no glyph fits | 1, 1 | 31 x 23 |

  - **Smaller nodes, same grid** (Claude's pick): 6 x 6 for that one corp. Nothing else on screen changes. A node is
    about 54px wide on a phone (76 today), still easy to tap. Engine: a layer gets its own node size (`TILE_W` /
    `TILE_H` are global today). 8 x 8 would need its own 3 x 2 glyphs: a gimmick corp, not a sector.
  - **Scale the board down** instead (nodes keep their frames, at 3/4 about 5 x 5): the renderer needs a second font
    size for the board alone, and hits, wipes, the fall-apart and hover all have to know it. At 1/2 the text is about
    7px on a phone: too small.
  - **Open:** with no frame, how does a node show its state (scanned, picked, danger)? Color, a background tint,
    blinking?

### 8. Achievements and cosmetics
- The feats cover the achievement list (first win, NAKED, OMNIVORE, layer 50 / 100, perfect streaks, SPEEDRUN, BIG
  SPENDER, EASY COME, G0D SLAYER, WITH A SHOE / INFIDEL), and titles and logos unlock from them. Still open:
  hats / accessories, card frames, more titles ("SIGIL BREAKER"), cosmetics bought with REP.
- [x] Done 2026-11-30 (v16.30). **Animate the rest of the locked card colors** (Greg, 2026-11-30): a pass through the 20 locked colors, giving a
  little animation to the ones that don't move yet: RUST, MINT, ROUGE, COBALT, LAVA, BUBBLEGUM, BRUISE, STEEL, CANDY,
  LILAC. Each is an fx (engine/fx.js CARD_FX, its settings in data/fx.js, its card in tools/data/fx_file.js, its key in
  tools/editor/palette.js CARD_FX_KEYS). Ideas to start from: LAVA bubbling and glowing, RUST flaking off like KABOOM's
  crumble, STEEL a cold sheen, BUBBLEGUM bubbles that pop, CANDY a stripe, MINT a cool sparkle.
- [x] **Animated card colors**: built v16.23 (batch 5). **Decided (Greg, 2026-11-30):** a style's `fx` (one system, not
  one-offs); names BOREALIS, CORRUPT, SIGNAL, BLOOM, KABOOM; CHROME, PLASMA, MATRIX, VOID move too; it plays on the cards
  and logo blocks, and your name's one line (the title screen, the end screens). Not yet: the race's chips, the
  multiplayer lobby's lines beyond your own, the leaderboard. (Greg, 2026-11-29) Some card colors move: an overall color shift like the northern lights,
  or glitchier, like d0g's effect; the hot (RIPPED) chips' magenta run is another look to borrow. **Decided (Greg):**
  the effect is part of the color itself (not a title's). Add 5 more colors for it, each with its effect, for 32 in all
  (Greg, 2026-11-29). The effects go in engine/fx.js like the rest; the chip is
  drawn in a few places (the name chip, THE BOARD's card, a race, the boss rewards logo), so each needs to animate.
  Probably locked behind CHROMATOPHORE too, or a REP buy of their own.

### 9. Lean more cyberpunk
- **The city's name** (meat notes 2026-11-21, lore): base it on a Midwestern region, not the east or west coast or
  Tokyo. The rust belt. Ideas: Nokomis, P City, Grand Forks, Sioux City.

### 10. Make it more of a hacking game
- Something in the game itself you can hack, like the seed (OVERFLOW, section 4).
- **THE SHELL (was THE TERMINAL): the plan is docs/SHELL.md** (2026-11-11: the next big feature, Greg). The notes below fed it.
- (The dev menu as a one-line terminal, Greg's 2026-11-07 / 11-08 notes: built as THE SHELL, with its commands
  unlocking, charges, give.mod, run.seed, mode.god, run.die, kill. Left: the "rooted" mark on the leaderboard: the UI pass.)
- **A hacker boss whose weakness is your sound muted** (Greg, meat notes 2026-11-08). Like PSYCHO MANTIS (section 4):
  the fix is outside the game.
- **Mini-games** (Greg, meat notes 2026-11-11): like Skyrim's lockpicking, Cyberpunk's breach or BioShock's hacking.
  A short puzzle, slightly skill based. Maybe a rhythm pattern game (DDR, Guitar Hero), or a sliding tile puzzle.
  Open: where they go (a node type, a locked cache, a quest step, gear?).
- **A second window** (Greg, 2026-11-07: "a boss is neat. but we could also just open another browser window and have
  a little terminal there you could type in or all sorts of stuff"). TWIN's trick (tabs talk on a BroadcastChannel)
  for more than a boss: a second window that's a little terminal you type commands into, feeding the game. Other uses
  to think about: a second screen showing the map or a trace, a crew member "on the line" in the other window, a
  rival's window you hack into. Same limits as TWIN (same browser; a hidden tab barely runs). One terminal could do
  both: the dev-menu terminal above, popped out to its own window.

### 11. THE DECK (your own ICE)
Built v15 (mk II to mk IV, the chips, crew jacks, THE FUSE): the plan and its open parts are `docs/DECK.md`; the first
plan (2026-11-15) is in the archive. Still open here:
- Whether a progression wipe (`PROGRESS_EPOCH`) wipes the deck, or it stays like the codex.
- Slotting into mods themselves (meat notes, workshops: "adding an extra letter to mods"), maybe a workbench thing.

### 12. A NetHack-style dungeon
Built as **SNEAKERNET** (docs/SNEAKERNET.md; merged 2026-11-28): the sneak-in mission, fog of war, the warehouse, the
oracle / Sokoban / mimic ideas (THE PUSH ROOM, HONEYPOT). Still open from the first notes: going in after you nuke a
corp (its sub-basement).

### 13. Other game modes (meat notes 2026-11-21)
- Other games or mini-game modes to try: a **farm sim** (farming mold for chips and loot), **tower defense**, a
  **Candy Crush** style match game, **horde mode** waves, **missile defense**. Ideas only; none picked yet.

## Low priority


### Enemy and ally hackers (low: the user 2026-10-29, "we don't need any more"; the lore was great)
- **Still open:** per-hacker emotes (only GG_EZ and HYPE have them); multiplayer on the new cursor; more hackers (RTFM: its line is not "real
  time fun machine"; names from the user's notes: **s3iz**, **alpha haxor**, **kupreg**, **circo 77**, **Doctor kitten
  face**); balance from play. Using a crew member's logo (as yours) makes their calls less rare.
- **Allies, more:** give crew mods, tie them to your history with that hacker. Mods on good hackers. (Crew LVL 2 posts
  are built: POPS's is TRACER.)

## Polish (the user, 2026-10-29: the finishing passes)
- **Playtest clock (later, if the `TIMING` list gets in the way):** tools/checks/playtest.js ignores hint changes for
  the corps in `TIMING` (LIFTCO, SQUALOR, STREAMFLIX...), because their hints run on the real clock. To check those
  too, fake the page's whole clock (`performance.now`, `Date`, `Math.random`, animation frames). A fixed `now` alone
  isn't enough: they compare it to timestamps saved when the layer appeared (`lv.shownAt`). The playtest's own waits
  run on that clock too, so it's a real job.
- **BACK / LEAVE / CLOSE** (built v15.17-v15.21: top left is the way out, LEAVE top right in a run, CLOSE with its
  popup; the decisions are in the archive). Left: multiplayer's buttons, with its overhaul.
- **Phone battery** (meat notes 2026-11-15): the game drains Greg's older phone fast. Look for savings: draw only
  when something changed, a lower frame rate when the screen is still, pause it all in a hidden tab, lighter effects.
- **Boss intro pass** (the user, 2026-10-29: "it's all working for now", but the whole boss intro could use a little more): the corp's logo on it, and more.
- **INTRO PASS:** after the user has lived with it. The intro keeps playing every time; the NEWB / LEET screen only on
  a truly fresh start (maybe a URL switch keeps it all, for testing; `INTRO_ALWAYS` in engine/intro.js). Glitch /
  animation effects on the title card (noise in the log, the map drawing in with static, a burst on handshake, the
  logo decoding in). The title card art round (the user is trying things in asXii first; the old lettering samples:
  `docs/art/logotype_round4.png`, `logotype_n1.png`, `logotype_round5.png`, text in NAMES.md; the title switching
  between the face and the lettering). Your profile shuffling as you log in. The maps more animated (the user,
  2026-10-27): the white path lines light up, or each continent lights up with brighter white borders.
- **Mold on the title** (Greg, 2026-11-09, someday, a nice detail): G0D's mold as an extra faint background layer behind the
  face, or a subtle noise effect over the top. (The mold's looks: engine/fx.js; the mold wipe: engine/effects.js `wipeMold`.)
- **G0D's eyes, here and there** (the effect and the eyes wipe are built, v14.70; 15% of transitions, v14.73). Open:
  - Where else the eyes go (the map, menus, the death screen). Maybe more of them, or a bigger chance, as the quest goes on.
  - Tune by eye (the FX tab): how often, how many big ones, how heavy the letters are at full.
- **Sector event cards:** the user's art for the 14 card pictures (5 x 3 placeholders in data/events.js). (Still wanted: "update art for sector events", meat notes 2026-11-06.)
- **COPY PASS (text):** a terminology pass on the whole game, to lock the terms down. Settled so far (the user, 2026-10-29):
  **going deeper** = moving on through the sectors (the UPLINK says it; push on, next sector... say it this way). The INFO page, the training (POPS's lines), the mod and gear descriptions, and the ~180
  "integrity" mentions (the header says INT; INT everywhere, or only where space is tight). **Ad copy** (meat notes
  2026-11-06): "you are the product!"
- **Codex and menus pass** (with HOW TO PLAY):
  - **HOW TO PLAY pass:** touch it up (corps and tells on THE BASICS; gestures, exotics, ads, run resume).
  - [x] Done 2026-11-30 (v16.34): **Keyword highlighting in text** on every HOW TO PLAY page and the codex's mod, gear and chip text: ICE in red, INT, credits in money, mod, gear and chip names in their rarity (help.js kwCols).
- **The training sim** may need a little redesign (meat notes 2026-11-06).
- **PHONE PASS:** (the user, 2026-10-31, as a home-screen app on an older, smaller iPhone: it works, but everything feels small; the text size is set by the widest screens fitting the width) bigger, roomier buttons (the tray, lists; ~44px); more room for long text (codex, mod
  descriptions, detail boxes, the clash screen); the swap screen's row spacing; the spacing / copy on the pick
  screens; the header menu button right-aligned?; the palette warnings (40 palettes; MOCHI MOCHI is hard to read,
  the user will probably change it).
- **A juice / graphics pass:** Unicode shading and shapes, kaomoji, bigger mini-art for mods in detail boxes.
  - **Mini UIs from the skill tree mockups (Greg, 2026-11-28: "pretty neat ideas that give me some ideas for other
    types of mini UI to try and mix in"; nothing now).** He liked a lot of the UI ideas across the rounds, THE DRUM
    being the one picked. Called out: **THE SHAFT** (up a five-sided lift shaft, a tree on each wall, a floor per tier;
    drag up and down to ride it, sideways to turn it) and **THE GLOBE** (five lands on a little world, you at the pole;
    drag to spin and tip it, a satellite going round). Both in `docs/mockups/skilltree_ui_v3.html`; the other rounds:
    `skilltree_ui.html`, `_v2` (THE WEB, THE CHIP RACK...), `_v3` (THE HIVE, THE CUBE), `skilltree_layouts_v4.html`,
    `skilltree_dial_v5.html`, `skilltree_drum_v6.html`. Look through them when a screen wants something more than a list.
  - SNEAKERNET (Greg, 2026-11-25): a knocked-out patrol's z animates, a run of little z's drifting up in the cell,
    maybe flowing out of it a little (moved here from docs/SNEAKERNET.md's takedown notes, 2026-11-26).
  - SNEAKERNET's ECHO (Greg, 2026-11-26): its letters (the run's seed, in the walls) can read as real things (a T,
    a J, a dim G). They're tinted toward the accent now. For this pass: maybe a sweep, top to bottom every ~2s,
    that swaps the characters as it goes, in the style of NEON's glitch effects.
  - SNEAKERNET's DRILL (Greg, 2026-11-26): its own effect, not the shared `boom()` ring (KNOCK, NOISE, EMP and the
    CHARGE use that too; it also marks the noise the HEAVY and the WATCHDOG go to, so keep that call). Greg's picture:
    a thin beam like the SCANNER's, reaching out one tile at a time along the cut, then it suddenly blows out into
    block tiles (`░▒▓█`), with some tile-explosion bits and maybe a little screen shake. "It should be pretty cool."
  - SNEAKERNET's LOADING SCREEN (Greg, 2026-11-26): the reveal should be cool. Something like NEON's in-game wipe:
    the cells churn through random characters, then land on the real ones, then fade back to whatever was there (ECHO's
    letters, or dark). Probably only on the parts of the floor you haven't explored. (NEON's pieces: `FX.decrypt`
    in engine/fx.js, the wipes in engine/effects.js; the demo's own wipe is `draw()`, LOADING SCREEN, and it already
    has a `DECRYPT_MS` for the end screen.)
- **SNEAKERNET: a sound pass and a music pass** (Greg, 2026-11-26), once it's merged into NEON. Sounds for what
  happens in there (steps, doors, being seen, the ALARM, takedowns, the stations, the tools). Music: maybe a track per
  kind of building (INDUSTRIAL, LAB...), the corp choosing the kind (docs/SNEAKERNET.md, "More rooms").
  A first sound pass is in (2026-11-28: `sneakernet/sound.js`); Greg tunes it as he plays. Left: the music.
- **SNEAKERNET after the merge, for later (Greg, 2026-11-28: "worth noting, we should address them later"):**
  - A corp's sneak: the building in the corp's look; its tell hiding the payload's room; THE OLD BOARD showing every
    corp's tell.
  - ~~A briefing for a first sneak without the training.~~ Dropped (Greg, 2026-12-04): because every way in (THE BBS, SKELETON KEY, CROWBAR, SAFE MODE, the ▼ on corps) comes after the training.
  - **From the meat notes (Greg, 2026-12-02):** a call from DIALUP the first time you visit THE DECK after the
    training, pointing out the SNEAKERNET slot and its skill tree (THE DRUM).
  - Rewards for sneaking: the CR you carry out as loot (a mod), now and then extra rewards over a breach.
  - The crew as cursors; the pick of 2.
  - [x] Done 2026-12-04 (v16.64): **the mods and chips** (docs/notes/2026-12-04-sneakernet-items.md): SKELETON KEY (was
    BACKDOOR), CROWBAR, SAFE MODE (the CRASH chip), HARDLINE (was NO PROXY). Hidden till SNEAKERNET is open. Left: more
    feats (hide in a box is built: CARDBOARD); SKELETON KEY and CROWBAR on the bench (they're off it for now).
  - Its passes, above: the effects (the juice pass: the z's, ECHO's sweep, the DRILL, the LOADING SCREEN) and the
    music (a track per kind of building). The payload rewards from docs/SNEAKERNET.md "Rewards" (chips, the corp's
    tell in the codex, quest files, blackmail).
  - Feel checks from playing: the sounds, the music pick, the phone's rows in THE DRUM and THE LOADOUT, whether
    LEAVE reads clearly, 1 corp in 4 and the bonus REP, the first-run help.
  - **From the meat notes (Greg, 2026-11-29):**
    - **Its own screen wipes.** It's a different kind of system, so its wipes could differ from NEON's. Greg isn't sure
      what that means yet: maybe just horizontal, radial, super glitchy, or each cell scaling. (The library's SWEEP is
      a horizontal wipe already; a `dir` and a glitchy edge would make it a transition.)
    - **Mold in SNEAKERNET.** What could it do: hide things, slow you down, block everybody? Does walking through it
      clear it, does it count as full cover, does it grow back? Greg's pick so far: you dig through it as you walk,
      and units do too. It doesn't slow you down, but it blocks sight, so it blocks CAMs. Sight skills might still
      show things through it, like loot or the payload.
    - **Things hidden in walls** that you DRILL out.
    - **A sneak where you break into your own safe house.**
    - **A floor editor / builder:** make rooms and halls (halls made from the doors), say what each room is and it
      fills itself, place units and set their patrol routes, CAMs and guards, ducts and belts. (The neon editor's
      SNEAKERNET FLOORS tab is a viewer now; it could grow into this.)
    - **Escape routes:** a subway or tube, the sewers.
    - **A prison / brig room:** a long room with cells down both sides, people in some of them, some cells locked.
- **The architecture pass (Greg, 2026-11-28: "soonish, but not right now"; after he's played what's there).** The why
  and the details: docs/notes/2026-11-28-big-addon-lessons.md (what the SNEAKERNET merge taught).
  - [ ] **Move the other modes onto it** as they're touched: the pier, the bench, G0D's fight, coin flip, the
    training's popups (each a line in the game's chain now).
  - [ ] **A mode contract:** what a big mode gives (start, stop, paint, its input layer, its menu lines, result, music
    mood, shell group, feats) and gets (the frame, a save slice, sound, events, callouts, the NEON box, the menu).
    SNEAKERNET's host moved onto it.
  - [ ] **One slot for an open mode** (`st.sub`) instead of `st.snk` checks: starting or ending a run, the resume
    after a closed game, THE SHELL.
  - [ ] **Events, not snapshots,** for a mode's sounds, stats and feats (`emit`). SNEAKERNET's snapshot way can stay.
  - [ ] **A core / game split** of index.html's load order; the tangled files (input, scene, render, save, boot,
    shell) into a core half and a game half. The NEON box (SNEAKERNET's popups) into core.
  - [ ] **A lab page on the real core** (`dist/lab/<mode>.html` with a small lab host), for SNEAKERNET alone again or
    the next prototype.
  - Process, for the next big add-on: start it on the lab page; keep a "for the merge" list in its doc from day one;
    get a thin version into the game early.
- **Effects on the beat** (the user, 2026-10-27): effects that land on the music's beat; subtle. (The beat clock is
  there: `Music.beat`; the pet dances to it and SIMON plays on it.)

## Medium and small
- **The neon editor: an update pass** (Greg, meat notes 2026-11-22): cover the new stuff (the deck's chips and crew
  jacks, the posts, the map chips...).
- **Talk about the test run's speed** (Greg, 2026-11-22: "no need to change it yet, talk about it later"). How
  `node tools/test.js` runs now: data round-trips, then check.js, then the 39 test pages (all at once, a Chrome each),
  then the playtest (split over several Chromes). Ideas: time each stage; start check.js, the pages and the playtest
  together (they don't depend on each other); a pool of 16-24 pages instead of all 39 at once (32 threads here).
- Dropped (Greg, 2026-11-30: it lights every node you haven't been to, that's enough): **If the C.A.R. confuses** (Greg, 2026-11-07: "i think it'll be fine", keep it as a potential fix): with the C.A.R.
  every node in the sector looks reachable, so the map doesn't show which moves are a drive. Fix if it comes up: draw the
  drive-only nodes differently (dimmer, or a little car mark).
- **The neon editor** (meat notes 2026-11-06): clean up the UI; terminal-style commands with autocomplete? (Justin's
  music viewer is in: the music tab's piano roll.)
  - **Dev menu buttons the editor's TESTING doesn't have yet** (Greg, 2026-11-08). Built v16.16: UNLOCK CODEX, FORGET
    CORPS, G0D.exe's settings and log, RESET THE BOARD, FILL GEAR. Left, if they're worth a button:
    - The corp tester's **RUN: ALL <corp>** and **RUN: DEV1** seeds, if the editor's own breach doesn't cover them.
    - **Intro replays** (first boot / short) and the stats **TESTER** toggle, if they're worth a button there.
- **Code cleanups left from the arch pass** (the user, 2026-11-05: "keep those all around so we can hit them when it makes sense"). Do each one with the feature that needs it, not on its own. Details: docs/ARCHITECTURE.md.
  - **One popup card (`drawCard`):** with the next new kind of popup.
  - **Per-seed definitions:** when a new seed comes in (crew quests), so HAD3S / H3AV3N / the next one are mostly data.
  - **`say()`, one way for characters to talk:** when crew quests add more voices.
  - **The `MODES` registry:** with the next new screen mode, or if input bugs keep coming from pointerdown's early returns.
  - **Hover / keyboard focus in popups:** with a desktop or accessibility pass.
- **Hacker logo pass** (the user, 2026-11-04, looking at them now): the game always adds the name under a logo (logoBlock: mark + name; the hacker card's NAME // RIVAL line), so logos don't need the name in their art: 24 x 7 is all picture. 11 hacker logos still spell their name in the art and show it twice: pops, hcf, brick, null, nana, dialup, baud, mother, root, kludge, hype (iceman, turbo, sysop, vulture, phish and leech are redrawn). Redraw them (art only, no code).
- Dropped (Greg, 2026-11-22: "exotic mods aren't that great anyway"): **FORGERY's partner:** a rare mod that turns $ nodes into exotic mod nodes (open: what one costs to open). Or a GLYPH chip (docs/DECK.md).
- **Ads that do things** (later, the user 2026-10-28; the fake ads are done and great): an ad that sells you gear or a mod; a free trial of a corp's mod; AD BLOCKER.
- (fine as is, the user 2026-10-29) A REROLL in a market with COUPON adds another free option. Epic FIREWALL with FAILSAFE: "no hits this corp", working. BLOOD MONEY's repair glitch (a repair pays a little in the early sectors) stays: "if someone wants to they should be able to". BLOOD MONEY scaling: fine as is.
- (dropped, the user 2026-10-28: fine for now) Boss rewards by difficulty; showing corp difficulty in game; the tell balance pass.

## Deploy and release (later: a browser-testing pass opens these)
- **Browser back = BACK** on menu pages (the user, 2026-10-29: it only came up once; a can of worms for that pass) (and ask before leaving a run or a room).
- **Going public:** drop the page's `noindex`; maybe the game's own domain.

## Loose ideas and words (Greg, 2026-11-29: "it's not a great idea, but maybe it'll fit somewhere")
A word or a rough idea, kept in case it fits something later. Not planned work. A new one-liner goes here too.

- **BRUTE FORCE:** a name kept for later, for a feat, a post or a chip (Greg, 2026-11-22).
- **Press F to pay respects** (misc, later: Greg, 2026-11-22): when a boss goes down, an `F` flashes for a moment; tap it
  (or press F) and it counts toward a feat (PAID RESPECTS, 50), maybe a line from POPS the first time. Nothing in the run.
- **More pirate references** (Greg, meat notes 2026-11-24).
- **Gear names to use:** CHMOD, POKE, JUMP (no effects yet).
- **Scrap mods:** maybe 2 other worthless ones.
- "You thought this was a game": a REP unlock that changes the game (unlocks quests).
- **Quest items (the user, 2026-10-26):** MOUSE (an old ball mouse) and MUG (a cold coffee mug off a sysadmin's desk).
  **FLOPPY** (2026-10-27): a floppy disk gear you insert in a terminal somewhere to start a quest.
- **CODEX** (the track) might be good for the credits or the cutscenes (meat notes 2026-10-31).
- **ICE STORM:** a sector event (a name so far).
- **Sector events** (Claude's): TAXED, AUDITED, RANSOM, BACKWARDS, a trace meter.
- **Glitching up:** each ICE hit and derez adds more glitch filter over the screen, like chroma separation.
- **Dying moves you:** a death restarts you somewhere else.
- **Corps:** (Greg, meat notes 2026-11-22) a corp with moving glyphs, animated. A corp like Guess Who (mustaches?).
- **A drug dealer corp** (the user, 2026-10-27).
- **RED TAPE:** a mod or gear (just the name so far). **B1BL3** (meat notes 2026-10-31): a portable codex (gear).
- Cyberware in names and flavor: implants as gear, chrome on the runner card. (MEDIX CHROME CLINIC is an ad already.)
- **Base building: expanding the safe house?** (Greg, meat notes 2026-11-29: an idea, a question mark.)
- **BOOTLEG** (Greg, 2026-11-21: "good for something later"): a name to use. It was up for the ripped chips (a
  pirated copy fits the fence), but RIPPED won.

## Parked (later, when the user says)
- **THE DEAL** (a mod, parked 2026-11-07 when MONTY's prize became the C.A.R. / GOAT): once a layer, after your first ICE hit,
  every node goes dark but the real one and one other. A good fit for another game-show corp.
- **G0D comes out of its own logo** (parked, Greg 2026-11-07: "it's pretty nice as it is right now"; Greg, 2026-11-05:
  "god could have popped out of his own logo for the final stand"): its logo (v14.43) up first in the final stand,
  then the eye tears out of the triangle.
- **Not sure yet** (the user, 2026-10-29): **A general popup over a node:** pull COIN FLIP's hold / drag box into one shared piece (`nodePopup`). **Flipped characters:** MIRRORLINE's glyphs flip with its mirror; a backwards mod.
- **MULTIPLAYER: shelved** (it works and stays in; finish the core game first). Later: maybe p5.party instead of
  Firebase; co-op (NeoN+m, Keep Talking style); a roulette mode.
- **Music:** the engine pass and fewer, better tracks: docs/MUSIC.md.
- **Analytics:** the play stats are collected (greglytics); reading them (which corps beat people, what gets bought).

## Probably not (Greg: ideas kept, but unlikely)
- **CALL WAITING and *70** (SNEAKERNET, docs/SNEAKERNET.md "Gear and hazards"): a beep that drops your line mid-sneak,
  unless you dialed *70 first (a kit item or a chip; the dial-up trick that turned call waiting off for one call).
  **Greg (2026-11-29):** getting kicked out of a sneak at random before you have *70 isn't fun. Maybe as part of one
  quest, a set piece, but not as a general hazard.

## Parked mod ideas (the user, 2026-10-26: "we have enough mods for now")
- **DELUX** (probably exotic; the user, 2026-10-31: parked): gives you a random set of mods.
- **Item stacks become health** (probably an exotic mod; parked 2026-10-31): your gear stacks count as integrity.
- **Name ideas** (the user's notes, 2026-10-31: "brain dumps of words that might be good mods or gear"): MIMIC, NEON, SCAM, MERCH.
Where they are, for when mods open up again:
- **CLUSTER** (the user, 2026-10-26): a mod name to build something around; no idea for it yet.
- **A random gear every corp** (the user, 2026-10-27): a mod that gives you a new random loot gear at each corp's start.
- CORPS.md "Notes": open map, THROTTLE (cheaper uplink), DIGIPET's pet on screen.
- ECONOMY.md: chained perfects, items as a store of value. (TIME IS MONEY is a sector event now.)
- EXOTICS.md: "New exotic ideas, 2026-10-25".
- The archive (`docs/archive/SPEC_backlog_2026-10.md`): random gear on perfects, better drops (10-20% one step up),
  a bigger VIRUS / CHAINLOCK, a glyph mod, TRUTH METER, dummy ICE, scans as patterns, OVERCLOCK's row-flash
  variant, HYDRA counters, recon stops, puzzle on ICE.
