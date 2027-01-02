// Five more moves are only for sale when they can finish the level.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {canFinish,openGoals} from './dist/worth-it.mjs';
import {makeLevel} from './dist/engine.mjs';
import {offersMoves,MOVE_PACK} from './dist/spend.mjs';
import {lossOffers} from './dist/helpers.mjs';
import {lossSheet} from './dist/desk.mjs';

const boss=(hp,max,turn,x={})=>({boss:3,bossHP:hp,maxHP:max,turn,moves:0,goals:[],...x}),level=(goals,turn,x={})=>({boss:null,turn,moves:0,goals:goals.map(([done,total])=>({kind:'color',done,total})),...x});
// ---- A boss ----
assert(!canFinish(boss(250,497,18),5),'the critic’s fight: 13.7 a move, 137 at best, 250 to go');
assert(canFinish(boss(60,497,18),5),'close');
assert(canFinish(boss(100,200,10),5)&&!canFinish(boss(101,201.1,10.02),5),'twice the average, exactly');
assert(!canFinish(boss(300,300,12),5),'not a scratch');
// ---- Everything else ----
assert(!canFinish(level([[10,60]],20),5),'hopeless');assert(canFinish(level([[50,60]],20),5),'close');
assert(!canFinish(level([[0,12]],20),5),'nothing at all done');
// Progress that stopped: every empty move lowers the average, until the offer goes.
assert(canFinish(level([[12,20]],14),5));assert(!canFinish(level([[12,20]],16),5),'the same pieces, but two more moves without any');
// Several goals: the one furthest behind decides, and a goal that is done says nothing.
assert(canFinish(level([[20,24],[18,20]],20),5));assert(!canFinish(level([[20,24],[2,20]],20),5),'one of two is out of reach');
assert(canFinish(level([[30,30],[18,20]],20),5));assert.equal(openGoals(level([[30,30],[18,20]],20)).length,1);
// One missing piece never hides it, whatever came before.
for(const turn of [1,20,60])for(const total of [1,2,50])assert(canFinish(level([[total-1,total]],turn),5),'one of '+total+' missing after '+turn);
assert(canFinish(level([[0,1],[39,40]],30),5),'one of each');assert(canFinish(boss(1,400,30),5));
// Moves that are left count as well.
assert(!canFinish(level([[20,32]],20),5)&&canFinish(level([[20,32]],20,{moves:3}),5));
assert(canFinish(level([[0,9]],0),5),'no game yet, nothing to judge');

// ---- Where it is sold ----
const s={mode:'journey',coins:500,streak:0,stars:{},boosts:{},rewards:{}},lost=(x={})=>({...makeLevel(150),moves:0,status:'lost',turn:18,...x});
const far=lost({bossHP:250,maxHP:497}),near=lost({bossHP:60,maxHP:497});
assert.equal(lossOffers(s,near).price,40);assert.equal(lossOffers(s,far).price,null);
assert.equal(lossOffers(s,{...near,boughtMoves:5}).price,80,'the price is the old one');
assert.equal(offersMoves(s,{...near,status:'playing',moves:3}),40);assert.equal(offersMoves(s,{...far,status:'playing',moves:2}),null,'and not during play either');
// With a row of wins at stake nothing dearer steps in front, and nobody is told to keep going.
{const r={...s,coins:900,stars:Object.fromEntries(Array.from({length:149},(_,i)=>[i+1,3])),highest:150,schedule:{open:{streak:true}}},row={lostStreak:12};
 const hard=lossOffers(r,{...far,...row}),close=lossOffers(r,{...near,...row});
 assert.equal(hard.price,null);assert.equal(hard.front,'','no sale up front');assert.match(hard.later,/save-streak/,'still to be had behind More help');assert.doesNotMatch(hard.later,/Keep going/);
 assert.equal(close.price,40);assert.doesNotMatch(close.front,/save-streak/);
 r.rewards={helpers:{saver:[1,0]}};assert.match(lossOffers(r,{...far,...row}).front,/save-streak/,'one that is already his is shown');}
// Without the offer the free try is the one large button.
const sheet=more=>lossSheet({title:'',left:[],mate:'',line:'',more,map:{action:'map',label:'Map'}});
assert.match(sheet(null),/class="dk-go" data-action="retry"><span>Try again, free/);assert.doesNotMatch(sheet(null),/continue|coins/);
assert.doesNotMatch(readFileSync('dist/worth-it.mjs','utf8'),/localStorage|Math\.random|b\.\w+\s*=[^=]/,'it only looks');
assert.equal(MOVE_PACK,5);
console.log('Five more moves are offered only when they can help.');
