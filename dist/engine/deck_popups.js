// NeoN+1 engine/deck_popups.js: YOUR DECK's popups, over the scroll area: the chip picker (and the list window the
// pickers share), CREW JACKS, MODBOX / GEARBOX, the CPU and the NPU's G0D.exe settings. Moved out of
// engine/deck_screen.js (code review F3, 2026-12-11), which keeps the board, the lists and the card.
'use strict';
NEON_FILES.push(['engine/deck_popups.js', 'v16.97']);

function deckCpuOpen() { DECK.pick = null; DECK.cpu = { t0: performance.now() }; deckSelect({ kind: 'part', id: 'cpu' }); Sound.ui(); }
// The NPU into the G0D socket, for good (engine/npu.js npuSlot): a burst, and the socket lights.
function deckGodSlot() {
  if (!npuSlot()) return Sound.deny();
  Sound.buy(); shake(3, 0.3); flash(LIMBO.red, 0.12, 0.4);
  deckSay('the NPU is in, for good.', LIMBO.red);
  deckSelect({ kind: 'part', id: 'god' });
}
// G0D.exe's settings (the NPU's popup, like the CPU's; Greg, 2026-12-09: a few settings, nothing to unlock). They're
// engine/g0dexe.js g0dxCfg's, kept in the save.
function deckGodTuneOpen() { DECK.pick = null; DECK.cpu = { t0: performance.now(), god: true }; deckSelect({ kind: 'part', id: 'god' }); Sound.ui(); }
const DECK_GOD_TUNE = [   // [setting, name, its words for each value, what it means]
  ['speed', 'SPEED', v => v + 'x', 'how fast it plays. its clicks cost the same.'],
  ['popups', 'POPUPS', v => v ? 'it clicks' : 'it waits', 'clicks through popups and skips scenes, or waits for you.'],
  ['handoff', 'NEW CORPS', v => v ? 'hand back' : 'go on', "low, and every way on is a corp it doesn't know: it stops and hands you the run, or goes on."],
  ['cashout', 'SECTOR 1', v => v ? 'cash out' : 'push on', 'at the first UPLINK it cashes out, or keeps going deeper.'],
  ['build', 'WORKBENCH', v => v ? 'shred + build' : 'shred', "at a WORKBENCH it builds gear it uses from your components, or only shreds what it doesn't use."],
  ['phish', 'PIERS', v => v ? 'PHISH IT ALL' : 'skip', 'every pier, cast till the clicks or the credits run out. or skip them.'],
];
// The CPU's and THE NPU's popups are one panel: a box over the scroll area, its text from x, w wide. Its g clips what
// it draws at the box's right side (x + w), so a long line can't run over the border. Returns { g, X0, W, x, w }.
function deckPanel(ctx, y0, sa, col, title) {
  const raw = deckGrid(ctx), W = Math.min(L.wc, DECK_ART_W), X0 = Math.floor((L.wc - W) / 2), x = X0 + 2, w = W - 4;
  deckBox(ctx, raw, y0, sa, X0, W, sa, col, title, () => { DECK.cpu = null; });
  const g = { get dim() { return raw.dim; }, set dim(v) { raw.dim = v; }, clr: raw.clr, bg: raw.bg, flush: raw.flush,
    put: (px, py, t, c, bold) => raw.put(px, py, t.slice(0, Math.max(0, x + w - px)), c, bold) };
  return { g, X0, W, x, w };
}
// a setting's row in the panel: its name, a [toggle] at the right (tog: [label, col, id, fn]; none: the caller draws
// its own), and under it what it does, scrolling (FX.ticker). The CPU's switches, the NPU's HOW IT PLAYS.
function deckSetRow(ctx, g, x, w, y, { name, col, bold = false, tog, desc, descCol, t0 }) {
  g.put(x, y, name, col, bold);
  if (tog) deckBtn(ctx, g, x + w - tog[0].length, y, tog[0], tog[1], tog[2], tog[3]);
  g.put(x, y + 1, FX.ticker(desc, w, t0, ctx.now, 6), descCol);
}
function deckGodTune(ctx, y0, sa) {
  const d = DECK, cfg = g0dxCfg(), red = LIMBO.red;
  const { g, X0, W, x, w } = deckPanel(ctx, y0, sa, red, 'G0D.exe · THE NPU');
  let y = y0 + 1;
  const left = d.real ? npuLeft() : cfg.clicks, max = d.real ? npuMax() : cfg.clicks;
  g.put(x, y, 'clicks', C.mid); g.put(x + 7, y, `${left}/${max}`, left > 0 ? red : C.dim, true);
  const bw = Math.max(0, w - 8 - String(left).length - String(max).length), fill = max ? Math.round(bw * left / max) : 0;
  if (bw > 2) g.put(x + w - bw, y, '='.repeat(fill) + '.'.repeat(bw - fill), left > 0 ? red : C.dim);
  y += 2;
  g.put(X0 + 1, y++, rule(W - 2), C.dim);
  g.put(x, y++, 'HOW IT PLAYS', C.mid);
  DECK_GOD_TUNE.forEach(([k, name, word, desc], i) => {
    if (y + 1 >= y0 + sa - 1) return;
    const flip = () => {   // (g0dxCfg again: each call makes save.g0dx afresh)
      const c = g0dxCfg(); c[k] = k === 'speed' ? G0DX_SPEEDS[(G0DX_SPEEDS.indexOf(c[k]) + 1) % G0DX_SPEEDS.length] : !c[k];
      persist(); Sound.tick(); };
    deckSetRow(ctx, g, x, w, y, { name, col: C.bright, tog: ['[' + word(cfg[k]) + ']', C.accent, 'dkgt' + k, flip], desc, descCol: C.text, t0: d.cpu.t0 + i * 900 });
    y += 2;
  });
  const ly = y0 + sa - 2;
  if (ly > y) g.put(x, ly, 'NPU · bound at ASHLAR', C.dim);
  g.flush();
}


