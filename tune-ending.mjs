// Gives a level a good ending with the fewest changes, and the moves a child needs.
//   node tune-ending.mjs 301 400        looks at a stretch, keeps what is fine and mends the rest
//   LEVELS=306,313 node tune-ending.mjs only these
// Progress lives in TUNE_DIR/ending.jsonl, one line per level, so a stopped run can go on. WRITE=1 only writes the rows.
//
// Good means, by goal-pace.mjs: few games get stuck near the end, and few spend more than four moves on the last two
// pieces. Each step is taken only where the one before did not get there: the board as it is, then five colors instead
// of six, then fewer pieces or another deal, then the plan where obstacles in the way are part of the job.
import {Worker,isMainThread,parentPort,workerData} from 'node:worker_threads';
import {appendFileSync,existsSync,mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {makeLevel,copy,bookFolds} from './dist/engine.mjs';
import {CAMPAIGN} from './dist/level-catalog.mjs';
import {resize,practice,introductions,plainPlan,workPlan} from './dist/curriculum.mjs';
import {budgets as first} from './dist/curriculum-budgets.mjs';
import {budgets as second} from './dist/curriculum-budgets-2.mjs';
import {policy} from './play-policy.mjs';
import {move} from './dist/engine.mjs';
import {target,handy,hint} from './tune-curve.mjs';
import {watch,endingOf,STUCK,TAIL,DEAD} from './goal-pace.mjs';
import {kidPlay,wonIn,KID} from './kid.mjs';
import {withRocket} from './rocket-cost.mjs';

const PIP=2,CAP=52,budgets=[...first,...second],debuts=Object.fromEntries(introductions),EASY=['debut','practice','rest','opener','gift'];
const seedOf=(level,k)=>Math.imul(2654435761,k)^Math.imul(374761393,level);
function play(board,seed){
 const s=copy(board),bot=policy(seed),spent=[],seen=watch(s);
 while(s.status==='playing'){const m=bot.choose(s);move(s,m.a,m.b,{record:false,measure:true,inPlace:true});spent.push(s.initialMoves-s.moves);seen.step(s)}
 return {won:s.status==='won',spent,seen};
}
// The games as they would have gone with `moves`, and how they ended.
function at(games,moves){
 const wins=[],ends=[];
 for(const g of games){const k=g.spent.findIndex(n=>n>=moves),n=k<0?g.spent.length:k+1;ends.push(g.seen.ending(n));if(g.won&&n===g.spent.length)wins.push(moves-g.spent.at(-1))}
 wins.sort((a,b)=>a-b);const left=wins[Math.floor((wins.length-1)/2)]??0;
 return {win:wins.length/games.length,left:left/moves,used:moves-left,...endingOf(ends)};
}
const median=a=>a.toSorted((x,y)=>x-y)[Math.floor((a.length-1)/2)];
// How far an ending is from a good one, in points.
export const endCost=e=>Math.max(0,e.stuck-STUCK)*200+Math.max(0,e.tail-TAIL)*200+Math.max(0,e.dead-DEAD-.03)*60;
// A row is [seed, moves, colors, size], and a fifth number means the other plan.
function open(level,[seed,,colors,size=0,work]){
 const page={scenery:false,set:null,collect:null,away:0,...(work===undefined?plainPlan:workPlan)[level-1]};
 const s=makeLevel(level,0,{deal:{...page,seed,colors,...resize({...page,draft:Object.fromEntries(['set','collection','bossHP'].filter(k=>page[k]!=null).map(k=>[k,page[k]]))},size,work||0)}});
 s.moves=s.initialMoves=CAP;return s;
}
function mend(level){
 const old=budgets[level-1],page=CAMPAIGN[level-1],quick=!!page.fastener,tough=['peak','hard'].includes(page.kind),aim=target(level,page.kind,quick),rule=debuts[level]||practice[level];
 const hope=tough?KID.tough:EASY.includes(page.kind)||quick?.8:page.kind==='climb'?.72:KID.ordinary+.01,least=KID.least[tough?'tough':'ordinary'];
 // The fewest moves that are enough for the child and for somebody without help. Never cut below the board of today
 // unless it has fewer colors or pieces.
 const look=(row,n,kidsN,from)=>{
  const board=open(level,row);if(!bookFolds(board).length||!handy(board,rule))return null;
  const need=hint(board);if(need===Infinity)return null;
  const games=Array.from({length:n},(_,k)=>play(board,seedOf(level,from+k))),kids=Array.from({length:kidsN},(_,k)=>kidPlay(board,seedOf(level,from+500000+k),k));
  let best=null;
  for(let moves=Math.max(8,need+1+PIP);moves<=CAP-2;moves++){
   const now=at(games,moves),kid=kids.length?kids.filter(g=>wonIn(g,moves)).length/kids.length:null;
   const miss=(Math.max(0,aim.low-now.win)+Math.max(0,now.win-aim.high-.015))*100+(kid===null?0:Math.max(0,hope-kid)*120+Math.max(0,least+.02-kid)*200)+Math.max(0,.7-now.win)*300+Math.max(0,now.left-aim.left-.1)*40+Math.max(0,(quick?4:10)-now.used)*4;
   if(!best||miss<best.miss)best={moves,miss,kid,...now};
   if(now.win>.995)break;
  }
  return best&&{row:row.with(1,best.moves-PIP),need,...best,end:endCost(best)};
 };
 const total=r=>r.end+r.miss*.5+r.change;
 const today=look(old,200,150,2100001);if(!today)return {level,kind:page.kind,row:old,kept:true,failed:true};
 const was={win:today.win,kid:today.kid,stuck:today.stuck,tail:today.tail,dead:today.dead};
 const done=(r,how)=>({level,kind:page.kind,how,was,row:r.row,win:r.win,kid:r.kid,stuck:r.stuck,tail:r.tail,dead:r.dead,left:r.left,used:r.used,miss:r.miss,end:r.end,spare:r.moves-PIP-r.need});
 if(quick||today.end<.6&&today.miss<4)return done(today,'moves');
 const [seed,moves,colors,size=0]=old,tries=[],add=(row,change,how)=>{const r=look(row,60,0,3100001);if(r)tries.push({...r,change,how,start:row})};
 if(colors>5)for(const k of [0,1,2,3,4,5])add([seed+k,moves,5,size],1+k*.15,'five colors');
 const good=()=>tries.some(r=>r.end<1);
 if(!good())for(const k of [1,2,3,4,5,6,7,8])for(const less of [0,-3])add([seed+k,moves,colors>5&&k%2?5:colors,Math.max(-6,size+less)],2+k*.1,less?'fewer pieces':'another deal');
 if(!good()&&workPlan[level-1])for(let k=0;k<12;k++)add([k,moves,k%3?5:colors,[0,4,8,-3][k%4],k%2],3.5,'other plan');
 // Players who had no say so far choose among the best few, and today's board is one of them.
 const final=tries.sort((a,b)=>total(a)-total(b)).slice(0,4).map(t=>{const r=look(t.start,200,150,4100001);return r&&{...r,change:t.change,how:t.how}}).filter(Boolean);
 const again=look(old,200,150,4100001),now={...again,change:0,how:'moves'};
 const pick=final.filter(r=>r.how!=='other plan'||r.stuck<now.stuck&&r.tail<now.tail&&r.dead<=now.dead).reduce((a,b)=>total(b)<total(a)?b:a,now);
 return done(pick,pick.how);
}
if(!isMainThread&&workerData?.ending)parentPort.on('message',level=>parentPort.postMessage(mend(level)));
else if(isMainThread&&process.argv[1]===fileURLToPath(import.meta.url)){
 const [from=301,to=from]=process.argv.slice(2).map(Number),dir=process.env.TUNE_DIR||'sim/out/ending',file=dir+'/ending.jsonl';mkdirSync(dir,{recursive:true});
 const load=()=>{const m=new Map();if(existsSync(file))for(const l of readFileSync(file,'utf8').split('\n'))try{const r=JSON.parse(l);m.set(r.level,r)}catch{}return m},done=load();
 const todo=process.env.WRITE?[]:(process.env.LEVELS?.split(',').map(Number)||Array.from({length:to-from+1},(_,k)=>from+k).filter(l=>!done.has(l))).filter(l=>l%10),total=todo.length,start=Date.now();let n=0;
 await Promise.all(Array.from({length:Math.min(+process.env.WORKERS||4,todo.length)},()=>new Promise((ok,fail)=>{
  const w=new Worker(new URL(import.meta.url),{workerData:{ending:true}}),next=()=>{const l=todo.shift();if(l===undefined){w.terminate();ok()}else w.postMessage(l)};
  w.on('error',fail);w.on('message',r=>{appendFileSync(file,JSON.stringify(r,(k,v)=>typeof v==='number'?Math.round(v*1000)/1000:v)+'\n');if(++n%50===0)console.log(n+' of '+total+', '+Math.round((Date.now()-start)/1000)+'s');next()});next();
 })));
 const rows=load();
 for(const t of [0,1]){
  if(![...rows.keys()].some(l=>Math.floor((l-1)/1000)===t))continue;
  const lines=[];for(let k=t*1000+1;k<=t*1000+1000;k+=10)lines.push(' '+Array.from({length:10},(_,i)=>JSON.stringify(rows.get(k+i)?.row||budgets[k+i-1]||null)+',').join('')+' // '+k);
  writeFileSync(new URL('./dist/curriculum-budgets'+(t?'-2':'')+'.mjs',import.meta.url),'// Written by tune-curve.mjs and tune-ending.mjs. One row per level'+(t?' from 1,001':'')+': [seed, moves, colors, size], and a fifth\n// number for a board on the plan where obstacles in the way are part of the job.\nexport const budgets=[\n'+lines.join('\n')+'\n];\n');
 }
 const list=[...rows.values()].filter(r=>process.env.LEVELS||r.level>=from&&r.level<=to),mean=f=>(100*list.reduce((a,r)=>a+f(r),0)/list.length).toFixed(1)+'%',how=Object.groupBy(list,r=>r.how||'kept');
 console.log(list.length+' levels: '+Object.entries(how).map(([k,v])=>k+' '+v.length).join(', ')+'\nstuck '+mean(r=>r.was?.stuck||0)+' -> '+mean(r=>r.stuck)+', more than four moves on the last two '+mean(r=>r.was?.tail||0)+' -> '+mean(r=>r.tail)+', moves without progress '+mean(r=>r.was?.dead||0)+' -> '+mean(r=>r.dead));
 console.log('Not inside both limits: '+list.filter(r=>r.stuck>STUCK||r.tail>TAIL).map(r=>r.level).join(' '));
}
