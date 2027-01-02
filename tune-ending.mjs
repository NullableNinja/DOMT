// Gives a level a good ending with the fewest changes, and the moves a child needs.
//   node tune-ending.mjs 301 400        looks at a stretch, keeps what is fine and mends the rest
//   LEVELS=306,313 node tune-ending.mjs only these
// Progress lives in TUNE_DIR/ending.jsonl, one line per level, so a stopped run can go on. WRITE=1 plays nothing
// and puts the rows into the budgets.
//
// Good means, by goal-pace.mjs: few games get stuck near the end, and few spend more than four moves on the last two
// pieces. Each step is taken only where the one before did not get there: the board as it is, then one obstacle in six
// may stay, then five colors instead of six, then fewer pieces or another deal, then something more to collect, then
// the plan where obstacles in the way are part of the job.
import {Worker,isMainThread,parentPort,workerData} from 'node:worker_threads';
import {appendFileSync,existsSync,mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {makeLevel,copy,bookFolds} from './dist/engine.mjs';
import {CAMPAIGN} from './dist/level-catalog.mjs';
import {resize,setList,practice,introductions,plainPlan,workPlan,amended,foldLevels,giftLevels,AIR} from './dist/curriculum.mjs';
import {budgets as first} from './dist/curriculum-budgets.mjs';
import {budgets as second} from './dist/curriculum-budgets-2.mjs';
import {policy} from './play-policy.mjs';
import {move} from './dist/engine.mjs';

import {target,handy,hint} from './tune-curve.mjs';
import {watch,endingOf,STUCK,TAIL,DEAD} from './goal-pace.mjs';
import {kidPlay,wonIn,KID} from './kid.mjs';
import {withRocket} from './rocket-cost.mjs';

const PIP=2,CAP=52,budgets=[...first,...second],debuts=Object.fromEntries(introductions),EASY=['debut','practice','rest','opener','gift'];
export const seedOf=(level,k)=>Math.imul(2654435761,k)^Math.imul(374761393,level);
export function play(board,seed){
 const s=copy(board),bot=policy(seed),spent=[],seen=watch(s);
 while(s.status==='playing'){const m=bot.choose(s);move(s,m.a,m.b,{record:false,measure:true,inPlace:true});spent.push(s.initialMoves-s.moves);seen.step(s)}
 return {won:s.status==='won',spent,seen};
}
// The games as they would have gone with `moves`, and how they ended.
export function at(games,moves){
 const wins=[],ends=[];
 for(const g of games){const k=g.spent.findIndex(n=>n>=moves),n=k<0?g.spent.length:k+1;ends.push(g.seen.ending(n));if(g.won&&n===g.spent.length)wins.push(moves-g.spent.at(-1))}
 wins.sort((a,b)=>a-b);const left=wins[Math.floor((wins.length-1)/2)]??0;
 return {win:wins.length/games.length,left:left/moves,used:moves-left,...endingOf(ends)};
}
const median=a=>a.toSorted((x,y)=>x-y)[Math.floor((a.length-1)/2)];
// A lesson, a first meeting and a new fold or power keep the board they were drawn with. Only their moves can change.
const lessons=new Set([...introductions.map(([n])=>n),...Object.values(foldLevels),...Object.keys(giftLevels).map(Number),AIR]);
// How far an ending is from a good one, in points.
export const endCost=e=>Math.max(0,e.stuck-STUCK)*200+Math.max(0,e.tail-TAIL)*200+Math.max(0,e.dead-DEAD-.03)*60;
// A row is [seed, moves, colors, size]. A fifth number means the other plan, and an object names goals of its own.
export function open(level,[seed,,colors,size=0,last]){
 const more=typeof last==='object'?last:null,work=more?undefined:last,plan={scenery:false,set:null,collect:null,away:0,parcels:0,spare:false,only:null,...(work===undefined?plainPlan:workPlan)[level-1]};
 const page=plan,draft=Object.fromEntries(['set','collection','bossHP'].filter(k=>page[k]!=null).map(k=>[k,page[k]]));
 const deal={...page,seed,colors,...resize({...page,draft},size,work||0),...amended[level],...more};
 if(deal.set)deal.amount=setList(deal.set).length;delete deal.draft;
 const s=makeLevel(level,0,{deal});
 s.moves=s.initialMoves=CAP;return s;
}
const asksOf=s=>s.goals.map(g=>g.kind).sort().join();
function goals(level,old,add,seeds=9){
 const [seed,moves,,size=0]=old,s=open(level,old),colors=s.goals.filter(g=>g.kind==='color'),parcels=s.cargoStarts?.length>1,near=[level-1,level+1].map(l=>asksOf(makeLevel(l)));
 const sizes=colors.length?[1,1.25,1.5].map(x=>({collection:Math.round(colors[0].total*x)})):[20,26,32].flatMap(collection=>[{collect:1,collection},{collect:2,collection:Math.round(collection*.7)}]);
 // Slime comes back. Where it is part of the job the last drop can take for ever, so it only gets in the way.
 if(CAMPAIGN[level-1].set?.slime&&asksOf(s).includes('obstacles'))for(const more of [...sizes])sizes.unshift({collect:1,...(colors.length?{collect:colors.length}:{}),...more,scenery:true});
 for(const more of sizes)for(const one of parcels?[{parcels:1},{}]:[{}])for(let k=0;k<seeds;k++){
  if(more.collection===colors[0]?.total&&!one.parcels)continue;
  const row=[seed+k,moves,5,size,{...more,...one}],now=open(level,row);if(now.goals.length>3||near.includes(asksOf(now)))break;
  add(row,2+k*.1,'goals');
 }
}
// REFIT=1 keeps every board and looks at its moves once more, with more and new players. No more than a child needs:
// fairly easy is the aim, not very easy. The first forty levels stay generous.
function refit(level){
 const row=budgets[level-1],page=CAMPAIGN[level-1],tough=['peak','hard'].includes(page.kind),easy=EASY.includes(page.kind),board=open(level,row),need=hint(board);
 if(page.fastener||level<=40||need===Infinity)return {level,kind:page.kind,how:'kept',row};
 const [low,high,hope]=tough?[.72,.8,KID.tough+.01]:easy?[.87,.92,.77]:[.85,.9,level>300?.76:KID.ordinary],least=tough?KID.least.tough:level>300?.7:KID.least.ordinary;
 const games=Array.from({length:300},(_,k)=>play(board,seedOf(level,5100001+k))),kids=Array.from({length:240},(_,k)=>kidPlay(board,seedOf(level,5600001+k),k)),all=[];
 for(let moves=Math.max(8,need+1+PIP);moves<=CAP-2;moves++){
  const now=at(games,moves),kid=kids.filter(g=>wonIn(g,moves)).length/kids.length;
  all.push({moves,kid,...now,end:endCost(now),miss:Math.max(0,hope-kid)*120+Math.max(0,least+.01-kid)*200+Math.max(0,low-now.win)*100+Math.max(0,.72-now.win)*200+Math.max(0,now.win-high)*60});
 }
 const best=all.reduce((a,b)=>b.miss+b.end<a.miss+a.end?b:a),was=all.find(r=>r.moves===row[1]+PIP)||{};
 return {level,kind:page.kind,how:best.moves-PIP===row[1]?'kept':best.moves-PIP<row[1]?'fewer moves':'more moves',was,...best,row:row.with(1,best.moves-PIP),spare:best.moves-PIP-need,
  curve:all.map(r=>[r.moves-PIP,r.win,r.kid,r.stuck,r.tail,r.left])};
}
function mend(level){
 if(process.env.REFIT)return refit(level);
 const old=budgets[level-1],page=CAMPAIGN[level-1],quick=!!page.fastener,tough=['peak','hard'].includes(page.kind),aim=target(level,page.kind,quick),rule=debuts[level]||practice[level];
 const hope=tough?KID.tough:EASY.includes(page.kind)||quick?.8:page.kind==='climb'?.72:KID.ordinary+.01,least=!tough&&level>300?.7:KID.least[tough?'tough':'ordinary'];
 // The fewest moves that are enough for the child and for somebody without help. Never cut below the board of today
 // unless it has fewer colors or pieces.
 const look=(row,n,kidsN,from)=>{
  const board=open(level,row);if(!bookFolds(board).length||!handy(board,rule))return null;
  const need=hint(board);if(need===Infinity)return null;
  const games=Array.from({length:n},(_,k)=>play(board,seedOf(level,from+k))),kids=Array.from({length:kidsN},(_,k)=>kidPlay(board,seedOf(level,from+500000+k),k));
  let best=null;
  for(let moves=Math.max(8,need+1+PIP);moves<=CAP-2;moves++){
   const now=at(games,moves),kid=kids.length?kids.filter(g=>wonIn(g,moves)).length/kids.length:null;
   const miss=(Math.max(0,aim.low-now.win)+Math.max(0,now.win-aim.high-.015))*100+(kid===null?0:Math.max(0,hope-kid)*120+Math.max(0,least+.02-kid)*200)+Math.max(0,.7-now.win)*300+Math.max(0,now.left-aim.left-.1)*60+Math.max(0,(quick?4:10)-now.used)*4+(quick||now.used>6?0:30)+Math.max(0,now.used-25)*2;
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
 // Unless a lesson ends very badly: then the same board asks for something more.
 const lesson=lessons.has(level);if(lesson&&today.end<30)return done(today,'lesson');
 const good=()=>tries.some(r=>r.end<1&&r.miss<6);
 const [seed,moves,colors,size=0]=old,tries=[],add=(row,change,how)=>{const r=look(row,60,level>300?0:30,3100001);if(r)tries.push({...r,change,how,start:row})};
 if(lesson)goals(level,old,add,1);
 else{
 // Below forty children still learn that obstacles are there to be cleared.
 // The card has one picture. Where a board mixes kinds, one of them is the job and the rest is only in the way.
 const kinds=Object.entries(Object.groupBy(open(level,old).obstacles.filter(o=>o?.goal),o=>o.type)).map(([type,list])=>[type,list.length]).filter(([,n])=>n>1).sort((a,b)=>b[1]-a[1]).slice(0,2);
 const mixed=kinds.length>1,stays=level>40&&!practice[level]?kinds.filter(([,n])=>mixed||n>4).map(([only,n])=>({...(n>4?{spare:true}:{}),...(mixed?{only}:{})})):[],stay=k=>stays[k%stays.length];
 for(const s of stays)add([seed,moves,colors,size,s],.5,'some may stay');
 if(!good()&&colors>5)for(const k of [0,1,2,3,4,5]){add([seed+k,moves,5,size],1+k*.15,'five colors');if(stays.length)add([seed+k,moves,5,size,stay(k)],1.4+k*.15,'five colors')}
 if(!good())for(const k of level>300?[1,2,3,4,5,6,7,8]:[1,2,3,4,5,6,7,8,9,10,11,12])for(const less of level>300?[0,-3]:[0,-3,-6])add([seed+k,moves,colors>5&&k%2?5:colors,Math.max(Math.min(-6,size),size+less),...(stays.length&&k%2?[stay(k>>1)]:[])],2+k*.1,less?'fewer pieces':'another deal');
 // The early levels are played by everybody, so they get a second round.
 if(!good()&&level<=300)for(let k=13;k<30;k++)for(const less of [0,-4])add([seed+k,moves,5,Math.max(Math.min(-6,size),size+less)],2.5+k*.05,less?'fewer pieces':'another deal');
 // Two parcels and nothing else are down in five moves, or never. A color to collect gives every move a use, and
 // meanwhile they come down. The same where all that is left is a stitch or a last crate.
 if(!good())goals(level,old,add,level>300?4:9);
 if(!good()&&level>300&&workPlan[level-1])for(let k=0;k<12;k++)add([k,moves,k%3?5:colors,[0,4,8,-3][k%4],k%2],3.5,'other plan');
 }
 // Players who had no say so far choose among the best few, and today's board is one of them.
 const final=tries.sort((a,b)=>total(a)-total(b)).slice(0,level>300?4:6).map(t=>{const r=look(t.start,200,150,4100001);return r&&{...r,change:t.change,how:t.how}}).filter(Boolean);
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
 if(process.env.WRITE)for(const t of [0,1]){
  if(![...rows.keys()].some(l=>Math.floor((l-1)/1000)===t))continue;
  const lines=[];for(let k=t*1000+1;k<=t*1000+1000;k+=10)lines.push(' '+Array.from({length:10},(_,i)=>JSON.stringify(rows.get(k+i)?.row||budgets[k+i-1]||null)+',').join('')+' // '+k);
  writeFileSync(new URL('./dist/curriculum-budgets'+(t?'-2':'')+'.mjs',import.meta.url),'// Written by tune-curve.mjs and tune-ending.mjs. One row per level'+(t?' from 1,001':'')+': [seed, moves, colors, size], and a fifth\n// number for a board on the plan where obstacles in the way are part of the job.\nexport const budgets=[\n'+lines.join('\n')+'\n];\n');
 }
 const list=[...rows.values()].filter(r=>process.env.LEVELS||r.level>=from&&r.level<=to),mean=f=>(100*list.reduce((a,r)=>a+(f(r)||0),0)/list.length).toFixed(1)+'%',how=Object.groupBy(list,r=>r.how||'kept');
 console.log(list.length+' levels: '+Object.entries(how).map(([k,v])=>k+' '+v.length).join(', ')+'\nstuck '+mean(r=>r.was?.stuck||0)+' -> '+mean(r=>r.stuck)+', more than four moves on the last two '+mean(r=>r.was?.tail||0)+' -> '+mean(r=>r.tail)+', moves without progress '+mean(r=>r.was?.dead||0)+' -> '+mean(r=>r.dead));
 console.log('Not inside both limits: '+list.filter(r=>r.stuck>STUCK||r.tail>TAIL).map(r=>r.level).join(' '));
}
