// tools/checks/tests/help_snk.js: HOW TO PLAY > TRAINING's fourth box, SNEAKERNET (EPISODE 1 again; Greg 2026-12-02).
// Locked till DIALUP's quest reaches EPISODE 1; open after; it opens the training, and leaving comes back to the page.
// Four boxes: the page scrolls, and the arrow keys go through the boxes, scrolling each into view. Run by tools/test.js.
module.exports = { name: 'help_snk', body: `
  await settle();
  const kd = key => document.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
  const hit = id => hits.find(h => h.id === id);
  save.quests = save.quests || {}; delete save.quests.dialup; persist();
  openHelp('training'); await sleep(400);
  // locked: scroll to the bottom and look
  for (let i = 0; i < 20; i++) st.scroll(1); await sleep(200);
  check(!!hit('hdn') || !!hit('hup'), 'TRAINING scrolls now (4 boxes)');
  check(!fortyPracticeOpen() && !hit('snktut'), 'the SNEAKERNET box: locked before DIALUP calls (no tap)');
  // the keys: down from the top goes through the boxes, scrolling, to the last open one
  save.quests.dialup = { step: 'register' }; persist();
  openHelp('training'); await sleep(400);
  st.kbFocus = null; const seen = [];
  for (let i = 0; i < 8 && st.kbFocus !== 'back'; i++) { kd('ArrowDown'); await sleep(120); seen.push(st.kbFocus); }
  check(seen.includes('tutorial') && seen.includes('snktut'), 'down: through the boxes, to SNEAKERNET (' + seen.join(' ') + ')');
  check(st.kbFocus === 'back' && seen[seen.indexOf('snktut') + 1] === 'back', 'then the way out');
  // open: it plays the training; LEAVE comes back to the page, the quest as it was
  check(fortyPracticeOpen(), 'open on the REGISTER step');
  fortyPractice(); await sleep(400);
  check(st.snk && SNK.on && SNK.job === 'ep1' && __demo.S.training, 'the box: SNEAKERNET, the training');
  check(snkPauseLines().some(l => /back to HOW TO PLAY/.test(l.text || '')), 'its menu: leave, back to HOW TO PLAY');
  SNK.stop(); await sleep(300);
  check(!st.snk, 'out of it');
  for (let i = 0; i < 20; i++) st.scroll(1); await sleep(200);
  check(!!hit('snktut'),'back on the TRAINING page (its SNEAKERNET box)');
  check(save.quests.dialup.step === 'register', 'the quest where it was');
` };
