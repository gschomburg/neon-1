// NeoN+1 engine/input.js: Pause, the keyboard cursor, pointer and keyboard input.
'use strict';
NEON_FILES.push(['engine/input.js', 'v16.97']);

// ---------------- Pause menu ----------------
// the NeoN+1 name in the header or Esc during a run. Stops clocks. Abandon goes to the title.
function togglePause() {
  if (st.dev) return;
  if (!st.pause && ((!st.run && !st.snk) || st.busy || st.transitioning || st.wipe)) { Sound.deny(); return; }   // (SNEAKERNET: its own menu, run or not: engine/snk_host.js snkPauseLines)
  st.pause = !st.pause;
  st.abandonArmed = false;
  st.kbFocus = null;
  st.boardStart = performance.now();
  Sound.ui();
}

const toggleEffects = () => { save.effects = save.effects === 'full' ? 'reduced' : 'full'; persist(); Sound.ui(); };
const toggleTapMode = () => { save.tapMode = save.tapMode === 'two' ? 'one' : 'two'; persist(); Sound.ui(); };

// Audio controls (settings + pause menu): on/off and an 8-step volume bar each.
const toggleMusic = () => { save.musicOn = !save.musicOn; persist(); Sound.levels(); Sound.ui(); };
const nudgeVol = (k, d) => { save[k] = clamp(Math.round((save[k] + d) * 8) / 8, 0, 1); persist(); Sound.levels(); Sound.ui(); };
const volBar = v => '#'.repeat(Math.round(v * 8)) + '-'.repeat(8 - Math.round(v * 8));
function audioLines(X, prefix) {   // ((M), (N): their keys, engine/input.js gameKey. Greg, 2026-12-02)
  X({ text: `[ music: ${save.musicOn ? 'ON ' : 'OFF'} (M) ]`, id: prefix + 'mus', onTap: toggleMusic });
  X({ gap: 1, row: [
    { text: 'vol' }, { text: '[-]', id: prefix + 'mvd', onTap: () => nudgeVol('musicVol', -1 / 8) },
    { text: volBar(save.musicVol), col: save.musicOn ? C.accent : C.dim },
    { text: '[+]', id: prefix + 'mvu', onTap: () => nudgeVol('musicVol', 1 / 8) },
  ] });
  X({ text: `[ effects sound: ${save.muted ? 'OFF' : 'ON '} (N) ]`, id: prefix + 'sfx', onTap: toggleMute });
  X({ gap: 1, row: [
    { text: 'vol' }, { text: '[-]', id: prefix + 'svd', onTap: () => nudgeVol('sfxVol', -1 / 8) },
    { text: volBar(save.sfxVol), col: save.muted ? C.dim : C.accent },
    { text: '[+]', id: prefix + 'svu', onTap: () => nudgeVol('sfxVol', 1 / 8) },
  ] });
}

function pauseLines() {
  if (st.pause === 'loot') return lootLines();   // the LOOT bag (engine/loot.js) is a pause too
  if (st.snk) return snkPauseLines();   // SNEAKERNET's (engine/snk_host.js): its settings and LEAVE
  const lines = [];
  const T = (text, col = C.text) => lines.push({ text, col });
  const B = (text, id, onTap) => lines.push({ text, id, onTap });
  const run = st.run;
  T('PAUSED', C.accent);
  T(`layer ${pad2(run.depth)}   corps ${run.corps}   cr ${run.credits}`, C.text);
  T(`seed ${run.seed}${run.practice ? '  (practice)' : ''}`, C.mid);
  T('');
  lines.push({ box: true, text: 'R E S U M E', id: 'resume', onTap: togglePause, minW: 22 });
  T('');
  settingRows(ln => lines.push(ln), 'p');   // (engine/menus.js: the settings' rows)
  if ((save.deck || shellDev()) && !benchTutOn()) B('[ SHELL ]', 'pshell', () => { togglePause(); shellOpen(); });   // THE SHELL (engine/shell.js): how a phone opens it (a keyboard: `)
  audioLines(ln => lines.push(ln), 'p_');
  T('');
  if (benchTutOn()) { B('[ END TRAINING ]', 'abandon', benchTutQuit); T('back to the bench as it was.', C.dim); return lines; }   // the WORKBENCH training (engine/tutorial.js): no run to abandon
  B(st.abandonArmed ? '[ TAP AGAIN TO ABANDON ]' : '[ ABANDON RUN ]', 'abandon', abandonRun);
  T(st.abandonArmed ? 'the run ends here.' : 'abandoned runs are not scored.', st.abandonArmed ? C.danger : C.dim);
  return lines;
}

