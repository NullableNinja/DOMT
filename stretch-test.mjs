// node stretch-test.mjs
// Structural checks on all 9,000 starting boards. A sample of hint routes
// tests playability. See docs/long-file.md for the measured difficulty.
import assert from 'node:assert/strict';
import {longPage,CAMPAIGN} from './dist/level-catalog.mjs';
import {CAMPAIGN_LENGTH,BOSSES,makeLevel,findMatches,legalMoves,isSolid,suggest,move} from './dist/engine.mjs';

function checkOpening(s){
 const where='case '+s.level;
 assert.equal(s.status,'playing',where);
 assert.ok(s.moves>0,where);
 assert.equal(findMatches(s).length,0,where);
 // A tap on a pre-placed power is legal but does not count as a swap here.
 const swaps=legalMoves(s).filter(m=>m.a!==m.b);
 assert.ok(swaps.length,'No opening swap on '+where);
 const {a,b}=swaps[0];
 assert.ok(move(s,a,b,{record:false}).valid,'Invalid opening swap on '+where);
 for(const [i,t] of s.tiles.entries()){
  assert.equal(!!t,s.mask[i]&&!isSolid(s,i),where);
  const o=s.obstacles[i];
  if(o){
   assert.ok(s.mask[i]&&o.hp>0,where);
   if(o.color!=null)assert.ok(o.color>=0&&o.color<s.colors,where);
  }
  if(!t?.cargo&&o?.type!=='pod'||t?.pulp)continue; // Pulp is pressed on the spot, so it needs no exit.
  assert.equal(s.gravity.dir,'down',where);
  assert.ok(!s.gravity.rotates&&!s.portals.length&&!s.current.length,where);
  let j=i;
  while(s.mask[j]&&!s.exits.includes(j))j+=s.n;
  assert.ok(s.mask[j]&&s.exits.includes(j),'No parcel exit on '+where);
 }
 assert.equal(s.boss!==null,s.level%10===0,where);
 if(s.boss!==null){
  assert.ok(BOSSES[s.boss]&&s.bossHP>0&&s.bossHP===s.maxHP,where);
  if(BOSSES[s.boss].permit){
   assert.equal(s.permitFiled,false,where);
   assert.ok(s.obstacles.some(o=>o?.type==='permit'),where);
  }
 }else{
  assert.ok(s.goals.length>0&&s.goals.length<=3,where);
  for(const g of s.goals){
   const left=g.total-g.done;
   assert.ok(left>0,where);
   switch(g.kind){
    case 'color':assert.ok(Number.isInteger(g.c)&&g.c>=0&&g.c<s.colors,where);break;
    // Where a few may stay, the goal asks for one in six less than the board holds.
    case 'obstacles':{const all=s.obstacles.filter(o=>o?.goal).length;assert.equal(left,all-(CAMPAIGN[s.level-1]?.spare?Math.round(all/6):0),where);break}
    case 'cargo':assert.equal(left,s.tiles.filter(t=>t?.cargo).length+s.obstacles.filter(o=>o?.type==='pod').length,where);break;
    case 'seams':
     assert.equal(left,s.seams.filter(e=>e.hp>0&&s.mask[e.a]&&s.mask[e.b]).length,where);
     break;
    case 'restore':
     assert.ok(g.done>0&&g.total<=s.mask.filter(Boolean).length,where);
     assert.equal(g.done,s.patches.filter((p,i)=>p&&s.mask[i]).length,where);
     break;
     case 'concept':assert.ok(s.concept.spots.every(i=>s.mask[i])&&(s.level<=CAMPAIGN_LENGTH||s.concept.id===longPage(s.level)?.fastener),where);break;
    case 'unfold':
     assert.ok(s.fold&&!s.fold.opened&&s.obstacles[s.fold.gate]?.type==='flap',where);
     assert.equal(left,1,where);break;
    default:assert.fail('Unknown goal on '+where);
   }
  }
 }
 return swaps.length;
}
const sample=[],layouts=new Set(),recipes=new Set();
let min=Infinity;
for(let level=1001;level<=10000;level++){
 const s=makeLevel(level);
 min=Math.min(min,checkOpening(s));
 layouts.add(s.shape);recipes.add(s.recipe);
 // Every hundredth case is a boss. Include a different regular slot per
 // block of 100 as well, covering all nine slots in the ten-case cycle.
 const block=Math.floor((level-1001)/100);
 if(level%100===0||level%100===1+block%9+10*(block%10))sample.push(s);
}
console.log('9,000 opening boards checked, including 900 bosses. Minimum valid swaps:',min);
console.log(layouts.size,'layouts and',recipes.size,'scenarios.');
const misses=[];
function playHints(s){
 while(s.status==='playing'){
  const m=suggest(s);assert.ok(m,'No hint on case '+s.level);
  const r=move(s,m.a,m.b,{record:false});
  assert.ok(r.valid,'Invalid hint on case '+s.level);s=r.state;
 }
 return s;
}
for(const opening of sample){
 const s=playHints(opening);
 if(s.status!=='won')misses.push(s.level);
 if(s.level===10000)console.log('Case 10,000:',s.status,'after',s.turn,'turns with',s.moves,'moves left.');
}
assert.equal(sample.length,180);
assert.equal(sample.filter(s=>s.level%100===0).length,90);
console.log(sample.length-misses.length,'of',sample.length,'hint routes won without tools, shuffles or bonuses.');
console.log('Unsolved by hints:',misses);
assert.ok(!misses.includes(10000));
// Every measured deal from 3,001 was chosen with a winning hint route.
assert.deepEqual(misses.filter(level=>longPage(level)?.tuned),[]);
assert.ok(misses.length<sample.length*.08);

// On each miss, try one different move in the opening five turns. Continue
// taking the game's normal hints from that point. Keep these rescues separate.
const unresolved=[];
for(const level of misses){
 let s=makeLevel(level),won=false;
 for(let k=0;k<5&&!won&&s.status==='playing';k++){
  const best=suggest(s);
  won=legalMoves(s).some(({a,b})=>{
   if(a===best.a&&b===best.b)return false;
   const result=move(s,a,b,{record:false});assert.ok(result.valid);
   return playHints(result.state).status==='won';
  });
  if(!won)s=move(s,best.a,best.b,{record:false}).state;
 }
 if(!won)unresolved.push(level);
}
console.log(sample.length-unresolved.length,'of',sample.length,'sampled cases have a verified winning path after alternate openings.');
assert.deepEqual(unresolved,[],'Unsolved even with an alternate early move: '+unresolved.join(', '));
