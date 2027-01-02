# Seasons

Tommy approved the proposal in [weekly-event-design.md](weekly-event-design.md) and asked for a library of 12 to 24, starting in February 2027. This is what was built and how to keep it going.

**In one paragraph.** A season is a name and a look for one month. The map changes color, paper scraps drift over it, and finishing a weekly story also opens one of four short pages. Three finished stories bring a keepsake. There is no new tab, ladder or currency, nothing resets, and nothing closes.

## Rules

| Question | Answer |
| --- | --- |
| When does it change? | On the Monday of the week whose Thursday falls in the new month. The weekly story changes on that same Monday, so no week is split between two seasons. It is never more than three days from the 1st |
| What opens a page? | Finishing a weekly story, which is rank 8, about ten boards in a week |
| What about months I missed? | Each finished story also opens one page of the newest older season that still has any. February can be finished in March at no cost to March |
| Who sees it? | Players whose Case of the Week is open (level 29) and who have finished one weekly story, or who are past level 100. Everyone else sees the map as before |
| When does the opening card show? | Once a season, on the map, at least six levels after any other introduction, never when the next level opens with a card, and never in a season's last three days |
| What is saved? | Nothing new. Pages are worked out from `save.benefits.case.weeks`. A keepsake is kept in `rewards.treasures`, as the weekly ones are |
| What is kept on the device? | `unfolded-season-v1` = `{met, read}`: which openings were shown and how many pages were read. Losing it repeats one card |
| Does it need a connection? | No. Date, story and drawings are all in the game |

Code: `season-data.mjs` (all 24 as data), `seasons.mjs` (rules), `season-art.mjs`, `season-ui.mjs`, `season.css`. Test: `season-test.mjs`.

## The library

