import assert from 'node:assert/strict';
import {makeLevel,OBSTACLES,FOLDS,BOSSES,legalMoves} from './dist/engine.mjs';
import {CAMPAIGN,CLASSIC,SHAPES,RECIPES} from './dist/level-catalog.mjs';
import {introductions,foldLevels,practice,boardRules,keepFolds,foldOpen,newFold,AIR,SETTLED,LASTING,castOf} from './dist/curriculum.mjs';
import {formerRules,formerFolds,rules as schedule,brings,castSize,alike} from './dist/arrivals.mjs';
import {init} from './dist/progress.mjs';
import {encounterKeys} from './dist/training.mjs';
import {encodeSave,readSave} from './dist/transfer.mjs';
import {handy,target} from './tune-curve.mjs';
import {readFileSync} from 'node:fs';

const newSave=extra=>init({version:2,mode:'journey',coins:180,highest:1,stars:{},streak:0,boosts:{cut:3,cross:2,prism:1},companions:{0:1},equipped:0,
 settings:{theme:'dark',musicVolume:30,soundVolume:50},stamps:{},finds:{},seen:{},records:{},certified:{},...extra});
const reload=save=>readSave(new Blob([encodeSave(save)]));
const edited=(save,change)=>{const s=JSON.parse(encodeSave(save));change(s);return readSave(new Blob([JSON.stringify(s)]))};

const rules=introductions.map(([,rule])=>rule),debuts=new Map(introductions.filter(([n])=>n<=SETTLED));
// Past SETTLED the older boards still run, and they use what was taught before.
const now=Object.fromEntries(introductions.map(([n,r])=>[r,n])),before=Object.fromEntries(formerRules.map(([n,r])=>[r,n]));
const debut=(rule,level)=>level<=SETTLED?now[rule]:before[rule];
// Every board rule is introduced once. Permits belong to bosses, the printer to a shift.
const campaign=Object.keys(OBSTACLES).filter(k=>!['permit','printer'].includes(k));
assert.deepEqual(rules.slice().sort(),[...campaign,'cargo','seams','current','restore','portals','wind'].sort());
// Folds are their own idea, never on a rule's first level.
assert.deepEqual(Object.keys(foldLevels).sort(),Object.keys(FOLDS).sort());
for(const [id,level] of Object.entries(foldLevels)){
 assert(!debuts.has(level)&&level%10!==0);
 if(id!=='book')for(const [n] of introductions)assert(Math.abs(level-n)>=3,id+' crowds another idea');
}
assert(!debuts.has(AIR));

