// node balance-test.mjs [runs per case] [output json] [first] [last] [max moves]
// A max-move override is for the optional uncensored calibration pass.
import {Worker,isMainThread,parentPort,workerData} from 'node:worker_threads';
import {writeFileSync} from 'node:fs';
import {makeLevel,move,copy} from './dist/engine.mjs';
import {policy,actionTime} from './play-policy.mjs';
import {watch} from './goal-pace.mjs';
import {kidPlay} from './kid.mjs';
import assert from 'node:assert/strict';
const start=performance.now();
if(isMainThread){
 const [runs=200,out='balance-results.json',first=1,last=300,cap=0]=process.argv.slice(2);
 const results=[];
 const jobs=[];
 const workers=+process.env.WORKERS||7;
 const cases=process.env.LEVELS?.split(',').map(Number)||Array.from({length:+last-first+1},(_,k)=>k+Number(first));
 for(let i=0;i<workers;i++)jobs.push(new Promise((ok,fail)=>{
  const w=new Worker(new URL(import.meta.url),{workerData:{cases:cases.filter((_,k)=>k%workers===i),runs:+runs,cap:+cap}});
  w.on('error',fail);w.on('exit',code=>code?fail(new Error('Worker '+i+' failed')):ok());
  w.on('message',r=>{
   results.push(r);
   if(results.length%25===0)console.log(results.length,'in',((performance.now()-start)/1000).toFixed(2),'s');
  });
 }));
 await Promise.all(jobs);
 results.sort((a,b)=>a.level-b.level);writeFileSync(out,JSON.stringify(results));
 console.log(results.length*runs,'game simulations in',Math.round(performance.now()-start),'ms');
}else{
 for(const level of workerData.cases){
  const b=makeLevel(level),rows=[];
  b.moves+=2;b.initialMoves=b.moves;const moves=b.moves;
  if(workerData.cap)b.moves=b.initialMoves=workerData.cap;
  for(let k=0;k<workerData.runs;k++){
   let s=copy(b),time=0,signature=0;const seen=watch(s);
   const bot=policy(Math.imul(2654435761,k+10001)^Math.imul(374761393,level));
   while(s.status==='playing'){
    const m=bot.choose(s),{a,b}=m;
    const follow=s.opening?.power;
    time+=bot.wait(s,m);
    signature=(Math.imul(signature,65599)+a*100+b)>>>0;
    const prev=k===0?copy(s):null;
    const r=move(s,a,b,{record:false,measure:true,inPlace:true});
    assert.ok(r.valid,'Invalid '+level+': '+[a,b]+', turn '+s.turn);
    if(prev){
     const full=move(prev,a,b);
     assert.deepEqual(full.state,s);
     assert.equal(actionTime(m,r),actionTime(m,full));
    }
    if(follow&&s.tiles[b]?.p===follow)s.followUp=b;
    time+=actionTime(m,r);seen.step(s);
   }
   // Last: whether the game got stuck near its end, or spent long on the last two pieces, and its idle moves. See goal-pace.mjs.
   rows.push([s.status==='won'?1:0,s.turn,Math.round(time*100)/100,s.initialMoves-s.moves,signature,seen.ending()]);
  }
  // And a child, half as often. Bosses have players of their own, see tune-bosses.mjs.
  const n=b.boss===null?Math.ceil(workerData.runs/2):0;let kid=0;
  for(let k=0;k<n;k++)kid+=kidPlay(b,Math.imul(2654435761,k+40001)^Math.imul(374761393,level),k).won/n;
  parentPort.postMessage({level,moves,shape:b.shape,recipe:b.recipe,rows,...(n?{kid}:{})});
 }
}
