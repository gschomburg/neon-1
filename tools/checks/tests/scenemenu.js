// tools/checks/tests/scenemenu.js: cutscene choices (HELLO WORLD batch 5, engine/cutscene.js scenePick): a menu you come
// back to (HEAVEN'S GATE: ask b0y anything, the asked ones dim, the last one goes on; a line after it only if you
// asked that one), and SAFEHOUSE's one-shot reply with its line at the end. Run by tools/test.js.
module.exports = { name: 'scenemenu', body: `
  await settle();
  // HEAVEN'S GATE: a menu of four, the last one ends it
  playScene('gate');
  { const sc = st.qScene, fr = () => sceneFrames(sc)[sc.i], askAt = () => sceneFrames(sc).findIndex(f => f.ask);
    sc.i = askAt(); sc.t0 = performance.now() - 9000; await sleep(300);
    check(fr().menu && fr().opts.length === 4 && fr().opts[3].end, 'a menu of four, the last ends it');
    check(sceneFrames(sc).some(f => f.if && f.if.gate === 1), 'its line after the menu waits');
    sceneKey('arrowdown'); sceneKey('enter'); await sleep(50);
    check(fr().who === 'you' && /still in you/.test(fr().text), 'down, Enter: the 2nd, as your line');
    check(JSON.stringify(sc.picks.gate) === '[1]', 'its picks: [1] (' + JSON.stringify(sc.picks.gate) + ')');
    const back = askAt();
    check(back > sc.i && sceneFrames(sc)[back].menu && JSON.stringify(sceneFrames(sc)[back].asked) === '[1]', 'the menu comes back after his answers, the 2nd asked');
    check(sc.askSel === 0, 'the keys start on the first one not asked');
    sc.i = back; sc.t0 = performance.now() - 9000; sc.cam = null; await sleep(300);   // (cam: it eases, and we jumped frames)
    const h = hits.find(h => h.id === 'qopt0'); check(!!h && hits.some(h => h.id === 'qopt3'), 'each option is a button');
    if (h) sceneTap(h); await sleep(50);
    sc.i = askAt(); sc.askSel = sceneAskStart(fr());
    check(JSON.stringify(fr().asked) === '[1,0]' && sc.askSel === 2, 'asked two: the keys start on the 3rd (' + sc.askSel + ')');
    scenePick(3); await sleep(50);
    check(askAt() < 0, 'the end option: the menu is gone');
    check(fr().who === 'you' && /where is heaven/.test(fr().text), 'it says your line');
    const rest = sceneFrames(sc).slice(sc.i);
    check(rest.some(f => /gate, up past the clouds/.test(f.text || '')) && rest.some(f => /don't let me answer/.test(f.text || '')), 'then the gate, and his line for asking the 2nd');
    st.qScene = null; }
  // not asked: no line
  playScene('gate');
  { const sc = st.qScene; sc.i = sceneFrames(sc).findIndex(f => f.ask); scenePick(3); await sleep(50);
    check(!sceneFrames(sc).some(f => /don't let me answer/.test(f.text || '')), 'not asked: no line at the end'); st.qScene = null; }
  // SAFEHOUSE: a one-shot reply, its line at the end
  playScene('disc');
  { const sc = st.qScene; sc.i = sceneFrames(sc).findIndex(f => f.ask);
    check(!sceneFrames(sc)[sc.i].menu && sceneFrames(sc)[sc.i].opts.length === 3, 'SAFEHOUSE: a choice of three');
    scenePick(1); await sleep(50);
    const rest = sceneFrames(sc).slice(sc.i);
    check(sc.picks.son === 1 && !sceneFrames(sc).some(f => f.ask) && rest.some(f => /be useful/.test(f.text || '')) && /that's useful/.test(rest[rest.length - 1].text), "i'm sorry: his answer, and his last line");
    st.qScene = null; }
  // TRACE ROUTE (batch 12e, Greg 2026-12-10): at the slab, a one-shot; then what you call him leads him to his name,
  // and his first line, each way, is where the mold goes and he's b0y (its look, on the pinned face)
  for (let n = 0; n < 3; n++) {
    playScene('prodigal');
    const sc = st.qScene, fs = () => sceneFrames(sc), askAt = k => fs().findIndex(f => f.ask === k);
    check(askAt('slab') >= 0 && askAt('slab') < askAt('name'), 'TRACE ROUTE: the slab, then his name (' + n + ')');
    sc.i = askAt('slab'); scenePick(n); await sleep(30);
    sc.i = askAt('name'); sc.t0 = performance.now() - 9000; sc.lay = null; sc.cam = null; await sleep(200);
    let ok = true; try { buildScene(performance.now()); } catch (e) { ok = false; say(e.message); }
    check(ok && hits.some(h => h.id === 'qopt2'), 'his name: three options under his face, drawn');
    scenePick(n); await sleep(30);
    const rest = fs().slice(sc.i), b = rest.find(f => f.who === 'b0y');
    check(b && b.look && b.look.mmold.fade === 1 && b.look['hood+face2'].sub === null, 'pick ' + n + ': his first line takes the mold off');
    check(rest.some(f => /it's b0y/.test(f.text || '')) && rest.filter(f => /that was its name for me/.test(f.text || '')).length === 1, 'pick ' + n + ': he says it, once');
    sc.i = fs().indexOf(b); sc.t0 = performance.now() - 9000; sc.lay = null; sc.cam = null; await sleep(200);
    ok = true; try { buildScene(performance.now()); } catch (e) { ok = false; say(e.message); }
    check(ok, 'pick ' + n + ': his line draws');
    st.qScene = null;
  }
  // G0D IS DOWN: on the roof, a one-shot
  playScene('h3av3n');
  { const sc = st.qScene; sc.i = sceneFrames(sc).findIndex(f => f.ask === 'roof'); check(sc.i > 0 && sceneFrames(sc)[sc.i].opts.length === 3, 'the roof: a choice of three');
    scenePick(2); await sleep(30); check(/slides his mug over/.test(sceneFrames(sc)[sc.i + 1].text), '...: POPS slides his mug over'); st.qScene = null; }
  playScene('disc');
  { const sc = st.qScene; sc.i = sceneFrames(sc).findIndex(f => f.ask); scenePick(0); await sleep(50);
    check(!sceneFrames(sc).some(f => /that's useful/.test(f.text || '')) && sceneFrames(sc).some(f => /called me doc/.test(f.text || '')), 'another pick: its answer, no last line');
    st.qScene = null; }
` };