const limit=level=>level>SETTLED?4:level<18?1:level<=100?2:3;
const combos=new Map(),shapes=new Set(),counts=[],kinds=[];let shows=[];
for(let level=1;level<=SETTLED;level++){
 const page=CAMPAIGN[level-1],s=makeLevel(level),seen=boardRules(s),label='Level '+level+' ('+[...seen].join(', ')+')';
 if(level%10===1)kinds.push(new Set());for(const r of seen)kinds.at(-1).add(r);
 assert.equal(s.boss!==null,level%10===0,label);
 const review=s.boss!==null&&BOSSES[s.boss].rival;
 for(const rule of seen)assert(debut(rule,level)<=level||review&&rule==='tape',label+' uses '+rule+' early');
 if(level<=SETTLED){
  // Only this stretch's cast, and nobody else. Redline brings his own tape.
  const cast=castOf(level);assert(cast.length<=castSize(level));
  for(const rule of seen)assert(cast.includes(rule)||review&&rule==='tape',label+' has a stranger: '+rule);
 }
 if(page.fastener)assert(seen.size<=1,label);
 if(seen.size>limit(level)){assert(seen.size<=6,label);shows.push(level)}
 const fresh=debuts.get(level);
 if(fresh){
  assert.deepEqual([...seen].sort(),[fresh,...brings[fresh]||[]].sort(),label);
  assert(handy(s,fresh),label+' hides its new rule');
  const close=Object.entries(practice).filter(([n,rule])=>rule===fresh&&n>level&&n<=level+7).map(([n])=>+n);
  assert(close.length>=2,label+' needs practice');
  for(const n of close){
   const names=[...boardRules(makeLevel(n))].filter(r=>!brings[fresh]?.includes(r));
   assert(names.includes(fresh)&&names.length<=2,'Level '+n+' is a crowded practice');
  }
 }
 assert(s.goals.length<=3,label);assert(legalMoves(s).length>0,label);
 const combo=[page.recipe,page.shape,page.extra].join('/');
 // Levels 6–8 share one blank sheet and teach a power each.
 assert(!combos.has(combo)||level<9&&page.kind==='guided',label+' repeats level '+combos.get(combo));combos.set(combo,level);shapes.add(page.shape);
 counts.push(seen.size);
}
// Ten levels in a row stay with a handful of kinds.
for(const [i,k] of kinds.slice(0,SETTLED/10).entries())assert(k.size<=castSize(i*10+1)+1,'Levels '+(i*10+1)+' on use '+k.size+' kinds');
// From 1,001 on not three levels in a row of pieces to collect plus something to clear, unless one of them is a lesson.
for(let l=1003;l<=SETTLED;l++){
 const three=[l-2,l-1,l].map(n=>({kind:CAMPAIGN[n-1].kind,goals:makeLevel(n).goals.map(g=>g.kind)}));
 assert(three.some(t=>t.kind==='debut'||!t.goals.includes('color')||!t.goals.includes('obstacles')||t.goals.some(g=>!['color','obstacles'].includes(g))),'Three alike up to level '+l);
}
// Something else to do every time: never the same goals twice running, and plenty of kinds in any ten levels.
const jobs=Array.from({length:SETTLED},(_,i)=>{const s=makeLevel(i+1);return s.boss!==null?'boss':s.goals.map(g=>g.kind).sort().join()});
for(let l=15;l<=SETTLED;l++)assert.notEqual(jobs[l-1],jobs[l-2],'Level '+l+' asks for the same as the one before');
const variety=Array.from({length:SETTLED/10},(_,i)=>new Set(jobs.slice(i*10,i*10+10)).size);
assert(variety.slice(2).every(n=>n>=4)&&variety.slice(6).reduce((a,b)=>a+b,0)/(variety.length-6)>=6.4,'Too few kinds of goals: '+variety);
assert(jobs.filter(j=>j==='obstacles').length<=SETTLED*.075);
// Obstacles on a board are there to be cleared. From 301 on ten levels have one board at most that asks for colors only.
const twos=Array.from({length:(LASTING-300)/10},(_,i)=>301+i*10).filter(from=>jobs.slice(from-1,from+8).filter((j,k)=>/^color(,color)*$/.test(j)&&!CAMPAIGN[from+k-1].fastener).length>1);
assert(twos.length<=SETTLED*.01,'More than one board of colors only in the ten from '+twos);
// One deliberate showpiece in every fifty levels, made only of familiar rules.
for(const level of shows){
 assert(level>100&&level<=1000&&level%50===48,'Level '+level+' is too busy');
 for(const rule of boardRules(makeLevel(level)))assert(level-debut(rule,level)>=6,'Level '+level+' shows off '+rule+' too soon');
}
assert.equal(SHAPES.slice(0,100).filter(s=>!shapes.has(s.id)).length,0,'Every early layout has a case');

// A new player meets one new card at a time once the guided levels are over.
const met=new Set(['folds','intro']);
for(let level=1;level<=SETTLED;level++){
 const s=makeLevel(level),fresh=new Set(encounterKeys(s).filter(k=>!met.has(k)));
 if(newFold(level,{}))fresh.add('a fold');
 if(level>8&&level%10)assert(fresh.size<=1,'Level '+level+' explains '+[...fresh]);
 for(const k of fresh)if(k!=='a fold')met.add(k);
}

