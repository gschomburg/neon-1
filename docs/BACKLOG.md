# NeoN+1 backlog

The one list of open work: features to build, and ideas waiting their turn. Nothing here is built.
When something gets built, take it off this list in the same commit and log it in CHANGELOG.md. Before calling
anything here open, check the code (docs/SPEC.md "How the docs stay true").
New ideas and "n:" notes go here; a loose word or a rough one-liner goes in "Loose ideas and words", near the end. Details live in the docs each item points to.

- Things for the user to look at or test: `docs/REVIEW.md`.
- This list before each cleanup, with the built items and their design history: `docs/archive/BACKLOG_2026-12-04.md`
  (and `BACKLOG_2026-11-29.md`, `BACKLOG_2026-11-07.md` before that). The older planning lists: `docs/archive/SPEC_backlog_2026-10.md`.

Cleaned up 2026-11-29: built items taken out, each checked against the code first (CHANGELOG.md has them); the
G0D.exe build notes, THE DECK's and SNEAKERNET's first plans and the done batches went to the archive. Open leftovers
kept, with their decisions. Again 2026-12-04: the done batches (1 to 11) went to the archive. Then every item was
checked against the code (2026-12-04, v16.74): built ones out, half-built ones cut to what's left, stale facts fixed.

## Code review fixes (2026-12-11, docs/notes/2026-12-11-code-review.md; ids are that note's)
Greg's order: 1 first, in a fresh session. His calls on the review's questions are in the note's "Decided" section.
Groups 1 to 4 are done (v16.97, CHANGELOG). What's left:
- [ ] 2's tests still missing: THE BOARD's HELLO WORLD seed buttons; the cult fight won through real play with the
  story on (tests call cfEnd); abandoning during the cult fight.
- [ ] The playtest's HEADLINE differed once (2026-12-11): its hint is a scrolling headline, caught at another offset.
  Add it to playtest.js TIMING if it happens again.
- [~] 5. Structure, one file at a time, the suite between (F8, D1-D7, F1-F4 done, v16.98; F6 started):
  F6 sneakernet.js (INFO is out; the training, the floor viewer, THE DRUM's tour, the skill tree and kits, the tools, the stations, drawing, input, the box and the dev panel are out:
  training.js, viewer.js, tour.js, tree.js, gear.js, stations.js, draw.js, input.js, box.js, dev.js, on a shared K, parts.js. Left: the
  rules (newRun last); then training/viewer/tour onto K). (T5, the flaky map waits, done too: watch
  test-history for flakes that are left.)
- [ ] Later items in the note (B6, B8, B9, S3, S5, S7, S8, I6-I12, A6, A7, T6, F5, F7, F9-F12, the small things):
  pick from the note when a file is next touched.

## Docs cleanup pass (Greg, 2026-12-11)
- [ ] Some docs have grown bigger than they need to be. QUESTS.md is 1,547 lines with every quest's design in it. Split
  it: one doc per quest (docs/quests/<name>.md), and QUESTS.md keeps the links plus how quests work in general (steps,
  QUEST cards, calls and cutscenes, quest seeds, carried items, rewards: the systems they use). Then look at the other
  big docs the same way (CREW_QUESTS.md, CORPS.md, DECK.md, SNEAKERNET.md).

