# Pip's red pencil

Every two weeks, find the levels that treat people worst, fix up to 20 of them, and say so in the game. It takes about an hour of attention. The rest is computer time.

## Before the first round

1. Apply `cloud/0002-counters.sql` once in the Supabase SQL editor (project `domt`). It only adds. Until then the game keeps its daily ticks on the device and says nothing.
2. Wait for two full weeks on one version. Change one big thing at a time, or the numbers cannot be told apart.

## Every two weeks

1. **Export.** In the Supabase SQL editor, run `cloud/red-pencil.sql`. Save the one cell it returns as `red-pencil.json`, outside the repository.
2. **Rank.** Run `node tools/red-pencil.mjs red-pencil.json --version 2.7.0`, with the version people are playing. It prints three tables:
   - **Worst levels.** Only levels with 60 starts or more. The order adds up three places: people who stopped there (counted twice), tries per win, and share of moves left.
   - **Groups.** Levels with fewer starts, pooled by type and range, such as peaks in 101–300.
   - **Real and simulated wins** for each type.
3. **Check the simulator first.** If a type is marked *harder than planned* or *easier than planned*, correct `play-policy.mjs` or that type's target before tuning single levels. Otherwise you will repair the wrong thing again and again.
4. **Play the top five yourself** on a phone. A level can be hard because a goal is hard to see. More moves will not fix that.
5. **Repair at most 20.** Start with early levels. Try fewer goals or a shorter board before more moves. Leave levels that are not on the list alone, so there is something to compare with.
6. **Prove it.** Simulate the repaired levels with `LEVELS=19,29 node balance-test.mjs 200 out.json`, run `curve-test.mjs`, and write the new rates to the learning curve with `curve-report.mjs`. Boards that are not on the list must not change.
7. **Announce it.** Put the new version and the level numbers in `dist/repairs.mjs`. Home says "Pip sharpened 20 files" once on each device. Empty the list in the next release without repairs.
8. **Look back.** In the next round, compare the repaired levels with untouched ones of the same type. A repair worked if fewer people stop and tries per win move toward plan. If not, change it back.

## Reading the numbers

- **Stopped here** is players minus wins. It includes people who are still trying, so the newest week is always left out.
- **± is the noise.** At 60 starts a win rate can be off by 12 points.
- **Starts count retries**, so one stubborn player can move a small level a lot.
- Real players use tools, boosts and bought moves. The simulated player does not. Expect real wins a little above the simulation.
- From 1,001 to 2,000 there are no stored simulated rates, so those rows show a dash.

## Did people come back, and what do they use?

In the SQL editor:

```sql
select * from private.return_report order by day desc limit 28;
select * from private.feature_report order by week desc, pct desc;
```

- **Day 1 %** is the day's first returns divided by the new players of the day before. With fewer than about 50 new players a day, read whole weeks instead.
- People who were playing before this counter arrived are in **later**. So is anyone who turned sharing off and on again.
- **Feature %** is the share of daily visitors who opened it. Opening is not the same as enjoying.

Settings → Share anonymous totals turns all of this off on a device. It starts off in browsers that ask not to be tracked. The start day never leaves the device: it only picks one of five buckets. A server must briefly see an internet address to answer. This one keeps only a scrambled copy for a day, to stop flooding, and never next to the counts.

To count a new feature, add its button to `USES` in `dist/tally.mjs` and one row to `private.tally_names`. `tally-test.mjs` checks that they match.
