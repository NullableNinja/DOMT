// node calibrate-drafts.mjs output.jsonl [first] [last]
// Sizes the goals, deal and move budget of each First Drafts case for a close finish,
// with the same players, targets and method as calibrate-train.mjs. Finished levels are
// kept in the output file, one per line, so a run can stop and carry on.
// drafts-report.mjs puts the numbers into dist/draft-budgets.mjs.
// SAMPLE=1 measures 100 cases: six from each debut chapter, then every thirteenth.
// LEVELS=6001,5007 measures only those.
// REPAIR=20 deals the misses again from seed 20 and adds a line for a closer deal.
// SEED=16 starts the deals of a case there instead of at 0, for a case that found no good one.
// HOLD=100000 settles measured cases again so they hold up with new players. It aims at the middle
// of each band, chooses the moves with 400 players, and accepts the case only if 200 more, who had
// no say in that, still leave it inside. Otherwise it deals up to ten new boards. Every case gets
// one new line, so a stopped run carries on. CHECKED=file skips cases an earlier check found safe.
// EDIT=drafts-hand.json, with HOLD and LEVELS, first gives each case the goals, size or extra rule
// written there by hand. Some boards are won by luck or take too long on every deal, and only a
// different job helps. DEALS=3 stops after three new deals.
// CHECK=300000 plays the cases in dist/draft-budgets.mjs with 200 players numbered from 300000, so
// run drafts-report.mjs first. Use a number once. Taken so far: 0 to 199 by the tuning, 50000 to
// 50199 by the first check, 300000 to 300199 by the second. HOLD=n takes n to n+2199, and
// 100000 and 500000 are used.
// MOVES=800000, with LEVELS, keeps the deal and only chooses the moves again, with 600 players (or GAMES)
// numbered from there. The first look picks deals that were lucky for its own players, so new ones win about four
// points less. Use it where CHECK is off the mark.
// FIX=1, with LEVELS, puts a few obstacles beside an older rule. By themselves, lumps, columns and
// headlines do not care for a coworker's skill, and it still costs a move.
// MEND=6, with LEVELS, cures boards whose ending drags: one obstacle in six may stay, five colors, more to do beside
// the last obstacle, and up to six other deals when that is not enough. OWN=file starts from the pages in that file.
// PROOF=900000, with LEVELS, plays the boards as they ship with 600 new players each: without help, with a
// coworker and a power, and with each power alone.
// ENDS=970000 plays the boards as they ship and says how dull their endings are, 100 games each.
// PLAIN=1 leaves out the boards with this volume’s own two rules, and PLAIN=0 plays only those.
// Neither plays bosses. Those have bases already, and tune-bosses.mjs does the rest.
// LIST=1 only says which cases a run would play.
import './drafts-preview.mjs';
import {Worker,isMainThread,parentPort,workerData} from 'node:worker_threads';
import {appendFileSync,existsSync,readFileSync} from 'node:fs';
import {CAMPAIGN} from './dist/level-catalog.mjs';
import {makeLevel,move,copy,suggest,bookFolds,legalMoves} from './dist/engine.mjs';
import {policy,actionTime} from './play-policy.mjs';
import {bands,summary} from './level-targets.mjs';
import {progress} from './fun-play.mjs';
import {placePowers} from './dist/ladder.mjs';
import {skillOf,ready,useSkill,chargeUp} from './dist/crew.mjs';
import {skillCells,neighbors} from './dist/engine.mjs';
import {COMP} from './dist/office.mjs';
import {aim} from './sim/skill.mjs';
import {plateReady} from './dist/pressroom.mjs';
import {castOf} from './dist/arrivals.mjs';
// A slightly longer peak or hard file is easier to cut close than a short one.
// An easy board of this volume's own rules may be lost now and then.
// The first board of a rule wins itself, so it may have a few moves over.
// Fairly easy, but not super easy: this is a casual game, and kids play it too. Nothing wins less than 68% of first tries
// without any help, and moves left over are fine up to about 40%.
export const aims={...bands,gentle:[.93,.90,.97,.40,14],normal:[.87,.84,.92,.38,20],peak:[.77,.73,.83,.35,26],hard:[.72,.69,.78,.32,29],rest:[.92,.89,.96,.40,15],first:[.97,.95,1,.45,9]};
// For HOLD: 200 players are off by three points either way, so a case near the edge of its band is
// outside it half the time. The middle costs about three points more of the moves left over.
const middle=Object.fromEntries(Object.entries(aims).map(([k,[,low,high,left,turns]])=>[k,[(low+high)/2,low,high,left+.03,turns]]));
const CAP=70,PIP=2,RUNS=200,FROM=+process.env.SEED||0;
export function kindOf(level){
 const k=level-6001,slot=k%10,rule=CAMPAIGN[level-1].fastener;
 if(k%250===0&&k<750)return 'first';
 // This volume's own boards. Something has to be at stake on them, so only every other chapter
 // starts with an easy one, and the last quarter has some that are as tough as the peak of a chapter.
 if(['tracing','behind'].includes(rule))return k%250<10?'rest':slot?k>=750?'peak':'normal':(k/10)%2?'normal':'rest';
 if(slot===0||slot===5||rule&&k%250<10&&k<750)return 'gentle';
 return slot===9?'boss':slot===8?'peak':k%50===34?'hard':'normal';
}
const mid=(list,q=.5)=>list.length?list.slice().sort((a,b)=>a-b)[Math.ceil(list.length*q)-1]:0;
// `help` adds what most players have by now: a coworker whose skill is used once, as soon as it is
// ready, and the free power of a streak. `power` is that free power alone.
const crew=COMP.filter(c=>c.sprite===0||c.unlock<6000).map(c=>c.sprite);
function play(opening,level,k,{help=false,power=null}={}){
 const s=copy(opening),bot=policy(Math.imul(2654435761,k+10001)^Math.imul(374761393,level)),spent=[],clock=[];
 // Always in the middle: the spaces in rocket-spots.mjs belong to the boards these levels had before.
 if(power)placePowers(s,[power],null);
 if(help)Object.assign(s,{partner:crew[k%crew.length],charge:0,uses:0,once:true});
 const job=s.goals.find(g=>g.kind==='obstacles');
 let time=0,start=0,busy=0;const left=[],rest=[],need=[missing(s)],hurt=[wear(s)],high=[height(s)];
 while(s.status==='playing'){
  let m,r;
  // A coworker finishes a draft, so nobody sends one before there is a draft.
  if(help&&ready(s)&&(s.concept?.id!=='tracing'||s.concept.draft>=0)){
   const {tool}=skillOf(s),i=aim({skillCells,neighbors},s,tool,[]);
   if(i>=0){m={a:i,b:i};r=move(s,i,i,{booster:tool,record:false,measure:true,inPlace:true});if(r.valid)useSkill(s);else r=null}
  }
  if(!r){
   m=bot.choose(s);r=move(s,m.a,m.b,{record:false,measure:true,inPlace:true});
   if(help)chargeUp(s,r.frames.reduce((n,f)=>n+(f.kind==='clear'?f.indices.length:0),0));
  }
  time+=bot.wait(s,m)+actionTime(m,r);
  spent.push(s.initialMoves-s.moves);clock.push(time);
  if(spent.length===3)start=progress(s);
  if(!job||s.goals.find(g=>g.kind==='obstacles').done<job.total)busy=spent.length;
  need.push(missing(s));hurt.push(wear(s));high.push(height(s));
  if(job){left.push(job.total-s.goals.find(g=>g.kind==='obstacles').done);rest.push(s.goals.every(g=>g.kind==='obstacles'||g.done>=g.total))}
 }
 return {won:s.status==='won',spent,clock,start:spent.length<3?1:start,busy:Math.min(1,(busy+1)/spent.length),left,rest,need,hurt,high};
}
// Everything still asked for, over all goals.
const missing=s=>s.goals.reduce((n,g)=>n+g.total-g.done,0);
// How far the parcels still have to fall. One that came lower is on its way, as goal-pace.mjs sees it.
const height=s=>s.exits?.length?s.tiles.reduce((m,t,i)=>m+(t?.cargo?s.n-Math.floor(i/s.n):0),0):0;
// Every hit an obstacle still needs, so that a fold taken off a tough one shows.
const wear=s=>s.obstacles.reduce((n,o)=>n+(o?.goal?o.hp:0),0);
// The same attempt with only `moves` to spend.
function under(run,moves){
 const last=run.spent.length-1;
 let k=run.spent.findIndex(n=>n>=moves);
 if(k<0)k=last;
 return [run.won&&k===last?1:0,k+1,Math.round(run.clock[k]*100)/100,run.spent[k]];
}
// How a board plays, past its win rate. `alive` is how far into a won game the last obstacle holds
// out. `early` is how much a good first three moves are worth: wins in the better half after
// three moves, less those in the other half. `harm` is what the worst starting power costs, and
// `powers` the wins with each one. An average hides a deal that only the Rocket spoils.
function feel(runs,moves){
 const wins=runs.filter(r=>under(r,moves+PIP)[0]),order=runs.toSorted((a,b)=>a.start-b.start),half=order.length>>1;
 const rate=list=>list.filter(r=>under(r,moves+PIP)[0]).length/(list.length||1);
 return {alive:Math.round(mid(wins.map(r=>r.busy))*100)/100,early:Math.round((rate(order.slice(-half))-rate(order.slice(0,half)))*100)/100};
}
// Dull endings, which count more than the order the goals finish in. `drag`: games with more than three moves in a
// row that bring nothing while three or fewer pieces are missing. `crumbs`: games with more than four moves on the
// last one or two. `idle`: the share of moves that finish nothing asked for, and `vain` the share that do not even
// take a fold off an obstacle.
function ends(runs,moves){
 let drag=0,crumbs=0,idle=0,vain=0;
 for(const r of runs){
  const n=under(r,moves+PIP)[1];let row=0,most=0,few=0,dead=0,none=0;
  for(let i=0;i<n;i++){
   const lower=r.high[i+1]<r.high[i],still=r.need[i+1]>=r.need[i]&&!lower;
   if(still){dead++;if(r.hurt[i+1]>=r.hurt[i])none++}
   if(r.need[i]<=2&&!lower)few++;
   row=still&&r.need[i]<=3?row+1:0;most=Math.max(most,row);
  }
  drag+=most>3;crumbs+=few>4;idle+=dead/n;vain+=none/n;
 }
 const part=n=>Math.round(1000*n/runs.length)/1000;
 return {drag:part(drag),crumbs:part(crumbs),idle:part(idle),vain:part(vain)};
}
// How the work ends, in won games. `last`: how often an obstacle is the last thing to go. `share`: how much of the game
// the obstacles last. `wait`: moves with one obstacle left and nothing else to do, in the worst tenth. `near`: lost
// games that had everything but one or two. goal-pace.mjs measures the same on the boards that ship.
function ending(runs,moves){
 const won=[],lost=[];
 for(const r of runs){
  if(under(r,moves+PIP)[0]){
   const all=r.left.length,ob=r.left.findIndex(n=>!n)+1||all,others=r.rest.findIndex(Boolean)+1||all,one=r.left.findIndex(n=>n<=1)+1||all;
   won.push({last:ob>=others,share:ob/all,wait:Math.max(0,ob-Math.max(one,others))});
  }else{const k=Math.min(r.left.length-1,r.spent.findLastIndex(n=>n<=moves+PIP));lost.push(k>=0&&r.left[k]>0&&r.left[k]<3&&r.rest[k])}
 }
 const mean=(a,f)=>a.length?a.reduce((n,x)=>n+f(x),0)/a.length:0;
 return {...ends(runs,moves),last:mean(won,x=>+x.last),share:mid(won.map(x=>x.share)),wait:mid(won.map(x=>x.wait),.9),near:mean(lost,x=>+x)};
}
// At most one game in twenty drags, one in twenty-five hunts crumbs, and under a third of the moves are idle.
const DRAG=.05,CRUMBS=.04,IDLE=.30;
const work=e=>Math.max(0,e.drag-DRAG*.6)*150+Math.max(0,e.crumbs-CRUMBS*.6)*150+Math.max(0,e.idle-IDLE)*60;
// Wins for the player who does have a coworker and a streak, and the loss with one free power.
// A boss is measured on its plain sheet. tune-bosses.mjs plays that sheet too, and adds its own numbers to it.
const plain=level=>makeLevel(level,0,level%10?{}:{tune:false});
function helped(b,level,moves,rate){
 const win=options=>{let n=0;for(let k=0;k<GUESTS;k++)n+=under(play(b,level,k+700,options),moves+PIP)[0];return n/GUESTS};
 const powers=level%10===0?{}:Object.fromEntries(['row','bomb','prism'].map(power=>[power,Math.round(win({power})*1000)/1000]));
 return {help:win({help:true,power:['row','bomb','prism'][level%3]}),harm:level%10===0?0:Math.round((rate-Math.min(...Object.values(powers)))*100)/100,powers};
}
// A coworker and a free power together must never make a level harder. Two points are luck.
const GUESTS=144,ALIVE=process.env.MEND?.5:.62,EARLY=.34,HARM=.12,HELP=.02;
const flaw=f=>Math.max(0,ALIVE-f.alive)*40+Math.max(0,f.early-EARLY)*40+Math.max(0,(f.harm||0)-HARM)*80+(f.help===undefined?0:Math.max(0,f.rate-f.help-HELP)*80);
// Somebody who plans ahead clears a walk behind a page in half the moves of the table player. A deal where
// the gap is wider is a stroll for them, so those cost more. The first board may be one.
const stroll=(page,hint,moves)=>page.fastener==='behind'&&page.tier?Math.max(0,.47-hint/(moves+PIP))*80:0;
// Storms drop ink only on some deals, which can add a rule too many.
function crowded(s){
 const kinds=new Set(s.obstacles.filter(Boolean).map(o=>o.type)),k=s.level-6001;
 // A fourth color lock turns into an element seal and a fifth foil into slime. Those have to be in the cast as well.
 if(s.boss===null&&[...kinds].some(t=>!castOf(s.level).includes(t)))return true;
 return s.goals.length>3||kinds.size+[s.gravity.rotates,s.portals.length,s.current.length,s.seams.length,s.patches,s.fold,s.concept,s.cargoStarts.length].filter(Boolean).length>(k%50===49?4:3);
}
function hintRoute(opening){
 let s=opening,second=false;
 // A plate that is full before the first move teaches nothing.
 if(s.concept?.id==='plate'&&plateReady(s))return Infinity;
 if(crowded(s)||!bookFolds(s).length||!legalMoves(s).some(m=>m.a!==m.b))return Infinity;
 while(s.status==='playing'){
  const m=suggest(s),r=move(s,m.a,m.b);
  if(s.phase===2&&r.frames.some(f=>f.kind==='attack'))second=true;
  s=r.state;
 }
 hintRoute.turns=s.turn;
 return s.status==='won'&&(s.boss===null||second)?s.initialMoves-s.moves:Infinity;
}
function price(at,kind,target,pull){
 const [aim,low,high,leftMax]=target[kind],over=Math.max(0,low+.01-at.rate)+Math.max(0,at.rate-high+.01);
 return over*120+Math.abs(at.rate-aim)*pull+Math.max(0,at.left-leftMax+.01)*110+
  (aim<.85?Math.max(0,.25-at.close)*20:0)+Math.max(0,at.time-105)*.15+Math.max(0,45-at.time)*(['first','gentle','rest'].includes(kind)?.02:.12)+at.quick*(kind==='first'?2:8);
}
// Best budget for a set of attempts, with a penalty for each missed target.
function settle(runs,hint,kind,target=aims,pull=25){
 const [aim,low]=target[kind],high=target[kind][2];
 let best=null;
 for(let moves=Math.max(8,hint+1);moves<=CAP-PIP;moves++){
  const at=summary(runs.map(r=>under(r,moves+PIP)),moves+PIP);
  if(at.rate<low-.12)continue;
  const cost=price(at,kind,target,pull);
  if(!best||cost<best.cost)best={moves,...at,cost};
  if(at.rate>high+.05)break;
 }
 return best;
}
// Change how much there is to do. Color totals and boss health scale smoothly.
function resize(page,level,factor){
 if(page.fastener){const [least,most]=sizes[page.fastener];page.size=Math.max(least,Math.min(most,Math.round(page.size*factor)))}
 else if(level%10===0)page.bossHP=Math.round(Math.max(200,Math.min(1100,page.bossHP*factor))/5)*5;
 else if(page.collect)page.collection=Math.max(10,Math.min(70,Math.round(page.collection*factor)));
 else page.amount=Math.max(3,Math.min(14,Math.round(page.amount*factor)));
}
// Fewest, most and where to start. Short words and single pages teach nothing.
const sizes={tracing:[1,6,2],behind:[3,16,6],quiet:[4,20,8],points:[2,14,6],timetable:[6,40,14],tunnel:[2,12,4],sluice:[2,14,4],pulp:[2,16,4],rejects:[4,30,9],roller:[3,16,6],headline:[5,20,10],lantern:[2,14,5],plate:[5,16,7],address:[3,20,6],postage:[3,20,8],express:[3,20,6],letters:[3,20,4]};
const calm='archivebox corrugated cabinet cocoon staple docket ribbon envelope desk laminate wax paperwork'.split(' ');
function fix(level){
 const page=CAMPAIGN[level-1],own=structuredClone(page),kind=kindOf(level),turns=aims[kind][4],found=[];
 const things=castOf(level).filter(t=>calm.includes(t)).slice(0,3);
 for(const type of things)for(const [amount,part] of [[3,.8],[5,.6],[7,.5]])for(let seed=FROM,deals=0;seed<FROM+12&&deals<3;seed++){
  Object.assign(page,structuredClone(own),{seed,moves:CAP,types:[type],amount,also:true,size:Math.max(sizes[own.fastener][0],Math.round((own.size||sizes[own.fastener][2])*part))});
  let b=plain(level);
  if(crowded(b))continue;
  deals++;
  for(let pass=0;pass<3;pass++){
   b=plain(level);const hint=hintRoute(copy(b));if(hint===Infinity)break;
   const runs=Array.from({length:32},(_,k)=>play(b,level,k)),typical=mid(runs.map(r=>r.spent.length)),at=settle(runs,hint,kind);
   if(at)found.push({cost:at.cost+odd(at)+Math.max(0,ALIVE-feel(runs,at.moves).alive)*40,page:structuredClone(page),hint});
   const was=JSON.stringify(page);
   if(Math.abs(typical/turns-1)<.2)break;
   const by=Math.max(.4,Math.min(2.5,turns/typical));
   resize(page,level,by);if(JSON.stringify(page)===was)break;
  }
 }
 return choose(level,kind,found);
}
// Where some obstacles may stay, only one kind may be asked for: the card has one picture. The rest is in the way.
function jobs(level){
 const page=CAMPAIGN[level-1],own=page.only;delete page.only;
 const count={};for(const o of plain(level).obstacles)if(o?.goal)count[o.type]=(count[o.type]||0)+1;
 if(own)page.only=own;
 return Object.entries(count).filter(([t,n])=>n>2&&page.types.includes(t)).sort((a,b)=>b[1]-a[1]);
}
function single(page,level){
 delete page.only;if(!page.spare||level%10===0)return;
 const [first,second]=jobs(level);if(second)page.only=first[0];else if(first&&page.types.length>1)page.only=first[0];
}
// ONE=n: keeps the deal, tries each kind as the job, and chooses the moves and the pieces to collect again.
function one(level){
 const page=CAMPAIGN[level-1],own=structuredClone(page),kind=kindOf(level),turns=aims[kind][4],found=[],from=+process.env.ONE;
 for(const [only,n] of jobs(level).slice(0,2))for(const spare of n>5?[true,false]:n>3?[false,true]:[false]){
  Object.assign(page,structuredClone(own),{moves:CAP,only,spare});
  for(let pass=0;pass<2;pass++){
   const b=plain(level);if(crowded(b))break;
   const hint=hintRoute(copy(b)),swift=hintRoute.turns;if(hint===Infinity)break;
   const runs=Array.from({length:80},(_,k)=>play(b,level,k+from)),typical=mid(runs.map(r=>r.spent.length)),at=settle(runs,hint,kind);
   if(at)found.push({cost:at.cost+odd(at)+work(ends(runs,at.moves))+Math.max(0,6-swift)*5+found.length*.3,page:structuredClone(page),hint,swift});
   if(!page.collect||typical/turns>.7)break;
   page.collection=Math.min(70,Math.round(page.collection*Math.min(1.4,turns/typical)));
  }
  if(found.some(f=>f.cost<1.5))break;
 }
 if(!found.length)return {level,failed:true};
 const f=found.sort((a,b)=>a.cost-b.cost)[0];Object.assign(page,f.page);
 const b=plain(level),runs=Array.from({length:+process.env.GAMES||RUNS},(_,k)=>play(b,level,k+from+1000)),at=settle(runs,f.hint,kind,aims,60);
 if(!at)return {level,failed:true};
 return {level,kind,hint:f.hint,swift:f.swift,...at,...ending(runs,at.moves),...feel(runs,at.moves),was:own.moves,page:{...structuredClone(page),moves:at.moves},rows:runs.slice(0,RUNS).map(r=>under(r,at.moves+PIP))};
}
// A board whose ending drags. The smallest change that helps wins: one obstacle in six may stay, five colors, a few more
// pieces to collect so that there is work left beside the last obstacle, more obstacles, and only then another deal.
const quickly='copier cache docket shredder tape foil bubble colorlock spotlight memo contract overtime audit ribbon envelope'.split(' ');
function mend(level){
 const page=CAMPAIGN[level-1],own=structuredClone(starts.get(level)||page),kind=kindOf(level),turns=aims[kind][4],found=[],seen=new Set();
 const cast=castOf(level),others=quickly.filter(t=>cast.includes(t)&&!own.types.includes(t)).slice(0,4),extra=Math.max(1,own.collect);
 // A second kind that goes quickly makes room for the slow one.
 // A pod brings a delivery of its own, and its last trip down is a wait. Those boards get something else.
 const stay=own.types.filter(t=>t!=='pod'),first=stay.length?stay:others.length?[others[0]]:own.types;
 const casts=[first,...others.flatMap(t=>[[first[0],t],[...first.slice(0,2),t]])].map(l=>[...new Set(l)]),dull=first.length<own.types.length;
 const size=by=>Math.max(8,Math.min(70,Math.round((own.collect?own.collection:20)*by)));
 const steps=[{spare:own.amount>2},{spare:own.amount>2,colors:5},{spare:own.amount>2,colors:5,collect:extra,collection:size(1.25)},{spare:true,colors:5,collect:extra,collection:size(1.1),amount:Math.min(14,own.amount+3)}];
 if(own.amount>7)steps.push({spare:true,colors:5,collect:extra,collection:size(1),amount:Math.round(own.amount*.7)});
 if(extra<2)steps.push({spare:own.amount>2,colors:5,collect:2,collection:size(.9)});
 // A delivery needs the whole fall of the board. With more pieces to collect it arrives while there is still work.
 Object.assign(page,structuredClone(own));
 if(plain(level).cargoStarts.length){const few=Math.max(4,Math.round(own.amount*.6));steps.splice(1,steps.length,...[[2,24],[2,32],[1,45],[3,20],[2,40]].flatMap(([collect,collection])=>collect>2?[{spare:true,colors:5,collect:2,collection:28,amount:3}]:[{spare:true,colors:5,collect,collection,amount:few}]))}
 const good=()=>found.some(f=>f.cost<3);
 const trial=change=>{
  Object.assign(page,structuredClone(own),{moves:CAP,spare:false},change);single(page,level);
  for(let pass=0;pass<3;pass++){
   const key=JSON.stringify(page);if(seen.has(key))return;seen.add(key);
   const b=plain(level);if(crowded(b))return;
   const hint=hintRoute(copy(b)),swift=hintRoute.turns;if(hint===Infinity)return;
   const runs=Array.from({length:60},(_,k)=>play(b,level,k)),typical=mid(runs.map(r=>r.spent.length)),at=settle(runs,hint,kind);
   if(!at)return;
   found.push({cost:at.cost+odd(at)+work(ends(runs,at.moves))+Math.max(0,6-swift)*5+change.late,page:structuredClone(page),hint});delete found.at(-1).page.late;
   if(Math.abs(typical/turns-1)<.35)return;
   const by=Math.max(.6,Math.min(1.5,turns/typical)),most=Math.max(8,Math.min(70,Math.round(page.collection*by)));
   if(page.collect&&page.collection!==most)page.collection=most;else page.amount=Math.max(3,Math.min(14,Math.round(page.amount*by)));
  }
 };
 for(const [k,step] of steps.entries()){trial({...step,types:dull?casts.at(1+k%(casts.length-1||1))||first:own.types,late:k*.2});delete page.late;if(good())break}
 for(let k=0;k<(+process.env.MEND||6)&&!good();k++){const step=steps[1+k%(steps.length-1)];trial({...step,types:casts[k%casts.length],seed:FROM+60+k,late:1.5+k*.1});delete page.late}
 return choose(level,kind,found);
}
// Pages to start from instead of the ones in the plan, out of an earlier run.
const starts=new Map(process.env.OWN?readFileSync(process.env.OWN,'utf8').trim().split('\n').map(t=>JSON.parse(t)).map(r=>[r.level,r.page]):[]);
// Too short to be a level, or too long for a pause.
const odd=at=>Math.max(0,11-at.moves)*4+Math.max(0,at.time-110)*.4;
function calibrate(level){
 const page=CAMPAIGN[level-1],kind=kindOf(level),turns=aims[kind][4],colors=page.colors;
 if(page.fastener)page.size=sizes[page.fastener][2];
 const found=[];let tries=0;
 for(let seed=FROM;seed<FROM+16&&tries<12;seed++){
  Object.assign(page,{seed,moves:CAP,colors:seed>9&&page.fastener!=='tracing'?5:colors});
  for(let pass=0;pass<4;pass++){
   const b=plain(level),hint=hintRoute(copy(b));
   if(hint===Infinity)break;
   tries++;
   const runs=Array.from({length:32},(_,k)=>play(b,level,k)),typical=mid(runs.map(r=>r.spent.length)),at=settle(runs,hint,kind);
   const how=at?feel(runs,at.moves):null;
   if(at)found.push({cost:at.cost+(kind==='boss'?Math.max(0,20-at.moves)*6:0)+(seed-FROM)*.1+Math.max(0,ALIVE-how.alive)*40+stroll(page,hint,at.moves),page:structuredClone(page),hint});
   if(found.some(f=>f.cost<2))break;
   const was=JSON.stringify(page);
   // The obstacles went too soon: more of those, and fewer pieces to count afterwards.
   if(how&&how.alive<ALIVE&&page.collect&&page.amount>0&&page.amount<14){page.amount=Math.min(14,page.amount+2);page.collection=Math.max(10,Math.round(page.collection*.8))}
   else if(Math.abs(typical/turns-1)<.15)break;
   else resize(page,level,Math.max(.4,Math.min(2.5,turns/typical)));
   if(JSON.stringify(page)===was)break;
  }
  if(found.filter(f=>f.cost<2.5).length>1)break;
 }
 return choose(level,kind,found);
}
// The best five get a full look with fresh players, and the first without a flaw is kept.
function choose(level,kind,found){
 const page=CAMPAIGN[level-1];let best=null;
 for(const f of found.sort((a,b)=>a.cost-b.cost).slice(0,5)){
  Object.assign(page,f.page);
  const b=plain(level),runs=Array.from({length:RUNS},(_,k)=>play(b,level,k)),at=settle(runs,f.hint,kind);hintRoute(copy(b));const swift=hintRoute.turns;
  if(!at)continue;
  const end=process.env.MEND?ending(runs,at.moves):null,how={rate:at.rate,...end,...feel(runs,at.moves),...helped(b,level,at.moves,at.rate)},short=kind==='boss'?Math.max(0,20-at.moves)*6:0,ease=stroll(f.page,f.hint,at.moves)+(end?odd(at)+Math.max(0,6-swift)*5+work(end):process.env.FIX?odd(at)+Math.max(0,at.rate-how.help)*80+Math.max(0,how.harm-.04)*80:0),cost=at.cost+flaw(how)+short+ease;
  if(!best||cost<best.cost)best={level,kind,hint:f.hint,...at,...how,cost,swift,page:{...structuredClone(page),moves:at.moves},rows:runs.map(r=>under(r,at.moves+PIP))};
  if(!flaw(how)&&!short&&!ease&&fits({...at,kind}))break;
 }
 return best||{level,failed:true};
}
// A boss takes about 27 turns of nearly five seconds, so it gets a longer limit.
const limit=kind=>kind==='boss'?140:120;
// Close enough to ship. Half a move of slack keeps repairs to the clear misses.
function fits({kind,rate,left,time}){
 const [,low,high,leftMax]=aims[kind];
 return rate>=low&&rate<=high&&left<=leftMax+.03&&time<=limit(kind);
}
// Full-length attempts on a few more deals, keeping the closest one.
function repair(old){
 const {level,kind}=old,page=CAMPAIGN[level-1],turns=aims[kind][4];
 let best=old;
 const first=+process.env.REPAIR;
 for(let seed=first;seed<first+5&&!fits(best);seed++){
  Object.assign(page,old.page,{seed,moves:CAP});
  let b=plain(level);
  const typical=mid(Array.from({length:24},(_,k)=>play(b,level,k).spent.length));
  resize(page,level,Math.max(.5,Math.min(2,turns/typical)));
  b=plain(level);
  const hint=hintRoute(copy(b));
  if(hint===Infinity)continue;
  const runs=Array.from({length:RUNS},(_,k)=>play(b,level,k)),at=settle(runs,hint,kind);
  if(!at||at.cost>=best.cost&&!(fits({...at,kind})&&!fits(best)))continue;
  best={level,kind,hint,...at,page:{...structuredClone(page),moves:at.moves},rows:runs.map(r=>under(r,at.moves+PIP))};
 }
 return best===old?null:best;
}
// The rate has to be a point inside the band over all 600 players, and inside it for the 200 alone.
function holds(at,own,kind){
 const [,low,high,left]=middle[kind];
 return at.rate>=low+.01&&at.rate<=high-.01&&own.rate>=low&&own.rate<=high&&at.left<=left+.01&&at.time<=limit(kind);
}
const edits=process.env.EDIT?JSON.parse(readFileSync(process.env.EDIT,'utf8')):{};
// The line keeps the rate over all 600, and the games of the 200 who did not choose the moves.
function hold(old){
 const {level,kind}=old,page=CAMPAIGN[level-1],from=+process.env.HOLD,edit=edits[level];
 if(edit)old={...old,page:{...old.page,...edit}};
 // A boss that ran long is dealt again with less health, so it takes fewer turns.
 const turns=aims[kind][4]*Math.min(1,limit(kind)*.9/old.time);
 const group=(b,first,n)=>Array.from({length:n},(_,k)=>play(b,level,first+k));
 let best=null,long=!edit&&old.time>limit(kind);
 for(let deal=long?1:0;deal<=(+process.env.DEALS||10)&&!best?.held;deal++){
  Object.assign(page,old.page,{moves:CAP});
  if(deal){
   page.seed=from/1000+deal;
   resize(page,level,Math.max(.5,Math.min(2,turns/mid(group(plain(level),from+1000,24).map(r=>r.spent.length)))));
  }
  const b=plain(level),hint=hintRoute(copy(b));
  if(hint===Infinity)continue;
  // A glance first. Most deals that will not do show it in 60 games.
  const glance=group(b,from,60),quick=settle(glance,hint,kind,middle,60);
  if(!quick||deal&&quick.cost>9)continue;
  const runs=[...glance,...group(b,from+60,340)],at=settle(runs,hint,kind,middle,60);
  if(!at)continue;
  const rows=list=>list.map(r=>under(r,at.moves+PIP)),fresh=rows(group(b,from+2000,RUNS)),all=[...rows(runs),...fresh],both=summary(all,at.moves+PIP);
  const cost=price(both,kind,middle,60),held=holds(both,summary(fresh,at.moves+PIP),kind);
  if(!best||held||cost<best.cost)best={level,kind,hint,moves:at.moves,...both,cost,held,deal,from,page:{...structuredClone(page),moves:at.moves},rows:fresh};
 }
 return best||{...old,held:false,from};
}
function again(old){
 const {level,kind}=old,page=CAMPAIGN[level-1],start=+process.env.MOVES;Object.assign(page,old.page,{moves:CAP});
 const b=plain(level),runs=Array.from({length:+process.env.GAMES||600},(_,k)=>play(b,level,k+start)),[target,low]=aims[kind],hint=hintRoute(copy(b)),swift=hintRoute.turns;let best=null;
 for(let moves=Math.max(8,hint+1);moves<=CAP-PIP;moves++){
  const at=summary(runs.map(r=>under(r,moves+PIP)),moves+PIP),off=Math.abs(at.rate-target)+Math.max(0,at.left-.4)*(at.rate>low?2:0);
  if(!best||off<best.off)best={moves,off,...at};
 }
 const {off,...at}=best;
 return {...old,...at,hint,...ending(runs,at.moves),...helped(b,level,at.moves,at.rate),swift,page:{...page,moves:at.moves},was:old.moves,rows:runs.slice(0,RUNS).map(r=>under(r,at.moves+PIP))};
}
function proof(level){
 const b=makeLevel(level),from=+process.env.PROOF,win=(options,n=+process.env.GAMES||600)=>{let w=0;for(let k=0;k<n;k++)w+=play(b,level,k+from,options).won;return Math.round(1000*w/n)/10};
 b.moves=b.initialMoves=b.moves+PIP;
 return {level,none:win(),help:win({help:true,power:['row','bomb','prism'][level%3]}),skill:win({help:true}),...Object.fromEntries(['row','bomb','prism'].map(power=>[power,win({power})]))};
}
function endings(level){
 const b=plain(level),moves=b.moves,hint=hintRoute(copy(b)),swift=hintRoute.turns;b.moves=b.initialMoves=moves+PIP;
 const runs=Array.from({length:+process.env.GAMES||100},(_,k)=>play(b,level,k+(+process.env.ENDS)));
 return {level,kind:kindOf(level),moves,hint,swift,...summary(runs.map(r=>under(r,moves+PIP)),moves+PIP),...ends(runs,moves),colors:b.colors,goals:b.goals.map(g=>g.kind+' '+g.total)};
}
function check(level){
 const start=+process.env.CHECK>1?+process.env.CHECK:50000;
 const b=makeLevel(level),moves=b.moves+PIP;
 b.moves=b.initialMoves=moves;
 const rows=Array.from({length:RUNS},(_,k)=>under(play(b,level,k+start),moves));
 return {level,kind:kindOf(level),moves:b.moves-PIP,seed:CAMPAIGN[level-1].seed,...summary(rows,moves)};
}
if(isMainThread&&/calibrate-drafts/.test(process.argv[1])){
 const [out,first=6001,last=7000]=process.argv.slice(2),workers=+process.env.WORKERS||1;
 const done=new Map(existsSync(out)?readFileSync(out,'utf8').trim().split('\n').filter(Boolean).map(t=>JSON.parse(t)).map(r=>[r.level,r]):[]);
 // Six boards from each debut chapter, then every thirteenth case.
 const sample=[...[0,250,500].flatMap(d=>[1,2,4,7,9,10].map(k=>6000+d+k)),
 ...Array.from({length:76},(_,k)=>6011+k*13)];
 const wanted=process.env.SAMPLE?[...new Set(sample)]:process.env.LEVELS?.split(',').map(Number)||Array.from({length:last-first+1},(_,k)=>+first+k);
 if(process.env.PLAIN)for(let k=wanted.length-1;k>=0;k--)if(['tracing','behind'].includes(CAMPAIGN[wanted[k]-1].fastener)===(process.env.PLAIN==='1')||wanted[k]%10===0)wanted.splice(k,1);
 // Safe means inside the band for the check players alone, and well inside it for the tuning and check
 // players together. A case dealt again or given other moves since that check is not safe.
 const seen=new Map(process.env.CHECKED?readFileSync(process.env.CHECKED,'utf8').trim().split('\n').map(t=>JSON.parse(t)).map(r=>[r.level,r]):[]);
 const safe=r=>{
  const c=seen.get(r.level);
  if(!c||r.time>limit(r.kind)||c.moves!==r.moves||c.seed!==undefined&&c.seed!==r.page.seed)return false;
  const [,low,high,left]=aims[r.kind],both=(r.rate+c.rate)/2;
  return c.rate>=low&&c.rate<=high&&both>=low+.02&&both<=high-.01&&c.left<=left+.03;
 };
 const todo=process.env.MOVES?wanted.map(n=>done.get(n)).filter(r=>r&&!r.failed&&r.was===undefined):process.env.HOLD?wanted.map(n=>done.get(n)).filter(r=>r&&!r.failed&&r.from!==+process.env.HOLD&&!safe(r)):
  process.env.REPAIR?wanted.map(n=>done.get(n)).filter(r=>r&&!r.failed&&!fits(r)):wanted.filter(n=>!done.has(n));
 if(process.env.LIST)console.log(todo.length+' of '+wanted.length+' to play: '+todo.map(r=>r.level||r).join(' '));
 else await Promise.all(Array.from({length:workers},(_,i)=>new Promise((ok,fail)=>{
  const w=new Worker(new URL(import.meta.url),{workerData:todo.filter((_,k)=>k%workers===i)});
  w.on('error',fail);w.on('exit',ok);
  w.on('message',r=>r&&appendFileSync(out,JSON.stringify(r)+'\n'));
 })));
}else if(!isMainThread&&workerData)for(const level of workerData)parentPort.postMessage(process.env.MOVES?again(level):process.env.HOLD?hold(level):process.env.PROOF?proof(level):process.env.ENDS?endings(level):process.env.CHECK?check(level):process.env.MEND?mend(level):process.env.ONE?one(level):process.env.FIX?fix(level):process.env.REPAIR?repair(level):calibrate(level));