## Batches (Claude, 2026-11-29: Greg asked for the little things in the queue, grouped)
All 11 are done (v16.12 to v16.72); their notes are in `docs/archive/BACKLOG_2026-12-04.md`. What's left from them:
- [ ] Greg's calls from the copy batch: SYSTEM FAILURE step 2's name on the QUESTS page (it reads THE DISC; or MEDIX
  TECH: REVIEW, its card's name), RTFM (not in the game yet: a hacker to add, with a line that isn't "real time fun
  machine"; docs/CREW_QUESTS.md), emotes for more hackers (Enemy and ally hackers). Keyword colors: the UI pass.
- [ ] The editor's TESTING buttons, if worth it (Greg): RUN: ALL <corp>, RUN: DEV1, the intro replays, the stats TESTER
  toggle (the game's dev menu has them all). Its update pass for the deck, chips, crew jacks and posts: Medium and
  small, the neon editor.
- [ ] b0y's face art (data/art/faces.js, a placeholder; his logo is drawn): new art, or Claude drafts one in asXii
  (Greg's call).
- [ ] SNEAKERNET's SMOKE: a veil over the cell now (marks hazed); maybe a background color under the marks instead,
  as the other statuses do (Greg, 2026-12-04: he'll look).

### The UI pass (Greg, 2026-11-29: "kind of a bigger thing"; gather UI items here as they turn up)
- **Greg's calls (decided 2026-11-30):** (SACRIFICE beside PAY and NEWB / LEET only on a fresh save are built.)
  **Dropped:** the LOCKER's COMPS letters 3x2, because 2x2 is fine; showing the
  "rooted" mark, because tracking it is enough (keep tracking it). **Settled (Greg, 2026-11-30):** QUESTS is a list with the
  picked quest under it (v16.38), so no pinning; the INT bar's fold is fine as it is; the C.A.R.'s drive-only nodes: not needed.
- **One popup system** (Greg, 2026-12-10; docs/LAYOUT.md "Popups and messages"): done (v16.87, v16.88). Left, maybe
  later: the deck's windows as overlays (they scroll in the deck's area, in its own grid, and already follow the rules).
- [ ] **A list popup for the steppers** (Greg, 2026-12-11). Every `[ < ] VALUE [ > ]` row in the menus is one
  `setPick` now (engine/menus.js, v16.98), and it takes an `open`: a tap on the value opens something. But each list
  is its own code: the palette's (SETTINGS only: menus.js `palOpen`, the pause menu has none), the deck's
  `deckListPicker` (chips, CREW JACKS, MODBOX / GEARBOX). No corp row opens a list: THE BOARD's NEMESIS, the CPU's
  NEMESIS and the glyph bonus only step, slow with 81 corps. Logo and title only step too. The idea: one "pick from a
  list" popup in the game's popup system (engine/popup.js), that any setPick row hands its options to. The palette's
  list moves onto it; NEMESIS, logo and title get one. The COLORS grid stays its own (a grid, not a list). Also bring
  the deck's two steppers (the CPU's NEMESIS, the glyph bonus: engine/deck_screen.js) onto the same row look.

**Greg's calls first** (each one blocks its item): CORP TRAINING's name (NEWB?); THE BOARD's name; LEVERAGE's fix;
POPS's popup flicker, still there?; THE FENCE 10% off with BUYBACK
(price and level); where G0D's acronym slips out; SNEAKERNET's CAM pause, SABOTEUR +
REMOTE, DUCT RAT anywhere; music shifting per sector; G0D's voice in stage 3; G0D's mold and eyes, where.

(The stale items found 2026-11-29 are out, here and in the other docs: the archive has them.)

## HELLO WORLD batches (Claude, 2026-12-09; Greg: "those all look good")
Building b0y's quest (docs/QUESTS.md "HELLO WORLD, the outline"; its open items are under section 3, G0D.exe). In
order. Each batch is dev-only (the dev menu, the editor) till batch 9 wires the quest, so nothing half-built reaches a
real save. Cutscene art is placeholders; Greg draws it in asXii when he likes.
(Batches 1 to 6, the glitch FX, the chimeras, LIMBO, G0D'S EYE, cutscene choices and TH3 W4LL's plain KILN,
7a and 7b, the cult fight's three stages and its story in the game, 8, the NPU for real, 8b, G0D spelled at the
WORKBENCH, and 9, the quest wired, are built: CHANGELOG v16.76 to v16.85. The look in the cult fight comes with batch 7. Four corps are left out of chimeras for now: QUESTS.md "The
chimeras, how they work". HELLO WORLD's own choices get written with its cutscenes, in batch 9.)
- [ ] **The cult fight, what's left after 7b** (engine/cultfight*.js, data/cultfight.js): the real intros and outros
  (design open: the vault door, the altar into the shredder, the shredder breaking into the wall's junk; QUESTS.md
  "Stage 2: next to talk over"), in place of the placeholders and the done boxes between stages; HIRAM's face (THE
  THIRD EYE is a stand-in, his callout face too); a reload mid-fight isn't kept (you're back on the map); the keys'
  size on a phone (Greg: later).
- [ ] **HELLO WORLD's cutscenes, for real** (data/quests.js hello1 to hello5): they're plain frames with placeholder
  ASCII (the pier, the eye, the NPU) and Claude's first words. Greg draws the art in asXii (strip scenes, like
  SAFEHOUSE's) and does a words pass. b0y's stage 0 card in the fight (data/cultfight.js CULT_STORY s0_call) says
  what CUTSCENE 4 says now: cut it down then.
- [ ] **10. After:** routes in normal sectors, rare DIVINE drops at markets and fishing, DIVINE rarity's animated glow.

## Effects and audio pass (Greg, 2026-12-09: all of it, in this order)
The plan and the ideas: docs/FX_AUDIO.md (Greg's picks at its top).
- [~] **Sounds:** made, on the SOUND tab: DIVINE's, THE KILN's, the cult fight's own and a voice for each speaker.
  The fight's are in its table (data/sounds.js; `won` keeps bossWin). Wire the rest in once Greg OKs them: DIVINE's
  pop (`popFx` has no level for it, so it pops like scrap); the voices need the callouts to know who's talking. The fight's events with no
  sound (the stairs, the WAVE, a word coming on, the channel sliding, time running low, the keyboard past half, intros
  and outros) need events first (docs/FX_AUDIO.md "Sound" 1).
- [ ] **Stage 2's attack and defend sounds** (Greg, 2026-12-09, from listening): he doesn't like the attack's
  swirl and zip; three charge-and-release pairs are on the SOUND tab (cultCharge1-3 / cultRelease1-3): he picks one
  for `fire` and `zip` in data/sounds.js. The defend word: its letters slide up into the wall one at a time from below
  (a new look: engine/cultfight.js brick, its animation in the view), a sound each (cultBrickTap or cultStoneUp, their
  variants taking turns), maybe cultWallSet when the word's in. Needs an event per letter.
- [ ] **A chimera's music** (Greg, 2026-12-09: he listens first; he guesses it's fine as is, but an effect on top
  that makes it feel weird, chimera-like, might be neat). Today each layer plays its own corp's track (chimLayer swaps
  the corp; the music follows it), crossfading when the corp changes. Ideas:
  - **An effect on top** (Greg's lean): the track wobbling in pitch, a filter or bitcrush now and then, short
    stutters, like the splice look.
  - **A glitch on the switch:** the old track tape-stops or stutters, then the new one, in place of the crossfade.
  - **Spliced tracks** (Claude's first pick): a track made on the fly from the chimera's parts (one corp's drums,
    another's bass and melody, in the layer's key and tempo). Written parts are scale degrees, so they move keys.
    Some pairs will clash, which suits a chimera. A "chimera" switch on the MUSIC tab to hear pairs.
- [ ] **New effects** (docs/FX_AUDIO.md "New ideas", Greg picked them all): HELLO WORLD's first (DIVINE DROP, THE
  BINDING, THE SOCKET), then ROLL, VHOLD, SCREEN TEAR, ROADMAP HEAT, THE SIGIL'S PULSE, GHOST. (THE KILN's firing, GLOW
  and LASER went in with THE WHEEL, v16.86: MELT, SOFT GLOW, LASER.)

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
  - **Decided (Greg, 2026-12-05): a pass on the codes, later.** Go through the ideas (docs/DECK.md "THE BYTE"), come up
    with more, and build them. Not yet, because some lean on bosses that don't exist (OVERFLOW's seed, the other boss
    seeds: section 4).
  - **Teasers for now:** OVERFLOW `11111111` and DOUBLE TIME `10000000` used to say "armed for your next run" and did
    nothing. Their lines only tease now ("...not yet"). Build them in the pass.
  - **No hints:** the card says hints are around the game (logos, posts, G0D, the codex), but there's only one: KERNEL's
    logo has `0x2A` (42). Each working code wants one. SYSOP's has the ad.
  - MONO `00000001` is built (v16.43: a hidden palette). More whole-game effects
    (a constant glitch, chromatic aberration).
  - Calls for more crew (a line each, in their colors: one line in BYTE_CALLS).
- **More chips from docs/DECK.md:** the BIOS chips SPRAWL (one more row each sector) and SHORTCUT (one fewer row, less
  REP); SUDO's `run.seed` as a chip (pick your next run's seed); `fork` duplicating the cursor (a maybe); **SLAG**, a
  failed workbench craft now and then fuses its burnt parts into a junk chip with a small random effect.
- **The deck's G0D socket** (Greg, 2026-12-06; docs/DECK.md "The G0D socket"): how you unlock it (engine/deck.js
  deckGodOpen is false on a real deck for now), and its label going from DIV to G0D once G0D.exe works. Open, it could
  show G0D at x3 size across its middle (Greg's sketch is in DECK.md). Ideas there too: charging it (letters and a
  craft, or a limited-use G0D chip you slot and cash out with), and red DIVINE effects coming off it once unlocked.
- **What the UPLINK's jacks hold** now that G0D.exe moved out (its card is cryptic for now, like PORTS).

## Playtest notes (Greg's meat notes, from 2026-11-21)

