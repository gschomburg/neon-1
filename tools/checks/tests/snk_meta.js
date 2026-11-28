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

  // THE DRUM from THE DECK's slot: its own screen; bought with the game's REP, kept in save.snk
  check(DECK_PARTS.some(p => p.id === 'snk'), 'THE DECK has a SNEAKERNET slot');
  save.rep = 100;
  openDeck({ dev: true }); await sleep(300);
  deckTapPart('snk'); deckTapPart('snk'); await sleep(300);
  const T0 = SNK.TREES[0], D = () => __demo.scr;
  check(st.snk && SNK.on && __demo.screen === 'drum' && st.snkDrew, 'its second tap: THE DRUM, SNEAKERNET own screen');
  check(D().tree === 0 && D().sel === 'tree:0', 'on the first tree, its card');
  const buy = async id => { D().sel = id; await sleep(80); const h = D().hits.find(h => h.y === 35); if (h) h.fn(); await sleep(50); };
  await buy(T0.cap);
  check(save.rep === 100 && !(save.snk && save.snk.owned || []).includes(T0.cap), 'a node out of reach: not bought');
  await buy(T0.root);
  check(save.rep === 100 - SNK.TIER_COST[0] && save.snk.owned.includes(T0.root), 'the root: bought, ' + SNK.TIER_COST[0] + ' REP (' + save.rep + ' left)');
  save.rep = 1; await buy(T0.L[0]);
  check(!save.snk.owned.includes(T0.L[0]) && save.rep === 1, 'short of REP: not bought');
  // turning: a drag of 20 cells is a tree; a tap on a name in the list turns there
  D().dragStart(); D().drag(-20); D().dragEnd(); await sleep(400);
  check(D().tree === 1 && D().sel === 'tree:1', 'a drag: the next tree, its card (' + D().tree + ')');
  D().goTo(3); await sleep(600); check(D().tree === 3, 'a name tapped: that tree');
  D().setTab('tools'); await sleep(100); check(D().tab === 'tools' && D().sel === 'tree:3', 'TOOLS: the tree on the card');
  // the keys: Tab steps the focus through the buttons ([< BACK] first), Shift+Tab back; Enter presses it
  const kd = (key, shiftKey = false) => document.dispatchEvent(new KeyboardEvent('keydown', { key, shiftKey, bubbles: true }));
  // (the feat cards from above are up over it: theirs are the keys, as the taps, till they're put away)
  for (let i = 0; i < 8 && overlayTop(); i++) { kd('Enter'); await sleep(400); }
  check(!overlayTop(), 'the feat cards: put away (Enter)');
  kd('Tab'); await sleep(60); check(D().focus && D().focus.x === 0 && D().focus.y === 0, 'Tab: the focus on [< BACK] first');
  kd('Tab'); await sleep(60); check(D().focus && !(D().focus.x === 0 && D().focus.y === 0), 'Tab again: the next button');
  kd('Tab', true); await sleep(60); check(D().focus && D().focus.x === 0 && D().focus.y === 0, 'Shift+Tab: back to it');
  kd('Enter'); await sleep(300);
  check(!st.snk && !SNK.on && st.mode === 'deck' || (!st.snk && !SNK.on), '[< BACK]: back to the deck');
  check(snkOwned() === 1, 'the slot counts it: ' + snkOwned() + '/' + snkNodeCount());
  // the save read again each time it opens: wiped mid-session, THE DRUM shows none owned
  { const keep = save.snk; save.snk = null; snkTree(); await sleep(200);
    check(__demo.tree.TREE.owned.length === 0, 'the save wiped: THE DRUM owns none (' + __demo.tree.TREE.owned.length + ')');
    SNK.stop(); save.snk = keep; await sleep(100); }

  // THE LOADOUT: a run opens on it; a kit's tab, or CUSTOM's steps, then OFFICEVERSE; kept in save.snk
  snkOpen('SNKMETA1'); await sleep(300);
  check(__demo.screen === 'loadout', 'a run: THE LOADOUT first');
  { const L0 = __demo.scr; for (let i = 0; i < 20 && !(L0.focus && L0.focus.y === 14); i++) { kd('ArrowDown'); await sleep(30); }
    check(L0.focus && L0.focus.y === 14 && L0.row === 1, 'THE LOADOUT: the focus on a row shows its card (row ' + L0.row + ')'); }
  const LO = __demo.scr, k1 = LO.kitFor[1];
  LO.tab = 1; LO.go(); await sleep(100);
  check(!__demo.screen && __demo.S.kit === k1 && save.snk.kit === k1, 'a kit tab, dive in: that kit (' + __demo.S.kit + '), in save.snk');
  check(__demo.S.passives.includes(T0.root), 'your skills from the tree, always on (' + __demo.S.passives + ')');
  SNK.stop(); await sleep(100);
  snkOpen('SNKMETA2'); await sleep(300);
  { const L2 = __demo.scr; L2.tab = 5; L2.step(2, 1); L2.go(); await sleep(100); }
  check(__demo.S.kit === 'CUSTOM' && save.snk.kit === 'CUSTOM' && save.snk.custom && save.snk.custom.g.length === 2, 'CUSTOM: stepped and kept (' + JSON.stringify(save.snk.custom) + ')');
  SNK.stop();
` };
