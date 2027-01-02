# Paragraphs that are ready but not in the pages yet

Put each one in **only when the feature ships**, together with a new `TERMS` in `dist/age.mjs`, so that everybody sees the new version once. Check every sentence against the code that really ships: these were written from the plan, before that code was seen. Drafts, like the pages.

## Email sign-in for grown-ups (`claude/profiles`)

Privacy policy, after “Cloud save”:

> **Signing in with email, only for 16 and over.** If you sign in, we get your email address. We use it to send you a sign-in message and to find your saves again, and for nothing else. We do not send advertising. Your saves then belong to your account. Delete your account: [WHERE IN SETTINGS]. That deletes your email address and your saves. The email is delivered by [EMAIL SERVICE]. An account nobody uses is deleted after [PERIOD].

Privacy policy, in “What stays on your device”:

> **The players on this device:** the names or pictures chosen under “Who's playing?” and an age group for each. They stay on this device [CHECK: also when a grown-up is signed in?].

Privacy policy, “For parents and guardians”:

> Only somebody of 16 or over can sign in. If you play on the same account as your child, your child's save is stored with your account.

Also to change: the kids' line “We never ask for your name”, the sentence “we do not know whose it is”, the table in `privacy-facts.md`, and the part of the terms that says a save cannot be found without its code.

## Levels made by friends (`claude/level-maker`)

Privacy policy, in “A link to a friend”:

> **A level you made.** The link holds the level itself [CHECK: and its title, if titles are typed freely]. It holds no name of yours. Anybody with the link can play it. We keep no copy. [IF LEVELS ARE STORED ON THE SERVER, this paragraph is wrong: say what is stored, for how long and how to delete it.]

Terms of use, in “Playing fair”:

> Levels you make are yours. You allow others with the link to play them. Do not put names, addresses, phone numbers or anything hurtful into a level or its title.

If players can type text that others see, Apple and Google have rules for content made by users: reporting, blocking, and for children more than that. Free text by an under-13 can also be personal information under COPPA. Fixed words to choose from avoid both.
