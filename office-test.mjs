// Campaign progression, portable saves and restored board safety. With
// --daily also replay all 2,560 date seeds against the current game engine.
import assert from 'node:assert/strict';
import {CAMPAIGN_LENGTH,makeLevel,suggest,move,bookFolds,OBSTACLES,POWERS} from './dist/engine.mjs';
import {init,prepBoard,recordMove,today,dailyConfig,finishBoard} from './dist/progress.mjs';
import {COMP,officeStatus} from './dist/office.mjs';
import {readSave,encodeSave} from './dist/transfer.mjs';
import {shiftBoard,SHIFTS,afterShiftMove,fileShift} from './dist/shifts.mjs';
const settings={theme:'dark',music:true,sound:true,muted:false,motion:true,haptic:true,training:true,hints:true,musicVolume:40,soundVolume:72};
const fresh=()=>init({coins:180,highest:1,stars:{},streak:0,companions:{0:1},equipped:0,boosts:{cut:3,cross:3,prism:2},settings,mode:'journey',journey:null,trial:null,seen:{intro:true},certified:{plane:true},finds:{'0-0':true},records:{}});
const board=(s,l)=>prepBoard(s,Object.assign(makeLevel(l),{partner:s.equipped,uses:0,charge:0}));
const blob=raw=>new Blob([raw],{type:'application/json'});
const roundTrip=s=>readSave(blob(encodeSave(s)));
const day=21000,s=fresh();today(s,day);
assert.equal(new Set(COMP.map(c=>c.unlock)).size,COMP.length);
assert.equal(new Set(COMP.map(c=>JSON.stringify([c.tool,c.cost,c.scraps]))).size,COMP.length);
for(let l=1;l<=CAMPAIGN_LENGTH;l++){
 s.journey=board(s,l);s.journey.introduced=true;
 const copy=await roundTrip(s);
 assert.deepEqual(copy.journey,s.journey);
 const m=suggest(s.journey),result=move(s.journey,m.a,m.b);
 recordMove(s,result.state,result.frames,false,false,day);
 s.journey=result.state;
 // With Super Confetti a first move can finish the level. Settle it
 // before serializing, exactly as the game does when the animation ends.
 const instant=s.journey.status!=='playing';
 if(instant){
  assert.equal(s.journey.status,'won');
  assert.ok(finishBoard(s,s.journey,day));
 }
 const b=(await roundTrip(s)).journey;
 assert.deepEqual(b.tiles,s.journey.tiles);assert.deepEqual(b.goals,s.journey.goals);
 assert.equal(b.charge,s.journey.charge);
 assert.deepEqual(b.obstacles,s.journey.obstacles);
 // Full solve coverage lives in campaign-test. Here exercise settlement,
 // recruitment and equipment, independent of move choice.
 b.status='won';b.bossHP=0;if(b.permitFiled===false)b.permitFiled=true;
 b.goals.forEach(g=>g.done=g.total);
 s.journey=b;
 assert.equal(finishBoard(s,b,day),!instant);assert.equal(s.highest,l+1);
 if(l<=300&&l%50===0){
  const z=officeStatus(s,l/50-1);
  assert.equal(z.stage,5);assert.equal(z.equipped,true);
  assert.ok(b.equipment);
 }
 if(b.unlocked!==undefined)s.equipped=b.unlocked;
 if(l===1000){
  s.companions[9]??=1;s.equipped=9;const auditor=board(s,1010);
  assert.equal(auditor.winBonus,30);assert.equal(auditor.chargeBonus,2);assert.equal(auditor.charge,8);
  assert.equal(auditor.moves,makeLevel(1010).moves+2);
 }
 if(l===300){
  const was=s.equipped;s.equipped=23;const late=board(s,310);s.equipped=was;
  assert.equal(late.winBonus,30);assert.equal(late.chargeBonus,2);assert.equal(late.charge,8);
  assert.equal(late.moves,makeLevel(310).moves+2);
  assert.equal((await roundTrip(s)).highest,301);
  assert.deepEqual(Object.keys(s.companions).map(Number),COMP.filter(c=>c.unlock<=300).map(c=>c.sprite));
 }
 if(l>300){
  assert.equal(b.equipment,undefined);
  if(l%10===0)assert.equal(b.gift,'prism');
 }
}
assert.equal(Object.keys(s.companions).length,COMP.filter(c=>c.unlock<=CAMPAIGN_LENGTH).length);
assert.equal((await roundTrip(s)).highest,CAMPAIGN_LENGTH+1);
const end=board(s,CAMPAIGN_LENGTH+10);
// Every keepsake is owned by now. The moves are the same for everybody on a first try.
const mate=COMP[s.equipped];
assert.equal(end.winBonus,mate.scraps+10);assert.equal(end.chargeBonus,2);assert.equal(end.charge,8);
assert.equal(end.moves,makeLevel(CAMPAIGN_LENGTH+10).moves+2);
for(const key of Object.keys(SHIFTS)){
 s.mode=key;let b=s[key]=shiftBoard(key);
 assert.deepEqual((await roundTrip(s))[key],b);
 for(let i=0;i<3&&b.status==='playing';i++){
  const m=suggest(b),r=move(b,m.a,m.b);
  afterShiftMove(b,r.state);b=s[key]=r.state;
  if(b.status!=='playing')fileShift(s,b);
  assert.deepEqual((await roundTrip(s))[key].tiles,b.tiles);
 }
}
s.mode='challenge';
const d=today(s,day);
s.challenge=Object.assign(makeLevel(d.board,d.variant),{partner:0,charge:0,uses:0,day});
const pair=bookFolds(s.challenge)[0];
s.challenge=move(s.challenge,...pair,{book:true}).state;
assert.equal((await roundTrip(s)).challenge.foldUsed,true);
const won={...s.challenge,status:'won'};
assert.ok(finishBoard(s,won,day));assert.equal(won.reward,80);assert.ok(d.won);
const retry={...s.challenge,status:'won'};
finishBoard(s,retry,day);assert.equal(retry.reward,0);
const legacy=init({...fresh(),version:1,highest:50,journey:{...makeLevel(50),status:'won',boss:4,bossHP:0,partner:0}});
finishBoard(legacy,legacy.journey,day);
assert.equal(legacy.companions[5],1);assert.equal(legacy.companions[6],1);
console.log(CAMPAIGN_LENGTH,'starts and active games, equipment, staff, four shifts, legacy boss credit and daily award passed.');
const sample=fresh();sample.journey=board(sample,1);today(sample,day);
const valid=encodeSave(sample);
const edits=[
 x=>x.stars.invalid=3,
 x=>x.version=3,
 x=>x.mode='__proto__',
 x=>x.coins={},
 x=>x.settings.theme='<bad>',
 x=>x.seen.crate='<bad>',
 x=>x.certified.fake=true,
 x=>x.records.jam={wins:1,best:1,score:'n/a'},
 x=>x.day.subject='external text',
 x=>x.day.claimed=['error'],
 x=>x.day.id='tomorrow',
 x=>x.day.board=-1,
 x=>x.journey.schema=null,
 x=>x.journey.n=100,
 x=>x.journey.opening.b=300,
 x=>x.journey.tiles.pop(),
 x=>x.journey.tiles[0].p='constructor',
 x=>x.journey.tiles[0].c='<bad>',
 x=>x.journey.goals[0].total=-1,
 x=>x.journey.events=[{detail:'not imported'}],
 x=>x.journey.portals.push({from:1,to:-1}),
 x=>x.journey.status='won',
 x=>x.trial={},
 x=>x.journey.mask[0]=false,
 x=>x.journey.recipe='toString',
 x=>x.journey.fold={gate:null,cells:[],opened:false},
 x=>x.journey.moves=-1
];
for(const edit of edits){
 const input=JSON.parse(valid);edit(input);
 await assert.rejects(()=>readSave(blob(JSON.stringify(input))),/intact/,String(edit));
}
// A word nobody here knows can come from a later version. The save opens, and that board stays closed, see shelved.mjs.
for(const edit of [x=>x.journey.obstacles[1]={type:'invalid',hp:1,goal:true},x=>x.journey.goals[0].kind='unknown']){
 const input=JSON.parse(valid);edit(input);const back=await readSave(blob(JSON.stringify(input)));
 assert.equal(back.journey,null);assert.deepEqual(back.shelved.journey.level,input.journey.level);assert.equal(back.coins,input.coins);
}
// A note nobody knows, whatever it says, is left out and the rest of the save comes in.
{const input=JSON.parse(valid);input.seen['<bad>']=true;assert.ok(!('<bad>' in (await readSave(blob(JSON.stringify(input)))).seen))}
for(const raw of ['','{','[]','null','{}','x'.repeat(4*1024*1024+1),valid.replace('{"coins"', '{"__proto__":{},"coins"')])await assert.rejects(()=>readSave(blob(raw)));
console.log('Rejected',edits.length+7,'invalid, unknown, malformed and oversized save files.');
const seeds=new Set();
for(let i=20454;i<23014;i++){
 const d=dailyConfig(i),id=d.board+'-'+d.variant;
 assert.ok(!seeds.has(id));seeds.add(id);
 const b=makeLevel(d.board,d.variant);assert.ok(bookFolds(b).length);
 if(process.argv.includes('--daily')){
  let t=b;
  while(t.status==='playing'){const m=suggest(t);t=move(t,m.a,m.b,{record:false}).state}
  assert.ok(t.status==='won'&&t.moves>=3,'Daily '+i);
 }
}
console.log(seeds.size,'distinct prevalidated daily layouts with legal opening folds.',process.argv.includes('--daily')?'All solved.':'');
