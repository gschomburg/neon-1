// tools/checks/tests/trails.js: TRAILS and their ends, the library's (engine/fx.js trails, trailEnd, endCells;
// data/fx.js trails, techend, crumble, moldend), broken out of THE DECK's slot burst (Greg, 2026-12-06), and the deck
// using them: a chip going in sends trails out, and each leaves its end (DECK.endTry picks one). Run by tools/test.js.
module.exports = { name: 'trails', body: `
  await settle();
  // the library on its own: a 3x2 box in a 30x20 area
  const T = FX_LOOKS.trails, box = { x: 10, y: 8, w: 3, h: 2 }, ok = (x, y) => x >= 0 && y >= 0 && x < 30 && y < 20;
  const tr = FX.trails(box, 1000, ok);
  check(tr.length >= T.count[0] && tr.length <= T.count[1], 'trails: ' + T.count.join('-') + ' of them (' + tr.length + ')');
  check(tr.every(t => t.path.every(([x, y]) => ok(x, y) && !(x >= box.x && x < box.x + box.w && y >= box.y && y < box.y + box.h))), 'trails stay in the area and off the box');
  check(tr.every(t => t.ch.length === t.path.length && t.ch.every(c => '─│╭╮╰╯'.includes(c))), 'trails: rounded box lines');
  const t0 = tr[0], mid = FX.trailCells(t0, t0.t0 + t0.ms * 3.5), end = FX.trailCells(t0, t0.t0 + t0.ms * (t0.path.length + t0.tail + 1));
  check(mid.length > 0 && mid[0][3] === 0 && !mid.done, 'a trail: a head and a tail on the way');
  check(end.ended && end.done && end.length === 0, 'a trail: ended, then gone');
  // the ends: each kind draws, keeps to ok cells, and finishes
  for (const kind of ['tech', 'crumble', 'mold']) {
    const e = FX.trailEnd(kind, 5, 5, C.accent, 0, ok, []);
    check(!!e && e.kind === kind, kind + ': placed');
    let n = 0, out = 0; const put = (x, y, t) => { n++; for (let i = 0; i < t.length; i++) if (!ok(x + i, y)) out++; };
    for (let a = 0; a < e.life; a += 50) FX.endCells(e, a, put);
    check(n > 0 && out === 0, kind + ': draws, only on ok cells (' + n + ' marks)');
    check(FX.endCells(e, e.life + 1, put) === false, kind + ': over after its life');
  }
  check(FX.trailEnd('tech', 5, 5, C.accent, 0, () => false, []) === null, 'no room: no end');
  // THE DECK: a chip going in sends trails, and they leave the end asked for
  for (const kind of ['crumble', 'tech']) {
    openDeck({ dev: true }); await sleep(300);
    DECK.endTry = kind; DECK.ends = null; DECK.snakes = []; DECK.scroll = 0;
    deckFx('in', 'CRS', DECK.slots.CRS);
    const seen = [];   // (the ends come and go as the trails stop: watch for 3s)
    for (let i = 0; i < 30; i++) { await sleep(100); for (const e of DECK.ends || []) if (!seen.includes(e)) seen.push(e); }
    check(seen.length > 0 && seen.every(e => e.kind === kind), 'the deck: its trails leave ' + kind + ' ends (' + seen.length + ')');
    check(seen.every(e => !deckUnderAt(e.x, e.y)), 'the deck: no end on a socket or a part');
  }
  DECK.endTry = null;
` };
