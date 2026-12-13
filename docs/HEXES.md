# Hexes

A random hex layout of small ASCII tiles. It started as circuits: you route power from sources to sinks, and maybe
later build a logic machine. Now there are other styles too: pipes, city streets, an underground bunker, patterns. And sets with no connections at
all: terrain, numerals, and things from the game. It's tried on a lab page, `dist/lab/hexes.html` (docs/LAB.md). It isn't in the game yet, and no
screen or mode has been picked for it.

## Where it starts

`asxii_art/hexes_v2.asxii.json`, Greg's asXii file (2026-12-12):
- `template`: the hex, a flat top, 8 cells wide and 5 rows tall.
- `mask`: the cells a tile may draw in, which are the template's own 30 cells, edges included.
- `tile1`: the first tile, drawn on the template. The page keeps it as it is, as the hub "tile1".
- Layers 12-16: other hex tilings Greg tried.

## The grid

- Neighbors share their edge cells. The next column over is 6 cells right and 2 rows up or down; the next hex down
  is 4 rows down. Odd columns sit 2 rows lower ("odd-q").
- So a hex owns about 24 cells but draws in 30. The edges overlap.
- **Decided (Greg, 2026-12-12):** a blank in a tile is see-through and never covers a char. Where two tiles both
  draw a char, a simple rule picks the winner. The page has three to try: top then right wins, bottom then left
  wins, or the last one placed wins.

## Ports

A wire crosses an edge at a port: a shared edge cell holding a set char, so both hexes draw the same thing there.
The page reads the ports from the art.

| port | cells (row, col) | char |
|------|------------------|------|
| N    | (0,3) (0,4)      | `\|\|` |
| S    | (4,3) (4,4)      | `\|\|` |
| NE   | (1,6)            | `/`  |
| NW   | (1,1)            | `\`  |
| SE   | (3,7)            | `\`  |
| SW   | (3,0)            | `/`  |

- A port char can be drawn a few ways (Greg, 2026-12-12: more than `/\|`): N and S take `|`, `║`, `│` or
  `┃`; NE and SW take `/` or `╱`; NW and SE take `\` or `╲`. So a pipe's `║║` joins a wire's `||`.
- Each pair lines up: N's cells are the cells of the S port of the hex above, and NE's cell is the cell of the SW
  port of the hex up and to the right.
- A tile can be mirrored left to right (`/` and `\` swap, and so do brackets, box corners like `╭` and `╮`, and half
  blocks like `▌` and `▐`). Mirrors are free variety. Turning a
  hex by 60 degrees doesn't work in ASCII, and flipping it top to bottom doesn't line its ports up.
- Every pair of the 6 ports (15 in all) has at least one tile in every style, once the tiles are mirrored. So does
  a source and a sink on every port.

## Tiles

- **Decided (Greg, 2026-12-12):** sparser than tile1. Most tiles have one way in and one way out. They look like
  circuits: the idea is routing power, or a logic machine.
- The kinds:
  - wire: 2 ports.
  - part: a wire with a thing on it (2 ports).
  - source and sink: 1 port each.
  - gate and hub: 3 or more ports.
  - decor: no ports.
  - icon: no ports, and one of a group (forest, water, a chip...). An icon draws all in its group's color.
- Colors by palette slot: wires in `text`, a part's thing in `accent`, sources in `money`, sinks in `rep`, gates and
  hubs in `bright`, decor in `mid`, the hex outlines in `dim`.
- The circuit style has 79 one-hex tiles in `/\|` (40 sparse ones, plus 39 dense ones that fill most of the hex (Greg, 2026-12-12:
  "a bunch more tiles that are more dense")), and 8 in box lines. They live in the page's `TILE_SRC` block: `# name kind` (and `dense`
  for a busy one), then 5 rows, each after a `>`. Dropped: the "matrix" decor tile (all 1s and 0s), because it was too much (Greg, 2026-12-12).
