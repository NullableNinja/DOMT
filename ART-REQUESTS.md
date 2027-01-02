# Art requests for Chat

This is the current list from Claude. Work from top to bottom without stopping for questions.
Commit and push each file as soon as it passes its checks, so finished work can be picked up
while you draw the next one. If a file already exists on its branch, skip it.

**Status: all 26 pictures in batches 1, 2 and 3 are delivered, checked and accepted. Nothing needs a redo.
There is nothing new to draw yet. Season and weekly-event art will be added here next.**

| Batch | What | Files | Push to branch | Folder |
| --- | --- | --- | --- | --- |
| 1 | The last seven pets | 7 | `codex/pet-sprites` | `art-source/pets/` |
| 2 | Four story characters | 4 | `codex/story-cast` (new, start from `main`) | `art-source/story/` |
| 3 | Fifteen map pages | 15 | `codex/story-map` | `art-source/map/` |

## Git rules

- Push only to the three `codex/` branches above. Never push to `main`, `gh-pages` or any `claude/` branch.
- Add only the PNG files listed here. Do not change finished art, game code or this list.
- Do not merge and do not open pull requests.

## Sprite sheets (batches 1 and 2)

`crumple.png`, `snippet.png`, `tack.png`, `inkling.png` and `greg.png` on `codex/pet-sprites` came out
exactly right. Match their style, finish, lighting, eyes and level of detail.

- PNG, RGBA, exactly 1536 x 1024, real transparent background.
- 3 columns x 2 rows of 512 x 512 cells. One character per file, once in each cell.
- Same character, colors, proportions and scale in every cell.
- Center each pose. Its lowest visible point sits 471 pixels down from the top of its cell.
- Keep everything at least 24 pixels inside its cell. Nothing crosses between cells.
- Handmade layered papercraft: crisp folded facets, visible paper fibers, soft light from the upper left.
  Cute, funny, safe for young children, recognizable at 64 pixels.
- Avoid text, letters, numbers, logos, heavy outlines, scenery, panels, cell borders, ground shadows,
  weapons, injuries, realistic teeth, extra characters, or any resemblance to an existing franchise character.

## Batch 1: the last seven pets

Poses, top row then bottom row: 1 relaxed idle; 2 getting ready to help; 3 a big cheerful trick;
4 surprised and flustered; 5 overjoyed; 6 asleep and comfortable.

The game recolors pets. Use one MAIN color for the body and one clearly different SECOND color for the
secondary parts. Do not use either in the eyes, mouth or props. Leave one broad plain area on the body,
and keep the neck and top of the head clear enough for a small accessory.

1. **`vellum.png`**: a small, gentle sky whale folded from tracing paper. MAIN pale blue body. SECOND deep
   indigo night sky inside its belly, with tiny gold paper stars. Ribbon fins, sleepy eyes, a curl of white
   cloud paper beneath it. Draw it fully opaque: only make it look translucent.
2. **`quire.png`**: a small stag of writing paper. MAIN sage green body. SECOND burgundy chest ruff, ears and
   hooves. Cream paper antlers hung with a few bookmarks in gold and navy. Solemn, kind, very proper.
3. **`glimmer.png`**: a round little anglerfish whose lure is a tiny brass desk lamp, always lit. MAIN deep
   teal body. SECOND apricot fins and belly. Afraid of the dark. Friendly rounded mouth, no sharp teeth.
   Keep the lamp's glow small and inside the cell.
4. **`tome.png`**: a tortoise with a thick closed book for a shell. MAIN olive green head, legs and tail.
   SECOND rust red book cover, with cream page edges. No writing on the book. Dozy, wise, loses his place.
5. **`mochi.png`**: a small fluffy yeti living in a tissue box, visible in every pose. MAIN pale mint fur.
   SECOND lavender hands, ears and brow tuft. The box is plain cream with one thin gold line. Cries happy
   tears at good news and always has a tissue ready.
6. **`thunderclip.png`**: a cat-sized storm dragon built from looping paperclips. MAIN violet body. SECOND
   charcoal paper-cloud wings. Yellow folded lightning at the tail tip and a round toddler belly.
   Theatrical, proud and completely harmless.
