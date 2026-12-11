// NeoN+1 engine/deck_screen.js: YOUR DECK's screen: the show (a chip going in, the mk upgrades) and the drawing (the
// board, the sockets, the cards, the picker, the CPU). Moved out of engine/deck.js (the second audit, 2026-11-23).
// Loads after engine/deck_shell.js. Split (code review F3): the show is engine/deck_fx.js, the popups (the picker, CREW
// JACKS, MODBOX / GEARBOX, the CPU, the NPU) engine/deck_popups.js, THE BYTE's codes engine/deck_byte.js.
'use strict';
NEON_FILES.push(['engine/deck_screen.js', 'v16.99']);

// a smooth scroll of the board (Greg: the NO POWER bar jumped; about half a second)
const DECK_SCROLL_MS = 450;
function deckScrollTo(to) { const d = DECK; d.scrollTo = { from: d.scroll, to, t0: performance.now() }; }
const deckScrollGoal = () => DECK.scrollTo ? DECK.scrollTo.to : DECK.scroll;
// the band an mk opens (its first row on the board), for the upgrade's boot sweep
const DECK_BAND_TOP = { 2: 0, 3: 28, 4: 41 }, DECK_BAND_END = { 2: 28, 3: 41, 4: 56 };

// the CRASH stick: a name too long for it shows a word (or 4 letters) at a time, swapping with a scramble (Greg)
function deckStickText(name, now) {
  const parts = name.includes(' ') ? name.split(' ') : name.length <= 5 ? [name] : name.match(/.{1,4}/g);
  if (parts.length < 2) return name.replace(/ /g, '');
  const per = 1500, k = Math.floor(now / per) % parts.length, t = now % per, cur = parts[k], prev = parts[(k + parts.length - 1) % parts.length];
  if (t > 300) return cur;
  return Array.from({ length: Math.max(cur.length, prev.length) }, (_, j) => t > 60 + j * 50 ? (cur[j] || ' ') : noiseCh()).join('');
}

// ---------- drawing ----------
// A cell grid for one block: the game's put adds cells (two puts on a cell draw both), so the deck draws here, where
// a later put replaces, then hands the cells over.
function deckGrid(ctx) {
  const cells = new Map(), bgs = [], K = (x, y) => y * 4096 + x + 512;
  const g = {
    dim: false,
    put: (x, y, s, col, bold = false) => { for (let i = 0; i < s.length; i++) if (s[i] !== ' ') cells.set(K(x + i, y), { x: x + i, y, ch: s[i], col: g.dim ? C.dim : col, bold: g.dim ? false : bold }); },
    clr: (x, y, w, h = 1) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) cells.delete(K(x + i, y + j)); },
    bg: (x, y, w, h, col, a = 1) => { if (g.dim) return; for (let j = 0; j < h; j++) bgs.push([x, y + j, w, col, a]); },
    flush: () => { for (const b of bgs) ctx.bg(...b); for (const c of cells.values()) ctx.put(c.x, c.y, c.ch, c.col, 'board', c.bold); },
  };
  return g;
}
function deckBtn(ctx, g, x, y, label, col, id, fn, off = false) {
  g.put(x, y, label, off ? C.dim : col);
  if (!off && !g.dim) { ctx.hl(x, y, label.length, 1, id, false); ctx.addHit(x, y, label.length, 1, { kind: 'btn', id, onTap: fn }); }
  return x + label.length + 1;
}
// the "more" rows (engine/textboard.js scrollArea): an inverted bar, blank when there's nothing more that way
function deckMore(ctx, g, x0, w, y, up, can, fn, id) {
  if (!can || g.dim) return;
  const s = up ? DECK_MORE_UP : DECK_MORE_DN, x = x0 + Math.floor((w - s.length) / 2);
  g.bg(x, y, s.length, 1, st.hoverBtn === id ? C.accent : C.text, 1); g.put(x, y, s, C.bg, true);
  ctx.addHit(x, y, s.length, 1, { kind: 'btn', id, onTap: () => { fn(); Sound.tick(); } });
}
// A scroll area by rows, with the "more" rows (engine/textboard.js scrollArea). items: { h, stop, draw(g, ctx, y) }: a chip is
// 2 rows (stop: true), with a dim dashed row between (deckSep). The wheel and a drag move it a row at a time and can
// leave an item cut at the edge; a "more" tap or the keys step to the next whole item (Greg, 2026-11-15). s: { top }
// (a row). Returns { line, step, show(i) }.
function deckRows(ctx, g, x0, w, y, rows, items, s, idp) {
  const start = []; let total = 0;
  for (const it of items) { start.push(total); total += it.h; }
  const fits = total <= rows, inner = fits ? rows : rows - 2, wy = fits ? y : y + 1, max = Math.max(0, total - inner);
  s.top = clamp(s.top || 0, 0, max);
  const top = s.top, inRows = yy => yy >= wy && yy < wy + inner;
  // what an item draws with: everything clipped to the window
  const cg = { get dim() { return g.dim; }, set dim(v) { g.dim = v; },
    put: (x, yy, t, col, bold) => { if (inRows(yy)) g.put(x, yy, t, col, bold); },
    clr: (x, yy, ww, h = 1) => { for (let j = 0; j < h; j++) if (inRows(yy + j)) g.clr(x, yy + j, ww, 1); },
    bg: (x, yy, ww, h, col, a) => { for (let j = 0; j < h; j++) if (inRows(yy + j)) g.bg(x, yy + j, ww, 1, col, a); } };
  const clip = (yy, h) => { const a = Math.max(yy, wy), b = Math.min(yy + h, wy + inner); return b > a ? [a, b - a] : null; };
  const cctx = Object.assign({}, ctx, {
    hl: (x, yy, ww, h, id, m) => { const c = clip(yy, h); if (c) ctx.hl(x, c[0], ww, c[1], id, m); },
    addHit: (x, yy, ww, h, hit) => { const c = clip(yy, h); if (c) ctx.addHit(x, c[0], ww, c[1], hit); } });
  items.forEach((it, i) => { const yy = wy + start[i] - top; if (yy + it.h > wy && yy < wy + inner) it.draw(cg, cctx, yy); });
  const line = dd => { const t = clamp(s.top + dd, 0, max); if (t !== s.top) { s.top = t; Sound.tick(); } };
  const stops = items.map((it, i) => i).filter(i => items[i].stop);
  // a step: to the next item that isn't all in view, all of it (the first item takes the rows above it too)
  const step = dd => {
    let t;
    if (dd > 0) { const i = stops.find(i => start[i] + items[i].h > s.top + inner); t = i != null ? Math.max(s.top + 1, start[i] + items[i].h - inner) : max; }
    else { const i = stops.slice().reverse().find(i => start[i] < s.top); t = i != null ? Math.min(s.top - 1, i === stops[0] ? 0 : start[i]) : 0; }
    s.top = clamp(t, 0, max);
  };
  const show = i => {
    if (i == null || i < 0) return;
    const a = i === stops[0] ? 0 : start[i], b = start[i] + items[i].h;
    if (a < s.top) s.top = a; else if (b > s.top + inner) s.top = b - inner;
    s.top = clamp(s.top, 0, max);
  };
  if (!fits) {
    deckMore(ctx, g, x0, w, y, true, top > 0, () => step(-1), idp + 'up');
    deckMore(ctx, g, x0, w, y + rows - 1, false, top < max, () => step(1), idp + 'dn');
  }
  return { line, step, show };
}
// the row between two items: a light dashed line
const deckSep = (x, w) => ({ h: 1, draw: (g, ctx, y) => g.put(x + 1, y, rule(w - 2), C.dim) });
// a chip's face: 3 x 2 (5 x 2 for BOSS), both rows art, on its rarity chip (grey with no power)
function deckFace(g, x, y, key, off) {
  const c = DECK_CHIPS[key], ch = off ? DECK_OFF : chipOf(c[2]), w = c[1] === 'boss' ? 5 : 3;
  const bot = c[5][1];
  g.bg(x, y, w, 2, ch.bg, 1); g.put(x, y, c[5][0], ch.fg, true); g.put(x, y + 1, bot, ch.fg, true);
  if (deckIsRipped(key) && !off) for (let r = 0; r < 2; r++) deckRipGlow((cx, cy, col, a) => g.bg(cx, cy, 1, 1, col, a), x, y + r, w, performance.now() - r * 150);   // RIPPED: magenta runs through it
}
// a socket: its code on the top border, the frame by state, the chip inside. P / B / CL: put, bg, clear (the board's
// clip to the rows in view; the card's draw straight)
function deckSocket(s, X, Y, P, B, CL, { sel = false, key, pw, now }) {
  const d = DECK, open = deckOpen(s.mk), gc = deckGroupCol(s.g), w = s.w, inner = w - 2;
  if (key === undefined) key = d.slots[s.id];
  const off = !!(key && open && pw && !pw.on.has(s.id) && DECK_CHIPS[key][1] !== 'psu' && d.slots[s.id] === key);
  CL(X, Y, w, s.h);
  const col = !open ? C.dim : off ? C.danger : key ? gc : C.mid;
  if (s.g === 'glyph') {
    P(X, Y, '+=GLY=+', col); for (let j = 1; j < 4; j++) { P(X, Y + j, ']', col); P(X + 6, Y + j, '[', col); } P(X, Y + 4, '+=-=-=+', col);
    if (!open) P(X + 1, Y + 2, ':mk3:', C.mid);
    else deckFavArt(d.glyph).forEach((l, j) => P(X + 1, Y + 1 + j, l, C.bright, true));
  } else {
    P(X, Y, '+' + (inner > 3 ? '.' : '') + s.id + (inner > 3 ? '.' : '') + '+', col);
    for (let j = 1; j < s.h - 1; j++) { P(X, Y + j, !open || !key ? ':' : ']', col); P(X + w - 1, Y + j, !open || !key ? ':' : '[', col); }
    P(X, Y + s.h - 1, !open ? '+' + '.'.repeat(inner) + '+' : key ? (inner > 3 ? '+-+-+-+' : '+-+-+') : (inner > 3 ? '+ - - +' : '+ - +'), col);
    // the power on the bottom border (Greg, 2026-11-15): the chip's cost, centered (none at 0); the PSU: used / budget
    if (open && key && pw && d.slots[s.id] === key) {
      const c = DECK_CHIPS[key][3], mid = X + Math.floor(w / 2);
      if (s.id === 'PSU') P(X + 1, Y + s.h - 1, deckHex(pw.used) + '/' + deckHex(pw.budget), d.overclock ? C.accent : C.money, true);
      else if (c) P(mid, Y + s.h - 1, deckHex(c), off ? C.danger : C.money, true);
    }
    if (!open) P(X + 1, Y + 1, inner > 3 ? ' mk' + s.mk + ' ' : 'mk' + s.mk, C.mid);
    else if (key) deckFace({ put: P, bg: B }, X + 1, Y + 1, key, off);
    else if (s.id === DECK_KIT_SOCKET) P(X + 1, Y + 1, 'KIT', C.mid);   // (the KIT socket, empty: says so)
    // a SHELL socket before ROOT moves in (its quest: engine/quests.js): something lives in it, glitching in the quest color
    if (open && deckShellPending(s)) for (let j = 1; j < s.h - 1; j++) for (let i = 1; i < w - 1; i++)
      if (hh(i + s.x * 7, j + Math.floor(now / 140) + s.y) < (key ? 0.12 : 0.35)) P(X + i, Y + j, noiseCh(), C.rep);
  }
  if (d.carry && open && deckFits(d.carry, s) && Math.floor(now / 300) % 2) B(X, Y, w, s.h, C.accent, 0.3);
  if (sel) B(X, Y, w, s.h, C.accent, 0.22);
}

