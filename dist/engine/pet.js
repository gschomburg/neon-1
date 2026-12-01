// NeoN+1 engine/pet.js: the pets (data/pets.js has their looks, names and lines). st.run.pets = [{ kind, name }]: yours
// for the run once you have them. They live on the tray line together: walk back and forth, sit now and then, sleep when
// you've been idle, dance on the beat when the music plays, run over when one sniffs something out (COMPANION, the
// GOAT), and a tap pets one. Looks only: they never change play.
// More than one (Greg, 2026-11-29): every pet you get stays (COMPANION's cat or dog, STRAY's bug, CATPHISH's fish, the
// EGG's chick, the GOAT). They keep apart (a walker turns back before it reaches another), each falls asleep on its
// own, a sleepy one goes and lies down next to one that's asleep, and now and then one bumps a sleeper awake instead.
// The pet button (Greg, 2026-11-30: "4 at a time might be a bit much"): the little pets (the bug, the fish, the chick)
// come out one at a time, picked with [P] on the rule's left end (and a "none" stop). The COMPANION's pet hides with a
// second tap on its mod (its effect stays). The GOAT always shows: it eats your stuff. So the bar holds 3 at most.
'use strict';
NEON_FILES.push(['engine/pet.js', 'v16.39']);

const PET_MAX = 5;   // a run's pets, one of each source (only up to 3 are out at once: petsOut)
const PET_LITTLE = ['bug', 'fish', 'chick'];   // the ones [P] picks between
const PET_W = 9;

