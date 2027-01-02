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
| `unfolded-news-v1` `unfolded-page-v1` `unfolded-season-v1` `unfolded-shape-v1` `unfolded-visit-v1` | The first person. For others with `~<id>` behind |
| `unfolded-people-v1` | The device: `{v, on, seen, people: [{id, face, name, at, gone?}]}` |
| `unfolded-save-v1-stats-v1` `unfolded-save-v1-tally-v1` | The device, as before. A family counts as one visitor, and a grown-up who turned the totals off has turned them off for everybody |

The age group of `age.mjs` (branch `claude/first-start`) lies beside each save too, with `-age-v1` behind, so it belongs to a person. Who shows what this week: `people.family(look)` reads everybody's save and writes nothing.

There are no new fields in the save. The list holds no progress. If it is lost or broken, everybody is found again by their save keys; only nicknames and chosen faces are gone.

**Switching** saves first. If that fails (full disk), nobody is switched and the save page opens. Then the list notes who plays and the page loads again, so nothing of one person is left in memory for the next. A page belongs to one person until it loads again, so two tabs can be two people.

New modules with a small memory of their own must ask for their key: `slot('unfolded-something-v1')` from `dist/people.mjs`. `people-test.mjs` fails otherwise.

## Way back to an older version

An older version reads `unfolded-save-v1` only. It opens the first person's game exactly as it stands, half played board included. It does not show the others and does not touch their keys. Tried with 2.9.3 and five people.

**It does not save, though.** That is the older rule of `safekeep.mjs` and has nothing to do with profiles: a version never writes a save that a newer version has kept. It opens the game, says "Another tab or newer version changed this save", and what is played there is lost. A way back for players therefore needs a build with a version number that is not lower. When the new version returns, everybody is there again. Checked in a browser with `node tools/people-check.cjs dist <older dist>`.

If the first person was removed more than 30 days ago, an older version finds no save and starts a new game. The new version then lists that game as one more player.

## Known limits

- The browser gives all games together about 5 million characters. A game at level 6,000 takes about 130,000, and up to seven times that with its recovery copies, so six very far players may not fit. A new player is only added if 400,000 are free.
- Safari may delete what a site has stored after seven days without a visit, for every player at once. Installing the game or a cloud copy helps.
- Two windows can be two people. If one of them is loaded again, it opens whoever was switched to last, on any window.
- Where a browser blocks storage altogether, the game runs and says that nothing is kept. Nobody can be added.
- Profiles are not locked. Anybody with the device can open any of them.
- Save codes work as before, one for each person.

# Part 2: the grown-up account

Hidden until `ACCOUNTS` in `dist/family.mjs` is `true`. With it off, no row appears in Settings and nothing is sent. Save codes work the same either way.

## What a grown-up sees

1. Settings, "Save for the whole family". A multiplication stands first, so that a small child does not reach the question for an email address. It is a speed bump, not a proof of age.
2. Email address, then the code from the email (8 digits). No password, no name.
3. "Who is who?": for each player on this device, add to the account, same as somebody already in it, or only on this device. Nicknames are off until ticked.
4. The account page: who is in it, take out (asked twice, 30 days to put back), nicknames on or off, sign out here or on every device, delete the account (asked twice, at once). Somebody who was taken out can be deleted at once, too.

On a new phone everybody arrives after signing in. A game that has not finished level 1 makes room for them. Players of 16 and over who are added later join by themselves once they have finished a level. The others wait on the account page until they are added.

## Age groups

`dist/family-ages.mjs` is the one place where players, the account and the age question meet.

- Only somebody in the group `grown` (16 and over) is offered the sign-in. No answer is no yes: with `createAges({ask})` the age question comes first, without it there is no sign-in.
- If somebody under 16 was on the device before that player, a "grown-up" who came later may be the same child with another answer. They can sign in to an account that exists, which takes the grown-up's mailbox, but not start one. So a family begins on the grown-up's own phone, and the children's tablet joins afterwards.
- Only a player known to be 16 or over, on a device where nobody under 16 came before them, starts at "add to the account" and joins by themselves later. Everybody else starts at "only on this device" and goes up only when the grown-up chooses it.
- The age group is never sent. On another device the question comes again.

## How it works

| Where | What |
| --- | --- |
| `unfolded-family-v1` on the device | Access and refresh token, account id, a shortened address (`g•••@example.org`), which player here is which player there, who stays out |
| `unfolded-save-v1…-sync-v1` | The same note as with a code. Its account reads `family:<account>:<player>` |
| `auth.users` (Supabase) | The email address |
| `private.families` | The yes or no to nicknames |
| `private.family_people` | Random id, number of the face, nickname only after a yes, when taken out |
| `private.family_saves` | The last three saves of each player |

