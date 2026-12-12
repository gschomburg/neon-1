// tools/checks/tests/god_esc.js: the code review's small player bugs (docs/notes/2026-12-11-code-review.md):
// Esc opens the menu in the G0D fight (I6); OMNI's "copies one of" line keeps whole corp codes (A6); THE DECK says a
// dark band's chips are dark, not short of power (B9); the PIER stays drawn while you leave it (I10). Run by tools/test.js.
module.exports = { name: 'god_esc', body: `
  await settle();
  const kd = key => document.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));

  // ---- A6: OMNI's line, with more corps than fit
  { const keys = Object.keys(CORPS).filter(k => CORPS[k].code).slice(0, 8);
    const line = omniCopy(keys[0], keys).rules();
    check(line.length <= 36, 'A6: the line fits 36: ' + line);
    const words = line.replace('it copies one of:', '').trim().split(' ');
    check(words.every(w => /^\\+\\d+$/.test(w) || keys.some(k => corpCode(CORPS[k]) === w)), 'A6: whole codes and a +N: ' + line);
    check(/\\+\\d+$/.test(line), 'A6: the rest as +N: ' + line);
    const two = omniCopy(keys[0], keys.slice(0, 2)).rules();
    check(two === 'it copies one of: ' + keys.slice(0, 2).map(k => corpCode(CORPS[k])).join(' '), 'A6: two fit whole: ' + two); }

  // ---- B9: a chip in mk IV with the FUSE blown
  { const mk4 = DECK_SOCKETS.find(s => s.mk === 4), was = DECK;
    DECK = deckDev(); DECK.blown = true;
    check(deckOffWhy(mk4.id) === 'the FUSE is blown', 'B9: a blown FUSE says so: ' + deckOffWhy(mk4.id));
    DECK.blown = false;
    const lit = DECK_SOCKETS.find(s => deckOpen(s.mk));
    check(deckOffWhy(lit.id) === 'the power runs out first', 'B9: a lit band: the power');
    DECK = was; }

  // ---- I10: the PIER is still up while the wipe runs
  await startMap('PIERBUG'); quiet();
  { const node = Object.values(st.run.map)[0];
    openPier(node); await sleep(100);
    check(st.mode === 'fish' && st.fish, 'I10: on the PIER');
    leavePier(); await sleep(30);
    check(!!st.fish, 'I10: the PIER stays drawn under the wipe');
    await goMap();
    check(st.mode === 'map' && !st.fish, 'I10: then the map, the PIER gone: ' + st.mode); }

  // ---- I6: Esc in the G0D fight opens the menu (as the header's NeoN+1 does)
  G0DF.skipCine = true;
  heavenSetup(); toMap(); await settle('heaven map');
  quiet(); st.evCard = null;   // (the sector's event card: put away so it can't come up over the fight. A waiting one no longer takes keys: code review I8)
  { const node = Object.values(st.run.map).find(o => o.heaven === 'g0d');
    g0dfStart('fight', { real: true, node, startInt: st.run.integrity, startCr: st.run.credits }); await sleep(1500);
    check(st.mode === 'g0df' && runMenuOk(), 'I6: the fight can take the menu');
    kd('Escape'); await sleep(60);
    check(st.pause === true, 'I6: Esc opens the menu in the G0D fight');
    kd('Escape'); await sleep(60);
    check(!st.pause, 'I6: and Esc closes it'); }
` };
