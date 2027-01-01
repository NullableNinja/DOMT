import assert from 'node:assert/strict';
import {makeLevel,move,guardianClock,findMatches,legalMoves} from './dist/engine.mjs';

function sheet(variant=0,boss=false){
 const s=makeLevel(10,variant,{shape:'full-sheet',recipe:'first',boss});
 s.superConfetti=true;
 return s;
}
function mostCommon(s,except=-1){
 const counts=Array.from({length:s.colors},(_,c)=>c===except?0:s.tiles.filter(t=>t?.c===c).length);
 return counts.indexOf(Math.max(...counts));
}
function check(s,a,b,options={},firstColor=mostCommon(s)){
 const before=structuredClone(s);
 const {valid,state,frames}=move(s,a,b,options);
 assert.ok(valid);
 assert.deepEqual(s,before);
 assert.equal(frames.filter(f=>f.encore).length,1);
 const index=frames.findIndex(f=>f.encore);
 const settled=frames[index-1].state,burst=frames[index],fx=burst.powerFX[0];
 assert.equal(burst.kind,'clear');
 assert.equal(fx.type,'prism');
 assert.equal(fx.encore,true);
 assert.equal(frames[index-1].kind,'fall');
 assert.equal(findMatches(settled).length,0);
 assert.equal(frames[index+1].kind,'fall');
 const full=firstColor===null;
 if(!full)assert.equal(fx.c,mostCommon(settled,firstColor));
 const targets=settled.tiles.flatMap((t,i)=>full?settled.mask[i]?[i]:[]:t?.c===fx.c?[i]:[]);
 assert.deepEqual(fx.targets,targets);
 for(const i of targets)assert.ok(burst.indices.includes(i));
 assert.ok(burst.state.score>settled.score);
 assert.equal(findMatches(state).length,0);
 assert.ok(state.tiles.every(Boolean));
 const cost=options.book||options.booster?0:1;
 assert.equal(state.moves,s.moves-cost);
 assert.equal(state.turn,s.turn+cost);
 const measured=move(s,a,b,{...options,record:false,measure:true});
 assert.deepEqual(measured.state,state);
 assert.deepEqual(measured.frames.map(({state,...f})=>f),frames.map(({state,...f})=>f));
 for(const inPlace of [true,false]){
  const result=move(structuredClone(s),a,b,{...options,record:false,inPlace});
  assert.deepEqual(result.state,state);
  assert.equal(result.frames.length,0);
 }
 return {state,frames,settled,burst,fx};
}

// A plain tap chooses the largest group, independent of its piece's color.
const tap=sheet();tap.tiles[18].p='prism';
assert.notEqual(tap.tiles[18].c,mostCommon(tap));
tap.goals=Array.from({length:tap.colors},(_,c)=>({kind:'color',c,total:100,done:0}));
const {settled,burst,fx}=check(tap,18,18);
assert.equal(burst.state.goals[fx.c].done-settled.goals[fx.c].done,fx.targets.length);
check(tap,18,19,{},tap.tiles[19].c);
check(tap,19,18,{},tap.tiles[19].c);
const tool=sheet();
check(tool,18,18,{booster:'prism'},tool.tiles[18].c);

// A row rocket catches two bombs. One more bomb can fire in the encore
// itself, but neither path gets a second encore.
const chain=sheet();
chain.tiles[18].p='row';chain.tiles[19].p=chain.tiles[20].p='prism';
assert.equal(check(chain,18,18).frames[0].powerFX.filter(e=>e.type==='prism').length,2);
const repeat=sheet();
repeat.tiles[18].p=repeat.tiles[4].p='prism';
assert.equal(check(repeat,18,18).burst.powerFX.filter(e=>e.type==='prism').length,2);

// Exclude the partner color even when it's the new majority after refill.
const pair=sheet(9);
pair.tiles[18].p='prism';pair.tiles[19].p='row';
const paired=check(pair,18,19,{},pair.tiles[19].c);
assert.equal(mostCommon(paired.settled),pair.tiles[19].c);
assert.notEqual(paired.fx.c,pair.tiles[19].c);
const fusion=sheet();
fusion.tiles[18].p='plane';fusion.tiles[44].p='prism';
check(fusion,18,44,{book:'fusion'},fusion.tiles[18].c);

// A second whole-board sweep can strip an additional layer of paper slime.
const storm=sheet();
storm.tiles[18].p=storm.tiles[19].p='prism';
storm.obstacles[12]={type:'slime',hp:2,goal:true};
storm.goals=[{kind:'obstacles',total:1,done:0}];
const sweeps=({frames})=>frames.filter(f=>f.kind==='clear'&&f.indices.length===64).length;
const double=check(storm,18,19,{},null);
assert.equal(sweeps(double),2);
assert.equal(double.settled.obstacles[12].hp,1);
assert.ok(double.burst.removedObstacles.includes(12));
assert.equal(double.state.status,'won');
check(storm,18,19,{book:'fusion'},null);
delete storm.superConfetti;
const plain=move(storm,18,19);
assert.equal(sweeps(plain),1);
assert.equal(plain.state.status,'playing');
for(const value of [false,1,'true']){
 const result=move({...storm,superConfetti:value},18,19);
 assert.equal(sweeps(result),1);
 assert.ok(!result.frames.some(f=>f.encore));
 assert.deepEqual(result.state,{...plain.state,superConfetti:value});
}

// A real bonus hit deals damage before the scheduled guardian attack.
const boss=sheet(0,true);
boss.tiles[18].p='prism';boss.maxHP=boss.bossHP=900;boss.turn=2;
const fight=check(boss,18,18);
assert.equal(fight.settled.bossHP-fight.burst.state.bossHP,fight.burst.indices.length+5);
assert.deepEqual(guardianClock(fight.state),{period:3,remaining:3});
assert.equal(fight.frames.filter(f=>f.kind==='attack').length,1);
assert.ok(fight.frames.indexOf(fight.burst)<fight.frames.findIndex(f=>f.kind==='attack'));
const free=check(boss,18,18,{booster:'prism'},boss.tiles[18].c);
assert.deepEqual(guardianClock(free.state),guardianClock(boss));
assert.ok(!free.frames.some(f=>f.kind==='attack'));

// Neither creating nor copying a bomb activates it. Ordinary boards keep
// their original legal moves and results with the ability waiting.
const six=makeLevel(6),{a,b}=six.opening;
const creation=move({...six,superConfetti:true},a,b);
assert.ok(creation.state.tiles.some(t=>t?.p==='prism'));
assert.ok(!creation.frames.some(f=>f.encore));
const carbon=move(tap,18,21,{book:'copy'});
assert.ok(carbon.valid&&carbon.state.tiles[21].p==='prism');
assert.ok(!carbon.frames.some(f=>f.encore));
for(const level of [1,2,4,6,9,10,22,60,100,249,500,1000]){
 const s=makeLevel(level),charged={...s,superConfetti:true};
 assert.deepEqual(legalMoves(charged),legalMoves(s));
 const m=legalMoves(s)[0],baseline=move(s,m.a,m.b);
 if(baseline.frames.some(f=>f.powerFX?.some(e=>e.type==='prism')))continue;
 const result=move(charged,m.a,m.b);
 assert.deepEqual(result.state,{...baseline.state,superConfetti:true});
 assert.ok(!result.frames.some(f=>f.encore));
}
console.log('Super Confetti passed taps, swaps, chains, fusions, tools, double sweeps, goals, boss clocks and simulation parity.');
