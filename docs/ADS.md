# Fake ads: idea list

Parody ads for the game: the corps selling themselves, plus anything else that's funny. Nothing here is
built yet. Add freely; mark where an idea came from. Lines marked *(Claude)* are my drafts for you to
keep, change or cut. The screen is 36 columns wide, so short copy works best.

## Built (v13.05)

- **The user, 2026-10-26: the two built ads are good. More ads to come** (pick from the ideas below when we get to it).
- **v13.61 (2026-10-27): 15 more**, drafted by Claude from the ideas below (the user asked for 15): SPONSORED STORIES 2
  (chumbox), GUNMETAL SMARTGUN 9 (guns), MEDIX CHROME CLINIC (cyberware), NORDVEIL VPN (2 screens), GO AD FREE,
  QUEENS OF KALDOR (fantasy game, 2 screens: the pitch, then a 4x4 grid "find the real one, my lord."), OMNINET
  ONLINE (the floppy), LUCKEEZ SPORTSBOOK (gambling), NeoN+2 ("coming 2020"), MEGAMART, BURGERTRON, RYDR, STREAMFLIX
  (2 screens: "are you still watching? we are."), SPARKD (dating: "someone in your area wants to breach you"),
  OMNI//CORE PREMIUM. 17 ads. All in dist/data/ads.js; the neon editor's **ads** tab shows each one as text and puts it
  up in the game. Still not built: ads that do something (free trials, secret ads), AD BLOCKER, the leaderboard ad.
- **2026-11-25 (Greg): 4 more, the world's tech**, drafted by Claude. 21 ads.
  - **CUBICLE 95:** "still on OFFICEVERSE? that's so 1994." The office of the future, now with WALLS (ceilings in 96).
    OFFICEVERSE is SYSOP's walk-round office from SNEAKERNET (docs/SNEAKERNET.md).
  - **CUBICLE SERIES XS ONE** (2 screens): the upgrade off CUBICLE 95 you can't say no to, after the console names and
    the forced OS upgrades. "your deck is COMPATIBLE", support ends TONIGHT, it needs a chip you lack; then a restart
    1 of 14 and UPGRADE NOW / UPGRADE TONIGHT / remind me in 1 hour ("we will remind you every hour").
  - **NVY KESSLER:** NVY (the graphics-card corp idea, docs/BACKLOG.md §7) and its KESSLER deck line. "is your deck
    a mk IV? how embarrassing." The KESSLER mk V: 9 more sockets, chips and power sold separately, the mk VI next
    month; "green with NVY." The trade-in is 0cr, "try the other 3 letters" (the rival, an AMD nod). (THE DECK,
    docs/DECK.md.)
  - **CHIP OF THE MONTH CLUB:** a new chip a month, you don't choose, "it might be legendary*" (*a common, needing 3
    power; you have 2). Cancelling is by fax.

The ad box and two ads: **SPONSORED STORIES** (chumbox) and **VIRUSHIELD PRO** (antivirus, two screens). Adding an ad = its
screens in `dist/data/ads.js` (30 wide, up to 18 lines; block letters with `adBig`). How often / when: `AD_CFG` in
`dist/engine/ads.js`. Not yet: ads that do something when tapped (free trials, secret ads), AD BLOCKER.

## Where ads could show up

