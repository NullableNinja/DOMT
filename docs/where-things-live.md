# Where things live

Benefits, the Drawer and After Hours are gone. Everything in them moved to one obvious home. `places-test.mjs` checks each row below.

- **Map** is the storybook itself: levels, bonus cases, Paydays and Play.
- **Events** is anything dated, and every contest.
- **HQ** is everything you own. It has two sides, Rooms and My things.
- **Staff** is people, pets and trips. Folded gems are shown only on the pet pages.
- **Shifts** is the long runs.
- **Settings** is help, practice and the save.

| Thing | Before | Now |
| --- | --- | --- |
| Employee of the Week | Benefits and Events | Events, Weekly extras |
| Redline’s Revenge | Benefits and Events | Events, Weekly extras |
| Case of the Week | In place of the Shredder. Now with a ladder of 24 ranks | Events, at the top, and a small tag on the map. It runs on normal levels |
| Rosettes | Benefits, The Shredder | HQ, My things. The one you pick is worn on My badge |
| Payday rooms | Drawer | On the map after each boss. The full list is in Events, Any day |
| Redline’s races and practice races | After Hours | Events, Any day |
| Punch clock and time card | Events | On the map, above Play. Events, This month shows the same card |
| Today’s File | Took over from the Case of the Day | Events, Today, and a row on the punch clock’s card |
| Errands | Daily tab | Events, Today |
| Back issues, older weekly stories | New | Storybook, last page |
| Season of the month | New, from February 2027 | The look of the map, and a row in Events under the weekly story |
| Past seasons | New | Storybook, last page, under the back issues |
| Golden Paper | Benefits | HQ, My things, Collection |
| Collection | Drawer | HQ, My things |
| Storybook | Drawer, After Hours and HQ | HQ, My things. Before HQ opens, the world list on the map has it |
| Sample pop-ups and sample book | After Hours | Storybook, last page |
| Finished pictures | Could not be opened | HQ, My things |
| Medals | Storybook and Collection | HQ, My things, Collection |
| Bonus cases | Drawer | On the map, halfway up each world. Older ones are under Stamps |
| Stamps | Collection and links | HQ, My things |
| Pip’s wardrobe | Benefits | HQ, My things |
| Night Mail and its sample | After Hours | HQ, My things |
| Misprints | After Hours and Collection | HQ, My things, Collection: Redline portraits, Night Mail and Wrong staff IDs |
| Preview of all Misprints | After Hours | Its direct link only, `#misprints` |
| Renovate | After Hours and HQ | HQ, Rooms |
| Expeditions, now called Trips | Benefits | Staff |
| My profile, now called My badge | Benefits | Staff |
| A helping hand, now called Pip’s help | Benefits | Settings |
| Training | Drawer | Settings |
| Practice | Drawer, Settings and Shifts | Settings |
| My save | Benefits and Settings | Settings |
| Install | Benefits, Drawer and Settings | Settings |
| Win streak | Drawer and the ball | The ball in the top bar |
| Supply shop | After Hours and the coin button | The coin button |
| Previous and next chapter | Arrows on Home | Scroll the map, or tap the world button |
| The second thousand | Benefits | Removed. Its levels are on the map, and Practice plays any of them |
| Test room | Benefits, Drawer and After Hours | Its direct link only, `#test` |
| Free renovation sample | After Hours | Renovate, at the bottom |

## Rules

- One prompt at a time above Play, next to the punch clock.
- The Events tab opens with the first thing inside it. HQ, Staff and Shifts open on their own schedule.
- Closed doors say which level opens them.
- A level is a level. “Filed” stays on the win screen only. Bonus cases and Today’s File keep their names.
- Old links still work. `#benefits` and `#extras` open My things, and `#benefits/gold` and the like open that screen.
- To add something, give it a door in `dist/places.mjs` or a row in `dist/events-ui.mjs`, then a line here and in `places-test.mjs`.
