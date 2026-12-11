// NeoN+1 sneakernet/data/tiles.js: each floor tile's name and what it does (the [?] legend, the look line). Keyed by
// the tile's character in a floor (sneakernet/gen.js). Moved out of sneakernet.js (code review F6, 2026-12-11).
'use strict';
NEON_FILES.push(['sneakernet/data/tiles.js', 'v16.97']);
var SNK = window.SNK = window.SNK || {};

SNK.TILE_INFO = {
  '#': ['WALL', 'it blocks you, and what sees.'], '.': ['FLOOR', ''], '+': ['A DOOR', 'closed: blocks sight. step in to open.'],
  '<': ['STAIRS UP', 'USE: up a floor.'], '>': ['STAIRS DOWN', 'USE: down a floor.'], 'E': ['THE WAY IN', 'your door. leave by it: a clean job.'],
  'F': ['FIRE EXIT', 'USE: out now. loud: less pay.'], 'K': ['TRASH CHUTE', 'USE: down into THE TRASH, a floor below. no way back up it.'],
  'p': ['PILLAR', 'hide behind it. nothing sees through.'], 'v': ['VENT', 'a hatch to the ducts. USE: in, or out.'], 'r': ['RACKS', 'servers. nothing sees through: hide in the rows.'], 'd': ['DESKS', 'low cover: hide right behind one.'], 'g': ['A PLANT', 'step in: hidden unless right by you.'],
  'u': ['A STATUE', 'nothing sees through it.'], '=': ['A BENCH', 'low cover: hide right behind it.'],
  '"': ['PLANT BEDS', 'step in: hidden unless right by you.'],
  'T': ['A TERMINAL', 'USE beside it: one thing it can do.'], 'L': ['A LOOT CACHE', 'USE on or by it: whatever\'s in it. it counts if you get out.'],
  'R': ['A RE-UP', 'USE on or by it: INT, or a tool.'], 'Q': ['A SKILL BOOK', 'USE on or by it: 2 skills and an augment; one is yours, for the run.'],'B': ['A BAG SWAP', 'USE on or by it: trade your tools for a bag.'],
  'V': ['A VENDING MACHINE', 'USE beside it: +1 of a tool you carry. it takes ROOT.'], 'C': ['A COFFEE MACHINE', 'USE beside it: +1 INT. loud: +1 ALERT. it takes ROOT.'],
  'N': ['A STICKY NOTE', 'someone wrote a password on it.'], 'w': ['THE PARAPET', 'the roof\'s edge. a long way down.'], 'o': ['THE EDGE', 'no parapet here. step off it: you fall. (ROPE or GRAPPLE at LVL 2: down the side, out.)'], 's': ['SOLAR PANELS', 'low cover: hide right behind a row.'], 'j': ['JUNK', 'deleted files, piled up. low cover.'], 'H': ['THE HOVERPAD', 'stand on it, USE: call the hover. then hold out.'],
  'b': ['THE BELT', 'it carries you. off before the X.'], 'x': ['A CRATE', 'on the belt. nothing sees through.'], 'm': ['A TANK', 'machinery. nothing sees through it.'], ' ': ['', ''],
  '|': ['GLASS', 'no way through it. and nothing\'s hidden behind it.'], '~': ['PIPES', 'duck under them: full cover, as a plant. nothing sees through.'],
  'q': ['A STACK', 'pallets. nothing sees through: hide in the gaps.'], 'h': ['SHELVES', 'nothing sees through.'],
  'J': ['A JUNCTION BOX', 'set in the wall. USE beside it: the floor\'s power off, 25 turns. once.'], 'O': ['A TELEPORTER', 'USE on it: you\'re on the other pad.'],
  '[': ['A TELEPORTER', 'its housing. nothing sees through: hide behind it.'], ']': ['A TELEPORTER', 'its housing. nothing sees through: hide behind it.'],
  'k': ['A BED', 'step in: full cover, as a plant.'], '7': ['A SLOT MACHINE', 'USE beside it: one pull. loud.'],
  'Z': ['THE ORACLE', 'an old chatbot. USE beside it: ask it one thing.'],
  'X': ['A CARDBOARD BOX', 'step in and stand still: full cover. (BOX WALK: walk in it; seen moving, you\'re seen.)'],
  'I': ['A SIGN', ''], 'A': ['AN AFK AVATAR', 'idle since 1999. it sees nothing.'],
};
