# First Drafts · Cases 6,001–7,000

A hundred chapters, twenty new silhouettes and two rules about doing a thing twice. The volume is closed to players until every case has a move number. Until then levels 6,001–7,000 come from the long file, exactly as before.

To look at it early, set `volumeFourPreview`, `volumeFivePreview`, `volumeSixPreview` and `volumeSevenPreview` to true on `globalThis` before the game loads. Tools and tests import `drafts-preview.mjs`, which does the same.

## The rules

| First case | Rule | In one sentence |
| --- | --- | --- |
| 6,001 | Tracing paper | Make a match, then make the same shape again with your next match, in any color. |
| 6,251 | Pip's own drafts | No new rule. One shape on each page is already drawn, with ears on, and needs making only once. |
| 6,501 | A page behind | Scribble follows one match behind. He clears his path and picks up the notes beside it. |

Two rules in a thousand levels, where the plan had three. Between them come old goals, new sheets and mixes, always inside the cast for those twenty levels (`docs/arrivals.md`).

**Tracing paper.** A bigger match covers a smaller shape. Any other match replaces the draft or rubs it out, except that Pip’s shape can be copied in between. A page finished without losing a draft is a clean page, worth two moves. Powers leave a draft alone, and Confetti fits any shape. Tools and folds can help and never rub it out. It survives a shuffle and a saved game.

**A page behind.** Paw prints show where he goes before you move. He lifts plain pieces there, and never a power, an obstacle or anything stuck down. A power on its own keeps his path and adds one print. Confetti leaves a whole path. Only he and aimed tools pick up notes. Two or more in one walk are worth a move, and a note that the player drops in front of him gets a cheer.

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
- Tracing boards after the opening ones have four colors. With five, two squares in a row could take over 40 turns in one game of ten. With four that is about 15. No other case in the first 10,000 has four.

### Boards with an idea of their own

| Tier | Board |
| --- | --- |
| Tracing 14 | A narrow sheet. Columns come easily and rows do not. |
| Tracing 15 | A wall down the middle, and two squares to make. |
| Tracing 16 | A Rocket is waiting. Fire it, and the pieces for Pip’s row of four drop into place. |
| Behind 5 | The notes lie on top of narrow towers, where no row fits beside them. They have to be dropped onto the path. |
| Behind 6 | Two notes with three spaces between them. One match gets both. |
| Behind 7 | Two halves. The next note is always on the other side. |

`RULES=1 node plan-drafts.mjs` lays out the boards with these two rules again and leaves the other 879 alone.

### Does planning pay?

Ignoring either rule costs two to three times the moves. The simulated player used for the move numbers wins about as often whether it plans the second half or not. The critic’s own simulation looked one move further and won 77 of 78 games on four boards, so a person who plans should be well rewarded.

## The story

`dist/draft-story.mjs` has 20 volumes of five chapters. The office becomes a boat and sails to a lighthouse that keeps the first try of everything. Pip's drawer is empty. 6,500 is the turn: Scribble was never stolen, he walked. 7,000 is the ending: every draft has lost the corner where its maker signs, and the corners went up to Head Office. Redline finds his own first draft, with two straight ears, and prefers the second.

His 30 reviews are numbers 181–210, in `dist/draft-redline.mjs`. Pop-ups are drawn in `dist/draft-scenes.mjs`. Scribble stands in every chapter from 650 on that mentions him, and peeps into a few before that.

The 100 bonus cases in `dist/draft-bonus.mjs` last about twelve moves, twice as long as the older ones: the median is 11, and most fall between 8 and 16.

Map pages repeat the art of the same departments. What is wanted is in [drafts-art.md](drafts-art.md).

## How the cases are measured

`plan-drafts.mjs` lays the cases out, `calibrate-drafts.mjs` finds a deal and a move number, and `drafts-report.mjs` writes them down. The simulated player has the two extra moves everybody gets, and no coworker, streak, tool or shuffle. Targets are the ones in [volume four](fourth-thousand.md), and the lowest is 55% for a first try. First boards may have moves to spare.

The tuner also looks at how a case plays, and prefers another deal when one of these fails:

| Check | Limit |
| --- | --- |
| How far into a won game the last obstacle holds out | 62% or later |
| Wins after a good first three moves, less wins after a poor one | 34 points at most |
| What a free starting power costs, averaged over a rocket, a popper and confetti | 10 points at most |

These are preferences. A case that fails on five deals keeps the best of them, so the finished rows still need checking. Each line also has the win rate with a coworker and a streak power (`help`).

Bosses get their health and moves from `tune-bosses.mjs` afterwards.

## Results

Not yet. Nineteen of 1,000 cases have move numbers, all of them boards for trying the rules.
