// node long-file-test.mjs
// The tuned deals for 3,001–10,000. ALL=1 plays the hint through every level.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {CAMPAIGN_LENGTH,SHAPES,LONG_SHAPES,SHAPE_BY_ID,RECIPE_BY_ID,longPage,recipeForLevel} from './dist/level-catalog.mjs';
import {makeLevel,move,suggest,bookFolds} from './dist/engine.mjs';
import {longBudgets} from './dist/endless-budgets.mjs';
import {shiftBoard} from './dist/shifts.mjs';
import {init,prepBoard} from './dist/progress.mjs';
import {encodeSave,readSave} from './dist/transfer.mjs';
import {describeGoals} from './dist/objectives.mjs';

const first=Math.max(3001,CAMPAIGN_LENGTH+1),pages=[];
for(let level=3001;level<=10000;level++)pages.push(longPage(level));
assert.equal(longPage(3000),null);assert.equal(longPage(10001),null);
assert.ok(readFileSync(new URL('./dist/endless-budgets.mjs',import.meta.url)).length<40000);

const ids=[...SHAPES,...LONG_SHAPES].map(s=>s.id);
assert.equal(new Set(ids).size,ids.length);
const drawn=new Set(SHAPES.map(s=>s.rows.join('/')));
for(const {rows,mask,id} of LONG_SHAPES){
 assert.ok(rows.length===9&&rows.every(r=>/^[01]{9}$/.test(r))&&!drawn.has(rows.join('/')),id);
 const open=new Set([mask.indexOf(true)]);
 for(const i of open)for(const j of [i%9?i-1:-1,i%9<8?i+1:-1,i-9,i+9])if(mask[j])open.add(j);
 assert.equal(open.size,mask.filter(Boolean).length,id+' is in two pieces');
}
// A level never looks like the ones around it.
const seen={recipe:new Map(),shape:new Map(),combo:new Map()};
for(const [i,p] of pages.entries()){
 const level=3001+i,deal=longBudgets(level);
 assert.ok(deal&&deal.moves>=8&&deal.moves<=46&&[5,6].includes(deal.colors),'No deal for '+level);
 assert.equal(p.moves,deal.moves);
 const rest=(key,value,cases)=>{
  assert.ok(!seen[key].has(value)||i-seen[key].get(value)>=cases,'Repeated '+value+' at '+level);seen[key].set(value,i);
 };
 rest('shape',p.shape,90);
 if(!p.fastener)rest('recipe',p.recipe,20);
 rest('combo',[p.recipe,p.shape,p.extra].join('/'),90);
 if(p.extra&&i)assert.notEqual(p.extra,pages[i-1].extra,'Same terrain twice at '+level);
 if(i%10===0)for(const key of ['recipe','shape'])assert.equal(new Set(pages.slice(i,i+10).map(q=>q[key])).size,10);
 if(i+50<=pages.length){
  const near=pages.slice(i,i+50);
  assert.equal(new Set(near.map(q=>q.shape)).size,50);
  assert.ok(new Set(near.map(q=>q.recipe)).size>=44,'Too few scenarios after '+level);
 }
}
console.log('7,000 deals,',seen.shape.size,'silhouettes,',seen.recipe.size+1,'scenarios and',seen.combo.size,'combinations. Any 50 in a row use 50 silhouettes and at least 44 scenarios.');

const times=[];
for(let level=first;level<=10000;level++){
 const from=performance.now(),s=makeLevel(level);times.push(performance.now()-from);
 const page=pages[level-3001];
 assert.equal(s.shape,page.shape);assert.equal(recipeForLevel(level).shape.id,page.shape);
 assert.equal(s.moves,page.moves);assert.equal(s.concept?.id,page.fastener);
 assert.ok(bookFolds(s).length,'No opening fold on '+level);
 assert.ok(describeGoals(s).length<=3);
 const rules=new Set(s.obstacles.flatMap(o=>!o||o.type==='permit'?[]:o.type==='flap'?'fold':o.type));
 for(const [rule,on] of Object.entries({wind:s.gravity.rotates,current:s.current.length,portals:s.portals.length,seams:s.seams.length,restore:s.patches,cargo:s.cargoStarts.length,concept:s.concept}))if(on)rules.add(rule);
 assert.ok(rules.size<=4,'Too many rules on '+level);
 if(RECIPE_BY_ID[s.recipe].feature==='fold')assert.ok(s.fold);
}
times.sort((a,b)=>a-b);
console.log('Board setup: median',times[times.length>>1].toFixed(2)+'ms, 99th percentile',times[Math.floor(times.length*.99)].toFixed(2)+'ms.');
assert.ok(times[times.length>>1]<16);

// Overtime, seeded variants and levels past 10,000 keep the stream they shipped
// with. This digest was taken from the code before the long file existed.
const hash=createHash('sha256'),add=s=>hash.update(JSON.stringify(s));
for(let level=3001;level<=10000;level+=13){add(makeLevel(level,1+level%97));if(level%10)add(makeLevel(level,level%3,{overtime:true}))}
for(let level=10001;level<1e8;level=Math.floor(level*1.07)+1)add(makeLevel(level));
for(let round=1;round<=300;round+=3)add(shiftBoard('overtime',round,2,round%2?0:4242));
assert.equal(hash.digest('hex'),'92a413c55666cac60f5e7095a2a3e5a2d1dcc17f4144fb27fef231f24d601096');

// Saves from a fastener board deep in the file still travel.
const save=init({highest:9000,stars:{},mode:'journey',coins:0,boosts:{cut:0,cross:0,prism:0},equipped:0,settings:{theme:'dark',musicVolume:40,soundVolume:72}});
for(const fastener of ['clips','ticket','blot','pin']){
 const level=3001+pages.findLastIndex(p=>p.fastener===fastener);save.highest=level;
 let b=save.journey=prepBoard(save,{...makeLevel(level),partner:0,uses:0});
 const m=suggest(b);b=save.journey=move(b,m.a,m.b,{record:false}).state;
 const back=await readSave(new Blob([encodeSave(save)]));
 assert.deepEqual(back.journey.concept,b.concept);assert.deepEqual(back.journey.tiles,b.tiles);
}
let played=0,least=Infinity;
for(let level=first;level<=10000;level+=process.env.ALL?1:31){
 let s=makeLevel(level);
 while(s.status==='playing'){const m=suggest(s);s=move(s,m.a,m.b,{record:false}).state}
 assert.equal(s.status,'won','Hint loss at '+level);assert.ok(s.moves>=5,'Narrow solution at '+level);
 least=Math.min(least,s.moves);played++;
}
console.log(played,'hint routes won without tools or staff, with at least',least,'moves to spare. The older stream is unchanged.');
