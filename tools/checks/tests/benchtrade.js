// tools/checks/tests/benchtrade.js: the bench's batch of 2026-11-30 (Greg). THREE OF A KIND at BUILD (AAA trades for the
// component you have the fewest of; ZZZ stays SNOOZE), the [x] that unpins a pinned recipe on BUILD, corrupted software
// always giving a digit (or a *), and THE POCKET SHREDDER (a SYSOP post: the TRASH and the PIER's THROW BACK shred).
// Run by tools/test.js.
module.exports = { name: 'benchtrade', body: `
  const tb = id => hits.find(h => h.id === id);
  await settle();
  save.ads = false;
  save.legacy = save.legacy || {}; save.legacy.bench = 1; save.legacy.shredder = 0;
  save.bench = { letters: { A: 5, B: 1, '7': 2 }, locker: [null, null, null, null, null], pins: [], popsSeen: true, blankSeen: true, bpSeen: true };
  B.startRun('BTRADE', false); await settle('start');
  const run = st.run; run.practice = false;
  CALL_QUEUE.length = 0; st.callBox = null; FEAT_QUEUE.length = 0; st.featBox = null;
  openBench({ id: 'bt', type: 'repair' }); await sleep(800);
  CALL_QUEUE.length = 0; st.callBox = null; FEAT_QUEUE.length = 0; st.featBox = null;
  const b = st.bench, L0 = () => benchSave().letters;

  // three of a kind
  b.slots = ['A', 'A', 'A', null, null];
  const j = benchJudge();
  check(j.kind === 'trade' && j.ch === 'A', 'AAA: a trade (' + j.kind + ')');
  const few = benchTradeFewest('A');
  check(few.length && !few.includes('A') && few.every(c => !(L0()[c] > 0)), 'the fewest: ones you have none of, not A (' + few.join('') + ')');
  await sleep(200);
  check(tb('bkbuild'), 'its button');
  const before = Object.assign({}, L0());
  tb('bkbuild').onTap(); await sleep(100);
  const gotKey = Object.keys(L0()).find(c => (L0()[c] || 0) > (before[c] || 0));
  check(L0().A === 2 && gotKey && few.includes(gotKey), 'TRADE: three A gone, one of the fewest in (' + gotKey + ')');
  check(b.slots.every(s => !s), 'the slots are empty after');
  // ZZZ is SNOOZE
  save.bench.letters.Z = 3; b.slots = ['Z', 'Z', 'Z', null, null];
  check(benchJudge().kind !== 'trade', 'ZZZ: not a trade (SNOOZE): ' + benchJudge().kind);
  b.slots = [null, null, null, null, null];
  // not in the BOOK
  check(!bookCodes().some(c => /^(.)\\1\\1$/.test(c) && c !== 'ZZZ'), 'no AAA in the BOOK');

  // unpin on BUILD
  const code = bookCodes().find(c => benchRecipes()[c].kind === 'gear');
  benchSave().pins = [code]; await sleep(200);
  check(tb('unpin' + code), 'a pinned recipe has its [x]');
  tb('unpin' + code).onTap(); await sleep(100);
  check(!benchSave().pins.includes(code), '[x]: unpinned');

  // corrupted software: always a digit or a *
  let ok = true;
  for (let i = 0; i < 60; i++) { const got = corruptShred(ITEMS.junkdata.corrupt); if (!got.some(c => /[0-9*]/.test(c))) ok = false; }
  check(ok, 'corrupted software: a digit or a * every time (60 shreds)');

  // THE POCKET SHREDDER: off without the post
  run.items = [{ key: 'purge', tier: 0, n: 2 }];
  const n0 = benchCount();
  trashItem(0);
  check(benchCount() === n0 && /trashed/.test(st.msg || ''), 'no post: the TRASH just trashes');
  save.legacy.shredder = 1;
  trashItem(0);
  check(benchCount() > n0 && /shredded purge/.test(st.msg || '') && !run.items.length, 'the post: the TRASH shreds into components (' + st.msg + ')');
  // practice: just trashed
  run.practice = true; run.items = [{ key: 'purge', tier: 0, n: 1 }]; const n1 = benchCount();
  trashItem(0);
  check(benchCount() === n1, 'practice: no components');
  run.practice = false;
  // the PIER: THROW BACK shreds gear
  st.fish = { card: { out: { kind: 'gear', key: 'purge', tier: 0, rarity: 'scrap' }, t0: 0 }, shapes: [] };
  const n2 = benchCount();
  fishThrowBack();
  check(benchCount() > n2 && /shredded/.test(st.msg || ''), 'the PIER: THROW BACK shreds gear (' + st.msg + ')');
  st.fish = { card: { out: { kind: 'fish', key: FISH_KEYS[0], tier: 0, rarity: 'common' }, t0: 0 }, shapes: [] };
  const n3 = benchCount();
  fishThrowBack();
  check(benchCount() === n3 && /back in the stream/.test(st.msg || ''), 'a PHISH goes back in the stream');
  st.fish = null;
` };