| # | First month | Season | Hook | Keepsake | Scraps move | Weekly stories that suit it |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | February 2027 | **Undelivered Love** | A valentine from 1987 is finally out for delivery. | Stitched paper heart | Down | The Sticky Note Uprising, The Letter That Took a Year, The Left Glove Society, The Boss’s Sandwich |
| 2 | March 2027 | **The Lucky Department** | One clerk never gets a paper jam. Redline wants to know how. | Four-leaf paper clip | Down | The Great Paperclip Recall, The Button Shortage, The Cookie Audit, The Bell That Wouldn’t Ring |
| 3 | April 2027 | **Water Damage** | The ceiling leaks. The leak has lovely handwriting. | Umbrella for a mug | Down | The Indoor Weather, The Duck in the Water Cooler, The Very Strong Tea, The Mug Amnesty |
| 4 | May 2027 | **The Stairwell Garden** | Something green is climbing the back stairs, one step at a time. | Bean in a hard hat | Up | The Plant That Resigned, The Squirrel on the Payroll, The Great Spoon Drought, The Letter That Took a Year |
| 5 | June 2027 | **Out of Office** | An automatic reply has started answering for itself. | Jar of beach | Up | The Duck in the Water Cooler, The Map in the Hallway, The Hat That Fits Nobody, Who Drank the Milk? |
| 6 | July 2027 | **The Freezer Committee** | Forty people have to agree on one ice cream. | Tub of beige | Down | The Great Spoon Drought, The Cookie Audit, The Boss’s Sandwich, Who Drank the Milk? |
| 7 | August 2027 | **Camp Carpet** | The bus never came, so the tents went up on the third floor. | Folder campfire | Up | The Light That Stayed On, The Odd Sock Inquiry, The Unauthorized Birthday, The Elastic Incident |
| 8 | September 2027 | **The Beginners’ Class** | Redline is learning something new. He is not the best in the class. | Leaning crane | Across | The Sticky Note Uprising, The Shrinking Pencil, The Hat That Fits Nobody, The Key to Everything |
| 9 | October 2027 | **The Ghost in Accounts** | Somebody is working nights. Nobody has ever seen them. | Pen that writes alone | Up | The Unauthorized Birthday, The Shrinking Pencil, The Light That Stayed On, The Cookie Audit |
| 10 | November 2027 | **The Thank-You Backlog** | Eleven sacks of thank-you notes were written. Nobody ever sent them. | Tiny thank-you tray | Down | The Sticky Note Uprising, The Letter That Took a Year, The Bell That Wouldn’t Ring, The Mug Amnesty |
| 11 | December 2027 | **Gift Wrapping, Room Twelve** | One present is left over. Nobody knows who it is for. | The empty present | Down | The Cookie Audit, The Bell That Wouldn’t Ring, The Unauthorized Birthday, The Hat That Fits Nobody |
| 12 | January 2028 | **Last Year’s Calendar** | The old calendar will not come off the wall. | One ordinary square | Down | The Great Paperclip Recall, The Map in the Hallway, The Key to Everything, The Mug Amnesty |
| 13 | February 2028 | **The Spare Day** | There is an extra day in the bottom drawer. It is still in its box. | Box for one day | Up | The Key to Everything, The Unauthorized Birthday, Who Drank the Milk?, The Very Strong Tea |
| 14 | March 2028 | **The Missing Hour** | An hour has gone from the clock on the stairs. | Deck chair for an hour | Across | The Letter That Took a Year, The Light That Stayed On, The Very Strong Tea, The Odd Sock Inquiry |
| 15 | April 2028 | **Office of Harmless Pranks** | There is a new department. Its door is painted on. | Stapler with a mustache | Across | The Elastic Incident, The Duck in the Water Cooler, The Hat That Fits Nobody, The Button Shortage |
| 16 | May 2028 | **Bring Your Grown-Up to Work** | Everybody may bring whoever raised them. The form has given up. | Photo on the steps | Down | The Mug Amnesty, The Cookie Audit, The Button Shortage, The Indoor Weather |
| 17 | June 2028 | **Full Color** | The black-and-white copier has started to copy in color. | Page in every color | Up | The Shrinking Pencil, The Indoor Weather, The Left Glove Society, The Sticky Note Uprising |
| 18 | July 2028 | **The Thermostat Treaty** | Half the office is too hot. The other half is wearing the curtains. | Thermostat to pat | Across | The Hat That Fits Nobody, The Left Glove Society, Who Drank the Milk?, The Very Strong Tea |
| 19 | August 2028 | **The Slow Week** | Nothing is happening. Redline has called a meeting about it. | Ceiling goose | Across | The Light That Stayed On, The Odd Sock Inquiry, The Letter That Took a Year, The Bell That Wouldn’t Ring |
| 20 | September 2028 | **The New Starter** | Somebody very small has got the job. | Very short chair | Across | The Squirrel on the Payroll, The Key to Everything, Who Drank the Milk?, The Shrinking Pencil |
| 21 | October 2028 | **The Costume Policy** | Costumes are allowed for one day. The rules are forty pages long. | Prize stapler | Down | The Button Shortage, The Elastic Incident, The Odd Sock Inquiry, The Left Glove Society |
| 22 | November 2028 | **The Long Table** | Every department has brought its own table. No two are the same height. | Well-traveled salt | Across | The Great Spoon Drought, The Boss’s Sandwich, The Very Strong Tea, The Cookie Audit |
| 23 | December 2028 | **The Lights Committee** | One bulb on the string is out. So all of them are. | Bulb five hundred | Down | The Light That Stayed On, The Unauthorized Birthday, The Elastic Incident, The Hat That Fits Nobody |
| 24 | January 2029 | **The Resolution Department** | Everybody’s good intentions end up in room three. It is getting full. | Small brass trumpet | Up | The Bell That Wouldn’t Ring, The Map in the Hallway, The Sticky Note Uprising, The Button Shortage |

Weather stays inside the building or works in both halves of the world. December is presents and lights from many homes, not one holiday. The suggestions in the last column are for whoever plans the order of the weekly stories. The game does not use them.

## When a season comes back

