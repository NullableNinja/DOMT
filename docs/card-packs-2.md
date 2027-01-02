# The second card collection: Out of Office

![All forty cards, and the Collection in February](card-packs-2.jpg)

Trips, mail and holiday photos of the coworkers. Forty cards in eight sets, with the same rules, chances, prizes and promise as the first: see [card-packs.md](card-packs.md). Packs are earned by playing and never sold.

## When

| Who | What happens |
| --- | --- |
| Everybody, before 1 February 2027 | Nothing. The date is `from` in `card-data.mjs` |
| The first collection is finished already | It starts in February. At most three packs that piled up in between come along |
| The first one is finished later | The second starts at once, and every pack won by then stays |
| Still busy with the first | It goes on as before. Packs fill the older collection first, so nobody misses a card |

Once the second has begun, two tabs on the Collection page switch between them. Prizes of the first can still be collected, and a red dot says so. Scraps that are left carry over. There is no new card about it on the map: the first pack says "New collection".

## The save

The same field, `cards`, with `books.away` beside `books.office`, and the keepsake `c-away`. **Version 3.0 must contain commit 2364cc2** of `claude/card-packs`. With it, 3.0 reads and keeps such a save. The version before that commit (2652774) refuses it and drops all cards at the start.

## The pictures

No art was ordered.

- **Eight three-star cards** are holiday photos: a boss pose in front of a painted storybook world.
- **Six postcards** are crops of paintings the game has.
- **Nine cards** use objects the game has.
- **Seventeen** are drawn in code, in `card-draw.mjs`. That file is fetched with the first card that needs it, not at the start. So is the furniture of HQ.

## Wish list for the art queue

Nothing waits for these. In order of what they would add:

1. **Eight painted holiday photos**, 512 x 512, webp, filled to the edges, no text. Today the boss poses come from fights, so props and clothes are missing:

| Card | Picture |
| --- | --- |
| Boximus Unpacks | On a picnic blanket, lifting a small box out of a bigger one |
| Socks in Sandals | The Sock Collector at the beach, a sandal over every sock |
| Pep Takes Off | Cheeks full of air, floating past a hot-air balloon |
| Stampede Goes Hiking | With a tiny backpack, through a fence that was there a moment ago |
| Karen Relaxes | In a deck chair with a clipboard, not relaxed |
| Dusty Sees the Light | In the forest at night, nose against a lantern |
| Emberfold on Ice | On ice skates in a puddle, next to a carrot and two buttons |
| The Auditor’s Day Off | Counting snowflakes with a magnifying glass |

2. **Two or three more places** in the style of `worlds.webp`: a beach, a harbor, a railway station. The photos share four backgrounds today.
3. **A pack of its own**, for example an airmail envelope with a striped edge.

To use one, put the file in `dist/` and write `img:name.webp` in place of that card's art.
