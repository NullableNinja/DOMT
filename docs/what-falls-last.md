# What falls last

A tester told us that on most boards the obstacles were gone after a third of the moves, and that the rest was
mopping up colors. Our first answer, half of the boards ending on an obstacle, lost a blind comparison: waiting for one
crate nobody can reach is luck, not tension. So obstacles may run late only where the end does not run dry.

## The rules

1. At most 5% of the plays have more than three moves in a row without progress while three pieces or fewer are missing.
2. At most 4% of the plays need more than four moves with one or two pieces missing.
3. About 30% of all moves, and not more, help no goal. Five colors and fewer moves do more for this than six and more.
4. At most one board in ten asks for colors only. The planner saves it for the place where it breaks up a row of
   boards with pieces and obstacles, for never three of those follow each other.
5. "Any 10 will do" stands on three boards in ten at most, never on two in a row, and only where nine obstacles or
   more lie about. Obstacles alone are asked for only on such a board.
   There one kind is the job, and the picture on the card shows it. The other kinds are few and only in the way (`only`
   on the page). That is how levels 21-300 do it, and `may-stay-test.mjs` checks every such board.
6. A child (`kid.mjs`) wins 65 of 100 first tries on every ordinary board, 55 on a tough one and 50 at a boss.
   Moves that are added for this lengthen the end, so measure rules 1 and 2 again afterwards.

`node end-game.mjs 2001 2100` measures the first three. A crate counts when it is gone, not when it is hit. Bosses and
quick puzzles are left out: they have no last pieces. `LEVELS=2013,2045 SEED=7000000` measures single boards with
players the tuner has not seen; `kid.mjs` takes the same two.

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
  boards with desks, drawers, foil or vaults, and for two-match kinds at the rim (`spare` on the page), as far as
  rule 5 allows.
- **Not mostly two-match kinds.** Where more than half of the obstacles are laminate, staples, frost and the like, the
  end is waiting. Such a board ends on its colors.
- **No desks and drawers as a must.** They want three matches from exactly the right side. Boards with desks had dry
  ends in 15 of 100 plays; drawers work the same way but were not among the first hundred. On a board without a choice another kind takes their place. Their own lessons keep them.
- **Five colors, not six.** With six the last match takes too long.

When a board still ends dry after two rounds of tuning, look at where its obstacles lie. On a bridge, or in a shape with
a narrow waist, a few layouts hardly ever see a match. Another `pattern` in `amended` cured three of the four such boards in
2,001–2,100. If that does not help, put the level in `noChoice`, or let it ask for colors
alone in `colorsToo`.

## How the tuner helps

`tune-curve.mjs` takes points off every deal that breaks one of the first three rules, and every second deal of a
six-color board tries five. Obstacles that are gone before 45% of the moves cost a little. There is no reward for
ending on an obstacle.

Quick puzzles lose points when more than one win in eight comes within three turns.

The best of forty deals is partly the luckiest one. The last three favorites therefore meet fresh players, and those
decide. Check the result with players the tuner has not seen.

## Finished so far

| Levels | Boards | Dry ends | Slow ends | Moves that help no goal | "Any N" | Child, ordinary / tough | Without help, ordinary / tough |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 2,001-2,100 | 69 | 1.1% | 1.2% | 22% | 16 | 78% / 66% | 89% / 79% |

300 plays a board by players the tuner never met, without bosses and quick puzzles. Bosses are fitted last, by
`tune-bosses.mjs`.
