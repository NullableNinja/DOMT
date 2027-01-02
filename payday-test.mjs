import assert from 'node:assert/strict';
import {move,legalMoves,findMatches,bookFolds,makeLevel} from './dist/engine.mjs';
import {paydayBoard,paydayInfo,afterPaydayMove,filePayday,recoverPayday,COIN_CAP} from './dist/payday.mjs';

import {init,prepBoard} from './dist/progress.mjs';
import {AIR} from './dist/curriculum.mjs';
import {encodeSave,readSave} from './dist/transfer.mjs';

const copy=s=>JSON.parse(JSON.stringify(s));
const purse=(s,unlocked=true)=>({
 mode:'payday',payday:s,stars:unlocked?{[s.payday*10]:1}:{},coins:25,streak:3,
 stats:{score:12},journey:{turn:9},paydays:{}
});

const masks=new Set(),layouts=new Set();
for(const chapter of [...Array.from({length:1000},(_,i)=>i+1),1001,13042,10000000]){
 const s=paydayBoard(chapter);
 const {name,desc}=paydayInfo(chapter);
 assert.ok(name&&desc);
 assert.equal(s.level,chapter*10);
 assert.equal(s.payday,chapter);
 assert.equal(s.moves,6);
 assert.equal(s.initialMoves,6);
 assert.equal(s.custom,true);
 assert.equal(s.partner+s.uses+s.charge,0);
 assert.equal(s.status,'playing');
 assert.equal(s.loot,0);
 assert.equal(s.boss,null);
 assert.deepEqual(s.goals,[{kind:'coins',total:COIN_CAP,done:0}]);
 assert.deepEqual(s.history,[]);
 assert.deepEqual(bookFolds(s),[]);
 assert.ok(s.obstacles.every(x=>!x));
 assert.ok(!findMatches(s).length);
 assert.ok(s.tiles.some(t=>t?.p==='prism'));
 assert.ok(legalMoves(s).some(({a,b})=>a!==b&&s.tiles[a]?.p&&s.tiles[b]?.p));
 assert.equal(s.coinCells.length,s.n*s.n);
 assert.ok(s.coinCells.every((v,i)=>s.mask[i]?[0,1,3].includes(v):v===0));
 for(const value of [0,1,3])assert.ok(s.coinCells.some((v,i)=>s.mask[i]&&v===value));
 if(chapter<=100){
  assert.deepEqual(paydayBoard(chapter),s);
  masks.add(s.mask.join(''));
  layouts.add(s.mask.join('')+s.coinCells.join(''));
 }
}
assert.ok(masks.size>=15);
assert.ok(layouts.size>=98);

// Normal moves, reverse-direction swaps, taps and cascades should all rehydrate
// identically, even if the supplied tiles, goal, status, or loot are bogus.
function checkedMove(s,{a,b},reverse=false){
 if(reverse)[a,b]=[b,a];
 const before=copy(s);
 const {state,valid,frames}=move(s,a,b);
 assert.ok(valid);
 assert.ok(afterPaydayMove(s,state,frames));
 assert.deepEqual(s,before);
 assert.deepEqual(state.history,[...s.history,[a,b]]);
 assert.equal(state.moves,s.moves-1);
 assert.equal(state.status,state.moves?'playing':'won');
 assert.deepEqual(state.coinCells,s.coinCells);
 let total=s.loot;
 for(const frame of frames){
  if(frame.kind==='clear'){
   const previous=total;
   let hits=[];
   for(const i of frame.indices){
    if(s.coinCells[i]&&total<COIN_CAP)hits.push(i);
    total=Math.min(COIN_CAP,total+s.coinCells[i]);
   }
   assert.deepEqual(frame.coinHits,hits);
   assert.equal(frame.coinValue,total-previous);
  }
  assert.equal(frame.state.loot,total);
  assert.equal(frame.state.goals[0].done,total);
 }
 assert.equal(state.loot,total);
 assert.deepEqual(recoverPayday({...copy(state),tiles:[],coinCells:[],moves:90,loot:9999,status:'lost',rewarded:true}),state);
 return state;
}

