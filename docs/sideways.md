# Small phones on their side

![Before on the left, now on the right: level 150, level 1,234, the map at 150 and at 945, all at 568 by 320](sideways.jpg)

`dist/sideways.css` holds all of it. Every rule stands in a block for screens that are wide and at most 520 pixels high, and `sideways-test.mjs` checks that, so upright screens cannot change.

**Up to 735 pixels wide**

- The board takes the full height. At 568 by 320 a space is 35 pixels on a board of eight and 31 on one of nine (before: 21 and 18). At 667 by 375 it is 42 and 37.
- Left of it: the top buttons, the level, moves and goals, and the score at the bottom. With three goals the moves take one line. A word on what to do takes the place of the score.
- Right of it: one column with the coworker and the hint, and one with the tools as pictures, 46 pixels wide and at least 44 high. A reader still hears their names, and a long press still explains them.
- The coworker's button is 72 pixels high, ready or not.
- While a fold is chosen, its rule lies over the lower left and the folds use both columns on the right.

**From 736 pixels** the old two columns stay. Only the coworker's button got one fixed height (60, or 46 beside Bring).

**The map up to 620 pixels wide:** the road is half as wide as upright, so its stops and Pip are smaller and the next stop lies on top of its neighbors. The world sign keeps to the side where the world button is not, in two lines.
