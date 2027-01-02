# Critic's report on 3.0, early look (commit bcdc20e0)

Played on a local copy of `dist/` with real swipes and taps and no outside network. Simulated players chose the moves; I looked at the screenshots. Existing players were first played in the real 2.9.4 (652cc78), then updated. "Measured" is the repository's ordinary / weak player, 60 fresh tries a level, 2 extra moves, no tools: good to about 12 points either way.

**Answer to the main question:** yes, it still feels like one game. New things come one at a time. It gets crowded in one place: the win sheet.

## 1. Scores (bar: 7.5)
| First ten minutes | Clarity | Feel of a move | Difficulty | Looks | Bosses | Side stages | Rewards | Calm | Come back | **Overall** |
|---|---|---|---|---|---|---|---|---|---|---|
| 8.3 | 7.5 | 7.8 | 7.6 | 8.8 | 8.4 | 7.0 | 7.8 | 7.3 | 7.8 | **7.8** |

It passes. Feel is judged without sound and by watching, not by hand.

## 2. Real bugs (seen)
**No progress was lost or changed.** Half-played boards (50, 52, 150, 320, 322, 1,594), a Payday and two old bonus stages (35, 45) came through the update. Boards, coins and tools were identical where I compared them. No crash, no console error.
1. **The play time limit lands on the wrong person.** Three players on one tablet (768x1024). As the grown-up: Settings, Grown-ups' corner, 15 min, Done. Switch to the child: the limit is Off. Nothing on the page says whose limit it is. ([picture](critic-300a/corner-who.jpg))
2. **Rush Hour ignores Pause right after a swipe.** Level 45, 393x852: swipe, tap Pause within about 0.1 s. Nothing opens and the clock runs on (2 of 2 tries; from 0.15 s on it worked). The click handler drops every button but Close and Mute while pieces move, so other levels should do the same.
3. **568x320: "Reward" is cut off.** Beat boss 130 or 250 with moves to spare: it reads "eward", and the coin number disappears behind the board. ([picture](critic-300a/reward-cut.jpg))
4. **568x320: "Fit it out" is half under the tab bar** when World 1 leads to HQ. Scrolling helps. ([picture](critic-300a/hq-cut.jpg))
5. **320x568: "Jump to a world" opens scrolled down** (level 172), so its title and close button are out of sight.
6. **Boss 250 still contradicts himself:** "after every single move", then "Ink in 2 moves". Known from 2.9.4.

## 3. The three worst things
1. **The Rescue has no danger.** Three minutes, but my players were done in 16 to 18 moves with 2:43, 2:54 and even "3:00 to spare" ([picture](critic-300a/rescue-300.jpg)). They swipe faster than people, but your own table leaves an ordinary player 163 of 180 seconds. *Proposal:* start at 1:30 and give back 1 and 3 seconds instead of 3 and 6. Keep the no-clock way and the head start after a loss. Run `rescue-report.mjs` until the child of six wins 90% and an ordinary player has 20 to 40 seconds left.
2. **The win sheet can still be full.** The first win after the update at 52 showed stars, coins, picture, weekly rank with a quote, the row with gift and "New best!", a medal, "1 more star here" and three buttons ([picture](critic-300a/win-full.jpg)). At 321 and 1,594 two counters also sound alike: "Two more wins bring free Crosscut" right above "9 in a row! 1 more win: Confetti". *Proposal:* under the picture at most two blocks, the row and the week. Medal and missing stars only when one is free. No "more wins bring" line while the row shows a gift.
3. **The grown-ups' corner does not say who it is for** (bug 1). A parent will believe the child has a limit. *Proposal:* with two or more players put their faces at the top, the current one chosen, and "Play time for Ben". One tap sets another player's limit.

## 4. Good, and must not be lost
- The start: age, then straight into level 1. Levels 1-15 with bonus stage and Payday took 9 to 12 minutes, with 0, 4 and 2 losses.
- The order after an update: age question, a level, then card packs on the next visit. Never two introductions in one visit.
- Boss cards and the short "VS" meeting. Bosses 50, 100 and 250 fell first try with 1, 0 and 5 moves left. Measured: 82/78, 82/72, 78/75.
- Sideways is far better: the board now uses the full height.
- Rush Hour is clear, quick and cannot be lost; 20 moves without the clock is just as good.
- Packs are earned, never sold, and the page says so. "Stop for today" is a lovely ending.
- Switching players takes two taps, and a child's level leaves only after a sum.

## 5. Suspected, not proven
- From visit 4 on, each visit of my players at 151, 322 and 1,594 opened with an old medal ("You found this!"). My prepared saves had up to 12 waiting, so real players may see fewer. I would show one only after a level.
- Hard spots: 150 (80/50), 1,594 (62/57), 1,595 (70/55), 1,234 (77/60). The aim of 70% for weak players is not met there. Level 1 was lost once with 19 of 20 (measured 97/92).
- "Surprise me" in the level maker gave a level won in one move. Of 300 I simulated, 15 were typically over in three moves or fewer, mostly mailboxes and bubbles.

## 6. Not tested
- Sound, vibration, a real phone, real people, real days between visits, offline, cloud, sign-in, backups.
- The Pets, gems-for-stars and "Your levels" cards never came up in the visits I played. I did not open the Pets page or adopt one.
- Monday's race prize, a full card set, scraps, drawing a level by hand, opening a friend's link, large text, calm mode, losing a Rescue.
- Not every feature in every size and theme. Some early saves lacked marks that real 2.9.4 players have, so I did not count older news cards against the game.