// Players keep the folds and the rules the older schedules gave them, and see no second card.
const stars=n=>Object.fromEntries(Array.from({length:n-1},(_,i)=>[i+1,2]));
const old=newSave({highest:19,seen:{crate:true},stars:stars(19)});
for(const id of ['book','copy','accordion','tear'])assert(old.seen['fold-'+id],id);
assert(!old.seen['fold-fusion']);
assert(foldOpen('copy',19,old.seen)&&!foldOpen('copy',11,old.seen)&&!foldOpen('fusion',100,old.seen));
for(const highest of [30,96,700,1300,1600]){
 // Somebody on the last release, whose tips were off or reset.
 const s=newSave({highest,seen:{'fold-book':true},stars:stars(highest)});
 for(const [id,n] of Object.entries(formerFolds[1]))assert.equal(foldOpen(id,highest,s.seen),n<=highest,id+' at '+highest);
 for(const [n,rule] of formerRules)assert.equal(!!s.seen[rule==='flap'?'fold':rule],n<highest,rule+' at '+highest);
 for(const [id,n] of Object.entries(foldLevels))if(formerFolds[1][id]<=highest&&id!=='book')assert.equal(newFold(n,s.seen),undefined);
 const back=await reload(s);assert.deepEqual(back.seen,s.seen);
 // Everything ahead of them that they already know arrives without a card.
 for(const [n,rule] of schedule)if(n>highest&&n<=SETTLED&&before[rule]<highest)assert(encounterKeys(makeLevel(n)).filter(k=>k!=='air').every(k=>s.seen[k]||['socket','fold','folds'].includes(k)||makeLevel(n).giftPower),'level '+n+' explains '+rule+' again');
}
// A new player gets the new pace, also after a reload at level 30.
const fresh=newSave();fresh.highest=30;keepFolds(fresh);
assert(!foldOpen('accordion',30,fresh.seen)&&foldOpen('tear',28,fresh.seen)&&!foldOpen('tear',27,fresh.seen)&&!foldOpen('copy',100,fresh.seen));
assert.equal(newFold(28,fresh.seen),'tear');assert(!fresh.seen.slime);
// A jump to a later chapter without playing teaches nothing.
assert(!newSave({highest:500,stars:{}}).seen.foil);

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
const idle=RECIPES.filter(r=>r.id!=='benefits'&&!recipes.has(r.id)).map(r=>r.id);
// The boards that teach a rule after SETTLED come with it, and a few spare scenes are kept for then.
const waiting=new Set(introductions.filter(([n])=>n>SETTLED).map(([,rule])=>'only-'+rule));
assert(idle.every(id=>waiting.has(id)||id.startsWith('s-'))&&idle.filter(id=>!waiting.has(id)).length<=3,'Every assignment has a case: '+idle);

// Small casts must not feel small: no pair of rules carries more than three of ten boards.
for(let from=1001;from<=SETTLED;from+=10){
 const pairs={};for(let l=from;l<from+10;l++){const r=[...boardRules(makeLevel(l))].sort();r.forEach((a,i)=>r.slice(i+1).forEach(b=>{pairs[a+' '+b]=(pairs[a+' '+b]||0)+1}))}
 for(const [k,n] of Object.entries(pairs))assert(n<=(k==='cargo pod'?6:3),'Levels '+from+' on show '+k+' '+n+' times');
}
// Nobody who has just learned to swipe gets three orders at once.
for(let l=1;l<16;l++)assert(makeLevel(l).goals.length<=2,'Level '+l+' asks for three things');