function deckLines(T, B, X) {
  const d = DECK; if (!d) return;
  const sa = L.hc - 1 - 5 - DECK_CARD_H;   // the scroll area: what the header, the card and the footer row leave
  st.scroll = null;
  deckPersist();
  X({ h: 5, draw: (ctx, y) => deckHeader(ctx, y) });
  X({ h: sa, draw: (ctx, y) => { if (d.pick) (d.pick.id === 'CREW' ? deckCrewPicker : d.pick.id === 'BOX' ? deckBoxPicker : deckPicker)(ctx, y, sa); else if (d.cpu) (d.cpu.god ? deckGodTune : deckCpu)(ctx, y, sa); else if (d.view === 'chips') deckChipList(ctx, y, sa); else if (d.view === 'on') deckActiveList(ctx, y, sa); else deckBoard(ctx, y, sa); } });
  X({ h: DECK_CARD_H, draw: (ctx, y) => deckCard(ctx, y) });
}

function deckHeader(ctx, y) {
  const d = DECK, g = deckGrid(ctx), pw = deckPower(), W = L.wc;
  // top left: the way out (Greg, 2026-11-21: every menu's [< TITLE] sits here). REP isn't up here any more: it's in the
  // buttons that cost it (deckRepBtn)
  if (d.real) deckBtn(ctx, g, 0, y, '[< TITLE]', C.mid, 'back', () => deckLeave('title'));
  else g.put(0, y, 'NeoN+1', C.accent);
  // THE BOARD's tabs, DECK lit (Greg, 2026-11-21: the deck is a BOARD tab; it had its own header and a [LEAVE] that was
  // really a back). The same two rows as THE BOARD (engine/menus.js openBoard), centered. The dev deck: its own row.
  if (d.real) {
    const rows = [['you', 'rep', 'deck'], ['feats', 'crew', 'quests']];
    rows.forEach((ks, ri) => {
      const labels = ks.map(k => `[${k.toUpperCase()}${k !== 'deck' && boardStar(k) ? '*' : ''}]`), w = labels.join(' ').length;
      let x = Math.floor((W - w) / 2);
      ks.forEach((k, i) => {
        if (k === 'deck') { g.bg(x, y + 1 + ri, labels[i].length, 1, C.accent, 0.22); g.put(x, y + 1 + ri, labels[i], C.accent, true); x += labels[i].length + 1; }
        else x = deckBtn(ctx, g, x, y + 1 + ri, labels[i], C.bright, 'dkb_' + k, () => deckLeave(k));
      });
    });
  } else if (d.train) g.put(0, y + 1, 'DECK · TRAINING', C.accent, true);   // (the deck training: engine/tutorial.js)
  else {
    g.put(0, y + 1, 'DECK · DEV', C.danger, true); deckBtn(ctx, g, W - 7, y + 1, '[LEAVE]', C.mid, 'dkleave', () => deckLeave());
  }
  // the sub-tabs: SLOTS, CHIPS and ON, in a strip (the same look as engine/textboard.js drawSubTabs), the power on the right
  g.bg(0, y + 3, W, 1, C.dim, 0.35);
  const tab = (v, label, id, x) => { const s = ` ${label} `, on = d.view === v; if (on) g.bg(x, y + 3, s.length, 1, C.accent, 1);
    deckBtn(ctx, g, x, y + 3, s, on ? C.bg : C.bright, id, () => { if (d.view === v) return; d.view = v; d.pick = null; d.cpu = null; d.carry = null; deckSelect(deckTabSel(v)); Sound.tick(); }); return x + s.length + 1; };
  const x2 = tab('board', 'SLOTS', 'dktb', 1); const x3a = tab('chips', `CHIPS ${deckOwned().length}`, 'dktc', x2), x3 = tab('on', 'ON', 'dkto', x3a);   // (ON: everything doing something, deckActiveList)
  let pwt = `PWR ${pw.used}/${pw.budget}` + (pw.fuse ? ` F${pw.fuse.used}/${pw.fuse.budget}` : '') + (pw.off.length ? ` !${pw.off.length}` : '');
  if (W - pwt.length < x3) pwt = `PWR ${pw.used}/${pw.budget}`;   // (tight: the fuse and the count give way to the tabs)
  const mkt = `mk ${deckMk(d.mk)} `;
  g.put(W - pwt.length, y + 3, pwt, pw.off.length ? C.danger : C.money, !!pw.off.length);
  if (W - pwt.length - mkt.length >= x3 + 1) g.put(W - pwt.length - mkt.length, y + 3, mkt, C.money);   // (the mk gives way when it's tight)
  g.put(0, y + 4, rule(W), C.dim);
  g.flush();
}

