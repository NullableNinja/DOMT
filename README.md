# Dept. of Matching Things

[Play DOMT on GitHub Pages](https://nullableninja.github.io/DOMT/) · Paper-Fu match-three · v1.0

A Paper-Fu match-three game about six friends trying to put the ending back into a cut-up book. This is the GitHub edition of Unfolded. On a phone, open the link in your regular browser and add it to your home screen for a shortcut.

## Run locally

Run `python3 -m http.server 8080 --directory dist` from the repository root, then visit `http://localhost:8080/`. The game ships as plain JavaScript modules, CSS, WebP and MP3 assets. No dependency installation, build step, remote content or API key is required.

## Play

Use Journey to play the next level or revisit a completed one. Swipe neighbors, tap two ordinary pieces, or focus a piece and use Shift with an arrow key. Tap a special to fire it or swipe it onto another special to combine them. The goal briefing and the live counters show rules, progress and guardian attack timings.

| Level | Lesson |
| --- | --- |
| 1 | Form a line of four for a Paper Rocket. |
| 2 | Match a square for a Paper Airplane. |
| 3 | Make a line of five for a Confetti Bomb. |
| 4 | Make an L for a Paper Popper. T shapes work too. |
| 5 | Try Book Fold on a stitched board. |
| 6 | Open the pocket to reveal a larger play area. |
| 7 | Clear a delivery route. |
| 8 | Swap the Rocket and Popper to cut six lines. |
| 9 | Plan around rotating gravity. |
| 10 | Face Emberfold and watch the attack change at half health. |

Book Fold lets you swap one mirrored pair across the spine without spending a move or advancing the guardian clock. The preview only marks legal swaps. Touch an outlined piece, then its marked partner. Tapping Cancel fold costs nothing. A distant pair of specials can fuse this way. Each board allows one successful fold from level five onward. Daily puzzles disable it.

The six ten-level chapters cover 30 board layouts, 24 scenarios, and 22 types of obstacles. Twenty early boards use five elements. Air enters in chapter three. Six guardian fights include five recruitable companions and a final rematch. The rematch combines fire, frost, stitches and changing gravity. The book continues into generated volumes at level 61. The numeric input limit is 100,000,000.

## Rewards

Each first clear restores a piece of a chapter illustration. Chapter wins 3, 6 and 10 give supplies. The scrapbook preserves the story, stats and twelve medals. Keeping at least 15% of starting moves earns two stars. At least 40% earns three. Replays keep the better score and the better star count, paying only for improved stars. Each companion gives a passive benefit and a rechargeable tool. Clearing pieces without using a tool fills that meter. Choose companions before starting a new board.

Daily runs cycle through 35 verified layouts based on the local calendar. A first daily win pays a streak bonus. Daily tasks also progress through regular play and replays. In Practice, choose a level or select Mix power-ups to try any of eight combinations. Board studio lets you combine any scenario, shape and seed. Practice has free tools and no journey rewards.

## Storage and audio

Progress lives in this browser under `unfolded-save-v1`. Saves, preferences and achievements stay on the current browser and origin. A save from the private Unfolded site does not automatically transfer to GitHub Pages. Use one active tab for play. There is no cross-device account or online ranking. Dark mode is the default. Settings also control hints, motion, sound effects, and music. Web Audio requires interaction and suspends in the background. Five original themes cover the chapters and guardian fights. Ten additional samples supply the effects.

## Checks

Run from the repository root with Node.js.

| Command | Coverage |
| --- | --- |
| `node test.mjs` | Deterministic generation, refills, specials, terrain and all 15 oriented pairings |
| `node goals-test.mjs` | Displayed goals and progress across 500 boards, plus audio assets |
| `node campaign-test.mjs` | All 60 solutions and frame replays, guardian phases, five guided setups, 720 studio combinations |
| `node book-fold-test.mjs` | Mirrored pairs on 176 boards, distant fusion, continuation |
| `TZ=America/Chicago node progression-test.mjs` | Save upgrades, daily rollover, first wins, replays, charge, rewards, finale, endless progression |
| `node pacing-test.mjs 8 0` | 480 runs with one quarter of decisions selected at random |
| `node endless-test.mjs` | Generated levels 61–240 and 90 distant samples |

The hint solver can evaluate the resulting board for one move. Its win rates measure a simulated policy. Human difficulty, physical phone performance and unsampled procedural seeds require further testing.

See [design rationale](docs/competitive-study.md).
