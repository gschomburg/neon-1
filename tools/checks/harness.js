// harness.js: the two ways the tools run the game without a person.
//
//   loadGame(file, { hook })   the game's scripts in a Node vm sandbox (no drawing, a fixed clock). hook: code put just
//                              before `window.__br = {` (it can see every global), e.g. 'window.__check = {...};'.
//                              Returns { window, errors, files }.
//   testPage(file, script, { key, head })  one self-contained HTML page: every local script inlined in order, animation
//                              frames on a timer (headless Chrome doesn't run them), a save slot of its own, then `script`.
//                              head: a script run before the game's (a test's `before`: put a save in place, say; its
//                              slot is 'beta_runner.test-<name>.save').
//   runPage(html, { hash, ms, size })  runs a page in headless Chrome and returns what it put in <pre id="out">
//                              (JSON), or { error }. The page must write that pre when it's done.
//   pageKit                    page-side helpers for a test script: sleep, settle, goMap, startMap, quiet, waitLayer, say,
//                              check, done (see below). A test can't declare those names again.
//
// Used by tools/checks/check.js, tools/checks/playtest.js and tools/test.js (tools/checks/tests/*.js). Needs Chrome for pages
// (Windows default path, or set CHROME=...).
'use strict';
if (require.main === module) { console.log('usage: require("./harness.js") from a tool (loadGame, testPage, runPage)'); process.exit(0); }
const fs = require('fs'), path = require('path'), os = require('os'), vm = require('vm'), { execFile } = require('child_process');
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const GAME = path.join(__dirname, '..', '..', 'dist', 'index.html');

// ---------- the game's local scripts, in load order ----------
function gameScripts(file = GAME) {
  const html = fs.readFileSync(file, 'utf8'), base = path.dirname(file), out = [];
  for (const m of html.matchAll(/<script(\s[^>]*)?>([\s\S]*?)<\/script>/g)) {
    const attrs = m[1] || '', src = (attrs.match(/src="([^"]+)"/) || [])[1];
    if (src && /^https?:/.test(src)) continue;   // firebase etc.
    if (src) out.push({ name: src, code: fs.readFileSync(path.join(base, src.split('?')[0]), 'utf8') });
    else out.push({ name: 'inline', code: m[2] });
  }
  return out;
}

// ---------- Node: the game in a vm sandbox ----------
function loadGame(file = GAME, opts = {}) {
  const scripts = gameScripts(file);
  if (opts.hook) {
    const hi = scripts.findIndex(s => s.code.includes('window.__br = {'));
    if (hi < 0) throw new Error('no window.__br in the game');
    scripts[hi].code = scripts[hi].code.replace('window.__br = {', opts.hook + '\nwindow.__br = {');
  }
  const noop = () => {}, errors = [];
  const ctx2d = new Proxy({}, { get: (t, k) => k === 'measureText' ? () => ({ width: 60 }) : (k in t ? t[k] : noop), set: (t, k, v) => (t[k] = v, true) });
  const canvas = { getContext: () => ctx2d, addEventListener: noop, style: {}, width: 0, height: 0 };
  // a fixed clock, so anything that shows the time (FOURTH WALL) comes out the same every run
  const FIXED = new Date('2026-01-01T12:00:00Z').getTime();
  class FixedDate extends Date { constructor(...a) { super(...(a.length ? a : [FIXED])); } static now() { return FIXED; } }
  const sandbox = {
    performance: { now: () => 0 }, setTimeout: noop, setInterval: noop, clearTimeout: noop, clearInterval: noop,
    requestAnimationFrame: noop, URLSearchParams, Math, JSON, Date: FixedDate, Object, Array, Set, Map, WeakMap, WeakSet, Promise, Number, String, RegExp, Proxy, Symbol, Error,
    console: { log: noop, warn: noop, error: (...a) => errors.push(a.join(' ')) },
    localStorage: { getItem: () => null, setItem: noop, removeItem: noop }, location: { search: '', href: 'file:///game/index.html', protocol: 'file:' },
    navigator: {}, history: { replaceState: noop },
    document: { getElementById: () => canvas, addEventListener: noop, createElement: () => ({ style: {}, setAttribute: noop, addEventListener: noop }),
      documentElement: { style: {} }, body: { style: {}, appendChild: noop }, fonts: null, querySelector: () => null },
    getComputedStyle: () => ({}),   // (engine/screen.js reads the safe-area padding)
    fetch: () => new Promise(() => {}),   // offline: the intro asks the leaderboard (it never answers here)
    window: { innerWidth: 390, innerHeight: 844, devicePixelRatio: 1, addEventListener: noop, matchMedia: () => ({ matches: false }) },
  };
  sandbox.window.window = sandbox.window;
  sandbox.globalThis = sandbox;
  vm.createContext(sandbox);
  // the game sets window.X; in the browser window IS the global object, so mirror that
  for (const s of scripts) {
    try { vm.runInContext(s.code.replace(/\bwindow\./g, 'globalThis.window.'), sandbox, { filename: s.name }); }
    catch (e) { throw new Error(`loading ${s.name}: ${e.stack || e.message}`); }
    Object.assign(sandbox, sandbox.window);
  }
  return { window: sandbox.window, errors, files: scripts.map(s => s.name) };
}

