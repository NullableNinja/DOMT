# Card packs

![The pack, the cards turning over, a finished picture with a pack, and the Collection](card-packs.jpg)

Forty cards about the office, in eight sets of five. A pack holds four. Playing earns packs, doubles become paper scraps, and scraps buy any card the player picks. So everybody finishes.

## The promise

**Packs are only ever earned by playing. They are never sold: not for coins, not for gems, not for money. No text may suggest buying one.** Children play this. The chances stand on the page in plain words, no card is held back, nothing expires and no clock runs. The same promise is at the top of `cards.mjs`, and `cards-test.mjs` checks it.

## Rules

| Question | Answer |
| --- | --- |
| When does it start? | At the first quiet moment from level 28: on the map or between two levels. After an update never before the first level, and it counts as that visit's one piece of news (`visit.mjs`). Coworkers arrive at 22 and introductions keep six levels apart, so 20 was not free. Later introductions keep their distance from it too |
| What earns a pack? | A new boss with its finished picture (one moment, so one pack). Every 50th level: one more. Rank 8 of the week, which finishes the story. Rank 24, the last one |
| Why rank 8 as well? | About 146 boards in a week lead to rank 24. A regular player would never get a pack from the week |
| What about bosses beaten before? | They pay nothing, so nobody is flooded with packs |
| What is in a pack? | Four different cards. Of ten cards, about six have one star, three have two and one has three. Cards with the same stars are equally likely |
| A double? | One scrap for each star. Choosing a card costs ten scraps for each star |
| A finished set? | 50 to 80 coins, or one tool. All eight: 260 coins, two Scissors, a Crosscut, a Confetti |
| All forty? | The golden card box, which stands on the map with the other treasures. It changes nothing in a level |
| And then? | No more packs until the next collection |

## How long it takes

`node cards-report.mjs 2000`, with the real rules:

| New levels a week | Half are done after | Nine in ten | Slowest of 2000 | Packs |
| --- | --- | --- | --- | --- |
| 15 | 10.7 weeks | 12.7 | 16.0 | 31 |
| 25 | 7.4 weeks | 8.9 | 12.0 | 31 |
| 40 | 5.0 weeks | 6.3 | 8.0 | 31 |
| 60 | 3.6 weeks | 4.3 | 5.6 | 31 |
| 98 | 2.3 weeks | 2.9 | 3.6 | 31 |

It assumes every pack is opened and the scraps are saved for the dearest missing card. Weekly ranks are taken from the ladder's own number of boards.

## Where it is

- **HQ, My things, Collection:** packs, sets, scraps and how it works. The old collection is under it, as before. Below level 108 the page has only the cards.
- **Above Play on the map:** "A card pack", after everything else that can stand there.
- **News queue:** if that place is taken, a slip falls in once a visit, only on the map.
- **The finished picture** says "Card pack" beside what else the boss brought.

Apart from the welcome, a pack opens only when the player taps it. So it never comes between a win and the next level. The cards are saved before the paper moves. The opening takes 1.9 seconds after the tap. Any tap or key ends it. Three-star cards turn last, with a foil edge and one glint. A tap on an open card shows its funny line; in the Collection the line stands beside the card. In calm mode the cards are simply there and the sun rays stand still.

## The save

One new top-level field, from the first pack on:

`cards: {at, base, opened, scraps:[got, spent], books:{office:{have, paid}}}`

Packs earned are not stored. They are worked out from beaten bosses and weekly ranks, as gems are, so none can be paid twice. `validCards` checks every part, and `keepsCards` stops the cloud from replacing a copy with one that has less. Who finishes also gets `c-office` in `rewards.treasures`.

## Going back to a version without this

Tried with the code from just before this branch (2250666), by reading and writing a save with one pack and a finished one.

| | |
| --- | --- |
| Making or opening a backup, and the cloud | Refused: `cards` is an unknown field |
| The same with the changes below | Works, and the cards come back whole |

1. A **higher** version number than the one that wrote the save.
2. In `dist/transfer.mjs`: `cards` in `topKeys`, and `&&readsCards(s.cards)` in `validate` after `validFit(s)`:

```js
function readsCards(x){const n=v=>Number.isSafeInteger(v)&&v>=0;
 return x===undefined||isObject(x)&&Object.keys(x).sort().join()==='at,base,books,opened,scraps'&&n(x.at)&&n(x.base)&&n(x.opened)&&
  Array.isArray(x.scraps)&&x.scraps.length===2&&x.scraps.every(n)&&x.scraps[1]<=x.scraps[0]&&isObject(x.books)&&Object.keys(x.books).every(k=>/^[a-z]{2,20}$/.test(k))&&
  Object.values(x.books).every(b=>isObject(b)&&Object.keys(b).sort().join()==='have,paid'&&/^[01]{40}$/.test(b.have)&&/^[01]{8}$/.test(b.paid))}
```

3. In `dist/catalog.mjs`, in the list of treasures, next to `...HATCHED`: `{id:'c-office',name:'Golden card box',note:'All forty.'}` and `{id:'c-away',name:'Golden suitcase',note:'It packed itself.'}`. Without a drawing it shows as an empty stand.
4. In `canAdvance` in `dist/cloud.mjs`:

```js
if(a.cards&&!(b.cards&&b.cards.opened>=a.cards.opened&&b.cards.scraps.every((n,i)=>n>=a.cards.scraps[i])&&
 [...(a.cards.books.office?.have||'')].every((v,i)=>v==='0'||b.cards.books.office?.have[i]==='1')))return false;
```

**Best done first:** put steps 2 to 4 online in the release before.

## A new collection

Add a row to `BOOKS` in `card-data.mjs` with the month it starts, counted as in seasons. Add its keepsake drawing in `card-art.mjs`. Never move or remove a card: its place is its id in the save. Nothing closes: a player finishes the older one first, and brings at most three unopened packs along. Version 3.0 keeps collections it does not know, in the save, in backups and in the cloud. A new keepsake id must be in the treasure list of the version before; `c-away` for the second one already is.

## Art that would help

None is needed. Every card uses a drawing the game already has. In this order, painted ones would add the most:

1. **The eight three-star cards**, each boss in its odd situation with things around it: Stapler, Resting. Nibble at Lunch. Memo, Off Duty. Pearl Loses Count. Shredder, Full. Hoot Before Coffee. Byte’s Lunch. The CEO, Busy. Square, 512 pixels, webp, filled to the edges.
2. **The pack**, as a closed envelope and its torn top.
3. **Cards that use a board obstacle:** note, magnet, letter, crate, safe, copier, printer, clock, pod and desk.

Put the file in `dist/` and write `img:name.webp` in place of the art of that card. Nothing else changes.

Code: `card-data.mjs`, `cards.mjs` (rules), `cards-ui.mjs`, `card-art.mjs`, `cards.css`. Test: `cards-test.mjs`.