// The run's pets (an older save's run.pet becomes the first)
function petsOf(run = st.run) {
  if (!run) return [];
  if (run.pet && !run.pets) { run.pets = [run.pet]; delete run.pet; }
  return run.pets || (run.pets = []);
}
// A pet joins (COMPANION: a cat or a dog; or a kind: the bug, the fish, the chick, the goat). One of each role: a
// second COMPANION pet, a second chick or goat, doesn't come. Returns the pet.
function petRoll(run, why = 'pet', kind = null) {
  const pets = petsOf(run), role = kind || 'companion';
  const have = pets.find(p => (p.role || p.kind) === role || (!kind && (p.kind === 'cat' || p.kind === 'dog')));
  if (have) return have;
  const r = rngFor(run.seed, why, run.depth || 0, (run.mods || []).length);
  const p = { kind: kind || (r() < 0.5 ? 'cat' : 'dog'), name: pickR(PET_NAMES.filter(n => !pets.some(q => q.name === n)), r) || pickR(PET_NAMES, r), role };
  pets.push(p);
  if (PET_LITTLE.includes(p.kind)) run.petOut = p.kind;   // a new little pet is the one out (the one that was hides)
  let gone = null;
  if (pets.length > PET_MAX) { gone = pets.shift(); if (st.petS) st.petS.shift(); }
  if (st.mode === 'play' || st.mode === 'map' || st.mode === 'panel') setTimeout(() => setMsg(`> ${p.name} the ${p.kind} follows you.${gone ? ` ${gone.name.toLowerCase()} waves bye.` : ''}`, C.accent), 400);
  return p;
}
// A run's starting pets (STRAY: a bug; CATPHISH: a fish; both, with both)
function startPet(run) {
  if (postOn('stray')) petRoll(run, 'start', 'bug');   // (postOn: the deck can switch it off)
  if (featDone('catphish')) petRoll(run, 'startfish', 'fish');
  const pick = save.petPick;   // the one you had out last time ('none' too), when it's here
  if (pick === 'none' || petsOf(run).some(p => p.kind === pick)) run.petOut = pick;
}
// The pets out on the bar: the little one picked ([P]), the COMPANION's unless hidden, the GOAT. With their index in
// run.pets (their state, petS, goes by it).
function petsOut(run = st.run) {
  const ps = petsOf(run), little = ps.filter(p => PET_LITTLE.includes(p.kind));
  const pick = run && run.petOut === 'none' ? null : (little.find(p => p.kind === (run && run.petOut)) || little[little.length - 1]);
  return ps.map((p, i) => ({ p, i })).filter(({ p }) => PET_LITTLE.includes(p.kind) ? p === pick : !(p.role === 'companion' && run.compHide));
}
// [P]: the next little pet, then none, then round again. Remembered for the next run (save.petPick).
function petCycle() {
  const run = st.run, kinds = petsOf(run).filter(p => PET_LITTLE.includes(p.kind)).map(p => p.kind).concat('none');
  const cur = (petsOut(run).find(o => PET_LITTLE.includes(o.p.kind)) || { p: { kind: 'none' } }).p.kind;
  const next = kinds[(kinds.indexOf(cur) + 1) % kinds.length];
  run.petOut = next; save.petPick = next; persist();
  Sound.tick();
  const p = petsOf(run).find(q => q.kind === next);
  setMsg(p ? `> ${p.name} the ${p.kind} comes out.` : '> the pets stay in.', C.accent);
}
// The COMPANION's mod, tapped again: its pet hides or comes back (its sniffing goes on either way).
function petCompToggle() {
  const run = st.run, p = petsOf(run).find(q => q.role === 'companion'); if (!p) return false;
  run.compHide = !run.compHide; Sound.tick();
  setMsg(run.compHide ? `> ${p.name} hides. still sniffing.` : `> ${p.name} comes back out.`, C.accent);
  return true;
}
// The [P] button: at the rule's left end, after b0y's [b] when that's there. Only with a little pet.
const petBtnX = () => typeof boyOn === 'function' && (boyOn() || boyTrayOn()) ? 4 : 0;
function buildPetBtn(ctx, y) {
  const run = st.run;
  if (!run || run.ended || (st.mode !== 'play' && st.mode !== 'map') || st.mp) return;
  if (!petsOf(run).some(p => PET_LITTLE.includes(p.kind))) return;
  const { put, bg, addHit } = ctx, x = petBtnX(), out = petsOut(run).some(o => PET_LITTLE.includes(o.p.kind));
  clearRect(ctx.cells, x, y, 3, 1);
  put(x, y, '[P]', out ? C.accent : C.dim, 'ui', true);
  if (st.hoverBtn === 'petbtn') bg(x, y, 3, C.accent, 0.2);
  addHit(x, y, 3, 1, { kind: 'btn', id: 'petbtn', onTap: petCycle, noFocus: true });
}
// The GOAT (MONTY's zonk): ZONK the goat joins.
function goatJoins(run) {
  if (petsOf(run).some(p => p.kind === 'goat')) return;
  const p = petRoll(run, 'goat', 'goat'); p.name = 'ZONK';
  setTimeout(() => setMsg('> zonk! a goat. it follows you.', C.money), 450);
}
// GOAT: once a corp it eats an ICE (it runs over to it); about a third of the time, something from your LOOT bag too.
function goatEats(lv) {
  const run = st.run, opts = lv.tiles.filter(t => !t.safe && t.state === 'closed');
  if (!opts.length || candidates().length < 2) return;
  const t = pickR(opts, layerRng('goat'));
  lockTile(t, C.money, 'goat'); petSniff(t, 'goat'); Sound.jingle();
  setMsg('> the goat eats an ICE.', C.money);
  const bag = (run.loot || []).filter(s => s.n > 0 && !ITEMS[s.key].quest);
  if (bag.length && layerRng('goatloot')() < 0.33) {
    const s = pickR(bag, layerRng('goatwhat'));
    s.n--; if (!s.n) run.loot.splice(run.loot.indexOf(s), 1);
    setTimeout(() => setMsg(`> ...and your ${ITEMS[s.key].name.toLowerCase()}. goat.`, C.danger), 1300);
  }
}
// The EGG (gear): it hatches. A chick joins.
function hatchEgg() {
  const run = st.run, p = petRoll(run, 'egg', 'chick');
  Sound.buy(); flash(C.money, 0.12, 0.3);
  setTimeout(() => setMsg(`> it hatches! ${p.name} the chick.`, C.money), 450);
}
const hasChick = () => petsOf().some(p => p.kind === 'chick');   // (the EGG: not twice)
const petOf = () => { const ps = st.run && !st.run.ended ? petsOut() : []; return ps.length ? ps[0].p : null; };   // (any pet that's out: the first)
// Mirrored (facing left)
const PET_FLIP = { '(': ')', ')': '(', '/': '\\', '\\': '/', '<': '>', '>': '<', '[': ']', ']': '[', '{': '}', '}': '{' };
const petFlip = l => [...l].reverse().map(c => PET_FLIP[c] || c).join('');
// Their state, one each (not saved: they start fresh after a reload). Spread along the line to start. sleepy: how long
// you're idle before this one sleeps (staggered, so they don't all drop off at once). wokeAt: bumped awake.
function petS(i = 0) {
  const all = st.petS || (st.petS = []);
  while (all.length <= i) { const k = all.length; all.push({ x: clamp(3 + k * (PET_W + 3), 0, Math.max(0, L.wc - PET_W - 1)), dir: k % 2 ? -1 : 1, mode: 'walk', until: 0, sitUntil: 0, heartAt: 0, sniffX: null, sniffAt: 0, sleepy: 15000 + k * 4500, wokeAt: -1e9, plan: null }); }
  return all[i];
}

