# First Drafts · Cases 6,001–7,000

A hundred chapters, twenty new silhouettes and two rules about doing a thing twice. Every case has a move number, so the volume is open. While one is missing, levels 6,001–7,000 come from the long file, exactly as before.

To work on a closed volume, import `drafts-preview.mjs` before anything from `dist/`. A browser reads the sheets that `make-worker.mjs` wrote, so to play it build a copy with `node --import ./drafts-preview.mjs make-worker.mjs`. Never do that in a folder that gets published.

## The rules

| First case | Rule | In one sentence |
| --- | --- | --- |
| 6,001 | Tracing paper | Make a match, then make the same shape again with your next match, in any color. |
| 6,251 | Pip's own drafts | No new rule. One shape on each page is already drawn, with ears on, and needs making only once. |
| 6,501 | A page behind | Scribble follows one match behind. He clears his path and picks up the notes beside it. |

Two rules in a thousand levels, where the plan had three. Between them come old goals, new sheets and mixes, always inside the cast for those twenty levels (`docs/arrivals.md`).

**Tracing paper.** A bigger match covers a smaller shape. Any other match replaces the draft or rubs it out, except that Pip’s shape can be copied in between. A page finished without losing a draft is a clean page, worth two moves. The page says so from the start, and the line is struck through the moment a draft is lost. Powers leave a draft alone, and Confetti fits any shape. A tool or a coworker’s skill finishes the draft. A fold never rubs it out. It survives a shuffle and a saved game.

**A page behind.** Paw prints show where he goes before you move. He lifts plain pieces there, and never a power, an obstacle or anything stuck down. A power on its own keeps his path and adds one print. Confetti leaves a whole path. Only he and aimed tools pick up notes, and he carries them up to the counter himself. Three in one walk are worth a move. Two get a cheer, and so does a note that the player drops in front of him.

### Tried and left out

These were played on real boards first. *Quiet please* (stay under seven pieces), two sorts of *Sketch* (color an outline) and two orders of three either made no difference to how people play or took far too long.

### Changed after playing

- **A blast is not a path.** When their blasts counted, a player who ignored the rule needed 10 moves and one who followed it needed 9.
- **Pages of two shapes first.** Three shapes that all need making twice usually take 8 moves, but 21 to 28 for one game in ten. Pages with three shapes are normal from 6,251, where Pip has done one.
- **Long rows and corners belong to Pip.** They are easy to make once and very hard to make twice running. Narrow sheets have none, and a corner is only asked for when the board nearly has one.

### Why a free power could hurt

A level has one deal, the same for everybody, and anything that changes the opening board gives a different one. Over sixteen deals a free Rocket or Popper moved the win rate by about one point, while on a single deal it moved by up to twelve either way, also on boards without a rule. That part is luck of the deal, and the calibrator settles it by choosing the deal. A deal chosen only because it goes well without a power looks worse with one, so both are played before it is chosen.

Two parts were ours:

- On Scribble’s boards a fired power replaced his path with one print, so his next walk was wasted. At 6,671 that cost six points. He keeps the path now.
- Confetti cost a move and gave nothing back under either rule, three to six points. It fits any shape on a page now, and leaves Scribble a whole path.

### Changed after a critic played it

A person who had read nothing understood both rules on the first move. These things changed:

- A row next to a column traces itself, so after the first ten boards those pages are gone. Twin squares took their place.
- “+1” looked like a third shape. It says “Page 1 of 2” now, and a full page is put away in plain sight.
- A shape is stamped where it was made and flies to the page. Notes fly to Scribble.
- Traced shapes are blue ink. Green belongs to restored paper.
- Pip gets a card at 6,251. A page that has his row of four never asks for a row of three as well.
- The goal line stays on one line, so the board never jumps.
- Nothing else is explained on the boards that open a rule.

### Changed after the second look

The critic kept both rules. What was asked for, and what it became:

