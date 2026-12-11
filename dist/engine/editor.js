// NeoN+1 engine/editor.js: The editor bridge (tools/neon_editor.html; only with
// ?editor=1), and the debug hook for tests.
'use strict';
NEON_FILES.push(['engine/editor.js', 'v16.92']);

// The editor's loot viewer (the user, 2026-10-31): what a map node could give, read off the seed, nothing taken.
// The node picked on the map (or peeked, or the one you're on). The editor's TESTING tab asks for it (loot here).
// A loot roll as grantLoot would give it, with nothing taken (the same rolls in the same order): what you'd get with
// what you have now (STASH, a full belt, the DISC).
function lootPreview(r, tier) {
  const g = lootRoll(r, tier);   // (engine/loot.js: the same roll the game makes)
  if (g.key === 'disc') return 'the DISC (the quest)';
  if (g.key) return `${ITEMS[g.key].name}${g.tier ? ' ' + rarityFull(itemView(g.key, g.tier).rarity).toLowerCase() : ''} (${isLoot(g.key) ? 'loot' : 'gear'})`;
  return g.cr + 'cr';
}
// The loot items dropLoot would give (engine/loot.js), nothing taken
function lootPick(r, n, rare = 0) {
  const out = [];
  for (let i = 0; i < n; i++) { const k = pickLootItem(r, rare); rollTier(r, ITEMS[k]); out.push(ITEMS[k].name); }
  return out;
}
// A corp's layers as the game will make them (the seed): which have a $ node, and what each pays you, as you are now
function lootLayers(n) {
  const run = st.run, def = corpDef(n.corp), t = n.tier, out = [];
  const plan = corpPlan(n, def, run), c = Object.assign({ def, node: n, tier: t, hasBoss: true, mod: n.mod }, plan), counts = plan.counts;
  let prev = null;
  counts.forEach((cnt, idx) => {
    const boss = idx === counts.length - 1;
    const lv = genLayer(Object.assign(layerSpec(c, run, idx, prev), { dress: null, lootSure: false, alwaysFollow: !!def.alwaysFollow }));   // (engine/run.js; no dress: the $ nodes are placed before it)
    prev = lv.safeCell;
    const label = `  layer ${idx + 1}${boss ? ' (boss)' : ''}: `;
    if (!lv.tiles.some(o => o.loaded)) return out.push(label + 'no $ node');
    const lr = rngFor(run.seed, 'loot', n.id, idx), got = [lootPreview(lr, t)];
    if (has('priority')) for (let i = 1; i < ECON.modx.priority; i++) got.push(lootPreview(lr, t));
    out.push(label + '$ node: ' + got.join(' + '));
  });
  return out;
}
function lootReport() {
  const run = st.run, id = st.mapSel || st.mapPeek || st.hoverNode || run.at, n = run.map[id];
  if (!n) return 'no node: pick one on the map.';
  const pct = x => (x * 100).toFixed(x < 0.1 ? 1 : 0) + '%';
  const name = o => o.kind === 'gear' || o.kind === 'item' ? `${itemView(o.key, o.tier).name} ${rarityFull(itemView(o.key, o.tier).rarity).toLowerCase()} x${o.n || 1} (gear)`
    : o.kind === 'repair' ? 'REPAIR (service)' : `${modView(o.key, o.tier).name} ${rarityFull(modView(o.key, o.tier).rarity).toLowerCase()} (mod)`;
  const drops = () => {   // a loot roll: an item (half loot for the bag, half gear), else credits
    const ch = has('stash') ? tv('stash', ECON.modx.stash) : ECON.loot.itemChance, list = (pool, share) => {
      const tot = pool.reduce((a, k) => a + gearWeight(k), 0);
      return pool.sort((a, b) => gearWeight(b) - gearWeight(a)).map(k => `    ${ITEMS[k].name.padEnd(10)} ${pct(share * gearWeight(k) / tot)}`);
    };
    return [`  an item ${pct(ch)} of the time, else credits.`, `  loot for the bag (${pct(ch * ECON.loot.valueShare)}):`, ...list(lootPool(), ch * ECON.loot.valueShare),
      `  gear (${pct(ch * (1 - ECON.loot.valueShare))}):`, ...list(Object.keys(ITEMS).filter(k => !ITEMS[k].corp && !ITEMS[k].fish && !ITEMS[k].value && gearAllowed(k)), ch * (1 - ECON.loot.valueShare))];
  };
  const out = [`NODE ${n.id}  ${(n.type || '').toUpperCase()}${n.corp ? '  ' + corpDef(n.corp).name : ''}  (sector ${(n.sector || 0) + 1})`, ''];
  if (n.type === 'shop') {
    const left = run.shops && run.shops[n.id];
    for (let k = 0; k <= marketRerolls(); k++) {
      out.push(k ? `reroll ${k}:` : 'opens with:');
      for (const o of (left && k === left.rolls ? left.offers.filter(o => o.kind !== 'repair') : shopRoll(n, k))) out.push(`  ${name(o)}${o.sold ? '  SOLD' : ''}${o.free ? '  FREE' : ''}`);
    }
    out.push('', `(${marketRerolls()} reroll${marketRerolls() > 1 ? 's' : ''} here; RESTOCK on THE BOARD adds more)`);
  } else if (n.type === 'cache') {
    const quest = questMarket(n), extra = has('cachekey') ? tv('cachekey', ECON.modx.cachekey) : quest ? 1 : 0;
    out.push(`loot: ${1 + extra} roll${extra ? 's' : ''}${run.caches && run.caches[n.id] ? ' (already looted)' : ''}`);
    { const lr = rngFor(run.seed, 'cacheloot', n.id), [lo, hi] = ECON.loot.sector;   // (panels.js openCache: the same rolls)
      out.push(lr() < ECON.loot.cache ? '  and a pile of loot: ' + lootPick(lr, lo + Math.floor(lr() * (hi - lo + 1)), 0).join(', ') : '  no loot pile in this one'); }
    out.push('then one pick of:');
    if (quest) for (const o of questCacheOptions(rngFor(run.seed, 'cache', n.id))) out.push('  ' + name(o));
    else out.push(`  2 mods from the general / minor ones you've found; an exotic instead of one ${pct(has('cachekey') ? tv('cachekey', EXOTIC.cacheKeyChance) : EXOTIC.cacheChance)} of the time`);
    out.push('', 'a loot roll:', ...drops());
  } else if (n.type === 'corp' || n.type === 'final') {
    if (n.corp && corpDef(n.corp).reward) out.push('its reward: its own (a corp of its own: see its code)');
    else { out.push('boss reward, pick one:'); for (const o of rewardOptions(n)) out.push('  ' + name(o)); }
    { const sec = n.type === 'final', r = rngFor(run.seed, 'bossloot', n.id), [lo, hi] = sec ? ECON.loot.sector : ECON.loot.boss;   // (loot.js bossLoot: the same rolls)
      out.push(`the boss drops loot: ${run.bossLoot && run.bossLoot[n.id] ? '(already dropped)' : lootPick(r, lo + Math.floor(r() * (hi - lo + 1)), sec ? 1 : 0).join(', ')}`); }
    out.push('', 'its layers (off the seed), what a $ node pays you with what you have now:', ...lootLayers(n));
    if (n.corp === 'omni') out.push('  (OMNI copies a corp you beat: its layers can come out different)');
    out.push('  (a corp that changes its layer sizes as you play can differ later on)', '', 'a loot roll, in general:', ...drops());
  } else out.push('nothing to loot here.');
  return out.join('\n');
}

