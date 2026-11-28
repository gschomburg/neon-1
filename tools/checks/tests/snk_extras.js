// tools/checks/tests/snk_extras.js: SNEAKERNET's sounds, stats, help and SHELL commands (Greg, 2026-11-28).
// Sounds: made on the game's voices (Sound.synth, lent as host.synth), for what changed in a run (sneakernet/sound.js).
// Stats: snk_end when it closes with a job, snk_buy on THE DRUM (engine/stats.js). The help: seen once, kept in the
// save (save.snk.help). THE SHELL: opens in it, its typing doesn't reach the run, the sneakernet group's commands.
// Run by tools/test.js (a headless page, tools/checks/harness.js).
module.exports = { name: 'snk_extras', body: `
  await settle();
  const D = () => __demo, kd = key => document.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
  save.snk = {}; save.snkOpen = true; persist();
  // sounds: count the voices' calls
  let calls = 0; const t0 = Sound.synth.tone, n0 = Sound.synth.noise;
  Sound.synth.tone = (...a) => { calls++; }; Sound.synth.noise = (...a) => { calls++; };
  snkOpen('SNKX1'); await sleep(300);
  check(D().helpOpen, 'a first run: the help opens (nothing in the save)');
  D().pickLoadout(); await sleep(150); D().toggleHelp(); await sleep(60);
  check(!D().helpOpen && save.snk.help === 1, 'shut: seen, kept in the save (save.snk.help)');
  calls = 0; D().act(0, 0); await sleep(80); D().act(0, 0); await sleep(80);
  const c0 = calls; let moved = false;
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = D().S.x, y = D().S.y; D().act(dx, dy); await sleep(80); if (D().S.x !== x || D().S.y !== y) { moved = true; break; } }
  check(moved && calls > c0, 'a step: a sound (' + (calls - c0) + ' voices)');
  calls = 0; SNK.dev.payload(); await sleep(80);
  check(calls >= 4, 'the payload: its sound (' + calls + ')');
  SNK.stop(); await sleep(60);
  snkOpen('SNKX2'); await sleep(300); D().pickLoadout(); await sleep(150);
  check(!D().helpOpen, 'the next run: no help (seen)');
  SNK.stop(); await sleep(60);
  Sound.synth.tone = t0; Sound.synth.noise = n0;

  // stats: what's sent (a stand-in client)
  const sent = []; window.LB_TEST = true; const lb0 = lbClient; lbClient = () => ({ track: (n, d) => sent.push([n, d]) });
  snkOpen('SNKX3', 'corp', () => {}); await sleep(300); D().pickLoadout(); await sleep(150); SNK.stop(); await sleep(60);
  const e = sent.find(s => s[0] === 'snk_end');
  check(e && e[1].job === 'corp' && e[1].result === 'left' && e[1].floors >= 2 && typeof e[1].secs === 'number', 'snk_end: the job, left partway, its floors (' + JSON.stringify(e && e[1]) + ')');
  sent.length = 0; snkOpen('SNKX4'); await sleep(300); D().pickLoadout(); await sleep(150); SNK.stop(); await sleep(60);
  check(!sent.length, 'no job (the dev menu): nothing sent');
  save.rep = 100; snkHost().bought('NP5', 20, 1);
  check(sent.some(s => s[0] === 'snk_buy' && s[1].node === 'NP5'), 'snk_buy: the node');
  lbClient = lb0; window.LB_TEST = false;

  // THE SHELL in it: its keys don't reach the run; the sneakernet commands
  st.devAccess = true;
  snkOpen('SNKX5'); await sleep(300); D().pickLoadout(); await sleep(150);
  shellOpen(); await sleep(60);
  const tt = D().S.turn; kd('.'); kd(' '); await sleep(60);
  check(st.shell && D().S.turn === tt, 'THE SHELL open in SNEAKERNET: its keys stay out of the run');
  await shellRun('snk.reveal on'); check(D().S.cheat, 'snk.reveal: a cheat (the run counts for nothing)');
  await shellRun('snk.int 9'); check(D().S.int === 9, 'snk.int 9');
  await shellRun('snk.floor 2'); check(D().S.fi === 1, 'snk.floor 2');
  await shellRun('snk.gear flare 3'); check(D().S.gear.some(g => g.key === 'flare' && g.n >= 3), 'snk.gear flare 3');
  await shellRun('snk.win'); check(D().S.over && D().S.over.win, 'snk.win: out with it');
  check(!SHELL.log.some(l => l.cls === 'err'), 'no errors (' + SHELL.log.filter(l => l.cls === 'err').map(l => l.s).join(' / ') + ')');
  SNK.stop(); await sleep(60);
  await shellRun('snk.tree all'); check(snkOwned() === snkNodeCount(), 'snk.tree all: every skill');
  await shellRun('snk.tree none'); check(snkOwned() === 0, 'snk.tree none');
  await shellRun('dialup.step register'); check(fortyStep() === 'register', 'dialup.step register');
  await shellRun('snk.help'); check(!save.snk.help, 'snk.help: the help again next run');
  await shellRun('snk TRAINING'); await sleep(300); check(st.snk && D().S.training, 'snk TRAINING: the training');
  // a run thrown away under it: it shuts, its job told nothing
  let told = false; SNK.stop(); snkOpen('SNKX6', 'corp', () => { told = true; }); await sleep(300);
  shellEndRun(); await sleep(60);
  check(!st.snk && !SNK.on && !told, 'run.end under it: shut, its job not told');
  shellClose(); st.devAccess = false;
` };
