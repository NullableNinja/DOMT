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

`boost-report.mjs` plays every odd level from 41 to 399, 40 times for each start, with the seeded player.

| Start | Wins | More than nothing | Coins |
|---|---:|---:|---:|
| Nothing | 83.9% | | |
| Popper, from cocoa | 85.6% | +1.7 | free |
| Rocket, from a streak of 5 | 85.9% | +2.0 | free |
| Streak Rocket and cocoa | 89.0% | +5.1 | free |
| Streak of 10 and cocoa | 90.3% | +6.4 | free |
| Rocket and Popper | 89.0% | +5.1 | 60 |
| Confetti | 93.4% | +9.5 | 75 |
| All three | 95.4% | +11.5 | 135 |

- A Rocket or a Popper costs 30, a third of a level's pay. Both together cost what a Head start did. Old Head starts became one of each.
- Confetti is the tool from under the board, at its price. Used before the first move it is no stronger than used later. Bringing one to every level takes most of a level's pay.
- All three cost more than a level pays, so nobody can do that on every level.
- A board starts with three at most, counting Pip's help, a streak, cocoa and what was brought.
- Cocoa comes from every second boss from level 50, one cup a day at most, and is never for sale. Ten minutes of play is about 8 wins. Over a campaign it moves the win rate by about 1 point, and about 4 tries in 10 are warm.
- Bosses gain more, in 36 bosses from 50 to 400: 73.1% with nothing, 81.0% with cocoa, 87.5% with a streak of 10 and cocoa, 88.9% with Confetti, 93.8% with all three.
- With a cup from every boss, 7 to 9 tries in 10 were warm. That is a rule, not a gift.