- **Nobody fishes for a shape.** New pieces bring what the page needs when it is nowhere to be seen. A copy to go with a fresh draft comes only every other time, because finding a pair first is the game. After a lost draft it always comes, and so does a copy that lay ready and went down in a chain reaction. Even a player who takes any match at random has nothing to trace on 8% of moves, and five moves in a row was the longest in the test.
- **Five colors, like everywhere else.** These boards had four, to make squares turn up in time. That was the reason for the chains of 14 seconds. Nothing has to be fished for any more, so they have five, and no move in 660 games took 10 seconds. The slowest game in ten takes about a quarter more moves than the usual one. It used to be up to 70% more.
- **One note at a time is the slow way.** Two at once no longer pay a move. Boards have three notes out from the second one on.
- **Something is at stake.** The boards with our own two rules aim for 80% first tries, every other chapter starts with an easy one at 88%, and the last quarter has five at 67%.

### Boards with an idea of their own

| Tier | Board |
| --- | --- |
| Tracing 5 and 14 | A narrow sheet. Columns come easily and rows do not. |
| Tracing 6 and 15 | A wall down the middle, so a shape has to fit in one of two rooms. |
| Tracing 7 | Three shapes to draft on every page. |
| Tracing 8 and 18 | A Confetti Bomb is waiting. It fits any shape, once. |
| Tracing 16 | A Rocket is waiting. Fire it, and the pieces for Pip’s row of four drop into place. |
| Tracing 17 | Pip drew every page. Three shapes, once each, in any order. |
| Behind 5 | The notes lie on top of narrow towers, where no row fits beside them. They have to be dropped onto the path. |
| Behind 6 | Two notes with three spaces between them. One match gets both. |
| Behind 7 | Two halves. The next note is always on the other side. |
| Behind 8 | Three notes on top of each other. One column beside them gets all three. |
| Behind 9 | Four notes at once. |

No idea comes back within five levels, and neither does any other job. The test checks both.

### One in fifty to tell a friend about

`tales` in `plan-drafts.mjs` keeps an idea and the sheet it belongs to together. The names are ours, players never see them.

| Case | Name | What is special |
| --- | --- | --- |
| 6,041 | The Wild Card | A Confetti Bomb on a punch card that can be any shape. |
| 6,081 | The Skyscraper | Two tall towers. Everything goes up and down. |
| 6,121 | The Magic Bean | A bean sprout with confetti in it. |
| 6,181 | Left Ear, Right Ear | Headphones. A shape fits in one ear or the other. |
| 6,211 | Order, Order, Order | A gavel, and three drafts on every page. |
| 6,281 | Ready for Takeoff | A wing with a Rocket that sets up Pip’s row of four. |
| 6,311 | Pip’s Exhibition | Every page is his. |
| 6,371 | Last Ferry to the Moon | A Rocket on a ferry ticket. |
| 6,421 | What Is Under the Cup | A Confetti Bomb, of course. |
| 6,481 | Pip’s Sock Drawer | His drawings again, kept in a sock. |
| 6,511 | Notes on Toast | The notes lie on top of the toast rack. |
| 6,571 | The Paper Round | Four notes at a garden gate. |
| 6,621 | Three on a Peg | Notes hang in threes on the drying rack. |
| 6,661 | High Five | A paw, with the notes on its toes. |
| 6,731 | Both Sleeves | A coat with notes up both sleeves. |
| 6,771 | High Voltage | Notes on the pins of a plug. |
| 6,821 | Stereo | Headphones again, with Pip on one side. |
| 6,871 | Stop Press | A front page with its notes in one column. |
| 6,921 | Any Letter You Like | A blank of wooden type is a wild card too. |
| 6,971 | Ping-Pong | A double page. The next note is always across the fold. |

`RULES=1 node plan-drafts.mjs` lays out the boards with these two rules again and leaves the other 879 alone.

### Does planning pay?

Ignoring either rule costs two to three times the moves. The simulated player used for the move numbers wins about as often whether it plans the second half or not. The critic’s own simulation looked one move further and won 77 of 78 games on four boards, so a person who plans should be well rewarded.

