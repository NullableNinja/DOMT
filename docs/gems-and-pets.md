# Gems and pets · 1 January 2027

The design behind Tommy's decisions: gems that can buy things but are never needed, pets at four prices, safe for children, no ads, and **nothing sold until the apps**. [The money plan](money-plan.md) has the wider picture. Not legal advice. **Estimate** means the number is ours.

## The short version

- **Folded gems**, "gems" for short: blue foil diamonds. Earned by playing, and in the apps also bought by a grown-up.
- **Staff help you, pets keep you company.** A dearer pet has more to say and a longer story, never more power.
- **Each player's pet looks different**, and you see exactly yours before you get it. A surprise *after* paying would count as a paid random item and could make DOMT a 16+ game.
- **Someone who never pays** can collect every pet.
- **Earning can start now.** Almost every gem can be worked out from records already in the save.

## 1. Gems

| | Coins | Gems |
| --- | --- | --- |
| Look | Round, gold | Pointed, blue, folded |
| Come from | Every win | Milestones. In the apps, also a grown-up |
| Mostly for | The everyday shop | Pets |
| For sale? | Never | Only in the apps |

To keep it clear for a child, gems never turn into coins or coins into gems. A shop item shows its coin price first and its gem price beneath; pay with either. Gems appear in the shop and on the pet page, not as a second number on Home. EU guidance warns against several currencies people can buy, or swapping one for another [1]. Only one of ours can ever be bought.

### Earning

| Milestone | Gems |
| --- | ---: |
| Beat a new level ending in 5 | 3 |
| Beat a new boss level | 8 |
| Finish a world of 50 levels | 20 more |
| Every 10 stars, replays and old stars included | 5 |
| Case of the Week: rank 5, then rank 8 | 5 + 5 |
| Case of the Week: ranks 12, 16, 17, 19, then 22 to 24 | 5 each, then 3 + 3 + 4 |
| Finish today's goals | 2 |

Past Cases of the Day (2 each) and past weeks with every goal done (6 each) stay credited, though those modes are retiring. Gems never depend on a mode's own progress: the daily part is one function in `dist/gems.mjs`.

Nothing pays for merely turning up, inviting friends or watching anything.

**Simulated weeks.** 1,000 players of each kind for a year, using today's rules. Assumed wins: 86% on ordinary levels, 70% on every ninth and 60% on one in 50, rising with retries.

| Player | New levels a week | Gems a week, once features are open | Range |
| --- | ---: | ---: | --- |
| Casual, 3 days | 15 | 57 (was 42) | 51–65 |
| Regular, 5 days | 40 | 137 (was 97) | 130–152 |
| Keen, daily | 98 | 290 (was 194) | 280–312 |

Stars add one gem for every new level: fair play on 4,000 wins between levels 150 and 2,600 brought 2.0 stars each. Replays come on top, half a gem for each star that was missing, and are not in the table.

**What this does to the pet prices.** The prices stay, so pets are effectively a quarter to a third cheaper: gems arrive 36% faster for a casual player, 41% for a regular and 49% for a keen one. By gems alone, without a single deed, all twelve take 99 weeks instead of about 133 for a casual player, 42 instead of 58 for a regular and 20 instead of 29 for a keen one. Old stars are paid at once: 600 stars, about level 300, are 300 gems or one Rare on the spot; 6,000 stars are 3,000 gems, more than half the set. The rates can never be lowered again. If pets should last longer, the answer is new pets, not dearer ones.

### What someone who never pays can have

| Player | After | Gems earned | Coins earned | Pets, by gems and deeds together |
| --- | --- | ---: | ---: | --- |
| Casual | 1 month | 170 | 6,500 | First Rare |
| | 3 months | 620 | 22,000 | Every Rare |
| | 12 months | 2,700 | 92,000 | Most of the set |
| Regular | 1 month | 450 | 18,000 | Nearly every Rare |
| | 3 months | 1,540 | 59,000 | Every Rare, several Legendary |
| | 12 months | 6,300 | 236,000 | All 12 |
| Keen | 1 month | 1,040 | 43,000 | Every Rare, several Legendary |
| | 3 months | 3,440 | 142,000 | All or nearly all 12 |
| | 12 months | 13,900 | 569,000 | All 12, and thousands of gems over |