// ---------------- Editor bridge ----------------
// tools/neon_editor.html opens the game as index.html?editor=1 in a frame and talks to it with
// messages: 'palettes' (new palette data, live), 'show' (which palette to paint everything in, and
// BLACKOUT's darkness), 'scene' (set up a screen to look at). None of this runs in normal play.
if (EDITOR) {
  save.muted = false; save.musicOn = true; save.effects = 'full'; save.corpColors = true;   // music and sfx on (Greg, 2026-11-07)
  st.editorHold = false;   // the layer clocks run (TESTING: stop clocks holds them)
  const post = m => { try { parent.postMessage(Object.assign({ from: 'neon-game' }, m), '*'); } catch (e) { /* no editor */ } };
  // New palette data from the editor: resolve it the same way palettes.js is resolved at boot.
  const loadPaletteData = data => {
    for (const k of Object.keys(PALETTES)) delete PALETTES[k];
    for (const [key, p] of Object.entries(data.palettes || {})) PALETTES[key] = Object.assign({}, p);
    if (data.chips) { Object.assign(CHIPS, data.chips); setChipKeys(); }
    if (data.styles) PLAYER_STYLES.splice(0, PLAYER_STYLES.length, ...data.styles);
    refreshPalette();
  };
  // Wait for wipes, intros and animations to finish (skipping intros). Shared with THE SHELL (engine/shell.js).
  const settle = shellSettle;
  // The corpintro scene holds a corp's intro screen up; any next scene lets it go first.
  const INTRO_HOLD = CONFIG.introHold;
  const letGo = async () => { if (CONFIG.introHold !== INTRO_HOLD) { CONFIG.introHold = INTRO_HOLD; if (st.intro) st.intro.skip = true; await settle(); } };
  let logoWas = null;   // the profile scene's borrowed logo
  const endRun = () => {
    if (logoWas != null) { profile().logo = logoWas; logoWas = null; persist(); }
    if (st.run) { st.run.ended = true; clearRun(); }
    st.pause = false; st.dev = false; showTitle();
  };
  // A practice run on the map, with a mod of every rarity and a few items in the tray.
  const mapRun = async () => {
    endRun();
    startRun('PALETTES', true);
    await settle();
    if (st.mode === 'play' && st.lv) { await pick(st.lv.safe); await settle(); }   // the public net
    if (st.mode !== 'map') { toMap(); await settle(); }
    st.god = true;
    for (const r of Object.keys(RARITY).filter(r => !RARITY[r].hidden)) { const k = Object.keys(MODS).find(m => MODS[m].rarity === r && MODS[m].kind !== 'exotic' && !st.run.mods.includes(m)); if (k) addMod(k); }
    for (const k of Object.keys(ITEMS).slice(0, 3)) addItem(k);
  };
  const enterCorp = async (corp, boss) => {
    await mapRun();
    const run = st.run, id = availableNodes().find(x => run.map[x].type === 'corp');
    Object.assign(run.map[id], { corp: CORPS[corp] ? corp : 'basic', tier: 1 });
    delete run.map[id].mod;
    if (boss) { run.practice = true; run.at = id; run.visited.push(id); startCorp(run.map[id], 99); }
    else enterNode(run.map[id], true);
    await settle();
  };
  const SCENES = {
    title: async () => { endRun(); },
    help: async () => { endRun(); openHelp(); },
    codex: async () => { endRun(); openCodex(); },
    settings: async () => { endRun(); openSettings(); },
    board: async () => { endRun(); openBoard(); },   // THE BOARD (YOU / REP / FEATS + stats / CREW)
    deck: async () => { endRun(); openDeck({ dev: true }); },   // THE DECK's dev screen: every chip, its own REP, nothing saved (engine/deck.js)
    // the profile; opts.logo shows it wearing that logo (put back at the next scene)
    profile: async o => { endRun(); if (o.logo && LOGO_BY_ID[o.logo]) { const p = profile(); if (logoWas == null) logoWas = p.logo; p.logo = o.logo; } openProfile(); },
    map: mapRun,
    intro: async () => { endRun(); save.bootSeen = false; startIntro(); },   // the first-boot intro (the world map shows ~3-5s in)
    // a corp's intro screen (its art), held up until the next scene
    corpintro: async o => {
      await mapRun();
      const run = st.run, id = availableNodes().find(x => run.map[x].type === 'corp');
      Object.assign(run.map[id], { corp: CORPS[o.corp] ? o.corp : 'basic', tier: 1 });
      delete run.map[id].mod;
      CONFIG.introHold = 1e9;
      enterNode(run.map[id], true);
      for (let i = 0; i < 100 && !st.intro; i++) await wait(40);
    },
    layer: o => enterCorp(o.corp, false),
    boss: o => enterCorp(o.corp, true),
    // a layer after a miss (red node), with one ICE switched off (locked) and the cursor on a node
    hit: async o => {
      await enterCorp(o.corp, false);
      const lv = st.lv;
      const ice = lv.tiles.map((t, i) => i).filter(i => !lv.tiles[i].safe && !lv.tiles[i].loaded && lv.tiles[i].state === 'closed');
      if (ice.length) { await pick(ice[0]); await settle(); }
      const left = lv.tiles.filter(t => !t.safe && !t.loaded && t.state === 'closed');
      if (left.length > 1) lockTile(left[0], C.mid, 'sniffer');
      st.hover = lv.tiles.findIndex(t => t.state === 'closed');
    },
    shop: async () => {
      await mapRun();
      const id = Object.keys(st.run.map).find(k => st.run.map[k].type === 'shop');
      st.run.credits = 48;   // a mix: the items and repair are affordable, most mods aren't (to see both looks)
      openShop(id ? st.run.map[id] : { id: 'editor' });
      await settle();
    },
    // the end of a sector: its boss (OMNI in sector 1), the sector clear screen, the uplink
    sectorboss: async () => {
      await mapRun();
      const run = st.run, node = Object.values(run.map).find(n => n.type === 'final' && (n.sector || 0) === 0);
      run.practice = true; run.at = node.id; run.visited.push(node.id);
      startCorp(node, 99);   // straight to its boss layer
      await settle();
    },
    sectorclear: async (o = {}) => {
      await mapRun();
      const run = st.run;
      Object.assign(run, { credits: 600, sectorsCleared: 1, corps: 4, depth: 20, pending: { kind: 'sector', skipped: false } });
      showSectorClear(false, false, o.root || null);   // o.root: a ROOT picture (the ART tab's "show in game")
      await settle();
    },
    uplink: async () => {
      await mapRun();
      const run = st.run;
      Object.assign(run, { credits: 600, sectorsCleared: 1, corps: 4, depth: 20, pending: { kind: 'sector', skipped: false } });
      openUplink();
      await settle();
    },
  };
  // New art from the editor's ART tab (live; the files change only when the editor saves them).
  // a = { glyphs: [{ name, lore, art }], special: { k: { art } }, logos: [{ id, ..., art }], map, faces: { id: { name, art } } }, any of them.
  // Everything made from the art at load is changed in place, so the game's lists keep working.
  // (A new glyph shows on nodes right away; the codex lists it after a reload.)
  const same = (to, from) => { to.length = 0; to.push(...from); };
  const trimLead = rows => { const lead = Math.min(...rows.filter(l => l.trim()).map(l => l.length - l.trimStart().length)); return rows.map(l => l.slice(isFinite(lead) ? lead : 0).trimEnd()); };
  const loadArt = a => {
    if (!a) return;
    if (a.glyphs) { same(ART_GLYPHS, a.glyphs); same(MOTIFS, a.glyphs.map(g => normMotif(g.art))); same(GLYPH_LORE, a.glyphs.map(g => [g.name, g.lore])); }
    if (a.special) for (const [k, g] of [['jack', JACK_GLYPH], ['loot', LOOT_GLYPH], ['bone', BONE_GLYPH], ['mask', MASK_GLYPH]]) if (a.special[k]) same(g, normMotif(a.special[k].art));
    if (a.logos) {
      same(ART_LOGOS, a.logos);
      for (const k of Object.keys(LOGO_BY_ID)) delete LOGO_BY_ID[k];
      for (const l of a.logos) LOGO_BY_ID[l.id] = l;
      same(PLAYER_LOGOS, a.logos.filter(l => l.kind === 'player'));
      for (const l of a.logos) if (l.kind === 'corp' && l.corp) CORP_ART[l.corp] = trimLead(l.art);
    }
    if (a.map) same(INTRO_MAP, a.map);
    if (a.faces && typeof ART_FACES !== 'undefined') Object.assign(ART_FACES, a.faces);   // hacker faces (POPS's popups)
    if (a.root) { for (const k of Object.keys(ART_ROOT)) if (!a.root[k]) delete ART_ROOT[k]; Object.assign(ART_ROOT, a.root); }   // the SECTOR CLEARED pictures
  };
  let queue = Promise.resolve();
  window.addEventListener('message', e => {
    const m = e.data;
    if (!m || m.to !== 'neon-game') return;
    if (m.type === 'palettes') loadPaletteData(m.data);
    if (m.type === 'art') loadArt(m.art);
    if (m.type === 'show') { st.editorPal = m.key; st.editorDark = m.dark || 0; refreshPalette(); post({ type: 'shown', key: m.key, bg: C.bg, accent: C.accent }); }
    if (m.type === 'scene' && SCENES[m.name]) {
      queue = queue.then(letGo).then(() => SCENES[m.name](m.opts || {}))
        .then(() => post({ type: 'scene', name: m.name, ok: true, info: { mode: st.mode, corp: st.corp && st.corp.def.name, boss: !!(st.lv && st.lv.boss), bg: C.bg, accent: C.accent } }))
        .catch(err => post({ type: 'scene', name: m.name, ok: false, error: String((err && err.message) || err) }));
    }
  });
  // ---- The music tab (tools/neon_editor.html). The music plays here, in the game, so you hear what the game plays.
  // 'music-data' { songs: { key: track }, assign: { place: key or '' } }: the tab's changed tracks and assignments
  //   (live only; the files don't change). Tracks it no longer sends go back to the game's own.
  // 'music-ctl' { playing, key (a track, or null: what this screen plays), level (null: the game's), urgency, low, sfx }
  // 'music-test' { kind: 'win' | 'death' }: an end jingle over the track, then it starts again.
  // The game sends back 'beat' { key, lit, bs, beat, level }: what's playing and where it is in the bar.
  const ownSongs = {}, ownFor = Object.assign({}, MUSIC_FOR);
  const swapSong = (k, t) => { const s = SONGS[k]; if (!s) { SONGS[k] = t; return; } for (const f of Object.keys(s)) delete s[f]; Object.assign(s, t); };
  const musicData = m => {
    const songs = m.songs || {};
    for (const k of Object.keys(ownSongs)) if (!songs[k]) { if (ownSongs[k]) swapSong(k, ownSongs[k]); else delete SONGS[k]; delete ownSongs[k]; }
    for (const [k, t] of Object.entries(songs)) { if (!(k in ownSongs)) ownSongs[k] = SONGS[k] ? JSON.parse(JSON.stringify(SONGS[k])) : null; swapSong(k, JSON.parse(JSON.stringify(t))); }
    for (const k of Object.keys(MUSIC_FOR)) if (!(k in ownFor)) delete MUSIC_FOR[k];
    Object.assign(MUSIC_FOR, ownFor);
    for (const [pl, k] of Object.entries(m.assign || {})) { if (!k) delete MUSIC_FOR[pl]; else if (SONGS[k]) MUSIC_FOR[pl] = k; }
  };
  let beatT = 0, lastBeatMsg = '';
  let lastRestart = 0, tabPlaying = false, gameMusicOn = save.musicOn, lastSfx = null;   // the game's own music setting, kept while the tab plays
  const musicCtl = m => {
    st.editorMusic = m;
    if (m.restart && m.restart !== lastRestart) { lastRestart = m.restart; setTimeout(() => Music.restart(), 0); }   // the track from the top
    // The tab takes the music over only while it plays a track; stopped, the game plays its own (its settings decide).
    if (m.playing && !tabPlaying) gameMusicOn = save.musicOn;
    if (m.playing) save.musicOn = true; else if (tabPlaying) save.musicOn = gameMusicOn;
    tabPlaying = !!m.playing;
    save.musicVol = m.volume != null ? m.volume : 0.8; if (m.sfx !== lastSfx) { lastSfx = m.sfx; save.muted = !m.sfx; } save.sfxVol = 0.8;   // (sfx: only when the tab's switch changes; the TESTING tab has one too)
    Sound.init(); Sound.levels();
    clearInterval(beatT);
    if (m.playing) beatT = setInterval(() => {
      const b = Music.beat(), key = Music.current(), sg = SONGS[key];
      let lit = -1;
      if (b && sg) { const into = (performance.now() - b.perf) / b.ms, bs = barSteps(sg), bt = beatSteps(sg); if (into >= 0 && into < 1.5) lit = ((b.n % (bs / bt)) * bt + Math.floor(into * bt)) % bs; }
      const ms = musicState(), msg = { type: 'beat', key: ms.song, lit, bs: sg ? barSteps(sg) : 16, beat: sg ? beatSteps(sg) : 4, level: ms.level, audio: !!b };
      const sig = JSON.stringify(msg);
      if (sig !== lastBeatMsg) { lastBeatMsg = sig; post(msg); }
    }, 40);
  };
  window.addEventListener('message', e => {
    const m = e.data;
    if (!m || m.to !== 'neon-game') return;
    if (m.type === 'hush') { if (m.on) Sound.hush(); else Sound.init(); }   // all the game's sound off / back on (the MUSIC tab's piano roll plays its own)
    if (m.type === 'music-data') musicData(m);
    if (m.type === 'music-ctl') musicCtl(m);
    if (m.type === 'music-test' && st.editorMusic && st.editorMusic.playing) {
      Sound.init(); (m.kind === 'win' ? Sound.bossWin : Sound.death)();
      setTimeout(() => Music.restart(), m.kind === 'win' ? 3600 : 3800);
    }
  });
  // Mods (the editor's items & mods tab): it sees what the run holds, at what step, and can
  // add a mod at a step, move it to another step, or take it away. The run turns practice.
  const modsNow = () => {
    const run = st.run && !st.run.ended ? st.run : null;
    return { type: 'mods', run: !!run, mods: run ? run.mods.map(k => [k, modTier(k)]) : [], slots: run ? modSlots() : 0 };
  };
  let lastMods = '';
  const sendMods = force => { const m = modsNow(), s = JSON.stringify(m); if (force || s !== lastMods) { lastMods = s; post(m); } };
  setInterval(sendMods, 300);
  window.addEventListener('message', e => {
    const m = e.data;
    if (!m || m.to !== 'neon-game') return;
    if (m.type === 'mods-get') sendMods(true);
    if (m.type !== 'mod-set' || !(MODS[m.key] || ITEMS[m.key])) return;
    const run = st.run;
    if (!run || run.ended) return post({ type: 'mod-set', ok: false, error: 'no run: start one (the map scene)' });
    run.practice = true;
    if (ITEMS[m.key]) {   // gear: one more at that step (gear keys never match mod keys); a phish catch becomes the PHISH of
      // its rarity, like keeping one at a PIER (fishKeepKey, engine/fishing.js); loot goes in the LOOT bag
      const key = ITEMS[m.key].fish ? fishKeepKey({ kind: 'fish', key: m.key, rarity: ITEMS[m.key].rarity }) : m.key;
      if (!addItem(key, clamp(m.tier || 0, 0, tierCount(ITEMS[key]) - 1))) return post({ type: 'mod-set', ok: false, error: 'no room in the gear slots' });
      Sound.buy();
      return sendMods(true);
    }
    const top = tierCount(MODS[m.key]) - 1;
    if (m.tier == null || m.tier < 0) removeMod(m.key);
    else if (!run.mods.includes(m.key)) addMod(m.key, Math.min(m.tier, top));
    else {   // another step of a mod it holds (down too)
      const was = run.modTier[m.key] || 0, to = clamp(m.tier, 0, top);
      run.modTier[m.key] = to;
      if (m.key === 'buffer') { run.maxInt += to - was; run.integrity = clamp(run.integrity + to - was, 1, run.maxInt); }
    }
    Sound.buy();
    sendMods(true);
    post({ type: 'mod-set', ok: true, key: m.key });
  });
  // The TRAINING tab: its lines live in the game as you type, a jump to any line (engine/tutorial.js
  // plays forward to it), and which line is up now.
  let lastTut = '';
  setInterval(() => {
    const T = st.tut, s = T ? (T.pop ? T.pop.id : '') + '|' + (T.at || '') + '|' + (T.auto || '') : 'off';
    if (s !== lastTut) { lastTut = s; post({ type: 'tut-at', on: !!T, id: T && T.pop ? T.pop.id : null, last: T ? T.at || null : null, auto: T ? T.auto || null : null }); }
  }, 200);
  window.addEventListener('message', e => {
    const m = e.data;
    if (!m || m.to !== 'neon-game') return;
    if (m.type === 'tut-copy' && Array.isArray(m.copy)) {
      TUT_COPY.length = 0; TUT_COPY.push(...m.copy);
      const p = st.tut && st.tut.pop;
      if (p) { const c = tutLine(p.id); p.text = tutFill(c.text); if (!p.ok) p.act = tutFill(c.act); else p.timer = c.timer || 0; }
    }
    if (m.type === 'tut-jump' && m.id) tutJump(m.id);
    // the ECONOMY tab: its numbers, live (changed in place, so everything holding ECON / TIER_PRICE sees them)
    if (m.type === 'econ' && m.econ) {
      const put = (to, from) => { for (const [k, v] of Object.entries(from)) {
        if (Array.isArray(v)) { to[k].length = 0; to[k].push(...v); } else if (v && typeof v === 'object') put(to[k], v); else to[k] = v; } };
      put(ECON, m.econ);
    }
    // the FX tab: the effects' settings, live (changed in place: the effects read FX_LOOKS every frame)
    if (m.type === 'fx' && m.looks) for (const [k, v] of Object.entries(m.looks)) if (FX_LOOKS[k]) Object.assign(FX_LOOKS[k], v);
  });
  // The FX tab's "show": a cutscene frame that plays over and over (a beat after it's all in, it starts again).
  setInterval(() => {
    const sc = st.qScene;
    if (!sc || !sc.fxLoop) return;
    const now = performance.now();
    if (now - sc.t0 > frameMs(sceneFrames(sc)[sc.i]) + 2500) { sc.t0 = now; sc.fired = new Set(); sc.cam = null; }
  }, 100);
  function fxShowOff() {   // whatever the last "show" put up goes away
    clearTimeout(fxShowOff.t);
    if (DECK) DECK.endTry = null;   // (fxdeck's trail end)
    if (st.qScene && st.qScene.fxLoop) st.qScene = null;
    if (st.hkDeath && st.hideAll) { st.hkDeath = null; st.hideAll = false; }
    st.hkCard = null;
    if (st.g0d && st.g0d.key === 'glitch') st.g0d = null;
  }
  // ---- The TESTING tab (meat testing): cheats on the running game, and jumps to a sector with any event.
  // 'test' { act, ... }; the game sends 'test-state' (what the run looks like now) whenever it changes.
  // These are THE SHELL's (engine/shell.js), so the two can't drift; they end a run with this file's endRun.
  const freshRun = () => shellFreshRun(endRun);
  const onMap = () => shellOnMap(endRun);
  const toSector = (to, ev) => shellToSector(to, ev, endRun);   // to: 1-based
  const TEST = {
    god: () => { st.god = !st.god; },
    // THE SHELL's commands, from the editor's buttons (UNLOCK CODEX, RESET LEGACY, G0D.exe's settings...): one way to do
    // each thing (engine/shell.js SHELL_CMDS). What a command says comes back to the editor's output box (test-out).
    sh: async m => {
      const c = SHELL_CMDS.find(x => x.name === m.cmd);
      if (!c) throw new Error('no shell command ' + m.cmd);
      st.dev = false;
      const out = await c.run((m.args || []).map(String));
      post({ type: 'test-out', cmd: m.cmd, text: out == null ? '' : String(out) });
    },
    debug: () => { st.debug = !st.debug; },
    free: () => { st.freeTravel = !st.freeTravel; st.mapSel = null; },
    stopclocks: () => { st.editorHold = !st.editorHold; },   // the layer clocks hold still (on: for looking at a scene) or run
    // the game's own music setting (while the music tab plays a track, it comes back when the tab stops) and sound effects
    music: () => { if (tabPlaying) gameMusicOn = !gameMusicOn; else save.musicOn = !save.musicOn; Sound.init(); Sound.levels(); },
    sfx: () => { save.muted = !save.muted; Sound.init(); Sound.levels(); if (!save.muted) Sound.ui(); },
    ad: m => { if (!ADS[m.key]) return; if (st.ad) closeAd(); st.dev = false; showAd(m.key); },   // the ADS tab: put that ad up now
    // the SNEAKERNET floors tab's PLAY IT: that seed in SNEAKERNET (its building forced, when one's picked)
    snk: m => { st.dev = false; if (st.snk && typeof SNK !== 'undefined' && SNK.on) SNK.stop(); snkOpen(m.seed); if (m.bld && m.bld !== 'auto' && window.__demo) __demo.setBuilding(m.bld, true); },
    credits: m => { st.run.credits = Math.round(+m.n || 0); },
    int: m => { const n = Math.max(1, Math.round(+m.n || 1)); st.run.maxInt = Math.max(st.run.maxInt, n); st.run.integrity = n; },
    heal: () => { st.run.integrity = st.run.maxInt; },
    // your deck (engine/deck.js DECK_TEST; THE SHELL's deck.* commands do the same)
    deckopen: () => { st.dev = false; openDeck(); },
    deckall: () => setMsg('> ' + DECK_TEST.all(), C.accent), deckreset: () => setMsg('> ' + DECK_TEST.reset(), C.accent), deckremove: () => setMsg('> ' + DECK_TEST.remove(), C.accent),
    deckmk: m => setMsg('> ' + DECK_TEST.mk(m.n), C.accent), deckintro: () => DECK_TEST.intro(), deckdrops: () => DECK_TEST.drops(),
    deckbelt: m => { setMsg('> ' + DECK_TEST.belt(m.key), C.accent); Sound.buy(); }, deckadd: m => setMsg('> ' + DECK_TEST.add(m.key), C.accent),
    deckrun: () => setMsg('> ' + DECK_TEST.run(), C.accent), deckupshow: () => DECK_TEST.upshow(),
    rep: m => { save.rep = Math.max(0, Math.round(+m.n || 0)); persist(); },   // REP (the editor's save; no run needed)
    // quests (engine/quests.js): open the DISC quest (a sector cleared + POPS on the crew), give it, set the step, the scene, the call
    qopen: () => { save.stats = save.stats || {}; save.stats.sectors = Math.max(1, save.stats.sectors || 0); save.legacy = save.legacy || {}; save.legacy.crew_pops = Math.max(1, save.legacy.crew_pops || 0); persist(); },
    qdisc: () => { if (st.run && !holdingDisc()) addItem('disc', 0); },
    qstep: m => {
      save.quests = save.quests || {}; save.legacy = save.legacy || {};
      if (m.step === 'none') delete save.quests.pops; else Object.assign(questOf('pops'), { step: m.step, seen: true, news: true });
      if (['raid', 'g0d', 'done'].includes(m.step)) save.legacy.crew_b0y = 1; else delete save.legacy.crew_b0y;   // (b0y on the crew from step 6, OMNI RAID: d0g is w00f then)
      persist();
    },
    qscene: m => playScene(m && m.key && QUEST_SCENES[m.key] ? m.key : 'disc'),
    // the FX tab's "show" (tools/data/fx_file.js LOOKS[].show): a scene frame on a loop, a hacker's card or death screen
    fxoff: () => { fxShowOff(); st.cardTry = null; },
    fxyou: m => { fxShowOff(); st.cardTry = PLAYER_STYLES.findIndex(s => s.fx === m.key); openBoard('you'); },   // a card color's effect: your card, in the color that has it (not saved: st.cardTry)
    fxscene: m => {
      if (!QUEST_SCENES[m.key] || !QUEST_SCENES[m.key][m.frame]) throw new Error('no such scene frame');
      fxShowOff(); playScene(m.key);
      Object.assign(st.qScene, { i: m.frame, t0: performance.now(), fxLoop: true });
    },
    // SNEAKERNET's effects (the FX tab's show, tools/data/fx_file.js SNK_*): a run with ECHO or LOADING on, a boom
    // by you, or the training (its boxes breathe). Leave it from the game's menu.
    fxsnk: m => {
      fxShowOff();
      if (m.key === 'training') { snkOpen('TRAINING'); return; }
      if (!st.snk) snkOpen();
      const D = window.__demo; if (!D || !D.S) throw new Error('SNEAKERNET did not start');
      if (D.screen === 'loadout') D.pickLoadout();   // (a new run opens on THE LOADOUT: past it, onto the floor)
      if (m.key === 'echo') D.givePassives(['NPM']);
      else if (m.key === 'loading') { D.givePassives(['NPW']); D.replayLoad(); }
      else if (m.key === 'boom') D.boom(D.S.x + 3, D.S.y);
    },
    // THE DECK's slot burst (the FX tab's TRAILS and trail ends: tools/data/fx_file.js DECK_SLOT): the deck (the dev one if
    // none is up), a chip going into its CRASH socket again and again; m.end tries that trail end (DECK.endTry), else
    // data/fx.js trails.end. It stops when another show starts (fxShowOff) or the deck goes.
    fxdeck: m => {
      fxShowOff();
      const up = () => DECK && st.panelTitle === 'THE DECK';
      if (!up()) { endRun(); openDeck({ dev: true }); }
      DECK.endTry = m.end || null;
      const sid = DECK.slots.CRS ? 'CRS' : Object.keys(DECK.slots).find(k => deckSock(k));
      const go = () => { if (!up()) return; DECK.scroll = 0; deckFx('in', sid, DECK.slots[sid]); fxShowOff.t = setTimeout(go, 2600); };
      go();
    },
    // The chimeras' effects (the FX tab's SPLICE, MIXNAME, ICONMIX: tools/data/fx_file.js CHIMERAS): the dev screen of
    // random ones (engine/dev.js openChimeraFx). Edits to the looks show live.
    fxchimera: () => { fxShowOff(); endRun(); openChimeraFx(); },
    // HELLO WORLD's cult fight (the FX tab's LIGHT-UP, WAVE, RING AND ZIP...: tools/data/fx_file.js CULT0-2): the dev's
    // fight at that stage, story off (till the game reloads). Edits to the looks show live. Leave it from its NeoN+1.
    fxcult: m => { fxShowOff(); endRun(); CULT.story = false; cfOpen(clamp(+m.stage || 0, 0, 2), { dev: true }); },
    // the mold slider (the G0D tab): how much mold the transitions and the mold glitch carry; null = off
    moldlvl: m => { st.moldDev = m.m == null ? null : clamp(+m.m, 0, 1); },
    // the eyes slider (the G0D tab): how much of G0D the transitions carry (data/fx.js eyewipe); null = off
    eyeslvl: m => { st.eyesDev = m.m == null ? null : clamp(+m.m, 0, 1); },
    // A transition with G0D's eyes / the mold (the same screen comes back). From the G0D tab (m.m: its slider) the
    // level sticks, like the slider; from the FX tab's show (no m.m) it's for that one transition, and the slider stays
    // as it was (it used to stick at 1 / 0.7, so every transition after had it).
    eyewipe: async m => {
      const was = st.eyesDev;
      st.eyesDev = m.m != null ? clamp(+m.m, 0, 1) : was != null ? was : 1;
      fxShowOff(); await wipeOut(0); wipeIn();
      if (m.m == null) st.eyesDev = was;
    },
    fxtitle: () => { fxShowOff(); endRun(); },   // the FX tab's G0D'S EYES: the title (they live there for now)
    moldwipe: async m => {
      const was = st.moldDev;
      st.moldDev = m.m != null ? clamp(+m.m, 0, 1) : was != null ? was : 0.7;
      fxShowOff(); await wipeOut(0); wipeIn();
      if (m.m == null) st.moldDev = was;
    },
    fxcodex: () => {   // the codex, with the first found mod set to decode again (only the animation: nothing else changes)
      fxShowOff(); openCodex();
      const k = codexMods().find(x => save.seen[x]);
      if (k) delete save.codexRead[k];
    },
    fxcard: m => { if (!HACKERS[m.key]) return; fxShowOff(); st.hkCard = { id: m.key, side: HACKERS[m.key].side, t0: performance.now() - 500 }; },
    fxdeath: m => {
      if (!HACKERS[m.key]) return;
      fxShowOff();
      st.hideAll = true; st.hkDeath = { id: m.key, side: HACKERS[m.key].side, text: hkLine({ id: m.key }, 'kill'), t0: performance.now() };
      fxShowOff.t = setTimeout(fxShowOff, 8000);   // (the screen comes back)
    },
    qcard: () => questCard('pops'),
    qtag: () => { if (st.run && !hasLoot('dogtag')) addItem('dogtag', 0); },
    qwins: m => { questOf('pops').d0g = clamp(Math.round(+m.n || 0), 0, 10); persist(); },
    had3s: async () => { endRun(); st.seed = 'HAD3S'; startRun('HAD3S', false); await settle(); },
    myconet: () => shellHad3sBoss(0, endRun),
    cerberus: () => shellHad3sBoss(1, endRun),
    rivalgear: () => { if (st.run) for (const k of ['leash', 'bone', 'muzzle', 'honey']) st.run.items.push({ key: k, tier: 0, n: 1 }); },
    b0yomni: () => shellB0yOmni(endRun),
    // the H3AV3N seed, as if you typed it: a QUEST run from the start (engine/heaven.js)
    // The loot viewer (the user, 2026-10-31): what the node picked on the map (or the one you're on) could give. Read
    // straight off the seed, nothing taken: a market's offers and every reroll, a cache's loot and picks, a corp's boss
    // reward, and the loot-drop odds for $ nodes.
    lootview: () => post({ type: 'loot-view', text: lootReport() }),
    // HELLO WORLD's places (the screen picker's "quests: HELLO WORLD", the testing tab's row; the dev menu's [limbo]
    // [th3 w4ll] [cult fight] do the same). Its seeds are only quest seeds with ?dev=1 (engine/seeds.js questSeed, and
    // engine/map.js reads it for every sector), so the editor turns dev access on, as THE SHELL's dev.start does.
    hello: async m => {
      if (st.cf) cfStop();
      st.kiln = null;   // (ending a run doesn't clear THE KILN's screen state; only leaving it does: engine/wall.js kilnLeave)
      st.devAccess = true; endRun();
      if (m.where === 'cult') { cfOpen(clamp(+m.stage || 0, 0, 2), { dev: true }); await settle(); return; }   // (no run under it: Esc leaves)
      startRun(m.where === 'limbo' ? 'LIMBO' : 'TH3W4LL', true); await settle();
      if (st.mode === 'play' && st.lv) { await pick(st.lv.safe); await settle(); }   // (past the public net)
      if (st.mode !== 'map') { toMap(); await settle(); }
      if (m.where !== 'kiln') return;
      if (DIVINE_LETTERS.every(k => !divineHave(k))) { for (const k of DIVINE_LETTERS) divineSave()[k] = 9; persist(); }   // (none: 27 letters, enough to fill it)
      await swapTo(() => openKiln(st.run.map[WALL.kiln])); await settle();
    },
    h3av3n: async () => { g0dfStop(); st.g0d = null; st.g0dBar = null; endRun(); st.seed = 'H3AV3N'; st.practice = !save.beatG0D; startRun('H3AV3N', st.practice); await settle(); },
    qcall: () => queueCall('pops', QUEST_LINES.found),
    event: m => toSector(2, m.key),
    sector: m => toSector(clamp(Math.round(+m.n || 2), 1, 9), null),
    boss: async () => { await onMap(); const n = Object.values(st.run.map).find(x => x.type === 'final' && x.sector === st.run.sector) || st.run.map[bossIdOf(st.run.sector)]; await enterNode(n, true); await settle(); },   // (HEAD FIRST: the boss is the first node)
    clear: async () => { await onMap(); const run = st.run, b = bossIdOf(run.sector); run.at = b; if (!run.visited.includes(b)) run.visited.push(b); await sectorClear(false); await settle(); },
    bench: () => shellBench(endRun),   // a SAFEHOUSE with the WORKBENCH
    letters: () => { shellLetters(); },
    pier: async () => { await onMap(); st.run.credits = Math.max(st.run.credits, 100); await swapTo(() => openPier({ id: 'test-pier', sector: st.run.sector, type: 'pier' })); await settle(); },   // fishing (engine/fishing.js)
    uplink: async () => { await TEST.clear(); await swapTo(openUplink); await settle(); },
    anomaly: async m => {   // on the corps you can go to next
      await onMap();
      const run = st.run;
      for (const id of availableNodes()) { const n = run.map[id]; if (n.type === 'corp' || n.type === 'final') { if (m.key) n.mod = m.key; else delete n.mod; } }
      if (m.key === 'thief') addFence(run.map, run.seed, run.sector);
    },
    // feats (engine/feats.js): grant / take back one, show its FEAT box (when things are calm), wipe progression
    // hackers (engine/hackers.js): bring one into the layer you're in (a rival, or crew as if you'd called them)
    hacker: m => { if (!HACKERS[m.key] || !st.corp || !st.corp.hasBoss || !st.lv) throw new Error('get into a corp layer first'); hkSpawn(m.key, HACKERS[m.key].side === 'bad' ? 'rival' : 'call'); },
    feat: m => { if (!FEAT_BY_ID[m.key]) return; if (m.on) grantFeat(m.key); else ungrantFeat(m.key); },
    // the G0D tab (engine/g0d.js): go to the screen a look belongs on, then draw it there ('' = off)
    g0d: async m => {
      if (!m.key) { st.g0d = null; return; }
      const where = g0dWhere(m.key);
      if (!where) throw new Error('no such G0D look');
      st.g0d = null;
      const live = st.run && !st.run.ended;
      if (where === 'layer' && !(live && st.mode === 'play' && st.lv)) await enterCorp('basic', false);
      if (where === 'map' && !(live && st.mode === 'map')) await onMap();
      if (where === 'win' && !(st.mode === 'over' && st.result && (st.result.win || st.result.sector))) await SCENES.sectorclear();
      if (where === 'death' && !(st.mode === 'over' && st.result && !st.result.win && !st.result.sector)) {
        await enterCorp('basic', false); await window.endRun(false); await settle();
      }
      st.g0d = { key: m.key, t0: performance.now(), still: !!m.still };
    },
    // THE HEALTH BAR: its own overlay, over the look (or a corp layer if nothing with a header is up); '' = off
    g0dhp: async m => {
      st.g0dBar = null;
      if (!m.key) return;
      if (!(st.run && !st.run.ended && (st.mode === 'play' || st.mode === 'map'))) { st.g0d = null; await enterCorp('basic', false); }
      st.g0dBar = m.key; st.g0dBarT0 = performance.now();
    },
    // the g0d tab's stage buttons ('' = stop): the real H3AV3N, straight to that stage (the prototype's own stages are
    // gone; engine/g0dfight.js). g0dfset: its numbers and b0y
    g0df: async m => {
      if (!m.stage) { g0dfStop(); return; }
      return TEST.heaven({ where: m.stage });
    },
    // H3AV3N in the real game (engine/heaven.js): its sector map, or straight into the maze
    heaven: m => shellHeaven(m.where, endRun),
    // TESTING: kits. They only add: a mod you have only ever goes up, a mod with no free slot is skipped, gear that
    // doesn't fit on the belt is skipped, nothing of yours is replaced. The message line says what you got (shellKit, engine/shell.js).
    kit: m => { const s = shellKit(m.key); setMsg(('> ' + s).slice(0, 120), /nothing new/.test(s) ? C.mid : C.accent); Sound.buy(); },
    g0dfset: m => { for (const [k, v] of Object.entries(m.set || {})) if (k in G0DF && typeof G0DF[k] === typeof v) G0DF[k] = v; },
    g0dstill: m => { if (st.g0d) { st.g0d.still = !!m.on; st.g0d.t0 = performance.now(); } },
    featbox: m => { if (FEAT_BY_ID[m.key]) FEAT_QUEUE.push({ feat: m.key }); },
    wipe: () => { const w = wipeProgress(); FEAT_QUEUE.push({ head: 'THE BOARD', lines: ['progression wiped (test).', '', `refunded: ${w.refund} REP.`] }); },
    steal: async () => {   // your last mod goes to THE FENCE (made if this sector has none)
      const run = st.run;
      if (!run.mods.length) return;
      const key = run.mods.pop();
      (run.fence = run.fence || []).push({ key, tier: (run.modTier || {})[key] || 0 });
      addFence(run.map, run.seed, run.sector);
      setMsg(`> test: ${MODS[key].name} stolen. it's at THE FENCE.`, C.danger);
    },
  };
  const NEEDS_RUN = ['god', 'debug', 'free', 'credits', 'int', 'heal', 'steal', 'kit', 'lootview', 'deckbelt', 'deckrun'];
  window.addEventListener('message', e => {
    const m = e.data;
    if (!m || m.to !== 'neon-game' || m.type !== 'test' || !TEST[m.act]) return;
    if (NEEDS_RUN.includes(m.act) && (!st.run || st.run.ended)) return post({ type: 'test-done', act: m.act, ok: false, error: 'no run: start one first' });
    if (m.act === 'lootview') { try { TEST.lootview(m); } catch (err) { post({ type: 'test-done', act: m.act, ok: false, error: String((err && err.message) || err) }); } return; }   // the loot viewer only reads: right away, outside the queue (it can run every second), and the run stays scored
    if (st.run) st.run.practice = true;
    queue = queue.then(letGo).then(() => TEST[m.act](m))
      .then(() => post({ type: 'test-done', act: m.act, ok: true }))
      .catch(err => post({ type: 'test-done', act: m.act, ok: false, error: String((err && err.message) || err) }));
  });
  let lastTest = '';
  setInterval(() => {
    const run = st.run && !st.run.ended ? st.run : null, ev = run ? sectorEvent(run.sector) : null;
    const m = { type: 'test-state', run: !!run, god: !!st.god, debug: !!st.debug, free: !!st.freeTravel, stopclocks: !!st.editorHold, mode: st.mode,
      music: tabPlaying ? !!gameMusicOn : !!save.musicOn, sfx: !save.muted, tabMusic: tabPlaying,
      credits: run ? run.credits : 0, int: run ? run.integrity : 0, maxInt: run ? run.maxInt : 0, sector: run ? run.sector + 1 : 0,
      event: ev, fence: run ? (run.fence || []).length : 0, mods: run ? run.mods.length : 0, feats: Object.keys(save.feats || {}), rep: save.rep || 0, quest: (save.quests && save.quests.pops && save.quests.pops.step) || 'none', qopen: questOpen(),
      deckdrops: DECK_ALWAYS, deck: save.deck ? { chips: Object.values(save.deck.chips || {}).reduce((a, b) => a + b, 0), kinds: Object.keys(save.deck.chips || {}).length, mk: deckMkNow(), slotted: Object.keys(save.deck.slots || {}).length } : null,
      runChips: run ? run.chips || [] : [],
      g0d: st.g0d ? st.g0d.key : '', g0dStill: !!(st.g0d && st.g0d.still), g0dBar: st.g0dBar || '', g0df: st.g0df && st.mode === 'g0df' ? st.g0df.stage : '', g0dfCfg: G0DF, g0dx: g0dxCfg(), g0dxOn: g0dxOn(), g0dxLeft: run && run.g0dx ? run.g0dx.left : null };
    const s = JSON.stringify(m);
    if (s !== lastTest) { lastTest = s; post(m); }
  }, 300);

  // ---- The SOUND tab (tools/editor/sound.js): a named sound (engine/sound.js), played with its args, right away (not
  // the test queue: nothing about the run changes). Sound effects come on if they were off. The cult fight's table:
  // { type: 'sounds', cult } swaps data/sounds.js CULT_SOUNDS live.
  window.addEventListener('message', e => {
    const m = e.data;
    if (!m || m.to !== 'neon-game') return;
    if (m.type === 'sounds' && m.cult) { Object.assign(CULT_SOUNDS, m.cult); return; }
    if (m.type !== 'sound') return;
    try {
      if (save.muted) { save.muted = false; post({ type: 'sound-on' }); }
      Sound.init(); Sound.levels();
      for (const p of m.play || []) { if (typeof Sound[p.k] !== 'function') throw new Error('no sound ' + p.k); Sound[p.k](...(p.args || [])); }
    } catch (err) { post({ type: 'sound-done', ok: false, error: String((err && err.message) || err) }); }
  });

  // ---- The shell tab (tools/editor/shell.js): THE SHELL's commands (engine/shell.js SHELL_CMDS), read
  // from the game so the tab can't drift from it; and a line typed (or run) in the game's shell.
  const shellArg = x => ({ name: x.name, opt: !!x.opt, of: typeof x.of === 'string' ? x.of : 'list',
    list: typeof x.of === 'function' ? x.of().map(o => [o.v, o.hint]) : null });
  window.addEventListener('message', e => {
    const m = e.data;
    if (!m || m.to !== 'neon-game') return;
    if (m.type === 'shell-get') post({ type: 'shell-cmds',
      cmds: SHELL_CMDS.map(c => ({ name: c.name, alias: c.alias || [], group: c.group, help: c.help, safe: !!c.safe, always: !!c.always, args: (c.args || []).map(shellArg) })),
      lists: Object.fromEntries(Object.keys(SHELL_OF).filter(k => k !== 'commands').map(k => [k, SHELL_OF[k]().map(o => [o.v, o.hint])])) });
    if (m.type === 'shell-type' || m.type === 'shell-run') {
      shellOpen();
      if (m.type === 'shell-run') return shellRun(m.line);
      SHELL.input.value = m.line; SHELL.input.setSelectionRange(m.line.length, m.line.length);
      SHELL.input.dispatchEvent(new Event('input')); SHELL.input.focus();
    }
  });

  post({ type: 'ready', version: VERSION, scenes: Object.keys(SCENES),
    events: Object.entries(SECTOR_EVENTS).map(([k, e]) => [k, e.name, e.kind, e.anomaly || null]),
    anomalies: Object.entries(ANOMALIES).map(([k, a]) => [k, a.name, a.tag, a.desc]),
    chips: Object.entries(DECK_CHIPS).map(([k, c]) => [k, c[0], DECK_GROUPS[c[1]][0], c[2]]),   // (the TESTING tab's chip picker: engine/deck.js)
    corpNames: Object.fromEntries(Object.entries(CORPS).map(([k, c]) => [k, c.name])), g0d: g0dList(), g0dHp: g0dHpList() });
}

