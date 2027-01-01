# Design study and comparison · January 2027

What DOMT does well, where it loses people, what nine other games do, and what to build next. Based on version 2.6. It replaces [the version 1.0 study](competitive-study.md), which covered 60 levels.

## The half page

**The board is good enough. The reasons to come back are not.** DOMT looks distinctive, reads clearly, is funny, and is kinder after a loss than the rivals whose rules we could check. Its weak spots sit around the board.

1. **There is no daily reason to return early on.** The first thing tied to a date, the Shredder, opens at level 29 inside a submenu. The daily puzzle opens at level 86, after roughly 95 minutes of modelled board time. The comparable games start events between levels 25 and 76.
2. **The office runs out at level 300.** All six floors are restored and all 24 coworkers are hired by then. That is 3% of the way to 10,000.
3. **There is too much office at level 130.** Five tabs, two drawers on Home, a dozen Benefits tiles and eleven collections. Some events are listed twice.
4. **The first two levels stop the player four times mid-play** to explain powers they made by luck.
5. **We are tuning 10,000 levels against a simulated player.** King, which has thousands of live levels, says its big win came from repeatedly finding and fixing the least fun 100.

**Do these first:** fix levels from real stats, give players a reason to return tomorrow, quiet the first ten minutes, soften the win streak. All four are small or medium. Then start the large one: something to rebuild after level 300.

**Do not copy** lives, countdown offers, all-or-nothing streak events, team chat, paid passes or 100 events a month. They mostly exist to sell things, and we sell nothing.

**How sure is this?** The findings about our own game are solid: seen on screen or read in the code. Rules of rival games are mostly solid, from their own help pages. *Why* those rules work is weak: trade blogs, vendors and our judgement. We found no public figures for free games without ads or purchases, and nobody has yet watched real DOMT players. Live level totals were not read for this study.

## How to read the evidence

| Mark | Meaning |
| --- | --- |
| **[O]** | Official: the maker's help page or store listing. Good for rules, silent on results. |
| **[R]** | Academic research. |
| **[P]** | Trade press, investors, analysts and vendors. Often selling something. Revenue figures are estimates. |
| **[S]** | Seen only as a search summary. We could not open the page itself. |
| **[J]** | Our judgement. |

---

# Part 1 · Our game, seen cold

**Method.** A scripted player went from a fresh save to level 5, then played seeded saves at 50, 62, 150, 300 and 400, ending in five wins and one loss. Home was also checked at 60, 705, 1,705, 2,405 and 2,995. Screens were 393 × 852, with size checks from 320 to 390 wide. Sound was off. Seeded saves skip months of real play, so waiting Payday tickets and unread letters in them prove nothing.

## What is already strong. Protect it.

- **It looks like nothing else here.** Papercraft, red sign titles and the clothesline of level tags are a real identity.
- **The pieces do not rely on color.** In grayscale, all five standard pieces are still easy to tell apart by shape. Two Dots needs a special mode for that.
- **The level opener is excellent.** One big paper slip: "30, 6, 5 in 15 moves."
- **Losing is free and polite.** "Try again, free" is the biggest button. Help arrives after two losses. There are no lives, timers or ads.
- **Skill matters.** In a small simulation made for this study, our standard test player won 84% of levels 41–100 and a player making random legal moves won 25%. On 2,001–2,100 it was 80% against 13%.
- **The writing is funny in very few words.** "Two socks walk out together. One is carrying a suspiciously heavy invoice."

## The problems, worst first

### 1. Nothing says "come back tomorrow"
Levels 1–28 have no feature tied to a date. Our timing model puts levels 1–40 at about 35 minutes including retries, so a keen first session can pass through the whole early game without a hint that tomorrow holds anything. The late schedule exists for a good reason: early daily puzzles used rules players had not met. But a *stamp for showing up* needs no rules, and it waits until level 116.

