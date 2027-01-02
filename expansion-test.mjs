// Run with node expansion-test.mjs. Optional argument is the JSON from
// node balance-test.mjs 200 /tmp/benefits.json 1001 2000
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {CAMPAIGN,CAMPAIGN_LENGTH,SHAPES,NEW_LAYOUTS,endlessPage} from './dist/level-catalog.mjs';
import {move,suggest,makeLevel,shuffleBoard,legalMoves,findMatches} from './dist/engine.mjs';
import {CHAPTERS,init,prepBoard,finishBoard} from './dist/progress.mjs';
import {REGIONS,VOLUMES,bossFor} from './dist/office.mjs';
import {describeGoals,scenarioName} from './dist/objectives.mjs';
import {fasteners} from './dist/fasteners.mjs';
import {conceptMarks,conceptStatus} from './dist/futures.mjs';
import {PACE} from './dist/pace.mjs';
import {readSave,encodeSave} from './dist/transfer.mjs';
import {theaterSample} from './dist/overtime.mjs';
import {aimOf} from './tune-levels.mjs';
import {benefitsScenes} from './dist/benefits-story.mjs';
assert.ok([3000,4000,5000,6000,7000].includes(CAMPAIGN_LENGTH));
assert.equal(SHAPES.length,CAMPAIGN_LENGTH/50+80);
assert.equal(new Set(benefitsScenes.map(s=>s.line)).size,100);
assert.equal(new Set(benefitsScenes.map(s=>s.remark)).size,100);
assert.equal(CAMPAIGN.slice(0,2000).filter(b=>b.fastener).length,200);
assert.equal(PACE.length,CAMPAIGN_LENGTH);
assert.equal(VOLUMES.length,CAMPAIGN_LENGTH/50);
assert.equal(CHAPTERS.length,CAMPAIGN_LENGTH/10);
assert.equal(REGIONS.length,CAMPAIGN_LENGTH/10);
assert.equal(makeLevel(1000).finale,true);
assert.equal(makeLevel(2000).finale,true);
assert.match(bossFor(makeLevel(2000)).ability,/ribbons/);
const profile=init({highest:1,stars:{},mode:'journey',coins:0,boosts:{cut:0,cross:0,prism:0},equipped:0,settings:{theme:'dark',musicVolume:40,soundVolume:72}});
const roundtrip=save=>readSave(new Blob([encodeSave(save)]));
let count=0;
for(let level=1001;level<=2000;level++){
 const casePlan=CAMPAIGN[level-1];
 assert.ok(Number.isInteger(PACE[level-1])&&PACE[level-1]>0);
 if(level%50===1)assert.equal(casePlan.shape,NEW_LAYOUTS[level]);
 if(level%10===0){
  const page=level/10-1;
  assert.equal(bossFor(makeLevel(level)).defeat,CHAPTERS[page].end);
  assert.doesNotMatch(theaterSample(page,i=>String(i)),/NaN|undefined/);
 }
 if(!casePlan.fastener)continue;
 const i=Object.keys(fasteners).indexOf(casePlan.fastener);
 assert.ok(level>=1001+250*i);
 if(level===1001+i*250)assert.equal(casePlan.extra,'');
 const s=makeLevel(level);
 const [g]=describeGoals(s);
 assert.equal(g.kind,'concept');assert.ok(g.detail);
 assert.equal(s.concept.id,casePlan.fastener);
 assert.equal(scenarioName(s),fasteners[casePlan.fastener].name);
 assert.ok(s.concept.spots.every(j=>s.mask[j]));
 assert.ok(s.concept.spots.some(j=>conceptMarks(s,j).includes(' active')));
 assert.ok(conceptStatus(s));
 const afterShuffle=shuffleBoard(s);
 assert.ok(afterShuffle.valid);
 assert.deepEqual(afterShuffle.state.concept,s.concept);
 assert.equal(findMatches(afterShuffle.state).length,0);
 profile.highest=level;
 let b=profile.journey=prepBoard(profile,{...s,partner:0,uses:0});
 let tried=false;
 while(b.status==='playing'){
  const action=suggest(b);
  const raw=move(b,action.a,action.b,{record:false}),full=move(b,action.a,action.b);
  assert.equal(full.valid,true);assert.deepEqual(full.state,raw.state);assert.deepEqual(full.frames.at(-1).state.concept,raw.state.concept);
  profile.journey=b=full.state;
  if(b.status==='playing'&&(!tried||b.goals[0].done)){
   const copy=(await roundtrip(profile)).journey;
   assert.deepEqual(copy.concept,b.concept);
   assert.deepEqual(copy.goals,b.goals);
   assert.deepEqual(copy.tiles,b.tiles);
   assert.deepEqual(suggest(copy),suggest(b));tried=true;
  }
 }
 assert.equal(b.status,'won',String(level));assert.ok(b.moves>=3);
 assert.ok(finishBoard(profile,b));assert.ok(!finishBoard(profile,b));
 const restored=await roundtrip(profile);
 assert.equal(restored.journey.status,'won');assert.deepEqual(restored.journey.concept,b.concept);
 assert.equal(restored.highest,level+1);count++;
}
// Before this expansion, 1001–2000 were generated. Do not replace a player's
// live board just because today's level catalog now has a different recipe.
for(const level of [1001,1010,1251,1501,1751,2000,2001,3001,10000]){
 const original=makeLevel(level,5,{overtime:true}),spec=endlessPage(level,5);
 assert.equal(original.shape,spec.shape);
 assert.equal(original.recipe,spec.recipe);
 if(level>CAMPAIGN_LENGTH)assert.deepEqual(original,makeLevel(level,5));
 const {a,b}=legalMoves(original)[0];
 profile.highest=level;
 profile.journey=prepBoard(profile,{...original,partner:0,uses:0});
 profile.journey=move(profile.journey,a,b,{record:false}).state;
 if(profile.journey.status!=='playing')finishBoard(profile,profile.journey);
 const copy=(await roundtrip(profile)).journey;
 assert.deepEqual(copy.tiles,profile.journey.tiles);
 assert.equal(copy.concept,undefined);
 assert.equal(copy.shape,spec.shape);
 assert.equal(copy.moves,profile.journey.moves);
}
console.log(count+' fastener wins, action frame parity, saved progress, old endless boards and chapter continuity verified.');
if(process.argv[2]){
 const cases=JSON.parse(readFileSync(process.argv[2]));
 assert.equal(cases.length,1000);
 let wins=0;
 const off={win:[],left:[],close:[]};
 for(const [i,item] of cases.entries()){
  const n=1001+i;
  assert.equal(item.level,n);assert.equal(item.moves,makeLevel(n).moves+2);
  assert.equal(item.rows.length,200);
  const scores=item.rows.map(r=>r[0]);
  const times=item.rows.map(r=>r[2]).sort((a,b)=>a-b);
  assert.equal(PACE[n-1],Math.round(times[99]));
  // These players never took part in setting the budgets.
  const aim=aimOf(n),left=item.rows.filter(r=>r[0]).map(r=>item.moves-r[3]).sort((a,b)=>a-b),rate=left.length/200;
  assert.ok(rate>=.5,'Under half won '+n);
  if(rate<aim.min-.05||rate>aim.max+.05)off.win.push(n);
  if(left[(left.length-1)>>1]/item.moves>aim.left+.05)off.left.push(n);
  if(aim.close&&left.filter(k=>k<=3).length/left.length<.3)off.close.push(n);
  wins+=scores.filter(Boolean).length;
 }
 console.log('Levels outside their range:',JSON.stringify(off));
 // Half of the boards with too many moves left are short rests, which swing more.
 for(const [key,most] of Object.entries({win:100,left:160,close:100}))assert.ok(off[key].length<=most,'Too many levels miss on '+key);
 assert.ok(wins/200000>.78&&wins/200000<.83,'Win rate drifted');
 console.log(wins+'/200000 visible-board wins. Timing and move limits match the shipped deals.');
}
