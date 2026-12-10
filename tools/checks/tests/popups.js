// tools/checks/tests/popups.js: one popup system (Greg, 2026-12-10; docs/LAYOUT.md "Popups and messages"). Opens the
// popups and checks their frames (engine/render.js popupBox): the border drawn around the title and [X], never two
// marks in one cell (COLORS showed dashes through its title, 2026-11-30; THE KILN's recipe box did, 2026-12-10).
// Run by tools/test.js.
module.exports = { name: 'popups', body: `
  st.devAccess = true;
  // the frame's top row (the row with its title) as text, and the cells in it that hold two different marks
  let title = '';
  const frame = () => {
    const o = overlayTop(), cells = buildScene(performance.now(), true), at = {}, two = {};
    for (const c of cells) { const k = Math.round(c.cx) + ',' + Math.round(c.cy); if (at[k] && at[k] !== c.ch) two[k] = at[k] + c.ch; at[k] = c.ch; }
    const row = y => { let s = ''; for (let x = 0; x < L.wc; x++) s += at[x + ',' + y] || ' '; return s; };
    let y = 0; while (y < L.hc && !row(y).includes(title)) y++;
    return { id: o && o.id, top: y < L.hc ? row(y) : '', two: Object.keys(two).filter(k => +k.split(',')[1] === y).map(k => k + ' ' + two[k]) };
  };
  const look = (what, id, t) => {
    title = t; const f = frame();
    check(f.id === id, what + ': up (' + f.id + ')');
    check(!!f.top, what + ': its title in the top border');
    check(!f.two.length, what + ': no cell in its top border with two marks (' + f.two.slice(0, 4).join(', ') + ')');
  };

  // THE KILN's recipe box (an overlay since 2026-12-10)
  save.npu = null; save.kiln = null; save.divine = { G: 9, '0': 9, D: 9 };
  B.startRun('TH3W4LL', false); await settle('start'); await B.pick(st.lv.safe); await settle('public'); if (st.mode !== 'map') { B.toMap(); await settle('map'); }
  await enterNode(st.run.map[WALL.kiln]); await settle('kiln');
  st.kiln.pick = true; await sleep(100);
  look('THE KILN recipe box', 'kilnbox', '+- RECIPE -');
  check(frame().top.includes('[X]+'), 'THE KILN recipe box: [X] at the top right');
  { const n = buildScene(performance.now(), true).find(c => c.cx === 0 && c.cy === 0 && c.ch === 'N');   // (what's behind it dims: engine/render.js popupDim)
    check(n && n.col !== C.accent && n.col === mixHex(C.bg, C.accent, 1 - POPUP_DIM), 'THE KILN recipe box: the screen behind it dims (' + (n && n.col) + ')'); }
  st.kiln.pick = false;

  st.hkCard = { id: 'dialup', side: HACKERS.dialup.side, t0: performance.now() - 500 }; await sleep(100);
  look('a hacker card', 'hacker', '+- CREW ON THE LINE -'); st.hkCard = null;
  FEAT_QUEUE.push({ head: 'THE BOARD', lines: ['one.'] }, { head: 'FEAT', lines: ['two.'] }); await sleep(1500);
  look('a FEAT box', 'feat', '+- THE BOARD -'); check(frame().top.includes(' 1 of 2 -+'), 'a FEAT box: its count at the right');
  st.featBox = null; FEAT_QUEUE.length = 0;
  showAd(Object.keys(ADS)[0]); await sleep(200);
  look('an ad', 'ad', '+[ AD ]-'); check(/skip in \\d +\\+/.test(frame().top), 'an ad: its countdown');
  st.ad.t0 -= 60000; await sleep(100); look('an ad, closable', 'ad', '-[x]+'); st.ad = null;
  st.callBox = { who: 'dialup', lines: ['a call.'], t0: performance.now() - 3000 }; await sleep(100);
  look('a CALL', 'call', '+- CALL -'); st.callBox = null;
  st.g0dxStop = { why: 'a test.', used: 1, left: 2, sector: 1, corps: 0 }; await sleep(100);
  look("G0D.exe's stop card", 'g0dx', '+- G0D.exe OFFLINE -'); st.g0dxStop = null;
`, };
