// The bonus stage after a boss may only use rules its world has taught. These arrangements
// replace the few that came too early. Names, stamps and sheets stay the same, and later
// laps of the building still deal the original ones. bonus-early-test.mjs checks the rule.
import {AIR} from './curriculum.mjs';
import {findMatches} from './engine.mjs';
// The first thirty also collect about three times as much, so a stage is more than two swipes.
export const EARLY={
 1:{desc:'The plane finds one crate by itself. Clear the rest of the line.',recipe:'first',powers:'plane33',props:'crate50 crate54 crate57',collection:'0:20 2:20'},
 2:{desc:'Open the crates caught under the arch. Each plane finds one for you.',recipe:'first',powers:'plane33 plane34',props:'crate51 crate56 crate72',collection:'1:20'},
 3:{desc:'Collect moons from both shelves. Pop the bubbles on the way.',recipe:'first',powers:'prism13',props:'bubble52 bubble56',collection:'4:18'},
 4:{desc:'The soup is bubbling over. Burst it with a popper and a rocket.',recipe:'first',powers:'bomb43 row44',props:'bubble32 bubble35 bubble53',collection:'1:54'},
 5:{desc:'The missing pair is taped to the fence. Peel it off and pop the bubbles.',recipe:'first',powers:'col30 col51',props:'tape32 tape61 bubble42',collection:'3:44'},
 6:{desc:'Somebody taped up the paper money. Peel it off and collect the leaves.',recipe:'first',powers:'plane33 bomb55',props:'tape26 tape62',collection:'3:16'},
 7:{desc:'The petty cash moved to cardboard. Break the four boxes around the counter.',recipe:'first',powers:'bomb44 row45',props:'crate22 crate26 crate62 crate66',collection:'2:26'},
 8:{desc:'Roll through the four corners. Bubbles pop their neighbors.',recipe:'first',powers:'kite44 prism34',props:'bubble22 bubble26 bubble62 bubble66',collection:'2:32'},
 9:{desc:'Three signatures, all under tape. Match beside each strip.',recipe:'first',powers:'plane34 col57',props:'tape22 tape44 tape64',collection:'3:22'},
 10:{desc:'Two spills and a pile of red receipts. Collecting red pays for everything.',recipe:'first',powers:'prism44',props:'slime23 slime65',collection:'0:24'},
 11:{desc:'Burst the linked bubbles to clear the break room in a chain reaction.',recipe:'first',powers:'kite43',props:'bubble33 bubble34 bubble35 bubble44 bubble54 bubble64',collection:'1:26'},
 12:{desc:'Copy the time card twice. Each copier gives you two planes.',recipe:'first',powers:'plane53 bomb54',props:'copier32 copier66',collection:'2:20'},
 13:{desc:'There is tape in each corner of the card. Clear the middle first.',recipe:'first',powers:'bomb44 fan45',props:'tape22 tape26 tape62 tape66',collection:'0:20'},
 14:{desc:'Open both mailboxes to fire a row of rockets across the inbox.',recipe:'first',powers:'plane44 plane45',props:'mailbox20 mailbox68 crate26 crate63',collection:'5:36'},
 15:{desc:'Stay a little late. The copiers still have four planes in them.',recipe:'first',powers:'kite41 bomb47',props:'copier32 copier46',collection:'4:20'},
 16:{desc:'Break the boxes in the drawer. Your paper fan covers three rows.',recipe:'first',powers:'fan43 plane44 kite54',props:'crate31 crate47 crate55',collection:'1:32'},
 17:{desc:'The bookworm ate the margins. Somebody taped what is left. Collect the leaves.',recipe:'first',powers:'bomb43 prism46',props:'tape22 tape66',collection:'3:28'},
 18:{desc:'Ink on two rows. One good rocket wipes a whole row clean.',recipe:'first',powers:'col34 row44',props:'ink21 ink24 ink27 ink61 ink64 ink67',collection:'0:14'},
 19:{desc:'Pop the bubbles and deliver the chilled mail to the exits below.',recipe:'delivery',powers:'col31 plane53 stamp34 col62',props:'bubble33 bubble35',collection:'3:24'},
 20:{desc:'Tear every central stitch and peel off the last two strips.',recipe:'seams',powers:'kite34 bomb36',props:'tape23 tape67',collection:'1:22'},
 21:{desc:'The kite cuts both diagonals. Aim through clusters of ink.',recipe:'first',powers:'kite44 plane54',props:'ink22 ink26 ink62 ink66 bubble43 bubble45',collection:'2:16'},
 22:{desc:'Collect wind and water while you wait. The hold music has outlasted four supervisors.',recipe:'first',powers:'fan44 prism24',props:'',collection:'5:14 1:14'},
 23:{desc:'The islands have lost contact. Hit the copier twice and two planes cross the gaps.',recipe:'first',powers:'plane22 plane66',props:'copier12 ink57 ink75',collection:'5:18'},
 24:{desc:'Clear the two banks of crates. Each column rocket points straight at a bank.',recipe:'first',powers:'col31 col37 fan54',props:'crate11 crate17 crate21 crate27',collection:'2:24'},
 25:{collection:'5:42'},
 26:{desc:'Free the carpet. Peel the tape and start both copiers.',recipe:'first',powers:'bomb34 bomb44',props:'tape13 tape15 copier43 copier55',collection:'0:24'},
 27:{desc:'Lunch is over. Clear the boxes and the bubbly tea off the table.',recipe:'first',powers:'stamp44 crane45',props:'crate33 crate55 bubble35 bubble53',collection:'1:22'},
 28:{desc:'The heating broke, so court is brief. Ice takes two hits and ink takes one.',recipe:'first',powers:'stamp34 fan65',props:'frost22 frost63 ink44',collection:'4:24'},
 29:{desc:'Three safes up in the rafters. Each one you crack pays a move.',recipe:'first',powers:'crane23 bomb54',props:'safe31 safe47 safe65',collection:'5:22'},
 30:{collection:'0:24 4:24'},
 31:{recipe:'first'},
 32:{desc:'Match beside each safe twice. Match next to the stitches to open the tag.',props:'safe52 safe56'},
 33:{desc:'Swipe the plane into the rocket to hit all three crates on the coat rack.',props:'crate41 crate44 crate47'},
 34:{props:'bubble32 bubble53'},
 35:{desc:'The costume trunk is stuck. Match beside each of the three crates.',recipe:'first'},
 36:{desc:'The belt runs around the purse. Crack both safes and flatten the boxes.',props:'safe23 safe25 crate63 crate65'},
 37:{props:'bubble15 safe22'},
 38:{desc:'Combine the two cranes. Their six targets can reach every crate in the vault.',props:'crate11 crate17 crate31 crate37 crate71 crate77'},
 39:{desc:'Clean the ink off the spool. Both parcels have a power inside.',recipe:'first',props:'cache23 cache25 ink53 ink55'},
 40:{desc:'Crack both safes and clean up the ink. Flames pay for the rest.',props:'safe22 safe26 ink71 ink74 ink77'},
 42:{desc:'Someone pinned the mail to the notice board. All three parcels have a power inside.',recipe:'first',props:'cache21 cache41 cache47'},
 44:{desc:'The lift is full of boxes. The copier can send planes to both banks.',recipe:'first',props:'copier21 crate62 crate66'},
 45:{desc:'Peel the tape off the tie. Clear its central stitches.',props:'tape23 tape64'},
 46:{desc:'Both parcels have a power inside. Match on the lamp to leave a Popper.',props:'cache32 cache36 spotlight74'},
 47:{desc:'Collect wind on both pages. Clear the lamps to leave poppers behind.',recipe:'first'},
 48:{desc:'Somebody hid two safes in the rafters. Crack both for two extra moves.',recipe:'first',props:'safe31 safe37'},
 51:{moves:23,desc:'Chase the lightning around the switch. Each memo pays back a move.',props:'memo42 memo46'},
 52:{desc:'Fire the vertical rockets into the antennas. Both columns are full of crates.',props:'crate12 crate16 crate22 crate26'},
 53:{desc:'Two ink spills interrupt the cable. Clear them and pop the bubble wrap.',recipe:'first'},
 56:{desc:'Open the hidden pocket. Each memo pays back a move.',props:'memo42 memo46 bubble43 bubble45'},
 58:{desc:'Ink in all four corners. Two copiers send planes to help.',props:'ink21 ink27 ink61 ink67 copier24 copier64'},
 59:{desc:'Collect wind as the music turns the board. Lamps leave Poppers and memos pay back moves.',props:'spotlight22 spotlight26 memo42 memo46'},
 61:{desc:'The mitten froze stiff. Break the ice while collecting flames.',recipe:'first'},
 64:{desc:'Both banks are closed. Break the two safes for two extra moves.',recipe:'first'},
 66:{desc:'Clear the boxes and release the till. Both safes award extra moves.',props:'crate23 crate25 safe52 safe56 crate73'},
 67:{desc:'Ride the sliding belt. Clear the two memos and gather purple moons.',recipe:'current'},
 68:{desc:'The ribbon is held on with tape. Free both ends and break every central stitch.',props:'tape18 tape51'},
 70:{desc:'Collect leaves around the ring. Free both glued pieces on the way.',props:'glue41 glue47'},
 71:{desc:'Free both glued pieces. Open the folded pocket to find the rest of the shift.',props:'glue52 glue56 memo24'},
 72:{desc:'Clear both sides of the window. Hit the lamps for extra poppers.',recipe:'first'},
 73:{desc:'Somebody glued the heart shut. Match on both spots to free it.',recipe:'first',props:'glue22 glue26'},
 75:{desc:'Clear two memos and send both files down the keyhole to the collection desk.',props:'memo27 memo33'},
 79:{desc:'Send both books back down the bookmark. The lamps leave poppers for the late shift.',props:'spotlight34 spotlight54 spotlight74'},
 84:{desc:'The paper wings are clipped. The crane can reach both pieces of foil.',recipe:'first'},
 86:{props:'glue22 glue26 glue62 glue66'},
 87:{props:'copier22 copier66 ink26 ink62'},
 89:{desc:'Move through the notebook gates. Each safe you crack pays a move.',props:'safe22 safe46 safe62'},
 90:{props:'memo25 copier31 cache56'},
 91:{desc:'Cut the stitches on the tower. Put out the three scorch marks before they spread.',props:'scorch32 scorch36 scorch64'},
 93:{desc:'Gravity rotates. Pull both ribbons loose and take the memos on the way.',props:'ribbon20 memo23 memo46 ribbon50'},
 94:{desc:'The stamp reaches the bottom two corners. Match beside each letter twice.',props:'envelope53 envelope55 envelope82 envelope86'},
 95:{desc:'The stand is dark. Use the cranes on hard-to-reach lamps.',recipe:'first'},
 96:{desc:'Time turns the board. Clear the handle with the vertical rocket and put out the two scorch marks.',props:'scorch32 scorch36 foil64 foil84'},
 98:{desc:'Open all three letters before the alarm rings. Memos refund one move each.',props:'envelope12 envelope16 memo42 memo46 envelope64'},
 99:{desc:'Use the gates to reach the other side of the dial. Three pieces are glued in place.',props:'glue14 glue42 glue74'},
 // From here on each world has its own extra on the picnic blanket, always one it has taught.
 104:{desc:'Somebody is missing on the list. Clear the two stacks of paperwork and collect leaves.',recipe:'first',props:'paperwork32 paperwork36'},
 105:{desc:'Cut the stitches and open both letters for the very first employee.',props:'envelope34 envelope54'},
 109:{desc:'Cut the stitches and keep the scorch away from the exit.',props:'scorch34 scorch54'},
 113:{desc:'Cut the stitches and melt the ice. Sugar cubes look just like it.',props:'frost34 frost54 frost32 frost36'},
 117:{desc:'Cut the stitches and pop the soup bubbles.',props:'bubble34 bubble54 bubble52 bubble56'},
 121:{desc:'Cut the stitches and wipe up what the boots brought in.',props:'slime34 slime54'},
 130:{desc:'Cut the stitches and cash both pay stubs. The change is exact.',props:'payroll34 payroll54'},
 134:{desc:'Cut the stitches and break the old attic cartons.',props:'corrugated34 corrugated54'},
 138:{desc:'Cut the stitches and dry the puddles on the platform.',props:'ink34 ink54 ink52 ink56'},
 142:{desc:'Cut the stitches and clear the crates off the plank.',props:'crate34 crate54 crate32 crate36'},
 146:{desc:'Cut the stitches and untie both bows. Somebody is asleep.',props:'ribbon34 ribbon54'},
 155:{desc:'Cut the stitches and empty the flower boxes. Mind the sprouts.',props:'crate34 crate54 crate52 crate56'},
 159:{desc:'Cut the stitches and see what is in the parcels. Everybody brought something.',props:'cache34 cache54'},
 163:{desc:'Cut the stitches and put out the scorch before it finds the dry grass.',props:'scorch34 scorch54 scorch52'},
 167:{desc:'Cut the stitches and work through both piles. The list keeps growing.',props:'paperwork34 paperwork54'},
 171:{desc:'Cut the stitches and crack both safes. Each one pays a move.',props:'safe34 safe54'},
 180:{desc:'Cut the stitches and peel the laminate before it blows away.',props:'laminate34 laminate54'},
 184:{desc:'Cut the stitches and unpack the travel desk, drawer by drawer.',props:'cabinet34 cabinet54'}
};
const AT=['name','stamp','desc','motif','shape','recipe','moves','powers','props','collection'];
export const fitted=(chapter,card)=>EARLY[chapter]?AT.map((k,i)=>EARLY[chapter][k]??card[i]):card;
// The sixth piece has a level of its own. Until then its places get one of the other five.
export function withoutAir(s){
 if(s.level>=AIR)return;
 s.colors=5;
 s.tiles.forEach((t,i)=>{
  if(t?.c!==5)return;
  for(let k=0;k<5;k++){t.c=(i*3+k)%5;if(!findMatches(s).length)return}
  throw Error('No room for a fifth color on bonus '+s.bonus);
 });
}
