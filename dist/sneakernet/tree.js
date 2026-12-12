// NeoN+1 sneakernet/tree.js: THE SKILL TREE (its nodes, what you own, buying with REP), the save it lives in (STORE:
// the game's, host.store), the kits and THE CUSTOM LOADOUT (applyKit, setLoadout, setCustom), the DEV panel's tree
// form, and YOUR KIT. Split out of sneakernet.js (code review F6).
// SNK.makeTree(K) (sneakernet/parts.js): made first of the parts. From K: GAME, C, $, the data (SNK_CHIPS, SNK_ITEMS,
// KITS), main's verbs (setPassives, itemName, itemDesc); draw and the training's
// TRAIN_LITE at a call. Loads the tree, the kit picks and the custom loadout when made.
// Its own lets, on K as get / set: STORE, TREE, treeMsg, custom.
// Gives { SKILL_TREES, NODES, PACK_INFO, toolTree, storeSave, saveTree, storeReload, owns, canBuy, ownedSkills, ownedAugs,
// toolsUnlocked, lvl2Now, buyNode, runRep, tickNode, openTree, closeTree, kitName, kitLine, setLoadout, setCustom,
// customTools, openKit, setRun } and the lets.
// Loads before sneakernet.js.
'use strict';
NEON_FILES.push(['sneakernet/tree.js', 'v17.00']);
var SNK = window.SNK = window.SNK || {};

