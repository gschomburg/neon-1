// NeoN+1 sneakernet/tree.js: THE SKILL TREE (its nodes, what you own, buying with REP), the save it lives in (STORE:
// the game's, host.store; or this browser's), the kits and THE CUSTOM LOADOUT (applyKit, setLoadout, setCustom), the
// DEV panel's tree and kit forms, and YOUR KIT. Split out of sneakernet.js (code review F6).
// SNK.makeTree(K) (sneakernet/parts.js): made first of the parts. From K: GAME, C, $, the data (SNK_CHIPS, SNK_ITEMS,
// KITS, SNK_FEATS, REC), main's verbs (say, setPassives, gearList, itemName, itemDesc); draw and the training's
// TRAIN_LITE at a call. Loads the tree, the kit picks and the custom loadout when made.
// Its own lets, on K as get / set: STORE, TREE, treeMsg, custom, kitTabNow.
// Gives { SKILL_TREES, NODES, PACK_INFO, toolTree, storeSave, saveTree, storeReload, owns, canBuy, ownedSkills, ownedAugs,
// toolsUnlocked, lvl2Now, buyNode, runRep, tickNode, openTree, closeTree, kitName, kitLine, setLoadout, setCustom,
// customTools, openLoadouts, customPick, kitTab, closeLoadouts, openKit, setRun } and the lets.
// Loads before sneakernet.js.
'use strict';
NEON_FILES.push(['sneakernet/tree.js', 'v16.98']);
var SNK = window.SNK = window.SNK || {};

