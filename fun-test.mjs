// node fun-test.mjs [judged.json]
// Varied goals in the long file. ALL=1 plays the hint through every changed level.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {longPage,RECIPES,RECIPE_BY_ID} from './dist/level-catalog.mjs';
import {makeLevel,move,suggest,bookFolds,legalMoves,findMatches} from './dist/engine.mjs';
import {funFiles} from './dist/fun-budgets.mjs';
import {funDeal} from './dist/fun-file.mjs';
import {init,prepBoard} from './dist/progress.mjs';
import {encodeSave,readSave} from './dist/transfer.mjs';
import {describeGoals,scenarioName} from './dist/objectives.mjs';
import {jobOf,clutter,variety} from './fun-levels.mjs';

// Levels 3,001–4,000 are exactly as they were before the three thousands in front of them were dealt again. Bosses are compared by their plain sheet: the
// marks, and the health and moves that go with them, come on top (tune-bosses.mjs).
const plainSheet=n=>{const s=makeLevel(n,0,{tune:false});delete s.aims;return s};
const digest=(from,to)=>{const h=createHash('sha256');for(let n=from;n<=to;n++)h.update(JSON.stringify(plainSheet(n)));return h.digest('hex')};
assert.equal(digest(3001,4000),'3220c656f56d6e7c5645b23430316e280d31e6588bb4a2c8ca1a6ed69cbd0de2');
// Variants, dailies and the board lab never see the color orders.
assert.ok(!RECIPES.some(r=>r.id.startsWith('order-')));

const blocks=Object.keys(funFiles).map(Number).sort((a,b)=>a-b);
assert.ok(blocks.length);
assert.ok(readFileSync(new URL('./dist/fun-budgets.mjs',import.meta.url)).length<blocks.length*12000);
const save=init({highest:9000,stars:{},mode:'journey',coins:0,boosts:{cut:0,cross:0,prism:0},equipped:0,settings:{theme:'dark',musicVolume:40,soundVolume:72}});
let changed=0,hints=0,least=Infinity;
for(const start of blocks){
 assert.ok(start>4000&&start%1000===1&&funFiles[start].length===10,'Odd block '+start);
 const rows=[];
 for(let level=start;level<start+1000;level++){
  const s=makeLevel(level),deal=funDeal(level),page=longPage(level),job=jobOf(s);rows.push({job,level});
  assert.ok(page.tuned);
  assert.deepEqual(s,makeLevel(level));
  assert.equal(s.boss!==null,level%10===0);
  assert.ok(s.goals.length<=3&&clutter(s)<=9,'Too much to read on '+level);
  assert.equal(findMatches(s).length,0);
  if(!deal)continue;
  changed++;
  assert.ok(s.moves>=6&&s.moves<=46&&bookFolds(s).length,'No opening fold on '+level);
  assert.equal(s.boss===null?s.moves:plainSheet(level).moves,deal.moves);
  const text=describeGoals(s);assert.ok(text.every(g=>g.total>0&&g.text)&&scenarioName(s));
  assert.equal(s.obstacles.some(Boolean)&&!s.goals.some(g=>g.kind==='obstacles')&&!s.concept&&s.boss===null&&s.obstacles.some(o=>o&&o.type!=='flap'),false,'Obstacles nobody asks for on '+level);
  if(level%9===0){
   // A board in play keeps its rules through a save, whatever this file says later.
   save.highest=level;let b=prepBoard(save,{...s,partner:0,uses:0});
   for(let k=level%4;k>0&&b.status==='playing';k--){const m=suggest(b)||legalMoves(b)[0];b=move(b,m.a,m.b,{record:false}).state}
   if(b.status==='playing'){
    save.journey=b;const back=(await readSave(new Blob([encodeSave(save)]))).journey;
    for(const k of ['shape','recipe','tiles','obstacles','goals','moves','initialMoves','bossHP','maxHP','rng','turn','concept'])assert.deepEqual(back[k],b[k],k+' changed on '+level);
   }
  }
  if(process.env.ALL||level%11===0){
   let b=s;while(b.status==='playing'){const m=suggest(b);b=move(b,m.a,m.b,{record:false}).state}
   assert.equal(b.status,'won','Hint loss at '+level);assert.ok(b.moves>=1,'Narrow solution at '+level);least=Math.min(least,b.moves);hints++;
  }
 }
 const plain=rows.filter(r=>r.job==='clear and collect').length,ten=variety(rows,r=>r.job,10),fifty=variety(rows,r=>r.job,50);
 console.log(start+'–'+(start+999)+':',plain,'clear and collect levels.',ten.mean.toFixed(1),'different jobs in ten levels, never under',ten.least+'.',fifty.mean.toFixed(1),'in fifty.');
 assert.ok(plain<=300&&ten.least>=4&&ten.mean>=7&&fifty.least>=12);
 assert.ok(rows.filter((r,i)=>i&&rows[i-1].job===r.job).length<=60);
 for(let i=0;i+3<=rows.length;i++)assert.ok(new Set(rows.slice(i,i+3).map(r=>r.job)).size>1,'Same job three times at '+rows[i].level);
}
console.log(changed,'changed levels.',hints,'hint routes won without tools or staff, with at least',least,'moves to spare.');
if(process.argv[2]){
 const odd=JSON.parse(readFileSync(process.argv[2])).filter(r=>r.win<.5);
 assert.equal(odd.length,0,'Under half won: '+odd.map(r=>r.level));
}
