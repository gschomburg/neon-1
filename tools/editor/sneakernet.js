// ---------------- SNEAKERNET: its floor viewer, in the editor (the merge's step 7; docs/SNEAKERNET.md "For the merge:
// the tools come too") ----------------
// One generated floor at a time, as the in-game viewer shows it (SNEAKERNET's DEV panel), with no game running: the
// generator (dist/sneakernet/gen.js SNK.makeGen) builds it and look.js (SNK.makeLook) draws it, in one of the game's
// palettes (SNK.palOf). The picks are the in-game viewer's (VIEW_PICKS): F1-F3 and THE ROOF for a seed, the set floors,
// the set pieces, every room type and room shape. [<] [>] (or the arrow keys) step through seeds, a new one past the
// last; [ PLAY IT ] opens that seed in SNEAKERNET in the game frame (engine/editor.js TEST.snk). Read-only: nothing here
// writes a file.
(() => {
  'use strict';
  const { $, toGame, esc } = NEON_ED;
  if (typeof SNK === 'undefined' || !SNK.makeGen || !SNK.makeLook) { $('#sCap').textContent = "Couldn't load ../dist/sneakernet/ (gen.js, look.js)."; return; }
  const G = SNK.makeGen(), LK = SNK.makeLook(G), PD = window.NEON_PALETTES || { palettes: {}, chips: {} };
  const KEY = 'neon.editor.snk';
  const S = { seeds: [], i: 0, pick: '2', bld: 'auto', count: 'auto', pal: Object.keys(PD.palettes)[0], labels: true };
  try { Object.assign(S, JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) { /* none yet, or private mode */ }
  if (!PD.palettes[S.pal]) S.pal = Object.keys(PD.palettes)[0];
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify({ seeds: S.seeds.slice(-50), i: Math.min(S.i, 49), pick: S.pick, bld: S.bld, count: S.count, pal: S.pal, labels: S.labels })); } catch (e) { /* private mode */ } };
  const newSeed = () => Array.from({ length: 6 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(Math.random() * 32)]).join('');
  // the controls
  const opt = (v, t) => `<option value="${esc(v)}">${esc(t)}</option>`;
  $('#sPick').innerHTML = G.VIEW_PICKS.map(([label, opts]) => `<optgroup label="${esc(label)}">${opts.map(([v, t]) => opt(v, t)).join('')}</optgroup>`).join('');
  $('#sBld').innerHTML = opt('auto', 'AUTO (the seed picks)') + Object.entries(G.BUILDINGS).map(([k, b]) => opt(k, b.name)).join('');
  $('#sCount').innerHTML = opt('auto', 'AUTO') + [1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => opt(n, n + (n > 1 ? ' copies' : ' copy'))).join('');
  $('#sPal').innerHTML = Object.entries(PD.palettes).map(([k, p]) => opt(k, p.name || k)).join('');
  const sync = () => { $('#sPick').value = S.pick; $('#sBld').value = S.bld; $('#sCount').value = S.count; $('#sPal').value = S.pal; $('#sLabels').checked = S.labels; };
  // a pick's kind: a seed's floor, a set floor (no seed), a room sheet
  const isRoom = v => /^(room|shape):/.test(v), isSet = v => !!G.SET_FLOORS[v];
  function show() {
    if (!document.body.classList.contains('mode-snk')) return;
    while (S.i >= S.seeds.length) S.seeds.push(newSeed());
    const seed = S.seeds[S.i], v = S.pick, room = isRoom(v), set = isSet(v);
    $('#sSeed').value = seed;
    $('#sBld').disabled = room || set || v === 'ring' || !!G.SET_BLD[v]; $('#sCount').hidden = !room; $('#sPrev').disabled = S.i === 0;
    $('#sPlay').disabled = room;
    let fl;
    G.setBuilding(S.bld);   // (as a run with that building: PLAY IT sends it too)
    try { fl = G.viewFloor(seed, v, S.count === 'auto' ? 'auto' : +S.count); } catch (e) { $('#sCap').textContent = 'the generator threw: ' + e.message; return; } finally { G.setBuilding('auto'); }
    const stage = $('#sStage'), w = stage.clientWidth - 16, h = stage.clientHeight - 16;
    const fs = Math.max(6, Math.min(w / (G.MW * G.CHAR_W), h / (G.MH * G.LINE_H)));
    LK.drawFloorCard($('#sCvs'), fl, fs, SNK.palOf(PD.palettes[S.pal], PD.chips), S.labels, Math.max(10, Math.round(fs * 0.8)));
    // the caption: the counts the in-game viewer gives
    const n = (a, w) => a ? a + ' ' + w : null, rooms = fl.rooms || [];
    const shapes = Object.entries(rooms.reduce((m, o) => { const k = o.big ? 'big ' + o.shape : o.shape; if (k) m[k] = (m[k] || 0) + 1; return m; }, {})).map(([k, c]) => c + ' ' + k).join(', ');
    const bits = [
      set ? '<b>' + esc(fl.name) + '</b> · set by hand, the same every time' : '<b>' + esc(seed) + '</b> · <b>' + esc(fl.name || '') + '</b>',
      room ? fl.took + ' of ' + rooms.length + ' took' : n(rooms.length, 'rooms'),
      n((fl.cams || []).length, 'cams'), n((fl.pats || []).length, 'units'), n((fl.ducts || []).length, 'ducts'), n(fl.stations ? fl.stations.size : 0, 'stations'),
      n((fl.crowd || []).length, 'staff'), fl.payload2 ? '<b>a second payload</b>' : null,
      fl.route && fl.route.length ? 'the way ' + (fl.route.length - 1) + ' steps' : null,
      !room && fl.building && G.BUILDINGS[fl.building] ? 'building: ' + esc(G.BUILDINGS[fl.building].name) + (S.bld !== 'auto' ? ' (set)' : '') : fl.roof ? 'THE ROOF: ' + esc(String(fl.roofKind || '').toUpperCase()) : null,
      !room && shapes ? 'shapes: ' + esc(shapes) : null,
    ].filter(Boolean);
    $('#sCap').innerHTML = (set ? '' : (S.i + 1) + ' · ') + bits.join(' · ');
    keep();
  }
  const step = d => { S.i = Math.max(0, S.i + d); show(); };
  $('#sPrev').onclick = () => step(-1); $('#sNext').onclick = () => step(1);
  $('#sNew').onclick = () => { S.seeds.push(newSeed()); S.i = S.seeds.length - 1; show(); };
  $('#sSeed').onchange = e => { const v = e.target.value.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, ''); if (!v) return; S.seeds.splice(S.i + 1, 0, v); S.i++; show(); };
  $('#sPick').onchange = e => { S.pick = e.target.value; show(); };
  $('#sBld').onchange = e => { S.bld = e.target.value; show(); };
  $('#sCount').onchange = e => { S.count = e.target.value; show(); };
  $('#sPal').onchange = e => { S.pal = e.target.value; show(); };
  $('#sLabels').onchange = e => { S.labels = e.target.checked; show(); };
  // PLAY IT: that seed in SNEAKERNET, in the game frame (its building too, if one's set; a set floor plays its set run)
  $('#sPlay').onclick = () => { const v = S.pick, seed = /^ep1/.test(v) ? 'TRAINING' : v === 'mall' || v === 'office' ? 'BBS' : S.seeds[S.i];
    toGame({ type: 'test', act: 'snk', seed, bld: G.SET_BLD[v] || S.bld }); };
  // the arrow keys step seeds (not while typing in a field)
  addEventListener('keydown', e => {
    if (!document.body.classList.contains('mode-snk') || e.altKey || e.ctrlKey || e.metaKey || /^(INPUT|SELECT|TEXTAREA)$/.test((e.target && e.target.tagName) || '')) return;
    if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); } else if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
  });
  document.addEventListener('neon-mode', e => { if (e.detail === 'snk') requestAnimationFrame(show); });
  new ResizeObserver(() => show()).observe($('#sStage'));
  sync();
  // (for a check: tools/checks/tests/editor_snk.js)
  window.NEON_ED.snk = { S, show, G };
})();
