# Profiles: who's playing?

Up to six people on one device, each with a whole game of their own. It needs no account and no network.
The sign-in for grown-ups is a second step, see [Part 2](#part-2-the-grown-up-account).

## What a player sees

- **Alone:** one row in Settings, "Add another player". Nothing else, and nothing is written.
- **Two or more:** the face of whoever plays sits on the map under the gear. Tap it, tap another face: switched.
- The game asks "Who's playing?" by itself when nobody has played for 20 minutes (`AGAIN` in `dist/people.mjs`), at the start or when it comes back to the front. Never during a move.
- Twelve faces, each taken by one person only, so that somebody who cannot read still finds their own. A nickname is optional. Without one, the name of the face is shown.
- Removing asks twice. The game stays on the device for 30 days and comes back under "Change or remove". After that it is deleted at the next start.

## Keys

| Key | Whose |
| --- | --- |
| `unfolded-save-v1` | The first person. The save that was always there, never moved, renamed or copied |
| `unfolded-save-v1` + `-recovery` `-backup` `-notes` `-sync-v1` `-code-v1` `-safe-v1` `-place-v1` `-repairs-v1` | The first person, as before |
| `unfolded-save-v1~<id>` and the same endings | Everybody else. The id is 8 random characters |
| `unfolded-news-v1` `unfolded-page-v1` `unfolded-season-v1` `unfolded-shape-v1` | The first person. For others with `~<id>` behind |
| `unfolded-people-v1` | The device: `{v, on, seen, people: [{id, face, name, at, gone?}]}` |
| `unfolded-save-v1-stats-v1` `unfolded-save-v1-tally-v1` | The device, as before. A family counts as one visitor, and a grown-up who turned the totals off has turned them off for everybody |

There are no new fields in the save. The list holds no progress. If it is lost or broken, everybody is found again by their save keys; only nicknames and chosen faces are gone.

**Switching** saves first. If that fails (full disk), nobody is switched and the save page opens. Then the list notes who plays and the page loads again, so nothing of one person is left in memory for the next. A page belongs to one person until it loads again, so two tabs can be two people.

New modules with a small memory of their own must ask for their key: `slot('unfolded-something-v1')` from `dist/people.mjs`. `people-test.mjs` fails otherwise.

## Way back to an older version

An older version reads `unfolded-save-v1` only. It opens the first person's game exactly as it stands, half played board included. It does not show the others and does not touch their keys. When the new version returns, everybody is there again. Checked in a browser with `node tools/people-check.cjs dist <older dist>`.

If the first person was removed more than 30 days ago, an older version finds no save and starts a new game. The new version then lists that game as one more player.

## Known limits

- The browser gives all games together about 5 million characters. A new player is only added if 400,000 are free.
- Safari may delete what a site has stored after seven days without a visit, for every player at once. Installing the game or a cloud copy helps.
- Profiles are not locked. Anybody with the device can open any of them.
- Save codes work as before, one for each person.
