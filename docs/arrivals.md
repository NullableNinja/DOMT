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

Each can be merged alone. Levels 1–300 come first, then 301–1,000, then 1,001–2,000, then 2,001–3,000. `SETTLED` in `dist/arrivals.mjs` says how far the new boards go. Past it the older boards carry on, and a rule the player has not met still gets its card the first time it appears. All steps are in ([301–1,000](plan-301-1000.md), [1,001–3,000](plan-1001-3000.md)). Nobody meets two new rules within 46 levels up to 3,000, and the step into 3,001 is one rule in a hundred levels. `newcomer-test.mjs` counts them.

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
| 1001–1010 | 6 | Glue, Parcels, Overdue memo, Petty cash safe, Copy machine, Sealed letter |
| 1011–1020 | 7 | Glue, Parcels, Overdue memo, Petty cash safe, Copy machine, Sealed letter |
| 1021–1030 | 6 | Frozen paper, Foldgates, Scorch, Corrugated wall, Turning gravity, Tool parcel |
| 1031–1040 | 6 | Frozen paper, Foldgates, Scorch, Corrugated wall, Turning gravity, Tool parcel |
| 1041–1050 | 6 | Bubble wrap, Secret pocket, Stitched seams, Paper slime, Paperwork, Ink blot |
| 1051–1060 | 7 | Bubble wrap, Secret pocket, Stitched seams, Paper slime, Paperwork, Ink blot |
| 1061–1070 | 6 | Repairs, Ribbon, Pneumatic mailbox, Foil seal, Desk lamp, Packing tape |
| 1071–1080 | 6 | Repairs, Ribbon, Pneumatic mailbox, Foil seal, Desk lamp, Packing tape |
| 1081–1090 | 7 | Repairs, Cardboard crate, Moving strip, Glue, Overdue memo, Petty cash safe |
| 1091–1100 | 6 | Repairs, Cardboard crate, Moving strip, Glue, Overdue memo, Petty cash safe |
| 1101–1110 | 6 | Frozen paper, Sealed letter, Parcels, Copy machine, Scorch, Tool parcel |
| 1111–1120 | 7 | Frozen paper, Sealed letter, Parcels, Copy machine, Scorch, Tool parcel |
| 1121–1130 | 6 | Pay stub, Paperwork, Corrugated wall, Turning gravity, Foldgates, Ink blot |
| 1131–1140 | 6 | Pay stub, Paperwork, Corrugated wall, Turning gravity, Foldgates, Ink blot |
| 1141–1150 | 6 | Pay stub, Bubble wrap, Secret pocket, Stitched seams, Paper slime, Pneumatic mailbox |
| 1151–1160 | 7 | Pay stub, Bubble wrap, Secret pocket, Stitched seams, Paper slime, Pneumatic mailbox |
| 1161–1170 | 6 | Ribbon, Foil seal, Desk lamp, Packing tape, Moving strip, Overdue memo |
| 1171–1180 | 6 | Ribbon, Foil seal, Desk lamp, Packing tape, Moving strip, Overdue memo |
| 1181–1190 | 6 | Laminate, Cardboard crate, Petty cash safe, Repairs, Glue, Copy machine |
| 1191–1200 | 6 | Laminate, Cardboard crate, Petty cash safe, Repairs, Glue, Copy machine |
| 1201–1210 | 6 | Laminate, Frozen paper, Scorch, Tool parcel, Sealed letter, Parcels |
| 1211–1220 | 6 | Laminate, Frozen paper, Scorch, Tool parcel, Sealed letter, Parcels |
| 1221–1230 | 7 | Paperwork, Foldgates, Corrugated wall, Turning gravity, Ink blot, Pay stub |
| 1231–1240 | 6 | Paperwork, Foldgates, Corrugated wall, Turning gravity, Ink blot, Pay stub |
| 1241–1250 | 6 | Bubble wrap, Pneumatic mailbox, Secret pocket, Stitched seams, Paper slime, Ribbon |
| 1251–1260 | 7 | Bubble wrap, Pneumatic mailbox, Secret pocket, Stitched seams, Paper slime, Ribbon |
| 1261–1270 | 6 | Glue, Moving strip, Foil seal, Overdue memo, Desk lamp, Repairs |
| 1271–1280 | 6 | Glue, Moving strip, Foil seal, Overdue memo, Desk lamp, Repairs |
| 1281–1290 | 6 | Cardboard crate, Packing tape, Petty cash safe, Copy machine, Parcels, Laminate |
| 1291–1300 | 6 | Cardboard crate, Packing tape, Petty cash safe, Copy machine, Parcels, Laminate |
| 1301–1310 | 6 | File cabinet, Frozen paper, Scorch, Tool parcel, Sealed letter, Paperwork |
| 1311–1320 | 7 | File cabinet, Frozen paper, Scorch, Tool parcel, Sealed letter, Paperwork |
| 1321–1330 | 6 | File cabinet, Ink blot, Corrugated wall, Turning gravity, Pay stub, Foldgates |
| 1331–1340 | 6 | File cabinet, Ink blot, Corrugated wall, Turning gravity, Pay stub, Foldgates |
| 1341–1350 | 5 | Carbon sheet, Paper slime, Secret pocket, Stitched seams, Ribbon, Pneumatic mailbox |
| 1351–1360 | 7 | Carbon sheet, Paper slime, Secret pocket, Stitched seams, Ribbon, Pneumatic mailbox |
| 1361–1370 | 6 | Carbon sheet, Bubble wrap, Foil seal, Overdue memo, Desk lamp, Repairs |
| 1371–1380 | 6 | Carbon sheet, Bubble wrap, Foil seal, Overdue memo, Desk lamp, Repairs |
| 1381–1390 | 7 | Glue, Moving strip, Laminate, Petty cash safe, Copy machine, Cardboard crate |
| 1391–1400 | 6 | Glue, Moving strip, Laminate, Petty cash safe, Copy machine, Cardboard crate |
| 1401–1410 | 6 | Security badge, Paperwork, Parcels, Sealed letter, Scorch, Tool parcel |
| 1411–1420 | 7 | Security badge, Paperwork, Parcels, Sealed letter, Scorch, Tool parcel |
| 1421–1430 | 6 | Security badge, Ink blot, File cabinet, Corrugated wall, Turning gravity, Pay stub |
| 1431–1440 | 6 | Security badge, Ink blot, File cabinet, Corrugated wall, Turning gravity, Pay stub |
| 1441–1450 | 5 | Seed pod, Parcels, Frozen paper, Stitched seams, Paper slime, Ribbon |
| 1451–1460 | 7 | Seed pod, Parcels, Frozen paper, Stitched seams, Paper slime, Ribbon |
| 1461–1470 | 6 | Seed pod, Parcels, Bubble wrap, Packing tape, Pneumatic mailbox, Foil seal |
| 1471–1480 | 6 | Seed pod, Parcels, Bubble wrap, Packing tape, Pneumatic mailbox, Foil seal |
| 1481–1490 | 7 | Cardboard crate, Foldgates, Overdue memo, Desk lamp, Repairs, Carbon sheet |
| 1491–1500 | 6 | Cardboard crate, Foldgates, Overdue memo, Desk lamp, Repairs, Carbon sheet |
| 1501–1510 | 6 | Glue, Secret pocket, Laminate, Petty cash safe, Copy machine, Scorch |
| 1511–1520 | 6 | Glue, Secret pocket, Laminate, Petty cash safe, Copy machine, Scorch |
| 1521–1530 | 7 | Paperwork, Moving strip, Sealed letter, Tool parcel, Pay stub, Security badge |
| 1531–1540 | 6 | Paperwork, Moving strip, Sealed letter, Tool parcel, Pay stub, Security badge |
| 1541–1550 | 6 | Ink blot, File cabinet, Corrugated wall, Turning gravity, Ribbon, Frozen paper |
| 1551–1560 | 7 | Ink blot, File cabinet, Corrugated wall, Turning gravity, Ribbon, Frozen paper |
| 1561–1570 | 6 | Wax seal, Bubble wrap, Stitched seams, Seed pod, Parcels, Pneumatic mailbox |
| 1571–1580 | 6 | Wax seal, Bubble wrap, Stitched seams, Seed pod, Parcels, Pneumatic mailbox |
| 1581–1590 | 6 | Wax seal, Foil seal, Packing tape, Carbon sheet, Foldgates, Overdue memo |
| 1591–1600 | 6 | Wax seal, Foil seal, Packing tape, Carbon sheet, Foldgates, Overdue memo |
| 1601–1610 | 6 | Paper slime, Desk lamp, Cardboard crate, Repairs, Petty cash safe, Copy machine |
| 1611–1620 | 7 | Paper slime, Desk lamp, Cardboard crate, Repairs, Petty cash safe, Copy machine |
| 1621–1630 | 6 | Rolltop desk, Glue, Scorch, Secret pocket, Laminate, Tool parcel |
| 1631–1640 | 6 | Rolltop desk, Glue, Scorch, Secret pocket, Laminate, Tool parcel |
| 1641–1650 | 6 | Rolltop desk, Paperwork, Pay stub, Sealed letter, Moving strip, Security badge |
| 1651–1660 | 7 | Rolltop desk, Paperwork, Pay stub, Sealed letter, Moving strip, Security badge |
| 1661–1670 | 6 | Ribbon, File cabinet, Corrugated wall, Turning gravity, Frozen paper, Ink blot |
| 1671–1680 | 6 | Ribbon, File cabinet, Corrugated wall, Turning gravity, Frozen paper, Ink blot |
| 1681–1690 | 6 | Element seal, Bubble wrap, Seed pod, Parcels, Pneumatic mailbox, Stitched seams |
| 1691–1700 | 6 | Element seal, Bubble wrap, Seed pod, Parcels, Pneumatic mailbox, Stitched seams |
| 1701–1710 | 6 | Element seal, Wax seal, Carbon sheet, Foldgates, Foil seal, Overdue memo |
| 1711–1720 | 7 | Element seal, Wax seal, Carbon sheet, Foldgates, Foil seal, Overdue memo |
| 1721–1730 | 6 | Cardboard crate, Packing tape, Desk lamp, Petty cash safe, Copy machine, Repairs |
| 1731–1740 | 6 | Cardboard crate, Packing tape, Desk lamp, Petty cash safe, Copy machine, Repairs |
| 1741–1750 | 6 | Paper slime, Scorch, Tool parcel, Glue, Secret pocket, Pay stub |
| 1751–1760 | 7 | Paper slime, Scorch, Tool parcel, Glue, Secret pocket, Pay stub |
| 1761–1770 | 6 | Paperwork, Laminate, Sealed letter, Moving strip, Rolltop desk, Security badge |
| 1771–1780 | 6 | Paperwork, Laminate, Sealed letter, Moving strip, Rolltop desk, Security badge |
| 1781–1790 | 7 | Ribbon, File cabinet, Corrugated wall, Turning gravity, Frozen paper, Ink blot |
| 1791–1800 | 6 | Ribbon, File cabinet, Corrugated wall, Turning gravity, Frozen paper, Ink blot |
| 1801–1810 | 6 | Ink press, Ink blot, Stitched seams, Pneumatic mailbox, Bubble wrap, Parcels |
| 1811–1820 | 6 | Ink press, Ink blot, Stitched seams, Pneumatic mailbox, Bubble wrap, Parcels |
| 1821–1830 | 7 | Ink press, Ink blot, Seed pod, Parcels, Foil seal, Overdue memo |
| 1831–1840 | 6 | Ink press, Ink blot, Seed pod, Parcels, Foil seal, Overdue memo |
| 1841–1850 | 5 | Time clock, Wax seal, Element seal, Carbon sheet, Foldgates, Desk lamp |
| 1851–1860 | 7 | Time clock, Wax seal, Element seal, Carbon sheet, Foldgates, Desk lamp |
| 1861–1870 | 6 | Time clock, Cardboard crate, Repairs, Petty cash safe, Copy machine, Packing tape |
| 1871–1880 | 6 | Time clock, Cardboard crate, Repairs, Petty cash safe, Copy machine, Packing tape |
| 1881–1890 | 7 | Glue, Pay stub, Secret pocket, Paper slime, Scorch, Tool parcel |
| 1891–1900 | 6 | Glue, Pay stub, Secret pocket, Paper slime, Scorch, Tool parcel |
| 1901–1910 | 6 | Binding contract, Paperwork, Rolltop desk, Security badge, Laminate, Sealed letter |
| 1911–1920 | 7 | Binding contract, Paperwork, Rolltop desk, Security badge, Laminate, Sealed letter |
| 1921–1930 | 6 | Binding contract, Frozen paper, Moving strip, File cabinet, Corrugated wall, Turning gravity |
| 1931–1940 | 6 | Binding contract, Frozen paper, Moving strip, File cabinet, Corrugated wall, Turning gravity |
| 1941–1950 | 5 | Side drawer, Ribbon, Stitched seams, Pneumatic mailbox, Bubble wrap, Parcels |
| 1951–1960 | 7 | Side drawer, Ribbon, Stitched seams, Pneumatic mailbox, Bubble wrap, Parcels |
| 1961–1970 | 6 | Side drawer, Ink blot, Foil seal, Overdue memo, Seed pod, Parcels |
| 1971–1980 | 6 | Side drawer, Ink blot, Foil seal, Overdue memo, Seed pod, Parcels |
| 1981–1990 | 7 | Wax seal, Ink press, Ink blot, Element seal, Foldgates, Desk lamp |
| 1991–2000 | 6 | Wax seal, Ink press, Ink blot, Element seal, Foldgates, Desk lamp |
| 2001–2010 | 6 | Cardboard crate, Carbon sheet, Time clock, Petty cash safe, Copy machine, Packing tape |
| 2011–2020 | 6 | Cardboard crate, Carbon sheet, Time clock, Petty cash safe, Copy machine, Packing tape |
| 2021–2030 | 6 | Glue, Repairs, Scorch, Tool parcel, Pay stub, Secret pocket |
| 2031–2040 | 6 | Glue, Repairs, Scorch, Tool parcel, Pay stub, Secret pocket |
| 2041–2050 | 6 | Paper slime, Sealed letter, Rolltop desk, Security badge, Paperwork, Binding contract |
| 2051–2060 | 7 | Paper slime, Sealed letter, Rolltop desk, Security badge, Paperwork, Binding contract |
| 2061–2070 | 6 | Staples, Ribbon, Laminate, Moving strip, File cabinet, Corrugated wall |
| 2071–2080 | 6 | Staples, Ribbon, Laminate, Moving strip, File cabinet, Corrugated wall |
| 2081–2090 | 7 | Staples, Turning gravity, Pneumatic mailbox, Bubble wrap, Stitched seams, Foil seal |
| 2091–2100 | 6 | Staples, Turning gravity, Pneumatic mailbox, Bubble wrap, Stitched seams, Foil seal |
| 2101–2110 | 6 | Frozen paper, Seed pod, Parcels, Side drawer, Overdue memo, Element seal |
| 2111–2120 | 6 | Frozen paper, Seed pod, Parcels, Side drawer, Overdue memo, Element seal |
| 2121–2130 | 7 | Double vault, Wax seal, Ink press, Ink blot, Foldgates, Desk lamp |
| 2131–2140 | 6 | Double vault, Wax seal, Ink press, Ink blot, Foldgates, Desk lamp |
| 2141–2150 | 6 | Double vault, Cardboard crate, Time clock, Copy machine, Packing tape, Carbon sheet |
| 2151–2160 | 6 | Double vault, Cardboard crate, Time clock, Copy machine, Packing tape, Carbon sheet |
| 2161–2170 | 6 | Glue, Petty cash safe, Repairs, Scorch, Tool parcel, Pay stub |
| 2171–2180 | 6 | Glue, Petty cash safe, Repairs, Scorch, Tool parcel, Pay stub |
| 2181–2190 | 6 | Desk magnet, Paper slime, Secret pocket, Sealed letter, Rolltop desk, Security badge |
| 2191–2200 | 6 | Desk magnet, Paper slime, Secret pocket, Sealed letter, Rolltop desk, Security badge |
| 2201–2210 | 6 | Desk magnet, Paperwork, Binding contract, Laminate, Ribbon, File cabinet |
| 2211–2220 | 7 | Desk magnet, Paperwork, Binding contract, Laminate, Ribbon, File cabinet |
| 2221–2230 | 6 | Bubble wrap, Corrugated wall, Moving strip, Turning gravity, Pneumatic mailbox, Staples |
| 2231–2240 | 6 | Bubble wrap, Corrugated wall, Moving strip, Turning gravity, Pneumatic mailbox, Staples |
| 2241–2250 | 6 | Frozen paper, Stitched seams, Foil seal, Side drawer, Parcels, Overdue memo |
| 2251–2260 | 7 | Frozen paper, Stitched seams, Foil seal, Side drawer, Parcels, Overdue memo |
| 2261–2270 | 6 | Ink blot, Element seal, Seed pod, Parcels, Desk lamp, Ink press |
| 2271–2280 | 6 | Ink blot, Element seal, Seed pod, Parcels, Desk lamp, Ink press |
| 2281–2290 | 7 | Wax seal, Foldgates, Double vault, Carbon sheet, Time clock, Copy machine |
| 2291–2300 | 6 | Wax seal, Foldgates, Double vault, Carbon sheet, Time clock, Copy machine |
| 2301–2310 | 6 | Stubborn crease, Cardboard crate, Packing tape, Pay stub, Petty cash safe, Repairs |
| 2311–2320 | 6 | Stubborn crease, Cardboard crate, Packing tape, Pay stub, Petty cash safe, Repairs |
| 2321–2330 | 6 | Stubborn crease, Glue, Scorch, Tool parcel, Rolltop desk, Sealed letter |
| 2331–2340 | 6 | Stubborn crease, Glue, Scorch, Tool parcel, Rolltop desk, Sealed letter |
| 2341–2350 | 5 | Itemized receipt, Paper slime, Secret pocket, Security badge, Binding contract, File cabinet |
| 2351–2360 | 7 | Itemized receipt, Paper slime, Secret pocket, Security badge, Binding contract, File cabinet |
| 2361–2370 | 6 | Itemized receipt, Paperwork, Desk magnet, Laminate, Ribbon, Moving strip |
| 2371–2380 | 6 | Itemized receipt, Paperwork, Desk magnet, Laminate, Ribbon, Moving strip |
| 2381–2390 | 7 | Staples, Corrugated wall, Turning gravity, Pneumatic mailbox, Bubble wrap, Foil seal |
| 2391–2400 | 6 | Staples, Corrugated wall, Turning gravity, Pneumatic mailbox, Bubble wrap, Foil seal |
| 2401–2410 | 6 | Cocoon, Frozen paper, Side drawer, Stitched seams, Overdue memo, Element seal |
| 2411–2420 | 6 | Cocoon, Frozen paper, Side drawer, Stitched seams, Overdue memo, Element seal |
| 2421–2430 | 7 | Cocoon, Ink blot, Ink press, Parcels, Desk lamp, Seed pod |
| 2431–2440 | 6 | Cocoon, Ink blot, Ink press, Parcels, Desk lamp, Seed pod |
| 2441–2450 | 5 | Redaction, Ink blot, Double vault, Copy machine, Wax seal, Foldgates |
| 2451–2460 | 7 | Redaction, Ink blot, Double vault, Copy machine, Wax seal, Foldgates |
| 2461–2470 | 6 | Redaction, Ink blot, Time clock, Pay stub, Petty cash safe, Repairs |
| 2471–2480 | 6 | Redaction, Ink blot, Time clock, Pay stub, Petty cash safe, Repairs |
| 2481–2490 | 6 | Cardboard crate, Carbon sheet, Packing tape, Stubborn crease, Rolltop desk, Tool parcel |
| 2491–2500 | 6 | Cardboard crate, Carbon sheet, Packing tape, Stubborn crease, Rolltop desk, Tool parcel |
| 2501–2510 | 6 | Glue, Scorch, Sealed letter, Binding contract, File cabinet, Secret pocket |
| 2511–2520 | 7 | Glue, Scorch, Sealed letter, Binding contract, File cabinet, Secret pocket |
| 2521–2530 | 6 | Paper slime, Security badge, Itemized receipt, Desk magnet, Moving strip, Paperwork |
| 2531–2540 | 6 | Paper slime, Security badge, Itemized receipt, Desk magnet, Moving strip, Paperwork |
| 2541–2550 | 6 | Ribbon, Laminate, Staples, Foil seal, Corrugated wall, Turning gravity |
| 2551–2560 | 7 | Ribbon, Laminate, Staples, Foil seal, Corrugated wall, Turning gravity |
| 2561–2570 | 6 | Paper shutter, Bubble wrap, Pneumatic mailbox, Overdue memo, Element seal, Frozen paper |
| 2571–2580 | 6 | Paper shutter, Bubble wrap, Pneumatic mailbox, Overdue memo, Element seal, Frozen paper |
| 2581–2590 | 7 | Paper shutter, Wax seal, Side drawer, Stitched seams, Seed pod, Parcels |
| 2591–2600 | 6 | Paper shutter, Wax seal, Side drawer, Stitched seams, Seed pod, Parcels |
| 2601–2610 | 6 | Ink blot, Cocoon, Ink press, Desk lamp, Foldgates, Double vault |
| 2611–2620 | 7 | Ink blot, Cocoon, Ink press, Desk lamp, Foldgates, Double vault |
| 2621–2630 | 6 | Court docket, Cardboard crate, Copy machine, Redaction, Ink blot, Time clock |
| 2631–2640 | 6 | Court docket, Cardboard crate, Copy machine, Redaction, Ink blot, Time clock |
| 2641–2650 | 6 | Court docket, Glue, Repairs, Petty cash safe, Tool parcel, Carbon sheet |
| 2651–2660 | 7 | Court docket, Glue, Repairs, Petty cash safe, Tool parcel, Carbon sheet |
| 2661–2670 | 6 | Paper slime, Pay stub, Rolltop desk, Packing tape, Sealed letter, Secret pocket |
| 2671–2680 | 6 | Paper slime, Pay stub, Rolltop desk, Packing tape, Sealed letter, Secret pocket |
| 2681–2690 | 6 | Shredder, Ribbon, Stubborn crease, Binding contract, File cabinet, Scorch |
| 2691–2700 | 6 | Shredder, Ribbon, Stubborn crease, Binding contract, File cabinet, Scorch |
| 2701–2710 | 6 | Shredder, Ribbon, Desk magnet, Security badge, Paperwork, Itemized receipt |
| 2711–2720 | 6 | Shredder, Ribbon, Desk magnet, Security badge, Paperwork, Itemized receipt |
| 2721–2730 | 7 | Staples, Moving strip, Laminate, Foil seal, Corrugated wall, Turning gravity |
| 2731–2740 | 6 | Staples, Moving strip, Laminate, Foil seal, Corrugated wall, Turning gravity |
| 2741–2750 | 6 | Frozen paper, Overdue memo, Element seal, Pneumatic mailbox, Bubble wrap, Paper shutter |
| 2751–2760 | 7 | Frozen paper, Overdue memo, Element seal, Pneumatic mailbox, Bubble wrap, Paper shutter |
| 2761–2770 | 6 | Wax seal, Seed pod, Parcels, Side drawer, Stitched seams, Cocoon |
| 2771–2780 | 6 | Wax seal, Seed pod, Parcels, Side drawer, Stitched seams, Cocoon |
| 2781–2790 | 7 | Cardboard crate, Ink press, Ink blot, Foldgates, Desk lamp, Double vault |
| 2791–2800 | 6 | Cardboard crate, Ink press, Ink blot, Foldgates, Desk lamp, Double vault |
| 2801–2810 | 6 | Chromatic lock, Glue, Redaction, Ink blot, Time clock, Copy machine |
| 2811–2820 | 7 | Chromatic lock, Glue, Redaction, Ink blot, Time clock, Copy machine |
| 2821–2830 | 6 | Chromatic lock, Paper slime, Repairs, Court docket, Tool parcel, Carbon sheet |
| 2831–2840 | 6 | Chromatic lock, Paper slime, Repairs, Court docket, Tool parcel, Carbon sheet |
| 2841–2850 | 6 | Paperwork, Petty cash safe, Pay stub, Sealed letter, Secret pocket, Packing tape |
| 2851–2860 | 6 | Paperwork, Petty cash safe, Pay stub, Sealed letter, Secret pocket, Packing tape |
| 2861–2870 | 6 | Unpaid overtime, Ribbon, Rolltop desk, Binding contract, Scorch, Shredder |
| 2871–2880 | 6 | Unpaid overtime, Ribbon, Rolltop desk, Binding contract, Scorch, Shredder |
| 2881–2890 | 7 | Unpaid overtime, Staples, File cabinet, Itemized receipt, Desk magnet, Corrugated wall |
| 2891–2900 | 6 | Unpaid overtime, Staples, File cabinet, Itemized receipt, Desk magnet, Corrugated wall |
| 2901–2910 | 6 | Frozen paper, Stubborn crease, Moving strip, Foil seal, Turning gravity, Overdue memo |
| 2911–2920 | 7 | Frozen paper, Stubborn crease, Moving strip, Foil seal, Turning gravity, Overdue memo |
| 2921–2930 | 5 | Audit notice, Bubble wrap, Security badge, Laminate, Paper shutter, Pneumatic mailbox |
| 2931–2940 | 6 | Audit notice, Bubble wrap, Security badge, Laminate, Paper shutter, Pneumatic mailbox |
| 2941–2950 | 6 | Audit notice, Wax seal, Seed pod, Parcels, Cocoon, Side drawer |
| 2951–2960 | 7 | Audit notice, Wax seal, Seed pod, Parcels, Cocoon, Side drawer |
| 2961–2970 | 6 | Cardboard crate, Element seal, Stitched seams, Ink press, Ink blot, Foldgates |
| 2971–2980 | 6 | Cardboard crate, Element seal, Stitched seams, Ink press, Ink blot, Foldgates |
| 2981–2990 | 7 | Glue, Desk lamp, Double vault, Redaction, Ink blot, Time clock |
| 2991–3000 | 6 | Glue, Desk lamp, Double vault, Redaction, Ink blot, Time clock |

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
