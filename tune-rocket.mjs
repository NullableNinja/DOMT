// Finds the levels that one starting power makes harder, and a better space for it there: a streak's free
// Rocket, a cocoa's Popper, or the Super Confetti a player brings along.
//
//   node tune-rocket.mjs                     checks every level in the tables again, and looks anew where needed
//   node tune-rocket.mjs 5001 6000           looks through a stretch, and keeps the rest of the table
//   LEVELS=27,49 node tune-rocket.mjs        only these
//   POWER=row node tune-rocket.mjs           only the Rocket, or bomb, or prism for the Super Confetti
//   PROGRESS=file node tune-rocket.mjs ...   keeps each finished level there, so a stopped run carries on
//   WORKERS=4 node tune-rocket.mjs           threads
//
// Writes dist/rocket-spots.mjs and docs/rocket-spots.csv. Bosses keep theirs in the middle.
// Run it for every level that is dealt again: rocket-spot-test.mjs says which ones were.
import {Worker,isMainThread,parentPort} from 'node:worker_threads';
import {appendFileSync,existsSync,readFileSync,writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {makeLevel,move,copy,skillCells,neighbors} from './dist/engine.mjs';
import {placePowers} from './dist/ladder.mjs';
import {ROCKET_SPOTS,POPPER_SPOTS,CONFETTI_SPOTS} from './dist/rocket-spots.mjs';
import {COMP} from './dist/office.mjs';
import {HELP,skillOf,ready,useSkill,chargeUp} from './dist/crew.mjs';
import {SCHEDULE} from './dist/schedule.mjs';
import {openCase} from './dist/benefits.mjs';
import {seenKey,KINDS} from './dist/marks.mjs';
import {aim} from './sim/skill.mjs';
import {policy} from './play-policy.mjs';

const SPOTS={row:ROCKET_SPOTS,bomb:POPPER_SPOTS,prism:CONFETTI_SPOTS};
// Points a power may cost. power-test.mjs fails above LIMIT. A level gets another space from
// `need` on, so it does not sit on that edge, and a space that costs no more than `good` is kept. A search
// looks between `low` and `high`, and a space that makes a level more than `easy` easier is a gift too far.
// A Super Confetti is paid for, so it has to help.
export const LIMIT=10;
const GIFT={need:7,good:6,low:-3,high:8,easy:12},RULES={row:GIFT,bomb:GIFT,prism:{need:4,good:0,low:1,high:20,easy:30}};
const SPACES=20,CHECK=384,STREAM={glance:7100001,second:7150001,search:7200001,more:7300001,check:7400001};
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
// Spaces the power could take, from the middle outwards.
function spaces(level,power,most){
 const b=laid(level),list=[];
 for(let at;(at=placePowers(b,[power],null)?.[0])!==undefined&&list.length<=most;){list.push(at);b.tiles[at]={...b.tiles[at],p:null,cargo:true}}
 return list;
}
// The spaces nearest the middle that leave the level about as hard as it is without the power.
async function search(ask,level,power,wide){
 const {low,high}=RULES[power],aim=(low+high)/2,at=named=>({level,powers:[power],named}),plain=await ask({level,n:CHECK,from:STREAM.search});
 const first=(await Promise.all(spaces(level,power,wide?99:SPACES).slice(1).map(async (i,k)=>({i,k,a:await ask({...at(i),n:48,from:STREAM.search})})))).sort((a,b)=>Math.abs(a.a-plain-aim)-Math.abs(b.a-plain-aim)).slice(0,wide?14:6);
 const more=await Promise.all(first.map(async t=>({...t,rate:(t.a+4*await ask({...at(t.i),n:192,from:STREAM.more}))/5})));
 const good=more.filter(t=>t.rate>=plain+low&&t.rate<=plain+high).sort((a,b)=>a.k-b.k);
 const rest=more.filter(t=>!good.includes(t)).sort((a,b)=>Math.abs(a.rate-plain-aim)-Math.abs(b.rate-plain-aim));
 return [...good,...rest].slice(0,wide?6:3).map(t=>t.i);
}
const off=(x,plain,{easy})=>x<plain?plain-x:Math.max(0,x-plain-easy);
// One row for each power that needs another space on this level.
async function settle(ask,level,powers){
 const plays=(powers,named,n,from)=>ask({level,powers,named,n,from}),now=p=>SPOTS[p][level];
 // Most levels show in a few plays that nothing is wrong.
 let left=powers.filter(p=>now(p)===undefined),seen=Object.fromEntries(left.map(p=>[p,0]));
 for(const [n,from] of [[96,STREAM.glance],[192,STREAM.second]])if(left.length){
  const [plain,...rates]=await Promise.all([[],...left.map(p=>[p])].map(q=>plays(q,null,n,from)));
  left=left.filter((p,k)=>rates[k]!==null&&(seen[p]+=n*(plain-rates[k]))/(n>96?288:96)>=RULES[p].need-2);
 }
 const look=powers.filter(p=>now(p)!==undefined||left.includes(p));if(!look.length)return [];
 const plain=await plays([],null,CHECK,STREAM.check),rows=[];
 for(const p of look){
  const rule=RULES[p],rate=at=>plays([p],at,CHECK,STREAM.check),kept=now(p)!==undefined&&placePowers(laid(level),[p],now(p))?.[0]===now(p);
  const middle=await rate(null);if(plain-middle<=rule.need-(now(p)===undefined?0:2))continue;
  let best=kept?{at:now(p),moved:await rate(now(p))}:null;
  for(const wide of [false,true])if(!best||off(best.moved,plain,rule)>(best.moved<plain?rule.good:0))for(const at of await search(ask,level,p,wide)){
   const moved=await rate(at);
   if(!best||off(moved,plain,rule)<off(best.moved,plain,rule))best={at,moved};
   if(off(best.moved,plain,rule)<=rule.good)break;
  }
  if(best.moved>middle)rows.push({level,power:p,mark:boardMark(makeLevel(level)),spot:best.at,plain,middle,moved:best.moved});
 }
 return rows;
}
if(!isMainThread)parentPort.on('message',job=>parentPort.postMessage(wins(job)));
else if(process.argv[1]===fileURLToPath(import.meta.url)){
 const csv=new URL('./docs/rocket-spots.csv',import.meta.url),[first,last]=process.argv.slice(2).map(Number),start=Date.now(),progress=process.env.PROGRESS;
 const powers=process.env.POWER?process.env.POWER.split(','):Object.keys(SPOTS),listed=[...new Set(powers.flatMap(p=>Object.keys(SPOTS[p]).map(Number)))];
 const levels=(process.env.LEVELS?.split(',').map(Number)||(first?Array.from({length:(last||first)-first+1},(_,k)=>first+k):listed)).filter(l=>l>20&&l%10);
 const old=readFileSync(csv,'utf8').trim().split('\n').slice(1).map(r=>r.split(',')).map(([level,power,mark,spot,plain,middle,moved])=>({level:+level,power,mark,spot:+spot,plain:+plain,middle:+middle,moved:+moved}));
 // A level dealt again since it was finished is played again.
 const done=new Map(progress&&existsSync(progress)?readFileSync(progress,'utf8').split('\n').flatMap(l=>{try{const r=JSON.parse(l);return r.mark===boardMark(makeLevel(r.level))?[[r.level,r]]:[]}catch{return []}}):[]);
 const {ask,stop}=players(),lacks=l=>powers.filter(p=>!done.get(l)?.powers.includes(p)),todo=levels.filter(l=>lacks(l).length),total=todo.length;let n=0;
 await Promise.all(Array.from({length:12},async()=>{for(let l;(l=todo.shift())!==undefined;){
  const before=done.get(l)||{powers:[],rows:[]},more=lacks(l),r={level:l,mark:boardMark(makeLevel(l)),powers:[...before.powers,...more],rows:[...before.rows,...await settle(ask,l,more)]};
  done.set(l,r);if(progress)appendFileSync(progress,JSON.stringify(r)+'\n');
  if(++n%100===0)console.error(n+' of '+total+', '+Math.round((Date.now()-start)/1000)+'s');
 }}));
 stop();
 const found=levels.flatMap(l=>done.get(l).rows.filter(r=>powers.includes(r.power))),rows=[...old.filter(r=>!levels.includes(r.level)||!powers.includes(r.power)),...found].sort((a,b)=>a.level-b.level||(a.power<b.power?1:-1));
 const table=p=>'{'+rows.filter(r=>r.power===p).map(r=>r.level+':'+r.spot).join()+'}';
 writeFileSync(new URL('./dist/rocket-spots.mjs',import.meta.url),`// Written by tune-rocket.mjs, which also keeps docs/rocket-spots.csv. Level: the space that a power
// takes when it is the only one at the start, counted along the rows from 0. Every other level uses the one nearest the middle.
export const ROCKET_SPOTS=${table('row')};
export const POPPER_SPOTS=${table('bomb')};
export const CONFETTI_SPOTS=${table('prism')};
`);
 writeFileSync(csv,'level,power,board,space,percent_without,percent_in_the_middle,percent_moved\n'+rows.map(r=>[r.level,r.power,r.mark,r.spot,...[r.plain,r.middle,r.moved].map(x=>+x.toFixed(1))].join()).join('\n')+'\n');
 for(const p of powers){
  const list=found.filter(r=>r.power===p),mean=k=>(list.reduce((n,r)=>n+r[k],0)/list.length).toFixed(1),most=p==='prism'?0:LIMIT,bad=list.filter(r=>r.plain-r.moved>most);
  console.log({row:'Rocket',bomb:'Popper',prism:'Super Confetti'}[p]+': '+list.length+' of '+levels.length+' levels need another space. '+(list.length?mean('plain')+'% without it, '+mean('middle')+'% in the middle, '+mean('moved')+'% moved. ':'')+'Left out again: '+(levels.filter(l=>SPOTS[p][l]!==undefined&&!list.some(r=>r.level===l)).join(', ')||'none')+'. Still more than '+most+' points harder: '+(bad.map(r=>r.level+' ('+[r.plain,r.middle,r.moved].map(Math.round).join('/')+')').join(', ')||'none')+'.');
 }
}
