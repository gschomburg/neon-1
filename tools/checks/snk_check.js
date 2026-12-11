// tools/checks/snk_check.js: SNEAKERNET's own checks (dist/sneakernet/), in the game. It opens the game headless, opens
// SNEAKERNET in it (engine/snk_host.js snkOpen), and checks that it builds floors for a run of seeds, plays some turns,
// its tools and passives, its room viewer, and paints in every palette (in the game's frame: snkPaint). It also builds a
// few seeds' floors in Node and checks Chrome built the same: a seed has to mean one floor anywhere (a random sort
// comparator once made them differ, so the Node stats and text dumps didn't match the browser).
// (Was lab_check.js, on the demo page dist/lab/sneakernet.html, till the merge retired it: step 6, 2026-11-28.)
// Run by tools/test.js; on its own: node tools/checks/snk_check.js
'use strict';
if (process.argv.slice(2).some(a => a === '-h' || a === '--help')) { console.log('usage: node tools/checks/snk_check.js   (SNEAKERNET in the game, headless; prints "snk ok" or what failed)'); process.exit(0); }
const fs = require('fs'), path = require('path'), vm = require('vm'), H = require('./harness.js');
const DIST = path.join(__dirname, '..', '..', 'dist');
// the seeds built in both Chrome and Node, and compared: their F2 and F3, as text
const SAME = ['SAME0', 'SAME1', 'MNHDB4', '9DM432', 'H3SDQ4'];
const floorsOf = D => SAME.map(sd => { D.newRun(sd); return D.S.floors.slice(1).map(fl => fl.t.map(row => row.join('')).join('\n')).join('\n--\n'); });