### 2. The office stops growing
Six floors × 50 levels = 300. After that Home cycles through the same six backdrops. By level 3,000 each has been used for ten separate stretches of 50 levels. By 10,000 it would be 33. HQ at level 400 reads "50 of 50 cases · Fully restored" beside some leftover furniture. Stamps, the Storybook and bosses carry on, but the game's promise, "help me find the rest of the office," has been kept and not replaced.

### 3. Everything lives in several places
At level 150:

- Employee of the Week and Redline's Revenge are on both Events and Benefits.
- "Practice" is a Drawer button and also a tab inside Benefits.
- Public players can open the **Test room** from the Drawer and again from Benefits.
- Benefits advertises "The second thousand · Cases 1,001–2,000" as if it were a feature.
- A level is a *level* on the button, a *case* in the tab and HQ, and is *filed* when you win.

Any one of these is charming. Together they make a player ask where things are.

### 4. Lessons interrupt the fun part
In the first four levels the test player met seven blocking panels. Four of them landed mid-play on levels 1 and 2, just as a lucky shape made a new power. Level 1's first card explains numbered obstacles, and level 1 has none. Level 2 stopped to explain the Cutting Kite and Paper Fan, which the plan teaches from level 21 on.

### 5. The win streak is a cliff
Super Confetti needs ten first-try wins in a row, with no reward on the way. At the simulated win rate of 83%, the chance of ten straight is about **16%**, and the average wait is about **32 levels**. Real players have tools and will do better: at 93% it is 48% and about 15 levels. One loss takes all of it, then the loss screen says "The ball is empty."

### 6. Losses do not teach, and hard levels are not labelled
We plan every ninth level as a peak (65–75% wins) and one "hard file" per 50 (55–65%). Players are never told, so a hard level feels like their own failure. On the level 400 loss a charged coworker skill, a free fold and every tool were unused. The sheet said only "73 HP left."

### 7. Small phones get a small board
82% of the 3,000 levels are nine columns wide.

| Screen | Tile on a nine-column board |
| --- | ---: |
| 320 × 568 | 28 px |
| 360 × 640 | 34 px |
| 375 × 667 | 36 px |
| 390 × 844 | 37 px |

At 320 × 568 the tool buttons also run off the bottom, the second goal is clipped and the chapter title slides under the top bar. Every size carries a permanent "Swipe or tap neighbors" line, still there at level 400.

### 8. Reward moments trip over each other
- On boss wins at 150 and 300, the "Weekly goal done" toast covered the **Start chapter** button.
- The level 300 win listed coins, a hire, score, streak, equipment, a tool and "+10 more," then opened another card for a golden leaf.
- After the level 400 loss the first message was "Time card stamped · 1 day."
- "One more piece of the office restored" appeared on four of the five ordinary levels won, with no picture of any piece. The picture work now under way should fix this.

---

# Part 2 · The other games

**Chosen:** the two leaders (Candy Crush Saga, Royal Match), the newest big success (Royal Kingdom), the decorating model (Gardenscapes) and the team-based one (Toon Blast). Then three for what they do differently: **Two Dots** (calm, design-led, hidden-object hunts), **Match Villains** (a recent newcomer built on story posters) and **Gossip Harbor** (a merge game, included as the extreme of live events). King's **Crushable** is a footnote for its daily format. Bejeweled was left out because we found no reliable sign of current development.

## Side by side

