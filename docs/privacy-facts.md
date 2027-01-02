# Privacy facts

What the game really does with data, checked in the code on 2 January 2027 (version 2.9.4, and the branches that go into 3.0). The pages in `legal/` may say nothing that is not in this list. Change the code, then this list, then `legal/`, then `TERMS` in `dist/age.mjs`. This is a technical list, not legal advice.

## On the device

All of it is in the browser's storage for this site. We cannot read it. It stays until the player clears the site data, or the browser does.

| What | Key or place | Code | Leaves the device |
| --- | --- | --- | --- |
| The game: levels, stars, coins, settings, boards | `unfolded-save-v1` | `safekeep.mjs`, `progress.mjs` | Only with cloud save on, or when the player downloads it |
| Emergency copies | `…-recovery`, `…-backup` | `safekeep.mjs` | No. Reset keeps the old game here |
| Age group, agreed version, who agreed (`self`, `adult`), what a grown-up opened, last version shown, and for a child the day a grown-up was last asked for | `…-age-v1` | `age.mjs` | No. It is not in the save, so exports and cloud saves do not have it |
| The age typed | Nowhere. A variable until Next is pressed | `createPad` in `age-ui.mjs`, `answer` in `age.mjs` | No |
| Save code | `…-code-v1` | `codeStore` in `online.mjs` | Yes, in each cloud request, over HTTPS |
| Account fingerprint, revision, time and fingerprint of the last cloud save | `…-sync-v1` | `cloud.mjs` | No |
| “Was offered a cloud save” | `…-safe-v1` | `online.mjs` | No |
| Totals waiting to be sent, switch, tries on the current level | `…-stats-v1` | `createStats` in `online.mjs` | The queue, if totals are on |
| First day, last day, features used today, ticks waiting, receipt | `…-tally-v1` | `createTally` in `tally.mjs` | The ticks and the receipt, if totals are on. The first day stays and only picks a bucket |
| Bookmark with the last day played | `…-place-v1` | `bookmark.mjs` | No |
| Small notes: test room notes, news, page, season, weekly shape, repairs | `…-notes`, `unfolded-news-v1`, `unfolded-page-v1`, `unfolded-season-v1`, `unfolded-shape-v1`, a repair mark | `app.mjs`, `later.mjs`, `pages.mjs`, `seasons.mjs`, `caseshape.mjs`, `repairs.mjs` | No |
| Players on a shared device: id, face, nickname if typed, when added or removed | `unfolded-people-v1`; each game under `unfolded-save-v1~<id>` | `people.mjs` | No. A nickname goes to the family account only after a yes. Removed games stay 30 days and go at the next start |
| Own levels (30) and friends' levels (20) | `unfolded-makes-v1` | `maker-store.mjs` | In the backup file the player downloads, and each level in the link made for it. Not in a cloud save |
| Play time reminder: minutes today and its settings | `unfolded-playtime-v1` | `playtime.mjs` | No |
| Whether the rush hour runs against the clock | A key beside the save | `rush-ui.mjs` | No |
| News already shown after an update | `unfolded-visit-v1` | `visit.mjs` | No |
| Family sign-in: access and refresh token, account id, shortened address, who is who | `unfolded-family-v1` | `family.mjs` | The tokens, with each account request |
| “The stored game files were thrown away once” | `domt-mended`, session storage, gone with the tab | `index.html` | No |
| The game's own files | Cache storage `domt-…` | `sw.js`, `download.mjs` | No |

## What is sent

