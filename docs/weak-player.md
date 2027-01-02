# Levels 20–300 for a weaker player

`casual-player.mjs` sees two to four moves at a time, likes the ones near its last move, forgets the goal in a third of the moves, keeps power-ups for late and misses a boss's marks every second time. `weak-report.mjs` plays whole careers from level 1 with the real save code: streaks, coworkers and their skills, one fold in every second level, Pip's help after losses. No tools, nothing bought, no bonus stages. [weak-player.csv](weak-player.csv) has every level.

**How it was set.** Critics won 39 of 40 first tries on levels 1–40. This player wins 91% there, which makes 37 the usual result and 39 or more one career in eight. One run of 40 levels cannot say more than that. The `weaker_` columns are the same player with no eye for the goal at all (`HUNT=0`, 84% on 1–40).

**First tries, 20–300**

| | All | Plain | Bosses | Tough |
| --- | ---: | ---: | ---: | ---: |
| Player of the tables | 93% | 95% | 88% | 84% |
| Weaker player | 89% | 91% | 81% | 78% |
| The weakest | 79% | 83% | 64% | 63% |

**Refills.** The game deals each level the same refills every time, and the boards were chosen with them. `own_refills_first_try_percent` shows a level without that luck. It is not what a player meets, but it explains a low number from a tool that shuffles its own refills: level 35 with 13 moves falls from 85% to 57% for the player of the tables that way.

Results are within three or four points, 800 to 1,200 careers each.

**What changed after this.** Level 152 got two more moves (15 to 17) and 248 one (12 to 13). The table shows both as they were before. Tried out with 500 careers each, first tries went from 62% to 70% and from 68% to 73%, for the weakest player from 43% to 53% and from 56% to 61%.

**Tough files and twins (2.9.3).** A Tough file should be harder than the ordinary levels of its world. 59 and 129 were not, so they lost moves: 19 to 17 and 14 to 13. Two more off 129 would leave a player without powers below 50%. Full careers give the weaker player 78% and 81%, the weakest 60% and 62%. 43 was colors and tape like 42 and 44, and is now tape and two parcels. 48 asked for the same two colors as 46, and now wants one color and two parcels. They play at 93% and 88% for the weaker player.
