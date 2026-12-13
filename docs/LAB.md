# Lab pages

A lab page is a live page for trying a thing before it goes into the game: a new screen, a fight, a control. It lives
in `dist/lab/<name>.html`, gets uploaded with `dist/`, and isn't linked from the game. Today there's
`stick_mockups.html` and `hexes.html` (docs/HEXES.md). This doc is how to make one. Change it as we learn; the rules here are for every lab page, and a
page's own design stays in its topic doc.

A static picture of a screen is a mockup, not a lab page: those go in `docs/mockups/` and aren't uploaded.

## Two kinds

- **A small trial** (the stick's looks, the cult fight's stage 0): one HTML file with its own canvas. It loads only
  `../data/palettes.js` and fakes the rest. It is not the game.
- **A big add-on on the real core**: loads the game's core files and a small lab host, so the menu, sounds, keys and
  save are the real ones. Not possible yet: it waits for the core / game split (BACKLOG "A lab page on the real core";
  why: docs/notes/2026-11-28-big-addon-lessons.md). Till then, a big add-on is a small trial, or starts in the game
  behind the dev menu.

## The page

- `<head>`: charset, viewport (`viewport-fit=cover`), title, `<meta name="robots" content="noindex">`, and the
  game's font: `<link rel="stylesheet" href="../fonts/jetbrains-mono.css">` (the full JetBrains Mono, hosted by us).
- A comment at the top of the `<style>` or the script says what it tries, who asked and when, the mockup it starts
  from, what it loads, and "Not the game."
- One script, `(() => { 'use strict'; ... })();`. Classic `<script src>` only, so it runs from file://.
- Script links carry `?v=` with the current version. `node tools/bump.js` updates the lab pages' `?v=` too.
- A palette picker from `NEON_PALETTES` (skip `hidden` ones), the pick kept at `neon.<name>.pal` in localStorage.
  Wrap every localStorage call in `try { } catch (e) { /* private mode */ }`.
- It works on a phone: pointer events, `touch-action: none` on the canvas, and taps big enough for a thumb.

## Drawing it the game's way

The frame is drawn on a canvas the way the game draws, so what you see is what the game will show:
- A grid of cells, the game's size (36 wide on a phone; count rows as docs/LAYOUT.md does).
- Each character drawn with `fillText`, centered in its own cell (engine/render.js, the cell loop; engine/screen.js
  `pxX` / `pxY`). Not HTML text: a character the font lacks comes from a fallback font, which shifts it (docs/LAYOUT.md,
  "Characters the font doesn't have").
- Painted cells with `fillRect`. Big letters like engine/bench.js `drawPiece` (a piece a cell, clipped).
- What moves can break the grid: draw it at a fraction of a cell, with easing (Greg, 2026-12-07, the cult fight's
  words). What stands still stays on the grid.
- No stroked shapes (circles, outlines) for effects: they aren't ASCII. A burst is ASCII sparks (`* + · ' , ``),
  a flying letter is a chip (its colors, no outline). Keep them for a specific effect that calls for them (Greg,
  2026-12-09).
