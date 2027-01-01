// node calibrate-mail.mjs output.json [first] [last]
// CHECK=1 replays the shipped deals with 200 players the tuning never saw.
// Picks a deal and a move budget for each Mail Room case. The player policy never
// looks at the move count, so one long run per attempt gives the win rate of
// every budget. The shipped numbers live in dist/mail-budgets.mjs.
import {Worker,isMainThread,parentPort,workerData} from 'node:worker_threads';
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {CAMPAIGN} from './dist/level-catalog.mjs';
import {makeLevel,move,copy,suggest,bookFolds,legalMoves} from './dist/engine.mjs';
import {policy} from './play-policy.mjs';
const CAP=48,FLOOR=7,PIP=2;
// Gentle waves inside each ten cases. Cases 2 and 6 breathe, 5 and 9 push.
const WAVE=[.955,.925,.905,.895,.875,.92,.955,.9,.87,.88];
function target(level){
 const slot=(level-1)%10,volume=Math.floor((level-2001)/50);
 return CAMPAIGN[level-1].fastener?.955:WAVE[slot]-(volume%5)*.003-(slot===9&&level===3000?.02:0);
}
function hintRoute(b){
 let s=b,second=false;
 if(!bookFolds(s).length||!legalMoves(s).some(m=>m.a!==m.b))return Infinity;
 while(s.status==='playing'){
  const m=suggest(s),r=move(s,m.a,m.b);
  if(s.phase===2&&r.frames.some(f=>f.kind==='attack'))second=true;
  s=r.state;
 }
 return s.status==='won'&&(s.boss===null||second)?s.initialMoves-s.moves:Infinity;
}
function plays(b,level,from,to){
 const spent=[];
 for(let k=from;k<to;k++){
  const s=copy(b),bot=policy(Math.imul(2654435761,k+10001)^Math.imul(374761393,level));
  while(s.status==='playing'){const m=bot.choose(s);move(s,m.a,m.b,{record:false,inPlace:true})}
  spent.push(s.status==='won'?s.initialMoves-s.moves:Infinity);
 }
 return spent;
}
function budget(spent,hint,goal){
 for(let moves=Math.max(FLOOR,hint+5);moves<=CAP-PIP;moves++){
  const rate=spent.filter(n=>n<=moves+PIP).length/spent.length;
  if(rate>=goal)return {moves,rate};
 }
}
function calibrate(level){
 const page=CAMPAIGN[level-1],goal=target(level),colors=page.colors;
 let best=null;
 for(let seed=0;seed<14;seed++){
  Object.assign(page,{seed,moves:CAP,colors:seed>5?5:colors});
  const b=makeLevel(level),hint=hintRoute(copy(b));
  if(hint===Infinity)continue;
  let spent=plays(b,level,0,50),found=budget(spent,hint,goal);
  const cost=x=>x?Math.abs(x.rate-goal)*(x.rate>goal?60:100)+Math.max(0,x.moves-(level%10?30:36))*.7+seed*.12:99;
  if(cost(found)>(best?.cost??99)+2||cost(found)>7&&seed<13&&best)continue;
  spent=spent.concat(plays(b,level,50,200));found=budget(spent,hint,goal);
  if(!found)continue;
  if(!best||cost(found)<best.cost)best={level,seed,moves:found.moves,colors:page.colors,rate:found.rate,hint,cost:cost(found)};
  if(best.cost<2)break;
 }
 return best||{level,failed:true};
}
function check(level){
 const b=makeLevel(level);b.moves+=PIP;b.initialMoves+=PIP;
 return {level,wins:plays(b,level,200,400).filter(Number.isFinite).length};
}
if(isMainThread){
 const [out,first=2001,last=3000]=process.argv.slice(2),workers=+process.env.WORKERS||2;
 const done=existsSync(out)?JSON.parse(readFileSync(out)):[];
 const todo=Array.from({length:last-first+1},(_,k)=>+first+k).filter(n=>!done.some(r=>r.level===n));
 await Promise.all(Array.from({length:workers},(_,i)=>new Promise((ok,fail)=>{
  const w=new Worker(new URL(import.meta.url),{workerData:todo.filter((_,k)=>k%workers===i)});
  w.on('error',fail);w.on('exit',ok);
  w.on('message',r=>{done.push(r);if(done.length%20===0){writeFileSync(out,JSON.stringify(done));console.log(done.length)}});
 })));
 writeFileSync(out,JSON.stringify(done.sort((a,b)=>a.level-b.level)));
}else for(const level of workerData)parentPort.postMessage(process.env.CHECK?check(level):calibrate(level));
