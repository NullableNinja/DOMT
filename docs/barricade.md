# The barricade: an idea for one boss, with a trial

Not for 3.0. The trial is not in this version: it is commit 5a2c582, on top of aa4166e. There, open `#test/barricade`. To bring it back: `git cherry-pick 5a2c582`, then `node make-worker.mjs`.

![The trial](boss-show/barricade.jpg)

## The idea

The boss sits behind office furniture: a filing cabinet, a water cooler and a tower of paper. Each stands over three columns and has its own health. Everything you clear flies straight up its own column and hits what stands there. Once a piece is gone, the hits from its columns reach him.

So for once it matters **where** you match, not only what.

- What a power-up or a blocked mark adds goes where most of that wave went.
- What is left of a hit that breaks a piece flies on to him. Nothing is ever wasted.
- You win when he is at zero. The furniture may stay.
- He marks and strikes as always. Half health counts for him alone.

## Does the place really matter?

I played it with computer players on board 100: 60 to 90 games a row, so give or take 5 to 12 points. "Aims" and "does not look" choose alike, except that only the first prefers the weakest piece of furniture. Both are strong players.

| Cabinet, cooler, tower | Boss | Moves | Aims | Does not look | Casual player |
| --- | ---: | ---: | ---: | ---: | ---: |
| 34, 22, 28 | 146 | 18 | 60% | 63% | |
| 34, 22, 28 | 146 | 20 | 80% | 78% | 52% |
| 60, 45, 55 | 110 | 18 | 35% | 17% | 3% |
| 90, 40, 90 | 100 | 18 | 38% | 7% | 3% |
| 50, 20, 50 | 110 | 18 | 72% | 55% | 28% |
| **50, 20, 50** | **110** | **22** | **93%** | **87%** | **67%** |

- **Light furniture is only more health.** It all falls anyway, and looking gains nothing. That was my first try.
- **Heavy furniture with one weak piece makes the place matter.** The weak piece is the door, and everybody can see it: it has the small number.
- With more moves the difference gets smaller. The last row is the trial: kind, and aiming still saves a move.

## How hard is it for a child?

- The rule is seen, not read: things fly up, things break. One sentence is enough: "Hits fly straight up. Break what stands there, then hit him."
- A player who swipes anything that matches wins 11% in the trial, about as often as against the same boss without furniture and with all the health on him (15% with 230 health and 20 moves).
- A casual player (`casual-player.mjs`) wins 67%. That is too hard: the same player wins 72% to 85% against the six big bosses up to 300. Make it easier through the boss's own health and the moves, not with lighter furniture: with 84 of 230 in light pieces the place did not matter, with 120 of 230 and one weak piece it did. Check after each step that aiming still wins clearly more often than not looking.
- The risk is frustration: hits that do him nothing for the first five moves. Each piece needs to show clearly that it was hit, and the first one should fall by move five.
- No child has played it yet. That is the test that counts.

## Where it would fit

Changed after the builder of the 13 big bosses read the first draft. That is judgment too, nobody has measured it.

| Boss | Fits? | Why |
| --- | --- | --- |
| **1,500, The CEO** | **First** | He already stands behind a desk, and after 1,000 no boss has an idea of his own yet, so nothing has to be taken away. He needs a quiet throw: two marks of frost every third move, on a board that does not turn |
| 500, The Shredder | Second at the earliest | His jam in the column of the weak piece would be a real decision: block it and keep your door open. But he has one clear idea and the best rhythm of the thirteen, and would need two sentences. Only once people know the rule |
| 900, The CEO | No | Embers spread. With furniture that is two fires at once |
| 1,000, The Auditor | No | A finale full of its own trouble |
| 50 to 300, 400, 600 | No | Each has an idea of his own that works |
| 700, 800 | No | Their boards turn. "Up" would no longer be where the pieces fly |

**Half health.** It counts for the boss alone, so behind heavy furniture he gets there late. What changes then must still have moves left to matter.

## What it needs

**Engine.** Small. One line where damage is taken from him, and `hitWall` in `dist/barricade.mjs`. All random numbers stay the same, so a board without furniture plays exactly as before. Missing: the hint and the computer players should know about columns, and the tuning needs the health of the furniture as a dial.

**Save.** One new field on a board, `wall`: up to four pieces with kind, columns, health and full health. The check is written and strict, and for now refuses it anywhere but in the trial. Three things for a real level:
- The check must compare the pieces with the plan of the level, not only with limits.
- A version before 3.0 refuses a board with `wall`. From 3.0 on such a board is put on the shelf and comes back later. So any release after 3.0 is fine.
- A fight begun before stays as it was: told by level, shape and tactic of the board itself, as `bigBoss()` does.

**Screen.** This is the real work. The row needs about 60 pixels between the boss and the board.
- 393 x 852 and sideways: it fits with a smaller board.
- **320 x 568: it does not fit yet.** In the trial the row of buttons slides partly under the board. A real one should put the furniture into the card with his health, in place of the line under his name. That line is also the countdown to his next strike, which then needs another place.
- The pictures are simple drawings. They need the paper look of everything else.

**Work.** The rule is done. Left are the screen, the pictures, the tuning of one level, the hint, and a try with real players.
