// tools/checks/tests/snk_meta.js: SNEAKERNET's meta in the game (docs/SNEAKERNET.md "The merge plan" step 5): its feats on
// THE BOARD (their own group, hidden till it's open), its record in the game's stats ('snk:...'), the SKILL TREE bought
// with the game's REP from THE DECK's slot, and the tree and the kit kept in the game's save (save.snk).
// Run by tools/test.js (a headless page, tools/checks/harness.js).
module.exports = { name: 'snk_meta', body: `
  await settle();
  save.legacy = {}; save.quests = {}; delete save.snkOpen; delete save.snk; save.stats = {}; save.feats = {};

  // its feats: in the game's list, their own group, stats as snk:...; hidden till it's open
  const rr = FEAT_BY_ID.readrules;
  check(rr && rr.group === 'snk' && rr.stat === 'snk:infTrained' && FEATS.filter(f => f.group === 'snk').length === SNK.FEATS.length, 'its feats are the game\\'s, group snk');
  check(!featsShown().some(f => f.group === 'snk'), 'hidden till SNEAKERNET is open');
  check(['firstjump', 'freemind', 'believe', 'showdoor', 'whiterabbit'].every(k => FEAT_BY_ID[k] && FEAT_BY_ID[k].group === 'snk') && FEAT_BY_ID.freemind.title === 'THE ONE' && FEAT_BY_ID.whiterabbit.title === 'WHITE RABBIT', 'the escape feats, with their titles');
  snkHost().tally('chute', 1, false); check(featDone('whiterabbit'), 'down THE CHUTE: FOLLOW THE WHITE RABBIT');
  save.snkOpen = true;
  check(featsShown().some(f => f.group === 'snk') && featLines().some(l => l.hdr === 'SNEAKERNET'), 'open: THE BOARD lists them under SNEAKERNET');

  // its record: through the host, into the game's stats; a feat done there is the game's
  const H = snkHost();
  H.tally('infTrained', 1, false);
  check(statOf('snk:infTrained') === 1 && featDone('readrules'), 'EPISODE 1 counted: READ THE RULES, the game\\'s feat');
  H.tally('bestBox', 4, true); H.tally('bestBox', 2, true);
  check(statOf('snk:bestBox') === 4, 'a best keeps the higher');

  // the SKILL TREE from THE DECK's slot: bought with the game's REP, kept in save.snk
  check(DECK_PARTS.some(p => p.id === 'snk'), 'THE DECK has a SNEAKERNET slot');
  save.rep = 100;
  openDeck({ dev: true }); await sleep(300);
  deckTapPart('snk'); deckTapPart('snk'); await sleep(200);
  const root = document.getElementById('snk'), T0 = SNK.TREES[0];
  check(!root.hidden && root.classList.contains('modal') && !document.getElementById('tree-form').hidden && st.snkForm && !st.snk, 'its second tap: the SKILL TREE, by itself, over the deck');
  const box = id => document.querySelector('#tree-list [data-node="' + id + '"]');
  const tick = (id, on) => { const b = box(id); b.checked = on; b.dispatchEvent(new Event('change', { bubbles: true })); };
  tick(T0.cap, true);
  check(save.rep === 100 && !(save.snk && save.snk.owned || []).includes(T0.cap), 'a node out of reach: not bought');
  tick(T0.root, true);
  check(save.rep === 100 - SNK.TIER_COST[0] && save.snk.owned.includes(T0.root), 'the root: bought, ' + SNK.TIER_COST[0] + ' REP (' + save.rep + ' left)');
  tick(T0.root, false);
  check(save.snk.owned.includes(T0.root) && save.rep === 100 - SNK.TIER_COST[0], 'no taking it back');
  save.rep = 1; tick(T0.L[0], true);
  check(!save.snk.owned.includes(T0.L[0]) && save.rep === 1, 'short of REP: not bought');
  document.getElementById('tree-close').click(); await sleep(100);
  check(root.hidden && !st.snkForm, 'CLOSE: away, the deck has its keys back');
  check(snkOwned() === 1, 'the slot counts it: ' + snkOwned() + '/' + snkNodeCount());

  // the kit you pick: kept in the game's save; a run's skills are the tree's
  snkOpen('SNKMETA1'); await sleep(300);
  check(__demo.S.passives.includes(T0.root), 'in a run: your skills from the tree (' + __demo.S.passives + ')');
  __demo.tree.setLoadout(__demo.tree.KITS[1]);
  check(save.snk.kit === __demo.tree.KITS[1], 'the kit you pick: in save.snk (' + save.snk.kit + ')');
  SNK.stop();
` };
