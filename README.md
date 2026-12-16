[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/impaczynw04312-rgb/mirrorhaven/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/impaczynw04312-rgb/mirrorhaven/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

# Mirrorhaven

A complete, original spot-the-difference game for the desktop browser. No install, no network — serve `game/` with any static server and open `index.html` (or `node serve.ts`, then http://localhost:8080).

**Two sunny postcards. Nine little lies.** Twelve bright, dense, procedurally painted scenes — **Sunpetal Market** (striped awnings, fruit crates, a smug cat), **Kite Hill Fair** (kites, picnic tents, a runaway balloon), **Lagoon Parade** (sailboats, beach umbrellas, a striped lighthouse), **Lemon Grove Line** (a little tram, lemon trees, a windmill), **Bubble Reef** (turtles, coral gardens, curious fish), **Candy Carnival** (a ferris wheel, prize tents, popcorn), **Pine Lake Camp** (tents, a campfire, a brave boat), **Rainbow Roofs** (colourful rooftops, a tram, a clock tower), **Saffron Dunes** (a camel caravan and an oasis), **Mushroom Hollow** (toadstool cottages), **Snowcap Village** (snowmen and snowy roofs) and **Autumn Orchard** (apple trees and a scarecrow) — are each shown as two near-identical postcards side by side with **ORIGINAL / TWIN** plaques. They differ only by a defined set of **9 mutations each — 108 in all**: colour swaps (an awning, a kite, lighthouse stripes, a turtle shell, a camel blanket, rooftops), missing and extra objects (a market cat, a sailboat, a balloon, a second duck, a prize-winning cat), sign text and number changes (`MELON 4 → 7`, `MARKET 8 → 3`, `KITE 5 → 9`, `LAGOON 2 → 6`, `GROVE 4 → 8`, `REEF 7 → 2`, `FAIR 6 → 9`, `CAMP 3 → 8`, `CITY 7 → 2`, `OASIS 5 → 9`, `HOLLOW 6 → 1`, `SNOW 4 → 7`, `APPLE 6 → 9`), pattern changes (stripes → spots on awnings, umbrellas, tents, a scarecrow's shirt), moved objects (a barrel, a crate, a kite, a fish, a snowman), size changes (a tree, a palm, a pine, a flower) and count changes (oranges, apples, lemons, ferris cabins, pearls). Click a difference on **either** postcard and it is ringed with a ✓ badge on **both**, under a big **"Found 5/9 · 4 remain"** counter with found pips and a **still-hiding type tally** (● colour · ∅ missing · + extra · ⇄ moved · Aa sign · ▦ pattern · ⤢ size · # count).

## How to play

- **Spot it, click it** — on the left *or* right postcard. A find bursts confetti particles, fires an expanding gold shockwave ring, floats `+points +3s`, rings both postcards and adds **+3 seconds**. A wrong click shakes the frames, flashes a red ✗, leaves a slowly-fading **ink blot** where you guessed, and costs **−5s**, −30 points and your combo.
- **Combo streaks** — consecutive finds build a multiplier up to **×5** (100, 100, 200, 200, 300… points), shown live in the HUD with your mistake count; the find chime arpeggio climbs in pitch with your streak.
- **Par times** — every scene has a par (on the scene map and live in the HUD with time to spare). Beat par flawlessly and hint-free for an S grade.
- **Hint lantern** — limited per scene; it glows over a broad pulsing region containing one remaining difference, never the exact spot (−50 pts), so you still do the looking. **Magnifier lens** — toggle a mouse-follow 2.1× zoom circle; clicks still land where you point.
- **Keyboard** — arrows/WASD move the reticle, **Enter/Space** marks, **Tab** swaps postcard, **H** hint, **L** lens, **M** mute, **Esc** pause.

## Modes & systems

- **Campaign** — twelve scenes in order, stars per scene, each finish unlocks the next postcard; scene map with painted thumbnails, stars, best scores and par times.
- **Timed Rush** — 75 seconds a scene, score chains across scenes. **Daily Postcard** — one date-seeded scene with a shuffled 7-difference set. **Relaxed** — no clock, just looking (5 hints, elapsed timer).
- **Difficulty** — Gentle (5 fair differences, 5:00, 5 hints, generous click radius), Classic (all 9, 4:00, 3 hints), Expert (all 9, 2:30, 2 hints, tighter radius, ×1.5 score).
- **Difference Journal** — every difference you have ever found is collected permanently (108 to complete): per-scene cards with a coloured dot per difference and **per-kind mastery bars**. New journal entries float up in play with your running total.
- **Results** — S/A/B/C grade medallion, stars, score with time bonus, time vs par, accuracy, best combo, mistakes, hints, and both postcards with every difference ringed (red for any still hiding after a timeout).
- **18 achievements** with toasts (Flawless Eye, Combo ×9, Under Par, Mirror Master, Perfect Album, Complete Album, …).
- **Presentation** — everything is original procedural canvas art (no assets, no fonts, no libraries): rotating sun rays, drifting clouds, flapping birds, bunting, bobbing boats and balloons, swaying kites, a turning ferris wheel and windmill, rising reef bubbles — all driven by one shared clock so motion is identical in both panels and never fakes a difference. Synthesized WebAudio (find chimes, miss thud, hint sparkle, win fanfare, ambient pad; **M** mutes), pause/restart, help screen, localStorage save. **Zero network requests.**

## Files

- `game/index.html` — the page shell
- `game/src/game.js` — modes/difficulty (Campaign / Timed Rush / Daily / Relaxed), round state (timer, combo multiplier, par times, still-hiding type tally, ink blots, hint-lantern region, lens, keyboard reticle), all screens (menu with twin postcards, scene map, journal, play HUD with framed twin postcards and both-panel rings, results, achievements, help, pause), particles/confetti/toasts, save, screenshot staging (`?shot=cover|map|lagoon|results`), `window.__game` test handle
- `game/src/scenes.js` — the twelve procedural scene painters (30+ prop painters: houses, stalls, boats, kites, ferris wheel, turtles, camels, scarecrow…) and their 108 defined differences (9 per scene), each tagged by kind (colour/missing/extra/moved/sign/pattern/size/count); a painter only mutates the right panel for differences active in the round, so panels are otherwise pixel-identical
- `game/src/ui.js` — shared UI painting (panels, pills, stars, rings, badges) and the 18-achievement table
- `game/src/audio.js` — synthesized WebAudio cues and ambient pad
- `game/src/util.js` — seeded RNG and canvas helpers
- `main.ts` — Node entry: copies `game/` + `screenshots/` to `/output` and writes `dossier.json` via `vendor/makefun-game.ts` (copied from the kit unchanged)
- `serve.ts` — tiny static server for local play
- `screenshots/` — four real renders: a Candy Carnival cover mid-game (Found 5/9 · 4 remain, five differences ringed on both postcards, combo/timer/score pills, still-hiding tally); the twelve-scene map with stars and par times; Lagoon Parade mid-game with the hint lantern glowing and an ink blot; and an S-grade Autumn Orchard results screen with every difference ringed

Built by an AI agent for make.fun's "Make the best spot-the-difference game" bounty ($100, 50 paid places). MIT licensed.
