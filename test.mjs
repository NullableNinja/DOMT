import {CAMPAIGN_LENGTH,makeLevel,legalMoves,findMatches,move,suggest,isSolid,SHAPES,RECIPES,OBSTACLES} from './dist/engine.mjs';
import assert from 'node:assert/strict';
for(let i=1;i<=CAMPAIGN_LENGTH;i++){
 let s=makeLevel(i);assert.equal(findMatches(s).length,0);assert.ok(legalMoves(s).length);assert.deepEqual(s,makeLevel(i));assert.equal(s.boss!==null,i%10===0);
 let m=legalMoves(s)[0],r=move(s,m.a,m.b);assert.ok(r.valid);assert.equal(r.state.moves,s.moves-1+r.state.events.filter(e=>e.type==='extra-move').length);assert.ok(r.state.tiles.every((t,j)=>(!r.state.mask[j]||isSolid(r.state,j))?!t:!!t));assert.equal(findMatches(r.state).length,0);
}
console.log(CAMPAIGN_LENGTH,'deterministic boards passed generation, legal move, match resolution and refill checks.');
let wins=0;
for(let i of [1,2,3,4,5,6,7,8,9,10,11,15,20,25,30,40,50,75,100,200]){
 let s=makeLevel(i);while(s.status==='playing'){let m=suggest(s);if(!m)throw Error('No legal move');s=move(s,m.a,m.b,{record:false}).state;}if(s.status==='won')wins++;console.log(i,s.status,s.moves,s.bossHP,s.goals.map(g=>g.done+'/'+g.total).join(' '));
}
console.log('Greedy simulation wins:',wins,'/20');
// Purpose-built match patterns for the player-facing power-up rules.
function pattern(cells){
 let s={n:5,mask:Array(25).fill(true),tiles:Array.from({length:25},(_,i)=>({c:(Math.floor(i/5)*2+i%5)%5,p:null}))};
 for(let i of cells)s.tiles[i].c=5;return findMatches(s).find(g=>g.cells.includes(cells[0]))?.power;
}
assert.equal(pattern([0,1,2,3]),'row');
assert.equal(pattern([0,5,10,15]),'col');
assert.equal(pattern([0,1,5,6]),'plane');
assert.equal(pattern([1,5,6,7,11]),'bomb');
assert.equal(pattern([0,1,2,3,4]),'prism');
let p=makeLevel(10); p.tiles[0]?.p;let pair=legalMoves(p).find(m=>m.a!==m.b);p.tiles[pair.a].p='row';p.tiles[pair.b].p='bomb';let combo=move(p,pair.a,pair.b);assert.ok(combo.valid);assert.ok(combo.state.bossHP<p.bossHP);
console.log('All four special creation patterns, both rocket orientations, and a combined boss attack passed.');
function checkBoard(s){
 assert.equal(findMatches(s).length,0);
 for(let i=0;i<s.mask.length;i++)assert.equal(!!s.tiles[i],s.mask[i]&&!isSolid(s,i),`${s.recipe} ${s.shape} ${i}`);
 if(s.status==='playing')assert.ok(legalMoves(s).length);
}
for(let r of RECIPES)for(let id of r.shapes){let s=makeLevel(27,2,{recipe:r.id,shape:id});checkBoard(s);let m=legalMoves(s)[0];checkBoard(move(s,m.a,m.b).state);}
for(let shape of SHAPES){let s=makeLevel(27,0,{recipe:'first',shape:shape.id});checkBoard(s);}
console.log(SHAPES.length,'cutouts and',RECIPES.length,'scenario recipes passed:',Object.keys(OBSTACLES).length,'obstacle definitions.');
const hit=(s,i,booster='cut')=>{let r=move(s,i,i,{booster});assert.ok(r.valid);return r.state};
// The first level of the second half that uses a rule. Which one that is may change.
const using=(f,from=11)=>{for(let l=from;;l++){const s=makeLevel(l);if(s.boss===null&&f(s))return s}};
let gate=using(s=>s.fold);let gateIndex=gate.fold.gate;let original=gate.mask.filter(Boolean).length;
for(let k=0;k<2&&!gate.fold.opened;k++)gate=hit(gate,gateIndex);
assert.ok(gate.fold.opened);assert.ok(gate.mask.filter(Boolean).length>original);checkBoard(gate);
let seam=using(s=>s.seams.length);let a=seam.seams[0].a;seam=hit(seam,a);assert.equal(seam.seams[0].hp,0);
let wind=using(s=>s.gravity.rotates),dir=wind.gravity.dir;for(let i=0;i<3;i++){let m=legalMoves(wind)[0];wind=move(wind,m.a,m.b).state;}assert.notEqual(wind.gravity.dir,dir);
let current=using(s=>s.current.length),m=legalMoves(current)[0];current=move(current,m.a,m.b).state;assert.ok(current.events.some(e=>e.type==='current'));
let portal=using(s=>s.portals.length);assert.ok(portal.portals.length);let b=portal.portals[0].to;let portResult=move(portal,b,b,{booster:'cut'});assert.ok(portResult.frames.some(f=>f.events?.some(e=>e.type==='portal')));
let restored=using(s=>s.patches),ri=restored.patches.findIndex(Boolean),done=restored.goals.find(g=>g.kind==='restore').done;restored=hit(restored,ri,'cross');assert.ok(restored.goals.find(g=>g.kind==='restore').done>done);
let delivery=using(s=>s.cargoStarts.length),exit=delivery.exits[0];for(let k=0;k<12&&delivery.status==='playing'&&!delivery.goals.find(g=>g.kind==='cargo').done;k++)delivery=hit(delivery,exit,'cross');assert.ok(delivery.goals.find(g=>g.kind==='cargo').done);
let powers=['row','col','plane','bomb','prism'];
for(let [i,power] of powers.entries())for(let q of powers.slice(i)){let state=makeLevel(10,0,{recipe:'first',shape:'full-sheet',boss:true}),a=18,b=19;state.tiles[a].p=power;state.tiles[b].p=q;let r=move(state,a,b);assert.ok(r.valid);assert.ok(r.state.bossHP<state.bossHP);checkBoard(r.state)}
console.log('Fold, seams, wind, moving strip, portals, restoration, delivery, and all 15 power pair variants passed.');
