# Corps: the build plan and build log (2026-10)

Moved out of docs/CORPS.md on 2026-12-12, whole: every corp in it is built. The corps themselves are dist/corps/.

# Build plan: grouped by how hard they are (2026-10-20)

Based on how v09 works today. A corp is a `CORPS` entry (name, intel, tell, boss twist, 2 mods).
The tell is either a **position rule** (`tellCells`: corners, edge, mirror) or **glyphs**
(`genLayer`: Sigil's signatures). Nodes are 5x3 glyphs, so anything that is "text on the node"
(prices, numbers, letters, ratings) is just a new kind of glyph, which is cheap.

**Every new corp also costs the same set of small things,** whatever its tier:
- a palette
- intro art (its logo, at most 24 x 7: docs/LAYOUT.md section 10; placeholder until the user draws it)
- a music style
- codex tell text
- two boss mods
- the multiplayer layer setup, which repeats the corp logic today; it should share it first

## Step 0: corp kit
Make corps plug-ins instead of special cases. A corp can supply hooks:
- `glyphs(tiles, r)`: dress the nodes
- `intel(lv)`: a hint line
- `onPick` and `onHit` (in the trigger order)
- `tick(dt)`: timed effects
- `blockHit`: a corp rule for damage

The multiplayer layer setup uses the same code. After that, a tier 1 corp is mostly data plus one
glyph function.

> **Note (2026-10-26):** the tier 1-3 plan below is history, kept for the record.

## Tier 1: quick (glyphs, intel line, position rules, small number tweaks)
No new systems. A few hours each, after the kit.
- **Glyph-text tells:**
  - MEGAMART (prices)
  - PARCELNET (tracking numbers)
  - LEDGER TRUST (digit sums)
  - BURGERTRON (combo numbers)
  - DEWEY (call numbers)
  - RYDR (ratings, plus a surge pay tweak)
  - SAFEHARBOR (fine-print dot)
  - TUMBLER (pin height inside the glyph)
- **Pattern glyphs:**
  - CLONEWORKS (twins)
  - PURLWISE (dropped stitch)
  - NUMBERWONG (sudoku digits)
  - GENCORP (glyph family line)
  - ZODIAC HOUSE (constellation glyphs)
- **Reuses the Sigil marks:** HAUTE//COUTURE (signatures with a one-character flaw). SIGSCAN and
  FORGERY work there on day one.
- **Intel-line tells:**
  - SEEKR (the glyph as a search)
  - NIMBUS (a forecast row)
  - LEXICON (letters building a word)
  - KERNEL (a seed character)
- **BASIC** (plain frame), and **FORGET-ME-NOT** (glyphs hide after 2s; nodes can already be hidden).
- Most mods in this tier are small too: number tweaks and lockTile (INTEREST, SUPERSIZE, COUPON,
  EZPASS, SPELLBOUND, HOROSCOPE, PHOTOGRAPHIC, TWIN LOCK).

## Tier 2: medium (one small new system each, reused by several corps)
Grouped by the system they need. Build the system once and the corps in its group get cheaper.
- **Per-node animation**, a node can pulse, flicker, hop, steam or drift a pixel:
  - BRIGHTLINE (flicker)
  - COLDBREW (steam)
  - MOCHI MOCHI (wave)
  - PLAYTIME (hop)
  - MEDIX (heartbeat)
  - APIARY (drift)
  - KERNING (a character 1-2px off)
  - STREAMFLIX (everything freezes but the real node)
  - plus the FREEZE FRAME mod
- **Timed board effects** (`tick`):
  - GLACIER (frost spreads)
  - GRIDLOCK (lights cycle)
  - LIFTCO (floor indicator)
  - HEADLINE (scrolling ticker)
  - WATCHPOINT (camera sweep)
  - VERDANT (regrowth)
  - HALFLIFE (radiation meter)
  - ECHO LABS (pings, ring animation)
- **Sound tells, each with a visual for muted players:**
  - DIALTONE (beeps)
  - TELEPHONIX (dial tones)
  - TEMPO (on the beat)
  - HALFLIFE (Geiger clicks)
  - ECHO LABS (a different ping)
  - FOGHORN
  - Needs a small tone or sequence player in the sound module.
- **A prompt before or during a layer** (a small panel or a HUD button):
  - BIDBLITZ (bids)
  - LA FAMIGLIA (protection)
  - THE CHOIR (tithe or faith)
  - LUCKEEZ (double down)
  - CHANNEL 9 (flip the channel)
  - BYTEPETS (CALL)
  - PAWN BROS (a die roll)
- **New pick rules:**
  - FORM 27B (follow the form)
  - CARAPACE (2-hit armor)
  - CHUCK E. CACHE'S (2-tap boss nodes, tickets)
  - DEMOLITION (reverse win rule, minesweeper numbers)
  - NOIR (a logic puzzle generator)
  - SYNAPSE (tracks your picks)
- **Node colors:** SPECTRA, DROP-4 (each node gets its own color, plus shapes for color-blind
  players).
- **Corp modifiers, the system:** tags on map nodes plus effects (THIEF, CURSED, RUSH, LOADED,
  BRANDED, ARMORED). Medium, and it multiplies every corp we already have, so it's a good one to
  build early.

## Tier 3: big (new game features)
Each needs real new tech. Several corps share each feature.
- **Moving nodes:** nodes change cells with an animation (the grid and the taps follow).
  - Unlocks MONTE, ENTROPY, PREDATOR, AEGIS (advance), GRAVITAS, and DROP-4's drop animation.
  - The QUICK EYE and ANCHOR mods come with it.
  - Also needs a decision on TRACER in moving corps.
- **Drag to select:** a pick by drag, select and confirm, with no accidental picks.
  - DECIBEL, PEEPHOLE, SQUALOR (hot and cold by emotes).
- **Time scale:** slow the animations, wipes and sound, but not the clock.
  - BULLET TIME, QUICK EYE, TIMEWARP.
- **Screen tricks:**
  - UPSIDE (the whole screen flips, taps mirrored)
  - BITROT (the HUD leaks into the grid)
  - LAGRANGE (taps land late)
- **Run structure:**
  - GROUNDHOG (repeat a layer, keep marks)
  - KERNEL's reseed (rebuild the map ahead; saves and multiplayer)
  - FOURTH WALL (reads the save; fake crash screen)
- **Real-time ball game:** PLAYBALL's pong / breakout (ball physics, a paddle strip for touch).
- **Big nodes:** TWINLINK's 2x nodes (a node over two cells changes the layout). Linked pairs alone
  are tier 2.
- **RIVAL modifier:** a bot second player using the multiplayer plumbing, with its own health and
  picks.

## Build log (v09)
- **Built in v09 (2026-10-20):** step 0 corp kit, corp levels with the weighted map pick, and BASIC,
  SEEKR, MEGAMART, CLONEWORKS, HAUTE//COUTURE and LEDGER TRUST (with BASIC TRAINING, AUTOCOMPLETE,
  COUPON, TWIN LOCK, RUNWAY, INTEREST). FORGERY and SIGSCAN now work in HAUTE//COUTURE.
  Details: the archived SPEC §16l (archive/SPEC_2026-12-04.md).
