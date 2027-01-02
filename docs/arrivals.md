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

## Coworkers

There were 24, one every ten levels up to 300, and then nobody for 9,700. Now they arrive like everything else: three by level 60, ten by 1,000, the CEO at 9,900. Each later volume brings one colleague of its own, so nobody has to invent hundreds.

- A coworker joins after a boss with their own face. Every boss comes back each 300 levels, so there is always a fitting day.
- A boss who neither joins nor gains a rank pays 30 extra coins. The Confetti every tenth win pays is unchanged.
- All eight kinds of skill have been met by level 440.
- Nobody loses a coworker. Somebody who already has this one gains a rank that day instead.
- **Growing together (planned, not built).** A rank is one more win against that boss. Rank 2 brings a new line, rank 3 another look, rank 5 more to say, rank 8 a gold portrait. Never power. The levels are in the last table.
- Later volumes have places reserved in `laterStaff`. None of them can be hired yet.

## For later volumes

Volumes four to ten bring 24 rules for 7,000 levels, one in 290. That is too few. Two ways to help, neither done here:

- Hold back eight of the rarest old rules for 3,000–5,000. Only about 110 Print Shop boards use them, so those would need a new deal.
- Let each later volume give its rule a second form halfway through its era, as the Mail Room does with two parcels.

To add a volume, put its rules in `volumeRules` and ask `castOf(level)` which old rules its boards may use. `arrivals-test.mjs` checks the spacing.

## In three steps

Each can be merged alone. Levels 1–300 come first, then 301–1,000, then 1,001–2,000, then 2,001–3,000. `SETTLED` in `dist/arrivals.mjs` says how far the new boards go. Past it the older boards carry on, and a rule the player has not met still gets its card the first time it appears. The first two steps are in ([301–1,000](plan-301-1000.md)). The third goes out in two halves ([1,001–3,000](plan-1001-3000.md)): 1,001–2,000 is built, 2,001–3,000 is not. Until it is, a new player who passes level 2,000 meets two new rules in ten levels and nine in a hundred. `newcomer-test.mjs` counts them.

## The page, as built

Written by `node arrivals-report.mjs`.

| By level | Board rules | Folds | Free powers and the sixth piece | Boss attacks | Features |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 25 | 3 | 1 | 1 | 1 | 6 |
| 50 | 4 | 2 | 1 | 3 | 9 |
| 100 | 6 | 3 | 3 | 4 | 11 |
| 200 | 9 | 4 | 5 | 4 | 17 |
| 300 | 12 | 5 | 6 | 4 | 17 |
| 1,000 | 25 | 5 | 6 | 4 | 17 |
| 3,000 | 60 | 5 | 6 | 4 | 17 |

