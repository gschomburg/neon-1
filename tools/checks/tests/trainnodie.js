// tools/checks/tests/trainnodie.js: no dying in the training (Greg, 2026-12-11). Every integrity loss goes through
// engine/damage.js loseInt, which stops the training run at 1; die() turns a training death away too. A real run still
// loses integrity all the way. Run by tools/test.js.
module.exports = { name: 'trainnodie', body: `
  await settle();
  save.ads = false;
  startTutorial(); await sleep(1500);
  const run = st.run;
  check(run && run.tutorial, 'the training run is up');
  run.integrity = 2; loseInt(5);
  check(run.integrity === 1, 'a big loss stops at 1 (' + run.integrity + ')');
  hurt(3);
  check(run.integrity === 1, 'hurt stops at 1 too');
  run.integrity = 0; await die();
  check(st.run === run && !run.ended && run.integrity === 1 && st.mode !== 'over', 'die() turns a training death away (mode ' + st.mode + ')');
  st.tut = null; st.run = null; showTitle();
  B.startRun('NODIE1', false); await settle('real');
  st.run.integrity = 2; loseInt(5);
  check(st.run.integrity === -3, 'a real run goes below 1 (' + st.run.integrity + ')');
  st.run.integrity = 3;
`};