| What | When | To | Kept there |
| --- | --- | --- | --- |
| IP address and the usual request headers | Every load of the game and its updates, before any question | GitHub Pages | “Logged and stored for security purposes” [1]. No period is given |
| IP address, browser name, rough place, time, path | Every request to the database | Supabase, behind Cloudflare | API logs: 1 day on the Free plan [2]. The log fields are in [3] |
| `domt_count`: version and up to 50 results `{mode, level, start / win / loss, first try, tries, moves left, moves given, stars, bought moves}` | 18 and over unless switched off. 13 to 17 only if switched on. Never under 13 or before an answer | Supabase, `private.level_stats` | Added to totals per week, version, mode and level. The message is not kept. Totals have no end date |
| `domt_tally`: version, a random receipt, up to 50 ticks `{day, visit or feature, name}` | As above | Supabase, `private.daily_tally`, `private.tally_receipts` | Totals have no end date. Receipts are deleted after 14 days, when the next message comes in |
| `domt_store`: save code, revision, the whole portable save | Cloud save on | Supabase, `private.saves` | SHA-256 of the code, the save, the time. Newest three revisions. **No end date** |
| `domt_load`: save code, revision | Cloud save on, or a code is typed in | Supabase | Nothing |
| `domt_erase`: save code | The player deletes the cloud save | Supabase | Deletes every revision of that code at once |
| A hash of the IP address with a secret that changes daily, a time slot and a count | Every database request | Supabase, `private.taps` | Rows older than a day are deleted when the first request of a new day comes in. So about one to two days, longer if nobody plays |
| Own level: the board, a face, two words from a fixed list; with a result also moves and seconds | The player sends it | The device's share menu or clipboard | Not with us, and no free text fits into it |
| Friend's link: level or date, score, number of the character | The player presses Share | The device's share menu or clipboard | Not with us. The part after `#` is not sent to GitHub when the link is opened |

With `ACCOUNTS` on in `family.mjs` only (off on 2 January 2027; the SQL is not applied):

| What | When | To | Kept there |
| --- | --- | --- | --- |
| Email address | A grown-up signs in | Supabase Auth, and the mail service, which is not chosen yet | Until the account is deleted, then at once in the database and its sign-in log. The mail service keeps its own record |
| For each player in the account: random id, number of the face, newest three saves; nickname only after a yes | The grown-up adds a player | `private.family_people`, `private.family_saves` | Until deleted. Taken out: 30 days, or “Delete now”. What has run out goes when anybody next opens an account |
| The sign-in | | `auth.sessions` | The game's functions refuse it after 90 days |

The age group is never sent, with an account or without.

Other facts:

- Requests to the database carry no cookies and no referrer (`credentials:'omit'`, `referrerPolicy:'no-referrer'`).
- There are no ads, no third-party scripts, no fonts or pictures from elsewhere, and no fingerprinting. The only server named in the code besides the game's own address is the Supabase project.
- Do Not Track and Global Privacy Control make the totals start switched off (`quiet` in `app.mjs`).
- Automated browsers, the downloaded single file and copies on other addresses send nothing (`online` and `stats` in `app.mjs`).
- The database is in `us-east-2` (Ohio, USA) on the Free plan, read from the project record on 2 January 2027. The Free plan has no automatic backups [4]. If the plan changes, the log period (Pro: 7 days) and the backup sentence change with it, and deleted saves would live on in backups for a while.
- Whether the save code could show up in a server log was not tested. It travels in the request body, and the documented log fields do not include bodies [3].
- The README names a separate private preview with accounts. It is not covered here.
- Profiles, own levels and the play time reminder were read in their branches' descriptions (`docs/profiles.md`, `docs/level-maker.md`, `docs/star-gems.md`) and key names were checked in the code. They were not tested together with this branch.

## What each group gets

| | No answer yet | Under 13 | 13 to 15 | 16 and over |
| --- | --- | --- | --- | --- |
| `ageGroup()` | `null` | `child` | `teen` | `grown` |
| Play, reset, download a save, offline | Yes | Yes | Yes | Yes |
| Totals, `mayCount()` | No, and nothing is noted | No, no switch | Start off | Start on from 18, off for 16 and 17 |
| New cloud save, `mayUseCloud()` | Asks the age first | A grown-up opens it | Yes | Yes |
| A cloud save that was already on | Goes on | Goes on | Goes on | Goes on |
| Friend's link, `mayShare()` | Asks the age first | A grown-up opens it | Yes | Yes |
| Email sign-in, `mayUseEmail()` (not built) | No | No | No | Yes |

When somebody answers with an age under 18, totals that were waiting on the device are thrown away. Totals already added on the server cannot be taken out, because nothing says whose they were.

## Sources

1. GitHub, [What is GitHub Pages?](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages)
2. Supabase, [Logs](https://supabase.com/docs/guides/telemetry/logs) and [Pricing](https://supabase.com/pricing)
3. Supabase, [Log field reference](https://supabase.com/docs/guides/observability/log-field-reference)
4. Supabase, [Backups](https://supabase.com/docs/guides/platform/backups)

All read on 2 January 2027.
