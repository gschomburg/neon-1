// NeoN+1 engine/boot.js: What the music follows, and booting the game.
'use strict';
NEON_FILES.push(['engine/boot.js', 'v17.00']);

// ---------------- Music state ----------------
// Which song and how intense, from what's on screen. Read by the music scheduler.
// The editor's music tab (tools/neon_editor.html, engine/editor.js) can pick the track and level itself.
function musicState() {
  const s = gameMusicState(), m = EDITOR && st.editorMusic;
  if (!m) return s;
  if (!m.playing) return s;   // the tab isn't playing: the game's own music (if its settings have music on)
  const song = m.key && SONGS[m.key] ? m.key : s.song, level = m.level != null ? m.level : s.level;
  const urgency = m.urgency || s.urgency, tr = SONGS[song];
  return Object.assign(s, { song, level, urgency, low: !!m.low || s.low, section: m.section || s.section,   // (section: the editor's stage switch, for staged tracks)
    tempo: (1 + (tr && tr.tick ? urgency * 0.25 : 0) + (level >= 3 ? 0.05 : 0)) * (s.pitch < 1 ? 0.55 : 1) });
}
function gameMusicState() {
  // The dev music player takes over while it's open.
  if (st.dev && st.devPage === 'tracks' && st.preview) {
    const p = st.preview, tr = SONGS[p.key];
    return { song: p.playing ? p.key : 'none', level: p.level, urgency: p.urgency, low: p.low,
      tempo: 1 + (tr && tr.tick ? p.urgency * 0.25 : 0) + (p.level >= 3 ? 0.05 : 0) };
  }
  const run = st.run;
  let song = 'theme', level = 1, urgency = 0;
  // the intro, from the title card on: its own track (data/music.js INTRO_MUSIC)
  if (st.boot && st.boot.music && SONGS[INTRO_MUSIC.song]) return introMusic(st.boot, performance.now());   // (engine/intro.js: by stage)
  if (st.qScene && st.qScene.out && sceneOutMusic(performance.now())) return sceneOutMusic(performance.now());   // the beat after a scene: silent
  if (st.qScene && typeof SCENE_MUSIC !== 'undefined' && SCENE_MUSIC[st.qScene.id] && SONGS[SCENE_MUSIC[st.qScene.id].song]) return sceneMusic(st.qScene, performance.now());   // a cutscene's own track (engine/quests.js)
  // SNEAKERNET (engine/snk_host.js): its own track, by its mood (SNK.mood): sneaking 1, a chase 2, the ALARM 3, the result 0
  if (st.snk && SNK.mood && SNK.mood()) { const m = SNK.mood();
    return { song: trackFor(m.training ? 'snktraining' : 'sneakernet'), level: m.over ? 0 : m.alarm ? 3 : m.chase ? 2 : 1, urgency: m.over ? 0 : m.heat * 0.3, low: false, tempo: 1, pitch: 1 }; }
  const cfm = cfMusic(); if (cfm) return cfm;   // HELLO WORLD's cult fight (engine/cultfight_view.js); before the menu's check: the dev menu's fight has no run
  if (st.mp && st.mp.state && st.mode === 'play' && st.lv && st.lv.spec) {
    const sp = st.lv.spec;
    return { song: trackFor(sp.corp), level: sp.boss ? 3 : clamp(sp.pos, 0, 2), urgency: 0, low: mpPlaying() && st.mp.state.hp[st.mp.me] <= 1, tempo: sp.boss ? 1.05 : 1 };
  }
  // Menus (title, settings, codex, how to play, profile, multiplayer menu / lobby,
  // game over) get the mellow menu track; gameplay keeps the theme and corp songs.
  const inMenu = st.mode === 'title' || st.mode === 'over' || (!st.run && !(st.mp && st.mp.state && st.mode === 'play'));
  if (st.boot && !st.boot.music) song = 'none';         // the intro: quiet until the title card
  else if (st.hideAll && !st.dying) song = 'none';           // the end-of-run screen glitch: silence (a death powers down instead)
  else if (inMenu) song = 'menu';
  else if (st.corp && st.corp.hasBoss) {
    song = st.corp.def.key;
    if (st.intro) level = 0;
    else if (st.mode === 'play' && st.lv) level = st.lv.boss ? (song === 'omni' || st.corp.node.type === 'final' ? 4 : 3) : clamp(st.corp.idx, 0, 2);
    else if (st.mode === 'panel' && st.panelTitle === 'CORP BREACHED') { song = 'theme'; level = 1; }   // boss reward: back to the overworld track
    else level = 0;                                      // between the intro and the first layer
    if (st.timer && st.timer.max) urgency = clamp(1 - st.timer.left / st.timer.max, 0, 1);
    if (song === 'chronos' && st.lv && st.lv.boss) urgency = Math.min(1, urgency + st.lv.misses * 0.25);
    if (song !== 'chronos') urgency *= 0.3;
    if (st.corp.def.musicMax != null) level = Math.min(level, st.corp.def.musicMax);   // (SIMON: its tones over a quiet track)
  } else if (st.corp) level = 0;                         // public net
  // the PIER: its own track (one of data/music.js FISH_TRACKS, picked when you arrive), amped up while you reel one in
  if (st.mode === 'fish' && st.fish && SONGS[st.fish.track] && song !== 'none') return { song: st.fish.track, level: st.fish.reel ? 3 : 1, urgency: 0, low: false, tempo: 1, pitch: 1 };
  const g0dm = g0dMusic(); if (g0dm) return g0dm;   // H3AV3N: the G0D fights (engine/heaven.js)
  const low = !!(run && st.mode === 'play' && (zombie() ? (run.rot || 0) >= rotMax() - 30 : bloodMoney() ? run.credits < bloodCost(1) : run.integrity <= 1) && !st.dying);
  const slowmo = !!(st.mode === 'play' && corpHas('slowmo') && st.lv);   // BULLET TIME
  const tempo = (1 + (song === 'chronos' ? urgency * 0.25 : 0) + (level >= 3 ? 0.05 : 0)) * (slowmo ? 0.55 : 1);
  // The WORKBENCH: AUGMENT, low (Greg, 2026-11-21). Its stages wander, mostly 1 and 2, now and then 3 for a stretch
  // (BENCH_MUSIC.sections: one letter per `every` ms, looping).
  if (st.bench && st.mode === 'panel' && st.panelFn === benchLines && song !== 'none' && SONGS[BENCH_MUSIC.song]) {
    const sec = BENCH_MUSIC.sections[Math.floor(performance.now() / BENCH_MUSIC.every) % BENCH_MUSIC.sections.length];
    return { song: BENCH_MUSIC.song, level: sec === 'C' ? BENCH_MUSIC.level + 1 : BENCH_MUSIC.level, urgency: 0, low: false, tempo: 1, pitch: 1, section: sec };
  }
  // THE KILN (engine/wall.js): its own track, low; up a level while it fires
  if (st.kiln && st.mode === 'kiln' && song !== 'none' && SONGS[trackFor('kiln')]) return { song: trackFor('kiln'), level: st.kiln.fire ? 2 : 1, urgency: 0, low: false, tempo: 1, pitch: 1 };
  // GRAVE ROBBER: its own spooky track follows you around the map (corps keep theirs)
  const sd = seedDef(run), sdSong = sd && sd.mapSong && (SONGS[MUSIC_FOR[sd.mapSong]] ? MUSIC_FOR[sd.mapSong] : sd.mapSong);   // (a track, or a MUSIC_FOR place)
  if (song === 'theme' && sdSong && SONGS[sdSong]) {   // a quest seed's map music (HAD3S: ZERO DAY, its stages wandering; corps keep their own tracks)
    const k = Math.floor(performance.now() / 20000) % 2;
    return { song: sdSong, level: sd.mapLevel != null ? sd.mapLevel : level, urgency, low, tempo, pitch: slowmo ? 0.8 : 1, section: (run.sector ? 'BC' : 'AB')[k] };
  }
  const track = song === 'none' ? 'none' : song === 'theme' && run && has('graverobber') && SONGS[GRAVE_TRACK] ? GRAVE_TRACK : trackFor(song === 'theme' ? 'map' : song);
  return { song: track, level, urgency, low, tempo, pitch: slowmo ? 0.8 : 1 };
}
Music.setSource(musicState);

