// The very first bonus stage, right after level 5. Crates, rockets and planes: a player has met
// them all by then. It starts calm, and from the third move on Pip throws in a power-up every
// other move, so it ends with a bang. bonus-opening-test.mjs measures it.
//
// Its number is the last one a save may hold. Bonus numbers follow the bosses and never get that
// far, and every older version accepts it in a file, so a save needs no new field.
import {makeLevel} from './engine.mjs';
import {withoutAir} from './bonus-early.mjs';
export const OPENING=10000000,AFTER=5;
export const openingInfo={name:'Crack a Smile',desc:'Somebody stacked the boxes into a face.',stamp:'First Laugh',motif:'plane'};
// It has no page in the album, so it is left out wherever stamps are counted.
export const albumStamps=s=>Object.keys(s.stamps||{}).filter(n=>+n!==OPENING);
// The level a board stands at. The number of this one only looks like a level.
export const standsAt=s=>s.bonus===OPENING?AFTER:s.level;
export const bonusSpot=n=>'After level '+(n===OPENING?AFTER:n*10+5).toLocaleString('en-US');
// Two eyes and a grin.
const FACE=[18,21,33,38,42,45,51,52],MOVES=11,WATER=36;
export function openingBoard({seed=5,water=WATER,moves=MOVES}={}){
 const s=makeLevel(AFTER,seed,{shape:'full-sheet',recipe:'first',boss:false});
 withoutAir(s);
 for(const i of FACE){s.obstacles[i]={type:'crate',hp:1,goal:true};s.tiles[i]=null}
 // A save checks that the level of a bonus stage is ten times its number.
 return Object.assign(s,{level:OPENING*10,bonus:OPENING,partner:0,charge:0,uses:0,moves,initialMoves:moves,
  goals:[{kind:'obstacles',total:FACE.length,done:0},{kind:'color',c:1,total:water,done:0}]});
}
// Where Pip's next power-up lands. A plane while there are boxes, for it finds one by itself.
// Then a rocket, in the row with the most pieces that are still wanted.
function landing(s){
 const wanted=s.goals.filter(g=>g.kind==='color'&&g.done<g.total).map(g=>g.c),boxes=s.obstacles.some(o=>o?.goal);
 const free=s.tiles.flatMap((t,i)=>t&&!t.p&&!t.cargo&&!s.obstacles[i]?[i]:[]);
 const row=i=>{const from=i-i%s.n;let n=0;for(let j=from;j<from+s.n;j++)n+=s.obstacles[j]?.goal?1:wanted.includes(s.tiles[j]?.c)&&!s.tiles[j].p?1:0;return s.tiles.slice(from,from+s.n).some(t=>t?.p==='row')?0:n};
 const middle=i=>Math.abs(i%s.n-(s.n-1)/2)*.1;
 const at=free.sort((a,b)=>row(b)-middle(b)-row(a)+middle(a)||a-b)[0];
 return at===undefined?null:{i:at,p:boxes&&!s.tiles.some(t=>t?.p==='plane')?'plane':'row'};
}
// Changes the board after a move. Returns what Pip did, for the show: the spaces of his power-ups and
// the moves he found. He never lets the last move go by, so this stage cannot be lost.
const EVERY=2,MORE=3;
export function pipJoins(s,from=3){
 if(s.bonus!==OPENING||s.status!=='playing')return null;
 const spots=[],late=s.turn>=s.initialMoves-3,count=late?2:s.turn>=from&&(s.turn-from)%EVERY===0?1:0,moves=s.moves<=1?MORE:0;
 for(let k=0;k<count;k++){const x=landing(s);if(x){s.tiles[x.i]={...s.tiles[x.i],p:x.p};spots.push(x.i)}}
 s.moves+=moves;
 return spots.length||moves?{spots,moves}:null;
}
export const pipSays=x=>x.moves?'Pip found '+x.moves+' more moves!':x.spots.length>1?'Pip threw in two more!':'Pip threw in a power-up!';
