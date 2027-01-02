# Supply shop prices

Coins come from play only. A level pays 80 to 95 coins, so prices are set in levels at about 88 coins.
Coin tiles are expected to add 10 to 15%, or about 100 a level.

| | Coins | Levels at 88 | Levels at 100 |
|---|---:|---:|---:|
| One tool | 35-75 | under 1 | under 1 |
| One helper | 30-80 | 1 | 1 |
| First treasure, paper, effect | 300-500 | 4-6 | 3-5 |
| A month: paper and outfit | 4,000 | 45 | 40 |
| One upgrade | 2,500-6,000 | 28-68 | 25-60 |
| Golden Pip | 25,000 | 284 | 250 |
| Every lasting thing outside the months | 139,700 | 1,588 | 1,397 |
| Twelve months | 48,000 | 545 | 480 |
| Paper tower, floors 1-18 | 47,250 | 537 | 473 |
| Each floor after that | 5,000 | 57 | 50 |

- Something is always in reach: tools and helpers cost about one level.
- Something is always worth saving for: each shelf climbs by roughly 1.5 to 2 times, and "Save for this" keeps one goal on the front page.
- It never runs out: a new pair each month, and a paper tower with no top floor.
- A Streak saver cost 150 when a loss emptied the whole ball. A loss at 10 now drops to 5, so a saver is worth less and costs 80. "Keep going" for 40 also keeps the streak, so the loss sheet offers a saver only when it is already owned, when more moves cost more, or when they are out of reach.
- Coins never buy coins. A ticket for double pay is either always right or never right, and either way it is a chore.

Shelves open at 9 (tools, papers, outfits), 30, 50, 70, 90, 110 and 130. Monthly things stay in the shop after their month.

## Bring along and hot cocoa

The limits are in `roomFor()` in `dist/ladder.mjs`, so a budget for all help can replace them in one place.

- A board has two places. Anything free takes one and a lit ball takes another. What is left is for the player.
- Free gifts do not add up. Cocoa turns a streak's Rocket into a Cutting Kite. Without a streak it brings a Popper.
- A Rocket or a Popper costs 30, a third of a level's pay. Both together cost what a Head start did. Old Head starts became one of each.
- Confetti is the tool from under the board, at its price. Used before the first move it is no stronger than used later.
- Cocoa comes from every second boss from level 80, one cup a day at most, and is never for sale. Ten minutes of play is about 8 wins. About 4 tries in 10 are warm. With a cup from every boss it was 7 to 9 in 10, which is a rule and not a gift.

Win rates of the seeded player with Pip's two extra moves, and no coworker, skill or equipment (`boost-report.mjs`):

| Start | Levels 41-399 | Bosses 50-400 | Coins |
|---|---:|---:|---:|
| Nothing | 83.9% | 73.1% | |
| Popper, from cocoa | 85.6% | 81.0% | free |
| Rocket, from a streak of 5 | 85.9% | 81.1% | free |
| Kite, from a streak of 5 and cocoa | 88.9% | 84.7% | free |
| Rocket and Super Confetti, from a streak of 10 | 87.8% | 83.5% | free |
| Kite and Super Confetti, from a streak of 10 and cocoa | 90.2% | 86.7% | free |
| Rocket and Popper | 89.0% | 85.6% | 60 |
| Confetti | 93.4% | 88.9% | 75 |
| Popper and Confetti | 94.1% | 91.8% | 105 |

Rows come from samples of different size, 2,700 to 7,200 games each, 540 to 1,440 on bosses. Take one or two points off or on. In the smaller samples a Popper alone gained nothing on ordinary levels, so its worth there is 0 to 2 points.

With a coworker, skills and equipment the same player already wins nearly every first try (99 to 100% in 120 tries at each of levels 61 and 151), so neither cocoa nor the tray can change that number until the help itself is budgeted.
