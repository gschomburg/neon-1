// NeoN+1 engine/popup.js: every popup's look and box (popupBg, popupBox, popupDim, popupPen, popupDouble). Moved out of
// engine/render.js (2026-12-11).
'use strict';
NEON_FILES.push(['engine/popup.js', 'v17.00']);

// ---------------- Popup looks (the user, 2026-10-31) ----------------
// Every popup-style box fills its background through popupBg(kind): its look is set here, in one place. A new popup
// type: add it to POPUP_LOOK (and to the table in docs/LAYOUT.md, "Popup looks").
//   quest: a dark purple: the palette's REP color, POPUP_TINT of the way into its background (it follows the palette)
//   plain: the palette's background color (not black: brown on PARCELNET, pink on MOCHI...)
// (The training's POPS popup and the ads draw their own styles; the ads still fill through here, plain.)
//   (box: a box in a screen, THE KILN's recipes; landed: the PIER's LANDED card)
const POPUP_LOOK = { call: 'quest', feat: 'quest', scene: 'quest', hacker: 'plain', event: 'plain', ad: 'plain', box: 'plain', landed: 'plain' };
const POPUP_TINT = 0.16;
const HEX6 = /^#[0-9a-f]{6}$/i;
function popupCol(kind) {
  if ((POPUP_LOOK[kind] || 'plain') !== 'quest' || !HEX6.test(C.bg) || !HEX6.test(C.rep)) return C.bg;
  return moldMix(C.bg, C.rep, POPUP_TINT);
}
// A popup's box (cells): solid, with half-row overlaps so no hairlines show between the rows. A framed box (border, the
// default) keeps its frame on the palette's background and its look inside it (the user, 2026-10-31); border: false
// fills it all (the quest scenes: the whole screen, no frame).
function popupBg(bg, kind, x0, y0, w, h, border = true) {
  const fill = (x, y, ww, hh, col) => { for (let r = 0; r < hh; r++) { bg(x, y + r, ww, col, 1); if (r < hh - 1) bg(x, y + r + 0.5, ww, col, 1); } };
  const col = popupCol(kind);
  if (!border || col === C.bg || w < 3 || h < 3) return fill(x0, y0, w, h, col);
  fill(x0, y0, w, h, C.bg);
  fill(x0 + 1, y0 + 1, w - 2, h - 2, col);
}

