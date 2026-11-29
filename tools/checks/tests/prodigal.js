// tools/checks/tests/prodigal.js: PRODIGAL's new art (Greg, 2026-11-29): the trace's floors walked with fog of war
// (engine/scene_floor.js), the CAM dying, the wires' pulses, the face pinned with the upload on it, the mold going.
// Run by tools/test.js; with --log it prints the frames as text.
module.exports = { name: 'prodigal', body: `
  B.startRun('PRODTEST', false); await settle('start'); await B.pick(st.lv.safe); await settle('public'); if (st.mode !== 'map') { B.toMap(); await settle('map'); }
  const frames = QUEST_SCENES.prodigal;
  const grid = cells => { const rows = Array.from({ length: L.hc }, () => Array(L.wc).fill(' ')); for (const c of cells) { const x = Math.round(c.cx), y = Math.round(c.cy); if (y >= 0 && y < L.hc && x >= 0 && x < L.wc) rows[y][x] = c.ch; } return rows.map(r => r.join('').replace(/\\s+$/, '')); };
  const at = (i, ms, up) => { const sc = st.qScene; sc.i = i; sc.t0 = performance.now() - ms; if (up != null) { sc.up = performance.now() - up; sc.upI = i; } sc.cam = null; return grid(buildScene(performance.now())); };
  const show = (what, g) => { say('---- ' + what); for (const l of g) if (l.trim()) say(l); };
  const has = (g, s) => g.some(l => l.includes(s));
  const onFloor = (g, ch) => g.some(l => l.includes('·') && l.includes(ch));   // (on a floor's rows, not in the text)
  playScene('prodigal');
  const fl = frames.map((f, i) => [f, i]).filter(([f]) => f.pic && f.pic.layers && f.pic.layers.some(l => l.floor)).map(([, i]) => i);
  check(fl.length === 3, 'three floors: ' + fl.length);
  // floor 1: at the start only the trace's line in and what's near them; later the room, and the CAM dead
  const s0 = at(fl[0], 200), s1 = at(fl[0], 2400), s2 = at(fl[0], 60000), cam = frames[fl[0]].pic.layers[0].floor.cam;
  show('floor 1, start', s0); show('floor 1, walking', s1); show('floor 1, done', s2);
  check(s0.some(l => /:P/.test(l)) && !has(s0, '▼'), 'floor 1: POPS in, the stairs still in the dark');
  check(has(s2, '¢') && cam && cam.dies, 'floor 1: the CAM seen, and it dies');
  check(onFloor(s1, 'P') && onFloor(s2, 'P') && onFloor(s2, '@'), 'floor 1: done, they wait by the stairs');
  // till the next floor comes up: then they've gone down (floorDraw's gone)
  { const ly = frames[fl[0]].pic.layers[0], src = SCENE_ART.prodigal.layers['trace v2'], marks = [];
    const kit = gone => { marks.length = 0; floorDraw({ ly, src, t: Infinity, now: 0, put: (x, y, ch) => marks.push(ch), bg: () => {}, rowY: y => y, inView: () => true, x0: 0, r0: 0, r1: 99, taken: new Set(), col: 'accent', gone }); return marks.join(''); };
    check(/P/.test(kit(false)) && /@/.test(kit(false)), 'floor 1: they wait on the stairs');
    check(!/[P@]/.test(kit(true)), 'floor 1: the next floor up, they are gone'); }
  check(floorMs(frames[fl[0]].pic.layers[0], SCENE_ART.prodigal.layers['trace v2']) > 3000, 'floor 1: the walk takes its time');
  show('floor 2, done', at(fl[1], 60000));
  const f3 = at(fl[2], 60000); show('floor 3, done', f3);
  check(onFloor(f3, 'd') && onFloor(f3, 'P') && onFloor(f3, '@'), 'floor 3: the two of you by d0g');
  // the slab, then the face with the upload in it
  const slab = frames.findIndex(f => f.pic && f.pic.layers.some(l => l.n === 'dog'));
  show('slab', at(slab, 60000));
  const k = frames.findIndex(f => f.upload);
  check(frames[k].pic && frames[k].pic.pin, 'the upload is on the pinned face');
  const u0 = at(k, 60000), u1 = at(k, 60000, UPLOAD.ms * 0.2);
  show('face, before the upload', u0); show('face, uploading', u1);
  check(has(u1, 'uploading') && has(u1, String(Math.round(uploadFill(0.2) * 100)).padStart(3, '0')), 'the 000 counts the upload');
  // the lines after it take its text's place; the mold goes by the end
  const mid = frames.findIndex(f => f.look && f.look.mmold && f.look.mmold.fade >= 0.5);
  show('the mold going (fade ' + frames[mid].look.mmold.fade + ')', at(mid, 60000));
  const last = frames.length - 1, e = at(last, 60000); show('the end', e);
  check(!has(e, 'restore routines') && has(e, 'knows your face'), 'the last line in the pinned slot');
  check(has(e, '(o)') || has(e, '(@)'), 'the face still up at the end');
  const moldIn = g => g.join('').split('%').length - 1;
  check(moldIn(e) < moldIn(u0), 'the mold goes: ' + moldIn(u0) + ' -> ' + moldIn(e));
  st.qScene = null;
` };
