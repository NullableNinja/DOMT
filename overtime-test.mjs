import assert from 'node:assert/strict';
import {init,prepBoard,today} from './dist/progress.mjs';
import {makeLevel,move} from './dist/engine.mjs';
import {combinationBoard} from './dist/training.mjs';
import {createVault} from './dist/safekeep.mjs';
import {encodeSave,readSave} from './dist/transfer.mjs';
import {rivalInfo} from './dist/rival.mjs';
import {resetStudio,studio,renovate,roomCount} from './dist/renovate.mjs';
import {prepareExtras,secretAt,stampSecret,collectMixes,mixes,printIds,ownsPrint,pinPrint,pinnedPrint,lobby,theaterSample,mailPage,letterPage,printsPage,printDetails,availableSecrets} from './dist/overtime.mjs';

const draw=i=>'<i>'+i+'</i>';
const roundtrip=async s=>readSave(new Blob([encodeSave(s)]));
const old=init({highest:1,stars:{},mode:'journey',coins:226,boosts:{cut:1,cross:2,prism:3},settings:{theme:'dark',soundVolume:72,musicVolume:40},equipped:0,stamps:{},seen:{},certified:{},records:{},finds:{}});
today(old);
old.journey=prepBoard(old,{...makeLevel(1),partner:0,charge:0,uses:0});
const original=await roundtrip(old);
const m=new Map(),storage={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};
const start=version=>createVault('unfolded-save-v1',version,storage);
const prior=start('2.2');prior.load();assert(prior.store(old));
const next=start('2.3'),s=next.load();prepareExtras(s);assert(next.store(s));
assert.equal(next.copies().find(x=>x.label==='Before update').coins,226);
assert.equal(s.coins,original.coins);assert.deepEqual(s.journey.tiles,original.journey.tiles);
assert.equal(prior.store(old),false);
const clean=JSON.stringify(s);
assert.equal(printIds.length,38);assert.deepEqual(availableSecrets(s),[]);
assert(!stampSecret(s,12));assert(!pinPrint(s,'h1'));
assert(!lobby(s,draw).includes('undefined'));
for(let n=0;n<100;n++)assert.match(theaterSample(n,draw),/pt-stage/);
for(let demo of [true,false]){
 for(let k of 'rhe')assert(!printsPage(s,draw,k,demo).includes('undefined'));
 for(let id of printIds){
  assert(!printDetails(s,id,draw,demo).includes('undefined'));
  assert(!ownsPrint(s,id));assert(!printDetails(s,id,draw,demo).includes('print-pin'))
 }
 assert(!mailPage(s,demo).includes('undefined'));
 for(let i=1;i<=12;i++){
  const page=letterPage(s,i,demo);assert(!page.includes('stamp-letter'));
  assert.equal(page.includes('ah-open'),demo)
 }
}
resetStudio();studio(s,0,true,draw);renovate(s,0,true,{action:'ren-fit',id:'0-0-1'});
assert.equal(JSON.stringify(s),clean);
s.mode='trial';
for(const [i,pair] of [['row','bomb'],['plane','plane'],['bomb','bomb'],['prism','prism']].entries()){
 const b=combinationBoard(pair),r=move(b,18,19);assert(r.valid);
 collectMixes(s,b,r.frames);assert(!s.extras.mixes[mixes[i]]);
 s.mode='journey';collectMixes(s,old.journey,r.frames);
 assert(s.extras.mixes[mixes[i]]);s.mode='trial';
}
s.mode='journey';assert.deepEqual(availableSecrets(s),[3,5,9,10]);
s.highest=1001;s.stars=Object.fromEntries(Array.from({length:1000},(_,i)=>[i+1,2]));
s.journey=prepBoard(s,{...makeLevel(1001),partner:0,charge:0,uses:0});
s.stamps={1:666,2:500,3:999};s.pin=1;s.paydays={1:144};s.coins=3000;
for(let i=1;i<=20;i++)s.extras.rivals[i]=rivalInfo(i).target;
for(let i=1;i<=100;i++)s.extras.found[i]=true;
resetStudio();
for(let i=0;i<6;i++)for(let k=0;k<3;k++){
 renovate(s,i,false,{action:'ren-slot',id:String(k)});
 assert(renovate(s,i,false,{action:'ren-fit',id:i+'-'+k+'-1'}).changed);
}
assert.equal(roomCount(s),18);assert.equal(s.coins,3000-385*6);
assert(!secretAt(s,12));
for(let i=1;i<=12;i++){assert(secretAt(s,i));assert(stampSecret(s,i));assert(!stampSecret(s,i))}
for(let id of printIds){
 assert(ownsPrint(s,id));assert(pinPrint(s,id));assert.equal(s.pin,0);
 assert(pinnedPrint(s,draw).includes('data-id="'+id+'"'));
 assert.equal((await roundtrip(s)).extras.display,id)
}
assert(next.store(s));const newer=start('2.3.1'),restored=newer.load();
assert.deepEqual(restored,s);assert.deepEqual((await roundtrip(restored)).extras,s.extras);
for(const change of [{found:{101:true}},{rooms:{2:'999'}},{read:{13:true}},{rivals:{0:3}},{mixes:{unknown:true}},{display:'<img>'},{display:'r44'},{read:{12:true}},{test:1}]){
 const d={...s,extras:{...s.extras,...change}};
 assert.throws(()=>encodeSave(d));await assert.rejects(()=>readSave(new Blob([JSON.stringify(d)])))
}
console.log('All 12 letters, 4 genuine combo triggers, 38 pinned prints, 18 paid projects and the upgrade through 2.3 passed. Samples left the save intact.');
