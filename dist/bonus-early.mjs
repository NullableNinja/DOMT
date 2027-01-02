// The bonus stage after a boss may only use rules its world has taught. These arrangements
// replace the few that came too early. Names, stamps and sheets stay the same, and later
// laps of the building still deal the original ones. bonus-early-test.mjs checks the rule.
import {AIR} from './curriculum.mjs';
import {findMatches} from './engine.mjs';
// The first thirty also collect about three times as much, so a stage is more than two swipes.
export const EARLY={
 1:{desc:'Send the plane and rocket together to clear a whole line of crates.',recipe:'first',powers:'plane33 row34',props:'crate50 crate54 crate57',collection:'0:26 2:26'},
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
 32:{desc:'Match beside each letter twice. Match next to the stitches to open the tag.',props:'envelope52 envelope56'},
 40:{desc:'Open both letters and clean up the ink. Flames pay for the rest.',props:'envelope22 envelope26 ink71 ink74 ink77'},
 45:{desc:'Peel the laminate off the tie. Clear its central stitches.',props:'laminate23 laminate64'},
 46:{desc:'Match beside each cabinet to open its drawers. A power opens two.',props:'cabinet32 cabinet36 memo74'},
 48:{desc:'Spread repairs through the tower. Match twice on both stacks of paperwork.',props:'paperwork31 paperwork37'},
 51:{moves:23,desc:'Chase the lightning around the switch. Each badge needs two matches.',props:'lanyard42 lanyard46'},
 56:{desc:'Open the hidden pocket. Match on or beside each badge twice.',props:'lanyard42 lanyard46 bubble43 bubble45'},
 70:{desc:'Collect leaves around the ring. Clear both wax seals on the way.',props:'wax41 wax47'},
 71:{desc:'Clear both wax seals. Open the folded pocket to find the rest of the shift.',props:'wax52 wax56 lanyard24'}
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
