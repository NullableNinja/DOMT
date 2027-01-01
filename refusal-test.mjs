// Every swap the engine refuses gets a true, specific reason.
import assert from 'node:assert/strict';
import {makeLevel,move,neighbors,isSolid,OBSTACLES} from './dist/engine.mjs';
import {refusal} from './dist/refusal.mjs';
const held=['glue','staple','frost','tape','lanyard'],seen=new Set();let count=0;
for(let level=1;level<=2000;level+=3){
 const s=makeLevel(level);
 for(let a=0;a<s.mask.length;a++)for(const b of neighbors(s,a)){
  if(b<a||move(s,a,b,{measure:true}).valid)continue;
  const r=refusal(s,a,b);
  if(!s.mask[a]||!s.mask[b]){assert.equal(r,null);continue}
  const where=level+': '+a+' to '+b;assert.ok(r?.text,where);count++;
  assert.ok(!/undefined|NaN/.test(r.text)&&r.text.length<130,where+' '+r.text);
  const solid=[a,b].filter(i=>isSolid(s,i)),types=[a,b].map(i=>s.obstacles[i]?.type);
  const blocked=solid.length||[a,b].some(i=>s.tiles[i]?.cargo)||types.some(t=>held.includes(t))||s.seams.some(e=>e.hp>0&&(e.a===a&&e.b===b||e.a===b&&e.b===a));
  assert.equal(!r.plain,!!blocked,where);
  if(solid.includes(r.at[0]))assert.ok(r.text.startsWith(OBSTACLES[s.obstacles[r.at[0]].type].name),where);
  seen.add(solid.length?'solid':r.text.replace(/two \w+/,'two'));
 }
}
assert.ok(seen.size>=10,[...seen].join('\n'));
console.log(count,'refused swaps explained in',seen.size,'ways.');