### Training
- **Open:** a little flicker of POPS's popups between one and the next, now and then (Greg saw it at the start of
  "STORE puts things in it for later...", on desktop). The audit's likeliest cause, fixed after v15.59: the header row
  was a frozen copy while a popup was up and live between them (it's copied every frame now, its tints too); also a
  frame with no target kept the last place, and wipes don't lay popups out. Greg to look again.
- **Open: CORP TRAINING's name** (Greg, 2026-11-23): BASICS reads best, but the BASICS tab is right above it. NEWB?
- Dropped: unlocking SNEAKERNET's DECK slot sooner, because it wasn't needed for SYSOP's job (Greg, 2026-12-02).

### UI
- **A color picker popup for SETTINGS' palettes** (meat notes, Greg 2026-11-30), like the card colors'. There may be
  many more palettes and their names are longer: maybe a list, each with a chip of its background color.
- **THE BOARD's name:** "BBS board"? Or a better name for the whole section (it was up for a rename once). BBS = bulletin
  board system. More names (Greg, meat notes 2026-11-24): LEGACY, CLOUT.

### Quests and story
- **The MEDIX basement scene** should foreshadow the NetHack / SNEAKERNET stuff: maybe a second panel of sneaking through
  the basement past a camera, in rooms, looking like what that mode ends up as. (PRODIGAL, v16.04, does it for the
  trace to the sub-basement; the MEDIX scene itself is still as it was.)

### Balance
- **A new REP tier: ADMIN or DEV** (meat notes, Greg 2026-12-02): hidden until every other REP buy is bought;
  "developer" in it somewhere.
- **LEVERAGE** isn't a great exotic yet. Ideas: real debt without buying anything (take a loan, give your money away);
  let it go below the debt floor at the UPLINK (15 + 10 a sector: engine/mods.js, data/economy.js DEBT). Or a LEDGER
  TRUST rework around debt (its boss mod could offer a bigger limit), and what cashing out in debt does (EXOTICS.md).

## Playtest notes (Greg's meat notes, 2026-12-06)
(Built from them in v16.75: CUSTOM's names and picker, LEG, GRAPPLE picks a cell, the SCANNER beam that broke the frame, YOU's EFFECTS and STATS, YOUR DOOR going blank, the SPOILS chips, the guard z, the FLEA and doors, the LOCKER's long tips, CREW power,
the deck's sub-tabs, DIALUP's tour of THE DRUM and his "backdoor". CHANGELOG.md has them.)

- **MIRRORLINE's tell is weak** (corps/mirror.js: the real node mirrors the last one). Swap it for something else.
- **G0D.EXE: a phrase-guessing game** (Greg), like WHEEL OF FORTUNE or WORDLE. An idea for now (Greg: "could be good").
- **TRAILS in SNEAKERNET** (Greg: "i kinda want to add it to sneaker net at some point"): the deck's slot burst is in the
  library now (docs/EFFECTS.md "Trails and their ends"). Where it goes in SNEAKERNET is open. The G0D socket's red effects
  could be TRAILS too.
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
- **More corp mods -> gear?** (the user, 2026-10-27): only the tap-to-use ones moved (v13.62). Others that could: none
  picked yet.
- **Gear ideas (the user, 2026-10-27):**
  - **SHORT** (short circuit): fries 2 ICE that sit next to each other. (BLAST is an aimed 2x2, so SHORT is close to a
    small BLAST. Keep it only if it gets its own twist.)
- **THE WORKBENCH, what's still open** (built v14.12-v14.15; the whole design talk is in the archive):
  - Keyboard design tweaks and the line over it (the user: not sure yet). The look: off-white / beige Commodore
    colors (the user: leaning, just a note).
  - **DIVINE** red letters (from G0D; the bench's SPECIAL row waits for them); wildcards (*) from fishing itself
    (today a `*` comes only from shredding: any shred of common or better can drop one, and the corrupted software
    fishing brings up always gives a digit or a `*`). Letter counts in the mod recipes: I once (DIA, DIALUP's
    CALL); J, Q once; digits 1-9 none (they're in every chip code).
  - **`* * *`: three wildcards** (Greg, 2026-11-21, an idea; not built). Today it lists the first three recipes that fit
    ("* FITS N: PICK ONE"), always the same three. Idea: three wildcards build something super good, and always the
    same thing, like an exotic mod or an exotic / BOSS chip. Maybe work it into a quest. Dropped for now: a random roll.
  - What a letter's rarity means once you craft with it (Greg, 2026-11-05: keep each letter's rarity, so the keyboard
    can show the colours).
  - How safehouse gear works: swapping. (STORE puts an equipped mod in the LOCKER, so unequipping is built; swapping
    one in is undecided.)
- **Fishing mods** (Greg, 2026-11-11: could be fun): mods or gear that change fishing (chips and BOARD posts do already). **Dropped:** unlocking the PIER
  with a feat (Greg, 2026-11-11: not needed).
- **Gear to concept:** more gear with bonuses, even if it's only worth selling (SHARD and BOND are the first).
  Logged: ENTANGLE (link two nodes), exotic tiers of today's gear. EXOTICS.md has more. (PARADOX and DECODER moved
  to docs/DECK.md as the shell chips `undo` and `decode`.)

### 2. REP and THE BOARD
- **The plan: `docs/PROGRESSION.md`** (2026-10-28, screen mockups on a page). Much of it is built (THE BOARD, feats,
  crew, CALL gear). **Decided (Greg, 2026-11-11):** CALL rarity is fine (POPS joins on the first
  call; the other crew at 5). No questions left.
- **Ideas logged:**
  - Mod storage between runs: the LOCKER is the bench's storage (5 slots, 10 with BIG LOCKER). Open idea: rent per run.
  - **Palettes unlock** by beating their corp (today the corp palettes are hidden till CHROMATOPHORE, then all at once).
    Big logos as unlocks.
  - **With the BUYBACK feat:** a REP unlock, THE FENCE 10% cheaper (Greg: price and level). The FEAT box over the win
    page: a solid background that isn't the screen's (the REP color?) (the UI pass).
  - **The pocket shredder's rest** (the TRASH and the PIER's SHRED are built, v16.37): a reward's or a cache's KEEP
    WHAT I HAVE as a shred too, where it makes sense. Open: the same letters as the bench, or fewer.
  - **A cash-out shredder chip** (Claude, 2026-11-30: SELF DESTRUCT is the only chip that shreds, and only on a death):
    everything left on you shreds when you cash out. An idea, not decided.

