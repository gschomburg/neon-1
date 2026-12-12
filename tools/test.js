// test.js: every automatic check in one go. Exits 1 if anything fails.
//   1. the data files round-trip through their writers (tools/data/*_file.js)
//   2. tools/checks/check.js: layers, maps and tables match tools/checks/golden.json
//   3. tools/checks/tests/*.js: headless pages that play a bit and check things (tools/checks/harness.js)
//   4. tools/checks/playtest.js: every corp played, compared to tools/checks/golden-play.json (slow: skip with --quick)
// Usage: node tools/test.js [--quick] [--log] [name ...]   (names: only those tests/*.js files; --log prints what they say())
// A name that matches no test fails, and so does a test that passes nothing.
// At the end it repeats what failed, so you don't scroll for it. Each run is saved (tools/checks/out/, gitignored):
// test-last.txt is the whole of the last run, and test-history.txt gets a line a run (when, what, how long, the fails).
'use strict';
if (process.argv.slice(2).some(a => a === '-h' || a === '--help')) { console.log('usage: node tools/test.js [--quick] [--log] [test names]   (data round-trips, check.js, tools/checks/tests/*.js, playtest.js)'); process.exit(0); }
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process'), H = require('./checks/harness.js');
const args = process.argv.slice(2), quick = args.includes('--quick'), showLog = args.includes('--log'), only = args.filter(a => !a.startsWith('--'));
let failed = 0;
const lines = [], fails = [], started = Date.now();
const say = s => { console.log(s); lines.push(s); };   // (everything printed also goes in test-last.txt)
const ok = (good, line) => { say((good ? 'ok    ' : 'FAIL  ') + line); if (!good) { failed++; fails.push(line); } };
const node = (file, extra = []) => {
  try { return { ok: true, out: execFileSync(process.execPath, [path.join(__dirname, file), ...extra], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim() }; }
  catch (e) { return { ok: false, out: String((e.stdout || '') + (e.stderr || '')).trim() }; }
};
const last = s => s.split('\n').filter(l => l && !/^\(--check: nothing written\)$/.test(l.trim())).pop() || '';   // (the writers' --check note says less than the line before it: data_file_core.js)
// How long each stage took (BACKLOG: talk about the test run's speed): printed at the end and saved in the history line.
const times = [];
let lap = Date.now();
const timed = name => { const now = Date.now(); times.push(`${name} ${Math.round((now - lap) / 1000)}s`); lap = now; };

(async () => {
  if (!only.length) {
    // 1. round-trips: each writer reads its file and writes it again (--check: not to disk); a change means the file and
    // the writer disagree
    for (const f of fs.readdirSync(path.join(__dirname, 'data')).filter(f => /_file\.js$/.test(f)).map(f => 'data/' + f)) {   // (every writer: tools/data/*_file.js)
      const r = node(f, ['--check']);
      ok(r.ok && !/rewritten/.test(r.out), `${f}: ${last(r.out)}`);
    }
    // the generators are up to date (their --check writes nothing), and the music view matches the game's music
    for (const f of ['data/scene_art.js', 'data/quest_dialog.js']) { const r = node(f, ['--check']); ok(r.ok, `${f}: ${last(r.out)}`); }
    timed('data');
    // every key written to st.corp is saved with the run or listed as not (engine/save.js CORP_SAVE / CORP_FRESH)
    { const r = node('checks/corp_save_check.js'); ok(r.ok, 'corp_save_check.js: ' + (r.ok ? last(r.out) : r.out.split('\n').join(' / '))); }
    { const r = node('checks/music_view_check.js'); ok(r.ok && /all match/.test(r.out), 'music_view_check.js: ' + last(r.out)); timed('music'); }
    // SNEAKERNET's own checks, in the game (and its floors the same in Node)
    { const r = node('checks/snk_check.js'); ok(r.ok, 'snk_check.js: ' + last(r.out)); timed('snk'); }
    // the neon editor: its sneakernet floors tab (the generator and the look, with no game running), PLAY IT
    { const r = node('checks/editor_check.js'); ok(r.ok, 'editor_check.js: ' + last(r.out)); timed('editor'); }
    // 2. the golden fingerprint
    const c = node('checks/check.js');
    ok(c.ok, 'check.js: ' + last(c.out));
    if (!c.ok) say(c.out.split('\n').slice(0, 12).map(l => '        ' + l).join('\n'));
    timed('check');
  }
  // 3. the test pages
  const dir = path.join(__dirname, 'checks', 'tests');
  const tests = fs.readdirSync(dir).filter(f => f.endsWith('.js')).map(f => require(path.join(dir, f))).filter(t => !only.length || only.includes(t.name));
  for (const n of only) if (!tests.some(t => t.name === n)) ok(false, `tests/${n}: no test by that name`);   // (a typo ran nothing and said all good)
  // a pool of POOL pages at a time (all ~55 at once loaded the machine: slow, and the likely cause of flaky runs. Audit 2026-11-23)
  const POOL = 6, results = [], pageMs = [];
  let next = 0;
  await Promise.all(Array.from({ length: Math.min(POOL, tests.length) }, async () => {
    while (next < tests.length) { const i = next++, t = tests[i], t0 = Date.now(); results[i] = await H.runPage(H.testPage(H.GAME, H.wrapTest(t.body), { key: 'test-' + t.name, head: t.before }), { ms: 240000, query: t.query }); pageMs[i] = Date.now() - t0; }
  }));
  timed(`pages(${tests.length})`);
  tests.forEach((t, i) => {
    const r = results[i];
    if (r.error) return ok(false, `tests/${t.name}: ${r.error}`);
    const errs = (r.errors || []).filter(e => !/Script error/.test(e));
    ok(!r.fails.length && !errs.length && r.passes > 0, `tests/${t.name}: ${r.passes} passed${r.fails.length ? `, ${r.fails.length} failed` : ''}${errs.length ? ', page errors' : ''}`);
    for (const f of r.fails) say('        - ' + f);
    for (const e of errs) say('        ! ' + e);
    if (showLog) for (const l of r.log || []) say(l);
  });
  // 4. the playtest
  if (!quick && !only.length) {
    const p = node('checks/playtest.js');
    ok(p.ok, 'playtest.js: ' + (p.out.match(/corps: .*/) || [last(p.out)])[0]);
    timed('playtest');
  }
  // the times: each stage, then the slowest pages (one page holds up its slot in the pool)
  say('\ntimes: ' + times.join(', '));
  const slow = tests.map((t, i) => [t.name, pageMs[i] || 0]).sort((a, b) => b[1] - a[1]).slice(0, 5);
  if (slow.length) say('slowest pages: ' + slow.map(([n, ms]) => `${n} ${Math.round(ms / 1000)}s`).join(', '));
  // the fails again, at the end (a long run scrolls them away)
  if (failed) { say('\nfailed:'); for (const f of fails) say('  ' + f); }
  say(failed ? `\n${failed} failed.` : '\nall good.');
  process.exitCode = failed ? 1 : 0;
  // save the run (a failed save never fails the run)
  const secs = Math.round((Date.now() - started) / 1000), d = new Date(), p2 = n => String(n).padStart(2, '0');
  const when = `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())} ${p2(d.getHours())}:${p2(d.getMinutes())}:${p2(d.getSeconds())}`;   // (local time)
  const what = args.length ? args.join(' ') : 'full';
  try {
    const out = path.join(__dirname, 'checks', 'out'); fs.mkdirSync(out, { recursive: true });
    fs.writeFileSync(path.join(out, 'test-last.txt'), `node tools/test.js ${args.join(' ')}\n${when}, ${secs}s\n\n${lines.join('\n')}\n`);
    const fl = fails.map(f => f.split(':')[0]).join(', ');
    fs.appendFileSync(path.join(out, 'test-history.txt'), `${when}  ${what}  ${secs}s  ${failed ? failed + ' failed: ' + fl : 'all good'}  (${times.join(', ')})\n`);
  } catch (e) { console.log('(could not save the run: ' + e.message + ')'); }
})();