function abandonRun() {
  if (!st.abandonArmed) { st.abandonArmed = true; Sound.deny(); return; }
  dropRun(st.run);   // (engine/runend.js: the quest's DISC lost, the history line)
  st.pause = false; st.abandonArmed = false; st.timer = null;
  swapTo(showTitle);
}

// ---------------- Keyboard cursor ----------------
// Buttons and list rows: move through them in reading order.
function moveFocus(d) {
  const list = st.focusables;
  if (!list.length) return;
  let i = list.findIndex(f => f.id === st.kbFocus);
  const edge = i >= 0 && ((d > 0 && i === list.length - 1) || (d < 0 && i === 0)) || (i >= 0 && list[i + d] && /^dev(up|dn)$/.test(list[i + d].id));
  if (st.dev && st.devScroll && edge && st.devScroll(d)) return;
  i = i < 0 ? (d > 0 ? 0 : list.length - 1) : (i + d + list.length) % list.length;
  st.kbFocus = list[i].id;
  st.hoverBtn = st.kbFocus;
  Sound.tick();
}

// Grid: jump to the nearest open tile in the arrow's direction.
function moveTileCursor(k) {
  const lv = st.lv;
  if (st.busy) return;
  const open = lv.tiles.map((t, i) => [t, i]).filter(([t]) => t.state === 'closed');
  if (!open.length) return;
  st.kbGrid = true;
  const cur = lv.tiles[st.hover];
  if (!cur || cur.state !== 'closed') {
    // Start at the tile nearest the middle of the grid.
    const mx = (lv.cols - 1) / 2, my = (lv.rows - 1) / 2;
    open.sort((a, b) => Math.hypot(a[0].col - mx, a[0].row - my) - Math.hypot(b[0].col - mx, b[0].row - my));
    st.hover = open[0][1];
    Sound.tick();
    return;
  }
  const [dx, dy] = { arrowleft: [-1, 0], arrowright: [1, 0], arrowup: [0, -1], arrowdown: [0, 1] }[k];
  let best = -1, bestScore = Infinity;
  for (const [t, i] of open) {
    if (t === cur) continue;
    const vx = t.col - cur.col, vy = t.row - cur.row;
    const along = vx * dx + vy * dy;
    if (along <= 0) continue;
    const score = along + Math.abs(vx * dy - vy * dx) * 2;
    if (score < bestScore) { bestScore = score; best = i; }
  }
  if (best >= 0) { st.hover = best; Sound.tick(); }
  if (st.mp && lv.tiles[st.hover]) { const { tx, ty } = tileOrigin(lv.tiles[st.hover]); mpSendCursor(tx + 3, ty + 2); }
}

// Map: step through the nodes you can pick next.
function moveMapCursor(k) {
  const run = st.run;
  const avail = availableNodes().slice().sort((a, b) => run.map[a].lane - run.map[b].lane);
  if (!avail.length) return;
  const mv = st.mapView;
  if (mv && mv.sector !== run.sector) { mv.sector = run.sector; mv.target = sectorViewRow(run.sector); }   // back to where you are
  const d = k === 'arrowleft' || k === 'arrowup' ? -1 : 1;
  const i = avail.indexOf(st.mapSel);
  st.mapSel = avail[i < 0 ? 0 : (i + d + avail.length) % avail.length];
  Sound.ui();
}

