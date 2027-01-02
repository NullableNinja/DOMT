// How often people rescue the friend, and how much time is left. node rescue-report.mjs [games]
// Seconds are what somebody takes to find a move, from half to one and a half times the number. Falling pieces
// cost nothing, because the clock waits for them. Nobody is as quick as a program: these are human speeds.
import {rescueBoard,playRescue,opened,drains,passes,TENTHS} from './dist/rescue.mjs';
import {legalMoves} from './dist/engine.mjs';
import {policy,child} from './play-policy.mjs';
import {casual} from './casual-player.mjs';
const games=+process.argv[2]||200;
const any=seed=>{let n=seed>>>0;return {choose(s){n=(Math.imul(n,1664525)+1013904223)>>>0;const m=legalMoves(s);return m[Math.floor(n/4294967296*m.length)]}}};
export const PLAYERS=[['quick',seed=>policy(seed),2],['ordinary',seed=>policy(seed),3],['unhurried',seed=>casual(seed),5],['child of six',seed=>child(seed),8],['any move at all',any,5],['very slow child',seed=>child(seed),12]];
export function game(make,every,seed,{clock=true,tries=0,n:stage=3}={}){
 const bot=make(seed);let s=rescueBoard(stage,{clock,tries,seed:(seed*7919)>>>0}),shakes=0,low=s.moves,early=s.moves,spent=0,n=seed>>>0;
 const rand=()=>(n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296;
 while(s.status==='playing'){
  const m=bot.choose(s),took=every*1000*(.5+rand()),left=s.moves-Math.round(passes(0,took)/100);spent+=took/1000;
  // The cabinet does not wait for a move that is still being looked for.
  if(clock&&left<=0){low=0;s={...s,moves:0,status:'lost'};break}
  const r=playRescue(s,m.a,m.b,clock?left:undefined);if(!r.valid)throw Error('refused');
  low=Math.min(low,clock?left:r.state.moves);if(spent<30)early=low;
  s=r.state;shakes+=r.frames.some(f=>f.kind==='shuffle');
 }
 return {won:s.status==='won',turns:s.turn,left:s.moves,low,early,spent,shakes,open:opened(s),drains:drains(s).length};
}
if(process.argv[1]?.endsWith('rescue-report.mjs')){
 const at=(a,q)=>a.length?a[Math.floor((a.length-1)*q)]:0,pct=x=>(100*x).toFixed(0).padStart(3)+'%';
 for(const [who,make,every] of PLAYERS){
  const play=o=>Array.from({length:games},(_,k)=>game(make,every,k*104729+17,o)),won=g=>g.filter(x=>x.won).length/games;
  const a=play({}),b=play({tries:1}),c=play({clock:false}),left=a.filter(x=>x.won).map(x=>x.left/10).sort((x,y)=>x-y),avg=(g,f)=>g.reduce((v,x)=>v+f(x),0)/g.length;
  console.log((who+', '+every+' s').padEnd(22)+'first try'+pct(won(a)),'with a second'+pct(1-(1-won(a))*(1-won(b))),'left '+[.1,.5,.9].map(q=>at(left,q).toFixed(0)).join('/').padEnd(9),'least in the first 30 s',(Math.min(...a.map(x=>x.early))/10).toFixed(0),'moves',avg(a,x=>x.turns).toFixed(1),'shakes',avg(a,x=>x.shakes).toFixed(1),'| no clock'+pct(won(c)),'left',avg(c,x=>x.left).toFixed(0));
 }
}
