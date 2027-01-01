// Idle hints lead with the best move, then offer separate, legal alternatives.
import assert from 'node:assert/strict';
import {makeLevel,move,suggest,ideas} from './dist/engine.mjs';
let several=0,count=0;
for(let level=1;level<=2000;level+=23){
 let s=makeLevel(level);
 for(let turn=0;turn<3&&s.status==='playing';turn++){
  const list=ideas(s),best=suggest(s);count++;
  assert.deepEqual(list[0],best,'Level '+level);
  const spaces=list.flatMap(m=>m.a===m.b?[m.a]:[m.a,m.b]);
  assert.equal(new Set(spaces).size,spaces.length,'Shared space on '+level);
  for(const m of list)assert.ok(move(s,m.a,m.b,{measure:true}).valid,'Level '+level);
  several+=list.length>1;
  s=move(s,best.a,best.b,{record:false}).state;
 }
}
assert.ok(several/count>.9);
console.log(count,'boards checked.',several,'offer more than one idea.');
