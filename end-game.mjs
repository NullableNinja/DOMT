// The last few pieces. Close is fun when every move counts and dull when the board has nothing to offer.
//   node end-game.mjs 2001 2100          plays a stretch and prints one row per level
//   PLAYS=300 WORKERS=4 CSV=file ...     plays per level, threads, and the rows in a file
//   LEVELS=2013,2045 SEED=7000000 ...    only these levels, and players who had no say so far
import {Worker,isMainThread,parentPort,workerData} from 'node:worker_threads';
import {writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {remaining} from './dist/objectives.mjs';

// At most 5% of the plays may have more than 3 moves in a row without progress while 3 pieces or fewer are missing.
// At most 4% may need more than 4 moves with one or two missing. About 30% of all moves may help no goal.
export const DRY=.05,LINGER=.04,WASTE=.3;
export const missing=s=>s.goals.reduce((n,g)=>n+remaining(g),0);
// Bosses count health, and clips, tickets and the like have only one to three steps in all. Neither has last pieces.
export const counts=s=>s.boss===null&&!s.goals.some(g=>g.kind==='concept');
// What was missing before the first move and after each one. A crate counts when it is gone, not when it is hit.
export function endOf(left){
 let run=0,dry=false,slow=0,waste=0;
 for(let i=1;i<left.length;i++){
  const idle=left[i]>=left[i-1];waste+=idle;
  if(left[i-1]<=3&&idle){if(++run>3)dry=true}else run=0;
  if(left[i-1]<=2)slow++;
 }
 return {dry,linger:slow>4,waste:left.length>1?waste/(left.length-1):0};
}
export function sumUp(ends){
 const mean=f=>ends.reduce((n,e)=>n+f(e),0)/(ends.length||1);
 return {dry:mean(e=>+e.dry),linger:mean(e=>+e.linger),waste:mean(e=>e.waste)};
}
export const passes=r=>r.dry<=DRY&&r.linger<=LINGER;

if(process.argv[1]===fileURLToPath(import.meta.url)||workerData?.ends){
 if(process.env.PREVIEW)await import(process.env.PREVIEW);
 const {makeLevel,move,copy}=await import('./dist/engine.mjs'),{CAMPAIGN}=await import('./dist/level-catalog.mjs');
 if(!isMainThread){
  const {policy}=await import('./play-policy.mjs');
  parentPort.on('message',({level,plays})=>{
   const b=makeLevel(level),ends=[],spare=[];b.moves+=2;b.initialMoves=b.moves;
   for(let k=0;k<plays;k++){
    const s=copy(b),bot=policy(Math.imul(2654435761,k+(+process.env.SEED||90001))^Math.imul(374761393,level)),left=[missing(s)];
    while(s.status==='playing'){const m=bot.choose(s);move(s,m.a,m.b,{record:false,measure:true,inPlace:true});left.push(missing(s))}
    ends.push(endOf(left));if(s.status==='won')spare.push(s.moves/b.moves);
   }
   spare.sort((x,y)=>x-y);
   parentPort.postMessage({level,kind:CAMPAIGN[level-1]?.kind||'',goals:b.goals.map(g=>(g.kind==='obstacles'&&b.obstacles.filter(o=>o?.goal).length>g.total?'any ':'')+g.total+' '+g.kind).join(' + '),colors:b.colors,moves:b.moves-2,win:spare.length/plays,spare:spare[Math.floor((spare.length-1)/2)]??0,...sumUp(ends)});
  });
 }else{
  const [first=21,last=first]=process.argv.slice(2).map(Number),plays=+process.env.PLAYS||200,todo=[],rows=[];
  for(const l of process.env.LEVELS?.split(',').map(Number)||Array.from({length:last-first+1},(_,k)=>first+k))if(counts(makeLevel(l)))todo.push(l);
  await Promise.all(Array.from({length:Math.min(+process.env.WORKERS||4,todo.length)},()=>new Promise((ok,fail)=>{
   const w=new Worker(new URL(import.meta.url),{workerData:{ends:true}}),next=()=>{const level=todo.shift();if(level)w.postMessage({level,plays});else{w.terminate();ok()}};
   w.on('error',fail);w.on('message',r=>{rows.push(r);next()});next();
  })));
  rows.sort((a,b)=>a.level-b.level);
  const pct=x=>(100*x).toFixed(1),head='level,kind,goals,colors,moves,win,spare,dry,linger,waste',line=r=>[r.level,r.kind,r.goals,r.colors,r.moves,...[r.win,r.spare,r.dry,r.linger,r.waste].map(pct)].join();
  if(process.env.CSV)writeFileSync(process.env.CSV,[head,...rows.map(line)].join('\n')+'\n');else console.log([head,...rows.map(line)].join('\n'));
  const mean=f=>rows.reduce((n,r)=>n+f(r),0)/(rows.length||1);
  console.log(rows.length+' boards, '+rows.filter(passes).length+' pass both. Dry ends '+pct(mean(r=>r.dry))+'%, slow ends '+pct(mean(r=>r.linger))+'%, moves that help no goal '+pct(mean(r=>r.waste))+'%, won '+pct(mean(r=>r.win))+'%.');
 }
}
