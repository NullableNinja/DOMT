# Open questions about age, privacy and terms

Notes for the owner and a lawyer. This is not legal advice. The texts in `legal/` are drafts until both have read them. Until then `APPROVED` in `dist/age.mjs` stays `false`: the age question works, a page “What the game keeps” gives the facts, and nobody is asked to agree to anything.

## For the owner

1. **Audience: everyone, children included** (the owner's answer of 2 January 2027). COPPA calls this a mixed audience and lets such a game ask for an age. It is the FTC that decides in the end, by looking at the game: characters, art, music, who really plays. A paper fox and cartoon animals can count towards “children are the main audience”, and then everybody has to be treated as under 13. `ALL_CHILDREN` in `dist/age.mjs` does that with one word. **A lawyer should confirm the answer.**
2. Who is the operator: a person or a company? Name, postal address, phone and email are needed. COPPA asks for all four in the notice. Use an address made for this, not a private one.
3. Which country is the operator in, and which countries should the game be offered in?
4. How long may an unused cloud save stay? Today there is no end. COPPA says children's personal information may not be kept indefinitely and wants a written period. Suggestion: delete a save nobody has opened for 24 months. That needs a small job in the database and is **not built**.
5. Is the privacy link easy enough to find? COPPA asks for a prominent link on the home page and wherever data is collected. Today it is in the first questions and in Settings, not on the map.
6. Who answers a parent who writes, and within how many days?
7. Is one grown-up's tap enough for under 13 (see below), or should an account or another check come first?

## For the lawyer

1. Does a hash of a random save code, kept with a game save, count as a persistent identifier? If so, does “support for internal operations” cover it (16 CFR 312.5(c)(7)), so that a notice is enough and no verifiable parental consent is needed? The same for the daily hash of the IP address used against overload. No source I read names rate limiting; “protect the security or integrity” comes closest.
2. The sum for grown-ups is an adult-level task as Apple describes it. It is **not** one of the COPPA methods for verifiable parental consent. Is it enough for a friend's link and a cloud save without a name?
3. A child without a grown-up can play on with everything that sends something switched off. Nobody has agreed to the terms then. Is that acceptable?
4. “By playing you agree” above a Play button for 13 and over: is it enough, and can a 13 to 17 year old agree to terms in each country?
5. Anonymous totals for 16 and over start switched on. In the UK the new exception for statistics asks for clear information and a simple way to object. In the EU, national rules on reading from and writing to a device may ask for consent first. Should they start off for everybody in the EU?
6. Legal bases, transfer to the United States, contracts with Supabase and GitHub, and whether an EU or UK representative is needed.
7. Liability, governing law, and the sentence about consumer rights.
8. New app store and state laws (Texas, Utah, Louisiana, California, Alabama) for the later iOS and Android app.
9. Gems for money would need a new version of both pages, and another look at all of this. “The game is free and has no ads” in the text for grown-ups (`askGrownUp` in `dist/age-ui.mjs`), “sells nothing” in the privacy policy and “What it costs” in the terms all have to change in that release.
10. Without approved pages (`APPROVED` is `false`) the game still asks an age and, from 16, counts anonymous totals as it did before. “What the game keeps” tells players so, but names no operator and no contact, which COPPA and the GDPR both want. How long is that acceptable?
11. The family account: is a code by email from somebody who says they are 16 or over enough as a parent's consent for their children's saves? `docs/profiles.md` lists what else is open there.

## Why these ages

| Rule | What it says | Used for |
| --- | --- | --- |
| COPPA, [16 CFR 312.2](https://www.law.cornell.edu/cfr/text/16/312.2), “mixed audience” | Before the age is known, no personal information except for limited purposes. The question must be neutral, “does not default to a set age”, and must not encourage a false age | 13. No totals before an answer. Empty slip, no hint |
| COPPA changes, [90 FR 16918](https://www.govinfo.gov/content/pkg/FR-2025-04-22/html/2025-05904.htm) | In force 23 June 2025, to be followed by 22 April 2026. Age screens are for services that “do not target children as their primary audience” | Question 1 above |
| COPPA notice and storage, [312.4](https://www.law.cornell.edu/cfr/text/16/312.4), [312.10](https://www.law.cornell.edu/cfr/text/16/312.10) | Operators' details, internal operations, a written storage period. Not “indefinitely” | The pages, and question 4 above |
| FTC, [22 December 2026](https://www.ftc.gov/news-events/news/press-releases/2026/12/ftc-warns-four-companies-about-compliance-childrens-privacy-law) | Warning letters about exactly these two: the internal operations notice and the storage period | How urgent question 4 is |
| FTC, [COPPA questions and answers](https://www.ftc.gov/business-guidance/resources/complying-coppa-frequently-asked-questions) | Do not let a child go back and change the answer. Do not shut children out | The pad is gone after Next, also after a reload. Play goes on |
| GDPR, [article 8](https://gdpr-info.eu/art-8-gdpr/) | Own consent from 16. Countries may go down to 13 | 16 |
| UK, ICO [children's code](https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/childrens-information/childrens-code-guidance-and-resources/age-appropriate-design-a-code-of-practice-for-online-services/) | For everybody under 18: strong privacy from the start, text that fits the age, no nudging. A typed-in age can be enough where the risk is low | Totals off for 13 to 15, children's summary, grown-up's button not pushed |
| UK, ICO [exceptions for storage](https://ico.org.uk/for-organisations/direct-marketing-and-privacy-and-electronic-communications/guidance-on-the-use-of-storage-and-access-technologies/what-are-the-exceptions/) | Statistics without consent, with clear information and a simple way to object | Lawyer's question 5 |
| Apple, [apps for kids](https://developer.apple.com/app-store/kids-apps/), [guidelines 1.3](https://developer.apple.com/app-store/review/guidelines/) | Links out and purchases only behind an “adult-level task” | The sum for grown-ups |
| Apple, [age assurance](https://developer.apple.com/support/age-assurance) | The system can tell an app an age range. Texas since 4 June 2026, California since 1 January 2027 | Later app: may replace the question |
| Google Play, [Families](https://support.google.com/googleplay/android-developer/answer/9893335?hl=en), [target audience](https://support.google.com/googleplay/android-developer/answer/9867159?hl=en) | Mixed audience needs a neutral age screen. A preset age is the bad example | The empty slip |

The ICO code covers everybody under 18. 16 and 17 year olds are in the group “16 and over” here, and their totals start on, because today's behavior was to stay for that group. **That does not fit “strong privacy from the start” well.** Setting `GROWN` to 18 in `dist/age.mjs` fixes it, at the price of fewer totals. The names of the groups in `dist/age-ui.mjs` and both pages have to change with it.

### Ages for own consent in the EU

13 in Belgium, 14 in Austria, Italy and Spain, 15 in France, 16 in Germany, Ireland and the Netherlands. Sources disagree about Denmark: 13 or 15. These come from secondary sources found by search, not from the laws, so check each before relying on it. The game does not need them while 16 is used everywhere.

### What was not read in full

- The ICO pages refused automated reading. Everything about them above comes from search excerpts.
- The eCFR redirected, so the COPPA rule was read at Cornell. The FTC answers about going back and shutting children out come from a summary, not the wording.
- UK law on the age of 13 (Data Protection Act 2018, section 9) could not be opened.
- Only the first part of the Federal Register text and of Apple's guidelines was read word for word.

All read on 2 January 2027.

## A limit of keeping only the group

A 12 year old turns 13 and nobody notices, because neither the age nor a date is kept. A grown-up can change the group in Settings, Age and privacy. The game never asks again by itself.