// ---------------- Boot ----------------
window.addEventListener('resize', resize);
applyPalette(save.palette, true);
checkEpoch();   // engine/feats.js: a progression wipe, when PROGRESS_EPOCH went up
refundGonePosts();   // engine/save.js: placeholder posts that real ones replaced give their REP back
st.msgCol = C.text;
resize();
// Version stamps: every game file says which build it's from. One missing (not uploaded) or from
// another build (an old copy cached on a phone) puts a warning on the title screen.
try {
  const want = [...document.querySelectorAll('script[src]')].map(s => s.getAttribute('src').split('?')[0])
    .filter(f => !/^https?:/.test(f));
  const got = new Map(window.NEON_FILES || []);
  const bad = want.filter(f => got.get(f) !== VERSION);
  if (bad.length) st.fileWarn = `${bad.length} game file${bad.length > 1 ? 's' : ''} not ${VERSION}: ${bad[0]}${bad.length > 1 ? '...' : ''}`;
} catch (e) { /* no document (tests) */ }
// A newer build on the server (dist/version.json, written by tools/bump.js): the title offers an update.
// Checked a few seconds after load, when you come back to the tab, and every 10 minutes. Not from a file.
const verNum = v => { const [a, b] = String(v).replace('v', '').split('.').map(n => parseInt(n, 10) || 0); return a * 1000 + b; };
let verCheckAt = 0;
function checkVersion(force) {
  if (location.protocol === 'file:' || EDITOR || (!force && Date.now() - verCheckAt < 60000)) return;
  verCheckAt = Date.now();
  fetch('version.json?t=' + Date.now(), { cache: 'no-store' }).then(r => r.ok ? r.json() : null)
    .then(d => { if (d && verNum(d.version) > verNum(VERSION)) st.newVersion = d.version; }).catch(() => {});
}
// the update: load the page again past the cache (the new index.html brings new ?v= tags for every file)
function updateGame() { const u = new URL(location.href); u.searchParams.set('u', Date.now()); location.replace(u.toString()); }
setTimeout(() => checkVersion(true), 4000);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') checkVersion(); });
setInterval(() => checkVersion(true), 600000);
showTitle();
tabsStart();   // one tab at a time (engine/save.js TABS)
statSaveLost();   // a save that couldn't be read (engine/save.js SAVE_LOST): tell the stats
if (!EDITOR && !params.get('room') && !params.get('nointro')) startIntro();   // the boot / login intro over the title
// A shared seed link (?seed=XYZ, engine/screen.js urlSeed): the same as picking that seed in game, so it's ranked on
// the seed boards (a quest seed is a quest). Then the seed comes out of the address bar, so a refresh doesn't
// bring it back and a link copied from the bar doesn't carry it.
if (urlSeed) {
  st.practice = false; st.seeded = !questSeed(urlSeed);
  try { const u = new URL(location.href); u.searchParams.delete('seed'); history.replaceState(null, '', u.toString()); } catch (e) { /* file:// in some browsers */ }
}
// A shared room link (?room=CODE): straight to multiplayer, code filled in, and join.
{ const rc = !EDITOR && cleanRoomCode(params.get('room'));
  if (rc) { st.joinCode = rc; setTimeout(() => { openMultiplayer(); setTimeout(() => mpJoin(rc), 400); }, 50); } }
requestAnimationFrame(t => { last = t; frame(t); });
// The font is ours (fonts/jetbrains-mono.css: 400, 700, 800). A canvas doesn't wait for a web font, so ask for each.
if (document.fonts && document.fonts.load) {
  document.fonts.load(`16px "JetBrains Mono"`).then(() => computeLayout()).catch(() => {});
  document.fonts.load(`700 16px "JetBrains Mono"`).catch(() => {});
  document.fonts.load(`800 16px "JetBrains Mono"`).catch(() => {});   // OMNI's heavy weight
}
