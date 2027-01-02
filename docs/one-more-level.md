# What makes a player say "one more level"?

Checked on 1 January 2027 against version 2.7. One sitting only; tomorrow is in [come-back.md](come-back.md).

## The short answer

**Make the last piece land, make good moves sound better as they grow, and show the next good thing before asking for another tap.**

Levels are short, retries are free and the picture coloring in is lovely. The joins are weak:

1. **The winning moment has no moment.** The last goal is met and the game goes straight to "Spare moves!"
2. **The loudest cheers go to the computer.** At level 60, "Un-fold-gettable! +7,950" was for the automatic spare-move show. The player's own best move got "Fantastic!"
3. **"Level 5" is a button, not a reason.** Six of the first eight wins said "One more piece of the office restored."

Nothing below adds a rule, menu, currency or introduction. Eight board rules and folds already arrive by level 39.

## What I saw

A scripted player using the game's own hint moves played the local build at 393 × 852: levels 1–15, 60–63, 150 and 300, with seeded saves from 14 on. It ran out of time before 64 and 65. It lost level 63 by one parcel, then won the retry; I staged three more losses. I read the sound code rather than hearing it, and no person was watched. The machine was busy, so its seconds are longer than a phone's.

| Moment | Now |
| --- | --- |
| Swap | 145 ms slide, snap, buzz. Leave it alone |
| Chain | Points pop with ×2, ×3. Default sounds rise by uneven steps, so they do not make a tune. The other two packs climb a scale |
| Last goal | No chime or message. The code skips both on a win |
| Spare moves | Generous, but 6–20 seconds here, after levels of 4–17 turns. Over half the final score in 14 of 20 wins |
| Bosses | 16–20 messages in 11–14 turns at 60, 150 and 300 |
| After a win | Mostly one tap early on. Later a "You found this!" medal card often adds another. Clear picture, vague reason |
| After a loss | One useful tip and "Try again, free", one tap to an ordinary board. But it never says the board is the same (I checked: same pieces, same refills). Missing by one reads "1 Parcels left". "Keep your ball lit… it drops to 0" sits right above a coin price |

## What others do, and the research

