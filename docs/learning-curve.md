# The learning curve for levels 1–1,000

Each new rule gets a level to itself. Two or three gentle boards use it right after, with at most one familiar rule. Then it joins the mix. The order and the reasons are in `docs/arrivals.md`, and the table is `dist/arrivals.mjs`.

- One rule on a board through level 20, two through level 100, and three after that.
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
| 24 | Packing tape | Board rule | 25, 27 |
| 28 | Tear Away | Free fold |  |
| 42 | Pneumatic mailbox | Board rule | 43, 44, 46 |
| 62 | Paper slime | Board rule | 63, 64, 66 |
| 84 | Parcels | Board rule | 85, 86, 88 |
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
| 1–20 | 0.7 | 2 |
| 21–100 | 1.2 | 2 |
| 101–300 | 1.9 | 5 |
| 301–1000 | 2.5 | 6 |

## How it plays

These numbers come from 227,600 simulated plays, 200 on each level. The player sees the board, makes some mistakes and starts with Pip’s two extra moves. It never uses tools, folds or staff skills, so real players have a little more help. `docs/learning-curve.csv` has every level.

| Levels | Count | Wins | Lowest | Moves left | Share of budget | Wins with 3 or fewer left | Seconds |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1–10 | 10 | 97% | 91% | 4.3 | 32% | 37% | 39 |
| 11–40 | 30 | 91% | 80% | 4.3 | 26% | 40% | 54 |
| 41–100 | 60 | 80% | 61% | 4.5 | 22% | 43% | 68 |
| 101–300 | 200 | 81% | 50% | 4.7 | 23% | 39% | 74 |
| 301–500 | 200 | 83% | 56% | 4.7 | 22% | 39% | 76 |
| 501–700 | 200 | 83% | 50% | 4.7 | 22% | 38% | 75 |
| 701–900 | 200 | 82% | 57% | 4.8 | 22% | 37% | 78 |
| 901–1000 | 100 | 81% | 53% | 4.6 | 21% | 38% | 79 |

| Kind | Count | Wins | Lowest | Moves left | Share of budget | Wins with 3 or fewer left | Seconds |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Guided lessons | 5 | 97% | 96% | 4.2 | 29% | 38% | 42 |
| First appearance | 42 | 91% | 78% | 5.1 | 28% | 33% | 58 |
| Practice | 123 | 91% | 80% | 5.3 | 29% | 31% | 59 |
| Openers | 99 | 92% | 83% | 6.2 | 27% | 26% | 69 |
| Breathers | 82 | 92% | 82% | 4.8 | 27% | 36% | 59 |
| Normal | 414 | 81% | 65% | 4.6 | 21% | 39% | 78 |
| Peaks (slot 9) | 99 | 68% | 53% | 3.7 | 17% | 49% | 87 |
| Showpieces | 18 | 79% | 74% | 5.4 | 23% | 34% | 87 |
| Hard files | 18 | 58% | 50% | 2.9 | 14% | 60% | 82 |
| Bosses | 100 | 75% | 67% | 3.6 | 17% | 50% | 88 |

76 levels are more than five points outside their planned win range, or leave clearly more spare moves than planned. Two hundred plays can miss by three points through luck alone. Look at these first: 32 (80%, 4 left), 41 (84%, 3 left), 47 (82%, 3 left), 52 (72%, 4 left), 54 (69%, 5 left), 60 (78%, 3 left), 63 (90%, 16 left), 66 (84%, 6 left), 75 (66%, 3 left), 78 (71%, 4 left), 79 (77%, 4 left), 83 (65%, 5 left), 84 (78%, 9 left), 85 (80%, 6 left), 86 (84%, 4 left), 93 (68%, 5 left), 95 (78%, 5 left), 101 (85%, 5 left), 109 (53%, 4 left), 111 (91%, 18 left), 131 (91%, 17 left), 139 (68%, 7 left), 140 (74%, 4 left), 149 (60%, 4 left), 156 (71%, 3 left), 159 (73%, 4 left), 162 (72%, 7 left), 169 (63%, 4 left), 176 (63%, 3 left), 188 (78%, 7 left), 189 (71%, 5 left), 193 (85%, 8 left), 196 (74%, 10 left), 199 (70%, 7 left), 203 (84%, 5 left), 209 (57%, 3 left), 214 (74%, 5 left), 216 (83%, 6 left), 218 (72%, 5 left), 219 (67%, 3 left), 222 (73%, 5 left), 226 (50%, 2 left), 237 (89%, 7 left), 239 (60%, 3 left), 241 (83%, 6 left), 243 (73%, 2 left), 245 (71%, 4 left), 248 (92%, 7 left), 249 (73%, 4 left), 262 (69%, 5 left), 268 (69%, 4 left), 283 (84%, 5 left), 285 (70%, 6 left), 289 (68%, 4 left), 299 (73%, 4 left), 300 (74%, 4 left), 309 (65%, 4 left), 345 (78%, 11 left), 378 (92%, 10 left), 389 (74%, 5 left), 469 (65%, 7 left), 483 (87%, 6 left), 529 (69%, 6 left), 539 (71%, 6 left), 549 (69%, 4 left), 566 (84%, 7 left), 598 (83%, 6 left), 629 (66%, 6 left), 632 (80%, 5 left), 639 (65%, 5 left), 648 (81%, 13 left), 689 (63%, 6 left), 709 (66%, 4 left), 799 (67%, 4 left), 856 (79%, 12 left), 926 (53%, 4 left).

## Tuning it again

```sh
TUNE_DIR=/tmp/curve WORKERS=2 node tune-curve.mjs        # picks a deal, goal size and move budget for each level
node balance-test.mjs 200 /tmp/curve.json 1 1000       # plays every level 200 times
node curve-report.mjs /tmp/curve.json                  # writes this page
node curve-test.mjs                                    # checks the limits above
```

Dailies and endless cases still use the older boards.