SNK.makeTree = (K) => {
const { GAME, C, $, SNK_CHIPS, SNK_ITEMS, KITS, SNK_FEATS, REC, say, setPassives, gearList, itemName, itemDesc } = K;
const { draw } = K.late;
let S = null;   // (the run: setRun)
// Five trees, each a root, two branches of three (skill, augment, skill), a capstone that needs both. A node is a
// passive (SNK_CHIPS) or a TERM pack ('pk:'). Bought with REP (the demo's own, kept in neon.sneakernet.tree; a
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
// In the game (the merge, step 5): the tree, the kit and the custom loadout live in the game's save (host.store: one
// key, save.snk), bought with the game's REP (host.rep). The demo keeps its own, in this browser.
let STORE = GAME.store ? (GAME.store.load() || {}) : null;
const storeSave = () => { if (GAME.store) GAME.store.save(STORE); };
let TREE = { rep: 0, owned: [] };
if (STORE) { if (Array.isArray(STORE.owned)) TREE.owned = STORE.owned.filter(k => NODES[k]); }
else try { const t = JSON.parse(localStorage.getItem('neon.sneakernet.tree')); if (t && Array.isArray(t.owned)) TREE = { rep: t.rep | 0, owned: t.owned.filter(k => NODES[k]) }; } catch (e) { /* none yet, or private mode */ }
if (TREE.owned.includes('NP1') && !TREE.owned.includes('NP5')) TREE.owned.push('NP5');   // (a save from before HIDDEN: LOOP was the root, so it had LOOP without the new root)
const saveTree = () => { if (STORE) { STORE.owned = TREE.owned.slice(); return storeSave(); } try { localStorage.setItem('neon.sneakernet.tree', JSON.stringify(TREE)); } catch (e) { /* private mode */ } };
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
  if (GAME.rep) { if (!GAME.rep.spend(n.cost)) return 'not enough REP: ' + n.cost + ' (you have ' + GAME.rep.have() + ').'; }   // (the game's REP)
  else { if (TREE.rep < n.cost) return 'not enough REP: ' + n.cost + '.'; TREE.rep -= n.cost; }
  TREE.owned.push(id); saveTree(); if (GAME.bought) GAME.bought(id, n.cost, TREE.owned.length); return n.name + ': yours.';   // (bought: the game's stats)
}
// a run's REP (finished, not the training or THE BBS): a placeholder, to tune
const runRep = () => S.have ? (S.alerts ? 25 : 40) : 5;
// the tree form (the DEV panel's; the game's is THE DRUM)
let treeMsg = '';
// (Greg, 2026-11-25: no REP in the demo yet, so a box to tick: ticked, it's yours, and what it needs too; unticked,
// it goes, and what needs it. The prices stay on the nodes, to read.)
function tickNode(id, on) {
  if (on) { for (const k of NODES[id].needs) if (!owns(k)) tickNode(k, true); if (!owns(id)) TREE.owned.push(id); }
  else { TREE.owned = TREE.owned.filter(k => k !== id); for (const k of Object.keys(NODES)) if (owns(k) && NODES[k].needs.includes(id)) tickNode(k, false); }
  saveTree();
}
function openTree() {
  const node = (id, wide) => { const n = NODES[id], st = owns(id) ? 'own' : canBuy(id) ? 'can' : 'lock';
    return '<label class="t-node ' + st + (n.aug ? ' aug' : '') + (wide ? ' wide' : '') + '"><b><input type="checkbox" data-node="' + id + '"' + (owns(id) ? ' checked' : '') + '> ' + n.name + (n.tier === 4 ? ' (capstone)' : '') + '</b>'
      + n.cost + ' REP' + (n.aug ? ' · augment' : PACK_INFO[id] ? ' · TERM pack' : ' · skill') + '<br>' + n.text + '</label>'; };
  $('tree-rep').textContent = GAME.rep ? 'REP: ' + GAME.rep.have() + '. tick one you can reach to buy it. skills are always on; augments go in a loadout.' + (treeMsg ? ' ' + treeMsg : '')
    : 'tick a skill to have it (and what it needs). no REP in the demo yet. skills are always on; augments go in a loadout.';
  $('tree-list').innerHTML = SKILL_TREES.map(t => '<div class="t-tree"><h3>' + t.name + ' · ' + treeCount(t) + '/8</h3><div class="t-grid">' + node(t.root, true)
    + [0, 1, 2].map(k => node(t.L[k]) + node(t.R[k])).join('') + node(t.cap, true) + '</div><p class="t-tools">TOOLS: ' + t.tools.join(', ').toUpperCase() + (treeCount(t) >= 1 ? ' (yours)' : ' (the first buy)')
    + '; then ' + t.tools2.map(k => SNK_ITEMS[k].name).join(', ') + (treeCount(t) >= 2 ? ' (yours)' : ' (the second)') + '</p></div>').join('');
  $('tree-form').hidden = false; if (S) S.form = true;
}
function closeTree() { $('tree-form').hidden = true; treeMsg = ''; if (S) { S.form = !$('kit-form').hidden; if (!S.training) { const g = S.gear; setLoadout(S.kit); S.gear = g; } draw(); } }   // (your skills now; your tools as they were)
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
  if (STORE) { STORE.kit = k; storeSave(); } else try { localStorage.setItem('neon.sneakernet.kit', k); } catch (e) { /* private mode */ }
}
// THE CUSTOM LOADOUT (Greg, 2026-11-24): 2 passives (not the same one twice) and 2 gear slots. A slot gives the item's
// stack (SNK_ITEMS: as many as a preset gives); the same item in both slots: twice as many. CHARGE too (Greg, 2026-11-27).
// Remembered (neon.sneakernet.custom).
// (batch J: the augments are the ones you own, or none ('-'); the tools, the ones your trees have unlocked)
const CUSTOM_GEAR = Object.keys(SNK_ITEMS);   // (all of them: was all but the loud ones, CHARGE)
const customTools = () => toolsUnlocked().filter(k => CUSTOM_GEAR.includes(k));
let custom = { p: ['-', '-'], g: ['flare', 'noise'] };
// the game's save again (each time it opens: SNK.start, SNK.openDrum), so a wipe or a reload of the save mid-session shows
function storeReload() {
  if (!GAME.store) return;
  STORE = GAME.store.load() || {};
  TREE.owned = (Array.isArray(STORE.owned) ? STORE.owned : []).filter(k => NODES[k]);
  const c = STORE.custom; custom = c && Array.isArray(c.p) && Array.isArray(c.g) ? c : { p: ['-', '-'], g: ['flare', 'noise'] };
}
if (STORE) { const c = STORE.custom; if (c && Array.isArray(c.p) && Array.isArray(c.g)) custom = c; }
else try { const c = JSON.parse(localStorage.getItem('neon.sneakernet.custom')); if (c && Array.isArray(c.p) && Array.isArray(c.g)) custom = c; } catch (e) { /* none yet, or private mode */ }
function customFix() {   // (what you no longer own drops out)
  custom.p = custom.p.map(k => ownedAugs().includes(k) ? k : '-'); if (custom.p[0] !== '-' && custom.p[0] === custom.p[1]) custom.p[1] = '-';
  custom.g = custom.g.map(k => customTools().includes(k) ? k : customTools()[0]);
}
function setCustom() {
  customFix(); S.kit = 'CUSTOM'; applyKit(custom.p.filter(k => k !== '-'));
  const g = {}; for (const k of custom.g) g[k] = (g[k] || 0) + SNK_ITEMS[k].stack;
  S.gear = Object.entries(g).map(([key, n]) => ({ key, n }));
  if (STORE) { STORE.kit = 'CUSTOM'; STORE.custom = custom; storeSave(); }
  else try { localStorage.setItem('neon.sneakernet.kit', 'CUSTOM'); localStorage.setItem('neon.sneakernet.custom', JSON.stringify(custom)); } catch (e) { /* private mode */ }
}
// the start of a run: pick a loadout. A DEV FORM (Greg, 2026-11-24): plain HTML over the game, scrolling, any length
// of text, since the game will get its own screen for this. CLOSE keeps the one ticked: your last pick.
function openLoadouts() {
  const row = (k, n) => { const it = SNK_ITEMS[k]; return '<li><b>' + itemName(it) + ' x' + n + '</b> <i>' + it.rarity + '</i><br>' + itemDesc(it) + '</li>'; };
  $('kit-list').innerHTML = KITS.map(k => { const c = SNK_CHIPS[k], p = SNK_CHIPS[c[7].aug || c[7].passive], lend = (c[7].lend || []).map(x => NODES[x] ? NODES[x].name : x);
    return '<button type="button" class="kit' + (k === S.kit ? ' on' : '') + '" data-kit="' + k + '"><span class="kit-name">' + c[0] + '</span>'
      + '<span class="kit-pass"><b>' + p[0] + '</b> (augment) ' + p[4] + (lend.length ? '<br>lends you: <b>' + lend.join(', ') + '</b>' : '') + '</span><ul>' + Object.entries(c[7].gear).map(([g, n]) => row(g, n)).join('') + '</ul></button>'; }).join('');
  // the CUSTOM tab: 2 passive dropdowns, 2 gear dropdowns, each with its text under it
  const opt = (k, name) => '<option value="' + k + '">' + name + '</option>';
  customFix();
  for (const i of [0, 1]) {
    $('kc-p' + i).innerHTML = opt('-', '- none -') + ownedAugs().map(k => opt(k, SNK_CHIPS[k][0])).join(''); $('kc-p' + i).value = custom.p[i];
    $('kc-g' + i).innerHTML = customTools().map(k => opt(k, itemName(SNK_ITEMS[k]) + ' x' + SNK_ITEMS[k].stack)).join(''); $('kc-g' + i).value = custom.g[i];
  }
  $('kc-note').textContent = 'your skills are always on: ' + (ownedSkills().map(k => SNK_CHIPS[k][0]).join(', ') || 'none yet (the SKILL TREE)') + '. 2 augments (you own ' + ownedAugs().length + '), 2 tool slots.';
  customShow();
  $('kit-close').textContent = 'KEEP ' + kitName();
  kitTab(kitTabNow);
  $('kit-form').hidden = false; S.form = true;
}
// the custom tab's texts, and the passives can't match (each dropdown greys out the other's pick)
function customShow() {
  for (const i of [0, 1]) {
    const p = SNK_CHIPS[custom.p[i]], it = SNK_ITEMS[custom.g[i]];
    for (const o of $('kc-p' + i).options) o.disabled = o.value !== '-' && o.value === custom.p[1 - i];
    $('kc-p' + i + '-d').innerHTML = p ? '<b>' + p[0] + '</b> <i>' + p[2] + '</i><br>' + p[4] : '<i>buy augments on the SKILL TREE.</i>';
    $('kc-g' + i + '-d').innerHTML = '<b>' + itemName(it) + ' x' + it.stack + '</b> <i>' + it.rarity + '</i><br>' + itemDesc(it);
  }
  const g = {}; for (const k of custom.g) g[k] = (g[k] || 0) + SNK_ITEMS[k].stack;
  $('kc-sum').textContent = 'you go in with: ' + (custom.p.filter(k => k !== '-').map(k => SNK_CHIPS[k][0]).join(' + ') || 'no augment') + ', your skills. ' + gearList(g) + '.';
}
function customPick(which, i, v) {
  custom[which][i] = v;
  if (which === 'p' && v !== '-' && custom.p[0] === custom.p[1]) custom.p[1 - i] = '-';   // (never the same augment twice)
  for (const j of [0, 1]) $('kc-p' + j).value = custom.p[j];
  customShow();
}
// the form's two tabs: PREDEFINED and CUSTOM (remembered)
let kitTabNow = 'pre'; try { if (localStorage.getItem('neon.sneakernet.kittab') === 'custom') kitTabNow = 'custom'; } catch (e) { /* private mode */ }
function kitTab(t) {
  kitTabNow = t; try { localStorage.setItem('neon.sneakernet.kittab', t); } catch (e) { /* private mode */ }
  $('kit-list').hidden = t !== 'pre'; $('kit-custom').hidden = t !== 'custom';
  for (const k of ['pre', 'custom']) $('kt-' + k).classList.toggle('on', k === t);
}
function closeLoadouts(k) {
  if (k) setLoadout(k);
  $('kit-form').hidden = true; S.form = false;
  say(kitName() + ': ' + kitLine(), C.rep); draw();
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
    .concat([...S.gear].sort(byTree(g => toolOf(g.key))).map(g => ['TOOL', itemName(SNK_ITEMS[g.key]) + ' x' + g.n, tcol(toolOf(g.key)), itemDesc(SNK_ITEMS[g.key])]))
    .concat(GAME.tally ? [] : SNK_FEATS.map(ft => ['FEAT', ft.name + (REC.done.includes(ft.id) ? ' (done)' : ' (' + Math.min(ft.n, REC.stats[ft.stat] || 0) + '/' + ft.n + ')'), C.rep, ft.text + (ft.title ? ' title: ' + ft.title + '.' : '')]));
  S.popup = { title: 'YOUR KIT: ' + kitName(), mine: items, sel: 0, line: '', opts: items.map(it => [it[1], it[3]]) };   // (the feats: batch C)
  draw();
}
return { SKILL_TREES, NODES, PACK_INFO, toolTree, storeSave, saveTree, storeReload, owns, canBuy, ownedSkills, ownedAugs, toolsUnlocked, lvl2Now,
  buyNode, runRep, tickNode, openTree, closeTree, kitName, kitLine, setLoadout, setCustom, customTools, openLoadouts, customPick, kitTab, closeLoadouts, openKit,
  get STORE() { return STORE; }, get TREE() { return TREE; }, set TREE(v) { TREE = v; }, get treeMsg() { return treeMsg; }, set treeMsg(v) { treeMsg = v; },
  get custom() { return custom; }, get kitTabNow() { return kitTabNow; },
  setRun: s => { S = s; } };
};
