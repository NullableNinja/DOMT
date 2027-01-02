// A free shuffle is a rearrangement, with no turn, refill or scoring side effects.
import {keepFolds} from './dist/curriculum.mjs';
import assert from 'node:assert/strict';
import {
 canShuffle,shuffleBoard,makeLevel,findMatches,legalMoves,move,extendBoard,
 suggest,bookFolds,OBSTACLES,POWER_RULES,powerLesson,guardianClock
} from './dist/engine.mjs';
import {init,prepBoard} from './dist/progress.mjs';
import {encodeSave,readSave} from './dist/transfer.mjs';
import {bonusBoard} from './dist/bonus.mjs';
import {shiftBoard,SHIFTS} from './dist/shifts.mjs';
import {combinationBoard} from './dist/training.mjs';

const immobile=new Set(['glue','staple','tape','lanyard','frost']);
const indices=b=>b.tiles.map((_,i)=>i);
const unchanged=(s,permutation)=>{
 for(const [i,source] of permutation.entries()){
  const t=s.tiles[i];
  if(!s.mask[i]||!t||t.p||t.cargo||immobile.has(s.obstacles[i]?.type))assert.equal(source,i);
  if(source!==i)assert.notEqual(t.c,s.tiles[source].c);
 }
};
function blocked(s){
 const {valid,state,permutation}=shuffleBoard(s);
 assert.equal(valid,false);assert.equal(state,s);
 assert.deepEqual(permutation,indices(s));
}
let minimum=Infinity,shuffled=0,pinned=0;
function exercise(b){
 const before=structuredClone(b),identity=indices(b);
 assert.equal(canShuffle(b),true);
 const result=shuffleBoard(b),{valid,state,permutation}=result;
 assert.ok(valid,'No shuffle on case '+b.level);
 assert.deepEqual(b,before,'Mutated original board');
 assert.deepEqual(result,shuffleBoard(before),'Inconsistent after reloading');
 assert.deepEqual([...permutation].sort((a,b)=>a-b),identity);
 assert.notDeepEqual(permutation,identity);
 unchanged(before,permutation);
 assert.deepEqual(state.tiles,permutation.map(i=>before.tiles[i]));
 assert.deepEqual(state,{...before,tiles:state.tiles,shuffleUsed:true,events:[],changedHazards:[]});
 if(before.boss!=null)assert.deepEqual(guardianClock(state),guardianClock(before));
 assert.equal(findMatches(state).length,0);
 const choices=legalMoves(state).filter(({a,b})=>a!==b&&!state.tiles[a].p&&!state.tiles[b].p);
 assert.ok(choices.length,'No ordinary match available on case '+b.level);
 minimum=Math.min(minimum,choices.length);
 assert.equal(canShuffle(state),false);blocked(state);
 const {a,b:target}=choices[0];
 const next=move(state,a,target,{record:false});
 assert.ok(next.valid&&next.state.shuffleUsed);blocked(next.state);
 shuffled++;
 return state;
}

const guided=[1,2,6,7,8];
for(let n=1;n<=1000;n++){
 let b=makeLevel(n);
 if(guided.includes(n)){
  assert.equal(canShuffle(b),false);blocked(b);
  const {a,b:target,power}=b.opening;
  b=move(b,a,target,{record:false}).state;
  if(power){
   b.followUp=target;
   assert.equal(canShuffle(b),false);blocked(b);
   b=move(b,target,target,{record:false}).state;
  }
 }
 if(b.status==='playing'){
  exercise(b);
  if(b.fold||b.tiles.some(t=>t?.p||t?.cargo)||b.obstacles.some(o=>immobile.has(o?.type)))pinned++;
 }
}
console.log(shuffled,'campaign shuffles including',pinned,'cases with fixed pieces or closed pockets. Fewest ordinary swaps',minimum);
for(const n of [1001,1010,1735,150017,99999999,100000000])exercise(makeLevel(n));

const mixed=makeLevel(5,0,{shape:'full-sheet',recipe:'first'});
let k=0;
for(const type of immobile)mixed.obstacles[k++]={type,hp:OBSTACLES[type].hp,goal:false};
for(const p of Object.keys(POWER_RULES))mixed.tiles[k++].p=p;
mixed.tiles[k++]={c:-1,p:null,cargo:true};
mixed.obstacles[k]={type:'slime',hp:1,goal:true};
mixed.charge=7;mixed.score=1234;mixed.turn=6;mixed.events=[{type:'extra-move'}];
exercise(mixed);
const folded=makeLevel(5),[a,b]=bookFolds(folded)[0];
const afterFold=move(folded,a,b,{book:true}).state;
assert.ok(afterFold.foldUsed);exercise(afterFold);
for(const n of [30,50,300,660,1000]){
 let s=makeLevel(n);
 for(let turn=0;turn<3&&s.status==='playing';turn++){
  const {a,b}=suggest(s);s=move(s,a,b,{record:false}).state;
 }
 if(s.status==='playing')exercise(s);
}

