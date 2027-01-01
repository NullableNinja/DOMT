// Spare moves turn into a self-running finale that only ever adds points.
import assert from 'node:assert/strict';
import {makeLevel,move,suggest,finale,copy} from './dist/engine.mjs';
let wins=0,bonus=0,slowest=0;const seen=new Set();
for(let level=1;level<=2000;level+=level<100?3:47)for(const l of [level,Math.ceil(level/10)*10]){
 if(seen.has(l))continue;seen.add(l);
 let s=makeLevel(l);
 while(s.status==='playing'){const m=suggest(s);s=move(s,m.a,m.b,{record:false}).state}
 if(s.status!=='won'||!s.moves){assert.equal(finale(s),null);continue}
 const before=copy(s),t=performance.now(),f=finale(s);slowest=Math.max(slowest,performance.now()-t);
 assert.deepEqual(s,before,'Won board changed on '+l);
 assert.deepEqual(finale(s),f,'Not repeatable on '+l);
 assert.ok(f.bonus>=s.moves*250&&f.score===s.score+f.bonus,'Level '+l);
 assert.equal(f.state.moves,0);assert.ok(f.state.goals.every(g=>g.done<=g.total));
 if(s.boss!==null)assert.ok(f.frames.every(x=>x.state.bossHP>=0),'Boss HP on '+l);
 const gifts=f.frames.filter(x=>x.kind==='gift');
 assert.ok(gifts.length<=12&&gifts.length>=1);assert.ok(f.frames.some(x=>x.kind==='clear'));
 assert.ok(!f.frames.some(x=>x.kind==='attack'));
 let last=s.score;for(const x of f.frames)if(x.state){assert.ok(x.state.score>=last);last=x.state.score}
 wins++;bonus+=f.bonus/s.moves;
}
assert.ok(wins>40);
console.log(wins,'finales passed. About',Math.round(bonus/wins),'points per spare move. Slowest',Math.round(slowest),'ms.');
