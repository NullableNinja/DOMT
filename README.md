# Dept. of Matching Things

**Dept. of Matching Things 2.2.1** · Paper-Fu match-three

Pip has been assigned to Lost & Found. His first assignment is to find the rest of the office.

## Start playing

[Play on GitHub Pages](https://nullableninja.github.io/DOMT/) · [Open the test room](https://nullableninja.github.io/DOMT/#test) · [Try Linked Clips](https://nullableninja.github.io/DOMT/#test/future-clips)

Use the capitalized /DOMT/ address. Existing game progress is stored on the same device and browser. Use Settings to transfer a save between browsers.

## Save recovery

Open [Save & recovery](https://nullableninja.github.io/DOMT/#recover) in the original browser. If the phone still has a running game with your old progress, download that save first. Review each copy by level and coin balance before you restore. If no copy or exported file survives, **Lost progress? Pick a chapter** opens the campaign at a familiar level. This is a manual fallback. It cannot reconstruct the missing rewards.

Keep the live key `unfolded-save-v1` across releases. Track the numeric build in `createVault`. The recovery ledger is separate from the worker cache. It holds the last write, a high point, the previous level, and snapshots before an upgrade or confirmed replacement. Old tabs fail closed. The game remains local to each browser. Export a file before clearing site storage or switching devices.

Before publishing, run `node safekeep-test.mjs` and `node recovery-test.mjs`, followed by `node make-worker.mjs`, `node portable-test.mjs` and `node offline-test.mjs`. Verify the existing production save key, import an older game and check its board, coins and progress before shipping.

## Story and rewards

- [Pip’s storybook](https://nullableninja.github.io/DOMT/#book) binds the first 1,000 cases into 20 illustrated volumes. New passages appear after cases 3, 6, 9 and 10 in each chapter. Tap the red bookmark to return to your latest chapter. Once you have two volumes, tap the title to open the shelf. [Read the sample](https://nullableninja.github.io/DOMT/#book-demo) to see a full chapter and a partially opened one with no change to your own save.
- [Payday](https://nullableninja.github.io/DOMT/#payday) has a welcome room and one payout per defeated chapter boss. Clear gold spots over six moves to earn up to 150 coins. Gold spots pay again during cascades. Finish a paused room before starting another. Use the top-bar balance to open the [shop](https://nullableninja.github.io/DOMT/#shop). Existing balances carry over. Tools become usable in case 5.
- Ten consecutive first clears grant one Confetti tool and turn on Super Confetti. A loss or confirmed restart after a move ends the streak. Pausing and side activities are safe. The first Confetti effect per action clears again after refill, targeting the most common other element. Two bombs sweep the whole board twice. [Try the double burst](https://nullableninja.github.io/DOMT/#test/super-confetti) or [practice the coin room](https://nullableninja.github.io/DOMT/#test/payday).

## Five-minute playtest

1. Open **Test room** and turn **Show hints** off. Choose **Prototypes** and try Linked Clips without the explanation. Try to predict what will happen before your first move.
2. Rate fun and clarity separately. Leave a short note about what you expected and what happened. Switch hints on, reset and try again. The most recent rating for each board stays on this device.
3. Compare the three prototype boards. Then search for slime or filter Mixes and search for plane rocket. **Reset** restores the same position. **Next test** follows the filtered list.
4. Try **Level jump** for the first gold seal at 35, a newly shaped board at 301, the last optional challenge at 995 or the final boss at 1,000.
5. Use **Needs work** to revisit tricky cases. **Export notes** downloads a JSON report. The game sends no ratings or notes to a server.

The test room has 360 entries covering 48 obstacles, 7 terrain rules, 9 power creations, 81 ordered pairs, 5 folds, 4 tools including Shuffle, 24 charged staff skills, 20 seal rules, 22 new layouts, 31 boss examples, 100 stamp challenges, Super Confetti, Payday, 4 shifts and 3 prototypes. A direct link uses the fragment `#test/<id>`. The playable registry lives in `dist/testroom.mjs`.

## Gameplay

One free manual shuffle is available after a guided opening on campaign, replay and standard practice boards. It permutes existing loose elements while leaving anchored pieces, obstacles, cargo, powers, the move counter and the boss timer alone. Automatic rescue is independent. The live game and this playtest use separate origins and storage keys.

Swipe two neighbors or tap two regular tiles to swap. **Hold a tile and release** for its rule and remaining layers. A slow swipe still works after the hold signal. Raised power-ups have a teal play tab. Tap one to fire, or swipe two together. A small element chip marks a power that can still participate in a match. Recessed obstacles have a layer count. A lightning mark on foil means a power or tool is required.

- **Training → Lessons** has 11 guided two-action boards. Training also offers fold practice, a searchable-by-eye gallery of blockers and every pair of powers. First encounters explain the relevant rule, and Settings lets you reset or hide tips.
- **Training → Combinations → Fly the rocket** lets you watch a plane carry a rocket to an objective, release it, and fire in its original orientation. The pairing tool offers 81 ordered choices including both rocket directions. In this exercise you can also tap the pair one at a time. The result counts the pieces and foil seals cleared.
- **Stamps** lets you preview any chapter bonus or try a Redline review immediately. Practice never consumes inventory or grants rewards.
- **Practice** opens any level up to 100,000,000 or the board studio. Try 30 for the first rival review, 50 for a permit fight, 300 for the CEO, 1,000 for the Auditor or 1,001 for endless play.
- **Shifts** offers Overtime, Boss Rush, Paper Jam and eight hand-set Perfect Filing puzzles. Each mode keeps its own progress.
- **Daily** offers a date-seeded Case of the Day with a streak and an optional fold bonus. Use a fold to win an approval stamp and 25 extra coins.

## The campaign

| Cases | Assignment |
| --- | --- |
| 1–4 | Learn a rocket and plane, then peel slime and ink separately. |
| 5–10 | One free Book Fold, Confetti Bomb, Paper Popper, mixing, crates and a first boss. |
| 11–24 | Gradually add delivery, terrain, air and new folds. Carbon Copy arrives at 12, Accordion at 16, Tear Away at 19, and Fusion at 24. |
| 30 | Redline, the compliance hare, starts his first of 30 reviews. Match beside the diagonal tape before he marks another line. |
| 31–41 | Guided discovery of the Cutting Kite, Paper Fan, Rubber Stamp and Origami Crane. These powers can appear earlier if you make the right shape. |
| 50–300 | Restore six departments, recruit 24 staff, earn six equipment perks, and help the CEO decide who is responsible. |
| 301–1,000 | A missing Thursday, 70 extra chapters, 22 new silhouettes, new gold seal goals and a two-stage hearing with the Auditor. |
| 1,001 onward | Generated files continue with a boss every ten cases and a bonus after each boss. |

There are 1,000 campaign cases, 100 boss encounters, 100 named layouts, 63 scenario recipes, and 48 obstacle definitions including the printer. Each chapter bonus has a collectible postage stamp. First wins grant 50 coins, and you can pin your favorite to your desk. Visit **HQ** to explore three desk finds per department and **Storybook** to read the story or check medals.

Every fifth case of a chapter starting at 35 offers an optional gold seal. Earn the stated goal and win to collect 20 coins once, including on replay. The 97 seals use 20 different rules. The last rule arrives on 995. On every tenth chapter from chapter 40, high scores can upgrade a bonus stamp.

Every board from level 5 has one successful free fold shared between the techniques available. Choose a fold, tap to preview, then tap the indicated partner or confirm the same tile for a row or column. Cancel for free. Each fold leaves the move and boss counters alone.

Five background themes, an adaptive office-percussion layer and ten effect samples start after a gesture. Motion, haptics, dark mode, hints, music and SFX can be adjusted independently. Vibration requires browser and hardware support. Keyboard players can use Shift and an arrow to swap a focused tile with a neighbor.

## Balance results

The [first 300](docs/balance.md) and [next 700](docs/late-balance.md) have 200 simulated attempts each. The combined result was 174,740 wins in 200,000 attempts. All 1,000 also have a replayed winning solution without tools or staff bonuses. The 100 bonus boards had 19,876 wins in 20,000 simulations. See the [original bonus data](docs/bonus.csv) and [additional bonus data](docs/bonus-31-100.csv). Timing models player decisions and effects. It does not measure real phone sessions.

## Toward 10,000

**Test room → 10K plan** lists 36 possible rules spaced 250 levels apart. The first three are isolated experiments. The plan is separate from the generated endless levels beyond 1,000. The first 9,000 generated openings passed starting-state checks. In the 180-board sample, hints alone solved 171 and changing one early move yielded winning paths for the other nine. See `stretch-test.mjs` for the exact sample. There is no 200-run balance claim for those levels.

## Local development

From the repo root run `python3 -m http.server 8080 --directory dist` and open [localhost](http://localhost:8080/). The game uses native modules without a bundler, ads, backend or keys. [Phone layout preview](https://nullableninja.github.io/DOMT/phone-preview.html) provides five responsive test frames. When developing, clear the local service worker or bypass it in your browser’s development tools.

Progress uses `unfolded-save-v1`, while ratings use `unfolded-save-v1-notes`. Practice boards are transient and omitted from exported campaign saves.

## Tests and deployment

Run the regression suite from the repository root with Node.js 24.

```sh
set -e
for suite in test goals-test book-fold-test progression-test mechanics-test kinetic-test office-test collection-test campaign-test endless-test bonus-test chapter-test late-test shuffle-test drills-test orders-test future-test testroom-test stretch-test folio-test payday-test encore-test offline-test portable-test; do
  TZ=America/Chicago node "$suite.mjs"
done
```

The [balance report](docs/balance.md) includes the longer campaign benchmark. Run `node bonus-test.mjs --write` for the 6,000 bonus attempts. Use `node office-test.mjs --daily` to replay the validated daily seed range.

Run `node make-worker.mjs` after changing a served asset. This regenerates the import map, installer and offline worker. Source lives on main. Publish the tested contents of dist, including .nojekyll, to the root of gh-pages.