### 3. Quests and RPG elements
- **NEW USER needs work** (Greg's meat notes, 2026-11-30; docs/NEW_USER.md): the intro is hard to follow:
  having DIALUP and finding the ad isn't clear. Make it less cryptic. (Reply choices are in its scenes now: `ask` in
  data/quests.js.) (Greg's note trails off: "having dialup and finding the ad feels is"... ask what it feels like.)
- **The mold, more of it:** a short side quest that touches on it (the user's idea; held for now). Also: **MOLD as a
  sector event** (2026-10-30): once unlocked, it can come up as a random event in regular runs too.
- **Crew quests** (the user, 2026-11-04: a quest per crew member, some hidden): ideas in `docs/CREW_QUESTS.md` (each
  built on the crew member's counter-rival; ROOT and BRICK's unlock a crew member). Built: ROOT's (PAPERWORK) and
  DIALUP's (NEW USER). The rest to pick from.
- **Break a fellow hacker out of a corp:** one spot on the map is that corp; maybe offered after a stage, with the next
  stage built around it; you can turn it down; beating it unlocks the meta thing.
- **The call as an item** (expensive or random): more than a heal, e.g. a different level, or softening / cancelling
  the corp events. (Also: the deck's CREW jacks, docs/DECK.md.)
- **Challenge quests:** the first OMNI stage with few mods (none, or nothing above epic); carry a worthless scrap mod
  through 3 stages (BOX OF WIRES fits).
- **Hidden entrances:** a nuked / removed corp's node stays on the map and leads somewhere strange; more secret ads
  that start something (one is built: OFFICEVERSE starts NEW USER), or an ad + a mod you own (ADS.md "Secret ads"); ads you can buy from (a puppy for a quest); an emoji
  with a quest purpose.
- **The feel: FTL's quests and interactions.** Brainstorm together. **Random encounters, FTL style** (meat notes
  2026-11-06): you choose from 2 or 3 options, and you might get a reward.
- **Cutscene art:** random traces running up that aren't in the drawings; more color work; more art for the later
  frames maybe. PAPERWORK's scene has ROOT's logo as a placeholder.
- **HAD3S's rival gear outside HAD3S** (LEASH, BONE, MUZZLE, H0NEY): drops in the regular game and builds at the bench.
  Today it's HAD3S only (engine/hackers.js gearAllowed, engine/bench.js). (docs/QUESTS.md)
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
  - **THE SPORE TONGUE's voice** (2026-11-11): G0D's lines growl as they type (a deep modem, engine/sound.js g0dVoice). In stage
    3, when it stops speaking English, should it sound wetter and hissier? (docs/G0D_VOICE.md)
  - **The mold turned up as the quest goes on** (today: the M0LD events set it, v14.39).
  - **G0D flashing in on SECTOR CLEARED** now and then (meat notes 2026-10-29).
  - **The H3AV3N maze a little harder** (docs/QUESTS.md).
  - **G0D.exe** (built from the dev menu, v14.60-v14.62: engine/g0dexe.js; its design and build notes are in the
    archive). Open:
    - **The quest to get it** (Greg, meat notes 2026-11-22; the plan 2026-12-06): LIMBO, a seed of stacked corps on
      a mesh map, where DIVINE letters drop while you stay on each sector's ritual route; THE KILN crafts the G0D.exe
      chip from them, for the deck's G0D socket, its charge a count of clicks every G0D.exe gear spends. docs/QUESTS.md
      "The G0D.exe quest: the cult", "The plan". Open there: the cult's name, where its fight goes, how the route shows. **Not a cheat (Greg,
      2026-11-21):** once it's the real way in, getting it stops making a run practice (engine/g0dexe.js g0dxSetup).
    - **The cult's fight: Greg tries the lab page** (dist/lab/cultfight.html: stage 0, THE PASSWORD, which Greg
      likes as it is, 2026-12-07; and stage 1, THE REAPING, new; design: docs/QUESTS.md "The fight's stages"). For
      stage 1 (now the cult's bench and the binding): the routes (three to try; more are a few lines in `ROUTES`),
      the steps' speed and rest, how fast corps come, the fast and corrupted shares, the swarms (how many, how big), the cult's start, the binding's
      words, G0D.exe's speed and what it knows. Greg's first play (2026-12-07): still easy, too much time to type
      the tags and they're short; corps could come in from other places; the corruption helps. Then: a swarm from
      the hub, fast corps overtaking, the burst knocking trapped tags off, the shredder taking every corp; **Greg
      (2026-12-07): stage 1 feels right now** (chaotic, not too hard, not too easy). **Next: talk over stage 2** (the
      leader himself; QUESTS.md "Stage 2: next to talk over" has the old ideas), in a fresh session. After that: the
      leader's animations, or the fight into the game (its "For the merge" list in QUESTS.md: the real keyboard, effects, sounds).
      **Stage 2, THE WALL, is on the lab page now** (Greg, 2026-12-08: from the live mockup; QUESTS.md "After playing
      the live page"). Greg plays it more and tunes: his health, how often he attacks, the wall's max height, how
      many loose keys lose. Still open: his face (THE THIRD EYE is a stand-in), the stage's name, physics or cells
      (cells for now), and the effects (more shakes, the red pulse) once it's in the game. G0D.exe learning every word
      makes it easier (QUESTS.md "After the lab page"): his health may need to go up. Maybe: an attack that comes
      with time, not damage (a mouth attack), so stalling behind a full wall isn't free (Greg is fine without it).
    - **The cult fight's intros and outros** (QUESTS.md "Every stage gets an intro and an outro"): placeholders on the
      lab page now. Greg's vault door from stage 0 into stage 1, the altar parting or becoming the shredder. Maybe
      once the fight is in the game, with its effects and animation.
    - **The cult fight's story beats** (Greg, 2026-12-09): drafts on the lab page, b0y on the call (QUESTS.md "The
      story beats"). Greg reads and plays them; then the words, and which beats wait or pass.
    - **The cult quest, what's left** (QUESTS.md "HELLO WORLD, the outline"): what G0D'S EYE's power should really
      be (1 for now); stage 2's name.
    - **LIMBO, what's left** (Greg, 2026-12-09; QUESTS.md "Greg's answers, round 2"; LIMBO itself is built,
      engine/limbo.js): sector events there (none yet; only ones that leave the map and THE ROADMAP alone). Chimeras'
      rewards "all over the place, can be anything" (today a chimera's picks are its boss corp's).
    - Maybe later: a DIVINE mod (Greg, 2026-12-09).
    - **THE KILN, after THE WHEEL went in** (v16.86; docs/KILN.md "As built"):
      - Greg plays it on a phone: the drag and flick by thumb, the letters' size, THE TAKE screen.
      - A weld has no sound of its own (it plays the clay thud, `kilnIn`); one in engine/sound.js and BOOK if Greg
        wants it.
    - **The bench keyboard** (docs/LAYOUT.md "UI parts"; THE KILN's is done: every key, a plain G types the DIVINE G,
      ENTER named FIRE / TAKE): the WORKBENCH's bottom-right key named for what it does (BUILD, BACK, NEXT) or given
      arrows. The KILN and cult nodes on the map bigger and special looking, more art than letters.
    - **More KILN recipes, later** (Greg's brainstorm, docs/KILN.md "Later recipes"): not for now.
    - **The NPU's tuning popup** (built v16.84): maybe a mini training the first time you open your deck after the
      quest (Greg, 2026-12-09).
    - **DIVINE rarity gets an animated look,** like the RIPPED chips' glow (engine/deck.js deckRipGlow; Greg,
      2026-12-09).
    - **Shift the DIVINE red a wee bit** toward orange or purple (Greg, 2026-12-09; which way not picked: show him
      both). It's CHIPS.divine in engine/core.js (LIMBO's red and the DIVINE chips read it: engine/limbo.js LIMBO.red),
      plus G0D.exe's style in data/hackers.js. The original G0D fight keeps its own red (G0DF_RED, engine/g0dfight.js):
      fine that it doesn't shift. While there: `C.divine` (G0D.exe's messages, the dev menu) isn't a palette color, so
      those lines show in plain text color; point them at the new red.
    - **The cult fight's background gets more active** near the end of a stage (QUESTS.md "The background, for
      later").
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
  guards the last one. Dropped for G0D.exe (Greg, 2026-12-06): its letters come from LIMBO now. Hiding things outside the
  game is still worth keeping for something else. Section 10 ("make it more of a hacking game") fits here too.
