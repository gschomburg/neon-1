# Greg's review list

Things Claude built or decided that still need your eyes: open questions and guessed numbers, not everything that
shipped. Tick one off (`[x]`) when you've looked, or leave a note under it for Claude. Newest at the top. (Claude adds
to this list and points you at it; the backlog of things to build is `docs/BACKLOG.md`.)

Cleaned up 2026-11-29: the full list as it was is `docs/archive/REVIEW_2026-11-29.md` (and `REVIEW_2026-11-07.md`
before that). Items your play has covered since, or that you've answered, went there. The ones that turned into work
went to the backlog: THE SHELL at 400px, the "do this" pill, SACRIFICE's box, pinning a quest, the LOCKER's letters
3x2 and the "rooted" mark (BACKLOG's UI pass); SYSTEM FAILURE step 2's name (batch 5); G0D.exe's keys, belt and quest
runs (batch 4).

## Live testing (yours; logged here, not repeated in answers)
- [ ] Push / upload: `dist/` to the site; greglytics 1.4 (`api/name.php`, `api/scores.php`, `api/version.php`).
- [ ] **Play through everything**: the mods, the corps, the rarity ladder, the deck, the bench, SNEAKERNET.

## New (2026-12-11, the small player bugs, v16.99)
- [ ] **NANO CELL's face is `NbB`** (data/chips.js; was `Nb`, 2 wide): niobium, plus its power 11 as one hex digit, like
  LI-ION's `Li9`. Claude's guess at the pattern.

## New (2026-12-11, the code review's fixes, v16.97)
- [ ] **Three new corp palettes** (Claude's colors, data/palettes.js): SIMON, its four tones on black; MONTY, velvet
  curtain and gold doors; FOSSIL, sandstone, bone and amber. The PALETTE tab tunes them.
- [ ] **16 chip texts shortened** to fit the picker's 4 rows (data/chips.js: GEARBOX, 1UP, SACRIFICE, DANGEROUS CATCH,
  SAFE MODE and 11 SHELL / SUDO chips). The meaning is kept; GEARBOX and SACRIFICE lost their "(THE BOARD: ...)" tail.
- [ ] **The pay bump's rules lines:** RYDR "14s clock. pays x1.3, more late.", SIMON "play it back. last real. pays
  x1.3", FOSSIL "brush the nodes. 1s each. pays x1.2" (36 characters is a phone's limit).
- [ ] **Claude's calls on the open ends:** a failed build leaves FREE PRESS for the next one (its letters burn, as the
  log says). With no room for HELLO WORLD's G0D.exe, b0y leaves the letters to build one. A seed over a saved run
  (REPLAYS, the leaderboard, a quest's button) says "you have a run going. tap again to drop it."

## New (2026-12-11, the small batch, v16.96)
- [ ] **The main quest's shimmer** (THE BOARD > QUESTS, SYSTEM FAILURE): a soft light runs along its name about
  every 3 seconds. Claude's numbers: a light 3 cells wide, 1.1s to cross, 75% of the way to bright. The FX tab has
  SHIMMER to tune it.
- [ ] **POPS's line on your first chip drop:** "a chip. that's for your deck." / "it rides on your belt. cash out and
  it goes in your deck. flatline and it's gone." An old save gets it once too, on its next chip drop.
- [ ] **Arrow keys at the bench** (SHRED, BOOK, LOCKER): left / right switch the sub-tab, up / down move the pick,
  then on through the buttons under it.

## New (2026-12-10, batch 12, v16.90-v16.94)
- [ ] **PENNY** (v16.94): Claude made it legendary (SUDO chips, what it powers, are epic and legendary). Its face is
  `(c)` / `+3F`; on the board the FUSE's `)(` turns to `()`. The editor's deck row gives it (chip: PENNY, add to deck).
- [ ] **TRACE ROUTE's name choice** (v16.93): play it (dev menu, or the editor's quest scenes) and see if b0y's name
  lands now. "doc's boy" is Claude's; "welcome back" came from the dropped choice B. The roof's `...` has POPS slide
  his mug over (two mugs in the art, so you don't have your own).
- [ ] **SETTINGS** (v16.92): `[ < ] VALUE [ > ]` for palette, effects and gear; `[x]` for corp colors and ads. Tap the
  palette's name for the list (a swatch each: text, mid, accent, danger, money). Claude's calls: effects and gear
  got `< >` (two values each, but they're modes, not on/off); the pause menu's palette name steps instead of opening
  the list; the music / sound on-offs stay `[ music: ON (M) ]` (audioLines, untouched), so they don't match the
  `[x]` rows yet. Say if you want those as `[x]` too.
- [ ] **BLOOD's drips** (THE BOARD > YOU, pick BLOOD): drops now form on a letter and fall to the card's bottom over
  the letters, replacing them as they pass (the trail too, most cells). Claude kept ROUGE's drip colors
  (`#e0103a`, trail `#7a0a24`); on BLOOD's red they may read too close to its letters (the FX tab tunes `bleed`).
- [ ] **ROUGELIKE** (was ROUGE) is 3rd and free, and still; BLOOD (the drips) sits with the moving ones, locked (CHROMATOPHORE), since v16.95. Want ROUGELIKE to get an effect of its own?
- [ ] **THE FUSE's `6)(2`** on the deck: power in use on the left, what's left on the right.

## New (2026-12-10, one popup system, v16.87)
- [ ] **The popups' frames** all come from one helper now (`popupBox`, engine/render.js). Most should look exactly as
  before. What changed, worth a look: THE KILN's recipe box (no dashes through RECIPE and `[X]` now; up / down and
  Enter pick in it; the keyboard is off while it's up); COLORS' `[X]` moved one cell right (`[X]+`, the deck's way);
  an ad's `[ AD ]` tag and countdown were drawn twice over the border; the LANDED card takes Enter (KEEP).
- [ ] **Your four calls, built (v16.88):** `[X]` top right, what's behind dims, a tap off closes (not where you must
  answer), SNEAKERNET and the cult fight match. Worth a look: SNEAKERNET's boxes (a station, ACTIONS, a sticky note,
  YOUR KIT: the title now on the border, `[X]` for `[ CLOSE ]` / `[ OK ]`, a tap off closes; CAPTCHA and your questions
  stay up); THE LOADOUT's CUSTOM picker (`[X]`, the screen behind dims); the cult fight's box between stages (a `+--+`
  frame with its first line on the border, a `+==+` button, the fight dimmed behind it); THE KILN's box (the screen
  and keyboard dim); the LANDED card (the stream dims, the tray doesn't; left / right pick a button, Enter presses it);
  COLORS (a tap beside or under it closes it).

## New (2026-12-10, THE KILN in the game: THE WHEEL, v16.86)
- [ ] **Play THE KILN** (TH3 W4LL's middle node; the editor's testing tab, HELLO WORLD: THE KILN). Type or tap G 0 D,
  drag to spin, ENTER to FIRE, then TAKE. Worth a look: the letters' size and the drag on a phone; THE TAKE screen's
  three lines (first words: "it's just the chip. not G0D.exe: / something here is binding one."); whether the wheel
  spins too fast to read; the [RECIPE] box with one recipe in it (keep it, or hide it till there's a second?). The FX
  tab has its three new effects (LASER, SOFT GLOW, MELT) with a THE KILN button.

## New (2026-12-10, THE KILN, mockups round 4b)
- [ ] **`docs/mockups/kiln_v4.html`, takes 3 and 4:** THE BLUEPRINT without the blue, the next letters 3x3; THE
  WHEEL's CRUMPLE, RIBBON and BELTS (the first three on its SHAPE row). The SHARD recipe is 9 letters. Worth a look:
  whether 3x3 is too big on the tight shapes (SPIRAL, LATTICE), and which mesh is closest to what you pictured.

## New (2026-12-10, THE KILN, mockups round 4)
- [x] **`docs/mockups/kiln_v4.html`:** your round 3 notes, done. Drag THE RINGS (the inside loops turn with it). Try
  the LAYOUT row on THE BOARD (SCATTER) and the SHAPE rows on THE BLUEPRINT (ZIGZAG, LATTICE, SPIRAL) and THE WHEEL
  (FACETED, SPIKED, WAVY); FILL IT shows a shape lit. Worth a look: whether SPIKED reads as spikes in characters, and
  whether the glow is round 2 SKY's as you remember it. (Looked at 2026-12-10: notes in docs/KILN.md "Greg on round
  4".)

## New (2026-12-10, THE KILN, mockups round 3)
- [x] **`docs/mockups/kiln_v3.html`:** seven live takes, each with a WHAT CHANGED note on how it took your round 2
  notes. Click a screen, type G 0 D, press ENTER, drag where it says. Try the RECIPE buttons on 3, 4 and 5 (CPU+ and
  DIVINE MOD are made up). Worth a look: whether THE BOARD's clock is the right amount of game, the pen on THE
  BLUEPRINT, the window's pace on THE INGOT (it can keep snapping if you hold it down), and whether the cell glows are
  too heavy anywhere (THE WHEEL's lit patches, the ending). (Looked at 2026-12-10: notes in docs/KILN.md "Greg on
  round 3".)

## New (2026-12-10, THE KILN, mockups round 2)
- [x] **`docs/mockups/kiln_v2.html`:** ten live takes. Click a screen, type G 0 D, press ENTER, and drag where it
  says. FILL IT skips to the end. Pick the ones to take further. Also worth a look: whether THE MOUTH's lines are
  the right voice, and whether THE INGOT's snap (it melts back, nothing lost) is OK as the one take that can fail. (Looked at 2026-12-10: notes in docs/KILN.md "Greg on round 2"; the MOUTH is dropped.)

## New (2026-12-10, THE KILN, mockups round 1)
- [x] **`docs/mockups/kiln_v1.html`:** ten still frames for crafting the NPU, each with the whole bench keyboard. Pick
  the ones to take further (or mix them), and say which should move first.

## New (2026-12-09, stage 2's attack and defend, take 2)
- [ ] **SOUND tab, "stage 2: attack, take 2":** pick a charge and its release (or mix them) for the swirl and the zip.
  **"defend, a letter at a time":** the brick taps or the stones (for when a shield word's letters slide in one by
  one), and whether the wall settling plays at the end.

## New (2026-12-09, DIVINE's, THE KILN's and the cult fight's sounds, and the voices)
- [ ] **Listen on the neon editor's SOUND tab:** the new groups, "DIVINE and HELLO WORLD", "THE KILN", "Voices", "The
  cult fight, stages 0 and 1" and "The cult fight, stage 2" (play group). The cult fight plays its new ones now (the others aren't played yet). Say which ones work and what to change. Once you OK them, Claude wires
  them in (DIVINE's pop goes in `popFx`'s table too, so a DIVINE offer stops popping like scrap).

## New (2026-12-09, the effects and audio plan)
- [ ] **Pick from docs/FX_AUDIO.md:** which effects to pull out of the cult fight, which new effects and sounds to
  build, and the music: stage 0's own calm track, one staged track for stages 1 and 2 (or two), THE KILN's ambient
  track, LIMBO's and TH3 W4LL's map songs. And the order (Claude's is at its end).
- [ ] **docs/LAB.md** has a new section, "What the cult fight's merge taught". Check it says what you'd want.

## New (2026-12-09, HELLO WORLD batches 8b and 9: the quest wired)
- [ ] **Play HELLO WORLD through.** It starts with b0y's call once you've beaten G0D and THE BOARD is at SYSOP (a save
  already there gets it next time you open THE BOARD or end a run). THE BOARD > QUESTS shows each step, its seed's
  button, the G0D wins and your letters.
- [ ] **The five cutscenes' words** (data/quests.js hello1 to hello5): Claude's first draft, plain frames with
  placeholder ASCII (the pier twice, the eye, the NPU), choices in four of them (a menu in 1, 2 and 5, a one-shot in
  3). POPS's last fish is the only DIVINE hint. Art is yours when you like (BACKLOG).
- [ ] **Claude's picks:** the feat HELLO WORLD gives the title G0DFATHER; b0y's calls' words (data/quests.js helloCall,
  helloEye, helloLimbo, helloBlind, helloLetters, helloBound); without G0D'S EYE slotted, b0y tells you every LIMBO run
  till you slot it; CUTSCENE 4 plays right at THE KILN (no call first); the fight's cards and b0y's asides are told
  once ever, HIRAM's taunts every fight.
- [ ] **G0D at the WORKBENCH** (8b): with the NPU in your deck, tap a DIVINE key and it goes in a slot; type G 0 D while
  you're spelling it and those are the DIVINE ones too. Three slots, no *, G0D's name where the x slot was. A plain G
  stays a plain G. The build plays like any build. Not seen in Chrome yet.

## New (2026-12-09, HELLO WORLD batch 8: the NPU)
- [x] **Claude's picks to check** (Greg, 2026-12-09: good; the gear must be spelled G0D, BACKLOG 8b): the G0D.exe gear costs one G, one 0 and one D (engine/npu.js NPU.gear); a firing
  adds 500 clicks with no cap; the solo seed's name, TH3 K1LN (like TH3 W4LL); the NPU binds when you beat HIRAM
  (stage 2), not at stage 1's "G0D.exe IS BOUND TO YOU" card, so quitting after stage 1 gives nothing.
- [ ] **The socket and its popup** (dev menu `[NPU: bound + in]`, then your deck's foot): the fade toward grey, the
  six settings and their words. The tuning popup has no training yet (Greg's "maybe a mini training the first time").
- [x] **Building the gear at the WORKBENCH** (Greg: spell G0D; BACKLOG 8b) is a tap on any DIVINE key (no spelling G0D in the slots). Is that enough,
  or should it be a word like ROOT's?

## New (2026-12-09, HELLO WORLD batch 7b: stage 2, HIRAM, and the story in the game)
- [ ] **Play stage 2 in the game** (dev menu `[stage 2]`, or through stages 0 and 1). Claude saw it in Chrome, desktop
  size: the wall, the two words, G0D.exe learning and typing, the rings flying, loose keys. Not seen: a phone.
- [ ] **The story popups:** b0y's cards and HIRAM's lines are the game's callouts (like POPS's in the trainings), in
  b0y's blue, HIRAM's quest purple and POPS's yellow. A card shows two of a speaker's lines at a time. The asides
  (lines while the fight goes on) sit at the top, over HIRAM's head in stage 2. HIRAM's callout face is a stand-in
  (` /^\ ` / `(◉▲◉)` / `/|✝|\`).
- [ ] **Stage 2's sounds** are Claude's picks (a brick, the ring's charge and zip, a hit, his letter shot down, a wall
  cell, the round, a key knocked loose, a key put back, his eye, his word forming, the sermon).
- [ ] **The lab page is gone** (`_trash/cultfight.20261209.html`): its knobs are `CULT` in data/cultfight.js now.
  Delete `lab/cultfight.html` from the live site on the next upload.

## New (2026-12-09, HELLO WORLD batch 7a: the cult fight's stages 0 and 1 in the game)
- [ ] **Play it in the game** (dev menu `[cult fight]`, `[cult fight: stage 1]`; or `[th3 w4ll]` through THE KILN to
  ASHLAR's node). Claude saw both stages draw and typed in stage 0 in Chrome, desktop size. Not seen: a phone, and the
  CONNECTION TERMINATED screen by eye (the check covers it).
- [ ] **The keyboard's colors:** the keys now take the bench's rarity colors (one keyboard for both), so they differ
  from the lab page's.
- [ ] **The sounds** are Claude's picks from the game's voices (a key, a wrong key, a lock, a miss, a password, G0D.exe
  typing, a trap, the shredder, a piece filled or blown, the swarm, the binding). Say which ones are wrong.
- [ ] **The stand-ins:** the done boxes between stages (ENTER goes on), till the real intros and outros.

## New (2026-12-09, HELLO WORLD batch 6: TH3 W4LL and THE KILN, plain)
- [ ] **TH3 W4LL's map and THE KILN** (dev menu `[th3 w4ll]`; `[+3 G0D]` three times for 27 letters; `[no NPU]` to
  do it again). Claude couldn't see it in Chrome (another tab had the game). The art nodes are placeholders Claude
  drew (a kiln, ASHLAR's wall with a square and compass): redraw in asXii if you like. The KILN's words ("9 of each,
  into the clay.", "out of THE KILN, it's just the chip. it isn't G0D.exe yet: it won't bind. something here is
  binding one already.") are Claude's.

## New (2026-12-09, HELLO WORLD batch 5: cutscene choices)
- [ ] **The new lines** (your meat note: choices in a couple of SYSTEM FAILURE's scenes): SAFEHOUSE's reply to POPS
  about his son, and HEAVEN'S GATE's menu (ask b0y about it, about what's left of it in him, about POPS; "so where is
  heaven?" goes on). All the copy: docs/G0D_QUEST_COPY.md steps 3 and 6. Right voice? Too much? Claude wrote them.
- [ ] **The menu by eye** (not checked in a browser: your tab had the game): THE BOARD's quest replays, or in the
  console `playScene('gate')`. The asked ones should go dim, and the arrow should land on the next one you haven't asked.

## New (2026-12-09, HELLO WORLD batch 4: G0D'S EYE)
- [ ] **The eye's look** (can wait with LIMBO): in LIMBO with the eye on, each sector opens with THE ROADMAP's card
  (the route as a little sigil), then a trail runs up the route on the map every 5 seconds (1.4 seconds a run). Things
  to judge: the card's two lines ("the cult walked this way. step where they stepped."), the trail's speed and gap
  (LIMBO.trace, LIMBO.every), and whether it's too faint: it only recolors the link dots. The chip: DIVINE, power 1,
  face `<(0)>` / `-EYE-`; try it with `give.chip EYE` in THE SHELL and slot it.

## New (2026-12-09, HELLO WORLD batch 3: LIMBO)
- [ ] **Walk LIMBO** (you said you'd wait till it's all in, so this can sit): `?dev=1`, the dev menu's `[limbo]`, then
  `[G0D'S EYE: on]` (or slot the chip, batch 4). THE ROADMAP's links you walk go red; the eye's trail shows the rest.
  Every step on it gives a letter; a third of its corps offer one more as a pick. Things to judge: the mesh (every node
  links to the three above and both beside: a lot of lines on the map), how often THE ROADMAP steps sideways (35%), the
  pick chance (35%), and the reward line's wording. At a letter every step, 27 takes about 4 sectors.

## New (2026-12-09, HELLO WORLD batch 2: chimeras)
- [x] **Play a chimera:** (Greg, 2026-12-09: "the chimeras are cool, I looked") on the map, select a corp, open the dev menu, `[ make it a chimera ]` (again: another).
  Each layer plays as one of its 2-3 corps, in that corp's colors, rules and clock; the HUD shows the chimera's name,
  not the layer's corp. Things to judge: the colors jumping every layer (Greg: the tell corp's palette, or maybe any),
  the music changing with each layer's corp, and the intro's two lines ("a chimera: orphaned code. each layer plays as
  another corp."). Left out for now: CHUCK E CACHE, SAFEHARBOR, HALFLIFE, MONTY (quests/hello_world.md "The chimeras, how they
  work").

## New (2026-12-09, HELLO WORLD batch 1: the chimeras' glitch FX)
- [x] **The chimeras' look:** the dev menu's `[ chimeras ]` (or the editor's FX tab, SPLICE / MIXNAME / ICONMIX,
  show). Random chimeras: a logo spliced from 2-3 corps' logos in bands (now and then a band shows another part, a
  seam slips, a row tears, the seams glitch), a mashed name whose letters flicker to its parts' letters, and six map
  codes with letters from each part, in its colors. `[ another ]` rolls new ones; `[ parts: 3 ]` switches to 2. All
  numbers are guesses (data/fx.js splice, mixname, iconmix; tune them on the FX tab). Batch 2 puts them on the real
  chimeras. (The weird names stay: Greg, 2026-12-09.) The map codes now step through all their parts, with digits,
  on chips of any corp's color.

## New (2026-12-09, the cult fight's story)
- [ ] **The story beats on the lab page** (dist/lab/cultfight.html; the knob 'story popups'): b0y on the call
  explains each stage on a card before it (and why the chip won't take yet), short asides the first time a thing
  happens (the cursor, a red word, a swarm, a corrupt tag, his third eye, loose keys), the priest's lines (the lock
  opening, the binding, the shredder broken, his health at 2/3 and 1/3, the ends), and b0y's tip on CONNECTION
  TERMINATED. Drafts: the list is in docs/quests/hello_world.md "The story beats".

## New (2026-12-07, the cult fight's lab page)
- [ ] **Stage 2 mockups:** `docs/mockups/cultfight_stage2_v1.html` (10 live takes: 5 where DOUG's blasts hit your
  G0D, 5 where they hit your keyboard). Shield words stack 3 deep; gold words are mirrors that bounce the blast back
  up as wire traces. Each take adds one choice, so it isn't only typing fast (the list is at the top of the page).
  Guessed numbers: punch 3 (4 at 40% down, 5 at 70%), his health 30, charge 2.8s. Pick the target and the takes to keep.
- [ ] **Stage 2 layouts, still:** `docs/mockups/cultfight_stage2_v2.html`. Five priest heads (THE MITRE, THE HOOD,
  THE COUNCIL of three, THE ICON in stained glass, THE CHOIR) and five deep walls of word bricks (THE WALL, THE
  TOWERS, THE BOND, THE ROSE WINDOW, THE FILL). All hit the keyboard. Which head, which wall?
- [ ] **Stage 2, attack or defend (still):** `docs/mockups/cultfight_stage2_v3.html`. Five directions, two frames each
  (the start on the shredder's wreck, and mid-fight): THE HEAP (physics, words push in from below), THE PRESS (the
  same push in cells: words tear), THE SERMON (he fires words that mark out, fill in, crash), THE PORTALS (magic beams;
  bricks tumble), THE CATCH (catch his words as bricks). Keys get knocked loose. Which wall, which attacks?
- [ ] **Stage 2, faces and drills (still):** `docs/mockups/cultfight_stage2_v4.html`. Six faces with no hat (THE LIPS,
  THE SQUINT, THE SMILE, THE SHADES, THE THIRD EYE, THE SCREEN). His words come down vertically and drill a cell per
  letter. Your words are 2x2 chips over the keys (left or centered); a drill that gets through hits them or goes over
  them. Which face? Hit the words or go over?
- [ ] **Play stage 2 on the lab page:** `dist/lab/cultfight.html`, `[ stage 2 ]` (or on from stage 1's done popup).
  Your notes after the v5 page: your words a row lower, no icons, the corruption band on a loose key's letter, more
  junk (3 deep at least, the whole width), 12 loose keys to lose, the keys pulse red past half, shakes on hits. My
  guesses to check: the wall's max 7, his longest word near the end 8. A bot that types 6 keys a second wins in about
  35s, so a person may want more health or quicker attacks. THE WALL is a placeholder name.
  Since then: G0D.exe learns every word you type (knob: all, defend, none), and a defend word fills the wall's
  lowest part, holes first (knob: fill or the old push). It learns a word the first time you type it, and starts out knowing 10% of them (knobs). A bot
  at 2.5 keys a second wins 5 of 6 in 65-115s (after 1 time: 6 of 6 in 50-80s; no learning: 1 of 4).
  New: a loose key's letter is covered on 2 or 3 of its 4 cells (grey, or red by the knob). Pick your words' colors
  with the knob "your words' colors" (five pairs, none red), and the typed look (solid, or cyan as before).
  New: defend words push up from below under the lowest part; attack words swirl into a spinning star, then fly
  (knobs: spin time, how fast it leaves and speeds up, or the old straight flight). The ball is the letters' quarters
  (chip colors, no outlines); it zips and bursts. The rings are sparks now.
- [ ] **Stage 1, THE REAPING:** Greg says it feels right (2026-12-07). Still open: the other two routes (THE V,
  ZIGZAG: no hub, so the big binding panel), and the popups as plain dev panels (LAB.md): fine?
- [ ] **Play THE PASSWORD:** open `dist/lab/cultfight.html` (from disk is fine). The knobs on the right are my guesses:
  9 cells/s in on average (eased), 2.5s + 0.7s a letter to type, words 3-11, a known word back 35% of the time,
  G0D.exe 45ms a letter, a wrong key clears the word, the hint ring on the first password. On a phone, tap NeoN+1 for
  the knobs (checked in a phone-sized frame, not on a real phone). Tell me which numbers to keep, and what the bust says that you'd change.
- [ ] **The cursor, ENTER and DEL:** 3 white words up now, a `>` on the one your keys go to. Does a word's first letter
  moving the cursor (a knob) help, or should only ENTER and DEL move it? A wrong key keeps the word and moving off a
  word clears it (two knobs): right? Is 600ms right for a missed word to break up?
- [ ] **The password moving on its own:** it holds 3s, gets ready 1.5s (short words only), then slides with the words
  on it, up to 9 cells from the middle. Does it make the screen active enough without making words hard to read?

## New (2026-12-04, v16.73)
- [ ] **LONG ARM's buttons vs ACTIONS:** LONG ARM now uses stations you can see (USE; a TERMINAL: HACK), on the info
  card's button, apart from the ACTIONS menu (what's beside you). You feel they belong in one menu, but want to play it
  as it is first. Then say: leave it, or put the tapped far target into ACTIONS too.

## New (2026-11-29, v16.11-v16.12)
- [ ] **Row 7 with a clock and a tell:** the clock shrinks to its seconds with the hint beside it (DIALTONE's beeps);
  TOLLGATE's gate takes turns with the clock. Readable in a hurry?
- [ ] **The codex's long tells:** pages of 3 rows, 5s each, `tell 1/4` on the breached row (engine/codex.js
  CX_TELL_PAGE). Fast enough to read?
- [ ] **M music, N sound effects** now; and DEVELOPER's card reads "classified..." till you buy it.

## Numbers and picks that are guesses
- [ ] **TAUNT, POSSESS, MEAT SHIELD, FRAG at the PIER** (v16.01): TAUNT common (20cr), only with no rival in the corp;
  POSSESS epic (70cr), rides the rival with the most bars; MEAT SHIELD a BIOS chip (rare, power 2), after BRICK; FRAG:
  a PHISH a rarity lower half the time, gear as corrupted software 60%, no cast spent (engine/fishing.js FISH_FRAG).
- [ ] **LOST LOOT** (v15.57): a chip you swap out goes to LOST too; one pushed out of a full pool is shredded, not gone;
  the switch is on the deck's CPU (SETTINGS), not the post's card.
- [ ] **DANGEROUS CATCH** (v15.56): 1 PHISH in 5 bites (-1 INT); PHISH sells x1.5 (ECON: the editor's ECONOMY tab). It's
  also how FISH FOOD gets earned now.
- [ ] **The feats** (v15.54): CRAFTY / TINKERER at 10, SHREDDER at 100: right? POPS's line on each.
- [ ] **How easy chips are to find, and BIOS** (Greg, 2026-11-22: chips felt hard to find). A DATA CACHE 20%, a PIER gear
  catch 25%, a corp boss 12%, a market 15%, a beaten rival 30% (ripped), the CHIP DEALER. BIOS has 13 chips for 2
  sockets. The knobs: DECK_DROP, DECK_BOSS_CHIP, DECK_SHOP_CHIP, DECK_RIVAL_DROP (engine/deck.js). A 3rd BIOS socket
  only if 2 feels tight.
- [ ] **FRESH, CASINO, CLOCK, DARK and NEMESIS** (v15.51): a 20% chance a corp slot swaps to one of theirs (12% for
  NEMESIS). Enough?
- [ ] **CREW JACKS** (v15.47): 1 power each (2 at LVL 2), boons every run. b0y every layer at LVL 2 is strong. Is PARTY
  LINE (a 3rd jack, SYSOP 600) worth it?
- [ ] **Your GLYPH** (v15.48): about 1 layer in 5 in plain corps. Prices 300 / 300 / 500.
- [ ] **THE BOARD's prices** (v15.36-v15.44, all guesses): LOYALTY CARD 200/400, MODBOX (was THE ARCHIVE) 800, GEARBOX 600 (v16.19), CHROMATOPHORE 500,
  CODEX 250, RELIC 800, POWER TAP 300/600, SURGE 250/500, BAIT SHOP 150, CLOUT 1000, DEEP WATER 400, DEVELOPER 1500,
  CHIP DEALER 300/600, SACRIFICE 300, +1 LAYER 500, BIG LOCKER 200, LAST WILL 80 and up.
- [ ] **ADWARE and SPORE CELL** (v15.46, still BETA: try them on the dev deck). They need a way to drop (BACKLOG).
- [ ] **The way-out buttons' nudge** (v15.32): the arrow nudges every ~2.6s, a shimmer every ~4.3s (engine/scene.js
  WAYOUT). Too much?
- [ ] **G0D.exe** (v14.60-v14.62): watch a run from the dev menu (give G0D.exe, tap it on). My calls: the eye art
  (placeholder), how it scores the map, what it buys, when it taps a $ node.
- [ ] **MONTY, FOSSIL and SIMON** (v14.55-v14.59): MONTY's swaps and the goat (steals 1 in 3: too often?); FOSSIL's
  brushing (a second a brush, 15s); SIMON's step speed (one TRACKER beat, ~440ms) and the look-alike characters deep in.

## Read-throughs
- [ ] **HOW TO PLAY's DECK, BENCH and PIER pages** (v15.53): anything wrong or missing? (Its touch-up is batch 5.)
- [ ] **The deck's words** (v16.08): always "your deck"; mk III and mk IV are its upgrades; "board" means THE BOARD.
- [ ] **The ending** (v14.41): the copy is a first pass (data/quests.js h3av3n); the art is placeholder
  (asxii_art/n_cutscene_04_ending).