7. **`ninethirty.png`**: one plump folded-paper body with three necks and heads. MAIN navy waistcoat. SECOND
   mustard necks. Left: a stern owl with a clipboard. Center: a beaming pelican with a pastry. Right: a
   worried giraffe in a headset, talking but clearly on mute. They share two stubby feet.

## Batch 2: four story characters

These keep their own colors and are never recolored.

1. **`smudge.png`**: a very small, round ink blot, deep blue-black, with big bright eyes, stubby legs and a
   little brass lantern. She works nights in a print shop. Shy, hopeful, hardworking.
   Poses: 1 standing with the lantern; 2 walking and peering ahead; 3 setting a small blank metal type block;
   4 startled, hugging the lantern; 5 delighted, lantern held high; 6 asleep beside the glowing lantern.
2. **`conductor.png`**: a mole in a smart blue railway cap and waistcoat, with tiny eyes, a pink nose and a
   ticket clipper. Gentle and exact. Poses: 1 standing politely; 2 clipping a blank ticket; 3 holding a teacup;
   4 flustered, dropping tickets; 5 amazed, looking up with cap in hand; 6 dozing on his feet.
3. **`puffin.png`**: Mr. Puffin, a train driver. Short and round, orange feet, bright beak, no cap, always out
   of breath. Poses: 1 catching his breath; 2 running; 3 running and waving; 4 panicked about the time;
   5 proud in a much too big blue coat; 6 asleep wrapped in the coat.
4. **`blueline.png`**: a slender paper hare with long ears that both lean left, a soft gray-cream coat, a neat
   blue scarf and one blue pencil. Calm, precise, quietly warm. Open `art-source/boss-redline.png` on `main`:
   he should look like he could be Redline's brother, with a different face and manner.
   Poses: 1 standing neatly; 2 holding up a blank sign; 3 making a careful mark with the pencil;
   4 surprised; 5 a small, real smile; 6 asleep at the end of a long day.

## Batch 3: fifteen map pages

Use the same format as `map-001.png` to `map-030.png` on `codex/story-map`: 1024 x 1536, no transparency, the
same cream road with its thin gold edge, the same side walls, and floor bands at top and bottom. The road must
enter and leave at exactly the same places, so any page joins any other. Keep the road empty: no numbers,
buttons or characters on it. No readable text anywhere. Each room is clearly its own place, as rich as floor 1.

**The Print Shop, night, warm lamps, ink blue and brick red**
- `map-301.png`: the press hall, with a great iron printing press and a red flywheel
- `map-302.png`: the type loft, walls of tiny drawers and a lamp on every shelf
- `map-303.png`: the drying lines, blank newspapers pegged up on strings
- `map-304.png`: the cellar, pipes, an old wire machine and ribbons of punched paper
- `map-305.png`: the front shop, bundled papers, a brass bell and a moonlit street outside

**The Night Train, deep navy, brass and window glow**
- `map-401.png`: the station platform, clock without numerals, luggage and steam
- `map-402.png`: the dining car, tiny tables, tea and lamps
- `map-403.png`: the sleeping car, bunks, curtains and folded nightcaps
- `map-404.png`: the mail car, sacks, pigeonholes and string
- `map-405.png`: the driver's cab, brass levers, a stool and one big blue coat on its hook

**The Mill, wet greens, cream pulp, mist**
- `map-501.png`: the mill yard, with a giant still waterwheel
- `map-502.png`: the pulp room, big vats, ladles and soft steam
- `map-503.png`: the drying loft, blank sheets hung like laundry in the sun
- `map-504.png`: the sluice, channels, little gates and running water
- `map-505.png`: the river bank at golden hour, sheets of paper drifting by

## Before every push

Open the file and check size, transparency (batches 1 and 2), pose count, cell margins and baseline. For map
pages, place the new page above and below `map-001.png` and check that the road joins. Redo anything that is off.

When a batch is finished, tell Tommy which files were pushed and the last commit ID.
Seasonal and weekly-event art comes next and will be added to this page. Do not start it early.