// The picker: a popup over the scroll area, a set height, like a store: the list (it scrolls), then the one you
// picked: its name, its power, its long text, and SLOT. A tap picks; SLOT puts it in and closes (Greg, 2026-11-15).
const DECK_PICK_INFO = 8;   // the divider and 7 rows: name, power, 4 rows of text, the button
// The deck's list pickers (the chip picker, CREW JACKS, MODBOX / GEARBOX) are one window: a box over the scroll area,
// a status line, the list (it scrolls: deckRows; a tap picks, a second tap takes it: popupDouble), a |---| divider in
// the box's color, then the one you picked, with its button at y + 6. Each picker keeps only its rows and its info.
// o: { title, col, close, status: [text, col], empty (words for an empty list, else null), keys, first() (the pick
// to start on), h (a row's height), id (deckRows' "more" ids), rowId, row(g, ctx, y, k, IX, IW),
// info(g, x, y, w, k): draws the info and returns its button [label, col, off, note], go(k) }
function deckListPicker(ctx, y0, sa, o) {
  const d = DECK, p = d.pick, g = deckGrid(ctx), keys = o.keys, h = o.h || 2;
  const W = Math.min(L.wc, DECK_ART_W), X0 = Math.floor((L.wc - W) / 2), IX = X0 + 1, IW = W - 2, LR = Math.max(5, sa - 3 - DECK_PICK_INFO);
  deckBox(ctx, g, y0, sa, X0, W, sa, o.col, o.title, o.close || (() => { d.pick = null; }));
  // the status line gets the whole row: whatever goes there has to fit W - 4 (Greg, 2026-11-15)
  g.put(X0 + 2, y0 + 1, o.status[0].slice(0, W - 4), o.status[1] || C.dim);
  if (o.empty) {
    wrapText(o.empty, IW - 2).forEach((l, j) => g.put(IX + 1, y0 + 3 + j, l, C.mid));
    p.keys = null; g.flush(); return;
  }
  if (p.sel == null || !keys.includes(p.sel)) p.sel = o.first();
  const tap = p.tap || (p.tap = { k: null, t: 0 });
  const row = (g, ctx, y, k) => {
    const id = o.rowId + k;
    if (p.sel === k) g.bg(IX, y, IW, h, C.accent, 0.18);
    ctx.hl(IX, y, IW, h, id, false);
    // a tap picks it; a second tap on it soon after (a double tap / click) takes it, like the button (Greg, 2026-11-15)
    ctx.addHit(IX, y, IW, h, { kind: 'btn', id, onTap: () => {
      if (popupDouble(tap, k)) return o.go(k);
      if (p.sel !== k) { p.sel = k; Sound.tick(); }
    } });
    o.row(g, ctx, y, k, IX, IW);
  };
  const items = [], idx = {};
  keys.forEach((k, i) => {
    if (i) items.push(deckSep(IX, IW));
    idx[k] = items.length;
    items.push({ h, stop: true, draw: (g, ctx, y) => row(g, ctx, y, k) });
  });
  const sc = deckRows(ctx, g, IX, IW, y0 + 2, LR, items, p.s, o.id);
  if (!p.shown) { sc.show(idx[p.sel]); p.shown = true; }
  st.scroll = sc.line; d.keyStep = null;
  const go = () => o.go(p.sel);
  p.keys = { go, move: dd => { const i = keys.indexOf(p.sel), j = clamp(i + dd, 0, keys.length - 1); if (j !== i) { p.sel = keys[j]; sc.show(idx[p.sel]); Sound.tick(); } } };
  // the one you picked
  const iy = y0 + 2 + LR, x = IX + 1, y = iy + 1;
  g.put(X0, iy, '|' + '-'.repeat(W - 2) + '|', o.col);
  const b = o.info(g, x, y, IW - 2, p.sel);
  const nx = deckBtn(ctx, g, x, y + 6, b[0], b[1], 'dkgo', go, !!b[2]);
  if (b[3]) g.put(nx, y + 6, b[3], C.mid);
  g.flush();
}
// The chip picker: a socket's choices, NONE (or the glyphs), then what fits
function deckPicker(ctx, y0, sa) {
  const d = DECK, p = d.pick, s = deckSock(p.id), pw = deckPower(), cur = d.slots[s.id], glyph = s.g === 'glyph';
  const keys = glyph ? deckFavPool() : ['NONE'].concat(deckOwned().filter(k => deckFits(k, s)));
  if (glyph && !keys.length) { d.pick = null; return; }   // (nothing seen yet)
  deckListPicker(ctx, y0, sa, {
    title: `${s.id} · ${DECK_GROUPS[s.g][0]}${s.id === DECK_KIT_SOCKET ? ' · KIT' : ''}`, col: deckGroupCol(s.g),
    // (the status line: the group's text for now; the header already shows your power)
    status: [s.g !== 'boot' ? DECK_GROUPS[s.g][2] : s.id === DECK_KIT_SOCKET ? 'KIT: one KIT, or any BOOT chip' : 'what a run starts with. KIT: BT1'],
    keys, first: () => glyph ? (keys.includes(d.glyph) ? d.glyph : keys[0]) : cur || keys[1] || 'NONE',
    h: glyph ? 3 : 2, id: 'dkpk', rowId: 'dkk_',
    row: (g, ctx, y, k, IX, IW) => deckPickRow(g, ctx, y, k, IX, IW, s, cur, pw),
    info: (g, x, y, w, k) => deckPickInfo(ctx, g, x, y, w, k, s, cur, pw),
    go: k => deckPickGo(k, s, cur) });
}
// A popup over the scroll area: the board, dim, around it; a box W wide and H tall at X0, y0 with the title on its
// top border and [X] at the right. Returns nothing; the caller fills rows y0 + 1 to y0 + H - 2. Its frame is popupBox's
// (engine/render.js), drawn in the deck's own grid (g); no fill: the box is the deck's own background.
function deckBox(ctx, g, y0, sa, X0, W, H, col, title, close) {
  deckBoard(ctx, y0, sa, g); g.dim = false;
  const pen = { put: (x, y, s, c, b) => g.put(x, y, s, c, b), clear: (x, y, w, h) => g.clr(x, y, w, h), fill: () => {},
    btn: (x, y, label, c, id, fn) => deckBtn(ctx, g, x, y, label, c, id, fn) };
  popupBox(pen, X0, y0, W, H, { kind: false, col, title: ` ${title} `.slice(0, W - 8), close: () => { close(); Sound.tick(); }, closeId: 'dkbx' });
}
// a row in the picker's list (its highlight and tap: deckListPicker)
function deckPickRow(g, ctx, y, k, IX, IW, s, cur, pw) {
  const d = DECK;
  if (s.g === 'glyph') {
    deckFavArt(k).forEach((l, j) => g.put(IX + 1, y + j, l, C.bright, true));
    g.put(IX + 8, y, deckFavName(k), C.bright, true); if (k === d.glyph) g.put(IX + IW - 7, y, 'in GLY', C.accent);
    g.put(IX + 8, y + 1, (ART_GLYPHS[k].lore[0] || '').slice(0, IW - 9), C.mid);
    return;
  }
  if (k === 'NONE') {
    g.put(IX + 1, y, '- -', C.mid); g.put(IX + 1, y + 1, ' - ', C.mid);
    g.put(IX + 6, y, 'NONE', cur ? C.bright : C.mid, true); if (!cur) g.put(IX + IW - 6, y, 'empty', C.accent);
    g.put(IX + 6, y + 1, cur ? `pull ${DECK_CHIPS[cur][0]} out` : `leave ${s.id} empty`, C.mid);
    return;
  }
  const c = DECK_CHIPS[k], where = deckSlotOf(k), nx = IX + (c[1] === 'boss' ? 8 : 6), sh = deckPickShort(k, s, cur, pw);
  deckFace(g, IX + 1, y, k, false);
  g.put(nx, y, c[0], C.bright, true);
  if (where) g.put(IX + 19, y, 'in ' + where, where === s.id ? C.accent : C.mid);
  const pt = deckPwrText(k, n => '+' + n); g.put(IX + IW - pt.length, y, pt, sh ? C.danger : C.money, sh > 0);
  g.put(nx, y + 1, c[6].slice(0, IX + IW - nx), C.text);
}
// how much power a chip would be short in this socket: what's left, plus what this socket's chip frees, plus its own
// if it's on somewhere else (0: it'd get power)
function deckPickShort(k, s, cur, pw) {
  const c = DECK_CHIPS[k], where = deckSlotOf(k);
  if (c[1] === 'psu' || where === s.id) return 0;
  const room = deckLeft(pw, s) + (cur && pw.on.has(s.id) ? DECK_CHIPS[cur][3] : 0) + (where && pw.on.has(where) ? c[3] : 0);
  return Math.max(0, c[3] - room);
}
function deckPickGo(k, s, cur) {
  const d = DECK; d.pick = null;
  if (s.g === 'glyph') { if (k !== d.glyph) { d.glyph = k; Sound.buy(); deckSay(`${deckFavName(k)} is your glyph.`); } return; }
  if (k === 'NONE') { if (cur) deckPull(s.id); else Sound.tick(); return; }
  if (deckSlotOf(k) !== s.id) deckSlot(k, s.id); else Sound.tick();
}
// the picked one: its name on its rarity chip, rarity and power, its long text (4 rows at most); returns the button
// (deckListPicker draws it)
function deckPickInfo(ctx, g, x, y, w, k, s, cur, pw) {
  const d = DECK;
  const text = t => wrapText(t, w).slice(0, 4).forEach((l, j) => g.put(x, y + 2 + j, l, C.text));
  if (s.g === 'glyph') {
    g.put(x, y, deckFavName(k), C.bright, true); g.put(x, y + 1, 'GLYPH · codex glyphs only', C.mid);
    // the bonus (the socket's, whichever glyph): [<] NAME [>] and what it does; the ones still to buy, on THE BOARD
    const fb = DECK_FAV_B[d.favB] || DECK_FAV_B.loot, lock = Object.keys(DECK_FAV_B).filter(b => !deckFavBOpen(b)).map(b => DECK_FAV_B[b][0]);
    g.put(x, y + 2, 'bonus', C.mid);
    deckBtn(ctx, g, x + 6, y + 2, '[<]', C.accent, 'dkfbL', () => deckFavStep(-1));
    deckBtn(ctx, g, x + 10, y + 2, fb[0].padEnd(9), C.rep, 'dkfb', () => deckFavStep(1));
    deckBtn(ctx, g, x + 20, y + 2, '[>]', C.accent, 'dkfbR', () => deckFavStep(1));
    wrapText(fb[2] + '.', w).slice(0, 2).forEach((l, j) => g.put(x, y + 3 + j, l, C.text));
    if (lock.length) g.put(x, y + 5, ('on THE BOARD: ' + lock.join(', ')).slice(0, w), C.dim);
    return [k === d.glyph ? '[ IN GLY ]' : '[ PICK IT ]', C.accent, k === d.glyph];
  }
  if (k === 'NONE') {
    g.put(x, y, 'NONE', C.bright, true); g.put(x, y + 1, 'an empty socket', C.mid);
    text(cur ? `pull ${DECK_CHIPS[cur][0]} out of ${s.id}. it goes back in your chips.` : `leave ${s.id} empty.`);
    return [cur ? `[ EMPTY ${s.id} ]` : '[ EMPTY ]', C.bright, !cur];
  }
  const c = DECK_CHIPS[k], ch = chipOf(c[2]), where = deckSlotOf(k), sh = deckPickShort(k, s, cur, pw);
  g.bg(x, y, c[0].length + 2, 1, ch.bg, 1); g.put(x + 1, y, c[0], ch.fg, true);
  const meta = `${c[2]} · ` + deckPwrText(k, n => 'power ' + n) + (deckBeta(k) ? ' · BETA' : ''); g.put(x, y + 1, meta, C.mid);
  if (sh) g.put(x + meta.length + 1, y + 1, `· needs ${sh} more`, C.danger);
  text(c[4]);
  if (where === s.id) return [`[ IN ${s.id} ]`, C.accent, true];
  return [`[ ${where ? 'MOVE' : 'SLOT'} TO ${s.id} ]`, C.accent, false, where ? `from ${where}` : null];
}

