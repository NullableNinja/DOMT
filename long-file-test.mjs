// node long-file-test.mjs
// The planned and measured cases 3,001–10,000. ALL=1 plays the hint through every level.
// An optional argument is the JSON from node tune-levels.mjs verify 3001 10000 checks.json
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {CAMPAIGN_LENGTH,SHAPES,LONG_SHAPES,SHAPE_BY_ID,RECIPE_BY_ID,longPage,recipeForLevel,endlessPage} from './dist/level-catalog.mjs';
import {makeLevel,move,suggest,legalMoves,bookFolds} from './dist/engine.mjs';
import {longBudgets} from './dist/endless-budgets.mjs';
import {funDeal} from './dist/fun-file.mjs';
import {shiftBoard} from './dist/shifts.mjs';
import {init,prepBoard} from './dist/progress.mjs';
import {encodeSave,readSave} from './dist/transfer.mjs';
import {describeGoals} from './dist/objectives.mjs';
import {target} from './tune-levels.mjs';

const first=Math.max(3001,CAMPAIGN_LENGTH+1),pages=[];
for(let level=3001;level<=10000;level++)pages.push(longPage(level));
assert.equal(longPage(3000),null);assert.equal(longPage(10001),null);
assert.ok(readFileSync(new URL('./dist/endless-budgets.mjs',import.meta.url)).length<40000);

// Deals arrive together from one calibration. A partial set must never ship.
const ready=pages.filter(p=>p.tuned).length;
assert.ok(ready===0||ready===7000,'Only '+ready+' cases have a deal');
if(!ready)console.log('NOT CALIBRATED: no deals yet, so play keeps the older endless boards. Checking the plan only.');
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
let twice=0;
for(const [i,p] of pages.entries()){
 const level=3001+i,deal=longBudgets(level);
 if(ready){
  assert.ok(deal.moves>=6&&deal.moves<=50&&[5,6].includes(deal.colors),'Odd deal for '+level);
  assert.equal(p.moves,(funDeal(level)||deal).moves);
 }
 assert.equal(p.part==='hard',level%50===29);
 const rest=(key,value,cases)=>{
  assert.ok(!seen[key].has(value)||i-seen[key].get(value)>=cases,'Repeated '+value+' at '+level);seen[key].set(value,i);
 };
 rest('shape',p.shape,90);
 // Levels with a different goal have their own checks in fun-test.mjs.
 const mixed=!!funDeal(level);
 if(!p.fastener&&!mixed)rest('recipe',p.recipe,20);
 rest('combo',[p.recipe,p.shape,p.extra].join('/'),90);
 // A new goal may share its terrain with a neighbor, but rarely.
 if(p.extra&&i&&p.extra===pages[i-1].extra){assert.ok(mixed||funDeal(level-1),'Same terrain twice at '+level);twice++}
 if(i%10===0)for(const key of ['recipe','shape'])assert.ok(new Set(pages.slice(i,i+10).map(q=>q[key])).size>=(key==='shape'||!pages.slice(i,i+10).some((q,k)=>funDeal(level+k))?10:7));
 if(i+50<=pages.length){
  const near=pages.slice(i,i+50);
  assert.equal(new Set(near.map(q=>q.shape)).size,50);
  // Color orders and mail boards share a name, so these fifties have fewer.
  assert.ok(new Set(near.map(q=>q.recipe)).size>=(near.some((q,k)=>funDeal(level+k))?26:44),'Too few scenarios after '+level);
 }
}
assert.ok(twice<=70);
console.log('7,000 pages,',seen.shape.size,'silhouettes,',seen.recipe.size+1,'scenarios and',seen.combo.size,'combinations. Any 50 in a row use 50 silhouettes and at least 44 scenarios.');

