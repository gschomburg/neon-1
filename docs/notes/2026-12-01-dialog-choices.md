# Dialog choices: you speak in scenes and in SNEAKERNET's training

**Status:** a proposal (Claude, 2026-12-01), for Greg's read. Nothing built. First used by NEW USER
(docs/NEW_USER_COPY.md): the dial-up scene (a line from you, then a three-way reply) and EPISODE 1's intro (a
three-way question).

## What Greg asked for (2026-12-01)
- **In a cutscene,** you're baked into the scene: your name and what you said, "DRAGON_PILL: what are we doing here?",
  with the answers after it, like any other line.
- **In the training,** the choice popup closes, and the next training popup is the answer.
- The choice doesn't change how the quest goes. It's flavor, though a later line can depend on it.

## One shape, both places
Three new kinds of line, in a scene's frames (data/quests.js QUEST_SCENES) and in a training beat's lines
(sneakernet.js TUT):
- `{ you: 'what are we doing here?' }`: a line from you. No choice.
- `{ ask: 'reply', opts: [{ say: 'oh yeah. my dad told me about this.', then: [...] }, ...] }`: a choice. When you
  pick one, your pick becomes a `you` line, and its `then` lines play after it. `ask` names it, so later lines can check
  it.
- `{ if: { reply: 0 }, who: 'dialup', text: '...' }`: a line that only plays after that pick (NEW USER: DIALUP's line
  after the account is made). Picks are kept for the one play of the scene or the training, not saved.

## In a cutscene (engine/quests.js, the scene player)
- **Your line** draws like the others: your handle, in your card's colors (THE BOARD > YOU), then the text. The
  hackers' names already draw in their own colors, so you sit among them.
- **The choice:** the lines so far stay up. Under them, where "tap to go on" goes, the options are rows (`> oh yeah. my
  dad told me about this.`). Up / down and Enter, or a tap. There's no "tap to go on" till you pick.
- **After a pick,** the options go, your pick types in as your line, and its answers play as normal frames.
- **Skipping the scene** (Esc) takes the last option ("ok."), so a later `if` line still has a pick.
- **Replays** ask again.
- The `- 3 / 12 -` counter counts the frames you'll see: it settles once you've picked.

## In the training (sneakernet.js)
- SNEAKERNET's training popups already take options (`S.popup.opts`: the PICK A KIT popup), so the choice is one of
  those: titled with your handle, the questions as its rows.
- Pick one and it closes. DIALUP's answer comes up as the next popup, then the beat goes on ("save your questions till
  we're done. where was i?").
- You have to pick one: closing it is a wrong move, as on the other task popups (it shakes and stays).

## Open for Greg
- **Your name:** your profile handle (the deck's CPU shows it; POTATO_SAUCE if you never set one). OK, or "YOU"?
- **Your color:** your card's colors, or one fixed "you" color so it reads the same in every palette?
- **Esc in a scene:** take the last option, as above, or make Esc wait at a choice?

## Later: a menu you come back to (2026-12-09, v16.80)
HELLO WORLD batch 5. In a cutscene, `{ ask: 'name', menu: true, opts: [..., { say, end: true }] }` comes back after
each answer, like DIALUP's questions at the end of EPISODE 1. The ones you've asked go dim, but you can ask them again.
The `end` option goes on. The menu's picks are every one you made, so `if: { name: 1 }` means "you asked the 2nd".
First used in HEAVEN'S GATE (b0y).
