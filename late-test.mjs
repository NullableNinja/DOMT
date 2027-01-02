// Independent no-tool clear route for the new chapters, plus the unlock schedule.
import {bossAt} from './dist/boss-order.mjs';
import assert from 'node:assert/strict';
import {CAMPAIGN, CAMPAIGN_LENGTH, SHAPES, NEW_LAYOUTS, endlessPage} from './dist/level-catalog.mjs';
import {makeLevel,bookFolds,findMatches,legalMoves,move,suggest} from './dist/engine.mjs';
import {describeGoals,remaining} from './dist/objectives.mjs';
import {SETTLED} from './dist/arrivals.mjs';
import {jobOf} from './fun-levels.mjs';

assert.ok([3000,4000,5000,6000,7000].includes(CAMPAIGN_LENGTH));
assert.equal(SHAPES.length,CAMPAIGN_LENGTH/50+80);
assert.equal(new Set(SHAPES.map(s=>s.id)).size,CAMPAIGN_LENGTH/50+80);
assert.equal(Object.keys(NEW_LAYOUTS).length,CAMPAIGN_LENGTH/50+2);
// Three Night Train sheets and one of First Drafts came out the same as older ones. Their boards are measured, so they stay.
const twins=['dog-ear','torn-corner','signal-lamp','union-badge','station-clock','smudges-lantern','platform-bench','wooden-type'];
for(const [level,id] of Object.entries(NEW_LAYOUTS)){
 assert.equal(CAMPAIGN.findIndex(c=>c.shape===id)+1,+level);
 const mask=SHAPES.find(s=>s.id===id);
 assert.equal(mask.mask.length,81);
 assert.equal(new Set(mask.rows.map(s=>s.length)).size,1);
 assert.ok(mask.rows.every(row=>/^[01]{9}$/.test(row)));
 assert.equal(SHAPES.filter(s=>s.rows.join('')===mask.rows.join('')).length,twins.includes(id)?2:1,id);
}
const profile=c=>[c.recipe,c.shape,c.extra].join('/');
const previous=new Set(CAMPAIGN.slice(0,300).map(profile));
const first=previous.size;
for(let k=300;k<CAMPAIGN_LENGTH;k+=10){
 const chapter=CAMPAIGN.slice(k,k+10);
 assert.equal(new Set(chapter.map(c=>c.shape)).size,10,'Repeated shape at '+(k+1));
 // Small casts use a scene again: three times in ten at most, always on another shape, and never for the
 // same job on two levels running, except from a lesson to its practice.
 const uses=Math.max(...chapter.map(c=>chapter.filter(x=>x.recipe===c.recipe).length));
 assert.ok(uses<=(k<SETTLED?3:1),'Repeated recipe at '+(k+1));
 if(k<SETTLED)for(let i=1;i<10;i++)assert.ok(chapter[i].recipe!==chapter[i-1].recipe||chapter[i].kind==='practice'||
  jobOf(makeLevel(k+i))!==jobOf(makeLevel(k+1+i)),'The same job twice at '+(k+1+i));
 for(const c of chapter){
  assert.ok(!previous.has(profile(c)),'Duplicate '+profile(c));
  previous.add(profile(c));
 }
}
assert.equal(previous.size-first,CAMPAIGN_LENGTH-300);
for(const level of [301,308,320,389,601,800,909,999]){
 for(const variant of [0,1,321]){
  const overtime=makeLevel(level,variant,{overtime:true}),layout=endlessPage(level,variant);
  assert.equal(overtime.shape,layout.shape);
  assert.equal(overtime.recipe,layout.recipe);
 }
}
console.log('Every debut, chapter and distinct layout and rule combinations, and Overtime isolation passed.');
// FIRST=3001 LAST=3250 plays only those.
const from=+process.env.FIRST||301,to=+process.env.LAST||CAMPAIGN_LENGTH;
let min=Infinity,max=0,bosses=0,second=0,marked=0,shortest=Infinity,longest=0;
for(let level=from;level<=to;level++){
 let s=makeLevel(level);
 assert.deepEqual(s,makeLevel(level));
 assert.equal(s.boss!==null,level%10===0);
 if(s.boss!==null)assert.equal(s.boss,bossAt(level));
 assert.ok(bookFolds(s).length,'No opening fold at '+level);
 assert.ok(describeGoals(s).length<=3);
 let secondAttack=false,warned=false;
 while(s.status==='playing'){
  assert.equal(findMatches(s).length,0,'Free match '+level);
  const action=suggest(s);
  assert.ok(action&&legalMoves(s).some(m=>m.a===action.a&&m.b===action.b),'Illegal hint at '+level);
  const {valid,state,frames}=move(s,action.a,action.b);
  assert.ok(valid);
  if(s.phase===2&&frames.some(f=>f.kind==='attack'))secondAttack=true;
  if(state.phase===2&&state.aims?.length)warned=true;
  s=state;
 }
 assert.equal(s.status,'won','Hint loss at '+level);
 if(s.boss!==null){
  second+=secondAttack;marked+=secondAttack||warned;
  bosses++;
 }
 assert.ok(describeGoals(s).every(g=>remaining(g)===0),'Wrong goal count at '+level);
 // The hint must win with a move to spare. Finishes past the opening levels are close on purpose.
 assert.ok(s.moves>=1,'Narrow solution at '+level);
 shortest=Math.min(shortest,s.turn);longest=Math.max(longest,s.turn);
 min=Math.min(min,s.moves);max=Math.max(max,s.moves);
 if(level%100===0)console.log('Checked through case '+level);
}
// A perfect player sometimes ends the fight on the move that answers the phase two marks.
if(bosses>20){assert.ok(marked>=bosses*.93,'Phase two is over too soon: '+marked+' of '+bosses);assert.ok(second>=bosses*.7,'Too few second strikes: '+second+' of '+bosses)}
assert.equal(bosses,Math.floor(to/10)-Math.floor((from-1)/10));
assert.ok(makeLevel(300).finale&&makeLevel(1000).finale&&makeLevel(2000).finale&&makeLevel(3000).finale&&!makeLevel(1010).finale);
console.log((to-from+1)+' no-tool hint routes won, including '+bosses+' two-phase fights. '+shortest+'–'+longest+' turns, '+min+'–'+max+' moves to spare.');