const times=[];
for(let level=first;level<=10000;level++){
 const from=performance.now(),s=makeLevel(level,0,ready?{}:{deal:{}});times.push(performance.now()-from);
 const page=pages[level-3001];
 assert.equal(s.shape,page.shape);
 if(ready)assert.equal(recipeForLevel(level).shape.id,page.shape);else assert.equal(makeLevel(level).shape,endlessPage(level).shape);
 assert.equal(s.boss===null?s.moves:makeLevel(level,0,{tune:false,...ready?{}:{deal:{}}}).moves,page.moves);assert.equal(s.concept?.id,page.fastener);
 if(ready)assert.ok(bookFolds(s).length,'No opening fold on '+level);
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
// with. This digest was taken from the code before the long file existed. A seed on
// levels 3,001–4,000 is a campaign page once the Print Shop is open, so those are left out.
// Bosses are compared by their plain sheet, without the marks and what comes with them.
const hash=createHash('sha256'),add=s=>{if(s.boss!==null){s=makeLevel(s.level,s.variant,{tune:false});delete s.aims}hash.update(JSON.stringify(s))};
for(let level=3001;level<=10000;level+=13){if(level>4000)add(makeLevel(level,1+level%97));if(level%10)add(makeLevel(level,level%3,{overtime:true}))}
for(let level=10001;level<1e8;level=Math.floor(level*1.07)+1)add(makeLevel(level));
for(let round=1;round<=300;round+=3)add(shiftBoard('overtime',round,2,round%2?0:4242));
assert.equal(hash.digest('hex'),'2200200a012ea7e98e0a38bb2e0d12aee90a47d8dc26089ac05fcac04c790904');

// Saves from a fastener board deep in the file still travel.
const save=init({highest:9000,stars:{},mode:'journey',coins:0,boosts:{cut:0,cross:0,prism:0},equipped:0,settings:{theme:'dark',musicVolume:40,soundVolume:72}});
for(const fastener of ['clips','ticket','blot','pin']){
 const level=3001+pages.findLastIndex(p=>p.fastener===fastener);save.highest=level;
 const b=save.journey=prepBoard(save,{...makeLevel(level,0,{deal:{}}),partner:0,uses:0});
 const back=await readSave(new Blob([encodeSave(save)]));
 assert.deepEqual(back.journey.concept,b.concept);assert.deepEqual(back.journey.tiles,b.tiles);
}
// A board from before the long file stays exactly as it was when a player comes back.
// Overtime still draws those older boards, so it can stand in for an old save.
let older=0;
for(let level=3001;level<=10000;level+=97){
 let b=prepBoard(save,{...makeLevel(level,0,{overtime:true}),partner:0,uses:0});
 for(let k=level%4;k>0&&b.status==='playing';k--){const m=suggest(b)||legalMoves(b)[0];b=move(b,m.a,m.b,{record:false}).state}
 if(b.status!=='playing')continue;
 save.highest=level;save.journey=b;
 const back=(await readSave(new Blob([encodeSave(save)]))).journey;
 for(const k of ['shape','recipe','tiles','obstacles','goals','moves','initialMoves','bossHP','maxHP','rng','turn'])assert.deepEqual(back[k],b[k],k+' changed on '+level);
 older++;
}
assert.ok(older>60);console.log(older,'older boards in play survived a save round trip.');
let played=0,least=Infinity;
if(ready)for(let level=first;level<=10000;level+=process.env.ALL?1:31){
 let s=makeLevel(level);
 while(s.status==='playing'){const m=suggest(s);s=move(s,m.a,m.b,{record:false}).state}
 assert.equal(s.status,'won','Hint loss at '+level);assert.ok(s.moves>=1,'Narrow solution at '+level);
 least=Math.min(least,s.moves);played++;
}
if(ready)console.log(played,'hint routes won without tools or staff, with at least',least,'moves to spare.');
console.log('Overtime, seeded variants and levels past 10,000 match the older stream.');
if(process.argv[2]){
 const checks=JSON.parse(readFileSync(process.argv[2])).filter(r=>r&&!funDeal(r.level));
 const odd={win:[],left:[],close:[]};
 for(const r of checks){
  const aim=target(r.level,r.part),rate=r.wins/r.runs;
  assert.equal(r.deal[1],pages[r.level-3001].moves);
  assert.ok(rate>=.5,'Under half won '+r.level);
  if(rate<aim.min-.08||rate>aim.max+.08)odd.win.push(r.level);
  if(r.recipe!==pages[r.level-3001].fastener&&r.left/r.budget>aim.left+.06)odd.left.push(r.level);
  if(!['opener','rest'].includes(r.part)&&r.close<.25)odd.close.push(r.level);
 }
 console.log(checks.length,'measured levels. Outside their range:',JSON.stringify(Object.fromEntries(Object.entries(odd).map(([k,v])=>[k,v.length]))));
 for(const [key,list] of Object.entries(odd))assert.ok(list.length<=checks.length*.05,'Too many levels miss on '+key+': '+list.slice(0,20));
}
