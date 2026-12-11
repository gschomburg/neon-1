// ---------------- SOUND: every named sound, to hear by ear, and which sound each of the cult fight's events plays ----------------
// The sounds are engine/sound.js; their groups and labels are tools/data/sound_file.js BOOK. They play in the game frame
// (engine/editor.js, the 'sound' message), so they sound as they do in the game. PLAY ALL goes through the list one by
// one and shows which is playing. The cult fight's table saves dist/data/sounds.js (CULT_SOUNDS); a swap is live in the
// game at once (the 'sounds' message).
(() => {
  const { $, toGame, onGame, toast, esc, clone, saveKey, warnUnsaved } = NEON_ED;
  const F = window.NEON_SOUND_FILE;
  if (typeof CULT_SOUNDS === 'undefined' || !F) { $('#soList').textContent = "Couldn't load ../dist/data/sounds.js or sound_file.js."; return; }
  const build = NEON_ED.buildOf('data/sounds.js'), file = NEON_ED.dataFile('sounds.js');
  let cult = clone(CULT_SOUNDS), saved = clone(cult);
  // events the file has and the writer doesn't know (tools/data/sound_file.js EVENTS): saving would drop them, so it won't
  // save (as the CLI, the ECONOMY and FX tabs. Code review T2)
  const unknown = c => Object.keys(c).filter(k => !F.EVENTS.some(e => e[0] === k));
  let lost = unknown(cult);
  const dirty = () => JSON.stringify(cult) !== JSON.stringify(saved);
  const mark = () => { document.title = document.title.replace(/^\* /, ''); if (dirty()) document.title = '* ' + document.title; $('#soFile').textContent = file.where() + (dirty() ? ' (unsaved)' : ''); };

  // every sound in the book, numbered: { i, group, k, label, args, ms }
  const ALL = F.BOOK.flatMap(g => g.sounds.map(x => Object.assign({ group: g.group }, x))).map((x, i) => Object.assign(x, { i }));
  const call = x => x.k + '(' + x.args.map(a => JSON.stringify(a)).join(', ') + ')';
  const play = list => toGame({ type: 'sound', play: list });
  const playEntry = x => play([{ k: x.k, args: x.args }]);
  const playSpec = sp => play(F.parts(sp).map(p => ({ k: p.k, args: p.arg == null ? [] : [p.arg] })));
  onGame('sound-done', m => { if (!m.ok) toast('sound: ' + m.error); });
  onGame('sound-on', () => toast('sound effects were off in the game: on now'));

  // ---------- the list ----------
  const filterOf = () => $('#soFilter').value.trim().toLowerCase();
  const shown = () => { const f = filterOf(); return ALL.filter(x => !f || (x.group + ' ' + x.label + ' ' + x.k).toLowerCase().includes(f)); };
  // an option for each sound in the book (its value: a spec part, 'charge:0.9'), in its group
  const partOf = x => x.k + (typeof x.args[0] === 'number' ? ':' + x.args[0] : x.args[0] === true ? ':1' : '');
  function options(cur) {
    let has = false;
    const groups = F.BOOK.map(g => '<optgroup label="' + esc(g.group) + '">' + g.sounds.map(x => {
      const v = partOf(x), on = v === cur; has = has || on;
      return '<option value="' + esc(v) + '"' + (on ? ' selected' : '') + '>' + esc(x.label) + ' · ' + esc(v) + '</option>';
    }).join('') + '</optgroup>').join('');
    return (cur && !has ? '<option value="' + esc(cur) + '" selected>' + esc(cur) + '</option>' : '') + groups;
  }
  function render() {
    const f = filterOf(), list = shown(), html = [];
    for (const g of F.BOOK) {
      const rows = list.filter(x => x.group === g.group);
      if (!rows.length) continue;
      html.push('<h2>' + esc(g.group) + ' <button class="sogrp" data-g="' + esc(g.group) + '" title="Play this group, one by one">play group</button></h2>');
      for (const x of rows) html.push('<div class="sorow" data-i="' + x.i + '"><button class="soplay" title="Play it">▶</button><span class="solabel">' + esc(x.label) + '</span><code>' + esc(call(x)) + '</code></div>');
    }
    // the cult fight's events
    const evs = F.EVENTS.filter(([ev, stage, what]) => !f || (ev + ' ' + what + ' ' + cult[ev]).toLowerCase().includes(f));
    if (evs.length) {
      html.push('<h2 id="soCultHead">The cult fight: what each event plays <small>data/sounds.js · a swap is live in the game; save to keep it</small></h2>');
      for (const [ev, stage, what] of evs) {
        const ps = F.parts(cult[ev]), changed = cult[ev] !== saved[ev];
        html.push('<div class="socult' + (changed ? ' changed' : '') + '" data-ev="' + ev + '"><button class="soplay" title="Play what it plays now">▶</button>' +
          '<span class="sostage">stage ' + esc(stage) + '</span><span class="solabel">' + esc(what) + '</span><span class="soparts">' +
          (ps.length ? ps : [{ k: '' }]).map((p, j) => '<select data-j="' + j + '" title="the sound (several play together)">' + (p.k ? '' : '<option value="" selected>(none)</option>') + options(F.spec([p])) + '</select>' +
            (ps.length > 1 ? '<button class="sodel" data-j="' + j + '" title="Take this one off">×</button>' : '')).join('') +
          '<button class="soadd" title="Add a sound that plays with it">+</button></span></div>');
      }
    }
    $('#soList').innerHTML = html.join('') || '<p class="dim">nothing matches</p>';
    mark();
  }

  // ---------- PLAY ALL: one by one, showing which is playing ----------
  let run = null;   // { list, n, timer }
  function nowLine(x, n, total) {
    $('#soNow').innerHTML = x ? '<b>' + (n + 1) + ' / ' + total + '</b> ' + esc(x.group) + ' › <b>' + esc(x.label) + '</b> <code>' + esc(call(x)) + '</code>' : '';
    for (const r of document.querySelectorAll('.sorow.on')) r.classList.remove('on');
    const row = x && document.querySelector('.sorow[data-i="' + x.i + '"]');
    if (row) { row.classList.add('on'); row.scrollIntoView({ block: 'nearest' }); }
  }
  function playAll(list) {
    stop();
    if (!list.length) return;
    run = { list, n: 0 };
    $('#soAll').classList.add('on');
    const step = () => {
      if (!run) return;
      if (run.n >= run.list.length) { stop(); toast('played ' + list.length + ' sounds'); return; }
      const x = run.list[run.n];
      nowLine(x, run.n, run.list.length); playEntry(x);
      run.n++; run.timer = setTimeout(step, x.ms + 450);
    };
    step();
  }
  function stop() { if (run) clearTimeout(run.timer); run = null; $('#soAll').classList.remove('on'); nowLine(null); }

  // ---------- events ----------
  $('#soAll').onclick = () => run ? stop() : playAll(shown());
  $('#soStop').onclick = stop;
  $('#soFilter').oninput = () => { stop(); render(); };
  $('#soList').addEventListener('click', e => {
    const gb = e.target.closest('.sogrp');
    if (gb) { playAll(shown().filter(x => x.group === gb.dataset.g)); return; }
    const row = e.target.closest('.sorow');
    if (row) { const x = ALL[+row.dataset.i]; stop(); nowLine(x, ALL.indexOf(x), ALL.length); playEntry(x); return; }
    const cr = e.target.closest('.socult'); if (!cr) return;
    const ev = cr.dataset.ev;
    if (e.target.closest('.soplay')) { playSpec(cult[ev]); return; }
    if (e.target.closest('.soadd')) { cult[ev] = (cult[ev] + ' ' + (F.parts(cult[ev]).slice(-1)[0] || { k: 'ui' }).k).trim(); send(); render(); return; }
    const del = e.target.closest('.sodel');
    if (del) { const ps = F.parts(cult[ev]); ps.splice(+del.dataset.j, 1); cult[ev] = F.spec(ps); send(); render(); }
  });
  $('#soList').addEventListener('change', e => {
    const sel = e.target.closest('.socult select'); if (!sel) return;
    const ev = sel.closest('.socult').dataset.ev, ps = F.parts(cult[ev]), j = +sel.dataset.j;
    if (!sel.value) ps.splice(j, 1); else ps[j] = F.parts(sel.value)[0];
    cult[ev] = F.spec(ps); send(); playSpec(cult[ev]); render();
  });
  const send = () => toGame({ type: 'sounds', cult });

  // ---------- save / reload (the cult fight's table) ----------
  async function save() {
    if (lost.length) return toast('not saved: sounds.js has events this tab doesn\'t know (' + lost.join(', ') + '). add them to tools/data/sound_file.js EVENTS first.');
    if (await file.save(F.text({ cult }, build))) { saved = clone(cult); render(); }
  }
  async function reload() {
    if (dirty() && !confirm('Drop the unsaved changes to the cult fight\'s sounds?')) return;
    const src = await file.load(); if (src == null) return;
    try { cult = F.parse(src).cult; saved = clone(cult); lost = unknown(cult); send(); render(); toast(lost.length ? 'the file has events this tab doesn\'t know (it won\'t save): ' + lost.join(', ') : 'reloaded sounds.js'); } catch (e) { toast('reload failed: ' + e.message); }
  }
  $('#soSave').onclick = save;
  $('#soReload').onclick = reload;
  saveKey('mode-sound', save);
  warnUnsaved(dirty);
  document.addEventListener('neon-mode', e => { if (e.detail !== 'sound') stop(); });
  NEON_ED.sound = { ALL, playAll, stop, get cult() { return cult; } };   // (tools/checks/editor_check.js)
  render();
})();
