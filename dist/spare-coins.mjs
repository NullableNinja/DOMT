// A coin for every move that is left over, with the first win of a level. Only the player's own moves count:
// not the ones that were bought, and not the ones Pip lent after a few losses.
import {ownMoves} from './spend.mjs';
export const spareMoves=b=>b.status==='won'?Math.max(0,ownMoves(b)-(b.assisted||0)):0;
// What this win pays, or is about to. finishBoard() asks before the stars of the level are written down.
export const sparePay=(s,b)=>s.mode==='journey'&&!s.stars[b.level]?spareMoves(b):0;
// The show has a dart for each move up to twelve, and the last one stands for the rest. So do its coins.
export function coinsOf(count,pay){
 return Array.from({length:count},(_,k)=>k<count-1?+(k<pay):Math.max(0,pay-k));
}
export const spareWords=n=>n+(n===1?' move':' moves')+' to spare: +'+n;
