// tools/checks/tests/snk_oldtree.js: an old save's SKILL TREE fix-up (LOOP, NP1, without HIDDEN, NP5, the new root)
// still holds once SNEAKERNET opens: storeReload reloads the tree at every open (code review S3: it dropped the
// fix-up the boot made). Run by tools/test.js.
module.exports = { name: 'snk_oldtree', query: 'nointro=1', body: `
  await settle();
  save.snk = { help: 1, owned: ['NP1'] }; save.snkOpen = true; persist();
  snkOpen('OLDTREE'); await sleep(400);
  const owned = __demo.tree.TREE.owned;
  check(owned.includes('NP1') && owned.includes('NP5'), 'an old save with LOOP gets HIDDEN, after the open too (' + owned.join(' ') + ')');
  snkQuiet();
` };