The gems from stars were added to the earlier figures; the last column was not worked out again and is now on the low side. All 12 pets cost 5,600 gems, but each also has a free deed. The regular player's coins also cover today's whole lasting coin shop and a year of monthly items, 187,700 together.

**Promise:** earning rates never fall when gems go on sale.

### Prices

Ten coins count as one gem when setting a price.

| Item | Coins | Gems |
| --- | ---: | ---: |
| One tool | 35–75 | 4–8 |
| One helper | 60–80 | 6–8 |
| Five more moves: first, second, third | 40 / 80 / 160 | 4 / 8 / 16 |
| Monthly paper / outfit | 1,500 / 2,500 | 150 / 250 |
| Pet: Rare / Legendary / Mythic / Absurd | – | 200 / 400 / 700 / 900 |

"Anything" means anything in the shop. Medals, stars, stamps and levels record things done, so they stay unbuyable. I suggest Golden Pip stays coins-only too, as the long goal.

### Moving in

A pet earned by a deed moves in on its own day, one a day, so nine waiting pets are nine welcomes and not one busy minute. The player picks who goes first; the note on the Pets tab says who is at the door or who comes tomorrow. Nothing runs out: days away cost nothing, there is no clock, and a wrong date on the phone never locks anybody out. A pet that is earned is never for sale, not even to come sooner; gems are only for pets whose deed is not done. A pet let in for a deed joins the levels only if no other pet does. Saved as `pets.day` (last move-in for a deed) and `pets.next` (the pick).

### Keeping it fair