// ---------- Chrome: a test page ----------
function testPage(file = GAME, script = '', opts = {}) {
  const base = path.dirname(file);
  let html = fs.readFileSync(file, 'utf8');
  // inline every local script ('</script>' inside one, e.g. in a comment, would end the tag early)
  html = html.replace(/<script src="([^"]+)"><\/script>/g, (m, src) => /^https?:/.test(src) ? m :
    '<script>' + fs.readFileSync(path.join(base, src.split('?')[0]), 'utf8').replace(/<\/script>/g, '<\\/script>') + '</script>');
  html = html.replace(/<head>/, '<head><script>window.requestAnimationFrame = cb => setTimeout(() => cb(performance.now()), ' + (opts.raf || 16) + '); window.__errs = [];' +
    ' window.addEventListener("error", e => window.__errs.push(e.message)); window.addEventListener("unhandledrejection", e => window.__errs.push("rejection: " + ((e.reason && e.reason.message) || e.reason)));</script>');
  if (opts.head) html = html.replace(/<head><script>[\s\S]*?<\/script>/, m => m + '<script>' + opts.head.replace(/<\/script>/g, '<\\/script>') + '</script>');   // (a test's before: runs ahead of the game's scripts)
  html = html.replace(/beta_runner\.v\d+\.save/g, 'beta_runner.' + (opts.key || 'test') + '.save');
  return html.replace('</body>', '<script>' + script.replace(/<\/script>/g, '<\\/script>') + '</script></body>');
}

function runPage(html, opts = {}) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'neon-page-')), page = path.join(tmp, 'page.html');
  fs.writeFileSync(page, html);
  return new Promise(res => {
    execFile(CHROME, ['--headless=new', '--disable-gpu', `--window-size=${opts.size || '400,820'}`, `--virtual-time-budget=${opts.ms || 120000}`,
      '--allow-file-access-from-files', `--user-data-dir=${path.join(tmp, 'profile')}`, '--dump-dom',
      'file:///' + page.replace(/\\/g, '/') + (opts.query ? '?' + opts.query : '') + (opts.hash ?'#' + opts.hash : '')],
      { maxBuffer: 1 << 28, timeout: opts.timeout || 10 * 60 * 1000 }, (err, stdout) => {
        try { fs.rmSync(tmp, { recursive: true, force: true }); } catch (e) { /* chrome may still hold it */ }
        const m = String(stdout || '').match(/<pre id="out">([\s\S]*?)<\/pre>/);
        if (!m) return res({ error: 'no report from chrome' + (err ? ': ' + err.message : '') });
        const txt = m[1].replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
        try { res(JSON.parse(txt)); } catch (e) { res({ error: 'bad report: ' + e.message }); }
      });
  });
}

