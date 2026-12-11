// NeoN+1 sneakernet/input.js: SNEAKERNET's taps and keys: the UIs to walk with (CLASSIC PAD, SWIPE, TRACKPAD, ZONE PAD,
// the STICK and its looks), a tap on the board (what's this? TAP SNAP, a double tap), the hover on a box's rows, the
// wheel, the keys, and what a cell is (infoAt, the info card's). Split out of sneakernet.js (code review F6).
// SNK.makeInput(K) (sneakernet/parts.js): from K, GAME, C, IN, GEN, LOOK, SNK_ITEMS, INFO, KITS, $, main's verbs
// (F, draw, say, deny, act, actions, doAction, useGear, mine, lv, pass...), and its changing lets as K.x: L, S's screens
// (SCREEN, SCR), hits, helpOpen, MOUSE, kitTabNow; the parts made after it (the box's POP and verbs, TOUR, V and the
// viewer's, the training's) at a call: it's made first, as the box and the dev panel read UIS as they're made.
// Owns the walking UI (ui) and the finger that's down (G): K.ui, K.G for the drawing (and K.ui = n for the dev panel).
// Hooks itself up when made: the game's input router (host.input), or its own listeners (the Node build).
// Gives { ui, G, UIS, nextUI, cellAt, dirOf, stickDead, STICK_LOOKS, infoAt, mapTap, snapTap, tapWorth, setRun }.
// Loads before sneakernet.js.
'use strict';
NEON_FILES.push(['sneakernet/input.js', 'v16.98']);
var SNK = window.SNK = window.SNK || {};