// ---------------- Input ----------------
// What the wheel / swipe scrolls: the dev menu while it's open, else the screen.
const activeScroll = () => st.dev ? st.devScroll : st.scroll;

function hitAt(x, y, from = 0) {   // from: skip the hits before it (what's under an overlay: overlayHits, engine/scene.js)
  for (let k = hits.length - 1; k >= from; k--) {
    const h = hits[k];
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
  }
  return null;
}

// Older Safari (before iOS 13) has no pointer events: turn touches (and mouse) into the
// pointer events below, so taps, holds and drags work the same.
if (!window.PointerEvent) {
  const fire = (type, x, y, kind, buttons) => {
    const ev = document.createEvent('Event');
    ev.initEvent(type, true, true);
    Object.assign(ev, { clientX: x, clientY: y, pointerType: kind, buttons });
    cv.dispatchEvent(ev);
  };
  let last = null;
  const touch = (type, buttons) => e => {
    const t = e.changedTouches[0];
    if (!t) return;
    e.preventDefault();   // no page scroll / zoom, and no copycat mouse events after
    last = t;
    fire(type, t.clientX, t.clientY, 'touch', buttons);
  };
  cv.addEventListener('touchstart', touch('pointerdown', 1), { passive: false });
  cv.addEventListener('touchmove', touch('pointermove', 1), { passive: false });
  cv.addEventListener('touchend', touch('pointerup', 0), { passive: false });
  cv.addEventListener('touchcancel', () => { if (last) fire('pointercancel', last.clientX, last.clientY, 'touch', 0); });
  cv.addEventListener('mousedown', e => fire('pointerdown', e.clientX, e.clientY, 'mouse', 1));
  cv.addEventListener('mousemove', e => fire('pointermove', e.clientX, e.clientY, 'mouse', e.buttons));
  cv.addEventListener('mouseup', e => fire('pointerup', e.clientX, e.clientY, 'mouse', 0));
}

// ---------------- The input router ----------------
// Every tap and key goes through one stack of layers, top first (Greg, 2026-11-28: the merge's lesson,
// docs/notes/2026-11-28-big-addon-lessons.md). A layer: { name, z, on(), down(e), move(e), up(e), cancel(e), wheel(e),
// key(e, k) }, each handler optional. The first layer that's on and has a handler for the event takes it, and it goes no
// further, unless the handler returns 'pass'. A big mode (SNEAKERNET: engine/snk_host.js host.input) adds a layer
// instead of listeners of its own and lines in the game's chain. The game's own chain (below: gameDown, gameKey...) is
// the bottom layer; the menu and the overlays are still in it, so a mode's layer is off while either is up.
const INPUT_LAYERS = [];
function inputLayer(layer) {
  const i = INPUT_LAYERS.findIndex(l => l.name === layer.name);
  if (i >= 0) INPUT_LAYERS.splice(i, 1);   // (the same name again: it replaces the old one)
  INPUT_LAYERS.push(layer); INPUT_LAYERS.sort((a, b) => (b.z || 0) - (a.z || 0));
  return layer;
}
function inputRoute(kind, e) {
  if (kind === 'down' || kind === 'key') { st.lastInput = performance.now(); Sound.init(); }   // (the pet falls asleep when you're idle)
  const k = kind === 'key' ? e.key.toLowerCase() : null;
  for (const l of INPUT_LAYERS) {
    if (!l[kind] || (l.on && !l.on())) continue;
    if (l[kind](e, k) !== 'pass') return;
  }
}
// the layers above the game's: another tab has the game (a tap or Enter takes it back: engine/save.js), THE SHELL (its
// keys are its own: engine/shell.js; its prompt is HTML, so a tap on the canvas is off it: it closes THE SHELL and goes
// no further, the NeoN+1 button too. Nothing under it gets a tap, a drag or a wheel. Esc closes it with the prompt
// unfocused. Greg, 2026-12-11: code review I5)
inputLayer({ name: 'away', z: 100, on: () => TABS.away, down: () => tabsTake(), key: (e, k) => { if (k === 'enter' || k === ' ') tabsTake(); } });
let shellTap = false;   // (the tap that closed it: its lift goes no further either)
inputLayer({ name: 'shell', z: 90, on: () => st.shell || shellTap, down: () => { shellTap = true; shellClose(); }, move: () => {}, up: () => { shellTap = false; }, cancel: () => { shellTap = false; },
  wheel: e => e.preventDefault(), key: (e, k) => { if (k === 'escape' && st.shell) shellClose(); else if (!st.shell) return 'pass'; } });
