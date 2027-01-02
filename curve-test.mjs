import assert from 'node:assert/strict';
import {makeLevel,OBSTACLES,FOLDS,legalMoves} from './dist/engine.mjs';
import {CAMPAIGN,CLASSIC,SHAPES,RECIPES} from './dist/level-catalog.mjs';
import {introductions,foldLevels,practice,boardRules,keepFolds,foldOpen,newFold,LAST,AIR} from './dist/curriculum.mjs';
import {init} from './dist/progress.mjs';
import {encounterKeys} from './dist/training.mjs';
import {encodeSave,readSave} from './dist/transfer.mjs';
import {handy,target} from './tune-curve.mjs';
import {readFileSync} from 'node:fs';

const newSave=extra=>init({version:2,mode:'journey',coins:180,highest:1,stars:{},streak:0,boosts:{cut:3,cross:2,prism:1},companions:{0:1},equipped:0,
 settings:{theme:'dark',musicVolume:30,soundVolume:50},stamps:{},finds:{},seen:{},records:{},certified:{},...extra});
const reload=save=>readSave(new Blob([encodeSave(save)]));
const edited=(save,change)=>{const s=JSON.parse(encodeSave(save));change(s);return readSave(new Blob([JSON.stringify(s)]))};

const debut=Object.fromEntries(introductions.map(([level,rule])=>[rule,level]));
const rules=introductions.map(([,rule])=>rule),debuts=new Map(introductions);
// Every board rule is introduced once. Permits belong to bosses, the printer to a shift.
const campaign=Object.keys(OBSTACLES).filter(k=>!['permit','printer'].includes(k));
assert.deepEqual(rules.slice().sort(),[...campaign,'cargo','seams','current','restore','portals','wind'].sort());
const by=level=>introductions.filter(([n])=>n<=level).length;
assert(by(40)<=5&&by(100)<=12&&by(300)<=22,'The early levels introduce too much');
assert(by(300)>=20&&introductions.at(-1)[0]>=900,'The later levels introduce too little');
for(const [k,[level,rule]] of introductions.entries()){
 const gap=level-(introductions[k-1]?.[0]??-9);
 assert(gap>=(level<=100?6:15),rule+' arrives too soon');
 if(level>100)assert(gap<=35,rule+' arrives too late');
 assert(level%10!==0,rule+' starts on a boss');
}
// Folds are their own idea, never on a rule's first level.
assert.deepEqual(Object.keys(foldLevels).sort(),Object.keys(FOLDS).sort());
for(const [id,level] of Object.entries(foldLevels)){
 assert(!debuts.has(level)&&level%10!==0);
 if(id!=='book')for(const [n] of introductions)assert(Math.abs(level-n)>=3,id+' crowds another idea');
}
assert(!debuts.has(AIR));

const limit=level=>level<=40?2:level<=100?3:4;
const last={},combos=new Map(),shapes=new Set(),counts=[];let shows=[];
for(let level=1;level<=LAST;level++){
 const page=CAMPAIGN[level-1],s=makeLevel(level),seen=boardRules(s),label='Level '+level+' ('+[...seen].join(', ')+')';
 assert.equal(s.boss!==null,level%10===0,label);
 for(const rule of seen){
  assert(debut[rule]<=level,label+' uses '+rule+' early');
  if(last[rule])assert(level-last[rule]<=50,rule+' vanishes before level '+level);
  last[rule]=level;
 }
 if(seen.size>limit(level)){assert(seen.size<=6,label);shows.push(level)}
 const fresh=debuts.get(level);
 if(fresh){
  const partners={press:'ink',blackout:'ink',shredder:'ribbon',pod:'cargo'};
  assert.deepEqual([...seen].sort(),[fresh,partners[fresh]].filter(Boolean).sort(),label);
  assert(handy(s,fresh),label+' hides its new rule');
  const close=Object.entries(practice).filter(([n,rule])=>rule===fresh&&n>level&&n<=level+7).map(([n])=>+n);
  assert(close.length>=2,label+' needs practice');
  for(const n of close){
   const names=[...boardRules(makeLevel(n))].filter(r=>r!==partners[fresh]);
   assert(names.includes(fresh)&&names.length<=2,'Level '+n+' is a crowded practice');
  }
 }
 assert(s.goals.length<=3,label);assert(legalMoves(s).length>0,label);
 const combo=[page.recipe,page.shape,page.extra].join('/');
 // Levels 6–8 share one blank sheet and teach a power each.
 assert(!combos.has(combo)||level<9&&page.kind==='guided',label+' repeats level '+combos.get(combo));combos.set(combo,level);shapes.add(page.shape);
 counts.push(seen.size);
}
for(const rule of rules)assert(LAST-last[rule]<50,rule+' vanishes before the finale');
// One deliberate showpiece in every fifty levels, made only of familiar rules.
for(const level of shows){
 assert(level>100&&level%50===48,'Level '+level+' is too busy');
 for(const rule of boardRules(makeLevel(level)))assert(level-debut[rule]>=50,'Level '+level+' shows off '+rule+' too soon');
}
assert.equal(SHAPES.slice(0,100).filter(s=>!shapes.has(s.id)).length,0,'Every early layout has a case');

