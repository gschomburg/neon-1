// NeoN+1 sneakernet/data/trees.js: SNEAKERNET's the five skill trees (a root, two branches of three, a capstone; the tools a first and a second buy unlock), the
// tools everyone has, the TERMINAL packs' names and texts, and what a node costs by its row.
// Moved out of sneakernet.js (the merge, step 1b). Loads before sneakernet.js.
'use strict';
NEON_FILES.push(['sneakernet/data/trees.js', 'v17.00']);
var SNK = window.SNK = window.SNK || {};
SNK.TREES = [
  // (icon: its 3 by 3, Greg's set (asxii_art/skilltree_icons_v01.asxii.json, its last layer; change both together), far
  // off its middle character; about: its card on THE DRUM, sneakernet/drum.js)
  { key: 'hidden', name: 'HIDDEN', root: 'NP5', L: ['NPB', 'NPH', 'NPQ'], R: ['NP1', 'NPJ', 'NP6'], cap: 'NPI', tools: ['smoke', 'uniform', 'holo', 'box'], tools2: ['cloak'],   // (BOX: 2026-11-26, with BOX WALK)
    icon: ['] [', '|U|', '(+)'], about: 'stay unseen: slip past CAMs and patrols, and own the dark.' },
  { key: 'echo', name: 'ECHO', root: 'NPM', L: ['NPL', 'NPW', 'NPS'], R: ['NP9', 'NPC', 'NPV'], cap: 'NPX', tools: ['flea'], tools2: ['bug'],
    icon: ['\\=/', '<0>', '/=\\'], about: "know the floor: see what's coming before it sees you." },
  { key: 'hack', name: 'HACK', root: 'pk:sec', L: ['NP2', 'NPE', 'pk:fac'], R: ['pk:admin', 'NPK', 'NPF'], cap: 'NPD', tools: ['jammer', 'snare'], tools2: ['emp'],
    icon: ['|-|', '[#]', '|-|'], about: "own the TERMINALs: turn the building's systems on itself." },
  { key: 'tough', name: 'TOUGH', root: 'NPU', L: ['NP3', 'NP7', 'NPO'], R: ['NPT', 'NPG', 'NPA'], cap: 'NPY', tools: ['darts', 'blinder'], tools2: ['drill', 'frag'],
    icon: [']=[', '\\V/', ' v '], about: 'hands on: take them down and push on through.' },
  { key: 'quick', name: 'QUICK', root: 'NPN', L: ['NP8', 'NP4', 'NQ1'], R: ['NPP', 'NPZ', 'NPR'], cap: 'NP0', tools: ['adren', 'grapple'], tools2: ['rope', 'lag'],
    icon: ['~\\\\', '->}', '~//'], about: 'get in and out fast, and outrun the ALARM.' },
];
SNK.EVERYONE_TOOLS = ['flare', 'noise', 'medkit'];
SNK.PACK_INFO = { 'pk:sec': ['HACK', 'unlocks TERMINAL commands: CAMS OFF, FRIENDLY CAMS, TILES OFF.'], 'pk:fac': ['FACILITIES', 'unlocks TERMINAL commands: LIGHTS OUT, FIRE DRILL, REVERSE BELTS, FRIENDLY BEAMS.'], 'pk:admin': ['ADMIN', 'unlocks TERMINAL commands: LOCKDOWN, RECALL, ALARM OFF.'] };
SNK.TIER_COST = [10, 15, 70, 25, 100];
// ---- a tree's shape, for everyone who reads the trees (sneakernet.js, THE DRUM, THE LOADOUT, the game's THE SHELL and
// snk_host.js, the neon editor's SNEAKERNET TREE tab): change the shape here, not in them (code review 2026-12-11 D3)
SNK.treeIds = t => [t.root, ...t.L, ...t.R, t.cap];   // a tree's nodes: its root, two branches of three, its capstone
SNK.treeNodeCount = () => SNK.TREES.reduce((a, t) => a + SNK.treeIds(t).length, 0);
// which tree a tool comes from (its index in SNK.TREES; -1: everyone's, SNK.EVERYONE_TOOLS)
SNK.toolTreeIx = key => SNK.TREES.findIndex(t => t.tools.includes(key) || t.tools2.includes(key));
// every node by id: { tree, k (its tree's index), tier (0 root, 1-3 a branch's row, 4 the capstone), needs }
SNK.treeNodes = () => {
  const out = {};
  SNK.TREES.forEach((t, k) => {
    out[t.root] = { tree: t, k, tier: 0, needs: [] };
    for (const B of [t.L, t.R]) B.forEach((id, i) => { out[id] = { tree: t, k, tier: i + 1, needs: [i ? B[i - 1] : t.root] }; });
    out[t.cap] = { tree: t, k, tier: 4, needs: [t.L[2], t.R[2]] };
  });
  return out;
};   // (root, first skill, augment, last skill, capstone: the mockup's prices)
