// The barricade is a trial: the rule, the strict save, and that no other board knows about it.
import assert from 'node:assert/strict';
import {hitWall,standing,openColumns,build,validWall,wallLabel} from './dist/barricade.mjs';
import {makeLevel,move,legalMoves} from './dist/engine.mjs';
import {newTrial,tests} from './dist/testroom.mjs';
const s=newTrial('barricade');assert(tests.has('barricade')&&s.testId==='barricade');
assert.equal(s.wall.length,3);assert.deepEqual(openColumns(s),[]);assert(Array.from({length:s.n},(_,c)=>standing(s,c)).every(Boolean));
// Straight up: only the piece over the column is hit, a gap lets it through, and what is left over flies on.
const b=structuredClone(s),[a,c]=b.wall;
assert.equal(hitWall(b,[0,9,18],0),0);assert.equal(a.hp,a.max-3);assert.equal(c.hp,c.max);
c.hp=2;assert.equal(hitWall(b,[3,4,5],0),1);assert.equal(c.hp,0);assert.equal(hitWall(b,[3,4,5],5),8);
assert.equal(hitWall(b,[0,1,40],5),1);assert.equal(a.hp,a.max-3-2-5+0,'what a power adds follows most of the wave');
// Nothing gets lost on the way: furniture and boss together lose exactly what an ordinary fight would take.
let t=s,moves=0;
while(t.status==='playing'){const m=legalMoves(t)[0],open={...structuredClone(t)};delete open.wall;
 const x=move(t,m.a,m.b,{record:false}).state,y=move(open,m.a,m.b,{record:false}).state,lost=t.wall.reduce((n,w,k)=>n+w.hp-x.wall[k].hp,0)+t.bossHP-x.bossHP;
 if(y.bossHP>0&&x.phase===y.phase)assert.equal(lost,t.bossHP-y.bossHP);assert(x.wall.every((w,k)=>w.hp>=0&&w.hp<=t.wall[k].hp));assert(validWall(x));t=x;moves++}
assert(moves>3);
// Strict.
for(const bad of [x=>x.testId='boss-100',x=>x.wall[0].hp=99,x=>x.wall[0].kind='throne',x=>x.wall[1].from=0,x=>x.wall[0].more=1,x=>x.wall=[],x=>x.boss=null,x=>x.wall[2].to=40]){const x=structuredClone(s);bad(x);assert(!validWall(x))}
for(let l=10;l<=1000;l+=10)assert(!('wall' in makeLevel(l)));
assert.match(wallLabel(s),/Filing cabinet 50 of 50/);
console.log('Barricade trial verified in',moves,'moves');
