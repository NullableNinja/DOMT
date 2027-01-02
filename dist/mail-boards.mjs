// The drawings of 2,001–3,000, one for every ten levels, made like the ones in benefits-boards.mjs and from
// what happens in the Mail Room at that moment. They come with volume 3, and so do the scenes in mail-sheets.mjs.
// The name decides the id, so a board that has shipped keeps its name. benefits-boards-test.mjs checks them all.
import {laterScenes} from './mail-sheets.mjs';
import {art,readBoards} from './drawn-boards.mjs';
import {pictures as older} from './benefits-boards.mjs';
export {laterScenes};
export const pictures={...older,...art(`
mat        ......... ......... ......... .aaaaaaa. .a.b.b.a. .aaaaaaa.
tubes      ......... ......... .a..a..a. .a..a..a. .aa.a.aa. ..a.a.a.. ..b.b.b..
opened     ......... ......... ....a.... ...a.a... ..a.b.a.. ..aa.aa.. ..a.a.a.. ..aaaaa..
typed      ......... ......... ...aaa... ..a...a.. ..aaaab.. ..a...... ..a...a.. ...aaa...
parcel     ......... ......... ..aabaa.. ..a.b.a.. ..a.b.a.. ..aabaa..
postscript ......... ......... .aa...bb. .a.a.b... .aa...b.. .a.....b. .a.c.bb..
cat        ......... ..a...a.. ..aa.aa.. ..a...a.. ..ab.ba.. ..a.c.a.. ...aaa...
hare       ......... ...a.a... ...a.a... ...a.a... ..a...a.. ..ab.ba.. ..a.c.a.. ...aaa...
teapot     ......... ......... ....b.... ..aaaaa.. .aa...aa. ..a...a.. ..aaaaa..
stamp      ......... ......... ..a.a.a.. .a..b..a. ....b.... .a.bbb.a. ......... ..a.a.a..
cake       ......... ......... ....c.... ..aaaaa.. ..bbbbb.. ..aaaaa..
box        ......... ......... ......... .aa...aa. ..a...a.. ..a.b.a.. ..aaaaa..
necklace   ......... ..a...a.. .a.....a. .a.....a. ..a...a.. ...a.a... ....b.... ...bbb...
one        ......... ....a.... ...aa.... ..a.a.... ....a.... ....a.... ....a.... ..bbbbb..
tower      ......... ......... ...aaa... ..ab.ba.. ..a...a.. ..ab.ba.. ..aa.aa..
moth       ......... ......... ...b.b... .aa.b.aa. .aaabaaa. ..a.b.a..
owl        ......... ......... ..a...a.. ..aaaaa.. ..b.a.b.. ..aaaaa.. ...a.a...
tooth      ......... ......... ..aa.aa.. ..aaaaa.. ..a...a.. ..a.b.a.. ..a...a..
machine    ......... ......... ..aaaaa.. ..a.b.a.. ..a...a.. ..aaaaa.. ..a.c.a..
hat        ......... ......... ...aaa... ...aaa... ...bbb... .aaaaaaa.
sock       ......... ......... ...aaa... ...a.a... ...a.a... ...a..aa. ...a...b. ....aaab.
hourglass  ......... ......... ..aaaaa.. ...a.a... ....b.... ...a.a... ..aaaaa..
hi         ......... ......... .a.a..b.. .a.a..... .aaa..b.. .a.a..b.. .a.a..b..
carrot     ......... ...b.b... ....b.... ...aaa... ...aaa... ...a.a... ....a.... ....a....
signal     ......... ...aaa... ...aba... ...aaa... ...aba... ...aaa... ....c.... ....c....
ticket     ......... ......... ......... .aaaaaaa. ..a.b.a.. .aaaaaaa.
scales     ......... ......... .aaaaaaa. .a..a..a. .b..a..b. ....a.... ...aaa...
octopus    ......... ......... ...aaa... ..a...a.. ..ab.ba.. ..aaaaa.. .a.a.a.a.
loop       ......... ......... ..aabaa.. .a.....a. .a.....a. .a.....a. ..aaaaa..
lettuce    ......... ......... ......... ..a.a.a.. .aa.a.aa. .aa.b.aa. ...aaa...
pleats     ......... ......... ..a...a.. .a.a.a.a. ....a.... ..b...b.. .b.b.b.b. ....b....
snail      ......... ......... ..aaa.... .a...a.b. .a.a.a.b. ..aa..b.. ..bbbbb..
`)};
// name | line | picture | materials of a, b and c | terrain. The fifth of every fifty sits on its 48th level.
const rows=`
Nobody Home | The stamps say BUILDING NOT FOUND. We only went out for a sandwich. | mat | crate safe
Draft from Below | It smells of stamps and old toast down there. | ladder | tape
Ring for Service | Somebody is paid to answer this. He is a little late. | bell | payroll cache
Biscuit by Tube | Pip posted a biscuit. Crumbs came out in Accounting. | tubes | glue cache
A Hundred Letters | One for every year. The building would like to know who to thank. | opened | paperwork contract
Two Taps for No | The floor would rather you did not open that. | hand | contract
The Nicked E | Every e has the same tiny nick in it. Pip wrote that down twice. | typed | ribbon cabinet
Square Corners | Sir Stapleton measured them and had to sit down. | parcel | laminate ribbon
P.S. and Nothing | That is all it says. All hundred letters say it. | postscript | staple bubble mailbox
Cat in the Tray | The CEO fits it exactly. One match on his whiskers and he is off. | cat | bubble mailbox mailbox
Gentle Steam | The kettle wants to be credited as an assistant. | teapot | frost memo
Half a Picture | A tiny roof on a stamp. The other half is on a parcel. | house | frost elementseal
Same Bridge, Far Side | Somebody drew it from over there. So who lives over there? | bridge | ink spotlight
Glue Is a Sauce | Nibble ate around the stamp. The candle still works. | cake | ink wax spotlight
The Spare Stamp | It says REPLY. In a hundred years nobody has used it. | stamp | crate carbon
Box Number One | The rent is paid every spring. Nobody ever opens it. | box | crate copier
A Very Plain Pearl | It opens box one. It also goes with her shoes. | necklace | payroll safe
Three Tails Long | Abacus measured the street with his tail. Then he smelled cheese. | river | glue
Down the Crease | A whole street fell into the fold of the map. | line | slime lanyard
Hundred Smudges | Stack up a hundred smudges and they say where to go. | one | slime lanyard
Welcome Basket | A whistle, a mug and eleven stickers. The stickers are out already. | basket | paperwork laminate
Dusk to Nine | There is a light across the tracks. It goes out at nine. | lamp | contract laminate
Under His Chair | Stampede stood up. That was the hard part. | chair | staple
A Happy Rattle | The last line made every window rattle. That is a good sign. | note | bubble
East Windows | They all look across the tracks. Each lit one pays a move. | tower | frost memo
Red Sticker | Every letter is one penny short. This one has it in writing. | letter | frost memo
Delicious Prices | Dusty ate the rate card. She saved us the corner with the stamps. | moth | ink spotlight
Perfectly Clear | Dean Hoot wears three pairs of glasses. Now he can see Tuesday. | owl | ink spotlight
Came Back Twice | The letter about the missing penny was a penny short. | back | wax
Back Tooth | Something rattles in there. Only a power-up gets it out. | tooth | wax vault
Up a Button | We put in a penny. This came out. | button | tape payroll
The Good Side | It is the one with the ivy. Chin up, please. | sprout | crate payroll
Fifteen Teeth | There should be fourteen around a stamp. Abacus counted again. | teeth | glue envelope
Mint Flavor | Six kinds of stamp glue. Nobody is ready to talk about the soup. | bottle | glue envelope
Insert Coin | The lights are on. The slot is sticky. The button is a cabinet. | machine | slime lanyard cabinet
A Round One | The board would like to know what kind of penny. | coin | contract cabinet
Airmail Motion | It went out of one window and in at the next. A cloud read it first. | plane | paperwork
In Writing, Please | In ink, by air and before lunch. | pencil | paperwork ribbon
Later Is Now | Somebody wrote LATER on it a hundred years ago. Pip checked. | clock | bubble staple
Part of the Table | The minutes are stapled to the agenda. The agenda is stapled to this. | table | staple mailbox
Hat in Hand | It came back with three pennies and a scorch mark. | hat | frost memo
Slightly Surprised | Please repack this box the way you found it. | box | frost elementseal
Branch Banking | The oldest tree in the park pays interest in acorns. | tree | ink spotlight
Ten Coins, One Bite | Nibble wants a sandwich for every ten. | sandwich | ink
Lucky Toes | A penny in the toe brings luck. This toe holds four planes. | sock | ink copier
Ninety-Nine | Redline counted three ways, and once backward. | question | wax copier
Pearl’s First Penny | It is worth one penny, darling. Do be careful with it. | coin | payroll safe
Paid! Next! | The red stickers drop off like autumn leaves. | tick | ink
New Here Too | “I saw your light come on. I am new here too.” | star | tape
Thursday at Five | Then the shutters close for good. There is something in the sand. | hourglass | crate cache
Four Pages of Hello | It is a friendly start. It is also four pages of hello. | smile | glue contract
Small Corrections | One word survived. It is a very good “the.” | cross | envelope contract
Strong Impression | Stampede signed the letter. You can read it from downstairs. | paw | slime lanyard
One Hundred Replies | Most of them say “fine.” A chair would like the word “cushion.” | letters | paperwork
One Hello | Karen let one hello stay. She had it laminated. | hi | laminate ribbon
Just Stepped Out | Express has the key to the cart. Express is out for five minutes. | door | laminate ribbon
Silver Streak | It runs down every page. Dusty swears it was there before lunch. | river | bubble
Personal Best | Once across the whole counter before closing time. There was cake. | crown | frost memo
Race Day Breakfast | Redline never stretches on an empty stomach. | carrot | wax
Somebody Fast | Redline is ready to race the clerk. Look, he even blinks fast. | hare | wax shutter wax
Both Ways at Once | Byte watched both ends of the trip at the same time. | eye | ink spotlight
Opened by a Fern | The first throw landed in a flowerpot. It was a bill. | sprout | ink
Via the Canteen | Every quick way across the tracks goes past the cheese. | cup | crate ink
Goodbye, Feather Hat | The cart left early and took three hats along. | hat | ink crate
Stuck Signal | The signal needs a ticket. The ticket is waiting for the signal. | signal | glue safe carbon
Speeding Ticket | It is made out to “Whoosh.” The cart has not left yet. | ticket | glue safe
Furious Wardrobe | Somebody left it on the rails. It came a bit unhinged. | door | tape payroll
Goodbye, Little Gerald | Forty staples held the lever. Somebody named them all. | pin | payroll tape
One Card, One Cat | The cart is heavier than before lunch. The sack is breathing. | scales | contract ribbon
Executive Class | One cat, one velvet pillow, no ticket. | cat | contract cabinet ribbon
Pot Number Twelve | It is on fire, but calmly. | teapot | paperwork ribbon
Same Pillow | It came home by itself. Nobody has opened the card. | bow | lanyard paperwork
No Such Street | The stamp says so. You can see the street from our roof. | back | laminate
All the Way Down | Pip put the card down for one second. | stairs | staple
Take an Arm | It is dark down there. The Sock Collector has seven more. | octopus | bubble mailbox
Single File, Please | These letters have had a century to practice. | line | bubble mailbox
Sixty Years Late | A birthday card with the coins still in it. Blow here. | cake | wax wax archivebox
Dear Anyone | It went around nine times. Then Abacus signed for it. | letter | wax archivebox
You Know Who | The envelope said nothing else. Vice honked and hugged it. | duck | crate spotlight
Round and Round | Ten thousand letters, one belt and a single lamp. | loop | ink spotlight
You Have Stamps | You are wanted! Some of you even have glitter! | stamp | glue ink
No Name on It | Somebody small drew this in crayon. Redline keeps it in his hat. | hare | ink copier ink
One Careful Toe | Stampede leaves a print like a little moon. | moon | slime cache
Old Letters, New Doors | A man of ninety got his exam results. He passed. | bell | slime cache
Back in Five Minutes | The clerk left his cap on the hook. That was a century ago. | hat | paperwork safe
A Biscuit a Day | That is how far the silver line goes between two sunrises. | river | tape
Around the Lettuce | The trail makes a loop here. Then it makes another. | spiral | contract
Clerk on the Line | The night train waited a month for him. They made him a flag. | train | ribbon contract
He Ran Past | He stopped. He walked back. He looked down. | arrow | staple
The Lettuce Years | Eleven of them. It must have been a very good lettuce. | lettuce | staple magnet
Good Gravel | Byte lay down in a pothole. Walk on him, he likes it. | pyramid | frost
A Comfortable Tree | Redline is far ahead and fast asleep. | tree | frost memo
Mind the Lamppost | Fold the road here, here and here. | signal | laminate mailbox laminate
Hello in Light Bulb | The building is waving. Its windows open and close. | tower | laminate shutter
Folded Road | Four neat pleats, and forty yards are only ten. | pleats | wax
Turn Left Today | The building has its shoes on. The park can wait a week. | boot | wax
On Tiptoe | A whole building is trying not to be heard. | paw | crate ink
Never a Postscript | It is a name! Only the P and the S still have their paint. | postscript | ink crate elementseal
One Minute to Five | Take your time, clerk. Redline is holding the minute hand. | clock | glue spotlight
Letter for You | One step to go. He has walked for a hundred years. | snail | ink glue
`;
export const {talkers,cellsOf,drawn,boardRecipes}=readBoards(rows,pictures,laterScenes);
