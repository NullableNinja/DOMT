# The Night Train · Cases 4,001–5,000

A hundred chapters, seventeen new silhouettes and four rules about a train on no timetable. All 1,000 cases are measured and the volume is open.

## In short

![Four typical boards: Quiet cars, Points, Timetable and Tunnel](night-train-boards.jpg)

**The story.** The office has been coupled onto the back of a sleeper train, and nobody can say where it goes. Pip and the staff search it car by car, while Redline writes eleven letters to his old friend Blueline and cannot let go of them, so Pip secretly posts them. At 4,500 they reach the cab and find it empty, with a hundred-year-old note: “Back in five minutes. Just seeing a snail across.” The driver is Mr. Puffin, who has been running after his own train ever since, because it never occurred to him to fly. At 5,000 the train stops in a valley nobody has colored in, beside a great wheel that has stopped, and Blueline is on the platform with a sign that says “You’re late.”

**New rules.** Quiet cars start at 4,001, Points at 4,251, Timetable at 4,501 and Tunnel at 4,751.

**Bosses.** A hundred, one every ten levels, all from the cast players already know. Redline returns for 30 reviews, where he reads out his letters. The CEO waits at 4,500 and The Shredder at 5,000. They have 245 to 1,010 hit points and players win 80% of first tries.

**Art still missing.** Each has a code-drawn stand-in, so nothing is broken without it. PNG, in `art-source/train/`. The names are set here; a small loader is still to be written when the first one arrives.

| File | Pixels | Picture | Shown in |
| --- | --- | --- | --- |
| `room-junction.png` | 1400 × 700 | The Night Train from the side, engine and nine cars, at a switch | Volumes 86–88, 92, 93 |
| `room-tunnel.png` | 1400 × 700 | The engine from the front in a tunnel, Smudge’s lantern on it | Volumes 96–99 |
| `room-cab.png` | 1400 × 700 | The empty cab: seat, lever, tea, and a bare coat hook with the brake behind it | Volumes 90, 91, 95 |
| `room-valley.png` | 1400 × 700 | The valley and the still wheel, nearly uncolored | Volume 100 |
| `room-carriage.png` | 1400 × 700 | Our office as a railway car, with chimney, porch and window boxes | Chapters 401 and 500 |
| `prop-coat.png` | 512 × 512, transparent | The driver’s big blue coat, to lift off the hook | Wherever the coat is a flap |
| `passenger-awake.png` | 256 × 256, transparent | A head in a nightcap, clear at 24 pixels | Quiet cars boards |
| `passenger-asleep.png` | 256 × 256, transparent | The same, eyes shut | Quiet cars boards |

Rooms are opaque, and the bottom quarter is floor where characters stand. Three sounds are missing too, each under a second: `train-whistle.mp3`, `train-rails.mp3` and `train-brake.mp3`, in `dist/audio/`. The conductor, Mr. Puffin, Blueline and the five map pages are painted and in the game.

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

## How hard it is

**With a coworker.** 993 cases, 24 first tries each, with two extra moves and one skill a level, the rules players have:

| | First tries won | Wanted |
| --- | ---: | ---: |
| All | 84.9% | 82–92% |
| Hard files and peaks | 74.8% | 65–80% |
| Bosses | 80.2% | 75–88% |
| Openers, practice, breathers | 91.0% | |

99.7% are won within three tries and nobody was stuck. Four cases were too hard and gained moves: 4,185 and 4,079 three each, 4,635 two, 4,509 one. On 576 new plays each they then won 60.6%, 75.0%, 58.3% and 58.2%. An earlier run read 4,079 about ten points lower at the same moves, for a reason not found yet.

**The bare board.** 200 attempts each, two extra moves and no tools, folds, staff skills or shuffles. Targets are the ones in [volume four](fourth-thousand.md).

| Kind | Cases | Wins | In the win range | Left | Wins with 3 or fewer left | Turns | Median seconds |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| First boards | 4 | 91.5% | 3 | 29.2% | 50.5% | 11.0 | 45 |
| Openers, practice, breathers | 208 | 91.6% | 187 | 28.2% | 26.2% | 16.3 | 71 |
| Regular | 568 | 80.8% | 552 | 19.5% | 39.3% | 19.9 | 88 |
| Peak | 100 | 68.2% | 97 | 13.8% | 50.2% | 23.0 | 103 |
| Hard file | 20 | 59.5% | 18 | 11.4% | 57.6% | 22.2 | 99 |
| Boss | 100 | 74.7% | 96 | 14.9% | 45.0% | 22.8 | 110 |
| All | 1,000 | 80.8% | 953 | 20.2% | 38.0% | 19.7 | 88 |

That table flatters the tuning, because the same attempts chose the moves. 200 players who had no say in it won 79.5%. 624 of 1,000 cases were inside their win range and 65 were more than five points outside. Seven cases have been dealt again since: 4,001, and six long boards of 39 to 57 moves that no deal could fix (4,088, 4,265, 4,543, 4,618, 4,886 and 4,978). Those six now have fewer blockers, five colors and 16 to 25 moves. On new players they win 76% to 90%. 4,543 (76.0%) and 4,618 (77.0%) came out just under their range in that check.

**A second tuning that is not in the game.** 450 rows were settled again to sit nearer the middle of their range. Two checks on unseen players put 807 and then 773 of 1,000 inside the win range, with a mean of 81.5% and 11 cases more than five points outside in the second. Most of the other misses are moves left over: about 700 come within three points of that target. 200 players a case cannot tell much beyond 800 from luck. It was never played with coworkers, so the rows that were stay. It is on the branch `claude/train-sim-2` at 921f688.

**Three sheets are copies.** Signal Lamp (from 4,301), Station Clock (4,551) and Platform Bench (4,601) have the same outline as Union Badge, Smudge’s Lantern and Wooden Type. They were planned as new ones. Their boards are measured, so they stay; `late-test.mjs` names them.

Numbers for each case are in [fifth-thousand.csv](fifth-thousand.csv).

**Bosses and the clock.** The calibrator used to call a case too long at 120 seconds. A boss is meant to take about 27 turns and a turn takes nearly five seconds, so the two aims fought each other: 22 bosses here run past it, 21 in the Mail Room and 17 in the Print Shop, and the median boss is the same in all three (about 115 seconds). Cutting hit points would make this volume's bosses shorter than the two before it. The limit for a boss is now 140 seconds. Two are over: 4,130 at 142 and 4,920 at 153.

Some regular boards are long too. 4,373 and 4,856 take about 150 seconds, and 4,856 is won with many moves to spare.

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
# With coworkers and skills, 50 cases from each start:
OUT=out-train FROM=4001,4251,4501,4751,4951 node sim/measure.mjs run crew
OUT=out-train node sim/measure.mjs read
```

Players numbered up to 9,999 chose the moves. 50,000, 100,000, 200,000, 300,000, 400,000, 500,000 to 622,000 and 650,000 are used up. Start new checks at 700,000.

`SAMPLE=1` limits any of them to a sample of about a hundred cases. Every finished case is appended at once, so a stopped run carries on where it was. `plan-train.mjs` lays the cases out again and keeps every row that has been measured.
