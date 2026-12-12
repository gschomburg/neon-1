// NeoN+1 engine/events.js: the SECTOR EVENT card (what a new sector rolled) and THE FENCE (THIEF's stolen mods,
// sold back). The events themselves: data/events.js; the roll: engine/map.js addSector.
'use strict';
NEON_FILES.push(['engine/events.js', 'v17.00']);

// ---------------- The SECTOR EVENT card ----------------
// It comes up over a new sector's map once the climb settles (toMap), and again from the map's sector label.
// Not an ad: narrower, its own frame, a system-message header, no countdown; CONTINUE closes it right away.
const EV_W = 31;   // the card's inside width
function showEventCard(sector, again = false) {
  const [ev, ev2] = sectorEvents(sector);
  if (!ev) return;
  st.evCard = { ev, ev2: ev2 || null, sector, again, t0: null };   // t0: set when it first shows (after the climb)
}
// It draws, and takes taps and keys, only once the map's climb has settled (scene.js OVERLAYS 'event'): before that the
// map under it gets them (code review I8: it took every tap while it wasn't drawn yet).
const evCardReady = () => { const mv = st.mapView; return st.mode === 'map' && !(mv && mv.row !== mv.target) && !st.wipe && !st.transitioning; };
function closeEventCard() {
  const c = st.evCard;
  if (!c) return;
  st.evCard = null;
  Sound.ui();
  const run = st.run;
  if (run && !c.again) { run.evSeen = run.evSeen || []; if (!run.evSeen.includes(c.sector)) run.evSeen.push(c.sector); saveRun(); }
  if (run && !c.almanac && !c.again) deckAlmanac(run);   // ALMANAC (a chip: engine/deck.js): the next sector's card, after this one
}
// What a line of the card says, filled in for that sector.
function eventLines(ev, sector) {
  const pct = Math.round(eventShare(ev, sector) * 100) + '%';
  return SECTOR_EVENTS[ev].lines.map(l => l.replace('{pct}', pct).replace('{dog}', hkCrewOn('b0y') ? 'w00f' : 'd0g').replace('{sale}', Math.round(ECON.events.fireSale * 100) + '%')
    .replace('{cr}', costInt(ECON.events.timeCr)));
}
// The tag line at the bottom: which anomaly (and that the sector boss has it too).
function eventTagLine(ev, boss = true) {
  const E = SECTOR_EVENTS[ev];
  if (E.kind !== 'anomaly') return '';
  if (E.anomaly === 'any') return boss ? 'the boss gets one too.' : '';
  const a = ANOMALIES[E.anomaly];
  return E.noBoss || !boss ? `${a.tag} = ${a.name}` : `${a.tag} = ${a.name} (the boss too)`;
}
// The card as rows: { t, col, bold, x ('c' = centered), btn }.
function eventCardRows(ev, sector, ev2 = null, almanac = false) {   // (almanac: the next sector's, early: ALMANAC, a chip)
  if (ev === 'roadmap') return limboCardRows(sector);   // LIMBO's, with G0D'S EYE (engine/limbo.js)
  const E = SECTOR_EVENTS[ev], rows = [];
  const R = (t, col = C.text, o = {}) => rows.push(Object.assign({ t, col }, o));
  R(`SECTOR ${sector + 1} // ${almanac ? 'NEXT UP · ALMANAC' : 'EVENT'}`, almanac ? C.rep : C.mid);
  R('');
  for (const a of E.art) R(a, C.bright, { x: 'c' });
  R('');
  const spaced = E.name.split('').join(' ');
  R(spaced.length <= EV_W - 2 ? spaced : E.name, C.bright, { x: 'c', bold: true });
  R('');
  for (const l of eventLines(ev, sector)) R(l);
  const tag = eventTagLine(ev);
  if (tag) { R(''); R(tag, C.money); }
  if (ev2) {   // a 2nd event (data/events.js, Stacking): under a rule, its name and lines, no art
    const E2 = SECTOR_EVENTS[ev2], against = E.feel !== 'mixed' && E2.feel !== 'mixed' && E.feel !== E2.feel;
    R('');
    R(against ? '- - -  b u t  - - -' : '- - -  a n d  - - -', C.dim, { x: 'c' });
    R('');
    const sp2 = E2.name.split('').join(' ');
    R(sp2.length <= EV_W - 2 ? sp2 : E2.name, C.bright, { x: 'c', bold: true });
    R('');
    for (const l of eventLines(ev2, sector)) R(l);
    const tag2 = eventTagLine(ev2, E.kind !== 'anomaly');
    if (tag2) { R(''); R(tag2, C.money); }
  }
  R('');
  R('[ CONTINUE ]', C.accent, { x: 'c', btn: true, bold: true });
  return rows;
}
const evCardShown = () => !!st.evCard && st.evCard.t0 != null;
function evTap(h) {
  if (!evCardShown()) return;
  if (h && h.id === 'evcont') return closeEventCard();
}
function evKey(k) {
  if (evCardShown() && (k === 'enter' || k === ' ' || k === 'escape' || k === 'x')) closeEventCard();
}
// Drawn over everything (engine/scene.js), on the map once its climb has settled.
function buildEventCard(ctx, now) {
  const { put, bg, cells, addHit } = ctx, c = st.evCard;
  const eye = c.ev === 'roadmap';   // (LIMBO's ROADMAP card: engine/limbo.js limboCardRows)
  if (!SECTOR_EVENTS[c.ev] && !eye) { st.evCard = null; return; }
  if (!evCardReady()) return;
  if (c.t0 == null) { c.t0 = now; Sound.shield(); if (!eye) markSeen('ev_' + c.ev); if (c.ev2) markSeen('ev_' + c.ev2); }   // its own alert sound; the codex logs it
  const rows = eventCardRows(c.ev, c.sector, c.ev2, c.almanac);
  const w = EV_W + 2, h = rows.length + 2, x0 = Math.max(0, Math.floor((L.wc - w) / 2)), y0 = Math.max(0, Math.floor((L.hc - h) / 2));
  const frame = eye ? LIMBO.red : [c.ev, c.ev2].some(k => k && SECTOR_EVENTS[k].kind === 'anomaly') ? C.accent : C.mid;
  popupBox(popupPen(ctx), x0, y0, w, h, { kind: 'event', col: frame, bold: true, edges: { h: '=', tl: '#', tr: '#', bl: '#', br: '#' } });   // (its look: POPUP_LOOK, engine/render.js)
  addHit(x0, y0, w, h, { kind: 'evbox' });
  // the lines type in, a few characters a frame
  let budget = Math.floor((now - c.t0) / 8);
  rows.forEach((ln, r) => {
    const t = ln.t.slice(0, EV_W - 2), x = x0 + 2 + (ln.x === 'c' ? Math.floor((EV_W - 2 - t.length) / 2) : 0), y = y0 + 1 + r;
    const shown = t.slice(0, Math.max(0, budget)); budget -= t.length;
    if (!shown) return;
    if (ln.btn) {
      const hov = st.hoverBtn === 'evcont';
      if (hov) bg(x, y, t.length, ln.col, 1);
      put(x, y, shown, hov ? C.bg : ln.col, 'hud', true);
      addHit(x, y, t.length, 1, { kind: 'btn', id: 'evcont', onTap: closeEventCard });
    } else put(x, y, shown, ln.col, 'hud', !!ln.bold);
  });
}

