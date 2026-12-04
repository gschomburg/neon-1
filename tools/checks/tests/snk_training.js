// tools/checks/tests/snk_training.js: SNEAKERNET's popups in NEON's UI (Greg, 2026-11-28). The training's lines are
// DIALUP's callouts (the game's, engine/callouts.js, in his colors: host.callout); a tap or a key goes on; his task is
// the small callout; the kit pick, a station's popup and the [?] help are a box drawn in the frame (numbers, up / down
// and Enter, Esc); a wrong pick is denied and his callout shakes. No HTML popups left.
// Run by tools/test.js (a headless page, tools/checks/harness.js).
module.exports = { name: 'snk_training', body: `
  await settle();
  const D = () => __demo, kd = key => document.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
  const tapAt = (cx, cy) => { const x = L.ox + (cx + 0.5) * L.cw, y = L.oy + (cy + 0.5) * L.chh;
    for (const t of ['pointerdown', 'pointerup']) cv.dispatchEvent(new PointerEvent(t, { clientX: x, clientY: y, pointerId: 9, pointerType: 'mouse', bubbles: true })); };
  check(!document.getElementById('pop') && !document.getElementById('tut-task') && !document.getElementById('help-pop'), 'no HTML popups');
  snkOpen('TRAINING'); await sleep(1600);
  const co = D().co;
  check(D().S.popup && D().S.popup.title === 'DIALUP' && co.pop && !co.pop.mini && co.pop.name === 'DIALUP' && co.pop.col.tag === '#9dff3c' && co.pop.face === 'dialup', 'his first line: the game callout, his colors and face');
  check(!D().helpOpen, 'the help stays shut in the training');
  // a key goes on; so does a tap anywhere
  const l0 = D().S.popup.line; kd('Enter'); await sleep(60);
  check(D().S.popup.line !== l0, 'Enter: his next line');
  await sleep(1600); const l1 = D().S.popup.line; tapAt(18, 20); await sleep(60);
  check(D().S.popup.line !== l1, 'a tap anywhere: his next line');
  // on to the kit pick: THE LOADOUT (the real kit picker, two LITE kits), his lines over it
  for (let i = 0; i < 40 && D().S.popup && (D().S.popup.title === 'DIALUP' || D().S.popup.ask); i++) { if (D().S.popup.ask) { D().chooseStation(0); await sleep(60); continue; } await sleep(1500); kd(' '); await sleep(60); }   // (your question on the way: pick one, v16.45)
  await sleep(300);
  check(D().screen === 'loadout' && !D().S.popup && D().taskOn(), 'the kit pick: THE LOADOUT, his task over it');
  // right and Enter: BRUTE LITE is refused (denied: his callout and the screen shake); Esc doesn't leave; left and Enter: GHOST LITE
  kd('ArrowRight'); await sleep(30); check(D().scr.tab === D().scr.kitFor.indexOf('NK3'), 'right: BRUTE LITE');
  const n0 = co.nudge; kd('Enter'); await sleep(60);
  check(D().screen === 'loadout' && !D().S.kitPicked && co.nudge > n0, 'BRUTE LITE: not that one (denied: it shakes)');
  kd('Escape'); await sleep(30); check(D().screen === 'loadout', 'Esc: the training says take it (THE LOADOUT stays)');
  kd('ArrowLeft'); kd('Enter'); await sleep(1600);
  check(D().S.kitPicked && D().S.kit === 'NK1' && !D().screen && D().S.popup && D().S.popup.title === 'DIALUP', 'GHOST LITE: taken, and DIALUP goes on');
  // his task: the small callout, his face and the task
  for (let i = 0; i < 8 && D().S.popup && D().S.popup.title === 'DIALUP'; i++) { await sleep(1500); kd('Enter'); await sleep(60); }
  await sleep(400);
  check(co.pop && co.pop.mini && co.pop.name === 'DIALUP' && D().taskOn(), 'his task: the small callout (' + (co.pop && co.pop.act) + ')');
  // the help: a drawn box; Esc shuts it
  D().toggleHelp(); await sleep(200);
  check(D().helpOpen && D().pop.rows > 20, 'the help: a drawn box (' + D().pop.rows + ' rows)');
  kd('Escape'); await sleep(60); check(!D().helpOpen, 'Esc: the help shuts');
  // a box with a pick: YOUR KIT reads; Esc puts it away
  SNK.stop(); await sleep(100); snkOpen('SNKPOPS'); await sleep(300); D().pickLoadout(); await sleep(200);
  D().openKit(); await sleep(150); check(D().S.popup && D().S.popup.mine, 'YOUR KIT: a drawn box');
  kd('Escape'); await sleep(60); check(!D().S.popup, 'Esc: away');
  SNK.stop();
` };
