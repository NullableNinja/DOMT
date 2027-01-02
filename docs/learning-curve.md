# The learning curve for levels 1–1,000

Each new rule gets a level to itself. Two or three gentle boards use it right after, with at most one familiar rule. Then it joins the mix. The order and the reasons are in `docs/arrivals.md`, and the table is `dist/arrivals.mjs`.

- From level 11: two easy cases, a few normal ones, a close one and a breather.
- One rule on a board through level 17, two through level 100, and three after that.
- One showpiece in every fifty levels (148, 198, 248…) uses the whole cast.
- One hard file in every fifty levels (126, 176, 226…) is followed by a breather.
- Every twenty levels has a cast of four to six rules. Nothing else turns up, bosses included.
- A rule that stays away for 40 levels comes back with a one-line reminder.
- Players who unlocked a fold or met a rule under an older table keep it.

Levels up to 1,000 follow this plan. 

## What arrives when

| Level | New | Type | Practice |
| ---: | --- | --- | --- |
| 4 | Cardboard crate | Board rule | 5, 9 |
| 5 | Book Fold | Free fold |  |
| 12 | Bubble wrap | Board rule | 14, 16 |
| 24 | Parcels | Board rule | 25, 27 |
| 28 | Tear Away | Free fold |  |
| 42 | Packing tape | Board rule | 43, 44, 46 |
| 62 | Pneumatic mailbox | Board rule | 63, 64, 66 |
| 84 | Paper slime | Board rule | 85, 86, 88 |
| 94 | Accordion Fold | Free fold |  |
| 112 | Copy machine | Board rule | 113, 114, 116 |
| 142 | Ink blot | Board rule | 143, 144, 146 |
| 156 | Origami Fusion | Free fold |  |
| 172 | Stitched seams | Board rule | 173, 174, 178 |
| 204 | Petty cash safe | Board rule | 205, 206, 208 |
| 218 | Carbon Copy | Free fold |  |
| 236 | Frozen paper | Board rule | 237, 238, 242 |
| 272 | Moving paper strip | Board rule | 273, 274, 278 |
| 322 | Desk lamp | Board rule | 323, 324 |
| 374 | Tool parcel | Board rule | 375, 378 |
| 428 | Secret pocket | Board rule | 429, 432 |
| 482 | Overdue memo | Board rule | 484, 486 |
| 534 | Turning gravity | Board rule | 536, 538 |
| 586 | Glue | Board rule | 588, 592 |
| 638 | Foil seal | Board rule | 639, 642 |
| 692 | Corrugated wall | Board rule | 694, 696 |
| 746 | Foldgates | Board rule | 749, 752 |
| 802 | Ribbon | Board rule | 804, 806 |
| 856 | Scorch | Board rule | 858, 862 |
| 908 | Sealed letter | Board rule | 909, 912 |
| 956 | Paperwork | Board rule | 958, 962 |
| 1064 | Repairs | Board rule | 1066, 1068 |
| 1128 | Pay stub | Board rule | 1129, 1132 |
| 1192 | Laminate | Board rule | 1194, 1196 |
| 1304 | File cabinet | Board rule | 1306, 1308 |
| 1358 | Carbon sheet | Board rule | 1359, 1362 |
| 1408 | Security badge | Board rule | 1409, 1412 |
| 1454 | Seed pod | Board rule | 1456, 1458 |
| 1564 | Wax seal | Board rule | 1566, 1568 |
| 1628 | Rolltop desk | Board rule | 1629, 1632 |
| 1692 | Element seal | Board rule | 1694, 1696 |
| 1804 | Ink press | Board rule | 1806, 1808 |
| 1858 | Time clock | Board rule | 1859, 1862 |
| 1908 | Binding contract | Board rule | 1909, 1912 |
| 1954 | Side drawer | Board rule | 1956, 1958 |
| 2064 | Staples | Board rule | 2066, 2068 |
| 2128 | Double vault | Board rule | 2129, 2132 |
| 2192 | Desk magnet | Board rule | 2194, 2196 |
| 2304 | Stubborn crease | Board rule | 2306, 2308 |
| 2358 | Itemized receipt | Board rule | 2359, 2362 |
| 2408 | Cocoon | Board rule | 2409, 2412 |
| 2454 | Redaction | Board rule | 2456, 2458 |
| 2564 | Paper shutter | Board rule | 2566, 2568 |
| 2628 | Court docket | Board rule | 2629, 2632 |
| 2692 | Shredder | Board rule | 2694, 2696 |
| 2804 | Chromatic lock | Board rule | 2806, 2808 |
| 2868 | Unpaid overtime | Board rule | 2869, 2872 |
| 2934 | Audit notice | Board rule | 2936, 2938 |