// A new player meets one new card at a time once the guided levels are over.
const met=new Set(['folds','intro']);
for(let level=1;level<=LAST;level++){
 const s=makeLevel(level),fresh=new Set(encounterKeys(s).filter(k=>!met.has(k)));
 if(newFold(level,{}))fresh.add('a fold');
 if(level>8&&level%10)assert(fresh.size<=1,'Level '+level+' explains '+[...fresh]);
 for(const k of fresh)if(k!=='a fold')met.add(k);
}

// Players who already unlocked folds keep them. New players get the new pace.
const old=newSave({highest:19,seen:{crate:true}});
for(const id of ['book','copy','accordion','tear'])assert(old.seen['fold-'+id],id);
assert(!old.seen['fold-fusion']);
assert(foldOpen('copy',19,old.seen)&&!foldOpen('copy',11,old.seen)&&!foldOpen('fusion',24,old.seen));
assert.equal(newFold(29,old.seen),undefined);assert.equal(newFold(55,old.seen),'fusion');
const fresh=newSave();fresh.highest=30;keepFolds(fresh);
assert(!fresh.seen['fold-copy']&&!foldOpen('copy',30,fresh.seen)&&foldOpen('tear',15,fresh.seen));
assert.equal(newFold(15,fresh.seen),'tear');
assert((await reload(old)).seen['fold-tear'],'A backup keeps the folds');

// Early bosses carry their own plan. Boards saved before this had none.
const boss=makeLevel(20);assert(boss.tactic);
const packed=newSave({highest:20,journey:{...boss,partner:0,charge:0,uses:0}});
assert.deepEqual((await reload(packed)).journey.tactic,boss.tactic);
for(const tactic of [{hazard:'bogus'},{twist:'sudden'},{more:1}])await assert.rejects(edited(packed,s=>{s.journey.tactic=tactic}));
assert(!('tactic' in (await edited(packed,s=>{delete s.journey.tactic})).journey));

// The dailies keep the boards they were checked on.
assert.equal(CLASSIC.length,1000);
assert.equal(makeLevel(42,3).recipe,CLASSIC[41].recipe);
const recipes=new Set(CAMPAIGN.map(p=>p.recipe));
assert.equal(RECIPES.filter(r=>r.id!=='benefits'&&!recipes.has(r.id)).length,0,'Every assignment has a case');

// Results of 200 plays per level, written by curve-report.mjs. Chance alone moves a win rate by
// three points or so, so each level gets a margin and the averages do not.
const lines=readFileSync(new URL('./docs/learning-curve.csv',import.meta.url),'utf8').trim().split('\n'),fields=lines[0].split(',');
const played=lines.slice(1).map(line=>Object.fromEntries(line.split(',').map((v,i)=>[fields[i],Number.isNaN(+v)?v:+v])));
assert.equal(played.length,LAST);
const average=(list,key)=>list.reduce((n,r)=>n+r[key],0)/list.length;
// A boss row mixes players who block with players who do not. Those who block finish early, so the middle
// of all wins leaves more moves than one kind of player would.
const spare=r=>target(r.level,r.kind).left*100+(r.kind==='boss'?8:0);
let wide=0;const swingy=[];
for(const r of played){
 const label='Level '+r.level+' ('+r.win_percent+'% wins, '+r.median_moves_left+' moves left)',aim=target(r.level,r.kind);
 assert.equal(r.moves,makeLevel(r.level).moves,label+' needs new plays');assert.equal(r.kind,CAMPAIGN[r.level-1].kind);assert(r.plays>=200);
 assert(r.win_percent>=50,label);
 assert(r.win_percent>=aim.low*100-9&&r.win_percent<=aim.high*100+9,label);
 // A few boards win in bursts. No budget gives them both a fair win rate and a close finish.
 if(r.left_share_percent>spare(r)+12)swingy.push(r.level);
 if(r.win_percent<aim.low*100-5||r.win_percent>aim.high*100+5||r.left_share_percent>spare(r)+6)wide++;
}
assert(swingy.length<=10,'Too many wins with moves to burn: '+swingy);
assert(wide<=50,wide+' levels are well outside their range');
for(const [kind,low,high,left] of [['debut',89,96,30],['practice',89,96,30],['opener',89,96,30],['rest',89,96,30],['build',78,88,21],['peak',64,76,16],['boss',71,83,20],['hard',54,66,15]]){
 const group=played.filter(r=>r.level>40&&r.kind===kind),win=average(group,'win_percent');
 assert(win>=low&&win<=high,kind+' levels average '+win);
 assert(average(group,'left_share_percent')<=left,kind+' levels leave too many moves');
}
assert(average(played.slice(40),'close_win_percent')>=35,'Most finishes should be close');
assert(played.filter(r=>r.level>20&&r.moves<10).length<=60,'Too many very short levels');

const tally=a=>[0,1,2,3,4,5,6,7].map(n=>a.filter(x=>x===n).length).join(' ');
const later=Array.from({length:1000},(_,k)=>boardRules(makeLevel(1001+k)).size);
console.log('Learning curve: '+rules.length+' rules, '+shows.length+' showpieces.');
console.log('Boards that still leave too many moves: '+swingy.join(', '));
console.log('Boards with 0–7 rules, 1–1,000: '+tally(counts)+'. 1,001–2,000: '+tally(later)+'.');