// The CREW JACKS' window (Greg, 2026-11-22: a window, like the CPU's): your crew, a row each, then the one you picked:
// its boon and [ PLUG IN ] / [ UNPLUG ]. The jacks fill in order; power goes to the chips first, then the jacks.
function deckCrewOpen() { const d = DECK; d.cpu = null; d.carry = null; d.pick = { id: 'CREW', s: { top: 0 }, t0: performance.now() }; deckSelect({ kind: 'part', id: 'crew' }); Sound.ui(); }
function deckCrewPicker(ctx, y0, sa) {
  const d = DECK, pw = deckPower(), keys = deckCrewPool(), max = deckJackMax(), inn = deckJacked();
  deckListPicker(ctx, y0, sa, {
    title: 'CREW JACKS', col: C.text,
    status: [inn.length + '/' + max + ' jacks · PWR 1 each, LVL 2: 2'],
    empty: keys.length ? null : 'no crew yet. call crew in on your runs: after 5 calls one can join your crew (THE BOARD > REP). then plug them in here.',
    keys, first: () => inn[0] || keys[0], id: 'dkcr', rowId: 'dkcr_',
    row: (g, ctx, y, k, IX, IW) => deckCrewRow(g, ctx, y, k, inn, pw, IX, IW),
    info: (g, x, y, w, k) => {   // name, level and power, its boon (and what LVL 2 does)
      const lv = deckCrewLv(k), on = inn.includes(k), dark = pw.crewOff.includes(k);
      g.put(x, y, HACKERS[k].name, hkInk(k), true);
      g.put(x, y + 1, 'LVL ' + lv + ' · PWR ' + lv + (on ? (dark ? ' · NO POWER' : ' · jacked in') : ''), dark ? C.danger : C.mid);
      const boon = wrapText(DECK_JACKS[k][lv - 1] + '.', w).slice(0, 2);
      boon.forEach((l, j) => g.put(x, y + 2 + j, l, C.text));
      if (lv < 2) wrapText('LVL 2: ' + DECK_JACKS[k][1] + '.', w).slice(0, 4 - boon.length).forEach((l, j) => g.put(x, y + 2 + boon.length + j, l, C.dim));
      return [on ? '[ UNPLUG ]' : '[ PLUG IN ]', on ? C.bright : C.accent];
    },
    go: deckJackToggle });   // (a double tap plugs in, or out)
}
function deckCrewRow(g, ctx, y, k, inn, pw, IX, IW) {
  const p = DECK.pick, lv = deckCrewLv(k), j = inn.indexOf(k);
  g.put(IX + 1, y, j >= 0 ? '[' + (j + 1) + ']' : '[ ]', j >= 0 ? (pw.crewOff.includes(k) ? C.danger : C.accent) : C.dim, j >= 0);
  const dark = pw.crewOff.includes(k);   // (no power: red, and NO POWER blinks over its level)
  g.put(IX + 5, y, HACKERS[k].name, dark ? C.danger : hkInk(k), true);
  const r = dark && Math.floor(ctx.now / 500) % 2 ? 'NO POWER' : 'LVL ' + lv + ' · PWR ' + lv; g.put(IX + IW - r.length - 1, y, r, dark ? C.danger : C.mid, dark);
  g.put(IX + 5, y + 1, FX.ticker(DECK_JACKS[k][lv - 1], IW - 6, p.t0, ctx.now, 6), C.text);
}
// MODBOX / GEARBOX's picker (Greg, 2026-11-30): a popup like CREW JACKS and the chip picker. The list (NONE, then every
// mod or gear you can pick, by rarity, like a store); a tap picks, a double tap assigns; under it the one you picked:
// name, rarity (and the stack, for gear), its text, [ ASSIGN ]. Opened from the chip's card or the CPU.
const deckBoxKind = key => key === 'AR1' ? 'mod' : key === 'GB1' ? 'gear' : null;
const deckBoxLine = kind => { const d = DECK, b = DECK_BOXES[kind], k = d[b.field];
  return k ? 'every run starts with: ' + (kind === 'gear' ? gearboxN(k) + ' ' : '') + deckBoxIt(kind, k).name + (kind === 'gear' && gearId(k).tier ? ' (' + deckBoxIt(kind, k).rarity + ')' : '') : 'nothing yet. pick a ' + kind + '.'; };
