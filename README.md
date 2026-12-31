# Dept. of Matching Things

**[Play DOMT on GitHub Pages](https://nullableninja.github.io/DOMT/)** · Paper-Fu match-three · v2.0 · The Paperwork Strikes Back

Pip has been assigned to Lost & Found. His first assignment is to find the rest of the office.

## Start playing

[Open the latest v2.0 build](https://nullableninja.github.io/DOMT/?release=2.0.6) if your mobile browser still shows the previous interface.

Open the capitalized `/DOMT/` address in a regular mobile browser. Add it to your home screen for quick access. On browsers with service worker support, check **Settings → Transfer save & offline play** after loading online. Wait for **Ready on this device** before playing offline. If downloads stall, reopen online and use Retry download if offered. For browsers with limited storage, **Download offline game** in the same panel packages the full game as one HTML file. Open the file in a JavaScript-capable browser and use save transfer if needed. File viewers and some mobile browsers restrict scripts or local saves. Browser storage can be evicted, so download a save before clearing storage or switching devices. After an update, close every game tab and reopen online to let the new worker take over.

Swipe two neighbors or tap two regular tiles to swap. **Hold a tile and release** for its rule and remaining layers. A slow swipe still works after the hold signal. Raised power-ups have a teal play tab. Tap one to fire, or swipe two together. A small element chip marks a power that can still participate in a match. Recessed obstacles have a layer count. A lightning mark on foil means a power or tool is required.

- **Training → Lessons** has 11 guided two-action boards. Training also offers fold practice, a searchable-by-eye gallery of blockers and every pair of powers. First encounters explain the relevant rule, and Settings lets you reset or hide tips.
- **Training → Combinations → Fly the rocket** lets you watch a plane carry a rocket to an objective, release it, and fire in its original orientation. The pairing tool offers 81 ordered choices including both rocket directions. In this exercise you can also tap the pair one at a time. The result counts the pieces and foil seals cleared.
- **Stamps** lets you preview any chapter bonus or try a Redline review immediately. Practice never consumes inventory or grants rewards.
- **Practice** opens any level up to 100,000,000 or the board studio. Try 30 for the first rival review, 50 for a permit fight, 300 for the CEO or 301 for endless play.
- **Shifts** offers Overtime, Boss Rush, Paper Jam and eight hand-set Perfect Filing puzzles. Each mode keeps its own progress.
- **Daily** offers a date-seeded Case of the Day with a streak and an optional fold bonus. Use a fold to win an approval stamp and 25 extra scraps.

## The campaign

| Cases | Assignment |
| --- | --- |
| 1–4 | Learn a rocket and plane, then peel slime and ink separately. |
| 5–10 | One free Book Fold, Confetti Bomb, Paper Popper, mixing, crates and a first boss. |
| 11–24 | Gradually add delivery, terrain, air and new folds. Carbon Copy arrives at 12, Accordion at 16, Tear Away at 19, and Fusion at 24. |
| 30 | Redline, the compliance hare, starts his first of nine reviews. Match beside the diagonal tape before he marks another line. |
| 31–41 | Guided discovery of the Cutting Kite, Paper Fan, Rubber Stamp and Origami Crane. These powers can appear earlier if you make the right shape. |
| 50–300 | Restore six departments, recruit 24 staff, earn six equipment perks, and help the CEO decide who is responsible. |
| 301 onward | Generated files continue with a boss every ten cases and a bonus after each boss. |

There are 300 campaign cases, 30 boss encounters, 78 cutouts, 63 scenario recipes, and 48 obstacle definitions including the printer. Each chapter bonus has a collectible postage stamp. First wins grant 50 scraps, and you can pin your favorite to your desk. Visit **HQ** to explore three desk finds per department and **Case files** to read the story or check medals.

Every board from level 5 has one successful free fold shared between the techniques available. Choose a fold, tap to preview, then tap the indicated partner or confirm the same tile for a row or column. Cancel for free. Each fold leaves the move and boss counters alone.

Five background themes, an adaptive office-percussion layer and ten effect samples start after a gesture. Motion, haptics, dark mode, hints, music and SFX can be adjusted independently. Vibration requires browser and hardware support. Keyboard players can use Shift and an arrow to swap a focused tile with a neighbor.

## Balance results

The [campaign report](docs/balance.md) explains the player policy, modeled clock and assumptions. [Campaign data](docs/balance.csv) and [bonus data](docs/bonus.csv) contain 200 attempts per board. The 60,000 campaign plays won 91.2% of attempts. The 6,000 bonus plays won 98.9%. Simulated gameplay time includes decision and animation estimates. Player win rates and device performance require human playtests. Endless play was sampled separately.

## Local development

From the repo root run `python3 -m http.server 8080 --directory dist` and open [localhost](http://localhost:8080/). The game uses native modules without a bundler, ads, backend or keys. [Phone layout preview](https://nullableninja.github.io/DOMT/phone-preview.html) provides five responsive test frames. When developing, clear the local service worker or bypass it in your browser’s development tools.

The game upgrades prior DOMT data under `unfolded-save-v1`. Active boards keep their current moves. The new boss rules apply to resumed fights. For a manual transfer, download a JSON export and import it on the destination. Review the level before confirming. Import keeps one previous save for recovery. Trial boards stay local to the sandbox. Saves are local to the browser and origin. There is no account sync.

## Tests and deployment

Run the regression suite from the repository root with Node.js 24.

```sh
set -e
for suite in test goals-test book-fold-test progression-test mechanics-test kinetic-test office-test collection-test campaign-test endless-test bonus-test offline-test portable-test; do
  TZ=America/Chicago node "$suite.mjs"
done
```

The [balance report](docs/balance.md) includes the longer campaign benchmark. Run `node bonus-test.mjs --write` for the 6,000 bonus attempts. Use `node office-test.mjs --daily` to replay the validated daily seed range.

Source lives on `main`. Before committing any game changes run `node make-worker.mjs` and commit the generated `dist/index.html`, `dist/download.mjs` and `dist/sw.js`. The root of `gh-pages` should be the exact contents of `main:dist` including `.nojekyll`. With a clean, tested main checkout, deploy with a fast-forward push.

```sh
git fetch origin gh-pages
site=$(git commit-tree HEAD:dist -p origin/gh-pages -m "Publish tested DOMT build")
git push origin "$site:refs/heads/gh-pages"
```