// Debug hook for the console and automated tests.
window.__br = {
  state: st, save, C, Music, musicState, CORPS, FINAL, DRAW_FONT, SONGS, MUSIC_FOR, openTrackPlayer, trackLines, HELP_PAGES, Net, openMultiplayer, mpHost, mpLayer, mpSpec, mpStartRound, mpNextGame, mpSendEmote, mpLeave, amHost, mpKick, openProfile, tally, best, grantFeat, ungrantFeat, wipeProgress, FEATS, FEAT_QUEUE, featDone, statOf, genLayer, genMap, CONFIG, MODS, ITEMS,
  startRun, selectNode, enterNode, pick, useItem, activateMod, modUsable, modSpent, layerTick, predHeat, tilePos, tileCenter, nearness, pointerCell, parts, addMod, removeMod, addItem, pickMods, swapLines,
  toggleDev, devLines, availableNodes, panelLines, swapTo, openHelp, openCodex, openSettings, showTitle, buildScene,
  addSector, sectorClear, showSectorClear, pushOn, cashOut, openOmniReward, STAGES, modsAt, resumeRun, openBoard, LEGACY, legacyLv, repFor, saveRun, savedRun, clearRun,
  askSkip, scrollMapSector, sectorViewRow, SKIP_BOSS, toMap, startCorp, pickCorps, targetLevel, CORP_TELL, CODEX_CORPS, openShop,
  togglePause, pauseLines, abandonRun, moveFocus, moveTileCursor, moveMapCursor,
  cipherNow, BOSS_GEAR, PALETTES, clashWith, exoticOffer, tapsToBreak, openCache, openClash, bloodCost, coinOpen, coinFlip, tileCenter, COIN, showAd, closeAd, adBreak,
};
