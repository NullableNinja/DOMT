# The first start

Loading screen, age question, agreement. Facts about data: [privacy-facts.md](privacy-facts.md). Reasons and open questions: [legal-open-questions.md](legal-open-questions.md).

## Two switches, both in `dist/age.mjs`

Run `node make-worker.mjs` after changing either.

| | |
| --- | --- |
| `APPROVED=false` (now) | The age question and its protections work. “What the game keeps” is linked from the question and from Settings. Nobody is asked to agree. The drafts are not in `dist/` |
| `APPROVED=true` | Both pages are published, and everybody agrees once. Who has given an age is not asked again. The build stops while a page still has a gap or says DRAFT |
| `ALL_CHILDREN=true` | No question. Everybody is treated as under 13 |

The texts are in `legal/`. `facts.html` and `kids.html` are shared by the pages. Parts between `<!--if people-->` and `<!--end-->` appear only when that feature's code is in `dist/`, so profiles, own levels, the play time reminder and the family account bring their own paragraphs. `node legal/build.mjs <folder>` writes both drafts for reading. The build also stops if `ACCOUNTS` is on while `APPROVED` is off.

To publish them: fill every `<mark>`, take out the line with DRAFT in both files, set `APPROVED=true`.

## For other code

`createAge({key,who})` in `dist/age.mjs` is the only place that knows the age group and the agreed version. `who` is a profile; the first player has none. In `app.mjs` it is `age`.

| Call | Answer |
| --- | --- |
| `ageGroup()` | `null`, `child`, `teen`, `grown` |
| `mayShare()`, `mayUseCloud()` | A new friend's link, a new save code |
| `mayUseEmail()` | Email sign-in. 16 and over only |
| `mayCount()`, `countsAtFirst()` | Totals at all, totals switched on from the start |
| `agreed()`, `current()` | The agreed version, and whether it is today's |

Before something a child cannot open alone: `door.need('share',()=>…)` or `door.need('cloud',()=>…)`. It runs at once for whoever may. Otherwise it asks, puts back the sheet that was open, and then runs. A new kind needs a name in `OPENS` (`age.mjs`) and a sentence in `WHY` (`age-door.mjs`).

To show both pages again after a change: a new `TERMS` in `age.mjs` and the same version in both texts. Everybody sees it once, on the map. `age-test.mjs` compares them. A child without a grown-up is asked to fetch one again after a week, never sooner.

The sum comes from `gate.mjs`, the one gate of the whole game (made in `claude/star-gems`, the same file).

## The loading screen

It is written in `loading/`. `make-worker.mjs` puts it at the top of `index.html` and all style sheets below it, in the order they stand in, wherever they stood. So for a merge conflict in `index.html` take either side, keep every style sheet once, and run `make-worker.mjs`. Somebody new sees Pip fold himself. Everybody else sees how one of the powers they have met is made, picked at random (`globalThis.foldMet`, set from `seen` by the first script of the page). `age-test.mjs` lays every pattern in the real engine. `app.mjs` removes it in the same step that draws the map. It is not on the page for the first 0.3 seconds. The bar is the number of files that have arrived out of those read at the start; `make-worker.mjs` writes that number. When loading fails, or the game throws before its first screen, it says so and offers Try again. After twelve seconds without a new file it says that the line is slow.

Time until the map with Play was on screen, in milliseconds, median, old (c1bc6a1) and new by turns on one machine:

| | Old | New | First paint, old and new |
| --- | ---: | ---: | --- |
| Fast line, normal processor, 25 runs | 390 | 389 | 144, 176 |
| Fast line, 4x slower processor, 15 runs | 1332 | 1414 | 436, 484 |
| Slow line (200 KB/s, 150 ms), normal processor, 4 runs | 7347 | 7355 | 2744, 508 |
| Slow line, 4x slower processor, 7 runs | 7687 | 7740 | 2892, 568 |

On the slower processor half of all runs lie between 1224 and 1457 (old) and 1247 and 1498 (new), so the 82 ms are partly noise, but a small delay is likely there. The same build with and without the loading screen, 21 runs each on the slower processor: 1437 with it, 1439 without.

Two things had cost time and are gone: a screen that was there but invisible (its animation ran all along), and an observer for every file.

## Checks

- `node age-test.mjs`: groups, what is kept, totals, wording, and the pages against the code.
- `NODE_PATH=$(npm root -g) node tools/age-check.cjs [folder]`: visits in a real browser, with everything that is sent. `tools/age-approved.mjs` builds the other states for it.
- The tools that seed a save also seed a grown-up's answer, or the question would stand in their way. Other scripts can set `unfolded-save-v1-age-v1` to `{"group":"grown","by":"self","terms":"2027-01","ok":[],"met":"2027-01"}`.
