// The drawing of every ten levels from 1,001 on: exactly where it was drawn, made of rules the player knows, and
// on a level of its own.
import assert from 'node:assert/strict';
import {talkers,pictures,cellsOf} from './dist/benefits-boards.mjs';
import {CAMPAIGN,RECIPE_BY_ID} from './dist/level-catalog.mjs';
import {makeLevel} from './dist/engine.mjs';
import {talkerOn,volumeRule,volumePractice,volumeReady,practice,introductions} from './dist/curriculum.mjs';
import {castOf,SETTLED} from './dist/arrivals.mjs';

for(const [id,rows] of Object.entries(pictures))for(const row of rows)assert.match(row,/^[abc.]{9}$/,id);
assert.equal(new Set(talkers.map(t=>t.id)).size,talkers.length);
assert.equal(new Set(talkers.map(t=>t.name)).size,talkers.length);
const debut=Object.fromEntries(introductions.map(([n,r])=>[r,n]));
for(const [k,t] of talkers.entries()){
 const from=1001+k*10,level=talkerOn(from),label=t.name+' on '+level;
 if(level>SETTLED)break;
 const page=CAMPAIGN[level-1],s=makeLevel(level);
 assert.equal(page.recipe,t.id,label);assert.equal(page.kind,'talk',label);assert.ok(level>=from&&level<from+10&&![1,7,9,0].includes(level%10),label);
 if(k%5===4)assert.equal(level%50,48,label);
 assert.ok(t.line.length<=84&&t.name.length<=24,label);assert.equal(RECIPE_BY_ID[t.id].name,t.name);
 for(const rule of t.rules){assert.ok(castOf(level).includes(rule),label+' uses '+rule);assert.ok(level-debut[rule]>5,label+' uses '+rule+' too soon')}
 // Exactly the drawing, letter by letter.
 const cells=cellsOf(t.picture);
 assert.deepEqual(s.obstacles.flatMap((o,i)=>o?[i]:[]),cells,label);
 for(const i of cells)assert.equal(s.obstacles[i].type,t.materials['abc'.indexOf(pictures[t.picture][Math.floor(i/9)][i%9])],label);
 // All of it is the job, or all of one material, and now and then one in six may stay. Three are only in the way.
 if(!page.scenery){const job=s.obstacles.filter(o=>o?.goal).length;assert.equal(job,page.only?cells.filter(i=>s.obstacles[i].type===page.only).length:cells.length,label);
  assert.ok(s.goals.some(g=>g.kind==='obstacles'&&g.total===job-(page.spare?Math.round(job/6):0)),label)}
}
// Every volume opens with its own rule, practices it twice, rests, and only then mixes it.
const quick=CAMPAIGN.slice(1000,2000).filter(p=>p.fastener);
assert.equal(quick.length,199);
for(const [id,at] of [['clips',1001],['ticket',1251],['blot',1501],['pin',1751]]){
 const days=Object.keys(volumePractice).filter(l=>volumePractice[l]===id).map(Number);
 assert.equal(days.length,2);assert.equal(volumeReady[id],days[1]+(days[1]%10===1?6:10));
 for(const l of [at,...days]){const p=CAMPAIGN[l-1];assert.equal(p.fastener,id);assert.ok(!p.extra&&!p.set,'Level '+l+' mixes '+id+' too soon')}
 assert.notEqual(CAMPAIGN[volumeReady[id]-1].fastener,id);
}
for(let l=1001;l<=SETTLED;l++){
 const p=CAMPAIGN[l-1];assert.equal(p.fastener||null,volumeRule(l));
 if(!p.fastener)continue;
 const s=makeLevel(l);assert.ok(s.concept.spots.every(i=>!s.obstacles[i]),'Something lies on the mark of '+l);
 if(practice[l])assert.fail('Two lessons on '+l);
}
console.log(talkers.length+' drawings stand where they were drawn. '+quick.length+' quick puzzles.');
