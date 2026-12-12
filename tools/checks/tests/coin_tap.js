// tools/checks/tests/coin_tap.js: a COIN FLIP coin opened with the C key goes away when a tap picks a node (code
// review I9: it stayed up over the next layer's pick). Real pointer events on the canvas, through the router.
// Run by tools/test.js.
module.exports = { name: 'coin_tap', body: `
  await settle();
  save.ads = false;
  B.startRun('COINTAP', false); await settle('start'); quiet();
  await waitLayer();
  const ptr = (type, x, y) => cv.dispatchEvent(new PointerEvent(type, { clientX: x, clientY: y, bubbles: true, pointerType: 'mouse' }));
  const lv = st.lv, i = lv.tiles.findIndex(t => t.state === 'closed'), j = lv.tiles.findIndex((t, k) => k !== i && t.state === 'closed');
  check(st.mode === 'play' && i >= 0, 'in a layer, two nodes (' + i + ', ' + j + ')');
  st.coin = { i: j, faces: [0, 1], side: null, at: performance.now(), below: false };   // (what coinOpen leaves: C on the hovered node)
  const c = tileCenter(lv.tiles[i]);
  ptr('pointerdown', c.x, c.y); ptr('pointerup', c.x, c.y);
  check(!st.coin, 'the tap put the coin away');
  check(lv.tiles[i].state !== 'closed' || st.sel === i || st.busy || st.lv !== lv, 'and the tap went on to the node (sel ' + st.sel + ')');
  // mid-flip, a tap leaves it alone
  st.coin = { i: j, faces: [0, 1], side: 0, at: performance.now(), below: false, flipAt: performance.now() };
  ptr('pointerdown', c.x, c.y); ptr('pointerup', c.x, c.y);
  check(st.coin && st.coin.flipAt, 'mid-flip: the coin stays');
  st.coin = null;
` };