// You petted one: a heart and a little sound (the record counts it: there's a feat).
function petPet(i = 0) {
  const s = petS(i); s.heartAt = performance.now(); s.sitUntil = s.heartAt + 1500; s.wokeAt = s.heartAt;
  Sound.tick(); setTimeout(() => Sound.tick(), 90);
  floatText('<3', pxX(s.x + 3), pxY(s.y != null ? s.y - 1 : L.hc - 8), C.danger, 1.2);
  tally('pets');
}
// A pet sniffed out an ICE: it runs over under that node. who: 'goat' (the GOAT's lunch), else the COMPANION pet (or
// the first one there is).
function petSniff(t, who = null) {
  const ps = petsOf(); if (!ps.length || !t || !st.run || st.run.ended) return;
  let i = who ? ps.findIndex(p => p.kind === who) : ps.findIndex(p => p.kind === 'cat' || p.kind === 'dog');
  if (i < 0) i = 0;
  const s = petS(i), { tx } = tileOrigin(t);
  s.sniffX = tx; s.sniffAt = performance.now();
}
// A hacker came in: maybe a line about a pet (data/pets.js PET_LINES), about half the time.
function petHacker(h) {
  const ps = st.run && !st.run.ended ? petsOut().map(o => o.p) : []; if (!ps.length || Math.random() < 0.5) return;
  const p = pickR(ps, Math.random), pool = PET_LINES[h.id] || (h.side === 'bad' ? PET_LINES.rival[p.kind] : null);
  if (!pool) return;
  const line = pickR(pool, Math.random).replace(/\{pet\}/g, p.name).replace(/\{hk\}/g, hkName(h.id).toLowerCase());
  setTimeout(() => { if (petOf()) setMsg('> ' + line, C.accent); }, 2500);
}

