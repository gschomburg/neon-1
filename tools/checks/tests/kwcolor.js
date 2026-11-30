// tools/checks/tests/kwcolor.js: keywords and names in their colors in HOW TO PLAY and the codex (help.js kwCols; the UI
// pass, Greg 2026-11-30): ICE in danger, credits in money, mod / gear / chip names in their rarity; crew names, short
// names and names with two rarities stay plain. Run by tools/test.js.
module.exports = { name: 'kwcolor', body: `
  await settle();
  const nm = kwNames();
  check(!!nm.re && Object.keys(nm.by).length > 50, 'names to color: ' + Object.keys(nm.by).length);
  const colOf = (text, word) => kwCols(text)(text.indexOf(word));
  const s = 'start with a PURGE. ICE costs INT, 30cr or credits. POPS and PHISH and SIM.';
  check(colOf(s, 'PURGE') === rarityCol(ITEMS.purge.rarity), 'PURGE in its rarity');
  check(colOf(s, 'ICE') === C.danger && colOf(s, '30cr') === C.money && colOf(s, 'credits') === C.money && colOf(s, 'INT') === C.accent, 'ICE, credits, INT');
  check(colOf(s, 'POPS') === C.text && colOf(s, 'PHISH') === C.text && colOf(s, 'SIM') === C.text, 'crew, two-rarity and short names stay plain');
  check(kwCols('PURGED')(0) === C.text, 'whole words only');
  // which names HOW TO PLAY's pages color (for the log)
  const found = new Set();
  for (const p of HELP_PAGES) if (p.build) {
    const X = ln => { if (ln && typeof ln.text === 'string') for (const m of ln.text.matchAll(nm.re)) found.add(m[0]); };
    p.build((t) => X({ text: t }), X);
  }
  say('HOW TO PLAY names: ' + [...found].join(', '));
  check(found.size > 0, 'HOW TO PLAY colors some names');
` };
