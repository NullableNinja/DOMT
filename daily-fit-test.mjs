// The Daily only uses rules a player has met, can be won without tools, and
// leaves the shared case alone for everyone who knows its rules.
import assert from 'node:assert/strict';
import {dailyFor,dailyConfig,today,init} from './dist/progress.mjs';
import {makeLevel,bookFolds,suggest,move,REDEAL} from './dist/engine.mjs';
import {boardRules,taughtBy} from './dist/curriculum.mjs';
let slow=0,fallback=0,total=0;
for(const highest of [89,100,140,200,300,500,1000,3000]){
 const known=new Set(taughtBy(highest)),boards=new Set();let own=0;
 for(let day=20818;day<20838;day++){
  const t=performance.now(),d=dailyFor({highest,seen:{}},day);slow=Math.max(slow,performance.now()-t);total++;
  const b=makeLevel(d.board,d.variant);
  if([...boardRules(b)].some(r=>!known.has(r))){fallback++;continue}
  if(d.variant>=REDEAL){own++;boards.add(d.board);assert(bookFolds(b).length&&d.board<highest&&d.board<=300&&d.board%10);
   let x=b;while(x.status==='playing'){const m=suggest(x);x=move(x,m.a,m.b,{record:false}).state}assert(x.status==='won'&&x.moves>=3)}
  else assert.deepEqual(d,dailyConfig(day));
  assert.deepEqual(dailyFor({highest,seen:{}},day),d,'Same player, same day, same case');
 }
 console.log('level',highest,'own deal',own+'/20','different boards',boards.size);
 assert(boards.size>=own*.8);
}
assert.equal(fallback,0);assert.equal(total,160);
// A case already on the desk never changes, and variant 0 and classic deals are untouched.
const s=init({highest:120,stars:{},coins:0,settings:{}});today(s,20820);const kept={...s.day};s.highest=900;assert.deepEqual({...today(s,20820)},kept);
console.log('Daily cases fit the player. Slowest pick',Math.round(slow)+'ms.');
{const {encodeSave,readSave}=await import('./dist/transfer.mjs'),{prepareExtras}=await import('./dist/overtime.mjs'),{prepBoard}=await import('./dist/progress.mjs');
 const p=init({highest:100,mode:'challenge',coins:10,stars:Object.fromEntries(Array.from({length:99},(_,i)=>[i+1,2])),boosts:{cut:1,cross:1,prism:1},equipped:0,settings:{theme:'dark',musicVolume:30,soundVolume:50},stamps:{},finds:{},seen:{},records:{},certified:{}});
 const d=today(p);prepareExtras(p);p.journey=prepBoard(p,{...makeLevel(100),partner:0,charge:0,uses:0});
 let b=makeLevel(d.board,d.variant);b.partner=b.charge=b.uses=0;b.day=d.id;const m=suggest(b);p.challenge=move(b,m.a,m.b,{record:false}).state;
 const back=await readSave(new Blob([encodeSave(p)]));assert.equal(back.day.variant,d.variant);assert.deepEqual(back.challenge.tiles.map(t=>t&&t.c),p.challenge.tiles.map(t=>t&&t.c));console.log('A fitted case survives export and cloud saves.')}
