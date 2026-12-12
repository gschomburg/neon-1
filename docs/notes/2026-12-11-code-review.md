# Code review (2026-12-11, v16.96)

A read-only pass over the whole code, done by seven reviewers in parallel, then merged here. Nothing was changed.
The areas: the run and saving; screens and input; the deck, chips and the bench; HELLO WORLD (quests, LIMBO, TH3 W4LL,
THE KILN, the cult fight); SNEAKERNET and its host; the data files and corps; the tools, editor and checks.
The last audit is docs/ARCHITECTURE.md (2026-11-23); what this pass found about its items is at the end.

How to read it:
- Each item has an id (R1, D3...) so you can pick by id.
- **now**: worth fixing in the next batch (a player can hit it, or it's cheap and in the way). **later**: when the
  code is next touched, or a design call first.
- **(checked)**: Claude read the code path and confirmed it. The rest were confirmed by the reviewer only.
- Nothing here is on BACKLOG yet. What you pick goes there.

**Overall:** the newest code (HELLO WORLD, SNEAKERNET) keeps its rules better than expected: SNEAKERNET reaches no
game globals, every chip has a hook, every sound and music id resolves, corp names and codes are clean. The weak spot
is the same one in old and new code: **a reload, or a run ending by an odd path, leaves state behind.** There is no
single "run is over, clean up" step and no single list of what a saved corp keeps, so each new feature adds a gap.
Most of the bugs below are that.

## Bugs

### Saving and resume (the biggest group)
- **R1 now (checked). Reloading while dying brings you back alive.** runSnapshot (save.js:280) stops saving at 0 INT,
  but nothing clears the last save, taken up to 2s before the killing hit. clearRun only runs in endRun, after the
  CONTINUE? countdown, the 1UP panel and the death beat. Close the tab during CONTINUE? and Continue puts you back on
  the layer, alive. Fix: clearRun (or a dead mark) at the top of die(); the paths that save you write the run again.
- **R2 now (checked). Reloading in the cult fight, the G0D fight or TH3 K1LN's KILN strands you on the map.** Those
  nodes have no `next`, canGoBack doesn't cover them, and resumeRun (menus.js:607) falls through to toMap. The only
  way out is ABANDON. Also the ASHLAR results panel. (TH3 W4LL's own KILN is fine.) Fix: a `run.pending` kind for
  these screens that resumeRun reopens. Found by two reviewers.
- **R3 now. CORP_SAVE misses seven fields.** A reload loses them:
  - `held` is saved, and SKELETON KEY's sneak borrows it, so after a reload mid-sneak the corp's clock is frozen
    for the rest of the corp (snk_nodes.js:112, run.js:566).
  - `skelUsed`: the SKELETON KEY door comes back for a second sneak.
  - Caught inside a sneak: "+1 ICE a layer" edits `c.counts`, which isn't saved (snk_nodes.js:132).
  - `counts` for the G0D MAZE: every layer comes back at 8 nodes, not 9-12 (heaven.js:148).
  - `possess`: POSSESS is gone, its gear already spent (hackers.js:501).
  - MONTY's `zonk`: a reload on the reward screen re-rolls GOAT vs C.A.R. (panels.js:646).
  - Also not saved: `cipherSalt`, `taunts`, `cbTaught` (not checked what they cost).
  Fix: add them, and add a check that diffs the keys written to `st.corp` against CORP_SAVE plus a runtime list.
  That check is the real fix; this list keeps slipping (ARCHITECTURE.md said so in November).
- **R4 now. A reload on MAZE CLEARED loses the reward** (run.js:903 sets no `run.pending`). Same fix as R2.
- **R5 now. CORP TRAINING, REPLAYS and the leaderboard's seed play delete a saved run with no warning.** Only NEW RUN
  asks "DROP SAVE?" (run.js:70 always clears). The dropped run also skips its bookkeeping (a carried DISC isn't
  marked lost). Fix: one guard for every new-run entry; the training shouldn't touch the saved run at all.
- **R6 later. A quest seed's `practice: false` beats a practice start** (run.js:28): the dev menu's practice start
  of a quest seed is a real, scored run. Fix: `practice || sd.practice`.
- **R7 later. addSector picks LIMBO / TH3 W4LL / TH3 K1LN maps by asking questSeed again**, which depends on dev
  access at the time (map.js:160). A LIMBO run started with dev access and resumed without it grows normal sectors.
  Fix: pass `run.quest`. Found by two reviewers.

### A run ending, and state left behind
- **E1 now. No single cleanup when a run ends.** Runs end by die / endRun, cashOut, abandonRun, shellEndRun,
  `kill -9`, `run.die`, the H3AV3N win, endTutorial and newOverSave, each with its own bookkeeping. Symptoms:
  - Abandoning in the G0D fight leaves `st.g0df`, so the next G0D node that session does nothing (heaven.js:226).
  - Abandoning mid-FIRE: the timer still crafts the NPU and CUTSCENE 4 plays over the title (wall.js:119, `st.kiln`
    left set).
  - `kill -9` and `run.die` under SNEAKERNET end the run without snkQuiet; the end screen is hidden under SNEAKERNET
    and its done-callback later starts a corp on the dead run (medium confidence).
  - `st.cf`, `st.flatline`, `st.fish`, `st.bench`, `st.hkCard(s)`, `st.swap`, `st.evCard` survive showTitle.
  Fix: `finishRun(run, outcome)` for the bookkeeping plus `runTeardown()` for the screens, called by every end.
  This is ARCHITECTURE.md's "One finishRun", now with real bugs behind it.

### HELLO WORLD (not yet played through)
- **H1 now (checked). b0y's LIMBO briefing never plays.** helloRunStart works out the eye at once, but run.chips is
  set later by deckRunStart (run.js:46 vs 53). With G0D'S EYE slotted, every LIMBO run still says "you're blind,
  slot G0D'S EYE". The tests miss it because they set the eye after the start. Fix: work it out inside the timeout.
- **H2 now (checked). Letters already in THE KILN draw as empty after a reload or coming back in.** kilnFresh sets
  `got` but not `at`, and the draw tests `now >= s.at` (kiln_view.js:49). The count and FIRE are right; it just looks
  like your letters were lost. Fix: `s.at = 0`.
- **H3 now (checked). The RECIPE box's keyboard dim never draws.** kiln_view.js:425 uses `W`, which a line above is
  the wheel, not the width (NaN). Fix: rename the local.
- **H4 now. G0D wins while the quest waits on b0y's call don't count.** q.wins is set once in helloStart and only
  updated on the 'eye' step (limbo.js:29). Tap [LATER], beat G0D 12 times, and THE BOARD shows 1 / 10. Fix: read
  save.g0dWins when the step moves to 'eye'.
- **H5 later (design). Stage 1's box says "G0D.exe IS BOUND TO YOU"** but the bind only happens after stage 2
  (cultfight_view.js:129). With R2, a reload after stage 1 starts again at stage 0. Change the line, or save the
  stage reached.
- **H6 later. CUTSCENE 4 is easy to miss:** it plays 1.4s after the craft, but [LEAVE >] is live at once. THE BOARD's
  "HEAR b0y OUT" brings it back. Hold LEAVE till it plays, or play it on leaving.
- **H7 later. kilnPut takes letters after the NPU is made but before it's bound** (FIRE then refuses).
- **H8 later (low confidence).** Abandoning on the cult fight's CONNECTION TERMINATED screen may draw it on the title
  (`st.flatline` not cleared). Goes with E1.
- Not covered by any test: LIMBO with the eye really slotted (H1); any reload in THE KILN, the cult fight, ASHLAR's
  panel or TH3 K1LN (R2, H2); abandoning during FIRE or the fight; G0D wins on the 'call' step (H4); leaving THE KILN
  within 1.4s; helloDone with a full locker and belt (it gives nothing and says nothing); THE BOARD's HELLO WORLD seed
  buttons; the cult fight won through real play with the story on (hello.js calls cfEnd directly).

### The WORKBENCH and the deck
- **B1 now (checked). The WORKBENCH builds a chip you already own,** and the letters and BLANK are gone.
  recipeKnown counts owned as known, BOOK's BUILD stays lit, benchGive just sets it to 1 (bench.js:354). Fix: refuse
  owned chips in benchJudge and grey BUILD in the BOOK.
- **B2 now (checked). STORE takes locked mods off you.** benchStore has no modLocked check (bench.js:602): ZOMBIE
  goes in the locker and out of the run, then into any later run. BLEACH (a quest mod) too, if a bench is reachable
  there. Swaps and shredding already check it.
- **B3 now (checked), your call. CHECKPOINT strips locked mods** (deck.js:787): ZOMBIE, BLOOD MONEY, BLEACH. Quest
  gear is safe (it's in the loot bag). This was ARCHITECTURE.md's "suspected" item. Keep locked and quest mods, or
  decide it's meant.
- **B4 later, your call. The bench uses the real save in practice runs.** Shred dev-given gear, keep the letters,
  build chips into the real deck. Every other deck path refuses practice. Goes with the run-kinds work.
- **B5 now (checked). A failed build uses up FREE PRESS,** and the log says the components burned (bench.js:418).
- **B6 later. KLUDGE's "once a WORKBENCH" resets** when you leave and come back to the same bench (bench.js:419).
- **B7 now. SAFE MODE and HARDLINE show as ??? rows in the BOOK before SNEAKERNET is open,** and count in "found x/N".
- **B8 later. snkRealDeath skips dieCodex** (snk_nodes.js:166): CX5 doesn't decode a piece on a HARDLINE death.
- **B9 later. Chips in a dark band (blown FUSE) read "the power runs out first"** instead of "the FUSE is blown".

### SNEAKERNET
- **S1 now (checked). Players can see the DEV button.** Only drawFrame hides it (sneakernet.js:2089), so it shows on
  THE DRUM and THE LOADOUT. On THE DRUM it sits over BACK, and its panel has RESET TREE, which wipes the bought tree.
  Fix: hide it in SNK.start / openDrum / drawScreen, or build the dev DOM only for devs.
- **S2 now. Dev switches carry into real runs.** Show-all, the stopped clock and TIMED (kept in localStorage; the `t`
  key works in any run without a job) stay on into later real runs, which aren't marked as cheats. The editor's PLAY IT
  building pick sticks for the session. Fix: reset them in SNK.start; set S.cheat when one is on.
- **S3 later. The old save's skill-tree fix-up (NP1 to NP5) never takes in the game:** it runs at boot, then
  storeReload reloads the tree without it (sneakernet.js:701, 764). Only matters for old saves.
- **S4 now. snkOpen over an open run doesn't shut the old one:** its onDone never fires. Callers are dev and editor
  paths. Fix: snkOpen calls snkQuiet first, then the shell's own check can go.
- **S5 later. A finished training's popup can catch THE DRUM's taps** (sneakernet.js:1985, 2784: no
  `SCREEN === 'loadout'` check). Fix: clear S in SNK.stop.
- **S6 now (checked). The stairs up skip floorClock** (sneakernet.js:1626): with TIMED on, a floor you climb into has
  no clock (SAFE MODE climbs). Rope and grapple up too. Goes with D3.
- **S7 later. Pinch zoom is blocked on the whole page** once SNEAKERNET has booted (sneakernet.js:2746).
- **S8 later, dev only.** Esc with the SKILL TREE form open closes the kit form instead.

### Screens and input
- **I1 now (checked). With the menu open on the WORKBENCH, typed letters go into the build slots behind it.** M and N
  type instead of toggling music and sound. Fix: `!st.pause` on input.js:367.
- **I2 now. The MOD SLOTS FULL swap screen runs onto the tray with RAM DOUBLER** (12 mods: 26 rows on a 23-row
  board). Fix: scrollArea, or two badge rows.
- **I3 now. The tray's mod tip line isn't clipped** (tray.js:105): LEVERAGE and MUTATE run past 36 columns. Fix:
  FX.ticker, like the gear line three rows down.
- **I4 now (checked). PH1SH pays you when you're in debt** (ads.js:167: min of credits and take, credits negative).
  Fix: `Math.max(0, ...)`.
- **I5 now. Esc doesn't close THE SHELL once its prompt lost focus,** and taps still reach the board while the shell
  holds the clock (input.js:194). Is tapping under the shell meant? If so, say so in the comment.
- **I6 later. Esc doesn't open the menu in the G0D fight;** the header button does. Fix: one menuOk() for both.
- **I7 later. Hand-made scroll arrows leave invisible buttons the keys can land on** (end screen, CODEX, HOW TO PLAY,
  dev). scrollArea fixed this; the copies didn't get the fix. Goes with D4.
- **I8 later. The sector event card takes all input during the map's climb,** before it draws.
- **I9 later.** A COIN FLIP box opened with C stays up after a tap picks a node (medium-low confidence).
- **I10 later.** Leaving the PIER wipes out a blank board (fishing.js:55: st.fish cleared too early).
- **I11 later, dev only.** With the dev menu open during the intro, keys still go to the intro (input.js:357).
- **I12 later.** `playScene` still drops an open CALL without its onClose (quests.js:403; ARCHITECTURE.md item).

### Data
- **A1 now (checked). H3AV3N's market never has FWALL:** QUEST_STOCK says `'fwall'`, the key is `'wall'`
  (heaven.js:48), dropped silently. b0y's shop line still sells it.
- **A2 now. 16 chips' text runs past the picker's 4 rows.** Every SHELL chip loses its "opens THE SHELL, +N charges"
  ending; GEARBOX loses its counts. 6 rows: GB1 SN5 GM1 GC4 GG1 FK2 SX1. 5 rows: 1UP WH0 MN1 CD2 CT1 ZZ3 FT3 DG3 SM0.
  Fix: shorten them, and add a check that wraps every chip's text at 32.
- **A3 now (checked). SIMON, MONTY and FOSSIL have no palette:** no corp colors on the map or with corp colors on.
- **A4 now (checked). FENCELINE's locked tiles say CNR, its old code;** the tray says FNC (glyphs.js:50). Fix: take
  the code from `MODS[k].short`.
- **A5 later.** RYDR, SIMON and FOSSIL have clocks but no pay bump (every other clock corp has one). Maybe meant.
- **A6 later.** OMNI's "it copies one of:" line cuts a corp code in half after 5 corps (corps.js:31).
- **A7 later.** NANO CELL's face is 2 wide (`'Nb'`).

### Tools and checks
- **T1 now (checked). The palette tab's Ctrl+S / Z / Y fire on most other tabs.** It only skips art, training, econ
  and fx (palette.js:462). On SOUND, Ctrl+S also saves palettes.js; Ctrl+Z quietly undoes palette edits. Fix:
  `NEON_ED.saveKey('mode-pal', ...)`.
- **T2 now. The SOUND tab quietly drops a CULT_SOUNDS event that isn't in EVENTS.** The CLI and the econ / fx tabs
  refuse; the sound tab saves. Add the same `lost` guard.
- **T3 now. The palette tab saves even when its writer would drop fields** (only a console.warn).
- **T4 now. `--accept` writes the golden from a broken run** (playtest.js:120: a missing Chrome part drops ~20 corps;
  check.js:150: load errors). Refuse to accept on errors.
- **T5 now. The flaky tests are the ones that wait for the map with a fixed sleep** (15 tests: pets, g0dx_quests,
  ...). test-history shows them failing in full runs and passing alone. Fix: a pageKit `toMap()` that settles and
  throws when stuck. Goes with D7.
- **T6 later.** playtest.js assumes 80 corps (81 now; the last part plays 21+).
- **T7 later.** The editor bridge takes messages from any page (no `e.source === parent` check). Low risk: the live
  game in a frame with `?editor=1` could be driven into a visitor's real save. Found by two reviewers.

## Copied code (to merge)

- **D1 (run end)** The ask panel three times (askContinue, askSkip, askOneUp); "back on the layer" three times in
  die(); integrity loss and the FAILSAFE catch in three places (only `hurt` keeps the training above 0).
- **D2 (bench/deck)** The shred-letters line four times; the gear filter twice; the deck screen's chip power text
  four times and its group header twice; the bench's DEL / ENTER twice; THE KILN copies keyboard.js's SPECIAL-row
  math (make kbKeys return the SPECIAL slots too); dead boss checks in the CHIP DEALER.
- **D3 (sneaks)** The sneak win block twice in snk_nodes.js; inside SNEAKERNET, moving to another floor about 11
  times (drifted: S6); the skill tree's node list in four places and its shape hard-coded in three more (snk_host,
  shell, snktree); "which tree unlocks this tool" four times; the palette built twice; its own shake (only the Node
  build uses it); two floor viewers (the DEV panel's and the editor's).
- **D4 (screens)** Word wrap four times (wrapText, lootWrap, two in SNEAKERNET); scroll areas still hand-made in the
  CODEX, HOW TO PLAY, dev menus and the deck (deckRows); centring and `[ < ] VALUE [ > ]` rows in menus.js; "restart
  the ticker when the text changes" four ways (one `FX.tickerFor(key, ...)`); two pulse-along-wires effects (the
  title's and FX.pulseTrains).
- **D5 (HELLO WORLD)** "9 of each letter" in four places (read it from KILN_RECIPES.NPU.counts); the G0D.exe gear
  spec three times (one npuGearGive that says where it went); LIMBO re-does chimNode and the PIER swap; the fight
  copies the bench's piece drawing and drawBox; kiln.js re-makes clamp and smoothstep.
- **D6 (data)** b0y's blue and G0D's red typed as literals in about 12 places (point at HACKERS.b0y.style and
  CHIPS.divine); chip numbers in text and in engine tables (DECK_START_CR, HZ1's 40cr, LT2): ECON changes leave the
  text wrong; anomaly numbers (RUSH 10s, LOADED x1.2) as literals in run.js; which track plays where in five tables
  (FISH_TRACKS, BENCH_MUSIC, INTRO_MUSIC belong in data/music.js).
- **D7 (tools)** Test setup copied across ~30 tests (start to map, quiet the queues, `ready` in three variants);
  five page drivers re-make pageKit; the editor's tab list in three places (help nav misses the SNEAKERNET tabs; the
  palette's list is T1); the palette tab's own save code; small helpers across tabs and mixed localStorage prefixes;
  the data writer list in four places; the stand-in script in both tool pages.

## Structure (break out, move, rename)

Big files that do several jobs. All global scripts, so each is cut-and-paste plus a line in index.html (watch for
name clashes). Do one at a time, with the suite between.
- **F1 engine/quests.js (987):** keep the step machinery; the cutscene player to `cutscene.js` (lines 399-918);
  HELLO WORLD's hello* to `hello.js`. NEW USER already lives in forty.js.
- **F2 heaven.js (1407):** THE DEEP M0LD to `heaven_mold.js`, CERBERUS to `cerberus.js`, the fake win and the ending
  to `heaven_end.js`. Its own section marks show the seams. Also move its corps (and had3s.js's MYCONET) into
  `corps/`, and QUEST_STOCK, BOY_SHOP, the tips, WALL_ART, G0DF_LINES / G0DF_GEAR into data files.
- **F3 deck_screen.js (1280):** the socketing show to `deck_fx.js`, the five popups to `deck_popups.js`, THE BYTE to
  `deck_byte.js`. LOST LOOT (in deck.js) is really the bench's.
- **F4 bench.js (1297):** model (recipes, letters, judge, build, shred, give, locker) vs view. BENCH_WORDS is quest
  content.
- **F5 g0dfight.js (1240):** the final stand and the fight's gear/loop could go out. Less urgent.
- **F6 sneakernet.js (one 3000-line closure):** split like drum.js and loadout.js already are: the training, the
  rules, the HUD, the box, input, the dev panel. Data (INFO, TERM_CMDS, the finds, the TUT copy) to sneakernet/data/.
  Sight and doors out of gen.js, so the generator needs no host.
- **F7 menus.js:** THE BOARD (openBoard alone ~200 lines) to its own file. Naming trap: engine/board.js is the node
  grid, not THE BOARD.
- **F8 small moves:** wrapText / scrollArea / listWindow from codex.js to textboard.js (12 files use them);
  availableNodes and wiresOpen from render.js to map.js, and the popup block to `popup.js`; the pause menu and
  abandonRun out of input.js; the swap screen from screens.js to panels.js; THE KILN's save rules (kilnPut, kilnSpend,
  kilnHave, kilnRec) from kiln_view.js to wall.js, as CLAUDE.md says; cfKnownTags out of cultfight.js (it says "no
  game state" but reads CORPS and G0D.exe); CHRONOS's tier rules out of corps.js into its corp file.
- **F9 input:** the WORKBENCH and the PIER are still special cases in the game's own input chain (4 places each),
  while the cult fight, THE KILN and SNEAKERNET are layers. The bench's "keyboard is hidden" check is written three
  different ways. Move them to layers next time they're touched. `st.mode ===` is up to 33 in scene.js and 28 in
  input.js; hand hover tints up from 25 to 34.
- **F10 "kiln" means four things:** the quest step (TH3 W4LL), the seed (TH3 K1LN), the node type, the mode and music.
  `helloAt('kiln')` opens TH3 W4LL while `kilnRun()` means TH3 K1LN. Rename the step 'wall' and the seed 'k1ln'.
- **F11 SNEAKERNET's standalone leftovers:** the kit form, its own canvas and listeners, localStorage copies of the
  tree / kit / record, `GAME.query` (dead: `?pal=` / `?ui=` do nothing), only kept alive by snk_check's Node build.
  Give that build a tiny stub host and delete them. Its CSS isn't all scoped to `#snk` (a global `[hidden]` rule, the
  dev ids) and dom.js's header still says it lives in dist/lab/. `window.__demo` ships and the editor uses it for real
  features: put those on SNK.dev. sneakernet.js takes ~80 generator names back that it never uses.
- **F12 tests named by version or date:** batch1446-1489, fixes1129(b), fixes1211, snk_fixes1202 / 1206, audit2,
  feats2, sudo2, gear4, g0dstep4. Rename by feature.

## Small things
- Dead code: deck_screen.js's under-snakes and tech ring (~70 lines behind `false` flags); data/palettes_v1.js
  (still stamped); `BENCH_KB`; the `'snd'` button id special-cased in four places; help.js `rowsOf` (a third
  lineRows); kiln_view.js's unreachable `k.pick` branch and an always-true `gunT` test; screen.js's `term` field;
  forgetmenot's def-level `maskMs`; the stale `.gitignore` entry for ascii-editor.
- npuSpend saves the whole game on every G0D.exe click (medium: performance, not measured).
- `run.oneUpSave` is a full copy of the run inside every 2s save.
- deckRunChips swaps the global DECK with no try/finally (still there).
- A failed format check in save.js:28 ignores the save, and the next persist overwrites it with no backup.
- SNEAKERNET's control scheme lives in localStorage, not the game's settings.
- snkOpen sets st.snk before SNK.start with no try: a throw leaves the game drawing nothing.
- Stale comments: wall.js:5 (placeholder fight), keyboard.js:4 ("Both"; three callers) and :96, data/cultfight.js:2
  (the lab page), tests wall.js / limbo.js ("dev-only seed"), cashOut's LOCKER line, data/events.js "27 characters"
  (it's 29), data_file_core.js's writer list, SNEAKERNET's `?seed=TRAINING`.
- Tools don't print usage with no arguments (web.md says they should); `--help` only works as the first argument.
  Either fix, or write it down as this project's exception.
- test.js shows "(--check: nothing written)" where the "unchanged" line would be useful.
- One-letter globals shadowed (`L`, `g`): harmless now, a trap later.

## Checked and fine
SNEAKERNET reads and writes no game globals directly; its effects come through GAME.FX and its input through the
router; snkQuiet is used by startRun and THE SHELL; a reload mid-sneak is handled by `run.pending`. Every chip has a
hook and every chipOn names a real chip. No global name clashes in the engine. Every corp has a file, a script tag,
a tell, art and a track; the tool pages list all 81. Names fit (15 characters max). Every sound, music and FX id
resolves. The editor's postMessage link is in step both ways. bump.js stamps every file. The harness fails loudly on
a missing report. Popup cards all draw through popupBox.

## What this means for ARCHITECTURE.md
- Fixed: popup cards copied per screen (all popupBox now); POPS's popup flicker causes 1-3; popups get keys;
  DECK_NO_DROP copied by hand (now a per-chip `noDrop` flag); "deck.js is 2,550 lines" (split into deck_shell /
  deck_screen / chips.js).
- Confirmed and worse: CORP_SAVE (R3: seven fields); one finishRun (E1: now with bugs); chipOn leaks (17 files, was
  12); `st.mode` and hover tints; scroll areas (one more copy); test setup copied; tests named by version.
- Confirmed, narrowed: CHECKPOINT (B3: locked mods, not quest gear).
- Still open as written: run kinds, startTraining (four trainings now), check.js loads the game twice, palettes_v1.js,
  playScene's CALL.

## Decided (Greg, 2026-12-11)
- **B3:** CHECKPOINT keeps taking everything, locked mods included. It's a once-a-run chip, so it's spent too.
- **B4:** the bench uses the real save in practice runs: letters from shredding and the locker are kept. Fine.
- **H5:** stage 1's "G0D.exe IS BOUND TO YOU" stays. It's flavor, as you grab the exe from the cult; HIRAM still has
  to be beaten.
- **I5:** a tap off THE SHELL closes it and goes no further (the NeoN+1 button too). Taps never reach the game while
  it's open.
- **A5:** not on purpose. RYDR, SIMON and FOSSIL get the clock pay bump like the others (Claude's numbers: RYDR x1.3,
  SIMON x1.3, FOSSIL x1.2, matched to the corps with like clocks).
- **T7:** leave it open (maybe a fun hacky thing later). It's safe enough: with `?editor=1` the game keeps its own
  save slot (core.js `STORE_KEY`, `beta_runner.editor.save`) and its scores go only to the test boards (leaders.js).
- **Tools' usage line:** fix them. Claude's suggestion: `--help` / `-h` works anywhere in the arguments, on every
  script. The check runners and data writers keep running with no arguments, since that's how they're used; that
  part is this project's exception to web.md (to go in CLAUDE.md's "Differences from web.md").

## A suggested order
1. **Resume and run end** (R1-R5, E1, H8): the finishRun / teardown step, the pending kinds for the HELLO WORLD
   screens, the CORP_SAVE fields plus a check. One batch; it fixes the most.
2. **HELLO WORLD before your play pass** (H1-H4, and the tests it lacks). Small.
3. **Quick fixes, a batch** (B1, B2, B5, B7, S1, S2, S4, S6, I1-I5, A1-A4, T1-T4). Each is a few lines.
4. **Your calls:** B3 CHECKPOINT, B4 practice bench, H5 stage 1's line, I5 tapping under THE SHELL, A5 clock pay,
   T7 the editor bridge, the tools' usage rule.
5. **Structure, one file at a time:** F8 small moves and the D merges first, then F1 quests.js, F2 heaven.js, F6
   sneakernet.js, F3, F4. T5 (the flaky waits) any time; it makes every later step cheaper.
- **Small things:** done: the dead code, deckRunChips' try/finally, the unreadable save kept (STORE_KEY + '.bad',
  saveLost, the save_lost stat), snkOpen's start in a try (tests/snk_start_fail.js), the stale comments, test.js's
  round-trip lines. Tools' usage: written down as this project's rule in CLAUDE.md. Left: the one-letter globals
  (harmless).
  - Dropped: npuSpend's save per click and the 1UP copy in every run save, because a heavy save is 20-40KB and writes
    in about a tenth of a millisecond; batching npuSpend's would let a reload give a spent click back.
  - Dropped: moving SNEAKERNET's control scheme into the save, because only the dev panel changes it (players all get
    STICK 12): it's a dev preference. Player control options might be nice later; not now.
- **F5:** done (2026-12-11): the final stand to engine/g0dstand.js, the gear and the loop, board, taps, bar and
  overlay to engine/g0dfight_loop.js. g0dfight.js keeps G0DF, start and stop, b0y, the maze and the fight (822 lines).
- **F7:** done (2026-12-11): THE BOARD to engine/the_board.js (not board.js: that's the node grid). menus.js keeps
  Settings, REPLAYS, resuming a run and the pause menu (256 lines).
- **F9:** done (2026-12-11): the PIER and the WORKBENCH keyboard are input layers (fishing.js PIER_INPUT,
  bench_view.js BENCH_INPUT; input.js puts them in, since they load first). The keyboard's "is it out" check is one,
  bench_view.js benchKbOn (drawing and taps). tests/input_layers. The st.mode counts and hover tints are left as they are.
- **F10:** done (2026-12-11): HELLO WORLD's TH3 W4LL step is 'wall' and the TH3 K1LN seed is 'k1ln'. 'kiln' is
  THE KILN itself now: its node type, mode, music and the editor's jump. save.js moves old saves over (saveFixHello,
  savedRun); tests/npu checks both. 'kilncall' (TWENTY-SEVEN, b0y's plan for the letters) keeps its name.
- **The later items B6, S3, S8, I7-I9, I11, I12, T6:** done (2026-12-11; CHANGELOG v16.99 has each). New checks:
  tests/kludge_bench, coin_tap, more_rows, snk_oldtree; overlays (I8, I12) and snk_kit (S8) got more.
  - I8 decided (Claude): the waiting card lets the map have its input until it can draw. A node tapped mid-climb
    goes ahead; the card then comes up the next time you're on a settled map.
  - I12 decided (Claude): the cut-off CALL goes back to the front of the queue and comes up after the scene (not
    closed with its onClose run, which could start what the call was holding back).
- **Group 2's missing tests:** done (2026-12-11). tests/hello_seeds: THE BOARD's HELLO WORLD seed buttons, each
  starting its seed's own map. tests/cultfight_run: the cult fight won through play in a real run with the story on
  (a bot through all three stages, ENTER through the cards), and abandoned on CONNECTION TERMINATED (H8: nothing
  left on the title).
- **The flake watch:** closed (2026-12-11). Seven full runs since T5, no flakes (the check.js fails in the history
  were golden changes made on purpose). The playtest's HEADLINE difference hasn't come back; if it does, it goes in
  playtest.js TIMING.
- **This review is wrapped up.** Left open on purpose: T7 (Greg's call), the one-letter globals (harmless).