| Game | What the board and journey do | What brings people back | Useful to us |
| --- | --- | --- | --- |
| **Candy Crush Saga** | "Thousands" of levels [[O]](https://apps.apple.com/app/id553834731); outside counts for 2026 run from [16,370](https://coopboardgames.com/online-gaming/candy-crush-saga/) to [more than 17,000](https://blog.udonis.co/mobile-marketing/mobile-games/candy-crush) [P, S] | Daily rewards, tournaments, seasons, a pin collection earned by playing levels [[O]](https://news.xbox.com/en-us/2026/11/12/candy-crush-saga-game-on-halo-fallout-sea-of-thieves-xbox-25/) | Its level repair habit, below |
| **Royal Match** | New levels every two weeks [[O]](https://dreamgames.helpshift.com/hc/en/3-royal-match/faq/40-how-can-i-play-new-levels/). Stars rebuild castle areas [[O]](https://dreamgames.helpshift.com/hc/en/3-royal-match/faq/3-how-do-i-play-royal-match/) | 39 event and tournament help articles [[O]](https://dreamgames.helpshift.com/hc/en/3-royal-match/section/23-events-and-tournaments/), many of them fed by ordinary levels | Events that ride on normal play |
| **Royal Kingdom** | Some levels are battles with the Dark King [[O]](https://dreamgames.helpshift.com/hc/en/6-royal-kingdom-1676903479/faq/305-royal-kingdom-basics/). Potions complete tasks and districts, then open a chest [[O]](https://dreamgames.helpshift.com/hc/en/6-royal-kingdom-1676903479/faq/617-tasks-and-districts/) | Passes, events, teams | A villain in the main path. We have this with bosses and Redline |
| **Gardenscapes** | Stars restore the garden. Hold a restored object to change its design [[O]](https://playrix.helpshift.com/hc/en/5-gardenscapes/faq/15584-how-do-i-personalize-an-area-in-the-garden/) | Expeditions from level 43 [[O]](https://playrix.helpshift.com/hc/en/5-gardenscapes/faq/16413-what-is-expedition-1762908972/), collections, teams | Restoration that keeps going |
| **Toon Blast** | New levels every two weeks; finishers join a Champions League [[O]](https://peakgames.helpshift.com/hc/en/4-toon-blast/faq/2-where-are-the-new-levels/) | Team events, card sets, Crown Rush | A streak that pays from the first win |
| **Two Dots** | Over 5,000 levels, free colorblind mode [[O]](https://apps.apple.com/app/id880178264) | Hidden-object Scavenger Hunts, and [Rewinds of older hunts](https://www.twodots-game.com/news/7-day-scavenger-hunt-rewinds-spree) [O, S] | Old events return instead of vanishing |
| **Match Villains** | A heist story told through posters revealed every 50 levels; 100 new levels in each of its two December updates [[O]](https://apps.apple.com/app/id6479752688) | About 20 event formats at once [[P]](https://appmagic.rocks/research/casual-report-H12026?hl=en) | Picture and story as one reward |
| **Gossip Harbor** | Merge, story and decorating | Grew from about 20 to roughly 100 events a month [[P]](https://appmagic.rocks/research/gossip-harbor-liveops) | Mostly a warning |

## Lessons by topic

### Levels and difficulty
- King judges a level by *time to pass* and *time to abandon*. It repeatedly finds the 100 least fun levels and fixes them, and reports a "very significant uplift in engagement." It also found that harder levels should be shorter and that "crazy hard levels never pay off" in the long term [[P, reporting a King talk]](https://mobilegamer.biz/how-king-defines-a-good-candy-crush-saga-level-and-why-it-constantly-prunes-the-bad-ones/). **This is the most useful source in the study.** Our peaks, bosses and hard files currently run *longer* than normal boards.
- Royal Match has named tiers (Hard, Super Hard, Extremely Hard) that [pay extra event currency](https://dreamgames.helpshift.com/hc/en/3-royal-match/faq/111-book-of-treasure/) [O]. A hard level becomes an opportunity.

### Losing and near misses
- In a study of 60 regular Candy Crush players, near misses were the most frustrating result *and* gave the strongest urge to continue. The authors suggest this may lead people to play longer than they meant to [[R]](https://pmc.ncbi.nlm.nih.gov/articles/PMC5445157/) [S].
- Royal Match charges one of five lives per loss, and each takes [30 minutes to return](https://dreamgames.helpshift.com/hc/en/3-royal-match/faq/5-lives/) [O]. We charge nothing.
- **For us [J]:** close finishes are good drama. We already aim for 35–40% of wins with three or fewer moves left. Keep them honest: never arrange a near miss and never put a countdown on "+5 moves."

### Win streaks
- **Steps.** Toon Blast's Crown Rush gives one, then two, then three starting power pairs for [successive wins](https://peakgames.helpshift.com/hc/en/4-toon-blast/faq/24-what-is-crown-rush/) from level 25. A loss resets it [O].
- **Forgiveness.** Royal Match's Balloon Rise allows [three balloons per step](https://dreamgames.helpshift.com/hc/en/3-royal-match/faq/119-balloon-rise/). Lose all three and you return to the start of that step, not the whole event [O].
- **The cliff.** Lava Quest wants [seven first-try wins in 24 hours](https://dreamgames.helpshift.com/hc/en/3-royal-match/faq/187-lava-quest/), alongside 99 simulated runs based on past players [O].
- Broken streaks discourage people. The researcher's advice is [not to dwell on the break](https://udel.edu/udaily/2024/march/power-of-streaks-motivation-jackie-silverman) and to offer easier ways to keep going [R]. Those experiments were about habits such as exercise and language apps, not match-three.

### First hour and events

| Game | Feature | Opens at level |
| --- | --- | ---: |
| Toon Blast | Crown Rush | [25](https://peakgames.helpshift.com/hc/en/4-toon-blast/faq/24-what-is-crown-rush/) |
| Royal Match | Book of Treasure | [28](https://dreamgames.helpshift.com/hc/en/3-royal-match/faq/111-book-of-treasure/) |
| **DOMT** | **The Shredder** | **29** |
| Royal Match | Royal Pass | [37](https://dreamgames.helpshift.com/hc/en/3-royal-match/faq/112-royal-pass/) |
| Royal Match | Puzzle Break | [39](https://dreamgames.helpshift.com/hc/en/3-royal-match/faq/528-puzzle-break/) |
| Gardenscapes | Expedition | [43](https://playrix.helpshift.com/hc/en/5-gardenscapes/faq/16413-what-is-expedition-1762908972/) |
| Royal Match | Lava Quest | [66](https://dreamgames.helpshift.com/hc/en/3-royal-match/faq/187-lava-quest/) |
| Royal Match | King's Tales | [76](https://dreamgames.helpshift.com/hc/en/3-royal-match/faq/648-king-s-tales/) |
| **DOMT** | **Case of the Day** | **86** |
| **DOMT** | **Weekly events** | **102** |
| **DOMT** | **Time card** | **116** |

- Gossip Harbor goes further and shows upcoming events in the first sessions [[P, vendor]](http://www.pocketgamer.biz/how-gossip-harbor-builds-live-ops-from-day-one/).
- **The pattern [J]:** rivals start with events that need no new rules. You play the next level and a counter fills. Ours are mostly separate boards, so they must wait until the rules are taught. The Shredder is our exception and deserves a bigger role.

### Collections
Royal Match and Toon Blast reset card sets when a [new collection begins](https://dreamgames.helpshift.com/hc/en/3-royal-match/faq/334-what-are-sets-and-when-do-i-get-a-new-set/) [O]. Ours are kept forever, which is kinder. We need fewer and clearer sets, not more.

### Social
Teams in Royal Kingdom include [chat and requests for lives or cards](https://dreamgames.helpshift.com/hc/en/6-royal-kingdom-1676903479/faq/312-teams-overview/) [O, S]. That brings communication rules and parental controls. Crushable, King's 2026 web puzzle, offers [one puzzle a day](https://says.com/my/tech/gaming/candy-crush-crushable); reports differ on whether players can challenge friends or only see leaderboards [P, S]. That is much closer to our size.

### Fairness and access
- The European Commission proposed the Digital Fairness Act in November 2026. It covers dark patterns and would let adults switch off features designed to encourage compulsive use. [It is a proposal, not law](https://thenextweb.com/news/eu-digital-fairness-act-loot-boxes-dark-patterns) [P]. This is context, not legal advice.
- Neither the Candy Crush nor the Two Dots store page declares its accessibility features. Good access would be a cheap way to stand out [J].

## The work already under way: how others do it well

| In progress here | Good example | Advice for ours [J] |
| --- | --- | --- |
| Picture colors in with each win | Match Villains [reveals story posters](https://apps.apple.com/app/id6479752688) every 50 levels. Royal Match's [Puzzle Break](https://dreamgames.helpshift.com/hc/en/3-royal-match/faq/528-puzzle-break/) gives pieces for wins | Show the grey picture *before* play so the next piece is wanted. Keep it under two seconds |
| World-complete celebration | Royal Kingdom opens a [district chest](https://dreamgames.helpshift.com/hc/en/6-royal-kingdom-1676903479/faq/617-tasks-and-districts/). Royal Match [unlocks an area](https://dreamgames.helpshift.com/hc/en/3-royal-match/faq/17-how-can-i-unlock-a-new-area/) | One full screen, one picture, one gift, then a glimpse of the next world. Hold every toast and badge |
| Bonus stages on the path | Gardenscapes puts [mini-games in the normal level spot](https://playrix.helpshift.com/hc/en/5-gardenscapes/faq/15697-mini-games/), changes the button icon, and offers play or skip | Copy this closely, including skip. A bonus never costs a streak |
| Coin tiles | We found no good official source | Pay on clear, win or lose. Cap the amount per board so nobody farms it |
| Richer shop, monthly items | Gardenscapes gives [decor through events](https://playrix.helpshift.com/hc/en/5-gardenscapes/faq/15584-how-do-i-personalize-an-area-in-the-garden/). Royal Match has profile frames and name styles | Looks, not power. Bring monthly items back a year later |
| Rules and story for 3,001–4,000 | Match Villains' two December updates each added 100 levels, a poster and themed extras | Release in volumes of 100 with a small "new this week" note. Ten reasons to return beat one |

---

# Part 3 · What to do

## Gaps

"Effect" is expected effect on people staying. All effects are judgement until measured.

| Gap | Rivals | DOMT today | Matters for us? | Effort | Effect | Confidence |
| --- | --- | --- | --- | :-: | --- | --- |
| Fixing levels from real play | Core habit at King | Simulated, stats just started | Yes, more with every 1,000 levels | M | High | High |
| Early reason to return | Levels 25–43 | Level 29, hidden; daily at 86 | Yes | S | High | Medium |
| Calm first lessons | Not compared directly | Four mid-play stops in two levels | Yes | S | Medium–high | Medium |
| Streak with steps | Steps and forgiveness | Ten or nothing | Yes | M | Medium | Medium |
| Long-term restoration | Keeps adding areas | Ends at 300 | Yes, for loyal players | L | High after 300 | Medium |
| Events on normal levels | Common | One, hidden | Yes | M | Medium–high | Medium |
| Labelled hard levels | Three named tiers | Hidden | Yes | S | Medium | Medium |
| Clear menus | Not compared directly | Several overlapping homes | Yes | M | Medium | Medium |
| Small-screen comfort | Not compared directly | 28–37 px tiles | Yes | M | Medium, high for some | High |
| Friends | Teams, chat | None | Only without accounts | M | Low–medium | Low |
| Lives and timed refills | Common | None | **No** | – | Negative | High |
| Teams and live leaderboards | Common | None | **No**, needs identity and moderation | L | Uncertain | Medium |

## Top 10, in order

### 1. Pip's red pencil: repair the worst levels every two weeks · M
Each fortnight, list the 20 worst levels from the stats, repair them, and say so in the game: "Pip sharpened 20 files."
- Start with early levels, where there are most players and most to lose. Rank by people who stopped there, tries per win and share of moves left.
- Wait for about 60 starts on a level. Below that its win rate can be off by more than ten points. Until then, group levels by type, such as all peaks in 41–100.
- Compare real and simulated win rates by type, then correct the simulator *before* tuning thousands more levels.
- Test shorter peaks and bosses, following King's finding.
- **Needs:** two anonymous counters, described under "What to measure." A small database change.

### 2. The punch clock: a reason for tomorrow · S
Move the **Time card** from level 116 to about level 12, as a punch clock beside Pip. It needs no board rules.
- First win of the day: *ka-chunk*, one stamp. Pip says what tomorrow's is: "Tomorrow: scissors. Real ones."
- Keep today's rule that any days count. Missing one loses nothing.
- Bring the first prize to day two. At the moment it is day three.
- After level 29, show the Shredder's progress in the same spot.
- **Watch:** it replaces an introduction in the crowded early schedule. It must not add one.

### 3. Quiet first ten minutes · S
- No dialogs during play on levels 1–10. A new power gets a small paper label on the board: "Popper! Tap it." Play continues.
- The full rule stays on hold-to-inspect and in Training.
- Save the Kite and Fan cards for their planned levels, even if luck makes one early.
- Remove the obstacle sentence from level 1. Hide the "Swipe or tap neighbors" line after level 5.

### 4. A streak with steps and a soft landing · M
Keep the Super Confetti ball and light it in stages.
- **3 wins:** start with a Rocket. **6:** a Rocket and an Airplane. **10:** Super Confetti.
- **A loss drops one step,** not to zero. Replace "The ball is empty" with "Pip caught it at 6."
- No timer, and no coins to save it.
- **Watch the difficulty.** In our quick simulation Super Confetti plus one extra move raised wins by about four points. Simulate the full ladder first. We may need to give less.

### 5. The Annex: an office to rebuild after 300 · L
Behind the CEO's bookcase is a door nobody filed.
- One new building per 500 levels. Each is one large paper scene with ten stages, one per 50-level world: bare frame, walls, lights, desks, people. It gives the new world-complete celebration something permanent to change.
- The Mail Room is the natural first subject. Players already beyond it get their finished stages at once, one per visit.
- At each stage choose between two looks. Coworkers hired long ago move in and talk.
- Reaching 10,000 needs about 20 scenes, against nearly 200 if every world needed its own floor.
- **Build one and measure it before drawing the second.** Art is most of the cost.

### 6. Case of the week: one event on the levels you already play · M
Grow the Shredder into one weekly story, not a fourth event.
- Example: *The Great Paperclip Recall.* Clips ride on one piece in normal levels. Collect them along six steps. Redline has swapped the labels.
- Clips count even if you lose. Unclaimed prizes pay automatically.
- Hard levels give double. Old weeks return later as reruns, as in Two Dots.
- One event at a time. No rankings. It can open near 29 because it needs no new rules.

### 7. Honest hard levels and useful losses · S
- Put a red **TOUGH FILE** stamp on the map tag and opening card of peaks and hard files. Pay extra coins. "Redline wrote this one."
- On a loss, show one true, specific tip: "Emberfold's Fire line was ready," or "Your free fold was unused."
- Stop showing unrelated toasts on the loss sheet. Let the boss skip its final attack when no moves are left.

### 8. One place for each thing · M
- **Events:** everything with a date. **HQ:** everything you own (rooms, wardrobe, collection, storybook). **Staff:** people and trips. Retire the Benefits page.
- Hide the Test room behind its direct link. Remove the "second thousand" tile.
- Use one word for a level. Keep "filed" as the joke on the win screen.
- Hold all toasts while a win or loss sheet is open, then show at most one.
- **Do it before the richer shop adds more doors.**

### 9. Bigger pieces · M
- Trim the board's side gaps and turn the Super Confetti strip into an icon. Fix the clipped goal and tools at 320 × 568.
- From level 3,001, make about a third of boards eight columns wide. It is 17% today.
- Add one setting, **Large pieces and text.** Test it with someone over 60 and someone with low vision.
- Keep the shape rule: no new piece may depend on color alone.

### 10. Send a case to a friend · M
The Redline race already compares two scores on one board. Use a friend instead.
- After a win: **"Pass this file along."** It makes a link holding the level, your score and a chosen coworker's face. The friend plays the same board against that score.
- No account, server, typed message or ranking, so nothing to moderate. Scores can be faked, which does not matter because nothing is won.
- Best first use: Case of the Day.
- This has the weakest evidence of the ten. Keep the first version tiny.

## Deliberately not copying

| Practice | Why not |
| --- | --- |
| **Lives and wait timers** | They limit play and create something to sell or ask friends for. Free retries are one of our best features. |
| **Last-second offers and countdowns** | Near misses already raise frustration and the urge to go on. "+5 moves" stays small, calm and below "Try again." |
| **Lava Quest's all-or-nothing run** | One loss wipes out a day. If we ever show a crowd, we must also say that it is simulated. |
| **Team chat, clans, lives from friends** | Needs identity, moderation, reporting and child safety. Wrong size for this project. |
| **Global leaderboards** | Needs servers and cheat checks. Redline is a better rival because he has jokes. |
| **Paid passes, loot boxes, random card packs** | Nothing is for sale, and randomness would only add frustration. |
| **Collections that reset** | What players earn stays theirs. |
| **100 events a month** | It supports spending in a merge game. For us it would be clutter. |
| **Unskippable story scenes** | Short, funny and skippable suits the board better. |
| **Difficulty spikes to sell help** | King's own account says very hard levels do not pay off in the long run. |

## Rough order of work

1. **Now:** 3, 7 and the counters for 1. All small. Get a baseline before changing anything else.
2. **Next:** 2 and 4, released apart so their effects can be told apart.
3. **Then:** 8, before the shop and monthly items spread. Then 6 and 9.
4. **In parallel, slowly:** the first scene of 5.
5. **Last:** 10.

## What to measure

**What the stats tell us today** (README, "Cloud saves and level stats"): players, starts, wins, losses, tries, moves left, close wins, stars and wins with bought moves, for each level, week and version.

**What they cannot tell us:** whether anyone returned the next day, which features were opened, or whether a person is new. So items 2, 4, 5, 6 and 8 cannot be judged properly yet. Two small anonymous additions would fix most of this:

- **Return counter.** Once per day per device, add one to a bucket: first day, day 1, days 2–7, days 8–30, later. No device id is sent.
- **Feature counter.** Once per day, add one when a named feature is used.

Both follow the existing opt-out. Update the privacy wording in Settings first. This needs one database change.

| # | Success looks like | Source |
| --- | --- | --- |
| 1 | In repaired levels, fewer people stop and tries per win move toward plan. Untouched levels of the same type do not change | Today's stats |
| 2 | Day 1 returns rise against the baseline | Return counter |
| 3 | Of those who start level 1, more start levels 5 and 11 | Today's stats, by version |
| 4 | More people continue from level 36 to 60. Win rate rises by no more than 3 points | Today's stats |
| 5 | More people continue from level 301 to 351, and days 8–30 returns rise | Both |
| 6 | Days 2–7 returns rise. Half of active days from level 29 on count toward the event | Both counters |
| 7 | Fewer people stop at levels ending in 9 than at similar levels before. Fewer bought wins there | Today's stats |
| 8 | More distinct features used, with no fall in levels played | Feature counter |
| 9 | Win rate on nine-column boards moves closer to eight-column boards of the same type | Today's stats |
| 10 | At least 1 in 20 daily players shares, and 1 in 5 links is played | Feature counter |

Targets such as "1 in 20" are starting guesses. Three cautions:

- **"Stopped here"** in the report is players minus wins, so it includes people still trying. Leave out the newest week.
- **Small numbers swing.** Compare versions over at least two full weeks and change one big thing at a time.
- **Watch five people play.** Two new players, two around level 60 and one beyond 300, silently, for 15 minutes each. It will teach more than this document about items 3, 7, 8 and 9.

## Limits of this study

- A script and an AI reviewer played the game. Neither is a new player holding a phone.
- Rival games were studied through help pages, listings and articles, not by playing them. Claims about how they *feel* are left out for that reason.
- Not found: official pass rates, how well any feature retains players, or good sources on coin tiles and menu design in these games.
- King's community pages, some analyst posts and the full near-miss paper would not open. Points resting on search summaries are marked [S].
- The random-player test used 20 runs per level: 60 levels in 41–100 and 34 in 2,001–2,100. Treat it as a rough check.
