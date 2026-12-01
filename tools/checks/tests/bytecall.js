// tools/checks/tests/bytecall.js: THE BYTE's calls (v16.42, engine/deck_screen.js byteCall, engine/deck.js BYTE_CALLS):
// a code that rings someone brings their lines up one at a time, training-style tags in their colors; a tap puts one
// away and the next comes after its pause; anything else in a pause hangs up. Run by tools/test.js.
module.exports = { name: 'bytecall', body: `
  await settle();
  save.deck = save.deck || deckFreshSave(); save.deck.popsSeen = true; persist();
  CALL_QUEUE.length = 0; st.callBox = null; FEAT_QUEUE.length = 0; st.featBox = null;
  openDeck(); await sleep(600);
  CALL_QUEUE.length = 0; st.callBox = null; FEAT_QUEUE.length = 0; st.featBox = null;
  check(st.panelTitle === 'THE DECK' && st.mode === 'panel', 'THE DECK is open: ' + st.panelTitle + ' ' + st.mode);
  const up = () => st.hint && st.hint.pop;
  const putAway = async () => { await sleep(900); hintTap(null); hintTap(null); await sleep(150); };
  const S = BYTE_CALLS['11010100'];

  // the number on DIALUP's ad is the code: 212 in binary
  const adNum = ADS.officeverse.screens.flat().find(l => l.quest === 'number').t;
  check(adNum === '(212) 1101-0100' && (212).toString(2) === '11010100', 'the ad\\'s number: ' + adNum);

  // SYSOP: his first line, in his colors, his name
  DECK.bits = '11010100'.split('').map(Number); deckEnterByte();
  await sleep(S.lines[0][0] + 300);
  check(up() && up().text === S.lines[0][1] && up().name === 'SYSOP' && up().col.tag === HACKERS.sysop.style.fg, 'SYSOP picks up: ' + (up() && up().text));
  // a tap puts it away; the next one comes after its pause, not before
  await putAway();
  check(!up() && st.byteCall && st.byteCall.i === 1, 'put away: a pause (' + (st.byteCall && st.byteCall.i) + ')');
  await sleep(S.lines[1][0] + 300);
  check(up() && up().text === S.lines[1][1], 'then his next line: ' + (up() && up().text));
  await putAway();
  // something else in the pause (a tap on a chip, a menu): he's hung up
  st.lastInput = performance.now() + 1; await sleep(300);
  check(!st.byteCall, 'you did something else: the call is over');
  await sleep(S.lines[2][0] + 300);
  check(!up(), 'and no more lines');

  // b0y: one line, then it's over
  DECK.bits = '10110000'.split('').map(Number); deckEnterByte();
  await sleep(BYTE_CALLS['10110000'].lines[0][0] + 300);
  check(up() && up().name === 'b0y' && /quit poking/.test(up().text), 'b0y: his one line');
  await putAway(); await sleep(200);
  check(!st.byteCall && !up(), 'b0y: put away, the call is done');

  // leaving THE DECK hangs up too
  DECK.bits = '11010100'.split('').map(Number); deckEnterByte();
  await sleep(S.lines[0][0] + 300); await putAway();
  st.panelTitle = 'THE BOARD'; await sleep(300);
  check(!st.byteCall, 'leaving THE DECK: hung up');

  // MONO (v16.43): 00000001 unlocks the hidden palette, a card the first time; again: back to BASIC
  save.palsFound = []; save.palette = 'c_basic'; FEAT_QUEUE.length = 0; st.featBox = null;
  check(!playerPalettes().includes('c_mono'), 'MONO: hidden at first');
  DECK.bits = '00000001'.split('').map(Number); deckEnterByte();
  check(save.palette === 'c_mono' && playerPalettes().includes('c_mono'), 'MONO: on, and SETTINGS has it now');
  check(FEAT_QUEUE.concat(st.featBox ? st.featBox.items || [] : []).some(x => x.head === 'SECRET'), 'MONO: the card, the first time');
  FEAT_QUEUE.length = 0; st.featBox = null;
  deckEnterByte();
  check(save.palette === DEFAULT_PALETTE && DEFAULT_PALETTE === 'c_basic', 'again: back to BASIC');
  deckEnterByte();
  check(save.palette === 'c_mono' && !FEAT_QUEUE.length, 'a third time: MONO, no card');
  save.palette = 'c_basic'; refreshPalette();
` };
