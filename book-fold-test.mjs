import assert from 'node:assert/strict';
import {makeLevel,move,bookFolds,foldMate,findMatches,legalMoves,extendBoard} from './dist/engine.mjs';
for (const n of [1,2,3,4])assert.deepEqual(bookFolds(makeLevel(n)),[]);
const d=makeLevel(9);d.day=1000;assert.ok(bookFolds(d).length);assert.ok(move(d,...bookFolds(d)[0],{book:true}).valid);
let total=0;
for(let n=5;n<=180;n++){
 const s=makeLevel(n),copy=structuredClone(s);
 for (const [a,b] of bookFolds(s)){
  assert.equal(foldMate(s,a),b);
  assert.equal(foldMate(s,b),a);
  assert.ok(b-a>1);
  for(const [x,y] of [[a,b],[b,a]]){
   const r=move(s,x,y,{book:true});assert.ok(r.valid,n);
   assert.equal(r.state.turn,s.turn);assert.equal(r.state.moves,s.moves+r.state.events.filter(e=>e.type==='extra-move').length);
   assert.equal(r.frames[0].kind,'book');assert.ok(r.state.foldUsed);
   assert.equal(findMatches(r.state).length,0);
   assert.ok(!r.frames.some(f=>f.kind==='attack'));
   assert.equal(bookFolds(r.state).length,0);
   assert.equal(move(r.state,x,y,{book:true}).valid,false);
   total++;
  }
 }
 assert.deepEqual(s,copy);
}
const f=makeLevel(5);f.tiles[8].p='prism';f.tiles[15].p='prism';
const result=move(f,8,15,{book:true});
assert.ok(result.valid);assert.equal(result.frames[1].powerFX[0].combo,'confetti-storm');
assert.equal(move(f,8,15).valid,false);
assert.equal(move(f,8,9,{book:true}).valid,false);
f.status='lost';f.moves=0;f.rewarded=true;
const continued=extendBoard(f);
assert.equal(continued.moves,5);assert.equal(continued.turn,f.turn);
assert.equal(continued.status,'playing');assert.ok(!continued.rewarded&&legalMoves(continued).length);
assert.equal(f.moves,0);assert.equal(extendBoard(continued),continued);
console.log(total,'mirrored plays verified across 176 boards, plus long-range fusion and extra moves.');
