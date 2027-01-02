// Run the shared campaign policy on the 270 expansion bonuses, then verify
// the full book and an imported save. Use --write to regenerate the CSV.
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {bonusBoard,bonusInfo,BONUS_COUNT,CAMPAIGN_BONUSES} from './dist/bonus.mjs';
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
for(let chapter=BONUS_COUNT+1;chapter<=CAMPAIGN_BONUSES;chapter++){
 const info=bonusInfo(chapter),initial=bonusBoard(chapter);
 settled(initial);
 assert.deepEqual(initial,bonusBoard(chapter));
 shapes.add(initial.shape);stamps.add(info.stamp);
 let wins=0,scores=[],turns=[],times=[],swipes=[],fx=[],outcomes=new Set();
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
  if(s.status==='won')scores.push(s.score);
  wins+=s.status==='won';turns.push(s.turn);times.push(think+anim);swipes.push(think);fx.push(anim);
  outcomes.add([s.score,s.turn,s.rng].join('/'));
 }
 times.sort((a,b)=>a-b);turns.sort((a,b)=>a-b);
 if(n===200&&chapter%10===0){scores.sort((a,b)=>a-b);console.log('collector goals',chapter,quantile(scores,.4),quantile(scores,.8))}
 const row={chapter,boss:initial.level,name:info.name,stamp:info.stamp,shape:initial.shape,budget:initial.moves,trials:n,wins,
  win_pct:(100*wins/n).toFixed(1),distinct_end_states:outcomes.size,hint_moves:hint,avg_moves:mean(turns).toFixed(2),median_moves:quantile(turns,.5),p90_moves:quantile(turns,.9),
  avg_decision_s:mean(swipes).toFixed(2),avg_animation_s:mean(fx).toFixed(2),avg_simulated_s:mean(times).toFixed(2),
  median_simulated_s:quantile(times,.5).toFixed(2),p90_simulated_s:quantile(times,.9).toFixed(2)};
 if(n>=50&&wins/n<.9)warnings.push('Chapter '+chapter+' below 90%');
 stats.push(row);console.log(chapter,info.name,row.win_pct+'%',row.avg_moves+' moves',row.avg_simulated_s+'s',row.distinct_end_states+' outcomes',hint);
}
assert.equal(shapes.size,109);assert.equal(stamps.size,CAMPAIGN_BONUSES-BONUS_COUNT);
const count=stats.reduce((sum,r)=>sum+r.wins,0);
console.log(count+'/'+(n*stats.length)+' simulated post-CEO bonus wins.');
if(process.argv.includes('--write')){
 assert.equal(n,200);
 const escape=v=>/[",\n]/.test(v)?'"'+String(v).replaceAll('"','""')+'"':v;
 writeFileSync(new URL('docs/bonus-31-300.csv',import.meta.url),[Object.keys(stats[0]),...stats.map(r=>Object.values(r))].map(a=>a.map(escape).join(',')).join('\n')+'\n');
}
if(warnings.length)console.warn(warnings.join('\n'));
if(n===200)assert.deepEqual(warnings,[]);

// Complete each bonus with the same hint player, restoring an in-progress
// snapshot, then check ratings, inventory and every volume of a full save.
const {init,today}=await import('./dist/progress.mjs');
const {readSave,encodeSave}=await import('./dist/transfer.mjs');
const {fileBonus,stampDetail,stampGoal,selectedStamp,collection}=await import('./dist/album.mjs');
const {VOLUMES}=await import('./dist/office.mjs');
const save=init({
 version:2,mode:'bonus',coins:180,streak:0,highest:CAMPAIGN_BONUSES*10+1,
 stars:Object.fromEntries(Array.from({length:CAMPAIGN_BONUSES*10},(_,i)=>[i+1,2])),
 milestones:Object.fromEntries(Array.from({length:CAMPAIGN_BONUSES},(_,i)=>[3,6,10].map(k=>[i+'-'+k,true])).flat()),
 companions:{0:1},equipped:0,boosts:{cut:3,cross:3,prism:2},
 settings:{theme:'dark',music:true,sound:true,muted:false,musicVolume:40,soundVolume:72,motion:true,haptic:true,training:true},
 journey:null,trial:null,stamps:{},pin:0,seen:{},certified:{},finds:{},records:{}
});
today(save);
const loadSnapshot=()=>readSave(new Blob([encodeSave(save)]));
const names=new Set();
for(let c=1;c<=CAMPAIGN_BONUSES;c++){
 const initial=save.bonus=bonusBoard(c),info=bonusInfo(c);
 names.add(info.name);shapes.add(initial.shape);stamps.add(info.stamp);
 assert.equal((await loadSnapshot()).bonus.shape,initial.shape);
 let b=initial;
 while(b.status==='playing'){
  const m=suggest(b);
  b=save.bonus=move(b,m.a,m.b,{record:false}).state;
 }
 assert.equal(b.status,'won','Hint solver on '+c);
 assert.ok(fileBonus(save,b));assert.equal(b.reward,50);
 assert.equal(fileBonus(save,b),false);
 const again={...b,rewarded:false,score:1};
 assert.ok(fileBonus(save,again));assert.equal(again.reward,0);
 assert.equal(save.stamps[c],b.score);save.pin=c;
 assert.ok(stampDetail(save,c).includes(info.stamp));
 assert.ok(selectedStamp(save).includes('DOMT · '+String(c).padStart(2,'0')));
 if(c>30&&c%10===0){
  const sample={...save,stamps:{...save.stamps,[c]:1}};
  assert.match(selectedStamp(sample),/★☆☆/);assert.match(stampGoal(sample,c),/2 stars/);
  assert.ok(fileBonus(sample,{...b,rewarded:false,score:10000}));
  assert.match(selectedStamp(sample),/★★★/);assert.match(stampGoal(sample,c),/complete/);
  assert.equal(save.coins,sample.coins);
 }
}
assert.equal(stamps.size,CAMPAIGN_BONUSES);assert.equal(shapes.size,120);assert.equal(names.size,CAMPAIGN_BONUSES);
const loaded=await loadSnapshot();
assert.equal(loaded.pin,CAMPAIGN_BONUSES);assert.equal(loaded.coins,180+50*CAMPAIGN_BONUSES);
assert.deepEqual(loaded.stamps,save.stamps);
assert.deepEqual(loaded.milestones,save.milestones);
for(let v=0;v<VOLUMES.length;v++){
 const html=collection(loaded,()=>'',v);
 assert.doesNotMatch(html,/NaN|undefined/);
 assert.ok(html.includes('value="'+v+'" selected>'+(v+1)+' · '+VOLUMES[v]));
 assert.equal((html.match(/data-action="rival-practice"/g)||[]).length,CAMPAIGN_BONUSES*.3);
 assert.equal((html.match(/data-action="stamp"/g)||[]).length,5);
}
assert.match(collection(loaded,()=>'',VOLUMES.length-40),/Endless · 1/);
console.log(CAMPAIGN_BONUSES+' bonus levels across 120 layouts, hint wins, stamp rewards and names. Milestones, reviews and every volume survived transfer.');
