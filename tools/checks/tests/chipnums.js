// tools/checks/tests/chipnums.js: a chip whose text says a number says the one the game plays (code review 2026-12-11
// D6): the chip lines (data/chips.js) are words, the numbers live in engine tables and ECON, so a change there has to
// change the words too. Each case: the chip, the number from where it lives, the words it must show. Run by tools/test.js.
module.exports = { name: 'chipnums', body: `
  await settle();
  const skip = earnInt(ECON.skip.boss), heal = DECK_LOOT_TABLE.find(o => o.key === 'heal'), cash = DECK_LOOT_TABLE.find(o => o.key === 'cash');
  const cases = [
    ['TF1', '+' + DECK_START_CR.TF1 + 'cr'], ['FI2', '+' + DECK_START_CR.FI2 + 'cr'], ['FI2', '+' + DECK_INT.FI2 + ' INT'], ['LW1', '+' + DECK_START_CR.LW1 + 'cr'],
    ['HZ1', (skip * 2) + 'cr, not ' + skip + 'cr'],   // (engine/panels.js: HAZARD PAY doubles the skip)
    ['LT2', heal.int + ' INT'], ['LT2', cash.cr + 'cr'],
  ];
  for (const [k, words] of cases) check(DECK_CHIPS[k][4].includes(words), k + "'s text says " + words + ': ' + DECK_CHIPS[k][4]);
  // the short texts that carry a number too
  for (const [k, words] of [['TF1', '+' + DECK_START_CR.TF1 + 'cr'], ['FI2', '+' + DECK_START_CR.FI2 + 'cr'], ['LW1', '+' + DECK_START_CR.LW1 + 'cr'], ['HZ1', (skip * 2) + 'cr']])
    check(DECK_CHIPS[k][6].includes(words), k + "'s short text says " + words + ': ' + DECK_CHIPS[k][6]);
  // the anomalies' words are made from their numbers (data/events.js ANOMALY_NUM)
  check(ANOMALIES.rush.desc.includes(ANOMALY_NUM.rushClock + 's') && ANOMALIES.loaded.desc.includes('x' + ANOMALY_NUM.loadedPay), 'RUSH and LOADED say their numbers');
` };
