// Keeps each boss about as hard as it was before the marks, for a player who blocks half the time.
//
//   node tune-bosses.mjs                     fits every boss of the campaign and writes dist/boss-budgets.mjs
//   node tune-bosses.mjs report              measures the shipped numbers, writes docs/bosses.csv and docs/bosses.md,
//                                            and keeps the boss rows in the other tables and dist/pace.mjs current
//   LEVELS=10,20,30 node tune-bosses.mjs     fits only these and keeps the rest, also with report
//   LEVELS=6010,... node --import ./drafts-preview.mjs tune-bosses.mjs     the same for First Drafts while it is closed
//   RUNS=200 WORKERS=4 node tune-bosses.mjs  plays per player and round, and threads
//
// Run it again after anything changes a boss level's sheet, its obstacles or the help players get.
// "Before" is played here too, on the same sheet with unmarked strikes, so nothing goes stale.
import {Worker,isMainThread,parentPort} from 'node:worker_threads';
import {readFileSync,writeFileSync} from 'node:fs';
import {makeLevel,move,copy,skillCells,neighbors,BOSSES} from './dist/engine.mjs';
import {styleOf,openMarks} from './dist/boss-aim.mjs';
import {BIG} from './dist/big-bosses.mjs';
import {COMP} from './dist/office.mjs';
import {HELP,skillOf,ready,useSkill,chargeUp} from './dist/crew.mjs';
import {SCHEDULE} from './dist/schedule.mjs';
import {aim} from './sim/skill.mjs';
import {bossTune} from './dist/level-numbers.mjs';
import {draftsReady} from './dist/draft-budgets.mjs';
import {policy,actionTime} from './play-policy.mjs';
import {CAMPAIGN_LENGTH} from './dist/level-catalog.mjs';
import {PACE} from './dist/pace.mjs';
import {writePace} from './report-pace.mjs';

