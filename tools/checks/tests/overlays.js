// tools/checks/tests/overlays.js: the boxes over the game (OVERLAYS, engine/scene.js) take input in the same order they draw.
module.exports = { name: 'overlays', body: `
  await startMap('OVERTEST');
  check(overlayTop() === null, 'nothing up at the start');
  queueCall('pops', ['one', 'two']); for (let i = 0; i < 60 && !st.callBox; i++) await sleep(100);
  const up = overlayTop();
  check(up && up.id === 'call', 'a CALL comes up and takes input: ' + (up && up.id));
  st.ad = { fake: true };
  check(overlayTop() && overlayTop().id === 'ad', 'an ad hides the CALL and takes input');
  st.dev = true; check(overlayTop() === null, 'nothing takes input under the dev menu'); st.dev = false;
  st.ad = null;
  playScene('disc'); await sleep(300);
  check(overlayTop() && overlayTop().id === 'scene', 'a scene is on top of a CALL: ' + (overlayTop() && overlayTop().id));
  // a scene over an open CALL: the CALL comes back after it, onClose and all (code review I12)
  st.qScene = null; st.callBox = null; CALL_QUEUE.length = 0;
  let closed = 0;
  queueCall('pops', ['cut off'], null, () => closed++); for (let i = 0; i < 60 && !st.callBox; i++) await sleep(100);
  check(st.callBox && st.callBox.lines[0] === 'cut off', 'the CALL is up');
  playScene('disc');
  check(!st.callBox && CALL_QUEUE[0] && CALL_QUEUE[0].lines[0] === 'cut off', 'a scene puts it back at the front of the queue');
  sceneEnd(); for (let i = 0; i < 80 && !st.callBox; i++) await sleep(100);
  check(st.callBox && st.callBox.lines[0] === 'cut off', 'after the scene it comes up again');
  callClose(); check(closed === 1, 'and its onClose runs when it closes (' + closed + ')');
  // a SECTOR EVENT card waiting for the map's climb takes no input till it can draw (code review I8)
  st.qScene = null; st.callBox = null; CALL_QUEUE.length = 0;
  const ev = Object.keys(SECTOR_EVENTS)[0];
  st.evCard = { ev, ev2: null, sector: st.run.sector, again: true, t0: null };
  st.transitioning = true;
  check(!overlayTop() || overlayTop().id !== 'event', 'mid-climb: the waiting card takes nothing (' + (overlayTop() && overlayTop().id) + ')');
  st.transitioning = false; await sleep(100);
  check(overlayTop() && overlayTop().id === 'event' && st.evCard.t0 != null, 'on the map: it shows and takes input');
  closeEventCard();
` };
