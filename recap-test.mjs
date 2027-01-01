// Home's recap adds up only new campaign wins.
import assert from 'node:assert/strict';
import {standing,recap,recapSlip} from './dist/recap.mjs';
const s={highest:28,coins:100,streak:2,stars:{28:3,29:2,30:1}},before=standing(s);
assert.equal(recap(s,before),null);
assert.equal(recap({...s,coins:900},before),null);
const three=recap({...s,highest:31,coins:160,streak:5},before);
assert.deepEqual([three.won,three.stars,three.coins,three.was,three.streak,three.chapter],[3,6,60,2,5,3]);
assert.match(recapSlip(three),/Chapter 3 closed!/);assert.equal(recapSlip(three).match(/ fresh/g).length,3);
// A loss then a win restarts the meter. Spending never shows as negative coins.
const again=recap({...s,highest:29,coins:20,streak:1},{...before,streak:7});
assert.deepEqual([again.coins,again.was,again.streak],[0,1,1]);
assert.match(recapSlip(again),/Level 28 cleared!/);assert.match(recapSlip(recap({...s,highest:29,streak:14},before)),/Super Confetti is on!/);
console.log('Home recap passed.');
// The streak meter waits until Super Confetti has been introduced.
assert.doesNotMatch(recapSlip(recap({...s,highest:29,streak:3,schedule:{open:{shuffle:3}}},before)),/hm-ball/);
