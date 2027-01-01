// The win streak ladder: what each step brings, what a loss costs, and that nothing drifts.
import assert from 'node:assert/strict';
import {STEPS,stepOf,perksAt,caughtAt,dealLadder,placePowers,straightWins,dropStep} from './dist/ladder.mjs';
import {init,prepBoard,finishBoard} from './dist/progress.mjs';
import {prepBenefits,openCase} from './dist/benefits.mjs';
import {prepareExtras} from './dist/overtime.mjs';
import {prepSchedule} from './dist/schedule.mjs';
import {makeLevel,move,suggest,extendBoard} from './dist/engine.mjs';
import {encodeSave,readSave} from './dist/transfer.mjs';
import {canStart,headStart,lossHelp,rescueStreak} from './dist/helpers.mjs';
import {buyMoves} from './dist/spend.mjs';
import {nextText} from './dist/ball.mjs';
const fresh=(highest=147,x={})=>{
 const s={version:2,mode:'journey',coins:180,highest,stars:Object.fromEntries(Array.from({length:highest-1},(_,i)=>[i+1,2])),streak:0,companions:{0:1},equipped:0,boosts:{cut:3,cross:3,prism:2},settings:{theme:'dark',music:true,sound:true,muted:false,musicVolume:40,soundVolume:72,motion:true},seen:{},...x};
 init(s);prepareExtras(s);prepBenefits(s);prepSchedule(s);return s;
};
const deal=(s,l=s.highest)=>{const b=makeLevel(l);Object.assign(b,{partner:0,charge:0,uses:0});prepBoard(s,b);openCase(s,b);return s.journey=b};
const powers=b=>b.tiles.flatMap(t=>t?.p?[t.p]:[]).sort().join();
const end=(s,status)=>{const b=s.journey;b.status=status;if(status==='lost')b.moves=0;finishBoard(s,b);return b};
const trip=async s=>readSave(new Blob([encodeSave(s)]));

assert.deepEqual(STEPS.map(x=>x[0]),[3,6,10]);
assert.deepEqual([0,2,3,5,6,9,10,40].map(caughtAt),[0,0,0,0,3,3,6,6]);
assert.deepEqual([0,2,3,5,6,9,10,40].map(n=>perksAt(n).join()),['','','row','row','row,plane','row,plane','','']);
for(let n=0;n<14;n++)assert.doesNotMatch(nextText(n),/undefined|NaN/);
// Each step opens the next new level with its powers, and with nothing else changed.
for(let level=41;level<=400;level++){
 const plain=makeLevel(level),base=powers(plain);
 for(const streak of [3,6]){
  const s=fresh(level,{streak}),b=deal(s);
  assert.ok(b.streakStart>=1,'Room on level '+level);if(streak===6)assert.equal(b.streakStart,2,'Two powers fit on level '+level);
  assert.equal(powers(b),[...base?base.split(','):[],...perksAt(streak).slice(0,b.streakStart)].sort().join());
  assert.equal(b.rng,plain.rng);assert.deepEqual(b.tiles.map(t=>t?.c),plain.tiles.map(t=>t?.c));assert.deepEqual(b.obstacles,plain.obstacles);
  b.tiles.forEach((t,i)=>{if(t?.p&&!plain.tiles[i].p)assert.ok(!t.coin&&!t.gilded&&!t.cargo&&!b.obstacles[i]&&i!==b.opening?.a&&i!==b.opening?.b&&!b.concept?.spots.includes(i))});
  const again=deal(fresh(level,{streak}));assert.deepEqual(again.tiles,b.tiles,'The same deal every time');
  if(level%15===1){const back=await trip(s);assert.deepEqual(back.journey.tiles,b.tiles);const m=suggest(b);assert.ok(move(b,m.a,m.b).valid)}
 }
}
{const ten=deal(fresh(147,{streak:10}));assert.equal(ten.superConfetti,true);assert.equal(ten.streakStart,undefined);assert.equal(powers(ten),powers(makeLevel(147)))}
// Never on a replay, a daily, a started board, or before the ball has been introduced.
{const s=fresh(147,{streak:6});s.mode='replay';assert.equal(deal(s,100).streakStart,undefined);
 s.mode='challenge';assert.equal(dealLadder(s,makeLevel(100)),null);
 s.mode='journey';const b=makeLevel(147);b.turn=1;assert.equal(dealLadder(s,b),null);
 assert.equal(deal(fresh(30,{streak:6,schedule:{open:{shuffle:3}}})).streakStart,undefined)}
