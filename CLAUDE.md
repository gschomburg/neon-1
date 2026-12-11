@~/.claude/greg_globals/web.md

# NeoN+1

A browser game, plus its tools. readme.md is the overview. docs/SPEC.md is a short summary that points to the
topic docs, where the facts live. docs/BACKLOG.md is the one list of open work. docs/CHANGELOG.md is what shipped,
version by version. docs/REVIEW.md is what Greg still has to look at. docs/meat_notes.md is Greg's raw notes.

## Keeping the docs true (Greg, 2026-12-04)
- Each kind of fact has one home. Open or done: only BACKLOG. How a thing works and Greg's decisions: its topic doc
  (no open/built status there). What shipped: CHANGELOG (an entry a version, newest first).
- When you build something, take it off BACKLOG in the same commit (or cut it to what's left), and add the
  CHANGELOG entry. Don't leave `[x]` lines in BACKLOG.
- Before you call anything open or built (a "what's left" list, a cleanup), check the code. The docs follow the code.
- A meat note goes to BACKLOG (the work) and, if it carries design or a decision, its topic doc. Nowhere else.

## Differences from web.md (keep these)
- `dist/` is the hand-edited source and the deployed folder (there is no build). Don't rename it to `public/`.
- Versions are `vMAJOR.MINOR` (minor zero-padded, +.01 per handoff; major only when the user says). Use `node tools/bump.js minor|major|vNN.NN`. It also updates the `NEON_FILES` stamps, the `?v=` busters, `version.json` and the corp lists in the tool HTML files. A new major needs a new save slot (`STORE_KEY`).
- Release commits read "Version v15.01: summary" (or "Version v15.01-v15.04: summary" for a batch), with a bulleted body.
- Every script in `tools/` prints its usage line for `--help` or `-h`, anywhere in its arguments. The check runners and the data writers still run with no arguments (that's how test.js uses them); the rest print usage then (Greg, 2026-12-11).
- Never reindent files here. ASCII art lives in string and template literals, where leading spaces are part of the art, and `tools/data/*_file.js` writes the data files with spaces in a fixed format.

## Checks
- Run `node tools/test.js` (or `--quick`) before committing engine or data changes. It fails on any difference from
  `tools/checks/golden.json` / `tools/checks/golden-play.json`. When a change is on purpose, re-accept with
  `node tools/checks/check.js --accept` / `node tools/checks/playtest.js --accept` and say so in the commit.
  It lists what failed again at the end. Each run is saved in `tools/checks/out/`: `test-last.txt` (the whole last
  run) and `test-history.txt` (a line a run: when, what, how long, the fails). Read those instead of running it again.
- New behavior worth keeping gets a check in `tools/checks/tests/` (a page script; see tools/checks/harness.js `pageKit`).
- A test page's helpers live inside its function: the game's globals (`st`, `save`...) can't be redeclared.
- To get to the map in a test, `await goMap()` (pageKit): it waits till the map has settled. Never `B.toMap()` and a
  fixed sleep: those were the flaky tests (code review T5). A run on the map from a seed: `await startMap('SEED')`;
  no calls or feat cards waiting: `quiet()`; a layer ready to play: `await waitLayer()`. Those are pageKit's, so a
  test can't declare the names again. The other page drivers (playtest.js, snk_check.js...) start from `H.pageBase`.
- Run state, so a reload and a run's end stay right (code review, 2026-12-11):
  - A new key on `st.corp` goes in engine/save.js `CORP_SAVE` (a reload keeps it) or `CORP_FRESH` (startCorp makes it
    again). `tools/checks/corp_save_check.js` fails on one in neither.
  - A screen in a run that isn't a corp's layer, with no way back in from the map, sets a `run.pending` kind that
    engine/menus.js `resumeRun` reopens (THE KILN, ASHLAR, the G0D fight...). toMap clears it.
  - A screen's state on `st` that a run can leave up gets cleared in engine/runend.js `runTeardown` (showTitle and
    endRun call it). A run that ends with no end screen goes through `dropRun` (its quest and history bookkeeping).
  - A chip's long text fits the picker: 4 rows at 32, with the words the game adds (tests/chiptext.js).
- `tools/` layout: `bump.js`, `test.js` and the HTML tools at the top; `checks/` (the checks, goldens, tests, `out/` for
  saved fingerprints), `data/` (data file readers and writers, generators), `editor/` (the editor's code). Old
  snapshots and other removed files go to `_trash/` (gitignored).

## Parts
- Game: `dist/` (classic global scripts, load order set in `dist/index.html`). The deck's chips are one line each in `dist/data/chips.js` (a new chip: one line there, plus its hook in engine/deck.js). Runs from file://. Input: every tap and key goes through the router in engine/input.js (`inputLayer({ name, z, on, down, move, up, cancel, wheel, key })`, top first; a handler takes the event unless it returns `'pass'`; the game's own chain, `gameDown` / `gameKey`..., is the bottom layer). A new mode or screen that takes input of its own gets a layer, not listeners of its own. Multiplayer uses the Firebase Realtime DB (`database.rules.json` is pasted into the console by hand).
- Lab: `dist/lab/` holds pages that aren't the game (`stick_mockups.html`). **Read docs/LAB.md before making or changing one** (how they're built, drawn and kept ready for the merge; add to it as we learn). The SNEAKERNET demo page that lived here is retired (the merge, step 6): SNEAKERNET is tried in the game (the dev menu's `[sneakernet] [training] [the BBS]`, `?snk=SEED`), and `tools/checks/snk_check.js` (run by test.js) runs its own checks there.
- The cult fight (HELLO WORLD, at ASHLAR's node): rules `engine/cultfight.js` (sims, no drawing, no game state; they
  report through `S.on`), screen `engine/cultfight_view.js` (st.mode 'cultf', paints its own frame like SNEAKERNET:
  render.js `cfPaint`; its own fixed palette `CULT.pal`, so draw with `cfPal()`, not `C`), numbers and words
  `data/cultfight.js` (`CULT`: the numbers to tune; `CULT_STORY`: the story beats). Its keyboard is engine/keyboard.js's,
  shared with the workbench and THE KILN: change every caller together (stage 2's loose keys are kbDraw's `loose` option, and it
  reads where the keys are with `kbKeys`). The story beats are the game's callouts (engine/callouts.js), held in
  `st.cf.co` / `st.cf.aside`; a card holds the fight. Tests and bots set `CULT.story = false`. Its effects are the library's (engine/fx.js: LIGHT-UP, WAVE, RING AND ZIP, SPARKS...): a new one goes there, random ones on the place's own `rnd`. Its sounds are a table, `data/sounds.js` CULT_SOUNDS (an event a line; the neon editor's SOUND tab swaps them): a new event gets a line there and in tools/data/sound_file.js EVENTS. A new sound in engine/sound.js gets a line in sound_file.js BOOK (tests/sounds checks). The lab page is retired.
- THE KILN (HELLO WORLD's, at TH3 W4LL and TH3 K1LN; docs/KILN.md): rules `engine/kiln.js` (THE WHEEL: no drawing, no
  game state), screen `engine/kiln_view.js` (st.mode 'kiln'; it draws in the game's cells through engine/scene.js
  `buildKiln`, and its keyboard and flights in pixels after them: render.js `kilnPaint`), numbers and recipes
  `data/kiln.js`. The node, the save's fill and the craft stay in engine/wall.js. Its effects are the library's (LASER,
  SOFT GLOW, MELT, SPARKS, `FX.lineCells`). Its keyboard is engine/keyboard.js's (a `hint` function rings the SPECIAL
  keys it can take).
- SNEAKERNET (the heist mode: docs/SNEAKERNET.md, "The merge plan" for its code; its floors: docs/SNEAKERNET_FLOORS.md; code comments citing a batch or an old section mean docs/archive/SNEAKERNET_2026-12-05.md): `dist/sneakernet/`, kept apart from the game's code on purpose. One global, `SNK`; nothing runs till `SNK.boot(host)`, then `SNK.start({ seed })` / `SNK.stop()`. In the game it paints into the game's own frame (`render.js` calls `snkPaint` where a screen draws; `scene.js` draws no screen while `st.snk`), so the game's overlays, cutscenes and banners land on top of it; its taps come from the game's canvas and wait while an overlay or the menu is up. Its HTML is only its dev side now (the DEV panel, the floor viewer, the dev forms: `dom.js`); its popups are drawn in the frame (DIALUP's training lines: the game's callouts in his colors, lent by the host; the rest: a NEON box). Its NeoN+1 and Esc open the game's menu (`host.menu`; the menu's SNEAKERNET lines are `snkPauseLines`, with LEAVE). Its taps and keys come through the game's input router (engine/input.js `inputLayer`: a stack of layers, top first; it's the `sneakernet` layer, via `host.input`, under THE SHELL and "another tab has the game", and off while the game's menu or an overlay is up), so a test that leaves a feat card up has to put it away before SNEAKERNET gets keys. It always has a host: snk_check's Node build boots it with a stub one (no canvas, listeners or save of its own). The editor drives it through `SNK.dev`; `window.__demo` is the checks' only. Its effects come from the game's library (`GAME.FX.*`: SCRAMBLE, SWEEP, BOOM, BREATHE, DECRYPT, the ticker; its DENY shake is `host.shake`): a new effect goes in engine/fx.js and data/fx.js, not in it. Its sounds are `sneakernet/sound.js`, on the game's voices (`host.synth`), played from a snapshot of the run each draw (`snkSnap`): a new thing worth a sound is a field there and a line in `watch`. THE SHELL's sneakernet commands use `SNK.dev`; anything that starts or ends a NEON run under it calls `snkQuiet()` first. It sits in a `<div id="snk">`, every rule scoped to `#snk`. The game's side is `engine/snk_host.js` (the host, `snkOpen`, `?snk=SEED` opens the game straight into it); the dev menu's `[ sneakernet ]` opens it too. Don't put its augments, tools or kits into `data/mods.js` / `data/chips.js`, or reach into game globals from it: what it needs from the game comes through the host. Its floor generator is `sneakernet/gen.js` (`SNK.makeGen(host)`: a seed in, a floor out, no game state; sneakernet.js takes its names back at the top of its boot); keep it free of the run (only `host.state` may look at it). How floors look (the glyphs, the tiles' colors, `drawFloorCard`) is `sneakernet/look.js` (`SNK.makeLook(GEN)`), the same way. The neon editor's SNEAKERNET FLOORS tab (`tools/editor/sneakernet.js`) uses those two with no game running, and its SNEAKERNET TREE tab (`tools/editor/snktree.js`) reads the trees straight from `sneakernet/data/`; `tools/checks/editor_check.js` (run by test.js) opens it headless. Parts split out of sneakernet.js are `SNK.makeX(K)` files (`training.js`, `viewer.js`, `tour.js`, `rules.js`, `security.js`, `tree.js`, `gear.js`, `stations.js`, `draw.js`, `input.js`, `box.js`, `dev.js`), on one shared `K` (sneakernet/parts.js: main's names, get/set pairs for its lets, other parts' functions through `K.late`). rules.js owns the run `S`; a part that needs it keeps its own copy, set by its `setRun`: newRun's `K.tellRun(S)` tells them all (main too), and anything new that assigns `S` calls it too. Its screens (THE DRUM from THE DECK's SNEAKERNET jack, THE LOADOUT at a run's start: `sneakernet/drum.js`, `loadout.js`) draw in its own skill-tree palette (`SNK.TREE_PAL`), not the player's. Every file in it starts `var SNK = window.SNK = window.SNK || {};` (a `const` would clash across files; `var` also works with the checks' window).
- `tools/neon_editor.html`: edits the game's data files in place (follows web.md's saving pattern). Its code is `tools/editor/` (one file per tab; `common.js` holds the shared helpers, `NEON_ED`). Shared file readers and writers are `tools/data/*_file.js`, on `tools/data/data_file_core.js`; `node tools/data/x_file.js` must print "unchanged". The editor talks to the game through `dist/engine/editor.js` (postMessage): change both ends together.
- asXii (the ASCII art editor) has its own repo now (`D:/GS/projects/asxii/asxii`), live at gregschomburg.com/asxii/. The editor's "edit in asXii" opens the live one (`tools/editor/art.js` ASXII_URL). Neon's art saved from asXii goes in `asxii_art/` (committed): the cutscenes there are what `node tools/data/scene_art.js` turns into `dist/data/scene_art.js` (the game only reads that file, never a save).
- greglytics (the events/leaderboard service) has its own repo now (`D:/GS/projects/greglytics/greglytics`, github.com/gschomburg/greglytics). `dist/engine/greglytics.js` is a copy of its `client/greglytics.js`: change the original, then copy it in (keep the game's three header lines and stamp).
- Deploy: the user uploads `dist/` to gregschomburg.com/neon/.

## Screen space
- **The full guide is docs/LAYOUT.md:** the grid and its rows, ways out, layers, the popups, UI parts, colors, art
  budgets, text limits, and a checklist for a new screen. Read it before a new screen, popup or mockup; keep it current.
- On a phone the board is 23 rows. A panel that runs over spills onto the mod tray: `buildTextBoard` doesn't squeeze. Count rows when you add lines to a screen.
- **Item names: JACK IN THE BOX (15 characters) is the longest that fits** on the rewards screen and the market, right up
  against its rarity. Keep new mod and gear names at or under it (Greg, 2026-11-21).
- Tricks when a screen is tight:
  - Fold away art once it's had its moment (the boss rewards logo: `LOGO_OUT` in engine/screens.js).
  - One scrolling line instead of stacked, wrapped text: `FX.ticker` (engine/fx.js: a beat on the start, then it scrolls). The UPLINK's rows and the tray's gear tips use it.
  - Lines that take turns on one row: `FX.swapLines` (the map's node card when a boss has too many lines: mapview.js `swap` lines).
- **Decided (Greg, 2026-11-05):** stacked text reads best where it fits (the rewards screen keeps it). The ticker is for when space is tight.
- The end screen's map flexes: it scrolls and gets whatever rows are left (engine/screens.js overLines). The rows above and below it are counted with `lineRows` (engine/textboard.js), the same rule that draws them; count any new line there too. **Decided (Greg, 2026-11-08):** no tickers there, and the initials keep their `[^]` / `[v]` arrows.
