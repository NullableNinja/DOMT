# The Mill · Cases 5,001–6,000

A hundred chapters, twenty new silhouettes and three rules about a river, wet paper and second thoughts. The volume is written, laid out and playable, but closed: it opens by itself once every case in `dist/mill-budgets.mjs` has a move budget. Until then players keep the [long file](long-file.md) at 5,001–6,000.

## The rules

| First case | Rule | In one sentence |
| --- | --- | --- |
| 5,001 | Sluice | Every space you clear becomes a channel. Dig one unbroken channel from the spring to the wheel. |
| 5,251 | Pulp | Push a lump and it rolls until something stops it. Lumps that touch stick together, and enough of them make a sheet. |
| 5,501 | Rejects | A red-marked piece only accepts a match of four, or a power. A match of three sends it back to the top. |
| 5,751 | High water | No new rule. All three take turns, with everything from the press and the mail. |

RULES_RESULTS

Nothing can lock a board. The water always has a route of spaces that can be matched, a wheel is always placed on one, and dug channels stay dug. Lumps can be pushed even when nothing matches, a new one drops in when a sheet is pressed, and a finished sheet folds into a plane. A reject keeps its color, falls like any piece and can be approved by any power or tool.

Each rule starts on a quiet board and has three practice boards in the same chapter. Later it opens every chapter in its era and shares the seventh case with the earlier rules. Boards in a debut chapter use at most three rules. All others use at most four, except the boss at the end of each volume, which may use five. No chapter repeats a sheet or a job, and no case repeats a sheet, job and extra rule from any case before it, the Night Train's planned ones included.

## The story

`dist/mill-story.mjs` has 20 volumes of five chapters. The train stops beside a still wheel, and Blueline is waiting. 5,001–5,250 is the dry valley, 5,251–5,500 goes from the pulp vat up to the dam, 5,501–5,750 is Redline learning to write YES, and 5,751–6,000 brings the dam down and the river home. Case 5,500 is the turn and case 6,000 the ending. `dist/mill-redline.mjs` has his 30 reviews, numbered 151–180. Pop-ups are drawn in `dist/mill-scenes.mjs`, and the 100 bonus cases are in `dist/mill-bonus.mjs`. Art that would improve any of it is listed in [mill-art.md](mill-art.md).

## With and without the Night Train

The campaign is a list, so case 5,001 needs 5,000 cases in front of it. If a volume before this one has not shipped, `drawMill` marks those levels as filed and the engine deals them from the long file, board for board as today. Their chapters get a plain page each and their bonus cases keep the numbered editions. With the Night Train in place none of that is used.

Joining the two branches touches the same lines in 14 files. Every one is a list that needs both entries.

SAMPLE_RESULTS

## Opening the volume

`millReady` in `dist/mill-budgets.mjs` is true once no row ends in a dash and the Print Shop is open. Setting `globalThis.volumeFourPreview` and `globalThis.volumeSixPreview` to true before the modules load opens it for tests and previews, and `mill-preview.mjs` does that.

When it opens:

- An endless board already in play at 5,001–6,000 loads and finishes as it was dealt. Boards carry their own rules in the save.
- Players past 5,001 keep their level, stars, coins and bonus stamps. The chapters they passed are open in the Storybook.
- Cases they replay are dealt from the new volume.

## Reproduce

```sh
node calibrate-mill.mjs /tmp/mill.jsonl
REPAIR=20 node calibrate-mill.mjs /tmp/mill.jsonl
node mill-report.mjs /tmp/mill.jsonl /tmp/mill.json
node volume-six-test.mjs /tmp/mill.json
CHECK=1 node calibrate-mill.mjs /tmp/unseen.jsonl
```

`SAMPLE=1` limits any of them to the sample. `plan-mill.mjs` lays the cases out again and keeps every row that has been measured.