// Results of 200 plays per level, written by curve-report.mjs. Chance alone moves a win rate by
// three points or so, so each level gets a margin and the averages do not.
const lines=readFileSync(new URL('./docs/learning-curve.csv',import.meta.url),'utf8').trim().split('\n'),fields=lines[0].split(',');
const played=lines.slice(1).map(line=>Object.fromEntries(line.split(',').map((v,i)=>[fields[i],Number.isNaN(+v)?v:+v])));
assert.equal(played.length,SETTLED);
const quick=r=>!!CAMPAIGN[r.level-1].fastener;
const average=(list,key)=>list.reduce((n,r)=>n+r[key],0)/list.length;
// A boss row mixes players who block with players who do not. Those who block finish early, so the middle
// of all wins leaves more moves than one kind of player would.
const spare=r=>target(r.level,r.kind,quick(r)).left*100+(r.kind==='boss'?8:0);
// Set by hand from full careers, where a player has coworkers, equipment and streak powers. The simple player
// of this table has none of that, so docs/careers.csv judges these levels. See sim/measure.mjs.
const byCareer=new Set([49,53,59,65,74,75,89,96,99,109,119,138,154,166,169,185,209,214,218,223,235,253,256,266,268,276,279,289]);
const careers=readFileSync(new URL('./docs/careers.csv',import.meta.url),'utf8').trim().split('\n').slice(1).map(l=>l.split(',')).map(([level,kind,moves,plays,win,,slow])=>({level:+level,kind,moves:+moves,plays:+plays,win:+win,slow:+slow}));
assert.equal(careers.length,260);
for(const r of careers){
 const label='Level '+r.level+' ('+r.win+'% of first tries in careers)',[low,high]={tough:[58,93],boss:[68,98]}[r.kind]||[74,100];
 assert.equal(r.moves,makeLevel(r.level).moves,label+' needs new careers');assert(r.plays>=80);assert(r.win>=low&&r.win<=high,label);
 // One unlucky player in a few hundred is chance, two in a hundred are not.
 assert(r.slow<=1.5,label+' takes '+r.slow+'% more than five tries');
}
for(const [kind,low,high] of [['tough',72,83],['plain',88,95],['boss',79,89]])assert((n=>n>=low&&n<=high)(average(careers.filter(r=>r.kind===kind),'win')),kind+' levels in careers');
assert(average(careers,'slow')<=.3,'Too many players need more than five tries');
let wide=0;const swingy=[];
for(const r of played){
 const label='Level '+r.level+' ('+r.win_percent+'% wins, '+r.median_moves_left+' moves left)',plan=target(r.level,r.kind,quick(r));
 // Boss rows are played with a coworker's skill, see tune-bosses.mjs. Their place is 75 to 88 in a hundred.
 const aim=r.kind==='boss'&&r.level>10?{...plan,low:.75,high:.88}:plan;
 assert.equal(r.moves,makeLevel(r.level).moves,label+' needs new plays');assert.equal(r.kind,CAMPAIGN[r.level-1].kind);assert(r.plays>=200);
 // The floor for everybody, also where careers decide: this player has no streak, no coworker and no tools.
 if(r.level>20&&r.level<=SETTLED)assert(r.win_percent>=55,label+' leans on powers too much');
 if(byCareer.has(r.level))continue;
 assert(r.win_percent>=50,label);
 assert(r.win_percent>=aim.low*100-9&&r.win_percent<=aim.high*100+9,label);
 // After a boss two easy ones, up to level 100. The ramp of 11-19 has its own numbers.
 if(r.level>10&&r.level<=100&&[1,2].includes(r.level%10))assert(r.win_percent>=89,label+' should be easy');
 // A few boards win in bursts. No budget gives them both a fair win rate and a close finish.
 if(r.left_share_percent>spare(r)+12)swingy.push(r.level);
 if(r.win_percent<aim.low*100-5||r.win_percent>aim.high*100+5||r.left_share_percent>spare(r)+6)wide++;
}
assert(swingy.length<=SETTLED/100,'Too many wins with moves to burn: '+swingy);
assert(wide<=SETTLED/20,wide+' levels are well outside their range');
for(const [kind,low,high,left] of [['debut',89,96,30],['practice',89,96,30],['opener',89,96,30],['rest',89,96,30],['build',78,88,21],['peak',64,76,16],['climb',69,81,18],['talk',79,91,22],['gift',89,96,30],['boss',71,83,20],['hard',54,66,15]]){
 const group=played.filter(r=>r.level>40&&r.kind===kind&&!quick(r)),win=average(group,'win_percent');
 assert(win>=low&&win<=high,kind+' levels average '+win);
 assert(average(group,'left_share_percent')<=left,kind+' levels leave too many moves');
}
assert(average(played.filter(r=>r.level>40&&!quick(r)),'close_win_percent')>=35,'Most finishes should be close');
assert(played.filter(r=>r.level>20&&r.moves<10&&!quick(r)).length<=SETTLED*.06,'Too many very short levels');

// Obstacles have to last. From 301 on most of them do until the end of a won game, and hardly any is an opening act.
const lasting=played.filter(r=>r.level>300&&r.level<=LASTING&&r.kind!=='boss'&&!quick(r)&&r.obstacles_done_percent>0&&r.colors_done_percent>0),share=f=>lasting.filter(f).length/lasting.length;
assert(lasting.length>(LASTING-300)*.45);assert(share(r=>r.obstacles_done_percent>=60)>=.75,'The obstacles are gone too soon');
{const n=share(r=>r.obstacles_last_percent>=50);assert(n>=.3&&n<=.58,'Boards should end on an obstacle about as often as on a piece: '+n)}assert(share(r=>r.obstacles_done_percent<40)<=.08,'Too many opening acts');

const tally=a=>[0,1,2,3,4,5,6,7].map(n=>a.filter(x=>x===n).length).join(' ');
const later=counts.splice(1000);
console.log('Learning curve: '+rules.length+' rules, '+shows.length+' showpieces. Kinds per ten levels up to '+SETTLED+': '+kinds.slice(0,SETTLED/10).map(k=>k.size).join(' '));
console.log('Boards that still leave too many moves: '+swingy.join(', '));
console.log('Boards with 0–7 rules, 1–1,000: '+tally(counts)+'. From 1,001: '+tally(later)+'.');
