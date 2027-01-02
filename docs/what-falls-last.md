# What falls last

Players told us that on most boards the obstacles were gone after a third of the moves, and that the rest was
mopping up colors. Our first answer, half of the boards ending on an obstacle, lost a blind comparison: waiting for one
crate nobody can reach is luck, not tension. So obstacles may run late only where the end does not run dry.

## The rules

1. At most 5% of the plays have more than three moves in a row without progress while three pieces or fewer are missing.
2. At most 4% of the plays need more than four moves with one or two pieces missing.
3. About 30% of all moves, and not more, help no goal. Five colors and fewer moves do more for this than six and more.
4. At most one board in ten asks for colors only.
5. Boards that ask for nothing but obstacles come about once in ten levels.

`node end-game.mjs 2001 2100` measures the first three. A crate counts when it is gone, not when it is hit. Bosses and
quick puzzles are left out: they have no last pieces.

## How a board ends on its obstacles

The plan writes `ends: 'obstacles'` or `ends: 'colors'` on the page (`askFor` in `dist/curriculum.mjs`).

- **Fewer pieces.** 20 of one color, or 13 each of two (16 and 9 on gentle boards). Other boards ask for more.
- **More obstacles.** Up to a third of the spaces, not a quarter. When the tuner needs a longer board it adds
  obstacles, never pieces.
- **Kinds that hold out.** Every kind has a weight for how long it really lasts (`holds`). A board needs 14 to end on
  its obstacles, 17 if it is a drawing, and 20 to ask for nothing else. Tape, mailboxes and bubbles go by the handful,
  so they lead only together with something sturdier.
- **The right place.** At the rim and in the corners fewer matches come by. There a weight of 12 is enough, so soft
  kinds go there. Kinds that want two matches right on them (slime, laminate, wax, crease, frost, staples, dockets)
  stay near the middle.
- **A few to spare.** About one obstacle in six may stay. A board with 12 crates asks for 10, and the player picks
  which. This takes away the hunt for the one in the corner. The goal says so: "Any 10 will do." The same goes for
  other boards with desks, drawers, foil or vaults, and for two-match kinds at the rim (`spare` on the page).
- **Five colors, not six.** With six the last match takes too long.

## How the tuner helps

`tune-curve.mjs` takes points off every deal that breaks one of the first three rules, and every second deal of a
six-color board tries five. Obstacles that are gone before 45% of the moves cost a little. There is no reward for
ending on an obstacle.

Quick puzzles lose points when more than one win in eight comes within three turns.
