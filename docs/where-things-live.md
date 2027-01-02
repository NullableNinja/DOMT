# Where things live

Benefits, the Drawer and After Hours are gone. Everything in them moved to one obvious home. `places-test.mjs` checks each row below.

- **Map** is the storybook itself: levels, bonus stages, Paydays and Play.
- **The punch clock** on the map opens Today: the stamp, tomorrow's stamp, the goals, Today's File, a pet at the door, letters and the next page.
- **Events** is the week: this week's story. A new player gets it with the story, at level 37. Whoever already had the tab keeps it.
- **HQ** is everything you own. It has two sides, Rooms and My things.
- **Staff** is people and trips.
- **Pets** is a room with the pets in it, and the ones still looking for a home. The tab appears with the pets card, at level 154. Folded gems are shown only here.
- **Settings** is help, practice and the save.

| Thing | Before | Now |
| --- | --- | --- |
| Employee of the Week, Redline’s Revenge, races, extra shifts, mini games | Benefits, Events, After Hours and Shifts | Retired. See feature-schedule.md. A run that was going waits on the page for today |
| Redline’s pins | Redline’s Revenge | HQ, My things, Collection |
| Case of the Week | In place of the Shredder. Now with a ladder of 24 ranks | Events, at the top, and the bar under the top row of the map. It runs on normal levels |
| Rosettes | Benefits, The Shredder | HQ, My things. The one you pick is worn on My badge |
| Payday rooms | Drawer | On the map, right behind each boss. There is no list |
| Punch clock and time card | Events | On the map, above Play. It opens Today. The month's card and the stickers are folded away there |
| Today’s File | Took over from the Case of the Day | Today |
| Back issues, older weekly stories | New | Storybook, last page |
| Today’s goals | New, in place of errands and weekly goals | Today |
| Achievements | My badge, with the medals and three more for trips | Medals, in the Collection: all 19. My badge shows the count and a button. The set reward asks for the first 16, as before |
| Treasures | One at a time, next to Pip | All of them on the map, one to a storey, the newest next to Pip |
| Missing stars | New | The world button on the map, above the worlds, and the sheet of a win that left some behind. Nearest first. A finished level's own sheet says what is left there |
| Scrapbook | New | HQ, My things. The heart is on the win sheet and on a finished level's sheet |
| Grown-ups’ corner | New | Settings, behind a sum: play time a day, and a lock for Reset progress |
| Season of the month | New, from February 2027 | The look of the map, and a row in Events under the weekly story |
| Past seasons | New | Storybook, last page, under the back issues |
| Golden Paper | Benefits | HQ, My things, Collection |
| Card packs | New | HQ, My things, Collection, at the top. A waiting pack is also above Play |
| Collection | Drawer | HQ, My things |
| Your levels, the drafting table | New, from level 114 | HQ, My things. A friend’s link opens for everybody, at any level. See [level-maker.md](level-maker.md) |
| Storybook | Drawer, After Hours and HQ | HQ, My things. Before HQ opens, the world list on the map has it |
| Sample pop-ups and sample book | After Hours | Storybook, last page |
| Finished pictures | Could not be opened | HQ, My things |
| Your last games | New. The last 20 games, and up to 20 kept | HQ, My things. Also “Watch again” on the loss sheet, and behind the picture on a win sheet |
| Medals | Storybook and Collection | HQ, My things, Collection |
| Bonus stages | Drawer | On the map, halfway up each world |
| Rescue | New | On the map after levels 35, 75, 115, 155... See rescue.md |
| Rush Hour | New | On the map, in place of every second bonus stage from level 45 on. See rush-hour.md |
| Stamps | Collection and links | HQ, My things |
| Pip’s wardrobe | Benefits | HQ, My things |
| Night Mail and its sample | After Hours | HQ, My things |
| Misprints | After Hours and Collection | HQ, My things, Collection: Redline portraits, Night Mail and Wrong staff IDs |
| Preview of all Misprints | After Hours | Its direct link only, `#misprints` |
| Renovate, now fitting out the office | After Hours and HQ | HQ, Rooms |
| Expeditions, now called Trips | Benefits | Staff |
| My profile, now called My badge | Benefits | Staff |
| A helping hand, now called Pip’s help | Benefits | Settings |
| Training | Drawer | Settings |
| Practice, with Mix powers and Board studio | Drawer, Settings and Shifts | Settings |
| My save | Benefits and Settings | Settings |
| Install | Benefits, Drawer and Settings | Settings |
| Age and privacy, with the privacy policy and the terms | New | Settings. The age is asked once: before the first level, or on the map for whoever already plays |
| Win streak | Drawer and the ball | The count is on Play, on the goals, at the ball and on the win sheet. Tap the ball or the count on the sheet for everything about it |
| Head start | Shop, and a button on the board | Bring along: a button on the board before the first move, on level cards and on the loss sheet |
| Hot cocoa | New | On the map, beside Play, only when there is a cup |
| Supply shop | After Hours and the coin button | The coin button |
| Previous and next chapter | Arrows on Home | Scroll the map, or tap the world button |
| The second thousand | Benefits | Removed. Its levels are on the map, and Practice plays any of them |
| Test room | Benefits, Drawer and After Hours | Its direct link only, `#test` |
| Free renovation sample | After Hours | Gone. Every design can be previewed in its own room |

## Rules

- One prompt at a time above Play, next to the punch clock. After three or more days away the bookmark takes that whole place until a board is finished.
- The Events tab opens with the first thing inside it. HQ and Staff open on their own schedule.
- Closed doors say which level opens them.
- A level is a level. “Filed” stays on the win screen only. The bonus stage and Today’s File keep their names.
- Old links still work. `#benefits` and `#extras` open My things, and `#benefits/gold` and the like open that screen. Links to retired modes open Events.
- To add something, give it a door in `dist/places.mjs` or a row in `dist/events-ui.mjs`, then a line here and in `places-test.mjs`.
- What the browser loads at the start, and what it fetches later, is in [volumes.md](volumes.md).

## Ranks you can see

Beating the boss a coworker once was adds a rank. Every rank brings one small thing, never power. Each coworker is one row in `dist/ranks.mjs`, and `ranks-test.mjs` checks that none is missing.

| Rank | Brings | Where |
| ---: | --- | --- |
| 2 | A line to say | The coworker's card |
| 3 | A new color | Everywhere staff are drawn, and a choice on the card |
| 4 | A pin | The portrait |
| 5 | Three more lines | The card |
| 6 | One more color | As rank 3 |
| 7 | A bright portrait | On duty and on the card |
| 8 | A gold frame | The portrait, and a gold badge in the list |
| 9 and on | One more star | The frame |
| 15, 25, 35 … | Another line, instead of the star | The card |
| 20, 30, 40 … | Another pin, instead of the star | The portrait, the three newest |

The Staff page says whose rank is next and at which level, the card what the last rank brought and what the next one brings, and the boss's sheet both in one line. A new color is put on when its rank is won. Coworkers ranked before this came out keep their first color until the player picks another. `save.crewLooks` holds the picked colors.

## The title on My badge

It is earned by playing and changes by itself: levels, bosses, wins in a row, weekly stories and pets each have a list in `dist/badge-titles.mjs`. The furthest one wins. It is worked out from the save, never stored, and it never goes down. The badge says what it was for, and the first choice under Job title says what comes next. Any other title a player picks stays.
