// No-tool hint runs plus structural checks on distant procedural pages.
// A missed solve does not show a level is impossible. This is a sample,
// not a promise that every procedural seed can be beaten without tools.
import assert from 'node:assert/strict';
import {makeLevel,move,suggest,legalMoves,isSolid,findMatches} from './dist/engine.mjs';
import {endlessPage,recipeForLevel} from './dist/level-catalog.mjs';
function verify(s){
 assert.equal(findMatches(s).length,0);
 assert.ok(s.goals.length<=3);
 for(const [i,t] of s.tiles.entries()){
  assert.equal(!!t,s.mask[i]&&!isSolid(s,i));
  if(!t?.cargo&&s.obstacles[i]?.type!=='pod')continue;
  assert.equal(s.gravity.dir,'down');assert.ok(!s.gravity.rotates);
  assert.ok(!s.portals.length&&!s.current.length);
  let j=i;
  while(s.mask[j]&&!s.exits.includes(j))j+=s.n;
  assert.ok(s.exits.includes(j),'Parcel has no route on '+s.level);
 }
 for(const g of s.goals){
  if(g.kind==='obstacles')assert.equal(g.total-g.done,s.obstacles.filter(o=>o?.goal).length);
  if(g.kind==='cargo')assert.equal(g.total-g.done,s.tiles.filter(t=>t?.cargo).length+s.obstacles.filter(o=>o?.type==='pod').length);
  if(g.kind==='seams')assert.equal(g.total-g.done,s.seams.filter(e=>e.hp>0).length);
  if(g.kind==='restore')assert.equal(g.total-g.done,Math.max(0,g.total-s.patches.filter(Boolean).length));
  if(g.kind==='unfold')assert.equal(g.total-g.done,Number(!s.fold.opened));
 }
 if(s.status==='playing')assert.ok(legalMoves(s,1).length);
}
// Cases 3,001–10,000 have tuned deals, checked in long-file-test.mjs.
const START=10001;
const misses=[],scenarios=new Set(),mixes=new Set(),series=[],stages=[...Array.from({length:180},(_,k)=>START+k),...Array.from({length:90},(_,k)=>100100+k*11321)];
for(let l of stages){
 let s=makeLevel(l);
 const page=endlessPage(l);
 assert.deepEqual(s,makeLevel(l));assert.equal(recipeForLevel(l).shape.id,s.shape);
 assert.equal(s.boss!==null,l%10===0);
 if(l<START+180){
  if(l%10===1)series.length=0;
  if(l%10!==0){assert.ok(!series.includes(s.recipe));series.push(s.recipe);scenarios.add(s.recipe)}
  mixes.add([s.recipe,s.shape,page.extra].join('/'));
 }
 verify(s);
 while(s.status==='playing'){
  let m=suggest(s);assert.ok(m);let r=move(s,m.a,m.b,{record:false});
  assert.ok(r.valid);assert.equal(r.state.moves,s.moves-1+r.state.events.filter(e=>e.type==="extra-move").length);s=r.state;verify(s);
 }
 if(s.status!=='won')misses.push(l);
}
console.log('Endless no-tool solves',stages.length-misses.length,'of',stages.length,'across 18 consecutive cycles and 90 distant levels.');
console.log('Distinct non-boss scenarios',scenarios.size,'unique layout and mechanic pairings',mixes.size,'in first 180 levels.');
console.log('Solver misses',misses);
assert.equal(scenarios.size,55);assert.ok(mixes.size>100);assert.ok(misses.length<stages.length*.08);
for(const level of [9999999,99999999,100000000])verify(makeLevel(level));
