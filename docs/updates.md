# How a new version reaches a player

The game keeps a whole copy of itself on the device (a service worker and its cache). A new release is downloaded
beside it and then waits. Until 3.0 it waited until every tab of the game was closed, and nobody knows that. From
3.0.2 on:

| When | What happens |
| --- | --- |
| A start or a refresh, and a new version is waiting | The old worker answers with a small page (`loading/door.html`). It tells the waiting one to take over and loads once more. The game has not loaded anything by then. |
| Somebody is playing | On the map the slip above the red button reads "New version ready · Update". In Settings the same line stands over the version number. Never over a board. A press saves, takes over, loads again and goes back to the same screen or board. |
| The page is looked at again, or stays open | It asks for a new version, at most once an hour. |
| Another tab let the new version in | This tab goes on with the files of its own release. It loads again when nobody looks at it and it lies on the map with nothing open, saved first. If somebody looks at it, the slip on the map appears there too. |

## Rules

- The worker takes over only when a page says so, with the message `{domt:'take-over'}`.
- One exception, for players who still have 3.0 or older: those releases never send the message, so a refresh could
  never help them. The new worker asks the old one which release it is. No answer, the whole new release in the cache,
  no `updates.mjs` in the old one and exactly one whole older release there: only then it takes over by itself. Pages
  that are open stay as they are, the next refresh shows the new version. When nobody has 3.0 any more, `silent()`
  in `make-worker.mjs` can go.
- The page at the door comes once an hour for one release. The worker writes that down before it sends the page,
  so there is no loop, and if it cannot write, there is no door. The page gives up after 5 seconds, or after 2.5 if
  the waiting worker does not answer. Then the game starts as it was.
- Two releases never mix in one page. The new worker writes down which open page belongs to which release, and serves it
  everything from there, also what is asked for without a label (pictures, sounds). Every file is asked for with the label of its release (`?v=`). After a
  take-over with other tabs open, the old cache stays; the new worker looks there first for an old label, then on the
  line. The first start with no other tab open throws the old files away.
- Nobody is sent away from a game that could not be saved. The banner about saving opens instead.
- All of it works offline, once the download is complete. A download that was cut off never waits; the next try goes on
  where it stopped.

## The way back

A release that is published as the way back needs two things, otherwise nobody gets it by a refresh:

1. The message part of the worker (`build`, `take-over`, `alone`) from `make-worker.mjs`.
2. A higher number than the one it replaces. The save journal refuses to be written by a lower one, on purpose.

Files: `make-worker.mjs` (worker), `loading/door.html`, `dist/updates.mjs` (page). Tests: `updates-test.mjs`, and in a
browser `node tools/update-check.cjs <work folder> 3.0=<dist of 3.0>`.