- Glows are the small soft pulsing one under a lit letter (round 2 SKY's), not cell blocks, and only on key parts
  (docs/LAYOUT.md "Color", glows).
- Effects: the game's library (engine/fx.js, engine/effects.js) leans on the game's globals, so a small trial copies
  the few it needs (with a "copy of" comment) and keeps them minimal. Loading the real ones waits for the lab on the
  real core.
- Scale the canvas by `devicePixelRatio`.
- Colors by the palette's role names (`bg`, `dim`, `mid`, `text`, `bright`, `accent`...), never hex in the drawing, so
  the code ports and every palette works.
- Code copied from the game gets a comment naming where it came from ("Copy of engine/bench_view.js drawPiece"), so a change
  to one can find the other.

## Knobs

- The knobs sit outside the frame. They can be plain HTML. NeoN+1 at the frame's top left shows and hides them
  (Greg, 2026-12-07; in the game it opens the menu). On a wide screen they sit beside the frame, shown at first. On a
  phone they slide over the frame, hidden at first, with a `[ back to the fight ]`, and the page waits while they're
  up. (Under the frame didn't work: the canvas fills the screen and takes the touches, so you can't scroll to them.)
  Say so in a line at the top of the knobs.
- A knob for every number still being tuned (speeds, sizes, counts), toggles for rules still undecided, a seed if
  anything is random, and a `[ restart ]`.
- The knobs are kept in localStorage (`neon.<name>.knobs`), with a `[ reset knobs ]`.
- A line that shows the current knobs as text, to copy into the topic doc once Greg picks them.

- Popups (a password solved, the end, a fizzle): plain dev panels over the frame, in the knobs' look, not a copy of
  the game's NEON box (Claude's call, 2026-12-07; Greg's first thought). The game's popups are being redone, and a
  plain panel has no cells to fit, so the lab spends its time on the fight, not the box. Draw in the frame only what
  is the game's own screen.
- A page can hold more than one stage of a thing (the cult fight: stage 0 and stage 1), each its own `makeSim` and
  draw, sharing the frame, the keys and the knobs: a heading for each stage's knobs, and only the knobs for the stage
you're on show, with the ones for every stage (Greg, 2026-12-07).

## Built to move into the game

- Keep the rules apart from the drawing: a `makeSim(opts)` with no DOM and no canvas, stepped by time and fed keys and
  taps. That part moves into the engine nearly as it is, and a Node check can run it.
- Use the game's names for the game's things.
- Keep a **"For the merge"** list in the page's topic doc from day one: each time the page fakes something the game
  has (a key, the keyboard's layout, a sound, a popup, the save, the menu, a callout), add a line. Most of SNEAKERNET's
  merge surprises would have been on such a list.
- The sim says what happened through one hook, `S.on(kind, arg)`: a key, a lock, a miss, a hit, the end. In the game,
  one switch turns those into sounds, shakes and story beats (engine/cultfight_view.js `cfOn`). The cult fight's
  sounds went in fast this way. Keep the list of kinds in the topic doc.
- Name the knobs the way the data file will (the cult fight's knobs became data/cultfight.js `CULT` as they were).
  Saved knobs in the browser win over new defaults: after you change a default, tell Greg to press `[ reset knobs ]`.

## What the cult fight's merge taught (2026-12-09)

- **A thing the game already has merges into the game's one,** with options, not a second copy. The fight's keyboard
  became options on engine/keyboard.js `kbDraw` (3 rows, no counts, loose keys). Note on the merge list which options
  the game's one will need.
- **Popups find their home at the merge.** The merge list guessed NEON popups; the story beats became the game's
  callouts (engine/callouts.js). Decide it then, not on the page.
- **Effects the page makes up:** put each on the merge list as "library or stays". The fight's light-up, letter wave,
  break-up, ring and zip, sparks and tumble came over as its own code (docs/FX_AUDIO.md lists them to pull out).
  Copies of game helpers (a hash, easing) go back to the originals at the merge.
- **Sound and music go on the merge list too:** which events get a sound, and what music plays (its own track, a
  mood the music can read). The fight went in on borrowed sounds and the map's track.
- **Story popups need an off switch** for checks and bots (`CULT.story = false`).
- **A fixed palette:** if the game will pin the page's colors, say so early (the fight kept BASIC, `CULT.pal`, not
  the player's). Give every color the page made up (stage 2's pink) a name in the data file.
- **Move it in slices:** a thin one first (7a: stages 0 and 1), then the rest (7b), each a version with its checks.
- **Check it on a phone before the merge.** The fight's page never was, and its keys' size is still open.
- **The knobs stay behind.** In the game, the numbers sit in the data file (data/cultfight.js `CULT`). Dropped: an
  editor tab for them, because Greg barely used the knobs once the picks were made (Greg, 2026-12-09).
- **Effects don't use the fight's random.** Stage 2's sparks and puffs roll on the sim's seeded random, so changing
  how many sparks a hit throws changes the words and attacks that follow. The sim says where a hit landed
  (`S.on`); the screen draws the sparks with its own hash.

## Its docs

- The work is a BACKLOG item; the design and Greg's picks go in the topic doc ("**Decided (Greg, date):** ...").
- Add the page to the readme's tree (the `lab/` line).
- When it's in the game, retire the page: move it to `_trash/`, and remind Greg to delete it from the live site on the
  next upload.
