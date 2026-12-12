# NeoN+1: what it is, and where the facts live

This page is short on purpose. It says what the game is, then points to the doc for each part. The facts live in
those docs (and in the code); this page doesn't repeat them. The old long SPEC (the v01 spec, the prototype notes
and the decision log) is frozen in [archive/SPEC_2026-12-04.md](archive/SPEC_2026-12-04.md).

## The game

A minimalist cyberpunk push-your-luck game, all ASCII, mobile first, plain HTML/JS with no build step. You hack a
corp's network one layer at a time. Each layer is a grid of nodes: one is real, the rest are ICE. Every corp hides
its real node its own way (its "tell"); learning the tells is how you get deeper. A run climbs an overworld map of
corps, markets, caches and safehouses, sector after sector, till you cash out or get traced. Between runs: REP and
THE BOARD, the codex, THE DECK, THE WORKBENCH, quests that lead to H3AV3N and G0D, and SNEAKERNET, a turn-based heist
mode. The readme has the longer tour.

**Canon:**
- The game is set in **2018** (the user, 2026-10-25). Ads and lore fit it (the NeoN+2 ad says "coming in 2020").
- **Beta Runner** is the working title in the code; the game is NeoN+1 ([NAMES.md](NAMES.md) has the name ideas).

## Where the facts live

**The working lists**
- [BACKLOG.md](BACKLOG.md): **the one list of open work.** If it isn't here, it's built or dropped.
- [REVIEW.md](REVIEW.md): built things waiting for Greg to look at.
- [CHANGELOG.md](CHANGELOG.md): what shipped, version by version (history, not how things work now).
- [meat_notes.md](meat_notes.md): Greg's raw notes, for Claude to sort.

**The game, by part**
- [CORPS.md](CORPS.md): the corps and their tells (ideas and built ones). [CORP_HOOKS.md](CORP_HOOKS.md): every key a
  corp definition can have. [CONTENT.md](CONTENT.md): the v08 content reference (old).
- [EXOTICS.md](EXOTICS.md): the EXOTIC mods (ICE EATER, ZOMBIE, BLOOD MONEY, LEVERAGE...).
- [DECK.md](DECK.md): THE DECK, its chips, SUDO, the BYTE's codes. [SHELL.md](SHELL.md): THE SHELL, the console.
- [ECONOMY.md](ECONOMY.md): credits in and out. [PROGRESSION.md](PROGRESSION.md): feats, REP, the crew.
- [QUESTS.md](QUESTS.md): how quests work, and a link to each quest: [quests/system_failure.md](quests/system_failure.md)
  (POPS, d0g, G0D), [quests/hello_world.md](quests/hello_world.md) (b0y, the cult, G0D.exe). [QUEST_DIALOG.md](QUEST_DIALOG.md):
  every quest's lines (generated from `dist/data/quests.js`). [CREW_QUESTS.md](CREW_QUESTS.md): crew quest ideas.
- [KILN.md](KILN.md): THE KILN, the crafting place outside the WORKBENCH (its screen, mockups, later recipes).
- [ENDGAME.md](ENDGAME.md): after G0D. [G0D_VOICE.md](G0D_VOICE.md): G0D's three voices.
  [G0D_QUEST_COPY.md](G0D_QUEST_COPY.md): the G0D quest's copy (closed, kept in sync with the code).
- [NEW_USER.md](NEW_USER.md): DIALUP's quest, the way into SNEAKERNET. [NEW_USER_COPY.md](NEW_USER_COPY.md): its copy.
- [SNEAKERNET.md](SNEAKERNET.md): the heist mode. [SNEAKERNET_FLOORS.md](SNEAKERNET_FLOORS.md): how its floors are
  made. [SNEAKERNET_KIT.md](SNEAKERNET_KIT.md): its passives and gear.
- [SECTOR_EVENTS.md](SECTOR_EVENTS.md): sector events. [ADS.md](ADS.md): the fake ads.
- [MUSIC.md](MUSIC.md): the music. [MUSIC_VIEW.md](MUSIC_VIEW.md): the Music View tool.
- [EFFECTS.md](EFFECTS.md): the effects library (engine/fx.js, data/fx.js).
- [FX_AUDIO.md](FX_AUDIO.md): the effects and audio plan (ideas for Greg to pick from).
- [LAYOUT.md](LAYOUT.md): screen space, the grid, popups (and their looks), text limits, a new screen's checklist.
- [LAB.md](LAB.md): lab pages (`dist/lab/`): how to build one, draw it the game's way, and keep it ready for the merge.
- [HEXES.md](HEXES.md): circuit tiles on a hex grid (its lab page, `dist/lab/hexes.html`): the grid, ports, tiles and layouts.

**The code**
- [ARCHITECTURE.md](ARCHITECTURE.md): an audit of the code (2026-11-23). The root `CLAUDE.md` and `readme.md`: the
  layout, how to run, the tools, deploying.
- [notes/](notes/): decisions and how-tos, one topic a file. [mockups/](mockups/): HTML mockups. [art/](art/): logo
  drafts. [archive/](archive/): old lists and logs, frozen (never read for what's open).

## How the docs stay true

**Decided (Greg, 2026-12-04):** each kind of fact has one home, so the docs can't disagree.
- **Open or done** lives only in BACKLOG. A built item comes off it the same day; a half-built one is cut to what's left.
- **How a thing works** lives in its topic doc, with Greg's "**Decided**" lines. Topic docs don't track open or built.
- **What shipped, and when,** goes in CHANGELOG (one entry a version, newest first).
- **Before calling something open or built, check the code.** The docs follow the code, not the other way round.
- Some topic docs still carry old status lines ("a plan, not built", "built v13.54"); they come out as each doc is
  next touched. Till then, BACKLOG and the code win.
