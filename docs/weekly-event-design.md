# The weekly ladder, and seasons later

Follows from [weekly-event-study.md](weekly-event-study.md). The ladder is built. So are the first two shapes. The season at the end is a proposal.

## The ladder in one paragraph

Case of the Week keeps its story and gains a ladder. Each week the story's item falls out of something you already do: **clear flames to find candles, make Rockets to find sticky notes, clear obstacles to find keys.** The items fly to a counter, fill 24 ranks and pay a prize at each one. Everyone has the same story in the same calendar week.

| Choice | Why |
| --- | --- |
| Filled by normal levels, wins and losses alike | The good ones count what you do anyway. Wiping a failed level is their worst habit |
| Monday to Sunday, always one event | Overlapping clocks are what players complain about |
| One ladder, ten sources | One ladder in a new costume. Two weeks running never use the same source |
| First prize after one board, four more in the next five | A head start raised finishing from 19% to 34% |
| An easy rank after every large one | People slow down right after a prize |
| No rank above a sixth of the whole | Monopoly Go puts a quarter in the last step |
| The keepsake sits at rank 10 of 24 | Others keep the good prize for the end, where few arrive |
| Tough levels count double | Every Royal event does it, and it was our rule already |
| Paid the moment it is earned | Royal Pass adds unclaimed prizes for you. Here there is never one to add |
| No draw, strangers or second clock | These are the squeezes we leave out. Since 3.0 wins in a row multiply, and there is a race at home: [streak-multiplier.md](streak-multiplier.md) |

## Sources

| What you do | Found per board | Stories |
| --- | --- | --- |
| Clear flames, drops, bolts, leaves or moons | about 50 | candle, teabag · milk, duck, snail · mug, bulb · leaf, acorn · cookie, glove |
| Make Rockets | 4 | note, bell, pin |
| Make Airplanes | 3 | sock, umbrella |
| Make Poppers or Fans | 4 | button, sandwich |
| Set off power-ups | 14 | band, hat |
| Clear obstacles | 9 | clip, key, spoon, pencil |

Amounts are boards multiplied by that rate, so a Rocket week is as long as a flame week. Measured at levels 30, 150, 700, 3,000 and 6,000 with `weekly-sim.mjs`.

## Ranks

| Rank | Boards so far | Prize | Rank | Boards so far | Prize |
| --- | --- | --- | --- | --- | --- |
| 1 | 1 | 30 coins | 13 | 22 | 1 Confetti |
| 2 | 2 | 40 coins | 14 | 28 | A rosette |
| 3 | 3.5 | 1 Scissors | 15 | 30 | 80 coins |
| 4 | 5 | 50 coins | 16 | 37 | 5 gems |
| 5 | 6 | **5 gems** | 17 | 45 | 5 gems |
| 6 | 7.5 | 1 Crosscut | 18 | 48 | 100 coins |
| 7 | 9 | 60 coins | 19 | 58 | 5 gems |
| 8 | 10 | **5 gems**, story complete | 20 | 70 | **The golden keepsake** |
| 9 | 12 | 80 coins | 21 | 76 | 100 coins |
| 10 | 14 | **The keepsake** | 22 | 98 | 3 gems |
| 11 | 16 | 60 coins | 23 | 122 | 3 gems |
| 12 | 20 | 5 gems | 24 | 146 | 4 gems |

- The ten gems a week already promised sit at ranks 5 and 8, inside a casual week.
- A **keepsake** is a small cut-paper ornament that stands beside Pip on the map: a jar of sparks, a pet puddle, a ball of used tape. One for each source, plain and golden, twenty in all. They are never sold, and the source comes back, so none is ever missed for good.
- Somebody who owns the keepsake gets 200 coins for that rank. With all six rosettes, rank 14 pays 150.
- Until pets open, a gem rank also pays 50 coins, because the player has not met gems yet.

- After rank 24 there are twelve more and then always one more, until Sunday night. See [streak-multiplier.md](streak-multiplier.md).

## What a week brings

400 simulated weeks for each cell, from 150 boards played by the tuning player. Casual wins 15 new levels a week, regular 40, keen 98. "Rank" is the middle result.

