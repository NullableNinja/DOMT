// The bonus stage after a boss may only use rules its world has taught. These arrangements
// replace the few that came too early. Names, stamps and sheets stay the same, and later
// laps of the building still deal the original ones. bonus-early-test.mjs checks the rule.
import {AIR} from './curriculum.mjs';
import {findMatches} from './engine.mjs';
export const EARLY={
 1:{desc:'Send the plane and rocket together to clear a whole line of crates.',props:'crate50 crate54 crate57 crate22 crate25',collection:'0:22 2:12'},
 2:{desc:'Open the crates caught under the arch. The plane finds one by itself.',powers:'plane33'},
 3:{desc:'Collect moons from both shelves. Pop the bubble wrap on the way.',recipe:'first',props:'bubble52 bubble56'},
 6:{desc:'Undo the stitches and collect leaves. Each safe pays back a move.',recipe:'seams',props:'safe26 safe62'},
 7:{props:'safe22 safe66 crate26 crate62'},
 8:{props:'bubble22 bubble66 bubble26 bubble62'},
 9:{desc:'Break every stitch. Both parcels have a power inside.',props:'cache22 cache64'},
 10:{desc:'Somebody locked away the red receipts. Collect flames and crack both safes.',props:'safe23 safe65 bubble45'},
 12:{desc:'Reach both copiers before the morning queue. Each one sends out planes.',recipe:'first',props:'copier32 copier66 bubble42'},
 13:{desc:'Thaw a frozen piece in each corner. The stamp reaches all four.',props:'frost22 frost26 frost62 frost66'},
 14:{props:'mailbox20 mailbox68 crate26 crate63',collection:'5:18 1:10'},
 16:{desc:'Open both parcels and the safe. Your paper fan covers three rows.',props:'cache31 cache47 safe55'},
 17:{desc:'The bookworm spilled ink in the margins. Clean it up and collect leaves.',recipe:'first',props:'ink22 ink66 ink26 ink62'},
 18:{desc:'Break both seals and clean up the ink around them.',props:'foil24 foil64 ink21 ink27 ink61 ink67'},
 20:{desc:'Tear every central stitch and empty the two file cabinets.',props:'cabinet23 cabinet67'},
 22:{desc:'Collect wind and water while the belt keeps moving. The hold music has outlasted four supervisors.',recipe:'current'},
 23:{desc:'Collect wind from all four islands. A copier releases two planes.',recipe:'first',props:'copier12 ink57 ink75'},
 24:{recipe:'first'},
 26:{desc:'Free the carpet from its tape and match the stage lights.',props:'tape13 tape15 spotlight43 spotlight55',collection:'0:20 4:10'},
 27:{desc:'Pass the folders around the rotating table. Each memo pays back a move.',props:'memo33 memo55 bubble35 bubble53'},
 28:{desc:'The evidence is in two file cabinets. A power opens two drawers at once.',props:'cabinet22 cabinet63 spotlight44'},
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
// The sixth piece arrives with level 37. Until then its places get one of the other five.
export function withoutAir(s){
 if(s.level>=AIR)return;
 s.colors=5;
 s.tiles.forEach((t,i)=>{
  if(t?.c!==5)return;
  for(let k=0;k<5;k++){t.c=(i*3+k)%5;if(!findMatches(s).length)return}
  throw Error('No room for a fifth color on bonus '+s.bonus);
 });
}
