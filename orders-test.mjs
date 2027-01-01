import assert from 'node:assert/strict';
import {orders,assignments,orderFor,trackOrder} from './dist/orders.mjs';
import {makeLevel,move,suggest} from './dist/engine.mjs';
const results={};
for(let level=35;level<1000;level+=10){
 let s=makeLevel(level),v=orders.map(()=>0);
 while(s.status==='playing'){
  const h=suggest(s),r=move(s,h.a,h.b);s=r.state;assert(r.valid);
  trackOrder(s,r.frames);
  const w=r.frames.filter(f=>f.kind==='clear');
  orders.forEach(({add,measure},k)=>v[k]=add?v[k]+measure(w,s.n):Math.max(v[k],measure(w,s.n)));
 }
 assert.equal(s.status,'won');
 results[level]=v.flatMap((x,k)=>x>=orders[k].target?[k]:[]);
 if(!process.env.PICK)assert.equal(s.masteryCount,orderFor(s).target,'Seal on '+level);
}
if(process.env.PICK) console.log(JSON.stringify(results));
else{
 assert.equal(new Set(Object.values(assignments)).size,orders.length);
 console.log('All',Object.keys(results).length,'gold seals achievable with the standard move budget. First appearances',orders.map((_,i)=>Object.keys(assignments).find(k=>assignments[k]===i)).join(' '));
}
