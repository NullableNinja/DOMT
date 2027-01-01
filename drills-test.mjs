// Play each drill with its written solution and with independent hints.
// Everything after the suggested first move remains a normal open board.
import assert from 'node:assert/strict';
import {OBSTACLES,findMatches,legalMoves,move,suggest,isSolid,canShuffle} from './dist/engine.mjs';
import {obstacleDrill,terrainDrill} from './dist/drills.mjs';
import {describeGoals,remaining,previews} from './dist/objectives.mjs';

function checkBoard(s){
 assert.equal(findMatches(s).length,0,s.demoId);
 for(let i=0;i<s.tiles.length;i++)assert.equal(!!s.tiles[i],s.mask[i]&&!isSolid(s,i));
 const goals=describeGoals(s);assert.ok(goals.length);
 for(const g of goals){
  assert.doesNotMatch(g.text+g.label+g.detail,/undefined|NaN/);
  if(g.kind==='obstacles')assert.equal(remaining(g),s.obstacles.filter(o=>o?.goal).length);
  if(g.kind==='seams')assert.equal(remaining(g),s.seams.filter(e=>e.hp>0).length);
  if(g.kind==='restore')assert.equal(remaining(g),Math.max(0,g.total-s.patches.filter(Boolean).length));
  if(g.kind==='unfold')assert.equal(remaining(g),Number(!s.fold.opened));
  if(g.kind==='cargo')assert.equal(remaining(g),s.tiles.filter(t=>t?.cargo).length+s.obstacles.filter(o=>o?.type==='pod').length);
 }
 assert.equal(s.status==='won',goals.every(g=>remaining(g)===0));
 if(s.status==='playing')assert.ok(legalMoves(s,1).length);
}
const terrain=['cargo','fold','seams','portals','current','wind','restore'];
const expectedEvents={
 safe:'extra-move',memo:'extra-move',payroll:'payroll',spotlight:'cache',copier:'cache',cache:'cache',
 pod:'cargo',flap:'unfold',paperwork:'filed',permit:'filed',carbon:'carbon',bubble:'bubble',shredder:'spread',
 blackout:'spread',scorch:'spread',press:'press',clock:'heal',magnet:'magnet',
 cargo:'delivery',fold:'unfold',seams:'seam',portals:'portal',current:'current',wind:'wind',restore:'restore'
};
const followUps={
 pod:[[14,20],[34,34]],vault:[[28,28]],colorlock:[[31,32]],elementseal:[[31,32]],receipt:[[31,32]],portals:[[31,31]]
};
let count=0,longest=0;
for(const type of ['obstacle','terrain']){
 const make=type==='obstacle'?obstacleDrill:terrainDrill;
 for(const id of type==='obstacle'?Object.keys(OBSTACLES):terrain){
  const s=make(id),{a,b}=s.demoMove;
  count++;
  assert.equal(s.demoId,id);assert.equal(s.demoType,type);
  assert.ok(s.custom&&!s.opening&&!s.lesson&&!s.shift&&!s.lab&&!canShuffle(s));
  assert.ok(s.demoTip.length>15);assert.doesNotMatch(s.demoTip+previews(s).join(' '),/undefined|NaN/);
  checkBoard(s);
  if(type==='obstacle')assert.ok(s.obstacles.some(o=>o?.type===id&&o.hp===OBSTACLES[id].hp));
  const options=legalMoves(s);
  assert.ok(options.some(m=>m.a===a&&m.b===b));
  const alt=options.find(m=>m.a!==a&&m.b!==b);
  assert.ok(alt&&move(s,alt.a,alt.b).valid,'Free exploration should be possible on '+id);
  const first=move(s,a,b);
  assert.ok(first.valid);
  const t=first.state;
  checkBoard(t);
  assert.deepEqual(s,make(id));
  const captures=first.frames.slice(),events=t.events.map(e=>e.type);
  const route=[t];
  for(const [x,y] of followUps[id]||[[14,20],[14,20],[14,20]]){
   if(route.at(-1).status==='won')break;
   const played=move(route.at(-1),x,y);
   assert.ok(played.valid,'Invalid written follow-up on '+id);checkBoard(played.state);
   captures.push(...played.frames);events.push(...played.state.events.map(e=>e.type));route.push(played.state);
  }
  const won=route.at(-1);
  assert.equal(won.status,'won','Written follow-up failed on '+id);
  if(expectedEvents[id])assert.ok(events.includes(expectedEvents[id]),id+' missing '+expectedEvents[id]);
  if(type==='obstacle')assert.ok(!won.obstacles.some(o=>o?.type===id&&o.goal));
  if(id==='slime')assert.equal(t.obstacles[19].hp,1);
  if(id==='shutter')assert.deepEqual(route.map(x=>x.obstacles[22]?.hp||0),[1,1,0]);
  if(id==='permit'){assert.equal(t.bossHP,1);assert.equal(t.permitFiled,false);assert.ok(won.permitFiled)}
  if(id==='foil'||id==='vault'){
   const regular=move(s,14,20);
   assert.ok(regular.valid);
   assert.equal(regular.state.obstacles.find(o=>o?.type===id).hp,OBSTACLES[id].hp);
   assert.equal(captures.filter(f=>f.powerFX?.length).length,OBSTACLES[id].hp);
  }
  if(id==='mailbox')assert.ok(captures.some(f=>f.powerFX?.some(p=>p.type==='row')));
  if(id==='colorlock'||id==='receipt')assert.equal(t.obstacles.find(o=>o?.type===id).hp,OBSTACLES[id].hp-3);
  if(id==='cache')assert.ok(won.tiles.some(t=>t?.p));
  if(id==='copier')assert.equal(won.tiles.filter(t=>t?.p==='plane').length,2);
  if(id==='spotlight')assert.ok(won.tiles.some(t=>t?.p==='bomb'));
  if(id==='clock')assert.equal(t.obstacles[19].hp,2);
  if(id==='pod')assert.ok(events.includes('delivery'));
  if(id==='wind')assert.equal(t.gravity.dir,'left');
  if(id==='current')for(let j=0;j<s.current.length;j++){
   assert.equal(first.frames.find(f=>f.kind==='mechanic').state.tiles[s.current[(j+1)%s.current.length]].c,s.tiles[s.current[j]].c);
  }
  if(id==='portals')assert.ok(t.tiles[19]?.cargo&&events.includes('delivery'));
  if(id==='fold'||id==='flap')assert.ok(won.fold.cells.every(j=>won.mask[j]));
  let independent=t,steps=1;
  while(independent.status==='playing'&&steps<=10){
   const m=suggest(independent);
   const r=move(independent,m.a,m.b,{record:false});
   assert.ok(r.valid);independent=r.state;steps++;
  }
  assert.equal(independent.status,'won',id);
  longest=Math.max(longest,steps,route.length);
 }
 for(const invalid of ['not-a-rule','constructor','__proto__'])assert.throws(()=>make(invalid),RangeError);
}
assert.equal(count,55);assert.ok(longest<=5);
console.log(count,'settled practice boards passed all written solutions and hint checks, at most',longest,'moves.');
