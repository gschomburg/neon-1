# NeoN+1 quests

How quests work in general, and where each quest's design lives (started 2026-10-28; split 2026-12-12, one doc per
quest). Open work is in `docs/BACKLOG.md`. Where quests sit in the progression: `docs/PROGRESSION.md`.

## The quests
- **SYSTEM FAILURE** (POPS; d0g, G0D, H3AV3N): [quests/system_failure.md](quests/system_failure.md). The ending after
  G0D: [ENDGAME.md](ENDGAME.md). Its copy: [G0D_QUEST_COPY.md](G0D_QUEST_COPY.md), [G0D_VOICE.md](G0D_VOICE.md).
- **HELLO WORLD** (b0y; the cult, LIMBO, THE KILN, G0D.exe): [quests/hello_world.md](quests/hello_world.md). THE KILN:
  [KILN.md](KILN.md).
- **NEW USER** (DIALUP's; the way into SNEAKERNET): [NEW_USER.md](NEW_USER.md), its copy [NEW_USER_COPY.md](NEW_USER_COPY.md).
- **PAPERWORK** (ROOT's) and the other crew quests: [CREW_QUESTS.md](CREW_QUESTS.md).
- Every quest's lines, as a script: [QUEST_DIALOG.md](QUEST_DIALOG.md) (generated from `dist/data/quests.js`).

## How a quest works (the code)
- **Steps:** each quest is a list of steps in `dist/data/quests.js` QUEST_INFO (its name, who calls for it, and per step
  a name, a goal, and how it ends). The save keeps the step you're on (`save.quests[id].step`); steps are saved for
  good, dying never undoes one. `dist/engine/quests.js` moves them (`questStep`, `questNext`), the same way for every
  quest; what happens during a step that isn't data (the DISC dropping, d0g's wins) is code there or in the quest's own
  file (engine/hello.js, engine/forty.js).
- **How a step ends:** cash out holding its **carry item** (quest loot: the DISC, the DOGTAG; the UPLINK says so while you
  hold it), a **scene** (a cutscene, `QUEST_SCENES`, played by engine/cutscene.js), or the quest's own code.
- **Calls:** a hacker's face, their lines and a button, over everything when things are calm (`CALL_QUEUE`, the lines in
  `QUEST_LINES`). A new step comes with a **QUEST card** (the quest's name and the step).
- **Quest seeds:** a quest's own runs (H3AV3N, DOG DAYS' HAD3S, LIMBO, TH3 W4LL...): `dist/engine/seeds.js` SEED_DEFS,
  each seed's rules in one entry. THE BOARD > QUESTS has a button for each one you've reached.
- **Rewards:** a step can add a hacker to your crew (`crew`), and a step's counter (`counter`: d0g's wins) shows on THE
  BOARD and the seed's end screen. Anything else (gear, chips, the NPU) is the quest's own code.
- **THE BOARD > QUESTS:** each started quest's step as a plain objective, the steps done, its seeds, and
  [ REPLAY THE SCENE ] for done steps.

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

## Where quests live
- **A QUESTS tab on THE BOARD** (the user, 2026-10-28): STATS moved under FEATS to make room. Each quest's
  current step as a plain objective, the steps done, the quest seeds as buttons. (POPS's messages as a thread is Claude's
  idea for how a quest reads in it.)

## Questions for later
- Does the quest show up as a post on THE BOARD (PROGRESSION.md's ELITE level) as well, or only through the item?
- "Safehouses": the [+] repair stops?