// Drawn on the rule over the tray (y = the rule; its top line sits just above). In play and on the map.
function buildPet(ctx, y) {
  const out = st.run && !st.run.ended ? petsOut() : [];
  if (!out.length || (st.mode !== 'play' && st.mode !== 'map') || st.mp) return;
  const { now } = ctx, maxX = Math.max(1, L.wc - PET_W - 1), idle = now - (st.lastInput || now);
  const ps = out.map(o => o.p), ss = out.map(o => petS(o.i));   // (from here on, i is a place in ss: the ones out)
  // who's asleep this frame: idle past its own sleepiness, and not just bumped awake
  if (idle < 15000) for (const s of ss) s.curl = false;   // (you're back: nobody's curled up)
  const asleep = ss.map(s => (idle > s.sleepy || s.curl) && now - s.wokeAt > s.sleepy);
  ps.forEach((p, k) => petStep(ctx, y, p, k, ss, asleep, idle, maxX, out[k].i));
}
// One pet's frame: what it does, then it's drawn.
function petStep(ctx, y, p, i, ss, asleep, idle, maxX, gi = i) {
  const { now, put, addHit } = ctx, s = ss[i], look = PETS[p.kind] || PETS.cat;
  s.y = y;
  const beat = Music.beat && save.musicOn && Music.beat();
  const others = ss.filter((o, j) => j !== i), sleeper = ss.findIndex((o, j) => j !== i && asleep[j]);
  let frame, mode;
  if (s.sniffX != null && now - s.sniffAt < 2600) {   // COMPANION / the GOAT: run over, then look
    mode = 'sniff';
    const tx = clamp(s.sniffX, 0, maxX);
    if (Math.abs(tx - s.x) > 0.5) { s.dir = tx > s.x ? 1 : -1; s.x += s.dir * 0.6; frame = look.walk[Math.floor(now / 120) % 2]; }
    else frame = look.alert;
  } else if (now < s.sitUntil) { mode = 'happy'; frame = look.happy; }
  else if (asleep[i]) { mode = 'sleep'; frame = look.sleep; }
  else if (sleeper >= 0 && idle > 15000) {
    // one's asleep and you're still away: go and lie down next to it, or (now and then) bump it awake. Picked once a nap.
    const o = ss[sleeper];
    if (!s.plan || s.plan.of !== sleeper || s.plan.nap !== o.napAt) s.plan = { of: sleeper, nap: o.napAt, bump: Math.random() < 0.3 };
    const side = s.x < o.x ? -1 : 1, tx = clamp(o.x + side * (s.plan.bump ? PET_W - 3 : PET_W), 0, maxX);
    if (Math.abs(tx - s.x) > 0.4) { s.dir = tx > s.x ? 1 : -1; s.x += s.dir * 0.12; mode = 'walk'; frame = look.walk[Math.floor(now / 200) % 2]; }
    else if (s.plan.bump) { o.wokeAt = now; o.sitUntil = now + 1200; o.heartAt = now; s.wokeAt = now; s.dir = -s.dir; s.plan = null; Sound.tick(); mode = 'happy'; frame = look.happy; }   // bump: up you get
    else { s.wokeAt = -1e9; s.curl = true; mode = 'sleep'; frame = look.sleep; }   // curled up next to it
  }
  else if (beat && beat.ms > 0 && Math.floor(now / 9000) % 3 === 0) { mode = 'dance'; frame = look.dance[(((beatClock(now).n % 2) + 2) % 2)]; }   // (the beat count can be -1 just before a beat: keep it 0 or 1)
  else {
    if (s.mode === 'sit' && now < s.until) { mode = 'sit'; frame = look.sit; }
    else {
      if (s.mode === 'sit' || now > s.until) { s.mode = Math.random() < 0.3 && s.mode !== 'sit' ? 'sit' : 'walk'; s.until = now + (s.mode === 'sit' ? 2500 + Math.random() * 3000 : 4000 + Math.random() * 5000); }
      mode = s.mode;
      if (mode === 'walk') {
        // keep apart: about to walk into another one, turn back (most of the time: now and then they pass)
        const ahead = others.find(o => s.dir > 0 ? o.x > s.x && o.x - s.x < PET_W + 1 : o.x < s.x && s.x - o.x < PET_W + 1);
        if (ahead && !s.passing) { if (Math.random() < 0.9) s.dir = -s.dir; else s.passing = now + 2500; }
        if (s.passing && now > s.passing) s.passing = 0;
        s.x += s.dir * 0.05;
        if (s.x <= 0 || s.x >= maxX) { s.x = clamp(s.x, 0, maxX); s.dir = -s.dir; }
        frame = look.walk[Math.floor(now / 260) % 2];
      } else frame = look.sit;
    }
  }
  if (mode === 'sleep' && !s.napAt) s.napAt = now; else if (mode !== 'sleep') s.napAt = 0;
  if (mode !== 'sniff') s.sniffX = null;
  if (!frame) frame = look.sit;   // (never draw nothing: a missing frame used to stop the whole game)
  const x = Math.round(s.x), rows = s.dir < 0 && (mode === 'walk' || mode === 'sniff') ? frame.map(petFlip) : frame;
  // its own bg: it covers what it's over (the rule, the [$] loot bar, a low button: Greg, HAD3S playtest 2026-11-06)
  rows.forEach((l, k) => { const a = l.search(/\S/), b = l.length - l.trimEnd().length; if (a < 0) return;
    const w = l.length - a - b; if (ctx.cells) clearRect(ctx.cells, x + a, y - 1 + k, w, 1); ctx.bg(x + a, y - 1 + k, w, C.bg, 1); });
  rows.forEach((l, k) => put(x, y - 1 + k, l, mode === 'sleep' ? C.mid : C.bright, 'fx', false));
  if (mode === 'sleep') put(x + 7, y - 2 - (Math.floor((now + i * 350) / 700) % 2), 'z', C.mid, 'fx');
  if (mode === 'sniff' && now - s.sniffAt > 900) put(x + 3, y - 2, '!', C.accent, 'fx', true);
  if (now - s.heartAt < 900) put(x + 3, y - 2 - Math.floor((now - s.heartAt) / 300), '<3', C.danger, 'fx', true);
  addHit(x, y - 1, PET_W, 2, { kind: 'btn', id: 'pet' + (gi || ''), onTap: () => petPet(gi), noFocus: true });
}