const driver = `
(async () => {
  const out = { fails: [], log: [] };
${H.pageBase}
  // the game boots, then SNEAKERNET opens in it (no run of the game's needed)
  for (let i = 0; i < 200 && !(window.__br && typeof snkOpen === 'function'); i++) await sleep(50);
  await sleep(600);
  snkOpen('LAB');
  for (let i = 0; i < 200 && !window.__demo; i++) await sleep(50);
  const D = window.__demo;
  if (!D) out.fails.push('the page never started');
  else try {
    // floors for a run of seeds, and some random turns on each
    for (let i = 0; i < 25; i++) {
      D.newRun('LAB' + i);
      for (let k = 0; k < 40 && !D.S.over; k++) { const d = [[1, 0], [-1, 0], [0, 1], [0, -1], [0, 0]][(i * 7 + k * 3) % 5]; D.act(d[0], d[1]); }
      if (D.S.floors.length !== 3) out.fails.push('LAB' + i + ': ' + D.S.floors.length + ' floors');
    }
    // the dev panel's floor jump and show all
    D.newRun('LABDEV'); D.goFloor(2); if (D.S.fi !== 2 || D.S.x !== D.S.floors[2].up.x) out.fails.push('dev floor: to F3 at its stairs up');
    document.getElementById('dev-up').click(); if (D.S.fi !== 1 || D.S.x !== D.S.floors[1].down.x) out.fails.push('dev UP: to F2 at its stairs down');
    document.getElementById('dev-down').click(); if (D.S.fi !== 2) out.fails.push('dev DOWN: to F3');
    // SOCK PUPPET from THE ROOF (code review 2026-12-11 D3): you land where the KO lay, on its floor, off the roof (F1
    // too: S.fi is 0 up there)
    for (const fi of [0, 1]) {
      D.newRun('LABEDGE'); D.pickLoadout(); const p = D.S.floors[fi].pats.find(q => !q.dead);
      if (!p) { out.fails.push('sock puppet: no patrol on F' + (fi + 1) + ' of LABEDGE'); continue; }
      const px = p.x, py = p.y; p.ko = 5; D.goRoof(); D.S.lastKO = { fi, p }; D.sockPuppet();
      if (D.S.onRoof || D.S.fi !== fi || D.S.x !== px || D.S.y !== py) out.fails.push('sock puppet from the roof to F' + (fi + 1) + ': ' + (D.S.onRoof ? 'still on the roof' : 'F' + (D.S.fi + 1) + ' at ' + D.S.x + ',' + D.S.y));
    }
    D.setReveal(true); if (!D.S.vis.flat().every(Boolean)) out.fails.push('dev show all: not every cell'); D.setReveal(false);
    // low cover: a desk hides you from a CAM only if you're right behind it; you see over it either way
    { const L = D.sight, fl = L.newFloor('T'); for (let x = 0; x < 12; x++) L.set(fl, x, 5, '.'); L.set(fl, 5, 5, 'd');
      if (L.losLow(fl, 0, 5, 6, 5)) out.fails.push('low cover: seen right behind a desk');
      if (!L.losLow(fl, 0, 5, 8, 5)) out.fails.push('low cover: hidden 3 cells behind a desk');
      if (!L.los(fl, 0, 5, 6, 5)) out.fails.push('low cover: you should see over a desk'); }
    // the BOX tool: a box where you stand, on plain floor; not on a door
    { D.newRun('LABBOX'); D.pickLoadout(); const f = D.S.floors[D.S.fi], o = (f.rooms || []).find(q => q.role !== 'closet'), c = o.cells.find(([x, y]) => f.t[y][x] === '.');
      D.S.gear = [{ key: 'box', n: 2 }]; D.S.x = c[0]; D.S.y = c[1]; D.useGear('box');
      if (f.t[c[1]][c[0]] !== 'X' || D.S.gear[0].n !== 1) out.fails.push('box tool: no box where you stood');
      const d = f.t.flatMap((row, y) => row.map((t, x) => [x, y, t])).find(([, , t]) => t === '+');
      if (d) { D.S.x = d[0]; D.S.y = d[1]; D.useGear('box'); if (f.t[d[1]][d[0]] !== '+' || D.S.gear[0].n !== 1) out.fails.push('box tool: a box on a door'); } }
    // the DRILL: through a room's wall and the empty space by a hall (a hall has no walls of its own), out onto the
    // hall; not spent when it would come out on nothing within reach (Greg, 2026-11-26)
    // (and its whole 5: across the hall and through the wall past it, into the next room)
    { const ways = [[1, 0], [-1, 0], [0, 1], [0, -1]]; let hit = null, dud = null, across = null;
      for (let s = 0; s < 20 && !(hit && dud && across); s++) { D.newRun('LABDRILL' + s); D.pickLoadout(); const f = D.S.floors[D.S.fi], T = (x, y) => (f.t[y] || [])[x];
        for (let y = 1; y < f.t.length - 1 && !(hit && dud && across); y++) for (let x = 1; x < f.t[0].length - 1; x++) for (const [i, j] of ways) {
          if (T(x, y) !== '.' || f.halls.has(x + ',' + y)) continue;
          if (!hit && T(x + i, y + j) === '#' && T(x + i * 2, y + j * 2) === ' ' && f.halls.has((x + i * 3) + ',' + (y + j * 3))) hit = { s, x, y, i, j };
          if (!across && T(x + i, y + j) === '#') { const line = [1, 2, 3, 4, 5].map(k => [x + i * k, y + j * k]), kind = ([a, b]) => f.halls.has(a + ',' + b) ? 'H' : [' ', '#'].includes(T(a, b)) ? 'w' : T(a, b) === '.' ? 'r' : 'x';
            const k = line.map(kind).join(''), m = /^w+H+w+r/.exec(k); if (m && !k.slice(0, m[0].length).includes('x')) across = { s, x, y, i, j, far: m[0].length - 2 }; }
          if (!dud && T(x + i, y + j) === '#' && [2, 3, 4, 5, 6].every(k => [' ', '#', undefined].includes(T(x + i * k, y + j * k)))) dud = { s, x, y, i, j };
        } }
      const go = c => { D.newRun('LABDRILL' + c.s); D.pickLoadout(); D.S.gear = [{ key: 'drill', n: 2 }]; D.S.x = c.x; D.S.y = c.y; D.useGear('drill'); D.act(c.i, c.j); return D.S.floors[D.S.fi]; };
      if (!hit) out.fails.push('drill: no seed with a room wall by a hall');
      else { const f = go(hit); if (f.t[hit.y + hit.j][hit.x + hit.i] !== '.' || f.t[hit.y + hit.j * 2][hit.x + hit.i * 2] !== '.' || D.S.gear[0].n !== 1) out.fails.push('drill: not through a room wall onto the hall'); }
      if (!across) out.fails.push('drill: no seed with a hall and a room past it within 5');
      else { const f = go(across), c = [across.x + across.i * (across.far + 1), across.y + across.j * (across.far + 1)]; if (f.t[c[1]][c[0]] !== '.') out.fails.push('drill: stopped at the hall, not through the wall past it'); }
      if (dud) { const f = go(dud); if (f.t[dud.y + dud.j][dud.x + dud.i] !== '#' || D.S.gear[0].n !== 2) out.fails.push('drill: dug into nothing'); } }
    // THE SORTING HUB (forced): a 'sorter' room, 3 or more belts, each with an end in it, none sharing a cell
    { D.setBuilding('sorting', false);
      try { for (let s = 0; s < 6; s++) { D.newRun('LABHUB' + s); const f = D.S.floors[1], hub = (f.rooms || []).find(o => o.type === 'sorter'), seen = new Set();
        if (f.building !== 'sorting' || !hub) { out.fails.push('sorting hub LABHUB' + s + ': no hub (' + f.building + ')'); continue; }
        if (f.belts.length < 3) out.fails.push('sorting hub LABHUB' + s + ': ' + f.belts.length + ' belts');
        for (const b of f.belts) { const [a, z] = [b.cells[0], b.cells[b.cells.length - 1]];
          if (!hub.set.has(a + '') && !hub.set.has(z + '')) out.fails.push('sorting hub LABHUB' + s + ': a belt with no end in the hub');
          for (const c of b.cells) { if (seen.has(c + '')) out.fails.push('sorting hub LABHUB' + s + ': belts cross'); seen.add(c + ''); } } } }
      finally { D.setBuilding('auto', false); } }
    // GRAPPLE LVL 2 in THE TRASH (Greg, 2026-11-26): aim it anywhere in the room, tap the chute's end: up to F2's
    // chute. Without LVL 2 the tap is only a look. (MAP_Y 8: the board's first row, as the page has it)
    { let done = false;
      for (let s = 0; s < 12 && !done; s++) for (const l2 of [true, false]) {
        D.newRun('LABCLIMB' + s); D.pickLoadout(); const f3 = D.S.floors[2], f2 = D.S.floors[1];
        if (!f3.trashRoom || !f2.t.some(row => row.includes('K'))) break;
        const c = f3.trashRoom.cells.find(([x, y]) => f3.t[y][x] === '.' && !(x === f3.trash.x && y === f3.trash.y)); if (!c) break;
        D.goFloor(2); D.S.lvl2 = l2 ? { quick: true } : {}; D.S.gear = [{ key: 'grapple', n: 2 }]; D.S.x = c[0]; D.S.y = c[1];
        D.useGear('grapple'); D.mapTap({ x: f3.trash.x, y: f3.trash.y + 8 });
        if (l2 && (D.S.fi !== 1 || f2.t[D.S.y][D.S.x] !== 'K' || D.S.gear[0].n !== 1)) out.fails.push('grapple LVL 2: no climb up the chute from THE TRASH');
        if (!l2 && D.S.fi !== 2) out.fails.push('grapple LVL 1: climbed the chute');
        if (!l2) done = true;
      }
      if (!done) out.fails.push('grapple: no seed with THE TRASH and a chute above'); }
    // LVL 2 per tree (Greg, 2026-11-27): a tree's LVL 2 is its own tools'; FLARE, NOISE and MED KIT level with your
    // first LVL 2 in any tree (S.lvl2.basic). MED KIT: +1 INT, +2 at LVL 2.
    for (const [l2, want] of [[{}, 1], [{ quick: true }, 1], [{ quick: true, basic: true }, 2]]) {
      D.newRun('LABMED'); D.pickLoadout(); D.S.lvl2 = l2; D.S.gear = [{ key: 'medkit', n: 1 }]; D.S.int = 1; D.S.intMax = 5;
      D.useGear('medkit');
      if (D.S.int !== 1 + want) out.fails.push('med kit at LVL 2 ' + JSON.stringify(l2) + ': +' + (D.S.int - 1) + ' INT, not +' + want);
    }
    // a tool at LVL 2 reads so (Greg, 2026-11-27): MED KIT+ and its +2 tip once any tree has a row 3 buy (here QUICK's
    // DEADBOLT, NPR, with what it needs); before, the plain name, and its text says what LVL 2 would do
    { const keep = D.tree.TREE;
      D.tree.TREE = { rep: 0, owned: [] }; const [n0, t0, d0] = D.itemText('medkit');
      D.tree.TREE = { rep: 0, owned: ['NPN', 'NPP', 'NPZ', 'NPR'] }; const [n1, t1, d1] = D.itemText('medkit');
      D.tree.TREE = keep;
      if (n0 !== 'MED KIT' || !d0.includes('LVL 2: +2 INT')) out.fails.push('med kit at LVL 1 reads: ' + n0 + ' / ' + d0);
      if (n1 !== 'MED KIT+' || t1 !== '+2 INT' || !d1.includes('LVL 2 (yours)')) out.fails.push('med kit at LVL 2 reads: ' + n1 + ' / ' + t1 + ' / ' + d1); }
    // the LVL 2s that do something new (Greg, 2026-11-27), each with and without its tree's LVL 2, in ACTIONS:
    // CHARGE lays a MINE that a patrol sets off; ROPE climbs back up; BOX picks up a box. And one plain number: ADRENAL.
    const act = (label) => { const a = D.actions().find(x => x[0] === label); if (a) a[2](); return !!a; };
    const plain = (f) => { for (let y = 1; y < f.t.length - 1; y++) for (let x = 1; x < f.t[0].length - 1; x++) if (f.t[y][x] === '.' && !(f.stations && f.stations.get(x + ',' + y)) && !(f.beltAt && f.beltAt.has(x + ',' + y)) && !f.pats.some(p => p.x === x && p.y === y)) return [x, y]; };
    for (const on of [true, false]) {
      // CHARGE: lay it, walk off, a patrol held on it: it blows, the patrol's gone
      D.newRun('LABMINE'); D.pickLoadout(); let f = D.S.floors[D.S.fi]; D.S.lvl2 = on ? { tough: true } : {}; D.S.gear = [{ key: 'frag', n: 2 }];
      if (act('LAY A MINE') !== on) out.fails.push('charge LVL ' + (on ? 2 : 1) + ': LAY A MINE ' + (on ? 'missing' : 'offered'));
      if (on) {
        const m = f.mines && f.mines[0], p = f.pats.find(q => !q.dead && !q.sysop);
        if (!m || D.S.gear[0].n !== 1) out.fails.push('charge LVL 2: no mine laid, or no charge spent');
        else if (p) { const far = plain(f); D.S.x = far[0]; D.S.y = far[1]; p.x = m.x; p.y = m.y; p.stun = 3; D.act(0, 0);
          if ((f.mines || []).length || !p.dead) out.fails.push('charge LVL 2: a patrol on the mine and it did not go off'); }
      }
      // ROPE: down a floor, and back up it
      D.newRun('LABROPE'); D.pickLoadout(); const x0 = D.S.x, y0 = D.S.y, fi0 = D.S.fi; D.S.lvl2 = on ? { quick: true } : {}; D.S.gear = [{ key: 'rope', n: 1 }];
      D.useGear('rope');
      if (D.S.fi !== fi0 + 1) out.fails.push('rope: not down a floor');
      else if (act('CLIMB ROPE') !== on) out.fails.push('rope LVL ' + (on ? 2 : 1) + ': CLIMB ROPE ' + (on ? 'missing' : 'offered'));
      else if (on && (D.S.fi !== fi0 || D.S.x !== x0 || D.S.y !== y0)) out.fails.push('rope LVL 2: not back up where you cut the hole');
      // BOX: fold it out on plain floor, then pick it up again
      D.newRun('LABBOX'); D.pickLoadout(); f = D.S.floors[D.S.fi]; { const c = plain(f); D.S.x = c[0]; D.S.y = c[1]; }
      D.S.lvl2 = on ? { hidden: true } : {}; D.S.gear = [{ key: 'box', n: 1 }]; D.useGear('box');
      if (f.t[D.S.y][D.S.x] !== 'X') out.fails.push('box: not folded out');
      else if (act('PICK UP BOX') !== on) out.fails.push('box LVL ' + (on ? 2 : 1) + ': PICK UP BOX ' + (on ? 'missing' : 'offered'));
      else if (on && (f.t[D.S.y][D.S.x] !== '.' || D.S.gear[0].n !== 1)) out.fails.push('box LVL 2: picked up, but not back in your tools');
      // OFF THE EDGE (Greg, 2026-11-27): a ROPE at LVL 2, walked off THE ROOF's open edge: out, not a fall; a GRAPPLE
      // at LVL 2 zipped at it, the same, with its last one
      for (const key of ['rope', 'grapple']) {
        D.newRun('LABEDGE'); D.pickLoadout(); D.goRoof(); const r = D.S.roof; let spot = null;
        for (let y = 1; y < r.t.length - 1 && !spot; y++) for (let x = 1; x < r.t[0].length - 1 && !spot; x++) if (r.t[y][x] === 'o') for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const c = r.t[y - dy] && r.t[y - dy][x - dx]; if (c === '.' && !spot) spot = [x - dx, y - dy, dx, dy]; }
        if (!spot) { out.fails.push('edge: no open edge with floor beside it on LABEDGE'); break; }
        D.S.x = spot[0]; D.S.y = spot[1]; D.S.lvl2 = on ? { quick: true } : {}; D.S.gear = [{ key, n: 1 }];
        if (key === 'grapple') { if (!on) continue; D.useGear('grapple'); }
        D.act(spot[2], spot[3]);
        const out0 = D.S.over && D.S.over.head;
        if (on && (!out0 || out0 === 'F E L L')) out.fails.push(key + ' LVL 2 off the edge: ' + (out0 || 'still on the roof'));
        if (!on && out0 !== 'F E L L') out.fails.push('rope LVL 1 off the edge: ' + (out0 || 'still on the roof') + ', not a fall');
      }
      // ADRENAL: 5 turns, 8 at LVL 2 (a turn may have gone by)
      D.newRun('LABADR'); D.pickLoadout(); D.S.lvl2 = on ? { quick: true } : {}; D.S.gear = [{ key: 'adren', n: 1 }]; D.useGear('adren');
      if (on ? D.S.adren < 7 : D.S.adren > 5) out.fails.push('adrenal LVL ' + (on ? 2 : 1) + ': ' + D.S.adren + ' turns');
    }
    // LOADING SCREEN (Greg, 2026-11-26): a stairs you've seen is a live camera. From F2's stairs up, its stairs down
    // are out of view till seen (as a FLEA would see them); seen, in view with it, not without
    for (const on of [true, false]) { D.newRun('LABLOAD'); D.pickLoadout(); D.goFloor(1); D.givePassives(on ? ['NPW'] : []); const f = D.S.floors[1];
      if (D.S.vis[f.down.y][f.down.x]) { out.fails.push('loading screen: the stairs down of LABLOAD in sight from the start (pick another seed)'); break; }
      f.seen[f.down.y][f.down.x] = true; D.givePassives(on ? ['NPW'] : []);
      if (!!D.S.vis[f.down.y][f.down.x] !== on) out.fails.push('loading screen ' + (on ? 'on: a seen stairs out of view' : 'off: a seen stairs in view')); }
    // GLITCH: a PRESSURE TILE doesn't feel you (no ALERT, still armed); without it, it clicks
    for (const g of [true, false]) { D.newRun('LABTILE'); D.pickLoadout(); D.givePassives(g ? ['NPK'] : []); const f = D.S.floors[D.S.fi];
      const d = [[1, 0], [-1, 0], [0, 1], [0, -1]].find(([i, j]) => f.t[D.S.y + j] && f.t[D.S.y + j][D.S.x + i] === '.');
      const k = (D.S.x + d[0]) + ',' + (D.S.y + d[1]); f.ptiles = new Map([[k, { armed: true, known: false }]]); const h0 = D.S.heat || 0; D.act(d[0], d[1]);
      const t = f.ptiles.get(k); if (g ? !t.armed || (D.S.heat || 0) > h0 : t.armed) out.fails.push('pressure tile ' + (g ? 'with' : 'without') + ' GLITCH: wrong'); }
    // SHADOW's blackout: stepped into a lit room, it's dark; 6 waits on, lit again
    for (const fi of [0, 1]) { let f, c;   // (F1, then F2; a few seeds till one has a lit room you're not in)
      for (let s = 0; s < 10 && !c; s++) { D.newRun('LABSHADOW' + s); D.pickLoadout(); if (fi) D.goFloor(fi); D.givePassives(['NPJ']); f = D.S.floors[D.S.fi];
        const o = (f.rooms || []).find(q => (q.lit || f.litAll) && q.role !== 'closet' && !q.set.has(D.S.x + ',' + D.S.y)); c = o && o.cells.find(([x, y]) => f.t[y][x] === '.'); }
      if (!c) out.fails.push('shadow: no lit room on F' + (fi + 1) + ' in 10 seeds');
      else { D.S.x = c[0]; D.S.y = c[1]; D.act(0, 0);
        if (!(f.out && f.out.has(c + ''))) out.fails.push('shadow: the lit room didn\\'t go dark');
        for (let k = 0; k < 6 && !D.S.over; k++) D.act(0, 0);
        if (!D.S.over && f.out && f.out.has(c + '')) out.fails.push('shadow: still dark after 6 turns'); } }
    // the room viewer: every room type and shape takes in at least one copy over a few seeds (a fill that never takes
    // there means the viewer's sizes or doors don't suit it any more), and every pick in the viewer's list draws
    { const keys = Object.keys(D.VIEW_ROOMS).map(k => 'room:' + k).concat(Object.keys(D.VIEW_SHAPES).map(k => 'shape:' + k));
      for (const key of keys) if (![0, 1, 2, 3].some(i => D.roomSheet('LABROOM' + i, key).took > 0)) out.fails.push('room viewer: ' + key + ' never took');
      D.openViewer(); const sel = document.getElementById('v-floor');
      for (const o of [...sel.options]) { sel.value = o.value; D.viewerShow(); }
      document.getElementById('v-close').click(); out.log.push(keys.length + ' room views, ' + sel.options.length + ' viewer picks'); }
    // the same seeds built here, for the Node side to compare
    const SAME = ${JSON.stringify(SAME)};
    out.same = (${floorsOf.toString()})(D);
    // every palette draws
    for (let p = 0; p < D.PALS.length; p++) { D.setPal(p); snkPaint(); }   // (in the game it paints in the game's frame)
    out.log.push(D.PALS.length + ' palettes');
  } catch (e) { out.fails.push('threw: ' + (e.stack || e.message)); }
  out.errors = (window.__errs || []).slice(0, 10);
  report(out);
})();
`;

