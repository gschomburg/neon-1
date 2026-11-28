# What the SNEAKERNET merge taught (2026-11-28)

SNEAKERNET was built as a demo page on its own (dist/lab/sneakernet.html), then merged into NEON in seven steps
(docs/SNEAKERNET.md "The merge plan"). Building it alone worked well: it went deep fast, with nothing in NEON to break.
What cost time was the merge. This note says why, and what to change before the next big add-on. Ideas, not
decisions yet.

## What went well (keep)
- **One global and a host.** `SNK` did nothing till `SNK.boot(host)`, and everything it needed from the game came
  through the host. That seam is why the merge never broke NEON.
- **Pure parts split out.** The floor generator (`gen.js`) and the look (`look.js`) take a seed and give a floor, with
  no run state. That let the editor's FLOORS tab and the Node checks use them with no game running.
- **Its own data folder,** in the game's shapes (feats), so the data ported as lines.

## What bit us: the demo built its own copy of every engine service
Each one worked in the demo, and each had to be found and swapped at the merge, often only after someone asked:
- Its own canvas and painter, then painting into the game's frame (so the game's overlays land on top).
- Its own HTML popups, then redrawn as NEON boxes and DIALUP's callouts.
- Its own save in localStorage (`neon.sneakernet.*`), then `save.snk` through `host.store`. The help's "seen" was
  still in the browser till the last pass.
- Its own palette picker, then following the player's palette (`palKey`).
- Its own feats record, then the game's FEATS through `tally`.
- Its own Esc and pause, then the game's menu (`host.menu`, `snkPauseLines`).
- Demo keys (P, T) that still worked in real runs.
- No sound or stats hooks: the sounds read a snapshot of the run each draw and play what changed (`snkSnap`), because
  the code had no events to listen to.
- THE SHELL, reduced effects, M and N, another tab having the game: each found missing one at a time.
- The run's lifecycle: a NEON run started or ended under it (`snkQuiet`), the game closed mid-sneak
  (`run.pending`).

**The lesson:** a prototype that fakes the engine's services makes a merge that replaces each fake. Building the
prototype on the real services, even rough, would have made most of those steps free.

## Change 1: an input router (the biggest one)
**Done (2026-11-28)** for SNEAKERNET: engine/input.js `inputLayer` / `inputRoute`, the game's chain as the bottom layer
(`gameDown`, `gameKey`...). The pier, the bench, G0D's fight and the rest are still lines in that chain.

Today the taps and keys are one long chain in engine/input.js: one handler each, with a line for every mode (the
intro, overlays, fish, the bench, coin flip, the training's popups, hints, G0D's fight...). SNEAKERNET has its own
listeners, so it works by listener order: the game's run first and call `stopImmediatePropagation` /
`stopPropagation` when they keep something (keydown on document vs its listener on window). That works, but it's
fragile: each new screen adds another "if st.x" line, and getting the order wrong leaks keys.

The idea: a stack of layers, each `{ on(), key(k, e), down(e), move(e), up(e), wheel(e) }`, walked top down; the first
that takes an event keeps it. Top to bottom: another tab has the game, THE SHELL, the menu, the overlays (OVERLAYS in
engine/scene.js is already this, for overlays), the active mode (a run, SNEAKERNET, the pier, the bench), and global keys
(M, N) last. A new mode adds a layer instead of lines in input.js and listeners of its own.

It doesn't have to be one big rewrite: the router can wrap today's chain as one layer, SNEAKERNET moves onto it first
(its listeners go away), then the pier, the bench and G0D's fight as they're touched.

## Change 2: a mode contract
The host grew to about 25 fields one need at a time. Write it down as what any big mode gives and gets:
- **It gives:** `start(opts)`, `stop(reason)`, `paint(g)`, its input layer, `pauseLines()` (its rows in the game's
  menu), `result()`, `mood()` (for the music), a shell group, its feats.
- **It gets:** the frame (canvas, grid, font, palette), `store` (its slice of the save), `rep`, `sound` / `synth`,
  `emit(event, data)`, `callout`, the NEON box, `menu`, `reduced`, `blocked`, `done(result)`.
- **One slot for an open mode** (`st.sub`, say) instead of `st.snk` checks around the engine: starting or ending a run,
  the resume after a closed game, and THE SHELL all deal with "a mode is open" once, for any mode.
- **Events, not snapshots:** `emit('seen')`, `emit('payload')`... and the engine sends them to sounds, stats and feats.
  SNEAKERNET's snapshot way stays (it works); the next mode starts with events.

## Change 3: a core / game split
The engine's files are already mostly separate from the game. A count of game ties (`st.run`, `st.mode`) per file:
- **Clean already:** core.js, textboard.js, fx.js, sound.js, music.js, callouts.js (0 to 1 each).
- **Tangled:** input.js (13 / 20), scene.js (2 / 24), render.js, save.js, boot.js, shell.js (28 / 8), stats.js.

So the split is mostly sorting `index.html`'s load order into core (layout, font, palettes, textboard, fx, sound,
music, callouts, the NEON box, the router, the menu frame, a save slice, the shell frame) and game (everything about
runs, corps, the map, THE DECK). The tangled files split into a core half and a game half: the shell's frame vs its
command groups (already groups), the menu's frame vs its lines, the save's store vs the game's fields.

The NEON box SNEAKERNET just got (its popups, drawn in the frame) belongs in core so the next mode doesn't redraw it.

## Change 4: a lab page on the real core
For SNEAKERNET alone again, or the next prototype: `dist/lab/<mode>.html` loads the core files, the mode's files, and a
small lab host (its own save key, a menu with only the settings, no run). The mode then plays with the real menu,
sounds, palette, callouts and shell from day one, and the merge is moving it from the lab host to the game's host.

What SNEAKERNET would need today: the core files loadable without the game ones (change 3), and a lab host. Its
DEV panel and its Node build (snk_check.js) already handle no game. Without change 3 first, a lab page has to load the
whole game and hide it, which works as a stopgap (`?snk=SEED` is close to that already).

## Suggested order
1. The input router, with SNEAKERNET as its first user (it fixes the fragile part now).
2. The mode contract and `st.sub`, written down and SNEAKERNET's host moved onto it.
3. The core / game split of index.html, and the NEON box into core.
4. The lab page, when the next big add-on starts.

## For the process
- Start the prototype on the lab page (change 4), not a page of its own, once there's a core to load.
- Keep a short "for the merge" list in its doc from day one: every time the prototype does something the game also does
  (a save, a key, a popup, a sound), note it there. Most of this merge's surprises would have been on it.
- Merge early and often: a thin version in the game early, so the game's menu, keys and save are in play while it
  grows.
