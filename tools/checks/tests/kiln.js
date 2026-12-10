// tools/checks/tests/kiln.js: THE KILN's screen, THE WHEEL (engine/kiln_view.js, engine/kiln.js, data/kiln.js): a
// letter flies to a spot you can see and lights it, a plain G types the DIVINE G, what the recipe doesn't take is
// refused, the wheel spins, the recipe box, FIRE's music, THE TAKE screen. Run by tools/test.js.
module.exports = { name: 'kiln', body: `
  st.devAccess = true;
  save.npu = null; save.kiln = null; save.divine = { G: 9, '0': 9, D: 9 };
  B.startRun('TH3W4LL', false); await settle('start'); await B.pick(st.lv.safe); await settle('public'); if (st.mode !== 'map') { B.toMap(); await settle('map'); }
  await enterNode(st.run.map[WALL.kiln]); await settle('kiln');
  const k = st.kiln, W = k.W;
  check(st.mode === 'kiln' && W.spots.length === kwNeed(KILN_RECIPES.NPU) && W.mesh.gear, 'THE WHEEL: 27 spots on geared BELTS');
  check(kwKeys(KILN_RECIPES.NPU).join('') === 'G0D', 'the recipe reads G 0 D');
  await sleep(100);

  // a letter you can see: it flies there, then it's lit
  const ch = kwWanted(W)[0], before = divineHave(ch);
  check(!!ch && kilnPut(ch) && k.flies.length === 1 && divineHave(ch) === before - 1, 'a letter you can see: off its key, in flight');
  await sleep(KILN.fly + 150);
  check(!k.flies.length && kwCount(W) === 1 && save.kiln.at.length === 1 && /welded/.test(st.msg), 'it lands, welded in, and the save says where');

  // a plain key: G types the DIVINE G; X isn't in the recipe
  const g0 = divineHave('G'), r0 = W.rot;
  kilnLetter('X');
  check(/doesn't take X/.test(st.msg) && kwCount(W) === 1, "X: the NPU doesn't take it");
  W.rot = r0;
  const p = kwPick(W, 'G');
  if (p.spot) { kilnLetter('G'); check(divineHave('G') === g0 - 1, 'a plain G types the DIVINE G'); }
  else { kilnLetter('G'); check(/spin it/.test(st.msg) && divineHave('G') === g0, 'no G facing you: spin it, nothing spent'); }

  // it spins: on its own, by the arrows, and a flick
  const r1 = W.rot; await sleep(300);
  check(W.rot > r1, 'it turns on its own');
  const r2 = W.rot; kwArrow(W, 1); check(W.rot - r2 >= KILN.spin.arrow - 0.01, 'an arrow turns it');
  kwDrag(W, 3, 0.02); check(Math.abs(W.w) > KILN.spin.idle * 2, 'a flick whirls it');

  // ENTER before it's full: refused; the recipe box
  kilnEnter(); check(!k.fire && /not yet/.test(st.msg), 'ENTER, not full: not yet');
  k.pick = true; await sleep(80); check(hits.some(h => h.id === 'kilrec_NPU'), 'the recipe box lists the NPU');
  { const o = overlayTop();   // (an overlay: it takes the keys and taps while it's up; engine/scene.js OVERLAYS)
    check(o && o.id === 'kilnbox' && !hits.some(h => h.kind === 'benchkey'), 'the recipe box is an overlay: the keyboard takes no taps under it');
    const r0 = W.rot; o.key('arrowleft'); check(W.rot === r0 && k.pick, 'an arrow under it: the wheel stays still');
    o.key('enter'); check(!k.pick && k.rec === KILN_RECIPES.NPU, 'ENTER on the NPU (the one in it): closes it');
    k.pick = true; await sleep(80); o.tap(null); check(!k.pick, 'a tap off it closes it'); }

  // FIRE: the music goes up a level; then THE TAKE screen and its TAKE button
  kilnFillAll(); check(kwFull(W) && kilnFull(), 'all lit');
  kilnEnter(); await sleep(100);
  { const m = gameMusicState(); check(k.fire && m.song === MUSIC_FOR.kiln && m.level === 2, 'FIRE: its track, a level up'); }
  await sleep(kilnFireMs() + KILN.takeIn * 1000 + 300);
  check(k.done && npuMade() && hits.some(h => h.id === 'kiltake'), 'THE TAKE screen: the big TAKE button');
  check(kilnTakeLines(k).every(l => l.text.length <= 36), "its lines fit a phone's 36 columns");
  hits.find(h => h.id === 'kiltake').onTap();
  check(!k.done && kwCount(k.W) === 0 && kilnCanLeave(), 'TAKE: an empty wheel, and you can leave');
  kilnLeave(); await settle('left');
  save.npu = null; save.kiln = null; save.divine = null;
` };
