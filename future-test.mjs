// These drills parallel the numbered campaign. Each case must use the
// production move resolver, including cascades and power or tool effects.
import assert from 'node:assert/strict';
import {canShuffle,findMatches,legalMoves,makeLevel,move} from './dist/engine.mjs';
import {CAMPAIGN_LENGTH} from './dist/volumes.mjs';
import {concepts as all,futureBoard,conceptHint,conceptStatus,conceptMarks,afterConceptMove} from './dist/futures.mjs';

function play(s,a,b,options){
 const snapshot=structuredClone(s),r=move(s,a,b,options);
 assert.ok(r.valid,'Expected a valid move at '+a+' and '+b);
 delete r.state.demoMove;
 afterConceptMove(s,r.state,r.frames);
 assert.deepEqual(s,snapshot,'Mutated the previous board');
 const end=r.frames.at(-1).state;
 assert.deepEqual(end.goals,r.state.goals);
 assert.deepEqual(end.concept,r.state.concept);
 assert.ok(!findMatches(r.state).length);
 return r.state;
}

assert.deepEqual(all.map(c=>c.level),[1001,1251,1501,1751,2001,2251,2501,2751,3001,3251,3501,3751,4001,4251,4501,4751,5001,5251,5501,...CAMPAIGN_LENGTH>6000?[6001,6501]:[]]);
// Mail Room drills have their own routes in mailroom-test.mjs, Print Shop ones in volume-four-test.mjs.
const concepts=all.slice(0,4);
const routes={clips:[14],ticket:[2,12,27],blot:[14,14,14],pin:[14,8,14]};
for(const {id,level,tip,name} of concepts){
 const initial=futureBoard(id);
 assert.deepEqual(initial,futureBoard(id));
 assert.ok(name&&tip&&initial.demoTip===tip);
 assert.ok(initial.custom&&!initial.opening&&!initial.lesson&&!initial.shift&&!canShuffle(initial));
 assert.equal(initial.level,level);
 assert.ok(!findMatches(initial).length&&legalMoves(initial).length>1);
 assert.equal(initial.goals[0].done,0);
 const marks=initial.tiles.map((_,i)=>conceptMarks(initial,i)).filter(Boolean);
 assert.equal(marks.length,id==='pin'?3:initial.concept.spots.length);
 for(const mark of marks)assert.doesNotMatch(mark,/NaN|undefined/);
 for(const reverse of [false,true]){
  let s=futureBoard(id);
  s.moves=routes[id].length;
  for(const [k,a] of routes[id].entries()){
   assert.equal(s.status,'playing');
   assert.deepEqual(s.demoMove,{a,b:a+6});
   assert.deepEqual(conceptHint(s),s.demoMove);
   assert.match(conceptStatus(s),/clips|Punch|colors|turns/);
   if(id==='ticket')s.concept.spots.forEach((i,j)=>{
    assert.ok(conceptMarks(s,i).includes(j===k?' active':j<k?' punched':' pending'));
   });
   s=reverse?play(s,a+6,a):play(s,a,a+6);
   assert.equal(s.goals[0].done,k+1);
   if(id==='blot')assert.deepEqual(s.concept.inks,[0,1,2].slice(0,k+1));
  }
  assert.equal(s.moves,0);
  assert.equal(s.status,'won','Last move should still win');
  assert.equal(s.demoMove,undefined);
  assert.equal(conceptHint(s),undefined);
  assert.match(conceptStatus(s),/!$/);
  assert.ok(s.concept.spots.map(i=>conceptMarks(s,i)).filter(Boolean).every(mark=>mark.includes(' punched')));
 }
 const alt=futureBoard(id);
 alt.moves=1;
 const lost=play(alt,...({clips:[7,8],ticket:[18,19],blot:[0,1],pin:[0,1]})[id]);
 assert.equal(lost.status,'lost');
 assert.match(conceptStatus(lost),/Out of moves/);
 assert.equal(lost.goals[0].done,0);
}

// The two clips may pop on different waves, never on different turns.
const clipped=play(futureBoard('clips'),7,8);
assert.ok(clipped.concept.single);
assert.equal(play(clipped,14,20).goals[0].done,0);
const chain=play(play(futureBoard('clips'),28,29),16,17);
const waves=move(chain,21,27).frames.filter(f=>f.kind==='clear').map(f=>f.indices);
assert.ok(waves[0].includes(21)&&waves[2].includes(13));
assert.ok(!waves.some(w=>w.includes(13)&&w.includes(21)));
assert.equal(play(chain,21,27).status,'won');
assert.equal(play(futureBoard('clips'),15,15,{booster:'cross'}).status,'won');

// Missed holes do not receive retroactive credit. A swap matching 2
// triggers a follow-up match through 1, so only 1 should be punched.
assert.equal(play(futureBoard('ticket'),18,19).goals[0].done,0);
assert.equal(play(futureBoard('ticket'),12,18).goals[0].done,1);
assert.equal(play(futureBoard('ticket'),3,3,{booster:'cut'}).goals[0].done,0);

// A power sweeping the blotter is not enough. Subsequent genuine matches
// on it do count, with each color taken from the tile before it clears.
assert.equal(play(futureBoard('blot'),20,20,{booster:'cross'}).goals[0].done,0);
const plane=play(play(futureBoard('blot'),0,1),7,8);
const twoColors=play(plane,8,8);
assert.deepEqual(twoColors.concept.inks,[3,0]);
const repeated=play(twoColors,25,26);
assert.deepEqual(repeated.concept.inks,[3,0]);
assert.equal(repeated.goals[0].done,2);

const ordinary=makeLevel(15),{a,b}=legalMoves(ordinary)[0],r=move(ordinary,a,b),copy=structuredClone(r);
afterConceptMove(ordinary,r.state,r.frames);
assert.deepEqual(r,copy);
assert.equal(conceptStatus(ordinary),'');
assert.equal(conceptMarks(ordinary,1),'');
assert.equal(conceptHint(ordinary),undefined);
for(const id of ['missing','__proto__','constructor'])assert.throws(()=>futureBoard(id),RangeError);
console.log('Verified all four fastener drills, including reverse swaps, final moves, cascades, ordering, unique colors and tool interactions.');
