// The weekly ladder's shapes. They draw the ranks and decide nothing. node caseshape-test.mjs
import assert from 'node:assert/strict';
import {shapeOf,shapeArt,shapeSays,shapeStep,shapeKeep,shapePanel,playShape,usedShapes,FIXED,HATCHED} from './dist/caseshape.mjs';
import {TOP,KEEP_RANK,FIRST_WEEK} from './dist/caseladder.mjs';
import {storyAt,thisWeek,prizeFor} from './dist/caseweek.mjs';
import {STORIES} from './dist/caseweek-story.mjs';
import {isKeepsake,keepsakeArt} from './dist/keepsakes.mjs';
import {TREASURES} from './dist/catalog.mjs';

assert.equal(thisWeek(Date.UTC(2027,0,4)/864e5),FIRST_WEEK);
// A story never comes back in the same shape as the time before, and no shape runs twice in a row.
const id=w=>shapeOf(w)?.id||null,seen=new Set();
for(let w=FIRST_WEEK-10;w<FIRST_WEEK+200;w++){
 if(id(w)){assert.notEqual(id(w),id(w+1));seen.add(id(w))}
 assert.equal(storyAt(FIRST_WEEK+w%24),storyAt(FIRST_WEEK+w%24+STORIES.length));
 if(w>=FIRST_WEEK&&(id(w)||id(w+24)))assert.notEqual(id(w),id(w+24));
}
assert.deepEqual([...seen].sort(),['castle','dino','dragon','duck','fountain']);
// Every rank changes the picture, and the same rank always draws the same one.
for(let w=FIRST_WEEK;w<FIRST_WEEK+15;w++){const x=shapeOf(w);if(!x)continue;
 if(!x.egg)assert.equal(x.parts.length,TOP,x.id);
 const art=Array.from({length:TOP+1},(_,q)=>shapeArt(x,q));
 art.forEach((a,q)=>{assert.ok(!/undefined|NaN|\bid=/.test(a),x.id+' '+q);assert.equal(a,shapeArt(x,q));assert.ok(a.length<40000);assert.ok(shapeSays(x,q).length<90);if(q){assert.notEqual(a,art[q-1],x.id+' rank '+q);assert.ok(shapeStep(x,q))}});
 assert.equal(shapeArt(x,TOP+5),art[TOP]);assert.equal(shapeStep(x,TOP+1),'');assert.ok(!/undefined|NaN/.test(shapePanel(x,TOP+5)));
 const s={benefits:{case:{weeks:{},roses:0}}},p=prizeFor(s,0,w,KEEP_RANK);assert.equal(p.id,x.egg?'k-'+x.id:'k-sparks');
}
for(const x of HATCHED){assert.ok(isKeepsake(x.id));assert.ok(TREASURES.some(t=>t.id===x.id&&t.won));assert.ok(!/undefined|NaN/.test(keepsakeArt(x.id)))}
// A week can be claimed, for a holiday or a season.
FIXED[FIRST_WEEK+1]='fountain';FIXED[FIRST_WEEK+2]=null;assert.equal(id(FIRST_WEEK+1),'fountain');assert.equal(id(FIRST_WEEK+2),null);delete FIXED[FIRST_WEEK+1];delete FIXED[FIRST_WEEK+2];
// The bookmark: plays what is new, once, and never throws over broken storage.
{const m=new Map(),store={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)},el={innerHTML:'',isConnected:false,classList:{toggle(){},remove(){}},querySelector:()=>null},root={querySelector:()=>el},w=FIRST_WEEK;
 assert.equal(playShape(root,w,4,{store}),4);assert.equal(playShape(root,w,4,{store}),0);assert.equal(playShape(root,w,7,{store}),3);assert.equal(playShape(root,w,9,{store,moving:false}),0);assert.equal(playShape(root,w,9,{store}),0);
 assert.equal(playShape(root,w+1,2,{store}),2);assert.equal(playShape(root,w+4,2,{store}),0);m.set('unfolded-preview-shape-v1','{');assert.equal(usedShapes(store).read(),null);
 const bad={getItem(){throw 1},setItem(){throw 1}};assert.equal(playShape(root,w,1,{store:bad}),1)}
shapeKeep(FIRST_WEEK);
console.log('Five shapes, every rank visible, nothing saved, no luck.');
