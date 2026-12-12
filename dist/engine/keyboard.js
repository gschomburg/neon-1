// NeoN+1 engine/keyboard.js: the on-screen keyboard, in pixels, drawn after the grid. One keyboard for three screens:
// THE KILN's (engine/kiln_view.js: the SPECIAL row's DIVINE keys, the keys it can take ringed), the WORKBENCH's (engine/bench_view.js benchKeys: the SPECIAL row, the number row, your counts) and the cult fight's
// (engine/cultfight_view.js: no SPECIAL row, no number row, every key lit, its keys flashing as you and G0D.exe type,
// the fight's own palette; stage 2 knocks keys loose). All three color a letter by its rarity (engine/bench.js letterTier). It draws and adds its hits;
// what a key does is the caller's. Loads before engine/bench.js.
'use strict';
NEON_FILES.push(['engine/keyboard.js', 'v16.99']);

const KB_ROWS = ['1234567890', 'QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];   // the key rows; the last gets DEL and ENTER
// Its size, at the bottom of the screen: special: with the SPECIAL row over the key rows; numbers: with the number row
// (the cult fight has none: 3 rows). kw / kh: a key; top: where it starts when it's all the way up.
const kbRows = (numbers = true) => numbers ? KB_ROWS : KB_ROWS.slice(1);
function kbGeom(special = true, numbers = true) {
  const n = (special ? 1 : 0) + kbRows(numbers).length, gw = L.wc * L.cw, gap = Math.max(3, Math.round(L.cw * 0.35));
  const kw = (gw - 9 * gap) / 10, kh = Math.min(kw * 1.3, L.chh * 2.2), pad = gap * 2;
  const h = n * kh + n * gap + pad * 2;
  return { x0: L.ox, gw, gap, kw, kh, pad, h, top: H - SAFE.b - h };
}
// The key rows' keys, in pixels: [{ label, x, y, w, h }] (DEL and ENTER on the last row when there are del / enter).
// kbDraw draws these; the cult fight's stage 2 reads them to know where its letters land (engine/cultfight_view.js).
// The left edge of SPECIAL slot i (pixels; the row starts after its SPECIAL label). kbDraw draws there, and THE KILN
// flies a letter from there (engine/kiln_view.js kilnKeyAt).
const kbSpecialX = (G, i) => G.x0 + G.kw * 1.6 + G.gap + i * (G.kw + G.gap);
function kbKeys(o) {
  const G = kbGeom(!!o.special, o.numbers !== false), rows = kbRows(o.numbers !== false), last = rows.length - 1, out = [];
  let y = o.top + G.pad + (o.special ? G.kh + G.gap : 0);
  rows.forEach((row, r) => {
    const side = G.kw * 1.5, extra = r === last ? (o.del ? side + G.gap : 0) + (o.enter ? side + G.gap : 0) : 0;
    let x = G.x0 + (G.gw - (row.length * G.kw + (row.length - 1) * G.gap + extra)) / 2;
    if (r === last && o.del) { out.push({ label: 'DEL', x, y, w: side, h: G.kh }); x += side + G.gap; }
    for (const ch of row) { out.push({ label: ch, x, y, w: G.kw, h: G.kh }); x += G.kw + G.gap; }
    if (r === last && o.enter) out.push({ label: o.enter.label, x, y, w: side, h: G.kh });
    y += G.kh + G.gap;
  });
  return out;
}
// Draw it. o:
//   top        its top edge (pixels: the caller slides it in and out)
//   live       taps go to it (hits are added)
//   special    the SPECIAL row's keys (an array, up to specialSlots; empty spots dashed), or null: no SPECIAL row.
//              A key is a character, or { ch, n, look, onTap }: its own count, colors and tap (a button 'bk_<ch>')
//   count(ch)  how many of a key you hold: its color and the number in its corner; 0: dark (no hit unless dark: true)
//   dark       a key you hold none of still takes taps (the cult fight: it costs INT)
//   del        DEL's tap (null: no DEL)       enter: { label, look: { bg, fg }, onTap } (null: no ENTER)
//   press      { ch, px, py, look }: a key riding the finger (drawn over it; look: its colors, else its letter's)
//   gate(id)   a button's tap, or a stand-in (the training's: engine/tutorial.js tutAllows)
//   numbers    false: no number row (the cult fight)
//   counts     false: no counts: every key lit, no number in its corner (the cult fight: every key's free)
//   look(ch)   a letter key's look for now, { bg, fg }, or null for its rarity's (the cult fight: a key flashing)
//   hint       a key to ring (the training's hint: the cult fight's next key), or a function (ch, special): ring it?
//              (THE KILN: every DIVINE key it can take now)
//   pal        the colors to draw in (default C, the player's palette; the cult fight has its own)
//   loose(ch)  a letter key knocked loose (the cult fight's stage 2), or null: { dx, dy (fractions of the key's size),
//              rot (degrees), ring (pressed once: a real key takes 2), flash }. It's drawn grey and off kilter over its
//              empty slot, on top of the rest, and takes the taps there.
//   flash(ch)  a key lit bright for now (a hit)
//   tint       { a, pulse }: the board goes red by a (0-1), and every key pulses red by pulse (0-1)
// A letter key adds a hit { kind: 'benchkey', key }; DEL and ENTER are buttons 'bk_DEL' / 'bk_<label>'.
function kbDraw(o) {
  const P = o.pal || C, numbers = o.numbers !== false, counts = o.counts !== false;
  const G = kbGeom(!!o.special, numbers), top = o.top, count = counts ? o.count || (() => 1) : () => 1, live = !!o.live;
  g.fillStyle = P.bg; g.fillRect(0, top, W, H - top + 2);
  g.globalAlpha = 0.22; g.fillStyle = P.dim; g.fillRect(0, top, W, H - top + 2); g.globalAlpha = 1;
  const tint = o.tint || null;
  if (tint && tint.a > 0) { g.globalAlpha = Math.min(0.6, tint.a); g.fillStyle = P.danger; g.fillRect(0, top, W, H - top + 2); g.globalAlpha = 1; }
  g.fillStyle = tint && tint.a > 0.15 ? P.danger : P.accent; g.fillRect(0, top, W, 1);
  const font = (w, px) => `${w} ${px}px ${DRAW_FONT.family}`;
  const looseKeys = [];
  let inSpecial = false;   // (drawing the SPECIAL row: a hint function is told)
  const key = (x, y, w, ch, n, onTap = null, label = null, look = null) => {
    const lz = !label && o.loose && o.loose(ch);
    if (lz) {   // knocked loose: its empty slot here; the key itself is drawn on top, after the rest
      g.fillStyle = P.bg; g.globalAlpha = 0.85; g.fillRect(x, y, w, G.kh); g.globalAlpha = 1;
      g.strokeStyle = P.dim; g.lineWidth = 1; g.setLineDash([3, 3]); g.strokeRect(x + 0.5, y + 0.5, w - 1, G.kh - 1); g.setLineDash([]);
      looseKeys.push({ x, y, w, ch, lz });
      return;
    }
    if (!label && o.flash && o.flash(ch)) look = { fg: P.bg, bg: P.bright };
    const hov = st.ptr && st.ptr.x >= x && st.ptr.x <= x + w && st.ptr.y >= y && st.ptr.y <= y + G.kh && live;
    if (n <= 0 && !onTap) {
      g.strokeStyle = P.dim; g.lineWidth = 1; g.strokeRect(x + 0.5, y + 0.5, w - 1, G.kh - 1);
      g.fillStyle = P.dim; g.font = font(DRAW_FONT.bold, Math.round(G.kh * 0.42)); g.fillText(ch, x + w / 2, y + G.kh / 2);
      if (live && o.dark) hits.push({ x, y, w, h: G.kh, kind: 'benchkey', key: ch, dark: true });
      return;
    }
    const chip = look || (!label && o.look && o.look(ch)) || (counts ? letterChip(ch) : chipOf(letterTier(ch)));   // (no counts: the plain rarity, not the bench's word colors)
    g.fillStyle = chip.bg; g.globalAlpha = hov ? 0.8 : 1; g.fillRect(x, y, w, G.kh); g.globalAlpha = 1;
    g.fillStyle = 'rgba(0,0,0,0.28)'; g.fillRect(x, y + G.kh - 3, w, 3);
    if (!label && o.hint && (typeof o.hint === 'function' ? o.hint(ch, inSpecial) : ch === o.hint)) { g.strokeStyle = P.money; g.lineWidth = 3; g.strokeRect(x + 1.5, y + 1.5, w - 3, G.kh - 3); }
    if (!label && tint && tint.pulse > 0) { g.globalAlpha = 0.4 * tint.pulse; g.fillStyle = P.danger; g.fillRect(x, y, w, G.kh); g.globalAlpha = 1; }
    g.fillStyle = chip.fg; g.font = font(DRAW_FONT.bold, Math.round(label ? G.kh * 0.28 : G.kh * 0.46));
    g.fillText(label || ch, x + w / 2, y + G.kh / 2 - 1);
    if (!label && n > 0 && counts) { g.font = font(DRAW_FONT.bold, Math.round(G.kh * 0.24)); g.textAlign = 'right'; g.fillText(n > 15 ? '+' : n.toString(16).toUpperCase(), x + w - 2, y + G.kh - 8); g.textAlign = 'center'; }
    const bid = 'bk_' + (label || ch);
    if (live) hits.push(onTap ? { x, y, w, h: G.kh, kind: 'btn', id: bid, onTap: o.gate ? o.gate(bid, onTap) : onTap } : { x, y, w, h: G.kh, kind: 'benchkey', key: ch });
  };
  g.textAlign = 'center'; g.textBaseline = 'middle';
  let y = top + G.pad;
  if (o.special) {   // the SPECIAL row: wildcards, BLANKs and the DIVINE letters (keys of their own, below)
    g.fillStyle = P.mid; g.font = font(DRAW_FONT.weight, Math.round(G.kh * 0.24)); g.textAlign = 'left';
    g.fillText('SPECIAL', G.x0, y + G.kh / 2); g.textAlign = 'center';
    inSpecial = true;
    for (let i = 0; i < (o.specialSlots || 6); i++) {
      const ch = o.special[i], x = kbSpecialX(G, i);
      if (ch && typeof ch === 'object') key(x, y, G.kw, ch.ch, ch.n, ch.onTap, null, ch.look);   // a key of its own: { ch, n, look, onTap } (the DIVINE letters: engine/bench.js)
      else if (ch) key(x, y, G.kw, ch, count(ch));
      else { g.setLineDash([3, 3]); g.strokeStyle = P.dim; g.strokeRect(x + 0.5, y + 0.5, G.kw - 1, G.kh - 1); g.setLineDash([]); }
    }
    inSpecial = false;
    y += G.kh + G.gap;
    g.fillStyle = P.dim; g.fillRect(G.x0, y - G.gap / 2, G.gw, 1);
  }
  for (const k of kbKeys(o)) {
    if (k.label === 'DEL' && o.del) key(k.x, k.y, k.w, 'DEL', 1, o.del, 'DEL', chipOf('scrap'));
    else if (o.enter && k.label === o.enter.label && k.w > G.kw) key(k.x, k.y, k.w, k.label, 1, o.enter.onTap, k.label, o.enter.look || { bg: P.accent, fg: P.bg });
    else key(k.x, k.y, k.w, k.label, count(k.label));
  }
  // the loose keys, on top: grey, off kilter, with a shadow; one pressed once has a ring. Their hits go last, so a tap
  // finds one before the slot under it (engine/input.js hitAt looks from the top).
  for (const { x, y, w, ch, lz } of looseKeys) {
    const h = G.kh, cx = x + w / 2 + lz.dx * w, cy = y + h / 2 + lz.dy * h, fl = lz.flash > 0;
    g.save(); g.translate(cx, cy); g.rotate((lz.rot || 0) * Math.PI / 180);
    g.shadowColor = 'rgba(0,0,0,0.75)'; g.shadowBlur = 8; g.shadowOffsetY = 4;
    g.fillStyle = fl ? P.mid : P.dim; g.fillRect(-w / 2, -h / 2, w, h);
    g.shadowColor = 'transparent';
    g.fillStyle = 'rgba(0,0,0,0.28)'; g.fillRect(-w / 2, h / 2 - 3, w, 3);
    if (lz.ring) { g.strokeStyle = P.accent; g.lineWidth = 3; g.strokeRect(-w / 2 + 1.5, -h / 2 + 1.5, w - 3, h - 3); }
    g.fillStyle = fl ? P.bg : P.mid; g.font = font(DRAW_FONT.bold, Math.round(h * 0.46)); g.fillText(ch, 0, -1);
    g.restore();
    if (live) hits.push({ x: cx - w / 2, y: cy - h / 2, w, h, kind: 'benchkey', key: ch, loose: true });
  }
  const p = o.press;   // a key (or a slot's letter) riding your finger
  if (p && p.ch && p.px != null) {
    const c = p.look || letterChip(p.ch), w = G.kw * 1.2, h = G.kh * 1.2;
    g.globalAlpha = 0.9; g.fillStyle = c.bg; g.fillRect(p.px - w / 2, p.py - h * 0.8, w, h);
    g.fillStyle = c.fg; g.font = font(DRAW_FONT.bold, Math.round(h * 0.5)); g.fillText(p.ch, p.px, p.py - h * 0.3); g.globalAlpha = 1;
  }
}
