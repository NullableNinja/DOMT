// A child's games, for every tool that decides how hard a level is. Starts with the two moves everybody gets and a
// coworker, and taps the coworker's button when it glows, often anywhere. No powers, no streak. See child() in
// play-policy.mjs for how this player looks at a board.
//   node kid.mjs 21 300                 first tries of the child and of the plain player, ten levels to a line
//   PLAYS=100 WORKERS=4 CSV=file ...    plays per level, threads, and one row per level in a file
//   EXTRA=3 ...                         also with one, two and three moves more
import {Worker,isMainThread,parentPort,workerData} from 'node:worker_threads';
import {writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {move,copy,makeLevel,skillCells,neighbors} from './dist/engine.mjs';
import {skillOf,ready,useSkill,chargeUp} from './dist/crew.mjs';
import {COMP} from './dist/office.mjs';
import {SCHEDULE} from './dist/schedule.mjs';
import {aim} from './sim/skill.mjs';
import {child,policy} from './play-policy.mjs';

// What a level owes this player: first tries on average, and on every single level. Ordinary, then tough ones.
export const KID={ordinary:.75,tough:.6,least:{ordinary:.65,tough:.55}};
export const toughFor=kind=>['peak','hard','boss'].includes(kind);
const STAFF=SCHEDULE.find(f=>f.id==='staff').at,crewAt=level=>level<STAFF?[]:COMP.filter(c=>c.sprite===0||c.unlock<level).map(c=>c.sprite);
// One game on a board that already has its moves. `spent` is like in tune-curve.mjs: the moves used after each turn.
export function kidPlay(opening,seed,k=0){
 const crew=crewAt(opening.level),bot=child(seed),spent=[];
 let s=Object.assign(copy(opening),{partner:crew.length?crew[k%crew.length]:0,charge:0,uses:0,once:true});
 let n=(seed^0x51ed27)>>>0;const rand=()=>(n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296;
 while(s.status==='playing'){
  let r=null;
  if(crew.length&&ready(s)){
   const i=rand()<.6?Math.floor(rand()*s.tiles.length):aim({skillCells,neighbors},s,skillOf(s).tool);
   // Not in place: a skill tapped at the wrong spot is refused, and must leave the board alone.
   if(i>=0&&s.mask[i]){r=move(s,i,i,{booster:skillOf(s).tool,record:false,measure:true});if(r.valid){s=r.state;useSkill(s)}else r=null}
  }
  if(!r){const m=bot.choose(s);r=move(s,m.a,m.b,{record:false,measure:true,inPlace:true});chargeUp(s,r.frames.reduce((n,f)=>n+(f.kind==='clear'?f.indices.length:0),0))}
  spent.push(s.initialMoves-s.moves);
 }
 return {won:s.status==='won',spent};
}
// Won with only this many moves?
export const wonIn=({won,spent},moves)=>{const k=spent.findIndex(n=>n>=moves);return won&&(k<0||k===spent.length-1)};

const own=process.argv[1]===fileURLToPath(import.meta.url);
if(!isMainThread&&workerData?.kid)parentPort.on('message',({level,plays,extra})=>{
 const b=makeLevel(level);b.moves+=2+extra;b.initialMoves=b.moves;const seed=k=>Math.imul(2654435761,k+(+process.env.SEED||40001))^Math.imul(374761393,level),kids=[],plain=[];
 for(let k=0;k<plays;k++){
  kids.push(kidPlay(b,seed(k),k));
  const s=copy(b),bot=policy(seed(k)),spent=[];while(s.status==='playing'){const m=bot.choose(s);move(s,m.a,m.b,{record:false,measure:true,inPlace:true});spent.push(s.initialMoves-s.moves)}plain.push({won:s.status==='won',spent});
 }
 const at=(list,e)=>list.filter(g=>wonIn(g,b.moves-extra+e)).length/plays;
 parentPort.postMessage({level,moves:b.moves-2-extra,kid:Array.from({length:extra+1},(_,e)=>at(kids,e)),plain:Array.from({length:extra+1},(_,e)=>at(plain,e))});
});
else if(own){
 const {CAMPAIGN}=await import('./dist/level-catalog.mjs');
 const [first=21,last=first]=process.argv.slice(2).map(Number),plays=+process.env.PLAYS||100,extra=+process.env.EXTRA||0,todo=process.env.LEVELS?.split(',').map(Number)||Array.from({length:last-first+1},(_,k)=>first+k),rows=[];
 await Promise.all(Array.from({length:Math.min(+process.env.WORKERS||4,todo.length)},()=>new Promise((ok,fail)=>{
  const w=new Worker(new URL(import.meta.url),{workerData:{kid:true}}),next=()=>{const level=todo.shift();if(level===undefined){w.terminate();ok()}else w.postMessage({level,plays,extra})};
  w.on('error',fail);w.on('message',r=>{const p=CAMPAIGN[r.level-1];rows.push({...r,part:p?.fastener?'quick':r.level%10===0?'boss':toughFor(p?.kind||p?.part)?'tough':'ordinary'});next()});next();
 })));
 rows.sort((a,b)=>a.level-b.level);
 if(process.env.CSV)writeFileSync(process.env.CSV,'level,part,moves,'+Array.from({length:extra+1},(_,e)=>'child'+(e?'_'+e:'')+',plain'+(e?'_'+e:'')).join()+'\n'+rows.map(r=>[r.level,r.part,r.moves,...r.kid.flatMap((x,e)=>[x,r.plain[e]])].map(x=>typeof x==='number'?Math.round(x*1000)/1000:x).join()).join('\n')+'\n');
 const pct=(a,f)=>a.length?(100*a.reduce((n,r)=>n+f(r),0)/a.length).toFixed(0)+'%':'–';
 for(let e=0;e<=extra;e++){
  console.log((e?'\n'+e+' more move'+(e>1?'s':'')+'\n':'')+'| Levels | Child, ordinary | Lowest | Child, tough | Lowest | Child, bosses | Plain, ordinary | Plain, tough | Plain, lowest |\n| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |');
  const line=(name,a)=>{const p=k=>a.filter(r=>r.part===k),low=(l,k)=>l.length?(100*Math.min(...l.map(r=>r[k][e]))).toFixed(0)+'%':'–';console.log('| '+[name,pct(p('ordinary'),r=>r.kid[e]),low(p('ordinary'),'kid'),pct(p('tough'),r=>r.kid[e]),low(p('tough'),'kid'),pct(p('boss'),r=>r.kid[e]),pct(p('ordinary'),r=>r.plain[e]),pct(p('tough'),r=>r.plain[e]),low(a,'plain')].join(' | ')+' |')};
  for(let h=Math.floor((first-1)/100)*100;h<last;h+=100)line(Math.max(first,h+1)+'–'+Math.min(last,h+100),rows.filter(r=>r.level>h&&r.level<=h+100));
  line('All',rows);
 }
}
