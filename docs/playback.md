# Watch it again

Every game is written down while it is played, and can be played back with Pip's tips.

| File | Does |
| --- | --- |
| `dist/replay.mjs` | One action on a board (`act`), the text of a game, playing it again. Knows no page and no save |
| `dist/recorder.mjs` | Writes games down and keeps the list |
| `dist/coach.mjs` | The chance line, the tips and the counts |
| `dist/watch.mjs`, `watch.css` | The player, “How it went”, the page “Your last games”. Fetched when first opened |
| `dist/watch-door.mjs` | The only part `app.mjs` talks to |

## Why a list of moves is enough

Every random number of a board comes from `s.rng`, and `rng` is part of the board. The same board and the same actions give the same game. `playback-test.mjs` plays random games on levels of every volume, bosses, bonus stages, Paydays and files, and compares the last boards.

`app.mjs` does a few more things to a board around a move: it charges the coworker, Pip throws in power-ups on the first bonus stage, spare moves become points. `act()` does the same in the same order. **Whoever changes what `attempt()` does to `next` changes `act()` too.** The recorder writes the print of the real last board, so a mistake shows at once: the game says it cannot be shown.

Left out on purpose: coins, clues and gold on the pieces, prizes and notes. They depend on the save and never change how a board plays. `core()` in `replay.mjs` has the list.

## The text, format g1

Seven parts with `!` between them. Only letters, digits and `. - _ ~ !`, so it fits in a link. About 85 characters as a rule, 2,400 at most.

    g1!2.9.3!L62.0.1!m20~c3~b0!wjq3bm!B7B8DQArB9CwAh…!shsh3n
    |  |     |       |         |      |              print of the last board
    |  |     |       |         |      actions
    |  |     |       |         print of the first board
    |  |     |       what was different from the board as it is dealt
    |  |     board
    |  game version, only to read
    format

**Board.** `L62.0.1` level, variant, coworker on duty. `D62.0` a level without a coworker, as in a friend's link. `B12` bonus stage. `P12` Payday.

**Differences**, with `~` between them: `m` moves, `i` starting moves if they are not the same, `c` charge, `b` extra charge per move, `d` day of Today's File, `s` Super Confetti, `t30x4` power number 4 on space 30. Anything else is `j` and base64url of a list of `[name, value]`.

**Actions**, two characters each, base 64 with `A-Z a-z 0-9 - _`. The number is `kind × 81 + space`.

| Kind | Action |
| ---: | --- |
| 0 | Tap |
| 1 2 3 4 | Swipe right, down, left, up |
| 5 6 7 | Scissors, Crosscut, Confetti |
| 8 | The coworker's skill |
| 9 to 13 | Book, copy, tear, accordion, fusion. Two more characters follow: the other space |
| 20 | Space 0 shuffle, 1 five moves bought in time, 2 five moves after the last one, 3 the same with Super Confetti, 4 the same for free |

New kinds go at the end. Old numbers never change their meaning.

**Print.** 32 bits over the sorted board without the keepsakes, in base 36. If the first print is different, the level has changed since. If the last one is different, the rules have. The version in the head decides nothing. `recorder-test.mjs` holds games from 2.9.3: those on levels that were built anew since are declined, the others play. Both times `replay()` says `changed`, and the player reads that the game can't be shown any more.

**Boards of friends.** A level from a level designer needs one new letter and a line in `dealt()`, with the level's own code behind it. Everything else stays. The text holds no name and nothing about the player. From somebody else it is untrusted: `replay()` only reads, limits the length and gives back `ok: false` for anything odd.

## From which level

Every game is written down from level 1. The ways in open at level 142, without a card: `watch` in `dist/schedule.mjs`. The name is never written into a save: 2.9.4 refuses a whole save that holds a feature it does not know.

On a loss sheet it is the line “Watch again”. On a win sheet it is a play button on the picture, and after a boss one at the edge of his rosette.

## Where games are kept

`localStorage`, key `unfolded-games-v1`: `{games, drafts}`. Where several people share a device, each has a list of their own: `slot()` in `people.mjs` names it. A draft is a game that is not over. At most 20 recent and 20 kept games, about 10 KB. Not in the save, the save file or the cloud. If there is no room, the recent games go first, then writing stops. Starting over clears it. A game that did not start on this device, or was changed by another tab, is not written down.

Not written down: lessons, practice, the test room, the mini stages, levels that players made, and every bonus stage that is not a quiet one (`stage-kinds.mjs`). In Rush Hour and Rescue a clock or rising paper changes the board between two moves, and a list of moves can't tell that. They have no link to watch and are not in the list.

## What Pip says, and when

- **The chance** at a board is the share of 16 games won when a careful player (`play-policy.mjs`) plays on from there with other pieces falling in. The line is smoothed.
- **A tip** needs more. The moves with the biggest drop after them are looked at, and up to four others are tried. The best one and the played one are then played again up to 120 times each, with pieces nobody has looked at. It stops sooner only when the answer is plain, at more than three times the noise. Pip speaks only when the other move wins at least 13 in 100 more often and the difference is twice the noise. At most three tips. Moves whose reason can be seen come first: a power-up, something the level asks for, a blocked mark, a power-up saved. For them 10 in 100 are enough. One without a visible reason is told only when the whole game has no other, and only one.
- Both moves start from the board before the refill, and the refill is drawn anew. So bad luck is never called a mistake.
- The sentence names only what the move does before anything new falls in, and only what it does better than the one that was played. The second line gives the numbers as they are.
- Some moves are good for what comes after. Then Pip says “Watch what happens with this swap!”, plays it once on the board, with the pieces that really would have fallen, and goes back. “See? It hit the boss for 31.” He only says this when it did more than the move that was played. The red button on his note shows any tip again.
- “Moves that helped most” and the power-ups are counted, not guessed. Nothing that is zero is shown, and there is always at least one move that helped. The line ends at the move after which it stayed under 5 in 100, the card says so, and the helpful moves are taken from before it. While Pip is still counting, the card says that too.
- Paydays and the first bonus stage can't be lost. They have no line and no tips.

Pip begins 0.7 seconds after the loss sheet has come up and stops when it goes. In the player he works in slices of 6 ms while pieces move and 24 ms while the board rests: a rough line first, then the tips, then the rest of the line. All of it takes 1 to 6 seconds on a fast machine. The player itself opens in about half a second. With the processor slowed down six times and three seconds spent on the loss sheet, the first tip of one game came 2 seconds after opening. A game in which nothing early has a visible reason is the slow kind: 35 to 47 seconds. Opened from the list, without the head start, it was 17 seconds at four times slower and 28 at six. Leaving the player stops the work. A tip that comes when its move has gone by lights up the button.

## Try from here

A practice board from that very moment, in the place of practice boards. It pays nothing and counts nowhere. The board knows its film: `fromGame` holds the number of the recording, the move, and whether the film was opened from a result or the list. “Back to the film” stands on its pause sheet, on its loss sheet, and is the big button after a win. It goes back to the same move, and from there the back arrow leads to where the film was opened. The moment comes out of the recording every time, so both ways still work after the page was closed. If the recording is gone from the list, there is no such button. Not for Today's File, Paydays and bonus stages.
