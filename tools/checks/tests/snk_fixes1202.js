// tools/checks/tests/snk_fixes1202.js: Greg's SNEAKERNET notes, 2026-12-02. The stick with a mouse lets go when the
// button comes up (it caught the pointer on SNEAKERNET's own hidden canvas, so the release never came back), and a
// mouse's click is only a click; the payload from beside it; a STICKY NOTE read in a box; the CAPTCHA door, opened
// and walked through; the training's lines point only where they mean to. Run by tools/test.js.
module.exports = { name: 'snk_fixes1202', body: `
  await settle();
  const D = () => __demo, kd = key => document.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
  const px = (cx, cy) => [L.ox + (cx + 0.5) * L.cw, L.oy + (cy + 0.5) * L.chh];
  const ptr = (t, x, y, buttons) => cv.dispatchEvent(new PointerEvent(t, { clientX: x, clientY: y, pointerId: 1, pointerType: 'mouse', buttons, bubbles: true }));
  // ---- the stick, with a mouse ----
  snkOpen('STICKSEED3'); await sleep(300); D().pickLoadout(); await sleep(200);
  D().S.tut = null;
  let moved = false;
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const [x0, y0] = px(18, 20), t0 = D().S.turn;
    ptr('pointerdown', x0, y0, 1); await sleep(30);
    ptr('pointermove', x0 + dx * L.cw * 6, y0 + dy * L.cw * 6, 1); await sleep(500);
    ptr('pointerup', x0 + dx * L.cw * 6, y0 + dy * L.cw * 6, 0); await sleep(60);
    if (D().S.turn > t0) { moved = true;
      const t1 = D().S.turn; await sleep(500);
      ptr('pointermove', x0 + dx * L.cw * 9, y0 + dy * L.cw * 9, 0); await sleep(400);
      check(D().S.turn === t1, 'a mouse let go: the stick goes, no more steps (turn ' + t1 + ' -> ' + D().S.turn + ')');
      // a release that went somewhere else: the next move with no button down drops it
      ptr('pointerdown', x0, y0, 1); await sleep(30); ptr('pointermove', x0 + dx * L.cw * 6, y0 + dy * L.cw * 6, 1); await sleep(300);
      ptr('pointermove', x0 + dx * L.cw * 6, y0 + dy * L.cw * 6, 0); const t2 = D().S.turn; await sleep(500);
      check(D().S.turn === t2, 'a lost release: a move with no button drops the stick');
      break; }
  }
  check(moved, 'the stick walks with a mouse drag');
  // a click (no drag) on a thing: what it is, and no step
  { const f = D().S.floors[D().S.fi], t0 = D().S.turn; D().S.info = null;
    const [x, y] = px(D().S.x, D().S.y + 6); ptr('pointerdown', x, y, 1); ptr('pointerup', x, y, 0); await sleep(60);
    check(D().S.info && D().S.turn === t0, 'a click: the info, no step (' + (D().S.info && D().S.info.name) + ')'); }
  SNK.stop(); await sleep(100);
  // ---- the training's F2, with its beats put away: the note, the CAPTCHA door, the payload ----
  snkOpen('TRAINING'); await sleep(300);
  check(D().S.popup && D().S.popup.title === 'DIALUP' && D().S.popup.at === null, 'his first line points at nothing');
  D().S.popup = null; D().S.tut = null; D().goFloor(1); await sleep(100);
  // the GLIMPSE: the TERMINAL's room lit while DIALUP's line is up; click on and it fades back to dark
  { const T = [10, 1], v0 = D().S.vis, pop = { title: 'DIALUP', kind: 'line', line: 'a TERMINAL.', plain: true, opts: [['OK', '', () => {}]] };
    D().glimpse(T[0], T[1]); D().S.popup = pop; D().S.glimpse.pop = pop; await sleep(700);
    check(D().S.vis !== v0 && D().S.vis[T[1]][T[0]] && D().S.popup === pop, 'GLIMPSE: lit while the line is up, past any timer');
    D().S.popup = null; await sleep(120);
    check(D().S.glimpse && D().S.vis !== v0, 'clicked on: fading');
    await sleep(500);
    check(D().S.vis === v0 && !D().S.glimpse && D().S.floors[1].seen[T[1]][T[0]], 'then dark again; the T stays seen'); }
  const f = D().S.floors[1], walk = (x, y) => !!f.t[y] && f.t[y][x] === '.';
  const beside = (x, y) => [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([i, j]) => [x + i, y + j]).filter(([a, b]) => walk(a, b));
  // the note
  { const [nx, ny] = f.captcha.values().next().value.note.split(',').map(Number), [sx, sy] = beside(nx, ny)[0];
    D().S.x = sx; D().S.y = sy; D().act(0, 0); await sleep(60);
    const a = D().actions().find(a => a[0] === 'READ NOTE'); check(!!a, 'beside the note: READ NOTE');
    a[2](); await sleep(60);
    check(D().S.popup && D().S.popup.title === 'A STICKY NOTE' && /it says/.test(D().S.popup.line), 'READ NOTE: a box that says it (' + (D().S.popup && D().S.popup.line) + ')');
    kd('Escape'); await sleep(60); check(!D().S.popup, 'Esc: the note away'); }
  // the CAPTCHA door: the right glyph opens it, and you walk through
  { const [k, c] = [...f.captcha.entries()][0], [dx, dy] = k.split(',').map(Number), [sx, sy] = beside(dx, dy)[0];
    D().S.x = sx; D().S.y = sy; D().act(0, 0); await sleep(60);
    const a = D().actions().find(a => a[0] === 'CAPTCHA'); check(!!a, 'beside the CAPTCHA door: CAPTCHA');
    a[2](); await sleep(60);
    const i = D().S.popup.opts.findIndex(o => o[0] === c.glyph); D().chooseStation(i); await sleep(60);
    check(!c.locked, 'the right glyph: unlocked');
    D().act(dx - sx, dy - sy); await sleep(60);
    check(D().S.x === dx && D().S.y === dy, 'and through it: on the door (' + D().S.x + ',' + D().S.y + ')'); }
  // the payload, from beside it
  { const p = f.payload, [sx, sy] = beside(p.x, p.y)[0];
    D().S.x = sx; D().S.y = sy; D().act(0, 0); await sleep(60);
    const a = D().actions().find(a => a[0] === 'TAKE PAYLOAD'); check(!!a, 'beside the payload: TAKE PAYLOAD');
    a[2](); await sleep(60);
    check(D().S.have && !f.payload, 'taken from beside it: the ALARM goes (' + D().S.alarm + ')'); }
  SNK.stop(); await sleep(100);
` };
