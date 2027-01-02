import assert from 'node:assert/strict';
import {CAMPAIGN_LENGTH,makeLevel,move,legalMoves,COLORS,POWERS,guardianClock} from './dist/engine.mjs';
import {CAMPAIGN} from './dist/level-catalog.mjs';
import {describeGoals,previews,obstacleGroups,attackText,remaining} from './dist/objectives.mjs';
import {statSync} from 'node:fs';
assert.deepEqual(COLORS,['Flame','Water','Lightning','Earth','Spirit','Air']);
assert.equal(POWERS.prism,'Confetti Bomb');assert.equal(POWERS.bomb,'Paper Popper');
for(let file of ['meadow','guardian','snow','sky','ink','turn','tap','tear','snap','plink','pop','flutter','shuffle','stamp','celebrate'])assert.ok(statSync('dist/audio/'+file+'.mp3').size>1000);
// One obstacle in six may stay where the page says so. Once the goal is met nobody counts the rest.
const stays=s=>CAMPAIGN[s.level-1]?.spare&&!s.variant?Math.round(makeLevel(s.level).obstacles.filter(o=>o?.goal).length/6):0;
function verify(s){
 const goals=describeGoals(s);
 assert.ok(goals.length);
 if(s.boss!==null){
  assert.equal(goals.length,1);assert.equal(remaining(goals[0]),s.bossHP);assert.equal(goals[0].kind,'boss');
  if(s.status==='playing')assert.ok(attackText(s).includes(guardianClock(s).remaining+' move'));
 }else{
  assert.equal(goals.length,s.goals.length);
  for(const [k,g] of goals.entries()){
   assert.equal(remaining(g),s.goals[k].total-s.goals[k].done);
   if(g.kind==='obstacles')assert.equal(remaining(g)&&remaining(g)+stays(s),obstacleGroups(s).reduce((n,o)=>n+o.count,0));
   if(g.kind==='seams')assert.equal(remaining(g),s.seams.filter(e=>e.hp>0).length);
   if(g.kind==='cargo')assert.equal(remaining(g),s.tiles.filter(t=>t?.cargo).length+s.obstacles.filter(o=>o?.type==='pod').length);
   if(g.kind==='unfold')assert.equal(remaining(g),Number(!s.fold.opened));
   if(g.kind==='restore')assert.equal(remaining(g),Math.max(0,g.total-s.patches.filter(Boolean).length));
  }
 }
 for(let str of [...goals.flatMap(g=>[g.text,g.detail,g.label]),...previews(s)])assert.ok(str&&!str.includes('undefined'));
}
for(let level=1;level<=CAMPAIGN_LENGTH;level++){let s=makeLevel(level);verify(s);for(let j=0;j<4&&s.status==='playing';j++){let m=legalMoves(s)[0];s=move(s,m.a,m.b,{record:false}).state;verify(s)}}
console.log('Verified goal previews, counts, hazards, guardian state, and progress through '+CAMPAIGN_LENGTH+' levels.');
