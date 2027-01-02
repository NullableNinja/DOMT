# Coins in flight

![From the stars to the sheet, a shower of 400, the slip after a level, and Payday](coins-in-flight.jpg)

`coin-show.mjs` draws every coin that is earned or spent. One function, `showCoins({from, to, n, ...})`, for all places. `app.mjs` adds the sounds and the purse (`coinShow`, `toPurse`).

- **Earning:** they burst out of the source, spin, and fly to the purse. The purse gives a little at each landing, the number climbs with them, each clink is higher than the last.
- **Scaled by the amount:** up to 20 coins show a few (at most 6), 21 to 99 a stream (8 to 14), from 100 a shower (18 to 24) with a glow at the purse. Never more than 24, never longer than 0.9 seconds.
- **Spending:** up to 7 small ones hop from the purse to what was tapped, 0.4 seconds, one quiet clink.
- **At rest** a glint crosses the purse every 9 to 16 seconds. A timer waits in between, and no frame is drawn.
- **Any tap ends it** and the number is right at once. It owns no money: the sum is saved before, and the end is asked from the save.
- **Calm mode:** only the number.

| Where | From | To |
| --- | --- | --- |
| Win sheet | The last star, or the boss | The coins of the sheet |
| The slip on the map after levels | The slip | The purse |
| Payday | The sum | The balance |
| Bonus stage | The stamp, or Pip | The coins of the sheet |
| Goals, the day's stamp | Their slip, the clock | The purse |
| Gifts, finds, sets, prizes that are tapped | The button | The purse |
| Spare moves after a win | The powers as they go off | The Reward card, where the goals were |
| Coin pieces in a level | Their square | The purse of the level |
| Anything bought outside a level | The purse | The button |

Gifts that are tapped and everything in the shop need nothing of their own: `app.mjs` compares the purse before and after each tap. A new place where coins are earned by a tap works by itself. Anything else calls `toPurse(element, n)` after the sum is saved.

## The fountain after a win

`createFountain()` in the same module. The goals turn over to "Reward" and a number. When the spare powers go off, coins as large as a piece leap out of them, throw a soft shadow on the board, and stream up with two small sparks behind them, getting smaller on the way.

- **The number is the true sum:** one for each spare move. A few more coins fly than it pays (`fountainOf`: 7 moves send 9, never more than 16), and each landing moves the number by its share.
- **The show is as long as before.** Nothing waits for a coin. A skip, or the end of the show, puts the number right at once.
- **No flashes.** The board keeps its brightness.
- A win that pays nothing for its moves (replays, practice) has no card and no coins.

## The coin

`coin-face.mjs` draws it from eight sides in one strip: face, tilted, on its edge. A coin in flight shows the strip through a window and jumps from view to view. The strip is turned into a picture once, shortly after the start.

## Keeping it light

Everything only moves and fades, so the browser draws it without the page's help. There is no canvas and no frame loop. `coin-show-test.mjs` holds the limits.

Measured with the processor slowed down four times, 12 spare moves, before and after: 33, 34 and 27 frames a second before, 34, 34 and 31 with the fountain. (A computer without a graphics card, so only the comparison counts.)

**Careful with `body:has(...)`:** one such rule for the card cost 0.4 to 1 second at the start of the show, because every style on the page was checked again. A class on the nearest element does the same for nothing.