After two years the card says "Back for February" and what is new:

- **one more line** at the end of the story, already written, opened by the first weekly story finished
- **the keepsake in gold**, with the third

Somebody who missed it the first time starts with page one. In 2031 nothing new is planned. The card calls it an old friend.

## What each year needs

| When | Needed | State |
| --- | --- | --- |
| February to April 2027 | Everything | Done, with their own keepsake drawings |
| May 2027 to January 2028 | Nine keepsake drawings | Names, colors, scraps and stories are done. Until then the season's scrap stands on the wooden stand |
| January 2028 on | A monthly paper and outfit, 13 pairs | Only names, below. The shop's list ends with December 2027 |
| February 2028 to January 2029 | Twelve keepsake drawings | As above |

Nothing breaks when one is late.

| Month | Paper | Outfit for Pip |
| --- | --- | --- |
| January 2028 | Tear-off calendar | Paper crown |
| February 2028 | Extra page | Pajamas at work |
| March 2028 | Clock faces | Night guard |
| April 2028 | Wet paint | Mustache and hat |
| May 2028 | Photo wall | Sunday best |
| June 2028 | Color test | Painter’s smock |
| July 2028 | Line down the carpet | Half sweater, half shorts |
| August 2028 | Ceiling tiles | Bathrobe and slippers |
| September 2028 | Very small squares | First-day suit |
| October 2028 | Costume scraps | Pip as Redline |
| November 2028 | Tablecloth | Canteen apron |
| December 2028 | String of lights | Electrician |
| January 2029 | To-do list | Tracksuit |

To add a keepsake drawing, put a function with the season's id in `KEEP` in `season-art.mjs`. To add a paper and an outfit, add a row to `YEAR` in `catalog.mjs`.

## Art prompt for the first six keepsakes

February to April are drawn in code. Use this if painted ones are wanted for the whole set. It makes one sheet of six.

```text
Create one transparent RGBA sprite sheet, exactly 1536 x 1024 pixels: three columns
and two rows of 512 x 512 cells. Each cell holds one small ornament.

STYLE: handmade layered papercraft for a warm comic office game. Crisp folded facets,
visible paper fibres, slight cut edges, soft light from upper left, rich colour, rounded
friendly shapes. Each object is funny at second glance and safe for young children. The
silhouette must read at 64 pixels.

STAND: every ornament sits on the same low stand of folded brown card, 300 pixels wide
and 60 pixels high, with a lighter top edge. Identical stand, scale and light in all cells.

ORNAMENTS, left to right then top to bottom:
0 STITCHED HEART: a plump red felt-paper heart with cream hand stitching around the edge,
  one square mustard patch and one cream button. Clearly mended with love.
1 FOUR-LEAF PAPER CLIP: one green wire bent into four paper-clip loops like a clover,
  each loop holding a small pale green slip of paper, on a bent wire stem.
2 UMBRELLA FOR A MUG: a red mug of tea under its own small blue and cream paper umbrella.
  One round blue drop with two dot eyes peeks over the rim.
3 BEAN IN A HARD HAT: a young bean plant in a terracotta cup, two bright leaves like
  raised arms, wearing a tiny yellow safety helmet.
4 JAR OF BEACH: an open glass jar holding golden sand, one shell, a curl of blue paper
  wave and a small paper sun with four corners.
5 TUB OF BEIGE: a small round ice cream tub, lid leaning against it, one neat scoop of
  pale beige ice cream, a wooden spoon and a proud little paper flag with nothing on it.

LAYOUT: centre each ornament. The stand's lower edge rests at y = 471 within its cell.
Keep every visible pixel at least 24 pixels inside its cell. Nothing crosses between cells.

AVOID: text, letters, numbers, logos, outlines, scenery, panels, cell borders, ground
shadows, extra characters, or any resemblance to an existing franchise.
```

Save as `art-source/season-keepsakes-1.png`. The golden version uses the same drawing on a gold stand, so it needs no second sheet.
