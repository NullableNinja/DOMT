// When is each part of the job done? Obstacles that fall to the first cascades leave ten moves of collecting.
//   node goal-pace.mjs 21 2000          plays a stretch and prints the table, for any volume
//   PLAYS=100 WORKERS=4 CSV=file ...    plays per level, threads, and one row per level in a file
//   PREVIEW=./mill-preview.mjs ...      for a volume that is still closed
// balance-test.mjs keeps the same facts for curve-report.mjs, and tune-curve.mjs deals by them.
import {Worker,isMainThread,parentPort,workerData} from 'node:worker_threads';
import {writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {remaining} from './dist/objectives.mjs';

// A good board keeps its obstacles until ENOUGH of a won game is over. Before EARLY they were only an opening act.
export const ENOUGH=.6,EARLY=.4;
const groupOf=g=>g.kind==='color'?1:g.kind==='obstacles'?0:2;
// watch(s) before the first move, then step(s) after each one. end() gives the moves after which the obstacles,
// the colors and everything else were done: null for a part the level does not ask for, 0 for one left undone.
export function watch(s){
 const at=[null,null,null];let n=0;
 for(const g of s.goals)at[groupOf(g)]=0;
 return {step(s){n++;for(let k=0;k<3;k++)if(at[k]===0&&s.goals.every(g=>groupOf(g)!==k||remaining(g)===0))at[k]=n},end:()=>[...at,n]};
}
const median=a=>a.length?a.toSorted((x,y)=>x-y)[Math.floor((a.length-1)/2)]:null;
// From the ends of the won games: the middle share of the moves, and how often the obstacles came last.
export function paceOf(ends){
 if(!ends.length)return {obstacles:null,colors:null,last:null};
 const share=k=>ends[0][k]===null?null:median(ends.map(e=>e[k]/e[3]));
 return {obstacles:share(0),colors:share(1),last:ends[0][0]===null?null:ends.filter(e=>e[0]>=Math.max(e[1]||0,e[2]||0)).length/ends.length};
}
// What a board asks for, in one word.
export const jobOf=s=>s.boss!==null?'boss':s.goals.every(g=>g.kind==='color')?'colors':s.goals.every(g=>g.kind==='obstacles')?'obstacles':s.goals.some(g=>g.kind==='obstacles')?'both':'other';
// One line for a group of levels: {job,quick,obstacles,colors,last} each.
export function paceRow(name,list){
 const pct=x=>x===null||Number.isNaN(x)?'–':Math.round(100*x)+'%',plain=list.filter(r=>!r.quick),both=plain.filter(r=>r.job==='both'),mean=(a,f)=>a.length?a.reduce((n,r)=>n+f(r),0)/a.length:null;
 return '| '+[name,plain.length,plain.filter(r=>r.job==='colors').length,plain.filter(r=>r.job==='obstacles').length,both.length,pct(median(both.map(r=>r.obstacles))),pct(median(both.filter(r=>r.colors!==null).map(r=>r.colors))),
  both.filter(r=>r.obstacles<EARLY).length+' ('+pct(mean(both,r=>+(r.obstacles<EARLY)))+')',pct(mean(both,r=>r.last)),pct(mean(both,r=>+(r.last>=.5)))].join(' | ')+' |';
}
export const paceHead='| Levels | Boards | Colors only | Obstacles only | Obstacles and more | Obstacles done at | Colors done at | Done before '+100*EARLY+'% | Wins ending on an obstacle | Boards that mostly do |\n| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |';

const own=process.argv[1]===fileURLToPath(import.meta.url);
if(own||workerData?.pace){
 if(process.env.PREVIEW)await import(process.env.PREVIEW);
 const {makeLevel,move,copy}=await import('./dist/engine.mjs'),{CAMPAIGN}=await import('./dist/level-catalog.mjs');
 if(!isMainThread){
  const {policy}=await import('./play-policy.mjs');
  parentPort.on('message',({level,plays})=>{
   const b=makeLevel(level),ends=[];b.moves+=2;b.initialMoves=b.moves;
   for(let k=0;k<plays;k++){
    const s=copy(b),bot=policy(Math.imul(2654435761,k+10001)^Math.imul(374761393,level)),w=watch(s);
    while(s.status==='playing'){const m=bot.choose(s);move(s,m.a,m.b,{record:false,measure:true,inPlace:true});w.step(s)}
    if(s.status==='won')ends.push(w.end());
   }
   parentPort.postMessage({level,win:ends.length/plays,moves:b.moves-2,used:median(ends.map(e=>e[3])),...paceOf(ends)});
  });
 }else{
  const [first=21,last=first]=process.argv.slice(2).map(Number),plays=+process.env.PLAYS||100,todo=[],rows=[];
  for(let l=first;l<=last;l++)if(l%10)todo.push(l);
  await Promise.all(Array.from({length:Math.min(+process.env.WORKERS||4,todo.length)},()=>new Promise((ok,fail)=>{
   const w=new Worker(new URL(import.meta.url),{workerData:{pace:true}}),next=()=>{const level=todo.shift();if(level===undefined){w.terminate();ok()}else w.postMessage({level,plays})};
   w.on('error',fail);w.on('message',r=>{const s=makeLevel(r.level);rows.push({...r,job:jobOf(s),quick:!!CAMPAIGN[r.level-1]?.fastener,goals:s.goals.map(g=>g.kind).sort().join(' ')});next()});next();
  })));
  rows.sort((a,b)=>a.level-b.level);
  if(process.env.CSV)writeFileSync(process.env.CSV,'level,job,quick,goals,moves,win,used,obstacles_done,colors_done,obstacles_last\n'+rows.map(r=>[r.level,r.job,+r.quick,r.goals,r.moves,...[r.win,r.used,r.obstacles,r.colors,r.last].map(x=>x===null?'':Math.round(x*1000)/1000)].join()).join('\n')+'\n');
  console.log(paceHead);
  for(let h=Math.floor((first-1)/100)*100;h<last;h+=100)console.log(paceRow(Math.max(first,h+1)+'–'+Math.min(last,h+100),rows.filter(r=>r.level>h&&r.level<=h+100)));
  console.log(paceRow('All',rows));
  // Ten levels at a time: how many ask for colors only, and the longest run of them.
  const plain=rows.filter(r=>!r.quick),tens=Map.groupBy(plain,r=>Math.floor((r.level-1)/10)),many=[...tens].map(([t,x])=>[t*10+1,x.filter(r=>r.job==='colors').length]).filter(x=>x[1]>1);
  let run=0,longest=0,at=0,pairs=0;for(let l=first;l<=last;l++){const r=rows.find(r=>r.level===l);if(r?.job==='colors'&&!r.quick){run++;if(run>1)pairs++;if(run>longest){longest=run;at=l}}else if(l%10)run=0}
  console.log('\nTens with more than one board of colors only: '+many.length+' of '+tens.size+' (worst '+(many.sort((a,b)=>b[1]-a[1]).slice(0,5).map(x=>x[0]+': '+x[1]).join(', ')||'none')+'). Longest run of them: '+longest+(longest?', up to '+at:'')+'. Right after another one: '+pairs+'.');
 }
}