// the game's own chain, at the bottom
inputLayer({ name: 'game', z: 0, down: e => gameDown(e), move: e => gameMove(e), up: e => gameUp(e), cancel: e => gameCancel(e), wheel: e => gameWheel(e), key: e => gameKey(e) });
cv.addEventListener('pointerdown', e => inputRoute('down', e));
cv.addEventListener('pointermove', e => inputRoute('move', e));
cv.addEventListener('pointerup', e => inputRoute('up', e));
cv.addEventListener('pointercancel', e => inputRoute('cancel', e));
cv.addEventListener('wheel', e => inputRoute('wheel', e), { passive: false });
document.addEventListener('keydown', e => inputRoute('key', e));

function gameDown(e) {
  Field.blur();   // tapping anywhere else finishes typing (phones don't always do this)
  if (st.boot && !st.dev) { introTap(hitAt(...ptXY(e))); return; }   // the intro: LOGIN, skip ahead, its buttons (engine/intro.js)
  { const o = overlayTop(); if (o) return o.tap(hitAt(...ptXY(e), overlayHits)); }
  // (above: an ad, a card, a box, a scene: the top one takes the tap; OVERLAYS, engine/scene.js)
  if (st.mode === 'fish' && !st.dev && !st.pause && g0dxOn()) g0dxPause('paused: you took over.');   // G0D.exe at the pier: your tap takes over (engine/g0dexe.js)
  if (st.mode === 'fish' && !st.dev && !st.pause && fishPointer('down', e)) return;   // the PIER (engine/fishing.js)
  if (st.bench && benchPointer('down', e)) return;   // the WORKBENCH keyboard and slots (engine/bench.js)
  if (st.intro) { st.intro.skip = true; return; }   // tap skips a corp intro
  if (st.g0dFake && !st.pause) { g0dFakeSkip(); return; }   // the fake win: the same (and its rewards screen takes no taps)
  if (st.g0dDie && st.mode === 'g0ddie' && !st.pause) { g0dDieSkip(); return; }   // G0D dying: the same
  if (st.g0dEnd && st.mode === 'g0dend' && !st.pause) { g0dEndTap(); return; }   // the collapse: skip it, then the ending card goes on
  if (st.bossIntro) { st.bossIntro.skip = true; return; }   // ...and a boss entrance
  let h = hitAt(...ptXY(e));
  if (st.mode === 'g0df' && !st.pause && !st.dev && !st.wipe && !(h && h.kind === 'btn')) { const [px, py] = ptXY(e); if (g0dfTap((px - L.ox) / L.cw, (py - L.oy) / L.chh)) return; }   // the G0D prototype takes board taps
  if (st.tut && st.tut.pop && !st.pause && !st.dev && tutTap(h)) return;   // the training run's popup (POPS)
  if (st.hint && st.hint.pop && !st.pause && !st.dev && hintTap(h)) return;   // a hint (b0y's [b]: engine/callouts.js showHint)
  if (h && h.kind === 'tile' && upsideMirror()) {   // UPSIDE boss: it lands on the mirrored node (the one lit up as you point)
    h = { kind: 'tile', i: upsideLand(st.lv, h.i) };   // (its own node when the mirror can't take it)
  }
  st.drag = activeScroll() ? { y: e.clientY } : null;
  // Ignore taps during a wipe, except the header buttons.
  if (st.wipe && !(h && (h.id === 'snd' || h.id === 'dev'))) return;
  // While paused, only buttons respond.
  if (st.pause && h && h.kind !== 'btn') return;
  if (!h) {
    if (st.mode === 'play' && !st.dev && !st.pause && !st.busy && corpHas('boardTap')) {   // a corp that takes taps anywhere on its board (CERBERUS: digging)
      const [px, py] = ptXY(e), cx = Math.floor((px - L.ox) / L.cw), cy = Math.floor((py - L.oy) / L.chh);
      if (cy >= BOARD_Y && cy < BOARD_Y + L.gh && st.corp.def.boardTap(cx, cy)) return;
    }
    if (st.mode === 'play' && !st.dev && !st.pause && st.moldFx && st.moldFx.heavy) {   // the deep M0LD: a tap on it digs (engine/heaven.js)
      const [px, py] = ptXY(e), cx = Math.floor((px - L.ox) / L.cw), cy = Math.floor((py - L.oy) / L.chh);
      if (cy >= BOARD_Y && cy < BOARD_Y + L.gh && moldDig(cx, cy)) return;
    }
    if (st.mode === 'map' && !st.dev && !st.pause) { st.mapSel = null; st.mapPeek = null; }
    st.selItem = -1; st.selMod = -1;
    return;
  }
  // G0D.exe is playing: a tap of your own on the game takes over (it pauses; its own gear switches it: engine/g0dexe.js)
  if (g0dxOn() && !st.pause && !st.dev && (['tile', 'cell', 'node', 'peek', 'mod'].includes(h.kind) || (h.kind === 'item' && st.run.items[h.i] && st.run.items[h.i].key !== 'g0dexe'))) g0dxPause('paused: you took over.');
  // its own gear, while it plays: one tap pauses it, in two-tap mode too (Greg, 2026-11-29: the first tap only showed its info)
  if (g0dxOn() && !st.pause && !st.dev && h.kind === 'item' && st.run.items[h.i] && st.run.items[h.i].key === 'g0dexe') { g0dxPause('paused. tap it to go on.'); st.selItem = -1; return; }
  const oneTap = save.tapMode === 'one';
  if (h.kind === 'tile' && coinOn() && !st.busy && !st.coin) {
    // COIN FLIP: a press waits: a quick tap picks, a hold (or a drag up) brings the coin up
    st.coinPress = { i: h.i, x: e.clientX, y: e.clientY, t0: performance.now() };
    return;
  }
  if (h.kind === 'tile') {
    // drag-to-select corps (DECIBEL, SQUALOR) on touch: a press waits to see if it's a drag.
    // Tapping the selected node confirms it.
    if (dragCorp() && e.pointerType !== 'mouse') {
      if (st.sel === h.i) pick(h.i);
      else st.press = { i: h.i, x: e.clientX, y: e.clientY, moved: false };
    } else pick(h.i);
  }
  else if (h.kind === 'cell') { if (st.mode === 'play' && !st.busy) corpHook('cellTap', h.cell); }
  else if ((h.kind === 'node' || h.kind === 'peek') && st.run && st.run.wormAim && holds('worm') && !st.pause) wormAt(h.id);   // WORM: this tap sends it
  else if (h.kind === 'node') { st.mapPeek = null; selectNode(h.id); }
  else if (h.kind === 'peek') { st.mapSel = null; st.mapPeek = st.mapPeek === h.id ? null : h.id; Sound.tick(); }   // the map: what's that node?
  else if (h.kind === 'item') {
    // a press waits: lifted in place it's a tap (gearRelease: two-tap mode shows info, then uses);
    // dragged, the TRASH comes up (engine/active.js)
    st.gearPress = { i: h.i, x: e.clientX, y: e.clientY, moved: false, touch: e.pointerType !== 'mouse' };
  } else if (h.kind === 'mod') {
    st.selItem = -1;
    const key = st.run.mods[h.i];
    if (st.run.fakeAim && holds('fake') && !st.pause) return fakeMod(key);   // FAKE: this tap picks the mod
    const active = MODS[key].active;
    if (active && (oneTap || st.selMod === h.i)) activateMod(key);
    else if (st.selMod === h.i && key === 'companion' && petCompToggle()) {}   // COMPANION, tapped again: its pet hides or comes back (engine/pet.js)
    else if (st.selMod === h.i) st.selMod = -1;
    else { st.selMod = h.i; Sound.tick(); }
  }
  else if (h.kind === 'btn' && !st.transitioning) h.onTap();
}

