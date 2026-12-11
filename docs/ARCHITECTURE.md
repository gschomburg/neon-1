# Architecture audit (2026-11-23, v15.57)

A read-only pass over the code, done by five reviewers in parallel (the deck and chips; the WORKBENCH, THE SHELL and
quests; screens, UI and the trainings; the run, saving and feats; tools and checks), then merged here. Nothing was
changed. The first audit (2026-11-05, v14.44) is docs/archive/ARCHITECTURE_2026-11-05.md.

**Overall:** what the last pass built holds up (OVERLAYS, the golden checks, the shared harness, corp hooks, `earn()`).
What grew since is the deck (deck.js is 2,550 lines), three trainings in one file, and ROOT's quest written as code
in bench.js. The friction is in five places: chip numbers spread over ~10 tables, quest steps still moved by hand,
"does this run count" checks that disagree, popup cards and list screens copied per screen, and a golden check that
doesn't look at any of the new data.

Marks: **(checked)** Claude read the code path and confirmed it; the rest were confirmed by the reviewer only.

**Newer: the code review of 2026-12-11 (v16.96), docs/notes/2026-12-11-code-review.md.** It rechecked the items
below. Fixed since: popup cards (all popupBox), POPS's flicker causes 1-3, popups get keys, DECK_NO_DROP (a `noDrop`
flag a chip), deck.js's size (split into deck_shell / deck_screen / chips.js). Worse: CORP_SAVE (seven fields
missing), one finishRun (real bugs now), chipOn leaks (17 files), `st.mode` checks (33 / 28), hover tints (34).
CHECKPOINT: confirmed for locked mods; quest gear is safe.

## Bugs

### The deck and chips
- **Decided (Greg, 2026-11-23): keep it.** No heat till it's on your belt. **A RIPPED chip in LOST LOOT** carries no heat: rivals don't come for it and can't take it back
  (they only look at your belt), and it comes home on cash out.
- Suspected: CHECKPOINT empties your belt and mods including quest gear (the other death chips skip quest gear).

### The WORKBENCH, THE SHELL, quests
- Suspected: `playScene` drops an open CALL without its onClose (b0y's raid call vs the 'gate' scene); the editor's
  FX preview of a scene moves POPS's quest on; [ CANCEL ] on a near-word leaves a BLANK in slot 5.

### The run, saving, feats
- (Both fixed in v16.96: G0D MAZE's place is saved with the run, CORP_SAVE `maze`; `kill -9` and `run.die` call
  `dieCodex`, the codex part of die().)

## Structure

### 1. The deck: one file, ten tables
- **Pass the deck in:** deckPower / deckOpen read the global DECK, and `deckRunChips` swaps it with no try/finally. Medium.
- Chip effects are well contained otherwise: 49 of 69 `chipOn` calls are in deck.js. The 20 leaks into 12 files (AD0,
  DG3, PP2, NM0, LK7, FI2, DN1, GE1, HS1, QT0, SX1, SR4, PD2, OMNI, FG0) become deck* helpers. Small.
- `DECK_NO_DROP` copies LEGACY's chip list by hand: build it from LEGACY, and filter BOSS there. Small.
- One-socket assumptions (one CRASH, one SPOILS, the KIT in BT1) will fail quietly when a second socket comes.

### 2. Quests: before the next crew quest and the cult quest
- Small: `questOf(id)` defaults any quest to POPS's first step; QUEST_LINES is one flat list (lines per quest
  instead); the quest dev commands are copied between shell.js and editor.js; dead `typeof rootOn` guards (6).
- One `say(who, text)` (G0DF_BLUE is now in 61 places).

### 3. Run kinds and run ends
- **"Does this count?" disagrees in ~15 places.** `counting()` and `countingHome()` disagree on the deck training;
  `corpStat` breached / lost has no gate at all (practice runs, editor jumps and the training corp feed the codex,
  FRESH, NEMESIS and logo unlocks); `grantFeat` skips counting() (MAZE LOST in practice); the 'Run kinds' table in
  save.js lists 5 of them. Change: `engine/runkind.js` with named predicates and one table (old audit). Small-medium.
- **One finishRun:** runs end through die, cashOut, eject, kill -9, the H3AV3N win (skips cashOut) and abandonRun (its
  own bookkeeping). `finishRun(run, outcome)` for the bookkeeping, the end screen separate. Medium.
