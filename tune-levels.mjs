// node tune-levels.mjs <step> [first] [last]
// Steps: tune, adjust, write, verify, repair, settle, rows, report, or all (everything but rows).
// node tune-levels.mjs tune 1 1000 && node tune-levels.mjs rows 1 1000 rows.json
// A fourth argument sends rows, verify or report output to a file as JSON.
// TARGETS can name a JSON file of {"12":{"win":0.95,"low":20,"high":50}} to
// replace any part of the default target, or {"12":{"part":"hard"}} to pick another row.
// Every level is scored on its win rate and on how close the wins are. Collections and
// boss health grow when a page can be won too quickly (see AIMS and missOf).
// Each deal is played with a streak's free Rocket too, and counts the points that costs (rocket-cost.mjs).
// Run tune-rocket.mjs after it.
// Defaults to the long file. Progress is kept in TUNE_DIR, one line per finished
// level, so a stopped run picks up where it left off. WORKERS sets the thread
// count and RUNS the players per level in the verify step.
//
// tune    tries deals with unlimited moves, then sets the budget and the goal size.
// write   packs the chosen deals into dist/endless-budgets.mjs, or benefits-budgets.mjs
//         for 1,001 to 2,000.
// verify  plays the shipped boards with a second, separate group of players.
// adjust  changes the page itself, such as its terrain, where no deal fits well.
// repair  confirms outliers with 200 fresh players, then deals failures again.
// settle  returns to the best checked deal where a later one turned out worse.
// rows    prints [seed, moves, colors] for authored campaign levels.
import {Worker,isMainThread,parentPort,workerData} from 'node:worker_threads';
import {appendFileSync,existsSync,mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {makeLevel,move,copy,suggest,bookFolds} from './dist/engine.mjs';
import {longPage,CAMPAIGN,RECIPE_BY_ID} from './dist/level-catalog.mjs';
import {benefitsBudgets} from './dist/benefits-budgets.mjs';
import {LONG_START,LONG_END,rulesOn} from './dist/long-file.mjs';
import {longBudgets} from './dist/endless-budgets.mjs';
import {policy,actionTime} from './play-policy.mjs';
import {rocketSpoils} from './rocket-cost.mjs';

const PIP=2,CAP=60,SPARE=1,LOW=6;
// Streams of simulated players. Budgets never see the players that check them.
const STREAM={tune:20001,verify:60001,confirm:90001,repair:130001};
// [lowest and highest win rate, median share of moves left in wins, typical seconds]
const AIMS={
 first:[.95,1,.40,15,70],early:[.88,.95,.30,25,90],
 opener:[.90,.95,.30,30,90],rest:[.90,.95,.30,12,80],build:[.78,.88,.20,48,110],
 peak:[.65,.75,.12,55,115],boss:[.72,.82,.15,55,120],hard:[.55,.65,.10,60,120]
};
// A page or the TARGETS file can name its own part of the wave. This is the usual one.
export const role=(level,rest)=>level<=10?'first':level<=40?'early':level%10===0?'boss':rest?'rest':level%10===1?'opener':level>100&&level%50===29?'hard':level%10===9?'peak':'build';
const wanted=process.env.TARGETS?JSON.parse(readFileSync(process.env.TARGETS,'utf8')):{};
// The aim drifts from the top of each win range to the bottom across the long file.
export function target(level,part){
 const own=wanted[level]||{},[min,max,left,low,high]=AIMS[part];
 const along=Math.min(1,Math.max(0,(level-LONG_START)/(LONG_END-LONG_START))),slot=(level-1)%10;
 const ease=part==='build'?.8-.35*along-.05*slot:.7-.4*along;
 return {min,max,left,low,high,win:min+(max-min)*ease,close:level>40&&!['opener','rest'].includes(part)?.35:0,...own};
}
const median=a=>a.slice().sort((x,y)=>x-y)[Math.floor((a.length-1)/2)];
const p90=a=>a.slice().sort((x,y)=>x-y)[Math.ceil(a.length*.9)-1];
const seedOf=(level,k,stream)=>Math.imul(2654435761,k+stream)^Math.imul(374761393,level);
// One playthrough. Moves only decide when a game stops, so a run with a high
// limit tells us how it would have ended under every smaller budget.
function play(opening,seed){
 const s=copy(opening),bot=policy(seed),spent=[],clock=[];
 let time=0;
 while(s.status==='playing'){
  const m=bot.choose(s);time+=bot.wait(s,m);
  const r=move(s,m.a,m.b,{record:false,measure:true,inPlace:true});
  if(!r.valid)throw Error('Invalid move on '+s.level);
  time+=actionTime(m,r);
  spent.push(s.initialMoves-s.moves);clock.push(time);
 }
 return {won:s.status==='won',spent,clock};
}
export function underBudget(run,moves){
 const last=run.spent.length-1;
 let k=run.spent.findIndex(n=>n>=moves);
 if(k<0)k=last;
 return {won:run.won&&k===last,time:run.clock[k],turns:k+1,left:Math.max(0,moves-run.spent[k])};
}
function summarize(runs,moves){
 const rows=runs.map(r=>underBudget(r,moves)),wins=rows.filter(r=>r.won),left=wins.map(r=>r.left);
 return {win:wins.length/rows.length,left:wins.length?median(left):0,close:wins.length?left.filter(n=>n<=3).length/wins.length:0,
  early:wins.filter(r=>r.turns<8).length/rows.length,
  time:median(rows.map(r=>r.time)),long:p90(rows.map(r=>r.time)),turns:rows.reduce((n,r)=>n+r.turns,0)/rows.length};
}
const beyond=(n,low,high)=>Math.max(0,low-n,n-high);
// How far a result is from its target. Zero means every part is inside its range.
export function missOf(r,moves,aim,level){
 return 100*beyond(r.win,aim.min,aim.max)+100*Math.max(0,r.left/moves-aim.left)+50*Math.max(0,aim.close-r.close)+
  .5*beyond(r.time,aim.low,aim.high)+(level>20&&aim.low>20?40*Math.max(0,r.early-.1):0);
}
// Moves the built-in hint needs on its own, or Infinity if it gives up. A boss
// must also last long enough to show its second attack.
function hintNeed(opening){
 let s=copy(opening),need=0,shown=s.boss===null;
 while(s.status==='playing'){
  const m=suggest(s);if(!m)return Infinity;
  const next=move(s,m.a,m.b,{record:!shown});
  if(!shown&&s.phase===2&&next.frames.some(f=>f.kind==='attack'))shown=true;
  s=next.state;
  need=Math.max(need,s.initialMoves-s.moves+(s.status==='playing'?1:0));
 }
 return s.status==='won'&&shown?need:Infinity;
}
const pageOf=level=>CAMPAIGN[level-1]||longPage(level);
const partOf=(level,page)=>wanted[level]?.part||page.part||role(level,isRest(page));
// Authored levels keep their layout and terrain. Only goals, budgets and deals may move.
const authored=level=>!!CAMPAIGN[level-1];
const isRest=page=>!!page?.fastener||['droplets','thread','seal','post','first','blot','unlock','packing'].includes(page?.recipe);
// A fastener is a short puzzle with a single goal, so its finish varies more.
const aimFor=(level,part,page)=>{const aim=target(level,part);return page.fastener?{...aim,left:Math.max(.4,aim.left),close:0}:aim};
// Part of the wave and target range for a shipped level, for tests and reports.
export const aimOf=level=>{const page=pageOf(level),part=partOf(level,page);return {part,...aimFor(level,part,page)}};
function open(level,deal,moves){
 const s=makeLevel(level,0,deal?{deal}:{});
 if(moves)s.moves=s.initialMoves=moves;
 return s;
}
// Small changes to a page that no deal can fix, mildest first.
function edits(level,page,hard){
 const {amount,extra,bossHP:hp}=page,list=[];
 const fewer=Math.max(3,amount-2),more=amount+3,cargo=/^(delivery|pods|rescue|airmail|post)$/.test(page.recipe);
 if(hard){
  if(amount>3)list.push({amount:fewer});
  if(extra)list.push({extra:''},{extra:'',amount:fewer});
  if(hp)list.push({bossHP:hp-60},{bossHP:hp-60,extra:'',amount:fewer});
  if(amount>3)list.push({extra:'',amount:3});
  if(amount&&cargo)list.push({extra:'',amount:1});
  if(!hp)list.push({giftPower:'col'},{giftPower:'crane'});
 }else{
  if(hp)list.push({bossHP:hp+60});
  if(amount)list.push({amount:more},{amount:amount+5});
  if(page.giftPower)list.push({giftPower:null});
  if(!cargo)for(const f of ['seams','wind','current'])if(f!==extra&&f!==page.recipe)list.push({extra:f,...amount?{amount:more}:{}});
  else if(!extra)list.push({extra:'seams'});
 }
 if(authored(level))return amount?list.filter(edit=>Object.keys(edit).join()==='amount'):[];
 // New terrain must not match the level before or after.
 const near=[level-1,level+1].map(n=>n<LONG_START||n>LONG_END?'':(longBudgets(n,true)?.extra??pageOf(n)?.extra)).filter(Boolean);
 return list.filter(edit=>!near.includes(edit.extra)&&rulesOn({...page,...edit},RECIPE_BY_ID)<=Math.max(4,rulesOn(page,RECIPE_BY_ID)));
}
function adjustLevel(level,runs,stream,before){
 const page=pageOf(level),aim=aimFor(level,partOf(level,page),page);
 let best=before.failed?null:before;
 const hard=!best||best.win<aim.min||best.time>aim.high;
 for(const edit of edits(level,page,hard)){
  const r=tuneLevel(level,runs,stream,{...before.edit,...edit},8);
  if(!r.failed&&(!best||r.miss<best.miss))best=r;
  if(best?.edit&&best.miss<2)break;
 }
 return {...(best||before),adjusted:true};
}
// The size of the goal decides how long a level lasts, and a longer one depends
// less on luck. Collections and boss health can grow in small steps.
function goalKnob(level,page,edit){
 const key=level%10===0?'bossHP':'collection';
 if(page.fastener)return null;
 const base=edit?.[key]||page[key]||(key==='bossHP'?300:20);
 const fit=size=>key==='bossHP'?{bossHP:Math.max(150,Math.min(700,Math.round(size/10)*10))}:{collection:Math.max(8,Math.min(62,Math.round(size))),collectFoil:true};
 if(key==='collection'&&open(level,{...edit,...fit(base)}).goals.length>3)return null;
 const board=open(level,{...edit});
 return {base,fit,used:key==='bossHP'||board.goals.some(g=>g.kind==='color')};
}
// Tells two versions of a level apart, so finished checks are never reused by mistake.
function markOf(board){
 let n=0;for(const c of JSON.stringify(board))n=Math.imul(n,31)+c.charCodeAt(0)|0;return n;
}
function tuneLevel(level,runs,stream,edit=null,limit=16,later=0){
 const page=pageOf(level),part=partOf(level,page),goal=aimFor(level,part,page);
 // Choosing the best of many samples flatters it, so aim inside the range.
 const aim={...goal,min:goal.min+.025,max:goal.max-.015};
 const planned=edit?.colors||page.colors,other=planned===5?6:5,knob=goalKnob(level,page,edit);
 let best=null,size=knob?.used?knob.base:0;
 for(let n=0;n<limit;n++){
  // An authored deal gets a few goal sizes before any other deal is tried.
  const stay=authored(level)&&!later&&n<(knob?6:1),seed=stay?page.seed||0:later+(n>>1),colors=stay?page.colors:n%4===3||n%4===2&&!knob?other:planned;
  const change={...edit,...size?knob.fit(size):{}},deal={...change,seed,colors},board=open(level,deal,CAP);
  if(board.goals.length>3||!bookFolds(board).length)continue;
  const games=[];
  const extend=count=>{while(games.length<count)games.push(play(board,seedOf(level,games.length,stream)))};
  const choose=()=>{
   let pick=null;
   for(let moves=LOW+PIP;moves<=CAP-8;moves++){
    const now=summarize(games,moves),miss=missOf(now,moves,aim,level),score=miss+30*Math.abs(now.win-aim.win);
    if(!pick||score<pick.score)pick={moves,miss,score,...now};
    if(now.win>aim.max+.08)break;
   }
   return pick;
  };
  // Most poor deals show themselves within two dozen games.
  extend(Math.ceil(runs/5));
  let pick=choose();
  const first=pick;
  if(pick.miss<=(best||n<4?10:30)&&(!best||pick.miss<best.miss+5)){
   extend(runs>>1);pick=choose();
   if(!best||pick.miss<Math.max(6,best.miss+2)){extend(runs);pick=choose()}
   // Good for a plain player is not enough. The free Rocket of a streak must not spoil the deal.
   if(level>20&&(!best||pick.miss<best.miss)){
    pick.spoils=rocketSpoils(board,(b,plain)=>summarize(plain?games:games.map((_,k)=>play(b,seedOf(level,k,stream))),pick.moves).win);
    pick.miss+=pick.spoils;
   }
   if(!best||pick.miss<best.miss){
    const need=hintNeed(open(level,deal,CAP));
    if(pick.moves-PIP-need>=SPARE){
     best={level,part,deal:[seed,pick.moves-PIP,colors],win:pick.win,left:pick.left,close:pick.close,early:pick.early,time:pick.time,miss:pick.miss,spoils:pick.spoils||0,spare:pick.moves-PIP-need,tried:n+1,mark:markOf(open(level,deal,pick.moves-PIP)),...Object.keys(change).length?{edit:change}:{}};
     if(pick.miss<1)break;
    }
   }
  }
  if(best&&n>=7&&best.miss<3)break;
  // Too short or too swingy: ask for more. Too slow: ask for less.
  if(knob){
   const swingy=pick.left/pick.moves>aim.left||pick.close<aim.close||pick.early>.1;
   if(first.time<aim.low||swingy&&first.time<aim.high*.85)size=size?size*1.2:knob.base;
   else if(first.time>aim.high)size=size*.85;
   if(size)size=Object.values(knob.fit(size))[0];
  }
 }
 return best||{level,part,failed:true};
}
function verifyLevel(level,runs,stream){
 const deal=level>=LONG_START&&level<=LONG_END?longBudgets(level,true):null,plan=pageOf(level),page={...plan,...deal},s=open(level,deal),moves=s.moves;
 const hint=hintNeed(s),mark=markOf(s);
 s.moves+=PIP;s.initialMoves=s.moves;
 const games=Array.from({length:runs},(_,k)=>play(s,seedOf(level,k,stream)));
 return {level,part:partOf(level,page),deal:[page.seed||0,moves,page.colors],recipe:page.fastener||page.recipe,shape:page.shape,extra:page.extra||'',
  mark,runs,wins:games.filter(g=>g.won).length,...summarize(games,moves+PIP),budget:moves+PIP,spare:moves-hint,goals:s.boss!==null?['boss']:s.goals.map(g=>g.kind)};
}
if(!isMainThread&&workerData?.tuner){
 parentPort.on('message',({step,level,runs,stream,before,later})=>{
  parentPort.postMessage(step==='tune'?tuneLevel(level,runs,stream,before?.edit,16,later):step==='adjust'?adjustLevel(level,runs,stream,before):verifyLevel(level,runs,stream));
 });
}else if(process.argv[1]===fileURLToPath(import.meta.url)){
 const [step='all',first=LONG_START,last=LONG_END,out]=process.argv.slice(2);
 const dir=process.env.TUNE_DIR||join(tmpdir(),'domt-tune');mkdirSync(dir,{recursive:true});
 const files={tune:join(dir,'tune.jsonl'),verify:join(dir,'verify.jsonl'),confirm:join(dir,'confirm.jsonl')};
 const load=name=>{
  const map=new Map();
  if(existsSync(files[name]))for(const line of readFileSync(files[name],'utf8').split('\n')){
   // A stopped run can leave half a line behind. That level is simply repeated.
   try{const r=JSON.parse(line);map.set(r.level,r)}catch{}
  }
  return map;
 };
 const range=Array.from({length:last-first+1},(_,k)=>+first+k);
 const same=(a,b)=>!!a&&!!b&&a.mark===b.mark;
 async function batch(step,levels,runs,stream,name,later=0,round=0){
  const before=step==='verify'?new Map():load('tune'),queue=levels.slice(),start=performance.now();let done=0;
  if(existsSync(files[name])&&!readFileSync(files[name],'utf8').endsWith('\n'))appendFileSync(files[name],'\n');
  await Promise.all(Array.from({length:Math.min(+process.env.WORKERS||2,queue.length)},()=>new Promise((ok,fail)=>{
   const w=new Worker(new URL(import.meta.url),{workerData:{tuner:true}});
   const next=()=>{const level=queue.shift();if(level==null){w.terminate();ok()}else w.postMessage({step,level,runs,stream,before:before.get(level),later})};
   w.on('error',fail);
   w.on('message',r=>{
    appendFileSync(files[name],JSON.stringify(round?{...r,round}:r,(k,v)=>typeof v==='number'&&!Number.isInteger(v)?Math.round(v*1000)/1000:v)+'\n');
    if(++done%200===0)console.log(name,done,'of',levels.length,'in',Math.round((performance.now()-start)/1000)+'s');
    next();
   });
   next();
  })));
 }
 const far=r=>missOf({...r,win:r.wins/r.runs},r.budget,aimFor(r.level,r.part,pageOf(r.level)),r.level)>=2;
 async function tune(){
  const done=load('tune');
  // Authored levels that already passed a verify run are left alone.
  const checked=load('verify'),fine=n=>authored(n)&&checked.has(n)&&!far(checked.get(n));
  await batch('tune',range.filter(n=>!done.has(n)&&!fine(n)),120,STREAM.tune,'tune');
  const failed=[...load('tune').values()].filter(r=>r.failed&&range.includes(r.level)).map(r=>r.level);
  if(failed.length)console.log('No fair deal found:',failed.join(', '));
 }
 // A few pages have no good deal at all. Change those a little and try again.
 async function adjust(){
  const done=load('tune'),odd=range.filter(n=>{const r=done.get(n);return r&&!r.adjusted&&(r.failed||r.miss>4)});
  await batch('adjust',odd,120,STREAM.repair+40000,'tune');
  const left=[...load('tune').values()].filter(r=>r.adjusted&&(r.failed||r.miss>4));
  console.log(odd.length,'pages adjusted. Still far from the target:',left.map(r=>r.level).join(', ')||'none');
 }
 function write(){
  if(range.every(authored))return writeAuthored();
  const key='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz',done=load('tune'),lines=[];
  for(let n=LONG_START;n<=LONG_END;n+=100){
   let line='';
   for(let level=n;level<n+100;level++){
    const {deal:d,edit={}}=done.get(level)||{};
    const goal=level%10===0?edit.bossHP/10-14:edit.collectFoil?edit.collection-4:0;
    line+=d?key[d[1]-5]+key[d[0]*2+d[2]-5]+key[goal||0]:'---';
   }
   lines.push(" '"+line+"', // "+n);
  }
  const changed=[...done.keys()].sort((a,b)=>a-b).filter(n=>n>=LONG_START&&n<=LONG_END)
   .map(n=>{const {bossHP,collection,collectFoil,...rest}=done.get(n).edit||{};return [n,rest]}).filter(([,rest])=>Object.keys(rest).length)
   .map(([n,rest])=>' '+n+':'+JSON.stringify(rest).replaceAll('"',"'").replace(/'(\w+)':/g,'$1:')+',');
  writeFileSync(new URL('./dist/endless-budgets.mjs',import.meta.url),`// Generated by tune-levels.mjs. Three characters per level from 3,001, a hundred to a line.
// The first is the move limit less five. The second is the seed doubled, plus one for
// six colors. The third is the goal: a collection less four, or a boss's health.
const key='${key}';
const files=[
${lines.join('\n')}
];
// Pages that needed a lighter or busier layout as well.
export const longEdits={
${changed.join('\n')}
};
// Play keeps the older boards until every level has a deal. The tuner reads drafts.
export const ready=!files.some(line=>line.includes('-'));
export function longBudgets(level,draft=false){
 if(!ready&&!draft)return null;
 const at=level-${LONG_START},line=files[Math.floor(at/100)],k=at%100*3;
 if(!line||line[k]==='-')return null;
 const moves=key.indexOf(line[k])+5,deal=key.indexOf(line[k+1]),goal=key.indexOf(line[k+2]);
 return {seed:deal>>1,moves,colors:5+deal%2,...!goal?{}:level%10?{collection:goal+4,collectFoil:true}:{bossHP:goal*10+140},...longEdits[level]};
}
`);
 }
 // Employee Benefits keeps its table beside its levels. Other chapters can use the rows step.
 function writeAuthored(){
  if(first<1001||last>2000)throw Error('Use the rows step for these levels.');
  const file=new URL('./dist/benefits-budgets.mjs',import.meta.url),done=load('tune'),lines=[];
  const rows=benefitsBudgets.map((row,i)=>{
   const r=done.get(1001+i);if(!r?.deal)return row;
   const {bossHP,collection,collectFoil,amount}=r.edit||{};
   const extra=[bossHP||(collectFoil?collection:0),amount||0];
   while(extra.length&&!extra.at(-1))extra.pop();
   return [...r.deal,...extra];
  });
  for(let i=0;i<1000;i+=10)lines.push(' '+rows.slice(i,i+10).map(r=>JSON.stringify(r)).join()+', // '+(1001+i)+'–'+(1010+i));
  writeFileSync(file,`// [Seed offset, move budget, colors, goal, obstacles] for each fixed deal in Employee Benefits.
// The goal is a collection size, or a boss's health. Both it and the obstacles are optional.
export const benefitsBudgets=[
${lines.join('\n')}
];
`);
 }
 async function verify(){
  const chosen=load('tune'),done=load('verify');
  await batch('verify',range.filter(n=>!done.has(n)||chosen.has(n)&&!same(done.get(n),chosen.get(n))),+process.env.RUNS||100,STREAM.verify,'verify');
 }
 // Loose on the first hundred games, tighter once a level has been confirmed.
 const suspect=(r,slack=.06)=>{
  const aim=aimFor(r.level,r.part,pageOf(r.level)),rate=r.wins/r.runs;
  // Hard files sit close to the floor, so they get less room.
  if(r.part==='hard')slack=.02;
  return rate<Math.max(.5,aim.min-slack)||rate>Math.min(.995,aim.max+slack)||r.spare<SPARE||r.left/r.budget>aim.left+.04||r.close<aim.close-.1;
 };
 async function repair(){
  // Each level remembers how often it was dealt again, so a stopped repair continues.
  const rounds=()=>{
   const count=new Map();
   if(existsSync(files.tune))for(const line of readFileSync(files.tune,'utf8').split('\n'))try{const r=JSON.parse(line);if(r.round)count.set(r.level,Math.max(count.get(r.level)||0,r.round))}catch{}
   return count;
  };
  const limit=+(process.env.PASSES||2);
  for(let pass=1;pass<=limit;pass++){
   const checked=load('verify'),confirmed=load('confirm');
   const odd=range.filter(n=>suspect(checked.get(n)));
   await batch('verify',odd.filter(n=>!same(confirmed.get(n),checked.get(n))),200,STREAM.confirm,'confirm');
   const fresh=load('confirm'),seen=rounds();
   const bad=odd.filter(n=>suspect(fresh.get(n),.04)),again=bad.filter(n=>(seen.get(n)||0)<pass);
   console.log('Pass',pass+':',odd.length,'outliers,',bad.length,'off target,',again.length,'to deal again.');
   // Later rounds use deals that the earlier ones never reached.
   await batch('tune',again,200,STREAM.repair+(pass-1)*5000,'tune',1+7*pass,pass);
   write();await verify();settle();write();await verify();
  }
 }
 // A second deal is not always better. Go back to whichever checked deal came closest.
 function settle(){
  const lines=name=>existsSync(files[name])?readFileSync(files[name],'utf8').split('\n').flatMap(l=>{try{return [JSON.parse(l)]}catch{return []}}):[];
  const checks=new Map(),deals=new Map();
  for(const r of [...lines('verify'),...lines('confirm')]){
   const key=r.level+'/'+r.mark,old=checks.get(key);
   checks.set(key,old?{...r,runs:old.runs+r.runs,wins:old.wins+r.wins}:r);
  }
  for(const r of lines('tune'))if(r.deal)deals.set(r.level,[...(deals.get(r.level)||[]),r]);
  const latest=load('tune');let moved=0;
  for(const level of range){
   const list=deals.get(level);if(!list)continue;
   const now=latest.get(level);
   // A deal nobody has checked yet still gets its turn.
   if(now.deal&&!checks.has(level+'/'+now.mark))continue;
   const miss=r=>{const c=checks.get(level+'/'+r.mark);return !c?1e6:(c.spare<SPARE||c.wins/c.runs<.5?1e5:0)+missOf({...c,win:c.wins/c.runs},c.budget,aimFor(level,r.part,pageOf(level)),level)+(r.spoils||0)};
   const best=list.reduce((a,b)=>miss(b)<miss(a)?b:a);
   if(best.mark!==now.mark){appendFileSync(files.tune,JSON.stringify(best)+'\n');moved++}
  }
  if(moved)console.log('Returned to an earlier deal on',moved,'levels.');
 }
 function report(){
  const first200=load('confirm'),rows=range.map(n=>{const a=load.cache.get(n),b=first200.get(n);return same(a,b)?{...a,runs:a.runs+b.runs,wins:a.wins+b.wins,turns:(a.turns*a.runs+b.turns*b.runs)/(a.runs+b.runs),time:b.time,long:b.long}:a});
  const line=(name,list)=>'| '+[name,list.length,(100*list.reduce((n,r)=>n+r.wins/r.runs,0)/list.length).toFixed(1)+'%',(list.reduce((n,r)=>n+r.turns,0)/list.length).toFixed(1),median(list.map(r=>r.time)).toFixed(1),median(list.map(r=>r.long)).toFixed(1),(list.reduce((n,r)=>n+r.left,0)/list.length).toFixed(1)+' ('+(100*median(list.map(r=>r.left/r.budget))).toFixed(0)+'%)',(100*list.reduce((n,r)=>n+r.close,0)/list.length).toFixed(0)+'%',(100*Math.min(...list.map(r=>r.wins/r.runs))).toFixed(1)+'%'].join(' | ')+' |';
  const group=(title,of)=>{
   const map=new Map();for(const r of rows){const k=of(r);if(!map.has(k))map.set(k,[]);map.get(k).push(r)}
   console.log('\n| '+title+' | Levels | Wins | Mean turns | Median seconds | 90th percentile | Moves left | Wins with 3 or fewer | Lowest level |\n| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |\n'+[...map].map(([k,v])=>line(k,v)).join('\n'));
  };
  group('All',()=>first+'–'+last);
  group('Levels',r=>{const n=Math.floor((r.level-1)/1000)*1000;return (n+1)+'–'+(n+1000)});
  group('Part',r=>r.part);group('Slot',r=>(r.level-1)%10+1);
  if(process.env.FULL){group('Recipe',r=>r.recipe);group('Shape',r=>r.shape);group('Volume',r=>Math.floor((r.level-1)/50)*50+1)}
  const rate=r=>r.wins/r.runs;
  console.log('\nUnder 50%:',rows.filter(r=>rate(r)<.5).length,' outside the win range by over 5 points:',rows.filter(r=>{const a=target(r.level,r.part);return beyond(rate(r),a.min,a.max)>.05}).length,' too many moves left:',rows.filter(r=>r.left/r.budget>target(r.level,r.part).left+.02).length,' under 35% close:',rows.filter(r=>r.close<target(r.level,r.part).close).length,' often won in under 8 moves:',rows.filter(r=>r.part!=='rest'&&r.early>.1).length,' games:',rows.reduce((n,r)=>n+r.runs,0),' fewest spare hint moves:',Math.min(...rows.map(r=>r.spare)));
  console.log('\nLowest 20:\n'+rows.slice().sort((a,b)=>rate(a)-rate(b)).slice(0,20).map(r=>[r.level,(100*rate(r)).toFixed(1)+'% of '+r.runs,r.time.toFixed(0)+'s',r.recipe,r.shape,r.extra||'-'].join(' | ')).join('\n'));
  console.log('\nLongest 10:\n'+rows.slice().sort((a,b)=>b.time-a.time).slice(0,10).map(r=>[r.level,r.time.toFixed(0)+'s',r.recipe,r.shape].join(' | ')).join('\n'));
 }
 const steps={tune,adjust,write,settle,verify:async()=>{await verify();load.cache=load('verify')},repair,report:()=>{load.cache=load('verify');report()},
  rows:()=>{
   const done=load('tune'),rows=range.map(n=>({level:n,deal:done.get(n)?.deal||null,...done.get(n)?.edit?{edit:done.get(n).edit}:{}}));
   if(!out)for(const {deal} of rows)console.log(JSON.stringify(deal)+',');
   else writeFileSync(out,JSON.stringify(rows));
  }};
 if(step==='all')for(const k of ['tune','adjust','write','verify','repair','report'])await steps[k]();
 else if(steps[step])await steps[step]();
 else throw Error('Unknown step '+step);
 if(out&&['verify','report'].includes(step)){
  // A confirmed level counts every attempt on its final board.
  const more=load('confirm');
  writeFileSync(out,JSON.stringify(range.map(n=>{const a=load.cache?.get(n),b=more.get(n);return a?same(a,b)?{...b,runs:a.runs+b.runs,wins:a.wins+b.wins}:a:null})));
 }
}
