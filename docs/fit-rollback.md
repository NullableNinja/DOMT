# Going back to a version without the office

The office keeps one new field in the save:

`fit: {spots, day}`. `spots` has one digit for each finished world: 0 bare, 1 or 2 the design that stands there. `day` is the last reopening and may be missing. The first three spots of floors 1 to 6 are not in it. They stay in `extras.rooms`, which every version reads.

## What 2.9.1 and 2.9.3 do with such a save

Tried with the code of both, January 2027: in a browser with a half-played board at levels 52, 151 and 1,594, and the cloud with the real SQL of `cloud/public-schema.sql` in a local PostgreSQL.

| | Result |
| --- | --- |
| Opening and playing | Works, under a higher number. The half-played board, coins and streak stay. The field stays in the save, and nobody reads it |
| Keeping progress, if the old version itself is put back online | **Stops.** A lower version number than the one that wrote the save may not write over it |
| Making a backup file | Refused: `fit` is an unknown field |
| Opening a backup that has `fit` | Refused, even when `spots` is empty |
| Cloud | Refuses the save, so it stops with a message. Nothing is overwritten |

Visiting HQ once is enough to write `fit`, so after a day nearly every save has it.

## What a way back needs

1. **A higher number.** Put the old code online as a new version, for example 2.9.4 after 2.9.3. Never the old number again.
2. **The field on the list.** Add `fit` to `topKeys` in `dist/transfer.mjs`.
3. **A small check**, called in `validate` next to `validCocoa(s)`:

```js
function readsFit(x){return x===undefined||isObject(x)&&Object.keys(x).every(k=>k==='spots'||k==='day')&&
 typeof x.spots==='string'&&/^[012]{0,1000}$/.test(x.spots)&&(x.day===undefined||Number.isSafeInteger(x.day)&&x.day>0)}
```

4. **The cloud rule**, in `canAdvance` in `dist/cloud.mjs`, so that no copy without the furniture replaces one that has it:

```js
if([...(a.fit?.spots||'')].some((v,w)=>v!=='0'&&(b.fit?.spots?.[w]||'0')==='0'))return false;
```

Steps 2 and 3 were tried on 2.9.1: it then writes and reads these backups. Do not delete or empty `fit` on the way back. People paid coins for it.

**Best done first:** put steps 2 to 4 online in the release before the office. Then every device can read the field before anybody has one, and a way back is ready. The branch `claude/fit-prep` is exactly this on 2.9.3. With it a save with furniture goes into backups and the cloud and comes back whole, and a copy without the furniture stops with a conflict.

## What players would notice

Lights, desks and showpieces on floors 1 to 6 stay. Paint, reopenings and everything from floor 7 up are out of sight and come back with the office. Coins stay as they are: nothing is paid back or charged twice. HQ may be locked again below level 68. Spots bought in the old studio meanwhile are kept, because both versions use `extras.rooms`.
