// tools/checks/tests/boxes.js: MODBOX (was THE ARCHIVE) and GEARBOX (Greg's batch 11, 2026-11-30). Their picker popup
// (engine/deck_screen.js deckBoxPicker: a list by rarity, the one picked under it, ASSIGN), opened from the chip's card
// and from the CPU, which lists both once you own the post and says when the chip isn't slotted. GEARBOX starts a run
// with a stack of the gear you picked, by its rarity (engine/deck.js GEARBOX_STACK). Run by tools/test.js.
module.exports = { name: 'boxes', body: `
  await settle();
  const screen = () => { const cells = buildScene(performance.now()), rows = {}; let off = 0;
    for (const c of cells) { const y = Math.round(c.cy), x = Math.round(c.cx); if (c.own !== 'fx' && (x < 0 || x >= L.wc)) { off++; continue; } if (x < 0 || x >= L.wc) continue; (rows[y] = rows[y] || Array(L.wc).fill(' '))[x] = c.ch; }
    return { off, text: Object.keys(rows).sort((a, b) => a - b).map(y => rows[y].join('')).join(String.fromCharCode(10)) }; };
  const g = LEGACY.find(u => u.key === 'gearbox'), m = LEGACY.find(u => u.key === 'archive');
  check(g && g.chip === 'GB1' && g.tier === 4 && g.costs[0] === 600 && m.name === 'MODBOX', 'the posts: MODBOX (was THE ARCHIVE) and GEARBOX, tier 4, 600 REP');
  // the pools
  save.seen.frag = true; save.seen.tracer = true;
  check(gearboxPool().includes('frag') && !gearboxPool().some(k => ITEMS[k].value || ITEMS[k].quest || ITEMS[k].chip), 'GEARBOX: gear you have found, no loot, quest gear or chips');
  check(GEARBOX_STACK.common === 4 && GEARBOX_STACK.rare === 3 && GEARBOX_STACK.epic === 2 && GEARBOX_STACK.legendary === 1, 'the stacks: 4 / 3 / 2 / 1');
  check(deckBoxPool('gear').includes('frag|3') && gearboxN('frag') === 4 && gearboxN('frag|1') === 3 && gearboxN('frag|3') === 1, 'every tier of a gear you have seen; a higher one, fewer (2026-11-30)');
  // the picker, from the CPU: both listed, GEARBOX not slotted
  save.deck = Object.assign(deckFreshSave(), { slots: { PSU: 'RX9', BT2: 'AR1' }, order: ['PSU', 'BT2'] }); save.deck.chips.AR1 = 1; save.deck.chips.GB1 = 1; save.deck.chips.RX9 = 1;
  save.legacy = Object.assign(save.legacy || {}, { archive: 1, gearbox: 1 }); save.archive = null; save.gearbox = null; persist();
  openDeck(); await sleep(600); CALL_QUEUE.length = 0; st.callBox = null; await sleep(100);   // (POPS's deck call: not in the way)
  deckCpuOpen(); await sleep(300);
  let sc = screen(); say(sc.text);
  check(/MODBOX/.test(sc.text) && /GEARBOX/.test(sc.text) && /not slotted/.test(sc.text), 'the CPU: MODBOX and GEARBOX, and GEARBOX is not slotted');
  check(sc.off === 0, 'the CPU: nothing off the sides');
  deckBoxOpen('gear'); await sleep(300);
  sc = screen(); say(sc.text);
  check(DECK.pick && DECK.pick.id === 'BOX' && /ASSIGN/.test(sc.text) && /FRAG/.test(sc.text), 'PICK in the CPU: the GEARBOX picker, with FRAG in it');
  check(sc.off === 0, 'the picker: nothing off the sides');
  DECK.pick.sel = 'frag|1'; DECK.pick.keys.go(); await sleep(200);
  check(save.gearbox === 'frag|1' && DECK.cpu && !DECK.pick, 'ASSIGN: saved, and back to the CPU');
  // from the chip's card: MODBOX in BT2
  DECK.cpu = null; deckSelect({ kind: 'socket', id: 'BT2' }); await sleep(200);
  sc = screen();
  check(/PICK/.test(sc.text), 'the MODBOX card has PICK');
  deckBoxOpen('mod'); await sleep(200);
  // a double tap on its row assigns it (engine/deck_screen.js deckListPicker, engine/render.js popupDouble)
  render(performance.now()); const row = hits.find(h => h.id === 'dkbx_tracer');
  row.onTap(); check(DECK.pick && DECK.pick.sel === 'tracer' && !save.archive, 'MODBOX: one tap on tracer picks it');
  row.onTap(); await sleep(200);
  check(save.archive === 'tracer' && !DECK.pick, 'MODBOX: a second tap assigns tracer and closes');
  deckLeave(); await sleep(300);
  // a run: GEARBOX slotted too, the stack comes
  save.deck.slots.BT1 = 'GB1'; save.deck.order.push('BT1'); persist();
  B.startRun('GEARBOX', false); await settle('start');
  say(JSON.stringify(st.run.items)); const n = (st.run.items || []).filter(it => it && it.key === 'frag' && (it.tier || 0) === 1).reduce((a, it) => a + (it.n || 1), 0);
  check(st.run.mods.includes('tracer'), 'MODBOX: the run starts with tracer');
  check(n === 3, 'GEARBOX: the run starts with 3 rare FRAG (' + n + ')');
` };
