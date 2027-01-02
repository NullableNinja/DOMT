# Rush Hour

![Start card, Mail Sorting, Paper Storm in the light theme, a result; below 320x568, sideways, and the start in calm mode](rush-hour.jpg)

One minute, no move limit, every piece counts. It takes the place of every second bonus stage, from level 45 on: after 45, 65, 85 and so on. `dist/stage-kinds.mjs` has the table. After 15, 25, 35 and 55 the quiet bonus stage stays as it was.

| | |
| --- | --- |
| Rules, themes, prizes, save | `dist/rush.mjs` |
| Clock, counters, cards, pace | `dist/rush-ui.mjs`, `dist/rush.css` |
| Test | `rush-test.mjs` |
| What players clear and earn | `node rush-report.mjs [games] [theme] [round]` |

## How it plays

- The clock starts with the first swipe. It stands still from the third wave of a chain (the face turns green), during a pause and when the app is left. A gap in time never costs more than a quarter of a second.
- It cannot be lost. At the end: "Time!", and every power that is left goes off, at least three of them. That counts too.
- The stamp is always earned. Skip works as on any bonus stage.
- The last ten seconds tick softly, and the clock turns orange and breathes. No alarm.
- After a reload, a pause or a visit to the map a card covers the board. The clock runs on as soon as it is put away, not with the next swipe, so there is no free time to think.
- There are always five colors, at every height of the office, so the steps hold for every stage.

## Themes

They take turns. Each has its own sheet, and its own power falls in every few moves.

| After level | Theme | Falls in | Steps with the clock | Steps with 20 moves |
| --- | --- | --- | --- | --- |
| 45, 145 … | Mail Sorting | Airplane, every 3rd move | 160, 250, 340 | 150, 240, 330 |
| 65, 165 … | Paper Storm | Rocket, every 3rd | 180, 300, 400 | 170, 270, 390 |
| 85, 185 … | Lunch Rush | Kite, every 4th | 210, 320, 430 | 190, 290, 450 |
| 105, 205 … | Office Party | Confetti Bomb, every 7th | 210, 310, 390 | 170, 260, 330 |
| 125, 225 … | Coffee Run | Popper, every 4th | 160, 260, 370 | 150, 240, 340 |

## Prizes

30, 15 and 15 coins. The quiet stage pays 50. Each step pays once. Playing again pays only steps that are new.

Simulated, 100 games for each row and theme. A child swipes every 3 seconds, ordinary is 1.6, quick 0.9.

| Player | First step | Second | Third | Coins |
| --- | --- | --- | --- | --- |
| Child, clock | 99 to 100% | about 80% | about 33% | 47 |
| Child, 20 moves | 96 to 100% | 73 to 85% | 25 to 39% | 45 to 47 |
| Ordinary, clock | 100% | 100% | 100% | 60 |
| Ordinary, 20 moves | 100% | 93 to 100% | 68 to 81% | 54 to 57 |
| Quick, clock | 100% | 100% | 100% | 60 |

This child sees the best move one time in ten. One who swipes anything that matches gets the first step at least 95% of the time the second about half the time, and the third about one time in ten.

## Without the clock

The same stage with 20 moves and the same prizes. The switch is on the start card and in Settings. In calm mode this is the start, until somebody chooses. The choice belongs to whoever plays. It lies beside the save (`unfolded-save-v1-clock-v1`, see docs/profiles.md) and is not part of it, so a backup does not carry it.

## The pace

`createRush().sleep` runs everything on this board at 0.55 of its time, falls take 130 ms at most and a blast 240. A swipe while the board still moves ends all waiting at once. It is the next move if the same two pieces lie there when the board rests, even while they still fall. If others lie there, it would be a move nobody meant, and the board is ready for the next try.

Measured in the browser on Coffee Run, one game each, on a desktop-class machine. A minute here is a real one. In the stage there are a few more moves, because long chains stop the clock.

| Player | Moves a minute | Moves in the stage | Waits for the board: half under, nine in ten under | The stage lasts |
| --- | --- | --- | --- | --- |
| Child | 20 | 21 | 5 ms, 10 ms | 64 s |
| Ordinary | 37 | 41 | 5 ms, 18 ms | 67 s |
| Quick | 67 | 78 | 40 ms, 132 ms | 70 s |

The quiet stage takes 69 moves a minute at most, this one over 200. With the processor slowed down four times Paper Storm runs at 57 frames a second on average, and 4 of 1,247 frames took longer than 34 ms. The quiet stage on the same machine: 55, and 19 of 1,169.

## The save

No new field.

| Field of the bonus board | Meaning |
| --- | --- |
| `initialMoves` | 600 with the clock, 9020 without. No quiet stage has either |
| `moves` | Tenths of a second left, or moves left |
| `goals[0]` | Pieces cleared, of 10,000. Both numbers are the result once it is over |
| `stamps[n]` | `steps * 1,000,000 + pieces * 100 + (clock ? 0 : 10) + 1`. It always ends in 1. Scores of the quiet stage end in 0 or 5 |

A quiet stage that was won or begun before the update stays the quiet stage (`rushHere`).

## Going back to a version without this

Nothing has to be prepared. Checked with 2.9.3: it opens the save in the browser, and it opens backups with a stage half played or finished, with and without the clock.

- A stage half played shows as a bonus stage with a goal of 10,000 and many moves. Skip works, and so does Restart, which deals the quiet stage.
- "Best score" in the album shows the number from the table above, such as 2,031,201.
- Coins and stamps stay. Coming forward again, the result is still there.
