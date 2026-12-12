// NeoN+1 engine/corps.js: After the corps load: OMNI//CORE and the public net, corpDef, RIVAL, the codex corp order, intro art clean-up.
'use strict';
NEON_FILES.push(['engine/corps.js', 'v17.00']);

const FINAL = {
  key: 'omni', name: 'OMNI//CORE', letter: '!',
  intel: '"you shouldn\'t be here."',
  timer: 12, pay: 2, bossDmg: 2,
  bossDesc: 'boss: ICE hits for 2.',
};
// ---------- A corp's hooks and flags ----------
// They count only in a real corp visit (st.corp.hasBoss: the public net's start node has none). Every hook a corp can
// have is listed in docs/CORP_HOOKS.md (tools/checks/check.js flags a corp def key that isn't there: a typo does nothing).
//   corpFlag('money')          the corp's value for it (or undefined)
//   corpHas('tap')             it has one
//   corpHook('onHit', t)       call it if it has one (undefined if not)
const corpFlag = name => st.corp && st.corp.hasBoss ? st.corp.def[name] : undefined;
const corpHas = name => !!corpFlag(name);
const corpHook = (name, ...a) => corpHas(name) ? st.corp.def[name](...a) : undefined;

const PUBLIC = { key: 'public', name: 'PUBLIC NET', letter: '>', intel: 'one node. it is real.', tell: null };
const corpDef = key => CORPS[key] || (typeof HEAVEN !== 'undefined' && HEAVEN[key]) || (key === 'omni' ? FINAL : PUBLIC);   // (HEAVEN: the G0D corps, engine/heaven.js)
// A corp's code on the map and in lists: its 2 letters and its level (SK1, BR5).
// OMNI and the public net keep a symbol in brackets, like the other special nodes.
const corpCode = d => d.code ? d.code + (d.level || 1) : `[${d.letter}]`;
// (RIVAL, the corp modifier, brings in one of the rival hackers now: engine/hackers.js.)
// OMNI copies one corp you beat in this sector: its tell and its hooks, with OMNI's teeth.
function omniCopy(key, pool) {
  const src = CORPS[key], codes = [...new Set(pool)].map(k => corpCode(CORPS[k]));
  // whole codes only in the line's 36 (code review A6): the ones that don't fit become "+N"
  let line = 'it copies one of:';
  for (let i = 0; i < codes.length; i++) {
    const more = codes.length - i - 1;
    if ((line + ' ' + codes[i] + (more ? ` +${more}` : '')).length <= 36) { line += ' ' + codes[i]; continue; }
    line += ` +${codes.length - i}`; break;
  }
  return Object.assign({}, src, { key: 'omni', name: FINAL.name, code: null, letter: FINAL.letter, intel: FINAL.intel, level: null,
    pay: Math.max(2, src.pay || 1), bossDmg: 2, bossDesc: FINAL.bossDesc, copied: key, timer: src.timer || 0,
    rules: () => line });
}
// The codex lists corps by level, then OMNI.
const CODEX_CORPS = [...Object.keys(CORPS).sort((a, b) => (CORPS[a].level || 1) - (CORPS[b].level || 1) || a.localeCompare(b)), 'omni'];

// Center each logo by its visible art: drop the blank columns every row shares.
for (const k of Object.keys(CORP_ART)) {
  const rows = CORP_ART[k];
  const lead = Math.min(...rows.filter(l => l.trim()).map(l => l.length - l.trimStart().length));
  CORP_ART[k] = rows.map(l => l.slice(lead).trimEnd());
}

// Corp numbers by tier: deeper corps get harder versions (a corp's own tierTimer / tierPay hooks: CHRONOS's).
function corpTimer(def, tier) { return def.timer ? (def.tierTimer ? def.tierTimer(tier) : def.timer) : 0; }
function corpPay(def, tier) { return def.tierPay ? def.tierPay(tier) : (def.pay || 1); }
function corpRules(def, tier) {
  if (def.rules) return def.rules(tier);
  if (def.key === 'omni') return '12s clock. tell unknown. pays x2';   // (a copying OMNI has its own rules)
  return '';
}
