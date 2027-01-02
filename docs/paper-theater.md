# Sticks and string

![The goals of a level on two strings, a new rule on a clip, a win with the coworker on a pencil, and a loss](paper-theater.jpg)

Everything in this game is paper, so its stage language is a paper theater. **What is alive comes up on a stick. What is a sign hangs on a string.** The sticks are pencils, the string is red and white bakers' twine, and it is tied through a punched hole, round a pencil or held by a bulldog clip.

The code is `dist/sticks.mjs` and `dist/sticks.css`. (`theater.mjs` is something else: the pop-up sample book.)

## Where it is

| Place | What happens |
| --- | --- |
| Win sheet | The upper edge of the sheet is the front of the stage. The player's coworker jumps up behind it on a pencil, nods to both sides, shows the cardboard back once and stands. The stars hang on a twine tied to the pencil and swing as they light up |
| Goals of a level, bonus stage, Payday | The card comes down on two strings from under the moves card, swings out within 0.8 seconds and is pulled up as play starts. Below the perforated line is the stub: tough file, what the level starts with, the tip |
| A card with a new rule | One string and a clip. Play stands still from the first moment, only the paper comes down |
| Out of moves | The coworker looks over the edge first, then comes up with a shy face: it happens to all of us |

The coworker beside the words on the sheet is gone when the same one stands on the stage. When Redline, Pip or a boss says the line, their picture stays there, because the words are theirs. A closed boss case and the face-off before a boss are untouched: they belong to the boss show.

## What the coworker says

One line, and always true (`winCall`, `sticks-test.mjs`):

| Line | When |
| --- | --- |
| You found the way! | This level was lost before |
| With 9 moves to spare! | Five or more of the player's own moves are left, or there is nothing better to say |
| First try! | Not lost, not started again, no moves bought |
| Just made it! | No move left |
| Better than last time! / Still got it! | A replay, with or without a new best |

"First try!" needs two wins one after the other. With only one, the level may have been started again, and the save does not say so.

## Promises

- Nothing waits for it. Every button answers as early as before, and it never catches a tap.
- Any tap or key puts every movement at its end.
- Calm mode: no rising, no swinging, a plain fade.
- Only transform, translate, rotate, scale and opacity move. Nothing moves at rest.
- A figure never stands over words or buttons. It stands in the empty space above the sheet and is sized to fit. With too little room (a phone held sideways, 320 high) there is no stage and the sheet is as it was.
- No arms on brass pins: every coworker is one picture, and cut limbs would look bad. The whole figure is the cut-out.

No new save fields. Order, numbers, coins and the count of wins in a row did not change.

## For others

```js
import {stick,onStick,offStick,swing} from './sticks.mjs';
box.innerHTML=stick(art,{kind:'pencil'});      // or 'wood'. Size: --sg, free length of the stick: --sg-foot
onStick(pup,{act:'up',at:200,moving});         // up, cheer or peep. Gives back how long it takes
offStick(pup,{moving});                        // dips out and is removed
swing(card,{at:190,deg:2.4,moving});           // a pendulum round the transform-origin of the card
```

`art` is any figure of the game: `creature()`, `dressedPip()`, `bossArt()`. Its front has a white paper edge, its back is the same outline in cardboard.

## What else could follow

Not built, because the first release should show whether people like it, and because the map was called too busy before.

1. **The world sign on the map** hangs on two strings and swings once when a new world begins. Cheap, and nothing new on the screen.
2. **Event cards**: the week's card on one clip, swinging only on the day it is new.
3. **Gifts** come down on a string, like a parcel on a crane. Instead of the drop they have now, not on top of it.
4. **A hired coworker** is introduced on a stick, after the boss. The best next step: it is a rare moment with room for it.
5. **Story scenes** as a real puppet show: Pip and Redline on sticks. Much work, as every scene has its own poses.

Better not: the board, its pieces, the tools, or anything seen every few seconds.

## Checks

`node sticks-test.mjs`, and in a real browser `node tools/check-sticks.cjs`. `tools/check-dialogs.cjs` covers the sheets at every size.
