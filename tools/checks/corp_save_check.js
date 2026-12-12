// corp_save_check.js: every key the game writes to st.corp is either saved with the run (engine/save.js CORP_SAVE) or
// listed as not saved on purpose (CORP_FRESH). A key in neither fails: a reload would lose it (code review 2026-12-11 R3).
// It reads the code, not a running game: writes to `st.corp.x`, and to `c.x` in files where `c` is the corp.
// Usage: node tools/checks/corp_save_check.js   (run by tools/test.js)
'use strict';
if (process.argv.slice(2).some(a => a === '-h' || a === '--help')) { console.log('usage: node tools/checks/corp_save_check.js   (st.corp keys vs engine/save.js CORP_SAVE / CORP_FRESH)'); process.exit(0); }
const fs = require('fs'), path = require('path');
const DIST = path.join(__dirname, '..', '..', 'dist');
// Files where a `c` is something else (a cell, a cursor, a callout, the cult fight's state...): only their st.corp
// writes count. A new file that uses `c` for the corp needs nothing; one that uses it for something else goes here.
const NOT_CORP_C = ['fx', 'effects', 'g0dfight', 'g0dstand', 'g0dfight_loop', 'cultfight', 'cultfight_view', 'multiplayer', 'render', 'scene', 'callouts',
  'fishing', 'shell', 'quests', 'g0dexe', 'hackers', 'board', 'events'].map(f => `engine/${f}.js`);
const list = name => {
  const src = fs.readFileSync(path.join(DIST, 'engine', 'save.js'), 'utf8');
  const m = src.match(new RegExp(`const ${name} = \\[([^\\]]*)\\]`));
  if (!m) { console.log(`FAIL: no ${name} in engine/save.js`); process.exit(1); }
  return m[1].match(/'([^']+)'/g).map(s => s.slice(1, -1));
};
const saved = new Set(list('CORP_SAVE')), fresh = new Set(list('CORP_FRESH'));
const WRITE = '\\.([a-zA-Z_$][\\w$]*)\\s*(?:=(?!=)|\\+\\+|--|[-+|&*]=|\\|\\|=|\\?\\?=)';
const found = new Map();   // key -> first place
for (const dir of ['engine', 'corps', 'data']) {
  for (const f of fs.readdirSync(path.join(DIST, dir)).filter(f => f.endsWith('.js'))) {
    const rel = `${dir}/${f}`, lines = fs.readFileSync(path.join(DIST, dir, f), 'utf8').split('\n');
    const re = new RegExp((NOT_CORP_C.includes(rel) ? 'st\\.corp' : '(?:st\\.corp|\\bc)') + WRITE, 'g');
    lines.forEach((line, i) => { for (const m of line.matchAll(re)) if (!found.has(m[1])) found.set(m[1], `${rel}:${i + 1}`); });
  }
}
const both = [...saved].filter(k => fresh.has(k));
const lost = [...found].filter(([k]) => !saved.has(k) && !fresh.has(k));
for (const k of both) console.log(`FAIL: ${k} is in both CORP_SAVE and CORP_FRESH`);
for (const [k, at] of lost) console.log(`FAIL: st.corp.${k} (${at}) is in neither CORP_SAVE nor CORP_FRESH (engine/save.js): a reload loses it`);
if (both.length || lost.length) process.exit(1);
console.log(`corp save ok: ${found.size} keys written, ${saved.size} saved, ${fresh.size} fresh`);
