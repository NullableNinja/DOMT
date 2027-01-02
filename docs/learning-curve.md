# The learning curve for levels 1–1,000

Each new rule gets a level to itself. Two or three gentle boards use it right after, with at most one familiar rule. Then it joins the mix. The order and the reasons are in `docs/arrivals.md`, and the table is `dist/arrivals.mjs`.

- From level 11: two easy cases, a few normal ones, a close one and a breather.
- One rule on a board through level 17, two through level 100, and three after that.
- One showpiece in every fifty levels (148, 198, 248…) uses the whole cast.
- One hard file in every fifty levels (126, 176, 226…) is followed by a breather.
- Every twenty levels has a cast of four or five rules. Nothing else turns up, bosses included.
- A rule that stays away for 40 levels comes back with a one-line reminder.
- Players who unlocked a fold or met a rule under an older table keep it.

Levels up to 300 follow this plan. Levels 301–1,000 still have their older boards, with up to four rules each, and use rules this table only teaches later. They come next.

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
| 322 | Desk lamp | Board rule | 323, 324, 328 |
| 374 | Tool parcel | Board rule | 375, 377, 378 |
| 428 | Secret pocket | Board rule | 429, 432, 434 |
| 482 | Overdue memo | Board rule | 483, 484, 486 |
| 534 | Turning gravity | Board rule | 535, 536, 538 |
| 586 | Glue | Board rule | 587, 588, 592 |
| 638 | Foil seal | Board rule | 639, 642, 644 |
| 692 | Corrugated wall | Board rule | 693, 694, 696 |
| 746 | Foldgates | Board rule | 747, 749, 752 |
| 802 | Ribbon | Board rule | 803, 804, 806 |
| 856 | Scorch | Board rule | 857, 858, 862 |
| 908 | Sealed letter | Board rule | 909, 912, 914 |
| 956 | Paperwork | Board rule | 957, 958, 962 |
| 1064 | Repairs | Board rule | 1065, 1066, 1068 |
| 1128 | Pay stub | Board rule | 1129, 1132, 1134 |
| 1192 | Laminate | Board rule | 1193, 1194, 1196 |
| 1304 | File cabinet | Board rule | 1305, 1306, 1308 |
| 1358 | Carbon sheet | Board rule | 1359, 1362, 1364 |
| 1408 | Security badge | Board rule | 1409, 1412, 1414 |
| 1454 | Seed pod | Board rule | 1455, 1456, 1458 |
| 1564 | Wax seal | Board rule | 1565, 1566, 1568 |
| 1628 | Rolltop desk | Board rule | 1629, 1632, 1634 |
| 1692 | Element seal | Board rule | 1693, 1694, 1696 |
| 1804 | Ink press | Board rule | 1805, 1806, 1808 |
| 1858 | Time clock | Board rule | 1859, 1862, 1864 |
| 1908 | Binding contract | Board rule | 1909, 1912, 1914 |
| 1954 | Side drawer | Board rule | 1955, 1956, 1958 |
| 2064 | Staples | Board rule | 2065, 2066, 2068 |
| 2128 | Double vault | Board rule | 2129, 2132, 2134 |
| 2192 | Desk magnet | Board rule | 2193, 2194, 2196 |
| 2304 | Stubborn crease | Board rule | 2305, 2306, 2308 |
| 2358 | Itemized receipt | Board rule | 2359, 2362, 2364 |
| 2408 | Cocoon | Board rule | 2409, 2412, 2414 |
| 2454 | Redaction | Board rule | 2455, 2456, 2458 |
| 2564 | Paper shutter | Board rule | 2565, 2566, 2568 |
| 2628 | Court docket | Board rule | 2629, 2632, 2634 |
| 2692 | Shredder | Board rule | 2693, 2694, 2696 |
| 2804 | Chromatic lock | Board rule | 2805, 2806, 2808 |
| 2868 | Unpaid overtime | Board rule | 2869, 2872, 2874 |
| 2934 | Audit notice | Board rule | 2935, 2936, 2938 |

## Rules on one board

| Levels | Average | Most |
| --- | ---: | ---: |
| 1–20 | 0.8 | 2 |
| 21–100 | 1.2 | 2 |
| 101–300 | 1.9 | 5 |
| 301–1000 | 2.5 | 6 |

## How it plays

These numbers come from 259,176 simulated plays, 200 on each level. The player sees the board, makes some mistakes and starts with Pip’s two extra moves. It never uses tools, folds or staff skills, so real players have a little more help. `docs/learning-curve.csv` has every level.

