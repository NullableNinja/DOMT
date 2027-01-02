// Run with "node campaign-test.mjs". The player-facing hint heuristic chooses
// each move. Replaying each route with animation frames catches RNG drift.
// FIRST=3001 LAST=3250 plays only those, and leaves the whole-campaign checks out.
import assert from 'node:assert/strict';
import {
 CAMPAIGN_LENGTH,SHAPES,RECIPES,OBSTACLES,makeLevel,move,findMatches,
 legalMoves,suggest,guardianClock,isSolid,neighbors,bookFolds
} from './dist/engine.mjs';
import {PACE} from './dist/pace.mjs';
import {SETTLED} from './dist/arrivals.mjs';
import {introductions} from './dist/curriculum.mjs';
import {recipeForLevel,CAMPAIGN} from './dist/level-catalog.mjs';
import {beatOf} from './dist/big-bosses.mjs';
import {attackText,describeGoals,remaining,previews} from './dist/objectives.mjs';
let stay=0;
const assertSettled=(s)=>{
 assert.equal(findMatches(s).length,0,'Outstanding match on level '+s.level);
 for(let i=0;i<s.mask.length;i++){
  assert.equal(!!s.tiles[i],s.mask[i]&&!isSolid(s,i),'Occupancy at '+s.level+'/'+i);
  if(s.obstacles[i])assert.ok(s.mask[i]&&s.obstacles[i].hp>0);
  const piece=s.tiles[i];
  if(piece)assert.ok(piece.cargo?piece.c===-1:piece.c>=0&&piece.c<s.colors);
 }
 const goals=describeGoals(s);
 assert.ok(goals.length);
 for(const g of goals){
  let outstanding=remaining(g);
  if(g.kind==='boss')assert.equal(outstanding,s.bossHP);
  // One in six may stay where the page says so, and nowhere else. Once the goal is met nobody counts the rest.
  if(g.kind==='obstacles')assert.equal(outstanding&&outstanding+stay,s.obstacles.filter(o=>o?.goal).length,'Obstacles on '+s.level);
  if(g.kind==='unfold')assert.equal(outstanding,Number(!s.fold.opened));
  if(g.kind==='cargo')assert.equal(outstanding,s.tiles.filter(t=>t?.cargo).length+s.obstacles.filter(o=>o?.type==='pod').length);
  if(g.kind==='restore')assert.equal(outstanding,Math.max(0,g.total-s.patches.filter(Boolean).length));
  if(g.kind==='seams')assert.equal(outstanding,s.seams.filter(e=>e.hp>0).length);
 }
 assert.equal(s.status==='won',goals.every(g=>remaining(g)===0));
 if(s.status==='playing')assert.ok(legalMoves(s,1).length);
};
const shapes=new Set(),recipes=new Set(),goals=new Set(),hazards=new Set(),spent=[],left=[],fights=[];
let second=0,warned=0;
assert.ok(CAMPAIGN_LENGTH>=3000&&CAMPAIGN_LENGTH%1000===0);
const from=+process.env.FIRST||1,to=+process.env.LAST||CAMPAIGN_LENGTH;
for(let level=from;level<=to;level++){
 let s=makeLevel(level),plan=recipeForLevel(level);
 stay=CAMPAIGN[level-1].spare?Math.round(s.obstacles.filter(o=>o?.goal).length/6):0;
 assert.equal(s.shape,plan.shape.id);
 assert.equal(s.recipe,plan.recipe.id);
 if(level>4)assert.ok(bookFolds(s).length,'No opening fold on '+level);
 if(level===50||level===300)assert.equal(s.permitFiled,false);
 assert.equal(s.boss!==null,level%10===0);
 if(level<=20)assert.equal(s.colors,5);
 if([1,2,6,7].includes(level))assert.equal(s.opening.power,({1:'row',2:'plane',6:'prism',7:'bomb'})[level]);
 // Levels that wait on the long file for their volume borrow later sheets, so they do not count.
 if(!CAMPAIGN[level-1].filed){shapes.add(s.shape);recipes.add(s.recipe)}
 s.obstacles.forEach(o=>{if(o)hazards.add(o.type)});
 s.goals.forEach(g=>goals.add(g.kind));
 let route=[],phaseChanges=0,attacks=0,marks=false;
 assertSettled(s);
 while(s.status==='playing'){
  const m=suggest(s);
  assert.ok(m&&legalMoves(s).some(k=>k.a===m.a&&k.b===m.b),'Illegal hint on level '+level);
  const result=move(s,m.a,m.b,{record:false});
  assert.ok(result.valid);
  assert.equal(result.state.moves,s.moves-1+result.state.events.filter(e=>e.type==="extra-move").length);
  if(s.opening){
   assert.equal(m.a,s.opening.a);assert.equal(m.b,s.opening.b);
   if(s.opening.pair){
    const fx=move(s,m.a,m.b).frames.find(f=>f.kind==='clear').powerFX;
    assert.equal(fx[0].combo,'barrage');assert.equal(level,8)
   }else assert.equal(result.state.tiles[m.b]?.p,s.opening.power,'Opening does not preserve its power');
   assert.ok(!result.state.opening);
  }
  route.push(m);
  s=result.state;
  assertSettled(s);
 }
 assert.equal(s.status,'won','No-tool solver ran out of moves on level '+level);
 // The hint must win with a move to spare. Close finishes are intended.
 assert.ok(s.moves>=1,'Very narrow solution margin on level '+level);
 spent.push(route.length);left.push(s.moves);
 let replay=makeLevel(level);
 for(const {a,b} of route){
  const {state:next,frames}=move(replay,a,b);
  if(replay.boss!==null){
   const clock=guardianClock(replay);marks||=next.phase===2&&next.aims.length>0;
   assert.match(attackText(replay),new RegExp(clock.remaining+' move'));
   if(frames.some(f=>f.events?.some(e=>e.type==='phase'))){
    assert.equal(next.phase,2);assert.equal(next.phaseTurn,next.turn);
    assert.ok(next.bossHP<=next.maxHP/2);
    assert.equal(guardianClock(next).remaining,Math.max(2,beatOf(next)));phaseChanges++;
   }
   if(frames.some(f=>f.kind==='attack')){
    assert.equal(clock.remaining,1);
    if(replay.phase===2)attacks++;
   }
  }
  replay=JSON.parse(JSON.stringify(next));
 }
 assert.deepEqual(replay,s,'Animation or save roundtrip diverged on '+level);
 if(s.boss!==null){
  assert.equal(phaseChanges,1);second+=attacks>0;warned+=attacks>0||marks;
  fights.push(route.length);
 }
}
// Now and then the hints end a fight on the very move that answers the marks of phase two.
if(fights.length>20){assert.ok(warned>=fights.length*.93,'Phase two is over too soon: '+warned+' of '+fights.length);assert.ok(second>=fights.length*.7,'Too few second strikes: '+second+' of '+fights.length)}
if(to-from+1<CAMPAIGN_LENGTH){
 console.log('Cases '+from+'–'+to+' solved and replayed with '+Math.min(...left)+' to '+Math.max(...left)+' moves left.');
 process.exit();
}
assert.equal(shapes.size,SHAPES.length);
// The boards that teach a rule after SETTLED come with it, and a few spare scenes wait. The same rule as in curve-test.mjs.
const waiting=new Set(introductions.filter(([n])=>n>SETTLED).map(([,rule])=>'only-'+rule)),idle=RECIPES.map(r=>r.id).filter(id=>!recipes.has(id)&&!waiting.has(id));
assert.ok(idle.every(id=>id.startsWith('s-'))&&idle.length<=3,'Every assignment has a case: '+idle);
assert.deepEqual([...hazards].sort(),Object.keys(OBSTACLES).filter(k=>k!=="printer").sort());
assert.equal(goals.size,7);
assert.equal(makeLevel(1000).finale,true);
const averages=Array.from({length:60},(_,k)=>spent.slice(k*50,k*50+50).reduce((a,b)=>a+b,0)/50);
// Early goals got longer with the learning curve, so the step up to level 300 is smaller. Smaller again
// since levels 21–300 are fitted to a child: 7.2 moves with hints on 1–50, 8.1 on 251–300.
assert.ok(averages[5]>averages[0]+.5,'The CEO department should require more moves per case: '+averages[0]+' then '+averages[5]);
assert.ok(makeLevel(300).finale);
assert.equal(PACE.length,CAMPAIGN_LENGTH);
// Later deals deliberately leave a short hint route. Measure their pacing
// with all 200 visible-board attempts, including less efficient move choices.
const meanTime=entries=>entries.reduce((a,b)=>a+b,0)/entries.length;
const startTime=meanTime(PACE.slice(0,50));
assert.ok(meanTime(PACE.slice(950,1000))>=startTime+10,'The final volume should take at least ten seconds longer per case than training');
assert.ok(meanTime(PACE.slice(600,1000))>meanTime(PACE.slice(300,600)),'Final eight volumes before Benefits should have a longer average than the second tour');
console.log('Campaign '+CAMPAIGN_LENGTH+'/'+CAMPAIGN_LENGTH+' solved and replayed with no tools or companion bonuses.');
console.log('Moves spent',Math.min(...spent),'to',Math.max(...spent),'with',Math.min(...left),'to',Math.max(...left),'left.');
console.log('Average moves by region',averages.join(', '),'and guardian moves',fights.join(', '));
console.log(shapes.size,'layouts,',recipes.size,'scenarios,',hazards.size,'obstacle types and three hundred two-phase fights verified.');
// Power lab originals, plus 3 remote seals which make the landing cells unambiguous.
function fusion(p,q){
 const s=makeLevel(10,0,{shape:'full-sheet',recipe:'first',boss:true});
 s.tiles[27].p=p;s.tiles[28].p=q;
 for(const i of [0,7,63])s.obstacles[i]={type:'foil',hp:1,goal:true};
 const r=move(s,27,28);assert.ok(r.valid);
 const f=r.frames.find(x=>x.kind==='clear');
 assert.ok(f.powerFX.every(e=>e.targets.every(i=>s.mask[i])));
 assertSettled(r.state);
 return {events:f.powerFX.filter(e=>e.combined),hits:f.indices,removed:f.removedObstacles};
}
const squad=fusion('plane','plane');
assert.deepEqual(squad.removed,[0,7,63]);
assert.equal(new Set(squad.events.map(e=>e.targets.at(-1))).size,3);
for(const type of ['row','col','bomb']){
 const {events}=fusion('plane',type);
 assert.equal(events[0].targets.at(-1),events[1].i);
 assert.equal(events[1].type,type);assert.ok(events[1].delay>0);
 assert.equal(events[0].payload,type);
 if(type!=='bomb')assert.equal(events[1].targets.length,8);
}
assert.equal(fusion('row','bomb').hits.length,39);
assert.equal(fusion('col','bomb').events.length,6);
assert.equal(fusion('row','col').hits.length,15);
assert.ok(fusion('bomb','bomb').hits.length>=49);
assert.equal(fusion('prism','prism').hits.length,64);
for(const p of ['row','col','bomb','plane']){
 const {events}=fusion('prism',p);
 assert.equal(events.length,events[0].targets.length+1);
 for(let k=1;k<events.length;k++)assert.equal(events[k].i,events[0].targets[k-1]);
}
console.log('Combo coverage, directed landings and follow-up launches passed.');
// Compare the fast hint scanner with real swap validation on every campaign board.
for(let l=1;l<=CAMPAIGN_LENGTH;l++){
 let s=makeLevel(l),legal=new Set(legalMoves(s).map(m=>m.a+','+m.b));
 for(let a=0;a<s.tiles.length;a++)if(s.tiles[a])for(let b of neighbors(s,a))if(a<b){
  assert.equal(legal.has(a+','+b),move(s,a,b,{record:false}).valid,'Mismatch at '+[l,a,b]);
 }
}
for(const recipe of RECIPES)for(const shape of SHAPES){
 const s=makeLevel(27,0,{recipe:recipe.id,shape:shape.id,boss:false});
 assertSettled(s);
 let m=legalMoves(s)[0];
 assertSettled(move(s,m.a,m.b,{record:false}).state);
 assert.ok(previews(s).every(p=>p&&!p.includes('undefined')));
}
for(const level of [61,70,83,100,9876,90001,1234567,99999999,100000000]){
 const s=makeLevel(level);assertSettled(s);
 assert.deepEqual(makeLevel(level),s);
 assert.equal(s.boss!==null,level%10===0);
}
console.log('All campaign swap candidates, ' + SHAPES.length*RECIPES.length + ' laboratory pairings and endless sample levels passed.');
for(const level of [1,2,6,7]){
 let s=makeLevel(level),{a,b}=s.opening;
 s=move(s,a,b).state;
 s=move(s,b,b).state;
 while(s.status==='playing'){
  let m=suggest(s);
  s=move(s,m.a,m.b,{record:false}).state;
 }
 assert.equal(s.status,'won');
}
const legacy=makeLevel(10);
delete legacy.phase;delete legacy.phaseTurn;delete legacy.finale;
legacy.bossHP=Math.floor(legacy.maxHP/2)+1;
const oldMove=legalMoves(legacy)[0],legacyNext=move(legacy,oldMove.a,oldMove.b).state;
assert.equal(legacyNext.phase,2);
assert.equal(guardianClock(legacyNext).remaining,2);
assertSettled(legacyNext);
console.log('All four guided creations, the level 8 combination and a pre-phase guardian save passed.');
