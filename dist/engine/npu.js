// NeoN+1 engine/npu.js: the NPU, G0D.exe's module (docs/quests/hello_world.md "HELLO WORLD, the outline"; docs/BACKLOG.md HELLO
// WORLD batch 8). THE KILN fires 27 DIVINE letters into it (engine/wall.js kilnCraft: npuCraft); out of THE KILN it's
// just the chip. Beating HIRAM binds it (engine/cultfight_view.js cfEnd: npuBind), and then it slots into your deck's G0D
// socket (engine/deck_screen.js), locked in for good. Its charge is clicks: every click G0D.exe makes spends one
// (engine/g0dexe.js g0dxSpend), across runs. When they're gone the socket greys out; firing 27 more letters at THE KILN
// charges it (later NPUs come out bound). With it in, a G, a 0 and a D build the G0D.exe gear (npuBuildGear: the
// WORKBENCH's DIVINE keys, engine/bench.js, and THE KILN's button).
// save.npu: { at (made), bound, slotted, left (clicks), max (the charge it fades from) }
// Needs engine/limbo.js (DIVINE_LETTERS, divineHave) loaded first; engine/bench.js (benchGive) is called at run time.
'use strict';
NEON_FILES.push(['engine/npu.js', 'v17.00']);

const NPU = {
  clicks: 500,   // a charge: what binding gives, and what each KILN firing adds (Greg, 2026-12-09: "about 500")
  gear: { G: 1, '0': 1, D: 1 },   // the G0D.exe gear: one of each (Claude's pick, 2026-12-09: for Greg to tune)
};
const npuMade = () => !!save.npu;
const npuBound = () => !!(save.npu && save.npu.bound);
const npuSlotted = () => !!(save.npu && save.npu.bound && save.npu.slotted);
const npuLeft = () => npuSlotted() ? Math.max(0, save.npu.left || 0) : 0;
const npuMax = () => (save.npu && save.npu.max) || NPU.clicks;
// how full it is, 0 to 1 (the socket fades with it)
const npuFrac = () => Math.max(0, Math.min(1, npuLeft() / npuMax()));

// THE KILN's FIRE IT. The first: just the chip ('new'). Once one's bound, a firing charges it ('charged').
function npuCraft() {
  if (npuBound()) {
    save.npu.left = (save.npu.left || 0) + NPU.clicks;
    save.npu.max = save.npu.left;   // (it fades from the new charge)
    persist();
    return 'charged';
  }
  save.npu = { at: Date.now(), bound: false, slotted: false, left: 0, max: NPU.clicks };
  persist();
  return 'new';
}
// Firing again with an unbound one: nothing to charge yet (engine/wall.js kilnFire refuses).
const npuWaiting = () => npuMade() && !npuBound();
// HIRAM beaten: the NPU is G0D.exe now, with a charge. Again later: nothing more (the fight gives it once).
function npuBind() {
  if (!save.npu) save.npu = { at: Date.now() };
  if (save.npu.bound) return false;
  Object.assign(save.npu, { bound: true, slotted: false, left: NPU.clicks, max: NPU.clicks });
  persist();
  return true;
}
// Into the G0D socket. It never comes out (Greg, 2026-12-09: "locked in once slotted").
function npuSlot() {
  if (!npuBound() || save.npu.slotted) return false;
  save.npu.slotted = true;
  persist();
  return true;
}
// One click spent (G0D.exe: engine/g0dexe.js g0dxSpend). False: it's empty.
function npuSpend() {
  if (npuLeft() <= 0) return false;
  save.npu.left--;
  persist();
  return true;
}

// ---------- the G0D.exe gear, built from DIVINE letters ----------
// what the gear is to the bench (its build, its give): the bench's build show (engine/bench.js benchBuild), HELLO WORLD's
// gift (engine/hello.js helloDone) and npuBuildGear all give this one
const NPU_GEAR = { kind: 'gear', key: 'g0dexe', code: 'G0D' };
// give one: to your LOCKER, or your belt (engine/bench.js benchGive). Returns where it went, or null (no room). Seen
// either way (the codex, the bench's list).
function npuGearGive() { const where = benchGive(NPU_GEAR); markSeen(NPU_GEAR.key); return where; }
const npuGearShort = () => DIVINE_LETTERS.filter(ch => divineHave(ch) < NPU.gear[ch]).map(ch => `${NPU.gear[ch] - divineHave(ch)} ${ch}`);
// Build one: the letters go, the gear goes to your LOCKER (or your belt; engine/bench.js benchGive). Returns where it
// went, or why not ({ why }).
function npuBuildGear() {
  if (!npuSlotted()) return { why: 'the NPU has to be in your deck first.' };
  const short = npuGearShort();
  if (short.length) return { why: `short: ${short.join(', ')}.` };
  const where = npuGearGive();
  if (!where) return { why: 'no room: the locker and your belt are full.' };
  for (const ch of DIVINE_LETTERS) divineSave()[ch] = divineHave(ch) - NPU.gear[ch];
  persist();
  return { where };
}