- **Tune every level with no pet, tool or gem.** Sales must never be a reason to make a level harder.
- **Limits per board:** two bought starting powers (three including the streak's), three gem-bought tools, and today's three packs of moves. Bought moves still earn no stars.
- **Before a level:** show help you own first. Buying sits behind one small button.
- **After a loss:** "Try again, free" stays biggest. Gems already held may be used, but nothing there links to buying gems.
- **Races and weekly contests:** no bought help.
- **Friend links:** friends already play without a coworker. Only send scores made without bought help.
- **Future multiplayer:** same board and tools for everyone. Looks only.

### Can earning start now?

**Yes, once the current tidy-up is out.** The save already holds level wins, bosses, stories and daily wins. The game can calculate what was earned and store only what was spent. Long-time players are paid for the past automatically. Before the apps, show no "buy" button, real price or "coming soon".

## 2. Pets

### Staff help you, pets keep you company

The two are kept apart, so there is nothing to explain.

| | Staff | Pets |
| --- | --- | --- |
| How you get one | Beat a boss to hire | Adopt, with gems or a deed |
| What they have | A job, a skill and a rank | A name, looks and habits |
| On a level | The seat beside the skill bar | The strip between the board and the score. Tack walks along the top of the board where there is room |
| Where they live | The Staff tab | The Pets tab: a room with everyone in it |
| Change a level? | Yes | Never |

One pet comes along at a time. It reacts to a chain, a mixed pair, a boss, the last three moves and the ending, and says something when tapped. It also follows Pip on the map and stands on the picture of the win sheet.

**Friendship** is the only thing that grows: levels won together. New friend, Good friend at 10, Close friend at 40, Best friend at 100. Every ten wins also open a charm. It never gives anything a level can feel.

Words we do not use for pets: rank, duty, job, skill, trained.

### The first twelve

Each has a **habit** that changes nothing about the board. Names were checked against the game's text. Deeds count past play and have no deadline.

| Pet | Look and character | Habit | Gems | Or earn it |
| --- | --- | --- | ---: | --- |
| **Crumple** | Hedgehog of rejected drafts. Relentlessly hopeful | Smooths out an old joke after a win | 200 | Clear 5,000 pieces |
| **Tack** | Gecko of sticky notes. Very attached | Walks along the edge of the board | 200 | Make 400 powers |
| **Inkling** | Baby octopus of spilled ink. Helps, sadly | Leaves a tiny print on the win slip | 200 | Finish 10 courier trips |
| **Snippet** | Duckling of paper offcuts. Thinks Pip is its mother | Waddles after every move you make | 200 | Finish 4 weekly stories |
| **Quire** | Stag of writing paper, antlers full of bookmarks. Solemn | Reads a line from a finished chapter after a win | 400 | Beat 25 bosses |
| **Glimmer** | Anglerfish with a desk lamp. Afraid of the dark | Leaves a pool of light around her seat | 400 | Get all 3 stars on 250 levels |
| **Tome** | Tortoise with a book for a shell. Dozes mid-sentence | A ribbon on the piece you just coloured in | 400 | Mix 150 pairs of powers |
| **Mochi** | Small yeti in a tissue box. Cries at good news | Brings a tissue after every boss | 400 | Use coworker skills 300 times |
| **Vellum** | Sky whale of tracing paper, a night sky inside. Gentle, enormous | Drifts over the map, hums one note when tapped | 700 | Beat level 500 |
| **Thunderclip** | Cat-sized storm dragon of paperclips. Dramatic | Rumbles and sparks at four matches in a row | 700 | Finish 30 weekly stories |
| **Greg** | Kraken living in one coffee mug. Just here for the break room | Stamps your wins | 900 | Earn 1,500 stars |
| **The Nine-Thirty** | One meeting with three heads: agenda, snacks, on mute | Votes on every win, two to one. Walks in on other pets' stories | 900 | Own any 10 other pets |

All 12 can be seen from the start, and you always choose which one. No eggs, draws, duplicates or "only today". The four at 200 stand open. Each dearer price is one shut row with small faces and names, so a new player reads four cards and three rows. Whoever is free to take comes first.

## 3. A different one for every friend

### Does a random skin count as a random purchase?

**Yes, if the buyer learns the look only after paying.** Equal looks and published odds do not fix that. I found nobody who ruled on a case exactly like ours, so the last column is our reading.

| Who | Their test | Random skin after paying |
| --- | --- | --- |
| **PEGI**, Europe | Players "don't know exactly what they are getting prior to the purchase". Purely cosmetic items count, and so does in-game money [2]. New games get **16** by default [3] | Counts |
| **ESRB**, US | Any paid digital item "with an element of randomization", including with currency that can be bought [4] | Counts: adds the "Includes Random Items" label |
| **IARC**, used by Google Play | Asks about chance-based purchases. In Australia a yes means at least M, not recommended under 15 [5] | Counts |
| **Google** | Must show odds for random items from a purchase [6] | Counts |
| **Apple** | Must show odds for "randomized virtual items for purchase" [7] | Counts |
| **FTC**, US | No general ban. One 2025 case barred a maker from selling loot boxes to under-16s without a parent's consent, over misleading odds and hidden costs [8] | Lower risk, same family |
| **UK** | Industry rules, not law: no paid loot boxes for under-18s without a parent's consent. Earned-only ones are outside [9] | Probably counts |
| **EU draft** | Paid items with random rewards barred for children. A parent's approval reportedly would not help [10, 11]. Not law yet | Likely counts |
| **Belgium** | Gambling if there is a game, a stake, chance, and a win or loss [12] | Unclear. Equal looks help, but avoid it |
| **Netherlands** | The top court in 2022 did not treat one football game's packs as gambling [13]. I could not confirm today's rules | Probably not gambling, but unsettled |

### The design: yours is already waiting

1. The first time you open a pet's page, the game picks **your** look, once, and keeps it.
2. The page shows that exact pet, moving, with its name. No line explaining that it is yours. The price sits below. Nothing is decided by paying.
3. Before or after getting it, tap **Change look**. Every paper and pattern is free from the first day.
4. Charms open by playing with the pet: one every 10 wins, in an order shown from the start.

Friends still open the same page and meet different Gregs. That keeps Tommy's idea and removes the draw. The same rule applies whether the pet came by deed, earned gems or bought gems.

**Never:** a hidden look, a better or rarer look, odds, a charge to change, or a random gift that comes with a purchase. Ask each rating body to confirm before launch.

### What makes each one unique

| Part | Choices | Extra drawings |
| --- | ---: | --- |
| Paper: kraft, blueprint, ledger, newsprint, gift wrap, carbon | 6 | None. The game recolours it |
| Pattern on one patch: dots, stripes, checks, stars and so on | 8 | 8 small tiles, shared by every pet |
| Charm: bow tie, party hat, badge, scarf and so on | 10 | 10 small drawings, shared |
| Name tag, from a fixed list: "Greg, Quite Busy" | 12 | None |

That gives **5,760 looks per pet** without drawing 10 pets. Ten friends with the same pet would have under a 1% chance of any exact match. The six papers alone would not do it: seven friends must repeat. Players pick tag words from our list and never type them, so nobody can write a real name or something rude.

**Real work per pet:** one full-body sheet, a portrait sheet from Legendary up, and a position for the charm and patch in each pose. The pet must be drawn in two clearly separate colours so the game can recolour it cleanly. **This is untested.** Prove it with Crumple before drawing more. If it looks cheap, use six hand-checked papers plus charms: still 720 looks with tags.

The save keeps four small numbers per pet.

### Art prompt for the four best

Paste once per sheet, replacing `[CHARACTER]` and `[SHEET]` with one entry from each list: eight files. The layout matches [the boss sprites](boss-sprites-claude.md), but pets never fight.

```text
Create one transparent RGBA sprite sheet, exactly 1536 x 1024 pixels: three columns
and two rows of 512 x 512 cells. Show the same single character once in each cell.

STYLE: handmade layered papercraft for a warm comic office game. Crisp folded facets,
visible paper fibres, slight cut edges, soft light from upper left, rich colour, rounded
friendly shapes, large readable face. Cute, funny and safe for young children. The
silhouette must read at 64 pixels.

CHARACTER: [CHARACTER]

RECOLOURING: use one MAIN hue for the body and one clearly different SECOND hue for the
secondary parts. Do not use either hue in the eyes, mouth or props. Keep one broad, plain
area on the body free of detail for a pattern. Leave the neck and top of head clear
enough for a small accessory. No patterns or accessories beyond those described.

SHEET: [SHEET]

LAYOUT: identical character, colours, proportions, scale and lighting in every cell.
Centre each pose. Rest the feet, mug or bust edge at y = 471 within its cell. A floating
body keeps its lowest visible point there. Keep every visible pixel, including props,
at least 24 pixels inside its cell. Nothing crosses between cells.

AVOID: text, letters, numbers, logos, outlines, scenery, panels, cell borders, ground
shadows, weapons, injuries, realistic teeth, extra characters, or any resemblance to an
existing franchise character.

CHARACTER LIST
VELLUM: a small gentle sky whale folded from translucent tracing paper. MAIN pale blue
body, SECOND deep indigo night sky glowing inside its belly with tiny gold paper stars.
Ribbon fins, sleepy eyes, a curl of white cloud paper beneath.
THUNDERCLIP: a cat-sized storm dragon built from looping paperclips. MAIN violet body,
SECOND charcoal paper-cloud wings. A yellow folded lightning tail tip and a round toddler
belly. Theatrical, proud and harmless.
GREG: a cheerful paper kraken living in one chipped cream coffee mug. MAIN teal skin,
SECOND coral suckers and cheeks. Six short curling tentacles spill over the rim. A little
foam on his brow. One tentacle holds a biscuit. Relaxed, unhelpful, delighted to see you.
THE NINE-THIRTY: one plump folded-paper body with three different necks and heads. MAIN
navy waistcoat, SECOND mustard necks. Left is a stern owl with a clipboard, centre is a
beaming pelican with a pastry, right is a worried giraffe in a headset, mouth open as if
unheard. They share two stubby feet.

SHEET LIST
FULL BODY, left to right then top to bottom: 0 relaxed idle; 1 getting ready to help;
2 performing a big cheerful trick; 3 surprised and flustered; 4 overjoyed; 5 flopped
down asleep and comfortable.
PORTRAIT BUST, same order: 0 pleased with itself; 1 mock outrage; 2 surprised;
3 embarrassed; 4 thinking; 5 genuinely happy.
```

Save as `art-source/pet-<key>.png` and `pet-<key>-portraits.png`. Load each only when needed: at the boss sheets' average size, 12 pets would add about 2 MB.

## 4. Monthly pass

**The version I would accept: the Album.** $4.99, bought once, no renewal. Twenty pages fill through ordinary play. Free pages hold gems and tools; paid pages hold looks and a short pet story, all shown first. A bought album **never closes**, every album stays on sale, and nothing counts down.

**My honest recommendation: not at launch.** It needs new art every month for ever, adds another list to a game being trimmed for clutter, and asks people to pay before they have the goods. Sell pets first. Try **one** Album six months after the apps if 1% of monthly players buy gems. Never renew automatically: children forget and parents are charged, and UK subscription rules reportedly tighten from January 2027 [14]. PEGI gives battle passes and limited-time offers 12, or 7 if spending is off until a parent enables it [3].

## 5. Children and the law

| Who | What they say | What we do |
| --- | --- | --- |
| **US, FTC** | The account holder must agree before a child's purchase is charged. Apple and Google refunded at least $32.5M and $19M [15, 16] | A grown-up gate plus the store's own approval |
| **US, COPPA** | Parental consent before collecting personal details from under-13s [8]. An ID used only to run the game can be an exception [17] | Treat everyone as a child: no names, email, ad ID or tracking. Lawyer checks the wallet ID |
| **EU, 2025 guidance** | Real prices beside currency and items. Let people choose the amount. 14-day refunds on unused bought currency. Cautious defaults for children [1]. Nine companies faced joint action in 2026 [18] | Adopted below |
| **EU draft** | Bought currency off for children until a parent approves. No paying to progress [10]. Not law yet | Build the switch now. **Gem-bought moves and tools may have to be off for EU children** |
| **UK** | Do not urge children to buy, or to ask others to. 2014 guidance, still published, with newer law on top [19, 20]. Care with limited-time offers [21] | Pip never sells. No "Ask your mum!" |
| **Apple** | Bought currency may not expire [7]. Ask to Buy is on by default under 13 [22] | Support "waiting for approval" |
| **Google** | If children are a target, Families rules apply, and game coins must be clearly different from real money [23] | Declare children honestly and follow them |

**Apple's Kids category: no, but meet its standard.** It has age bands up to 11, needs a parental gate before purchases and links, and its rules stick even if you leave [7, 24]. DOMT suits adults too. Choose Puzzle with an honest age rating. The cost: Apple reserves wording such as "For Kids" for that category [25]. Google has no way around: include children's ages and Families rules apply.

**How buying works in the apps**

- **$0.99 per 100 gems**, in steps of 100 up to 1,000 for $9.99. No bonus gems or "best value". Every pet matches an exact pack.
- **Real price on everything:** "Greg · 900 gems ($8.99)", even when the gems were earned.
- **Small items leave change.** Say so first. Gems never expire.
- **Locked at first.** A grown-up unlocks buying and picks a monthly limit: $5, $10 or $20. Default $10, with $50 the most anyone can choose. A sum to solve is only a speed bump; the store's password or approval is the consent.
- **Refunds:** unused bought gems for 14 days everywhere, and generosity over children's mistakes. Apple and Google make the final refund.
- **If DOMT ever closes:** stop sales first, give long notice, and keep pets working offline.

## 6. What a bought balance needs

Players can edit today's save. That is fine for earned gems, not for money. Keep **two balances, shown as one total**. Earned gems live in the save, work offline and are spent first. Bought gems live only on the server and need a connection to spend.

1. **Receipts checked on the server**, each counted once, and granted only when payment completes. Google advises this [26].
2. **A ledger that only adds lines:** bought, spent, refunded.
3. **A wallet key separate from the cloud save code**, never in an exported save. Tie it to store purchases so a lost phone can be recovered.
4. **Spending in one server step**, so two phones cannot spend the same gems.
5. **Refund messages from both stores.** Remove unused gems. Never leave a child in debt.
6. **Tests:** lost connection, double tap, approval a day later, refund, new phone, reinstall.
7. **A paid database with backups**, a support address and account deletion.

Carry earned gems into the apps, capped at what that player's level makes possible.

## 7. Rough income

**Estimate:** monthly, after 15% store fees and 5% of sales lost to refunds, before costs and income tax.

| Monthly app players | Low | Middle | High |
| ---: | ---: | ---: | ---: |
| 1,000 | $7 | $40 | $128 |
| 10,000 | $72 | $400 | $1,280 |
| 100,000 | $720 | $4,000 | $12,800 |
| *Share who buy that month* | *0.3%* | *1%* | *2%* |
| *Each spends* | *$3* | *$5* | *$8* |

About 12,500 monthly app players clear $500 in the middle case. Generous earning keeps this low on purpose. Keen players finish the first 12 pets in about three months, so steady income needs new pets.

## Order of work

| Step | What | Useful if nothing is ever sold? |
| --- | --- | --- |
| **Now 1** | Crumple: face separate from job, and the recolouring test | Yes |
| **Now 2** | Gems worked out from progress, the pet page, Snippet | Yes. Milestones matter after the office is finished |
| **Now 3** | Built: all twelve pets | Yes |
| **Now 4** | Gem prices beside coin prices, and the limits per board | Yes |
| **At 10,000 stable levels** | Apps, ratings and legal review. Then the wallet and its tests | Apps yes, wallet no |
| **App launch** | Free, gems still earned only. Watch for a month | Yes |
| **Then** | Gem sales in one country for 90 days | – |
| **Later** | One Album, if section 4's conditions hold | – |

Introduce pets around level 150, with one card, once.

## Decisions for Tommy

**Decided 1 January 2027:** the look is shown before getting the pet, without spelling it out. The name is Folded Gems. Gem earning and the first two pets start now. The rest is open:

1. "This is your Greg", shown before getting him, instead of a surprise afterwards?
2. "Folded gems", or plain "diamonds"?
3. May earning and the first two pets start now?
4. Golden Pip coins-only, as the one exception to "anything"?
5. A $50 monthly ceiling for everyone?
6. If Europe's draft passes, may gem-bought moves and tools be off for children there?
7. Skip the pass at launch?

**Lawyer:** children's data, gem terms, refunds, the look rule in section 3 and the EU draft.

## Sources

Read 1 January 2027. "Search" means only a search summary was seen.

1. [EU principles on in-game currency](https://esportslegal.news/wp-content/uploads/2025/03/Key-principles-on-in-game-virtual-currencies.pdf), 21 Mar 2025, copy of the original
2. [PEGI on paid random items](https://pegi.info/bg/node/67) and [Ask About Games](https://askaboutgames.com/news/loot-boxes-and-paid-random-items), 2020 definition, search
3. [Osborne Clarke on PEGI's 2026 rules](https://www.osborneclarke.com/insights/games-loot-boxes-get-16-plus-age-rating-europe-under-pegi-overhaul). It does not restate the definition or discuss free re-choosing
4. [ESRB on random items](https://www.esrb.org/blog/in-game-purchases-includes-random-items/), 2020, search
5. [Australian classification FAQ](https://www.classification.gov.au/sites/default/files/documents/game-guidelines-for-gambling-like-content-faq.pdf), 2024, search. Exact IARC wording not seen
6. [Google Play payments policy](https://support.google.com/googleplay/android-developer/answer/9858738?hl=en), search
7. [Apple review guidelines](https://developer.apple.com/app-store/review/guidelines/), 1.3 and 3.1.1. The odds wording was seen by search
8. [FTC advice after the Genshin Impact case](https://ftc.gov/business-guidance/blog/2025/01/level-tips-businesses-ftcs-settlement-genshin-impact-developer-hoyoverse), Jan 2025
9. [Wiggin](https://www.wiggin.co.uk/?p=21580) and [UK government](https://www.gov.uk/guidance/loot-boxes-in-video-games-update-on-improvements-to-industry-led-protections) on the 2023 principles, search
10. [Pinsent Masons on the EU draft](https://www.pinsentmasons.com/out-law/analysis/digital-fairness-act-proposal-puts-video-game-monetisation-models-in-focus), after 11 Nov 2026
11. [iGaming Business on the EU draft](https://igamingbusiness.com/legal-compliance/eu-digital-fairness-act-tighten-rules-loot-boxes-gambling-influencer-marketing/), Nov 2026, search. Official text not read
12. [Belgian Gaming Commission report](https://www.skadden.com/-/media/files/publications/2019/08/video-gaming-egaming-law-update/fn12_onderzoeksrapportlootboxenengelspublicatie.pdf?la=en), Apr 2018, and [CMS](https://cms.law/en/bel/publication/loot-boxes-a-treasure-trove-of-gambling-regulatory-issues), search
13. [CMS on the Dutch ruling](https://cms.law/en/nld/legal-updates/dutch-court-rules-fifa-loot-boxes-not-a-game-of-chance-revokes-ea-penalty), 9 Mar 2022, search. A later push for a ban was reported
14. [Akin Gump on UK subscriptions](https://www.akingump.com/en/insights/alerts/before-you-renew-the-uks-new-subscription-contract-rules-take-effect-on-1-january-2027), search. Other firms gave spring 2027
15. [FTC and Apple](https://www.ftc.gov/news-events/news/press-releases/2014/01/apple-inc-will-provide-full-consumer-refunds-least-325-million-settle-ftc-complaint-it-charged-kids), Jan 2014, search
16. [FTC and Google](https://www.ftc.gov/news-events/press-releases/2014/09/google-refund-consumers-least-19-million-settle-ftc-complaint-it), Sep 2014, search
17. [FTC children's privacy questions](https://www.ftc.gov/business-guidance/resources/complying-coppa-frequently-asked-questions), partly read; older than some rule changes
18. [Lewis Silkin on the nine companies](https://www.lewissilkin.com/insights/2026/10/15/eu-consumer-protection-network-launches-action-involving-nine-video-games-compani-102o5do), 15 Oct 2026
19. [UK principles for games](https://assets.publishing.service.gov.uk/government/uploads/system/uploads/attachment_data/file/288360/oft1519.pdf), Jan 2014
20. [Their current status](https://www.gov.uk/government/publications/principles-for-online-and-app-based-games)
21. [ICO tips for games designers](https://ico.org.uk/for-organisations/childrens-code-hub/top-tips-for-games-designers-how-to-comply-with-the-children-s-code), search
22. [Apple Ask to Buy](https://support.apple.com/105055), search. Varies by country
23. [Google Play Families policy](https://support.google.com/googleplay/android-developer/answer/9893335?hl=en)
24. [Apple Kids apps](https://developer.apple.com/app-store/kids-apps/)
25. [Apple rule 2.3.8, quoted by GoodBarber](https://goodbarber.com/help/apple-rejection-r100/apple-rejection-apps-for-kids-a365), search. Confirm with Apple
26. [Google billing security](https://developer.android.com/google/play/billing/security), search
