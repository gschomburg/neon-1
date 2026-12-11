// NeoN+1 sneakernet/dev.js: SNEAKERNET's dev side: the DEV panel (dom.js's HTML) wired up and kept in step with the
// game (devSync, devPlace, devColors), the dev's floor jumps (goFloor, goRoof), the dev switches (show all, the stopped
// clock, TIMED: devSwitches, devCheat), and the HTML kit and SKILL TREE forms. Split out of sneakernet.js (code review F6).
// SNK.makeDev(K) (sneakernet/parts.js): from K, GAME, C, SW, MAP_Y, PALS, UIS, ROOT, GEN, $, main's verbs (toFloor, say,
// look, draw, devClass, setPal, nextUI, toggleClock, toggleTimed, newRun, the kit and tree forms' closeLoadouts, kitTab,
// customPick, buyNode, tickNode, openTree, closeTree, saveTree, setLoadout), and its changing lets as K.x: L, pal, ui,
// clockOff, devReveal, timed, treeMsg, TREE. Wires the panel up when made.
// Gives { goFloor, goRoof, devSync, devPlace, devColors, devSwitches, devCheat, setRun }.
// Loads before sneakernet.js.
'use strict';
NEON_FILES.push(['sneakernet/dev.js', 'v16.98']);
var SNK = window.SNK = window.SNK || {};