// SNEAKERNET's code (dist/sneakernet/) run in Node, with stand-ins for the page, to build the same seeds. It's booted
// with a stub host: the game's palette and effects, and the rest of engine/snk_host.js snkHost's fields as stand-ins
// (a canvas, the grid, the input router, the save, REP, the record). SNEAKERNET always has a host (code review F11).
function nodeFloors() {
  const snk = path.join(DIST, 'sneakernet'), js = [...fs.readFileSync(path.join(DIST, 'index.html'), 'utf8').matchAll(/<script src="sneakernet\/([^"?]+)/g)].map(m => m[1]).map(p => fs.readFileSync(path.join(snk, p), 'utf8')).join('\n') + '\nSNK.boot(HOST);';   // (the order the pages load them)
  const noop = () => {}, g = new Proxy({}, { get: (t, k) => k in t ? t[k] : noop, set: (t, k, v) => (t[k] = v, true) });
  const el = () => ({ getContext: () => g, style: {}, addEventListener: noop, classList: { toggle: noop }, closest: () => null, options: [], set innerHTML(v) {}, hidden: true });
  Object.assign(global, {
    document: { getElementById: el, querySelector: el, fonts: null, documentElement: { style: { setProperty: noop } }, body: { style: {}, classList: { toggle: noop }, appendChild: noop }, createElement: el },
    window: global, innerWidth: 390, innerHeight: 844, addEventListener: noop, location: { search: '' },
    localStorage: { getItem: () => null, setItem: noop }, requestAnimationFrame: noop, NEON_FILES: [],   // (its dev panel's own settings)
  });
  const dist = DIST;
  for (const p of ['data/palettes.js', 'engine/core.js', 'data/fx.js', 'engine/fx.js']) vm.runInThisContext(fs.readFileSync(path.join(dist, p), 'utf8'));
  global.__hostStubs = { canvas: el(), layout: () => ({ fs: 16, cw: 9.6, chh: 20, ox: 0, oy: 0 }), font: () => '16px monospace', input: noop,
    store: { load: () => ({ help: 1 }), save: noop }, rep: { have: () => 0, spend: () => false }, tally: noop, deny: noop, shake: noop, box: noop, menu: noop, done: noop };
  vm.runInThisContext('var HOST = Object.assign({ get C() { return C; }, PALETTES, CHIPS, applyPalette, mixHex, FX }, __hostStubs); window.hkInk = () => C.text;');
  vm.runInThisContext(js);
  return floorsOf(global.__demo);
}