SNK.makeTree = (K) => {
const { GAME, C, $, SNK_CHIPS, SNK_ITEMS, setPassives, itemName, itemDesc } = K;
const { draw } = K.late;
let S = null;   // (the run: setRun)
// Five trees, each a root, two branches of three (skill, augment, skill), a capstone that needs both. A node is a
// passive (SNK_CHIPS) or a TERM pack ('pk:'). Bought with the game's REP (host.rep; a
// finished run pays some). Skills are always on in every run; augments go in a loadout (a kit: 1; custom: 2).
// A tree's first buy unlocks its tools, its second its stronger ones; LVL 2: a row 3 buy in a tree, for that tree's
// tools (and your first one, for FLARE, NOISE and MED KIT: lv, above). The training and THE BBS: as they were.
// (Greg, 2026-11-27, from docs/mockups/skilltree_drum_v6.html: LOOP's tree is HIDDEN, LOW PROFILE renamed and its
// root, LOOP in its old spot; SECURITY is HACK; HEAD START is QUICK; the TERM: packs lost their TERM:.)
const SKILL_TREES = SNK.TREES;   // (data/trees.js)
const EVERYONE_TOOLS = SNK.EVERYONE_TOOLS;   // (data/trees.js)
const toolTree = (key) => { const t = SKILL_TREES[SNK.toolTreeIx(key)]; return t ? t.key : 'basic'; };   // (S.lvl2's key for a tool)
const PACK_INFO = SNK.PACK_INFO;   // (data/trees.js)
const TIER_COST = SNK.TIER_COST;   // (data/trees.js)
const NODES = SNK.treeNodes();   // (data/trees.js: the shape)
for (const [id, n] of Object.entries(NODES)) { n.id = id; n.aug = n.tier === 2 || n.tier === 4; n.cost = TIER_COST[n.tier]; n.name = PACK_INFO[id] ? PACK_INFO[id][0] : SNK_CHIPS[id][0]; n.text = PACK_INFO[id] ? PACK_INFO[id][1] : SNK_CHIPS[id][4]; }
// The tree, the kit and the custom loadout live in the game's save (host.store: one key, save.snk), bought with the
// game's REP (host.rep). (The demo's own copies in this browser are gone: code review F11.)
let STORE = GAME.store.load() || {};
const storeSave = () => GAME.store.save(STORE);
let TREE = { owned: [] };
// the tree from the save, with old saves' fix-ups (here and storeReload, which runs at every open: code review S3, its
// fix-up was lost there)
const treeLoad = () => {
  const owned = (Array.isArray(STORE.owned) ? STORE.owned : []).filter(k => NODES[k]);
  if (owned.includes('NP1') && !owned.includes('NP5')) owned.push('NP5');   // (a save from before HIDDEN: LOOP was the root, so it had LOOP without the new root)
  return owned;
};
TREE.owned = treeLoad();
const saveTree = () => { STORE.owned = TREE.owned.slice(); storeSave(); };
const owns = id => TREE.owned.includes(id);
const canBuy = id => !owns(id) && NODES[id].needs.every(owns);
const ownedSkills = () => TREE.owned.filter(k => !NODES[k].aug && !k.startsWith('pk:'));
const ownedAugs = () => TREE.owned.filter(k => NODES[k].aug);
const treeCount = t => SNK.treeIds(t).filter(owns).length;
const toolsUnlocked = () => EVERYONE_TOOLS.concat(...SKILL_TREES.map(t => [...(treeCount(t) >= 1 ? t.tools : []), ...(treeCount(t) >= 2 ? t.tools2 : [])]));
const lvl2Now = () => { const o = {}; for (const t of SKILL_TREES) if (owns(t.L[2]) || owns(t.R[2])) o[t.key] = o.basic = true; return o; };   // (each tree with a row 3 buy; basic: any)
function buyNode(id) {
  const n = NODES[id];
  if (owns(id)) return 'you have it.';
  if (!canBuy(id)) return 'needs ' + n.needs.filter(k => !owns(k)).map(k => NODES[k].name).join(' + ') + '.';
  if (!GAME.rep.spend(n.cost)) return 'not enough REP: ' + n.cost + ' (you have ' + GAME.rep.have() + ').';   // (the game's REP)
  TREE.owned.push(id); saveTree(); if (GAME.bought) GAME.bought(id, n.cost, TREE.owned.length); return n.name + ': yours.';   // (bought: the game's stats)
}
// a run's REP (finished, not the training or THE BBS): a placeholder, to tune
const runRep = () => S.have ? (S.alerts ? 25 : 40) : 5;
// the tree form (the DEV panel's; the game's is THE DRUM)
let treeMsg = '';
// (Greg, 2026-11-25, from the demo, before REP: ticked, it's yours, and what it needs too; unticked, it goes, and what
// needs it. The checks use it now (__demo.tree.tickNode); the DEV panel's form buys with REP.)
function tickNode(id, on) {
  if (on) { for (const k of NODES[id].needs) if (!owns(k)) tickNode(k, true); if (!owns(id)) TREE.owned.push(id); }
  else { TREE.owned = TREE.owned.filter(k => k !== id); for (const k of Object.keys(NODES)) if (owns(k) && NODES[k].needs.includes(id)) tickNode(k, false); }
  saveTree();
}
function openTree() {
  const node = (id, wide) => { const n = NODES[id], st = owns(id) ? 'own' : canBuy(id) ? 'can' : 'lock';
    return '<label class="t-node ' + st + (n.aug ? ' aug' : '') + (wide ? ' wide' : '') + '"><b><input type="checkbox" data-node="' + id + '"' + (owns(id) ? ' checked' : '') + '> ' + n.name + (n.tier === 4 ? ' (capstone)' : '') + '</b>'
      + n.cost + ' REP' + (n.aug ? ' · augment' : PACK_INFO[id] ? ' · TERM pack' : ' · skill') + '<br>' + n.text + '</label>'; };
  $('tree-rep').textContent = 'REP: ' + GAME.rep.have() + '. tick one you can reach to buy it. skills are always on; augments go in a loadout.' + (treeMsg ? ' ' + treeMsg : '');
  $('tree-list').innerHTML = SKILL_TREES.map(t => '<div class="t-tree"><h3>' + t.name + ' · ' + treeCount(t) + '/8</h3><div class="t-grid">' + node(t.root, true)
    + [0, 1, 2].map(k => node(t.L[k]) + node(t.R[k])).join('') + node(t.cap, true) + '</div><p class="t-tools">TOOLS: ' + t.tools.join(', ').toUpperCase() + (treeCount(t) >= 1 ? ' (yours)' : ' (the first buy)')
    + '; then ' + t.tools2.map(k => SNK_ITEMS[k].name).join(', ') + (treeCount(t) >= 2 ? ' (yours)' : ' (the second)') + '</p></div>').join('');
  $('tree-form').hidden = false; if (S) S.form = true;
}
function closeTree() { $('tree-form').hidden = true; treeMsg = ''; if (S) { S.form = false; if (!S.training) { const g = S.gear; setLoadout(S.kit); S.gear = g; } draw(); } }   // (your skills now; your tools as they were)
const kitName = () => S.kit === 'CUSTOM' ? SNK.customName(custom) : S.training && K.TRAIN_LITE[S.kit] ? K.TRAIN_LITE[S.kit].name : SNK_CHIPS[S.kit][0];
// the kit, on the message line (Greg, 2026-12-04: the whole list didn't fit): only its augments; the rest is in YOUR KIT
const kitAugs = () => S.passives.filter(k => NODES[k] && NODES[k].aug);
const kitLine = () => (kitAugs().map(k => SNK_CHIPS[k][0]).join(' + ') || 'no augment') + '.';
// your skills, always on; plus a kit's or your own picks. The tree's packs: yours, and any a kit lends.
function applyKit(extra, lentPacks) {
  S.passives = [...new Set([...ownedSkills(), ...extra.filter(k => !k.startsWith('pk:'))])];
  S.lentPacks = (lentPacks || []).map(k => k.slice(3)); S.lvl2 = lvl2Now(); setPassives();
}
function setLoadout(k) {
  if (k === 'CUSTOM') return setCustom();
  const lo = SNK_CHIPS[k][7]; S.kit = k; applyKit([lo.aug || lo.passive, ...(lo.lend || [])], (lo.lend || []).filter(x => x.startsWith('pk:')));
  S.gear = Object.entries(lo.gear).map(([key, n]) => ({ key, n }));
  STORE.kit = k; storeSave();
}
// THE CUSTOM LOADOUT (Greg, 2026-11-24): 2 passives (not the same one twice) and 2 gear slots. A slot gives the item's
// stack (SNK_ITEMS: as many as a preset gives); the same item in both slots: twice as many. CHARGE too (Greg, 2026-11-27).
// Remembered (in the save: STORE.custom).
// (batch J: the augments are the ones you own, or none ('-'); the tools, the ones your trees have unlocked)
const CUSTOM_GEAR = Object.keys(SNK_ITEMS);   // (all of them: was all but the loud ones, CHARGE)
const customTools = () => toolsUnlocked().filter(k => CUSTOM_GEAR.includes(k));
let custom = { p: ['-', '-'], g: ['flare', 'noise'] };
// the game's save again (each time it opens: SNK.start, SNK.openDrum), so a wipe or a reload of the save mid-session shows
function storeReload() {
  STORE = GAME.store.load() || {};
  TREE.owned = treeLoad();
  const c = STORE.custom; custom = c && Array.isArray(c.p) && Array.isArray(c.g) ? c : { p: ['-', '-'], g: ['flare', 'noise'] };
}
{ const c = STORE.custom; if (c && Array.isArray(c.p) && Array.isArray(c.g)) custom = c; }
function customFix() {   // (what you no longer own drops out)
  custom.p = custom.p.map(k => ownedAugs().includes(k) ? k : '-'); if (custom.p[0] !== '-' && custom.p[0] === custom.p[1]) custom.p[1] = '-';
  custom.g = custom.g.map(k => customTools().includes(k) ? k : customTools()[0]);
}
function setCustom() {
  customFix(); S.kit = 'CUSTOM'; applyKit(custom.p.filter(k => k !== '-'));
  const g = {}; for (const k of custom.g) g[k] = (g[k] || 0) + SNK_ITEMS[k].stack;
  S.gear = Object.entries(g).map(([key, n]) => ({ key, n }));
  STORE.kit = 'CUSTOM'; STORE.custom = custom; storeSave();
}
// YOUR KIT (Greg, 2026-11-24: a way to see your passives, as the legend): tap your kit's name in the HUD. Just to read.
// (Greg, 2026-12-04: a list, a line each, sorted and colored by tree: the augments, the skills, the tools; tap one for
// what it does, shown over the list. p.mine: boxRows and boxDraw draw it so)
function openKit() {
  const NT = SKILL_TREES.length, treeOf = k => NODES[k] ? SKILL_TREES.indexOf(NODES[k].tree) : NT;
  const toolOf = k => { const i = SNK.toolTreeIx(k); return i < 0 ? NT : i; };
  const tcol = i => i < NT ? C[SNK.TREE_COLS[i]] || C.text : C.text, byTree = fn => (a, b) => fn(a) - fn(b);
  const augs = kitAugs().sort(byTree(treeOf)), skills = S.passives.filter(k => !augs.includes(k)).sort(byTree(treeOf));
  const items = augs.map(k => ['AUG', SNK_CHIPS[k][0], tcol(treeOf(k)), SNK_CHIPS[k][4]])
    .concat(skills.map(k => ['SKILL', SNK_CHIPS[k][0], tcol(treeOf(k)), SNK_CHIPS[k][4]]))
    .concat([...S.gear].sort(byTree(g => toolOf(g.key))).map(g => ['TOOL', itemName(SNK_ITEMS[g.key]) + ' x' + g.n, tcol(toolOf(g.key)), itemDesc(SNK_ITEMS[g.key])]));   // (its feats are the game's, on THE BOARD: host.tally)
  S.popup = { title: 'YOUR KIT: ' + kitName(), mine: items, sel: 0, line: '', opts: items.map(it => [it[1], it[3]]) };
  draw();
}
return { SKILL_TREES, NODES, PACK_INFO, toolTree, storeSave, saveTree, storeReload, owns, canBuy, ownedSkills, ownedAugs, toolsUnlocked, lvl2Now,
  buyNode, runRep, tickNode, openTree, closeTree, kitName, kitLine, setLoadout, setCustom, customTools, openKit,
  get STORE() { return STORE; }, get TREE() { return TREE; }, set TREE(v) { TREE = v; }, get treeMsg() { return treeMsg; }, set treeMsg(v) { treeMsg = v; },
  get custom() { return custom; },
  setRun: s => { S = s; } };
};
