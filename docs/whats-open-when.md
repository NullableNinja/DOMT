# What opens when

One table for everything that introduces itself. Board rules and folds are taught by the levels, see [arrivals.md](arrivals.md).

## The rule

1. After an update nothing introduces itself before the first level is over, won or lost.
2. From then on one piece of news a visit. The rest waits for the next visit, in the order below. A visit ends when the game is closed, or after four hours in the background.
3. A feature whose own level has just been reached is not late. New players meet those as planned, at least six levels apart.
4. What can explain itself gets no card.
5. At most eleven features open before level 100.
6. Nothing new opens within five levels of something else. The later one moves. Bonus stages are exempt: they explain themselves when entered and take the place of an older bonus stage. They only never share a level with a card.

`dist/visit.mjs` holds rules 1 to 3. Every card asks `sitting.free()` first and calls `sitting.took()` when it is shown. Slips that only say what was earned (a goal met, a stamp, gems) are not introductions. They take turns in `dist/later.mjs`.

An old find ("You found this!", a medal or a stamp from weeks ago) is not even news. It comes only after a level, at most one a visit, never on a visit that has shown something new and not while anything new still waits. The others lie in the Collection: its door and their set have a small dot until somebody opens the set. The list holds the newest 12, as before; whatever falls off it is in the Collection all the same.

The one exception to rule 1 is the age question. It has to come before anything else, so it stands alone: on that visit it is the only thing before the first level.

## By level

"Here" is in `claude/next-30`.

| Level | What | How it shows | State |
| ---: | --- | --- | --- |
| 1 | Age question, "What the game keeps" | Once: a new player before the first level, everybody else on the map | Here |
| 1 | Grown-ups' corner | A row in Settings, no card | Here |
| 1 | Who's playing? | A row in Settings. The face on the map only with two or more players | Here |
| 3 | Shuffle | A labeled button | Here |
| 7 | Desk tools | Card | Here |
| 11 | Payday, Headquarters | A stop on the path, and "World complete" leads to the first bare spot | Here |
| 11 | Missing stars | A row behind the world button, and one line on the first win that leaves some behind, later only on a sheet without other news | Here |
| 13 | Punch clock | A button on the map | Here |
| 16 | Stamps | A page that fills itself | Here |
| 22 | Coworkers | Card | Here |
| 28 | Card packs | Card | Here |
| 31 | Today's goals | Three ticks on the punch clock | Here |
| 35 | Rescue | A bonus stage of 70 seconds, then every 40 levels | Here |
| 37 | Case of the Week | Card | Here |
| 37 | Event bar | Part of the Case of the Week, no card | Here |
| 45 | Rush Hour | A bonus stage, then after 65, 85 and so on | Here |
| 53 | Super Confetti and the win streak | Card | Here |
| 80 | Hot cocoa | A gift from the boss of level 80 | Here |
| 102 | Bring along | A label on its button, once | Here |
| 108 | Golden Paper | Card | Here |
| 114 | Your levels (level maker) | One card at HQ | Here |
| 119 | Gold seals | They say what they are | Here |
| 122 | Courier trips | Card | Here |
| 128 | Today's File | A row on the Today page | Here, was 45 |
| 136 | Night Mail | Card | Here |
| 142 | Watch it again (playback) | A line on the result sheet and “Your last games” at HQ, no card | Here |
| 148 | Multiplier and race | Part of the Case of the Week: the tag, and one line the first time | Here |
| 154 | Pets | Card | Here |
| 154 | Gems for stars | Part of the Pets card. Whoever has the pets already gets one card with the total, as the one piece of news of a visit, before anything late | Here |
| 160 | Scrapbook | A heart on the win sheet and a page at HQ, no card | Here |

The eleven before level 100: Shuffle, tools, Payday, HQ, punch clock, stamps, coworkers, card packs, goals, Case of the Week, Super Confetti.

Today's File gave its place to the card packs. It is one more puzzle a day next to the levels, and nobody needs it for anything else. Whoever reached 45 before the update keeps it: `prepSchedule()` writes that down once. The Today page names it from level 108 on.

Card packs at 28 stand three levels before the goals, which have no card. Older than this table and closer than five levels: 11, 13 and 16, and 119 and 122.

## After the update

For players who settled in 2.9.3. One line is one visit, as four saves were played on 2 January 2027, one level a visit.

| | 52 | 151 | 320 | 1,594 |
| --- | --- | --- | --- | --- |
| Before the first level | Age question | Age question | Age question | Age question |
| At once, without a word | Event bar | Event bar | Event bar | Event bar |
| Visit 1, after the level | Card packs | Card packs | The finished world | Card packs |
| Visit 2 | | | Gems for stars | |
| Visit 3 | | | Card packs | Gems for stars |
| At its level | As in the table above, Super Confetti six levels after the packs | Pets, six levels after the packs: 158 here | | |

- A visit without a line had only the notes of its levels. Those go first, and a card may take the place of one at most on every second visit.
- "Your levels" waits for a level without a note of its own. Far along that can take weeks, so its door at HQ has the red mark from the first day.
- "New tricks" comes only to players who never had that letter, and brings its three tools with it.
- Super Confetti at 53 is no backlog: somebody at 52 has just got there. It keeps its six levels from the packs all the same.
- The age question is no news. What comes after the level comes on the same visit.
- Pets come before the level maker, because gems have been collected for a while by then.
- Card packs come first, because everybody sees them after every level from then on.
- Rescue and Rush Hour are met on the path: a player at 320 finds the next of each at 325 to 355, one at a time.
- Seasons open once a month, count as the one piece of news and give way to everything above.
