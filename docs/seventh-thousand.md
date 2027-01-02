# First Drafts · Cases 6,001–7,000

A hundred chapters, twenty new silhouettes and two rules about doing a thing twice. The volume is closed to players until every case has a move number. Until then levels 6,001–7,000 come from the long file, exactly as before.

To look at it early, set `volumeFourPreview`, `volumeFivePreview`, `volumeSixPreview` and `volumeSevenPreview` to true on `globalThis` before the game loads. Tools and tests import `drafts-preview.mjs`, which does the same.

## The rules

| First case | Rule | In one sentence |
| --- | --- | --- |
| 6,001 | Tracing paper | Make a match, then make the same shape again with your next match, in any color. |
| 6,251 | Pip's own drafts | No new rule. One shape on each page is already drawn, with ears on, and needs making only once. |
| 6,501 | A page behind | Scribble walks over the spaces of your match before this one, and picks up the notes on or beside them. |

Two rules in a thousand levels, where the plan had three. Between them come old goals, new sheets and mixes, always inside the cast for those twenty levels (`docs/arrivals.md`).

**Tracing paper.** A bigger match covers a smaller shape. Any other match replaces the draft or rubs it out. Powers leave it alone. Tools and folds can help and never rub it out. It survives a shuffle and a saved game.

**A page behind.** Paw prints show where he goes before you move. He lifts plain pieces there, and never a power, an obstacle or anything stuck down. Only he and aimed tools pick up notes.

### Tried and left out

These were played on real boards first. *Quiet please* (stay under seven pieces), two sorts of *Sketch* (color an outline) and two orders of three either made no difference to how people play or took far too long.

### Changed after playing

- **Powers leave no trail.** When their blasts counted, a player who ignored the rule needed 10 moves and one who followed it needed 9.
- **Pages of two shapes first.** Three shapes that all need making twice usually take 8 moves, but 21 to 28 for one game in ten. Pages with three shapes are normal from 6,251, where Pip has done one.
- **Long rows and corners belong to Pip.** They are easy to make once and very hard to make twice running. Narrow sheets have none.

### What is not proven

Ignoring either rule costs two to three times the moves, so the rules matter. But a simulated player who wants the goal and does not plan the second half does about as well as one who plans. Whether planning feels rewarding is a question for people.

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

These are preferences. A case that fails on three deals keeps the best of them, so the finished rows still need checking. Each line also has the win rate with a coworker and a streak power (`help`).

Bosses get their health and moves from `tune-bosses.mjs` afterwards.

## Results

Not yet. Eleven of 1,000 cases have move numbers, all of them boards for trying the rules.
