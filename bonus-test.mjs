// Run "node bonus-test.mjs" for all 30 x 200 trials. "--write" refreshes
// docs/bonus.csv. Measurements use the campaign's shared simulator and real
// engine events. Player thinking time and visible animation time are modeled.
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {bonusBoard,bonusInfo,BONUS_COUNT} from './dist/bonus.mjs';
import {legalMoves,findMatches,move,suggest,OBSTACLES,isSolid} from './dist/engine.mjs';
import {policy,actionTime} from './play-policy.mjs';
const n=Number(process.env.BONUS_RUNS||200);
assert.ok(Number.isInteger(n)&&n>0);
const stats=[],shapes=new Set(),stamps=new Set(),warnings=[];
function settled(s){
 assert.equal(s.level,10*s.bonus);
 assert.equal(s.boss,null);
 assert.equal(s.partner+s.charge+s.uses,0);
 assert.equal(findMatches(s).length,0);
 assert.ok(legalMoves(s,1).length);
 for(let i=0;i<s.mask.length;i++){
  assert.equal(!!s.tiles[i],s.mask[i]&&!isSolid(s,i));
  const o=s.obstacles[i];
  if(o)assert.ok(s.mask[i]&&OBSTACLES[o.type]);
 }
 assert.ok(s.goals.length);
 assert.equal(s.goals.find(g=>g.kind==='obstacles')?.total||0,s.obstacles.filter(o=>o?.goal).length);
 assert.equal(s.goals.find(g=>g.kind==='cargo')?.total||0,s.tiles.filter(t=>t?.cargo).length);
}
function checkHint(initial){
 let s=initial;
 while(s.status==='playing'){
  const m=suggest(s);assert.ok(m);
  const r=move(s,m.a,m.b,{record:false});assert.ok(r.valid);s=r.state;
 }
 if(s.status!=='won')warnings.push('No hint win on chapter '+s.bonus);
 return s.status==='won'?s.turn:'lost';
}
const quantile=(a,p)=>a[Math.ceil(a.length*p)-1];
const mean=a=>a.reduce((x,y)=>x+y,0)/a.length;
for(let chapter=1;chapter<=BONUS_COUNT;chapter++){
 const info=bonusInfo(chapter),initial=bonusBoard(chapter);
 settled(initial);
 assert.deepEqual(initial,bonusBoard(chapter));
 shapes.add(initial.shape);stamps.add(info.stamp);
 let wins=0,turns=[],times=[],swipes=[],fx=[],outcomes=new Set();
 const hint=checkHint(initial);
 for(let k=0;k<n;k++){
  const bot=policy(Math.imul(2654435761,k+1)^Math.imul(374761393,initial.level));
  let s=structuredClone(initial),think=0,anim=0;
  while(s.status==='playing'){
   const m=bot.choose(s);think+=bot.wait(s,m);
   const full=k===0?move(s,m.a,m.b):null;
   const r=move(s,m.a,m.b,{record:false,measure:true,inPlace:true});
   if(full){assert.deepEqual(full.state,r.state);assert.equal(actionTime(m,r),actionTime(m,full))}
   assert.ok(r.valid);anim+=actionTime(m,r);s=r.state;
   assert.ok(s.turn<100);
  }
  assert.ok(think>0&&anim>0&&Number.isFinite(think+anim));
  wins+=s.status==='won';turns.push(s.turn);times.push(think+anim);swipes.push(think);fx.push(anim);
  outcomes.add([s.score,s.turn,s.rng].join('/'));
 }
 times.sort((a,b)=>a-b);turns.sort((a,b)=>a-b);
 const row={chapter,boss:initial.level,name:info.name,stamp:info.stamp,shape:initial.shape,budget:initial.moves,trials:n,wins,
  win_pct:(100*wins/n).toFixed(1),distinct_end_states:outcomes.size,hint_moves:hint,avg_moves:mean(turns).toFixed(2),median_moves:quantile(turns,.5),p90_moves:quantile(turns,.9),
  avg_decision_s:mean(swipes).toFixed(2),avg_animation_s:mean(fx).toFixed(2),avg_simulated_s:mean(times).toFixed(2),
  median_simulated_s:quantile(times,.5).toFixed(2),p90_simulated_s:quantile(times,.9).toFixed(2)};
 if(wins/n<.9)warnings.push('Chapter '+chapter+' below 90%');
 stats.push(row);console.log(chapter,info.name,row.win_pct+'%',row.avg_moves+' moves',row.avg_simulated_s+'s',row.distinct_end_states+' outcomes',hint);
}
assert.equal(shapes.size,BONUS_COUNT);assert.equal(stamps.size,BONUS_COUNT);
const extra=[...Array.from({length:30},(_,i)=>31+i),61,81,101,297,891,1000,3456,10234,67891,123456,6789012,10000000];
let extraWins=0;
for(const chapter of extra){
 const s=bonusBoard(chapter);settled(s);
 checkHint(s);
 const bot=policy(chapter);
 let board=s;
 while(board.status==='playing'){
  const m=bot.choose(board),r=move(board,m.a,m.b,{record:false});assert.ok(r.valid);board=r.state;
 }
 assert.ok(['won','lost'].includes(board.status));
 extraWins+=board.status==='won';
}
assert.throws(()=>bonusBoard(0));assert.throws(()=>bonusInfo(10000001));
const count=stats.reduce((sum,r)=>sum+r.wins,0);
console.log(count+'/'+(n*stats.length)+' simulated bonus wins. '+extra.length+' further chapters checked, '+extraWins+' policy wins.');
if(process.argv.includes('--write')){
 assert.equal(n,200);
 const escape=v=>/[",\n]/.test(v)?'"'+String(v).replaceAll('"','""')+'"':v;
 writeFileSync(new URL('docs/bonus.csv',import.meta.url),[Object.keys(stats[0]),...stats.map(r=>Object.values(r))].map(a=>a.map(escape).join(',')).join('\n')+'\n');
}
if(warnings.length)console.warn(warnings.join('\n'));
if(n===200)assert.deepEqual(warnings,[]);
