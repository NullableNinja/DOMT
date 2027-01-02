# The first start

Loading screen, age question, agreement. Facts about data: [privacy-facts.md](privacy-facts.md). Reasons and open questions: [legal-open-questions.md](legal-open-questions.md). Paragraphs for later features: [legal-ready-paragraphs.md](legal-ready-paragraphs.md).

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

To show both pages again after a change: a new `TERMS` in `age.mjs` and the same version in both pages. Everybody sees it once, on the map. `age-test.mjs` compares them.

## The loading screen

It is markup and style inside `index.html`, above the style sheets, and `app.mjs` removes it in the same step that draws the map. It is not on the page for the first 0.3 seconds. The bar is the number of files that have arrived out of those read at the start; `make-worker.mjs` writes that number. When loading fails, or the game throws before its first screen, it says so and offers Try again. After twelve seconds without a new file it says that the line is slow.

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
- `NODE_PATH=$(npm root -g) node tools/age-check.cjs [folder]`: nine visits in a real browser, with everything that is sent.
- The tools that seed a save also seed a grown-up's answer, or the question would stand in their way. Other scripts can set `unfolded-save-v1-age-v1` to `{"group":"grown","by":"self","terms":"2027-01","ok":[],"met":"2027-01"}`.
