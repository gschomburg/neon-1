// NeoN+1 tools/editor/standins.js: stand-ins for the bits of the game that the data, music and corp files expect,
// for the tool pages that load those files without the game (tools/neon_editor.html, tools/music_view.html). Loads
// first, before any of the game's files. Not wrapped in a function: these are globals the game's files use by name.
window.NEON_FILES = window.NEON_FILES || [];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const save = { musicOn: true, musicVol: 0.8, muted: false, sfxVol: 0.8 };
const CORPS = {}, CORP_TELL = {}, CORP_ART = {};
const normMotif = m => m;   // (some corps shape their glyphs at the top of the file)
const defineModFx = () => {};   // (a corp can define its mod's look: engine/corpkit.js)
window.addEventListener('error', e => { (window.LOAD_ERRORS = window.LOAD_ERRORS || []).push(e.filename + ': ' + e.message); });
