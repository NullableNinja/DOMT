# Star gems and the scrapbook

## Star gems

Every 10 stars are 5 Folded Gems. They are worked out from the stars in the save (`WAYS` in `dist/gems.mjs`), so stars won long ago count. What it does to the pet prices is in [gems-and-pets.md](gems-and-pets.md).

- **Told once**, in one card with the total, to players who already have the Pets tab. Everybody else meets it on the Pets card at level 154.
- **A finished level with a star missing** says so on its sheet: "2 more stars here. 4 to go for 5 gems". Before the Pets tab it says only the first half.
- **The win sheet** has "+5 gems for 10 stars" only on the win that reaches a step. The news of gems afterwards leaves those out.
- **Missing stars**, behind the world button on the map: finished levels with one or two stars, nearest first to the world the map shows. Levels that were skipped are not in it. Code: `missing.mjs`, `missing.css`.

## Scrapbook

A heart on the win sheet and on a finished level's sheet, from level 11, when HQ opens. Up to 200, newest first. `scrapCard()` in `scrapbook.mjs` draws one card from plain values and knows nothing about the campaign, so own levels can use it with their own picture, button and heart.

## Save fields and the way back

No new field. Two kinds of mark in `save.seen`:

| Mark | What | An older version |
| --- | --- | --- |
| `star-gems` | The card about stars has been shown | Plays on. Leaves it out of a backup, so the card may come once more |
| `fav-<level>` | A favorite, in the order picked | Plays on and keeps it on the phone. Leaves it out of a backup and the cloud. "Show all tips again" there clears the hearts |

Older versions throw unknown names out of `seen` before they check a file. A new name anywhere else would make them refuse the whole backup. This version asks before a sync replaces a scrapbook with an empty one.

**Spent star gems.** `pets.own` keeps the price that was paid, and older versions accept any pet at its listed price without comparing it with what was earned. So the save opens, backups and sync work and every pet stays. The balance shows 0, never less. Gems earned there first make up the difference, and only then does the number rise. Pets for a deed still move in. Back on this version the whole balance is there again. Nothing has to be put online beforehand.

Checked by `node star-gems-test.mjs <folder of an older dist>` against c1bc6a1 (2.9.3).
