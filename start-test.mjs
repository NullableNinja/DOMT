// The quiet start: labels name new powers, and nothing opens over a board on levels 1–10.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {labelFor,quietKey,waitsFor,QUIET} from './dist/labels.mjs';
import {giftLevels} from './dist/curriculum.mjs';
import {makeLevel,POWERS,OBSTACLES} from './dist/engine.mjs';
import {encounterKeys,lesson} from './dist/training.mjs';
import {hasCard} from './dist/schedule.mjs';

// A new player's seen list after each opening and each label.
const seen={},cards=[];
for(let l=1;l<=QUIET;l++){
 const b=makeLevel(l),keys=encounterKeys(b),card=keys.filter(k=>k!=='intro'&&!seen[k]&&!quietKey(l,k));
 if(b.boss!==null||card.length)cards.push(l);
 assert.ok(!card.some(k=>Object.hasOwn(POWERS,k)),'no power card before level '+l);
 if(b.boss===null)assert.equal(hasCard({seen:{...seen},settings:{}},b,keys.filter(k=>k!=='intro')),card.length>0);
 for(const k of card)seen[k]=true;
 const named=new Set();
 for(let n=0;n<12;n++){
  const x=labelFor(b,seen,l,named);if(!x)break;
  assert.ok(b.tiles[x.i]?.p);assert.ok((x.name+x.text).length<36);named.add(x.key);for(const k of x.known)seen[k]=true;
  assert.ok(n<8);
 }
}
assert.deepEqual(cards,[4,5,10],'one new obstacle, the first fold and the first boss');
// A lucky Kite or Fan is named, but its own level still explains it.
for(const [level,p] of Object.entries(giftLevels))if(p!=='col'){
 const s=makeLevel(3),i=s.tiles.findIndex(t=>t);s.tiles[i].p=p;
 const early=labelFor(s,{},3);assert.equal(early.i,i);assert.deepEqual(early.known,[]);assert.ok(waitsFor(p,level-1)&&!waitsFor(p,+level));
 assert.equal(labelFor(s,{},3,new Set([p])),null,'once on a board');
 assert.ok(labelFor(s,{},+level).known.includes(p));
 const own=makeLevel(+level);assert.ok(encounterKeys(own).includes(p)&&!quietKey(+level,p),p+' has its card at '+level);
}
// Players who know a power see nothing. One Rocket teaches both directions.
{const s=makeLevel(3),i=s.tiles.findIndex(t=>t);s.tiles[i].p='row';
 assert.deepEqual(labelFor(s,{}).known,['socket','row','col']);assert.equal(labelFor(s,{row:true}),null);
 const all=Object.fromEntries(Object.keys(POWERS).map(k=>[k,true]));
 for(let l=1;l<=60;l++)assert.equal(labelFor(makeLevel(l),{...all,mix:true}),null);}
assert.equal(labelFor(makeLevel(8),{}).key,'mix');
assert.doesNotMatch(lesson('socket')[1],/obstacle|patch/i);
const css=readFileSync('dist/start.css','utf8');assert.match(css,/prefers-reduced-motion/);
console.log('Cards only at levels '+cards.join(', ')+' in the first ten. Labels do the rest.');