| Player | Level 30 | Level 150 | Level 700 | Level 3,000 | Takes home at level 700 |
| --- | --- | --- | --- | --- | --- |
| Casual | 11 | 12 | 12 | 13 | The story, the keepsake, 14 gems, 320 coins, 1 Scissors, 1 Crosscut |
| Regular | 17 | 18 | 19 | 20 | Also a rosette, 1 Confetti: 28 gems, 500 coins |
| Keen | 22 | 23 | 24 | 27 | Also the golden keepsake: 38 gems, 650 coins |

Keen players finish all 24 before Sunday in 11% of weeks at level 700 and 63% at 3,000. That is what the coins after the last rank are for.

## Where it shows

- **Events:** one card with the count, the next prize large, and a strip of all 24 ranks that opens where you are. The story is under it.
- **Map:** the one slot above Play, with the item, a bar and the next prize. It shows only while nothing else waits there (a trip, a letter, a new page, the kept place), so there is never one notice more.
- **Win and loss sheets:** one line. At a new rank a ticket is stamped over the sheet and the prize comes out of it.

## Shapes: the same ladder in costume

Tommy asked for weeks that feel like their own little thing, as in Monopoly Go. The study's answer: people love **something that grows**, and hate luck, lazy partners and lost leftovers. So a shape changes what the ladder looks like and nothing else.

**Rules for every shape**

- Same items, same 24 ranks, same prizes, same card. Nothing extra to play, and no tokens to spend.
- One rank is one visible step: a crack, a piece, a fathom. Steps won since the last look play when the card opens, in under three seconds. A tap skips them.
- No chance. Every step is known before it happens.
- Nothing is saved for it: the week decides the shape and the rank decides how far it is.

| # | Shape | One rank is | Big moments | New art | Status |
| --- | --- | --- | --- | --- | --- |
| 1 | **Something in the nest** | A crack, then growing | Rank 10 it hatches and comes home as your keepsake. Rank 20 it gets a crown | Dinosaur, dragon, duckling | **Built** |
| 2 | **Build it** | One of 24 pieces. The next waits as an outline | Towers go up, the water turns on, rank 24 finishes it | Paper castle, lobby fountain | **Built** |
| 3 | The long corridor race | One stretch of carpet | You pass eight coworkers, each with a line. They stand still and wait, so nobody can overtake you | Track strip, rolling chair. Coworkers exist | Next |
| 4 | The bottom drawer | The line goes one drawer deeper | Every sixth rank something strange comes up: a fossil biscuit, a 1994 memo | Tall cabinet, fishing line, 8 catches | Next |
| 5 | The archive dig | One square of dust brushed off | A picture appears from under it | Dust sheet, 4 hidden pictures | Next |
| 6 | Holiday tables | One decoration | Lights go on at rank 20 | See below | Next |

I would build 3 and 4 next, because they feel least like the first two.

**No ball drop.** Pachinko is chance with a multiplier. PEGI may treat a game that glamorises gambling as 18, and Apple asks about simulated gambling. Section 3 of [gems-and-pets.md](gems-and-pets.md) also refuses hidden outcomes around anything that could touch bought gems. If every cup paid the same there would be no reason to watch. A fixed path pretending to be luck would be a lie. So it is left out.

**Which week gets which:** egg, castle, egg, fountain, then one plain week, round and round. Five does not divide the 24 stories, so a story that returns brings a different shape.

**Holidays** replace one week in the month and use shape 2's rules, 24 pieces each:

| Week of | Build | Pieces to draw |
| --- | --- | --- |
| 14 February | The valentine post box | Box, slot, 12 letters, ribbon, hearts, a pigeon |
| 17 March | A very small parade | Float, drum, band of paper clips, clover bunting |
| 31 October | The haunted photocopier | Copier, cobweb, 6 paper ghosts, lantern, bats |
| 25 December | The office tree | Pot, 5 branches, 12 decorations, star, lights, parcels |

**Art list for a drawn version.** All shapes work as flat SVG today. If Tommy wants painted art later, each one needs a single 1536 x 1024 transparent sheet: an egg sheet of six states (whole, half cracked, hatching, small, medium, crowned) per creature, and a 24-cell piece sheet per building, every piece drawn at its final place and size.

**For the season agent**

- `shapeOf(week)` in `dist/caseshape.mjs` returns the week's shape or null. Put `{[week]: 'castle'}` in `FIXED` to claim a week. Only weeks that have not started may change.
- A new building is one entry in `BUILDS` with exactly 24 parts. It needs no other code.
- `save.benefits.case.weeks[week]` keeps `{n, p, r?, t, k, q}` for good. `q` may pass 24. `storyDone(w)` says whether a week's story was finished. Read these through `dist/caseweek.mjs`; do not write them.
- `weekOf` and `thisWeek` start on Monday. A week belongs to the month of its Thursday.

