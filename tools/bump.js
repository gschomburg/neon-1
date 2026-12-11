// bump.js: change the build number everywhere at once.
//
//   node tools/bump.js v12.01      (or: node tools/bump.js minor / major)
//   node tools/bump.js music       (only: refresh the corp file lists in tools/music_view.html and neon_editor.html)
//
// Updates VERSION in dist/engine/core.js, dist/version.json, the stamp line at the top of every game file
// (NEON_FILES.push([..., 'v12.01'])), and the ?v= on every local script link in dist/index.html and dist/lab/*.html
// (so phones fetch the new files), palettes.js included (the palette editor writes the stamp it
// gets from the game, so reload the editor after a bump).
// A new major also needs a new save slot (STORE_KEY in core.js): this tool reminds you.

if (process.argv.slice(2).some(a => a === '-h' || a === '--help')) { console.log("usage: node tools/bump.js v12.01 | minor | major | music"); process.exit(0); }
const fs = require('fs'), path = require('path');
const DIST = path.join(__dirname, '..', 'dist');
const core = path.join(DIST, 'engine', 'core.js');
const cur = fs.readFileSync(core, 'utf8').match(/const VERSION = 'v(\d+)\.(\d+)';/);
if (!cur) throw new Error('no VERSION in engine/core.js');
let [maj, min] = [+cur[1], +cur[2]];
const arg = process.argv[2];
// Music View (tools/music_view.html) and the editor (tools/neon_editor.html) load every corp file: keep their
// lists in step with index.html.
function syncMusicTool() {
  const corps = [...fs.readFileSync(path.join(DIST, 'index.html'), 'utf8').matchAll(/<script src="(corps\/[^"?]+)/g)].map(m => m[1]);
  for (const name of ['music_view.html', 'neon_editor.html']) {
    const tool = path.join(__dirname, name);
    if (!fs.existsSync(tool)) continue;
    const t = fs.readFileSync(tool, 'utf8'), nl = t.includes('\r\n') ? '\r\n' : '\n';
    const list = corps.map(c => `<script src="../dist/${c}"></script>`).join(nl);
    fs.writeFileSync(tool, t.replace(/(<!-- corps: begin -->)[\s\S]*?(<!-- corps: end -->)/, `$1${nl}${list}${nl}$2`));
  }
  console.log(`Music View + editor: ${corps.length} corps.`);
}
if (arg === 'music') { syncMusicTool(); process.exit(0); }
if (arg === 'minor') min++;
else if (arg === 'major') { maj++; min = 0; }
else if (/^v?\d+\.\d+$/.test(arg || '')) [maj, min] = arg.replace('v', '').split('.').map(Number);
else { console.log(`now v${maj}.${String(min).padStart(2, '0')}. usage: node tools/bump.js v12.01 | minor | major`); process.exit(1); }
const v = `v${maj}.${String(min).padStart(2, '0')}`, num = v.slice(1);

let n = 0;
const walk = d => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) { if (p !== path.join(DIST, 'tools')) walk(p); } else if (p.endsWith('.js')) {
  // the stamp: NEON_FILES.push(['engine/core.js', 'v12.00']) (palettes.js writes it a little differently)
  const t = fs.readFileSync(p, 'utf8'), u = t.replace(/(\.push\(\['[^']+', ')v[\d.]+('\]\);)/, `$1${v}$2`);
  if (u !== t) { fs.writeFileSync(p, u); n++; }
} } };
walk(DIST);
fs.writeFileSync(core, fs.readFileSync(core, 'utf8').replace(/const VERSION = 'v[\d.]+';/, `const VERSION = '${v}';`));
// the ?v= on the local script links: the game's page, and the lab pages (dist/lab/: they load a few game files)
const labDir = path.join(DIST, 'lab');
const pages = [path.join(DIST, 'index.html')].concat(fs.existsSync(labDir) ? fs.readdirSync(labDir).filter(n => n.endsWith('.html')).map(n => path.join(labDir, n)) : []);
for (const html of pages) fs.writeFileSync(html, fs.readFileSync(html, 'utf8').replace(/(<script src="(?!https?:)[^"?]+)\?v=[\d.]+"/g, `$1?v=${num}"`));
// dist/version.json: the hosted game checks it and offers an update when the server has a newer build
fs.writeFileSync(path.join(DIST, 'version.json'), JSON.stringify({ version: v }) + String.fromCharCode(10));
console.log(`build ${v}: VERSION, ${n} file stamps, the script links and version.json.`);
syncMusicTool();
require('./deploy_editor.js');   // dist/tools/: the editor for the site, on this build
if (min === 0) console.log(`new major: give it a new save slot (STORE_KEY in engine/core.js, beta_runner.v${maj}.save) and copy the old one over, like v12 does.`);
