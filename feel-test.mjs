// The moments around a move: the spare-move show, the finished-goal stamp, and what comes next.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {makeLevel,move,suggest,finale} from './dist/engine.mjs';
import {LIMIT,pace,lasts} from './dist/spare-show.mjs';
import {PRAISE} from './dist/points.mjs';
import {stampsFor,closeCall} from './dist/last-stamp.mjs';
const app=readFileSync(new URL('dist/app.mjs',import.meta.url),'utf8');
export const play=(l,stop=s=>false)=>{let s=makeLevel(l),prior,frames;while(s.status==='playing'&&!stop(s)){const m=suggest(s),r=move(s,m.a,m.b);prior=s;frames=r.frames;s=r.state}return {s,prior,frames}};

// Every show fits its limit, never slows down, and leaves no frame without time on screen.
let shows=0,longest=0;
for(let l=1;l<=600;l+=l<60?2:23){
 const {s}=play(l),f=s.status==='won'&&finale(s);if(!f)continue;
 const p=pace(f.frames),n=f.frames.filter(x=>x.kind==='clear').length,ms=lasts(f.frames,p);
 assert(ms<=LIMIT+1,'Level '+l+' takes '+Math.round(ms));longest=Math.max(longest,ms);shows++;
 for(let k=1;k<n;k++)assert(p.clear(k)<=p.clear(k-1));
 assert(p.gift>=70&&p.clear(n-1)>15,'Level '+l+' is a blur');
}
assert(shows>25);
// The show never borrows a word of praise.
const show=app.slice(app.indexOf('async function playSpare'),app.indexOf('function finalize('));
assert(!/praise/i.test(show));for(const w of PRAISE.flat())assert(!show.includes(w));
console.log(shows,'spare-move shows, the longest',(longest/1000).toFixed(1)+' s.');

// The stamp lands in the frame that finished the goal, once for each goal, and last on a win.
const goals=(...done)=>({boss:null,status:'playing',moves:3,goals:done.map((n,c)=>({kind:'color',c,total:5,done:n}))});
const frames=(...rows)=>rows.map(r=>({kind:'clear',state:goals(...r)})),won=(...d)=>({...goals(...d),status:'won'});
assert.deepEqual(stampsFor(goals(3),frames([4],[5],[5]),won(5)),[{frame:1,goals:[0],last:true}]);
assert.deepEqual(stampsFor(goals(3,2),frames([5,3],[5,5]),won(5,5)),[{frame:0,goals:[0],last:false},{frame:1,goals:[1],last:true}]);
assert.deepEqual(stampsFor(goals(3,2),frames([5,5]),won(5,5)),[{frame:0,goals:[0,1],last:true}]);
assert.deepEqual(stampsFor(goals(3,2),frames([5,2]),goals(5,2)),[{frame:0,goals:[0],last:false}]);
// Grew back in the middle: only the last time counts. Grew back for good: no stamp.
assert.deepEqual(stampsFor(goals(4),frames([5],[4],[5],[5]),won(5)),[{frame:2,goals:[0],last:true}]);
assert.deepEqual(stampsFor(goals(4),frames([5],[4]),goals(4)),[]);
// Already finished, or a board with an ending of its own.
assert.deepEqual(stampsFor(goals(5),frames([5]),goals(5)),[]);
for(const x of [{boss:0},{concept:{}},{payday:1},{rival:1},{weekEvent:'a'},{testId:'x'},{lesson:'x'},{shift:'rush'}])assert.deepEqual(stampsFor({...goals(3),...x},frames([5]),won(5)),[]);
assert.equal(closeCall({...won(5),moves:0}),'Just in time!');assert.equal(closeCall({...won(5),moves:1}),'One to spare!');
assert.equal(closeCall({...won(5),moves:1,boughtMoves:5}),'');assert.equal(closeCall({...won(5),moves:2}),'');assert.equal(closeCall({...goals(3),moves:0,status:'lost'}),'');
// On real boards every ordinary win gets exactly one big stamp, and nothing about the board changes.
let stamps=0;
for(let l=1;l<=700;l+=l<80?3:31){
 if(l%10===0)continue;
 let s=makeLevel(l);const met=new Set();
 while(s.status==='playing'){
  const m=suggest(s),r=move(s,m.a,m.b),copy=JSON.stringify([s,r.frames,r.state]),list=stampsFor(s,r.frames,r.state);
  assert.equal(JSON.stringify([s,r.frames,r.state]),copy);
  assert.equal(list.filter(x=>x.last).length,r.state.status==='won'?1:0,'Level '+l);
  for(const x of list)assert(r.frames[x.frame].kind!=='swap'&&(!x.last||x===list.at(-1)));
  s=r.state;stamps+=list.length
 }
}
assert(stamps>30);console.log(stamps,'finished goals stamped in their own frame.');
