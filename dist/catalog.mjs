// Everything the shop sells, as plain lists. No rules and no drawing here: spend.mjs holds the
// rules, and saves keep ids only. How the prices were set is in docs/shop.md.
import {KEEPSAKES} from './caseladder.mjs';
import {SEASON_KEEPS} from './season-data.mjs';
import {HATCHED} from './caseshape.mjs';
import {CARD_KEEPS} from './card-data.mjs';
const list=rows=>rows.map(([id,name,cost,note,does])=>({id,name,cost,note,does}));
export const PAPERS=list([
 ['plum','Night desk',0,'The one you started with.'],
 ['kraft','Brown parcel',400,'Stitched with real string.'],
 ['ledger','Green ledger',900,'Every square adds up.'],
 ['blueprint','Blueprint',2000,'The plans for a much bigger desk.'],
 ['party','Office party',4000,'Nobody swept up. Good.'],
 ['news','Morning edition',6500,'Extra! Extra! Three in a row!'],
 ['gold','Director’s gold',10000,'The CEO would like it back.']
]);
// look is the matching costume and hat in staffbenefits.mjs.
export const OUTFITS=[
 ['chef','Lunch chef',600,8,'Soup of the day: paper.'],
 ['detective','Night detective',1500,9,'On the trail of the missing stapler.'],
 ['pirate','Mail pirate',3000,10,'Return to sender, or walk the plank.'],
 ['wizard','Filing wizard',5500,11,'One wave and it is all in order.'],
 ['astronaut','Moon courier',9000,12,'Delivers anywhere. Slowly.'],
 ['confetti','Super Confetti suit',15000,13,'Three hundred tiny mirrors. One fox.']
].map(([id,name,cost,look,note])=>({id,name,cost,look,note}));
export const EFFECTS=list([
 ['scraps','Paper scraps',0,'Torn by hand since day one.'],
 ['petals','Petals',500,'Spring cleaning, literally.'],
 ['ink','Ink splats',1200,'Legal has approved the mess.'],
 ['stamps','Rubber stamps',2500,'Approved. Approved. Approved.'],
 ['stars','Folded stars',4500,'Pip makes them in meetings.'],
 ['leaf','Gold leaf',8000,'Please do not sneeze.']
]);
export const SHOWS=list([
 ['confetti','Office confetti',0,'Comes with every win.'],
 ['planes','Paper planes',800,'The whole mail room joins in.'],
 ['tape','Ticker tape',1800,'A parade for one level.'],
 ['lanterns','Paper lanterns',3500,'Up they go. Nobody asked Facilities.'],
 ['fireworks','Fireworks',7000,'Indoors, but made of paper.']
]);
// Keepsakes of the Case of the Week stand on the same shelf. They are won and never sold: `at` is
// a month that does not come, and the cost only says that not everybody has one.
export const TREASURES=[...list([
 ['none','Nothing',0,'Tidy. Suspiciously tidy.'],
 ['plant','Desk plant',300,'It is doing its best.'],
 ['lamp','Reading lamp',1000,'For the small print.'],
 ['globe','Snow globe',2200,'Tiny office. Tiny weather.'],
 ['fish','Goldfish',4000,'Head of Water Cooler Talk.'],
 ['gramophone','Gramophone',6500,'Plays one song. Plays it well.'],
 ['statue','Golden Pip',25000,'Pip says it is not too much.']
]),...[...KEEPSAKES,...HATCHED,...CARD_KEEPS].map(x=>({...x,cost:1,at:Infinity,won:true})),
 ...SEASON_KEEPS.map(x=>({...x,cost:1,at:Infinity,won:true}))];