// One step for each level really lost. Retries start from the lower step.
{const s=fresh(147,{streak:12});deal(s);end(s,'lost');assert.equal(s.streak,6);assert.equal(s.rewards.caught,6);
 // A retry is a plain board, with or without a visit Home in between. The next new level has the powers.
 assert.equal(deal(s).streakStart,undefined);assert.equal(powers(s.journey),powers(makeLevel(147)));end(s,'lost');assert.equal(s.streak,3);deal(s);assert.equal(s.journey.streakStart,undefined);
 end(s,'won');assert.equal(s.streak,4);assert.equal(deal(s,148).streakStart,1);s.journey.turn=3;assert.equal(deal(s,148).streakStart,undefined);assert.equal(deal(s,148).streakStart,1,'Starting over before the first move keeps them');end(s,'lost');assert.equal(s.streak,0);assert.equal(s.rewards.caught,undefined);
 assert.equal(finishBoard(s,s.journey),false);await trip(s)}
// A restart after a move costs the same step and leaves nothing on the board to buy back.
{const s=fresh(147,{streak:7});dropStep(s);assert.equal(s.streak,3);assert.equal(straightWins(s),0)}
// Tools for 5 and 10 straight wins come exactly as often as before the ladder.
{let seed=7;const rand=()=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
 const s=fresh(147);s.boosts={cut:0,cross:0,prism:0};s.milestones=Object.fromEntries(Array.from({length:200},(_,c)=>[3,6,10].map(n=>[c+'-'+n,true])).flat());
 let run=0,cut=0,prism=0,drops=0;
 for(let k=0;k<400;k++){const b=deal(s),won=rand()<.84;
  end(s,won?'won':'lost');
  if(won){run++;if(run%5===0)cut++;if(run===10)prism++}else{run=0;drops++}
  assert.equal(straightWins(s),run);assert.equal(s.boosts.cut,cut);assert.equal(s.boosts.prism,prism)}
 assert.ok(drops>30&&prism>2);deal(s);await trip(s)}
// Paying to go on, or a Streak saver, gives back the streak and the place in the tool count.
for(const way of ['pay','saver']){
 const s=fresh(147,{streak:9,rewards:{caught:6},coins:500});deal(s);const b=end(s,'lost');
 assert.equal(s.streak,3);assert.deepEqual([b.lostStreak,b.lostCaught],[9,6]);assert.equal((await trip(s)).journey.lostCaught,6);
 if(way==='pay')s.journey=buyMoves(s,b,extendBoard);else assert.ok(rescueStreak(s,b));
 assert.equal(s.streak,9);assert.equal(s.rewards.caught,6);assert.equal(s.journey.lostStreak,undefined);assert.equal(s.journey.lostCaught,undefined);await trip(s)}
// A save from before the ladder: a lost board with an empty ball can still be paid back in full.
{const s=fresh(147,{streak:0,coins:500}),b=deal(s);Object.assign(b,{status:'lost',moves:0,rewarded:true,lostStreak:14});
 s.journey=buyMoves(s,b,extendBoard);assert.equal(s.streak,14);assert.equal(s.journey.superConfetti,true)}
// Head start never piles onto two streak powers, and adds to one at most.
{const s=fresh(147,{streak:6,rewards:{helpers:{start:[2,0]}}});deal(s);assert.ok(!canStart(s,s.journey));
 s.streak=3;s.journey=null;const b=deal(s);assert.ok(canStart(s,b));assert.ok(headStart(s,b));assert.equal(powers(b),[powers(makeLevel(147)),'bomb','row','row'].filter(Boolean).sort().join());await trip(s);
 s.streak=12;s.journey=null;deal(s);end(s,'lost');assert.match(lossHelp(s,s.journey),/head-retry/)}
// Files that could not have come from the game are refused.
for(const bad of [s=>s.journey.streakStart=3,s=>s.journey.streakStart='1',s=>s.journey.lostCaught=2,s=>s.rewards={caught:9},s=>s.rewards={caught:-1}]){
 const s=fresh(147,{streak:4});deal(s);bad(s);await assert.rejects(trip(s))}
assert.equal(placePowers({...makeLevel(147),tiles:makeLevel(147).tiles.map(()=>null)},['row']),null);
console.log('Streak ladder passed: 3, 6 and 10 on levels 41-400, one step per loss, pay or saver restores all of it, and tools pay as before.');