- **More boss seeds** (Greg, 2026-11-06: "i really like how the god boss turned out"; "all worth keeping around", he's
  thinking on them). Not a long quest like SYSTEM FAILURE: find a seed somewhere, two sectors of buildup, then a boss
  (like H3AV3N). A new one is an entry in engine/seeds.js `SEED_DEFS`. Claude's ideas:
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
  - **OVERFLOW:** a buffer overflow (THE BYTE's `11111111` already teases him: "his seed is armed"). Its health counter wraps: heal it past its max and it rolls to zero. Or a long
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
- **An H3AV3N leaderboard** of its own (replaying it after a win works; its runs land on the seed's board once G0D is
  beaten).
- **A gauntlet seed:** one of each corp, in order, in a single line (stores / fishing off the sides, no skipping corps).
  (GAUNTLET the sector event is built: one line, no choices, one market.)
- **A daily seed** (the TODAY board exists; no daily seed): a pinned row on LEADERBOARD > SEEDS.
- **A mod you always start with:** moved to docs/DECK.md (the BOOT chip STARTER).

### 5. The map and run structure
- **Different markets** (the user, meat notes 2026-10-28): black market / grey market / open market.
  Another shop that sells only corp mods and gear, maybe dearer (meat notes 2026-11-15).
- More varied layouts: missing nodes, skip-lane links, sideways links, dead ends, other shapes per sector.
- Moving backwards / the frontier (pick any node linked to one you've visited), or allow clearing the whole map.
  Greg (2026-12-09): it would make THE ROADMAP more interesting; if it comes, maybe to every sector, not only LIMBO.
  Solve getting stuck first. LIMBO starts without it (docs/QUESTS.md "LIMBO, the seed").
- More final bosses, each its own mechanic. (Today: OMNI, a strong LV4-5 corp in a third of later sectors, MYCONET and
  CERBERUS on HAD3S, G0D in H3AV3N.) (Node counts past 16: dropped, section 7's denser grid.) First one: CERBERUS
  (without the mold) as a boss in the regular game once you've beaten HAD3S (docs/ENDGAME.md).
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
  start to scale those values'); turn RAT RACE / CHEF'S CHOICE down to 3-4 after
  the d0g quest is real (today the scale keys off beating d0g as a rival).
- **Decided (Greg, 2026-11-05):** don't worry about sector event balance or tiers for now; the recent updates (stacking,
  weights, scales) should even them out.
- **New event ideas** (meat notes 2026-11-06, later):
  - **More ads** (meat notes 2026-11-15): an event that brings up more ads, for when you want them: ads that heal
    you (moved to docs/DECK.md: the BIOS chip ADWARE), or hacking ads for loot.
- **Event tiers, later** (the user, 2026-10-30: not now): harder events only deeper. For now the rule stands: sector 1
  is clean, and from sector 2 any event can show up. Idea: a REP post at THE BOARD that turns events on in sector 1.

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
  (upper / lower case), the stock market corp (CORPS.md "Corp ideas").
- Corp mods CORPS.md names that aren't built: **PEEPHOLE** (WATCHPOINT's: drag a small camera view, ICE under it flashes
  `###`; needs DECIBEL's drag-to-select) and **DRAFTING** (RIVAL's, ALWAYS ON: after your 2nd miss in a layer, one ICE
  locks itself).
- From the old ideas list, not built: bad security (passwords that rotate: BUDGETWALL / PASSWORD123), the dating app
  (SPARKD, a catfish boss), an arms dealer (GUNMETAL), the punk corp (details to come from the user), sudoku /
  crossword. KERNEL (the seed corp) reseeding the map from its boss. THE CHOIR as a "ministry" (a per-corp word instead of "corp").
- A second boss mod for the corps that have one (5 have two already: CHRONOS, MIRROR, MONTY, PERIMETER, SIGIL; 13
  corps give boss gear instead).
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
- **Animated card colors, the rest** (built v16.23, batch 5: a style's `fx`): not yet on the race's chips, the
  multiplayer lobby's lines beyond your own, or the leaderboard.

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
- **A hidden editor launch, as a hack** (Greg, 2026-12-11, from the code review's T7). The game already takes orders
  by message under `?editor=1` (dist/engine/editor.js): give gear and mods, jump to scenes, change the ECON numbers
  (make everything cost nothing). A layer above THE SHELL. Idea: a secret launch value you find in the game (an ad,
  a hacker, a quest) instead of `?editor=1`; launch with it and an outside window pops up with editor-style
  controls. Like the second window above. The editor's own link stays open on purpose for this (T7: no sender check).
  Today an editor game keeps its own save slot and sends scores only to the test boards; a hack mode would need its
  own rules for both (Greg: "rooted", like THE SHELL, might be enough, or a new mark).

### 11. THE DECK (your own ICE)
Built v15 (mk II to mk IV, the chips, crew jacks, THE FUSE): the plan and its open parts are `docs/DECK.md`; the first
plan (2026-11-15) is in the archive. Still open here:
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
- **Still open:** per-hacker emotes (only GG_EZ and HYPE have them); multiplayer on the new cursor; more hackers (RTFM,
  not in the game yet: its line is not "real time fun machine"; names from the user's notes: **s3iz**, **alpha haxor**, **kupreg**, **circo 77**, **Doctor kitten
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
- **INTRO PASS:** after the user has lived with it. (NEWB / LEET only on a fresh save, `?intro` and `INTRO_ALWAYS`
  are built.) Glitch /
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
  - The eyes following your cursor; the boss mods as bits of corp AI (docs/ENDGAME.md).
- **Sector event cards:** the user's art for the 23 card pictures (5 x 3 placeholders in data/events.js). (Still wanted: "update art for sector events", meat notes 2026-11-06.)
- **COPY PASS (text):** a terminology pass on the whole game, to lock the terms down. Settled so far (the user, 2026-10-29):
  **going deeper** = moving on through the sectors (the UPLINK says it; push on, next sector... say it this way). The INFO page, the training (POPS's lines), the mod and gear descriptions, and the ~180
  "integrity" mentions (the header says INT; INT everywhere, or only where space is tight). **Ad copy** (meat notes
  2026-11-06): "you are the product!"
- **Codex and menus pass** (with HOW TO PLAY):
  - **HOW TO PLAY pass:** exotics, ads, leaving a run and the controls are in (engine/help.js). Left, if wanted: corps
    and tells on THE BASICS (they're on THE NET page).
- **The training sim** may need a little redesign (meat notes 2026-11-06).
- **PHONE PASS:** (the user, 2026-10-31, as a home-screen app on an older, smaller iPhone: it works, but everything feels small; the text size is set by the widest screens fitting the width) bigger, roomier buttons (the tray, lists; ~44px); more room for long text (codex, mod
  descriptions, detail boxes, the clash screen); the swap screen's row spacing; the spacing / copy on the pick
  screens; the header menu button right-aligned?; the palette warnings (81 palettes, 72 of them hidden; MOCHI is hard
  to read, the user will probably change it).
- **A juice / graphics pass:** Unicode shading and shapes, kaomoji, bigger mini-art for mods in detail boxes.
  - From docs/EFFECTS.md: tics on the breach screen's rival logo (needs a text-board option); the effect mask used
    somewhere in the game (Greg names an area and an effect); rain, color cycling, dither fades.
  - **Mini UIs from the skill tree mockups (Greg, 2026-11-28: "pretty neat ideas that give me some ideas for other
    types of mini UI to try and mix in"; nothing now).** He liked a lot of the UI ideas across the rounds, THE DRUM
    being the one picked. Called out: **THE SHAFT** (up a five-sided lift shaft, a tree on each wall, a floor per tier;
    drag up and down to ride it, sideways to turn it) and **THE GLOBE** (five lands on a little world, you at the pole;
    drag to spin and tip it, a satellite going round). Both in `docs/mockups/skilltree_ui_v3.html`; the other rounds:
    `skilltree_ui.html`, `_v2` (THE WEB, THE CHIP RACK...), `_v3` (THE HIVE, THE CUBE), `skilltree_layouts_v4.html`,
    `skilltree_dial_v5.html`, `skilltree_drum_v6.html`. Look through them when a screen wants something more than a list.
- **SNEAKERNET's music: a track per kind of building** (Greg, 2026-11-26): INDUSTRIAL, LAB..., the corp choosing the
  kind (docs/archive/SNEAKERNET_2026-12-05.md, "More rooms"). One track plays today (data/music.js `sneakernet`, a first pick: Greg picks
  the real one). The sounds are in (`sneakernet/sound.js`); Greg tunes them as he plays.
- **SNEAKERNET after the merge, for later (Greg, 2026-11-28: "worth noting, we should address them later"):**
  - A corp's sneak: the building in the corp's look; its tell hiding the payload's room; THE OLD BOARD showing every
    corp's tell.
  - ~~A briefing for a first sneak without the training.~~ Dropped (Greg, 2026-12-04): because every way in (THE BBS, SKELETON KEY, CROWBAR, SAFE MODE, the ▼ on corps) comes after the training.
  - Rewards for sneaking: a mod as loot (today the finds pay out in CR), now and then extra rewards over a breach.
  - The crew as cursors; the pick of 2.
  - **The CRASH chip** (Greg: "still good"): die in a corp and you're shunted into its SNEAKERNET; fail there and
    you're dead. Kit ideas still in the pool: SECOND BAG, a phones teleport (docs/SNEAKERNET_KIT.md).
  - **The SNEAKERNET mods' rest** (built v16.64: SKELETON KEY, CROWBAR, SAFE MODE, HARDLINE): more feats; SKELETON KEY
    and CROWBAR on the bench (they're off it for now).
  - The payload rewards from docs/archive/SNEAKERNET_2026-12-05.md "Rewards" (chips, the corp's
    tell in the codex, quest files, blackmail).
  - Feel checks from playing: the sounds, the music pick, the phone's rows in THE DRUM and THE LOADOUT, whether
    LEAVE reads clearly, 1 corp in 4 and the bonus REP, the first-run help.
  - **From the meat notes (Greg, 2026-11-29):**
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
  - **Ideas from the old SNEAKERNET.md, never picked or dropped** (moved here in the split, 2026-12-05; the details:
    docs/archive/SNEAKERNET_2026-12-05.md). Kit and tool ideas are in docs/SNEAKERNET_KIT.md.
    - **More places it shows up** (Claude's 10, 2026-11-24; Greg picked the ▼ beside a corp): THE BACK DOOR (a rest
      stop with a short sneak, as THE PIER), THE INSIDE JOB (beside a sector boss: what you pull off softens the fight),
      THE GETAWAY (after a boss, its vault's way-out half; a NUKE could open it dark, CAMs dead), THE THIEF'S STASH
      (THE FENCE's back room: your stolen mods), a JOB dealt on a sector card, crew heists on set floors (KLUDGE's
      SPARE PARTS, the MUG; MOTHER's THE FILE; BRICK's THAW, an escort), THE JOB BOARD (a daily seed heist with a
      leaderboard), secret subnets (SOLE.NET, the SHOE's; a BYTE code; a crack in a boss layer).
    - **Units and corp twists:** SPIDER (webs cost a turn), TRACER (goes to the last noise), PAPERCLIP (a loud helper
      you can't hit), RIVALS racing you to the payload; HYDRA's units split, BLACKOUT's unseen past 2, SIMON's rounds
      play a tune, APIARY's bees swarm to noise. GUARD and patrol counts to retune once it's played more (THE VAULT
      feels dense: Greg, 2026-11-24).
    - **Rooms and floors:** THE PUSH ROOM (Greg's Sokoban, a set room: crates onto ports open a door; Greg,
      2026-11-25: later, or just inspiration), a staircase made of cables, branching ducts (a MAINTENANCE LEVEL), a
      belt down a chute to the next floor, a lab's cabinets, crates with something in them (parts to steal, or the
      corp's letters).
    - **Rules to think about:** does the power run anything else (the SCANNER, CAMs on batteries)? A watcher right by
      a PEEK cell spots you. A skill that works in lit rooms (Greg, 2026-11-25: probably fine without). LOADING's
      other ideas (a dim ghost of what the flash showed; RELOAD, once a floor). A FLEA setting off a HONEYPOT. A loot
      cache holding a quest thing or a chip (more a second payload). Wires you can cut to kill the power, maybe from
      range.
    - **Old tech flavor:** +++ATH0 (gear: a patrol drops offline), SOMEONE PICKED UP (noise on the line: a patrol comes
      to look), war dialing for the number (DIALUP's ad), the payload as a ZMODEM bar, FLARE as REDRAW, PIGEON (gear:
      the payload flies out on its own; RFC 1149), BEEPER (DIALUP's page; a gear), faded in-world ads (ADS.md's
      secret ads).
    - **Phone and controls:** make sure people know about the STICK (Greg, 2026-11-24: not now); the terminal's popup
      nearer the buttons; the [?] legend in the tray.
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
    **Greg (2026-12-04): for sharing SNEAKERNET on its own; not now.** Claude's sizing: about one version. Easy: a lab
    host (palettes, engine/fx.js, its own canvas and keys, localStorage, a REP pot for THE DRUM). Some work: sounds
    (engine/sound.js leans on the save), DIALUP's training popups (the game's callouts), shake / falling bits / the
    line wipe. A check in tools/test.js opens it, so it can't rot as the old demo did.
  - Process, for the next big add-on: start it on the lab page; keep a "for the merge" list in its doc from day one;
    get a thin version into the game early.
- **Effects on the beat** (the user, 2026-10-27): effects that land on the music's beat; subtle. (The beat clock is
  there: `Music.beat`; the pet dances to it and SIMON plays on it.)

## Medium and small
- **Host the full JetBrains Mono** (Greg, 2026-12-06), in the game and in asXii (its own repo). Google Fonts serves a
  cut-down copy with no box lines or blocks (`╭ ═ ╲ ░ ▓ █`...), so those fall back to Consolas or another font. The game
  and asXii draw each character centered in its own cell, so nothing shifts, but lines can look faintly dashed and the
  two can differ from what a font with the characters would show. The full font is free (SIL OFL): the release zip on
  github.com/JetBrains/JetBrainsMono has `fonts/webfonts/*.woff2`. Steps: first check its character list against every
  character in `asxii_art/` and the game's data; put the 400, 700 and 800 woff2 files and `OFL.txt` in `dist/fonts/`
  (asXii: `public/fonts/`); add `@font-face` rules and drop the Google Fonts link; credit it in the README; bump. It also
  works offline and from file://.
- **The neon editor: an update pass** (Greg, meat notes 2026-11-22): cover the new stuff (the deck's chips and crew
  jacks, the posts, the map chips...).
- **Talk about the test run's speed** (Greg, 2026-11-22: "no need to change it yet, talk about it later"). How
  `node tools/test.js` runs now: data round-trips, then check.js, then snk_check, editor_check and music_view_check one
  after another, then the 80 test pages (6 at a time, `POOL`), then the playtest (split over several Chromes). Each
  run prints its stage times and its 5 slowest pages now (v16.96; test-history.txt keeps them). Ideas: start check.js, the pages and the playtest together (they don't depend on each other); a bigger
  pool (32 threads here; ~55 at once was too many).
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
  - **`say()`, one way for characters to talk:** when crew quests add more voices.
  - **The `MODES` registry:** with the next new screen mode, or if input bugs keep coming from pointerdown's early returns.
  - **Hover / keyboard focus in popups:** with a desktop or accessibility pass.
  - **Pass the deck in:** deckPower / deckOpen read the global DECK, and `deckRunChips` swaps it with no try/finally.
  - **`startTraining({ on, setup, script, end })`** for the trainings' copied start and end code.
  - **`engine/runkind.js` and `finishRun`**, and test setup into pageKit (ARCHITECTURE.md Structure 3 and 5).
- **Music View: editing and export** (docs/MUSIC_VIEW.md 4-6): edit notes, sections, bar lists, form, chords and track
  settings; undo; play live; remember edits; copy a track; reset. And show swing in the roll.
- **Hacker logo pass** (the user, 2026-11-04, looking at them now): the game always adds the name under a logo (logoBlock: mark + name; the hacker card's NAME // RIVAL line), so logos don't need the name in their art: 24 x 7 is all picture. 11 hacker logos still spell their name in the art and show it twice: pops, hcf, brick, null, nana, dialup, baud, mother, root, kludge, hype (iceman, turbo, sysop, vulture, phish and leech are redrawn). Redraw them (art only, no code). Also carrying letters of their names: g0d, g0dexe, ggez, doppel.
- Dropped (Greg, 2026-11-22: "exotic mods aren't that great anyway"): **FORGERY's partner:** a rare mod that turns $ nodes into exotic mod nodes (open: what one costs to open). Or a GLYPH chip (docs/DECK.md).
- **Ads that do things** (later, the user 2026-10-28; the fake ads are done and great): an ad that sells you gear or a mod; a free trial of a corp's mod; AD BLOCKER; the leaderboard ad (ADS.md "Leaderboard ads").
- (fine as is, the user 2026-10-29) A REROLL in a market with COUPON adds another free option. Epic FIREWALL with FAILSAFE: "no hits this corp", working. BLOOD MONEY's repair glitch (a repair pays a little in the early sectors) stays: "if someone wants to they should be able to". BLOOD MONEY scaling: fine as is.
- (dropped, the user 2026-10-28: fine for now) Boss rewards by difficulty; showing corp difficulty in game; the tell balance pass.

## Deploy and release (later: a browser-testing pass opens these)
- **Browser back = BACK** on menu pages (the user, 2026-10-29: it only came up once; a can of worms for that pass) (and ask before leaving a run or a room).
- **Going public:** drop the page's `noindex`; maybe the game's own domain.

## Things to try (experiments, not targets yet)
- [ ] **Post-processing** (Greg, 2026-12-10: "a thought to experiment with, not an important target yet"). Start with
  a mockup page: each effect with a toggle, a strength slider and a frame-time readout, checked on a phone.
  - What it's for: glowing letters that pulse (like the deck's FX, some with a glow); a strip or group of cells
    that glows in its own shape (a gradient under it can't follow the shape); big washes as lit cells plus bloom, not
    gradients; then chromatic aberration, blur, warps.
  - How (Claude's read, 2026-12-10): the game draws on one 2D canvas (engine/screen.js), and the line wipe
    (engine/effects.js lineWipeOut) already snapshots the frame and redraws it. Cheap in 2D: a glow on single draws
    (the canvas's blur shadow, as engine/keyboard.js uses), the shaped glow and whole-screen bloom (a small blurred
    copy added back), blur, strip warps (waves, tear, VHOLD, roll), and color fringes on chosen things (draw them
    offset in red and blue). Needs WebGL: per-pixel warps (bulge, swirl, ripples, CRT curve) and real whole-screen
    chromatic aberration. That would be one final stage taking the 2D frame as a picture; nothing else changes.
  - Watch: phone frame time, Safari's support for canvas blur, and a REDUCED effects switch for all of it.

## Loose ideas and words (Greg, 2026-11-29: "it's not a great idea, but maybe it'll fit somewhere")
A word or a rough idea, kept in case it fits something later. Not planned work. A new one-liner goes here too.

- **Press F to pay respects** (misc, later: Greg, 2026-11-22): when a boss goes down, an `F` flashes for a moment; tap it
  (or press F) and it counts toward a feat (PAID RESPECTS, 50), maybe a line from POPS the first time. Nothing in the run.
- **More pirate references** (Greg, meat notes 2026-11-24).
- **Gear names to use:** POKE, JUMP (no effects yet). (CHMOD is a chip and a SHELL command now.)
- **Scrap mods:** maybe 2 other worthless ones.
- "You thought this was a game": a REP unlock that changes the game (unlocks quests).
- **Quest items (the user, 2026-10-26):** MOUSE (an old ball mouse) and MUG (a cold coffee mug off a sysadmin's desk).
  **FLOPPY** (2026-10-27): a floppy disk gear you insert in a terminal somewhere to start a quest.
- **CODEX** (the track) might be good for the credits or the cutscenes (meat notes 2026-10-31).
- **ICE STORM:** a sector event (a name so far).
- **Sector events** (Claude's): TAXED (taken by a chip), AUDITED, RANSOM, BACKWARDS, a trace meter.
- **Glitching up:** each ICE hit and derez adds more glitch filter over the screen, like chroma separation.
- **Dying moves you:** a death restarts you somewhere else.
- **Corps:** (Greg, meat notes 2026-11-22) a corp with moving glyphs, animated. A corp like Guess Who (mustaches?).
- **A drug dealer corp** (the user, 2026-10-27).
- **RED TAPE:** a mod or gear (just the name so far). **B1BL3** (meat notes 2026-10-31): a portable codex (gear).
- Cyberware in names and flavor: implants as gear, chrome on the runner card. (MEDIX CHROME CLINIC is an ad already.)
- **Base building: expanding the safe house?** (Greg, meat notes 2026-11-29: an idea, a question mark.)
- **BOOTLEG** (Greg, 2026-11-21: "good for something later"): a name to use. It was up for the ripped chips (a
  pirated copy fits the fence), but RIPPED won.
- (Greg, meat notes 2026-12-10, "just ideas":)
  - "I'm Bobbin Threadbare, are you my mother?" (Loom). Loom also had musical puzzles: an audio puzzle somewhere.
  - **Real-time things:** "come back in an hour"; farming (the farm sim in "Other game modes"; CRON's real-time idea in
    section 4).
  - **A fake news ticker,** or things that move the world, maybe hackable.
  - **Ads:** hackable ads; an ad that opens a portal mid-run (ADS.md "Secret ads").

## Parked (later, when the user says)
- **THE DEAL** (a mod, parked 2026-11-07 when MONTY's prize became the C.A.R. / GOAT): once a layer, after your first ICE hit,
  every node goes dark but the real one and one other. A good fit for another game-show corp.
- **G0D comes out of its own logo** (parked, Greg 2026-11-07: "it's pretty nice as it is right now"; Greg, 2026-11-05:
  "god could have popped out of his own logo for the final stand"): its logo (v14.43) up first in the final stand,
  then the eye tears out of the triangle.
- **Not sure yet** (the user, 2026-10-29): **A general popup over a node:** pull COIN FLIP's hold / drag box into one shared piece (`nodePopup`). **Flipped characters:** MIRRORLINE's glyphs flip with its mirror; a backwards mod.
- **MULTIPLAYER: shelved** (it works and stays in; finish the core game first). Later: maybe p5.party instead of
  Firebase; co-op (NeoN+m, Keep Talking style); a roulette mode.
- Dropped (Greg, 2026-12-05: "music is probably fine. it's been like it is for a while"): **Music:** fewer, better
  tracks (docs/MUSIC.md "Fewer, better tracks"). The engine pass is built.
- **Analytics:** the play stats are collected (greglytics); reading them (which corps beat people, what gets bought).

## Probably not (Greg: ideas kept, but unlikely)
- **CALL WAITING and *70** (SNEAKERNET, docs/archive/SNEAKERNET_2026-12-05.md "The old tech"): a beep that drops your line mid-sneak,
  unless you dialed *70 first (a kit item or a chip; the dial-up trick that turned call waiting off for one call).
  **Greg (2026-11-29):** getting kicked out of a sneak at random before you have *70 isn't fun. Maybe as part of one
  quest, a set piece, but not as a general hazard.
- **SNEAKERNET's getaway pick** (decided 2026-11-25, but Greg's note says "probably won't need"; docs/SNEAKERNET_KIT.md).

## Parked mod ideas (the user, 2026-10-26: "we have enough mods for now")
- **DELUX** (probably exotic; the user, 2026-10-31: parked): gives you a random set of mods.
- **Item stacks become health** (probably an exotic mod; parked 2026-10-31): your gear stacks count as integrity.
- **Name ideas** (the user's notes, 2026-10-31: "brain dumps of words that might be good mods or gear"): MIMIC, NEON, SCAM, MERCH.
Where they are, for when mods open up again:
- **CLUSTER** (the user, 2026-10-26): a mod name to build something around; no idea for it yet.
- **A random gear every corp** (the user, 2026-10-27): a mod that gives you a new random loot gear at each corp's start.
- CORPS.md "Notes": open map, THROTTLE (cheaper uplink), DIGIPET's pet on screen.
- ECONOMY.md: chained perfects, items as a store of value. (TIME IS MONEY is a sector event now.)
- EXOTICS.md: "New exotic ideas, 2026-10-25"; the parked exotics GHOST, WORM, LOGIC BOMB, FORK BOMB; some wild corp
  boss mods promoted to exotic; SNOOZE's "the backlog comes due" if it plays too strong.
- **A loaded COIN FLIP:** a coin with a pattern you can learn.
- The archive (`docs/archive/SPEC_backlog_2026-10.md`): random gear on perfects, better drops (10-20% one step up),
  a bigger VIRUS / CHAINLOCK, a glyph mod, TRUTH METER, dummy ICE, scans as patterns, OVERCLOCK's row-flash
  variant, HYDRA counters, recon stops, puzzle on ICE.