## Rules on one board

| Levels | Average | Most |
| --- | ---: | ---: |
| 1–20 | 0.8 | 2 |
| 21–100 | 1.2 | 2 |
| 101–300 | 1.9 | 5 |
| 301–1000 | 2.0 | 6 |

## How it plays

These numbers come from 220,976 simulated plays, 200 on each level. The player sees the board, makes some mistakes and starts with Pip’s two extra moves. It never uses tools, folds or staff skills, so real players have a little more help. `docs/learning-curve.csv` has every level.

| Levels | Count | Wins | Lowest | Moves left | Share of budget | Wins with 3 or fewer left | Seconds |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1–10 | 10 | 96% | 91% | 4.2 | 32% | 40% | 38 |
| 11–40 | 30 | 90% | 79% | 5.3 | 28% | 32% | 60 |
| 41–100 | 60 | 86% | 61% | 4.8 | 25% | 37% | 64 |
| 101–300 | 200 | 83% | 56% | 4.5 | 22% | 42% | 71 |
| 301–500 | 200 | 81% | 56% | 4.5 | 22% | 41% | 74 |
| 501–700 | 200 | 82% | 59% | 4.7 | 22% | 39% | 78 |
| 701–900 | 200 | 81% | 56% | 4.6 | 22% | 40% | 77 |
| 901–1000 | 100 | 82% | 60% | 4.4 | 21% | 41% | 76 |

| Kind | Count | Wins | Lowest | Moves left | Share of budget | Wins with 3 or fewer left | Seconds |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Guided lessons | 5 | 97% | 96% | 4.2 | 29% | 38% | 42 |
| First appearance | 25 | 91% | 88% | 4.8 | 29% | 37% | 55 |
| Practice | 59 | 92% | 88% | 5.1 | 28% | 32% | 58 |
| Openers | 99 | 92% | 85% | 5.9 | 27% | 27% | 68 |
| Breathers | 97 | 92% | 86% | 5.0 | 28% | 33% | 60 |
| Normal | 483 | 82% | 67% | 4.7 | 21% | 39% | 78 |
| Peaks (slot 9) | 96 | 67% | 56% | 3.4 | 16% | 53% | 83 |
| Showpieces | 18 | 81% | 74% | 5.9 | 24% | 32% | 86 |
| Hard files | 18 | 63% | 56% | 3.3 | 16% | 55% | 87 |
| Bosses | 100 | 77% | 59% | 3.3 | 18% | 55% | 72 |

