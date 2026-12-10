# Effects and audio: the plan

Greg asked for it on 2026-12-09, after HELLO WORLD went in (v16.85). It lists what to pull out of the cult fight into
the effects library, the effects we've talked about and not built, new effect ideas, and the same for sounds and
music. Everything here is **Claude's proposal for Greg to pick from**, unless it says Decided. The work, once picked,
goes in BACKLOG ("Effects and audio pass"). Once a piece is built, its design moves to its home: effects to
docs/EFFECTS.md, music to docs/MUSIC.md.

**Decided (Greg, 2026-12-09):** go in Claude's order (the pull-outs first). The cult fight's stages 1 and 2 share
one staged track, and stage 0 gets a calm one of its own. Drop in both stand-ins now: CATHEDRAL.EXE for the fight,
WHISPER NET for LIMBO's map. New effects: all of them (the HELLO WORLD four, ROLL, VHOLD, SCREEN TEAR, ROADMAP
HEAT, THE SIGIL'S PULSE, GHOST).

How the parts work today:
- **Effects:** the library is engine/fx.js (`FX`), its looks are data/fx.js (`FX_LOOKS`), and each has a card on the
  neon editor's FX tab. docs/EFFECTS.md.
- **Sounds:** engine/sound.js, about 90 named sounds built from two voices (`tone`, `noise`) plus chords and arps.
  No sound files. There's no editor tab for them.
