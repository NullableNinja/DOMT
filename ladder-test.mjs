// The win streak ladder: what each step brings, what a loss costs, and that nothing drifts.
import assert from 'node:assert/strict';
import {move as oneTap} from './dist/engine.mjs';
import {STEPS,stepOf,powerAt,caughtAt,dealLadder,placePowers,straightWins,dropStep} from './dist/ladder.mjs';
import {init,prepBoard,finishBoard} from './dist/progress.mjs';
import {prepBenefits,openCase} from './dist/benefits.mjs';
import {prepareExtras} from './dist/overtime.mjs';
import {prepSchedule,isOpen} from './dist/schedule.mjs';
import {makeLevel,move,suggest,extendBoard} from './dist/engine.mjs';
import {encodeSave,readSave} from './dist/transfer.mjs';
import {rescueStreak} from './dist/helpers.mjs';
import {bringAlong,canBring} from './dist/bring.mjs';
import {buyMoves} from './dist/spend.mjs';
import {nextText} from './dist/ball.mjs';
import {giftAt} from './dist/streak.mjs';
const fresh=(highest=147,x={})=>{
 const s={version:2,mode:'journey',coins:180,highest,stars:Object.fromEntries(Array.from({length:highest-1},(_,i)=>[i+1,2])),streak:0,companions:{0:1},equipped:0,boosts:{cut:3,cross:3,prism:2},settings:{theme:'dark',music:true,sound:true,muted:false,musicVolume:40,soundVolume:72,motion:true},seen:{},...x};
 init(s);prepareExtras(s);prepBenefits(s);prepSchedule(s);return s;
};
const deal=(s,l=s.highest)=>{const b=makeLevel(l);Object.assign(b,{partner:0,charge:0,uses:0});prepBoard(s,b);openCase(s,b);return s.journey=b};
const powers=b=>b.tiles.flatMap(t=>t?.p?[t.p]:[]).sort().join();
const end=(s,status)=>{const b=s.journey;b.status=status;if(status==='lost')b.moves=0;finishBoard(s,b);return b};
const trip=async s=>readSave(new Blob([encodeSave(s)]));

assert.deepEqual(STEPS.map(x=>x[0]),[5,10]);
assert.deepEqual([0,4,5,9,10,40].map(caughtAt),[0,0,0,0,5,5]);
assert.deepEqual([0,4,5,9,10,40].map(powerAt),['','','row','row','row','row']);
for(let n=0;n<14;n++)assert.doesNotMatch(nextText(n),/undefined|NaN/);
// Each step opens the next new level with its powers, and with nothing else changed.
for(let level=41;level<=400;level++){
 const plain=makeLevel(level),base=powers(plain);
 for(const streak of [5,10]){
  const s=fresh(level,{streak}),b=deal(s);
  assert.equal(b.streakStart,true,'Room on level '+level);assert.equal(!!b.superConfetti,streak===10);
  assert.equal(powers(b),[...base?base.split(','):[],powerAt(streak)].sort().join());
  assert.equal(b.rng,plain.rng);assert.deepEqual(b.tiles.map(t=>t?.c),plain.tiles.map(t=>t?.c));assert.deepEqual(b.obstacles,plain.obstacles);
  b.tiles.forEach((t,i)=>{if(t?.p&&!plain.tiles[i].p)assert.ok(!t.coin&&!t.gilded&&!t.cargo&&!b.obstacles[i]&&i!==b.opening?.a&&i!==b.opening?.b&&!b.concept?.spots.includes(i))});
  const again=deal(fresh(level,{streak}));assert.deepEqual(again.tiles,b.tiles,'The same deal every time');
  if(level%15===1){const back=await trip(s);assert.deepEqual(back.journey.tiles,b.tiles);const m=suggest(b);assert.ok(move(b,m.a,m.b).valid)}
 }
}
{const ten=deal(fresh(147,{streak:10}));assert.equal(ten.superConfetti,true);assert.equal(powers(ten),[powers(makeLevel(147)),'row'].filter(Boolean).sort().join())}
// Never on a replay, a daily, a started board, or before the ball has been introduced.
{const s=fresh(147,{streak:6});s.mode='replay';assert.equal(deal(s,100).streakStart,undefined);
 s.mode='challenge';assert.equal(dealLadder(s,makeLevel(100)),null);
 s.mode='journey';const b=makeLevel(147);b.turn=1;assert.equal(dealLadder(s,b),null);
 assert.equal(deal(fresh(30,{streak:6,schedule:{open:{shuffle:3}}})).streakStart,undefined)}
// One step for each level really lost. Retries start from the lower step.
{const s=fresh(147,{streak:12});deal(s);end(s,'lost');assert.equal(s.streak,5);assert.equal(s.rewards.caught,5);
 // A retry is a plain board, with or without a visit Home in between. The next new level has the powers.
 assert.equal(deal(s).streakStart,undefined);assert.equal(powers(s.journey),powers(makeLevel(147)));deal(s);
 end(s,'won');assert.equal(s.streak,6);assert.equal(deal(s,148).streakStart,true);s.journey.turn=3;assert.equal(deal(s,148).streakStart,undefined);assert.equal(deal(s,148).streakStart,true,'Starting over before the first move keeps them');end(s,'lost');assert.equal(s.streak,0);assert.equal(s.rewards.caught,undefined);
 assert.equal(finishBoard(s,s.journey),false);await trip(s)}
