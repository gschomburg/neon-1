// tools/checks/tests/deck_on.js: the deck's ON view (engine/deck_screen.js deckActiveList; Greg's batch 4, 2026-11-29):
// the chips running and the crew plugged in, each with its power, nothing off the screen. THE BOARD's posts aren't
// there (Greg, 2026-12-06: they're on YOU > EFFECTS, tests/effects.js). And b0y's LVL 2 is a
// post on THE BOARD (data/hackers.js lvl2Post: 10 calls led nowhere before). Run by tools/test.js.
module.exports = { name: 'deck_on', body: `
  await settle();
  save.deck = deckFreshSave(); save.legacy = Object.assign(save.legacy || {}, { deck3: 1, hard: 1, crew_pops: 1 }); persist();
  openDeck(); await sleep(600);
  const d = DECK;
  check(!!document && typeof deckActiveList === 'function', 'the ON view is there');
  d.view = 'on'; await sleep(300);
  const cells = buildScene(performance.now()), off = cells.filter(c => c.own !== 'fx' && (c.cx < 0 || c.cx >= L.wc)).length;
  const rows = {}; for (const c of cells) { const y = Math.round(c.cy), x = Math.round(c.cx); if (x < 0 || x >= L.wc) continue; (rows[y] = rows[y] || Array(L.wc).fill(' '))[x] = c.ch; }
  const text = Object.values(rows).map(r => r.join('')).join(String.fromCharCode(10));
  say(text);
  check(off === 0, 'nothing off the sides (' + off + ')');
  check(/CHIPS RUNNING/.test(text) && !/-- THE BOARD/.test(text), 'chips running, and no BOARD section');
  check(/\\+\\d+ PWR/.test(text), 'a cell shows its power (+n PWR)');
  check(/ ON /.test(text), 'the ON tab in the strip');
  // b0y: a LVL 2 post, once he's crew (the quest puts him there)
  const p = LEGACY.find(u => u.key === 'crew2_b0y');
  check(p && p.pm === 'call10_b0y' && p.needs === 'crew_b0y', "b0y's LVL 2 is a post at 10 calls (" + (p ? p.name : 'none') + ')');
` };