- **Built in v09, batch 2 (2026-10-20):** PARCELNET, BURGERTRON, NIMBUS, DEWEY, RYDR, SAFEHARBOR,
  TUMBLER, PURLWISE, NUMBERWONG, GENCORP, ZODIAC HOUSE, LEXICON, KERNEL, FORGET-ME-NOT, TOLLGATE.
  **25 corps total** (+ OMNI). That is all of tier 1 except SQUALOR (moved to tier 3).
  - Mods: PRIORITY, SUPERSIZE, FORECAST, INDEX, SURGE, POLICY, PICKSET, UNRAVEL, PENCIL MARKS,
    MUTATE, HOROSCOPE, SPELLBOUND, SEED READER, PHOTOGRAPHIC, EZPASS.
  - **Changes from this doc:**
    - DEWEY's tell is "misfiled" (from another section), not "out of order": out of order can't
      always point at one node.
    - PARCELNET's PRIORITY is "$ nodes drop loot twice" (every corp has the same layer count, so a
      layer count on the map told you nothing).
    - FORGET-ME-NOT's PHOTOGRAPHIC uses one fixed 0.45s flash (corp mods have no tiers).
    - SEED READER and SPELLBOUND only work on boss layers.
    - NUMBERWONG uses prime / multiple-of-3 rules.
    - ZODIAC shows each sign's element on the node.
- **Corp tester (dev):** seeds named after a corp (SEEKR...) make every node that corp; DEV1 runs
  every corp in level order; the dev menu has a corp list with tier and breach.
