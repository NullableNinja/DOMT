// How often four players rescue the friend, and how long it takes. node rescue-report.mjs [games]
// The clock runs only while the board rests, so a move costs the time somebody looks for it.
import {rescueBoard,playRescue,opened,drains,TENTHS,clocked} from './dist/rescue.mjs';
import {legalMoves} from './dist/engine.mjs';
import {policy,child} from './play-policy.mjs';
import {casual} from './casual-player.mjs';
const games=+process.argv[2]||200;
export const PLAYERS=[['child of six',seed=>child(seed),5],['any move at all',seed=>{let n=seed>>>0;return {choose(s){n=(Math.imul(n,1664525)+1013904223)>>>0;const m=legalMoves(s);return m[Math.floor(n/4294967296*m.length)]}}},5],['sofa',seed=>casual(seed),3.5],['ordinary',seed=>policy(seed),2.5]];
export function game(make,every,seed,{clock=true,tries=0}={}){
 const bot=make(seed);let s=rescueBoard(3,{clock,tries,seed:(seed*7919)>>>0}),left=TENTHS,shakes=0,low=left,n=seed>>>0;
 const rand=()=>(n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296;
 while(s.status==='playing'){
  const m=bot.choose(s);left-=Math.round(every*10*(.6+rand()*.8));
  const r=playRescue(s,m.a,m.b,clock?left:undefined);if(!r.valid)throw Error('refused');
  s=r.state;if(clock)left=s.moves;low=Math.min(low,s.moves);shakes+=r.frames.some(f=>f.kind==='shuffle');
 }
 return {won:s.status==='won',turns:s.turn,left:s.moves,low,shakes,open:opened(s),drains:drains(s).length};
}
if(process.argv[1]?.endsWith('rescue-report.mjs'))for(const [who,make,every] of PLAYERS)for(const [clock,tries] of [[true,0],[true,1],[false,0]]){
 const g=Array.from({length:games},(_,k)=>game(make,every,k*104729+17,{clock,tries})),avg=f=>g.reduce((v,x)=>v+f(x),0)/games;
 console.log(who.padEnd(16)+(clock?tries?'2nd try ':'clock   ':'no clock'),'rescued',(100*avg(x=>+x.won)).toFixed(0).padStart(3)+'%','moves',avg(x=>x.turns).toFixed(1).padStart(5),'left',avg(x=>clock?x.left/10:x.left).toFixed(0).padStart(4),'lowest',avg(x=>clock?x.low/10:x.low).toFixed(0).padStart(4),'shakes',avg(x=>x.shakes).toFixed(2),'open',avg(x=>x.open).toFixed(0),'drains',avg(x=>x.drains).toFixed(2));
}