- **Music:** made live by engine/music.js from data lines in data/music.js. `MUSIC_FOR` says where each track plays.
  A staged track (`stages: true`) plays section A, B or C as the game asks, switching at the next bar on a crash (the
  G0D fight's). docs/MUSIC.md.

## Effects

### 1. Pull out of the cult fight

Moved (2026-12-09): LIGHT-UP, WAVE, BREAK-UP, RING AND ZIP, SPARKS, TUMBLE, GATHER, COVER, DANGER PULSE and the
helper copies. How they work: docs/EFFECTS.md "The cult fight's effects, in the library". The candles, the shredder's
teeth, the wall's bricks and the cult's bench stay in the fight: they're its art and rules, not effects.

### 2. Talked about, not built yet

They're gathered from BACKLOG, EFFECTS.md and QUESTS.md. The ones already in BACKLOG stay there; this list is so
we see them together.
- **DIVINE's animated look,** like the RIPPED chips' glow (engine/deck.js `deckRipGlow`). And the DIVINE red
  shifted a little toward orange or purple.
- **The cult fight's intros and outros:** the vault door from stage 0 into stage 1, the altar parting or becoming
  the shredder, the shredder breaking into the wall's junk. They need a design first.
- **The cult fight's background** getting busier near a stage's end.
- **THE KILN's real game** (mockups first), and THE KILN's and ASHLAR's nodes as bigger art on the map.
- **The intro pass:** the logo decoding in, noise in the log, the map drawing in with static, a burst on the
  handshake.
- **G0D's mold** as a faint layer on the title. **G0D's eyes** in more places (the map, menus, the death screen).
  **G0D flashing in** on SECTOR CLEARED now and then.
- **Tics on the breach screen's** rival logo (it needs a text-board option).
- **The mask** used somewhere in the game: Greg names an area and an effect.
- **Rain, color cycling, dither fades** (no place yet).
- **Effects on the beat** (`Music.beat` is there).
- **The map, more alive:** the path lines lighting up, the continents lighting their borders.

### 3. New ideas (not talked about yet)

- **DIVINE DROP.** A DIVINE letter flies from the reward row, or from the node on THE ROADMAP, into your count. It
  would use ZIP.
- **ROADMAP HEAT.** Each step on THE ROADMAP leaves the link warm, then it cools back to the trail's red. PULSE
  already runs along lines.
- **THE KILN, firing.** The letters' rows shimmer sideways (heat haze), and embers rise (EMBER is in the library).
  Then it cools from red to dim, cracks run through the blocks (`╱╲` spreading), and they break away to show NPU.
- **THE BINDING.** When HIRAM falls and the NPU binds, G0D.exe's letters spiral into the chip (RING).
- **THE SOCKET.** When the NPU locks into the G0D socket, red pulses run out along the deck board's traces.
- **VHOLD.** A bright band rolls down the screen once, like an old TV losing hold: on CONNECTION TERMINATED, or a
  stage starting.
- **SCREEN TEAR.** On a big hit, a few rows of the frame slip sideways a cell for a frame or two. TEAR does it to
  logos; this does it to the whole frame.
- **ROLL.** Numbers roll to their new value like an odometer, rather than snap. INT already counts; credits, REP and
  DIVINE counts could roll too.
- **GHOST.** Things that move off the grid (the cult's words, flying letters) leave a dim copy a cell behind.
- **THE SIGIL'S PULSE.** ASHLAR's node on the map pulses with the music's beat, like a heartbeat.
- **GLOW** (Greg, 2026-12-10, from THE KILN mockups' THE SKY). A soft pulsing glow under a key letter, like each lit
  star's in docs/mockups/kiln_v2.html THE SKY (docs/LAYOUT.md "Color", glows). Not round 3's cell blocks. Sparingly.
- **LASER** (Greg, 2026-12-10, from THE KILN mockups' THE MOLD). A bright stream that shoots from a source into a cell
  as something is set there: a pour, a laser, a weld. Could fire at random too, as busy work on a machine.

## Sound

### 1. The cult fight's own sounds

The fight maps its 35 events onto sounds it borrows (engine/cultfight_view.js `cfOn`). Most of them work. These
would be better as sounds of its own, in a cult group in engine/sound.js:
- **G0D.exe's keys** (`g0dkey`, now `keyclick`): lower, a little detuned, a hint of G0D's voice. You'd hear it type
  under your own keys.
- **A password solved** (`seal`, the candles going out; now `lineOk` + `whoosh`): a soft puff, then a low bell.
- **The lock opening** (`open`, now `fanfare`): a heavy vault lock, clunks and a low brass swell. It leads into the
  vault door.
- **The cult filling a piece of their G0D** (`fill`, now `crunch`): a dark choir stab. They're building a god.
- **The swarm** (`swarm`, now `charge`): a hive buzz rising (`buzz` is there to start from).
- **The binding** (`bindword`, `bind`): each word plays a note of one chord, and the fifth word resolves it, like a
  hymn.
- **The corps on the stairs** (`step`, now `tick`): each step a little higher along the route.
- **Trapping tags in a row:** each one pitched a step higher, so a streak climbs.
- **HIRAM's voice** (`preach`, now `blip`): a chant, vowel sounds, like G0D's voice but sung. A letter of his attack
  word forming (`form`) is one chanted syllable. (`fire` is yours: your attack word swirling into its ring.)
- **Stage 2's attacks and defends** (Greg asked, 2026-12-09): yours: a defend word setting into the wall like a stone
  block, your attack word's ring whirring up, its zip a whistle speeding up, HIRAM hit (a crack, a body blow, his
  chant breaking off), a cancel a bright clash. His: the eye opening wetter and nastier than G0D'S EYE, its letter
  falling, a wall cell cracking into rubble, a round collapsing with a rumble, a key popping off and clattering, a
  loose key's rattle and its click back.
- **Events with no sound yet:** the cursor landing (the WAVE), a word coming on, the channel sliding, a word's time
  running low (a tick under the last seconds), the keyboard past half (a low hum under the red pulse), and the stage
  intros and outros.

In the fight's table since 2026-12-09 (Greg: "swap them over"; `won` keeps bossWin, which powers the music up): the `cult...` sounds in engine/sound.js (one for every event above
that has one; `cultTrap` climbs on its own when trapped tags come close together, `cultBindWord` climbs the hymn and
`cultBind` starts it over, `cultWon` resolves it), plus `cultLost`. On the SOUND tab. To swap one in: its line in
data/sounds.js (the SOUND tab does it). The events with no sound yet (the stairs, the cursor's WAVE, a word coming on,
the channel sliding, time running low, the keyboard past half, intros and outros) need events in the fight first.

**Stage 2's attack and defend, take 2 (Greg, 2026-12-09):** the attack should feel like charging up (the swirl), then
letting that energy go (the zip). Three pairs: a capacitor whine and a zap (1), the ring spinning up and flung (2), a
choir crescendo breaking into a stab (3). Each charge runs the ring's rise and spin (1.28s) and peaks where the zip
takes over. The defend word may go in a letter at a time (its letters sliding up from below): `cultBrickTap` (the brick,
smaller, 4 variants) or `cultStoneUp` (a stone grinding up and seating, 3 variants), and `cultWallSet` for the whole
word. Variants take a number, so a run of letters doesn't repeat.

### 2. A voice for each speaker

The callouts all use `Sound.talk` (POPS's blip). Give each speaker a voice: b0y, POPS, DIALUP, HIRAM. G0D has its own
already (`g0dVoice`). It fits the callouts in the cult fight, DIALUP's training and the quests.

Made (2026-12-09), not played yet: `talkB0y` (young, quick), `talkPops` (older, warmer), `talkDialup` (a modem
chirping), `talkHiram` (a low chanted vowel). Wiring needs the callouts to know who's talking (engine/callouts.js).

### 3. DIVINE and HELLO WORLD

Made (2026-12-09), not played anywhere yet: `divinePop`, `divineGain`, `divineKey`, `eyeOpen`, `npuSlot`,
`npuClick`, `npuDry` in engine/sound.js, one family: a low organ or choir in a dark minor with a flat second rubbing,
bells a little out of tune over it. They're on the SOUND tab for Greg to hear first.

- **The DIVINE pop on the rewards screen.** It's a bug of sorts: `popFx` (engine/textboard.js) maps a rarity to a
  pop level, and `divine` isn't in its table, so a DIVINE LETTER offer pops like a scrap one. Give it a sound of its
  own: a low organ or choir swell with a bell, a little out of tune.
- **A DIVINE letter gained** (LIMBO's pick, THE ROADMAP; now `loot`): its own short sting, the same family.
- **A DIVINE key at the WORKBENCH** (now `benchKey`): deeper, with a bell over it.
- **G0D'S EYE opening** (THE ROADMAP showing): a low hum swelling in.
- **The NPU:** slotting it into the G0D socket (a heavy lock, then a hum), spending a click (a tiny red tick),
  running dry (a dying whine).

### 4. THE KILN (Greg: at least its own sounds)

Made (2026-12-09), not played anywhere yet: `kilnIn` (step 0-8), `kilnFull`, `kilnFill`, `kilnFire` (seconds),
`kilnMade`, `kilnCharge`. On the SOUND tab.

Today it uses `slotIn`, `whoosh`, `buy` and confetti.
- **A letter going in:** a wet clay thud, pitched up a step for each of the 9.
- **A letter full (9 of 9):** a hiss.
- **FILL:** a run of thuds.
- **FIRE IT:** a furnace roar swelling for the firing's length, with ember crackles over it.
- **The NPU made:** a ceramic ting and a crack, then a low DIVINE chord.
- **A charge** (firing again with the NPU bound): a deep drink, then a rising tone.

### 5. A SOUND tab in the neon editor

Built (2026-12-09): the neon editor's SOUND tab. Every sound in labeled groups, PLAY ALL (one by one, showing which
is playing: Greg's ask), and the cult fight's table (data/sounds.js), swapped live. How it works: its help page.

## Music

### What plays now

- **The cult fight** has no track of its own. It falls through to the map's track: GRIDLOCK (TH3 W4LL has no map song).
  From the dev menu with no run, it's the menu's NIGHT RAIN.
- **THE KILN:** the map's track too.
- **LIMBO:** the map's track (it has no `mapSong`).
- **HELLO WORLD's cutscenes:** EVENT HORIZON, and PANTHEON for CUTSCENE 4 (data/quests.js `SCENE_MUSIC`).

### The cult fight

Greg's idea: one or two tracks, staged like the G0D fight, and maybe a calmer track of its own for stage 0.

Claude's pick:
- **Stage 0, THE PASSWORD, gets its own calm track.** It's a ritual by candlelight and a training stage. Slow (80 to
  90 bpm), organ and choir, a two-note chant like WHISPER NET's, a heartbeat kick or no drums. Its level climbs a
  step with each password solved. Names: VESPERS, CANDLEMASS.
- **Stages 1 and 2 share one staged track:** A for THE REAPING, B for HIRAM, and C for HIRAM's last third, or the
  binding. One track means the move from stage 1 to 2 feels like the same fight getting worse, the way the G0D
  fight's does. Organ and choir over industrial techno. ASHLAR and HIRAM are Masonic names, so: THE THIRD DEGREE,
  SQUARE AND COMPASS.
- **A stand-in till it's written:** CATHEDRAL.EXE (136 bpm, off-beat organ, choir; Greg gave it ★★★★ and "maze
  maybe", and it plays nowhere). It's one line in `MUSIC_FOR`.
- **How it moves:** stage 1's corruption pushes the urgency up; stage 2's loose keys too. While a story card holds
  the fight, the music drops low. A loss goes quiet as the G0D fight's does.
- Two tracks for stages 1 and 2 also works, if Greg wants HIRAM to have a theme of his own.

### THE KILN

Claude's pick: a short ambient track, with no drums, like NIGHT RAIN: a low drone, a few bells. It plays low while you
fill and swells while it fires. It's one data line plus a check in engine/boot.js. Or, cheaper: the map's track turned
low, with a furnace sound under it.

### LIMBO and TH3 W4LL's maps

Each is one line, the seed's `mapSong` (engine/seeds.js).
- **LIMBO:** something eerie and lost. WHISPER NET (a two-note chant, picked heartbeat, breaths) fits, or CODEX.
- **TH3 W4LL:** stage 0's track, low, so the cult's music starts on the wall, before the door.

## Order (Claude's pick)

1. **The pull-outs** (Effects 1): no change to how anything looks, checked frame by frame the way the cutscenes
   were when the library began.
2. **The SOUND tab,** then **the sounds:** DIVINE and THE KILN first (Greg's asks), then the cult fight's own, then
   the voices.
3. **Music:** the stand-ins first (CATHEDRAL.EXE, WHISPER NET: one line each, to hear it in place), then the new
   tracks.
4. **The new effects** Greg picks, starting with HELLO WORLD's: DIVINE DROP, THE KILN's firing, THE BINDING, THE
   SOCKET.
