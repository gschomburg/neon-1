// tools/checks/tests/sounds.js: the sound list (tools/data/sound_file.js BOOK, the neon editor's SOUND tab) has every
// named sound in engine/sound.js and nothing it doesn't; the cult fight's table (data/sounds.js CULT_SOUNDS) has every
// event, each naming real sounds; and the fight plays from the table (engine/cultfight_view.js cfOn). Run by
// tools/test.js.
const F = require('../../data/sound_file.js');
module.exports = { name: 'sounds', body: `
  const BOOK = ${JSON.stringify(F.bookKeys())}, EVENTS = ${JSON.stringify(F.EVENTS.map(e => e[0]))};
  const NOT = ['init', 'levels', 'synth', 'hush'];   // (the machinery, not sounds)
  const have = Object.keys(Sound).filter(k => !NOT.includes(k) && typeof Sound[k] === 'function');
  const missing = have.filter(k => !BOOK.includes(k)), gone = BOOK.filter(k => !have.includes(k));
  check(!missing.length, 'sounds not in the SOUND tab\\'s list (tools/data/sound_file.js BOOK): ' + missing.join(', '));
  check(!gone.length, 'the list names sounds engine/sound.js doesn\\'t have: ' + gone.join(', '));
  check(EVENTS.every(e => e in CULT_SOUNDS) && Object.keys(CULT_SOUNDS).every(e => EVENTS.includes(e)), 'the fight\\'s table has every event, and only those');
  const bad = Object.entries(CULT_SOUNDS).filter(([e, s]) => String(s).trim().split(/\\s+/).filter(Boolean).some(p => typeof Sound[p.split(':')[0]] !== 'function'));
  check(!bad.length, 'the fight\\'s table names sounds that aren\\'t there: ' + bad.map(b => b.join('=')).join(', '));
  // the fight plays from the table: swap two, fire the events, see what played (with what)
  const real = {}, heard = [];
  for (const k of ['ui', 'charge', 'lineOk', 'comp', 'bossWin']) { real[k] = Sound[k]; Sound[k] = x => heard.push(k + (x == null ? '' : ':' + x)); }
  const was = Object.assign({}, CULT_SOUNDS);
  Object.assign(CULT_SOUNDS, { key: 'ui charge:0.3', trap: 'lineOk', trapG0d: 'comp', swarm: 'charge:0.9' });   // (set here: the table's own picks change)
  cfOn('key'); cfOn('trap', 'you'); cfOn('trap', 'g0d'); cfOn('swarm');
  check(heard.join() === 'ui,charge:0.3,lineOk,comp,charge:0.9', 'cfOn plays the table: ' + heard.join());
  Object.assign(CULT_SOUNDS, was); Object.assign(Sound, real);
  // every line of the list plays, with its args, without throwing (the browser builds the nodes even while the
  // context is suspended, so a typo in a sound shows here, not when Greg presses it on the SOUND tab)
  const LINES = ${JSON.stringify(F.BOOK.flatMap(g => g.sounds.map(x => [x.k, x.args])))};
  const wasMuted = save.muted; save.muted = false; Sound.init();
  const threw = [];
  for (const [k, args] of LINES) { try { Sound[k](...args); } catch (e) { threw.push(k + ': ' + e.message); } }
  save.muted = wasMuted; Sound.levels();
  check(!threw.length, 'sounds that throw when played: ' + threw.join('; '));
` };