// Page-side helpers, put at the top of a test's function (not at the top level: the game has its own st, B...). In the body:
//   await settle()            wait out wipes, intros, busy
//   say(text)                 a line in the report
//   check(cond, what)         a pass / fail line
//   done()                    (called for you after the body) writes the report
//   B = window.__br, st = B.state
// What every page script needs (the tests through pageKit, and the drivers: playtest.js, g0d_play.js, snk_check.js,
// editor_check.js, econsim.js put ${H.pageBase} at the top of theirs). B / st: the game's test door (none on the editor's
// page). settleBy: wait out the intro, a boss's intro, a wipe and anything busy, tries times every ms. report: the
// result, where runPage reads it (id: econsim's own).
const pageBase = `
const sleep = ms => new Promise(r => setTimeout(r, ms));
const B = window.__br, st = B && B.state;
const settleBy = async (what, tries, ms) => { for (let i = 0; i < tries; i++) { if (st.intro) st.intro.skip = true; if (st.bossIntro) st.bossIntro.skip = true;
  if (!st.busy && !st.transitioning && !st.wipe && !st.intro && !st.bossIntro) return; await sleep(ms); } throw new Error('stuck: ' + what + ' mode=' + st.mode); };
const report = (out, id = 'out') => { const p = document.createElement('pre'); p.id = id; p.textContent = JSON.stringify(out); document.body.appendChild(p); };
`;
const pageKit = pageBase + `
const out = { log: [], fails: [], passes: 0 };
const say = s => out.log.push(String(s));
const check = (cond, what) => { if (cond) out.passes++; else out.fails.push(String(what)); };
const settle = (what = '') => settleBy(what, 600, 30);
// To the map, then wait till it has settled: no wipe, nothing busy, the map view done climbing to its sector. A slow
// run waits longer instead of going on early (code review T5: a fixed sleep here was what made tests flaky). Not named
// toMap: that would hide the game's own toMap (engine/run.js) inside every test.
const goMap = async (what = '') => { B.toMap();
  for (let i = 0; i < 400; i++) { if (st.intro) st.intro.skip = true; const mv = st.mapView;
    if (st.mode === 'map' && !st.busy && !st.transitioning && !st.wipe && (!mv || mv.row === mv.target)) { await sleep(300); return; }
    await sleep(30); }
  throw new Error('stuck going to the map: ' + what + ' mode=' + st.mode); };
// A run from a seed, out of its public net, on the map (what the tests used to type out each time). what: settle's
// name for the start (a stuck one says it).
const startMap = async (seed, what = 'start') => { B.startRun(seed, false); await settle(what); await B.pick(st.lv.safe); await settle('public');
  if (st.mode !== 'map') { B.toMap(); await settle('map'); } };
// No calls and no feat cards waiting: they'd cover what a test taps next.
const quiet = () => { CALL_QUEUE.length = 0; st.callBox = null; FEAT_QUEUE.length = 0; st.featBox = null; };
// Wait till a layer is ready to play (its readyAt set, nothing busy, no wipe). cards: put a hacker's card away too.
const waitLayer = async (cards = false) => { for (let i = 0; i < 100 && !(st.lv && st.lv.readyAt != null && !st.busy && !st.transitioning && !st.wipe); i++) {
  if (st.intro) st.intro.skip = true; if (cards && st.hkCard) hkCardClose(); await sleep(100); } };
const done = () => { out.errors = (window.__errs || []).slice(0, 10); report(out); };
`;
const wrapTest = body => '(async () => {' + pageKit + 'await sleep(500); try { localStorage.clear(); st.boot = null;\n' + body +
  '\n} catch (e) { out.fails.push("threw: " + (e.stack || e.message)); } done(); })();';

module.exports = { GAME, gameScripts, loadGame, testPage, runPage, pageBase, pageKit, wrapTest };
