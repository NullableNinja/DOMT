// A power at the start must never be bad news. Some deals win by luck, and one changed piece spoils it: a
// level can then be won 92 times in a hundred without the free power of a streak and 53 times with it.
//
//   node power-test.mjs              levels 21-300, the check
//   node power-test.mjs 301 6000     lists such levels in any stretch and never fails
//   WORKERS=8 node power-test.mjs    threads
import assert from 'node:assert/strict';
import {Worker,isMainThread,parentPort} from 'node:worker_threads';
import {makeLevel,move,copy} from './dist/engine.mjs';
import {placePowers} from './dist/ladder.mjs';
import {afterConceptMove} from './dist/futures.mjs';
import {policy} from './play-policy.mjs';

// What a streak can lay out, one at a time.
const POWERS=['row','bomb','prism'],LIMIT=10;
function rate(level,power,plays,stream){
 const b=makeLevel(level);b.moves+=2;b.initialMoves=b.moves;
 if(power&&!placePowers(b,[power]))return null;
 let won=0;
 for(let k=0;k<plays;k++){
  let s=copy(b);const bot=policy(Math.imul(2654435761,k+stream)^Math.imul(374761393,level));
  while(s.status==='playing'){
   const m=bot.choose(s);
   if(s.concept){const r=move(s,m.a,m.b,{measure:true});afterConceptMove(s,r.state,r.frames);s=r.state}
   else move(s,m.a,m.b,{record:false,measure:true,inPlace:true});
  }
  won+=s.status==='won';
 }
 return 100*won/plays;
}
// Points lost with a power, on average over the three. A few plays clear most levels, the rest are played again.
function cost(level){
 const look=(n,stream)=>{const plain=rate(level,null,n,stream),with_=POWERS.map(p=>rate(level,p,Math.ceil(n/2),stream)).filter(x=>x!==null);return {level,plain,with:with_,cost:with_.length?plain-with_.reduce((a,b)=>a+b,0)/with_.length:0}};
 const quick=look(60,4100001);
 return quick.cost<5?quick:look(600,5100001);
}
if(!isMainThread)parentPort.on('message',level=>parentPort.postMessage(cost(level)));
else{
 const [first,last]=process.argv.slice(2).map(Number),from=first||21,to=last||300,list=[];
 for(let l=from;l<=to;l++)if(l%10)list.push(l);
 const all=[],total=list.length;
 await Promise.all(Array.from({length:+process.env.WORKERS||4},()=>new Promise((ok,fail)=>{
  const w=new Worker(new URL(import.meta.url)),next=()=>{const l=list.shift();if(l)w.postMessage(l);else{w.terminate();ok()}};
  w.on('message',r=>{all.push(r);next()});w.on('error',fail);next();
 })));
 const bad=all.filter(r=>r.cost>LIMIT).sort((a,b)=>b.cost-a.cost),say=r=>r.level+' ('+Math.round(r.plain)+'% without, '+r.with.map(Math.round).join('/')+'% with)';
 console.log(total+' levels from '+from+' to '+to+'. A starting power costs more than '+LIMIT+' points on '+bad.length+(bad.length?': '+bad.map(say).join(', '):'.'));
 if(!first)assert.equal(bad.length,0,'A free power makes these levels harder');
}
