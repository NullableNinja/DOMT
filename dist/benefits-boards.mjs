// The talking board of every ten levels from 1,001 on: obstacles laid out as a small drawing from that
// chapter's story. Each has a name, one line, a picture and what its letters a, b and c are made of.
// The name decides the id, so a board that has shipped keeps its name. benefits-boards-test.mjs checks that
// every drawing arrives on its level exactly as it stands here.
import {laterScenes} from './later-scenes.mjs';
import {recipeRow} from './scene-rows.mjs';
export {laterScenes};
const art=text=>Object.fromEntries(text.trim().split('\n').map(line=>{const [id,...rows]=line.trim().split(/\s+/);return [id,rows]}));
// Rows of nine from the top. Rows that are left out at the bottom are empty.
export const pictures=art(`
folder     ......... .aaa..... .a..aaa.. .a....a.. .a.b..a.. .aaaaaa..
duck       ......... ....aa... ....aba.. .a..aa... .aa...a.. .a....a.. ..aaaa...
key        ......... ......... ......... .aaa..... .a.aaaaa. .aaa.b.b.
cup        ......... ..b.b.... ...b..... .aaaaaa.. .a...a.a. .a...aa.. ..aaa....
umbrella   ......... ....a.... ..aaaaa.. .a..a..a. ....a.... ....a.... ....a.a.. .....a...
house      ......... ....a.... ...a.a... ..a...a.. .aa...aa. ..a.b.a.. ..a.b.a..
fish       ......... ......... ..aaa..a. .ab..aa.. .a...aa.. ..aaa..a.
heart      ......... ..a...a.. .a.a.a.a. .a..a..a. ..a.b.a.. ...a.a... ....a....
smile      ......... ..a...a.. ..a...a.. ......... .b.....b. ..b...b.. ...bbb...
frown      ......... ..a...a.. ..a...a.. ......... ...bbb... ..b...b.. .b.....b.
bridge     ......... ......... ...aaa... ..a...a.. .a.....a. .aaaaaaa. .a..b..a.
arrow      ......... ......... .....a... ......a.. .aaaaaaa. ......a.. .....a...
back       ......... ......... ...a..... ..a...... .aaaaaaa. ..a...... ...a.....
stairs     ......... ......aa. ......a.. ....aaa.. ....a.... ..aaa.... ..a...... .aa......
clock      ......... ......... ...aaa... ..a.b.a.. ..a.bba.. ..a...a.. ...aaa...
bat        ......... ......... .a.b.b.a. .aaaaaaa. ..a.a.a..
sun        ......... ....a.... ..a...a.. ...bbb... .a.bbb.a. ...bbb... ..a...a.. ....a....
moon       ......... ...aaa... ..aa..b.. .aa...... .aa...... ..aa.b... ...aaa...
star       ......... ....a.... ....a.... ...a.a... .aa...aa. ...a.a... ....a.... ....a....
flower     ......... ...b.b... ..b.a.b.. ...b.b... ....c.... ..c.c.c.. ...ccc...
sprout     ......... ......... ..a...a.. ..aa.aa.. ...aaa... ....a.... ....a.... ..bbbbb..
tree       ......... ....a.... ...aaa... ...aaa... ..aaaaa.. ....b.... ....b....
crown      ......... ......... .b..b..b. .a..a..a. .aa.a.aa. .aaaaaaa.
letter     ......... ......... ......... .aaaaaaa. .a..b..a. .aaaaaaa.
plane      ......... .......a. .....aaa. ...aa.aa. .aaaaaa.. ....a.a..
kite       ......... ....a.... ...a.a... ..a...a.. ...a.a... ....a.... ...b..... ....b.... ...b.....
spiral     ......... ......... ..aaaaa.. ..a...... ..a.aaa.. ..a...a.. ..aaaaa..
river      ......... ..aaa.... ....a.... ....aaa.. ......a.. ....aaa.. ....a.... ..aaa....
line       ......... ..baa.... ....a.... ....baa.. ......a.. ....aab.. ....a.... ..baa....
bell       ......... ......... ....a.... ...a.a... ..a...a.. .aaaaaaa. ....b....
bow        ......... ......... .a.....a. .aa...aa. .a.aba.a. .aa...aa. .a.....a.
flag       ......... .baaaa... .b...a... .baaaa... .b....... .b....... .b.......
train      ......... ......... .aaa..... .a.a..a.. .aaaaaaa. ..b.b.b..
boat       ......... ....a.... ....aa... ....aaa.. ....a.... .aaaaaaa. ......... .b.b.b.b.
boot       ......... ......... ...aa.... ..a.a.... ..a.aaa.. ..a....a. ..bbbbbb.
sandwich   ......... ......... ......... ..aaaaa.. ..bbbbb.. ..aaaaa..
coin       ......... ......... ...aaa... ..a...a.. ..a.b.a.. ..a...a.. ...aaa...
button     ......... ......... ...aaa... ..ab.ba.. ..a...a.. ..ab.ba.. ...aaa...
glasses    ......... ......... ......... .aaa.aaa. .a.aaa.a. .aaa.aaa.
drop       ......... ......... ....a.... ...a.a... ..a...a.. ..a.b.a.. ...aaa...
ladder     ......... ......... ..a...a.. ..aaaaa.. ..a...a.. ..aaaaa.. ..a...a..
ghost      ......... ......... ...aaa... ..a...a.. ..ab.ba.. ..a...a.. ..a...a.. ..a.a.a..
acorn      ......... ....b.... ..bbbbb.. ..a...a.. ..a...a.. ...a.a... ....a....
question   ......... ...aaa... ..a...a.. ......a.. ....aa... ....a.... ......... ....b....
pyramid    ......... ......... ....a.... ...a.a... ..a.a.a.. .a.a.a.a.
fountain   ......... ......... ..b.b.b.. .b..b..b. ....a.... ....a.... .aaaaaaa.
lamp       ......... ......... ...aaa... ..aaaaa.. ....b.... ....b.... ...bbb...
pinwheel   ......... ......... .aa....a. ..aa..aa. ....b.... .aa..aa.. .a....aa.
gate       ......... ......... ......... .a.a.a.a. .aaaaaaa. .a.a.a.a.
rain       ......... ......... ...aaa... ..a...aa. .a.....a. ..aaaaa.. ......... ..b.b.b..
cross      ......... .a.....a. ..a...a.. ...b.b... ....b.... ...b.b... ..a...a.. .a.....a.
paw        ......... ......... ...b.b... .b.....b. ...aaa... ..aaaaa.. ..aa.aa..
bottle     ......... ......... ...aaa... ...a.a... ..abbba.. ..abbba.. ...aaa...
parasols   ......... ......... ..a...a.. .aaa.aaa. ..b...b.. ..b...b..
tick       ......... .......a. ......a.. ......aa. .a...aa.. .aa.aa... ..aaa.... ...a.....
eye        ......... ......... ......... ..aaaaa.. .a.bbb.a. ..aaaaa..
pin        ......... ......... ...aaa... ...aaa... ....b.... ....b.... ...b.b... ..b...b..
letters    ......... .a.a..... ..a..a.a. ......a.. .a.a..... ..a..a.a. ......a..
desk       ......... ......... ..b...... .aaaaaaa. .a.....a. .a.....a. .a.....a.
note       ......... ......... ...aaaa.. ...a..a.. ...a..a.. ..aa.aa.. ..aa.aa..
chair      ......... ......... ..a...... ..a...... ..a...... ..aaaaa.. ..a...a.. ..a...a..
basket     ......... ......... ...aaa... ..a...a.. .aaaaaaa. ..bbbbb..
table      ......... ......... ....b.... ...aaa... ..a...a.. .ba...ab. ..a...a.. ...aaa... ....b....
hand       ......... ......... .a.a.a... .a.a.a.a. .aaaaaaa. ...aaa...
teeth      ......... ......... ......... ..aaaaa.. ..b.b.b.. ...b.b... ..aaaaa..
pencil     ......... ......aa. .....a.a. ....a.a.. ...a.a... ..a.a.... ..ba.....
door       ......... ......... ..aaaaa.. ..a...a.. ..a..ba.. ..a...a.. ..a...a..
`);
// One board for each ten levels: name | line | picture | materials of a, b and c | terrain.
// The fifth of every block of fifty sits on its 48th level and is the one to show a friend.
const rows=`
Humming Folder | The folder on Pip’s second desk is humming. Open it up. | folder | glue memo
Loose Leave | The breeze made a kite out of old leave slips. Reel it in. | kite | envelope memo
Staff Door | The handle is a parcel. That is not how doors work. | door | frost cache
Employee Number ? | The register has a gap, and somebody built a wall around it. | question | corrugated cache
Employee Zero | The building had its portrait done in ink. Two windows are bubble wrap. | house | ink bubble
Wet Umbrella | Somebody hung it up dripping. Mind the slime. | umbrella | slime
Squirrel Savings | The squirrel wrapped up its best acorn. | acorn | tape ribbon
Key to the Keys | Even the keys have keys. The teeth only turn for a power-up. | key | tape foil
This Way Out | Eleven crates and one arrow. At least the signs work. | arrow | crate
Tea for the Trolley | The cup is made of crates and the steam pays moves. | cup | crate memo
Hot Water | Frozen on the outside, still hot in the middle. | drop | frost scorch
Break Bell | Ring it and two planes leave for lunch. | bell | envelope copier
Sugar Cubes | Ten lumps, and every one of them is rock hard. | pyramid | corrugated
Century O’Clock | The hands are ink. File the papers beside them and they wipe clean. | clock | paperwork ink
All Aboard | A ship of bubble wrap on a sea of slime. One good pop sinks it. | boat | bubble slime
Expensive Sandwich | Pay stubs on the outside, slime in the middle. Today’s special. | sandwich | payroll slime
Soup Line | The queue is taped off. It goes around the corner twice. | river | tape
One Penny | Somebody gift-wrapped it. The middle only opens for a power-up. | coin | ribbon foil
Free Refills | The machine never stops. Neither does the glue. | fountain | crate glue
Enormous Shoe | The sole is cardboard. The rest is laminated, just in case. | boot | laminate crate
Frozen Laces | There is something inside the knot. | bow | frost cache
Slippery Ladder | Every rung is laminated. Mind your paws. | ladder | laminate
Tangled Lace | One long line of ink. Find the loose end. | spiral | ink
Take the Stairs | This is a drill. Staff are paid by the step. | stairs | payroll
Bubble Express | The train is bubble wrap on mailbox wheels. Every wheel fires a rocket. | train | bubble mailbox
Sticky Ticket | Somebody had a jam sandwich on the way here. | letter | slime ribbon
Ticket Window | The lamp is on. The clerk is not in. | lamp | glue spotlight
Request Stop | Wave the flag. It is glued to the counter. | flag | glue glue
Second Opinion | The clerk put his glasses on and counted again. | glasses | tape
Exact Change | Four safes behind a ring of crates. Each one pays a move. | button | crate safe
Turnstile | One passenger at a time. The building tried sideways. | pinwheel | frost cache
Counterclockwise | Around and around. Pip saw the same pigeon six times. | spiral | paperwork
Platform Shoes | The soles are three layers thick. | boot | ink corrugated
Attic Lodger | The bat is ink and its eyes are filing cabinets. | bat | ink cabinet
Weather Warning | The cloud is slime and every drop is a rocket. | rain | slime mailbox
Hood Up | This is Pip in a raincoat, not a ghost. | ghost | slime mailbox
Night Line | Every stop has a lamp. Match on one and it leaves a Paper Popper. | line | bubble spotlight
Paper Duck | That duck is on the payroll. Its eye lights up. | duck | bubble spotlight
Crossed Oars | Pull together. Not like that. | cross | laminate laminate
Low Clearance | The bridge is crates. The copier underneath sends planes through it. | bridge | crate copier
Toll Gate | The keeper wants every form twice. | gate | paperwork
Mind the Gap | Thirteen letters make a staircase. Nobody knows who posted it. | stairs | envelope
High Water | The ferry takes pay stubs. The river is ink. | boat | payroll ink
Welcome Mat | It has been smiling like that since the flood. | smile | corrugated lanyard
Far Bank | A frozen moon and two ribbon stars. Everyone else is asleep. | moon | frost ribbon
Soft Shoes | Even the paw prints are whispering. | paw | slime frost
Dream Ticket | For one second it says City Park. Pop it before she turns over. | star | bubble
Paper Tree | It grew through the window overnight. The trunk fires rockets. | tree | bubble mailbox
Lost Station | Nobody is in, but the lights are on. | house | crate spotlight
X Marks the Stop | Nobody remembers the way, so somebody left the lamps on. | cross | crate spotlight
Ink Bottle | Three colors in one bottle. The glass is mostly glue. | bottle | glue laminate
Paper River | It moves when Pip breathes. It is laminated, so nobody gets wet. | river | laminate
Money Tree | So it does grow on trees. | tree | payroll cache
Fourth Drop | It ran off the edge and straight into the filing. | drop | paperwork cache
New Growth | Ribbon petals, an ink stem and a filing cabinet in the middle. | flower | cabinet ribbon ink
Copied Track | The track came out twice. This half is still wet. | ladder | ink
Wrong Way | Pop the arrow before Redline follows it again. | back | bubble
Little Sprig | It has wrapped its roots around the mailboxes. Ask nicely. | sprout | bubble mailbox
Catch of the Day | It was in the soup. It is mostly wax. | fish | wax memo
Umbrella Forest | Wax on top, carbon below. Pull a handle and it prints more. | parasols | wax carbon
Parasol Parade | Only one of them is made of cardboard. Guess which. | umbrella | crate
Silver Lining | Nine lamps in one sun. Match on any of them and stand back. | sun | slime spotlight
Last Drop | One drop stayed behind. There is something in it. | drop | glue cache
Odd Handle | Every handle fits but this one. It looks like a question. | question | laminate cache
Garden Key | A key made of security badges. It opens everything except itself. | key | lanyard envelope
Tick the Box | This is an excellent form. It pays at every line. | tick | payroll
Mint Tree | It smells of toothpaste and it is freezing. | tree | frost cabinet
Bean Pole | The bean is ink all the way up. Don’t look down. | river | ink
Four Fifty-Nine | The park closes at five. The bell has a rocket in it. | bell | bubble mailbox
Minute Hand | Twelve seals for twelve hours. The hands are mailboxes. | clock | elementseal mailbox
Locked In | Fifteen wax seals. The gatekeeper is thorough. | gate | wax
Complaint Box | It is not happy either. | frown | memo wax
Under Review | The gate is looking at you. | eye | tape spotlight
Spare Spring | The squirrel found it. It will not go back in. | spiral | crate
Little Brass Pin | A head of pay stubs on two sticky legs. | pin | payroll glue
Quarter Turn | It clicks. Then it drips. | pinwheel | slime cache
Night Off | The roof fell asleep. So did the moon. | moon | laminate envelope
Front Page | Headline, picture, small print. File all of it. | sandwich | paperwork lanyard
Letter Home | Folded, addressed and still wet. | plane | ink
Wind Machine | Everybody blow! The sheet turns every third move. | pinwheel | ink corrugated | wind
Signal Crew | Wave the flag. The pole is loaded with rockets. | flag | bubble mailbox
Return Flight | A flock of envelopes. Every one wants a day off. | letters | ink
Tail Wind | Hold on to the string. Every knot is a move. | kite | ink memo
Travel Desk | It has no brake. It does have a lamp, sort of. | desk | ink memo
Room for Everybody | One big wax heart with a light on inside. | heart | wax spotlight
Parade Float | Wax all the way up and lamps on top. | crown | wax spotlight
Brass Band | The spoons know one song. This is it. | note | tape
Short Circuit | We have passed this fountain before. | fountain | crate tape
Rest Stop | Sit down. You are being paid for it. | chair | payroll
Heavy Petition | A picnic basket full of signatures. It has stuck to the table. | basket | glue payroll
Round Table | Everyone sits at the head. | table | paperwork lanyard
Show of Hands | All in favor, match on it twice. | hand | laminate
Absent Friend | The building can’t fit around its own table. | house | frost contract
One Tap for Yes | A single match voids a contract. The floor agrees. | tick | contract
Pull the Plug | Five mailboxes for teeth. Each one bites a whole row. | teeth | ribbon mailbox
Gold Ribbon | It holds the first word of the vote. It is very well wrapped. | bow | bubble mailbox
Ribbon Hunt | The strips are up in the tree. The trunk pays moves. | tree | ink memo
Big Signature | The building signs with its foot. This is only the pen. | pencil | ink memo
One Last Look | The filing machine would like its glasses. | glasses | ink
Happy Thursday | The Shredder folds his teeth into a smile. | smile | spotlight wax
`.trim().split('\n').map(r=>r.split('|').map(x=>x.trim()));
const idOf=name=>'b-'+name.toLowerCase().replace(/[^a-z]+/g,'-').replace(/-$/,'');
// {id, name, line, picture, rules, set, extra}
export const talkers=rows.map(([name,line,picture,list,extra=''])=>{
 const rules=list.split(' '),cells=pictures[picture].join(''),set={};
 for(const [k,rule] of rules.entries())set[rule]=(set[rule]||0)+[...cells].filter(c=>c==='abc'[k]).length;
 return {id:idOf(name),name,line,picture,rules:[...new Set(rules)],set,extra,materials:rules};
});
// Everything above plus the later scenes, as entries for RECIPES.
export const boardRecipes=()=>[...laterScenes.map(recipeRow),...talkerRecipes];
export const talkerRecipes=talkers.map(({id,name,line,rules})=>[id,name,line,['folio'],rules,'obstacles',24,4]);
const byId=Object.fromEntries(talkers.map(t=>[t.id,t]));
// Spaces a picture needs, and how much it wants a kind of obstacle on one of them.
export const cellsOf=id=>pictures[id].flatMap((row,r)=>[...row].flatMap((c,x)=>c==='.'?[]:[r*9+x]));
export const drawn=(id,r,c,type)=>{const t=byId[id],k='abc'.indexOf(pictures[t.picture][r]?.[c]);return k>=0&&t.materials[k]===type?100:k>=0?-50:0};
