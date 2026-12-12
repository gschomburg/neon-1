// tools/checks/tests/save_lost.js: a save that's there but won't load (here, another format) isn't lost (engine/save.js
// SAVE_LOST; code review, Greg 2026-12-11). Its text is kept at STORE_KEY + '.bad' before anything writes, the fresh
// save logs it in saveLost, and a persist after doesn't touch the copy. Run by tools/test.js; `before` puts the bad
// save in place ahead of the game's scripts and records every write (the test's body starts with storage cleared).
const BAD = '{"format":99,"best":12345,"rep":777}';
module.exports = { name: 'save_lost', before: `
  localStorage.clear();
  localStorage.setItem('beta_runner.test-save_lost.save', ${JSON.stringify(BAD)});
  window.__writes = [];
  const set = Storage.prototype.setItem;
  Storage.prototype.setItem = function (k, v) { window.__writes.push([k, String(v)]); return set.call(this, k, v); };
`, body: `
  await settle();
  const bad = STORE_KEY + '.bad', w = () => window.__writes.filter(([k]) => k === bad);
  check(SAVE_LOST && SAVE_LOST.why === 'format' && SAVE_LOST.format === 99 && SAVE_LOST.kept, 'SAVE_LOST says why: ' + JSON.stringify(SAVE_LOST));
  check(w().length === 1 && w()[0][1] === ${JSON.stringify(BAD)}, 'the bad save is copied word for word to ' + bad);
  const i = window.__writes.findIndex(([k]) => k === bad), j = window.__writes.findIndex(([k]) => k === STORE_KEY);
  check(i >= 0 && (j < 0 || i < j), 'the copy comes before anything writes the save');
  check(save.best === 0 && save.rep === 0 && save.format === SAVE_FORMAT, 'the game starts from a fresh save');
  const log = save.saveLost && save.saveLost[0];
  check(save.saveLost && save.saveLost.length === 1 && log.why === 'format' && log.format === 99 && log.kept && log.version === VERSION && log.at, 'the fresh save logs it: ' + JSON.stringify(log));
  persist();
  check(w().length === 1, 'a persist after leaves the copy alone');
  check(JSON.parse(localStorage.getItem(STORE_KEY)).saveLost.length === 1, 'the log is in the stored save');
` };
