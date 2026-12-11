// tools/checks/editor_check.js: the neon editor (tools/neon_editor.html) opens with no load errors, and its sneakernet
// floors tab (tools/editor/sneakernet.js) builds and draws every pick on its list with no game running, and its PLAY IT
// opens that seed in SNEAKERNET in the game frame (engine/editor.js TEST.snk). Headless Chrome.
// Run by tools/test.js; on its own: node tools/checks/editor_check.js
'use strict';
if (process.argv.slice(2).some(a => a === '-h' || a === '--help')) { console.log('usage: node tools/checks/editor_check.js   (the editor headless: its sneakernet floors tab; prints "editor ok" or what failed)'); process.exit(0); }
const path = require('path'), H = require('./harness.js');
const TOOLS = path.join(__dirname, '..');
const page = path.join(TOOLS, 'neon_editor.html');
const script = `(async () => {
${H.pageBase}
  const out = { log: [], fails: [] }, check = (c, w) => { if (!c) out.fails.push(w); };
  try {
    for (let i = 0; i < 100 && !(window.NEON_ED && NEON_ED.snk && NEON_ED.setMode); i++) await sleep(50);
    check(window.NEON_ED && NEON_ED.snk, 'the sneakernet tab never started');
    check(!(window.LOAD_ERRORS || []).length, 'load errors: ' + JSON.stringify(window.LOAD_ERRORS));
    // the one tab list (editor/common.js TABS): each tab shows its own section, alone, and has a help button
    const tabs = NEON_ED.TABS.flatMap(g => g[1]);
    for (const [k, , sec] of tabs) {
      NEON_ED.setMode(k);
      const shown = [...document.querySelectorAll('#right > .mode')].filter(s => getComputedStyle(s).display !== 'none').map(s => s.id);
      check(shown.length === 1 && shown[0] === (sec || k), 'tab ' + k + ' shows ' + (shown.join(', ') || 'nothing'));
    }
    const helpKeys = [...document.querySelectorAll('#helpNav button')].map(b => b.dataset.k);
    check(tabs.every(t => helpKeys.includes(t[0])), 'help has no button for ' + tabs.filter(t => !helpKeys.includes(t[0])).map(t => t[0]).join(', '));
    out.log.push(tabs.length + ' tabs');
    NEON_ED.setMode('snk'); await sleep(200);
    const T = NEON_ED.snk, picks = [...document.querySelectorAll('#sPick option')].map(o => o.value);
    check(picks.length > 40 && document.querySelectorAll('#sBld option').length > 3 && document.querySelectorAll('#sPal option').length > 10, 'its lists: ' + picks.length + ' picks');
    // every pick builds and draws (a caption, a canvas the floor's size), on two seeds
    T.S.seeds = ['EDCHECK1', 'EDCHECK2'];
    for (const i of [0, 1]) for (const v of picks) {
      T.S.i = i; T.S.pick = v; T.show();
      const cap = document.getElementById('sCap').textContent, cv = document.getElementById('sCvs');
      if (/threw/.test(cap) || !cap || cv.width < 50) { out.fails.push(v + ' on ' + T.S.seeds[i] + ': ' + (cap || 'no caption')); break; }
    }
    out.log.push(picks.length + ' picks drawn on 2 seeds');
    // PLAY IT: the seed in SNEAKERNET, in the game frame
    T.S.i = 0; T.S.pick = '2'; T.show();
    const fr = document.getElementById('game');
    for (let i = 0; i < 200 && !(fr.contentWindow && fr.contentWindow.__br); i++) await sleep(50);
    await sleep(1500); document.getElementById('sPlay').click(); await sleep(1500);
    const w = fr.contentWindow;
    check(w.eval('st.snk') && w.__demo && w.__demo.S.seed === 'EDCHECK1', 'play it: SNEAKERNET at EDCHECK1 in the game (' + (w.__demo && w.__demo.S && w.__demo.S.seed) + ')');
    // the sneakernet tree tab: every tree's 8 nodes and its tools; a click on each says what it does
    NEON_ED.setMode('snkt'); await sleep(200);
    const nodes = [...document.querySelectorAll('#tTrees [data-node]')], tools = [...document.querySelectorAll('#tTrees [data-tool]')];
    check(nodes.length === SNK.TREES.length * 8, 'the tree tab: ' + nodes.length + ' nodes');
    for (const b of nodes.concat(tools)) { b.click(); const t = document.getElementById('tDetail').textContent; if (t.length < 30) { out.fails.push('the tree tab: ' + (b.dataset.node || b.dataset.tool) + ' says nothing'); break; } }
    { const b = document.querySelector('#tTrees [data-tool="drill"]'); b.click(); const t = document.getElementById('tDetail').textContent; check(/LVL 1/.test(t) && /LVL 2/.test(t) && /heard within 4/.test(t), 'the tree tab: a tool shows its LVL 1 and LVL 2'); }
    out.log.push(nodes.length + ' nodes and ' + tools.length + ' tools on the tree tab');
    // TESTING's save and G0D.exe buttons (THE SHELL's commands through engine/editor.js TEST.sh; Greg's batch 2026-11-29)
    NEON_ED.setMode('test'); await sleep(200);
    const btn = cmd => document.querySelector('#test button[data-x="sh"][data-cmd="' + cmd + '"]');
    const seenCorps = () => w.eval('CODEX_CORPS.filter(c => corpStat(c).breached > 0).length');
    btn('codex.all').click(); await sleep(600);
    const all = seenCorps();
    btn('codex.forget').click(); await sleep(600);
    check(all > 50 && seenCorps() === 0, 'unlock codex / forget corps: ' + all + ' breached, then ' + seenCorps());
    const sp = document.querySelector('select.xg0[data-k="speed"]'); sp.value = '4'; sp.dispatchEvent(new Event('change')); await sleep(600);
    check(w.eval('save.g0dx.speed') === 4, 'G0D.exe speed from the picker: ' + w.eval('save.g0dx.speed'));
    const pop0 = w.eval('g0dxCfg().popups'); btn('g0dexe.popups').click(); await sleep(600);
    check(w.eval('g0dxCfg().popups') === !pop0, 'the popups switch flips it');
    btn('g0dexe.log').click(); await sleep(600);
    check(/g0dexe.log/.test(document.getElementById('xOut').textContent), 'its log shows in the output box: ' + document.getElementById('xOut').textContent.slice(0, 40));
    out.log.push('the TESTING save and G0D.exe buttons');
    // the SOUND tab (tools/editor/sound.js): every sound a row in its group, PLAY ALL lights them in turn and plays them
    // in the game, and a swap in the cult fight's table reaches the game's CULT_SOUNDS
    NEON_ED.setMode('sound'); await sleep(200);
    const SO = NEON_ED.sound, rows = document.querySelectorAll('#soList .sorow'), evs = document.querySelectorAll('#soList .socult');
    check(rows.length === SO.ALL.length && SO.ALL.length > 90 && evs.length === NEON_SOUND_FILE.EVENTS.length, 'the sound tab: ' + rows.length + ' sounds, ' + evs.length + ' fight events');
    let played = []; const WS = w.eval('Sound'); WS.ui = () => played.push('ui'); WS.tick = () => played.push('tick');
    SO.playAll(SO.ALL.filter(x => x.k === 'ui' || x.k === 'tick')); await sleep(150);
    check(/a button/.test(document.getElementById('soNow').textContent) && document.querySelector('.sorow.on'), 'play all: it shows which is playing (' + document.getElementById('soNow').textContent + ')');
    await sleep(1400); SO.stop();
    check(played.join() === 'ui,tick', 'play all: they play in the game, one by one (' + played.join() + ')');
    const sel = document.querySelector('.socult[data-ev="key"] select'); sel.value = 'ui'; sel.dispatchEvent(new Event('change', { bubbles: true })); await sleep(200);
    check(w.eval('CULT_SOUNDS.key') === 'ui' && SO.cult.key === 'ui', 'a swap in the fight\\'s table is live in the game (' + w.eval('CULT_SOUNDS.key') + ')');
    out.log.push(rows.length + ' sounds on the sound tab');
  } catch (e) { out.fails.push(String(e.stack || e)); }
  report(out);
})();`;
// (runPage writes the page to a temp folder: a <base> points its links, the CSS and the game frame, back at tools/)
const html = H.testPage(page, script).replace('<head>', '<head><base href="file:///' + TOOLS.replace(/\\/g, '/') + '/">');
H.runPage(html, { size: '1300,900', ms: 90000 }).then(r => {
  const bad = r.error ? [r.error] : r.fails;
  if (bad.length) { console.log('editor FAILED:\n  ' + bad.join('\n  ')); process.exit(1); }
  console.log('editor ok: the sneakernet tabs, ' + r.log.join(', ') + ', play it');
});
