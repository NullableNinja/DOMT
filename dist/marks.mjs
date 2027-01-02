// The small things that ride on pieces: coins and Golden Paper. The week's item used to ride
// along too. Now it is counted from what a move does, so it only flies to its counter.
// This decides which kinds a board may carry and which one is explained on it.
// Marks are decoration. Nothing here draws a random number or moves a piece.
import {isOpen} from './schedule.mjs';
import {QUIET} from './labels.mjs';

const FIELD={gold:'gilded',coin:'coin'};
export const KINDS=Object.keys(FIELD),MAX_KINDS=2;
// Said once for each kind, and kept in save.seen like every other first-time tip.
export const seenKey=kind=>'mark-'+kind;
export const MARK_KEYS=[...KINDS,'item'].map(seenKey);
const known=(s,kind)=>!!s.seen?.[seenKey(kind)];
// Golden Paper counts quietly until it is introduced, and nobody sees it until then.
const visible=(s,kind)=>kind!=='gold'||isOpen(s,'gold');
export const carries=(b,kind)=>b.tiles.some(t=>t?.[FIELD[kind]]);
export const marksOn=(s,b)=>KINDS.filter(kind=>visible(s,kind)&&carries(b,kind));

// Two kinds at most, and only one of them may be new. The rest wait for a later level.
// Nothing is explained on the first ten levels, so nothing new appears there either.
export function mayAdd(s,b,kind){
 if(!visible(s,kind))return true;
 const on=marksOn(s,b).filter(k=>k!==kind);
 if(on.length>=MAX_KINDS)return false;
 return known(s,kind)||!b.told&&b.level>QUIET&&on.every(k=>known(s,k));
}
// Golden Paper that turns up in the middle of a level is only for players who know it.
export const mayFind=(s,b)=>!visible(s,'gold')||known(s,'gold')&&mayAdd(s,b,'gold');
// The mark to point at now, or null. `b.told` is the kind this board has explained, so a
// board dealt before this rule, with three new kinds on it, still explains only one.
export function markDue(s,b){
 if(!['journey','replay'].includes(s.mode)||b.status!=='playing'||b.level<=QUIET||b.lesson||b.lab||b.testId)return null;
 const kind=marksOn(s,b).find(k=>!known(s,k)&&(!b.told||b.told===k));
 if(!kind)return null;
 const mid=(b.n-1)/2,off=i=>Math.hypot(i%b.n-mid,Math.floor(i/b.n)-mid);
 const at=b.tiles.flatMap((t,i)=>t?.[FIELD[kind]]?[i]:[]).sort((i,j)=>off(i)-off(j));
 return {kind,i:at[0]};
}
export function told(s,b,kind){s.seen??={};s.seen[seenKey(kind)]=true;b.told=kind}
// Gone before anybody could have read it. It comes back after the move.
export function untold(s,kind){delete s.seen[seenKey(kind)]}
export const validTold=x=>KINDS.includes(x)||x==='item';
