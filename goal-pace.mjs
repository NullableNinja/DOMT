// When is each part of the job done? Obstacles that fall to the first cascades leave ten moves of collecting.
//   node goal-pace.mjs 21 2000          plays a stretch and prints the table, for any volume
//   PLAYS=100 WORKERS=4 CSV=file ...    plays per level, threads, and one row per level in a file
//   PREVIEW=./mill-preview.mjs ...      for a volume that is still closed
// balance-test.mjs keeps the same facts for curve-report.mjs, and tune-curve.mjs deals by them.
import {Worker,isMainThread,parentPort,workerData} from 'node:worker_threads';
import {writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {remaining} from './dist/objectives.mjs';

// Obstacles that are gone before EARLY were only an opening act.
export const EARLY=.4;
// A good ending, by the verdict of somebody who played old and new boards blind. What matters is not which goal comes
// last, but that it can be reached. `stuck`: more than three moves in a row without any progress while three pieces
// or fewer are missing. `tail`: more than four moves on the last one or two. Both as a share of all games, lost ones
// too. `dead` is the share of all moves that bring no goal closer, and `gray` the share with only colors left.
export const STUCK=.05,TAIL=.04,DEAD=.3;
const groupOf=g=>g.kind==='color'?1:g.kind==='obstacles'?0:2;
// watch(s) before the first move, then step(s) after each one. end() gives the moves after which the obstacles,
// the colors and everything else were done: null for a part the level does not ask for, 0 for one left undone.
// Then all moves, the move that left one obstacle, and how the game stood at its end: the obstacles left, and
// whether everything else was done. A parcel that came lower is on its way: such a move got somewhere, and nobody
// waits for the last piece during it. end(k) tells the same for a game that stopped after k moves.
export function watch(s){
 const at=[null,null,null],left=[],rest=[],all=[],lower=[],sum=s=>s.goals.reduce((m,g)=>m+remaining(g),0),start=sum(s);let n=0,one=0;
 const height=s=>s.exits?.length?s.tiles.reduce((m,t,i)=>m+(t?.cargo?s.n-Math.floor(i/s.n):0),0):0;let high=height(s);
 for(const g of s.goals)at[groupOf(g)]=0;
 return {step(s){
  n++;for(let k=0;k<3;k++)if(at[k]===0&&s.goals.every(g=>groupOf(g)!==k||remaining(g)===0))at[k]=n;
  all.push(sum(s));left.push(s.goals.reduce((m,g)=>m+(groupOf(g)?0:remaining(g)),0));rest.push(+s.goals.every(g=>!groupOf(g)||remaining(g)===0));
  const now=height(s);lower.push(now<high);high=now;
  if(!one&&left.at(-1)<=1)one=n;
 },ending:(k=n)=>{
  let run=0,stuck=0,dead=0,few=0;
  for(let i=0;i<k;i++){
   const before=i?all[i-1]:start,idle=all[i]>=before&&!lower[i];dead+=idle;run=idle&&before<=3?run+1:0;stuck||=run>3;if(before<=2&&!lower[i])few++;
  }
  return [+stuck,+(few>4),dead/(k||1)];
 },end:(k=n)=>[...at.map(x=>x>k?0:x),k,one>k?0:one,left[k-1]??0,rest[k-1]??0]};
}
const median=a=>a.length?a.toSorted((x,y)=>x-y)[Math.floor((a.length-1)/2)]:null;
// From the ends of the won games: the middle share of the moves, and how often the obstacles came last.
export function paceOf(ends){
 if(!ends.length)return {obstacles:null,colors:null,last:null};
 const share=k=>ends[0][k]===null?null:median(ends.map(e=>e[k]/e[3]));
 return {obstacles:share(0),colors:share(1),last:ends[0][0]===null?null:ends.filter(e=>e[0]>=Math.max(e[1]||0,e[2]||0)).length/ends.length};
}
// The hunt for the last obstacle. From the ends of won and lost games: how many moves pass from one obstacle left to
// none, in the middle and in the worst tenth of the wins. `wait` is the worst tenth of the moves with nothing else
// left to do. `near` is the share of losses that had everything but one or two.
export const HUNT=4;
export function huntOf(won,lost){
 const up=f=>won.filter(e=>e[0]&&e[4]).map(f).sort((a,b)=>a-b),all=up(e=>e[0]-e[4]),idle=up(e=>Math.max(0,e[0]-Math.max(e[4],e[1]||0,e[2]||0)));
 return {hunt:all.length?all[Math.floor((all.length-1)/2)]:null,tail:all.length?all[Math.floor(all.length*.9)]:null,wait:idle.length?idle[Math.floor(idle.length*.9)]:null,near:lost.length?lost.filter(e=>e[5]>0&&e[5]<3&&e[6]).length/lost.length:0,lost:lost.length};
}
// From the ending() of every game, won or lost.
export const endingOf=list=>{const mean=k=>list.length?list.reduce((n,e)=>n+e[k],0)/list.length:0;return {stuck:mean(0),tail:mean(1),dead:mean(2)}};
// What a board asks for, in one word.
export const jobOf=s=>s.boss!==null?'boss':s.goals.every(g=>g.kind==='color')?'colors':s.goals.every(g=>g.kind==='obstacles')?'obstacles':s.goals.some(g=>g.kind==='obstacles')?'both':'other';
// One line for a group of levels: {job,quick,obstacles,colors,last} each.
export function paceRow(name,list){
 const pct=x=>x===null||Number.isNaN(x)?'–':Math.round(100*x)+'%',plain=list.filter(r=>!r.quick),both=plain.filter(r=>r.job==='both'&&r.obstacles!==null),mean=(a,f)=>a.length?a.reduce((n,r)=>n+f(r),0)/a.length:null;
 return '| '+[name,plain.length,plain.filter(r=>r.job==='colors').length,plain.filter(r=>r.job==='obstacles').length,plain.filter(r=>r.job==='both').length,pct(median(both.map(r=>r.obstacles))),pct(median(both.filter(r=>r.colors!==null).map(r=>r.colors))),
  both.filter(r=>r.obstacles<EARLY).length+' ('+pct(mean(both,r=>+(r.obstacles<EARLY)))+')',pct(mean(both,r=>r.last)),pct(mean(both,r=>+(r.last>=.5)))].join(' | ')+' |';
}
export const endingHead='| Levels | Boards | Games stuck near the end | Boards over '+100*STUCK+'% | More than four moves on the last two | Boards over '+100*TAIL+'% | Boards with a good ending | Moves without progress |\n| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |';
export function endingRow(name,list){
 const a=list.filter(r=>!r.quick&&r.stuck!=null),pct=f=>a.length?(100*a.reduce((n,r)=>n+f(r),0)/a.length).toFixed(1)+'%':'–',over=f=>a.filter(f).length+' ('+Math.round(100*a.filter(f).length/(a.length||1))+'%)';
 return '| '+[name,a.length,pct(r=>r.stuck),over(r=>r.stuck>STUCK),pct(r=>r.tail4),over(r=>r.tail4>TAIL),over(r=>r.stuck<=STUCK&&r.tail4<=TAIL),pct(r=>r.dead)].join(' | ')+' |';
}
export const huntHead='| Levels | Boards with obstacles | Last obstacle takes | In the worst tenth | With nothing else left to do, worst tenth | Boards over '+HUNT+' moves there | Losses with one or two obstacles left | Wins with the last move |\n| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |';
export function huntRow(name,list){
 const a=list.filter(r=>!r.quick&&['both','obstacles'].includes(r.job)&&r.hunt!=null),mean=f=>a.length?a.reduce((n,r)=>n+f(r),0)/a.length:0,lost=a.reduce((n,r)=>n+r.lost,0);
 return '| '+[name,a.length,mean(r=>r.hunt).toFixed(1)+' moves',mean(r=>r.tail).toFixed(1)+' moves',mean(r=>r.wait).toFixed(1)+' moves',a.filter(r=>r.wait>HUNT).length+' ('+Math.round(100*mean(r=>+(r.wait>HUNT)))+'%)',Math.round(100*a.reduce((n,r)=>n+r.near*r.lost,0)/(lost||1))+'%',Math.round(100*mean(r=>r.final))+'%'].join(' | ')+' |';
}
export const paceHead='| Levels | Boards | Colors only | Obstacles only | Obstacles and more | Obstacles done at | Colors done at | Done before '+100*EARLY+'% | Wins ending on an obstacle | Boards that mostly do |\n| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |';

const own=process.argv[1]===fileURLToPath(import.meta.url);
if(own||workerData?.pace){
 if(process.env.PREVIEW)await import(process.env.PREVIEW);
 const {makeLevel,move,copy}=await import('./dist/engine.mjs'),{CAMPAIGN}=await import('./dist/level-catalog.mjs');
 if(!isMainThread){
  const {policy}=await import('./play-policy.mjs');
  parentPort.on('message',({level,plays})=>{
   const b=makeLevel(level),ends=[],lost=[],near=[];let final=0;b.moves+=2;b.initialMoves=b.moves;
   for(let k=0;k<plays;k++){
    const s=copy(b),bot=policy(Math.imul(2654435761,k+10001)^Math.imul(374761393,level)),w=watch(s);
    while(s.status==='playing'){const m=bot.choose(s);move(s,m.a,m.b,{record:false,measure:true,inPlace:true});w.step(s)}
    if(s.status==='won'){ends.push(w.end());final+=s.moves===0}else lost.push(w.end());near.push(w.ending());
   }
   parentPort.postMessage({level,win:ends.length/plays,moves:b.moves-2,used:median(ends.map(e=>e[3])),final:ends.length?final/ends.length:0,...paceOf(ends),...huntOf(ends,lost),...(({tail,...e})=>({...e,tail4:tail}))(endingOf(near))});
  });
 }else{
  const [first=21,last=first]=process.argv.slice(2).map(Number),plays=+process.env.PLAYS||100,todo=[],rows=[];
  for(let l=first;l<=last;l++)if(l%10)todo.push(l);
  await Promise.all(Array.from({length:Math.min(+process.env.WORKERS||4,todo.length)},()=>new Promise((ok,fail)=>{
   const w=new Worker(new URL(import.meta.url),{workerData:{pace:true}}),next=()=>{const level=todo.shift();if(level===undefined){w.terminate();ok()}else w.postMessage({level,plays})};
   w.on('error',fail);w.on('message',r=>{const s=makeLevel(r.level);rows.push({...r,job:jobOf(s),quick:!!CAMPAIGN[r.level-1]?.fastener,goals:s.goals.map(g=>g.kind).sort().join(' ')});next()});next();
  })));
  rows.sort((a,b)=>a.level-b.level);
  if(process.env.CSV)writeFileSync(process.env.CSV,'level,job,quick,goals,moves,win,used,obstacles_done,colors_done,obstacles_last,hunt,hunt_worst_tenth,nothing_else_worst_tenth,near_losses,last_move_wins,stuck,tail,dead\n'+rows.map(r=>[r.level,r.job,+r.quick,r.goals,r.moves,...[r.win,r.used,r.obstacles,r.colors,r.last,r.hunt,r.tail,r.wait,r.near,r.final,r.stuck,r.tail4,r.dead].map(x=>x===null?'':Math.round(x*1000)/1000)].join()).join('\n')+'\n');
  console.log(paceHead);
  for(let h=Math.floor((first-1)/100)*100;h<last;h+=100)console.log(paceRow(Math.max(first,h+1)+'–'+Math.min(last,h+100),rows.filter(r=>r.level>h&&r.level<=h+100)));
  console.log(paceRow('All',rows)+'\n\n'+huntHead);
  for(let h=Math.floor((first-1)/100)*100;h<last;h+=100)console.log(huntRow(Math.max(first,h+1)+'–'+Math.min(last,h+100),rows.filter(r=>r.level>h&&r.level<=h+100)));
  console.log(huntRow('All',rows)+'\n\n'+endingHead);
  for(let h=Math.floor((first-1)/100)*100;h<last;h+=100)console.log(endingRow(Math.max(first,h+1)+'–'+Math.min(last,h+100),rows.filter(r=>r.level>h&&r.level<=h+100)));
  console.log(endingRow('All',rows));
  // Ten levels at a time: how many ask for colors only, and the longest run of them.
  const plain=rows.filter(r=>!r.quick),tens=Map.groupBy(plain,r=>Math.floor((r.level-1)/10)),many=[...tens].map(([t,x])=>[t*10+1,x.filter(r=>r.job==='colors').length]).filter(x=>x[1]>1);
  let run=0,longest=0,at=0,pairs=0;for(let l=first;l<=last;l++){const r=rows.find(r=>r.level===l);if(r?.job==='colors'&&!r.quick){run++;if(run>1)pairs++;if(run>longest){longest=run;at=l}}else if(l%10)run=0}
  console.log('\nTens with more than one board of colors only: '+many.length+' of '+tens.size+' (worst '+(many.sort((a,b)=>b[1]-a[1]).slice(0,5).map(x=>x[0]+': '+x[1]).join(', ')||'none')+'). Longest run of them: '+longest+(longest?', up to '+at:'')+'. Right after another one: '+pairs+'.');
 }
}