// No sixth piece before its own level. A run that began with six colors, in a save from before this rule,
// carries no mark and is replayed on the board it was played on.
for(const chapter of [-1,1,2,3,4,5,6,7]){
 const s=paydayBoard(chapter),early=s.level<AIR;
 assert.equal(s.colors,early?5:6,'Payday '+chapter);if(early)assert.ok(s.tiles.every(t=>!t||t.c<5));
 for(const six of [false,true]){
  const first=paydayBoard(chapter,six),m=legalMoves(first).find(({a,b})=>a!==b),{state,frames}=move(first,m.a,m.b);
  assert.ok(afterPaydayMove(first,state,frames));
  assert.deepEqual(recoverPayday({payday:chapter,history:state.history,...(state.colors===5?{five:true}:{})}),state);
 }
}
for(const chapter of [1,2,10,100,1001,10000000]){
 let s=paydayBoard(chapter);
 const normal=s.tiles.findIndex(t=>t&&!t.p);
 const rejected=move(s,normal,normal);
 assert.equal(rejected.valid,false);
 assert.equal(afterPaydayMove(s,rejected.state,rejected.frames),false);
 assert.equal(s.moves,6);
 assert.equal(filePayday(purse(s),s),false);
 s=checkedMove(s,legalMoves(s).find(({a,b})=>a===b));
 s=checkedMove(s,legalMoves(s).find(({a,b})=>a!==b),true);
 while(s.moves)s=checkedMove(s,legalMoves(s)[0]);
 assert.equal(s.turn,6);
 assert.equal(s.status,'won');
 assert.equal(move(s,...s.history[0]).valid,false);
 const save=purse(s);
 assert.ok(filePayday(save,s));
 assert.equal(save.paydays[chapter],s.loot);
 assert.equal(save.coins,25+s.loot);
 assert.equal(filePayday(save,s),false);
 assert.equal(save.coins,25+s.loot);
}

// The same printed coin pays on every clear, even within one move.
const start=paydayBoard(1);
const large=start.coinCells.indexOf(3);
const fixture={...start,turn:1,moves:5,goals:copy(start.goals)};
const waves=[{kind:'swap',a:0,b:1},{kind:'clear',indices:[large]},{kind:'clear',indices:[large]}];
assert.ok(afterPaydayMove(start,fixture,waves));
assert.equal(fixture.loot,6);
assert.deepEqual(waves.slice(1).map(f=>f.coinValue),[3,3]);

// Bank early with one valid move. Practice, locked chapters, inactive runs,
// invented balances and duplicate payouts must never touch the wallet.
const part=checkedMove(start,legalMoves(start).find(({a,b})=>a!==b&&start.tiles[a].p&&start.tiles[b].p));
assert.ok(part.loot>0);
assert.equal(filePayday(purse(part,false),part),false);
assert.equal(filePayday({...purse(part),mode:'trial'},part),false);
assert.equal(filePayday(purse(part),copy(part)),false);
const fake={...part,loot:part.loot+100};
assert.equal(filePayday(purse(fake),fake),false);
const wallet=purse(part);
assert.equal(filePayday(wallet,part),true);
assert.equal(wallet.coins,25+part.loot);
assert.equal(wallet.streak,3);
assert.deepEqual(wallet.stats,{score:12});
assert.deepEqual(wallet.journey,{turn:9});
assert.equal(part.status,'won');
assert.equal(part.moves,5);
wallet.payday=recoverPayday(part);
assert.equal(filePayday(wallet,wallet.payday),false);

for(const chapter of [-2,0,'1',1.5,Infinity,10000001])assert.throws(()=>paydayBoard(chapter));
for(const history of [null,{},[[]],[[1]],[[1,2,3]],[['1',2]],[[1.5,2]],[[7,99]],[[1,60]],Array(7).fill([1,1])])
 assert.throws(()=>recoverPayday({payday:1,history}));
assert.throws(()=>recoverPayday(null));

// The welcome room needs no stars. A completed welcome does not claim the
// regular chapter. Only the move transcript can accompany an unpaid room.
const demo=paydayBoard(-1);
assert.equal(paydayInfo(-1).name,'First Paycheck');
const openingPair=legalMoves(demo).find(({a,b})=>a!==b&&demo.tiles[a].p&&demo.tiles[b].p);
const intro=checkedMove(demo,openingPair);
assert.ok(intro.loot>=35);
intro.introduced=true;
const active=init({...purse(intro,false),highest:1,companions:{0:1},equipped:0,
 boosts:{cut:1,cross:0,prism:0},settings:{theme:'dark',musicVolume:40,soundVolume:72}});
