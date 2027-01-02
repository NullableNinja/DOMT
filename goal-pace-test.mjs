// The measure of a good ending: what counts as a move that gets somewhere.
import assert from 'node:assert/strict';
import {watch} from './goal-pace.mjs';
// Five rows of one space each, a parcel at the top and its exit at the bottom.
const state=(row,done=0)=>({n:5,tiles:Array.from({length:25},(_,i)=>i===row*5&&!done?{cargo:true}:{c:1}),exits:[20],goals:[{kind:'cargo',total:1,done}]});
const after=rows=>{const s=state(0),seen=watch(s);for(const [row,done] of rows){Object.assign(s,state(row,done));seen.step(s)}return seen.ending()};

// A parcel that comes down with every move is on its way, however few parcels there are.
assert.deepEqual(after([[1],[1],[2],[2],[3],[3],[4],[4,1]]),[0,0,3/8]);
// One that does not stir for four moves is stuck, and for more than four it is a long wait as well.
assert.deepEqual(after([[0],[0],[0],[0],[4,1]]),[1,0,4/5]);
assert.deepEqual(after([[0],[0],[0],[0],[0],[4,1]]),[1,1,5/6]);
// Other goals are counted in pieces: the last two of a color took five moves.
{const s={n:5,tiles:[],goals:[{kind:'color',c:1,total:12,done:9}]},seen=watch(s);
 for(const done of [10,10,11,11,11,11,12]){s.goals[0].done=done;seen.step(s)}
 assert.deepEqual(seen.ending(),[0,1,4/7]);}
console.log('Endings measured.');