- **Interstitials** between parts of a run: after a boss, or on the way into a safehouse or black market.
- **Ads for the game's own corps** (most of the list below).
- A **corp built around ads**: pop-ups and banners over the board (see the archived SPEC §17 (docs/archive)).
- *(Claude)* A banner strip on the map screen, or a "sponsored" line on the loading / layer messages.
- *(Claude)* A "skip ad in 5..." button that does something (or doesn't).

## The main style: spammy "sponsored stories" (the user, 2026-10-22)

A lot of the ads should be like the junk at the bottom of news sites (the "chumbox"): fake news stories
that are really ads, and open-ended clickbait ("4 things that are killing you"). The look: a block of
2-4 tiles, each a crude little picture plus a headline, a tiny `sponsored` / `promoted by` line, and a
made-up source name. Never says what it's selling.

*(Claude)* Format ideas:
- A tile = a tiny ASCII thumbnail (a face, a hand, a "before / after", a red circle around something) and a
  1-2 line headline. Source line like `PROMOTED BY HEALTHTRUTHS DAILY`.
- Shows on the reward screen or between corps, under a `SPONSORED STORIES` header, 2 or 4 at a time.
- Tapping one does nothing, or opens a fake article that's one line long, or costs 1cr.

The user's headlines:
- "is your dog in danger?"

*(Claude)* Headline drafts (mixing game-world jokes and plain clickbait):
- "4 things that are killing you (number 3 is your integrity)"
- "runners hate him: local man finds the real node every time"
- "doctors are stunned by this one weird ICE trick"
- "you won't believe what this OMNI//CORE sysadmin looks like now"
- "the BURGERTRON menu item employees won't eat"
- "if you own a 4x4 grid, you need to read this"
- "this hacker deleted her trace. what happened next is shocking"
- "the 7 worst corps to breach in 2026 (#4 will surprise you)"
- "seniors in your sector are getting free firewalls"
- "MEGAMART is ending this tomorrow"
- "throw out your mods now: here's why"
- "what your favorite glyph says about you"
- "the one thing LEDGER TRUST doesn't want you to know about debt"
- "she thought it was a decoy. she was wrong."
- "20 runners who flatlined too soon"
- "your sector's top-rated safehouse (it's not what you think)"

## Secret ads: hidden quests (the user, 2026-10-22)
- **Ads you can actually buy from** (the user, meat notes 2026-10-26): e.g. buy a puppy item for a quest.

Most ads do nothing when you tap them (that's the joke). But **one particular ad, if you actually tap it,
gives you something special**. Or it needs a combination: **own a certain mod, and when a certain ad shows
up, tap it** to trigger something, like an extra EXOTIC mod. A hidden quest, the kind players whisper about.
It joins the **nuke quest** (the archived SPEC §17 (docs/archive), "Remove a corp from the run": a nuked or removed corp's node stays on
the map, and going there starts a strange hidden quest line).

*(Claude)* ideas to react to:
- The secret ad looks almost like the others, with one tell (a headline that's slightly off, a source
  name that's a corp you've beaten, a thumbnail that's a real node's glyph).
- Mod + ad pairs: KEYLOGGER + an ad whose headline is a password; CIPHER's PARITY + an ad written in cipher;
  SNIFFER + "is your dog in danger?" (the dog is your companion: tap it to get COMPANION).
- A chain: tapping the right ad gives a map coordinate or a seed; the nuked corp's node there is the next step.
- Rare on purpose (one per run at most, and not every run), and a codex entry once you find it.

## Corp ads give a free trial of their mod (the user, 2026-10-22)

When an ad for a corp comes up, tap it and you get **that corp's boss mod, temporarily**. A "free trial", the
way real ads push them.

*(Claude)* things to decide:
- How long the trial lasts: the next corp, a few layers, or until the next ad. Shown on the badge (a `TRIAL`
  tag or a countdown) and the badge greys out / leaves when it ends.
- Whether it takes a mod slot (a full bar: it replaces nothing, or it rides along as an extra slot).
- The catch, in ad style: tapping costs something (a few credits, a "subscription" that renews: it charges
  you each layer unless you cancel, which fits the debt idea), or the trial ends at the worst time.
- Is it a mod that unlocks this (an EXOTIC "AD BLOCKER" that does the opposite? an "early adopter" mod that
  makes trials last longer?), or do all corp ads work this way?
- Ads for corps you've never met: a trial of a mod you haven't seen, a way to discover boss mods.

## Gun ads and cyberware ads (the user, 2026-10-22)

Ads for guns (maybe from an arms-dealer corp, the archived SPEC §17 (docs/archive)) and for **cyberware**: a way to lean the world more
cyberpunk without changing the gameplay. The ads are where the setting can show: implants, chrome, body mods,
sold like phones and supplements.

*(Claude)* drafts:
- "the new SMARTGUN 9: it aims so you don't have to. (it also decides.)"
- "home defense made easy. 0% APR on all sidearms. ask about our trade-in program for limbs."
- "CARAPACE ARMOR: stops 9 out of 10 bullets. the 10th is on us."
- "PREDATOR: smart ammo that remembers your face."
- "upgrade your eyes this weekend! 20% off all optics. old eyes recycled free."
- "doctors HATE this neural port (it's installed by a dentist)"
- "tired of your arms? 3 new models in stock."
- "is your spine up to date? 1 in 4 runners are running last year's firmware."
- "MEDIX CHROME CLINIC: walk in human, walk out 30% faster. financing available."
- "subscription reflexes: first month free. cancel anytime (reflexes stop working)."
- chumbox style: "she replaced her hands. you won't believe what she does now" / "7 implants that are
  secretly spying on you (#2 is your heart)"

## Antivirus ads (the user, 2026-10-22; McAfee-style)

The scareware pop-up: "YOUR SYSTEM IS INFECTED", fake scan bars, a countdown, a big red button. Funny in a
game where *you* are the hacker. In game it'd be a parody brand, not the real one. *(Claude)* names: McAFFEINE,
NORTHON, VIRUSHIELD PRO, AV-GUARD 2026, KASPERSKEE.

*(Claude)* drafts:
- "WARNING: 3 VIRUSES DETECTED. one of them is you."
- "your integrity is at ##--. scan now to protect your data!" (uses your real integrity)
- a fake scan bar that fills: `scanning... [########--] 81 threats found`
- "your subscription has EXPIRED. your nodes are UNPROTECTED." (`[ RENEW 49cr ]` / `[ remind me later ]`)
- "VIRUSHIELD PRO blocked 1 ICE today. you're welcome." (lies)
- ties to the **VIRUS** mod: if you own VIRUS, the ad says "VIRUS detected on this device" and the secret-ad
  rule could kick in (tap it: VIRUS spreads one extra time next hit? or the antivirus "removes" it for a refund).
- chumbox style: "this one setting is letting hackers into your fridge"

## VPN ads (the user, 2026-10-22)

The podcast-read VPN ad, in a game about getting traced. *(Claude)* names: NORDVEIL, EXPRESSWAY VPN, SURFBORED,
TUNNEL.ME, PRIVATE PROXY (just "PROXY").

*(Claude)* drafts:
- "your IP address is showing. (it's 10.0.4.17.)" (the same fake address as the boot screen: the archived SPEC §16f (docs/archive))
- "hackers can see everything you do. we would know."
- "watch STREAMFLIX shows from other sectors!"
- "military-grade encryption. (the military is us. we're one guy.)"
- "use code RUNNER for 3 months free and a mystery tote bag."
- secret-ad hook: tap it and your next trace / TRACER-style reveal is hidden, or a corp can't see your heat
  (PREDATOR) for one layer.

## Go ad free (the user, 2026-10-22)

A way to "go ad free", or an **ad to go ad free**. *(Claude)* takes on it:
- **The ad for going ad free** is itself an ad, and shows up more the more you see ads. "tired of ads? go AD
  FREE for 99cr/month!" Tapping it shows... another ad.
- **A real option that's a joke:** a setting / purchase (in credits) called `AD FREE`. It works, but the
  loading line says "ad free (sponsored by VIRUSHIELD PRO)", or ads come back as "partner messages".
- **A mod:** AD BLOCKER (EXOTIC?): no ads, but you also lose the free trials and secret ads (a real trade-off
  with the hidden quests). Or a corp mod from the ad corp (the archived SPEC §17 (docs/archive)).
- **For the player who really doesn't want them:** a plain settings toggle that turns the ads off for real
  (no joke), next to REDUCED effects, so the bit never gets in anyone's way.

## Fantasy mobile game ads (the user, 2026-10-22)

The spammy free-to-play fantasy game ad: a "sexy" ASCII lady in armor (or not much of it) and a vague line
that adults love this game. Parody of the real ones, kept cheeky, not explicit. *(Claude)* game names:
DRAGON THRONE: AWAKENING, RAID OF LEGENDS, QUEENS OF KALDOR, EMPIRE OF DESIRE (sic), WAIFU WARS ONLINE.

*(Claude)* drafts:
- "this game is not for kids." / "adults only. you've been warned."
- "only 1% of players can beat level 3. (she believes in you.)"
- "play for 1 minute and you'll see why everyone is addicted."
- "the most realistic strategy game of 2026" (over an ASCII lady who has nothing to do with strategy)
- "your queen awaits. tap to claim your FREE 10x summon."
- bait-and-switch gag: tap it and the "game" is a 4x4 grid of nodes. "find the real one, my lord."
- the user: a **"PLAY FOR FREE"** button, or **"earn your rewards"**. *(Claude)* more in that vein: "FREE TO
  PLAY*" (`*pay to win`), "log in daily for rewards!", "your rewards are waiting. (they expire in 2:59:59.)",
  "claim your FREE gems now", "no download needed. no skill needed. no escape."
- the art: a small ASCII bust / pin-up in the old textmode style (the scene's own pin-up pieces are a good
  reference; keep it suggestive, the joke is how shameless the ad is).

## Leaderboard ads (the user, 2026-10-22; once there's a leaderboard, the archived SPEC §17 (docs/archive))

An ad that shows the leaderboard. *(Claude)*: "TOP RUNNERS THIS WEEK" with the real top 3 (names, layers,
logos), sold like a sports ad or a dating ad: "GHOST_RAT reached sector 4. what's your excuse?", "you are
ranked #4,812. upgrade to PREMIUM to see who's above you.", "these 3 runners hate you (you passed them)".
Offline (no shared board yet) it could show your own best runs, or the profile's local records.

## Floppy disk ads (the user, 2026-10-22)

An ad with an ASCII floppy disk in it. *(Claude)* the obvious fit is the old free-trial disk in the mail
("500 HOURS FREE!"), or software sold on floppies in a world that should be past them.

*(Claude)* a first floppy (3.5", 15 wide; label could carry the brand):
```
 _____________
| |  _____  | |
| | |  _  | | |
| | | |_| | | |
| |_|_____|_| |
|   _______   |
|  |       |  |
|  |NEON+1 |  |
|__|_______|__|
```

*(Claude)* drafts:
- "500 HOURS FREE! insert disk and connect." (a dial-up / net-provider parody: OMNINET ONLINE, DIALTONE ONLINE
  already exists as a corp and could be the sponsor)
- "INSTALL DISK 1 OF 47"
- "now on 3.5\" floppy! (requires 640K. requires faith.)"
- "your data, backed up forever* on one floppy" (`*1.44MB`)
- "VIRUSHIELD PRO 1996 EDITION: still the best."
- secret-ad hook: the floppy is a real item ("a disk with no label"); tapping it gives a save-icon item, or a
  seed written on the label.

## Gambling ads (the user, 2026-10-22)

The sports-betting / online-casino kind: loud, "free bonus", tiny fine print. Natural sponsors: LUCKEEZ
CASINO, BIDBLITZ LIVE, PLAYBALL, CHUCK E. CACHE'S. *(Claude)* the fine print could be a running gag
(`must be 18+. odds not real. nodes may be ICE.`), and the ad could offer an actual bet (ties to LET IT RIDE
and the debt idea).

*(Claude)* drafts:
- "NEW RUNNERS: bet 10cr, get 500cr in bonus bets!*" (`*bonus bets are not credits.`)
- "parlay your next 3 layers. 1 in 4,096 odds. feeling lucky?"
- "LUCKEEZ: deposit match up to 1000cr. your first loss is on us. so is your second."
- "boosted odds: the real node is in the top row (+340)"
- "live in-layer betting is HERE. bet on yourself. bet against yourself."
- "risk-free boss bet! (risk not free)"
- "PLAYBALL SPORTSBOOK: same-game parlay on your own death"
- "this runner turned 5cr into 12,000cr. you could too.*"
- "spin the wheel every day for FREE FIREWALLS"
- "gambling problem? call 1-800-ICE-HITS. (it's a betting line.)"
- fine print bits: "past nodes do not predict future nodes." / "the house is OMNI." / "debt available."

## Ad ideas

- **NeoN+2** (the user, meat notes 2026-10-25): an intense hacker shooter game, still a little ASCII art platformer. "coming in 2020"
  (the game is set in 2018: SPEC.md, canon).
- *(Claude)* **MEGAMART:** "everything you need. nothing you asked for."
- *(Claude)* **BURGERTRON:** "now with 30% more meat-adjacent product."
- *(Claude)* **RYDR:** "your driver is 2 minutes away. he has been 2 minutes away for an hour."
- *(Claude)* **STREAMFLIX:** "are you still watching? we are."
- *(Claude)* **SEEKR:** "we found what you were looking for. we also found everything else."
- *(Claude)* **LUCKEEZ CASINO:** "the house always wins. you could be the house. (you can't.)"
- *(Claude)* **NIMBUS WEATHER:** "100% chance of forecast."
- *(Claude)* **MEDIX:** "side effects may include: side effects."
- *(Claude)* **LEDGER TRUST:** "your balance is our business. your debt is our pleasure." (ties to the debt idea, the archived SPEC §16f (docs/archive))
- *(Claude)* **The dating corp** (idea in the archived SPEC §17 (docs/archive)): "someone in your area wants to breach you."
- *(Claude)* **OMNI//CORE:** "you shouldn't be here. but since you are: try OMNI premium."