const deckBoxBtn = key => deckBoxKind(key) ? [['[ PICK ]', C.accent, 'dkbox', () => deckBoxOpen(deckBoxKind(key))]] : [];
function deckBoxOpen(kind) {
  const d = DECK; d.carry = null;
  d.pick = { id: 'BOX', kind, s: { top: 0 }, t0: performance.now(), back: d.cpu ? 'cpu' : null }; d.cpu = null;
  Sound.ui();
}
function deckBoxClose() { const d = DECK, back = d.pick && d.pick.back; d.pick = null; if (back === 'cpu') d.cpu = { t0: performance.now() }; }
function deckBoxGo(k) {
  const d = DECK, p = d.pick, b = DECK_BOXES[p.kind];
  deckBoxSet(p.kind, k === 'NONE' ? null : k);
  Sound.buy(); deckSay(k === 'NONE' ? b.name + ': nothing.' : b.name + ': ' + deckBoxIt(p.kind, k).name + '.');
  deckBoxClose();
}
function deckBoxPicker(ctx, y0, sa) {
  const d = DECK, p = d.pick, b = DECK_BOXES[p.kind], cur = d[b.field], keys = ['NONE'].concat(deckBoxPool(p.kind)), inn = deckSlotOf(b.chip);
  deckListPicker(ctx, y0, sa, {
    title: b.name, col: C.accent, close: deckBoxClose,
    status: inn ? [p.kind === 'mod' ? "a mod you've found, every run." : "a stack of gear you've found, every run."] : ['not slotted: slot it in BOOT.', C.danger],
    empty: keys.length < 2 ? 'nothing to pick yet: find ' + (p.kind === 'mod' ? 'mods' : 'gear') + ' on your runs and they show up here.' : null,
    keys, first: () => cur && keys.includes(cur) ? cur : keys[1], id: 'dkbx', rowId: 'dkbx_',
    row: (g, ctx, y, k, IX, IW) => deckBoxRow(g, ctx, y, k, cur, IX, IW),
    info: (g, x, y, w, k) => {   // its name, its rarity (gear: the stack), its text
      const mine = k === cur || (k === 'NONE' && !cur);
      if (k === 'NONE') { g.put(x, y, 'NONE', C.bright, true); g.put(x, y + 1, 'start runs without one.', C.mid); }
      else {
        const it = deckBoxIt(p.kind, k);
        g.put(x, y, it.name, C.bright, true);
        g.put(x, y + 1, (it.rarity || '') + (p.kind === 'gear' ? ' · ' + gearboxN(k) + ' a run' : ''), rarityCol(it.rarity));
        wrapText(it.desc || it.tip || '', w).slice(0, 4).forEach((l, j) => g.put(x, y + 2 + j, l, C.text));
      }
      return [mine ? '[ ASSIGNED ]' : '[ ASSIGN ]', mine ? C.bright : C.accent];
    },
    go: deckBoxGo });   // (a double tap assigns)
}
function deckBoxRow(g, ctx, y, k, cur, IX, IW) {
  const p = DECK.pick, it = k === 'NONE' ? null : deckBoxIt(p.kind, k);
  const mine = k === cur || (k === 'NONE' && !cur);
  if (k === 'NONE') { g.put(IX + 1, y, 'NONE', C.mid, true); g.put(IX + 1, y + 1, 'nothing at the start', C.dim); }
  else {
    g.put(IX + 1, y, it.name, rarityCol(it.rarity), true);
    if (p.kind === 'gear') g.put(IX + 2 + it.name.length, y, 'x' + gearboxN(k), C.mid);
    g.put(IX + 1, y + 1, FX.ticker(it.tip || it.desc || '', IW - 2, p.t0, ctx.now, 6), C.text);
  }
  if (mine) g.put(IX + IW - 9, y, 'ASSIGNED', C.accent);
}
function deckJackToggle(k) {
  const d = DECK, max = deckJackMax(), name = HACKERS[k].name;
  if (d.crew.has(k)) { d.crew.delete(k); Sound.tick(); return deckSay(name + ' unplugged.'); }
  if (deckJacked().length >= max) { Sound.deny(); return deckSay(max + ' jacks: unplug one first.', C.danger); }
  d.crew.add(k);
  if (deckPower().crewOff.includes(k)) { Sound.deny(); return deckSay('no power: ' + name + ' needs ' + deckCrewLv(k) + '.', C.danger); }
  Sound.buy(); deckSay(name + ' jacked in.');
}