// ---------------- THE FENCE ----------------
// THIEF's stolen mods, for sale next to the sector boss. A mod costs its uplink fee (by its rarity; HAGGLE works
// here). It comes back as it was (its tier, no slot needed: it was yours). What you don't buy is gone at the uplink.
const fencePrice = o => Math.round(costInt(ECON.uplink[modView(o.key, o.tier).rarity] != null ? ECON.uplink[modView(o.key, o.tier).rarity] : ECON.uplink.common)
  * uplinkMult() * (has('haggle') ? 1 - tv('haggle', ECON.haggle) : 1) * shopMult());   // (shopMult, engine/deck.js: every market's discounts)
function openFence(node) {
  const run = st.run;
  let sel = 0;
  const stock = () => run.fence || [];
  const buy = i => {
    const o = stock()[i];
    if (!o || st.transitioning) return Sound.deny();
    const price = fencePrice(o);
    if (run.mods.includes(o.key) || !canSpend(price)) return Sound.deny();
    run.credits -= price;
    run.mods.push(o.key); run.modTier = run.modTier || {}; run.modTier[o.key] = o.tier;
    stock().splice(i, 1);
    sel = Math.min(sel, Math.max(0, stock().length - 1));
    tally('fenceBuys');   // BUYBACK (engine/feats.js)
    Sound.buy(); setMsg(`> bought back ${MODS[o.key].name.toLowerCase()}. -${price}cr.`, C.money);
    saveRun();
  };
  const whyNot = o => run.mods.includes(o.key) ? 'you have one already.' : !canSpend(fencePrice(o)) ? 'not enough credits.' : null;
  const chipWhyNot = fc => !canSpend(fc.price) ? 'not enough credits.' : !itemRoom(deckChipItem(fc.key), 0) ? 'no room on your belt.' : null;
  // a RIPPED chip, dear (engine/deck.js deckFenceChip): carry it and rivals come for it
  const buyChip = () => {
    const fc = deckFenceChip(node), ik = fc && deckChipItem(fc.key);
    if (!fc || !canSpend(fc.price) || !itemRoom(ik, 0)) return Sound.deny();
    run.credits -= fc.price; addItem(ik, 0); run.fenceChip.sold = true; deckRipFirst();
    Sound.buy(); setMsg(`> ${DECK_CHIPS[fc.key][0]}: it's RIPPED. somebody's gonna want that back.`, C.danger); saveRun();
  };
  st.fence = { buyAt: buy, price: fencePrice, get stock() { return stock(); } };   // (tests)
  for (const k of ['haggle']) if (has(k)) modFired(k);
  openPanel('THE FENCE', (T, B, X) => {
    T('THE FENCE', C.money);
    T(`credits ${run.credits}${has('haggle') ? `  (haggle -${Math.round(tv('haggle', ECON.haggle) * 100)}%)` : ''}`, C.money);
    T('');
    // one list: your stolen mods, then a RIPPED chip (its code chip, like gear at a market: Greg, 2026-11-21)
    const fc = deckFenceChip(node), rows = stock().map(o => ({ o })).concat(fc ? [{ fc }] : []);
    sel = Math.min(sel, Math.max(0, rows.length - 1));
    if (!rows.length) {
      T('nothing here. nobody took', C.text);
      T('anything from you. lucky.', C.text);
      for (let i = 0; i < 6; i++) T('');
    } else {
      T(stock().length ? 'your stolen mods, for sale:' : 'nobody took anything. but:', C.mid);
      rows.forEach((row, k) => {
        const tap = () => { sel = k; Sound.tick(); };
        if (row.fc) X({ list: true, id: 'fence' + k, onTap: tap, sel: k === sel, faded: !!chipWhyNot(row.fc),
          gear: deckChipItem(row.fc.key), name: DECK_CHIPS[row.fc.key][0], col: C.bright, right: `${row.fc.price}cr`.padStart(6), rightCol: C.money });
        else { const o = row.o, v = modView(o.key, o.tier);
          X({ list: true, id: 'fence' + k, onTap: tap, sel: k === sel, faded: !!whyNot(o),
            badge: o.key, badgeTier: v.tier, name: v.name, col: C.bright, right: `${fencePrice(o)}cr`.padStart(6), rightCol: C.money }); }
      });
      T('');
      T(SEP, C.dim);
      const row = rows[sel];
      if (row.fc) {
        const why = chipWhyNot(row.fc), ik = deckChipItem(row.fc.key);
        X({ gearHead: ik, gearTier: 0, text: `${DECK_CHIPS[row.fc.key][0]}: RIPPED` });
        const tl = wrapText(DECK_CHIPS[row.fc.key][6] + ' rivals come for it.', 34).slice(0, 2);   // (a long one wraps: SY4's ran to 51; the gap above why gives the room)
        tl.forEach(l => T(l, C.text));
        if (why) { if (tl.length < 2) T(''); T(why, C.dangerDim); T(''); }
        else X({ box: true, text: 'B U Y   I T', sub: `${row.fc.price}cr`, id: 'fchip', onTap: buyChip, minW: 18 });
      } else {
        const o = row.o, v = modView(o.key, o.tier), why = whyNot(o);
        X({ badge: o.key, badgeTier: v.tier });
        T(v.tip || v.desc, C.text);
        if (why) { T(''); T(why, C.dangerDim); T(''); }
        else X({ box: true, text: 'B U Y   B A C K', sub: `${fencePrice(o)}cr`, id: 'fbuy', onTap: () => buy(sel), minW: 18 });
      }
      T(SEP, C.dim);
    }
  }, stock().length ? '> the fence has your stuff.' : '> the fence shrugs.', { leave: { text: '[LEAVE >]', onTap: leavePanel } });   // (top right in the header: engine/scene.js)
}
