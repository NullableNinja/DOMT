# When anything new arrives

One plan for 10,000 levels. The table is `dist/arrivals.mjs`; the page at the end is written by `node arrivals-report.mjs`.

**Why.** At level 96 a player had met 12 board rules, 5 folds, 5 gift powers, the sixth piece and about 20 features. Worse, nothing ever left: levels 91–100 used all 12 rules, and a typical ten levels after 100 used 13 to 20 kinds. By 933 every old rule had been spent, so levels 1,001–10,000 had only their own 32 to show.

## The plan

| By level | Board rules before | After | |
| ---: | ---: | ---: | --- |
| 25 | 4 | 3 | cardboard, bubble wrap, parcels |
| 50 | 6 | 4 | packing tape |
| 100 | 12 | 6 | mailbox, slime |
| 200 | 17 | 9 | copier, ink, stitches |
| 300 | 22 | 12 | safe, ice, paper strip |
| 1,000 | 52 | 25 | about one in 54 levels |
| 3,000 | 60 | 60 | 27 old rules and 8 of the volumes' own, about one in 57 |

1. **One thing at a time.** A rule, a fold, a power, the sixth piece and a feature all count. Nothing with a card of its own shares a level with another, and they get further apart as the game goes on.
2. **A small cast.** Every twenty levels has a cast: up to 4 kinds until level 80, 5 until 300, 6 after that. Every board in those levels, boss included, uses only the cast. Redline is the one exception. He brings his own tape.
3. **Casts rotate.** The newcomer stays for two casts. Other places go to whoever has been away longest, so old rules come back like friends. After 40 levels away, a rule gets one line on the opening card.
4. **Easiest first, twins apart.** Rules that look or play alike (tape and ice, cardboard and walls, slime and laminate) belong to a family. Two of a family never arrive back to back and never share a cast.
5. **Fewer kinds per board.** One until level 20, two until 100, three until 1,000. One showpiece in fifty levels uses the whole cast.
6. **Variety without new rules.** Scenes: a name, a small mix of known rules and a pattern to lay them out (a wall, a ring, corners, a puddle). The same four rules make a taped wall, a flooded floor or a mail room. Shapes, goals, free powers and boss attacks do the rest.
7. **Something to lose, from level 11.** Two easy cases, a few normal ones, one close one, then a breather. The close ones ask for more, they do not hand out fewer moves. Levels 1–10 stay as gentle as they were.
8. **Something else to do every time.** No two cases in a row ask for the same mix of goals, and any ten levels after 60 ask for about seven different ones. Sometimes the obstacles are only in the way and the order is for colors. Cases with nothing but clearing are rare, because they end in a hunt for the last crate.

## Players who are already here

- No rule, fold or power arrives earlier than it used to, so nobody has skipped one. Parcels are the exception. They come at 24 instead of 42, because nothing before them asked for anything but colors and obstacles. Somebody between those levels gets the card with their first parcel.
- On the first start after the update, a save keeps every fold its level had earned, and rules from levels it has won are marked as known. They never get a "new" card again.
- Stars, coins, stamps, records and boards in play are untouched. A level played again uses today's board.

## For later volumes

Volumes four to ten bring 24 rules for 7,000 levels, one in 290. That is too few. Two ways to help, neither done here:

- Hold back eight of the rarest old rules for 3,000–5,000. Only about 110 Print Shop boards use them, so those would need a new deal.
- Let each later volume give its rule a second form halfway through its era, as the Mail Room does with two parcels.

To add a volume, put its rules in `volumeRules` and ask `castOf(level)` which old rules its boards may use. `arrivals-test.mjs` checks the spacing.

## In three steps

Each can be merged alone. Levels 1–300 come first, then 301–1,000, then 1,001–3,000. `SETTLED` in `dist/arrivals.mjs` says how far the new boards go. Past it the older boards carry on, and a rule the player has not met still gets its card the first time it appears. Until the second step is in, a new player who passes level 300 therefore meets about ten older rules over the next hundred levels.

