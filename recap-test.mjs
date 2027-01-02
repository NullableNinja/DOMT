// Home's recap adds up only new campaign wins.
import assert from 'node:assert/strict';
import {standing,recap,recapSlip} from './dist/recap.mjs';
const s={highest:28,coins:100,streak:2,stars:{28:3,29:2,30:1}},before=standing(s);
assert.equal(recap(s,before),null);
assert.equal(recap({...s,coins:900},before),null);
const three=recap({...s,highest:31,coins:160,streak:5},before);
assert.deepEqual([three.won,three.stars,three.coins,three.row,three.open,three.chapter],[3,6,60,5,true,3]);
assert.match(recapSlip(three),/World 3 complete![^]*5 in a row![^]*5 more wins: Confetti/);
// A loss then a win starts the count again, and one or two are not a row. Spending never shows as negative coins.
const again=recap({...s,highest:29,coins:20,streak:1},before);
assert.deepEqual([again.coins,again.row],[0,0]);
assert.match(recapSlip(again),/Level 28 cleared!/);assert.doesNotMatch(recapSlip(again),/hm-ball|in a row/);
// After a caught ball the tiles say seven, and the count says two.
assert.equal(recap({...s,highest:29,streak:7,rewards:{caught:5}},before).row,0);
assert.match(recapSlip(recap({...s,highest:29,streak:14},before)),/14 in a row!/);
// Before Super Confetti has been introduced there is the count alone, and nothing to tap.
{const html=recapSlip(recap({...s,highest:29,streak:3,schedule:{open:{shuffle:3}}},before));assert.match(html,/3 in a row!/);assert.doesNotMatch(html,/data-action="streak"|more win/)}
console.log('Home recap passed.');
