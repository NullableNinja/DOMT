# Rescue

![From the start card to the end](rescue.jpg)

The bonus stage after levels 35, 75, 115, 155 and so on. Memo, the mail bird, is stuck in a small mail room that stands on the board. The room is full of letters and parcels, and a filing cabinet on wheels rolls nearer. The board is the plug under the room: matches take pieces away for good, and the paper runs down into the gaps.

| | |
| --- | --- |
| Which stage is what | `stage-kinds.mjs`, one table for Rush Hour, Rescue and the quiet stages |
| Rules, save, prize | `rescue.mjs` |
| Board without refill, the lift, the shake | `runsDry`, `rise` and `shake` in `engine.mjs` |
| Room, friend, cabinet, clock, cards | `rescue-ui.mjs`, `rescue.css` |
| Loose paper | `rescue-paper.mjs`, one canvas, a drawing only |
| How hard it is | `node rescue-report.mjs 200` |

## Rules

- **Nothing falls in from above.** The stack is nine wide and seven high. Six more rows wait under the floor: when every column has run down by one, a row comes up from below. A single stack of 63 was gone after 5 to 8 moves, over before anything can happen.
- **104 to clear.** Every piece that leaves counts one. A column that is empty to the bottom is a drain: it stays open, and each one counts one more per move.
- **Seventy seconds.** The clock starts with the first swipe and stands still while things fall, behind a card and in the background.
- **Looking around is allowed.** After four seconds without a match the friend holds the cabinet, and the clock runs at a quarter of its speed until the next move. Its disc turns green meanwhile, and the very first time it is said: "Take your time. The clock slows down." Once for each player (`-slow-v1` beside the save).
- **A match gives time back,** the more the nearer the cabinet is. Plain, good (four or more, or a chain), big: 0, 1, 2 seconds until half time, growing to 4, 10, 14 at the last moment.
- **The cabinet** has twelve steps. The first ones are quicker than the last.
- **The last third** (23 seconds): the friend looks worried and braces himself more often, and the clock ticks softly every two seconds, in the last ten every second.
- **No clock:** 36 moves, a step for every three, and a good match gives one back. It is the same switch as for Rush Hour, kept on the device for each player (`clockFor` in `rush-ui.mjs`).
- **No match left:** Memo shakes the pile, for free. If no order of the pieces helps, one becomes a popper.
- **Too late:** a bump, a sneeze, and "Good try!", or "So close!" when a quarter or less was left. Nothing is lost. "Once more" starts with 18 cleared, the third time with 36. After the second loss "without a clock" is the first choice, with the same head start. Going on is always possible.
- **The end** is prouder the more time was left. The prize is not.
- **60 coins,** once, for everybody who gets there.

The picture follows the count and never the other way round. The chute in the ceiling tops the room up, so its paper sinks evenly to nothing at 104. Paper in the board is smaller and in the shade, so the pieces are seen first. From 390 by 800 the room is taller and Memo larger (`--room`, `--memo`). Every picture of the paper is turned once and kept: turning them in every frame made half of all frames late on a phone slowed down four times, now it is 7 to 8 in a hundred, as in an ordinary level.

![Sizes](rescue-sizes.jpg)

## How hard it is

`node rescue-report.mjs 300`. Seconds are what somebody takes to find a move, from half to one and a half times the number. Falling pieces cost nothing.

| Player | Seconds a move | First try | With a second | Left: one in ten, middle, nine in ten | No clock |
| --- | ---: | ---: | ---: | --- | ---: |
| Quick | 2 | 100% | 100% | 36, 46, 56 s | 100% |
| Ordinary grown-up | 3 | 100% | 100% | 25, 31, 43 s | 100% |
| Unhurried | 5 | 100% | 100% | 17, 24, 30 s | 100% |
| Child of six that looks around | 8 | 93% | 100% | 6, 13, 21 s | 100% |
| Any move at all | 5 | 100% | 100% | 11, 17, 24 s | 100% |
| Very slow child | 12 | 44% | 81% | 6, 12, 19 s | 100% |

Nobody had less than 42 seconds within the first half minute of looking. These are simulated players.

Why not simply a shorter clock: an ordinary player needs about 51 seconds for the 17 moves, the child about 156 for 19 or 20. At 1:30 with a little time back, the ordinary player still had 49 seconds left and the child won one game in ten or fewer. So the help depends on how near the cabinet is and how long somebody looks.

## The save

No new field. The board is stored as the bonus stage it replaces:

| Field | Meaning here |
| --- | --- |
| `initialMoves` | 1800 with the clock, 9036 without. Only a mark: this is what makes it a Rescue, and the clock runs 70 seconds |
| `moves` | Tenths of a second left, or moves left |
| `mask` | A space that ran empty is no space any more |
| `cargoStarts` | One number: rows still under the floor |
| `variant` | The seed plus the number of lost tries |
| `goals[0].done` | How much has run off |
| `stamps[n]` | Seconds left × 10 + 2. Quiet stages end in 0 or 5, Rush Hour in 1 |

Whoever won the quiet stage keeps it, and so does one that is half played. Versions 2.7 (5bd3bf4) and 2.9.4 (07e1691) read these boards: `OLD=/path/to/its/dist node rescue-test.mjs` checks it. They would play on with refill.

## Another scene

Add a row to `SCENES` in `rescue.mjs`: a boss with a sheet of six poses, a name, a sentence and five lines. The room and what comes nearer are drawn in `ROOMS` in `rescue-ui.mjs`. Its loose things go into `SETS` in `rescue-paper.mjs`.

## The rooms

| After | Room | Who | What runs off | What comes nearer |
| --- | --- | --- | --- | --- |
| 35, 115, 195... | Return to Sender | Memo | Letters and parcels | A filing cabinet on wheels |
| 75, 155, 235... (from 3.1) | Spin Cycle | The Sock Collector | Foam and odd socks | A washing machine that walks while it spins |

![Spin Cycle](rescue-wash.jpg)

![At 320x568 and 393x852, with the line that is said once](rescue-wash-sizes.jpg)