## The page, as built

Written by `node arrivals-report.mjs`.

| By level | Board rules | Folds | Free powers and the sixth piece | Boss attacks | Features |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 25 | 3 | 1 | 1 | 1 | 5 |
| 50 | 4 | 2 | 1 | 3 | 7 |
| 100 | 6 | 3 | 3 | 4 | 9 |
| 200 | 9 | 4 | 5 | 4 | 15 |
| 300 | 12 | 5 | 6 | 4 | 15 |
| 1,000 | 25 | 5 | 6 | 4 | 15 |
| 3,000 | 60 | 5 | 6 | 4 | 15 |

| Level | New | Type |
| ---: | --- | --- |
| 3 | Shuffle | feature |
| 4 | Cardboard crate | rule |
| 5 | Book Fold | fold |
| 7 | Desk tools | feature |
| 9 | Free rocket | power |
| 10 | The first boss | boss |
| 12 | Bubble wrap | rule |
| 13 | Punch clock | feature |
| 21 | Payday | feature |
| 22 | Coworkers | feature |
| 24 | Packing tape | rule |
| 28 | Tear Away | fold |
| 30 | Redline | boss |
| 31 | Today’s goals | feature |
| 37 | Case of the Week | feature |
| 42 | Pneumatic mailbox | rule |
| 50 | Permits and weak spots | boss |
| 53 | Super Confetti | feature |
| 58 | Sixth piece | piece |
| 62 | Paper slime | rule |
| 68 | Headquarters | feature |
| 74 | Free kite | power |
| 80 | Color changes | boss |
| 84 | Parcels | rule |
| 94 | Accordion Fold | fold |
| 101 | Bonus cases | feature |
| 108 | Golden Paper | feature |
| 112 | Copy machine | rule |
| 121 | Gold seals | feature |
| 123 | Free fan | power |
| 128 | Courier trips | feature |
| 141 | Case of the Day | feature |
| 142 | Ink blot | rule |
| 148 | Night Mail | feature |
| 156 | Origami Fusion | fold |
| 172 | Stitched seams | rule |
| 184 | Free stamp | power |
| 204 | Petty cash safe | rule |
| 218 | Carbon Copy | fold |
| 236 | Frozen paper | rule |
| 254 | Free crane | power |
| 272 | Moving strip | rule |
| 322 | Desk lamp | rule |
| 374 | Tool parcel | rule |
| 428 | Secret pocket | rule |
| 482 | Overdue memo | rule |
| 534 | Turning gravity | rule |
| 586 | Glue | rule |
| 638 | Foil seal | rule |
| 692 | Corrugated wall | rule |
| 746 | Foldgates | rule |
| 802 | Ribbon | rule |
| 856 | Scorch | rule |
| 908 | Sealed letter | rule |
| 956 | Paperwork | rule |
| 1001 | clips | rule |
| 1064 | Repairs | rule |
| 1128 | Pay stub | rule |
| 1192 | Laminate | rule |
| 1251 | ticket | rule |
| 1304 | File cabinet | rule |
| 1358 | Carbon sheet | rule |
| 1408 | Security badge | rule |
| 1454 | Seed pod | rule |
| 1501 | blot | rule |
| 1564 | Wax seal | rule |
| 1628 | Rolltop desk | rule |
| 1692 | Element seal | rule |
| 1751 | pin | rule |
| 1804 | Ink press | rule |
| 1858 | Time clock | rule |
| 1908 | Binding contract | rule |
| 1954 | Side drawer | rule |
| 2001 | address | rule |
| 2064 | Staples | rule |
| 2128 | Double vault | rule |
| 2192 | Desk magnet | rule |
| 2251 | postage | rule |
| 2304 | Stubborn crease | rule |
| 2358 | Itemized receipt | rule |
| 2408 | Cocoon | rule |
| 2454 | Redaction | rule |
| 2501 | express | rule |
| 2564 | Paper shutter | rule |
| 2628 | Court docket | rule |
| 2692 | Shredder | rule |
| 2751 | letters | rule |
| 2804 | Chromatic lock | rule |
| 2868 | Unpaid overtime | rule |
| 2934 | Audit notice | rule |
| 3001 | roller | rule |

