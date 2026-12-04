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
  // the juice pass (step 2, Greg 2026-12-04): SWEEP's edge, ECHO SCAN, ZZZ, DRILL
  check(FX.sweepNear(0.1, Math.floor(0.1 / FX_LOOKS.sweep.fill * 36) - 1, 36) > 0 && FX.sweepNear(0.1, 0, 36) === 0 && FX.sweepNear(0.5, 10, 36) === 0, 'SWEEP: churns just inside its moving edge, not while it holds');
  { const P = FX_LOOKS.echoscan, mid = P.period * 7 + P.ms * 0.5, a = FX.scan(mid, 5, 0, 23), b = FX.scan(mid, 5, 22, 23);
    check(a.n === b.n + 1 && FX.scan(P.period * 7 + P.ms + 50, 5, 22, 23).n === a.n, 'ECHO SCAN: rows the front has passed are a step on; then all of them');
    let glitched = 0; for (let x = 0; x < 36; x++) for (let y = 0; y < 23; y++) if (FX.scan(mid, x, y, 23).glitch) glitched++;
    check(glitched > 0 && glitched < 36 * 4, 'ECHO SCAN: glitch characters near the front only (' + glitched + ')'); }
  { const zs = []; FX.zzz(1234, 3, (dx, dy, ch, ink, sc, a) => zs.push([dx, dy, ch, sc, a]));
    check(zs.length === FX_LOOKS.zzz.count && zs.every(z => z[1] < 0 && z[1] > -FX_LOOKS.zzz.rise - 0.5 && z[2] === FX_LOOKS.zzz.ch && z[4] >= 0 && z[4] <= 1), 'ZZZ: little z\\u2019s above the sleeper, fading'); }
  { const Dr = FX_LOOKS.drill, marks = t => { const o = []; FX.drill(t, 4, true, (i, dx, dy, ch) => o.push([i, dx, dy, ch]), i => o.push([i, 'wall'])); return o; };
    const early = marks(Dr.step * 2.5), late = marks(Dr.step * 4 + Dr.blow * 0.5);
    check(early.filter(m => m[1] === 'wall').length === 2 && early.some(m => m[3] === '━'), 'DRILL: the beam reaches out a cell at a time, the wall ahead of it');
    check(late.some(m => Dr.blocks.includes(m[3])) && late.some(m => m[3] === Dr.bit), 'DRILL: then it blows out, blocks and bits');
    check(!FX.drill(Dr.step * 4 + Dr.blow + 1, 4, true, () => {}, () => {}), 'DRILL: over after its time'); }
  // in a run: a DRILL and a sleeper draw with no errors
  { let spot = null;
    for (let s = 0; s < 20 && !spot; s++) { snkOpen('LABDRILL' + s); await sleep(250); D().pickLoadout(); await sleep(100);
      const f = D().S.floors[D().S.fi], T = (x, y) => (f.t[y] || [])[x];
      for (let y = 1; y < f.t.length - 1 && !spot; y++) for (let x = 1; x < f.t[0].length - 1 && !spot; x++) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]])
        if (!spot && T(x, y) === '.' && !f.halls.has(x + ',' + y) && T(x + i, y + j) === '#' && T(x + i * 2, y + j * 2) === ' ' && f.halls.has((x + i * 3) + ',' + (y + j * 3))) spot = { x, y, i, j };
      if (!spot) SNK.stop(); }
    check(spot, 'a seed with a wall to drill');
    if (spot) { const e1 = errs();
      D().S.gear = [{ key: 'drill', n: 2 }]; D().S.x = spot.x; D().S.y = spot.y; D().useGear('drill'); D().act(spot.i, spot.j); await sleep(60);
      check(D().S.drillFx && D().S.drillFx.cells.length >= 1, 'the DRILL: its beam starts');
      const p = D().S.floors[D().S.fi].pats.find(p => !p.dead); if (p) { p.ko = 5; p.x = D().S.x; p.y = D().S.y + 1; }
      await sleep(FX_LOOKS.drill.step * 6 + FX_LOOKS.drill.blow + 200);
      check(!D().S.drillFx && errs() === e1, 'the DRILL and a sleeper\\u2019s z\\u2019s drew, no errors');
      SNK.stop(); await sleep(100); } }
` };
