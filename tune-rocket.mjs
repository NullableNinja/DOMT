// Finds the levels that a streak's free Rocket makes harder, and a better space for it on each of them.
//
//   node tune-rocket.mjs                     checks every level in the table again, and looks anew where needed
//   node tune-rocket.mjs 5001 6000           looks through a stretch, and keeps the rest of the table
//   LEVELS=27,49 node tune-rocket.mjs        only these
//   WORKERS=4 node tune-rocket.mjs           threads
//
// Writes dist/rocket-spots.mjs and docs/rocket-spots.csv. Bosses keep their Rocket in the middle.
// Run it for every level that is dealt again: rocket-spot-test.mjs says which ones were.
import {Worker,isMainThread,parentPort} from 'node:worker_threads';
import {existsSync,readFileSync,writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {makeLevel,move,copy,skillCells,neighbors} from './dist/engine.mjs';
import {placePowers} from './dist/ladder.mjs';
import {ROCKET_SPOTS} from './dist/rocket-spots.mjs';
import {COMP} from './dist/office.mjs';
import {HELP,skillOf,ready,useSkill,chargeUp} from './dist/crew.mjs';
import {SCHEDULE} from './dist/schedule.mjs';
import {openCase} from './dist/benefits.mjs';
import {seenKey,KINDS} from './dist/marks.mjs';
import {aim} from './sim/skill.mjs';
import {policy} from './play-policy.mjs';

// Points a Rocket may cost. power-test.mjs fails above LIMIT. A level gets another space from NEED on, so
// it does not sit on that edge, and a space within GOOD is kept.
export const LIMIT=10;
const NEED=7,GOOD=6;
// A space that makes a level this much easier is a gift too far, if another one does.
const EASY=12;
const SPACES=20,CHECK=384,STREAM={glance:7100001,search:7200001,more:7300001,check:7400001,again:7500001};
// Tells two deals of a level apart. Moves do not matter: no play depends on how many are left.
export function boardMark({n,rng,mask,tiles,obstacles,goals,concept}){
 let h=0;for(const c of JSON.stringify([n,rng,mask,tiles,obstacles,goals,concept]))h=Math.imul(h,31)+c.charCodeAt(0)|0;return (h>>>0).toString(36);
}
// The board as it is when the streak's Rocket comes: coins and gold paper already have their pieces.
export function laid(level){
 const b=makeLevel(level);
 openCase({mode:'journey',stars:{},streak:0,highest:level,seen:Object.fromEntries(KINDS.map(k=>[seenKey(k),true]))},b);return b;
}
const STAFF=SCHEDULE.find(f=>f.id==='staff').at,crewAt=level=>level<STAFF?[]:COMP.filter(c=>c.sprite===0||c.unlock<level).map(c=>c.sprite);
// Wins in `n` first tries. Every other player uses a coworker's skill once, as soon as it is ready.
// `powers` lie on the board at the start, and `named` is the space of a lone one, null for the middle.
export function wins({level,powers=[],named,n,from}){
 const b=laid(level),crew=crewAt(level);b.moves+=HELP.moves;b.initialMoves=b.moves;
 if(powers.length&&!placePowers(b,powers,named))return null;
 let won=0;
 for(let k=from;k<from+n;k++){
  const s=Object.assign(copy(b),{partner:crew.length?crew[(k>>1)%crew.length]:0,charge:0,uses:0,once:true}),bot=policy(Math.imul(2654435761,k)^Math.imul(374761393,level));
  while(s.status==='playing'){
   let r=null;
   if(k%2&&crew.length&&ready(s)){
    const {tool}=skillOf(s),i=aim({skillCells,neighbors},s,tool);
    if(i>=0){r=move(s,i,i,{booster:tool,record:false,measure:true,inPlace:true});if(r.valid)useSkill(s);else r=null}
   }
   if(!r){const m=bot.choose(s);r=move(s,m.a,m.b,{record:false,measure:true,inPlace:true});chargeUp(s,r.frames.reduce((n,f)=>n+(f.kind==='clear'?f.indices.length:0),0))}
  }
  won+=s.status==='won';
 }
 return won;
}
// Threads that answer wins(). ask(job) gives a rate in percent, or null without room for the powers.
export function players(threads=+process.env.WORKERS||4){
 const pool=Array.from({length:threads},()=>new Worker(new URL(import.meta.url))),idle=[...pool],queue=[],waiting=new Map();let id=0;
 const feed=()=>{while(idle.length&&queue.length){const w=idle.pop(),q=queue.shift();waiting.set(w,q.ok);w.postMessage(q.job)}};
 for(const w of pool){w.on('message',out=>{idle.push(w);waiting.get(w)(out);feed()});w.on('error',e=>{throw e})}
 const one=job=>new Promise(ok=>{queue.push({job,ok});feed()});
 return {ask:async job=>{
  const parts=await Promise.all(Array.from({length:Math.ceil(job.n/48)},(_,k)=>one({...job,from:job.from+k*48,n:Math.min(48,job.n-k*48)})));
  return parts.includes(null)?null:100*parts.reduce((a,b)=>a+b,0)/job.n;
 },stop:()=>pool.forEach(w=>w.terminate())};
}
// Spaces the Rocket could take, from the middle outwards.
function spaces(level){
 const b=laid(level),list=[];
 for(let at;(at=placePowers(b,['row'],null)?.[0])!==undefined&&list.length<=SPACES;){list.push(at);b.tiles[at]={...b.tiles[at],p:null,cargo:true}}
 return list;
}
// The space nearest the middle that leaves the level about as hard as it is without a Rocket.
async function search(ask,level){
 const row=named=>({level,powers:['row'],named}),plain=await ask({level,n:CHECK,from:STREAM.search});
 const first=(await Promise.all(spaces(level).slice(1).map(async (at,k)=>({at,k,a:await ask({...row(at),n:48,from:STREAM.search})})))).sort((a,b)=>Math.abs(a.a-plain-2)-Math.abs(b.a-plain-2)).slice(0,6);
 const more=await Promise.all(first.map(async t=>({...t,rate:(t.a+4*await ask({...row(t.at),n:192,from:STREAM.more}))/5})));
 const good=more.filter(t=>t.rate>=plain-3&&t.rate<=plain+8).sort((a,b)=>a.k-b.k);
 const rest=more.filter(t=>!good.includes(t)).sort((a,b)=>Math.abs(a.rate-plain)-Math.abs(b.rate-plain));
 return [...good,...rest].slice(0,3).map(t=>t.at);
}
// null for a level that needs nothing.
async function settle(ask,level){
 const now=ROCKET_SPOTS[level],kept=now!==undefined&&placePowers(laid(level),['row'],now)?.[0]===now;
 const plays=(powers,named,n=CHECK,from=STREAM.check)=>ask({level,powers,named,n,from}),rate=(at,...more)=>plays(['row'],at,...more);
 if(now===undefined){
  const [a,b]=await Promise.all([[],['row']].map(powers=>plays(powers,null,96,STREAM.glance)));
  if(b===null||a-b<LIMIT/2)return null;
 }
 const [plain,middle,was]=await Promise.all([plays([]),rate(null),kept?rate(now):null]);
 if(plain-middle<=(now===undefined?NEED:LIMIT/2))return null;
 let best=kept?{at:now,moved:was}:null;
 if(!best||plain-was>GOOD||was-plain>EASY)for(const at of await search(ask,level)){
  const moved=await rate(at);
  const off=x=>x<plain?plain-x:Math.max(0,x-plain-EASY);
  if(!best||off(moved)<off(best.moved))best={at,moved};
  if(off(best.moved)<=GOOD)break;
 }
 return {level,mark:boardMark(makeLevel(level)),spot:best.at,plain,middle,moved:best.moved};
}
if(!isMainThread)parentPort.on('message',job=>parentPort.postMessage(wins(job)));
else if(process.argv[1]===fileURLToPath(import.meta.url)){
 const csv=new URL('./docs/rocket-spots.csv',import.meta.url),[first,last]=process.argv.slice(2).map(Number),start=Date.now();
 const levels=(process.env.LEVELS?.split(',').map(Number)||(first?Array.from({length:(last||first)-first+1},(_,k)=>first+k):Object.keys(ROCKET_SPOTS).map(Number))).filter(l=>l>20&&l%10);
 const old=existsSync(csv)?readFileSync(csv,'utf8').trim().split('\n').slice(1).map(r=>r.split(',')).map(([level,mark,spot,plain,middle,moved])=>({level:+level,mark,spot:+spot,plain:+plain,middle:+middle,moved:+moved})):[];
 const {ask,stop}=players(),found=[],todo=[...levels];let done=0;
 await Promise.all(Array.from({length:12},async()=>{for(let l;(l=todo.shift())!==undefined;){const r=await settle(ask,l);if(r)found.push(r);if(++done%50===0)console.error(done+' of '+levels.length+', '+Math.round((Date.now()-start)/1000)+'s')}}));
 stop();
 const rows=[...old.filter(r=>!levels.includes(r.level)),...found.filter(r=>r.moved>r.middle)].sort((a,b)=>a.level-b.level);
 writeFileSync(new URL('./dist/rocket-spots.mjs',import.meta.url),`// Written by tune-rocket.mjs, which also keeps docs/rocket-spots.csv. Level: the space the free Rocket
// of a streak takes, counted along the rows from 0. Every other level uses the one nearest the middle.
export const ROCKET_SPOTS={${rows.map(r=>r.level+':'+r.spot).join()}};
`);
 writeFileSync(csv,'level,board,space,percent_without_rocket,percent_rocket_in_the_middle,percent_rocket_moved\n'+rows.map(r=>[r.level,r.mark,r.spot,...[r.plain,r.middle,r.moved].map(x=>+x.toFixed(1))].join()).join('\n')+'\n');
 const mean=k=>(found.reduce((n,r)=>n+r[k],0)/found.length).toFixed(1),bad=found.filter(r=>r.plain-r.moved>LIMIT);
 console.log(levels.length+' levels, '+found.length+' need another space: '+(found.length?mean('plain')+'% without a Rocket, '+mean('middle')+'% with one in the middle, '+mean('moved')+'% moved.':'')+' Left out again: '+(levels.filter(l=>ROCKET_SPOTS[l]&&!found.some(r=>r.level===l)).join(', ')||'none')+'.');
 console.log('Still more than '+LIMIT+' points harder: '+(bad.map(r=>r.level+' ('+[r.plain,r.middle,r.moved].map(Math.round).join('/')+')').join(', ')||'none'));
}