| Level | New | Type |
| ---: | --- | --- |
| 3 | Shuffle | feature |
| 4 | Cardboard crate | rule |
| 5 | Book Fold | fold |
| 7 | Desk tools | feature |
| 9 | Free rocket | power |
| 10 | The first boss | boss |
| 11 | Payday | feature |
| 12 | Bubble wrap | rule |
| 13 | Punch clock | feature |
| 16 | Stamps | feature |
| 22 | Coworkers | feature |
| 24 | Parcels | rule |
| 28 | Tear Away | fold |
| 30 | Redline | boss |
| 31 | Today’s goals | feature |
| 37 | Case of the Week | feature |
| 42 | Packing tape | rule |
| 45 | Today’s File | feature |
| 50 | Permits and weak spots | boss |
| 53 | Super Confetti | feature |
| 58 | Sixth piece | piece |
| 62 | Pneumatic mailbox | rule |
| 68 | Headquarters | feature |
| 74 | Free kite | power |
| 80 | Color changes | boss |
| 84 | Paper slime | rule |
| 94 | Accordion Fold | fold |
| 102 | Bring along | feature |
| 108 | Golden Paper | feature |
| 112 | Copy machine | rule |
| 119 | Gold seals | feature |
| 122 | Courier trips | feature |
| 123 | Free fan | power |
| 136 | Night Mail | feature |
| 142 | Ink blot | rule |
| 154 | Pets | feature |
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
| 21–30 | 4 | Parcels, Cardboard crate, Bubble wrap |
| 31–40 | 3 | Parcels, Cardboard crate, Bubble wrap |
| 41–50 | 4 | Packing tape, Parcels, Cardboard crate, Bubble wrap |
| 51–60 | 4 | Packing tape, Parcels, Cardboard crate, Bubble wrap |
| 61–70 | 4 | Pneumatic mailbox, Packing tape, Bubble wrap, Parcels |
| 71–80 | 4 | Pneumatic mailbox, Packing tape, Bubble wrap, Parcels |
| 81–90 | 5 | Paper slime, Pneumatic mailbox, Cardboard crate, Parcels, Packing tape |
| 91–100 | 5 | Paper slime, Pneumatic mailbox, Cardboard crate, Parcels, Packing tape |
| 101–110 | 4 | Copy machine, Paper slime, Bubble wrap, Packing tape, Cardboard crate |
| 111–120 | 5 | Copy machine, Paper slime, Bubble wrap, Packing tape, Cardboard crate |
| 121–130 | 5 | Copy machine, Bubble wrap, Pneumatic mailbox, Parcels, Paper slime |
| 131–140 | 5 | Copy machine, Bubble wrap, Pneumatic mailbox, Parcels, Paper slime |
| 141–150 | 5 | Ink blot, Cardboard crate, Packing tape, Paper slime, Parcels |
| 151–160 | 5 | Ink blot, Cardboard crate, Packing tape, Paper slime, Parcels |
| 161–170 | 4 | Stitched seams, Ink blot, Copy machine, Pneumatic mailbox, Bubble wrap |
| 171–180 | 5 | Stitched seams, Ink blot, Copy machine, Pneumatic mailbox, Bubble wrap |
| 181–190 | 5 | Stitched seams, Paper slime, Parcels, Packing tape, Cardboard crate |
| 191–200 | 5 | Stitched seams, Paper slime, Parcels, Packing tape, Cardboard crate |
| 201–210 | 5 | Petty cash safe, Ink blot, Copy machine, Pneumatic mailbox, Bubble wrap |
| 211–220 | 6 | Petty cash safe, Ink blot, Copy machine, Pneumatic mailbox, Bubble wrap |
| 221–230 | 4 | Frozen paper, Petty cash safe, Cardboard crate, Stitched seams, Paper slime |
| 231–240 | 5 | Frozen paper, Petty cash safe, Cardboard crate, Stitched seams, Paper slime |
| 241–250 | 5 | Frozen paper, Parcels, Ink blot, Pneumatic mailbox, Bubble wrap |
| 251–260 | 6 | Frozen paper, Parcels, Ink blot, Pneumatic mailbox, Bubble wrap |
| 261–270 | 4 | Moving strip, Paper slime, Packing tape, Copy machine, Stitched seams |
| 271–280 | 5 | Moving strip, Paper slime, Packing tape, Copy machine, Stitched seams |
| 281–290 | 6 | Moving strip, Cardboard crate, Petty cash safe, Frozen paper, Ink blot |
| 291–300 | 5 | Moving strip, Cardboard crate, Petty cash safe, Frozen paper, Ink blot |
| 301–310 | 6 | Bubble wrap, Pneumatic mailbox, Parcels, Stitched seams, Paper slime, Copy machine |
| 311–320 | 6 | Bubble wrap, Pneumatic mailbox, Parcels, Stitched seams, Paper slime, Copy machine |
| 321–330 | 6 | Desk lamp, Cardboard crate, Packing tape, Moving strip, Petty cash safe, Ink blot |
| 331–340 | 6 | Desk lamp, Cardboard crate, Packing tape, Moving strip, Petty cash safe, Ink blot |
| 341–350 | 6 | Desk lamp, Frozen paper, Copy machine, Pneumatic mailbox, Bubble wrap, Stitched seams |
| 351–360 | 7 | Desk lamp, Frozen paper, Copy machine, Pneumatic mailbox, Bubble wrap, Stitched seams |
| 361–370 | 5 | Tool parcel, Paper slime, Parcels, Ink blot, Petty cash safe, Packing tape |
| 371–380 | 6 | Tool parcel, Paper slime, Parcels, Ink blot, Petty cash safe, Packing tape |
| 381–390 | 7 | Tool parcel, Cardboard crate, Moving strip, Stitched seams, Desk lamp, Copy machine |
| 391–400 | 6 | Tool parcel, Cardboard crate, Moving strip, Stitched seams, Desk lamp, Copy machine |
| 401–410 | 6 | Frozen paper, Pneumatic mailbox, Bubble wrap, Petty cash safe, Ink blot, Paper slime |
| 411–420 | 7 | Frozen paper, Pneumatic mailbox, Bubble wrap, Petty cash safe, Ink blot, Paper slime |
| 421–430 | 6 | Secret pocket, Cardboard crate, Packing tape, Tool parcel, Stitched seams, Desk lamp |
| 431–440 | 6 | Secret pocket, Cardboard crate, Packing tape, Tool parcel, Stitched seams, Desk lamp |
| 441–450 | 6 | Secret pocket, Paper slime, Copy machine, Petty cash safe, Frozen paper, Ink blot |
| 451–460 | 7 | Secret pocket, Paper slime, Copy machine, Petty cash safe, Frozen paper, Ink blot |
| 461–470 | 6 | Bubble wrap, Parcels, Pneumatic mailbox, Desk lamp, Packing tape, Cardboard crate |
| 471–480 | 6 | Bubble wrap, Parcels, Pneumatic mailbox, Desk lamp, Packing tape, Cardboard crate |
| 481–490 | 7 | Overdue memo, Frozen paper, Moving strip, Tool parcel, Stitched seams, Ink blot |
| 491–500 | 6 | Overdue memo, Frozen paper, Moving strip, Tool parcel, Stitched seams, Ink blot |
| 501–510 | 6 | Overdue memo, Paper slime, Secret pocket, Petty cash safe, Copy machine, Desk lamp |
| 511–520 | 7 | Overdue memo, Paper slime, Secret pocket, Petty cash safe, Copy machine, Desk lamp |
| 521–530 | 5 | Turning gravity, Cardboard crate, Packing tape, Pneumatic mailbox, Bubble wrap, Tool parcel |
| 531–540 | 6 | Turning gravity, Cardboard crate, Packing tape, Pneumatic mailbox, Bubble wrap, Tool parcel |
| 541–550 | 6 | Turning gravity, Frozen paper, Ink blot, Moving strip, Paper slime, Overdue memo |
| 551–560 | 7 | Turning gravity, Frozen paper, Ink blot, Moving strip, Paper slime, Overdue memo |
| 561–570 | 6 | Cardboard crate, Parcels, Stitched seams, Desk lamp, Petty cash safe, Copy machine |
| 571–580 | 6 | Cardboard crate, Parcels, Stitched seams, Desk lamp, Petty cash safe, Copy machine |
| 581–590 | 7 | Glue, Bubble wrap, Secret pocket, Tool parcel, Pneumatic mailbox, Overdue memo |
| 591–600 | 6 | Glue, Bubble wrap, Secret pocket, Tool parcel, Pneumatic mailbox, Overdue memo |
| 601–610 | 6 | Glue, Turning gravity, Ink blot, Moving strip, Paper slime, Desk lamp |
| 611–620 | 6 | Glue, Turning gravity, Ink blot, Moving strip, Paper slime, Desk lamp |
| 621–630 | 6 | Foil seal, Frozen paper, Stitched seams, Parcels, Petty cash safe, Copy machine |
| 631–640 | 6 | Foil seal, Frozen paper, Stitched seams, Parcels, Petty cash safe, Copy machine |
| 641–650 | 6 | Foil seal, Cardboard crate, Packing tape, Overdue memo, Tool parcel, Pneumatic mailbox |
| 651–660 | 6 | Foil seal, Cardboard crate, Packing tape, Overdue memo, Tool parcel, Pneumatic mailbox |
| 661–670 | 6 | Bubble wrap, Secret pocket, Turning gravity, Ink blot, Glue, Paper slime |
| 671–680 | 6 | Bubble wrap, Secret pocket, Turning gravity, Ink blot, Glue, Paper slime |
| 681–690 | 6 | Corrugated wall, Frozen paper, Moving strip, Desk lamp, Stitched seams, Petty cash safe |
| 691–700 | 6 | Corrugated wall, Frozen paper, Moving strip, Desk lamp, Stitched seams, Petty cash safe |
| 701–710 | 6 | Corrugated wall, Ink blot, Copy machine, Parcels, Foil seal, Overdue memo |
| 711–720 | 7 | Corrugated wall, Ink blot, Copy machine, Parcels, Foil seal, Overdue memo |
| 721–730 | 6 | Cardboard crate, Tool parcel, Pneumatic mailbox, Packing tape, Turning gravity, Bubble wrap |
| 731–740 | 6 | Cardboard crate, Tool parcel, Pneumatic mailbox, Packing tape, Turning gravity, Bubble wrap |
| 741–750 | 6 | Foldgates, Glue, Paper slime, Stitched seams, Desk lamp, Petty cash safe |
| 751–760 | 7 | Foldgates, Glue, Paper slime, Stitched seams, Desk lamp, Petty cash safe |
| 761–770 | 6 | Foldgates, Frozen paper, Foil seal, Overdue memo, Copy machine, Corrugated wall |
| 771–780 | 6 | Foldgates, Frozen paper, Foil seal, Overdue memo, Copy machine, Corrugated wall |
| 781–790 | 7 | Ink blot, Secret pocket, Turning gravity, Tool parcel, Pneumatic mailbox, Bubble wrap |
| 791–800 | 6 | Ink blot, Secret pocket, Turning gravity, Tool parcel, Pneumatic mailbox, Bubble wrap |
| 801–810 | 6 | Ribbon, Cardboard crate, Moving strip, Packing tape, Stitched seams, Paper slime |
| 811–820 | 6 | Ribbon, Cardboard crate, Moving strip, Packing tape, Stitched seams, Paper slime |
| 821–830 | 6 | Ribbon, Parcels, Desk lamp, Petty cash safe, Glue, Foil seal |
| 831–840 | 6 | Ribbon, Parcels, Desk lamp, Petty cash safe, Glue, Foil seal |
| 841–850 | 5 | Scorch, Frozen paper, Corrugated wall, Foldgates, Overdue memo, Copy machine |
| 851–860 | 7 | Scorch, Frozen paper, Corrugated wall, Foldgates, Overdue memo, Copy machine |
| 861–870 | 6 | Scorch, Bubble wrap, Secret pocket, Turning gravity, Tool parcel, Pneumatic mailbox |
| 871–880 | 6 | Scorch, Bubble wrap, Secret pocket, Turning gravity, Tool parcel, Pneumatic mailbox |
| 881–890 | 6 | Ink blot, Packing tape, Cardboard crate, Moving strip, Stitched seams, Paper slime |
| 891–900 | 6 | Ink blot, Packing tape, Cardboard crate, Moving strip, Stitched seams, Paper slime |
| 901–910 | 6 | Sealed letter, Glue, Parcels, Ribbon, Foil seal, Desk lamp |
| 911–920 | 6 | Sealed letter, Glue, Parcels, Ribbon, Foil seal, Desk lamp |
| 921–930 | 7 | Sealed letter, Frozen paper, Petty cash safe, Foldgates, Overdue memo, Copy machine |
| 931–940 | 6 | Sealed letter, Frozen paper, Petty cash safe, Foldgates, Overdue memo, Copy machine |
| 941–950 | 5 | Paperwork, Bubble wrap, Corrugated wall, Scorch, Turning gravity, Tool parcel |
| 951–960 | 7 | Paperwork, Bubble wrap, Corrugated wall, Scorch, Turning gravity, Tool parcel |
| 961–970 | 6 | Paperwork, Pneumatic mailbox, Secret pocket, Ink blot, Stitched seams, Paper slime |
| 971–980 | 6 | Paperwork, Pneumatic mailbox, Secret pocket, Ink blot, Stitched seams, Paper slime |
| 981–990 | 6 | Cardboard crate, Moving strip, Packing tape, Ribbon, Foil seal, Desk lamp |
| 991–1000 | 6 | Cardboard crate, Moving strip, Packing tape, Ribbon, Foil seal, Desk lamp |

