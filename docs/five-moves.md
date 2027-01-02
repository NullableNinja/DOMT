# When five more moves are for sale

Only when they can finish the level. `dist/worth-it.mjs` works it out from the very game that was just played: what one move brought on average, for each goal that is still open. Twice that, over the moves a player would then have, must be enough for every open goal. One missing piece is always within reach.

- It holds for every level, for the loss sheet and for the "+5" beside the board when five moves or fewer are left.
- Without the offer the sheet has "Try again, free" as its one large button. The streak saver (80 coins) does not move up into the empty place. It stays behind "More help", unless the player already has one.
- Free moves, Pip's help and the rule of the disco ball are as before. So are the prices.

![Before, and three times after](boss-show/five-moves.jpg)

Left: before, 233 of 497 health to go. Then the same fight now, and one that was close.

## 200 lost games

`node moves-report.mjs 200`: 100 bosses and 100 other levels from 10 to 2,000, lost by the casual player in `casual-player.mjs`. Each was then played on with five moves, five times by him and five times by the strong player of the tables. Assumes that the coins are there.

| | Offered before | Offered now | Five moves win: casual | strong |
| --- | ---: | ---: | ---: | ---: |
| Bosses, offer stays | 100 | 93 | 91% | 92% |
| Bosses, offer gone | | 7 | 23% | 20% |
| Other levels, offer stays | 100 | 78 | 66% | 64% |
| Other levels, offer gone | | 22 | 5% | 12% |
| **All, offer stays** | **200** | **171** | **80%** | **79%** |
| **All, offer gone** | | **29** | **10%** | **14%** |

- In 21 of the 29 games without the offer, none of the ten tries won.
- Three of the seven bosses without it could be won at least once. They were near the line: one had 136 health to go where the rule allows 131. Power-ups still on the board do more than the average says.
- These are computer players on dealt-again boards, not the live numbers.
