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
| Coin pieces and spare moves in a level | Their square | The purse of the level |
| Anything bought outside a level | The purse | The button |

The last two rows but one and the shop need nothing of their own: `app.mjs` compares the purse before and after each tap. A new place where coins are earned by a tap works by itself. Anything else calls `toPurse(element, n)` after the sum is saved.

## Keeping it light

Each coin is two elements that only move, turn and fade, so the browser draws them without the page's help. There is no canvas and no frame loop. `coin-show-test.mjs` holds the limits.
