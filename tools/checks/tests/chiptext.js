// tools/checks/tests/chiptext.js: every chip's long text fits the picker (engine/deck_popups.js deckPickInfo: 4 rows,
// wrapped at 32), with the words the game adds (RIPPED, "+n shell charges"). Code review 2026-12-11 A2: 16 ran over.
// Run by tools/test.js.
module.exports = { name: 'chiptext', body: `
  await settle();
  const W = 32, ROWS = 4, over = [];
  for (const [k, c] of Object.entries(DECK_CHIPS)) { const n = wrapText(c[4], W).length; if (n > ROWS) over.push(k + ' ' + n); }
  check(!over.length, 'chip texts over ' + ROWS + ' rows at ' + W + ': ' + over.join(', '));
  say(Object.keys(DECK_CHIPS).length + ' chips');
` };
