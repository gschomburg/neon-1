// tools/checks/tests/snk_decktut.js: THE DECK's SNEAKERNET training (Greg's meat notes, 2026-12-02). The first time you
// open your deck with SNEAKERNET unlocked, DIALUP calls and offers the tour (SHOW ME / SKIP); SHOW ME runs it on your
// own deck: his lines in his colors, "tap SNEAKERNET" (only the slot answers), then skills, augments, the TERMINAL,
// tools. Seen once. Engine: engine/tutorial.js startSnkDeckTraining, engine/deck.js openDeck. Words: data/tutorial.js.
// Run by tools/test.js. With the page's #shots it also says a screenshot at each line, for a person to look at.
module.exports = { name: 'snk_decktut', body: `
  await settle();
  save.ads = false;
  const shot = n => { if (location.hash === '#shots') say('SHOT ' + n + ' ' + document.querySelector('canvas').toDataURL('image/png')); };
  save.deck = deckFreshSave(); save.deck.popsSeen = true; save.snkOpen = false;
  openDeck(); await sleep(400);
  check(!st.callBox && !CALL_QUEUE.some(c => c.who === 'dialup'), 'SNEAKERNET locked: no call from DIALUP');
  showTitle(); await sleep(300);
  save.snkOpen = true;
  openDeck(); await sleep(1200);
  check(st.callBox && st.callBox.who === 'dialup' && st.callBox.btns && st.callBox.btns.length === 2, 'unlocked: DIALUP calls, SHOW ME or SKIP');
  shot('call');
  callKey('enter'); await sleep(1500);
  check(st.tut && st.tut.snkDeck && st.tut.pop && st.tut.pop.id === 's_hello' && st.tut.pop.name === 'DIALUP' && st.tut.pop.face === 'dialup', 'SHOW ME: his first line, his face and name');
  const ids = [];
  for (let i = 0; i < 40 && st.tut; i++) {
    const p = st.tut.pop;
    if (p && ids[ids.length - 1] !== p.id) { ids.push(p.id); await sleep(700); shot(p.id); }
    if (p && p.mini) {
      check(!tutAllows('btn', 'dksnk') && tutAllows('btn', 'dkp_snk'), 'tap SNEAKERNET: only the slot answers');
      deckTapPart('snk'); await sleep(500);
      continue;
    }
    if (p && p.ok) { tutDismiss(); await sleep(60); tutDismiss(); }
    await sleep(500);
  }
  check(ids.join() === 's_hello,s_slot,s_tree,s_skills,s_augs,s_term,s_tools,s_bye', 'his lines in order (' + ids.join() + ')');
  check(!st.tut && save.deck.snkTrained === 1 && st.mode === 'panel' && DECK && DECK.real, 'done: back on your deck');
  check(DECK.sel.kind === 'part' && DECK.sel.id === 'snk', 'the slot still picked');
  showTitle(); await sleep(300); CALL_QUEUE.length = 0;
  openDeck(); await sleep(1200);
  check(!st.callBox || st.callBox.who !== 'dialup', 'seen once: no call the next time');
  // HOW TO PLAY > TRAINING's fifth box, SNEAKERNET SLOT: hidden till SNEAKERNET is open on your deck; open, it opens your deck and plays the
  // tour; done, back to the TRAINING page (Greg, 2026-12-04)
  const hit = id => hits.find(h => h.id === id);
  showTitle(); await sleep(300);
  save.snkOpen = false;
  openHelp('training'); await sleep(400);
  for (let i = 0; i < 30; i++) st.scroll(1); await sleep(200);
  check(!snkDeckTutOpen() && !hit('snkdecktut'), 'SNEAKERNET SLOT box: hidden without SNEAKERNET');
  save.snkOpen = true;
  openHelp('training'); await sleep(400);
  for (let i = 0; i < 30; i++) st.scroll(1); await sleep(200);
  check(!!hit('snkdecktut'), 'SNEAKERNET SLOT box: there with SNEAKERNET');
  shot('helpbox');
  startSnkDeckTraining('help'); await sleep(1500);
  check(st.mode === 'panel' && DECK && DECK.real && st.tut && st.tut.snkDeck && !st.callBox, 'the box: your deck, his tour, no call on top');
  for (let i = 0; i < 40 && st.tut; i++) {
    const p = st.tut.pop;
    if (p && p.mini) { deckTapPart('snk'); await sleep(500); continue; }
    if (p && p.ok) { tutDismiss(); await sleep(60); tutDismiss(); }
    await sleep(500);
  }
  await sleep(1200);
  for (let i = 0; i < 30; i++) st.scroll(1); await sleep(200);
  check(!st.tut && !DECK && !!hit('snkdecktut'), 'done: back on the TRAINING page');
` };
