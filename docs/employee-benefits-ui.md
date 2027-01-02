# Employee Benefits · UI integration

> The Benefits page, the Drawer and After Hours closed in the next update. See [where things live](where-things-live.md). The screens, actions and save rules below still apply.

This handoff covers v2.4 of Dept. of Matching Things. Tommy and Claude can change the screens without moving the player's save or rewriting the puzzle resolver. The GitHub integration branch is `codex/employee-benefits-v2.4`, based on `899bc1a`. Keep the review diff on a separate branch until Tommy approves promotion.

## Where to work

On GitHub, edit the served files in `dist/` and run `node make-worker.mjs` from the repository root after each batch. In the managed private preview the same game modules live in `public/`. That project's `dist/` is generated server output. Use three-way merges for changes in shared modules. Never copy the whole static folder into the private host.

| Surface | Stable integration points |
| --- | --- |
| Map | `home.mjs` draws the map. A Benefits drawer sits beside Play from level 4. Up to two prompts appear for a finished trip, Payday, Night Mail, a new race or an open Redline stage. Everything else is in the Drawer, including the install link. `renderMap` passes in `dressedPip(save,creature)`. |
| Directory | The Benefits adapter in `app.mjs` mounts `benefitsPage` inside `#main`. The active screen has `data-benefit`. The two tabs use `eb-open`, `data-view` and `data-demo="1"` for practice. |
| Staff | `staffbenefits.mjs` owns expeditions, wardrobe, profiles, promotions and achievements. Keep `staff-*` actions, the expedition countdown and the optional Pip overlay. |
| Weekly games | `weekend.mjs` owns simulated rivals, boss stages, score validation, pins and resume transcripts. Keep `week-*`, the intro, HUD, goal readout and results. Only real events update the file. |
| Gameplay | Keep `openCase` on new journeys, `collectBenefits` on accepted moves, `closeCase` on first settlement and Pip’s gift on the big button of the loss sheet (`assistance`). Keep `gilded` on tiles and the gold layer inside the actual piece. Engine frames record the gold color and removed obstacles. |
| Story | `benefits-levels`, `benefits-budgets`, `benefits-story` and `fasteners` feed the existing engine, theater, book and test room. Use `REGIONS.length` and `CAMPAIGN_LENGTH`. New chapters use the original ten-case numbering. |
| Installation | Keep the manifest and early install listener, `installLink()` in Settings and the directory, `#install`, `offlineStatus`, `offlineRetry` and local recovery. Keep a tap between displaying install information and requesting installation or storage protection. |
| Paper desk | `desk.mjs` and `desk.css` hold the play screen, level openings, wins and losses. `materials.mjs` holds redrawn obstacles. `perks.css` loads last and restyles the Benefits screens without changing their markup. Light and dark share one set of ground colors at the top of `desk.css`. Run `desk-test.mjs` after changing any of them. |
| Tabs | `dailyView`, `headquarters`, `shiftMenu` and `staffroom.mjs` draw Daily, HQ, Shifts and Staff. `tabs.css` styles them with the `tb-` prefix. Staff badges open a card with `coworker`; the card keeps `equip` and `data-id`. |
| Styles | `benefits.css` uses `eb-`, `staffbenefits.css` uses `sb-`, `weekend.css` uses `wk-` plus existing race components, and `install.css` uses `di-`. Respect the existing light, dark, motion and haptic settings. |

## Save contract

- Leave the Pages key `unfolded-save-v1` and private preview key `domt-playtest-v21` in place. Each inline theme read in the HTML must match its application. Keep the recovery ledger, app manifest ID, scope, start URL, database migration and the current origin. A different host or browser profile can require explicit JSON transfer.
- Save schema 2 accepts older files without `benefits`. The local vault build is 3.0.2. Increase the numeric build on a future update so it retains an upgrade checkpoint. Keep any loaded, active journey intact, including legacy endless boards. Only a fresh deal or restart should replace it.
- Separate awarded state under `benefits` from `trial`. Preserve weekly move transcripts, trips and earned rewards during UI changes. A completed weekly move and its reward are persisted together. Keep practice free of item costs and earned progress.
- The private preview uses `data-cloud="enabled"` with an authenticated API. The Pages branch leaves the flag off, since static hosting cannot serve that API. Never cache API responses or enable the flag on a static site.
- Regenerate `index.html` import map, `sw.js` and `download.mjs` with the script. Avoid manual merge resolutions in the generated sections. Preserve named relative module imports and local CSS asset URLs for the offline copy.

## Quick review

Try `#benefits/practice`, `#benefits/campaign`, `#benefits/employee`, `#benefits/expeditions/practice`, `#install`, `#recover` and `#test`. Practice expeditions take five seconds. Confirm that the two Confetti Bombs produce a practice receipt for three seals and one gold piece. Check that closing the game mid-case and reopening preserves the level, board, stars, coins, companion, streak and timers.

Run the following with Node 24, then check the mobile view at 320, 393 and 412 CSS pixels, dark and light themes, animation off, and a fresh offline launch.

```sh
set -e
node make-worker.mjs
for test in benefits-test staffbenefits-test weekend-test install-test safekeep-test recovery-test cloud-api-test cloud-client-test expansion-test campaign-test office-test testroom-test offline-test portable-test
do
  TZ=America/Chicago node "$test.mjs"
done
```

For private deployment, also run the compiled host's `cloud-build-test.mjs`. Report visual changes, test failures and any migration concerns to Tommy before asking to promote.
