// node tools/red-pencil.mjs red-pencil.json [--version 2.7.0] [--count 20]
// Ranks the levels most in need of Pip's red pencil and compares real with simulated win rates.
// The input is the export from cloud/red-pencil.sql. See docs/red-pencil.md.
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {CAMPAIGN} from '../dist/level-catalog.mjs';
export const MINIMUM=60;
const FIELDS=['players','starts','wins','losses','tries_to_win','moves_left','moves_given','close_wins','bought_wins'];
const SPANS=[[1,10],[11,40],[41,100],[101,300],[301,500],[501,1000],[1001,2000],[2001,3000],[3001,Infinity]];
export const spanOf=n=>{const [a,b]=SPANS.find(([,b])=>n<=b);return b===Infinity?a+'+':a+'–'+b};
// Accepts the plain list, or the one-cell table the SQL editor saves, with or without quotes.
export function rowsOf(text){
 let x=typeof text==='string'?JSON.parse(text):text;
 for(let k=0;k<4;k++){
  if(typeof x==='string')x=JSON.parse(x);
  else if(Array.isArray(x)&&x.length===1&&x[0]&&'levels' in x[0])x=x[0].levels;
  else if(x&&!Array.isArray(x)&&'levels' in x)x=x.levels;
  else break;
 }
 if(x===null)return [];
 if(!Array.isArray(x))throw Error('This is not the export from cloud/red-pencil.sql');
 return x.map(r=>{
  const row={week:String(r.week).slice(0,10),version:String(r.version),level:Number(r.level)};
  if(!/^\d{4}-\d\d-\d\d$/.test(row.week)||!Number.isSafeInteger(row.level)||row.level<1)throw Error('Bad row: '+JSON.stringify(r));
  for(const f of FIELDS){row[f]=Number(r[f]);if(!Number.isFinite(row[f])||row[f]<0)throw Error('Bad '+f+' on level '+r.level)}
  return row;
 });
}
// Simulated win rates and level types from the repository's own reports.
export function plan(){
 const sim=new Map(),read=(file,rate,scale)=>{
  const [head,...lines]=readFileSync(new URL('../docs/'+file,import.meta.url),'utf8').trim().split('\n'),at=head.split(',');
  for(const line of lines){const c=line.split(','),n=+c[at.indexOf('level')];sim.set(n,{kind:c[at.indexOf('kind')],win:+c[at.indexOf(rate)]/scale})}};
 read('learning-curve.csv','win_percent',100);read('third-thousand.csv','win_rate',1);
 return level=>({kind:sim.get(level)?.kind||CAMPAIGN[level-1]?.kind||(level%10===0?'boss':level%10===9?'peak':'normal'),win:sim.get(level)?.win??null});
}
const add=(into,row)=>{for(const f of FIELDS)into[f]=(into[f]||0)+row[f];return into};
const facts=r=>({...r,stopped:Math.max(0,r.players-r.wins),win:r.starts?r.wins/r.starts:0,tries:r.wins?r.tries_to_win/r.wins:Infinity,left:r.moves_given?r.moves_left/r.moves_given:0,
 margin:r.starts?1.96*Math.sqrt(Math.max(.25/r.starts,r.wins/r.starts*(1-r.wins/r.starts))/r.starts):1});