SNK.makeDev = (K) => {
const { GAME, C, SW, MAP_Y, PALS, UIS, ROOT, GEN, $, toFloor, say, look, draw, devClass, setPal, nextUI, toggleClock, toggleTimed, newRun,
  closeLoadouts, kitTab, customPick, buyNode, tickNode, openTree, closeTree, saveTree, setLoadout } = K;
let S = null;   // (the run: setRun)
function goFloor(i) {   // to another floor, at the stairs you'd come in by (down: its stairs up; up: its stairs down)
  if ((i === S.fi && !S.onRoof) || S.over) return;   // (on the roof, S.fi is still 0: F1 is somewhere to go)
  const n = S.floors[i], at0 = S.onRoof && n.roofAt ? n.roofAt : S.onRoof || i > S.fi ? n.up : n.down;
  toFloor(i, false, at0 || n.start);
  say('F' + (i + 1) + ': ' + n.name + '. (dev)', C.money); look(); draw();
}
// (dev) straight up to THE ROOF, at its stairs down
function goRoof() {
  if (S.onRoof || S.over || !S.roof) return;
  const n = toFloor(0, true, n => n.down);
  say('RF: ' + n.name + '. (dev)', C.money); look(); draw();
}
let devFloorList = '';   // (the floor dropdown's options, as last written)
function devSync() {   // the controls show the game as it is (keys and the game change things too)
  ROOT.classList.toggle('dev-job', !!SNK.job); devClass();   // (dom.js: a player's, not a dev's)
  const set = (id, k, v) => { if ($(id)[k] !== v) $(id)[k] = v; };   // (only on a change: an open dropdown stays open)
  set('dev-pal', 'value', String(K.pal)); set('dev-ui', 'value', String(K.ui)); set('dev-clock', 'checked', K.clockOff); set('dev-timed', 'checked', K.timed); set('dev-reveal', 'checked', K.devReveal);
  const fl = $('dev-floor'), want = S && S.floors.map((n, i) => '<option value="' + i + '">F' + (i + 1) + ' ' + n.name + '</option>').join('') + (S.roof ? '<option value="roof">RF THE ROOF</option>' : '');   // (THE ROOF too: goRoof. A set run has none)
  if (S && devFloorList !== want) { fl.innerHTML = want; devFloorList = want; }
  if (S) { set('dev-floor', 'value', S.onRoof ? 'roof' : String(S.fi)); set('dev-up', 'disabled', S.fi === 0); set('dev-down', 'disabled', S.fi === S.floors.length - 1); }
}
function devPlace() {
  const L = K.L;
  const side = L.ox >= 260, b = $('dev-btn'), p = $('dev');   // (room for the panel beside the game?)
  ROOT.classList.toggle('dev-side', side);
  for (const k of ['left', 'right', 'top', 'width', 'height']) { b.style[k] = ''; p.style[k] = ''; }
  if (side) return;   // (the CSS places them)
  const right = L.ox + SW * L.cw;
  b.style.right = (innerWidth - right) + 'px'; b.style.top = (L.oy + 37 * L.ch) + 'px'; b.style.height = L.ch + 'px';   // the footer's right end (free)
  p.style.left = L.ox + 'px'; p.style.width = (SW * L.cw) + 'px'; p.style.top = (L.oy + MAP_Y * L.ch) + 'px';             // across the map
}
function devColors() { const d = ROOT.style; for (const k of ['bg', 'dim', 'mid', 'text', 'accent', 'money', 'bright']) d.setProperty('--' + k, C[k]); }
$('dev-pal').innerHTML = PALS.map((k, i) => '<option value="' + i + '">' + GAME.PALETTES[k].name + '</option>').join('');
$('dev-ui').innerHTML = UIS.map((u, i) => '<option value="' + i + '">' + (i + 1) + ' ' + u.name + '</option>').join('');
$('dev-btn').addEventListener('click', () => { const p = $('dev'); p.hidden = !p.hidden; try { localStorage.setItem('neon.sneakernet.dev', p.hidden ? '0' : '1'); } catch (e) { /* private mode */ } devSync(); });
$('dev-pal').addEventListener('change', e => { setPal(+e.target.value); devColors(); draw(); });
$('dev-ui').addEventListener('change', e => { K.ui = +e.target.value - 1; nextUI(); });
$('dev-clock').addEventListener('change', () => toggleClock());
$('dev-timed').addEventListener('change', () => toggleTimed());
$('kit-list').addEventListener('click', ev => { const b = ev.target.closest('[data-kit]'); if (b) closeLoadouts(b.dataset.kit); });
$('kit-close').addEventListener('click', () => closeLoadouts());
for (const k of ['pre', 'custom']) $('kt-' + k).addEventListener('click', () => kitTab(k));
for (const [w, i] of [['p', 0], ['p', 1], ['g', 0], ['g', 1]]) $('kc-' + w + i).addEventListener('change', e => customPick(w, i, e.target.value));
$('kc-use').addEventListener('click', () => closeLoadouts('CUSTOM'));
$('dev-floor').addEventListener('change', e => e.target.value === 'roof' ? goRoof() : goFloor(+e.target.value));
$('dev-up').addEventListener('click', () => goFloor(S.fi - 1));
$('dev-down').addEventListener('click', () => goFloor(S.fi + 1));
$('dev-reveal').addEventListener('change', e => { K.devReveal = e.target.checked; devCheat(); look(); draw(); });
// the SKILL TREE (batch J)
$('tree-list').addEventListener('change', ev => { const b = ev.target.closest('[data-node]'); if (!b) return;
  if (GAME.rep) { K.treeMsg = b.checked ? buyNode(b.dataset.node) : 'bought is bought.'; openTree(); return; }   // (in the game: a tick buys, with REP; no taking back)
  tickNode(b.dataset.node, b.checked); openTree(); });
$('tree-close').addEventListener('click', closeTree);
$('dev-tree').addEventListener('click', openTree);
$('kit-tree').addEventListener('click', openTree);
$('dev-treeclear').addEventListener('click', () => { if (!confirm('reset the SKILL TREE? (REP back to 0, nothing owned)')) return; K.TREE = { rep: 0, owned: [] }; saveTree(); if (S && !S.training) { const g = S.gear; setLoadout(S.kit); S.gear = g; } say('the SKILL TREE is reset.', C.mid); draw(); });
$('dev-ep1').addEventListener('click', () => newRun('TRAINING'));   // (the set runs: also ?seed=TRAINING, ?seed=BBS)
$('dev-bbs').addEventListener('click', () => newRun('BBS'));
$('dev-exit').hidden = !GAME.done; $('dev-exit').addEventListener('click', () => SNK.stop());   // (in the game: back to it)
try { if (localStorage.getItem('neon.sneakernet.dev') === '1') $('dev').hidden = false; } catch (e) { /* private mode */ }
addEventListener('resize', devPlace);
// The dev switches (show all, the stopped clock, TIMED, a forced building) are off in the game's own runs (a job), and a
// run without one that has them on counts for nothing (S.cheat). Code review 2026-12-11 S2.
function devSwitches(job) {
  if (job) { K.clockOff = false; K.devReveal = false; K.timed = false; if (GEN.setBuilding) { GEN.setBuilding('auto'); GEN.setRingPick(false); } }
  else try { K.timed = localStorage.getItem('neon.sneakernet.timed') === '1'; } catch (e) { /* private mode */ }
}
function devCheat() { if (S && (K.clockOff || K.devReveal)) S.cheat = true; }
return { goFloor, goRoof, devSync, devPlace, devColors, devSwitches, devCheat, setRun: s => { S = s; } };
};
