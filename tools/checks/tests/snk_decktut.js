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
  const ids = [], kd = key => document.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
  // the tour, the deck's half and THE DRUM's (Greg, 2026-12-06: into the tree, turn it, TOOLS, BACK: sneakernet.js DRUM_TOUR)
  const tour = async () => {
    for (let i = 0; i < 80 && st.tut; i++) {
      if (st.snk) {   // in THE DRUM: his lines (any key: on) and his tasks, done as you would
        const dt = SNK.drumTour(), D = __demo.scr;
        if (dt && ids[ids.length - 1] !== dt.step) { ids.push(dt.step); await sleep(700); shot(dt.step); }
        if (!dt) { await sleep(300); continue; }
        if (dt.line) { kd('Enter'); await sleep(60); kd('Enter'); }
        else if (dt.step === 's_turn') D.goTo(D.tree + 1);
        else if (dt.step === 's_totools') D.setTab('tools');
        else if (dt.step === 's_back') { const h = D.hits.find(h => h.x === 0 && h.y === 0); if (h) h.fn(); }
        await sleep(500); continue;
      }
      const p = st.tut.pop;
      if (p && ids[ids.length - 1] !== p.id) { ids.push(p.id); await sleep(700); shot(p.id); }
      if (p && p.mini && p.id === 's_slot') {
        check(!tutAllows('btn', 'dksnk') && tutAllows('btn', 'dkp_snk'), 'tap SNEAKERNET: only the slot answers');
        deckTapPart('snk'); await sleep(500); continue;
      }
      if (p && p.mini && p.id === 's_tree') {
        check(tutAllows('btn', 'dksnk') && !tutAllows('btn', 'dkp_snk'), 'tap SKILL TREE: only its button answers');
        snkTree(); await sleep(500); continue;
      }
      if (p && p.ok) { tutDismiss(); await sleep(60); tutDismiss(); }
      await sleep(500);
    }
  };
  await tour();
  check(ids.join() === 's_hello,s_slot,s_tree,s_drum,s_turn,s_themes,s_skills,s_augs,s_term,s_totools,s_tools,s_back,s_bye', 'his lines in order, the deck and THE DRUM (' + ids.join() + ')');
  check(!st.tut && !st.snk && save.deck.snkTrained === 1 && st.mode === 'panel' && DECK && DECK.real, 'done: back on your deck');
  check(DECK.sel.kind === 'part' && DECK.sel.id === 'snk', 'the slot still picked');
  // THE DRUM opened on its own (not the tour): no DIALUP
  snkTree(); await sleep(300); check(st.snk && !SNK.drumTour(), 'THE DRUM by itself: no tour'); SNK.stop(); await sleep(300);
  showTitle(); await sleep(300); CALL_QUEUE.length = 0;
  openDeck(); await sleep(1200);
  check(!st.callBox || st.callBox.who !== 'dialup', 'seen once: no call the next time');
  // HOW TO PLAY > TRAINING's fifth box, THE DRUM: hidden till SNEAKERNET is open on your deck; open, it opens your deck and plays the
  // tour; done, back to the TRAINING page (Greg, 2026-12-04)
  const hit = id => hits.find(h => h.id === id);
  showTitle(); await sleep(300);
  save.snkOpen = false;
  openHelp('training'); await sleep(400);
  for (let i = 0; i < 30; i++) st.scroll(1); await sleep(200);
  check(!snkDeckTutOpen() && !hit('snkdecktut'), 'THE DRUM box: hidden without SNEAKERNET');
  save.snkOpen = true;
  openHelp('training'); await sleep(400);
  for (let i = 0; i < 30; i++) st.scroll(1); await sleep(200);
  check(!!hit('snkdecktut'), 'THE DRUM box: there with SNEAKERNET');
  shot('helpbox');
  startSnkDeckTraining('help'); await sleep(1500);
  check(st.mode === 'panel' && DECK && DECK.real && st.tut && st.tut.snkDeck && !st.callBox, 'the box: your deck, his tour, no call on top');
  ids.length = 0; await tour();
  await sleep(1200);
  for (let i = 0; i < 30; i++) st.scroll(1); await sleep(200);
  check(!st.tut && !DECK && !!hit('snkdecktut'), 'done: back on the TRAINING page');
` };
