// NeoN+1 tools/data/scene_art.js: copies cutscene art from asXii saves into dist/data/scene_art.js (SCENE_ART).
//   node tools/data/scene_art.js        rewrites the file from the saves listed in SOURCES
// Each scene's art is the save's visible drawn layers (image tracing layers and hidden ones are skipped), by layer
// name, at their canvas position. Which layers a scene shows, in what order and color: data/quests.js QUEST_SCENES.
if (process.argv.slice(2).some(a => a === '-h' || a === '--help')) { console.log("usage: node tools/data/scene_art.js [--check]   (rewrites dist/data/scene_art.js from the asXii saves in SOURCES)"); process.exit(0); }
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..');
const SOURCES = { disc: 'asxii_art/n_cutscene_01_v02.asxii.json', popshead: 'asxii_art/n_cutscene_01_pops_head.asxii.json',
  prodigal: 'asxii_art/n_cutscene_02_prodig_v2al.asxii.json', gate: 'asxii_art/n_cutscene_03_gate.asxii.json',
  ending: 'asxii_art/n_cutscene_04_ending.asxii.json',
  forty: 'asxii_art/n_cutscene_05_forty.asxii.json',   // NEW USER (Claude's placeholders, to redraw)
  deck: 'asxii_art/deck_board_v08.asxii.json' };   // THE DECK's board (engine/deck.js; its socket and part spots: DECK_SOCKETS, DECK_PARTS)
const TRIM = ['deck'];
const VERSION = (fs.readFileSync(path.join(ROOT, 'dist/data/quests.js'), 'utf8').match(/NEON_FILES\.push\(\['data\/quests\.js', '([^']+)'\]\)/) || [, 'v0'])[1];

const out = [
  "// NeoN+1 data/scene_art.js: cutscene art, drawn in asXii (asxii_art/). Made by tools/data/scene_art.js: edit the",
  "// save and run it again, don't edit here. SCENE_ART[scene]: { src, w, h, layers: { name: { x, y, rows } } }.",
  "'use strict';",
  `NEON_FILES.push(['data/scene_art.js', '${VERSION}']);`,
  '',
  'const SCENE_ART = {',
];
for (const [key, file] of Object.entries(SOURCES)) {
  const d = JSON.parse(fs.readFileSync(path.join(ROOT, file), 'utf8'));
  const shown = d.layers.filter(l => l.visible && !l.img && l.rows && l.rows.some(r => r.trim()));
  // TRIM: canvases cut to their last drawn row (Greg grew the deck's canvas for room; the board scrolls to its h)
  const h = TRIM.includes(key) ? Math.min(d.height, Math.max(...shown.map(l => l.y + l.rows.length - [...l.rows].reverse().findIndex(r => r.trim())))) : d.height;
  out.push(`  ${key}: { src: ${JSON.stringify(path.basename(file))}, w: ${d.width}, h: ${h}, layers: {`);
  for (const l of shown) {
    out.push(`    ${JSON.stringify(l.name)}: { x: ${l.x}, y: ${l.y}, rows: [`);
    for (const r of l.rows) out.push(`      ${JSON.stringify(r)},`);
    out.push('    ] },');
  }
  out.push('  } },');
}
out.push('};', '');
// --check: say whether it's up to date and write nothing (tools/test.js runs it so)
const dest = path.join(ROOT, 'dist/data/scene_art.js'), text = out.join('\n'), same = fs.existsSync(dest) && fs.readFileSync(dest, 'utf8').replace(/\r\n/g, '\n') === text;
if (process.argv.includes('--check')) { console.log('data/scene_art.js: ' + (same ? 'unchanged' : 'out of date: run node tools/data/scene_art.js')); process.exitCode = same ? 0 : 1; }
else {
  fs.writeFileSync(dest, text);
  console.log('data/scene_art.js: ' + Object.keys(SOURCES).join(', '));
}
