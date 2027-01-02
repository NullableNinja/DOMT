# Critic's report on 2.9.4 (commit 652cc78)

Played on a local copy of `dist/` with real swipes and taps. A simple, fallible player picked most moves, and I looked at the screenshots. "Measured" means the repository's two test players (ordinary and weak), 100 tries a level with fresh refills, 2 extra moves and no tools.

## 1. Scores (bar: 7.5)
| First ten minutes | Clarity | Feel of a move | Difficulty | Looks | Bosses | Reasons to come back | **Overall** |
|---|---|---|---|---|---|---|---|
| 8.0 | 7.2 | 7.8 | 7.3 | 8.6 | 7.9 | 7.4 | **7.6** |

It passes, narrowly, and only held upright. Sideways at 568x320 I would give it 5. Feel is judged without sound.

## 2. Real bugs (seen)
1. **568x320: Confetti falls off the screen.** Open level 48 or 150 and play until the coworker's skill is ready. The skill button grows taller and pushes the tools down. Confetti then sits at 299-359 px on a 320 px screen: its name is gone, only the top third shows. It still works if you hit that strip. ([picture](critic-294/critic-294-sideways.jpg))
2. **568x320: the world sign is covered.** Open the map at level 150 or 160. The level-jump button hides the start of "Records" on the sign. ([picture](critic-294/critic-294-map.jpg))
3. **The "what is left" picture shows a green tick.** Lose level 1,777 with one punch missing (seen at 320x568). "1 Punch ticket left" stands beside a ticked piece, so the missing one looks done. ([picture](critic-294/critic-294-tick.jpg))
4. **Boss 250's words disagree (393x852).** His card says ink lands "after every single move"; the board then opens with "Ink in 2 moves".

No crash, stuck board, console error or lost move in any run. Reloading in the middle of a level kept the exact turn.

## 3. The three worst things
1. **Sideways on a small phone is barely playable.** At level 150 the spaces are about 20 px wide, in a board 190 px high on a 320 px screen. That is half a fingertip. *Proposal:* let the board use the full height (about 300 px gives 32 px spaces), put the five tools in one narrow column of icons, and never let the ready skill change its height. If that will not fit, ask the player to turn the phone.
2. **Too much talk around the board once everything is open (about level 150 on).** One ordinary win at 1,234 showed stars, coins, picture, desk bells, medals, the streak and its rule, plus three buttons. In play, small notes cover the score, and at 320x568 the Golden Paper tip covers the boss's warning. *Proposal:* after a win show stars, coins, picture and at most one other thing, the one closest to paying out; the rest goes behind one "More" line. In play, one note at a time, never over the goals, score or boss.
3. **Later levels are harder on weak players than "fairly easy".** Measured first-try wins, ordinary / weak: 1,234: 67% / 58%. 1,777: 91% / 59%. Boss 600: 79% / 64%. Boss 1,500: 75% / 62%. At 1,777 you get 9 moves, and I lost in 12 seconds. Level 8 is also a small early bump (81% / 77%, its neighbors 95% or more). *Proposal:* aim for 70% or better for the weak player on levels not marked Tough. Try 2 more moves at 1,234 and 1,777 and 1 more at level 8, then measure again.

## 4. Good, and must not be lost
- The opening: a swipe is shown at once, one new idea at a time, no wall of text. Levels 1-10 with the bonus stage took my player five minutes. It did lose level 1 once, 19 of 20 Flames, then won; measured, level 1 is won first try 96% / 94%.
- The paper look, above all the boss portraits and their dizzy faces, and the picture that fills with color after each win.
- Bosses mark where they will strike, and "Blocked!" answers straight away. All six I fought to win (10, 150, 250, 320, 400, 600) fell first try with 0-4 moves left: close, but fair. Random swaps lost to boss 250 with half his health left, so thinking matters.
- Losing is kind: a free retry is the big button, and it says exactly what was missing.
- The skill shows its row and column before you confirm. The Book Fold's arcs are very clear.
- The jokes. Short, and really funny.
- Pets: clear prices, a free way to earn each one, lovely art.

## 5. Suspected, not proven
- Crosscut fires on one tap, but Fire line, with the same effect, needs two. Some players may think the skill did not work; "Tap again" is small.
- Level 10 says Emberfold is hired, "First day: level 22". Twelve levels is a long wait for a child.

## 6. Not tested
- Sound, vibration, a real phone, real children, several days in a row, offline play and moving a save.
- I played bosses in one theme and size each. New-player levels 1-10 were at 393x852 dark; 11-12 came from a prepared save at 320x568 light.
- Prepared saves open some features early, so levels 11-50 looked busier to me than they are. I did not count that against the game.
- Adopting a pet, buying in the shop, Renovate, Trips, and finishing Today's File: I only opened the pages or cards I could reach.
- The known trouble near the end of levels 21-300 was not worse than described in the five I finished (46-49 and 150). The known fault at 48 sideways I did not study further.