- **Resume:** CORP_SAVE is a hand list that keeps slipping. Save st.corp whole minus a short runtime list, or a check
  that diffs st.corp's keys against it. Medium.
- save.js does five jobs (load, the one-tab guard, LEGACY's table, run kinds and REP, resume): LEGACY to
  `dist/data/board.js`, the tab guard to its own file. runend.js mixes bookkeeping, the end screen and the UPLINK.
  feats.js holds the FEAT box. Small each.

### 4. Screens
- **tutorial.js:** the drawing, the hints and a popup's life are `engine/callouts.js` (CALLOUT; any face: a key, a glyph or rows) (**Decided (Greg, 2026-11-23):** that name, not pops.js; a callout is anyone's, not only POPS's: its own palette and its own face art or picture, like b0y's blue hint already passes `col`, `face`, `name` to showHint). One `startTraining({ on, setup,
  script, end })` for the copied start / end code and tutOn's three-way check. The scripts stay code. Medium.
- **Popup cards** still copied (feats.js, quests.js, events, hackers, ads): `drawCard`. Medium (old audit).
- **List screens:** the CODEX and HOW TO PLAY re-implement `scrollArea`; the CODEX, HOW TO PLAY and THE BOARD repeat
  the same tab keys. `scrollArea` with a box-aware option and a `tabKeys` helper. Small-medium.
- **Hover and focus:** 25 hand tints (`hoverBtn ===`); popups get no keyboard focus (the Esc bug). Small.
- **Modes:** `st.mode ===` 31 times in scene.js, 24 in input.js (up from 30 / 18). The MODES registry is still the
  big change, worth it only when a new mode comes (the cult fight is one). Large.

### 5. Tools and checks
- **Coverage gaps:** the playtest plays tier 1 in god mode with a fresh save (no deck, anomalies, events). 11 chips
  and 51 of 66 feats are never named in a test. No test for sector events, multiplayer, pets, the market, HAD3S, or
  resume across a reload.
- **The editor can't edit** chips, feats, REP posts, quests, events, mods / items, hackers or pets (hand-edited).
  Chips would need `dist/data/chips.js` first (section 1).
- **Test setup copied:** start-a-run-and-get-to-the-map in ~29 tests; until / popIs / closeCalls / ready copied. Into
  pageKit.
  Medium.
- Small: check.js loads the game twice; batch1446-1489 test files are named by version, not feature;
  data/palettes_v1.js is dead and still stamped (to _trash/); stale tool comments.

## POPS's popup flicker

No path draws a popup early or at full size (a new popup has no layout until its first frame, and its first frames
draw nothing). The likeliest causes, in order:
1. **The header row.** While a popup is up, row 0 is painted solid and redrawn from a copy taken when it came up
   (`T.head`); between popups (the 120ms+ gap) row 0 is live again. So row 0 changes 2-3 times at every handoff. On
   the bench row 0 holds the animated [LEAVE >], and on desktop a hover highlight there blinks off and on. Fix:
   refresh T.head every frame.
2. **A frame with no target** re-lays the tag centered, no arrow: the bench keyboard's keys are added after the scene
   (never found), blinking HUD cells, disabled buttons. Fix: keep the last good rect.
3. `buildTutorial` also runs inside wipe / snapshot builds, laying out from throwaway cells. Fix: only when collecting hits.
4. Two clocks (performance.now vs the frame's time): benign as traced.

## Decided (Greg, 2026-11-23)
- A RIPPED chip in LOST LOOT: no heat till it's on your belt.
- Practice runs feed the codex records (breached / lost) and logo unlocks: fine, as they are.
- CHECKPOINT works at the PIER: a DANGEROUS CATCH bite puts you back on the map with nothing, full INT (v15.59).

**Fine as is:** OVERLAYS (draw, taps and keys walk one list), addHit's tap sizes and the training gate, drawSubTabs,
tutKit, the shell's command table and charges, CALL_QUEUE / FEAT_QUEUE order, the bench's tabs, chipOn and the run's
chip snapshot, seeded drop streams, deckPersist's one write, harness.js and pageKit, the golden's design, the data
file core, bump.js, the editor bridge (every message has a handler), and the tests for the deck, shell, sudo,
dangercatch and lostloot (they check outcomes, not just drawing).
