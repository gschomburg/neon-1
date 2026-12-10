// tools/checks/tests/hello_jumps.js: the editor's HELLO WORLD jumps (engine/editor.js TEST.hello; the screen picker's
// "quests: HELLO WORLD" and the testing tab's row): LIMBO's map, TH3 W4LL's map, THE KILN, the cult fight's stages.
// Run by tools/test.js, as the editor's page (?editor=1).
module.exports = { name: 'hello_jumps', query: 'editor=1&nointro=1', body: `
  await settle();
  CULT.story = false;
  const go = async (m, ok, what) => {
    window.postMessage(Object.assign({ to: 'neon-game', type: 'test', act: 'hello' }, m), '*');
    for (let i = 0; i < 100 && !ok(); i++) await sleep(100);
    check(ok(), what + ': mode ' + st.mode);
  };
  st.devAccess = false;
  await go({ where: 'limbo' }, () => st.run && st.run.quest === 'limbo' && st.mode === 'map', 'LIMBO: a LIMBO run, on its map');
  await go({ where: 'wall' }, () => st.run && st.run.quest === 'wall' && st.mode === 'map', 'TH3 W4LL: on its map');
  save.divine = null; save.kiln = null;
  await go({ where: 'kiln' }, () => st.run && st.run.quest === 'wall' && st.kiln && st.mode === 'panel', 'THE KILN: its screen');
  check(DIVINE_LETTERS.every(k => divineHave(k) === 9), 'with no DIVINE letters, 9 of each');
  for (const n of [0, 1, 2]) await go({ where: 'cult', stage: n }, () => st.mode === 'cultf' && st.cf && st.cf.S.stage === n && !st.kiln, 'the cult fight, stage ' + n);
  cfStop(); save.divine = null;
` };