export function analyse(rows,{version='',count=20,about=plan()}={}){
 const weeks=[...new Set(rows.map(r=>r.week))].sort(),newest=weeks.at(-1);
 // The newest week is unfinished, and many of its players are still on the level.
 const used=rows.filter(r=>r.week!==newest&&(!version||r.version===version)),levels=new Map(),types=new Map();
 for(const r of used)levels.set(r.level,add(levels.get(r.level)||{level:r.level},r));
 const all=[...levels.values()].map(r=>({...facts(r),...{kind:about(r.level).kind,sim:about(r.level).win}}));
 for(const r of all){
  const key=r.kind+' '+spanOf(r.level),t=types.get(key)||{key,kind:r.kind,span:spanOf(r.level),levels:0,simStarts:0,simWins:0,realWins:0};
  add(t,r);t.levels++;if(r.sim!==null){t.simStarts+=r.starts;t.simWins+=r.starts*r.sim;t.realWins+=r.wins}
  types.set(key,t);
 }
 const place=(list,value)=>{
  // Equal values share a place, so a tie is never decided by the level number.
  const sorted=list.map(value).sort((a,b)=>b-a);return r=>sorted.indexOf(value(r))+1};
 const rank=list=>{
  const stop=place(list,r=>r.stopped),tries=place(list,r=>r.tries),left=place(list,r=>-r.left);
  return list.map(r=>({...r,places:[stop(r),tries(r),left(r)]})).map(r=>({...r,score:(2*r.places[0]+r.places[1]+r.places[2])/4}))
   .sort((a,b)=>a.score-b.score||b.stopped-a.stopped||(a.level||0)-(b.level||0))};
 const few=new Map();
 for(const r of all.filter(r=>r.starts<MINIMUM)){const key=r.kind+' '+spanOf(r.level),t=few.get(key)||{key,levels:0};add(t,r);t.levels++;few.set(key,t)}
 return {newest,weeks:weeks.slice(0,-1),levels:all.length,
  worst:rank(all.filter(r=>r.starts>=MINIMUM)).slice(0,count),
  groups:rank([...few.values()].filter(r=>r.starts>=MINIMUM).map(facts)).slice(0,count),
  waiting:[...few.values()].filter(r=>r.starts<MINIMUM).reduce((n,r)=>n+r.levels,0),
  types:[...types.values()].map(t=>({...facts(t),sim:t.simStarts?t.simWins/t.simStarts:null,gap:t.simStarts?t.realWins/t.simStarts-t.simWins/t.simStarts:null}))
   .sort((a,b)=>SPANS.findIndex(s=>spanOf(s[0])===a.span)-SPANS.findIndex(s=>spanOf(s[0])===b.span)||b.starts-a.starts)};
}
const pc=x=>x===null?'–':Math.round(100*x)+'%',num=x=>Number.isFinite(x)?x.toFixed(1):'–';
export function report(x,version=''){
 const out=['# Red pencil list','',x.weeks.length?'Weeks '+x.weeks[0]+' to '+x.weeks.at(-1)+(version?', version '+version:'')+'. '+x.levels+' levels played. The newest week, '+x.newest+', is left out.':'Nothing to rank yet. The export needs at least two weeks, because the newest one is left out.'];
 if(!x.weeks.length)return out.join('\n');
 out.push('','## Worst levels','',x.worst.length?'Order: place for people who stopped (counted twice), for tries per win and for moves left.':'No level has '+MINIMUM+' starts yet. Use the groups below.');
 if(x.worst.length){out.push('','| | Level | Type | Starts | Stopped here | Tries per win | Moves left | Wins | Simulated |','| ---: | ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: |');
  x.worst.forEach((r,k)=>out.push('| '+[k+1,r.level,r.kind,r.starts,r.stopped+' of '+r.players,num(r.tries),pc(r.left),pc(r.win)+' ± '+Math.round(100*r.margin),pc(r.sim)].join(' | ')+' |'))}
 if(x.groups.length){out.push('','## Levels with fewer than '+MINIMUM+' starts, by type','','| | Type and levels | Levels | Starts | Stopped | Tries per win | Moves left | Wins |','| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: |');
  x.groups.forEach((r,k)=>out.push('| '+[k+1,r.key,r.levels,r.starts,r.stopped+' of '+r.players,num(r.tries),pc(r.left),pc(r.win)+' ± '+Math.round(100*r.margin)].join(' | ')+' |'))}
 if(x.waiting)out.push('',x.waiting+' more levels are in groups that are still too small to judge.');
 out.push('','## Real and simulated wins by type','','A gap larger than the ± means the simulator is off for that type. Correct it before tuning more levels.','','| Type and levels | Levels | Starts | Real wins | Simulated | Gap | |','| --- | ---: | ---: | ---: | ---: | ---: | --- |');
 for(const t of x.types)out.push('| '+[t.key,t.levels,t.starts,pc(t.win)+' ± '+Math.round(100*t.margin),pc(t.sim),t.gap===null?'–':(t.gap>0?'+':'')+Math.round(100*t.gap),t.starts<MINIMUM?'too few':t.gap!==null&&Math.abs(t.gap)>Math.max(.03,t.margin)?(t.gap<0?'harder than planned':'easier than planned'):''].join(' | ')+' |');
 return out.join('\n');
}
if(import.meta.url===pathToFileURL(process.argv[1]||'').href){
 const [file,...rest]=process.argv.slice(2),flag=name=>{const k=rest.indexOf('--'+name);return k<0?'':rest[k+1]};
 if(!file){console.error('node tools/red-pencil.mjs red-pencil.json [--version 2.7.0] [--count 20]');process.exit(1)}
 const version=flag('version');
 console.log(report(analyse(rowsOf(readFileSync(file,'utf8')),{version,count:Number(flag('count'))||20}),version));
}