## The story

`dist/draft-story.mjs` has 20 volumes of five chapters. The office becomes a boat and sails to a lighthouse that keeps the first try of everything. Pip's drawer is empty. 6,500 is the turn: Scribble was never stolen, he walked. 7,000 is the ending: every draft has lost the corner where its maker signs, and the corners went up to Head Office. Redline finds his own first draft, with two straight ears, and prefers the second.

His 30 reviews are numbers 181–210, in `dist/draft-redline.mjs`. Pop-ups are drawn in `dist/draft-scenes.mjs`. Scribble stands in every chapter from 650 on that mentions him, and peeps into a few before that.

The 100 bonus cases in `dist/draft-bonus.mjs` last about twelve moves, twice as long as the older ones: the median is 11, and most fall between 8 and 16.

Map pages repeat the art of the same departments. What is wanted is in [drafts-art.md](drafts-art.md).

## How the cases are measured

`plan-drafts.mjs` lays the cases out, `calibrate-drafts.mjs` finds a deal and a move number, and `drafts-report.mjs` writes them down. The simulated player has the two extra moves everybody gets, and no coworker, streak, tool or shuffle.

The game is casual and children play it, so the aim is fairly easy, but not super easy:

| Kind | First tries without any help |
| --- | ---: |
| First boards | 97% |
| Openers and practice | 93% |
| Breathers | 92% |
| Regular | 87% |
| Peak | 77% |
| Hard file | 72% |
| Any case | 68% at least |

Moves may be left over, up to about 40%. The game's own hint needs a move less than there are, and at least six turns on a plain board.

### A good ending

Boards where the obstacles always finish last felt worse to somebody who played old and new ones blind: the player waits for one thing that cannot be reached. So what counts is the ending, in all games, won or lost:

| Measure | Limit |
| --- | ---: |
| More than three moves in a row that bring nothing, while three or fewer pieces are missing | 5% of games |
| More than four moves on the last one or two pieces | 4% of games |
| Moves that bring no goal closer | about 30% |
| What one free power costs | 12 points |
| A coworker and a power together | never less than no help |

`MEND=6` cures a board in this order, and the first thing that helps wins:

1. About one obstacle in six may stay (`spare`, an `s` after the number in `dist/draft-budgets.mjs`). Twelve on the board, and any ten will do. Only one kind is the job then (`only`, an `!` behind the kind). The rest is in the way and counts for nothing, because the card has one picture.
2. Five colors instead of six.
3. More pieces to collect, so that there is work left beside the last obstacle.
4. More obstacles, or a second kind that goes quickly.
5. Another deal.

Deliveries need the whole fall of the board, so boards with them ask for more pieces and fewer obstacles. Pods went from the boards where their last trip down was a wait.

Six older rules did not care about a coworker's skill: roller, points, pulp, headline, timetable and plate. All 33 boards with them ask for a few obstacles too, so a skill always has something to do.

The measures above are for the 696 plain cases. A rule's own goal is counted in drafts or notes, and each of those takes several moves, so the 204 quick puzzles are left out. A parcel that came lower counts as progress, as in `goal-pace.mjs`.

### Modes of the tuner

| Setting | What it does |
| --- | --- |
| `MOVES=n` | Keeps the deal and chooses the moves again, with new players |
| `MEND=n` | Cures a dull ending, with up to n other deals |
| `ONE=n` | Makes one kind of obstacle the job and chooses the moves again, with players from n on |
| `FIX=1` | Puts a few obstacles beside an older rule |
| `ENDS=n` | Plays the boards as they ship and measures the endings |
| `PROOF=n` | Wins without help, with a coworker and a power, and with each power alone |

A first look picks deals that were lucky for its own players. New players win three or four points less, so the last number always comes from players who had no say in it.

## Results

Work in progress. All 1,000 cases have move numbers, in `docs/seventh-thousand.csv`. The cost of powers, the starting rocket spots and the bosses are still to be checked on the final boards.