- **Built in v09, tier 2 (2026-10-20):** all of tier 2, 34 corps, so **59 corps total** (+ OMNI),
  plus the corp modifiers system (CURSED, RUSH, LOADED, BRANDED, THIEF, ARMORED). Details and the list: the archived SPEC §16l (archive/SPEC_2026-12-04.md) "Tier 2".
  - Animation: BRIGHTLINE, COLDBREW, MOCHI MOCHI, PLAYTIME, MEDIX, APIARY, KERNING, STREAMFLIX.
  - Timed: GLACIER, GRIDLOCK, LIFTCO, HEADLINE, WATCHPOINT, VERDANT, HALFLIFE, ECHO LABS.
  - Sound: DIALTONE, TELEPHONIX, TEMPO.
  - Buttons / choices: BIDBLITZ, LA FAMIGLIA, THE CHOIR, LUCKEEZ, CHANNEL 9, BYTEPETS, PAWN BROS.
  - Pick rules: FORM 27B, CARAPACE, CHUCK E. CACHE'S, DEMOLITION, NOIR, SYNAPSE.
  - Colors: SPECTRA, DROP-4.
  - Changes from this doc: WATCHPOINT's mod is CCTV (PEEPHOLE needs drag, tier 3); THE CHOIR faces
    4 ways; DEMOLITION's numbers are 1 / 0 (is the real node next to it); CARAPACE's armor doesn't
    take 2 hits (a thin-spot tell plus a built-in pointer); CHUCK E. CACHE'S boss doesn't take 2
    taps. Full list in the archived SPEC §16l (archive/SPEC_2026-12-04.md).
- **Built in v09, tier 3 (2026-10-21):** all 15, so **74 corps** (+ OMNI).
  Also the RIVAL modifier and the new sector bosses. Details: the archived SPEC §16l (archive/SPEC_2026-12-04.md) "Tier 3".
  - Moving nodes: MONTE (QUICK EYE), ENTROPY (ANCHOR), PREDATOR (INFRARED), AEGIS (AMBUSH),
    GRAVITAS (ANTIGRAV).
  - Drag / hover: DECIBEL (STETHOSCOPE), SQUALOR (INFLUENCER).
  - Time and screen: BULLET TIME (TIMEWARP), UPSIDE (INVERSION), BITROT (LAST BYTE), LAGRANGE
    (PRECOG).
  - Loops, meta, games: GROUNDHOG (DEJA VU), FOURTH WALL (SPOILER), PLAYBALL (OVERTIME), TWINLINK
    (LINKUP).
  - Sector bosses: OMNI in sector 1, then a third OMNI and otherwise a LV4-5 corp plus a modifier.
    OMNI copies one corp you beat in that sector.
  - Changes from this doc:
    - PLAYBALL: a ball out costs 20% pay (boss: -1 int).
    - AEGIS's boss: a decoy holds back once, instead of a search beam.
    - SQUALOR has one mod (INFLUENCER); CLOUT is unused.
    - ENTROPY shuffles on a timer (its boss on hits too).
    - LAGRANGE's early sound also shows as a `* *` mark.
- Changes from this doc made while building:
  - AUTOCOMPLETE and TWIN LOCK are BOARD stage (they lock nodes).
  - TWIN LOCK locks the *most alike* ICE: normal corps never repeat a glyph, so an exact twin only
    exists in CLONEWORKS.
  - CLONEWORKS gets +1 node so every layer has at least a pair.
  - SEEKR's boss "did you mean" swaps one line for a decoy's.

## Suggested order
1. Corp kit (step 0), shared with multiplayer, including corp levels and the weighted map pick.
2. 3-4 tier 1 corps to prove the kit. Say HAUTE//COUTURE (crosses over with Sigil), CLONEWORKS,
   MEGAMART and BASIC, with placeholder art.
3. The corp modifiers system (BRANDED, CURSED, RUSH first).
4. Per-node animation, then the tier 2 corps that use it.
5. Pick one tier 3 feature at a time. Moving nodes unlocks the most.

## Notes (the build-planning half)
- **Good first builds:** they only need code that's already there (glyph / frame changes, the intel
  line, lockTile): BASIC, SEEKR, MEGAMART, PARCELNET, LEDGER TRUST, CLONEWORKS, DEWEY, HAUTE//COUTURE
  (reuses the Sigil signature).
- **New tech needed:**
  - sound tells (DIALTONE, TEMPO, TELEPHONIX, ECHO LABS, DECIBEL, HALFLIFE); each needs a visual
    for players who play muted
  - drag-to-select (DECIBEL, PEEPHOLE)
  - global time speed (BULLET TIME, QUICK EYE)
  - moving nodes (MONTE, ENTROPY, PREDATOR, AEGIS, GRAVITAS)
  - screen flip (UPSIDE)
  - a bot player (RIVAL)
