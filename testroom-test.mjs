import assert from 'node:assert/strict';
import {trials,tests,filterTrials,testRoom,rows,newTrial,categories} from './dist/testroom.mjs';
import {concepts,afterConceptMove} from './dist/futures.mjs';
import {afterPaydayMove,filePayday} from './dist/payday.mjs';
import {milestones,planView} from './dist/roadmap.mjs';
import {legalMoves,move,shuffleBoard,bookFolds,findMatches,suggest,makeLevel} from './dist/engine.mjs';
import {describeGoals} from './dist/objectives.mjs';
import {init,today,prepBoard,finishBoard,recordMove} from './dist/progress.mjs';
import {COMP} from './dist/office.mjs';
import {encodeSave,readSave} from './dist/transfer.mjs';
assert.equal(milestones.length,36);
assert.equal(milestones.at(-1).level,9751);
assert(milestones.every(({level},i)=>level===1001+i*250));
assert(concepts.every(c=>milestones.some(m=>m.level===c.level)&&tests.has('future-'+c.id)));
for(const markup of [testRoom('All','all',{}),rows(trials,()=>'',{}),planView(concepts)])
 assert.doesNotMatch(markup,/undefined|NaN|\[object Object\]/);
assert.equal(tests.size,trials.length);
assert.deepEqual(trials.slice(0,3).map(t=>t.id),['shuffle','super-confetti','payday']);
assert.match(testRoom('All','all',{}),/data-action="book-demo"/);
assert.equal(filterTrials('Powers','win streak','all',{})[0].id,'super-confetti');
assert.equal(filterTrials('Bonuses','coin room','all',{})[0].id,'payday');
const powered=newTrial('super-confetti');
assert.equal(powered.superConfetti,true);
const {a,b,power}=powered.demoMove;
assert.equal(powered.tiles[a].p,power);
assert.equal(power,'prism');
for(const [x,y] of [[a,b],[b,a],[a,a]]){
 const result=move(powered,x,y);
 assert.equal(result.state.status,'won');
 const waves=result.frames.filter(f=>f.kind==='clear');
 assert.equal(waves.length,2);
 assert.equal(waves[0].state.goals[0].done,14);
 assert.equal(waves[0].state.goals[1].done,0);
 assert.equal(waves[1].encore,true);
 assert.equal(waves[1].state.goals[1].done,14);
}
assert.equal(filterTrials('All','slime','all',{})[0].id,'obstacle-slime');
assert.deepEqual(filterTrials('All','','review',{shuffle:{fun:true,clear:false}}).map(t=>t.id),['shuffle']);
assert.equal(filterTrials('All','','unrated',{shuffle:{fun:false,clear:false}}).length,trials.length-1);
assert.equal(filterTrials('Mixes','rocket plane','all',{}).length,4);
const inventory=init({mode:'trial',highest:35,stars:{},equipped:0,companions:{0:1},boosts:{cut:1,cross:1,prism:1},settings:{theme:'dark',soundVolume:60,musicVolume:40},coins:20,streak:0,journey:makeLevel(35)});
today(inventory);prepBoard(inventory,inventory.journey);
const before=encodeSave(inventory);
let practice=newTrial('payday');
assert.equal(practice.payday,1);
assert.equal(practice.moves,6);
assert.equal(practice.tiles[practice.demoMove.a].p,'bomb');
assert.equal(practice.tiles[practice.demoMove.b].p,'row');
for(let turn=1;turn<=6;turn++){
 const m=turn===1?practice.demoMove:legalMoves(practice)[0];
 const r=move(practice,m.a,m.b);
 assert.ok(r.valid&&afterPaydayMove(practice,r.state,r.frames,m.a,m.b));
 assert.equal(r.state.loot,practice.loot+r.frames.reduce((sum,f)=>sum+(f.coinValue||0),0));
 practice=r.state;
 assert.ok(practice.loot>0);
 assert.equal(practice.status,turn===6?'won':'playing');
}
assert.equal(filePayday(inventory,practice),false);
assert.equal(encodeSave(inventory),before);
for(const t of trials){
 assert(categories.includes(t.group)&&t.name&&t.tip&&/^[a-z0-9-]+$/.test(t.id),t.id);
 const s=newTrial(t.id);
 assert.deepEqual(s,newTrial(t.id));
 assert(s.status==='playing'&&s.moves>0&&legalMoves(s).length>0&&!findMatches(s).length,t.id);
 assert(describeGoals(s).length&&COMP[s.partner],t.id);
 let r;
 if(t.id==='shuffle')r=shuffleBoard(s);
 else if(t.group==='Staff'){
  const c=COMP[s.partner];assert.equal(s.charge,c.cost);
  const i=s.tiles.findIndex((t,i)=>t&&move(s,i,i,{booster:c.tool,record:false}).valid);r=move(s,i,i,{booster:c.tool});
 }else if(s.practiceFold){
  const [a,b]=bookFolds(s,s.practiceFold)[0];r=move(s,a,b,{book:s.practiceFold});
 }else{
  const {a,b}=s.demoMove||legalMoves(s)[0];r=move(s,a,b);
  if(s.concept)afterConceptMove(s,r.state,r.frames);
  if(s.payday)assert.ok(afterPaydayMove(s,r.state,r.frames,a,b));
  if(s.combinationDemo)assert.equal(r.state.status,'won',t.id)
 }
 assert(r.valid,t.id);
 inventory.trial=r.state;inventory.trial.status='won';finishBoard(inventory,inventory.trial);
 assert.equal(encodeSave(inventory),before,t.id);
}
for(const mode of ['journey','replay']){
 inventory.mode=mode;
 let s=inventory[mode]=makeLevel(35);s.partner=0;s.uses=0;prepBoard(inventory,s);
 while(s.status==='playing'){
  const m=suggest(s),r=move(s,m.a,m.b);s=inventory[mode]=r.state;
  recordMove(inventory,s,r.frames);
 }
 assert.equal(s.status,'won');assert.equal(s.masteryCount,2);
 finishBoard(inventory,s);assert.equal(!!s.masteryAward,mode==='journey');
 assert.equal(inventory.mastery[35],true);assert.equal(finishBoard(inventory,s),false);
 const restored=await readSave(new Blob([encodeSave(inventory)]));assert.equal(restored.mastery[35],true)
}
console.log('All '+trials.length+' scenarios start, accept an action and reset deterministically. Verified sandbox isolation, filters, upcoming pitches, replay and one-time seal rewards.');
