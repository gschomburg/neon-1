// tools/checks/tests/fixes1129.js: Greg's bugs from the meat notes, 2026-11-29. A chip's tip on a card stays on the
// screen (it scrolls: engine/panels.js tipLine); one chip offered says chip found; the ad bars with a width and a
// time draw (engine/ads.js adRows); after a run, the next one's seed is new (engine/runend.js endRun). Run by
// tools/test.js.
module.exports = { name: 'fixes1129', body: `
  B.startRun('FIX1129A', false); await settle('start'); await B.pick(st.lv.safe); await settle('public'); if (st.mode !== 'map') { B.toMap(); await settle('map'); }
  save.deck = save.deck || deckFreshSave(); persist();
  const off = cells => cells.filter(c => c.own !== 'fx' && (c.cx < 0 || c.cx >= L.wc)).length;
  const rowsOf = cells => { const rows = {}; for (const c of cells) { const y = Math.round(c.cy), x = Math.round(c.cx); if (x < 0 || x >= L.wc) continue; (rows[y] = rows[y] || Array(L.wc).fill(' '))[x] = c.ch; } return rows; };
  const tipRow = cells => { const rows = rowsOf(cells), y = Object.keys(rows).find(k => rows[k].join('').includes('chip //')); return y != null && rows[+y - 1] ? rows[+y - 1].join('') : ''; };
  const rowOf = (cells, s) => { const rows = {}; for (const c of cells) { const y = Math.round(c.cy), x = Math.round(c.cx); if (x < 0 || x >= L.wc) continue; (rows[y] = rows[y] || Array(L.wc).fill(' '))[x] = c.ch; } return Object.values(rows).map(r => r.join('')).find(t => t.includes(s)) || ''; };
  // a chip's long tip on the rewards card: on the screen, and it scrolls
  openChoice({ title: 'TEST', options: [{ kind: 'gear', key: 'chip_RF4', tier: 0, n: 1 }] }); await sleep(1500);
  const c1 = buildScene(performance.now());
  check(off(c1) === 0, 'the reward card: nothing off the screen (' + off(c1) + ' marks)');
  check(c1.some(c => c.cy >= 0) && rowOf(c1, 'chip found:'), 'one chip offered: chip found');
  const t1 = tipRow(c1); await sleep(1200); const t2 = tipRow(buildScene(performance.now()));
  check(t1 && t1 !== t2, 'the long tip scrolls: "' + t1.trim() + '"');
  // the ad bars
  const rows = adRows([{ t: '{bar:20:6s}' }, { t: '{rbar:8}' }, { t: '{bar}' }], 3000);
    check(rows[0].s.trim().length === 22 && rows[1].s.trim().length === 10 && rows[2].s.trim().length === 12 && !rows[0].s.includes('{'), 'ad bars: a width and a time draw: ' + rows.map(r => r.s.trim()).join(' '));
  // CALLs build (Greg, 2026-11-29): the plain CALL always in the book; a crew member's once they're crew
  { const R = benchRecipes(), call = Object.values(R).find(r => r.key === 'call'), pops = Object.values(R).find(r => r.key === 'call_pops');
    check(call && recipeKnown(call), 'the plain CALL builds: ' + (call && call.code));
    save.legacy = save.legacy || {}; const had = save.legacy.crew_pops; delete save.legacy.crew_pops;
    check(pops && !recipeKnown(pops), "POPS's CALL: not before he's crew");
    save.legacy.crew_pops = 1; check(recipeKnown(pops), "POPS's CALL: once he's crew"); if (!had) delete save.legacy.crew_pops; }
  // the UPLINK: how many new chips cashing out brings
  { const run = st.run, keep = run.items.slice(); save.deck.chips = save.deck.chips || {}; delete save.deck.chips.GR8; delete save.deck.chips.RF4;
    run.items.push({ key: 'chip_GR8', tier: 0, n: 2 }, { key: 'chip_RF4', tier: 0, n: 1 });
    check(deckNewChips(run) === 2, 'new chips: 2 (a dupe counts once): ' + deckNewChips(run));
    run.items = keep; check(deckNewChips(run) === 0, 'none: no line'); }
  // the deck: no part or socket overlaps another (board v08 moved SNEAKERNET to the FUSE's old spot, the FUSE by the UPLINK)
  { const all = DECK_SOCKETS.concat(DECK_PARTS), hit = (p, q) => q.x < p.x + p.w && p.x < q.x + q.w && q.y < p.y + p.h && p.y < q.y + q.h;
    const bad = all.flatMap((p, i) => all.slice(i + 1).filter(q => hit(p, q)).map(q => p.id + '/' + q.id));
    check(!bad.length, 'the deck: parts and sockets clear of each other ' + bad.join(' '));
    const H = deckArt().length; check(H === 64 && all.every(p => p.y + p.h <= H), 'the deck: 64 rows, everything on it: ' + H); }

  // THE BOARD: a post whose one before isn't bought is greyed and can't be bought (LAST WILL III before II)
  { save.legacy = save.legacy || {}; const keep = Object.assign({}, save.legacy); Object.assign(save.legacy, { dms: 1 }); delete save.legacy.dms2;
    const u3 = LEGACY.find(u => u.key === 'dms3'), u2 = LEGACY.find(u => u.key === 'dms2');
    check(postNeeds(u3) && !postNeeds(u2), 'LAST WILL III waits for II; II is open with I');
    save.legacy = keep; }

  // the next run's seed, after a run ends
  const s0 = st.run.seed; await endRun(false); await sleep(800);
  check(st.seed !== s0 && !st.seeded, 'after a run: a new seed for the next (' + s0 + ' -> ' + st.seed + ')');
  check(st.result && st.result.seed === s0, 'RETRY SEED still has the old one');
` };