- The "tiles" knob (and the bar's `[ all ]` button) picks all, sparse or dense. Mirrored, the dense set has a wire
  or part for every pair of ports. Where a set has no tile that fits (a 3-port branch, say), an organized board
  borrows one from the whole set rather than leave a gap.
- A mirrored tile keeps its words readable: a run of letters and numbers isn't flipped ("MCU", not "UCM").

## Styles

- **Decided (Greg, 2026-12-12):** more than circuits, and more than `/\|` for the lines: box lines (round `╭─╮`,
  square `┌─┐`, double `╔═╗`) and blocks (`░▒▓█▀▄▌▐`). The styles mix on one board for now.
- The styles, each a `## name` line in `TILE_SRC` above its tiles:
  - circuit: the first 88 tiles, plus 8 with box lines (an IC, a bus, an AND box...).
  - pipes: double-line pipes `║ ═ ╔╗`, valves, gauges, a boiler, a water tower, vats.
  - city: streets seen from above, `││` roads with round corners, blocks for buildings, `♣` trees, parking and a
    ferry for sources, a cul-de-sac and a stadium for sinks.
  - bunker: underground, seen side on. Shafts are ladders (`║║` and `╟╢` rungs), tunnels slope on the diagonals,
    rooms are boxes, the dirt is `░ ·`. A missile silo is its big piece.
  - pattern: braids, chevrons, scallops, a meander, spirals, rosettes, a checker and a lattice.
- Each new style has 23 tiles (a big piece among them) and can close an organized circuit by itself.
- **Decided (Greg, 2026-12-13):** sets that don't need connections. They're icons, in groups:
  - terrain: forest (pines, oaks, a clearing, a grove), mountain (a peak, a range, hills, a volcano), water (the sea,
    ripples, a lake, an island, a sailboat), village (a cottage, a hamlet, a church, fields, a windmill).
  - numerals: roman, I to XII on plaques; and letters, the numerals I V X L C D M in big block letters.
  - neon (things from the game): chips (with real chip faces: 1UP, 777, DED MAN...), mods (WARP, MESH, FRAG...), corps
    (a tower or a pyramid with the corp's code: GC, MM, HY...), bosses (a skull, G0D's eye, a crown, ASHLAR),
    sneakernet (a sneaker, a floppy, a keycard, a camera), the deck (cards, THE SHELL's prompt, a card back).
  - Group colors (`GROUP_ROLE`): forest `text`, mountain `bright`, water `accent`, village `money`, roman `bright`,
    letters `rep`, chip `accent`, mod `bright`, corp `money`, boss `danger`, sneakernet `rep`, deck `text`.
  - A tile header's tags name its group, and `fixed` for one that's never mirrored (it has words or a face):
    `# chip1up icon chip fixed`.
- The "styles" knob is a dropdown of checkboxes: tick the styles in play ("all" ticks or clears them all). It works
  with the dense / sparse knob. Where the ticked styles have no tile for a hex's ports, an organized board borrows one
  from the other styles rather than leave a gap; a branch is tried only where the ticked styles have a hub for it.

## Big pieces

- **Decided (Greg, 2026-12-12):** some circuit tiles cover a few hexes, so there's room for more art inside. Only
  their outer edges have ports.
- The shapes (`SHAPES` in the page): each hex is a path of steps from the first one (the anchor).
  - `tall2`: 2 hexes, one above the other.
  - `tri3`: 3 hexes in a triangle (it mirrors to point the other way).
  - `v3`: a V of 3, two on top and one below between them.
  - `t4`: a T of 4, one in the middle with one up-left, one up-right and one below.
- On the board, a step is always the same offset in cells, whichever column it starts in. So a piece's art is one
  block (8 wide and 9 tall for `tall2`, up to 20 by 11 for `t4`), and its header names its shape: `# rack part tall2`.
- Inside a piece, the edges between its hexes are art, not outline: the grid draws only the piece's outer outline.
- The circuit style has 9 of them: rack, tube, mast (`tall2`); mcu, tank (`tri3`); adder, screen (`v3`); psu, robot
  (`t4`). Each other style has a `tall2`: column (pipes), megablock (city), silo (bunker), totem (pattern). They're
  in every density, and in play when their style is.
- **[ random ]:** "big pieces share" is how many of the filled hexes try to start a big piece (it needs all its
  hexes free).
- **[ organized ]:** "big pieces" are placed first, where every port has a free hex past it. A walk goes out of each
  port and ends at a sink, or at a source if the piece is a sink.
- A tap on a big piece swaps it for another of the same shape (with "tap keeps the ports": with the same ports too).

## Layouts

- **[ random ]:** any tile on any hex, at a fill chance. "decor share" is how many of the filled hexes get decor (the rest get a wired tile).
- **[ organized ]:** walks start at a source. Each hex on a walk gets the ports it needs (the way in and the way out),
  then a tile with exactly those ports. A walk ends at a sink. A branch is tried only where some gate or hub has those
  3 ports. The empty hexes get decor, at a chance.
- With icons in play, **[ organized ]** grows the hexes left over into clusters, a group each, so forest sits by forest
  and the sea is one blob. "icons: cluster size" is about how many hexes a cluster gets; "icons: filled" is how many of
  them get a tile. A cluster of numerals counts up in reading order. When the ticked styles have no tiles with ports,
  there are no circuits at all, only clusters.
- **A tap** swaps a hex's tile. With "tap keeps the ports" on, it picks another tile with the same ports, so a circuit
  stays joined; an icon swaps for another of its group.

## The frame

- **Decided (Greg, 2026-12-12):** see it on a phone, panned by dragging. The "phone frame" knob (on at first) makes the
  board 36 cells across, as the game is on a phone. On a narrow screen the frame is the whole screen. On a wide one
  it's a phone-shaped box (390 x 844).
- A bar under the board: `[ random ]`, `[ organized ]`, `[ grid ]` (the hex outlines, on or off), the tile set,
  `[ clear ]` and `[ erase ]`. Keys: r, o, g, s, x (clear), e (erase), and c for the catalog.
- **[ clear ]** (Greg, 2026-12-12): an empty board. A tap on an empty hex gives it a random tile (or a big piece, at
  the big pieces share, if one fits there); a tap on a tile swaps it. With **[ erase ]** on, a tap empties a hex (a big
  piece: all of it). Changing the grid, the tile set or "tap keeps the ports" doesn't wipe a board built this way.

## Your tiles

- **Decided (Greg, 2026-12-12):** draw tiles in asXii and load them, rather than edit the page.
- `[ load asXii file ]` reads an `.asxii.json` file. It needs a layer named `template` (the hex). Each layer named
  `tile`-something becomes a tile, placed against the template the way it sits in the file. For a big piece, put the
  template on its top-left hex.
- The words after `tile` in the layer's name: its kind (wire, part, source, sink, gate, hub, decor), a big piece's shape
  (tall2, tri3, v3, t4), and `dense`. Words can be split by spaces or underscores: `tile_lamp sink`,
  `tile_bank part tall2`. With no kind, the ports decide: none is decor, 1 a sink, 2 a part, more a hub. An icon's group
  (forest, water, chip...) makes it an icon: `tile_oak forest`.
- They run through the same checks as the page's tiles (the knobs list them and any problems). They're in every tile
  set and every style, and they're kept in the browser (`neon.hexes.mine`) till `[ forget them ]`. After a save in asXii, load the
  file again.
- `asxii_art/hexes_v2.asxii.json` loads as it is: its `tile1` layer becomes a hub.

## For the merge

- The page fakes the game's frame: its own canvas, a fixed cell size, drag to pan. The game would use its own input
  layer (engine/input.js) and cell layout.
- The tiles would move to a data file (`data/hexes.js`), with an editor tab or an asXii import for drawing them.