- Sync, `canAdvance` and the questions about two different saves are the existing ones in `dist/cloud.mjs`. `talk()` in `dist/online.mjs` carries both kinds.
- The code is entered on the page that asked for it. There is no link and no redirect, so PKCE has nothing to protect here. PKCE guards links that come back to a page.
- The access token lasts an hour and is renewed 90 seconds early. A refresh token works once, so tabs take turns (Web Locks) and look at the disk again first. No network never signs anybody out. A refused token does, and the page then says "Sign in again".
- A save with a code can go into the account. The code stays on the device and on the server with its last copy. It can be deleted under Cloud saves after signing out here. Other devices that still use the code go on with the code until they sign in.
- **Older version:** it finds an account note it does not know, pauses cloud saves and asks for a code. It does not overwrite anything. Checked by running the older sync code against such a note, not in a browser.

## Threats, and what stands against them

| Threat | Answer |
| --- | --- |
| A stranger calls the functions | Only `authenticated` may. The account is taken from the signed token, never from the request. Tables have row level security without policies and no rights for the browser |
| A neighbor guesses a player's id | Every query is bound to the account. Tested |
| The token of a deleted account or after signing out (valid up to an hour by itself) | Every call looks up the account and the sign-in first, so both end at once |
| A token read once, used to set a password for later | Only a sign-in by code counts (`amr` in the token). Passwords, sign-up with a password and a renewed password sign-in open nothing. Tried against the real Auth server with `tools/auth-server-check.cjs` |
| The same, to move the account to another address | "Secure email change" (on by default) needs a code from the old mailbox too. It has to stay on |
| Somebody has the sign-in of a device | "Sign out on every device" ends all of them at once. If somebody set a password, it may ask for a new sign-in first |
| A stolen sign-in that nobody notices | Supabase can only end sign-ins by age on the Pro plan. So the SQL does it: 90 days after signing in, every call answers "sign in again". The game stays on the device and a new code brings it back. To change it, change `90 days` in `private.family_owner()` |
| Guessing codes | Wrong guesses never use a code up (tried). So 8 digits, 10 minutes, and the limit of Supabase per network address |
| Flooding somebody with mail, or using up everybody's mails for the hour | **Partly open.** One a minute for each address and a limit for each network address, but 30 requests are enough for the default hourly limit of the project. Raise it to what the mail service allows. CAPTCHA would close it and needs work in the game first |
| Finding out whether an address has an account | **Open, and Supabase's behavior.** Asked not to create an account, it answers differently for an address it does not know |
| Filling the database | 6 players, 24 with removed ones, 12 MB for a household, 20 new games a day, and a stop in three steps as the database fills: new games at 420 MB, second and third copies at 440, everything at 470. Many accounts could still reach that; then nobody can add a new game until it is cleared |
| A nickname with code in it | Cleaned on the device, checked by the server, always shown as text |
| Another page under `nullableninja.github.io` | **Open.** All pages of that address share one storage, so each of them could read the tokens. Put nothing there that you do not trust. An address of its own for the game closes this, but browsers would then start with empty storage, so it needs a plan for moving saves |
| Somebody who has the device | Can play as anybody and, past the sum, open the account page. Deleting there cannot be undone |
| The `postgres` role in Supabase | The functions are `security definer` in `public`, like the existing ones. The Supabase advisor will warn about that. They check the account themselves and have a fixed search path |

## Children and privacy, as I understand it

This is not legal advice. Before the sign-in goes public, have somebody who knows the rules look at it.

