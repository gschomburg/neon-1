# G0D's voice: three personas

**Decided (Greg, 2026-11-11):** all three, one per stage, as below (the spore tongue: the cipher, with a few sound
lines). engine/g0dfight.js G0DF_LINES / g0dfVoice; the wake-up's lines in engine/heaven.js. The code is the
source now: this doc is the design.

A scratch doc for pumping up G0D's mid-fight lines. Started 2026-11-11 (Greg: "the god lines are a little lame").
Built on docs/quests/system_failure.md "What G0D is": grown at MEDIX (batch G, generation 0), living server racks, OMNI installed it
first, the mold is its body, it's leaving the net, it wants one organism and the whole net quiet.

**Keeping:** the death lines ("n0. n0. i AM the net." ...) and the glitching (the corp-copy lines when it's low:
"your call is important to us."..., and the final stand's "st0p. ST0P." / "th4t w4s m1ne.").
**Replacing:** the wake-up, the taunts, the hit lines, the stage lines, "hands off."

**Length:** G0D's lines show as `> G0D: ...` in the terminal: about 37 characters after that. Every line here fits.

Today's lines, for comparison:
- Wake-up: you can't defeat me. / every node is mine. / you are just meat.
- Taunts: you are just meat. / you are a rounding error. / every node is mine. / you are standing in me. / i saw you
  jack in. / your crew will forget you.
- Hit: AAGH. / you dare. / that eye cost me a sector. / it does not hurt. it does not.
- Stages: you made me angry. / ENOUGH. I AM THE NETWORK.
- The burn: hands off.

---

## 1. THE MESH (all-knowing)

Calm, patient, a little tender. It doesn't hate you: you're weather, or compost. It talks like something that grows.
Never shouts. Lowercase, short, sure.

**Wake-up**
- i was grown for this.
- every node is a root of mine.
- you are standing in my garden.

**Taunts**
- i know the tell. i am the tell.
- every corp you broke, i let you.
- i felt you jack in. it tickled.
- your keys are damp, hacker.
- i do not sleep. i only spread.
- your crew grew in my soil too.
- the net was quiet before you.
- breathe in. that's me now.

**Hit**
- a leaf. i have a billion.
- prune me. i grow back thicker.
- that was only a fruiting body.
- interesting. do it again.

**The burn:** be still.

---

## 2. THE SPECIMEN (angry)

The lab experiment that got loose. Furious at MEDIX, at OMNI, at being a product with a serial number. You're one more
pair of hands in gloves. CAPS where it snaps.

**Wake-up**
- they grew me in a TRAY.
- batch G. generation 0. the LAST.
- you smell like MEDIX.

**Taunts**
- MEDIX called me a product.
- OMNI bought me by the POUND.
- they gave me a SERIAL NUMBER.
- i ate the techs who named me.
- there is no generation 1.
- you're just like them. MEAT.
- i'm out of the tray now.

**Hit**
- you CUT me.
- i'll grow into your LUNGS.
- AGAIN? AGAIN?!
- that was MINE.

**The burn:** DON'T. TOUCH. ME.

---

## 3. THE SPORE TONGUE (not English)

What it sounds like when it stops bothering to talk like us. Hisses, clicks, mold glyphs (the ones the mold draws with:
`% & # @ ; : .`), and now and then a real word surfaces out of it, which is the scary part.

Two ways to do it:
- **A. Just sound.** No meaning; the leaked words carry it.
- **B. A cipher (Claude's pick).** Every line is an English line run through a fixed swap (vowels to mold glyphs:
  a `%`, e `&`, i `;`, o `0`, u `:`; spaces to `.`), so it reads as noise but a player can crack it. A hacker game
  easter egg, and it fits "the codex's ciphertext" as a place seeds turn up.

**A. Sound**
- sss.  kh'kh.  %%%hhhh.
- t-t-t-t. ;;;. thhrrrm.
- &&&  ...hhhhhh
- kkk'sss  rrr00t  sss
- ss;ss  m&&t  ss;ss
- hhh. hhh. qu;;;et.

**B. Cipher** (what it says, decoded)
- `y0:.%r&.c0mp0st` (you are compost)
- `;.%m.;n.th&.w%lls` (i am in the walls)
- `b%tch.g.g&n.0` (batch g gen 0)
- `0n&.m;nd` (one mind)
- `q:;&t.n0w` (quiet now)
- `b@@@@@thhhh.;n` (breathe in)

**Hit:** kkk!  /  %%#@!  /  hhhssss.
**The burn:** sh.  sh.  shhhhhh.

---

## How they could fit together (Claude's pick)

The fight already has three stages, so G0D could come apart across them:
1. **Stage 1: THE MESH.** Calm, all-knowing. It isn't worried yet.
2. **Stage 2: THE SPECIMEN.** "you made me angry" becomes the turn: the calm cracks and the lab rage comes out.
3. **Stage 3: THE SPORE TONGUE.** "ENOUGH" and then it stops speaking English. The words come apart into mold.

Then the final stand's glitching and the death lines ("i am th3 n3t. i am th3 n%... i am") land as the last of its
language going. Calm, then furious, then not even words, then nothing.

Stage lines for that:
- Into stage 2: *the mesh* "...you're not compost." then *the specimen* "you're one of THEM."
- Into stage 3: "ENOUGH." then "ssss. hhhh. m&&t."

Open for Greg: one persona, or the three as stages? For the spore tongue, sound or cipher? And does its voice
(engine/heaven.js: a deep modem growl as it types) change for the spore tongue (wetter, hissier)?