| Levels | Count | Wins | Lowest | Moves left | Share of budget | Wins with 3 or fewer left | Seconds |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1–10 | 10 | 96% | 91% | 4.2 | 32% | 40% | 38 |
| 11–40 | 30 | 91% | 79% | 5.3 | 28% | 31% | 60 |
| 41–100 | 60 | 86% | 61% | 4.9 | 25% | 37% | 64 |
| 101–300 | 200 | 83% | 56% | 4.5 | 22% | 42% | 71 |
| 301–500 | 200 | 83% | 56% | 4.7 | 23% | 39% | 74 |
| 501–700 | 200 | 83% | 50% | 4.7 | 23% | 38% | 73 |
| 701–900 | 200 | 83% | 57% | 4.8 | 22% | 37% | 76 |
| 901–1000 | 100 | 82% | 53% | 4.6 | 21% | 39% | 77 |

| Kind | Count | Wins | Lowest | Moves left | Share of budget | Wins with 3 or fewer left | Seconds |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Guided lessons | 5 | 97% | 96% | 4.2 | 29% | 38% | 42 |
| First appearance | 42 | 92% | 87% | 5.1 | 29% | 32% | 57 |
| Practice | 123 | 92% | 85% | 5.3 | 28% | 31% | 60 |
| Openers | 99 | 92% | 85% | 6.0 | 27% | 26% | 68 |
| Breathers | 82 | 92% | 86% | 4.9 | 27% | 34% | 60 |
| Normal | 413 | 82% | 67% | 4.7 | 21% | 39% | 78 |
| Peaks (slot 9) | 100 | 68% | 57% | 3.6 | 16% | 50% | 86 |
| Showpieces | 18 | 80% | 74% | 6.1 | 24% | 31% | 90 |
| Hard files | 18 | 59% | 50% | 2.8 | 14% | 60% | 82 |
| Bosses | 100 | 81% | 68% | 3.5 | 20% | 52% | 71 |

97 levels are more than five points outside their planned win range, or leave clearly more spare moves than planned. Two hundred plays can miss by three points through luck alone. Look at these first: 20 (86%, 3 left), 29 (82%, 7 left), 33 (80%, 8 left), 35 (87%, 7 left), 40 (86%, 3 left), 43 (90%, 8 left), 49 (82%, 6 left), 50 (85%, 4 left), 53 (82%, 7 left), 55 (75%, 8 left), 58 (76%, 5 left), 59 (73%, 4 left), 60 (89%, 4 left), 69 (64%, 3 left), 74 (76%, 2 left), 79 (65%, 4 left), 89 (61%, 3 left), 98 (90%, 7 left), 109 (57%, 2 left), 110 (86%, 4 left), 118 (82%, 6 left), 128 (75%, 3 left), 129 (58%, 2 left), 131 (91%, 9 left), 148 (83%, 14 left), 152 (88%, 6 left), 154 (85%, 3 left), 166 (74%, 2 left), 181 (89%, 7 left), 185 (67%, 6 left), 222 (77%, 8 left), 223 (76%, 6 left), 226 (56%, 3 left), 230 (77%, 3 left), 235 (69%, 2 left), 238 (93%, 14 left), 239 (64%, 3 left), 240 (87%, 4 left), 248 (84%, 5 left), 254 (80%, 7 left), 256 (67%, 4 left), 266 (73%, 3 left), 268 (88%, 6 left), 276 (69%, 2 left), 282 (74%, 5 left), 289 (59%, 2 left), 296 (80%, 8 left), 299 (59%, 2 left), 300 (81%, 4 left), 309 (65%, 4 left), 310 (86%, 4 left), 330 (75%, 4 left), 340 (84%, 5 left), 345 (78%, 11 left), 350 (83%, 7 left), 370 (88%, 4 left), 378 (92%, 10 left), 389 (74%, 5 left), 390 (76%, 4 left), 420 (90%, 5 left), 430 (86%, 4 left), 450 (88%, 6 left), 460 (88%, 4 left), 469 (65%, 7 left), 483 (87%, 6 left), 520 (84%, 4 left), 529 (69%, 6 left), 530 (82%, 4 left), 539 (71%, 6 left), 540 (91%, 4 left), 549 (69%, 4 left), 566 (84%, 7 left), 590 (86%, 5 left), 598 (83%, 6 left), 629 (66%, 6 left), 632 (80%, 5 left), 639 (65%, 5 left), 648 (81%, 13 left), 650 (86%, 7 left), 689 (63%, 6 left), 690 (79%, 3 left), 709 (66%, 4 left), 710 (83%, 5 left), 720 (85%, 4 left), 750 (81%, 5 left), 760 (84%, 5 left), 790 (81%, 4 left), 799 (67%, 4 left), 810 (77%, 4 left), 820 (82%, 4 left), 856 (79%, 12 left), 880 (87%, 5 left), 900 (86%, 5 left), 910 (90%, 4 left), 926 (53%, 4 left), 950 (78%, 6 left), 1000 (85%, 4 left).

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
