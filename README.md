# Dept. of Matching Things

**Dept. of Matching Things 2.5 · The Mail Room**

Pip has been assigned to Lost & Found. His first assignment is to find the rest of the office.

## Current release

DOMT v2.5 is live on GitHub Pages. `main` holds the source. `gh-pages` holds the contents of `dist/`. Read [the UI handoff](docs/employee-benefits-ui.md) before changing screens or merging branches.

[Play DOMT](https://nullableninja.github.io/DOMT/) · [Open the test room](https://nullableninja.github.io/DOMT/#test) · [Recover a save](https://nullableninja.github.io/DOMT/#recover)

## Private preview

[Play the preview](https://domt-playtest.nullableninja.chatgpt.site/) · [Open the test room](https://domt-playtest.nullableninja.chatgpt.site/#test) · [Try Linked Clips](https://domt-playtest.nullableninja.chatgpt.site/#test/future-clips)

This is a separate development build for the owner. It has its own address and local save. A preview export may contain boards and fields unknown to that release.

## Employee Benefits

Open [Employee Benefits](https://domt-playtest.nullableninja.chatgpt.site/#benefits) on the map. Switch to [Practice](https://domt-playtest.nullableninja.chatgpt.site/#benefits/practice) to try the new systems without spending coins or advancing your file. [Install game](https://domt-playtest.nullableninja.chatgpt.site/#install) opens device instructions, offline status, backup options and a system prompt when the browser offers one.

- Race three simulated coworkers in nine moves for Employee of the Week. A new department starts each Monday. Challenge Redline in three stages Friday through Sunday to collect six rotating pins. Events follow device-local dates.
- The Case of the Week is one short story on the levels you already play. Each week its item falls out of something different: cleared flames, new Rockets, broken obstacles and seven more. The items count win or lose and climb a ladder of 24 ranks, with gems, a wearable rosette and a keepsake for the map. Prizes are paid at once and one page can be read each day. Twenty-four stories rotate, and older ones stay in Back issues. After a win from level 10 on, or on Today's File, Pass on makes a link to that board with the score and a coworker's face. It opens as practice, needs no account and never counts. Collect six Golden Paper variants by clearing the starred shapes. Gold follows its element when it falls or shuffles.
- Send one companion on an expedition and collect their prize later. Promotions improve pay. Wear Pip’s seasonal sets, customize your ID and check achievements in My profile.
- After two losses an optional free retry adds three moves. After four, it adds five moves and a rocket. A regular retry remains available. Turn off offers under A helping hand.
- [The second thousand](https://domt-playtest.nullableninja.chatgpt.site/#benefits/campaign) adds one hundred chapters. Jump into any of the four introductory cases or the last boss in practice. See [balance notes](docs/second-thousand.md) and [UI integration](docs/employee-benefits-ui.md).

## Cloud saves in the private v2.4 preview

1. On the device with your preferred game, open [Cloud saves](https://domt-playtest.nullableninja.chatgpt.site/#cloud) and tap **Check my cloud save**. Review the level and balance. Confirm **Turn on automatic sync** to back up your preview campaign. A check alone does not upload a game.
2. On another device, open the private preview with the same account. Check again and choose **Use cloud progress**. An existing copy of the device game is kept in Recovery. Practice boards and local test notes stay on each device.
3. Test offline from a linked device. After play, return to the map online to sync. If both devices have changed, **Settings → Cloud saves** lets you compare copies and decide. The two earlier server revisions remain available while the newest copy is current. Choosing a historical revision disconnects automatic sync for review.
4. **Disconnect this device** stops updates but leaves saves intact. Restoring, resetting, manually selecting a level or importing a file also disconnects this browser. Keep a downloaded backup if you need longer history.

The GitHub Pages game remains separate from this private account test. To start here with a copy from Pages, use **Download save** in [production recovery](https://nullableninja.github.io/DOMT/#recover), then **Import save** in [preview recovery](https://domt-playtest.nullableninja.chatgpt.site/#recover) before enabling sync.

## After Hours in v2.3

Start at [After Hours](https://domt-playtest.nullableninja.chatgpt.site/#extras) or tap it on your case map. The smaller buttons on the right open samples. The left side opens your own collection.

- [Lift the flaps](https://domt-playtest.nullableninja.chatgpt.site/#theater) to find Pip. Each of 100 completed chapters has a stage, a hiding spot, and a line from Pip. Replay shuffles the cast. In the real storybook each discovery sticks.
- [Read The Chair That Quit](https://domt-playtest.nullableninja.chatgpt.site/#mail-demo). In your own Night Mail, matching unusual pairs, collecting stamps, and other milestones open 12 secret letters. Stamp each one to keep the foil print.
- [Try all 36 designs](https://domt-playtest.nullableninja.chatgpt.site/#studio-demo) across six floors. In HQ, install a desk, lights or a showpiece at 0, 10 or 30 floor wins for 65, 120 or 200 coins. Once installed, changes between the two looks are free.
- [Browse all 38 Misprints](https://domt-playtest.nullableninja.chatgpt.site/#misprints). The collection has 20 race portraits, 12 foil stamps and 6 incorrect staff IDs. Tap to tilt a print, then pin an earned one to the case map.

## Recovery

[Save & recovery](https://domt-playtest.nullableninja.chatgpt.site/#recover) shows automatic browser snapshots and supports JSON transfer. The app retains a copy from before an upgrade and from before a confirmed restore or reset. Returning players keep the original save keys. A failed read or a stale tab blocks ordinary saves. Never clear site data to refresh the game. Export a file for a separate backup. If no copy survives, choose a chapter to reopen its levels without adding unearned items or stars.

Keep the primary key and recovery ledger stable when promoting each build. The Pages key is `unfolded-save-v1`. The preview key is `domt-playtest-v21`. Increase the dotted release number in `createVault` with each update. Check both the original board and the pre-update copy before publishing. New optional fields must pass transfer and migration tests.

## Story and rewards

- [Pip’s storybook](https://domt-playtest.nullableninja.chatgpt.site/#book) binds the first 7,000 cases into 140 illustrated volumes. New passages appear after cases 3, 6, 9 and 10 in each chapter. Tap the red bookmark to return to your latest chapter. Once you have two volumes, tap the title to open the shelf. [Read the sample](https://domt-playtest.nullableninja.chatgpt.site/#book-demo) to see a full chapter and a partially opened one with no change to your own save.
- [Payday](https://domt-playtest.nullableninja.chatgpt.site/#payday) has a welcome room and one payout per defeated chapter boss. Clear gold spots over six moves to earn up to 150 coins. Gold spots pay again during cascades. Finish a paused room before starting another. Use the top-bar balance to open the [shop](https://domt-playtest.nullableninja.chatgpt.site/#shop). Existing balances carry over. Tools become usable in case 5.
- New levels won in a row light the Super Confetti ball. At 5 each new level starts with a Rocket, and at 10 Super Confetti joins it. Retries start plain. A loss or confirmed restart drops one step (10 to 6, 6 to 3, 3 to 0). Paying for more moves or a Streak saver keeps all of it. Ten straight wins also grant one Confetti tool. `ladder-report.mjs` measures the whole effect: 2.7 points more wins on levels 41–400. Pausing and side activities are safe. The first Confetti effect per action clears again after refill, targeting the most common other element. Two bombs sweep the whole board twice. [Try the double burst](https://domt-playtest.nullableninja.chatgpt.site/#test/super-confetti) or [practice the coin room](https://domt-playtest.nullableninja.chatgpt.site/#test/payday).

## Five-minute playtest

1. Open **Test room** and turn **Show hints** off. Choose **Prototypes** and try Linked Clips without the explanation. Try to predict what will happen before your first move.
2. Rate fun and clarity separately. Leave a short note about what you expected and what happened. Switch hints on, reset and try again. The most recent rating for each board stays on this device.
3. Compare the three prototype boards. Then search for slime or filter Mixes and search for plane rocket. **Reset** restores the same position. **Next test** follows the filtered list.
4. Try **Level jump** for the first gold seal at 35, a newly shaped board at 301, the last optional challenge at 995 or the final boss at 3,000.
5. Use **Needs work** to revisit tricky cases. **Export notes** downloads a JSON report. The game sends no ratings or notes to a server.

The test room has 732 entries covering 48 obstacles, 7 terrain rules, 9 power creations, 81 ordered pairs, 5 folds, 4 tools including Shuffle, 24 charged staff skills, 20 seal rules, 82 new layouts, 34 boss examples, 400 stamp challenges, Super Confetti, Payday, 4 shifts, 4 fastener drills, 4 mail drills and 4 press drills. A direct link uses the fragment `#test/<id>`. The playable registry lives in `dist/testroom.mjs`.

## Gameplay

One free manual shuffle is available after a guided opening on campaign, replay and standard practice boards. It permutes existing loose elements while leaving anchored pieces, obstacles, cargo, powers, the move counter and the boss timer alone. Automatic rescue is independent. The live game and this playtest use separate origins and storage keys.

Swipe two neighbors or tap two regular tiles to swap. **Hold a tile and release** for its rule and remaining layers. A slow swipe still works after the hold signal. Raised power-ups have a teal play tab. Tap one to fire, or swipe two together. A small element chip marks a power that can still participate in a match. Recessed obstacles have a layer count. A lightning mark on foil means a power or tool is required.

- **Training → Lessons** has 11 guided two-action boards. Training also offers fold practice, a searchable-by-eye gallery of blockers and every pair of powers. First encounters explain the relevant rule, and Settings lets you reset or hide tips.
- **Training → Combinations → Fly the rocket** lets you watch a plane carry a rocket to an objective, release it, and fire in its original orientation. The pairing tool offers 81 ordered choices including both rocket directions. In this exercise you can also tap the pair one at a time. The result counts the pieces and foil seals cleared.
- **Stamps** lets you preview any chapter bonus or try a Redline review immediately. Practice never consumes inventory or grants rewards.
- **Practice** opens any level up to 100,000,000 or the board studio. Try 30 for the first rival review, 50 for a permit fight, 300 for the CEO, 1,000 for the Auditor, 2,001 for the Mail Room or 3,001 for the Print Shop.
- **Today's File** is one small puzzle a day, the same board for everybody. The first win pays 80 coins, and a link lets a friend try the same one.

## The campaign

| Cases | Assignment |
| --- | --- |
| 1–4 | Learn a rocket and plane, then hit the first crates. |
| 5–10 | One free Book Fold, Confetti Bomb, Paper Popper, mixing, crates and a first boss. |
| 11–40 | Four new rules, one at a time: bubble wrap, mailboxes, tape and slime. Tear Away arrives at 15 and Accordion at 29. |
| 41–100 | Seven more, starting with parcels at 42. Origami Fusion arrives at 55 and Carbon Copy at 78. |
| 30 | Redline, the compliance hare, starts his first of 120 reviews. Match beside the diagonal tape before he marks another line. |
| 21–63 | Meet the Cutting Kite, Paper Fan, Rubber Stamp and Origami Crane. These powers can appear earlier if you make the right shape. |
| 50–300 | Restore six departments, recruit 24 staff, earn six equipment perks, and help the CEO decide who is responsible. |
| 301–1,000 | A missing Thursday, 70 extra chapters, 22 new silhouettes, new gold seal goals and a two-stage hearing with the Auditor. |
| 1,001–2,000 | Employee Zero, 100 chapters, 20 new shapes, four new rules, 100 bonus cases and a two-stage finale. |
| 2,001–3,000 | The Mail Room, 100 chapters, 20 new shapes, four mail rules, 100 bonus cases and the CEO again. |
| 3,001–4,000 | The Print Shop, 100 chapters, 20 new shapes, four printing rules, 100 bonus cases and a building that folds itself up. |
| 4,001–5,000 | The Night Train, 100 chapters, 17 new shapes, four train rules, 100 bonus cases and a driver who is running to catch up. |
| 5,001–6,000 | The Mill, 100 chapters, 20 new shapes, three river rules, 100 bonus cases and a river that finds its way home. |
| 6,001–7,000 | First Drafts, 100 chapters, 20 new shapes, two rules about doing a thing twice, 100 bonus cases and a lighthouse full of first tries. |
| 7,001–10,000 | The long file. Fixed deals in waves of ten with a boss every ten cases and a bonus after each boss. |
| 10,001 onward | Generated files continue in the same rhythm. |

The [learning curve](docs/learning-curve.md) lists every rule, where it first appears and how each level plays. To move a rule, edit `dist/curriculum.mjs`.

There are 7,000 campaign cases, 700 boss encounters, 220 named layouts, 116 scenario recipes, and 48 obstacle definitions including the printer. Each chapter bonus has a collectible postage stamp. First wins grant 50 coins, and you can pin your favorite to your desk. Visit **HQ** to explore three desk finds per department and **Storybook** to read the story or check medals.

The fifth case in each chapter from 35 to 995 offers an optional gold seal. Earn the stated goal and win to collect 20 coins once, including on replay. The 97 seals use 20 different rules. The last rule arrives on 995. On every tenth chapter from chapter 40, high scores can upgrade a bonus stamp.

Every board from level 5 has one successful free fold shared between the techniques available. Choose a fold, tap to preview, then tap the indicated partner or confirm the same tile for a row or column. Cancel for free. Each fold leaves the move and boss counters alone.

Five background themes, an adaptive office-percussion layer and ten effect samples start after a gesture. Motion, haptics, dark mode, hints, music and SFX can be adjusted independently. Vibration requires browser and hardware support. Keyboard players can use Shift and an arrow to swap a focused tile with a neighbor.

## Balance results

The [first 300](docs/balance.md) and [next 700](docs/late-balance.md) have 200 simulated attempts each. See the [learning curve](docs/learning-curve.md) for win rates by level. All 1,000 also have a replayed winning solution without tools or staff bonuses. The 100 bonus boards had 19,876 wins in 20,000 simulations. See the [original bonus data](docs/bonus.csv) and [additional bonus data](docs/bonus-31-100.csv). The [Mail Room](docs/third-thousand.md) was tuned for closer finishes: 161,584 wins in 200,000 attempts on 2,001–3,000, with a median of about a fifth of the moves left. The [Print Shop](docs/fourth-thousand.md) (3,001–4,000) has 161,545 wins in 200,000 attempts on the same targets. The [Night Train](docs/fifth-thousand.md) (4,001–5,000) is written and measured, and closed until its last cases are settled. Timing models player decisions and effects. It does not measure real phone sessions.

## Toward 10,000

**Test room → 10K plan** lists 36 possible rules spaced 250 levels apart. Sixteen are in the campaign. The [long file](docs/long-file.md) covers 7,001–10,000 with measured deals and familiar rules. Endless generation begins at 10,001. The 9,000 openings from 1,001 to 10,000 passed starting-state checks. `stretch-test.mjs` also plays hints through 180 sampled boards.

## Local development

The editable browser game lives in `dist/`. `home.mjs` draws the case map, `desk.mjs` the play screen, level openings and results, `materials.mjs` the redrawn obstacles, `staffroom.mjs` the staff page, and `desk.css`, `perks.css` and `tabs.css` their styles. Grandstander and Nunito are bundled under the SIL Open Font License (`fonts-license.txt`). Use Node.js 24. Run `node make-worker.mjs` after editing assets, then `python3 -m http.server 8080 --directory dist` and open http://localhost:8080/phone-preview.html to inspect small screens. Close old tabs and reopen to activate a waiting service worker. Do not clear site data.

The static build uses `unfolded-save-v1` and its existing recovery journal. This branch has cloud sync disabled. The separate private build uses `domt-playtest-v21`, an authenticated API and a D1 database. Its portable client and shared endpoint logic are here for testing, along with the schema in `cloud/schema.sql`. The private service adapter and account database are hosted separately. Do not enable sync on GitHub Pages.

## Tests and deployment

Run the regression suite from the repository root with Node.js 24.

```sh
set -e
for suite in desk-test react-test flat-test benefits-test staffbenefits-test weekend-test install-test expansion-test cloud-api-test cloud-client-test safekeep-test recovery-test overtime-test rival-test renovate-test theater-test test goals-test book-fold-test progression-test mechanics-test kinetic-test office-test collection-test campaign-test endless-test bonus-test chapter-test late-test shuffle-test drills-test orders-test future-test testroom-test stretch-test folio-test payday-test encore-test offline-test portable-test; do
  TZ=America/Chicago node "$suite.mjs"
done
```

The [balance report](docs/balance.md) includes the longer campaign benchmark. Run `node bonus-test.mjs --write` for the 7,000 bonus attempts. Use `node office-test.mjs --daily` to replay the validated daily seed range.

Run `node make-worker.mjs` after changing a served asset. This regenerates the import map, installer and offline worker. Use the separate private preview for testing. Publish to GitHub Pages only after Tommy approves a release.

## Cloud saves and level stats

The public site (`nullableninja.github.io`) offers opt-in cloud saves and sends anonymous level totals. `data-cloud` stays `disabled` there: that switch belongs to the private preview's signed-in API.

- `dist/online.mjs` holds the client, `cloud/public-schema.sql` the whole server (Supabase project `domt`). `cloud/0002-counters.sql` adds the daily counters. Test it with `cloud/counters-test.sql` on a throwaway database. `cloud/0003-comeback.sql` adds the names for coming back; test it with `cloud/comeback-test.sql`. The key in the client is public by design. It can only run the functions in those files.
- A save belongs to a random 20-character code the player keeps. The server stores a hash of it and the last three copies. There is no account, name or email. Lost codes cannot be recovered.
- Level totals count tries, wins, moves left and stars per level, week and version. They carry no player or device id. `dist/tally.mjs` adds two daily counters: a return bucket (first day, day 1, days 2–7, days 8–30, later) and features opened. The start day stays on the device. Players can turn all of it off in Settings, and browsers that ask not to be tracked start with it off.
- [Pip's red pencil](docs/red-pencil.md) is the two-week routine for repairing the worst levels.
- Read the totals in the Supabase SQL editor: `select * from private.level_report order by level;`
- Raise `VERSION` in `dist/online.mjs` and the version in `createVault` together. `online-test.mjs` checks that they match.
