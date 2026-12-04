// tools/checks/tests/snk_fx.js: SNEAKERNET on the game's effects library (its effects pass, step 1, Greg 2026-11-29;
// docs/notes/2026-11-29-sneakernet-effects-survey.md): SCRAMBLE (ECHO), SWEEP (LOADING), BOOM, BREATHE, and its DENY
// shake through the game's. Also the FX tab's show for them (engine/editor.js fxsnk). Run by tools/test.js.
module.exports = { name: 'snk_fx', query: 'editor=1&nointro=1', body: `
  await settle();
  const D = () => __demo, errs = () => (window.__errs || []).length;
  save.snk = { help: 1 }; save.snkOpen = true; persist();
  // the effects on their own
  { const a = FX.scramble('AB12', 3, 4, 7), many = new Set();
    for (let n = 0; n < 40; n++) many.add(FX.scramble('AB12', 3, 4, n).toUpperCase());
    check(a === FX.scramble('AB12', 3, 4, 7) && /^[AB0-9]$/i.test(a), 'SCRAMBLE: steady for a step, from the word: ' + a);
    check(many.size > 2, 'SCRAMBLE: new marks as the steps go: ' + [...many].join('')); }
  check(FX.sweepOn(0.2, 0, 36) && !FX.sweepOn(0.2, 35, 36) && FX.sweepOn(0.5, 35, 36) && !FX.sweepOn(0.9, 0, 36) && !FX.sweepOn(1, 5, 36), 'SWEEP: in from the left, all of it, out from the left');
  { const out = [], on = FX.boom(100, (dx, dy, ch, c) => out.push([dx, dy, ch, c]), n => n);
    check(on && out.length === 8 && out[0][2] === FX_LOOKS.boom.ch && out[0][3] === FX_LOOKS.boom.col, 'BOOM: 8 marks, its first color');
    check(!FX.boom(FX_LOOKS.boom.ms + 1, () => {}), 'BOOM: over after its ms'); }
  check(Math.abs(FX.breathe(0) - 0.5) < 1e-9 && Math.abs(FX.breathe(FX_LOOKS.breathe.period / 4) - 1) < 1e-9, 'BREATHE: a wave on its period');
  // in a run: ECHO, LOADING and a boom draw with no errors; DENY shakes the game's screen, side to side
  snkOpen('FXSEED7'); await sleep(300); D().pickLoadout(); await sleep(150);
  const e0 = errs();
  D().givePassives(['NPM']); await sleep(150);
  D().givePassives(['NPW']); D().replayLoad(); await sleep(300);
  D().boom(D().S.x + 2, D().S.y); await sleep(200);
  check(errs() === e0, 'ECHO, LOADING and a boom draw without errors');
  const t0 = shakeFx.t0; D().deny('no.'); await sleep(30);
  check(shakeFx.t0 > t0 && shakeFx.style === 'no', 'DENY: the game shakes, side to side');
  SNK.stop(); await sleep(100);
  // the FX tab's show for them
  for (const key of ['echo', 'loading', 'boom']) {
    window.postMessage({ to: 'neon-game', type: 'test', act: 'fxsnk', key }, '*'); await sleep(600);
    check(st.snk && D().S && errs() === e0, 'the FX show: ' + key);
  }
  check(D().S.passives.includes('NPW'), 'the LOADING show: LOADING on');
  SNK.stop(); await sleep(100);
  // the juice pass (step 2, Greg 2026-12-04): SWEEP's edge, ECHO SCAN, ZZZ, DRILL
  check(FX.sweepNear(0.1, Math.floor(0.1 / FX_LOOKS.sweep.fill * 36) - 1, 36) > 0 && FX.sweepNear(0.1, 0, 36) === 0 && FX.sweepNear(0.5, 10, 36) === 0, 'SWEEP: churns just inside its moving edge, not while it holds');
  { const P = FX_LOOKS.echoscan, mid = P.period * 7 + P.ms * 0.5, a = FX.scan(mid, 5, 0, 23), b = FX.scan(mid, 5, 22, 23);
    check(a.n === b.n + 1 && FX.scan(P.period * 7 + P.ms + 50, 5, 22, 23).n === a.n, 'ECHO SCAN: rows the front has passed are a step on; then all of them');
    let glitched = 0; for (let x = 0; x < 36; x++) for (let y = 0; y < 23; y++) if (FX.scan(mid, x, y, 23).glitch) glitched++;
    check(glitched > 0 && glitched < 36 * 4, 'ECHO SCAN: glitch characters near the front only (' + glitched + ')'); }
  { const zs = []; FX.zzz(1234, 3, (dx, dy, ch, ink, sc, a) => zs.push([dx, dy, ch, sc, a]));
    check(zs.length === FX_LOOKS.zzz.count && zs.every(z => z[1] < 0 && z[1] > -FX_LOOKS.zzz.rise - 0.5 && z[2] === FX_LOOKS.zzz.ch && z[4] >= 0 && z[4] <= 1), 'ZZZ: little z\\u2019s above the sleeper, fading'); }
  { const Dr = FX_LOOKS.drill, marks = t => { const o = []; FX.drill(t, 4, true, (i, dx, dy, ch) => o.push([i, dx, dy, ch]), i => o.push([i, 'wall'])); return o; };
    const early = marks(Dr.step * 2.5), late = marks(Dr.step * 4 + Dr.blow * 0.5);
    check(early.filter(m => m[1] === 'wall').length === 2 && early.some(m => m[3] === '━'), 'DRILL: the beam reaches out a cell at a time, the wall ahead of it');
    check(late.some(m => Dr.blocks.includes(m[3])) && late.some(m => m[3] === Dr.bit), 'DRILL: then it blows out, blocks and bits');
    check(!FX.drill(Dr.step * 4 + Dr.blow + 1, 4, true, () => {}, () => {}), 'DRILL: over after its time'); }
  check(FX.heartbeat(0) && !FX.heartbeat(150) && FX.heartbeat(FX_LOOKS.heartbeat.gap + 10), 'HEARTBEAT: two quick blinks');
  // your @'s statuses (batch 8a, Greg 2026-12-04): each on its own channel, so they stack
  { let S, f, T, ST = FX_LOOKS.status, plant = null, half = null, open = null;
    for (let s = 0; s < 12 && !(plant && half && open); s++) { snkOpen('MESEED' + s); await sleep(300); D().pickLoadout(); await sleep(100);
      S = D().S; f = S.floors[S.fi]; T = (x, y) => (f.t[y] || [])[x]; plant = half = open = null;
      for (let y = 1; y < f.t.length - 1; y++) for (let x = 1; x < f.t[0].length - 1; x++) {
        const near = [-1, 0, 1].some(j => [-1, 0, 1].some(i => (i || j) && 'd=j'.includes(T(x + i, y + j) || ' ')));
        if (!plant && T(x, y) === 'g') plant = [x, y];
        if (!half && T(x, y) === '.' && near) half = [x, y];
        if (!open && T(x, y) === '.' && !near) open = [x, y]; }
      if (!(plant && half && open)) SNK.stop(); }
    const at = ([x, y]) => { S.x = x; S.y = y; S.inDuct = false; };
    S.uniform = 0; S.cloak = 0; S.int = S.intMax;
    if (plant) { at(plant); check(D().meLook(0).lit === ST.full && D().meLook(0).me === '@', 'full cover: the @ dim'); } else check(false, 'a seed with a plant');
    if (half) { at(half); const m = D().meLook(0); check(m.cov === 'half' && m.lit === ST.half, 'half cover: a little dim'); } else check(false, 'a cell by a desk or a bench');
    if (plant) { at(plant); S.uniform = 9; const m = D().meLook(0); check(m.me === 'P' && m.lit === ST.full, 'UNIFORM in full cover: a P, and still dim (they stack)'); }
    S.uniform = 2; check(D().meLook(0).me === 'P' && D().meLook(ST.flip).me === '@', 'UNIFORM running out: it flips between P and @');
    S.uniform = 0; S.cloak = 3; if (open) at(open); { const a = D().meLook(0).lit, b = D().meLook(FX_LOOKS.breathe.period / 4).lit; check(a < 1 && b < 1 && a !== b, 'CLOAK: dim, pulsing'); }
    S.cloak = 0; S.int = 1; check(D().meLook(0).beat && !D().meLook(150).beat, 'at 1 INT: the heartbeat');
    S.int = S.intMax;
    // patrols' states (batch 8b): in their own cell, swapping on time
    { const p0 = f.pats.find(p => !p.dead && !p.guard && !p.sysop), P = FX_LOOKS.patrols, U = (o, t) => D().unitLook(Object.assign({}, p0, { chase: 0, stun: 0, ko: 0, blind: 0, tagged: false, sawT: null }, o), t);
      if (!p0) check(false, 'a patrol'); else {
        const g0 = U({}, 0).ch;
        check(!U({}, 0).bg && U({}, P.swap).ch === g0, 'patrolling: plain, no swap');
        check(U({ chase: 5, sawT: S.turn }, 0).chasing && U({ chase: 5, sawT: S.turn }, 0).ch === g0 && U({ chase: 5, sawT: S.turn }, 0).bg, 'chasing (it saw you this turn): a danger wash');
        const s0 = U({ chase: 5, sawT: S.turn - 2 }, 0), s1 = U({ chase: 5, sawT: S.turn - 2 }, P.swap);
        check(s0.searching && s0.ch === g0 && s1.ch === '?' && s1.bg, 'searching: its letter swaps with a ?, on a wash');
        check(U({ stun: 2 }, 0).ch === g0 && U({ stun: 2 }, P.swap).ch === '*', 'stunned: its letter swaps with a *');
        check(U({ ko: 3 }, 0).ch === 'z' && U({ dead: true }, 0).ch === 'x', 'asleep z, out x');
        check(U({ chase: 5, sawT: S.turn }, P.swap).ch === '!', 'chasing: its letter swaps with a ! (Greg: in the cell)');
        const turner = Object.assign({}, p0, { chase: 0, stun: 0, ko: 0, blind: 0, loop: false, back: null, i: p0.path.length - 1, d: 1, beat: 1 })   // (PAT_PACE 2: it steps next turn);
        { const a = D().unitLook(turner, 0), b = D().unitLook(turner, P.swap); check(a.turning && a.ch === g0 && '►◄▲▼'.includes(b.ch), 'the turn warning: in its cell, an arrow the way it will face (' + b.ch + ')'); } } }
    // CAMs: the same look as a patrol that sees you; off: glitching; back on: decrypting
    { const c0 = f.cams[0], P = FX_LOOKS.patrols, E = FX_LOOKS.emp, CL = (o, t) => D().camLook(Object.assign({}, c0, { dead: false, off: 0, seen: 0, backT: 0 }, o), t);
      if (!c0) say('no CAM on this floor'); else {
        const seen = CL({ seen: 1 }, P.swap), plain = CL({}, 0);
        check(seen.ch === '!' && seen.bg && CL({ seen: 1 }, 0).ch === plain.ch, 'a CAM that has seen you: a danger wash, swapping with a !');
        check(!CL({}, P.swap).bg && CL({}, P.swap).ch === plain.ch, 'a CAM that has not: plain');
        check(CL({ off: 3 }, E.glitch).ch === E.set[0], 'off: it glitches');
        check(CL({ backT: 1000 }, 1000 + E.decrypt / 2).col === C.mid, 'back on: it decrypts back in'); } }
    // the ring (EMP), a trap's pop
    { const ms = []; check(FX.ring(FX_LOOKS.emp.ms / 2, 3, (dx, dy, ch) => ms.push([dx, dy, ch])) && ms.length > 4 && ms.every(m => FX_LOOKS.emp.set.includes(m[2])), 'EMP: a ring of marks');
      check(!FX.ring(FX_LOOKS.emp.ms + 1, 3, () => {}), 'EMP: over after its time'); }
    SNK.stop(); await sleep(100); }
  // the GRAPPLE (batch 8d): the line shoots out, then you zip along it, easing in and out
  { snkOpen('GRSEED'); await sleep(300); D().pickLoadout(); await sleep(100);
    const S = D().S, f = S.floors[S.fi], T = (x, y) => (f.t[y] || [])[x], G = FX_LOOKS.grapple; let spot = null;
    for (let y = 1; y < f.t.length - 1 && !spot; y++) for (let x = 1; x < f.t[0].length - 5 && !spot; x++)
      if ([0, 1, 2, 3, 4].every(i => T(x + i, y) === '.') && !f.pats.some(p => p.y === y && p.x >= x && p.x <= x + 4)) spot = [x, y];
    if (!spot) check(false, 'a run of floor to GRAPPLE along'); else {
      const e1 = errs(); S.x = spot[0]; S.y = spot[1]; S.gear = [{ key: 'grapple', n: 1 }];
      D().grapple(1, 0); await sleep(20);
      check(S.grappleFx && S.slide && S.slide.ease === 'inout' && S.slide.t > performance.now() - 20 + G.shoot - 40 && S.x > spot[0], 'GRAPPLE: the line first, then the zip, easing in and out');
      await sleep(G.shoot + G.zip + 150);
      check(!S.grappleFx && errs() === e1, 'GRAPPLE: done, no errors'); }
    SNK.stop(); await sleep(100); }
  // used and unused (batch 8e): a used station starts fading when it's drawn; a solved CAPTCHA decrypts open
  { let done = false;
    for (let s = 0; s < 15 && !done; s++) { snkOpen('STSEED' + s); await sleep(300); D().pickLoadout(); await sleep(100);
      const S = D().S, f = S.floors[S.fi], st0 = f.stations && [...f.stations.entries()][0];
      const cp = f.captcha && [...f.captcha.entries()][0];
      if (st0 && cp) { done = true; const e1 = errs();
        const [sx, sy] = st0[0].split(',').map(Number), [cx, cy] = cp[0].split(',').map(Number);
        f.seen[sy][sx] = true; f.seen[cy][cx] = true; st0[1].used = true; cp[1].locked = false; (f.open = f.open || new Set()).add(cp[0]);
        await sleep(120);
        check(st0[1].usedT > 0, 'a used station: its fade starts when it\\u2019s drawn');
        check(cp[1].openT > 0, 'a solved CAPTCHA: its decrypt starts');
        await sleep(FX_LOOKS.stations.fade + 100); check(errs() === e1, 'stations and the CAPTCHA drew, no errors'); }
      SNK.stop(); await sleep(80); }
    check(done, 'a seed with a station and a CAPTCHA on F1'); }
  // 8f, the HONEYPOT, INT lost (Greg, 2026-12-04)
  { snkOpen('HPSEED'); await sleep(300); D().pickLoadout(); await sleep(100);
    const S = D().S, f = S.floors[S.fi], e1 = errs(), H = FX_LOOKS.honeypot;
    // DARTS with nobody in range: no throw, not spent (it was: a comment had swallowed the check)
    for (const p of f.pats) p.dead = true;
    S.gear = [{ key: 'darts', n: 2 }]; D().useGear('darts'); await sleep(50);
    check(errs() === e1 && S.gear[0].n === 2, 'DARTS, nobody in range: not spent, no error');
    for (const p of f.pats) p.dead = false;
    // the HONEYPOT: its L grows, turns into an M, settles; a sound of its own
    const T = (x, y) => (f.t[y] || [])[x]; let c = null;
    for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1], [2, 0], [-2, 0]]) if (!c && T(S.x + i, S.y + j) === '.') c = [S.x + i, S.y + j];
    if (!c) check(false, 'a free cell by you'); else {
      const m0 = f.pats.length; D().wakeMimic(c[0], c[1]); await sleep(30);
      const m = f.pats[f.pats.length - 1];
      check(f.pats.length === m0 + 1 && m.mimic && m.wakeT, 'HONEYPOT: it wakes');
      const a = D().unitLook(m, m.wakeT + 10), b = D().unitLook(m, m.wakeT + H.ms * 0.5), z = D().unitLook(m, m.wakeT + H.ms + 10);
      check(a.ch === 'L' && b.ch === 'M' && b.sc > 1.3 && !z.sc && z.ch === 'M', 'HONEYPOT: its L grows into the M, then settles');
      check(typeof SNK.makeSound({ synth: { tone() {}, noise() {} } }).SFX.honeypot === 'function', 'HONEYPOT: a sound of its own'); }
    // INT lost: its #s fall off (the game's burst), no errors
    S.int = Math.max(2, S.int); const i0 = S.int; S.int -= 1; await sleep(80);
    check(S.intShown === i0 - 1 && errs() === e1, 'INT lost: the HUD takes it in, no errors');
    // smoke drifting draws
    f.smoke = new Map([[S.x + ',' + S.y, 3]]); await sleep(80);
    check(errs() === e1, 'SMOKE drifts, no errors');
    // a crate's slide, done and out of sight: it goes (one left over kept the floor repainting)
    f.crateSlide = new Map([['0,0', { x: 0, y: 0, t: performance.now() - 5000 }]]); await sleep(80);
    check(f.crateSlide.size === 0, 'a finished crate slide is cleared, seen or not');
    SNK.stop(); await sleep(100); }
  // sound round 2: each new thing plays its own sound (stand-ins record which)
  { const snd = SNK.makeSound({ synth: { tone() {}, noise() {} } }), heard = [];
    for (const k of Object.keys(snd.SFX)) snd.SFX[k] = () => heard.push(k);
    const base = { seed: 'x', fi: 0, x: 1, y: 1, int: 3, alerts: 0, heat: 0, trip: 0, payN: 0, loot: 0, chips: 0, ko: 0, gear: 3, doors: 0, used: 0, mimics: 0, drill: 0, emp: 0, grapple: 0, dart: 0, pops: 0, crush: 0, captchas: 0, cover: null, uniFlip: false };
    const hears = (o, k) => { heard.length = 0; snd.reset(); snd.watch(base); snd.watch(Object.assign({}, base, o)); return heard.includes(k); };
    check(hears({ drill: 5, drillN: 3, gear: 2 }, 'drill') && !heard.includes('gear'), 'sound: the DRILL, not the plain tool sound');
    check(hears({ emp: 5, gear: 2 }, 'emp') && hears({ grapple: 5, gear: 2 }, 'grapple') && hears({ dart: 5, gear: 2 }, 'dart'), 'sound: EMP, GRAPPLE, DART');
    check(hears({ pops: 1 }, 'pop') && hears({ crush: 1, pops: 1 }, 'press') && !heard.includes('pop'), 'sound: a trap pops; THE PRESS thuds (not a pop)');
    check(hears({ captchas: 1, doors: 1 }, 'captcha') && hears({ cover: 'full' }, 'cover') && hears({ uniFlip: true }, 'uniform'), 'sound: a CAPTCHA, cover, the UNIFORM running out');
    check(hears({ mimics: 1, int: 1 }, 'honeypot') && !heard.includes('hurt'), 'sound: THE HONEYPOT over the hurt');
    check(typeof Sound.lines === 'function', 'sound: the line wipe has its own'); }
  // in a run: a DRILL and a sleeper draw with no errors
  { let spot = null;
    for (let s = 0; s < 20 && !spot; s++) { snkOpen('LABDRILL' + s); await sleep(250); D().pickLoadout(); await sleep(100);
      const f = D().S.floors[D().S.fi], T = (x, y) => (f.t[y] || [])[x];
      for (let y = 1; y < f.t.length - 1 && !spot; y++) for (let x = 1; x < f.t[0].length - 1 && !spot; x++) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]])
        if (!spot && T(x, y) === '.' && !f.halls.has(x + ',' + y) && T(x + i, y + j) === '#' && T(x + i * 2, y + j * 2) === ' ' && f.halls.has((x + i * 3) + ',' + (y + j * 3))) spot = { x, y, i, j };
      if (!spot) SNK.stop(); }
    check(spot, 'a seed with a wall to drill');
    if (spot) { const e1 = errs();
      D().S.gear = [{ key: 'drill', n: 2 }]; D().S.x = spot.x; D().S.y = spot.y; D().useGear('drill'); D().act(spot.i, spot.j); await sleep(60);
      check(D().S.drillFx && D().S.drillFx.cells.length >= 1, 'the DRILL: its beam starts');
      const p = D().S.floors[D().S.fi].pats.find(p => !p.dead); if (p) { p.ko = 5; p.x = D().S.x; p.y = D().S.y + 1; }
      await sleep(FX_LOOKS.drill.step * 6 + FX_LOOKS.drill.blow + 200);
      check(!D().S.drillFx && errs() === e1, 'the DRILL and a sleeper\\u2019s z\\u2019s drew, no errors');
      SNK.stop(); await sleep(100); } }
` };
