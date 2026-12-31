# Dept. of Matching Things — competitive design study

## Comparative design
- **Bejeweled 3:** elegant, distinct silhouettes and immediate cascade satisfaction; teach few rules and reward mastery. See https://bejeweled.wiki.gg/wiki/Gem
- **Candy Crush Saga:** varied blocker rules, collection and board-specific strategies; visual recognition and gradual teaching are essential. See https://candycrush.zendesk.com/hc/en-us/articles/211939685-Creating-and-combining-Special-Candies
- **Royal Kingdom:** visually independent power-up objects and boss/kingdom progression; distinct objects communicate that a special is not an ordinary item. See https://dreamgames.helpshift.com/hc/en/6-royal-kingdom-1676903479/faq/606-match-items/
- **Homescapes:** room restoration and task-driven progression provide motivation beyond boards; introduce complications rather than raising targets alone. See https://playrix.helpshift.com/hc/en/14-homescapes/
- **Gardenscapes:** thematic restoration and frequent visual payoff; obstacles and map progress should feel connected to the theme. See https://playrix.helpshift.com/hc/en/5-gardenscapes/

## Design identity
The matchable elements are symbols of a paper world. Power-ups are constructed paper contraptions. Obstacles are physical paper materials and mechanisms, not generic skins. The playing field is a living page: sections unfold, stitching tears, currents move, wind changes gravity, and damaged sheets are repaired. Reward the player for restoring a storybook and meeting companions; avoid a kingdom-management clone. Preserve familiar match-three rules so novelty has a low learning cost.


## Decisions in 1.0

| Design question | Implementation | What to watch in playtests |
| --- | --- | --- |
| Can a player identify a good move immediately? | Six distinct silhouettes. Five in the first twenty boards. Guided starts for all four power recipes. | How often do players spot the sixth element or confuse a special with a regular piece? |
| Can the player plan beyond the next match? | A once-per-board mirror swap, visible guardian countdown and optional companion charge. | Do players save a fold for a useful pair? Do they understand that a fold leaves the attack clock alone? |
| Do level changes matter? | A pocket can change a board’s shape. Seams constrain swaps. Delivery, restoration and rotating gravity each change the best place to make a match. | Where do players repeatedly open the rules, hesitate or abandon a board? |
| Does progress mean something? | Restore a ten-piece illustration per chapter, recruit five guardians, then resolve the missing ending in the sixth fight. | Do players read the book or immediately tap the next puzzle? |
| Can new players discover combos? | A level-eight setup, eight selectable power pairs and an unlimited practice board. | Can players predict the landing point and affected cells? |

## Balance checks

All 60 campaign layouts were solved without tools, companion bonuses, Book Fold or purchased moves. Average moves spent by chapter were 5.9, 10.1, 12.4, 14.0, 16.0 and 16.9. Guardian fights used 7, 12, 15, 16, 20 and 20 moves. The sample included all 30 layouts and 22 obstacle types.

The noisy solver won 448 out of 480 runs with 25% random legal actions. Its remaining moves use the game's one-turn simulation, which sees the results of refills. This benchmark is optimistic. The more useful next measurement is a fresh player's first-attempt performance with automatic hints turned off and standard companion choices.

The endless smoke test played through the first eighteen volumes and ninety distant levels. All 270 samples passed. This leaves untested procedural combinations. The editor allows deliberately unusual pairings and only guarantees startup and first-move checks for all 720 scenario/layout pairings.
