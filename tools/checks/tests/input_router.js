// tools/checks/tests/input_router.js: the input router (engine/input.js inputLayer, inputRoute; Greg, 2026-11-28). Every
// tap and key goes through a stack of layers, top first; the first that's on and has a handler takes it, unless it
// returns 'pass'. SNEAKERNET is a layer (engine/snk_host.js host.input); the game's own chain is the bottom one.
// Run by tools/test.js (a headless page, tools/checks/harness.js).
module.exports = { name: 'input_router', body: `
  await settle();
  const kd = key => document.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
  const names = () => INPUT_LAYERS.map(l => l.name);
  check(names()[0] === 'away' && names()[1] === 'shell' && names()[names().length - 1] === 'game', 'the stack: away, shell, ..., game (' + names().join(' ') + ')');
  // a layer on top takes the key: the game's M doesn't mute
  let got = 0, ret;
  inputLayer({ name: 'test', z: 200, on: () => true, key: () => { got++; return ret; } });
  const mu = !!save.muted; kd('m'); await sleep(20);
  check(got === 1 && !!save.muted === mu, 'a layer on top takes the key: the game gets none');
  ret = 'pass'; kd('m'); await sleep(20);
  check(got === 2 && !!save.muted !== mu, "'pass': it goes on to the game (M mutes)");
  kd('m');   // (back)
  // off: skipped
  INPUT_LAYERS.find(l => l.name === 'test').on = () => false; ret = undefined; const g0 = got; kd('m'); await sleep(20);
  check(got === g0 && !!save.muted !== mu, 'a layer that is off: skipped');
  kd('m');
  // the same name again replaces it; then take it out
  inputLayer({ name: 'test', z: 200, on: () => false });
  check(names().filter(n => n === 'test').length === 1, 'the same name: one layer');
  INPUT_LAYERS.splice(INPUT_LAYERS.findIndex(l => l.name === 'test'), 1);
  // SNEAKERNET: a layer once it's booted
  snkOpen('ROUTER'); await sleep(300);
  check(names().includes('sneakernet') && names().indexOf('sneakernet') > names().indexOf('shell'), 'SNEAKERNET: a layer, under THE SHELL');
  SNK.stop(); await sleep(60);
` };