const DECK_MOLD_CH = '%&#*;:,.';
let deckMoldSkip = null;   // (the sockets' cells: the mold stays off them)
function deckMold(bput, d, now, still) {
  if (!deckMoldSkip) { deckMoldSkip = new Set(); for (const s of DECK_SOCKETS) for (let y = s.y; y < s.y + s.h; y++) for (let x = s.x; x < s.x + (s.w || 5); x++) deckMoldSkip.add(x + ',' + y); }
  const runs = d.real ? (save.deck && save.deck.spore) || 0 : 12, ps = deckSock('PSU'), cx = ps.x + 2, cy = ps.y + 2;
  const R = Math.min(48, 5 + runs * 1.6), ART = deckArt(), fr = still ? 0 : Math.floor(now / 900);
  const hs = (a, b) => { const v = Math.sin(a * 91.7 + b * 47.3) * 43758.5453; return v - Math.floor(v); };
  for (let y = Math.max(0, cy - Math.ceil(R)); y < Math.min(ART.length, cy + R); y++) for (let x = 0; x < DECK_ART_W; x++) {
    if (deckMoldSkip.has(x + ',' + y)) continue;
    const dist = Math.hypot((x - cx) * 0.6, y - cy), edge = R * (0.55 + 0.45 * hs(x, y));
    if (dist > edge) continue;
    const th = Math.max(0, Math.min(3.9, (1 - dist / edge) * 4.2)), fresh = !still && dist > edge - 1.5 && hs(x + fr, y) < 0.08;
    bput(x, y, DECK_MOLD_CH[Math.min(DECK_MOLD_CH.length - 1, Math.floor((4 - th) * 2))], fresh ? MOLD.fresh : moldCol(th), th > 3);
  }
}
function deckBoard(ctx, y0, sa, under = null) {   // under: the picker's grid (the board draws into it, dim, no taps)
  const d = DECK, g = under || deckGrid(ctx), now = ctx.now, pw = deckPower(), ART = deckArt(), BH = ART.length, bv = sa - 2;
  const ax = Math.floor((L.wc - DECK_ART_W) / 2), maxTop = Math.max(0, BH - bv);
  if (d.scrollTo && !under) { const k = clamp((now - d.scrollTo.t0) / DECK_SCROLL_MS, 0, 1), e = 1 - Math.pow(1 - k, 3);
    d.scroll = Math.round(d.scrollTo.from + (clamp(d.scrollTo.to, 0, maxTop) - d.scrollTo.from) * e); if (k >= 1) d.scrollTo = null; }
  d.scroll = clamp(d.scroll, 0, maxTop);
  const top = d.scroll, inView = by => by >= top && by < top + bv, sy = by => y0 + 1 + by - top;
  const bput = (x, by, s, col, bold) => { if (inView(by)) g.put(ax + x, sy(by), s, col, bold); };
  const bbg = (x, by, w, h, col, a) => { const a0 = Math.max(by, top), a1 = Math.min(by + h, top + bv); if (a1 > a0) g.bg(ax + x, sy(a0), w, a1 - a0, col, a); };
  const bclr = (x, by, w, h) => { for (let r = by; r < by + h; r++) if (inView(r)) g.clr(ax + x, sy(r), w, 1); };
  const bhit = (x, by, w, h, id, fn) => { if (under) return; const a0 = Math.max(by, top), a1 = Math.min(by + h, top + bv); if (a1 > a0) { ctx.hl(ax + x, sy(a0), w, a1 - a0, id, false); ctx.addHit(ax + x, sy(a0), w, a1 - a0, { kind: 'btn', id, onTap: fn }); } };
  if (under) g.dim = true;
  // the art, dim where the band is dark
  const tc = deckTraceCol(), idle = mixHex(C.mid, tc, 0.3), silkCol = mixHex(C.dim, C.mid, 0.45);
  for (let by = top; by < top + bv && by < BH; by++) g.put(ax, sy(by), ART[by], deckOpen(deckBand(by)) ? idle : C.dim);
  { const lk = deckLook();   // silkscreen and vias, toned back
    for (const [x, y, t] of lk.silk) bput(x, y, t, silkCol);
    for (const [x, y] of lk.vias) bput(x, y, 'o', mixHex(C.dim, tc, 0.25)); }
  const fx = d.fx, fxAge = fx ? now - fx.t0 : 0, still = reduced(), en = deckEnergy(pw), lk = deckLook();
  const hh = FX.hs2;
  // the hidden tech blobs (Greg, 2026-12-06): not there at rest. Now and then one blinks on, fading up quick to its
  // dim color or brighter, holds, and fades away. The livelier your deck, the more of them can, and the more often.
  // (A chip going in still shows them all: the ripple, below. Reduced effects: none.)
  if (!under && !still) for (const [x, y, ch, h] of lk.blobs) {
    if (!deckOpen(deckBand(y)) || h > en * 0.75) continue;
    const per = 2600 + 3400 * hh(x, y * 7), cyc = Math.floor((now + per * hh(y, x * 5)) / per), age = (now + per * hh(y, x * 5)) % per;
    if (hh(x * 13 + y, cyc) > 0.08 + 0.22 * en) continue;   // (this time round, it stays dark)
    const life = 600 + 700 * hh(cyc, x + y), k = age < 110 ? age / 110 : age < life - 260 ? 1 : age < life ? (life - age) / 260 : 0;
    if (k <= 0) continue;
    const bright = hh(cyc * 3, x * y + 1) < 0.35, top = bright ? mixHex(tc, C.bright, 0.4) : mixHex(C.dim, tc, 0.15 + 0.3 * en);
    bput(x, y, ch, mixHex(C.bg, top, k), bright && k === 1);
  }
  // SPORE CELL (a cell): the mold creeps over your board from the PSU, more with every run it powers (save.deck.spore;
  // the dev deck: some). G0D's mold, its colors and marks (engine/fx.js moldCol). Never over a socket.
  if (d.slots.PSU === 'SPC') deckMold(bput, d, now, still);
  // snakes on their own, more often the livelier your deck is
  d.snakes = d.snakes || [];
  if (!under && !still && now > (d.ambNext || 0)) {
    d.ambNext = now + (1400 + Math.random() * 4000) * (1.5 - en);   // (Greg, 2026-11-16: a little less often)
    const W = deckWires(), ks = [...W.keys()];
    for (let tries = 0; tries < 12; tries++) { const k = ks[Math.floor(Math.random() * ks.length)], x = k % 64, y = Math.floor(k / 64);
      if (deckOpen(deckBand(y)) && inView(y)) { d.snakes.push({ path: deckWalk(x, y, 10 + Math.floor(Math.random() * 14)), t0: now, ms: 55, dim: true }); break; } }
  }
  // ...and out the under-traces of the socket you have selected, if its chip has power, now and then (mostly out,
  // sometimes back in) (Greg, 2026-11-16: only for the selected socket)
  if (DECK_UNDER_ON && !under && !still && now > (d.undNext || 0)) {
    d.undNext = now + (1200 + Math.random() * 3000) * (1.5 - en);   // (Greg, 2026-11-16: a little less often, 2 at a time at most)
    const live = d.snakes.filter(sn => sn.ch && !sn.under).length >= 2 ? [] : DECK_SOCKETS.filter(s => d.sel.kind === 'socket' && d.sel.id === s.id && deckOpen(s.mk) && d.slots[s.id] && pw.on.has(s.id) && (deckUnder()[s.id] || []).length && inView(s.y + 1));
    if (live.length) { const s = pickR(live, Math.random), sn = deckUnderSnake(s.id, Math.floor(Math.random() * deckUnder()[s.id].length), now, 50 + Math.random() * 30, Math.random() < 0.25); if (sn) d.snakes.push(sn); }
  }
  if (fx && !under) {   // the show
    const dm = deckDist(fx.sid);
    if (fx.kind === 'in') {   // a ripple: two rings out of the socket, lighting the lines and showing the hidden blobs as they pass
      const f1 = fxAge / DECK_WAVE_MS, f2 = f1 - 9;
      if (f2 > dm.max + 4) d.fx = null;
      else {
        for (const [k, dd] of dm.m) { const r1 = f1 - dd, r2 = f2 - dd; const on1 = r1 >= 0 && r1 < 3, on2 = r2 >= 0 && r2 < 2; if (!on1 && !on2) continue;
          const x = k % 64, y = Math.floor(k / 64); if (deckOpen(deckBand(y))) bput(x, y, ART[y][x], on1 && r1 < 1.2 ? mixHex(tc, C.bright, 0.55) : mixHex(idle, tc, 0.8), on1 && r1 < 1.2); }
        const s0 = deckSock(fx.sid) || DECK_PARTS.find(p => p.id === fx.sid);
        for (const [x, y, ch] of lk.blobs) { if (!deckOpen(deckBand(y))) continue;
          const dx = x - clamp(x, s0.x, s0.x + s0.w - 1), dy = y - clamp(y, s0.y, s0.y + s0.h - 1), dd = Math.sqrt(dx * dx + 4 * dy * dy);
          if (dd <= f1 && dd > f1 - 10) bput(x, y, ch, mixHex(tc, C.bright, (10 - (f1 - dd)) / 20), true); }
      }
    } else {   // the light drains into the socket, holds dark, then fills back
      const drain = dm.max * DECK_DRAIN_MS, hold = 300, fill = dm.max * DECK_DRAIN_MS * 1.6;
      const front = fxAge < drain ? dm.max - fxAge / DECK_DRAIN_MS : fxAge < drain + hold ? 0 : (fxAge - drain - hold) / (DECK_DRAIN_MS * 1.6);
      if (fxAge > drain + hold + fill) d.fx = null;
      else { for (let by = top; by < top + bv && by < BH; by++) g.put(ax, sy(by), ART[by], C.dim);   // the board goes dim...
        for (const [k, dd] of dm.m) { if (dd > front) continue; const x = k % 64, y = Math.floor(k / 64); if (deckOpen(deckBand(y))) bput(x, y, ART[y][x], idle); } }   // ...but where the light still is
    }
  }
  // the snakes: a lit head, a short tail, along the wires
  if (!under) for (let i = d.snakes.length - 1; i >= 0; i--) {
    const sn = d.snakes[i], hd = Math.floor((now - sn.t0) / sn.ms);
    if (hd < 0) continue;
    const tl = sn.tail || 5;
    if (sn.ch) {   // a trail (FX.trailCells): box lines in the chip's rarity, fading down the tail
      const cells = FX.trailCells(sn, now);
      if (sn.under && !sn.ended && cells.ended) { sn.ended = true; const e = sn.path[sn.path.length - 1]; if (DECK_TECH_END && deckOpen(deckBand(e[1]))) deckEnd(e[0], e[1], sn.rc, now); }   // (its end where it stops)
      if (cells.done) { d.snakes.splice(i, 1); continue; }
      for (const [x, y, ch, j] of cells) { if (!deckOpen(deckBand(y)) || (sn.under && deckUnderAt(x, y))) continue;   // (under the chips)
        bput(x, y, ch, FX.trailInk(sn.rc, j, tl), j < 2); }
      continue;
    }
    if (hd - tl >= sn.path.length) { d.snakes.splice(i, 1); continue; }
    for (let j = 0; j <= 5; j++) { const c = sn.path[hd - j]; if (!c || !deckOpen(deckBand(c[1]))) continue;
      bput(c[0], c[1], j ? ART[c[1]][c[0]] : (sn.dim ? 'o' : '*'), j ? mixHex(idle, tc, (sn.dim ? 0.55 : 1) - j * 0.12) : mixHex(tc, C.bright, sn.dim ? 0.2 : 0.6), !j); }
  }
  // the socket you have selected: a tech blob around it now and then, in its chip's rarity (the board's trace color
  // when it's empty) (Greg, 2026-11-16)
  if (!under && !still && d.sel.kind === 'socket' && now > (d.selTechNext || 0)) {
    d.selTechNext = now + 500 + Math.random() * 900;
    const s = deckSock(d.sel.id), key = s && d.slots[s.id];
    if (s && deckOpen(s.mk) && inView(s.y + 1)) d.techs = (d.techs || []).concat(deckTechs(s.id, 0, key && DECK_CHIPS[key] ? rarityCol(DECK_CHIPS[key][2]) : tc, now, 1));
  }
  // the trail ends (FX.endCells: a tech blob, a crumble, a mold spot)
  if (!under && d.ends) { d.ends = d.ends.filter(e => FX.endCells(e, now, (x, y, t, c, b) => { if (deckOpen(deckBand(y))) bput(x, y, t, c, b); })); if (!d.ends.length) d.ends = null; }
  // the tech blobs around the selected socket: scrambled, then they settle and glow, then dim out
  if (!under && d.techs) {
    d.techs = d.techs.filter(b => now - b.t0 < b.life);
    for (const b of d.techs) { const a = now - b.t0; if (a < 0 || !deckOpen(deckBand(b.y))) continue;
      const k = a / b.life, txt = a < 140 ? [...b.t].map(() => noiseCh()).join('') : k > 0.8 ? b.t.replace(/./g, '.') : b.t;
      bput(b.x, b.y, txt, a < 140 ? C.bright : mixHex(b.col, C.dim, clamp((k - 0.45) / 0.55, 0, 1)), k < 0.5); }
    if (!d.techs.length) d.techs = null;
  }
  // the mk upgrade (Greg, 2026-11-16: big fanfare): the new board boots, a sweep running down it row by row (dark below
  // it), bursts at its sockets as it passes them, then snakes and a ripple out of the CPU. d.up = { mk, t0, bursts }
  const up = d.up, upAge = up ? now - up.t0 : 0;
  if (up && !under && upAge >= 0) {
    const bt = DECK_BAND_TOP[up.mk], be = DECK_BAND_END[up.mk], sweepMs = 1300, sw = bt + (be - bt) * clamp(upAge / sweepMs, 0, 1);
    if (!up.started) {
      up.started = true; Sound.deckUp(); deckSay(`mk ${deckMk(up.mk)} ONLINE.${up.mk === 4 ? ' the FUSE is lit.' : ' new sockets.'}`, tc);   // (it fits the bar)
      deckScrollTo(Math.max(0, bt - 3)); if (!still) { flash(tc, 0.3, 0.5); shake(5, 0.45); }
    }
    if (upAge < sweepMs) for (let by = Math.max(top, Math.floor(sw) + 1); by < Math.min(be, top + bv); by++) g.put(ax, sy(by), ART[by], C.dim);   // not booted yet
    if (upAge < sweepMs) { const ry = Math.floor(sw); if (ry < be) { bput(0, ry, [...ART[ry]].map(c => c === ' ' ? ' ' : still ? c : Math.random() < 0.3 ? noiseCh() : c).join(''), mixHex(tc, C.bright, 0.6), true); } }
    up.bursts = up.bursts || new Set();
    for (const s of DECK_SOCKETS) { if (s.mk !== up.mk || up.bursts.has(s.id) || sw < s.y + 1) continue;
      up.bursts.add(s.id);
      if (!still && inView(s.y + 1)) { const x = pxX(ax + s.x + s.w / 2 - 0.5), y = pxY(sy(s.y + 1)), cells = [];
        for (let k = 0; k < 16; k++) cells.push({ ch: pickR(['o', '*', '+', '0', '1', '#', '=', '<', '>'], Math.random), x: x + rand(-1, 1) * L.cw, y, col: pickR([tc, C.bright, C.money, tc], Math.random) });
        explode(cells, x, y + L.chh / 2, { power: 0.6, grav: 0.6, life: [0.6, 1.3] }); Sound.lamp(); } }
    if (upAge >= sweepMs && !up.done) {
      up.done = true;
      d.snakes.push(...deckSnakes('cpu', 10, 26, now, 30));
      for (const s of DECK_SOCKETS) if (s.mk === up.mk) d.snakes.push(...deckSnakes(s.id, 2, 16, now, 60));
      d.fx = { kind: 'in', sid: 'cpu', t0: now, lvl: 4, burst: true };
      if (!still) { flash(tc, 0.2, 0.4); const x = pxX(L.wc / 2), y = pxY(y0 + Math.floor(bv / 2)), cells = [];
        for (let k = 0; k < 50; k++) cells.push({ ch: pickR(['*', '+', '~', 'x', '.', 'o', '0', '1'], Math.random), x: x + rand(-6, 6) * L.cw, y: y + rand(-2, 2) * L.chh, col: pickR([tc, C.bright, C.money, C.accent, tc], Math.random) });
        explode(cells, x, y, { power: 1, grav: 0.6, life: [1, 1.8] }); }
    }
    if (upAge > 3500) d.up = null;
  }
  // the CPU: your hacker name (2 lines when it doesn't fit), the mk, the pins blinking in turn
  { const n = deckName(), lines = n.length <= 10 ? [n] : n.split('_');
    bclr(4, 5, 12, 5); lines.forEach((l, i) => bput(6, 6 + i, l, C.money, true)); bput(6, 6 + lines.length, 'mk ' + deckMk(d.mk), C.money);
    const k = Math.floor(now / 170) % 12; let pi = 0;
    for (const by of [4, 10]) for (let x = 3; x <= 16; x++) if (ART[by][x] === 'o') { bput(x, by, 'o', pi % 12 === k ? C.bright : C.money, pi % 12 === k); pi++; }
    for (let by = 4; by <= 10; by++) for (const x of [3, 16]) if ('|+o'.includes(ART[by][x])) bput(x, by, ART[by][x], C.money);
    bput(3, 4, '+-', C.money); bput(15, 4, '-+', C.money); bput(3, 10, '+-', C.money); bput(15, 10, '-+', C.money); }
  // the ROM pins: one per BOARD post you've bought (and switch you've turned on), lit
  { const lit = d.real ? LEGACY.filter(u => legacyLv(u.key) > 0 && !u.placeholder).length : DECK_POSTS.length + d.sw.size + (d.nemesis ? 1 : 0); let n = 0;
    for (let x = 6; x <= 13; x++) if (ART[11][x] !== ' ') { bput(x, 11, ART[11][x], n < lit ? C.rep : C.dim, n < lit); n++; } }
  // the CRASH stick reads out its chip, scrolling when the name is longer than 5 (OFF in red with no power)
  { const key = d.slots.CRS, name = key ? DECK_CHIPS[key][0] : '', on = key && pw.on.has('CRS');
    for (let j = 0; j < 5; j++) {
      let ch = '.';
      if (name && !on) ch = ' OFF '[j];
      else if (name) { const w = deckStickText(DECK_CHIPS[key][0], now), o = Math.floor((5 - w.length) / 2); ch = w[j - o] || '.'; }   // (a word at a time, with a scramble: deckStickText)
      bput(23, 10 + j, ch === ' ' ? '.' : ch, name && !on ? C.danger : name && ch !== '.' && ch !== ' ' ? C.bright : C.dim, !!name);
    } }
  // the ]8[ readout: power left, a blinking ! when a chip has none
  bput(30, 16, pw.off.length ? (Math.floor(now / 400) % 2 ? '!' : ' ') : deckHex(pw.left), pw.off.length ? C.danger : pw.left > 0 ? C.money : C.mid, true);
  // THE BYTE's bits, and the ticker under it
  for (let i = 0; i < 8; i++) bput(26 + i, 23, String(d.bits[i]), d.bits[i] ? C.accent : C.mid, !!d.bits[i]);
  { let s = '........';
    if (d.tick) { const pad = '        ', full = pad + d.tick.text + pad, i = Math.floor((now - d.tick.t) / 140);
      if (i > (full.length - 8) * 2) d.tick = null; else s = full.substr(i % (full.length - 8), 8); }
    bclr(26, 25, 8, 1); bput(26, 25, d.tick ? s : s.replace(/ /g, '.'), d.tick ? C.accent : C.dim, !!d.tick); }
  // the FUSE
  // (its spots are the art's FUSE layer, deck_board_v08: the ")(" at 3,43. Move both together)
  { const p = DECK_PARTS.find(q => q.id === 'fuse'), fx0 = p.x + 3, fy = p.y + 3, fc = d.blown ? C.danger : d.fuse ? C.money : C.dim;
    bput(fx0, fy, d.blown ? (Math.floor(now / 200) % 2 ? '><' : '  ') : deckPenny() ? '()' : ')(', fc, true); bput(fx0, fy - 1, '||', fc); bput(fx0, fy + 1, '||', fc);   // (PENNY: a coin across it)
    if (pw.fuse) {   // (the fuse's power in use on its left, what's left on its right: "6)(2", Greg 2026-12-10)
      bclr(fx0 - 1, fy, 1, 1); bput(fx0 - 1, fy, deckHex(pw.fuse.used), pw.fuse.used ? C.money : C.mid, true);
      bclr(fx0 + 2, fy, 1, 1); bput(fx0 + 2, fy, deckHex(pw.fuse.left), pw.fuse.left ? C.money : C.mid, true); } }
  if (!deckOpen(3)) bput(21, 33, 'mk III', C.dim);
  if (!deckOpen(4)) bput(25, 42, d.blown ? 'FUSE BLOWN' : 'mk IV', d.blown ? C.danger : C.dim);
  // the parts, then the sockets (on top, so their taps win)
  for (const p of DECK_PARTS) bhit(p.x, p.y, p.w, p.h, 'dkp_' + p.id, () => deckTapPart(p.id));
  if (!d.slots.PSU && pw.off.length) { const s = deckSock('PSU'); bbg(s.x, s.y, s.w, s.h, C.danger, 0.15 + 0.2 * (Math.sin(now / 300) + 1) / 2); }   // (no cell: the PSU is where the power goes missing)
  for (const s of DECK_SOCKETS) {
    deckSocket(s, s.x, s.y, bput, bbg, bclr, { sel: d.sel.kind === 'socket' && d.sel.id === s.id, pw, now });
    bhit(s.x, s.y, s.w, s.h, 'dks_' + s.id, () => deckTapSocket(s, bv));
  }
  // sparks: static around a chip that has no power (now and then), and a lot of it while one dies
  const ring = s => { const r = []; for (let x = s.x - 1; x <= s.x + s.w; x++) r.push([x, s.y - 1], [x, s.y + s.h]); for (let y = s.y; y < s.y + s.h; y++) r.push([s.x - 1, y], [s.x + s.w, y]); return r; };
  if (!under) {
    for (const id of pw.off) { const s = deckSock(id), r = ring(s), f = Math.floor(now / 110);
      if (hh(id.charCodeAt(2) + f, f) < 0.18) { const c = r[Math.floor(hh(f, id.charCodeAt(1)) * r.length)]; bput(c[0], c[1], pickR(["'", '*', '+', ','], Math.random), C.danger); } }
    if (pw.crewOff && pw.crewOff.length) { const r = ring(DECK_PARTS.find(q => q.id === 'crew')).filter(([x]) => x >= 0), f = Math.floor(now / 110);   // the CREW JACKS with no power: the same static (Greg, 2026-12-06)
      if (hh(67 + f, f) < 0.18) { const c = r[Math.floor(hh(f, 82) * r.length)]; bput(c[0], c[1], pickR(["'", '*', '+', ','], Math.random), C.danger); } }
    if (fx && fx.kind === 'dead' && fxAge < 1400) { const s = deckSock(fx.sid), r = ring(s);
      for (let i = 0; i < 6; i++) { const c = r[Math.floor(Math.random() * r.length)]; bput(c[0], c[1], noiseCh(), Math.random() < 0.6 ? C.danger : C.bright, true); } }
  }
  // the burst, once, when the socket is on screen (confetti and tech blobs, more the rarer: none when effects are reduced)
  if (fx && !fx.burst && !under) {
    const s = deckSock(fx.sid);
    if (s && inView(s.y + 1)) {
      fx.burst = true;
      const x = pxX(ax + s.x + s.w / 2 - 0.5), y = pxY(sy(s.y + 1));
      if (fx.kind === 'in' && !reduced()) {
        const rc = rarityCol(DECK_CHIPS[d.slots[fx.sid]] ? DECK_CHIPS[d.slots[fx.sid]][2] : 'common'), n = [8, 14, 22, 34, 46][fx.lvl];
        const cells = []; for (let k = 0; k < n; k++) cells.push({ ch: pickR(['o', '*', '+', '0', '1', '#', '=', '.', '<', '>'], Math.random), x: x + rand(-1, 1) * L.cw, y, col: pickR([rc, tc, C.bright, rc, C.money], Math.random) });
        explode(cells, x, y + L.chh / 2, { power: 0.35 + 0.12 * fx.lvl, grav: 0.7, life: [0.5, 0.9 + 0.2 * fx.lvl] });
        if (fx.lvl >= 2) flash(rc, 0.06 + 0.03 * fx.lvl, 0.3);
        if (fx.lvl >= 3) shake(2 + fx.lvl, 0.3);
      } else if (fx.kind === 'dead') { flash(C.danger, 0.08, 0.3); shake(2, 0.25); }
    }
  }
  { // SNEAKERNET's jack (a jack, not a socket: no chip goes in): the art's "snk socket V2" layer (deck_board_v08, where the
    // FUSE was), drawn here so it lights. Its 4th row: skill tree buys, owned of all (the art's 10/40). Lit once NEW USER
    // opens it (save.snkOpen); dim till then, with no count.
    const p = DECK_PARTS.find(q => q.id === 'snk'), on = !!save.snkOpen, col = on ? C.accent : C.dim, a = SCENE_ART.deck.layers['snk socket V2'];
    a.rows.forEach((r, j) => [...r].forEach((c, i) => { if (c !== ' ') bput(a.x + i, a.y + j, c, col, on && j === 2); }));
    bclr(p.x + 1, p.y + 3, 5, 1); bput(p.x + 1, p.y + 3, on ? (snkOwned() + '/' + snkNodeCount()).padStart(5).slice(-5) : '-----', on ? C.text : col); }
  { // the G0D socket (Greg, 2026-12-06): G0D.exe's place, at the board's foot. The art's GODexe layer shows once the NPU
    // is in (deckGodOpen; engine/npu.js), fading toward grey as its clicks go, grey when they're gone (Greg, 2026-12-09).
    // Till then an empty socket, labeled DIV (DIVINE), dim; with a bound NPU waiting to go in, it breathes red.
    const p = DECK_PARTS.find(q => q.id === 'god'), open = deckGodOpen(), a = SCENE_ART.deck.layers.GODexe;
    const rows = open ? a.rows.map(r => r.slice(p.x - a.x)) : DECK_GOD_EMPTY;
    const f = !d.real ? 1 : npuFrac(), wait = d.real && !open && npuBound();
    const col = open ? (f > 0 ? mixHex(C.dim, C.danger, 0.35 + 0.65 * f) : C.dim) : wait ? mixHex(C.dim, LIMBO.red, 0.5 + 0.5 * Math.sin(now / 400)) : C.dim;
    rows.forEach((r, j) => [...r].forEach((c, i) => { if (c !== ' ') bput(p.x + i, p.y + j, c, col, open && f > 0 && /[G0D]/.test(c)); })); }
  if (d.sel.kind === 'part') { const p = DECK_PARTS.find(q => q.id === d.sel.id); if (p) bbg(p.x, p.y, p.w, p.h, C.accent, 0.18); }
  if (pw.crewOff && pw.crewOff.length) { const p = DECK_PARTS.find(q => q.id === 'crew'); bbg(p.x, p.y, p.w, p.h, C.danger, 0.15 + 0.2 * (Math.sin(now / 300) + 1) / 2); }   // a CREW JACK with no power: red, glowing
  // the CREW JACKS' power, between its two ====] lines, as the sockets show theirs under them (Greg, 2026-12-06: "X](1)").
  // Red with one of them out of power. (Its row in the art: deck_board's "X]    |" under the first "X]====]".)
  if (deckOpen(3)) { const p = DECK_PARTS.find(q => q.id === 'crew'), inn = deckJacked(), n = inn.reduce((a, c) => a + deckCrewLv(c), 0), off = pw.crewOff && pw.crewOff.length;
    bclr(p.x + 2, p.y + 2, 3, 1); bput(p.x + 2, p.y + 2, `(${n})`, off ? C.danger : inn.length ? C.mid : C.dim, !!off); }
  // the "more" rows; a drag or the wheel moves a row at a time
  g.clr(0, y0, L.wc, 1); g.clr(0, y0 + sa - 1, L.wc, 1);
  deckMore(ctx, g, 0, L.wc, y0, true, top > 0, () => { d.scroll = clamp(d.scroll - DECK_BOARD_STEP, 0, maxTop); }, 'dkup');
  deckMore(ctx, g, 0, L.wc, y0 + sa - 1, false, top < maxTop, () => { d.scroll = clamp(d.scroll + DECK_BOARD_STEP, 0, maxTop); }, 'dkdn');
  if (under) return;
  d.keyStep = null;
  st.scroll = dd => { d.scrollTo = null; const t = clamp(d.scroll + dd, 0, maxTop); if (t !== d.scroll) { d.scroll = t; Sound.tick(); } };
  g.flush();
}
function deckTapSocket(s, rows) {
  const d = DECK;
  if (d.carry) {
    if (deckFits(d.carry, s) && deckOpen(s.mk)) deckSlot(d.carry, s.id);
    else { Sound.deny(); deckSay(DECK_KITS.includes(d.carry) && s.g === 'boot' ? `${DECK_CHIPS[d.carry][0]} is a KIT: KITs go in ${DECK_KIT_SOCKET}.` : `${DECK_CHIPS[d.carry][0]} doesn't go in ${s.id}.`, C.danger); }
    return;
  }
  // the first tap: its card; the second: the picker (Greg, 2026-11-15)
  if (d.sel.kind === 'socket' && d.sel.id === s.id) return deckPick(s.id);
  deckSelect({ kind: 'socket', id: s.id }); Sound.tick();
}
function deckTapPart(id) {
  const d = DECK; d.carry = null;
  if (id === 'rom') id = 'cpu';   // the ROM is the CPU's: its posts and switches are in the CPU's popup
  if (id === 'cpu' && d.sel.kind === 'part' && d.sel.id === 'cpu') return deckCpuOpen();
  if (id === 'crew' && d.sel.kind === 'part' && d.sel.id === 'crew' && deckOpen(3)) return deckCrewOpen();   // (the second tap: its window)
  if (id === 'snk' && d.sel.kind === 'part' && d.sel.id === 'snk' && save.snkOpen) return snkTree();   // (SNEAKERNET's: its SKILL TREE, engine/snk_host.js)
  if (id === 'god' && d.sel.kind === 'part' && d.sel.id === 'god' && deckGodOpen()) return deckGodTuneOpen();   // (the NPU's popup: G0D.exe's settings)
  deckSelect(id === 'stick' ? { kind: 'socket', id: 'CRS' } : { kind: 'part', id }); Sound.tick();
}
// A sub-tab's first pick, so the info box under it is about that tab (Greg, 2026-12-06: it kept the last tab's socket).
// SLOTS: the CPU; CHIPS: the first chip in the list (deckChipList's order: by group); ON: the first chip running.
function deckTabSel(v) {
  const d = DECK, pw = deckPower();
  const first = ks => ks.length ? { kind: 'chip', key: ks[0] } : { kind: 'part', id: 'cpu' };
  if (v === 'chips') return first(Object.keys(DECK_GROUPS).flatMap(gk => deckOwned().filter(k => DECK_CHIPS[k][1] === gk)));
  if (v === 'on') return first(Object.entries(d.slots).filter(([s, k]) => DECK_CHIPS[k] && (pw.on.has(s) || DECK_CHIPS[k][1] === 'psu')).map(([, k]) => k));
  return { kind: 'part', id: 'cpu' };
}
// A chip's power as the lists say it: a cell gives ("+6 PWR"; cell(n) words it another way), any other chip costs ("PWR 2")
const deckPwrText = (k, cell = n => '+' + n + ' PWR') => DECK_CHIPS[k][1] === 'psu' ? cell(deckCellPower(k)) : 'PWR ' + DECK_CHIPS[k][3];
// A group's header row in a list ("-- CHIPS RUNNING ------"), a blank row above it unless it's the first: the CHIPS tab, ON
function deckListHead(items, name, col, W) {
  if (items.length) items.push({ h: 1, draw: () => {} });
  items.push({ h: 1, draw: (g, ctx, y) => { g.put(1, y, '-- ' + name + ' ', col); g.put(5 + name.length, y, rule(W - 7 - name.length), C.dim); } });
}
// the CHIPS tab: every chip you own, grouped (a chip is 2 rows, a dashed row between)
function deckChipList(ctx, y0, sa) {
  const d = DECK, g = deckGrid(ctx), pw = deckPower(), W = L.wc, items = [];
  for (const gk of Object.keys(DECK_GROUPS)) {
    const ks = deckOwned().filter(k => DECK_CHIPS[k][1] === gk); if (!ks.length) continue;
    deckListHead(items, DECK_GROUPS[gk][0], deckGroupCol(gk), W);
    ks.forEach((key, i) => {
      if (i) items.push(deckSep(0, W));
      items.push({ h: 2, stop: true, draw: (g, ctx, y) => {
        const c = DECK_CHIPS[key], where = deckSlotOf(key), off = !!(where && !pw.on.has(where) && c[1] !== 'psu'), id = 'dkc_' + key;
        if (d.sel.kind === 'chip' && d.sel.key === key) g.bg(0, y, W, 2, C.accent, 0.18);
        ctx.hl(0, y, W, 2, id, false);
        deckFace(g, 2, y, key, off);
        g.put(9, y, c[0], C.bright, true);   // (no counts: a chip home is unlocked, Greg 2026-11-21)
        if (deckBeta(key) && !where) g.put(W - 5, y, 'BETA', C.danger);   // (DECK_BETA: not all there yet)
        // slotted: inverted, so it stands out in the list (Greg, 2026-11-21: white with black text; red with no power)
        if (where) { const t = ' in ' + where + ' ', tx = W - 1 - t.length; g.bg(tx, y, t.length, 1, off ? C.danger : C.bright, 1); g.put(tx, y, t, C.bg, true); }
        g.put(9, y + 1, deckPwrText(key), C.mid);
        g.put(16, y + 1, c[6].slice(0, W - 17), C.text);
        if (off) { g.clr(W - 10, y + 1, 10); g.put(W - 9, y + 1, 'NO POWER', C.danger, true); }
        ctx.addHit(0, y, W, 2, { kind: 'btn', id, onTap: () => { deckSelect({ kind: 'chip', key }); Sound.tick(); } });
      } });
    });
  }
  const sc = deckRows(ctx, g, 0, W, y0, sa, items, d.list, 'dkl');
  st.scroll = sc.line; d.keyStep = sc.step;
  g.flush();
}

