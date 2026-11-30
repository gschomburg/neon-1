// tools/checks/tests/benchwidth.js: the WORKBENCH's pages don't run off the sides, whatever is picked (Greg, meat notes
// 2026-11-30: LIFTED WALLET's line ran off the SHRED page). Every gear, chip and mod on the SHRED page, every loot,
// every BOOK entry (gear, mods, chips), and the STORE view. Run by tools/test.js.
module.exports = { name: 'benchwidth', body: `
  await settle();
  B.startRun('BENCHW', false); await settle('start');
  const run = st.run;
  // a belt of everything (no room checks here: we only draw), every mod, a loot bag
  const gear = Object.keys(ITEMS).filter(k => !ITEMS[k].value && !ITEMS[k].quest && !ITEMS[k].fish && !ITEMS[k].bag);
  run.items = gear.map(k => ({ key: k, tier: 0, n: 2 })); run.beltSlots = run.items.length + 1;
  run.mods = Object.keys(MODS).filter(k => !MODS[k].hidden).slice(0, 60);
  run.loot = Object.keys(ITEMS).filter(k => ITEMS[k].value && !ITEMS[k].quest).map(k => ({ key: k, tier: 0, n: 1 }));
  CALL_QUEUE.length = 0; st.callBox = null; FEAT_QUEUE.length = 0; st.featBox = null; if (save.bench) save.bench.popsSeen = true;
  openBench({ id: 'bw', type: 'repair' }); await sleep(700);
  CALL_QUEUE.length = 0; st.callBox = null;
  // a phone is 36 cells wide (docs/LAYOUT.md): what's drawn outside the middle 36 would be off a phone's sides
  const x0 = Math.floor((L.wc - 36) / 2), off = () => buildScene(performance.now()).filter(c => c.own !== 'fx' && (c.cx < x0 || c.cx >= x0 + 36));
  say('L.wc ' + L.wc);
  const sweep = (label, n, pick) => { const bad = []; for (let i = 0; i < n; i++) { pick(i); const o = off(); if (o.length) bad.push(i + ':' + o.map(c => c.ch).join('').slice(0, 20)); } check(!bad.length, label + ': nothing off the sides over ' + n + (bad.length ? ' (' + bad.slice(0, 4).join(' | ') + ')' : '')); };
  const b = st.bench;
  benchTab('shred'); await sleep(300);
  for (const [k] of SHRED_TABS) { b.shKind = k; b.shArea = { top: 0 }; const n = benchShredShown().length; sweep('SHRED ' + k, n, i => { b.shSel = i; }); }
  benchTab('book'); await sleep(300);
  for (const [k] of BOOK_TABS) { b.bkKind = k; b.bkArea = { top: 0 }; sweep('BOOK ' + k, bookList().length, i => { b.bkSel = i; }); }
  benchTab('locker'); await sleep(300); b.lkView = 'store';
  sweep('LOCKER store', benchStoreList().length, i => { b.stSel = i; });
` };