function gameMove(e) {
  if (st.mode === 'fish' && st.fish && st.fish.hold) fishPointer('move', e);   // the PIER: the hook follows your finger up and down
  if (st.bench) benchPointer('move', e);   // the WORKBENCH: a key riding your finger
  { const [px, py] = ptXY(e); st.ptr = { x: px, y: py }; st.ptrAt = performance.now(); }
  if (st.press && Math.hypot(e.clientX - st.press.x, e.clientY - st.press.y) > 12) st.press.moved = true;
  if (st.gearPress && !st.gearPress.moved && Math.hypot(e.clientX - st.gearPress.x, e.clientY - st.gearPress.y) > 10 && gearDragOk()) { st.gearPress.moved = true; st.selItem = st.gearPress.i; Sound.tick(); }   // a drag: the TRASH
  if (st.coinPress) coinDrag(e);   // COIN FLIP
  if (st.mp) mpSendCursor((e.clientX - L.ox - L.cw / 2) / L.cw, (e.clientY - L.oy - L.chh / 2) / L.chh);
  // Swipe to scroll lists (one entry per row of finger travel).
  if (st.drag && e.buttons && activeScroll()) {
    const dy = e.clientY - st.drag.y;
    if (Math.abs(dy) > L.chh) { activeScroll()(dy < 0 ? 1 : -1); st.drag.y = e.clientY; }
  }
  let h = hitAt(...ptXY(e), overlayTop() ? overlayHits : 0);   // a box is up (a quest popup, an ad...): nothing under it lights up (the user, 2026-11-06)
  if (h && st.tut && !tutHoverOk(h)) h = null;   // the training: what you can't tap now doesn't light up
  let tile = h && h.kind === 'tile' ? h.i : -1;
  if (tile >= 0 && upsideMirror()) tile = upsideLand(st.lv, tile);   // UPSIDE boss: what lights up is where the tap lands
  if (tile !== st.hover && tile >= 0 && !st.busy) Sound.tick();
  st.hover = tile;
  st.kbGrid = false;
  st.kbFocus = null;   // the mouse takes over the cursor
  st.hoverBtn = h && h.kind === 'btn' ? h.id : null;
  st.hoverNode = h && (h.kind === 'node' || h.kind === 'peek') ? h.id : null;
  st.hoverItem = h && h.kind === 'item' ? h.i : -1;
  st.hoverMod = h && h.kind === 'mod' ? h.i : -1;
  cv.style.cursor = st.trailerHold ? 'none' : h ? 'pointer' : 'default';   // (TRAILER MODE's black hold: engine/screens.js)
}
function gameUp(e) {
  if (st.mode === 'fish' && st.fish) fishPointer('up', e);
  st.drag = null;
  if (st.bench && benchPointer('up', e)) return;
  if (st.gearPress) { const gp = st.gearPress; st.gearPress = null; return gearRelease(gp); }   // gear: a tap, or a drop (on the TRASH?)
  if (st.coinPress) {   // COIN FLIP: let go: a quick tap picks, on a side flips, anywhere else skips
    const cp = st.coinPress;
    st.coinPress = null;
    if (!st.coin) return pick(cp.i);
    if (st.coin.side != null) return coinFlip();
    return coinCancel();
  }
  const pr = st.press;
  st.press = null;
  if (!pr) return;
  if (!pr.moved) return pick(pr.i);   // a plain tap
  const h = hitAt(...ptXY(e));   // a drag: lifting selects (a second tap confirms)
  if (h && h.kind === 'tile' && st.mode === 'play' && !st.busy) { st.sel = h.i; Sound.tick(); }
}
function gameCancel(e) { if (st.bench) benchPointer('cancel', e); if (st.fish) st.fish.hold = false; st.press = null; st.gearPress = null; if (st.coinPress) { st.coinPress = null; coinCancel(); } }
// COIN FLIP: while held, dragging up opens the coin and picks a side (left / right of the node).
function coinDrag(e) {
  const p = st.coinPress, t = st.lv && st.lv.tiles[p.i];
  if (!t) return;
  const [px, py] = ptXY(e), [sx, sy] = ptXY({ clientX: p.x, clientY: p.y });
  if (!st.coin && Math.abs(py - sy) > 12) coinOpen(p.i);
  const cn = st.coin;
  if (!cn || cn.flipAt) return;
  const c = tileCenter(t), out = cn.below ? py > c.y + L.chh * 2 : py < c.y - L.chh * 2;
  const side = out ? (px < c.x ? 0 : 1) : null;
  if (side !== cn.side) { cn.side = side; if (side != null) Sound.tick(); }
}
// Closing the tab or switching away: save the run now (phones may not come back).
window.addEventListener('pagehide', saveRun);
document.addEventListener('visibilitychange', () => { if (document.hidden) saveRun(); });

