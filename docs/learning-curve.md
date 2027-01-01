# The learning curve for levels 1–1,000

Each new rule gets a level to itself. Two or three gentle boards use it right after, with at most one familiar rule. Then it joins the mix. Change the order in `dist/curriculum.mjs`.

- Up to two rules on a board through level 40, three through level 100, and four after that.
- One showpiece in every fifty levels (148, 198, 248…) uses five or six rules the player has known for a long time.
- One hard file in every fifty levels (126, 176, 226…) is followed by a breather.
- A rule comes back within 50 levels, so nobody has to learn it twice.
- Bosses attack only with rules the player has practiced.
- Folds have their own levels. Players who unlocked a fold under the old table keep it.

Folds sit at least three levels from a new rule, apart from the first two lessons (4 and 5). Twelve rules and five folds cannot all sit six levels apart before level 100.

## What arrives when

| Level | New | Type | Practice |
| ---: | --- | --- | --- |
| 4 | Cardboard crate | Board rule | 5, 9 |
| 5 | Book Fold | Free fold |  |
| 12 | Bubble wrap | Board rule | 14, 16 |
| 15 | Tear Away | Free fold |  |
| 18 | Pneumatic mailbox | Board rule | 19, 22 |
| 24 | Packing tape | Board rule | 25, 28 |
| 29 | Accordion Fold | Free fold |  |
| 33 | Paper slime | Board rule | 34, 35 |
| 42 | Parcels | Board rule | 43, 46, 48 |
| 51 | Petty cash safe | Board rule | 52, 53, 57 |
| 55 | Origami Fusion | Free fold |  |
| 58 | Stitched seams | Board rule | 59, 62, 64 |
| 66 | Copy machine | Board rule | 67, 68, 72 |
| 74 | Ink blot | Board rule | 75, 77, 79 |
| 78 | Carbon Copy | Free fold |  |
| 82 | Tool parcel | Board rule | 83, 84, 86 |
| 92 | Frozen paper | Board rule | 93, 94, 96 |
| 112 | Secret pocket | Board rule | 113, 114, 116 |
| 132 | Desk lamp | Board rule | 133, 134, 136 |
| 152 | Moving paper strip | Board rule | 153, 154, 156 |
| 172 | Foil seal | Board rule | 173, 174, 178 |
| 192 | File cabinet | Board rule | 193, 194, 196 |
| 212 | Repairs | Board rule | 213, 214, 216 |
| 234 | Overdue memo | Board rule | 235, 236, 238 |
| 252 | Foldgates | Board rule | 253, 254, 256 |
| 272 | Ribbon | Board rule | 273, 274, 278 |
| 292 | Turning gravity | Board rule | 293, 294, 296 |
| 314 | Sealed letter | Board rule | 315, 316, 318 |
| 334 | Pay stub | Board rule | 335, 336, 338 |
| 354 | Corrugated wall | Board rule | 355, 356, 358 |
| 374 | Seed pod | Board rule | 375, 377, 378 |
| 394 | Glue | Board rule | 395, 396, 397 |
| 414 | Carbon sheet | Board rule | 415, 416, 418 |
| 434 | Laminate | Board rule | 435, 436, 438 |
| 454 | Paperwork | Board rule | 455, 456, 458 |
| 474 | Security badge | Board rule | 475, 477, 478 |
| 494 | Ink press | Board rule | 495, 496, 497 |
| 513 | Side drawer | Board rule | 514, 515, 517 |
| 534 | Rolltop desk | Board rule | 535, 536, 538 |
| 554 | Staples | Board rule | 555, 556, 558 |
| 574 | Element seal | Board rule | 575, 577, 578 |
| 594 | Scorch | Board rule | 595, 596, 597 |
| 614 | Wax seal | Board rule | 615, 616, 618 |
| 634 | Cocoon | Board rule | 635, 636, 638 |
| 653 | Binding contract | Board rule | 654, 655, 657 |
| 674 | Paper shutter | Board rule | 675, 677, 678 |
| 694 | Double vault | Board rule | 695, 696, 697 |
| 713 | Shredder | Board rule | 714, 715, 717 |
| 734 | Stubborn crease | Board rule | 735, 736, 738 |
| 754 | Time clock | Board rule | 755, 756, 758 |
| 774 | Court docket | Board rule | 775, 777, 778 |
| 794 | Redaction | Board rule | 795, 796, 797 |
| 814 | Chromatic lock | Board rule | 815, 816, 818 |
| 842 | Itemized receipt | Board rule | 843, 844, 846 |
| 872 | Unpaid overtime | Board rule | 873, 874, 878 |
| 903 | Desk magnet | Board rule | 904, 905, 907 |
| 933 | Audit notice | Board rule | 934, 935, 937 |

