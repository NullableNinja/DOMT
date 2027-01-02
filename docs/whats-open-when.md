# What opens when

One table for everything that introduces itself. Board rules and folds are taught by the levels, see [arrivals.md](arrivals.md).

## The rule

1. After an update nothing introduces itself before the first level is over, won or lost.
2. From then on one piece of news a visit. The rest waits for the next visit, in the order below. A visit ends when the game is closed, or after four hours in the background.
3. A feature whose own level has just been reached is not late. New players meet those as planned, at least six levels apart.
4. What can explain itself gets no card.
5. Nothing new opens within five levels of something else. The later one moves.

`dist/visit.mjs` holds rules 1 to 3. Every card asks `sitting.free()` first and calls `sitting.took()` when it is shown. Slips that only say what was earned (a goal met, a stamp, gems) are not introductions. They take turns in `dist/later.mjs`.

The one exception to rule 1 is the age question. It has to come before anything else, so it stands alone: on that visit it is the only thing before the first level.

## By level

"Here" is in `claude/next-30`. "Coming" gets its level when its branch is merged.

| Level | What | How it shows | State |
| ---: | --- | --- | --- |
| 1 | Age question, terms | Once, before the first level | Coming |
| 1 | Grown-ups' corner | A row in Settings, no card | Coming |
| 1 | Who's playing? | A row in Settings. The face on the map only with two or more players | Coming |
| 3 | Shuffle | A labeled button | Here |
| 7 | Desk tools | Card | Here |
| 11 | Payday, Headquarters | A stop on the path, and "World complete" leads to the first bare spot | Here |
| 13 | Punch clock | A button on the map | Here |
| 16 | Stamps | A page that fills itself | Here |
| 22 | Coworkers | Card | Here |
| 31 | Today's goals | Three ticks on the punch clock | Here |
| 37 | Case of the Week | Card | Here |
| 37 | Event bar | Part of the Case of the Week, no card | Coming |
| 45 | Today's File | A row on the Today page | Here |
| 53 | Super Confetti and the win streak | Card | Here |
| 62 | Card packs | Card | Coming, was 20 |
| 68 | Multiplier and race | Card | Coming |
| 75 | Rescue | A stop on the path, every 40 levels | Coming, was 35 |
| 80 | Hot cocoa | A gift from the boss of level 80 | Here |
| 85 | Rush Hour | The bonus stage after level 85, then in every second ten | Coming, was 25 |
| 92 | Scrapbook | A page at HQ, no card | Coming |
| 102 | Bring along | A label on its button, once | Here |
| 108 | Golden Paper | Card | Here |
| 114 | Your levels (level maker) | One card at HQ | Coming |
| 119 | Gold seals | They say what they are | Here |
| 122 | Courier trips | Card | Here |
| 136 | Night Mail | Card | Here |
| 142 | Watch it again (playback) | A line on the result sheet, no card | Coming |
| 154 | Pets | Card | Here |
| 154 | Gems for stars | A row on the gem sheet, no card. Gems first mean something here | Coming |

Why the four moves: 20 is two levels before the coworkers. 35 is between the goals (31) and the Case of the Week (37). 25 is three after the coworkers, and 45 and 65 would meet Today's File and the card packs. From level 54 to 101 there used to be no introduction at all, so there is room.

Older than this table and closer than five levels: 11, 13 and 16, and 119 and 122. None of the later ones in those pairs but Courier trips has a card.

## After the update

For players who settled in 2.9.3. One line is one visit.

| | 52 | 151 | 320 | 1,594 |
| --- | --- | --- | --- | --- |
| Before the first level | Age question | Age question | Age question | Age question |
| Visit 1, after the level | Super Confetti, at its own level 53 | New tricks (coworkers) | New tricks | New tricks |
| Visit 2 | | Card packs | Card packs | Card packs |
| Visit 3 | | Multiplier and race | Multiplier and race | Multiplier and race |
| Visit 4 | | Your levels | Pets | Pets |
| Visit 5 | | | Your levels | Your levels |
| At its level | Card packs 62, multiplier 68, and so on | Pets 154 | | |

- "New tricks" comes only to players who never had that letter, and brings its three tools with it.
- Super Confetti at 53 is no backlog: somebody at 52 has just got there.
- Pets come before the level maker, because gems have been collected for a while by then.
- The order follows what changes the next level most: skills, then what every level pays, then places to visit.
- Rescue and Rush Hour are met on the path: a player at 320 finds the next of each at 325 to 355, one at a time.
- Seasons open once a month, count as the one piece of news and give way to everything above.
