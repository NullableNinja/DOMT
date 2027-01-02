# Last look at 3.0 (commit 686b77a0)

Played as before: local copy, real swipes and taps, simulated players, prepared saves; half-played boards were begun in the real 2.9.4. "Measured" is the repository's ordinary / weak player with 2 extra moves, no tools, no skill, and **new random refills for every try**. The game deals fixed refills on a level, so real results can differ.

**No blocking bug.** Twelve half-played boards from levels 24 to 1,777 and the games of four longer players came through the update with every piece, move and coin in place. All twelve boards could then be finished. No crash, no console error.

## 1. The eleven bugs: all gone or nearly
| Bug | Now |
| --- | --- |
| Play time on the wrong person | **Gone.** Faces on top, "Play time for Ben", opens on the youngest. 15 min really went to Ben |
| Rush Hour ignores Pause after a swipe | **Gone.** 5 of 5, from 0 to 150 ms. The clock stood still |
| "Reward" cut off sideways | **Gone** (130, 250) |
| "Fit it out" under the tab bar sideways | **Gone** |
| "Jump to a world" opens scrolled down | **Gone** |
| Boss 250 contradicts himself | **Gone.** Card and board agree |
| Playback sideways cannot be controlled | **Gone.** Every button can be tapped |
| "Fire line ready!" cut off | **Gone** where I saw it (150 at 320x568) |
| "So close!" when it was not | **Gone.** "Good try!" with 95 left |
| Play button on the boss's face | **Gone** |
| Map with large text at 326 | **Nearly.** Pip is clear; the Rush Hour sign still touches the foot of the tile |

## 2. The three worst things
- **Rescue: solved.** With three seconds a move my ordinary player finished with 0:33 left, a child with eight seconds a move with 0:18. Somebody who only looks gets about four minutes. Now it is a rescue.
- **Win sheet: solved.** Never more than two blocks in about 25 wins I read. ([picture](critic-300a/final-win.jpg))
- **Whose play time: solved.**

## 3. New since my look
- **Five more moves:** not offered with 261 health left or 6 of 12 obstacles, offered with 4 pieces left. Right each time.
- **Medals:** every visit from the second on opened on the map (16 of 16). An old medal came only after a level.
- **Notes:** one at a time in the levels I watched (150, 233, 250). **One bug:** at 568x320, boss 150's first words cover the score for about 2.5 seconds. ([picture](critic-300a/final-bubble.jpg))
- **Levels 21-300:** clearly better. 40 levels measured: 80/75 before, **88/84** now. Games stuck on the last pieces: 9% before, **2%** now.

## 4. Scores (bar: 7.5)
| First ten minutes | Clarity | Feel of a move | Difficulty | Looks | Bosses | Side stages | Rewards | Calm | Come back | **Overall** |
|---|---|---|---|---|---|---|---|---|---|---|
| 8.3 | 8.0 | 7.9 | 7.6 | 8.8 | 8.5 | 8.1 | 7.9 | 8.1 | 7.8 | **8.1** |

First look: 7.8. Calm, clarity and side stages rose most. Feel is still judged without sound or a real hand.

## 5. The three worst things left
1. **It gets much harder after level 300.** Fifteen levels from 301 to 1,000 measured 64/62, right after 88/84. This is not new: 2.9.4 had 68/57. Worst: 309 (25/25) and 959 (35/27), both marked Tough, and 348 (43/35), 724 (53/35) and 865 (48/48), which carry no mark. *Two hours:* measure 301-1,000 with the real refills, give every unmarked level under 60 for the weak player one to three more moves, and no Tough one under 45.
2. **Two small bumps for a new child.** Level 14 was lost twice in a row with two or three bubble wraps left, level 15 once. Measured, 14 is not hard (85/85), but 9% of its games hang on the last pieces. *Two hours:* let one obstacle stay, as you did from 21 on, or give one more move.
3. **"Try from here" is a dead end.** The practice sheet leads to the journey or the next level, not back to the film or to the lost level. *Two hours:* a third button, "Back to the film".

## 6. Not tested
Sound, a real phone, real people, real days, cloud and sign-in, losing a Rescue without the clock, the third try of a Rescue, calm mode on its own. Pets, cards, own levels, Monday and offline were checked on 5ad4a492 and not again here.