## Rules on one board

| Levels | Average | Most |
| --- | ---: | ---: |
| 1–40 | 1.2 | 2 |
| 41–100 | 1.7 | 3 |
| 101–300 | 2.4 | 6 |
| 301–1000 | 2.5 | 6 |

## How it plays

These numbers come from 238,400 simulated plays, 200 on each level. The player sees the board, makes some mistakes and starts with Pip’s two extra moves. It never uses tools, folds or staff skills, so real players have a little more help. `docs/learning-curve.csv` has every level.

| Levels | Count | Wins | Lowest | Moves left | Share of budget | Wins with 3 or fewer left | Seconds |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1–10 | 10 | 97% | 91% | 4.3 | 32% | 37% | 39 |
| 11–40 | 30 | 91% | 87% | 4.4 | 27% | 38% | 52 |
| 41–100 | 60 | 86% | 68% | 4.8 | 24% | 36% | 69 |
| 101–300 | 200 | 83% | 58% | 4.5 | 23% | 41% | 73 |
| 301–500 | 200 | 83% | 56% | 4.7 | 22% | 39% | 76 |
| 501–700 | 200 | 83% | 50% | 4.7 | 22% | 38% | 75 |
| 701–900 | 200 | 82% | 57% | 4.8 | 22% | 37% | 78 |
| 901–1000 | 100 | 81% | 53% | 4.7 | 21% | 38% | 79 |

| Kind | Count | Wins | Lowest | Moves left | Share of budget | Wins with 3 or fewer left | Seconds |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Guided lessons | 5 | 97% | 96% | 4.2 | 29% | 38% | 42 |
| First appearance | 52 | 92% | 86% | 4.9 | 28% | 34% | 55 |
| Practice | 151 | 92% | 85% | 5.3 | 29% | 30% | 59 |
| Openers | 98 | 92% | 85% | 5.9 | 27% | 27% | 67 |
| Breathers | 81 | 92% | 86% | 4.9 | 27% | 35% | 59 |
| Normal | 381 | 81% | 73% | 4.6 | 21% | 39% | 79 |
| Peaks (slot 9) | 96 | 68% | 60% | 3.6 | 16% | 49% | 89 |
| Showpieces | 18 | 80% | 74% | 5.2 | 22% | 37% | 85 |
| Hard files | 18 | 59% | 50% | 3.0 | 14% | 59% | 85 |
| Bosses | 100 | 76% | 67% | 3.6 | 17% | 50% | 88 |

44 levels are more than five points outside their planned win range, or leave clearly more spare moves than planned. Two hundred plays can miss by three points through luck alone. Look at these first: 63 (79%, 5 left), 69 (68%, 5 left), 128 (83%, 11 left), 129 (75%, 5 left), 135 (78%, 11 left), 170 (80%, 4 left), 173 (91%, 17 left), 179 (70%, 3 left), 223 (78%, 4 left), 226 (62%, 3 left), 262 (80%, 4 left), 276 (63%, 5 left), 283 (80%, 6 left), 309 (65%, 4 left), 332 (84%, 5 left), 345 (78%, 11 left), 368 (78%, 4 left), 378 (92%, 10 left), 389 (74%, 5 left), 405 (81%, 6 left), 469 (65%, 7 left), 483 (82%, 5 left), 520 (78%, 3 left), 529 (65%, 6 left), 539 (63%, 4 left), 549 (69%, 4 left), 559 (71%, 4 left), 566 (84%, 7 left), 598 (83%, 6 left), 606 (85%, 5 left), 629 (70%, 7 left), 632 (83%, 6 left), 639 (66%, 6 left), 648 (81%, 13 left), 674 (93%, 8 left), 689 (63%, 6 left), 690 (82%, 4 left), 708 (77%, 7 left), 709 (66%, 4 left), 776 (57%, 4 left), 799 (67%, 4 left), 856 (79%, 12 left), 926 (53%, 4 left), 998 (79%, 5 left).

## Tuning it again

```sh
TUNE_DIR=/tmp/curve WORKERS=2 node tune-curve.mjs        # picks a deal, goal size and move budget for each level
node balance-test.mjs 200 /tmp/curve.json 1 1000       # plays every level 200 times
node curve-report.mjs /tmp/curve.json                  # writes this page
node curve-test.mjs                                    # checks the limits above
```

Dailies and endless cases still use the older boards.
