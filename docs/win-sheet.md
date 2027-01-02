# The win sheet: two blocks at the most

![Everything at once, a page of the week, two ordinary wins, and everything at once with large text](win-sheet.jpg)

Stars, title, coins, the picture and the buttons are always there. **Under the picture stand two blocks at the most, on every screen, and an ordinary win has one.** The list is in `dist/win-room.mjs`:

| | Block | News? | Without room |
| --- | --- | --- | --- |
| 1 | A finished part of the world, in one line | Yes | Always has room |
| 2 | The wins in a row, with this or the next gift | Yes | Always has room |
| 3 | Won just now: tools, gems, a find of the pet | Yes | Said on the next board. Gems have their own moment there |
| 4 | The week: a new rank, or a page of its story | Yes | The bar on the map. An unread page waits under Events |
| | The week's bar when it only moved | No | The bar on the map |
| 5 | A medal | Yes | It is among the medals, its coins are in the sum |
| 6 | "1 more star here" | No | It comes again on a sheet with room |
| 7 | What comes next ("Two more wins bring free Crosscut."), cocoa, spare moves | No | The coworker names the spare moves, and their coins are in the sum |

The second block has to be news. What is no news stands there only when nothing else does. So "more wins bring" is never above a row that counts to a gift of its own.

`node win-room-test.mjs` checks the rule, `node tools/check-win.cjs` plays everything at once and ordinary days in a real browser, at nine sizes with normal and large text, and counts.