SNK.makeInput = (K) => {
const { GAME, C, IN, SNK_ITEMS, INFO, KITS, $, F, draw, say, deny, act, actions, doAction, useGear, mine, lv, pass, grappleTap, ringRoom,
  readNote, readSign, screenDown, screenMove, screenUp, chooseStation, closeLoadouts, newSeed,
  toggleClock, toggleTimed } = K;
const { at, inb, MAP_Y, ROOM_TYPES, doorOpen, captchaAt, phoneRooms, unitName, wscanAt, wscanOver } = K.GEN;
const { rgba, GLYPH, CAM_GLYPH, ARM_GLYPH, crateLetter, unitGlyph, wsHead, armCells, armBeam, pipeGlyph, lockAt, wallGlyph, machineGlyph, beltGlyph } = K.LOOK;
const { isLine, coOn, toggleHelp, boxKey, popClose, tutCheck, tutLocked, tutNo, viewerStep, closeViewer, viewerShow, toggleLabels } = K.late;
let S = null;   // (the run: setRun)
function cellAt(ev) { return { x: Math.floor((ev.clientX - K.L.ox) / K.L.cw), y: Math.floor((ev.clientY - K.L.oy) / K.L.ch) }; }
// The UIs to try on a phone (Greg, 2026-11-23). The header's [UI] button steps through them; ?ui=2 picks one.
//   CLASSIC PAD: the d-pad, and [⇄ GEAR] swaps the tray to the gear.
//   SWIPE: swipe anywhere: one step that way (on the lift). Double tap an empty spot: wait; double tap @: ACTIONS.
//   TRACKPAD: the box on the left. Drag on it: a step each notch you drag (a flick is one). Tap it: wait.
//   ZONE PAD: the left of the tray is cut in four wedges; touch one: a step, hold: keep going. The middle: wait.
//   STICK: touch anywhere, drag past the ring: a step, hold: keep going. Like a floating thumbstick.
// All but CLASSIC hold USE, FLARE and FRAG together on the right: no swap.
const UIS = [
  { key: 'classic', name: 'CLASSIC PAD', hint: 'the arrows step, · waits. [⇄ TOOLS] swaps the pad for your tools and back.' },
  { key: 'swipe', name: 'SWIPE', hint: 'swipe anywhere: a step that way. double tap an empty spot, or WAIT: wait. double tap @: ACTIONS.' },
  { key: 'track', name: 'TRACKPAD', hint: 'drag on the box: a step for each notch you drag (a flick is one). tap the box: wait.' },
  { key: 'zone', name: 'ZONE PAD', hint: 'touch a side of the pad: a step that way. hold it: keep walking. the middle: wait.' },
  { key: 'stick', name: 'STICK', hint: 'touch anywhere and drag past the ring: a step. hold: keep walking. slide round to turn.' },
  // (STICK 3, 4, 9, 12, 13, Greg 2026-11-24: the same stick, drawn as a 4-way pad: dist/lab/stick_mockups.html's looks
  // by those numbers)
  ...[[3, 'plus + arrows'], [4, 'zones'], [9, 'zones + arrows'], [12, 'kites + arrows'], [13, 'arrowheads']].map(([n, what]) => ({ key: 'stick', look: n, name: 'STICK ' + n, hint: 'a stick drawn as a pad (' + what + '): touch anywhere and drag past the middle: a step. hold: keep walking.' })),
];
let ui = 0, G = null;   // G: the finger that's down
// (the STICK is the default, Greg 2026-11-24: the neatest, but the most hidden, so it needs telling about; later.
// Drawn as STICK 12, Greg 2026-11-24)
ui = UIS.findIndex(u => u.look === 12);
try { const v = localStorage.getItem('neon.sneakernet.ui'); if (v != null) ui = Math.max(0, Math.min(UIS.length - 1, +v || 0)); } catch (e) { /* private mode */ }
{ const q = (GAME.query || new URLSearchParams('')).get('ui'); if (q && +q >= 1 && +q <= UIS.length) ui = +q - 1; }
function nextUI() {
  ui = (ui + 1) % UIS.length; S.mode = 'pad';
  try { localStorage.setItem('neon.sneakernet.ui', ui); } catch (e) { /* private mode */ }
  say('UI ' + (ui + 1) + ': ' + UIS[ui].name + '.', C.money); draw();
}
const swipeMin = () => Math.max(14, K.L.cw * 1.4);   // less than this is a tap
const notch = () => Math.max(22, K.L.cw * 2.6);       // the trackpad: a step each this far
const stickDead = () => Math.max(16, K.L.cw * 1.8);   // the stick: past this ring, you walk
// STICK 3-13's drawn size: half again as big on a touch screen (Greg, 2026-11-24: small on a phone, fine on desktop).
// Only the drawing grows; you still walk once you're past stickDead().
const TOUCH = (() => { try { return matchMedia('(pointer: coarse)').matches; } catch (e) { return false; } })();
const stickPad = () => stickDead() * (TOUCH ? 1.5 : 1);
// STICK 3, 4, 9, 12, 13's looks: dist/lab/stick_mockups.html's looks by the same numbers (Greg, 2026-11-24: keep
// those; change one, change both). Each: (g, cx, cy: where you touched; dir: [dx, dy] or null; fx, fy: your finger;
// pulse: 1 just as a step goes, to 0)
const STICK_LOOKS = (() => {
  const DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]], same = (a, b) => a && b && a[0] === b[0] && a[1] === b[1];
  const at = (cx, cy, [dx, dy], f, s) => [cx + dx * f - dy * s, cy + dy * f + dx * s];   // (forward f, sideways s)
  const line = (g, pts, col, w = 2) => { g.strokeStyle = col; g.lineWidth = w; g.lineJoin = 'round'; g.lineCap = 'round'; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); };
  const fill = (g, pts, col) => { g.fillStyle = col; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); };
  const armCol = (d, dir, p) => same(d, dir) ? rgba(C.accent, 0.75 + 0.25 * p) : rgba(C.accent, 0.3);
  const knob = (g, fx, fy, a = 0.45) => { g.fillStyle = rgba(C.accent, a); g.beginPath(); g.arc(fx, fy, K.L.cw * 0.6, 0, Math.PI * 2); g.fill(); };
  const arrows = (g, cx, cy, dir, p, f) => { for (const d of DIRS) { const on = same(d, dir); line(g, [at(cx, cy, d, f - 5, -6), at(cx, cy, d, f + 1 + (on ? 2 * p : 0), 0), at(cx, cy, d, f - 5, 6)], armCol(d, dir, p), on ? 2.5 : 1.5); } };
  const square = (g, cx, cy, Q) => { line(g, [[cx - Q, cy - Q], [cx + Q, cy - Q], [cx + Q, cy + Q], [cx - Q, cy + Q], [cx - Q, cy - Q]], rgba(C.accent, 0.3));
    line(g, [[cx - Q, cy - Q], [cx + Q, cy + Q]], rgba(C.accent, 0.18), 1); line(g, [[cx + Q, cy - Q], [cx - Q, cy + Q]], rgba(C.accent, 0.18), 1); };
  const zone = (cx, cy, dir, Q) => [[cx, cy], at(cx, cy, dir, Q, -Q), at(cx, cy, dir, Q, Q)];
  const kite = (cx, cy, d, KS) => [[cx, cy], at(cx, cy, d, KS / 2, -KS / 2), at(cx, cy, d, KS, 0), at(cx, cy, d, KS / 2, KS / 2)];
  return {
    3: (g, cx, cy, dir, fx, fy, p) => { const D = stickPad(), a = D * 0.6, R = D * 2;   // the plus outline, an arrow in each arm
      const pts = []; for (const d of DIRS) pts.push(at(cx, cy, d, a, -a), at(cx, cy, d, R, -a), at(cx, cy, d, R, a)); pts.push(pts[0]);
      line(g, pts, rgba(C.accent, 0.3)); arrows(g, cx, cy, dir, p, R - 7); knob(g, fx, fy); },
    4: (g, cx, cy, dir, fx, fy, p) => { const D = stickPad(), Q = D * 2;   // the zones: a square cut by its diagonals
      if (dir) fill(g, zone(cx, cy, dir, Q), rgba(C.accent, 0.12 + 0.08 * p));
      square(g, cx, cy, Q); g.strokeStyle = rgba(C.accent, 0.18); g.lineWidth = 1; g.strokeRect(cx - D * 0.7, cy - D * 0.7, D * 1.4, D * 1.4);
      knob(g, fx, fy); },
    9: (g, cx, cy, dir, fx, fy, p) => { const D = stickPad(), Q = D * 2;   // the zones, an arrow in each
      if (dir) fill(g, zone(cx, cy, dir, Q), rgba(C.accent, 0.12 + 0.08 * p));
      square(g, cx, cy, Q); arrows(g, cx, cy, dir, p, Q * 0.68); knob(g, fx, fy); },
    12: (g, cx, cy, dir, fx, fy, p) => { const D = stickPad(), KS = D * 2.4, m = KS / 2;   // the kites (the zones turned 45), an arrow in each
      if (dir) fill(g, kite(cx, cy, dir, KS), rgba(C.accent, 0.12 + 0.08 * p));
      line(g, [[cx, cy - KS], [cx + KS, cy], [cx, cy + KS], [cx - KS, cy], [cx, cy - KS]], rgba(C.accent, 0.3));
      line(g, [[cx - m, cy - m], [cx + m, cy + m]], rgba(C.accent, 0.18), 1); line(g, [[cx + m, cy - m], [cx - m, cy + m]], rgba(C.accent, 0.18), 1);
      arrows(g, cx, cy, dir, p, KS * 0.62); knob(g, fx, fy); },
    13: (g, cx, cy, dir, fx, fy, p) => { const D = stickPad(), R = D * 2;   // four arrowheads: outlined; the live one fills
      for (const d of DIRS) { const on = same(d, dir), tri = [at(cx, cy, d, D * 0.9, -D * 0.55), at(cx, cy, d, R * 1.05 + (on ? 3 * p : 0), 0), at(cx, cy, d, D * 0.9, D * 0.55)];
        if (on) fill(g, tri, rgba(C.accent, 0.35 + 0.25 * p)); line(g, tri.concat([tri[0]]), armCol(d, dir, p), on ? 2.5 : 1.5); }
      knob(g, fx, fy); },
  };
})();
const dirOf = (dx, dy) => Math.abs(dx) > Math.abs(dy) ? [Math.sign(dx), 0] : [0, Math.sign(dy)];
const onPad = c => c.x <= 21 && c.y >= 32;          // the left of the tray (TRACKPAD, ZONE PAD)
// a tap on the floor: on you, a wait; anywhere else, what it is
// TAP SNAP (Greg, 2026-11-24: one cell is hard to hit with a finger). On a touch screen, a tap that isn't right on
// something (or on you) takes the nearest thing worth tapping within TAP_SNAP rows of the finger: anything but floor
// and walls (a station, a door, a unit, a CAM, cover...). Rows: a cell's height, so about 3 cells across, 1.5 up and down.
const TAP_SNAP = 1.5;
function tapWorth(f, x, y) {
  if (!inb(x, y) || (x === S.x && y === S.y) || (!S.vis[y][x] && !f.seen[y][x]) || '# w'.includes(at(f, x, y))) return false;
  const i = infoAt(f, x, y);
  return !!i.name && !['WALL', 'DUCT', 'UNKNOWN', 'YOU'].includes(i.name) && !(at(f, x, y) === '.' && i.glyph === GLYPH['.']);
}
function snapTap(f, px, py) {
  const R = TAP_SNAP * K.L.ch, cx = (px - K.L.ox) / K.L.cw, cy = (py - K.L.oy) / K.L.ch - MAP_Y;
  let best = null, bd = Infinity;
  for (let y = Math.floor(cy - TAP_SNAP - 1); y <= Math.ceil(cy + TAP_SNAP + 1); y++) for (let x = Math.floor(cx - R / K.L.cw - 1); x <= Math.ceil(cx + R / K.L.cw + 1); x++) {
    const d = Math.hypot((x + 0.5 - cx) * K.L.cw, (y + 0.5 - cy) * K.L.ch);
    if (d <= R && d < bd && tapWorth(f, x, y)) { best = [x, y]; bd = d; }
  }
  return best;
}
// TAPS (Greg, 2026-11-25; SNEAKERNET.md batch A5): once, anywhere: what it is (you too). Twice on the same cell, quickly:
// on something that's no use (floor, a wall), a WAIT; on yourself, ACTIONS (or a WAIT if there's nothing to do); on a
// useful thing, just its info again.
const DOUBLE_TAP_MS = 350;
let lastTap = null;
function mapTap(c, g0) {
  const mx = c.x, my = c.y - MAP_Y, f = F();
  if (!inb(mx, my)) return;
  S.armed = null;
  if (S.aim === 'GRAPPLE') return grappleTap(c);   // (GRAPPLE aiming: a lit cell, the chute's end at LVL 2, or put away. onDown sends it here first)
  if (S.ring) { const o = phoneRooms(f).find(o => o.set.has(mx + ',' + my)); if (o) return ringRoom(f, o); }   // (PHONE RING: a tap anywhere in a room with a #)
  const now = performance.now(), dbl = !!lastTap && now - lastTap.t < DOUBLE_TAP_MS && lastTap.x === mx && lastTap.y === my, me = mx === S.x && my === S.y;
  lastTap = dbl ? null : { x: mx, y: my, t: now };   // (a third tap starts again)
  if (me && dbl) { S.info = null; return actions().length ? doAction() : act(0, 0); }
  if (dbl && !tapWorth(f, mx, my)) { S.info = null; return act(0, 0); }   // (the cell tapped, not the one a phone's tap snapped to)
  if (g0 && g0.touch && !me && !tapWorth(f, mx, my)) { const s = snapTap(f, g0.x0, g0.y0); if (s) { S.info = infoAt(f, s[0], s[1]); tutCheck(); return draw(); } }
  // (no tap-to-step next to you any more, Greg 2026-11-25: the stick, swipe, the pad and the keys move you; a tap is
  // always "what's this?", so a thing right next to you reads too)
  if (at(f, mx, my) === 'N' && S.vis[my][mx]) return readNote(f, mx, my);
  if (at(f, mx, my) === 'I' && (S.vis[my][mx] || f.seen[my][mx]) && f.signs && f.signs.get(mx + ',' + my)) return readSign(f, mx, my);
  S.info = infoAt(f, mx, my); tutCheck(); draw();   // (the training: a tap can be its task: read the sign. It doesn't take a turn, so check now)
}
// hold to walk (ZONE PAD, STICK): the first step at once, the next after a beat, then quicker
function holdTick() {
  if (G && (!mine() || K.SCREEN || S.popup)) return dropStick();   // (something came up over the board: the stick goes, and the finger's up won't come to us)
  // (a mouse held still: the stick comes up after STICK_HOLD, so you can see it's there. Greg, 2026-12-02)
  if (G && !G.live && !G.touch && UIS[ui].key === 'stick' && performance.now() - G.t0 >= STICK_HOLD) { G.live = true; G.held = true; draw(); }
  if (!G || !G.dir || S.over) return;
  const now = performance.now(), wait = G.steps === 0 ? 0 : G.steps === 1 ? 380 : 190;
  if (now - G.last < wait) return;
  G.last = now; G.steps++; G.total++; act(G.dir[0], G.dir[1]);
}
function setDir(d) {
  if (!d || !G.dir || d[0] !== G.dir[0] || d[1] !== G.dir[1]) G.steps = 0;
  G.dir = d; holdTick(); draw();
}
function zoneDir(ev) {   // the wedge under the finger; the middle is a wait
  const nx = (ev.clientX - (K.L.ox + 10.5 * K.L.cw)) / (10.5 * K.L.cw), ny = (ev.clientY - (K.L.oy + 34.5 * K.L.ch)) / (2.5 * K.L.ch);
  return Math.hypot(nx, ny) < 0.3 ? 'wait' : dirOf(nx, ny);
}
const onDown = ev => { if (!mine()) return;
  if (K.SCREEN) return screenDown(ev);
  if (S && isLine(S.popup)) { coOn(); return draw(); }   // (DIALUP's line: a tap anywhere is NEXT / OK)
  const c = cellAt(ev);
  const h = K.hits.find(h => h.fn && c.y >= h.y && c.y < h.y + (h.h || 1) && c.x >= h.x && c.x < h.x + h.w);
  if (h) { if (ev.pointerType !== 'mouse') ev.preventDefault(); return h.fn(ev); }
  if (K.hits.some(h => c.y >= h.y && c.y < h.y + (h.h || 1) && c.x >= h.x && c.x < h.x + h.w)) return S.tut ? deny('not now.') : undefined;   // (a dimmed button: nothing, not a step. The training says so)
  if (K.helpOpen) return toggleHelp();
  if (S.popup) return;   // (a tap off its buttons: nothing)
  if (S.over || G) return;
  if (S.aim === 'GRAPPLE') return grappleTap(c);   // (GRAPPLE aiming: a tap picks a lit cell, or puts it away; no stick)
  // (IN, not cv: hosted, cv is SNEAKERNET's own hidden canvas, and a capture there sent a mouse's release away from us:
  // the stick stayed up and kept steering. Greg, 2026-12-02)
  try { IN.setPointerCapture(ev.pointerId); } catch (e) { /* fine */ }
  const u = UIS[ui].key;
  // live: the stick is drawn. A finger: at once, under it. A mouse: once it drags (STICK_SLOP), so a click on a thing is
  // only a click, with no ring popping up round it (Greg, 2026-12-02: clicking fought the stick)
  G = { id: ev.pointerId, t0: performance.now(), touch: ev.pointerType !== 'mouse', live: ev.pointerType !== 'mouse', x0: ev.clientX, y0: ev.clientY, ax: ev.clientX, ay: ev.clientY, cx: ev.clientX, cy: ev.clientY, cell: c, pad: onPad(c), dir: null, steps: 0, total: 0, last: -1e9, timer: null };
  if (u === 'zone' && G.pad) { const d = zoneDir(ev); if (d === 'wait') act(0, 0); else { G.timer = setInterval(holdTick, 30); setDir(d); } }
  if (u === 'stick') G.timer = setInterval(holdTick, 30);
  draw();
};
const onMove = ev => { if (!mine()) return;
  if (K.SCREEN) return screenMove(ev);
  if (ev.pointerType === 'mouse' && !G) { const c = cellAt(ev); if (!K.MOUSE || c.x !== K.MOUSE.x || c.y !== K.MOUSE.y) { K.MOUSE = c; if (S && (S.popup || K.helpOpen)) draw(); } }   // (the hover on a box's rows)
  if (!G || ev.pointerId !== G.id) return;
  if (!G.touch && !(ev.buttons & 1)) return liftFinger(ev, true);   // (a mouse with no button down: its release went somewhere else. The stick goes)
  G.cx = ev.clientX; G.cy = ev.clientY;
  const u = UIS[ui].key;
  if (!G.live && Math.hypot(ev.clientX - G.x0, ev.clientY - G.y0) >= STICK_SLOP) G.live = true;
  if (u === 'track' && G.pad) {
    const dx = ev.clientX - G.ax, dy = ev.clientY - G.ay;
    if (Math.max(Math.abs(dx), Math.abs(dy)) >= notch()) { const d = dirOf(dx, dy); G.ax = ev.clientX; G.ay = ev.clientY; G.total++; act(d[0], d[1]); }
    else draw();
  } else if (u === 'zone' && G.pad && G.timer) {
    const d = zoneDir(ev); setDir(d === 'wait' ? null : d);
  } else if (u === 'stick') {
    if (!G.live) return;
    const dx = ev.clientX - G.x0, dy = ev.clientY - G.y0;
    setDir(Math.hypot(dx, dy) >= stickDead() ? dirOf(dx, dy) : null);
  }
};
function dropStick() { if (!G) return; clearInterval(G.timer); G = null; draw(); }
const STICK_SLOP = 6;   // px a mouse drags before the stick comes up
const STICK_HOLD = 500;   // ms a mouse holds still before it comes up anyway (and then a let-go isn't a click)
function liftFinger(ev, cancel) {
  if (!G || ev.pointerId !== G.id) return;
  const g0 = G; clearInterval(g0.timer); G = null;
  if (cancel || S.over) return draw();
  const u = UIS[ui].key, dx = ev.clientX - g0.x0, dy = ev.clientY - g0.y0, far = Math.hypot(dx, dy) >= swipeMin();
  if (u === 'track' && g0.pad) { if (!g0.total) { if (far) { const d = dirOf(dx, dy); act(d[0], d[1]); } else act(0, 0); } return draw(); }
  if (u === 'zone' && g0.pad) return draw();
  if (u === 'stick') { if (!g0.total && !far && !g0.held) mapTap(g0.cell, g0); return draw(); }
  if (u === 'swipe' && far) { const d = dirOf(dx, dy); return act(d[0], d[1]); }
  if (!far) return mapTap(g0.cell, g0);
  draw();
}
// (a phone: no long-press menu on the board, no pinch zoom in iOS Safari, which ignores touch-action for that)
IN.addEventListener('contextmenu', ev => { if (SNK.on) ev.preventDefault(); });
for (const t of ['gesturestart', 'gesturechange']) addEventListener(t, ev => ev.preventDefault());
const onUp = ev => { if (!mine()) return; if (K.SCREEN) { dropStick(); return screenUp(ev); } liftFinger(ev, false); };
IN.addEventListener('pointerleave', ev => { if (K.SCREEN && K.SCR && K.SCR.hover) K.SCR.hover(null); });   // (the mouse off the screen: no hover)
const onWheel = ev => { if (!mine()) return; if (K.SCREEN && K.SCR.wheel) return K.SCR.wheel(ev.deltaY || ev.deltaX); if (S && (S.popup || K.helpOpen) && K.POP.max) { K.POP.top = Math.max(0, Math.min(K.POP.max, K.POP.top + Math.sign(ev.deltaY))); draw(); } };   // (a box that scrolls: a notch, a row)   // (THE DRUM: a notch, a tree)
const onCancel = ev => { if (SNK.on) liftFinger(ev, true); };
function infoAt(f, x, y) {
  const vis = S.vis[y][x], seen = f.seen[y][x];
  if (!vis && !seen) return { x, y, glyph: '?', name: 'UNKNOWN', text: 'not seen yet.' };
  if (x === S.x && y === S.y) return { x, y, glyph: '@', name: 'YOU', text: S.inDuct ? 'in a duct: unseen. 2 turns a step.' : 'INT ' + S.int + '/' + S.intMax + '.' + (S.uniform > 0 ? ' in UNIFORM: ' + S.uniform + ' turns.' : '') };
  // your MINE (CHARGE LVL 2) and the ROPE you came down (ROPE LVL 2 climbs it)
  if ((f.mines || []).some(m => m.x === x && m.y === y)) return { x, y, glyph: '*', name: 'YOUR MINE', text: 'a CHARGE, laid. it blows when a patrol comes next to it. loud.' };
  if ((f.ropes || []).some(r => r.x === x && r.y === y)) return { x, y, glyph: '§', name: 'YOUR ROPE', text: lv(SNK_ITEMS.rope, 'climb') ? 'up through the hole you cut. stand on it, ACTIONS: CLIMB ROPE.' : 'the rope you came down. no climbing back up it (ROPE LVL 2 can).' };
  if (f.trash && x === f.trash.x && y === f.trash.y && !(vis && f.pats.some(p => !p.dead && p.x === x && p.y === y))) return { x, y, glyph: '▴', name: 'CHUTE END', text: 'where the chute drops you, from the floor above.' + (lv(SNK_ITEMS.grapple, 'chute') ? ' GRAPPLE LVL 2: aim it, then tap this. back up.' : ' no way back up it.') };
  if (vis) {
    if (f.crowdAt && f.crowdAt.has(x + ',' + y) && !(x === S.x && y === S.y)) return { x, y, glyph: '☺', name: 'STAFF', text: 'they wander. nothing sees past them. stand among them: hidden.' };
    const p = f.pats.find(p => p.x === x && p.y === y && !p.dead); if (p) return { x, y, unit: p, glyph: p.ko > 0 ? 'z' : unitGlyph(p), name: unitName(p), text: p.sysop ? 'SYSOP himself. seen by him: BANNED.' : p.ko > 0 ? 'out cold: ' + p.ko + ' turns.' : p.dumb && p.guard ? 'stares at a wall. take it down.' : p.blind > 0 ? 'blind: ' + p.blind + ' turns. take it from any side.' : p.stun > 0 ? 'frozen: ' + p.stun + ' turns. take it down from any side.' : p.mimic ? 'a loot node that bit back. slow; hits for 2.' : p.drone && !p.chase ? 'flies its loop round the roof. sees like a patrol.' : p.chase ? 'after you. break its line of sight.' : p.guard ? 'stands its post, looks about. from behind: take it down.' : 'walks its round. from behind: take it down.' };
    const c = f.cams.find(c => c.x === x && c.y === y && !c.dead); if (c) return { x, y, glyph: CAM_GLYPH, name: 'CAM', text: 'sweeps a cone. 2 turns in it: +1 ALERT.' };
    if (f.arm && f.arm.x === x && f.arm.y === y) return { x, y, glyph: ARM_GLYPH, name: 'SCANNER', text: 'a narrow beam. turns an eighth a turn.' };
    { const w = wscanAt(f, x, y); if (w) return { x, y, glyph: wsHead(w), name: 'WALL SCANNER', text: 'it slides along the wall, a cell a turn. its beam goes straight across.' }; }
    { const w = wscanOver(f, x, y); if (w) return { x, y, glyph: w.bx ? '━' : '┃', name: 'WALL SCANNER', text: f.friendlyBeams ? 'its beam. yours: it stuns the staff.' : 'its beam. in it: burned, -1 INT.' }; }
    if (armCells(f).some(([ax, ay]) => ax === x && ay === y)) return { x, y, glyph: armBeam(f), name: 'SCANNER', text: 'its beam. in it: burned, -1 INT.' };
  }
  { const d = (f.under.get(x + ',' + y) || []).some(d => d.known); if (d && at(f, x, y) !== 'v') return { x, y, glyph: pipeGlyph(f, x, y), name: 'DUCT', text: 'under the floor. in and out by a vent.' }; }
  if (f.payload && f.payload.x === x && f.payload.y === y) return S.bbs ? { x, y, glyph: '$', name: 'THE REGISTRATIONS TRAY', text: 'step on it, or ACTIONS beside it: the credstick goes in.' } : { x, y, glyph: '$', name: 'THE PAYLOAD', text: 'step on it, or ACTIONS beside it: yours, and the alarm goes. then out.' };
  { const sg = at(f, x, y) === 'I' && f.signs && f.signs.get(x + ',' + y); if (sg) return { x, y, glyph: '¶', name: sg[0], text: sg[1] }; }   // (a set floor's sign: a rule)
  const c = at(f, x, y), i = INFO[c] || ['', ''], ro = f.roomOf && f.roomOf.get(x + ',' + y);
  if (c === '.' && ro && ro.type) return { x, y, glyph: GLYPH[c], name: ROOM_TYPES[ro.type][0], text: ROOM_TYPES[ro.type][1] + (vis ? '' : ' (seen before)') };
  if (c === '+' && doorOpen(f, x, y)) return { x, y, glyph: '/', name: 'AN OPEN DOOR', text: 'USE beside it: close it.' };
  if (c === '+' && tutLocked(f, x, y)) return { x, y, glyph: '+', name: 'A LOCKED DOOR', text: 'training: do what DIALUP asks first.' };
  if (c === '+' && !doorOpen(f, x, y) && lockAt(f, x, y)) return { x, y, glyph: '+', name: 'A LOCKED DOOR', text: pass('NPT') ? 'LOCKPICK: ACTIONS beside it, ' + pass('NPT').turns + ' turns.' : 'locked. a LOCKPICK gets you in. from the inside, it opens.' };
  if (c === '+' && captchaAt(f, x, y)) return { x, y, glyph: '?', name: 'A CAPTCHA DOOR', text: 'locked. ACTIONS beside it: pick its glyph.' };
  if (c === 'N') { const cp = f.captcha && [...f.captcha.values()].find(q => q.note === x + ',' + y); return { x, y, glyph: 'n', name: 'A STICKY NOTE', text: vis && cp ? 'it says: ' + cp.glyph + '  (a CAPTCHA\'s answer)' : 'too far off to read.' }; }
  { const pt = f.ptiles && f.ptiles.get(x + ',' + y); if (pt && pt.known) return { x, y, glyph: '¤', name: 'A PRESSURE TILE', text: pt.armed ? 'step on it: +1 ALERT, and someone comes.' : 'it\'s gone off. safe now.' }; }
  { const bt = c === 'b' && f.beltAt && f.beltAt.get(x + ',' + y); if (bt && bt.i === bt.b.cells.length - 1) return { x, y, glyph: 'X', name: 'THE PRESS', text: 'crushes crates. shoves you off.' }; }
  return { x, y, glyph: c === '#' ? wallGlyph(f, x, y) : c === 'm' ? machineGlyph(f, x, y) : c === 'b' ? beltGlyph(f, x, y) : c === 'x' ? crateLetter(f, x, y) : GLYPH[c] || c, name: c === 'x' ? 'A CRATE: ' + crateLetter(f, x, y) : i[0], text: i[1] + (vis ? '' : ' (seen before)') };
}
const onKey = ev => {
  if (!SNK.on) return;   // (shown or not: the keys are SNEAKERNET's only while it's on)
  if (K.SCREEN && S && S.tut && isLine(S.popup)) { ev.preventDefault(); coOn(); return draw(); }   // (the training: his line over THE LOADOUT, any key is on)
  if (K.SCREEN === 'drum' && K.TOUR.lineUp() && ev.key !== 'Escape') { ev.preventDefault(); K.TOUR.on(); return draw(); }   // (THE DRUM's tour: his line, any key is on; Esc still goes BACK)
  if (K.SCREEN) { if (K.SCR && K.SCR.key(ev.key, ev.shiftKey)) ev.preventDefault(); return; }   // (THE DRUM, THE LOADOUT: theirs)
  if (ev.target && ev.target.closest && ev.target.closest('#dev, #v-floor')) return;   // (in the viewer, its buttons keep the arrow keys)
  if (!$('viewer').hidden) { if (ev.key === 'Escape') closeViewer(); if (ev.key === 'ArrowRight') viewerStep(1); if (ev.key === 'ArrowLeft') viewerStep(-1); if (ev.key === 'r' || ev.key === 'R') { K.V.seeds[K.V.i] = newSeed(); viewerShow(); } if (ev.key === 'l' || ev.key === 'L') toggleLabels(); return; }   // (the dev panel's controls take their own keys)
  const k = ev.key.toLowerCase();
  if (k === '?' || k === '/') return toggleHelp();
  if (S.form) { if (k === 'escape') closeLoadouts(); else if (K.kitTabNow === 'pre' && ev.target.tagName !== 'SELECT' && /^[1-9]$/.test(k) && KITS[+k - 1]) closeLoadouts(KITS[+k - 1]); return; }   // (the loadout form: its own keys)
  if (K.helpOpen) { if (k === 'escape' || k === 'enter' || k === ' ') { ev.preventDefault(); toggleHelp(); } return; }
  if (S.popup && isLine(S.popup)) { ev.preventDefault(); if (k === 'escape' || k === 'enter' || k === ' ' || k.length === 1) coOn(); return draw(); }   // (DIALUP's line: on)
  if (S.popup && boxKey(k)) { ev.preventDefault(); return; }
  if (K.helpOpen && K.POP.max && (k === 'arrowdown' || k === 'arrowup')) { ev.preventDefault(); K.POP.top = Math.max(0, Math.min(K.POP.max, K.POP.top + (k === 'arrowdown' ? 1 : -1))); return draw(); }
  if (S.popup) { if (k === 'escape') { popClose(); } else if (/^[1-9]$/.test(k)) chooseStation(+k - 1); else if ((k === 'enter' || k === ' ') && S.popup.opts.length === 1) { ev.preventDefault(); chooseStation(0); } else if ((k === 'enter' || k === ' ') && S.popup.read) { ev.preventDefault(); popClose(); } else if (S.tut && k.length > 0 && !['shift', 'control', 'alt', 'meta'].includes(k)) tutNo('', 'read it first.'); return; }   // (the training: a key the popup doesn't take, said so)   // (one choice, as DIALUP's OK: Enter or space too)
  const mv = { arrowup: [0, -1], w: [0, -1], k: [0, -1], arrowdown: [0, 1], s: [0, 1], j: [0, 1], arrowleft: [-1, 0], a: [-1, 0], h: [-1, 0], arrowright: [1, 0], d: [1, 0], l: [1, 0] }[k];
  if (mv) { ev.preventDefault(); return act(mv[0], mv[1]); }
  if (k === ' ' || k === '.') { ev.preventDefault(); return act(0, 0); }
  if (k === 'enter' || k === 'e' || k === '>' || k === '<') return doAction();
  if (/^[1-4]$/.test(k)) return S.gear[+k - 1] && useGear(S.gear[+k - 1].key);   // (your gear, in the tray's order)
  if (k === 'p' && !SNK.job) return toggleClock();   // (the demo's aids: not on a job from the game, a quest's or a corp's)
  if (k === 't' && !SNK.job) return toggleTimed();
  if (k === 'g') { S.mode = S.mode === 'pad' ? 'gear' : 'pad'; return draw(); }
  if (k === 'escape') { if (GAME.menu && !S.ring && !S.info && !S.aim) return GAME.menu();   // (nothing to put away: the game's menu, as Esc in a run)
    if (S.ring) say('no call.', C.mid); S.info = null; S.aim = null; S.ring = false; return draw(); }
};
// In the game: a layer in its input router (host.input: engine/input.js inputLayer), so the game's menu, overlays and
// THE SHELL come first with no listener order to get right. On its own (the Node build): its own listeners, as the demo.
if (GAME.input) GAME.input({ down: onDown, move: onMove, up: onUp, cancel: onCancel, wheel: onWheel, key: onKey });
else {
  IN.addEventListener('pointerdown', onDown); IN.addEventListener('pointermove', onMove); IN.addEventListener('pointerup', onUp);
  IN.addEventListener('pointercancel', onCancel); IN.addEventListener('wheel', onWheel); addEventListener('keydown', onKey);
}
return { get ui() { return ui; }, set ui(v) { ui = v; }, get G() { return G; }, UIS, nextUI, cellAt, dirOf, stickDead, STICK_LOOKS, infoAt, mapTap, snapTap, tapWorth,
  setRun: s => { S = s; } };
};
