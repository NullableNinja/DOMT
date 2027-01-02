// node tune-curve.mjs [first] [last]     tune levels 1–2,000 and write the file of their thousand:
//                                        dist/curriculum-budgets.mjs or dist/curriculum-budgets-2.mjs
// node tune-curve.mjs retune 12 40 373   deal those levels again with fresh players
// node tune-curve.mjs refit [levels]     keep each deal and fit only its moves, with fresh players
// Each deal is played with a streak's free Rocket too (rocket-cost.mjs). Run tune-rocket.mjs afterwards.
// Past level 300 the obstacles have to last: most of a won game, and as often as not to its end (goal-pace.mjs).
// Past level 300 nobody without a streak or a coworker may win less than FLOOR, and a child decides (kid.mjs).
// Progress lives in TUNE_DIR, one line per level, so a stopped run can continue.
import {Worker,isMainThread,parentPort,workerData} from 'node:worker_threads';
import {appendFileSync,existsSync,mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {makeLevel,move,copy,suggest,bookFolds,legalMoves} from './dist/engine.mjs';
import {CAMPAIGN} from './dist/level-catalog.mjs';
import {resize,practice,introductions,endingOf} from './dist/curriculum.mjs';
import {budgets as first} from './dist/curriculum-budgets.mjs';
import {budgets as second} from './dist/curriculum-budgets-2.mjs';
import {SETTLED} from './dist/arrivals.mjs';
import {orderFor,trackOrder} from './dist/orders.mjs';
import {policy,actionTime} from './play-policy.mjs';
import {rocketSpoils} from './rocket-cost.mjs';
import {watch,paceOf,huntOf,jobOf,HUNT} from './goal-pace.mjs';
const ENOUGH=.6;
import {kidPlay,wonIn,KID} from './kid.mjs';

const PIP=2,CAP=46,SPARE=1,budgets=[...first,...second],FLOOR=.7,LAST=SETTLED,debuts=Object.fromEntries(introductions);
// What a level should feel like: win rate, most moves left in a typical win (as a
// share of the budget), and the budget to build it around.
export function target(level,kind,quick=false){
 const easy=['debut','practice','rest','opener','gift'].includes(kind);
 // Casual, and for kids too. From 301 on a loss is an exception, and tough means one in five.
 if(level>300){
  const [low,high,left]=quick?[.92,.98,.55]:easy?[.92,.985,.38]:{peak:[.74,.84,.25],hard:[.71,.81,.23],climb:[.79,.88,.28],talk:[.86,.95,.31],boss:[.72,.82,.15]}[kind]||[.85,.94,.31];
  return {low,high,aim:(low+high)/2,left,moves:quick?[8,20]:[18,30],quick};
 }
 // Clips, tickets and the like are one goal and a lot of luck. They are short, and they are the breather.
 if(quick)return {low:.90,high:.96,aim:.93,left:.50,moves:[8,20],quick};
 if(level<=10)return {low:.95,high:1,aim:.97,left:.40,moves:[11,17]};
 // From the eleventh level on there is something to lose: two easy, a few normal, one close, then a breather.
 // A ramp for somebody who just learned to swipe: 19 is the first close one.
 if(level<20){
  const [low,high,left,moves]=level<=12?[.88,.97,.30,[11,15]]:level<19?[.85,.95,.30,[11,18]]:[.75,.86,.24,[15,20]];
  return {low,high,aim:(low+high)/2,left,moves};
 }
 if(level<=40){
  const [low,high,left]={peak:[.80,.90,.20],boss:[.80,.88,.16],build:[.87,.95,.24]}[kind]||(easy?[.90,.98,.26]:[.87,.95,.24]);
  return {low,high,aim:(low+high)/2,left,moves:[15,23]};
 }
 if(easy)return {low:.90,high:.95,aim:.925,left:.30,moves:[15,25]};
 // Fewer new rules means fewer gentle lessons, so the boards between them are a little kinder early on.
 const plan=level<=100?{peak:[.68,.78,.14],boss:[.75,.85,.17],build:[.84,.92,.24]}:
  {peak:[.65,.75,.12],climb:[.70,.80,.16],talk:[.80,.90,.20],hard:level<=300?[.55,.65,.10]:[.58,.68,.11],boss:[.72,.82,.15],build:level<=300?[.80,.89,.21]:[.78,.88,.20]};
 const [low,high,left]=plan[kind]||plan.build;
 return {low,high,aim:(low+high)/2,left,moves:level<=100?[17,26]:[18,30]};
}
const median=a=>a.slice().sort((x,y)=>x-y)[Math.floor((a.length-1)/2)];
// Does some first move already touch the new rule?
export function handy(s,rule){
 if(!rule||['wind','current','clips','ticket','blot','pin'].includes(rule))return true;
 return legalMoves(s).some(({a,b})=>{
  const r=move(s,a,b).state;
  if(rule==='seams')return r.seams.some((e,i)=>e.hp<s.seams[i].hp);
  if(rule==='restore')return r.patches.filter(Boolean).length>s.patches.filter(Boolean).length;
  if(rule==='portals')return r.events.some(e=>e.type==='portal');
  if(rule==='cargo')return s.cargoStarts.some(i=>!r.tiles[i]?.cargo);
  return s.obstacles.some((o,i)=>o?.type===rule&&(r.obstacles[i]?.type!==rule||r.obstacles[i].hp<o.hp));
 });
}
// Play with a high limit once, then read off the result for every smaller budget.
function play(opening,seed){
 const s=copy(opening),bot=policy(seed),spent=[],clock=[],seen=watch(s);let time=0;
 while(s.status==='playing'){
  const follow=s.opening?.power,m=bot.choose(s);time+=bot.wait(s,m);
  const r=move(s,m.a,m.b,{record:false,measure:true,inPlace:true});
  if(!r.valid)throw Error('Invalid move on '+s.level);
  if(follow&&s.tiles[m.b]?.p===follow)s.followUp=m.b;
  time+=actionTime(m,r);spent.push(s.initialMoves-s.moves);clock.push(time);seen.step(s);
 }
 return {won:s.status==='won',spent,clock,seen};
}
export function at(runs,moves){
 const rows=runs.map(({won,spent,clock})=>{
  const end=spent.length-1,k=spent.findIndex(n=>n>=moves);
  return {won:won&&(k<0||k===end),left:moves-spent[end],time:clock[k<0?end:k],turns:k<0?end+1:k+1};
 });
 const wins=rows.filter(r=>r.won).map(r=>r.left),ends=on=>runs.flatMap((r,i)=>rows[i].won===on?[r.seen.end(rows[i].turns)]:[]),won=ends(true),{obstacles,last}=paceOf(won),{wait,near}=huntOf(won,ends(false));
 return {obstacles,last,wait,near,win:wins.length/rows.length,left:wins.length?median(wins)/moves:0,used:wins.length?moves-median(wins):0,close:wins.filter(n=>n<=3).length/(wins.length||1),early:wins.filter(n=>moves-n<6).length/(wins.length||1),time:median(rows.map(r=>r.time))};
}
// The built-in hint must finish, show a boss's second phase and earn any gold seal.
export function hint(opening){
 let s=copy(opening),need=0,struck=false;const order=orderFor(s);
 while(s.status==='playing'){
  const m=suggest(s);if(!m)return Infinity;
  const r=move(s,m.a,m.b,order||s.boss!==null?{}:{record:false});
  if(s.phase===2&&r.frames.some(f=>f.kind==='attack'))struck=true;
  s=r.state;if(order)trackOrder(s,r.frames);
  need=Math.max(need,s.initialMoves-s.moves+(s.status==='playing'?1:0));
 }
 return s.status!=='won'||s.boss!==null&&!struck||order&&s.masteryCount<order.target?Infinity:need;
}
function tune(level,runs,stream,tries,fixed){
 const page=CAMPAIGN[level-1];
 const aim=target(level,page.kind,!!page.fastener),rule=debuts[level]||practice[level],guided=page.kind==='guided';
 const seedOf=k=>Math.imul(2654435761,k+stream)^Math.imul(374761393,level);
 let best=null,size=fixed?.[3]||0,looks=0;const history=[],again=[];
 const last=level>300&&!page.fastener&&jobOf(makeLevel(level))==='both';const clear=level>300&&!page.fastener&&jobOf(makeLevel(level))==='obstacles';const ending=endingOf(level);
 const tough=['peak','hard'].includes(page.kind),hope=level>300?tough?KID.tough:['debut','practice','rest','opener','gift'].includes(page.kind)||aim.quick?.81:page.kind==='climb'?.71:KID.ordinary:0,least=KID.least[tough?'tough':'ordinary'];let work=fixed?fixed[4]||0:last?1:0;
 // The first lessons are fixed deals with a marked swipe. Only their length changes.
 for(let seed=fixed?.[0]??(guided?page.seed:0);looks<tries&&(guided||fixed||seed<900);seed+=guided?0:1){
  const deal={seed,colors:page.colors,...resize(page,size,work)},board=makeLevel(level,0,{deal});
  board.moves=board.initialMoves=CAP;
  if(level>4&&!bookFolds(board).length||!handy(board,rule)){if(guided)break;continue}
  const need=hint(board);
  if(need===Infinity){if(guided)break;continue}
  looks++;
  let games=[],kids=[],from=0;const watchKid=n=>{while(hope&&kids.length<n)kids.push(kidPlay(board,seedOf(from+kids.length+7000),kids.length))},extend=n=>{while(games.length<n)games.push(play(board,seedOf(from+games.length)))};
  const choose=()=>{
   let pick=null;
   for(let moves=Math.max(8,need+SPARE+PIP);moves<=CAP-2;moves++){
    const now={...at(games,moves),kid:kids.length?kids.filter(g=>wonIn(g,moves)).length/kids.length:null};
    const miss=Math.max(0,aim.low+.01-now.win,now.win-aim.high+.01)*100+Math.abs(now.win-aim.aim)*10+Math.max(0,now.left-aim.left)*60
     +(aim.quick?Math.max(0,4-now.used)*2.5+Math.max(0,9-moves)*.8:(level>20?Math.max(0,8.5-now.used)*2.5:0)+Math.max(0,(level<=10?12:13)-moves)*.8)+Math.max(0,now.time-115)*.3+(level>10&&!aim.quick?Math.max(0,(level>300?.2:.37)-now.close)*(level>40?8:24)+Math.max(0,now.early-.04)*40:0)
     +(level>300?Math.max(0,FLOOR-now.win)*300:0)+(level>300&&!aim.quick?Math.max(0,13-now.used)*1.1:0)+(last?Math.max(0,ENOUGH+.03-now.obstacles)*30+Math.max(0,Math.abs(now.last-ending)-.08)*28:0)
     +(last||clear?Math.max(0,now.wait-HUNT+1)*2+(now.wait>HUNT?6:0)+(last?Math.max(0,now.near-.5)*10:0):0);
    const all=miss+(now.kid===null?0:Math.max(0,hope+.01-now.kid)*90+Math.max(0,least+.02-now.kid)*150);
    if(!pick||all<pick.miss)pick={moves,...now,miss:all};
    if(now.win>aim.high+.06)break;
   }
   return pick||{moves:CAP,miss:99,win:0,left:0,used:CAP,close:0,time:0};
  };
  extend(fixed?runs:runs/5);if(fixed)watchKid(200);
  let pick=choose();
  if(pick.miss<(best?Math.min(best.miss+2,9):9)){extend(runs/2);watchKid(Math.min(60,runs/2));pick=choose();if(pick.miss<(best?.miss??9)){extend(runs);watchKid(Math.min(120,runs));pick=choose()}}
  // The free Rocket of a streak must not spoil the deal. That counts as much as a win rate out of range.
  if(level>20&&!fixed&&(!best||pick.miss<best.miss)){
   pick.spoils=rocketSpoils(board,(b,plain)=>at(plain?games:games.map((_,k)=>play(b,seedOf(k))),pick.moves).win);
   pick.miss+=pick.spoils;
  }
  if(!best||pick.miss<best.miss)history.push(best={level,kind:page.kind,deal:[seed,pick.moves-PIP,page.colors,size,...work?[work]:[]],win:pick.win,kid:pick.kid,obstacles:pick.obstacles,last:pick.last,wait:pick.wait,near:pick.near,left:pick.left,close:pick.close,used:pick.used,time:pick.time,miss:pick.miss,spoils:pick.spoils||0,spare:pick.moves-PIP-need,n:games.length,looks}),again.push(()=>{games=[];kids=[];from=50000;extend(300);watchKid(200);return [choose(),need]});
  if(fixed||best.miss<1.2+looks*.06)break;
  // Longer cases first. More to do also makes a result depend less on luck.
  const [short,long]=aim.moves,step=pick.miss===99||pick.moves>long||pick.time>112?-2:pick.moves<short?Math.min(6,Math.max(1,Math.round((short+2-pick.moves)*.8))):pick.left>aim.left&&pick.moves<long-1?1:0;
  // A quick puzzle has nothing to add or take away.
  const next=aim.quick?0:Math.max(-6,Math.min(14,size+step));
  if(guided&&next===size)break;
  if(clear){if(pick.moves<short&&size>6)work=Math.min(3,work+1)}
  else if(last&&pick.miss<99){
   // No room for more obstacles: then it takes pieces to fill a game. The obstacles went too soon: fewer pieces,
   // more obstacles, further out. Or they hang on the last one: more pieces again, and within reach.
   if(pick.moves<short-4&&size>10&&work)work--;
   else if(pick.obstacles<ENOUGH||pick.last<ending-.15)work=Math.min(3,work+1);
   else if(pick.last>ending+.15||pick.wait>HUNT)work=Math.max(0,work-1);
  }
  size=next;
 }
 // The best of many deals is partly the luckiest. Past level 300 the last four favorites meet players who had no
 // say so far, and those choose the deal and its moves.
 if(best&&!fixed&&level>300){
  best=history.map((old,i)=>{if(i<history.length-4)return null;const [pick,need]=again[i]();return {...old,win:pick.win,left:pick.left,close:pick.close,used:pick.used,time:pick.time,obstacles:pick.obstacles,last:pick.last,wait:pick.wait,near:pick.near,kid:pick.kid,miss:pick.miss+old.spoils,n:300,spare:pick.moves-PIP-need,deal:old.deal.with(1,pick.moves-PIP)}}).filter(Boolean).reduce((a,b)=>b.miss<a.miss?b:a);
 }
 if(best)best.looks=looks;
 return best||{level,kind:page.kind,failed:true};
}
if(!isMainThread&&workerData?.curve)parentPort.on('message',args=>parentPort.postMessage(tune(...args)));
else if(isMainThread&&process.argv[1]===fileURLToPath(import.meta.url)){
 const args=process.argv.slice(2),refit=args[0]==='refit',again=refit||args[0]==='retune';if(again)args.shift();
 if(refit&&!args.length)args.push(...Array.from({length:LAST},(_,k)=>k+1));
 const [first=1,last=LAST]=args.map(Number);
 const dir=process.env.TUNE_DIR||join(tmpdir(),'domt-curve');mkdirSync(dir,{recursive:true});
 const file=join(dir,'curve.jsonl'),stream=+process.env.STREAM||(refit?620001:again?310001:20001);
 const load=()=>{
  const map=new Map();
  if(existsSync(file))for(const line of readFileSync(file,'utf8').split('\n'))try{const r=JSON.parse(line);map.set(r.level,r)}catch{}
  return map;
 };
 const done=load(),queue=again?args.map(Number):Array.from({length:last-first+1},(_,k)=>first+k).filter(n=>!done.has(n));
 const total=queue.length,start=performance.now();let n=0;
 if(process.env.WRITE_ONLY)queue.length=0;
 await Promise.all(Array.from({length:Math.min(+process.env.WORKERS||2,queue.length)},()=>new Promise((ok,fail)=>{
  const w=new Worker(new URL(import.meta.url),{workerData:{curve:true}});
  const next=()=>{const level=queue.shift();if(level==null){w.terminate();ok()}else w.postMessage([level,+process.env.RUNS||100,stream,+process.env.TRIES||(again?30:16),refit?budgets[level-1]:null])};
  w.on('error',fail);
  w.on('message',r=>{appendFileSync(file,JSON.stringify(r,(k,v)=>typeof v==='number'?Math.round(v*1000)/1000:v)+'\n');if(++n%50===0)console.log(n,'of',total,Math.round((performance.now()-start)/1000)+'s');next()});
  next();
 })));
 const rows=load();
 // One file for each thousand. Only the one this run was about is written.
 const about=new Set([...again?args.map(Number):[first,last]].map(l=>Math.floor((l-1)/1000)));if(!again)for(let t=Math.floor((first-1)/1000);t<=Math.floor((last-1)/1000);t++)about.add(t);
 for(const t of about){
  const lines=[];
  for(let k=t*1000+1;k<=t*1000+1000;k+=10)lines.push(' '+Array.from({length:10},(_,i)=>JSON.stringify(rows.get(k+i)?.deal||budgets[k+i-1]||null)+',').join('')+' // '+k);
  const name='curriculum-budgets'+(t?'-'+(t+1):'')+'.mjs';
  writeFileSync(process.env.OUT||new URL('./dist/'+name,import.meta.url),'// Written by tune-curve.mjs. One row per level'+(t?' from '+(t*1000+1).toLocaleString('en-US'):'')+': [seed, moves, colors, size, work].\nexport const budgets=[\n'+lines.join('\n')+'\n];\n');
 }
 const odd=[...rows.values()].filter(r=>r.failed||r.miss>4);
 console.log('Far from target:',odd.map(r=>r.level+(r.failed?' none':' '+(r.win*100).toFixed(0)+'%/'+(r.left*100).toFixed(0)+'%')).join(', ')||'none');
}
