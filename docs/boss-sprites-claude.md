# Claude handoff for Dept. of Matching Things

All 19 boss pairs are on `codex/boss-sprites` in `NullableNinja/DOMT`. Use the [agenda](boss-art-agenda.md) to find a character, or [review all 228 frames](boss-roster.jpg). The branch includes the PNG masters, runtime WebPs, sprite map and offline bundle. Preserve concurrent UI work and use the private preview for integration testing.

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

## Integration status

- All 19 roster IDs resolve to combat and portrait sheets. Their 38 runtime WebPs total 3,503,532 bytes. The original Redline and Emberfold files are unchanged.
- The existing renderer selects poses and expressions. Redline’s dialogue uses `moodOf` in `dist/redline-story.mjs`. Availability of all the sheets does not imply a new dialogue scene for each character.
- When merging into a newer game build, regenerate the offline files with `node make-worker.mjs` after resolving the UI changes. Run `node tools/check-boss-art.mjs`, `node boss-art-test.mjs`, `node offline-test.mjs` and `node portable-test.mjs`.
- The art branch is separate from production.
