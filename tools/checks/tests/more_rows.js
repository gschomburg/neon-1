// tools/checks/tests/more_rows.js: a scroll area's "more" row with nothing more that way is a plain blank line, not a
// button the keys can land on (code review I7: the CODEX, HOW TO PLAY, the end screen and dev drew a 0-wide button;
// engine/textboard.js moreLine). Run by tools/test.js.
module.exports = { name: 'more_rows', body: `
  await settle();
  const hit = id => hits.find(h => h.id === id), focus = id => st.focusables.some(f => f.id === id);
  openCodex(); await sleep(400);
  check(hit('moredn'), 'the CODEX list scrolls (a more row down)');
  check(!hit('moreup') && !focus('moreup'), 'at its top: no up button, and the keys can\\'t land on one');
  for (let i = 0; i < 400 && hit('moredn'); i++) { hit('moredn').onTap(); await sleep(20); }
  check(hit('moreup') && !hit('moredn') && !focus('moredn'), 'at its bottom: the up button, no down one');
` };
