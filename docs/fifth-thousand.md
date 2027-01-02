# The Night Train · Cases 4,001–5,000

A hundred chapters, twenty new silhouettes and four rules about a train on no timetable. The volume is written, laid out and playable, but closed until every case has a measured move budget. Players keep the [long file](long-file.md) at 4,001–5,000 until then.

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

The driver is a puffin called Mr. Puffin. It never occurred to him to fly. Art that would help is in [night-train-art.md](night-train-art.md).

## First pass

All 1,000 cases have been dealt and measured once, each with 200 attempts, Pip's two extra moves and no tools, folds, staff skills or shuffles. Targets are the ones in [volume four](fourth-thousand.md).

| Kind | Cases | Wins | In the win range | Left | Wins with 3 or fewer left | Turns | Median seconds |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| First boards | 4 | 91.1% | 3 | 29.9% | 51.3% | 10.7 | 46 |
| Openers, practice, breathers | 208 | 91.1% | 158 | 29.5% | 26.3% | 16.2 | 70 |
| Regular | 568 | 80.3% | 486 | 20.3% | 38.2% | 20.2 | 88 |
| Peak | 100 | 67.2% | 76 | 15.3% | 49.9% | 22.1 | 98 |
| Hard file | 20 | 59.4% | 16 | 12.0% | 62.8% | 19.5 | 88 |
| Boss | 100 | 74.3% | 81 | 15.6% | 44.6% | 22.3 | 107 |
| All | 1,000 | 80.3% | 820 | 21.1% | 37.4% | 19.7 | 88 |

The 180 misses are mostly close (the lowest case wins 53.0%). They need the `REPAIR` pass before their numbers go into `dist/train-budgets.mjs`, because that file opens the volume the moment its last row is filled. The pass starts from `docs/fifth-thousand-first-pass.jsonl.gz`.

## Opening the volume

`trainReady` is true once no row in `dist/train-budgets.mjs` ends in a dash and volume four is open. Until then the shapes, recipes, chapters, reviews, pop-ups and tickets all export nothing. Cases 1–4,000 are the same either way. Setting `globalThis.volumeFourPreview=true` and `globalThis.volumeFivePreview=true` before the modules load opens it for tests and previews.

Saves gain no new fields. A board's own `concept` carries the rule, and `validTrain` checks it on import.

## Adding volume six

`dist/rulebook.mjs` is now a list of volumes. Add one entry with the same calls as `trainBook`. The engine and the page do not need to know whose rule it is.

## Reproduce

```sh
gunzip -c docs/fifth-thousand-first-pass.jsonl.gz > /tmp/train.jsonl
REPAIR=20 node calibrate-train.mjs /tmp/train.jsonl
node train-report.mjs /tmp/train.jsonl /tmp/train.json
node volume-five-test.mjs /tmp/train.json
CHECK=1 node calibrate-train.mjs /tmp/unseen.jsonl
```

`SAMPLE=1` limits any of them to a sample of about a hundred cases. Every finished case is appended at once, so a stopped run carries on where it was. `plan-train.mjs` lays the cases out again and keeps every row that has been measured.
