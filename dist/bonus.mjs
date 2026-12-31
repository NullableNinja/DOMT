// Ten cases earn one optional intermission. Each layout has its own little
// arrangement of props. Coordinates are row then column, both zero-based.
// Every prop is part of the objective. All powers are free, already on the tray.
import {makeLevel,OBSTACLES} from './engine.mjs';
const cards=[
 // Lost & Found
 ['Express return','Rocket Post','Send the plane and rocket together to clear a whole line of seals.','plane','envelope','first',15,'plane33 row34','foil50 foil54 foil57','0:13'],
 ['Unclaimed wings','Found Feather','Open the crates caught under the arch. The crane can target all three.','crane','arch','first',15,'crane33','crate51 crate56 crate72','1:10'],
 ['Midnight reading','The Night Owl','Collect moons from both shelves. The numbered gates link the two halves.',4,'shelves','portals',16,'prism13','ink52 ink56','4:11'],
 ['Lunch leak','Soup of the Day','A popper and a fan can mop up the two layers of spilled soup.','bomb','coffee-mug','first',17,'bomb43 fan44','slime32 slime35 slime53','1:9'],
 ['Sock drop','One Clean Sock','Drop the missing pair into the two mail slots. Clear pieces below the parcels.','col','left-sock','delivery',20,'col30 col51','bubble41 bubble42','3:8'],
 // Accounting
 ['Growing interest','Mint Condition','Match through the repaired green strip to grow a garden of paper money.',3,'coin-slot','restore',17,'kite33 fan55','memo26 memo62','3:11'],
 ['Petty cash dash','The Brass Penny','Crack both safes beside the center counter. Each one refunds a move.','stamp','open-safe','first',17,'stamp44','safe22 safe66 payroll26 payroll62','2:9'],
 ['Bead rush','Golden Abacus','Roll through the four corners. Bubbles pop their neighbors.','kite','abacus','first',19,'kite44 prism34','bubble22 bubble66 payroll26 payroll62','2:11'],
 ['Signed in triplicate','Three Signatures','Break every stitch. A match on a contract voids the whole thing.',0,'credit-slip','seams',18,'fan34 col57','contract22 contract64',''],
 ['Mystery expense','Raspberry Audit','Account for two red receipts. Collecting red pieces pays down both at once.',0,'tax-bracket','first',18,'prism44','receipt23 receipt65 audit45','0:13'],
 // Human Resources
 ['Break room blitz','The Big Squeeze','Burst the linked bubbles to clear the break room in a chain reaction.','fan','water-cooler','first',17,'fan43','bubble33 bubble34 bubble35 bubble44 bubble54 bubble64','1:13'],
 ['A minute early','Clock Watcher','Hit both clocks before they grow fresh layers. The belt advances every move.',2,'time-card','current',19,'plane53 stamp54','clock32 clock66 memo42','2:11'],
 ['Exit stamp','The Out Pass','A wax seal sits in each corner of the stamp’s impression.','stamp','punch-card','first',18,'stamp44','wax22 wax26 wax62 wax66',''],
 ['All staff email','Featherweight','Open both mailboxes to fire a row of rockets across the inbox.','row','inbox','first',19,'plane44 plane45','mailbox20 mailbox68 foil26 foil63','5:11'],
 ['Filed under fun','After Hours','Unfold the surprise pocket. Desk lamps turn into poppers when cleared.',4,'bow-tie','fold',20,'crane41 bomb47','spotlight32 spotlight46','4:10'],
 // Records
 ['Open drawers','The Side Hustle','Strike side drawers from the left or right. Your paper fan covers three rows.','fan','card-index','first',22,'fan43 plane44 crane54','archivebox31 archivebox47 cabinet55','1:9'],
 ['Chewed corners','Bookmark Bandit','The bookworm ate the margins. Spread green repairs and collect leaves.',3,'bookworm','restore',19,'bomb43 prism46','glue22 glue66','3:13'],
 ['Read between lines','Invisible Ink','Remove the files twice. Each completed file wipes its row clean.','col','binding-press','first',20,'col34 row44','paperwork24 paperwork64 ink21 ink27 ink61 ink67','0:8'],
 ['Cold storage','Certified Chilly','Thaw the ice and deliver the chilled mail to the exits below.',1,'dust-jacket','delivery',20,'col31 plane53 crane34 col62','frost33 frost35',''],
 ['Shred party','The Last Strip','Tear every central stitch and disable the two shredders before scraps pile up.','kite','accordion','seams',21,'kite34 bomb36','shredder23 shredder67',''],
 // IT
 ['Debug the wings','Bug Collector','The kite cuts both diagonals. Aim through clusters of ink.','kite','paper-bug','first',20,'kite44 crane54','ink22 ink26 ink62 ink66 bubble43 bubble45','2:11'],
 ['On hold','Hold Please','Collect wind and water as the board turns. The hold music has outlasted four supervisors.',5,'cooling-fan','wind',19,'fan44 prism24','','5:13 1:11'],
 ['Lost connection','Packet Delivery','Use the foldgates to route paper between islands. A copier releases two planes.','plane','quadrants','portals',20,'crane22 plane66','copier12 blackout57 blackout75','5:11'],
 ['Power cycle','Department of Thunder','Clear the two banks of foil. Each column rocket points straight at a bank.',2,'power-plug','wind',23,'col31 col37 fan54','foil11 foil17 foil21 foil27','2:12'],
 ['Ticket closed','One Last Glider','Cut the stitches and deliver both tickets to their marked exits.','plane','ticket','rescue',22,'plane33 col34 row64 col41 col42','','5:13'],
 // Executive
 ['Grand entrance','The Velvet Rope','Free the carpet by loosening the ribbons and matching the stage lights.',0,'red-carpet','first',20,'bomb34 bomb44','ribbon13 ribbon15 spotlight43 spotlight55','0:12'],
 ['Executive lunch','Reserved Seating','Pass the folders around the rotating table. Clear the contracts and the tea.',1,'board-table','current',21,'stamp44 crane45','contract33 contract55 bubble35 bubble53','1:13'],
 ['Motion carried','Gavel of Approval','The court needs two hits per docket. A cascade dismisses a docket at once.','stamp','paper-gavel','first',21,'stamp34 fan65','docket22 docket63 contract44','4:13'],
 ['To the rafters','Standing Ovation','Repair the podium and free the lights. Each one leaves a popper behind.',5,'podium','restore',21,'crane23 bomb54','spotlight31 spotlight47 spotlight65','5:14'],
 ['Everybody wins','CEO of Confetti','Combine the two Confetti Bombs to clear the floor. Finish off the glitter stuck in the corners.','prism','crown','first',21,'prism43 prism44 crane75','slime22 slime26 slime62 slime66','0:12 4:12']
];
export const BONUS_COUNT=cards.length;
function edition(chapter){
 if(!Number.isInteger(chapter)||chapter<1||chapter>10000000)throw RangeError('Chapter must correspond to a playable boss case.');
 // Multiplying the cycle by 11 visits all 30 stage positions before repeating
 // their order. A new seed, revised goal and power variation distinguish editions.
 const loop=Math.floor((chapter-1)/cards.length);
 const i=(chapter-1+11*loop)%cards.length;
 return {loop,i,card:cards[i]};
}
export function bonusInfo(chapter){
 const {loop,card:[name,stamp,desc,motif]}=edition(chapter);
 const suffix=loop?' · '+(loop+1):'';
 return {name:name+suffix,desc,stamp:stamp+suffix,motif};
}
const cells=(s,entries,fn)=>{
 for(const code of entries.split(' ').filter(Boolean)){
  const i=Number(code.at(-2))*s.n+Number(code.at(-1));
  if(!s.mask[i]||!s.tiles[i]||s.tiles[i].cargo||s.obstacles[i])throw Error('Invalid bonus position '+code+' on '+s.bonus);
  fn(code.slice(0,-2),i);
 }
};
export function bonusBoard(chapter){
 const {loop,i,card:[,,,,shape,recipe,moves,powers,props,collection]}=edition(chapter);
 const level=chapter*10,seed=(Math.imul(chapter,48419)+1823)>>>0;
 // Replace recipe obstacles with the exact bonus arrangement, keeping the
 // engine's lane, gate, belt, portal or repair geometry on a settled board.
 const plan={shape,recipe,boss:false},s=makeLevel(level,seed,plan);
 const plain=recipe==='first'?s:makeLevel(level,seed,{...plan,recipe:'first'});
 Object.assign(s,{bonus:chapter,partner:0,charge:0,uses:0,moves,initialMoves:moves});
 s.tiles=plain.tiles.map((t,j)=>!s.mask[j]||s.fold?.gate===j?null:s.tiles[j]?.cargo?s.tiles[j]:t);
 s.obstacles=s.obstacles.map((o,j)=>s.fold?.gate===j?o:null);
 s.goals=s.goals.filter(g=>['seams','unfold','restore','cargo'].includes(g.kind));
 if(s.patches)s.goals.find(g=>g.kind==='restore').total=Math.min(19,12+Math.floor(i/4));
 const goal=(kind,total,fields={})=>s.goals.push({kind,total,done:0,...fields});
 cells(s,props,(type,j)=>{
  const def=OBSTACLES[type];
  s.obstacles[j]={type,hp:def.hp,goal:true,...(type==='receipt'?{color:0}:{})};
  if(def.solid)s.tiles[j]=null;
 });
 if(props)goal('obstacles',s.obstacles.filter(o=>o?.goal).length);
 // A seed changes the distribution of colors, never the wording of a case.
 for(const spec of collection.split(' ').filter(Boolean)){
  const [c,total]=spec.split(':').map(Number);
  goal('color',total,{c});
 }
 cells(s,powers,(type,j)=>{s.tiles[j].p=type});
 if(loop){
  s.moves=s.initialMoves=moves+4;
  const options=['plane','row','bomb','col','kite','stamp','crane','fan'];
  const places=s.tiles.flatMap((t,j)=>t&&!t.p&&!t.cargo&&!s.obstacles[j]?[j]:[]);
  const choose=((seed>>>5)+loop)%places.length;
  s.tiles[places[choose]].p=options[(loop+i)%options.length];
  for(const g of s.goals)if(g.kind==='color')g.total+=loop%4;
 }
 return s;
}
