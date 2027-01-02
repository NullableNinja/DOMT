// Browser-independent v2 checks. Use real engine moves, including the frame stream
// consumed by the browser. No DOM shims or special simulation branches.
import assert from 'node:assert/strict';
import {CAMPAIGN_LENGTH,makeLevel,bookFolds,foldTargets,FOLDS,findMatches,OBSTACLES,isSolid,move,legalMoves,applyJam,POWER_RULES,powerLesson,suggest,BOSSES} from './dist/engine.mjs';
import {describeGoals,previews} from './dist/objectives.mjs';

const sample=()=>makeLevel(10,0,{shape:'full-sheet',recipe:'first',boss:true});
const settle=s=>{
 assert.equal(findMatches(s).length,0,'outstanding matches');
 assert.ok(s.tiles.every((t,i)=>!!t===(!!s.mask[i]&&!isSolid(s,i))),'occupancy');
 if(s.status==='playing')assert.ok(legalMoves(s,1).length);
};
function step(s,a,b,opts={}){
 const before=JSON.stringify(s),r=move(s,a,b,opts);
 assert.equal(JSON.stringify(s),before,'input mutated');
 assert.ok(r.valid);
 assert.deepEqual(move(s,a,b,{...opts,record:false}).state,r.state,'animation divergence');
 settle(r.state);return r;
}
function pattern(indices,id){
 const s=sample();
 s.tiles=s.tiles.map((_,i)=>({c:indices.includes(i)?5:(i%8+2*Math.floor(i/8))%5,p:null}));
 const match=findMatches(s).find(g=>g.cells.includes(indices[0]));
 assert.equal(match.power,id);
}
pattern([0,1,2,3],'row');pattern([0,8,16,24],'col');
pattern([0,1,8,9],'plane');pattern([0,1,2,8,16],'bomb');
pattern([0,1,2,3,4],'prism');pattern([0,1,2,3,4,5],'crane');
pattern([0,1,2,8,9,10],'stamp');pattern([0,1,2,8,9],'fan');
pattern([0,1,2,3,8,16],'kite');
const specials=Object.keys(POWER_RULES);
let mixes=0;
for(const p of specials)for(const q of specials){
 const s=sample();s.tiles[27].p=p;s.tiles[28].p=q;
 const r=step(s,27,28);
 const first=r.frames.find(x=>x.kind==='clear');
 assert.ok(first.powerFX.some(e=>e.combined));
 assert.ok(first.powerFX.every(e=>s.mask[e.i]&&e.targets.every(i=>s.mask[i])));
 assert.ok(r.state.bossHP<s.bossHP);mixes++;
}
for(const axis of ['row','col']){
 const s=sample();
 const best=axis==='row'?[48,49,50]:[6,14,22];
 for(const i of [...best,0])s.obstacles[i]={type:'foil',hp:1,goal:true};
 s.tiles[27].p='plane';s.tiles[28].p=axis;
 s.tiles[axis==='row'?54:46].p='bomb';
 const r=step(s,27,28);
 const first=r.frames.find(x=>x.kind==='clear');
 const [plane,rocket]=first.powerFX;
 assert.equal(plane.type,'plane');assert.equal(plane.payload,axis);
 assert.equal(plane.cargoOrigin,27);
 assert.ok(first.powerFX.slice(2).length>0);
 assert.ok(first.powerFX.slice(2).every(e=>e.delay>=rocket.delay));
 assert.equal(rocket.type,axis);assert.equal(rocket.i,plane.targets[0]);
 assert.ok(rocket.delay>=600,'wait until the plane arrives');
 assert.ok(best.every(i=>first.removedObstacles.includes(i)));
 assert.ok(rocket.targets.every(i=>axis==='row'?Math.floor(i/8)===6:i%8===6));
}
console.log('Power formations,',mixes,'ordered combos and both plane-delivered rocket orientations passed.');
const tested={};
for(let n=5;n<=CAMPAIGN_LENGTH;n++){
 const s=makeLevel(n);
 for(const kind of Object.keys(FOLDS)){
  const list=bookFolds(s,kind);
  if(!list.length)continue;
  for(const [a,b] of [list[0],list.at(-1)]){
   const r=step(s,a,b,{book:kind});
   assert.ok(r.state.foldUsed);
   assert.equal(r.state.turn,s.turn);
   assert.equal(r.frames[0].kind,'book');
   assert.equal(r.frames[0].foldKind,kind);
   assert.equal(bookFolds(r.state,'tear').length,0);
   assert.ok(!r.frames.some(f=>f.kind==='attack'));
   tested[kind]=(tested[kind]||0)+1;
  }
 }
}
{
 const s=sample();s.tiles[8].p='prism';s.tiles[53].p='kite';
 const copied=step(s,15,8,{book:'copy'}).state;
 assert.equal(copied.tiles[8].p,'prism');assert.equal(copied.tiles[15].p,'prism');
 assert.ok(!move(copied,8,53,{book:'fusion'}).valid);
 assert.ok(!move(s,8,22,{book:'copy'}).valid);
 const fused=step(s,53,8,{book:'fusion'});
 assert.equal(fused.frames[1].powerFX[0].combo,'confetti-chain');
 assert.ok(!move(s,53,8,{book:'missing'}).valid);
 const folded=makeLevel(428);
 const r=step(folded,folded.fold.gate,folded.fold.gate,{book:'tear'});
 assert.ok(r.state.fold.opened);
 assert.equal(r.state.goals.find(g=>g.kind==='unfold').done,1);
 const accordion=step(s,27,27,{book:'accordion'});
 assert.deepEqual(foldTargets(s,'accordion',27),[27,28]);
 const state=accordion.frames.find(f=>f.kind==='fall').state;
 // The outside pieces slide in, eliminating two central tiles.
 assert.deepEqual(state.tiles[27],s.tiles[26]);assert.deepEqual(state.tiles[28],s.tiles[29]);
}
console.log('Free fold previews, charge consumption, copy, remote fusion, pocket tearing and horizontal compression passed.',tested);
const barrier=(s,i,type)=>{
 const def=OBSTACLES[type];
 s.obstacles[i]={type,hp:def.hp,goal:false,...(['receipt','colorlock','elementseal'].includes(type)?{color:2}:{})};
 if(def.solid)s.tiles[i]=null;
};
const cut=(s,i)=>step(s,i,i,{booster:'cut'});
for(const type of Object.keys(OBSTACLES)){
 const s=sample();barrier(s,27,type);
 const r=cut(s,27);
 assert.ok(!r.state.obstacles[27]||r.state.obstacles[27].hp<OBSTACLES[type].hp,type);
}
for(const type of ['safe','payroll','memo','copier','mailbox','carbon','spotlight','paperwork','bubble','shredder','clock','magnet','blackout']){
 let s=sample();
 if(type==='bubble')barrier(s,26,'foil');
 if(type==='paperwork')barrier(s,25,'ink');
 barrier(s,27,type);
 if(['clock','shredder','magnet','blackout'].includes(type)){
  s.turn=2;
  if(type==='blackout')s.turn=1;
  // Use a legal distant move which avoids the hazard.
  const key={clock:'heal',shredder:'spread',magnet:'magnet',blackout:'spread'}[type];
  assert.ok(legalMoves(s).some(({a,b})=>step(s,a,b).state.events.some(e=>e.type===key)),type);
  continue;
 }
 for(let i=1;i<OBSTACLES[type].hp;i++)s=cut(s,27).state;
 const r=cut(s,27),first=r.frames.find(f=>f.kind==='clear');
 switch(type){
  case 'memo':case 'safe':assert.equal(r.state.moves,s.moves+1);break;
  case 'payroll':assert.ok(r.state.score>=500);break;
  case 'copier':assert.equal(first.created.filter(i=>first.state.tiles[i]?.p==='plane').length,2);break;
  case 'spotlight':assert.equal(first.state.tiles[27].p,'bomb');break;
  case 'mailbox':assert.ok(first.powerFX.some(p=>p.type==='row'));break;
  case 'carbon':assert.ok(first.created.length>=2);break;
  case 'paperwork':assert.equal(r.state.obstacles[25],null);break;
  case 'bubble':assert.equal(r.state.obstacles[26],null);break;
 }
}
assert.equal(BOSSES.length,30);
for(const n of [50,300]){
 const s=makeLevel(n);
 const i=s.obstacles.findIndex(o=>o?.type==='permit');assert.ok(i>=0);
 assert.ok(describeGoals(s)[0].detail.includes('permit'));
 assert.ok(previews(s).some(x=>x.includes('permit')));
 s.bossHP=1;
 const blocked=cut(s,s.tiles.findIndex(t=>t&&!t.p)).state;
 assert.equal(blocked.bossHP,1);assert.equal(blocked.status,'playing');
 const submitted=cut(cut(s,i).state,i).state;
 assert.equal(submitted.permitFiled,true);assert.equal(submitted.status,'won');
}
{
 const s=sample();s.tiles[57].p='kite';s.tiles[59]={cargo:true,c:-1,p:null};
 for(let n=1;n<s.n;n++){
  const changed=applyJam(s);assert.ok(changed.every(i=>Math.floor(i/s.n)===s.n-n));
  assert.equal(s.jamRows,n);
  assert.equal(s.tiles[57].p,'kite');assert.ok(s.tiles[59].cargo);settle(s);
 }
 assert.deepEqual(applyJam(s),[]);assert.equal(s.status,'lost');
}
console.log(Object.keys(OBSTACLES).length,'hazards, timed effects, permits and printer pressure passed.');
for(const id of [...specials,'slime','foil']){
 const s=powerLesson(id);
 const goal=describeGoals(s)[0];
 assert.ok(goal.text&&!goal.text.includes('undefined')&&goal.detail);
 settle(s);
 const m=suggest(s),first=step(s,m.a,m.b);
 assert.equal(first.state.status,'playing');
 if(id==='slime'){
  assert.equal(first.state.obstacles[27].hp,1);
  assert.deepEqual(first.state.opening,{a:19,b:27});
 }else{
  const power=id==='foil'?'row':id;
  assert.equal(first.state.tiles[first.state.followUp].p,power);
 }
 const n=suggest(first.state),second=step(first.state,n.a,n.b);
 assert.equal(second.state.status,'won');
 assert.equal(second.state.moves,0);assert.equal(second.state.turn,2);
 assert.equal(describeGoals(second.state)[0].done,1);
}
console.log('All 11 interactive lessons create their power or clear their obstacle using exactly two actions.');
for(const id of [...specials,'slime','foil']){
 const s=powerLesson(id),{a,b}=s.opening;
 assert.deepEqual(legalMoves(s),[{a,b}]);
 assert.ok(!move(s,1,2).valid&&!move(s,a,a,{booster:'cross'}).valid);
 assert.deepEqual(bookFolds(s,'tear'),[]);
 assert.deepEqual(move(s,b,a).state,move(s,a,b).state);
}
import {advanceShift,afterShiftMove,countFor,directors,fileShift,shiftBoard,shiftTitle} from './dist/shifts.mjs';
for(const id of ['perfect','jam','rush','overtime']){
 const save={records:{}};
 const count=id==='overtime'?18:countFor(id);
 let s=shiftBoard(id);
 for(let i=1;i<=count;i++){
  assert.equal(s.round,i);
  assert.ok(!shiftTitle(s).includes('undefined'));
  if(id==='rush')assert.equal(s.level,directors[i-1]);
  if(id==='perfect'){
   assert.ok(!move(s,0,1).valid);
   assert.ok(legalMoves(s).every(m=>s.tiles[m.a]?.p&&s.tiles[m.b]?.p));
  }
  if(id==='jam')assert.deepEqual(s.goals.map(g=>g.total),[28,28]);
  if(id==='overtime')assert.equal(s.boss,null);
  while(s.status==='playing'){
   const {a,b}=suggest(s),r=step(s,a,b);
   const changed=afterShiftMove(s,r.state);
   if(changed.length){
    assert.equal(id,'jam');assert.equal(r.state.turn%3,0);
    for(const i of changed)assert.equal(r.state.obstacles[i].type,'printer');
   }
   s=JSON.parse(JSON.stringify(r.state));settle(s);
  }
  assert.equal(s.status,'won',id+' '+i);
  if(id==='jam')assert.ok(s.jamRows>=2,'printer never got to work');
  assert.ok(fileShift(save,s));assert.ok(!fileShift(save,s));
  assert.equal(save.records[id].wins,i);
  if(i<count){
   const next=advanceShift(s);
   if(id==='rush'||id==='overtime'){
    const base=shiftBoard(id,i+1,0);
    assert.equal(next.moves-base.moves,Math.min(s.moves,id==='rush'?5:6));
   }
   s=next;
  }
 }
}
let budget=Infinity;
for(const k of [...Array.from({length:120},(_,k)=>k+1),89730000,89730001,987654321]){
 const s=shiftBoard('overtime',k);
 assert.equal(s.boss,null);assert.ok(s.level>300&&s.level%10!==0);
 assert.ok(s.moves<=budget&&s.moves>=9);
 budget=s.moves;settle(s);
}
console.log('8 Perfect Filing routes, 6 Boss Rush fights, 1 printer run and 18 consecutive Overtime files passed. Long-run files stay boss-free.');
const reviews=Array.from({length:CAMPAIGN_LENGTH/10},(_,k)=>(k+1)*10).filter(n=>BOSSES[(n/10-1)%BOSSES.length].rival);
assert.equal(reviews.filter(n=>n<=300).length,9);
assert.equal(reviews.length,CAMPAIGN_LENGTH*.03);
for(const level of reviews){
 let b=makeLevel(level);
 assert.equal(BOSSES[b.boss].name,'Redline');
 let strikes=0;
 for(let k=0;k<12&&b.status==='playing';k++){
  const {a,b:to}=legalMoves(b)[0];
  const r=move(b,a,to);
  for(const f of r.frames.filter(f=>f.kind==='attack')){
   strikes++;
   assert.ok(f.indices.length<= (f.state.phase===1?2:3));
   assert.ok(f.indices.every(i=>f.state.obstacles[i]?.type==='tape'));
   assert.ok(f.state.obstacles.filter(o=>o?.type==='tape').length<=8);
  }
  b=r.state;
 }
 assert.ok(strikes>0);
}
console.log('All',reviews.length,'recurring rival encounters attack with removable red tape.');
