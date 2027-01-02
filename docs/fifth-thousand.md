# The Night Train · Cases 4,001–5,000

A hundred chapters, twenty new silhouettes and four rules about a train on no timetable. It is closed: 200 players the tuning never saw won 79.5% against 80.7%, and 65 cases fell more than five points outside their range, the opening case among them. Those are being settled again (see below). Until then players keep the [long file](long-file.md) at 4,001–5,000, and the row for 4,001 in `dist/train-budgets.mjs` has a dash in place of its moves.

## The rules

| First case | Rule | In one sentence |
| --- | --- | --- |
| 4,001 | Quiet cars | Clear a passenger's space to tuck them in. The car you match in goes quiet for one move, and nobody can be tucked in there. |
| 4,251 | Points | The train rolls one space after each move. Match sideways and it stays on its track, match up and down and it changes tracks. Stop at the stations. |
| 4,501 | Timetable | The train stops on every third move. Only then do pieces you clear on the platform go aboard. |
| 4,751 | Tunnel | Clear a dark space to look there. The number says how many steps away the lost thing is, and the light shows where it can't be. |

Each was played by three simulated players: one who reads the rule, one who only takes what the rule offers this move, and one who ignores it. Median moves to finish, 50 games each on five sheets:

| Rule | Reads it | Takes what is there | Ignores it |
| --- | ---: | ---: | ---: |
| Quiet cars, 8 passengers | 14 | 16 | 22 |
| Points, 6 stations | 11 | 45 | 45 |
| Timetable, 24 bags | 15 | 21 | 24 |
| Tunnel, 3 lost things in the whole sheet | 6 | 13 | 10 |

What changed from the pitch:

- **Tunnel** was going to hide pieces face down. That takes away the one thing a player reads, and a hint could only be unhelpful or cheat. It is now a hot-and-cold search. The pieces stay visible and the numbers are always true. Hints and airplanes use the same numbers and never look at the hiding place, which the test proves by moving it.
- **Points** had one train that "turns". On an open board nobody could say which way a turn went. Two tracks side by side make it one question: this track or the other one. Small chips on the two next spaces show which match leads where.
- **Timetable** first used a small platform and 14 bags. Players who ignored it finished almost as soon. A 5 × 2 platform and 20 or more bags make the third move worth saving up for. The teaching board asks for 12.
- **Tunnel** also started too small. The dark now grows from 5 × 5 to the whole sheet over the volume.

Nothing can lock a board. A quiet car wakes again after one move in another car. The train turns round at the end of the line. Tools, folds and shuffles are not moves, so the train and the timetable wait for them, and a tool can still tuck somebody in.

Each rule has a quiet first board, three more practice boards in the same chapter and one in the test room. Later it opens every chapter in its era and shares the seventh case with the earlier rules. Limits on rules per board and repeats are the same as in [volume four](fourth-thousand.md).

## The story

Twenty volumes of five chapters in `dist/train-story.mjs`, thirty Redline reviews in `dist/train-redline.mjs` (eleven are his letters to Blueline), and a hundred tickets in `dist/train-bonus.mjs`.

- **4,500:** the cab is empty. A note says "Back in five minutes. Just seeing a snail across." It is a hundred years old.
- **5,000:** the train stops in a valley beside a great wheel that is not turning. Blueline is on the platform with her sign.
- **Left open for volume six:** the scenery fades to blank paper over the last thirty chapters, the mill receipt reads "One sheet, large. Blank.", and whoever is in berth 13 writes in Pip's hand.

The driver is a puffin called Mr. Puffin. It never occurred to him to fly. The conductor, the driver and Blueline are painted, and load only on the page that shows them (`dist/train-cast.mjs`). Art still wanted is in [night-train-art.md](night-train-art.md).

## First results, before the cases are settled again

All 1,000 cases are measured, each with 200 attempts, Pip's two extra moves and no tools, folds, staff skills or shuffles. Targets are the ones in [volume four](fourth-thousand.md).

| Kind | Cases | Wins | In the win range | Left | Wins with 3 or fewer left | Turns | Median seconds |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| First boards | 4 | 89.8% | 2 | 26.3% | 57.0% | 11.0 | 45 |
| Openers, practice, breathers | 208 | 91.6% | 188 | 28.2% | 26.2% | 16.5 | 71 |
| Regular | 568 | 80.8% | 554 | 19.5% | 39.2% | 20.0 | 88 |
| Peak | 100 | 68.0% | 99 | 13.7% | 50.5% | 23.0 | 103 |
| Hard file | 20 | 58.3% | 19 | 10.8% | 59.8% | 22.1 | 99 |
| Boss | 100 | 74.7% | 96 | 14.9% | 45.0% | 22.8 | 110 |
| All | 1,000 | 80.7% | 958 | 20.1% | 38.0% | 19.9 | 89 |

The lowest case is 4,185, a hard file, at 54.0%. Each quarter of the volume wins 80.7% to 80.9%. Numbers for each case are in [fifth-thousand.csv](fifth-thousand.csv).

**Bosses and the clock.** The calibrator used to call a case too long at 120 seconds. A boss is meant to take about 27 turns and a turn takes nearly five seconds, so the two aims fought each other: 22 bosses here run past it, 21 in the Mail Room and 17 in the Print Shop, and the median boss is the same in all three (about 115 seconds). Cutting hit points would make this volume's bosses shorter than the two before it. The limit for a boss is now 140 seconds. Two are over: 4,130 at 142 and 4,920 at 153.

## Opening the volume

`trainReady` in `dist/train-budgets.mjs` is true once no row ends in a dash and volume four is open. Cases 1–4,000 are the same either way. A board already in play at 4,001–5,000 loads and finishes as it was dealt. Players past 4,001 keep their level, stars, coins and stamps, and the chapters they passed are open in the Storybook.

Saves gain no new fields. A board's own `concept` carries the rule, and `validTrain` checks it on import.

## Adding volume six

`dist/rulebook.mjs` is now a list of volumes. Add one entry with the same calls as `trainBook`. The engine and the page do not need to know whose rule it is.

## Reproduce

```sh
node calibrate-train.mjs /tmp/train.jsonl
REPAIR=20 node calibrate-train.mjs /tmp/train.jsonl
REPAIR=40 node calibrate-train.mjs /tmp/train.jsonl
node train-report.mjs /tmp/train.jsonl /tmp/train.json
node volume-five-test.mjs /tmp/train.json
HOLD=100000 CHECKED=/tmp/check.jsonl node calibrate-train.mjs /tmp/train.jsonl
node train-report.mjs /tmp/train.jsonl /tmp/train.json
CHECK=300000 node calibrate-train.mjs /tmp/unseen.jsonl
```

`SAMPLE=1` limits any of them to a sample of about a hundred cases. Every finished case is appended at once, so a stopped run carries on where it was. `plan-train.mjs` lays the cases out again and keeps every row that has been measured.
