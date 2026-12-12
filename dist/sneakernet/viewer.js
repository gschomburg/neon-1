// NeoN+1 sneakernet/viewer.js: the floor viewer (Greg, 2026-11-23), a dev page over SNEAKERNET, split out of
// sneakernet.js (code review F6). One generated floor at a time, as big as the window lets it be: the whole floor as the
// generator made it (patrols at their start, with their walks; CAM cones; ducts), its seed and counts under it. ◄ ► (or
// the arrow keys, or a swipe) slide to the floor before or after; past the last one there's always a new one. To find
// what the generator gets wrong; each find becomes a check it runs (docs/SNEAKERNET.md). PLAY IT starts that seed on
// that floor. Its HTML is dom.js's (#viewer); it wires it up when made.
// SNK.makeViewer(K) (sneakernet/parts.js) gives { V, viewerShow, openViewer, closeViewer, viewerStep, toggleLabels,
// setBuilding, setRun }. From K: GEN, LOOK, C (the palette), $, newSeed, newRun, goFloor, goRoof, say. The run (S): setRun.
// Loads before sneakernet.js.
'use strict';
NEON_FILES.push(['sneakernet/viewer.js', 'v17.00']);
var SNK = window.SNK = window.SNK || {};

SNK.makeViewer = (K) => {
  const { GEN, LOOK, C, $, newSeed, newRun, goFloor, goRoof, say } = K;
  let S = null;   // (the run: setRun)
  const { VIEW_PICKS, SET_FLOORS, SET_BLD, viewFloor, MW, MH, CHAR_W, LINE_H, ROOM_TYPES, BUILDINGS } = GEN;
  const V = { seeds: [], i: 0, labels: true };
  try { V.labels = localStorage.getItem('neon.sneakernet.vlabels') !== 'off'; } catch (e) { /* private mode */ }
  // the viewer's picture: the game's palette, V.labels, the caption's size
  const drawFloorCard = (cvs, f, fs) => LOOK.drawFloorCard(cvs, f, fs, C, V.labels, parseFloat(getComputedStyle($('v-cap')).fontSize) || 14);
  function toggleLabels() {
    V.labels = !V.labels; $('v-labels').textContent = V.labels ? 'LABELS ON' : 'LABELS OFF';
    try { localStorage.setItem('neon.sneakernet.vlabels', V.labels ? 'on' : 'off'); } catch (e) { /* private mode */ }
    viewerShow();
  }
  // the viewer's list: the floors (in the page), then the set pieces, the rooms and the shapes
  { const og = (label, opts) => '<optgroup label="' + label + '">' + opts.map(([v, t]) => '<option value="' + v + '">' + t + '</option>').join('') + '</optgroup>';   // (the picks: gen.js VIEW_PICKS)
    $('v-floor').innerHTML = VIEW_PICKS.map(([label, opts]) => label === 'FLOORS' ? opts.map(([v, t]) => '<option value="' + v + '">' + t + '</option>').join('') : og(label, opts)).join(''); }
  function viewerShow() {
    const v = $('v-floor').value, setF = SET_FLOORS[v];   // (a set floor: the same every time, no seed)
    const rk = /^(room|shape):/.test(v) ? v : null;   // (the room viewer)
    $('v-title').textContent = rk ? 'ROOM VIEWER' : 'FLOOR VIEWER'; $('v-count').hidden = !rk; $('v-bld').hidden = !!rk || v === 'ring' || !!SET_BLD[v]; $('v-play').disabled = !!rk;
    while (V.i >= V.seeds.length) V.seeds.push(newSeed());   // (past the last: a new one)
    const seed = V.seeds[V.i], stage = document.querySelector('#viewer .v-stage');
    const fl = viewFloor(seed, v, $('v-count').value);   // (gen.js: as a run builds it; a building's piece, that building)
    // as big as fits: the stage less the two arrows
    const w = stage.clientWidth - 2 * 46 - 12, h = stage.clientHeight - 12;
    drawFloorCard($('v-cvs'), fl, Math.max(6, Math.min(w / (MW * CHAR_W), h / (MH * LINE_H))));
    if (rk) {
      const [kind, k] = rk.split(':');
      $('v-cap').innerHTML = (V.i + 1) + ' · <b>' + seed + '</b> · <b>' + fl.name + '</b>' + (kind === 'room' ? ': ' + ROOM_TYPES[k][1] : '') + ' · ' + fl.rooms.length + ' rooms, ' + fl.took + ' took' +
        (fl.cams.length ? ' · cams ' + fl.cams.length : '') + (fl.stations.size ? ' · stations ' + fl.stations.size : '') + (fl.belts.length ? ' · belts ' + fl.belts.length : '');
      $('v-prev').disabled = V.i === 0; return;
    }
    if (v === 'ring') {
      $('v-cap').innerHTML = (V.i + 1) + ' · <b>' + seed + '</b> · <b>THE RING</b> (F1, 1 run in 4) · cams ' + fl.cams.length + ' · the patrol: the ' + fl.ringPatrol + ' ring' +
        ' · ' + (fl.arm ? 'a spinning SCANNER' : 'a wall SCANNER') + ' · stations ' + fl.stations.size + ' · ducts ' + fl.ducts.length + (fl.belts.length ? ' · ' + (fl.belts.length > 1 ? fl.belts.length + ' belts' : 'a belt') : '') + ' · the way ' + Math.max(0, fl.route.length - 1) + ' steps';
      $('v-prev').disabled = V.i === 0; return;
    }
    if (setF) {
      $('v-cap').innerHTML = '<b>' + fl.name + '</b> · set by hand: the same every time · rooms ' + fl.rooms.length + ' · cams ' + fl.cams.length + ' · units ' + fl.pats.length +
        ' · ducts ' + fl.ducts.length + ' · signs ' + fl.signs.size + ' · the way ' + Math.max(0, fl.route.length - 1) + ' steps';
      $('v-prev').disabled = true; return;
    }
    fl.rooms = fl.rooms || [];   // (F1 as THE RING: set by hand, no room list)
    $('v-cap').innerHTML = (V.i + 1) + ' · <b>' + seed + '</b> · rooms ' + fl.rooms.length + ' · cams ' + fl.cams.length + ' · patrols ' + fl.pats.length +
      ' · ducts ' + fl.ducts.length + ' · junctions ' + (fl.junc ? fl.junc.size : 0) + ' · staff ' + (fl.crowd || []).length + (fl.payload2 ? ' · <b>a second payload</b>' : '') +
      ' · the way ' + Math.max(0, fl.route.length - 1) + ' steps' +
      ' · shapes ' + Object.entries(fl.rooms.reduce((m, o) => (m[o.big ? 'big ' + o.shape : o.shape] = (m[o.big ? 'big ' + o.shape : o.shape] || 0) + 1, m), {})).map(([k, v]) => v + ' ' + k).join(', ') + ' · ' + (fl.roof ? 'THE ROOF: ' + fl.roofKind.toUpperCase() : fl.building ? BUILDINGS[fl.building].name : 'THE RING (set by hand)') + (GEN.buildingPick === 'auto' ? '' : ' (set)') + (fl.order == null ? '' : ' · order ' + fl.order + (fl.order >= 0.9 ? ' (orderly)' : fl.order <= 0.1 ? ' (messy)' : ' (mixed)'));
    $('v-prev').disabled = V.i === 0;
  }
  function openViewer() { if (!V.seeds.length) V.seeds.push(newSeed()); $('viewer').hidden = false; viewerShow(); }
  function closeViewer() { $('viewer').hidden = true; }
  const viewerStep = d => { V.i = Math.max(0, V.i + d); viewerShow(); };
  $('dev-viewer').addEventListener('click', openViewer);
  $('v-prev').addEventListener('click', () => viewerStep(-1));
  $('v-next').addEventListener('click', () => viewerStep(1));
  $('v-floor').addEventListener('change', viewerShow);
  // the building: AUTO (the seed picks) or one of BUILDINGS, for the viewer and for a new run (the dev panel rebuilds
  // the run you're in on its seed, and keeps your floor)
  const bldOpts = '<option value="auto">AUTO</option>' + Object.entries(BUILDINGS).map(([k, b]) => '<option value="' + k + '">' + b.name + '</option>').join('');
  $('dev-bld').innerHTML = bldOpts; $('v-bld').innerHTML = bldOpts;
  function setBuilding(v, rerun) {
    GEN.setBuilding(v); $('dev-bld').value = v; $('v-bld').value = v;
    if (rerun && S) { const fi = S.fi; newRun(S.seed); if (fi) goFloor(fi); say('building: ' + (v === 'auto' ? 'AUTO (the seed picks)' : BUILDINGS[v].name) + '.', C.money); }
  }
  $('dev-bld').addEventListener('change', e => setBuilding(e.target.value, true));
  $('v-bld').addEventListener('change', e => { setBuilding(e.target.value, false); viewerShow(); });
  $('v-reroll').addEventListener('click', () => { V.seeds[V.i] = newSeed(); viewerShow(); });
  $('v-labels').addEventListener('click', toggleLabels);
  $('v-labels').textContent = V.labels ? 'LABELS ON' : 'LABELS OFF';
  $('v-count').addEventListener('change', viewerShow);
  $('v-play').addEventListener('click', () => { const v = $('v-floor').value, n = +v; closeViewer();
    if (v === 'ring') { GEN.setRingPick(true); try { newRun(V.seeds[V.i]); } finally { GEN.setRingPick(false); } return; }   // (that seed, its F1 THE RING)
    if (SET_BLD[v]) { setBuilding(SET_BLD[v], false); newRun(V.seeds[V.i]); goFloor(v === 'layer' ? 2 : 1); return; }
    if (SET_FLOORS[v]) { newRun(v.startsWith('ep1') ? 'TRAINING' : 'BBS'); if (v === 'ep1b' || v === 'office') goFloor(1); return; }   // (a set floor: its run, on that floor)
    newRun(V.seeds[V.i]); if (n === 4) goRoof(); else goFloor(n - 1); });   // (4: THE ROOF)
  $('v-close').addEventListener('click', closeViewer);
  { let sx = null;   // a swipe on the floor: left for the next, right for the one before
    $('v-cvs').addEventListener('pointerdown', e => { sx = e.clientX; });
    $('v-cvs').addEventListener('pointerup', e => { if (sx == null) return; const dx = e.clientX - sx; sx = null; if (Math.abs(dx) > 40) viewerStep(dx < 0 ? 1 : -1); }); }
  addEventListener('resize', () => { if (!$('viewer').hidden) viewerShow(); });
  return { setRun: s => { S = s; }, V, viewerShow, openViewer, closeViewer, viewerStep, toggleLabels, setBuilding };
};