(async () => {
  const r = await H.runPage(H.testPage(H.GAME, driver, { key: 'snkcheck' }), { ms: 90000, size: '390,844' });
  const bad = r.error ? [r.error] : r.fails.concat(r.errors);
  if (!r.error) { const mine = nodeFloors(); SAME.forEach((sd, i) => { if (mine[i] !== (r.same || [])[i]) bad.push('seed ' + sd + ': Chrome and Node built different floors'); });
    // the generator on its own (sneakernet/gen.js, no SNEAKERNET booted: the editor's way) builds the same: F2, F3 as a
    // run makes them (newRun: then a second payload, now and then, on F2)
    const G = global.SNK.makeGen();
    SAME.forEach((sd, i) => { const f2 = G.floorGen(sd, 2, false), f3 = G.floorGen(sd, 3, true); G.secondPayload(sd, f2);
      const alone = [f2, f3].map(fl => fl.t.map(row => row.join('')).join('\n')).join('\n--\n');
      if (alone !== mine[i]) bad.push('seed ' + sd + ': the generator on its own built different floors'); }); }
  if (bad.length) { console.log('snk FAILED:\n  ' + bad.join('\n  ')); process.exit(1); }
  console.log('snk ok: in the game, 25 seeds, ' + r.log.join(', '));
})();
