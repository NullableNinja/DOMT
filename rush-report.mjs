// How much three players clear in a Rush Hour, and what it pays. node rush-report.mjs [games] [theme] [round]
import {THEMES,rushBoard,afterRushMove,closeRush,cleared,paid,stepsDone,stepsOf,TENTHS} from './dist/rush.mjs';
import {legalMoves,move,ideas} from './dist/engine.mjs';
import {quick} from './dist/fall.mjs';
const games=+process.argv[2]||60;
let seed=1;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
// Seconds on the clock for each swipe, as the real board gave them, and how often the best move is seen
// instead of just any. Swipes come every 3, 1.6 and 0.9 seconds, and long chains stop the clock.
export const PLAYERS=[['child',2.75,.1],['ordinary',1.33,.35],['quick',.76,.6]];
const pick=(s,keen)=>{if(rand()<keen)return ideas(s,1)[0];const m=legalMoves(s).filter(m=>m.a!==m.b||rand()<.3);return m[Math.floor(rand()*m.length)]||legalMoves(s)[0]};
function game(n,every,keen,clock){
 let s=rushBoard(n,{clock,seed:Math.floor(rand()*2**32)}),left=TENTHS,turns=0;
 while(clock?left>0:s.moves>0){const m=pick(s,keen),r=move(s,m.a,m.b);left-=every*10*(.75+rand()*.5);
  afterRushMove(s,r.state,r.frames,Math.ceil(left));s=r.state;turns++}
 const end=closeRush(s);return {total:end.total,before:end.from,turns};
}
const at=(a,q)=>a[Math.floor((a.length-1)*q)];
const only=process.argv[3];
for(const [k,t] of THEMES.entries()){
 if(only&&only!==t.id)continue;
 const n=2*k+2+10*(+process.argv[4]||(k?0:1));console.log('\n'+t.name+' '+stepsOf(n).join(' / ')+', without the clock '+stepsOf(n,false).join(' / '));
 for(const [who,every,keen] of PLAYERS)for(const clock of [true,false]){
  const g=Array.from({length:games},()=>game(n,every,keen,clock)),a=g.map(x=>x.total).sort((x,y)=>x-y),avg=f=>g.reduce((v,x)=>v+f(x),0)/games;
  console.log(who.padEnd(9)+(clock?'clock   ':'20 moves'),'moves',avg(x=>x.turns).toFixed(0).padStart(3),'pieces',[.03,.1,.25,.4,.5,.6,.67,.75,.9].map(q=>String(at(a,q)).padStart(4)).join(''),' steps',[1,2,3].map(j=>(100*a.filter(x=>stepsDone(n,x,clock)>=j).length/games).toFixed(0).padStart(4)+'%').join(''),' coins',avg(x=>paid(stepsDone(n,x.total,clock))).toFixed(0));
 }
}