// ON (Greg, 2026-11-29: "a list of all the deck bonuses"): what your deck is running. The chips running (slotted,
// powered; the ones with no power after), then your crew plugged in with their boons. Each name in its color (a chip's
// rarity) with its power on the right (Greg, 2026-12-06). THE BOARD's posts moved to YOU > EFFECTS (engine/menus.js
// boardEffects), which lists all of it by what it changes. A long line scrolls (FX.ticker). A chip's row picks it.
// Why a slotted chip has no power: its band is dark (deckPower skips those), or the pool ran out (code review B9).
// (The words match the socket's card below: deckCard's mk III / mk IV lines.)
function deckOffWhy(sid) {
  const mk = deckSock(sid).mk;
  if (deckOpen(mk)) return 'the power runs out first';
  return mk === 4 && DECK.blown ? 'the FUSE is blown' : mk === 4 ? 'mk IV is dark: no FUSE' : 'mk III is dark';
}
function deckActiveList(ctx, y0, sa) {
  const d = DECK, g = deckGrid(ctx), pw = deckPower(), W = L.wc, items = [], t0 = d.onT0 || (d.onT0 = performance.now());
  const head = (name, col) => deckListHead(items, name, col, W);
  const line = (name, text, col, key, i, pwr) => items.push({ h: 2, stop: true, draw: (g, ctx, y) => {
    if (key && d.sel.kind === 'chip' && d.sel.key === key) g.bg(0, y, W, 2, C.accent, 0.18);
    g.put(2, y, name.slice(0, W - 4 - (pwr ? pwr.length + 1 : 0)), col, true);
    if (pwr) g.put(W - 1 - pwr.length, y, pwr, C.mid);
    g.put(2, y + 1, text.length > W - 3 ? FX.ticker(text, W - 3, t0 + i * 700, ctx.now, 6) : text, C.text);
    if (key) { ctx.hl(0, y, W, 2, 'dko_' + key, false); ctx.addHit(0, y, W, 2, { kind: 'btn', id: 'dko_' + key, onTap: () => { deckSelect({ kind: 'chip', key }); Sound.tick(); } }); }
  } });
  let n = 0;
  const slotted = Object.entries(d.slots).filter(([, k]) => DECK_CHIPS[k]), on = slotted.filter(([s]) => pw.on.has(s) || DECK_CHIPS[d.slots[s]][1] === 'psu'), off = slotted.filter(e => !on.includes(e));
  const pwr = k => deckPwrText(k);   // (as the CHIPS list says it)
  if (on.length) { head('CHIPS RUNNING', C.money); on.forEach(([s, k]) => line(DECK_CHIPS[k][0], DECK_CHIPS[k][6], rarityCol(DECK_CHIPS[k][2]), k, n++, pwr(k))); }
  if (off.length) { head('NO POWER', C.danger); off.forEach(([s, k]) => line(DECK_CHIPS[k][0], 'slotted in ' + s + ', but ' + deckOffWhy(s) + '.', C.danger, k, n++, pwr(k))); }
  const crew = deckOpen(3) ? deckJacked() : [];
  if (crew.length) { head('CREW JACKS', C.accent); crew.forEach(c => line(HACKERS[c].name + (deckCrewLv(c) > 1 ? ' LVL 2' : ''), (pw.crewOff.includes(c) ? 'NO POWER. ' : '') + DECK_JACKS[c][deckCrewLv(c) - 1] + '.', pw.crewOff.includes(c) ? C.danger : C.bright, null, n++, 'PWR ' + deckCrewLv(c))); }
  if (!items.length) items.push({ h: 2, draw: (g, ctx, y) => { g.put(2, y, 'nothing on yet.', C.mid); g.put(2, y + 1, 'slot a chip in SLOTS.', C.dim); } });
  d.onList = d.onList || {};
  const sc = deckRows(ctx, g, 0, W, y0, sa, items, d.onList, 'dkon');
  st.scroll = sc.line; d.keyStep = sc.step;
  g.flush();
}