// A restart after a move costs the same step and leaves nothing on the board to buy back.
{const s=fresh(147,{streak:7});dropStep(s);assert.equal(s.streak,0);s.streak=11;dropStep(s);assert.equal(s.streak,5);assert.equal(straightWins(s),0)}
// What a row brings, over 400 levels. Before the ball is introduced the quiet tools come exactly as they always
// did; after it the gifts of streak.mjs take their place, each once in a row, caught ball or not.
for(const open of [false,true]){let seed=7;const rand=()=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
 const s=fresh(147,open?{}:{schedule:{open:{shuffle:3}}});s.boosts={cut:0,cross:0,prism:0};s.milestones=Object.fromEntries(Array.from({length:200},(_,c)=>[3,6,10].map(n=>[c+'-'+n,true])).flat());
 let run=0,cut=0,cross=0,prism=0,drops=0;
 for(let k=0;k<400;k++){if(!open)delete s.schedule.open.streak;const b=deal(s),won=rand()<.84;
  end(s,won?'won':'lost');
  if(won){run++;const g=open?giftAt(run)||{}:{cut:run%5===0?1:0,prism:run===10?1:0};cut+=g.cut||0;cross+=g.cross||0;prism+=g.prism||0}else{run=0;drops++}
  assert.equal(straightWins(s),run);assert.equal(isOpen(s,'streak'),open);assert.equal(s.boosts.cut,cut);assert.equal(s.boosts.cross,cross);assert.equal(s.boosts.prism,prism)}
 assert.ok(drops>30&&prism>2);deal(s);await trip(s)}
// Paying to go on, or a Streak saver, gives back the streak and the place in the tool count.
for(const way of ['pay','saver']){
 const s=fresh(147,{streak:9,rewards:{caught:5},coins:500});deal(s);const b=end(s,'lost');
 assert.equal(s.streak,0);assert.deepEqual([b.lostStreak,b.lostCaught],[9,5]);assert.equal((await trip(s)).journey.lostCaught,5);
 if(way==='pay')s.journey=buyMoves(s,b,extendBoard);else assert.ok(rescueStreak(s,b));
 assert.equal(s.streak,9);assert.equal(s.rewards.caught,5);assert.equal(s.journey.lostStreak,undefined);assert.equal(s.journey.lostCaught,undefined);await trip(s)}
// A save from before the ladder: a lost board with an empty ball can still be paid back in full.
{const s=fresh(147,{streak:0,coins:500}),b=deal(s);Object.assign(b,{status:'lost',moves:0,rewarded:true,lostStreak:14});
 s.journey=buyMoves(s,b,extendBoard);assert.equal(s.streak,14);assert.equal(s.journey.superConfetti,true)}
// A player may bring one thing beside the one streak power, and nothing once the ball is lit.
{const s=fresh(147,{streak:6,rewards:{helpers:{row:[2,0],bomb:[1,0]}}});const b=deal(s);assert.ok(bringAlong(s,b,['bomb']));assert.equal(powers(b),[powers(makeLevel(147)),'bomb','row'].filter(Boolean).sort().join());assert.ok(!canBring(s,b));await trip(s)
 const t=fresh(147,{streak:12,coins:900});assert.ok(!canBring(t,deal(t)))}
// Files that could not have come from the game are refused.
for(const bad of [s=>s.journey.streakStart=1,s=>s.journey.streakStart=false,s=>s.journey.lostCaught=2,s=>s.rewards={caught:9},s=>s.rewards={caught:-1}]){
 const s=fresh(147,{streak:4});deal(s);bad(s);await assert.rejects(trip(s))}
// Linked clips are won by clearing two places in one move, so no gift may lie close enough to do that alone.
{let seen=0,lucky=0;for(let l=1001;l<=3000;l++){const b=makeLevel(l);if(b.concept?.id!=='clips')continue;seen++;
 for(const p of ['row','bomb']){const c=structuredClone(b),[i]=placePowers(c,[p]);assert.ok(b.concept.spots.every(j=>Math.abs(Math.floor(i/b.n)-Math.floor(j/b.n))>2));if(oneTap(c,i,i).state.status==='won')lucky++}}
 assert.ok(seen>50&&lucky<seen/10,lucky+' of '+seen)}
assert.equal(placePowers({...makeLevel(147),tiles:makeLevel(147).tiles.map(()=>null)},['row']),null);
// The longest streak travels with the save, a made-up one does not, and the cloud never lowers it unasked.
{const {createSync}=await import('./dist/cloud.mjs'),s=fresh(147,{streak:12});deal(s);s.longest=s.streak+9;
 assert.equal((await trip(s)).longest,s.longest);const raw=JSON.parse(encodeSave(s));
 for(const bad of ['9',-1,0,1.5,null,1e30,...(s.streak?[s.streak-1]:[])])await assert.rejects(readSave(new Blob([JSON.stringify({...raw,longest:bad})])),/intact/);
 const m={},storage={getItem:k=>m[k]??null,setItem:(k,v)=>{m[k]=String(v)},removeItem:k=>{delete m[k]}};
 let server={revision:1,savedAt:5,save:raw,account:'a'},pulled=null;
 const sync=createSync({key:'k',storage,snapshot:()=>encodeSave(s),available:()=>true,safeToApply:()=>true,notify(){},replace:x=>{pulled=x;return true},request:async({save})=>{if(save)server={revision:server.revision+1,savedAt:6,save,account:'a'};return structuredClone(server)}});
 await sync.run('inspect');await sync.run('push');assert.equal(sync.view().stage,'synced');
 server={...server,revision:server.revision+1,save:{...server.save,coins:server.save.coins+5,longest:s.longest-1}};await sync.run();assert.equal(pulled,null);assert.equal(sync.view().stage,'conflict');}
console.log('Streak ladder passed: 5 and 10 on levels 41-400, one step per loss, pay or saver restores all of it, and tools pay as written.');