// ---------------- A popup's box (Greg, 2026-12-10: one popup system) ----------------
// Every box that comes up over a screen draws its frame here: the overlays (OVERLAYS, engine/scene.js), the boxes in a
// screen (the deck's windows, COLORS) and the cult fight's box. It clears what's under it, fills it by its kind
// (popupBg), and draws the frame: the title on the top border, text at its right (a count, a countdown), [X] at the
// top right. The border goes around them, never under them: two marks in one cell both show (COLORS, 2026-11-30; THE
// KILN's recipe box, 2026-12-10).
// pen: how it draws. popupPen(ctx) draws in the game's cells; the deck (its own grid) and the cult fight (its own frame
// and palette) bring their own: { put(x, y, s, col, bold), clear(x, y, w, h), fill(x, y, w, h, kind), btn(x, y, label,
// col, id, onTap) }.
// o: col (the frame) and bold (its top and bottom; the sides are never bold); title, titleCol, titleBold (default
// true), titleBg (a background under it, where the pen can); lead (the border between the corner and the title, default '-'); right, rightCol, rightBold; close (a function:
// an [X] that calls it) with closeId and closeCol; kind (popupBg's; false: no fill); edges ({ h, v, tl, tr, bl, br }:
// the event card's #=#, the cult fight's double lines). Returns the inside, { x, y, w, h }.
function popupBox(pen, x0, y0, w, h, o = {}) {
  const col = o.col || C.mid, bold = !!o.bold, E = Object.assign({ h: '-', v: '|', tl: '+', tr: '+', bl: '+', br: '+' }, o.edges);
  pen.clear(x0, y0, w, h);
  if (o.kind !== false) pen.fill(x0, y0, w, h, o.kind || 'plain');
  // the top border, left to right: corner, lead, title, the line, right, [X], corner
  const close = o.close ? '[X]' : '', lead = o.title ? (o.lead != null ? o.lead : E.h) : '';
  const right = (o.right || '').slice(0, Math.max(0, w - 2 - close.length));
  const title = (o.title || '').slice(0, Math.max(0, w - 2 - lead.length - right.length - close.length));
  const line = (x, n) => { if (n > 0) pen.put(x, y0, E.h.repeat(n), col, bold); };
  pen.put(x0, y0, E.tl, col, bold);
  if (lead) pen.put(x0 + 1, y0, lead, col, bold);
  const tx = x0 + 1 + lead.length;
  if (title) pen.put(tx, y0, title, o.titleCol || col, o.titleBold !== false, o.titleBg);   // (titleBg: a pen that can, SNEAKERNET's)
  const rx = x0 + w - 1 - close.length - right.length;
  line(tx + title.length, rx - tx - title.length);
  if (right) pen.put(rx, y0, right, o.rightCol || col, o.rightBold != null ? o.rightBold : bold);
  if (close) pen.btn(x0 + w - 1 - close.length, y0, close, o.closeCol || C.mid, o.closeId || 'boxx', o.close);
  pen.put(x0 + w - 1, y0, E.tr, col, bold);
  // the sides and the bottom
  for (let r = 1; r < h - 1; r++) { pen.put(x0, y0 + r, E.v, col, false); pen.put(x0 + w - 1, y0 + r, E.v, col, false); }
  pen.put(x0, y0 + h - 1, E.bl + E.h.repeat(w - 2) + E.br, col, bold);
  return { x: x0 + 1, y: y0 + 1, w: w - 2, h: h - 2 };
}
// The rules every box follows (Greg, 2026-12-10; docs/LAYOUT.md "Popups and messages"): [X] at the top right (and DONE
// or its action at the bottom, where it has one); what's behind it dims (popupDim); a tap off it closes it, unless it
// needs an answer; two taps on a row within POPUP_DOUBLE_MS pick it and close (the deck, COLORS; SNEAKERNET's LOADOUT
// keeps its own copy of the number: sneakernet/loadout.js PK_DOUBLE_MS).
const POPUP_DOUBLE_MS = 450;
// A tap on a box's row: true when it's the second tap on the same one (k) within POPUP_DOUBLE_MS, the take. mem: an
// object the box keeps ({ k, t }), so the deck's pickers (engine/deck_popups.js deckListPicker) and COLORS
// (engine/the_board.js CP_TAP) count the same way.
function popupDouble(mem, k) {
  const t = performance.now(), dbl = mem.k === k && t - mem.t < POPUP_DOUBLE_MS;
  mem.k = dbl ? null : k; mem.t = t;
  return dbl;
}
const POPUP_DIM = 0.6;   // how far what's behind a box goes toward the background (SNEAKERNET's box: the same 0.6)
// Dim what's behind a box, in the game's cells: the cells already drawn in R ({ x, y, w, h }) but not in box go toward
// the background, and a veil goes over R's backgrounds. Call it before popupBox, so the box's fill covers the veil.
function popupDim(ctx, R, box) {
  const inR = (c, Q) => Q && c.cx >= Q.x - 0.5 && c.cx < Q.x + Q.w - 0.5 && c.cy >= Q.y - 0.5 && c.cy < Q.y + Q.h - 0.5;
  const dim = col => HEX6.test(col || '') && HEX6.test(C.bg) ? mixHex(C.bg, col, 1 - POPUP_DIM) : col;
  const cells = ctx.cells || [];
  for (let i = 0; i < cells.length; i++) {   // (copies: a cell may be kept past this frame)
    const c = cells[i];
    if (!inR(c, R) || inR(c, box)) continue;
    cells[i] = Object.assign({}, c, { col: dim(c.col) }, c.piece && c.piece.bg ? { piece: Object.assign({}, c.piece, { bg: dim(c.piece.bg) }) } : {});
  }
  for (let y = R.y; y < R.y + R.h; y++) ctx.bg(R.x, y, R.w, C.bg, POPUP_DIM);
}
// popupBox's pen for the game's cells (a scene's or an overlay's ctx). own: the cells' owner ('hud' for the overlays).
function popupPen(ctx, own = 'hud') {
  return {
    put: (x, y, s, col, bold) => ctx.put(x, y, s, col, own, bold),
    clear: (x, y, w, h) => { if (ctx.cells) clearRect(ctx.cells, x, y, w, h); },
    fill: (x, y, w, h, kind) => popupBg(ctx.bg, kind, x, y, w, h),
    btn: (x, y, label, col, id, onTap) => {   // (hover and the keyboard's focus: the scene's hl, where there is one)
      if (ctx.hl) ctx.hl(x, y, label.length, 1, id, false); else if (st.hoverBtn === id) ctx.bg(x, y, label.length, C.accent, 0.2);
      ctx.put(x, y, label, col, own, true);
      ctx.addHit(x, y, label.length, 1, { kind: 'btn', id, onTap });
    },
  };
}