141 levels are more than five points outside their planned win range, or leave clearly more spare moves than planned. Two hundred plays can miss by three points through luck alone. Look at these first: 20 (86%, 3 left), 29 (82%, 7 left), 33 (80%, 8 left), 35 (82%, 6 left), 40 (86%, 3 left), 49 (82%, 6 left), 50 (85%, 4 left), 53 (82%, 7 left), 55 (75%, 8 left), 58 (76%, 5 left), 59 (82%, 5 left), 60 (89%, 4 left), 69 (64%, 3 left), 74 (76%, 2 left), 79 (65%, 4 left), 89 (61%, 3 left), 98 (90%, 7 left), 109 (57%, 2 left), 110 (86%, 4 left), 118 (82%, 6 left), 128 (75%, 3 left), 129 (71%, 3 left), 131 (91%, 9 left), 148 (83%, 14 left), 154 (85%, 3 left), 166 (74%, 2 left), 181 (89%, 7 left), 185 (67%, 6 left), 222 (77%, 8 left), 223 (76%, 6 left), 226 (56%, 3 left), 230 (77%, 3 left), 235 (69%, 2 left), 238 (93%, 14 left), 239 (64%, 3 left), 240 (87%, 4 left), 248 (81%, 4 left), 254 (80%, 7 left), 256 (67%, 4 left), 266 (73%, 3 left), 268 (88%, 6 left), 276 (69%, 2 left), 282 (74%, 5 left), 289 (59%, 2 left), 296 (80%, 8 left), 299 (59%, 2 left), 300 (81%, 4 left), 316 (87%, 5 left), 320 (59%, 2 left), 326 (62%, 8 left), 329 (57%, 3 left), 330 (69%, 4 left), 350 (75%, 6 left), 355 (80%, 5 left), 361 (93%, 13 left), 376 (65%, 3 left), 389 (58%, 2 left), 392 (89%, 4 left), 399 (59%, 3 left), 409 (60%, 4 left), 410 (74%, 5 left), 416 (82%, 5 left), 420 (64%, 2 left), 440 (74%, 5 left), 450 (89%, 4 left), 452 (84%, 6 left), 459 (58%, 4 left), 461 (88%, 14 left), 480 (80%, 5 left), 488 (86%, 6 left), 499 (56%, 6 left), 510 (84%, 4 left), 514 (89%, 6 left), 519 (66%, 3 left), 520 (70%, 4 left), 539 (64%, 4 left), 542 (85%, 5 left), 549 (59%, 4 left), 553 (82%, 11 left), 559 (66%, 4 left), 561 (85%, 8 left), 572 (82%, 7 left), 578 (83%, 4 left), 579 (60%, 4 left), 580 (87%, 5 left), 583 (71%, 4 left), 589 (79%, 5 left), 593 (72%, 4 left), 598 (81%, 5 left), 608 (86%, 6 left), 629 (59%, 2 left), 630 (62%, 2 left), 632 (85%, 8 left), 650 (86%, 5 left), 659 (80%, 3 left), 660 (62%, 4 left), 664 (83%, 5 left), 668 (78%, 5 left), 674 (68%, 5 left), 686 (79%, 6 left), 689 (72%, 3 left), 696 (91%, 7 left), 698 (74%, 13 left), 706 (70%, 3 left), 709 (68%, 4 left), 716 (81%, 6 left), 719 (56%, 4 left), 720 (76%, 4 left), 729 (57%, 3 left), 742 (86%, 6 left), 746 (96%, 6 left), 753 (84%, 4 left), 758 (72%, 5 left), 759 (73%, 4 left), 760 (80%, 3 left), 761 (91%, 15 left), 770 (80%, 5 left), 788 (86%, 6 left), 790 (84%, 4 left), 792 (82%, 4 left), 798 (82%, 4 left), 799 (71%, 4 left), 800 (78%, 4 left), 809 (73%, 4 left), 810 (67%, 3 left), 813 (87%, 5 left), 818 (71%, 4 left), 822 (71%, 4 left), 838 (88%, 5 left), 840 (80%, 4 left), 850 (81%, 5 left), 865 (81%, 5 left), 885 (73%, 4 left), 886 (71%, 5 left), 902 (78%, 8 left), 920 (66%, 4 left), 939 (70%, 6 left), 950 (81%, 7 left), 955 (73%, 2 left), 979 (67%, 4 left), 999 (68%, 4 left).

## Levels set by hand

About thirty levels from 49 to 289 got their moves or goals from full careers, where players have coworkers, equipment and streak powers. The player of this page has none of that and loses them more often. `docs/careers.csv` shows how they really go, and `curve-test.mjs` lists them. Do not refit their moves with `tune-curve.mjs`. Goals set by hand are in `amended` in `dist/curriculum.mjs`.

## Tuning it again

```sh
TUNE_DIR=/tmp/curve WORKERS=2 node tune-curve.mjs        # picks a deal, goal size and move budget for each level
node balance-test.mjs 200 /tmp/curve.json 1 1000       # plays every level 200 times
node curve-report.mjs /tmp/curve.json                  # writes this page
node curve-test.mjs                                    # checks the limits above
```

Dailies and endless cases still use the older boards.