| Source | Finding | For us |
| --- | --- | --- |
| **Peggle** | Its slow-motion, Ode to Joy finish [began as a joke and grew](https://www.gamezebo.com/news/peggle-how-a-spark-started-a-fever/) | Celebrate the winning action |
| **Balatro** | Points [step up with rising sounds](https://gmtk.substack.com/p/balatros-cursed-design-problem). You set up the machine and watch it go | Suspense from your own plan |
| **Tetris Effect** | [Sounds are cut to match each action](https://wccftech.com/interview-tetsuya-mizuguchi-synesthesia-tetris-effect-rez-lumines/) | Musical chains |
| **Royal Match** | Spare moves [become exploding boosters](https://www.levelwinner.com/?p=42515) (player guide) | Ours needs pace |
| **Candy Crush** | King: [harder levels should be shorter](https://mobilegamer.biz/how-king-defines-a-good-candy-crush-saga-level-and-why-it-constantly-prunes-the-bad-ones/) | Ours run longer |
| **Gardenscapes** | Stars [restore the garden](https://playrix.helpshift.com/hc/en/5-gardenscapes/faq/15584-how-do-i-personalize-an-area-in-the-garden/) | Our picture does this |
| **Feedback**, 1,699 people | Curiosity alone predicted play time. Feedback tied to success helped; [making it bigger hurt](https://spiral.imperial.ac.uk/entities/publication/253c32f5-d124-4a23-88b5-9aaaf114608d) | Earned praise, not more confetti |
| **Flow**, 60 Candy Crush players | [Too-easy games gave the least flow and urge to go on](https://pmc.ncbi.nlm.nih.gov/articles/PMC8943660) | Keep the challenge |
| **Near misses**, 60 players | [Most frustrating, strongest urge to continue](https://link.springer.com/article/10.1007/s10899-016-9633-7), perhaps longer than intended | Report honestly, never arrange |
| **Goal gradient** | People [speed up near a reward](https://business.columbia.edu/faculty/research/goal-gradient-hypothesis-resurrected-purchase-acceleration-illusionary-goal) | Show true, near goals |
| **Uncertain rewards** | They [can motivate more than certain ones](https://ideas.repec.org/a/oup/jconrs/doi10.1086-679418.html) | Let falling pieces surprise, not prize boxes |

No study shows how much *our* game would gain. The ranking is my judgment.

## Ten changes, ranked

Work is for a person: S is days, M one or two weeks, L longer.

| # | What the player sees | Why | Place | Work | Counter |
| --- | --- | --- | --- | --- | --- |
| 1 | **The last stamp.** The final goal gets a red stamp, a thump and half a beat of stillness | Peggle; earned feedback | `attempt`, goal card | S | Onward, `sit3` |
| 2 | **What's next.** One true line: "Next win: free Scissors" | Goal gradient, curiosity | `showResult` | S | Onward, `sit3` |
| 3 | **Chains in tune, praise you earned** | Tetris Effect, feedback study | `audio.mjs`, `playSpare` | S | `sit3`, `sit6` |
| 4 | **Spare moves in four seconds.** Same points; tap still skips | Next choice comes sooner | `playSpare` | S | Onward |
| 5 | **"Same board. You know it now."** Plus your best try | You learn the board; honest near miss | `lossSheet`, `loss-tip.mjs` | S | Retry, tries per win |
| 6 | **One voice at a time.** One boss message a turn | Clearer feedback | `showTerrainEvents`, `toasts.mjs` | M | Boss Onward, Retry |
| 7 | **Shorter hard levels.** Same win rate, smaller goals. Hard ones model at 84 seconds, gentle ones at 59 | King; flow | Tuning, 20 a round | L | Stopped here, Retry |
| 8 | **Ready pairs lean in.** Two powers side by side tilt together while idle | You spot your own big move | `renderBoard`, `coach` | S | Win rate level, `sit3` |
| 9 | **The sheet folds into the next board,** under half a second | Momentum without autoplay | `next`, `openBoard` | M | Onward |
| 10 | **A good place to stop.** World complete offers an equal-sized "That's enough for now" | Trust | `worldScreen` | S | `day1` holds |

Ship the new counters, then 1–3 together. Wait two full weeks before 4–5.

### The counters

- **Onward** (collected now): first-time players of level N+1 ÷ wins on level N. It does not prove the same sitting.
- **Retry** (collected now): (starts − first-time players) ÷ losses. Restarts inflate it slightly.
- **New: `sit1`, `sit3`, `sit6`, `sit12`.** Someone reached that many new wins without a 30-minute gap. One tick each a day. **`sit3` ÷ `sit1` is our "one more level" number.** Needs four names in the counter list and tally code.
- **Guardrail:** if `sit12` rises while `day1` falls, roll back.

## Tommy's timed boost

**Good idea, and "Hot cocoa", being built in `claude/rush`, has the right bones.** I read its unfinished code but have not played it. Pip makes a cup; for 12 minutes, levels start with a Popper.

**How long?** I found no published test of lengths. Our timing model, counting board time and retries, gives:

| Levels | Per win | Wins in 8 min | 12 min | 15 min |
| --- | ---: | ---: | ---: | ---: |
| 41–100 | 83 s | 5–6 | 8–9 | 11 |
| 101–300 | 89 s | 5 | 8 | 10 |
| 301–1,000 | 96 s | 5 | 7–8 | 9 |

Keep **12**: nearly a whole world. Going past 15 invites overlong sittings.

**When?** After a high point, kept until the player wants it. The build gives one for the first boss beaten each day from level 50, clear of the crowded early levels. Good.

**Avoid**

- **A clock that runs while you are away.** Gardenscapes [starts counting when you claim](https://playrix.helpshift.com/hc/en/5-gardenscapes/faq/15711-why-do-my-unlimited-lives-and-boosters-start-right-after-i-claim-them). Ours counts only play. Keep that.
- **Ticking seconds.** Show a cooling cup and whole minutes.
- **Cutting a level off.** It keeps its Popper to the end.
- **Another cup as one ends.** Say "Eight levels on one cup. Nice." and offer nothing.
- **Selling it, expiring it, or offering it after a loss.**
- **Too much help.** Simulate it with the streak Rocket.

**Measure** cups started, and `sit6` ÷ `sit3` across releases.

## Rejected

| Common trick | Why not |
| --- | --- |
| Arranged near misses, secret difficulty changes | Dishonest |
| Countdown on "+5 moves" | Pressure at the most frustrated moment |
| "Pay or lose your streak" | **We are close to this.** Move that line away from the price, and never link it to real money |
| Lives and waiting | Punishes wanting one more |
| Random prize boxes | Gambling-like, and children may play |
| Autoplaying the next level | Removes the choice to stop |
| Fake progress, invented live rivals | True progress is enough |

The UK children's code [names reward loops and autoplay as engagement-stretching](https://ico.org.uk/media2/migrated/2620222/children-s-code-standard-5-detrimental-use-of-data.pdf) (read as a search summary; not legal advice).

---

# Ready-to-build specs

Shared rules: no save fields, no changed boards or scores, no new dialogs. Put logic in the named module and keep `app.mjs` edits to a few lines. Check at 320×568, 393×852, 412×915 and 852×393, dark and light, with motion reduced and sound off. Update the offline file list and run `node make-worker.mjs`.

## Spec 1 · The last stamp

**Player story.** Six flames to go. The chain takes the last one. *Thump.* A red DONE stamp hits the goal card, everything holds for half a beat, then the rest of the paper falls.

**Rules**
- Each goal gets a small stamp in the same frame that it reaches zero. This replaces the late "✓ Flame complete" message; keep the spoken announcement.
- The goal that wins the level gets the big version: the stamp drops from 1.6× to 1× and tilts −6° over 180 ms. Play `stamp`, then `goal` 120 ms later. Buzz `[20,30,45]`. Hold the board 450 ms in total.
- Won with no moves left: "Just in time!" One left: "One to spare!" These replace "Spare moves!" only when they are true.
- Everyday goal levels only. Bosses keep their defeat scene. Skip Payday, races, weekly boards, Practice tests and idea boards (`concept`).
- Some obstacles can grow back. Stamp a goal only if it stays complete in every later frame of that move.

**Build**
- New `dist/last-stamp.mjs` and `last-stamp.css`. Pure function `stampsFor(before, frames, next)` returns `[{frame, goal, last}]`, using `describeGoals` and `remaining`. `last` needs `next.status==='won'`. Ties share one big stamp.
- `attempt`: work out the list before the frame loop. In the `clear` branch, after `renderHUD` and `renderBoard`, call `await landStamp(...)`. Check other frame kinds too, since a parcel can land in a fall.
- `renderHUD` rebuilds the card, so add the finished class there or the stamp disappears on the next frame.
- `announceGoals`: drop only the visual message and its second chime.
- Reduced motion: show the stamp at once, no hold. Reuse the existing red and paper tokens. Never cover the move count.

**Tests.** One goal; two goals in different frames; two in one frame; a goal that regrows; a win on the last move; a boss; an idea board. The result, score, coins and saved state must match before and after.

**Done when** a tester with the sound off can point to the instant they won, and a winning turn grows by no more than half a second.

**Counters.** Onward on levels 1–40, and `sit3` ÷ `sit1`.

## Spec 2 · What's next

**Player story.** The picture is half colored. Where it used to say "One more piece of the office restored," Pip says "Two more wins for a free Crosscut." The button still says Level 5.

**Rules.** Show one line: the first that is true after this win is saved.

| Order | When | Line |
| --- | --- | --- |
| 1 | A bonus case or Payday is the next stop | "Bonus case next. Skip it if you like." / "Payday next. Six free moves." |
| 2 | Next level is the boss | "{Boss} is behind the next door." |
| 3 | Next win brings a tool, and tools are open | "Next win: free Scissors." (third win) / "free Crosscut." (sixth) |
| 4 | Next level is a Tough file | "Tough file next. First win pays +{n}." |
| 5 | Two wins from a tool | "Two more wins for a free {tool}." |
| 6 | Three or fewer levels left in the world | "{n} more finish this picture." |
| 7 | Otherwise | "{Boss} is waiting at level {n}." |

- It replaces only the stock sentence. Story lines and Case of the Week lines still win, so from level 29 it mostly fills the days when that week's story is finished. Never show two.
- First wins on the main path only. Not on boss, replay, Daily or Practice sheets.
- Do not tease new rules or features. No number that could be untrue, no "only", no "don't stop".
- If nothing matches, keep today's sentence.

**Build**
- New `dist/next-line.mjs` with pure `nextLine(save)`. Use `nextStop`, `chaptersDone`, `isOpen`, `toughKind`, `toughPay` and the boss lookup in `office.mjs`. The 3, 6 and 10 gift rule sits in `progress.mjs`; export it from there rather than copying it.
- `showResult`: where `plainLine` is true and there is no case line, use `nextLine(save) || summary`.
- Text wraps to two lines at 320 wide. No new box, icon or animation.

**Tests.** Walk levels 1–300 with a fresh save and check that each promise comes true on the next step. Include a skipped bonus, a replay, a closed tools feature, and worlds after 3,000. Check that no sheet prints the stock sentence on those levels.

**Done when** ten ordinary wins in a row give at least four different, true lines, and the Level button stays on screen at 320×568.

**Counters.** Onward by position in the world, levels 1–28. Wins 1, 2, 4, 5, 7 and 8 change; 3, 6 and 9 keep their story line, so they are a rough comparison.

## Spec 3 · Chains in tune, praise you earned

**Player story.** A chain plays do, re, mi, sol, la as it grows. A huge move gets a huge word. The spare-move show is a cheerful rattle that adds up your points, without calling you legendary for watching.

**Rules**
- In the Paper pack, chain steps use the same scale as the other packs: 0, 2, 4, 7, 9, 12, 14, 16 semitones, then level off. Keep today's sound and loudness for the first match.
- The last landing of a chain of four or more gets one soft closing note, an octave above its first. Not on a win: Spec 1 owns that.
- The spare show never uses a word from the praise list. It ends on "{n} spare moves" and the points. The score and the win sheet do not change.
- Praise thresholds stay as they are. Words on the player's own move now have no rival, so no extra effects are needed.

**Build**
- `soundpacks.mjs`: export `climb`. `audio.mjs`: the Paper `match` case uses `.97*climb(chain)`. Measure the `plink` file's own note first and adjust `.97` if it clashes with the C and F music. Keep the quiet tap under it.
- `audio.mjs`: new cue `resolve`, one quiet `plink`. `attempt`: play it once, after the last frame, when the longest chain is four or more.
- `playSpare`: replace the final `showPraise(praise(...))` with a plain total. Put its markup in `points.mjs` as `showTotal(moves, points, overlay)`.
- Keep to three overlapping notes at most. Mute, volume and hidden-page rules already apply through `cue`.

**Tests.** Extend `sound-test.mjs`: Paper steps match the scale within 0.05 semitones and loudness stays within the current limits. Extend `points-test.mjs`: the spare show never returns a praise word. Play chains of 1, 3, 5 and 9 by ear with each music style, on a phone speaker.

**Done when** someone can hum the chain, and the biggest word in a level always follows a move the player made.

**Counters.** `sit3` and `sit6` ÷ `sit1`. Sound alone is a small effect, so release it with Specs 1 and 2 and judge the three together.

# As built

The three specs are in. Where this differs from the plan above, this is the version in the game.

- **The last stamp** is `dist/last-stamp.mjs`, styled in `dist/feel.css`. An ordinary goal pops in the frame it is finished, with one chime. The winning one gets the red stamp, the hold, and its own `done` cue, which plays the stamp and two notes of the scale. "Just in time!" and "One to spare!" show on their own. Moves bought with coins never count as close.
- **What's next** is the `LINES` list in `dist/next-line.mjs`. Add one function to add a line, most special first. Rows 5 and 6 of the table changed: the tenth win brings free Confetti, so level 9 says that, and "Three more wins finish this picture" appears only before level 8.
- **Chains in tune** follows the music, because three Office loops lean on B and hardly use C. The chain has eight steps of a five-note scale, each one step up. See `docs/sound.md`.
- **The spare-move show** is `dist/spare-show.mjs`. Nothing is left out: it starts slow, speeds up, and is planned to fit 4.2 seconds. A slow phone stops at the limit and lands on the same total. A tap still skips it. It shows a counter, never a word of praise.
- **The streak note** on the loss sheet sits under the coworker's tip, above the goals, away from the price. It says which tiles can stay lit, and what each choice does.

## Ready lines for later work

Nothing here is switched on. Add a line only in the version that ships the feature.

- Folded Gems: `s=>s.highest%10===5?'Next win: 3 Folded Gems.':''`. Read the number from `WAYS` in `gems.mjs` instead of writing it out. A boss level can say its own number the same way.
- Daily goals: read `goalView(s,day)`. If a goal that counts wins is exactly one short, say "One more win finishes a goal for today." Other goals depend on how a level is played, so do not promise them.

## Sitting counters for the database

Not built and not applied. The server drops names it does not know, so the names have to be in the database before the game sends them.

| Kind | Name | One tick, at most once a day, when a player reaches |
| --- | --- | --- |
| `use` | `sit1` | 1 new win in a sitting |
| `use` | `sit3` | 3 new wins |
| `use` | `sit6` | 6 new wins |
| `use` | `sit12` | 12 new wins |

A sitting ends after 30 minutes without a finished level. Only first wins count. The running count lives in memory, not in the save. The rows to add to `private.tally_names`: `('use','sit1'), ('use','sit3'), ('use','sit6'), ('use','sit12')`. Each name fits the table's rule. Reading them: `sit3 ÷ sit1` is the share of sittings that reach a third win. A high `sit12` is not a goal; if it climbs while next-day visits fall, something is wrong.
