// NeoN+1 sneakernet/data/trees.js: SNEAKERNET's the five skill trees (a root, two branches of three, a capstone; the tools a first and a second buy unlock), the
// tools everyone has, the TERMINAL packs' names and texts, and what a node costs by its row.
// Moved out of sneakernet.js (the merge, step 1b). Loads before sneakernet.js.
'use strict';
NEON_FILES.push(['sneakernet/data/trees.js', 'v16.02']);
var SNK = window.SNK = window.SNK || {};
SNK.TREES = [
  { key: 'hidden', name: 'HIDDEN', root: 'NP5', L: ['NPB', 'NPH', 'NPQ'], R: ['NP1', 'NPJ', 'NP6'], cap: 'NPI', tools: ['smoke', 'uniform', 'holo', 'box'], tools2: ['cloak'] },   // (BOX: 2026-11-26, with BOX WALK)
  { key: 'echo', name: 'ECHO', root: 'NPM', L: ['NPL', 'NPW', 'NPS'], R: ['NP9', 'NPC', 'NPV'], cap: 'NPX', tools: ['flea'], tools2: ['bug'] },
  { key: 'hack', name: 'HACK', root: 'pk:sec', L: ['NP2', 'NPE', 'pk:fac'], R: ['pk:admin', 'NPK', 'NPF'], cap: 'NPD', tools: ['jammer', 'snare'], tools2: ['emp'] },
  { key: 'tough', name: 'TOUGH', root: 'NPU', L: ['NP3', 'NP7', 'NPO'], R: ['NPT', 'NPG', 'NPA'], cap: 'NPY', tools: ['darts', 'blinder'], tools2: ['drill', 'frag'] },
  { key: 'quick', name: 'QUICK', root: 'NPN', L: ['NP8', 'NP4', 'NQ1'], R: ['NPP', 'NPZ', 'NPR'], cap: 'NP0', tools: ['adren', 'grapple'], tools2: ['rope', 'lag'] },
];
SNK.EVERYONE_TOOLS = ['flare', 'noise', 'medkit'];
SNK.PACK_INFO = { 'pk:sec': ['HACK', 'unlocks TERMINAL commands: CAMS OFF, FRIENDLY CAMS, TILES OFF.'], 'pk:fac': ['FACILITIES', 'unlocks TERMINAL commands: LIGHTS OUT, FIRE DRILL, REVERSE BELTS, FRIENDLY BEAMS.'], 'pk:admin': ['ADMIN', 'unlocks TERMINAL commands: LOCKDOWN, RECALL, ALARM OFF.'] };
SNK.TIER_COST = [10, 15, 70, 25, 100];   // (root, first skill, augment, last skill, capstone: the mockup's prices)
