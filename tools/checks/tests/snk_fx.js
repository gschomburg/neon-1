// tools/checks/tests/snk_fx.js: SNEAKERNET on the game's effects library (its effects pass, step 1, Greg 2026-11-29;
// docs/notes/2026-11-29-sneakernet-effects-survey.md): SCRAMBLE (ECHO), SWEEP (LOADING), BOOM, BREATHE, and its DENY
// shake through the game's. Also the FX tab's show for them (engine/editor.js fxsnk). Run by tools/test.js.
module.exports = { name: 'snk_fx', query: 'editor=1&nointro=1', body: `
  await settle();
  const D = () => __demo, errs = () => (window.__errs || []).length;
  save.snk = { help: 1 }; save.snkOpen = true; persist();
  // the effects on their own
  { const a = FX.scramble('AB12', 3, 4, 7), many = new Set();
    for (let n = 0; n < 40; n++) many.add(FX.scramble('AB12', 3, 4, n).toUpperCase());
    check(a === FX.scramble('AB12', 3, 4, 7) && /^[AB0-9]$/i.test(a), 'SCRAMBLE: steady for a step, from the word: ' + a);
    check(many.size > 2, 'SCRAMBLE: new marks as the steps go: ' + [...many].join('')); }
  check(FX.sweepOn(0.2, 0, 36) && !FX.sweepOn(0.2, 35, 36) && FX.sweepOn(0.5, 35, 36) && !FX.sweepOn(0.9, 0, 36) && !FX.sweepOn(1, 5, 36), 'SWEEP: in from the left, all of it, out from the left');
  { const out = [], on = FX.boom(100, (dx, dy, ch, c) => out.push([dx, dy, ch, c]), n => n);
    check(on && out.length === 8 && out[0][2] === FX_LOOKS.boom.ch && out[0][3] === FX_LOOKS.boom.col, 'BOOM: 8 marks, its first color');
    check(!FX.boom(FX_LOOKS.boom.ms + 1, () => {}), 'BOOM: over after its ms'); }
  check(Math.abs(FX.breathe(0) - 0.5) < 1e-9 && Math.abs(FX.breathe(FX_LOOKS.breathe.period / 4) - 1) < 1e-9, 'BREATHE: a wave on its period');
  // in a run: ECHO, LOADING and a boom draw with no errors; DENY shakes the game's screen, side to side
  snkOpen('FXSEED7'); await sleep(300); D().pickLoadout(); await sleep(150);
  const e0 = errs();
  D().givePassives(['NPM']); await sleep(150);
  D().givePassives(['NPW']); D().replayLoad(); await sleep(300);
  D().boom(D().S.x + 2, D().S.y); await sleep(200);
  check(errs() === e0, 'ECHO, LOADING and a boom draw without errors');
  const t0 = shakeFx.t0; D().deny('no.'); await sleep(30);
  check(shakeFx.t0 > t0 && shakeFx.style === 'no', 'DENY: the game shakes, side to side');
  SNK.stop(); await sleep(100);
  // the FX tab's show for them
  for (const key of ['echo', 'loading', 'boom']) {
    window.postMessage({ to: 'neon-game', type: 'test', act: 'fxsnk', key }, '*'); await sleep(600);
    check(st.snk && D().S && errs() === e0, 'the FX show: ' + key);
  }
  check(D().S.passives.includes('NPW'), 'the LOADING show: LOADING on');
  SNK.stop(); await sleep(100);
` };
