# When anything new arrives

One plan for 10,000 levels. The table is `dist/arrivals.mjs`; the page at the end is written by `node arrivals-report.mjs`.

**Why.** At level 96 a player had met 12 board rules, 5 folds, 5 gift powers, the sixth piece and about 20 features. Worse, nothing ever left: levels 91–100 used all 12 rules, and a typical ten levels after 100 used 13 to 20 kinds. By 933 every old rule had been spent, so levels 1,001–10,000 had only their own 32 to show.

## The plan

| By level | Board rules before | After | |
| ---: | ---: | ---: | --- |
| 25 | 4 | 3 | cardboard, bubble wrap, packing tape |
| 50 | 6 | 4 | mailbox |
| 100 | 12 | 6 | slime, parcels |
| 200 | 17 | 9 | copier, ink, stitches |
| 300 | 22 | 12 | safe, ice, paper strip |
| 1,000 | 52 | 25 | about one in 54 levels |
| 3,000 | 60 | 60 | 27 old rules and 8 of the volumes' own, about one in 57 |

1. **One thing at a time.** A rule, a fold, a power, the sixth piece and a feature all count. None shares a level with another, and they get further apart as the game goes on.
2. **A small cast.** Every twenty levels has a cast: up to 4 kinds until level 80, 5 until 300, 6 after that. Every board in those levels, boss included, uses only the cast. Redline is the one exception. He brings his own tape.
3. **Casts rotate.** The newcomer stays for two casts. Other places go to whoever has been away longest, so old rules come back like friends. After 60 levels away, a rule gets one line on the opening card.
4. **Easiest first, twins apart.** Rules that look or play alike (tape and ice, cardboard and walls, slime and laminate) belong to a family. Two of a family never arrive back to back and never share a cast.
5. **Fewer kinds per board.** One until level 20, two until 100, three until 1,000. One showpiece in fifty levels uses the whole cast.
6. **Variety without new rules.** Scenes: a name, a small mix of known rules and a pattern to lay them out (a wall, a ring, corners, a puddle). The same four rules make a taped wall, a flooded floor or a mail room. Shapes, goals, free powers and boss attacks do the rest.

## Players who are already here

- No rule, fold or power arrives earlier than it used to, so nobody has skipped one.
- On the first start after the update, a save keeps every fold its level had earned, and rules from levels it has won are marked as known. They never get a "new" card again.
- Stars, coins, stamps, records and boards in play are untouched. A level played again uses today's board.

## For later volumes

Volumes four to ten bring 24 rules for 7,000 levels, one in 290. That is too few. Two ways to help, neither done here:

- Hold back eight of the rarest old rules for 3,000–5,000. Only about 110 Print Shop boards use them, so those would need a new deal.
- Let each later volume give its rule a second form halfway through its era, as the Mail Room does with two parcels.

To add a volume, put its rules in `volumeRules` and ask `castOf(level)` which old rules its boards may use. `arrivals-test.mjs` checks the spacing.

## In three steps

Each can be merged alone. Levels 1–300 come first, then 301–1,000, then 1,001–3,000. `SETTLED` in `dist/arrivals.mjs` says how far the new boards go. Past it the older boards carry on, and a rule the player has not met still gets its card the first time it appears. Until the second step is in, a new player who passes level 300 therefore meets about ten older rules over the next hundred levels.
