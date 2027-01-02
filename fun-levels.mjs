// node fun-levels.mjs <step> [first] [last]
// Varied goals and repairs for the long file, one thousand at a time.
//   measure  plays the boards as shipped and records how they feel (RUNS, 40)
//   plan     decides which levels get a different kind of goal, and which only need repairs
//   tune     finds a deal and a goal size for every planned level
//   check    plays those with a second group of players and deals failures again
//   write    packs finished thousands into dist/fun-file.mjs
//   judge    plays the shipped boards with a third group that nothing was tuned on (RUNS, 100)
//   report   compares the judged boards with the measured ones
// Progress is kept in TUNE_DIR, one line per level, so a stopped run carries on.
// WORKERS sets the thread count. MINUTES stops a long step early so others get a turn.
import {Worker,isMainThread,parentPort,workerData} from 'node:worker_threads';
import {appendFileSync,existsSync,mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {makeLevel,bookFolds} from './dist/engine.mjs';
import {longPage,RECIPE_BY_ID,SHAPE_BY_ID} from './dist/level-catalog.mjs';
import {pack} from './dist/fun-file.mjs';
import {target,missOf} from './tune-levels.mjs';
import {play,summarize,hintNeed,seedOf,median} from './fun-play.mjs';

const PIP=2,CAP=60,SPARE=1,LOW=8,MAIL=['address','postage','express','letters'];
const STREAM={tune:300001,check:400001,judge:500001};
const split=['shelves','quadrants','staff-lift','crown'];

/* ---- What a level asks for ---- */
// One word per kind of job, the way a player would describe it.
export function jobOf(s){
 if(s.boss!==null)return 'boss';
 if(s.concept)return s.concept.id;
 const has=k=>s.goals.some(g=>g.kind===k),colors=s.goals.filter(g=>g.kind==='color').length;
 return has('cargo')?'deliver':has('restore')?'repair':has('unfold')?'gate':has('seams')?'stitch':
  !has('obstacles')?'collect '+colors:colors?'clear and collect'+(colors>1?' '+colors:''):'clear';
}
export const mixOf=s=>s.boss!==null?'boss':s.concept?s.concept.id:s.goals.map(g=>g.kind).join('+');
// Different things to read on the opening board: obstacle types, terrain and goals.
export const clutter=s=>new Set(s.obstacles.filter(Boolean).map(o=>o.type)).size+s.goals.length+
 [s.seams.length,s.current.length,s.portals.length,s.patches,s.gravity.rotates].filter(Boolean).length;

/* ---- Targets ---- */
export const partOf=(level,page)=>page.part;
export function aimFor(level,page){
 const aim=target(level,page.part);
 if(page.fastener&&!MAIL.includes(page.fastener))return {...aim,left:Math.max(.4,aim.left),close:0};
 // Nothing should feel longer than about a minute and three quarters.
 return {...aim,high:Math.min(aim.high,page.part==='boss'?108:103)};
}
// Extra misses on top of win rate, moves left, close wins and length.
export const LIMIT={stuck:.25,forced:.16,big:.5};
const feel=r=>40*Math.max(0,r.stuck-LIMIT.stuck)+60*Math.max(0,r.forced-LIMIT.forced)+20*Math.max(0,LIMIT.big-r.big);
const missAll=(r,moves,aim,level)=>missOf(r,moves,aim,level)+(aim.close||aim.left<.4?feel(r):0);
// The faults a level can have, in words. A level with none of them is left alone.
export function faults(r,level,page){
 const aim=aimFor(level,page),quiet=['opener','rest'].includes(page.part),knot=page.fastener&&!MAIL.includes(page.fastener),out=[];
 if(r.win<aim.min-.08||r.win>aim.max+.08)out.push('win');
 if(!knot&&r.left/r.budget>aim.left+.05)out.push('loose');
 if(!quiet&&r.close<.3)out.push('flat');
 if(r.time>110)out.push('slog');
 if(!knot&&r.stuck>LIMIT.stuck+.1)out.push('stuck');
 if(!knot&&r.forced>LIMIT.forced+.06)out.push('forced');
 if(!quiet&&r.big<LIMIT.big-.15)out.push('dull');
 return out;
}

/* ---- Workers ---- */
const board=(level,deal,moves)=>{const s=makeLevel(level,0,deal?{deal}:{});if(moves)s.moves=s.initialMoves=moves;return s};
const markOf=s=>{let n=0;for(const c of JSON.stringify(s))n=Math.imul(n,31)+c.charCodeAt(0)|0;return n};
function sample(level,deal,runs,stream){
 const s=board(level,deal),moves=s.moves+PIP,mark=markOf(s);
 const info={job:jobOf(s),mix:mixOf(s),clutter:clutter(s),recipe:s.recipe,types:[...new Set(s.obstacles.filter(Boolean).map(o=>o.type))]};
 s.moves=s.initialMoves=moves;
 const games=Array.from({length:runs},(_,k)=>play(s,seedOf(level,k,stream)));
 return {level,mark,runs,budget:moves,...summarize(games,moves),...info};
}
// Size of the job: pieces to collect, mail to send, obstacles to clear, spaces to repair or a boss's health.
function knobOf(page){
 if(page.bossHP)return {key:'bossHP',low:150,high:640,step:10};
 if(page.fastener)return MAIL.includes(page.fastener)?{key:'size',low:2,high:20,step:1}:null;
 if(page.collect)return {key:'collection',low:8,high:page.collect>1?40:62,step:1};
 if(page.cover)return {key:'cover',low:.4,high:.95,step:.05};
 return page.amount?{key:'amount',low:3,high:13,step:1}:null;
}
const fit=(k,v)=>Math.round(Math.max(k.low,Math.min(k.high,Math.round(v/k.step)*k.step))*100)/100;
// Turns a level of each part should take.
const TURNS={opener:14,rest:11,build:17.5,peak:20,hard:21,boss:22};
function tune(level,job,runs,stream,later=0){
 let best=null;
 for(const option of [job,...job.second||[]]){
  const r=tuneOne(level,option,runs,stream,later);
  if(!best||best.failed||!r.failed&&r.miss<best.miss-1)best=r;
  if(!best.failed&&best.miss<5)break;
 }
 return best;
}
function tuneOne(level,job,runs,stream,later){
 const base=job.page,aim0=aimFor(level,base),aim={...aim0,min:aim0.min+.02,max:aim0.max-.015};
 const knob=knobOf(base);let size=knob?fit(knob,base[knob.key]||20):0,best=null,colors=base.colors,seed=later;
 const limit=later?8:10,tried=[];
 for(let n=0;n<limit;n++){
  const deal={...base,seed,colors,...knob?{[knob.key]:size}:{}},open=board(level,deal,CAP);
  // A short list of things no tuning can fix. Deal again.
  if(open.goals.length>3||!bookFolds(open).length){seed++;continue}
  const games=[],extend=count=>{while(games.length<count)games.push(play(open,seedOf(level,games.length,stream)))};
  const choose=()=>{
   let pick=null;
   for(let moves=LOW;moves<=46;moves++){
    const now=summarize(games,moves),miss=missAll(now,moves,aim,level),score=miss+30*Math.abs(now.win-aim.win);
    if(!pick||score<pick.score)pick={...now,moves,miss,score};
    if(now.win>aim.max+.1)break;
   }
   return pick;
  };
  extend(20);let pick=choose();
  const cap=knob?pick.turns/TURNS[base.part]:1,was=size;
  // Far too short or too long: change the size of the job before spending more on it.
  if(knob&&n<limit-2&&(pick.turns>TURNS[base.part]*1.3||pick.turns<TURNS[base.part]*.72||pick.time>aim.high)){
   size=fit(knob,size*Math.max(.55,Math.min(1.7,Math.pow(1/Math.max(cap,pick.time/aim.high*.98),.9))));
   if(size!==was&&!tried.includes(size)){tried.push(was);continue}
  }
  if(!best||pick.miss<best.miss+8){
   extend(50);pick=choose();
   if(!best||pick.miss<Math.max(6,best.miss+2)){
    extend(runs);pick=choose();
    if(!best||pick.miss<best.miss){
     const need=hintNeed(board(level,deal,CAP));
     if(pick.moves-PIP-need>=SPARE){
      deal.moves=pick.moves-PIP;
      best={level,mode:job.mode,deal,mark:markOf(board(level,deal)),tried:n+1,...pick,moves:deal.moves};
      if(pick.miss<1.5)break;
     }
    }
   }
  }
  if(best&&n>=5&&best.miss<4)break;
  seed++;
  if(knob){
   const loose=pick.left/pick.moves>aim.left||pick.close<aim.close;
   if(loose&&pick.time<aim.high*.9)size=fit(knob,Math.max(size*1.13,size+knob.step));
   else if(pick.time>aim.high||pick.win<aim.min)size=fit(knob,Math.min(size*.9,size-knob.step));
  }
  // Another number of colors changes how a stubborn board plays.
  if(n%4===3&&!base.fastener)colors=colors===5?6:5;
 }
 return best||{level,mode:job.mode,failed:true};
}
if(!isMainThread&&workerData?.fun)parentPort.on('message',({step,level,deal,job,runs,stream,later})=>
 parentPort.postMessage(step==='tune'?tune(level,job,runs,stream,later):sample(level,deal,runs,stream)));

/* ---- Planning ---- */
// Goals the engine already has, in the order a converted level receives them.
// Clearing out a board with nothing else to do ends in a hunt for the last crate, so it stays rare.
const QUEUE=['mail','two','double','three','mail','bulk','double','two','clear','mail','three','double'];
// What to try when the first choice has no good deal on this sheet.
const SECOND={clear:['double','two'],mail:['two'],double:['two'],three:['two'],bulk:['two'],two:['bulk']};
const EXTRA=['wind','current','portals','seams',''];
const plainOf=page=>{const {tuned,...rest}=page;return rest};
const middle=s=>s.n===9&&[30,31,32,39,40,41,48,49,50].every(i=>s.mask[i]);
// The same sheet with another kind of goal.
const order={mail:0,air:0};
function convert(page,mode){
 const spec=RECIPE_BY_ID[page.recipe];
   const next={...page,seed:0,collectFoil:false},part=page.part,tough=part==='peak'||part==='hard';
   delete next.moves;
   if(mode==='mail'){
    const rule=MAIL[order.mail++%4];
    const tier=part==='opener'?1:tough?4:2+order.mail%2;
    Object.assign(next,{fastener:rule,tier,size:{address:7,postage:13,express:9,letters:5}[rule]+(tough?2:0),amount:0,colors:5,extra:rule==='letters'&&['wind','portals','current'].includes(page.extra)?'':page.extra});
    if(rule==='letters'&&['wind','portals','current'].includes(spec.feature))next.recipe='order-bulk';
   }else if(mode==='clear')Object.assign(next,{collect:0,amount:Math.min(12,page.amount+2)});
   else if(mode==='double')Object.assign(next,{collect:2,collection:17,amount:Math.max(3,Math.min(page.amount-2,6))});
   else{
    // No obstacles here, so the scenario is the order itself and the terrain does the talking.
    const n={bulk:1,two:2,three:3}[mode],plainSheet=spec.feature==='obstacles'||spec.feature==='press'||spec.feature==='spread'||spec.types.length>0;
    let extra=['wind','current','portals','restore','seams'].includes(spec.feature)?spec.feature:page.extra;
    if(extra==='restore'||extra==='seams'&&n>2)extra='';
    if(!extra)extra=EXTRA.filter(f=>n<3||f!=='seams')[order.air++%(n<3?5:4)]||'';
    Object.assign(next,{recipe:plainSheet?['','order-bulk','order-two','order-three'][n]:page.recipe,collect:n,collection:{1:44,2:27,3:19}[n],amount:0,extra:plainSheet?extra:page.extra,colors:n===3?6:5});
   }
   return next;
}
// Terrain and colors without the obstacles on top, for boards that asked for three things at once.
function focus(page,job,mix){
 const spec=RECIPE_BY_ID[page.recipe],both=spec.feature==='cargo-seams'||spec.feature==='cargo'&&page.extra==='seams';
 const next={...page,seed:0,amount:0,collectFoil:false,collect:job==='repair'||mix.split('+').filter(k=>['cargo','seams','restore','unfold'].includes(k)).length>1?1:2};delete next.moves;
 if(spec.types.length)next.recipe={deliver:both?'rescue':'delivery',repair:'restore',stitch:'seams',gate:'fold'}[job];
 if(next.recipe!==page.recipe){
  // The scenario brings its own terrain. Keep the one that made this job what it was.
  if(job==='repair'&&page.extra==='restore')next.extra=['wind','current'].includes(spec.feature)?spec.feature:'';
  if(job==='stitch'&&page.extra==='seams')next.extra=['wind','current','portals'].includes(spec.feature)?spec.feature:'';
  if(both)next.extra='';
 }
 next.collection=next.collect===1?26:17;
 return next;
}
export function planRange(first,last,measured){
 const jobs=new Map();let turn=0,before='';
 for(let start=first;start<=last;start+=10){
  const rows=Array.from({length:10},(_,k)=>{
   const level=start+k,page=plainOf(longPage(level)),r=measured.get(level);
   return {level,page,r,job:r.job,bad:faults(r,level,page)};
  });
  // Keep two "clear and collect" levels, the best behaved ones that are not neighbors.
  const plain=rows.filter(x=>x.job==='clear and collect'&&x.page.part!=='rest');
  const rank=plain.slice().sort((a,b)=>a.bad.length-b.bad.length||a.r.time-b.r.time),keep=[];
  for(const x of rank)if(keep.length<2&&!keep.some(y=>Math.abs(y.level-x.level)<3))keep.push(x);
  const change=plain.filter(x=>!keep.includes(x));
  const neighbor=(x,d)=>{const y=rows[(x.level-1)%10+d];return y?y.next||y.job:d<0?before:''};
  for(const x of change){
   const {page,level}=x,spec=RECIPE_BY_ID[page.recipe],shape=SHAPE_BY_ID[page.shape];
   const fits={
    mail:middle(shape)&&page.extra!=='restore',
    clear:spec.feature==='obstacles'&&page.amount>0&&page.extra!=='restore'&&page.extra!=='seams',
    double:spec.types.length>0&&page.extra!=='restore'&&page.extra!=='seams',
    two:!split.includes(page.shape),three:!split.includes(page.shape),bulk:true
   };
   const wide={mail:'mail',clear:'clear',double:'clear and collect 2',two:'collect 2',three:'collect 3',bulk:'collect 1'};
   const busy=k=>k!=='mail'&&[neighbor(x,-1),neighbor(x,1)].includes(wide[k])||k==='mail'&&[neighbor(x,-1),neighbor(x,1)].some(j=>MAIL.includes(j));
   // The next goal in the queue that suits this sheet. Skipped ones keep their place.
   let at=0;const line=Array.from({length:QUEUE.length},(_,k)=>QUEUE[(turn+k)%QUEUE.length]);
   at=line.findIndex(k=>fits[k]&&!busy(k));
   const mode=at<0?'bulk':line[at];
   if(at<=0)turn++;else{const a=(turn+at)%QUEUE.length;[QUEUE[turn%QUEUE.length],QUEUE[a]]=[QUEUE[a],QUEUE[turn%QUEUE.length]];turn++}
   const next=convert(page,mode);
   if(next.extra&&[rows[(level-1)%10-1],rows[(level-1)%10+1]].some(y=>y&&(y.plan?.page||y.page).extra===next.extra))next.extra='';
   const calm=order.air;
   x.plan={level,mode,from:x.job,page:next,plain:page,bad:x.bad,second:SECOND[mode].filter(k=>fits[k]).map(k=>({mode:k,page:convert(page,k)}))};order.air=calm;x.next=mode==='mail'?next.fastener:wide[mode];
  }
  // The rest keep their goals. Ones with a fault are dealt again at a better size.
  for(const x of rows)if(!x.plan&&x.bad.length){
   const page={...x.page,collectFoil:false};delete page.moves;
   if(x.page.part!=='boss'&&!page.fastener)page.collect=x.r.mix.split('+').filter(k=>k==='color').length;
   if(x.job==='repair')page.cover=.5;
   // Three goals at once is a lot to read. Repairs, stitches and deliveries can do without obstacles.
   const plan={level:x.level,mode:'fix',from:x.job,page,plain:x.page,bad:x.bad};
   if(['repair','stitch','deliver','gate'].includes(x.job)&&x.r.mix.includes('obstacles')&&x.page.part!=='rest')
    Object.assign(plan,{mode:'focus',page:focus(x.page,x.job,x.r.mix)},page.collect?{second:[{mode:'fix',page}]}:{});
   x.plan=plan;
  }
  for(const x of rows)if(x.plan)jobs.set(x.level,x.plan);
  before=rows[9].job;
 }
 return jobs;
}

/* ---- Command line ---- */
if(isMainThread&&process.argv[1]===fileURLToPath(import.meta.url)){
 const [step,a=9001,b=10000]=process.argv.slice(2),first=+a,last=+b,stop=performance.now()+(+process.env.MINUTES||1e6)*6e4;
 const dir=process.env.TUNE_DIR||join(tmpdir(),'domt-fun');mkdirSync(dir,{recursive:true});
 const file=name=>join(dir,name+'.jsonl'),range=Array.from({length:last-first+1},(_,k)=>first+k);
 const lines=name=>existsSync(file(name))?readFileSync(file(name),'utf8').split('\n').flatMap(l=>{try{return l?[JSON.parse(l)]:[]}catch{return []}}):[];
 const load=name=>new Map(lines(name).map(r=>[r.level,r]));
 const save=(name,r)=>appendFileSync(file(name),JSON.stringify(r,(k,v)=>typeof v==='number'&&!Number.isInteger(v)?Math.round(v*1000)/1000:v)+'\n');
 async function batch(name,tasks){
  if(existsSync(file(name))&&!/\n$|^$/.test(readFileSync(file(name),'utf8')))appendFileSync(file(name),'\n');
  const queue=tasks.slice(),from=performance.now();let done=0;
  await Promise.all(Array.from({length:Math.min(+process.env.WORKERS||1,queue.length)},()=>new Promise((ok,fail)=>{
   const w=new Worker(new URL(import.meta.url),{workerData:{fun:true}});let now;
   const next=()=>{now=performance.now()<stop?queue.shift():null;if(now)w.postMessage(now);else{w.terminate();ok()}};
   w.on('error',fail);w.on('message',r=>{save(name,now.round?{...r,round:now.round}:r);done++;next()});next();
  })));
  console.log(name,done,'of',tasks.length,'in',Math.round((performance.now()-from)/1000)+'s');
  return done===tasks.length;
 }
 // EARLIER can name the checks the old deals were approved with, for steadier win rates.
 function measured(){
  const rows=load('measure'),old=process.env.EARLIER?JSON.parse(readFileSync(process.env.EARLIER,'utf8')).filter(Boolean):[];
  for(const c of old){
   const r=rows.get(c.level);if(!r||r.mark!==c.mark)continue;
   const n=r.runs+c.runs,mix=k=>(r[k]*r.runs+c[k]*c.runs)/n;
   rows.set(c.level,{...r,runs:n,win:(r.win*r.runs+c.wins)/n,close:mix('close'),time:mix('time'),left:mix('left')});
  }
  return rows;
 }
 const plans=()=>load('plan'),chosen=()=>{
  // The best checked deal for each level, or the latest one nobody has checked.
  const checks=new Map();for(const r of lines('check'))checks.set(r.level+'/'+r.mark,r);
  const best=new Map(),plan=plans();
  for(const t of lines('tune'))if(t.deal){
   const c=checks.get(t.level+'/'+t.mark),p=plan.get(t.level);if(!p)continue;
   const miss=!c?-1:(c.win<.5?1e4:0)+missAll(c,c.budget,aimFor(t.level,t.deal),t.level);
   const old=best.get(t.level);if(!old||miss<old.score)best.set(t.level,{...t,check:c,score:miss});
  }
  return best;
 };
 const steps={
  measure:()=>{const done=load('measure'),every=+process.env.EVERY||1;return batch('measure',range.filter((n,k)=>k%every===0&&!done.has(n)).map(level=>({step:'sample',level,runs:+process.env.RUNS||40,stream:STREAM.judge+5000})))},
  plan:()=>{
   const done=plans(),jobs=planRange(first,last,measured()),count={};
   for(const j of jobs.values()){if(!done.has(j.level))save('plan',j);count[j.mode]=(count[j.mode]||0)+1}
   console.log(jobs.size,'levels to work on:',count);
  },
  tune:()=>{const done=load('tune'),plan=plans();return batch('tune',range.filter(n=>plan.has(n)&&!done.has(n)).map(level=>({step:'tune',level,job:plan.get(level),runs:100,stream:STREAM.tune})))},
  check:async()=>{
   for(let round=0;;round++){
    const best=chosen(),plan=plans();
    if(!await batch('check',range.filter(n=>best.has(n)&&!best.get(n).check).map(level=>({step:'sample',level,deal:best.get(level).deal,runs:100,stream:STREAM.check}))))return;
    const now=chosen(),count=new Map();for(const t of lines('tune'))count.set(t.level,Math.max(count.get(t.level)||0,t.round||0));
    const poor=range.filter(n=>plan.has(n)&&(!now.has(n)||faults(now.get(n).check,n,now.get(n).deal).length));
    const again=poor.filter(n=>(count.get(n)||0)<Math.min(3,round+1));
    console.log('Round',round+1+':',poor.length,'with a fault,',again.length,'to deal again');
    if(!again.length)return;
    if(!await batch('tune',again.map(level=>{const r=(count.get(level)||0)+1;return {step:'tune',level,job:plan.get(level),runs:140,stream:STREAM.tune+2000*r,later:12*r,round:r}})))return;
   }
  },
  write:()=>{
   const best=chosen(),plan=plans(),measured=load('measure'),whole=[];
   for(let t=first;t<last;t+=1000){
    const missing=range.filter(n=>n>=t&&n<t+1000&&(!measured.has(n)||plan.has(n)&&!best.has(n)&&!process.env.PARTIAL));
    if(missing.length){console.log(t,'is not finished:',missing.length,'levels, such as',missing.slice(0,12).join());continue}
    whole.push(t);
   }
   const source=new URL('./dist/fun-budgets.mjs',import.meta.url),old=existsSync(source)?readFileSync(source,'utf8'):'',blocks=new Map([...old.matchAll(/ (\d+):\[\n([\s\S]*?)\n \]/g)].map(m=>[+m[1],m[2]]));
   for(const t of whole){
    const rows=[];
    for(let h=t;h<t+1000;h+=100){
     const cells=[];for(let n=h;n<h+100;n++)if(best.has(n))cells.push(pack(n,best.get(n).deal,plan.get(n).plain));
     rows.push("  '"+cells.join(' ')+"'");
    }
    blocks.set(t,rows.join(',\n'));
   }
   writeFileSync(source,`// Generated by fun-levels.mjs. Only finished thousands are listed, a hundred levels to a line.
// A word is the level within its hundred, then what differs from the plan in long-file.mjs.
// See fields in fun-file.mjs for the letters.
export const funFiles={
${[...blocks].sort((a,b)=>a[0]-b[0]).map(([t,body])=>' '+t+':[\n'+body+'\n ]').join(',\n')}
};
`);
   console.log('Wrote',[...blocks.keys()].join());
  },
  judge:()=>{const done=load('judge');return batch('judge',range.filter(n=>{const r=done.get(n);return !r||r.mark!==markOf(board(n))}).map(level=>({step:'sample',level,runs:+process.env.RUNS||100,stream:STREAM.judge})))},
  report:()=>report(measured(),load(process.env.AFTER||'judge'),range)
 };
 if(!steps[step])throw Error('Unknown step '+step);
 await steps[step]();
}

/* ---- Report ---- */
export function variety(rows,key,size){
 const counts=[];for(let i=0;i+size<=rows.length;i++)counts.push(new Set(rows.slice(i,i+size).map(key)).size);
 return {least:Math.min(...counts),mean:counts.reduce((a,b)=>a+b,0)/counts.length};
}
function report(before,after,range){
 const avg=(l,f)=>l.reduce((n,r)=>n+f(r),0)/l.length,pct=x=>(100*x).toFixed(1)+'%';
 const view=map=>{
  const l=range.map(n=>map.get(n)).filter(Boolean);if(l.length<10)return null;
  const page=r=>longPage(r.level),bad=l.map(r=>faults(r,r.level,page(r))),count=k=>bad.filter(b=>b.includes(k)).length;
  const common=[];for(let i=0;i+10<=l.length;i+=10){const q={};for(const r of l.slice(i,i+10))q[r.job]=(q[r.job]||0)+1;common.push(Math.max(...Object.values(q)))}
  const losses=l.reduce((n,r)=>n+r.near,0);
  return {levels:l.length,'win rate':pct(avg(l,r=>r.win)),'clear and collect':pct(avg(l,r=>+(r.job==='clear and collect'))),
   'jobs in any 10 (least, mean)':(v=>v.least+', '+v.mean.toFixed(1))(variety(l,r=>r.job,10)),'jobs in any 50 (least, mean)':(v=>v.least+', '+v.mean.toFixed(1))(variety(l,r=>r.job,50)),
   'commonest job per 10':avg(common,x=>x).toFixed(1),'same job twice running':l.filter((r,i)=>i&&l[i-1].job===r.job).length,
   'outside win range':count('win'),'too many moves left':count('loose'),'few close wins':count('flat'),'over 110 s':count('slog'),'long droughts':count('stuck'),'one-move turns':count('forced'),'no big moments':count('dull'),'levels with a fault':bad.filter(b=>b.length).length,
   'moves left, share':pct(median(l.map(r=>r.left/r.budget))),'close wins':pct(avg(l,r=>r.close)),'near misses':pct(l.reduce((n,r)=>n+r.nearly,0)/losses),comebacks:pct(avg(l,r=>r.back)),
   'turns without progress':pct(avg(l,r=>r.idle)),'turns with one good move':pct(avg(l,r=>r.forced)),'turns with a power':pct(avg(l,r=>r.powers)),'big moments a level':avg(l,r=>r.bigs).toFixed(2),
   'median seconds':median(l.map(r=>r.time)).toFixed(0),'things to read':avg(l,r=>r.clutter).toFixed(1)};
 };
 const x=view(before),y=view(after);
 for(const k of Object.keys(x))console.log('| '+k+' | '+x[k]+' | '+(y?y[k]:'-')+' |');
 const part={};for(const n of range){const p=longPage(n).part;for(const [i,m] of [before,after].entries())if(m.has(n))((part[p]??=[[],[]])[i]).push(m.get(n))}
 const cells=l=>l.length?[pct(avg(l,r=>r.win)),pct(median(l.map(r=>r.left/r.budget))),pct(avg(l,r=>r.close)),median(l.map(r=>r.time)).toFixed(0)].join(' | '):' - | - | - | -';
 console.log('\n| Part | Levels | Wins | Left | Close | Seconds | Wins | Left | Close | Seconds |');
 for(const [p,[u,v]] of Object.entries(part))console.log('| '+[p,Math.max(u.length,v.length),cells(u),cells(v)].join(' | ')+' |');
 const mix={};for(const [i,m] of [before,after].entries())for(const n of range)if(m.has(n)){const j=m.get(n).job;(mix[j]??=[0,0])[i]++}
 console.log('\n'+Object.entries(mix).sort((a,b)=>b[1][1]-a[1][1]||b[1][0]-a[1][0]).map(([j,c])=>j+' '+c.join(' → ')).join(', '));
}