| Coworker | Joins | Rank 2, a new line | Rank 3, another look | Rank 5, more to say | Rank 8, gold portrait |
| --- | ---: | ---: | ---: | ---: | ---: |
| Emberfold | 10 | 310 | 610 | 1210 | 2110 |
| Professor Hoot | 30 | 180 | 330 | 630 | 1080 |
| Sporelord | 60 | 360 | 660 | 1260 | 2160 |
| Auditor | 100 | 400 | 700 | 1300 | 2200 |
| Tabby | 160 | 460 | 760 | 1360 | 2260 |
| Eternal Ticket | 250 | 550 | 850 | 1450 | 2350 |
| Nibble | 340 | 640 | 940 | 1540 | 2440 |
| Memo | 440 | 570 | 740 | 1040 | 1470 |
| Stampede | 560 | 730 | 860 | 1160 | 1630 |
| Pep | 710 | 840 | 1010 | 1310 | 1740 |
| Vice | 890 | 1190 | 1490 | 2090 | 2990 |
| Shredder | 1100 | 1400 | 1700 | 2300 | 3200 |
| Karen | 1350 | 1650 | 1950 | 2550 | 3450 |
| Rota | 1620 | 1920 | 2220 | 2820 | 3720 |
| Dusty | 1970 | 2270 | 2570 | 3170 | 4070 |
| Stapleton | 2380 | 2490 | 2680 | 2980 | 3390 |
| Abacus | 2780 | 2930 | 3080 | 3380 | 3830 |
| Byte | 3210 | 3510 | 3810 | 4410 | 5310 |
| Pearl | 3970 | 4270 | 4570 | 5170 | 6070 |
| Boximus | 6020 | 6190 | 6320 | 6620 | 7090 |
| Ping | 7120 | 7420 | 7720 | 8320 | 9220 |
| Sock Collector | 8150 | 8450 | 8750 | 9350 |  |
| CEO | 9900 |  |  |  |  |
| Smudge (planned) | 3500 | | | | |
| The conductor (planned) | 4250 | | | | |
| Mr. Puffin (planned) | 4750 | | | | |
| Blueline (planned) | 5500 | | | | |
| volume seven (planned) | 6500 | | | | |
| volume eight (planned) | 7500 | | | | |
| volume nine (planned) | 8500 | | | | |
| volume ten (planned) | 9500 | | | | |