// No ordinary move exists here. Check that auto-recovery is still free
// regardless of prior use of the optional shuffle and the remaining moves.
for(const used of [false,true]){
 const end=makeLevel(5);
 end.tiles=end.tiles.map((_,i)=>({c:(Math.floor(i/end.n)*2+i%end.n)%end.colors,p:null}));
 assert.equal(legalMoves(end).length,0);
 end.status='lost';end.moves=0;end.shuffleUsed=used;
 const restored=extendBoard(end);
 assert.ok(legalMoves(restored).length>0);
 assert.equal(canShuffle(restored),!used);assert.equal(restored.shuffleUsed,used);
}
const sample=makeLevel(5);
for(const extra of [{status:'won'},{status:'lost'},{moves:0},{lab:true},{custom:true},{day:0},{followUp:0},{shuffleUsed:true}]){
 const s={...sample,...extra};assert.equal(canShuffle(s),false);blocked(s);
}
for(const special of [powerLesson('row'),combinationBoard(['plane','row']),bonusBoard(1),...Object.keys(SHIFTS).map(id=>shiftBoard(id))]){
 assert.equal(canShuffle(special),false);blocked(special);
}
const tight=makeLevel(5,0,{shape:'full-sheet',recipe:'first'});
for(let i=2;i<tight.tiles.length;i++)tight.tiles[i].p='prism';
tight.tiles[0].c=0;tight.tiles[1].c=1;
blocked(tight);assert.ok(!tight.shuffleUsed);
tight.tiles[1].c=0;assert.equal(canShuffle(tight),false);blocked(tight);

const settings={theme:'dark',music:true,sound:true,motion:true,haptic:true,training:true,hints:true,musicVolume:40,soundVolume:72};
const save=init({coins:180,highest:1,stars:{},streak:0,companions:{0:1},equipped:0,boosts:{cut:3,cross:3,prism:2},settings,mode:'journey',journey:null,certified:{},finds:{},records:{}});
const config=n=>prepBoard(save,Object.assign(makeLevel(n),{partner:0,uses:0,charge:0}));
const roundTrip=s=>readSave(new Blob([encodeSave(s)]));
save.highest=5;save.journey=config(5);
const legacy=JSON.parse(encodeSave(save));
delete legacy.mastery;delete legacy.journey.shuffleUsed;
const resumed=await readSave(new Blob([JSON.stringify(legacy)]));
assert.equal(canShuffle(resumed.journey),true);
save.seen={shuffle:true};save.highest=1001;save.stamps={};save.mastery={};
for(let n=1;n<=1000;n++){
 save.stars[n]=3;save.bests[n]=5000;save.mastery[n]=true;
 if(n%10===0){
  for(const mark of [3,6,10])save.milestones[n/10-1+'-'+mark]=true;
  save.stamps[n/10]=5200;
 }
}
save.pin=100;
// Loading a save from before the learning curve records the folds it already had.
keepFolds(save);
save.journey=exercise(config(1001));
save.replay=exercise(config(1000));
save.replay.masteryCount=7;save.replay.masteryAward=true;
save.bonus=bonusBoard(100);
const restored=await roundTrip(save);
assert.deepEqual(restored,save);
assert.ok(!canShuffle(restored.journey)&&!canShuffle(restored.replay));
for(const edit of [
 s=>s.journey.shuffleUsed='yes',s=>s.bonus.shuffleUsed=true,s=>s.seen.shuffle=0,
 s=>s.milestones['1000-3']=true,s=>s.milestones['99-7']=true,
 s=>s.mastery[10001]=true,s=>s.mastery[5]=0,s=>s.mastery=null,
 s=>s.bonus.masteryCount=4,s=>s.journey.masteryAward='yes',s=>s.journey.masteryCount=-1,
 s=>s.journey.masteryCount=1000001
]){
 const malformed=structuredClone(save);
 edit(malformed);assert.throws(()=>encodeSave(malformed));
}
console.log('Verified shuffle state, practice restrictions, locked pieces, automatic rescue, legacy saves and transfers through chapter 100.');