function gameWheel(e) {
  const sc = activeScroll();
  if (!sc || st.wipe) return;
  e.preventDefault();
  sc(e.deltaY > 0 ? 1 : -1);
}

function gameKey(e) {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const k = e.key.toLowerCase();
  const arrow = k.startsWith('arrow');
  if (arrow || k === ' ' || k === 'enter') e.preventDefault();
  // (` and ~ never get here: THE SHELL and the old dev menu take them first, engine/shell.js)
  if (st.boot) { introKey(e.key.toLowerCase()); return; }   // the intro: Enter / Space start and skip, N / L pick
  { const o = overlayTop(); if (o) { e.preventDefault(); return o.key(k); } }   // the top overlay takes the key (OVERLAYS, engine/scene.js)
  if (st.intro) { st.intro.skip = true; return; }   // any key skips a corp intro
  if (st.bossIntro) { st.bossIntro.skip = true; return; }
  if (st.g0dFake && !st.dev) return;   // H3AV3N's fake win: its rewards screen takes no keys either
  // TRAILER MODE (engine/dev.js): K flatlines you in a G0D fight, any time (the wake-up too), for the trailer's death
  if (k === 'k' && save.trailerMode && !st.dev && st.mode === 'g0df' && st.g0df && !st.g0df.card && st.run) {
    st.run.practice = true; st.run.integrity = 0;
    return g0dfHurt(st.g0df, 0, 'flatlined.', null);
  }
  if (st.keyHandler && st.keyHandler.typing && !st.dev && !st.pause && k.length === 1 && st.keyHandler(k)) return;   // typing (leaderboard initials, the WORKBENCH: not under the menu. Code review I1)
  if (k === 'm' && !st.dev) return toggleMusic();   // M music, N sound effects (Greg, 2026-11-24; was the other way; engine/snk_host.js too)
  if (k === 'n' && !st.dev) return toggleMute();
  if (k === 'escape') {
    if (st.dev) return toggleDev();
    if (st.pause) return togglePause();
    if (st.keyHandler && st.keyHandler(k)) return;
    if (st.coin) return coinCancel();   // COIN FLIP: skip the flip
    if (st.run && (st.mode === 'map' || st.mode === 'play' || st.mode === 'panel' || st.mode === 'fish')) return togglePause();
    return;
  }
  if ((st.transitioning || st.wipe) && !(st.tut && st.tut.curtain)) return;   // (the training's opening is a held wipe: its popups still take keys)
  if (st.hint && st.hint.pop && !st.dev && !st.pause && (k === 'enter' || k === ' ')) { hintTap(null); return; }   // a hint (engine/callouts.js showHint)
  if (st.tut && st.tut.pop && st.tut.pop.ok && !st.dev && !st.pause) { if (k === 'enter' || k === ' ') tutDismiss(); return; }   // (the curtain: see above)   // the training run's popup
  const overlay = st.dev || st.pause;
  if (!overlay) {
    if (st.keyHandler && st.keyHandler(k)) return;
    // G0D.exe is playing: a game key of yours takes over, like a tap (gameDown). Its own gear's number only pauses it.
    if (g0dxOn() && st.run && (st.mode === 'play' || st.mode === 'map') && (arrow || k === 'enter' || k === ' ' || /^[1-9]$/.test(e.key))) {
      const it = /^[1-9]$/.test(e.key) && st.run.items[Number(e.key) - 1];
      g0dxPause(it && it.key === 'g0dexe' ? 'paused. tap it to go on.' : 'paused: you took over.');
      if (it && it.key === 'g0dexe') return;
    }
    if (/^[1-9]$/.test(e.key) && st.run && (st.mode === 'play' || st.mode === 'map')) return useItem(Number(e.key) - 1);
    // P: the [P] button's next pet (engine/pet.js buildPetBtn; the same rule for when it shows)
    if (k === 'p' && st.run && !st.run.ended && (st.mode === 'play' || st.mode === 'map') && !st.mp && petsOf(st.run).some(p => PET_LITTLE.includes(p.kind))) return petCycle();
    if (st.mode === 'play' && st.lv) {
      if (st.coin && !st.coin.flipAt) {   // COIN FLIP: left / right picks a side, enter flips
        if (k === 'arrowleft' || k === 'a') { st.coin.side = 0; return Sound.tick(); }
        if (k === 'arrowright' || k === 'd') { st.coin.side = 1; return Sound.tick(); }
        if ((k === 'enter' || k === ' ') && st.coin.side != null) return coinFlip();
        return;
      }
      if (k === 'c' && st.hover >= 0 && coinOn()) return coinOpen(st.hover);
      if (arrow) return moveTileCursor(k);
      if ((k === 'enter' || k === ' ') && st.hover >= 0) return pick(st.hover);
      return;
    }
    if (st.mode === 'map') {
      if (k === 'pageup' || k === 'pagedown') return scrollMapSector(k === 'pageup' ? 1 : -1);
      if (arrow) return moveMapCursor(k);
      if ((k === 'enter' || k === ' ') && st.mapSel) return enterNode(st.run.map[st.mapSel]);
      return;
    }
    if (st.mode === 'over' && k === 'r') return st.result && st.result.heaven && !st.result.win ? retryHeaven() : retry();   // (died in H3AV3N: retry heaven)
  }
  // Everything else (title, panels, menus): a cursor over the buttons.
  if (arrow) return moveFocus(k === 'arrowup' || k === 'arrowleft' ? -1 : 1);
  if (k === 'enter' || k === ' ') {
    const f = st.kbFocus && st.focusables.find(x => x.id === st.kbFocus);
    if (f) return f.onTap();
    // Nothing focused yet: the screen's main action.
    if (!overlay && st.mode === 'title') return st.savedRun ? resumeRun() : jackIn();
    if (!overlay && st.mode === 'over') return newRun();
  }
}
