// tools/checks/tests/eater.js: ICE EATER's feel (Greg, 2026-12-04): eating ICE crunches (Sound.crunch) and the node
// plays the chomp (engine/board.js EAT_CHOMP: jaws, NOM) before it's crumbs. Run by tools/test.js.
module.exports = { name: 'eater', body: `
  await settle();
  save.ads = false;
  Object.assign(CONFIG, { wipeSpeed: 8, wipeStagger: 0, revealDelay: 0, revealGap: 0, introHold: 0 });
  const ready = async () => { for (let i = 0; i < 100 && !(st.lv && st.lv.readyAt != null && !st.busy && !st.transitioning && !st.wipe); i++) { if (st.intro) st.intro.skip = true; if (st.hkCard) hkCardClose(); await sleep(100); } };
  check(EAT_CHOMP.length >= 3 && EAT_CHOMP.every(f => f.length === TILE_H && f.every(r => r.length === TILE_W)), 'the chomp frames are a tile each');
  B.startRun('EATER1', false); await settle('start');
  if (st.mode !== 'map') { B.toMap(); await sleep(1200); }
  st.run.mods.push('iceeater'); st.run.modTier.iceeater = 0;
  const id = availableNodes().find(i => st.run.map[i].type === 'corp' && !modOffIn('iceeater', CORPS[st.run.map[i].corp]));
  if (id == null) check(false, 'a corp ICE EATER works in'); else {
    await B.enterNode(st.run.map[id]); await ready();
    const lv = st.lv;
    check(lv && lv.eater, 'ICE EATER is on in the layer');
    let n = 0; const was = Sound.crunch; Sound.crunch = () => { n++; };
    const i = lv.tiles.findIndex(t => !t.safe && t.state === 'closed' && !t.loaded);
    if (i < 0) check(false, 'an ICE node to eat'); else {
      pick(i); for (let k = 0; k < 40 && !lv.tiles[i].eaten; k++) await sleep(50);
      check(lv.tiles[i].eaten && n === 1, 'eating ICE: it crunches (' + n + ')'); }
    Sound.crunch = was; }
` };