const START=HELP.moves;
// Set by hand: the first rise in health, 80 and 160 came from full careers, and the big bosses have sheets of their own. Only LEVELS=... fits them again.
const BY_HAND=[10,20,30,40,80,160,...Object.keys(BIG).map(Number)];
// The usual player of sim/measure.mjs: two extra moves, and a coworker's skill used once, as soon as it is
// ready. Plays take turns with everybody hired by then. Before the staff room opens there is no skill.
const STAFF=SCHEDULE.find(f=>f.id==='staff').at,crewAt=level=>level<STAFF?[]:COMP.filter(c=>c.sprite===0||c.unlock<level).map(c=>c.sprite);
// kind: before (unmarked strikes, untuned), block or ignore.
function play({level,kind,tune,runs,from=0}){
 const b=makeLevel(level,0,{tune:kind==='before'?false:tune}),crew=crewAt(level);
 if(kind==='before')delete b.aims;
 b.moves+=START;b.initialMoves=b.moves;
 const out={wins:0,turns:0,seconds:[],left:[],marks:0,blocked:0};
 for(let k=from;k<from+runs;k++){
  const s=Object.assign(copy(b),{partner:crew.length?crew[k%crew.length]:0,charge:0,uses:0,once:true}),bot=policy(Math.imul(2654435761,k+10001)^Math.imul(374761393,level),{blocks:kind==='block'});
  let time=0;
  while(s.status==='playing'){
   const marks=s.aims?.length||0;let m,r;
   if(crew.length&&ready(s)){
    const {tool}=skillOf(s),i=aim({skillCells,neighbors},s,tool,kind==='block'?openMarks(s).map(a=>a.i):[]);
    if(i>=0){m={a:i,b:i};r=move(s,i,i,{booster:tool,record:false,measure:true,inPlace:true});if(r.valid)useSkill(s);else r=null}
   }
   if(!r){
    m=bot.choose(s);r=move(s,m.a,m.b,{record:false,measure:true,inPlace:true});
    chargeUp(s,r.frames.reduce((n,f)=>n+(f.kind==='clear'?f.indices.length:0),0));out.marks+=marks;
   }
   time+=bot.wait(s,m)+actionTime(m,r);
   for(const f of r.frames)for(const e of f.events||[])if(e.type==='block')out.blocked+=e.indices.length;
  }
  out.turns+=s.turn;out.seconds.push(time);
  if(s.status==='won'){out.wins++;out.left.push(s.moves)}
 }
 return out;
}
if(!isMainThread)parentPort.on('message',({id,job})=>parentPort.postMessage({id,out:play(job)}));
else{
 const RUNS=+process.env.RUNS||200,report=process.argv[2]==='report';
 const levels=(process.env.LEVELS?.split(',').map(Number)||Array.from({length:CAMPAIGN_LENGTH/10},(_,k)=>10*(k+1)).filter(n=>report||!BY_HAND.includes(n))).filter(n=>n%10===0);
 const pool=Array.from({length:+process.env.WORKERS||4},()=>new Worker(new URL(import.meta.url)));
 const waiting=new Map(),queue=[];let next=0;const idle=[...pool];
 const feed=()=>{while(idle.length&&queue.length){const w=idle.pop(),q=queue.shift();waiting.set(q.id,{...q,w});w.postMessage({id:q.id,job:q.job})}};
 for(const w of pool){w.on('message',({id,out})=>{const q=waiting.get(id);waiting.delete(id);idle.push(w);q.ok(out);feed()});w.on('error',e=>{throw e})}
 const ask=job=>new Promise(ok=>{queue.push({id:next++,job,ok});feed()});
 const mid=a=>a.length?a.slice().sort((x,y)=>x-y)[a.length>>1]:0,pct=x=>Math.round(x*1000)/10;
 // Early bosses stay friendly. Later ones stay where they were, inside the range meant for bosses.
 // First Drafts never had unmarked bosses, so it has an aim of its own. A streak and a full crew add about four points.
 const drafted=level=>draftsReady&&level>6000&&level<=7000;
 const aimFor=(level,before)=>drafted(level)?.84:level===10?.92:level<=40?.86:Math.min(.86,Math.max(.76,before));

 if(report){
  const fresh=new Map();
  const rows=await Promise.all(levels.map(async level=>{
   const sheet=makeLevel(level),plain=makeLevel(level,0,{tune:false}),tune=bossTune(level,plain.maxHP,plain.moves);
   const [before,block,ignore]=await Promise.all(['before','block','ignore'].map(kind=>ask({level,kind,tune,runs:RUNS,from:5000})));
   const rate=x=>x.wins/RUNS,mean=(rate(block)+rate(ignore))/2;
   const left=[...block.left,...ignore.left],seconds=mid([...block.seconds,...ignore.seconds]),all=sheet.moves+START;
   fresh.set(level,{moves:sheet.moves,win:mean,left:mid(left),share:mid(left)/all,close:left.filter(n=>n<=3).length/(left.length||1),seconds});
   return {level,boss:BOSSES[sheet.boss].name,aims_at:BIG[level]?.marks.join('+')||styleOf(BOSSES[sheet.boss].sprite),hp:sheet.maxHP,hp_added:tune[0],moves:sheet.moves,moves_added:tune[1],
    before_percent:pct(rate(before)),now_percent:pct(mean),block_percent:pct(rate(block)),ignore_percent:pct(rate(ignore)),gap:pct(rate(block)-rate(ignore)),
    blocked_percent:pct(block.blocked/block.marks),blocked_by_luck_percent:pct(ignore.blocked/ignore.marks),
    turns:Math.round((block.turns+ignore.turns)/RUNS/2*10)/10,seconds_before:Math.round(mid(before.seconds)),median_seconds:Math.round(mid([...block.seconds,...ignore.seconds])),median_moves_left:mid([...block.left,...ignore.left])};
  }));
  // A report on some levels keeps the other rows from docs/bosses.csv. TRY=1 writes nothing.
  const keys=Object.keys(rows[0]),write=!process.env.TRY;
  if(write){const have=new Set(rows.map(r=>r.level)),[,...old]=readFileSync('docs/bosses.csv','utf8').trim().split('\n');
   for(const line of old){const v=line.split(','),r=Object.fromEntries(keys.map((k,i)=>[k,Number.isNaN(+v[i])?v[i]:+v[i]]));if(!have.has(r.level))rows.push(r)}
   rows.sort((a,b)=>a.level-b.level)}
  const avg=(list,k)=>(list.reduce((n,r)=>n+r[k],0)/list.length).toFixed(1);
  const table=(name,groups)=>'| '+name+' | Count | Before | Now | Blocks | Ignores | Gap | Smallest gap | Marks blocked | Seconds before | Seconds |\n| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |\n'+
   groups.filter(([,l])=>l.length).map(([n,l])=>'| '+[n,l.length,avg(l,'before_percent')+'%',avg(l,'now_percent')+'%',avg(l,'block_percent')+'%',avg(l,'ignore_percent')+'%',avg(l,'gap'),Math.min(...l.map(r=>r.gap)),avg(l,'blocked_percent')+'%',avg(l,'seconds_before'),avg(l,'median_seconds')].join(' | ')+' |').join('\n');
  const band=(a,b)=>['Levels '+a.toLocaleString('en-US')+'–'+b.toLocaleString('en-US'),rows.filter(r=>r.level>=a&&r.level<=b)];
  const text=table('Levels',[...[10,20,30,40,50].map(n=>['Level '+n,rows.filter(r=>r.level===n)]),band(60,300),band(301,1000),band(1001,2000),band(2001,3000),band(3001,4000),band(4001,5000),band(5001,6000),band(6001,7000),band(7001,8000),band(8001,9000),band(9001,10000),['All',rows]])+'\n\n'+
   table('Aims at',[...new Set(rows.map(r=>r.aims_at))].sort().map(k=>[k,rows.filter(r=>r.aims_at===k)]))+'\n\n'+
   rows.filter(r=>r.gap<15).length+' of '+rows.length+' bosses show a gap under 15 points. Two samples of '+RUNS+' plays differ by about four points through luck alone.';
  console.log(text);if(process.env.ROWS)console.log(rows.sort((a,b)=>a.gap-b.gap).map(r=>[r.level,r.boss,r.aims_at,r.hp,r.hp_added,r.moves,r.moves_added,r.before_percent,r.now_percent,r.gap,r.blocked_percent,r.blocked_by_luck_percent].join(' ')).slice(0,+process.env.ROWS).join('\n'));
  if(write){
   // The plans of levels 1–1,000 and 2,001–7,000 list every level. Only their boss rows change here.
   const patch=(file,change)=>{const [head,...lines]=readFileSync(file,'utf8').trim().split('\n'),names=head.split(',');
    writeFileSync(file,[head,...lines.map(line=>{const v=line.split(','),r=fresh.get(+v[0]);if(r)for(const [k,x] of Object.entries(change(r)))v[names.indexOf(k)]=x;return v.join(',')})].join('\n')+'\n')};
   patch('docs/learning-curve.csv',r=>({moves:r.moves,plays:RUNS*2,win_percent:(r.win*100).toFixed(1),median_moves_left:r.left,left_share_percent:(r.share*100).toFixed(1),close_win_percent:(r.close*100).toFixed(1),median_seconds:r.seconds.toFixed(1)}));
   for(const file of ['docs/third-thousand.csv','docs/fourth-thousand.csv','docs/fifth-thousand.csv','docs/sixth-thousand.csv','docs/seventh-thousand.csv'])patch(file,r=>({moves:r.moves,win_rate:r.win.toFixed(3),median_left:r.share.toFixed(3),wins_with_3_or_fewer_left:r.close.toFixed(3),median_seconds:r.seconds.toFixed(2)}));
   writePace(1,PACE.map((n,k)=>fresh.has(k+1)?Math.round(fresh.get(k+1).seconds):n));
   writeFileSync('docs/bosses.csv',[keys.join(','),...rows.map(r=>keys.map(k=>r[k]).join(','))].join('\n')+'\n');
   const page=readFileSync('docs/bosses.md','utf8');
   writeFileSync('docs/bosses.md',page.replace(/<!-- measured -->[^]*<!-- end -->/,()=>'<!-- measured -->\n'+text+'\n<!-- end -->'));
  }
 }else{
  const found={};let done=0;
  await Promise.all(levels.map(async level=>{
   const sheet=makeLevel(level,0,{tune:false}),hp=sheet.maxHP,before=await ask({level,kind:'before',runs:RUNS*2});
   const aim=aimFor(level,before.wins/RUNS/2);
   const fit=async(fewer,low,high,rounds)=>{
    const seen=[];
    const rate=async add=>{
     const two=await Promise.all(['block','ignore'].map(kind=>ask({level,kind,tune:[add,-fewer],runs:RUNS})));
     // The first bosses also have to be kind to somebody who misses the idea.
     const r=Math.min((two[0].wins+two[1].wins)/RUNS/2,level<=40?two[1].wins/RUNS+.11:1);seen.push([add,r]);return r;
    };
    // More health always means fewer wins, so close in from both sides, then read the answer off the line
    // through the nearest plays. One noisy round cannot decide it.
    for(let k=0;k<rounds&&high-low>4;k++){const at=Math.round((low+high)/2);if(await rate(at)>aim)low=at;else high=at}
    const near=seen.sort((a,b)=>Math.abs(a[0]-(low+high)/2)-Math.abs(b[0]-(low+high)/2)).slice(0,5),mx=near.reduce((n,p)=>n+p[0],0)/near.length,my=near.reduce((n,p)=>n+p[1],0)/near.length;
    const slope=near.reduce((n,p)=>n+(p[0]-mx)*(p[1]-my),0)/near.reduce((n,p)=>n+(p[0]-mx)**2,0);
    return Math.round(Math.max(low-hp*.06,Math.min(high+hp*.06,slope<-.0005?mx+(aim-my)/slope:(low+high)/2)));
   };
   // Blocking speeds a fight up. Most of that goes into a shorter move budget, so the fight does not get
   // longer, and health settles the rest.
   const rough=await fit(0,-Math.round(hp*.2),Math.round(hp*.8),3);
   const fewer=Math.max(0,Math.min(Math.floor(sheet.moves*.25),Math.round(Math.max(0,rough-hp*.1)/((hp+rough)/sheet.moves))));
   const add=await fit(fewer,Math.round(-hp*.2),Math.round(Math.max(hp*.1,fewer?hp*.55:rough+hp*.15)),4);
   found[level]=[add,-fewer,hp,sheet.moves];
   if(++done%40===0)console.log(done+' of '+levels.length);
  }));
  const {tuned:old,draftTuned}=await import('./dist/boss-budgets.mjs'),mine=drafted;
  const pick=test=>Object.fromEntries(Object.entries(found).filter(([k])=>test(+k)).map(([k,v])=>[k,v.slice(0,2)]));
  const all={...old,...pick(k=>!mine(k))},drafts={...draftTuned,...pick(mine)};
  const list=(name,rows)=>()=>'export const '+name+'={\n'+Object.keys(rows).sort((a,b)=>a-b).reduce((t,k,i)=>t+k+':['+rows[k]+'],'+(i%10===9?'\n':''),'')+'\n};';
  // Bosses past the last fitted level get the average of 3,001–4,000, whatever volume opens next, as shares of their sheet.
  const last=Object.keys(all).filter(k=>k>3000&&k<=4000).map(k=>{const s=makeLevel(+k,0,{tune:false});return [all[k][0]/s.maxHP,all[k][1]/s.moves]});
  const share=last.length?[0,1].map(i=>+(last.reduce((n,v)=>n+v[i],0)/last.length).toFixed(3)):[0,0];
  const page=readFileSync('dist/boss-budgets.mjs','utf8');
  writeFileSync('dist/boss-budgets.mjs',page
   .replace(/export const tuned=\{[^]*?\};/,list('tuned',all))
   .replace(/export const draftTuned=\{[^]*?\};/,list('draftTuned',drafts))
   .replace(/const later=[^;]*;/,was=>levels.every(drafted)?was:'const later='+JSON.stringify(share)+';'));
  console.log('Wrote dist/boss-budgets.mjs. Now run: node make-worker.mjs, then node tune-bosses.mjs report');
 }
 for(const w of pool)w.terminate();
}
