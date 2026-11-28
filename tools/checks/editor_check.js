// tools/checks/editor_check.js: the neon editor (tools/neon_editor.html) opens with no load errors, and its sneakernet
// floors tab (tools/editor/sneakernet.js) builds and draws every pick on its list with no game running, and its PLAY IT
// opens that seed in SNEAKERNET in the game frame (engine/editor.js TEST.snk). Headless Chrome.
// Run by tools/test.js; on its own: node tools/checks/editor_check.js
'use strict';
if (['-h', '--help'].includes(process.argv[2])) { console.log('usage: node tools/checks/editor_check.js   (the editor headless: its sneakernet floors tab; prints "editor ok" or what failed)'); process.exit(0); }
const path = require('path'), H = require('./harness.js');
const TOOLS = path.join(__dirname, '..');
const page = path.join(TOOLS, 'neon_editor.html');
const script = `(async () => {
  const sleep = ms => new Promise(r => setTimeout(r, ms)), out = { log: [], fails: [] }, check = (c, w) => { if (!c) out.fails.push(w); };
  try {
    for (let i = 0; i < 100 && !(window.NEON_ED && NEON_ED.snk && NEON_ED.setMode); i++) await sleep(50);
    check(window.NEON_ED && NEON_ED.snk, 'the sneakernet tab never started');
    check(!(window.LOAD_ERRORS || []).length, 'load errors: ' + JSON.stringify(window.LOAD_ERRORS));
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
  } catch (e) { out.fails.push(String(e.stack || e)); }
  const p = document.createElement('pre'); p.id = 'out'; p.textContent = JSON.stringify(out); document.body.appendChild(p);
})();`;
// (runPage writes the page to a temp folder: a <base> points its links, the CSS and the game frame, back at tools/)
const html = H.testPage(page, script).replace('<head>', '<head><base href="file:///' + TOOLS.replace(/\\/g, '/') + '/">');
H.runPage(html, { size: '1300,900', ms: 90000 }).then(r => {
  const bad = r.error ? [r.error] : r.fails;
  if (bad.length) { console.log('editor FAILED:\n  ' + bad.join('\n  ')); process.exit(1); }
  console.log('editor ok: the sneakernet tabs, ' + r.log.join(', ') + ', play it');
});