export const UPGRADES=list([
 ['express','Express stamps',2500,'First class, both ways.','Every courier trip takes a quarter less time.'],
 ['again','Return tickets',4000,'The courier kept a bag packed.','Collect a trip and send the same courier straight back with one tap.'],
 ['vending','Vending machine',6000,'B4 is always stuck.','You get one free tool every week you play. Scissors, Crosscut, then Confetti.']
]);
// A year of one paper and one outfit a month. Each joins the shop in its month and stays for good.
// Add more rows to carry on after the last one. Order matters: look numbers follow it.
export const FIRST_MONTH=2027*12;
export const MONTH_PRICES={paper:1500,outfit:2500};
const YEAR=[
 ['snow','Fresh snow','First one to leave footprints wins.','ski','Ski patrol','The stairs count as a slope.'],
 ['hearts','Love letters','Sealed with a paperclip.','cupid','Cupid’s courier','Delivers on a hunch.'],
 ['clover','Clover file','One of these has four leaves.','lucky','Lucky clerk','Found a penny. Filed it.'],
 ['rain','April showers','Mind the puddles.','puddles','Puddle jumper','Water resistant. Pip resistant.'],
 ['garden','Garden plot','Do not water the paper.','garden','Garden party','Cucumber sandwiches, no crusts.'],
 ['beach','Beach towel','Saved this spot at dawn.','snorkel','Snorkeler','Looking for the bottom drawer.'],
 ['scoops','Three scoops','Eat the board before it melts.','icecream','Ice cream cart','One scoop of paper, please.'],
 ['trail','Trail map','You are here. Probably.','scout','Camp scout','Knows eleven knots. Used all of them.'],
 ['notes','Legal pad','Yellow, lined and very serious.','scholar','Head of class','Top marks in stapling.'],
 ['pumpkin','Pumpkin patch','Something is giggling in row three.','pumpkin','Pumpkin Pip','It fit this morning.'],
 ['plaid','Plaid blanket','Wool, allegedly.','lumber','Lumberjack','Paper has to come from somewhere.'],
 ['wrap','Gift wrap','Do not shake the board.','gift','Gift wrapped','To: you. From: Pip.']
];
export const MONTHS=YEAR.map(([pid,pname,pnote,oid,oname,onote],i)=>({
 at:FIRST_MONTH+i,
 paper:{id:'m-'+pid,name:pname,cost:MONTH_PRICES.paper,note:pnote,at:FIRST_MONTH+i},
 outfit:{id:'m-'+oid,name:oname,cost:MONTH_PRICES.outfit,note:onote,look:14+i,at:FIRST_MONTH+i}
}));
// Used up one at a time. At most nine of each in the desk.
export const HELPERS=[
 ['row','Rocket',30,'Bring it to a level.','Put it down before your first move.'],
 ['bomb','Popper',30,'Bring it to a level.','Put it down before your first move.'],
 ['saver','Streak saver',80,'Stops a loss from dropping your streak.','Once per level.']
].map(([id,name,cost,does,when])=>({id,name,cost,does,when}));
export const HELPER_MAX=9;
// No longer sold. Saves still carry the count of what was bought and used. An Excused day pays
// coins back. A Head start turns into a Rocket and a Popper, see prepBring() in bring.mjs.
export const OLD_HELPERS={slip:80,start:60};
// What a level can start with. Confetti is the one from the tools.
export const BRING=['row','bomb','prism'];
export const TOOL_PRICES={cut:35,cross:60,prism:75};
// One of each tool, for a little less than buying them one by one.
export const KIT={cost:145,tools:['cut','cross','prism']};
// The tower has no top floor. Each one costs a bit more, up to a limit.
export const floorPrice=n=>Math.min(5000,500+250*n);
export const TOWER_MAX=1000000;

// kind: where it is kept in the save, which one is in use, and everything it could be.
export const GOODS={
 paper:{bag:'papers',pick:'paper',list:[...PAPERS,...MONTHS.map(m=>m.paper)]},
 outfit:{bag:'outfits',list:[...OUTFITS,...MONTHS.map(m=>m.outfit)]},
 effect:{bag:'effects',pick:'effect',list:EFFECTS},
 show:{bag:'shows',pick:'show',list:SHOWS},
 treasure:{bag:'treasures',pick:'treasure',list:TREASURES},
 upgrade:{bag:'upgrades',list:UPGRADES}
};
export const findGood=(kind,id)=>Object.hasOwn(GOODS,kind)?GOODS[kind].list.find(x=>x.id===id):undefined;
// What is in use until the player picks something else.
export const STARTING={paper:'plum',effect:'scraps',show:'confetti',treasure:'none'};

// Shelves fill up as a player gets further, one at a time. `needs` is a feature from schedule.mjs.
export const SHELVES=[
 ['tools','Tools',1,'Three helpers that never cost a move.'],
 ['papers','Board papers',1,'A new look for every level. Just for show.'],
 ['outfits','Pip’s outfits',1,'Something nice for Pip to wear.'],
 ['effects','Match effects',30,'What flies out when you clear a match.'],
 ['helpers','Helpers',50,'Single-use help, there when you need it.'],
 ['month','Monthly finds',70,'One new paper and outfit every month.'],
 ['shows','Win parties',90,'A bigger finish for every level you win.'],
 ['treasures','Treasures',110,'They stand on the map, one to a floor. The newest is next to Pip.'],
 ['upgrades','Office upgrades',130,'Buy once. Works for good.','trips']
].map(([id,name,at,note,needs])=>({id,name,at,note,needs}));