// the card: the bar (the rule, a message, or NO POWER), then 4 rows about what you picked
function deckCard(ctx, y0) {
  const d = DECK, g = deckGrid(ctx), pw = deckPower(), now = ctx.now, W = L.wc;
  // the bar
  if (d.msg && now - d.msg.t < 2600) { g.put(0, y0, rule(W), C.dim); const s = ` ${d.msg.text} `.slice(0, W); g.clr(1, y0, s.length); g.put(1, y0, s, d.msg.col); }
  else if (d.carry) { g.put(0, y0, rule(W), C.dim); const s = ` slotting ${DECK_CHIPS[d.carry][0]}: tap a blinking socket `.slice(0, W); g.clr(1, y0, s.length); g.put(1, y0, s, C.accent); }
  else if (pw.off.length || pw.crewOff.length) {   // NO POWER: red, cycling through the chips (and CREW JACKS) that have none; a tap goes to the one showing
    const psu = () => { const s = deckSock('PSU'); d.view = 'board'; d.pick = null; deckSelect({ kind: 'socket', id: 'PSU' }); deckShow(s.y, s.h, deckViewRows()); };
    const offs = !d.slots.PSU && pw.off.length ? [{ text: 'NO POWER: slot a cell in PSU', go: psu }] : pw.off.map(id => ({ text: `NO POWER: ${DECK_CHIPS[d.slots[id]][0]} in ${id}`, go: () => { const s = deckSock(id); d.view = 'board'; deckSelect({ kind: 'socket', id }); deckShow(s.y, s.h, deckViewRows()); } }))
      .concat(pw.crewOff.map(c => ({ text: `NO POWER: ${HACKERS[c].name} in a jack`, go: () => { d.view = 'board'; deckCrewOpen(); d.pick.sel = c; } })));   // (Greg, 2026-11-22: it opens the jacks)
    const sw = FX.swapLines(offs.map(o => o.text), W - 2, 0, now, 1800);
    g.bg(0, y0, W, 1, st.hoverBtn === 'dkbar' ? C.accent : C.danger, 1); g.put(1, y0, sw.text, C.bg, true);
    if (!d.pick && !d.cpu) ctx.addHit(0, y0, W, 1, { kind: 'btn', id: 'dkbar', onTap: () => {   // (each tap: the next one, Greg 2026-11-16)
      d.offI = d.offI == null || d.offI >= offs.length - 1 ? 0 : d.offI + 1;
      offs[d.offI].go(); Sound.tick(); } });
  } else g.put(0, y0, rule(W), C.dim);
  // the picker is up: the card waits under it (dim), and a tap on it closes the picker
  if (d.pick || d.cpu) { g.dim = true; ctx.addHit(0, y0 + 1, W, 4, { kind: 'btn', id: 'dkcard', onTap: () => { d.pick = null; d.cpu = null; Sound.tick(); } }); }
  const y = y0 + 1, tw = (x) => W - x - 1, tick = (x, text, col = C.text) => g.put(x, y + 2, FX.ticker(text, tw(x), d.selT, now, 6), col);
  const btns = (list, bx = 1) => { for (const [label, col, id, fn, off] of list) bx = deckBtn(ctx, g, bx, y + 3, label, col, id, fn, off); };
  const frame = (s, key) => deckSocket(s, 1, y, g.put, g.bg, g.clr, { key, pw, now });
  const sel = d.sel;
  const chipRows = (key, sid) => {   // the group and power (dim); the name on its rarity chip; the short text (a ticker)
    const c = DECK_CHIPS[key], x = c[1] === 'boss' ? 10 : 8, off = !!(sid && !pw.on.has(sid) && c[1] !== 'psu'), ch = off ? DECK_OFF : chipOf(c[2]);
    const meta = `${DECK_GROUPS[c[1]][0]} · ${deckBeta(key) ? 'BETA · ' : ''}`; g.put(x, y, meta, C.mid);
    g.put(x + meta.length, y, deckPwrText(key, n => 'power ' + n), off ? C.danger : C.mid);
    if (off && Math.floor(now / 500) % 2) g.put(W - 9, y, 'NO POWER', C.danger, true);
    g.bg(x, y + 1, c[0].length + 2, 1, ch.bg, 1); g.put(x + 1, y + 1, c[0], ch.fg, true);
    tick(x + 1, deckBoxKind(key) ? deckBoxLine(deckBoxKind(key)) : sid && deckShellPending(deckSock(sid)) ? 'no shell yet: get ROOT on your crew (THE BOARD > QUESTS).' : c[6]);
    return x;
  };
  if (sel.kind === 'chip') {
    const where = deckSlotOf(sel.key), c = DECK_CHIPS[sel.key];
    frame(where ? deckSock(where) : { id: '---', g: c[1], mk: 2, w: c[1] === 'boss' ? 7 : 5, h: 4 }, sel.key);
    chipRows(sel.key, where);
    // VIEW: the board, scrolled to its socket (Greg, 2026-11-21)
    const view = () => { const s = deckSock(where); d.view = 'board'; d.pick = null; d.carry = null; deckSelect({ kind: 'socket', id: where }); deckShow(s.y, s.h, deckViewRows()); Sound.tick(); };
    btns([['[ SLOT ]', C.accent, 'dkslot', () => deckCarry(sel.key)], ...(where ? [['[ PULL ]', C.bright, 'dkpull', () => deckPull(where)], ['[ VIEW ]', C.bright, 'dkview', view]] : []), ...deckBoxBtn(sel.key)], c[1] === 'boss' ? 10 : 8);
  } else if (sel.kind === 'socket') {
    const s = deckSock(sel.id), key = d.slots[s.id], open = deckOpen(s.mk), [gn, , gt] = DECK_GROUPS[s.g], gc = deckGroupCol(s.g);
    if (s.g === 'glyph') {
      const fb = DECK_FAV_B[d.favB] || DECK_FAV_B.loot;
      if (open) deckFavArt(d.glyph).forEach((l, j) => g.put(1, y + j, l, C.bright, true)); else g.put(1, y + 1, ':mk3:', C.mid);
      g.put(8, y, 'GLYPH · your favourite', C.mid); g.put(9, y + 1, open ? deckFavName(d.glyph) : 'GLY · LOCKED', open ? C.bright : C.mid, true);
      tick(9, open ? (d.glyph == null ? 'pick one of the glyphs you have seen. ' : '') + fb[0] + ': ' + fb[2] + '. (only in corps that show the codex glyphs.)' : 'opens with mk III: the CPU upgrade, an ELITE post on THE BOARD.');
      btns(open ? [['[ CHANGE ]', C.accent, 'dkchg', () => deckPick('GLY')], ['[ ' + fb[0] + ' > ]', C.rep, 'dkfbc', () => deckFavStep(1)]] : d.mk < 3 ? [[deckRepText('mk III', 'deck3'), deckRepCol('deck3'), 'dkmk3', deckUpgrade3]] : [], 8);
    } else if (!open) {
      frame(s);
      g.put(8, y, gn, C.mid); g.put(9, y + 1, `${s.id} · LOCKED`, C.mid, true);
      tick(9, s.mk === 3 ? 'opens with mk III: the CPU upgrade, an ELITE post on THE BOARD.' : d.blown ? 'the FUSE is blown. replace it to light mk IV again.' : 'opens with mk IV: the FUSE, a SYSOP post on THE BOARD.');
      if (s.mk === 3 && d.mk < 3 && d.real && !deckPostOpen('deck3')) g.put(1, y + 3, 'reach ELITE on THE BOARD first.', C.danger, true);
      else btns(s.mk === 3 && d.mk < 3 ? [[deckRepText('mk III', 'deck3'), deckRepCol('deck3'), 'dkmk3', deckUpgrade3]] : s.mk === 4 ? [[d.blown ? '[ REPLACE FUSE ]' : '[ SEE THE FUSE ]', C.rep, 'dkfuse', () => deckTapPart('fuse')]] : [], s.w + 3);
    } else if (key) {
      frame(s); chipRows(key, s.id);
      btns([['[ CHANGE ]', C.accent, 'dkchg', () => deckPick(s.id)],
        ...deckBoxBtn(key)], s.w + 3);
    } else {
      frame(s);
      const n = deckOwned().filter(k => deckFits(k, s)).length;
      const pend = deckShellPending(s);   // (ROOT's: its fine print, a line at a time)
      g.put(8, y, `${gn} · ${n} fit`, C.mid); g.put(9, y + 1, `${s.id} · ${pend ? 'LEASED' : 'EMPTY'}`, pend ? C.rep : C.bright, true);
      tick(9, pend ? QUEST_LINES.rootFine.join('   ') + '   (ROOT: PAPERWORK, THE BOARD > QUESTS)' : s.g !== 'boot' ? gt + '.'
        : s.id === DECK_KIT_SOCKET ? 'the KIT socket: one KIT (a bundle of mods and gear), or any other BOOT chip.' : gt + '. any BOOT chip but a KIT (those go in ' + DECK_KIT_SOCKET + ').');   // (KITs: DECK_KITS)
      btns([['[ CHOOSE ]', C.accent, 'dkchg', () => deckPick(s.id)]], s.w + 3);
    }
  } else if (sel.kind === 'part') deckPartCard(ctx, g, y, sel.id, pw, tick, btns);
  g.flush();
}
function deckPartCard(ctx, g, y, id, pw, tick, btns) {
  const d = DECK, head = (t, sub, subc) => { g.put(1, y, t, C.bright, true); g.put(1, y + 1, sub, subc); };
  if (id === 'cpu') {
    const n = deckName(), open = DECK_SOCKETS.filter(s => deckOpen(s.mk)).length;
    head(`CPU · ${n}`, `mk ${deckMk(d.mk)} · ${['', '', 'USER', 'ELITE', 'SYSOP'][d.mk]}`, C.money);
    tick(1, `your name, printed on your deck. ${open} sockets open, ${Object.keys(d.slots).length} chips in, power ${pw.used} of ${pw.budget}.`);
    btns([['[ OPEN ]', C.accent, 'dkcpu', deckCpuOpen]]);   // (the name comes from your profile: no button here)
  } else if (id === 'byte') {
    g.put(1, y, 'THE BYTE · secret codes', C.bright, true);
    for (let i = 0; i < 8; i++) { const x = 1 + i * 3, on = d.bits[i]; g.put(x, y + 1, `[${on}]`, on ? C.accent : C.text, !!on); ctx.hl(x, y + 1, 3, 1, 'dkbit' + i, false); ctx.addHit(x, y + 1, 3, 1, { kind: 'btn', id: 'dkbit' + i, onTap: () => { d.bits[i] ^= 1; Sound.tick(); } }); }
    g.put(26, y + 1, '0x' + parseInt(d.bits.join(''), 2).toString(16).toUpperCase().padStart(2, '0'), C.mid);
    // (the 0s in text white, not mid: Greg, so they read as switches)
    tick(1, '8 switches. most codes do nothing. the hints are around the game: logos, posts, G0D, the codex.', C.mid);
    btns([['[ ENTER ]', C.accent, 'dkenter', deckEnterByte], ['[ CLEAR ]', C.mid, 'dkclear', () => { d.bits.fill(0); Sound.tick(); }]]);
  } else if (id === 'fuse') {
    head('THE FUSE · mk IV power', d.blown ? 'BLOWN' : d.fuse ? `installed · ${pw.fuse.used} of ${pw.fuse.budget} used` : `not installed · power ${DECK_FUSE_PWR}`, d.blown ? C.danger : d.fuse ? C.money : C.mid);
    tick(1, d.blown ? 'a rival breached your deck and blew it. mk IV is dark until you replace it.' : d.fuse ? 'mk IV is lit. a boss that breaches your deck goes for it (the TEST shows it).' : 'its own power for the bottom board: SUDO and BOSS chips run on it, not the cell. a SYSOP post, after mk III.');
    if (!d.fuse) btns([[deckRepText('INSTALL', 'fuse'), deckRepCol('fuse'), 'dkinst', deckFuseIn]]);   // (have/cost, like every REP button: Greg, 2026-11-29)
    else if (!d.blown && !d.real) btns([['[ TEST: BREACH ]', C.danger, 'dkbreach', () => { d.blown = true; Sound.deny(); deckSay('BREACH: a rival blew your fuse.', C.danger); d.tick = { text: 'FUSE BLOWN. mk IV dark.', t: performance.now() }; }]]);
    else if (d.blown) btns([[`[ REPLACE · ${DECK.rep}/${DECK_REPLACE} REP ]`, DECK.rep >= DECK_REPLACE ? C.rep : C.mid, 'dkrepl', () => deckBuy(null, DECK_REPLACE, () => { d.blown = false; Sound.buy(); deckSay('new fuse. mk IV lit again.'); })]]);
  } else if (id === 'readout') {
    head('READOUT', `cell: ${pw.left} left · ${pw.used} of ${pw.budget} used`, C.money);
    tick(1, 'the cell in PSU powers mk II and III; the FUSE powers mk IV. each chip costs 0-3, shown on its socket. the oldest chips get power first.');
  } else if (id === 'ports') {
    // (Greg, 2026-11-22: cryptic. What goes here is in docs/DECK.md PORTS, for later)
    head('PORTS', FX.swapLines(['no peripherals found...', 'searching...'], L.wc - 2, d.selT, ctx.now, 1800).text, C.mid);
  } else if (id === 'crew') {
    const open = deckOpen(3), inn = open ? deckJacked() : [];
    head('CREW JACKS' + (open ? '' : ' · LOCKED'), open ? inn.length + '/' + deckJackMax() + ' plugged in · PWR ' + inn.reduce((a, c) => a + deckCrewLv(c), 0) + ' · their boons' : 'opens with mk III', open ? C.text : C.mid);
    tick(1, !open ? 'mk III has the jacks.' : inn.length ? inn.map(c => HACKERS[c].name + ' (PWR ' + deckCrewLv(c) + '): ' + DECK_JACKS[c][deckCrewLv(c) - 1] + (pw.crewOff.includes(c) ? ' (NO POWER)' : '') + '.').join('   ')
      : deckCrewPool().length ? 'nobody plugged in. OPEN to plug in your crew.' : 'no crew yet: call crew in on your runs. after 5 calls one can join (THE BOARD > REP).');
    if (open) btns([['[ OPEN ]', C.accent, 'dkcrewo', deckCrewOpen]]);
  } else if (id === 'snk') {   // SNEAKERNET (the merge, step 5): its SKILL TREE, bought with REP (engine/snk_host.js snkTree)
    const on = !!save.snkOpen;
    head('SNEAKERNET' + (on ? '' : ' · LOCKED'), on ? `skill tree · ${snkOwned()}/${snkNodeCount()} · ${save.rep || 0} REP` : 'an old module. 2400 baud.', on ? C.text : C.mid);
    tick(1, on ? 'your skills, bought with REP: on in every sneak. augments and tools go in the kit you pick as you go in.' : 'something old plugs in here. DIALUP would know.');
    if (on) btns([['[ SKILL TREE ]', C.accent, 'dksnk', snkTree]]);
  } else if (id === 'uplink') {
    // (Greg, 2026-12-06: cryptic, like PORTS. G0D.exe went to the G0D socket. What goes here: docs/DECK.md UPLINK)
    head('UPLINK', FX.swapLines(['no carrier...', 'redialing...', 'line busy.'], L.wc - 2, d.selT, ctx.now, 1800).text, C.mid);
  } else if (id === 'god') {   // the NPU (engine/npu.js): locked, waiting to go in, or in (its clicks, its settings)
    const open = deckGodOpen(), left = d.real ? npuLeft() : g0dxCfg().clicks;
    if (open) {
      head('G0D · THE NPU', left > 0 ? `${left}/${d.real ? npuMax() : left} clicks` : 'spent: 0 clicks', left > 0 ? C.danger : C.mid);
      tick(1, left > 0 ? "G0D.exe plays for you on its clicks, every run, till they're gone. a G, a 0 and a D build the gear at a WORKBENCH or THE KILN."
        : 'out of clicks: the socket went grey. fire 27 DIVINE letters at THE KILN (TH3 K1LN) to charge it.');
      btns([['[ TUNE G0D.exe ]', C.accent, 'dkgodt', deckGodTuneOpen]]);
    } else if (d.real && npuBound()) {
      head('DIV · THE NPU', 'bound to you. it fits.', LIMBO.red);
      tick(1, "slot it and it's in for good: it never comes out. then G0D.exe plays on its clicks.");
      btns([['[ SLOT THE NPU ]', LIMBO.red, 'dkgods', deckGodSlot]]);
    } else {
      head('DIV · LOCKED', 'an empty socket. it hums.', C.mid);
      tick(1, d.real && npuMade() ? "the NPU fits here, but it won't take. it isn't bound to you yet." : 'something divine goes in here. nothing you have fits.');
    }
  } else if (id === 'hdr3' || id === 'hdr4') {
    const m = id === 'hdr3' ? 3 : 4;
    head(`EXPANSION · mk ${deckMk(m)}`, deckOpen(m) ? 'plugged in' : 'empty', deckOpen(m) ? C.money : C.mid);
    tick(1, m === 3 ? 'the mk III upgrade plugs in here: the CPU, 600 REP (ELITE).' : 'the mk IV upgrade plugs in here. it needs the FUSE for power.');
    if (m === 3 && d.mk < 3) btns([[deckRepText('mk III', 'deck3'), deckRepCol('deck3'), 'dkmk3', deckUpgrade3]]);
  }
}
// The upgrades are THE BOARD's posts (engine/save.js LEGACY: DECK mk III, THE FUSE): the real deck buys them there
// (buyPost), at those prices; the dev deck pays its own REP. key null: not a post (replacing a blown fuse: REP only).
const deckCost = key => { const u = typeof LEGACY !== 'undefined' && LEGACY.find(p => p.key === key); return u ? u.costs[0] : '?'; };
// A button that costs REP shows what you have against it, dimmed while you're short (Greg, 2026-11-21: REP left the
// deck's top line). It still takes a tap: deckBuy says what's missing.
// a deck post you can buy at your access level on THE BOARD (engine/save.js postOpen)
const deckPostOpen = key => postOpen(LEGACY.find(p => p.key === key));
const deckRepText = (what, key) => `[ ${what} · ${DECK.rep}/${deckCost(key)} REP ]`;
const deckRepCol = key => DECK.rep >= deckCost(key) ? C.rep : C.mid;
const DECK_REPLACE = 100;   // a new fuse after a breach blew it (not a post: REP only)
function deckBuy(key, cost, done) {
  const d = DECK;
  if (d.real && key) {
    const why = buyPost(LEGACY.find(p => p.key === key));
    if (why) { Sound.deny(); return deckSay(why, C.danger); }
    d.mk = deckMkNow(); d.fuse = legacyLv('fuse') > 0;
    return done();
  }
  if (d.real) { if ((save.rep || 0) < cost) { Sound.deny(); return deckSay('not enough REP.', C.danger); } save.rep -= cost; persist(); return done(); }
  if (d.rep < cost) { Sound.deny(); return deckSay('not enough REP.', C.danger); }
  d.rep -= cost; done();
}
function deckUpgrade3() { deckBuy('deck3', deckCost('deck3'), () => { const d = DECK; d.mk = Math.max(d.mk, 3); deckUpShow(3); }); }
// the upgrade fanfare (deckBoard: d.up). seenMk: the mk it last played for, so buying one on THE BOARD plays it the first
// time you open your deck after.
function deckUpShow(mk, delay = 0) { const d = DECK; d.cpu = null; d.pick = null; d.view = 'board'; d.up = { mk, t0: performance.now() + delay }; d.seenMk = Math.max(d.seenMk || 2, mk); }
function deckFuseIn() {
  const d = DECK;
  if (d.mk < 3) { Sound.deny(); return deckSay('mk III first.', C.danger); }
  deckBuy('fuse', deckCost('fuse'), () => { d.fuse = true; d.mk = 4; deckUpShow(4); });
}