## Season proposal

**A calendar month.** The evidence agrees with the first guess: both Royal games use one, Pokémon Go's three months go stale after weeks, and nine-week passes turn into work. We already draw a paper and an outfit for every month of 2027.

**A season is a name for things that exist, not a new list.** It has no ladder and no screen of its own. It gathers:

| Part | New work each month |
| --- | --- |
| The four or five weekly stories whose Thursday falls in the month | None |
| The time card, with the season's name on it | None |
| The month's paper and outfit in the shop | Already drawn for 2027 |
| The map: a tint and a few drifting scraps of paper | One palette, one shape |
| Music: a second arrangement of a tune we own | Optional |
| A story thread: four short pages, one opened by each weekly story you finish | About 150 words |
| One keepsake for finishing any three weekly stories | One drawing |

Two drawings, a palette and 150 words is my estimate of the whole load, small enough to prepare three before the first begins. If a month is missed, nothing breaks: the months simply have no thread.

**What resets:** nothing. Levels, coins, gems, pets and ranks reached all stay. **What closes:** nothing. Past seasons stand on one quiet shelf beside Back issues, and their thread can still be opened by any weekly stories you finish later. That copies what players praise in Halo and Deep Rock without leaving twelve lists open.

| Season | Look | Story thread | Keepsake |
| --- | --- | --- | --- |
| **February: Undelivered Love** | Rose tint, drifting envelopes. *Love letters* paper, *Cupid’s courier* outfit | The mail room finds a valentine from 1987 addressed to "the one by the window". Everyone moved desks since | A stitched paper heart |
| **March: The Lucky Department** | Green tint, clover. *Clover file* paper, *Lucky clerk* outfit | One clerk never gets a paper jam. Redline wants it written down as a procedure | A four-leaf paper clip |
| **April: Water Damage** | Grey-blue tint, paper drops. *April showers* paper, *Puddle jumper* outfit | A ceiling leak is filling in forms by itself, and its handwriting is better than ours | An umbrella for a mug |

**Later, the Album.** The optional $4.99 album in [gems-and-pets.md](gems-and-pets.md) could take a season's theme: its twenty pages filled by the same weekly items, five for each weekly story. It would be shown in full before buying, never close, and stay on sale. Nothing of it before the apps.

**Ready for it now.** Each week's record keeps its source, its count and its rank for good. A season only has to add up the weeks of its month, including months that are already over, so it needs no change to a save.

**Decided since:** seasons start in February and 24 of them take turns. They are built separately, so this section is the starting point and not the final list.

## The bar on the map

`event-bar.mjs` draws it and knows nothing about the event, `caseweek-ui.mjs` fills it. The item on the left, the count in the middle, the next prize with its number on the right, the time left on a tab. No sentence. A tap opens Events.

- **The count starts again with each prize** (3/6, then 0/8), and the Events card counts the same way.
- **The frame has the color of the week's source.** See `DYES`.
- **Time left is calm:** whole days, hours only on Sunday. Never red, never blinking.
- **After a level** the items fly from Pip into the left end and the bar fills with soft ticks. A full one has its moment: one light runs over it, the prize glows and throws a few sparks, "+40" rises from it and its coins fly to the purse, which climbs only then. After that the next prize slides in with its own count. What the map last showed is not saved, so after a fresh start the bar just stands there. In calm mode it always does.
- **No event, or not open yet:** no bar and no gap.
- **On the win sheet** a small one takes the place of the old rail, with what the level brought. A page of the story still comes before it.
- The map knows where the bar and the world button are and keeps the next three stops clear of them (`map-view.mjs`). Where a short screen has no room for that, the world button hangs on the right instead.
- At 320 by 568 it is about 52 pixels high with everything that hangs over. Sideways it stands over the map in the left column.

**For something that makes the collecting count more:** `weekBar(s, now, {tag: 'x3'})` puts a short word on the item, and `playBar(root, steps, {gain: '+9'})` says what the items are worth as they arrive. What they are worth belongs in `collectItems()`.

A new event needs: an item, a count and a goal, a prize with its number, an end, and two colors.