active.journey=prepBoard(active,{...makeLevel(1),partner:0,uses:0,charge:0});
active.journey.superConfetti=true;
const encoded=JSON.parse(encodeSave(active));
const fromData=o=>readSave(new Blob([JSON.stringify(o)]));
const restored=await fromData(encoded);
assert.deepEqual(encoded.payday,{payday:-1,history:[intro.history[0]],introduced:true,five:true});
assert.deepEqual(restored.payday,intro);
assert.equal(restored.journey.superConfetti,true);
assert.ok(filePayday(restored,restored.payday));
const settled=await fromData(JSON.parse(encodeSave(restored)));
assert.equal(settled.mode,'journey');
assert.ok(!settled.payday);
assert.equal(settled.paydays[-1],intro.loot);
assert.equal(settled.coins,25+intro.loot);
assert.equal(settled.paydays[1],undefined);
settled.payday=part;
settled.stars[10]=1;
settled.highest=11;
const unpaid=await fromData(JSON.parse(encodeSave(settled)));
assert.equal(unpaid.mode,'journey');
assert.deepEqual(unpaid.payday,recoverPayday(part));
unpaid.mode='payday';
assert.ok(filePayday(unpaid,unpaid.payday));
assert.equal(unpaid.coins,25+intro.loot+part.loot);
const archive=JSON.parse(encodeSave(unpaid));
archive.paydays[1]=0;
const zeroRecord=await fromData(archive);
assert.equal(zeroRecord.paydays[1],0);
for(const change of [
 x=>delete x.payday,x=>x.payday.payday=1,x=>x.payday.payday=0,x=>x.payday.loot=100,
 x=>x.payday.history=[[1,60]],x=>x.payday.history=[[-1,-1]],x=>x.payday.introduced='true',
 x=>x.paydays[-1]=0,x=>x.paydays[1]=35,x=>x.paydays[0]=35,x=>x.paydays['-3']=40,
 x=>x.payday.superConfetti=true,x=>x.journey.superConfetti='true',x=>x.replay=x.journey
]){
 const edited=copy(encoded);
 change(edited);
 await assert.rejects(fromData(edited),/intact/);
}
for(const invalid of [COIN_CAP+1,-1,3.5,'40']){
 const edited=copy(archive);
 edited.paydays[1]=invalid;
 await assert.rejects(fromData(edited),/intact/);
}
const oldSave=copy(archive);
delete oldSave.payday;delete oldSave.paydays;delete oldSave.journey.superConfetti;
assert.equal((await fromData(oldSave)).mode,'journey');

// Random valid play is a conservative balance check. Fixed sampling makes
// payout regressions reproducible. Run --balance for 200 plays per chapter.
const attempts=process.argv.includes('--balance')?200:3;
const payouts=[];
let seed=574121,zeroMove=null,earlyCap=false;
function pick(options){
 seed=(Math.imul(seed,1664525)+1013904223)>>>0;
 return options[Math.floor(seed/4294967296*options.length)];
}
for(let chapter=1;chapter<=100;chapter++){
 const opening=paydayBoard(chapter);
 for(let run=0;run<attempts;run++){
  let s=opening;
  for(let turn=1;turn<=6;turn++){
   assert.equal(s.status,'playing');
   const {a,b}=pick(legalMoves(s));
   const r=move(s,a,b,{measure:true});
   assert.ok(r.valid&&afterPaydayMove(s,r.state,r.frames,a,b));
   assert.equal(r.state.loot,s.loot+r.frames.reduce((n,f)=>n+(f.coinValue||0),0));
   s=r.state;
   if(!zeroMove&&s.loot===0)zeroMove=s;
   if(s.loot===COIN_CAP&&s.moves>0)earlyCap=true;
  }
  assert.equal(s.status,'won');
  assert.ok(s.loot>=0&&s.loot<=COIN_CAP);
  payouts.push(s.loot);
 }
}
assert.ok(earlyCap);
assert.ok(zeroMove);
const empty=purse(zeroMove);
assert.ok(filePayday(empty,zeroMove));
assert.equal(empty.coins,25);
assert.equal(empty.paydays[zeroMove.payday],0);
empty.payday=recoverPayday(zeroMove);
assert.equal(filePayday(empty,empty.payday),false);
payouts.sort((a,b)=>a-b);
const percentile=p=>payouts[Math.floor(payouts.length*p)];
assert.ok(percentile(.5)>=55&&percentile(.5)<=95);
console.log({rooms:100,layouts:layouts.size,masks:masks.size,runs:payouts.length,p10:percentile(.1),median:percentile(.5),p90:percentile(.9),
 capHits:payouts.filter(x=>x===COIN_CAP).length,mean:Math.round(payouts.reduce((a,b)=>a+b)/payouts.length)});