| Levels | Kinds | Cast |
| --- | ---: | --- |
| 1–10 | 1 | Cardboard crate, Bubble wrap |
| 11–20 | 2 | Cardboard crate, Bubble wrap |
| 21–30 | 3 | Packing tape, Cardboard crate, Bubble wrap |
| 31–40 | 3 | Packing tape, Cardboard crate, Bubble wrap |
| 41–50 | 4 | Pneumatic mailbox, Packing tape, Cardboard crate, Bubble wrap |
| 51–60 | 4 | Pneumatic mailbox, Packing tape, Cardboard crate, Bubble wrap |
| 61–70 | 4 | Paper slime, Pneumatic mailbox, Bubble wrap, Packing tape |
| 71–80 | 4 | Paper slime, Pneumatic mailbox, Bubble wrap, Packing tape |
| 81–90 | 5 | Parcels, Paper slime, Cardboard crate, Packing tape, Pneumatic mailbox |
| 91–100 | 5 | Parcels, Paper slime, Cardboard crate, Packing tape, Pneumatic mailbox |
| 101–110 | 4 | Copy machine, Parcels, Bubble wrap, Pneumatic mailbox, Cardboard crate |
| 111–120 | 6 | Copy machine, Parcels, Bubble wrap, Pneumatic mailbox, Cardboard crate |
| 121–130 | 5 | Copy machine, Paper slime, Packing tape, Bubble wrap, Parcels |
| 131–140 | 5 | Copy machine, Paper slime, Packing tape, Bubble wrap, Parcels |
| 141–150 | 5 | Ink blot, Cardboard crate, Pneumatic mailbox, Parcels, Packing tape |
| 151–160 | 5 | Ink blot, Cardboard crate, Pneumatic mailbox, Parcels, Packing tape |
| 161–170 | 4 | Stitched seams, Ink blot, Copy machine, Paper slime, Bubble wrap |
| 171–180 | 5 | Stitched seams, Ink blot, Copy machine, Paper slime, Bubble wrap |
| 181–190 | 5 | Stitched seams, Cardboard crate, Parcels, Packing tape, Pneumatic mailbox |
| 191–200 | 5 | Stitched seams, Cardboard crate, Parcels, Packing tape, Pneumatic mailbox |
| 201–210 | 5 | Petty cash safe, Ink blot, Copy machine, Paper slime, Bubble wrap |
| 211–220 | 6 | Petty cash safe, Ink blot, Copy machine, Paper slime, Bubble wrap |
| 221–230 | 4 | Frozen paper, Petty cash safe, Cardboard crate, Pneumatic mailbox, Stitched seams |
| 231–240 | 5 | Frozen paper, Petty cash safe, Cardboard crate, Pneumatic mailbox, Stitched seams |
| 241–250 | 5 | Frozen paper, Parcels, Ink blot, Paper slime, Bubble wrap |
| 251–260 | 6 | Frozen paper, Parcels, Ink blot, Paper slime, Bubble wrap |
| 261–270 | 4 | Moving strip, Cardboard crate, Packing tape, Copy machine, Stitched seams |
| 271–280 | 5 | Moving strip, Cardboard crate, Packing tape, Copy machine, Stitched seams |
| 281–290 | 6 | Moving strip, Frozen paper, Petty cash safe, Pneumatic mailbox, Ink blot |
| 291–300 | 5 | Moving strip, Frozen paper, Petty cash safe, Pneumatic mailbox, Ink blot |
