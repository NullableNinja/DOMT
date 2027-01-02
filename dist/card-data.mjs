// The card collections, as plain data. No rules and no markup here: cards.mjs has the rules, cards-ui.mjs draws.
// A card is [name, stars, art, line]. Its place in the list is its id in the save, so never move or remove one.
//
// art names a drawing the game already has (see artOf in cards-ui.mjs). For a painted picture later, put
// `img:file.webp` there and the file in dist/. Nothing else has to change. docs/card-packs.md lists what would help.
//
// color: the sun rays behind an opening pack. White words lie on it, so keep it dark enough.
// from: the month a collection starts in, counted from year 0 as in the shop and in seasons. 0 is at once.
// A collection never closes. The next one starts for a player when it is out and the one before is finished.
const sets=rows=>rows.map(([id,name,color,pay,...cards])=>({id,name,color,pay,cards}));
export const BOOKS=[
 {id:'office',name:'Office Supplies',color:'#1f5f8b',from:0,keep:{id:'c-office',name:'Golden card box',note:'All forty. In order. Somebody checked.'},sets:sets([
  ['drawer','Top Drawer','#d8343c',{coins:50},
   ['Yellow Note',1,'ob:memo','It says: see other note.'],
   ['Ball of Tape',1,'tr:k-tape','It started as one small repair.'],
   ['Desk Magnet',2,'ob:magnet','Very attached to its work.'],
   ['The Red Pencil',2,'boss:24:strike','Never wrong. Ask Redline.'],
   ['Stapler, Resting',3,'boss:21:defeated','Has held this office together since Monday.']],
  ['break','Break Room','#0a746b',{cut:1},
   ['Somebody’s Mug',1,'lost:8','Washed once. By accident.'],
   ['Hot Cocoa',1,'cup','It is soup if you file it right.'],
   ['Snack Machine',2,'help:vending','B4 is stuck. B4 has always been stuck.'],
   ['Birthday Cake',2,'cut:cake:2','Nobody knows whose. Nobody asks.'],
   ['Nibble at Lunch',3,'boss:4:strike','Just one bite. Of everything.']],
  ['mail','Mail Room','#3567b0',{coins:60},
   ['Sealed Letter',1,'ob:envelope','“Open me,” it says. On the inside.'],
   ['Handle With Care',1,'ob:crate','Nobody did.'],
   ['Paper Plane',2,'tr:k-plane','Lands before you send it.'],
   ['Mail Van',2,'cut:mail:0','Parks where it likes.'],
   ['Memo, Off Duty',3,'boss:20:defeated','Nine hundred letters. One pair of feet.']],
  ['money','Accounting','#b0661b',{cross:1},
   ['Long Receipt',1,'lost:5','For one pencil.'],
   ['Petty Cash',1,'ob:safe','Twelve cents, and very petty about it.'],
   ['Abacus',2,'lost:3','Never once asked for an update.'],
   ['Money Tree',2,'cut:tree:1','Needs sun, water and a signature.'],
   ['Pearl Loses Count',3,'boss:7:defeated','One. Two. Hello. One.']],
  ['loud','Loud Machines','#5d6b80',{coins:70},
   ['The Copier',1,'ob:copier','The copier. The copier.'],
   ['Paper Jam',1,'ob:printer','Not strawberry.'],
   ['Old Computer',2,'cut:crt:4','Almost finished starting up.'],
   ['Red Button',2,'tr:k-button','Does nothing. Forty people have checked.'],
   ['Shredder, Full',3,'boss:15:defeated','Could not manage one more page.']],
  ['night','Night Shift','#5a4bb8',{cut:1},
   ['Desk Lamp',1,'tr:lamp','Works late. Never complains.'],
   ['Wall Clock',1,'ob:clock','It is always five minutes to five.'],
   ['Pocket Moon',2,'tr:k-moon','Signed out until morning.'],
   ['Bottled Storm',2,'tr:k-storm','For days that are too quiet.'],
   ['Hoot Before Coffee',3,'boss:3:defeated','Wide awake. Just not today.']],
  ['alive','Things That Grow','#2f7f4b',{coins:80},
   ['Desk Plant',1,'tr:plant','The best listener on this floor.'],
   ['Mystery Pod',1,'ob:pod','It does not know either.'],
   ['Goldfish',2,'tr:fish','Head of Swimming.'],
   ['Rubber Duck',2,'tr:k-duck','Has heard your idea. Is thinking.'],
   ['Byte’s Lunch',3,'boss:16:strike','Found the bug. It was delicious.']],
  ['corner','Corner Office','#8a5a12',{prism:1},
   ['Office Chair',1,'lost:6','Turns left. Turns right. Gets promoted.'],
   ['Rolltop Desk',1,'ob:desk','Closed for the weekend. And for Tuesday.'],
   ['Golden Inbox',2,'cut:inbox:5','Everything in it is urgent, since 1998.'],
   ['Spare Crown',2,'lost:17','For casual Fridays.'],
   ['The CEO, Busy',3,'boss:23:windup','Signed everything. Read the tea.']]
 ])}
];
export const SIZE=5;
export const cardsOf=book=>book.sets.flatMap((set,k)=>set.cards.map(([name,stars,art,line],i)=>({n:k*SIZE+i,name,stars,art,line,set})));
// The keepsake of the second collection, which comes after 3.0. Named here already, so that 3.0 can read a save that has it.
export const CARD_KEEPS=[...BOOKS.map(b=>b.keep),{id:'c-away',name:'Golden suitcase',note:'It has been everywhere. It packed itself.'}];
