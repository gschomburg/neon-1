# SNEAKERNET's effects: what it has, and what should become library effects

The first step of SNEAKERNET's effects pass (Greg, 2026-11-29): look at what it already does, and decide what moves into the game's effects library (engine/fx.js, data/fx.js, the FX tab) before adding anything new.

The rule that shapes this: SNEAKERNET doesn't reach into game globals. It already uses the library through the host (`GAME.FX.decrypt`, `GAME.FX.ticker`), so any effect we pull out goes in the library and SNEAKERNET calls it as `GAME.FX.*`. Without a host (the Node build) it needs a plain fallback.

## What it has

Almost everything is in `dist/sneakernet/sneakernet.js` `drawFrame`. Most of it is turn-based: it changes when you take a step, not over time. Only a few things animate between turns.

### Animated (between turns)

| What | Where | How | Verdict |
|---|---|---|---|
| Screen shake (DENY, hurt) | `SHAKE_MS`, `shakeT` | Its own sine, 300 ms | **Use the game's.** engine/effects.js `shake()` does this already. Pass it through the host. |
| The message line | `S.msgT`, `flashT` | Types on (18 ms a mark); the bar flashes red 300 ms when hurt | **Maybe a type-on effect.** The strips and the callouts each type on their own way too. Low priority. |
| Floor name, end heading | `DECRYPT_MS` | `GAME.FX.decrypt` | **Already one.** |
| DIALUP's long task line | `coDraw` | `GAME.FX.ticker` | **Already one.** |
| The training's boxes | `tutBoxes` | A sine: the box grows and fades, about 1.6 s | **Make an effect: BREATHE** (a 0-1 wave with a period). The game's trainings pulse what they point at with their own code, and THE LOADOUT's title shine is the same idea. |
| THE LOADOUT's title | `loadout.js`, `Math.sin(now / 420)` | Brightens at the top of a sine | **Fold into BREATHE**, or the header's way-out shimmer (engine/scene.js `WAYOUT`). |
| Booms (a CHARGE, a MINE) | `booms` | 8 `*` fly out over 500 ms, gold then red | **Make an effect: BOOM.** A ring of marks flying out from a cell. The game could use it on the board too. |
| LOADING (the augment NPW) | `draw()`, `pass('NPW')` | The whole floor wipes in left to right, holds, wipes out, 1.6 s | **Make an effect: SWEEP** (a band crossing an area, showing what's under it). The game's wipes are whole-screen transitions; this one is a reveal inside a box. |
| The @ sliding a step | `STEP_MS`, `S.slide` | Ease-out over 110 ms | **Leave it.** It's movement, tied to the run. |

### Turn-based looks (they change when you step)

| What | How | Verdict |
|---|---|---|
| **Fog of war** (`look()`, `S.vis`, `f.seen`) | Line of sight with a radius, lit rooms, FLAREs, friendly CAMs, BUGs and FLEAs all add to it. Seen cells draw dim (`C.seen`) | **Leave it.** It's game rules, and it needs a point of view, as you said. Only the two colors (seen, unseen) are a look. PRODIGAL's floors (engine/scene_floor.js) have their own small copy. |
| **CAM and patrol cones** | `inCone` each turn; a red (CAM), orange (patrol) or green (friendly) wash. A CAM turns a step each turn (`c.a` on a sine of `c.k`) | **Leave the logic.** The wash could be a shared helper (scene_floor.js copies it). Making the sweep *move* between turns is a new juice item, not a port. |
| **ECHO** (the augment NPM) | Cells you haven't seen draw as the seed's letters and digits, re-rolled every turn, faint (walls and halls brighter) | **Make an effect: SCRAMBLE** (marks as noise from a word or seed, re-rolled every step, by turn or by ms). It's the seed-glitched walls. It's close to the library's GARBLE and DECRYPT but keyed to a seed. Reusable for scans and static. |
| Ducts | Down in one, the floor dims (bg 0.6) and the ducts draw as pipes; known ducts are a blue tint | **Leave it.** A look, not an effect. |
| SMOKE | A flat haze (text color, 0.3) over its cells | **Juice later:** drift it with the library's mask (`where`) or FOG. |
| Washes on units | Chasing: red; TAGGED: blue; WIRETAP: red; hidden @: grey | **Leave it.** Static tints. |
| Knocked out | A plain `z` | **Juice later** (already on the list): z's rising off it. The library's SMOKE does puffs off a point and could take a `z`. |
| HOLO, SPAM's decoys | A faint `@` | **Juice later:** FLICKER on a mask. |
| Trail, locked doors, CAPTCHA, PRESSURE TILEs, beams | Fixed glyphs and colors | **Leave it.** |
| THE DRUM | Its own 3D turn and a fading buy message | **Leave it.** A screen of its own. |

## Done (v16.06, 2026-11-29)

**Decided (Greg, 2026-11-29):** go with this. Fog of war and the CAM stay in SNEAKERNET.

Steps 1 and 2 are in. The shake goes through the host (`host.shake`, the game's `shake()` with a new side-to-side style, `'no'`). SCRAMBLE, SWEEP, BOOM and BREATHE are in engine/fx.js and data/fx.js, with cards on the FX tab; their show buttons open SNEAKERNET with that augment on (engine/editor.js `fxsnk`). SNEAKERNET calls them as `GAME.FX.*`. Check: tools/checks/tests/snk_fx.js.

## What I'd do first

1. **Use what the game has:** the shake goes through the host (the game's `shake()`), with SNEAKERNET's own as the no-host fallback.
2. **Pull out four effects** into engine/fx.js and data/fx.js, each with a card on the FX tab, and have SNEAKERNET call them through `GAME.FX`:
   - **SCRAMBLE** (ECHO's seed walls)
   - **SWEEP** (LOADING's wipe)
   - **BOOM** (the booms)
   - **BREATHE** (the training boxes, THE LOADOUT's title; later the game's trainings)
3. **Leave as they are:** fog of war, the cones and the CAM's turning, the @'s slide, the ducts. They're rules or plain looks, not effects.
4. **Then the juice items,** most of them on the new or existing effects: the z's (SMOKE), the CAM sweep moving between turns, SMOKE drifting (a mask), the HOLO flickering, the DRILL.

Each of steps 1 and 2 should look the same as now when it's done. Then the pass tunes them on the FX tab.