- The game is attractive to children under 13, so the US rule (COPPA) and, in Europe, the rules for children's data (GDPR, UK Children's Code) are likely to matter. The amended COPPA rule has had to be followed in full since 22 April 2026 ([Federal Register](https://www.federalregister.gov/documents/2025/04/22/2025-05904/childrens-online-privacy-protection-rule)).
- **Without an account** profiles send nothing new. Faces and nicknames stay on the device.
- **With an account** the address is the grown-up's. A player's game is linked to it, so it is personal data, even without a nickname. That is why the nickname is a separate yes, why there are no ads, no tracking and no sharing, and why deleting is inside the game.
- **Not solved:** whether a code by email and a tick count as the consent the rules ask for. COPPA has its own list of accepted ways. That question is for a lawyer.
- **Missing and needed before going public:** a privacy page that says who runs the game, what is kept, for how long, who processes it (Supabase, the mail service), and how to reach you. The sign-in page should link to it.
- Kept until deleted: the address and the games. Taken out: 30 days, or at once with "Delete now". Whatever is over is deleted as soon as anybody opens any account. An account that is never opened again is not cleaned up by itself. Deleting the account also clears the log of Supabase Auth in the database, which names the address. The mail service, Supabase's own technical logs and backups, if your plan has them, keep it for a while. The privacy page has to say so. A copy saved with a save code from before is not part of the account and is deleted separately.

## What the owner has to set up

Nothing here has been applied. Menu names are from the Supabase documentation as read on 2 January 2027.

1. **A domain you can send mail from.** An address at `github.io` cannot send mail.
2. **A mail service with SMTP.** Supabase names Resend, AWS SES, Postmark, SendGrid, ZeptoMail and Brevo. Add the SPF, DKIM and DMARC records it gives you to the domain. Turn click and open tracking off. Supabase's own mail service only writes to members of your team, so it is good for a first try with your own address and for nothing else.
3. **Authentication > SMTP:** turn on custom SMTP with host, port, user, password, sender address (for example `no-reply@your-domain`) and sender name.
4. **Authentication > Sign In / Providers > Email:** email on, **Confirm email** on, new sign-ups allowed, **Secure email change** on, code length **8**, code expiry **600** seconds. The game accepts 6 to 8 digits.
5. **Authentication > Email Templates:** change **both** "Magic link or OTP" and "Confirm sign up". The second is what a new address gets. Use `{{ .Token }}` and take `{{ .ConfirmationURL }}` out, because mail scanners open links and use the code up:
   ```html
   <h2>Your code: {{ .Token }}</h2>
   <p>Type it into the game to sign in. If you did not ask for it, ignore this email.</p>
   ```
   On the Free plan, projects created since 3 June 2026 can only change templates after step 3.
6. **Authentication > URL Configuration:** Site URL `https://nullableninja.github.io/DOMT/`. No redirect addresses are needed.
7. **Authentication > Rate Limits:** raise emails per hour to what the mail service can send. At the default of 30, one person can use up the hour for everybody.
8. Leave **off:** anonymous sign-ins, phone, other providers, CAPTCHA (the game does not send a CAPTCHA token, so nobody could sign in).
9. **SQL editor:** run `cloud/0004-accounts.sql` once. It needs `public-schema.sql`, which is live, and not `0002` or `0003`; those may come before, later or never. It stops with a message, and changes nothing, if something it needs is missing.
10. **The privacy page** from above, and its link on the sign-in page (`start()` in `dist/family-ui.mjs`).
11. Try it with `ACCOUNTS=true` on the real address with your own email: new address, known address, second device, delete. Then publish with the constant on.

**If Supabase pauses the project** (Free plan, about a week of little use; you get an email before), signing in and saving to the cloud stop. The game goes on, nobody is signed out, and what was played is saved after you press Resume in the dashboard. Save codes stop the same way.

**If the email does not come**, the page points to the spam folder and sends a new code after a minute. After the second one it says that every game is safe on the device and offers to stop.

## Tests

| Command | What |
| --- | --- |
| `node people-test.mjs`, `node family-test.mjs` | Storage, tokens |
| `node tools/people-check.cjs dist <older dist>` | Profiles in a browser, with an older version on the same storage |
| `psql -v ON_ERROR_STOP=1 -d domt_test -f cloud/accounts-test.sql` | The SQL on `public-schema.sql` alone, then `0002` and `0003` on top. `accounts-late-test.sql` is the other order. Each needs a fresh `domt_test` |
| `node tools/auth-server-check.cjs <auth> <source>` | Attacks on the account against the real Supabase Auth server and a small mail server, all on this machine |
| `node tools/accounts-check.cjs dist` | The whole way in browsers against that Postgres. Mail and tokens are a stand-in, so **a real email has never been sent** |

## Merging with `claude/first-start`

Tried in a scratch clone with 6607b05: both browser checks pass afterwards. Generated files: take either side, then run `node make-worker.mjs`.

- `app.mjs`, totals: keep `createAge({key:KEY})` and `may:age.mayCount`, but give `createStats` and `createTally` the key `DEVICE`.
- `app.mjs`: `const ages=createAges({ask:then=>door.need('cloud',then)});`
- `app.mjs`, settings: `syncButton()+who.row()+(pages?pages.row():'')+` in front of what follows there.
- `app.mjs`, start: after `$('fold')?.remove();` put `who.button();const asking=!firstAsk&&!location.hash&&who.ask();`, and `!asking&&` at the front of the long condition before `offerSafe()`.
- `index.html`, first script: keep the line for blocked storage and `saveKey`, then read theme and motion from `localStorage.getItem(saveKey)`. `people.css` goes in front of `edges.css`, wherever the style sheets are.
- A child's answer calls `stats.set(false)`, which turns the totals off for the whole device. That errs on the quiet side. `may` alone would be enough.
