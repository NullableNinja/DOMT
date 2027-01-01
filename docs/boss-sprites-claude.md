# Claude handoff for Dept. of Matching Things

Please integrate the boss art from `NullableNinja/DOMT` branch `codex/boss-sprites` into your current UI branch for preview. Fetch the branch and read [the agenda](boss-art-agenda.md) and [the existing UI notes](employee-benefits-ui.md). Bring across the checked master pairs and their supporting docs and check script. Preserve your UI changes. Keep the art branch available for more pairs. Redline and Emberfold are the first two. Leave production and GitHub Pages unchanged.

## Read each frame directly

For each checked entry, use `art-source/boss-<key>.png` for combat and `art-source/boss-<key>-portraits.png` for conversations. Each transparent master is 1536 × 1024. Keep each 512 × 512 cell square, align the feet or bust edge at y = 471 and retain the padding. Change frames instantly at the cut. Sliding across the atlas will expose the neighbors.

| Index | CSS position for a 300% × 200% background | Combat | Portrait |
| --- | --- | --- | --- |
| 0 | 0% 0% | Confident idle | Smug |
| 1 | 50% 0% | Wind-up | Angry |
| 2 | 100% 0% | Strike | Surprised |
| 3 | 0% 100% | Hurt | Embarrassed |
| 4 | 50% 100% | Rage | Thoughtful |
| 5 | 100% 100% | Defeated | Genuinely happy |

## Integration

- Key a boss-specific renderer by `bossFor(s).sprite` from `dist/office.mjs`. Redline is 24 and Emberfold is 1. Redline can replace another boss while the original employee is still the recruit. Leave companion art and the staff directory alone. For unmapped IDs, failed loads or unavailable assets, keep the existing `creature()` fallback.
- Work with `bossCard`, `bossScene`, the combat HUD, the existing attack frame and `bossWin` in `dist/app.mjs`. Use a fitting face for dialogue and let players see the complete character in action. Give the full wing sweep and pencil tip room. Keep the goals, moves, boss health and board readable on a narrow phone.
- Play wind-up then strike in the existing attack window of 430 ms. Redline swings his pencil. Emberfold opens his wings, then flings folded embers. Show a brief hurt reaction when HP drops and return to idle or rage according to `phase === 2`. Finish on the defeated pose when HP reaches zero. Clear pending animation callbacks on new rounds and screen changes. Preserve reduced motion, accessible names, gameplay timing, scoring and rewards.
- Keep the masters outside `dist/`. Export optimized transparent WebPs for runtime, keeping the same grid. Resolve with `window.DOMTFiles?.(filename) || filename` where supported. Measure the offline download impact. Regenerate the offline bundle with `node make-worker.mjs` after served assets change.
- Keep both storage namespaces, recovery history, portable transfer and cloud handling intact. The Pages key is `unfolded-save-v1` and the private preview key is `domt-playtest-v21`. The renderer needs no new save fields.

## Acceptance checks

1. Run `node tools/check-boss-art.mjs` with ImageMagick installed. It checks checklist coverage against the game roster, the frame bounds, centering, baseline and specks in every published master. Review the art by eye too.
2. Run the relevant existing tests, including `node rival-test.mjs`, `node office-test.mjs`, `node recovery-test.mjs`, `node portable-test.mjs` and `node offline-test.mjs`. Add regression coverage for frame selection and the missing-sheet fallback.
3. Try `#test/boss-10` for Emberfold and `#test/boss-30` for Redline. Verify a boss without new art too. Check normal campaign arrival and victory separately because practice skips parts of the presentation.
4. Check narrow portrait layouts, motion disabled, offline relaunch and an existing save after upgrade. Send Tommy the preview branch, screenshots or a short recording, test results and any open issues. Wait for approval before publishing live.

## Integrated so far

- `dist/boss-art.mjs` and `dist/boss-art.css` draw every boss by sprite ID. All 19 have an attack mark. Bosses without a sheet keep their staff art and still leap over the board.
- To add a finished pair, check it off in the agenda, run `node tools/build-boss-art.mjs`, then `node make-worker.mjs` and `node boss-art-test.mjs`. Nothing else needs editing.
- Each pair adds about 155 KB to the offline game. All 19 will add about 3 MB.
- Redline's portraits change with his lines (`moodOf` in `dist/redline-story.mjs`).
- Branch `claude/boss-preview` holds this work. It is not in production.