// The CPU's popup (Greg, 2026-11-15): your deck at a glance (chips in, power), the mk ladder with the upgrade, the
// ROM (the BOARD posts you've bought, lit, and the switches), and a line of lore. A set height, like the picker.
function deckCpu(ctx, y0, sa) {
  const d = DECK, pw = deckPower(), { g, X0, W, x, w } = deckPanel(ctx, y0, sa, C.money, `CPU · ${deckName()}`);
  let y = y0 + 1;
  const sep = () => { g.put(X0 + 1, y++, rule(W - 2), C.dim); };
  const head = t => { g.put(x, y++, t, C.mid); };
  g.put(x, y++, `mk ${deckMk(d.mk)} · ${['', '', 'USER', 'ELITE', 'SYSOP'][d.mk]} access`, C.money);
  y++;
  // the deck at a glance
  const open = DECK_SOCKETS.filter(q => deckOpen(q.mk) && q.g !== 'glyph'), inn = open.filter(q => d.slots[q.id]).length;
  g.put(x, y, 'chips in', C.mid); g.put(x + 9, y, `${inn}/${open.length}`, C.bright, true);
  g.put(x + 15, y, 'pwr', C.mid); g.put(x + 19, y, `${pw.used}/${pw.budget}`, pw.off.length ? C.danger : C.money, true);
  if (pw.fuse) g.put(x + 25, y, `F${pw.fuse.used}/${pw.fuse.budget}`, C.money, true);
  else if (pw.off.length) g.put(x + 25, y, `!${pw.off.length}`, C.danger, true);
  y++;
  sep();
  // the mk ladder
  head('UPGRADES');   // (the words: it's your deck; mk III and mk IV are its upgrades; THE BOARD is the BBS. Greg, 2026-11-29)
  const rungs = [[2, 'USER', 'your deck to start'], [3, 'ELITE', 'GLYPH, OVERVOLT, crew'], [4, 'SYSOP', 'SUDO, BOSS, HEAT']];
  for (const [m, lv, what] of rungs) {
    const have = m <= d.mk, lit = deckOpen(m);
    g.put(x, y, (have ? '* ' : '. ') + 'mk ' + deckMk(m), have ? (lit ? C.money : C.danger) : C.dim, have);
    g.put(x + 10, y, what.slice(0, w - 10), have ? C.text : C.mid);
    y++;
    let bx = x + 10;
    // not at that access level on THE BOARD yet: it says so, loud, in place of the button (Greg, 2026-11-21)
    if (m === 3 && !have) { if (d.real && !deckPostOpen('deck3')) g.put(bx, y, 'reach ELITE first', C.danger, true); else deckBtn(ctx, g, bx, y, deckRepText('INSTALL', 'deck3'), deckRepCol('deck3'), 'dkmk3', deckUpgrade3, d.mk !== 2); }
    else if (m === 4 && !have) { if (d.mk < 3) g.put(bx, y, 'mk III, then the FUSE', C.dim); else if (d.real && !deckPostOpen('fuse')) g.put(bx, y, 'reach SYSOP first', C.danger, true); else deckBtn(ctx, g, bx, y, deckRepText('THE FUSE', 'fuse'), deckRepCol('fuse'), 'dkmk4', deckFuseIn); }
    else if (m === 4 && d.blown) g.put(bx, y, 'the FUSE is blown', C.danger);
    else g.put(bx, y, lv + ' access', C.dim);
    y++;
  }
  sep();
  // the ROM's switches: BOARD posts you can turn off for your next run (Greg, 2026-11-15: no list of the posts, you
  // can see them lit; the room goes to the switches, each with its text). NEMESIS cycles through the corps, or none.
  head('SETTINGS · for your next run');
  const sws = deckSwitches();
  if (!sws.length) { g.put(x, y++, 'none yet: STARTER POOL, STRAY', C.dim); g.put(x, y++, 'and NEMESIS (THE BOARD) go here.', C.dim); }
  sws.forEach((k, i) => {
    const pk = DECK_PICKERS.includes(k), on = pk ? !!d[k] : d.sw.has(k), p = deckPost(k);
    const [ton, toff] = DECK_SWITCH_TEXT[k] || ['[on]', '[off]'];
    const flip = () => { if (d.sw.has(k)) d.sw.delete(k); else d.sw.add(k); Sound.tick(); };
    deckSetRow(ctx, g, x, w, y, { name: p.name, col: on ? C.bright : C.mid, bold: on, tog: pk ? null : [on ? ton : toff, on ? C.accent : C.mid, 'dksw' + k, flip],
      desc: p.desc, descCol: on ? C.text : C.dim, t0: d.cpu.t0 + i * 900 });
    if (pk) {   // [<] CORP [>] / [<] MOD [>] (Greg, 2026-11-16: lots of corps; like THE BOARD's NEMESIS picker). The name steps forward too.
      const pool = deckNemPool, nameOf = v => CORPS[v].name;
      const step = dd => { const cs = pool(); d[k] = cs[((cs.indexOf(d[k]) + dd) % cs.length + cs.length) % cs.length]; Sound.tick(); };
      const nw = Math.min(13, w - 9 - p.name.length), n = (d[k] ? nameOf(d[k]) : 'none').slice(0, nw), l = Math.floor((nw - n.length) / 2);
      const bx = x + w - (nw + 8);
      deckBtn(ctx, g, bx, y, '[<]', C.accent, 'dksw' + k + 'L', () => step(-1));
      deckBtn(ctx, g, bx + 4, y, (' '.repeat(l) + n).padEnd(nw), on ? C.accent : C.mid, 'dksw' + k, () => step(1));
      deckBtn(ctx, g, bx + nw + 5, y, '[>]', C.accent, 'dksw' + k + 'R', () => step(1));
    }
    y += 2;
  });
  // MODBOX and GEARBOX (Greg, 2026-11-30: with STRAY and LOST LOOT): once you own the post, slotted or not. [ PICK ]
  // opens the picker; not slotted, the second line says so.
  for (const kind of ['mod', 'gear']) {
    const b = DECK_BOXES[kind]; if (d.real && !legacyLv(b.post)) continue;
    const inn = deckSlotOf(b.chip), pick = d[b.field], lbl = (pick ? deckBoxIt(kind, pick).name : 'PICK').slice(0, 15);
    g.put(x, y, b.name, inn ? C.bright : C.mid, !!inn);
    deckBtn(ctx, g, x + w - lbl.length - 4, y, '[ ' + lbl + ' ]', C.accent, 'dkbox' + kind, () => deckBoxOpen(kind));
    g.put(x, y + 1, inn ? deckBoxLine(kind).slice(0, w) : 'not slotted: slot it in BOOT.', inn ? C.text : C.danger);
    y += 2;
  }
  // a line of lore, at the bottom
  const ly = y0 + sa - 2;
  if (ly > y) g.put(x, ly, 'MEDIX NC-1 · rev 2', C.dim);
  g.flush();
}
