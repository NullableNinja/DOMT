import assert from 'node:assert/strict';
import {CAMPAIGN_LENGTH,makeLevel,move,suggest,bookFolds,OBSTACLES} from './dist/engine.mjs';
import {init,today,finishBoard} from './dist/progress.mjs';
import {readSave,encodeSave} from './dist/transfer.mjs';
import {bonusBoard} from './dist/bonus.mjs';
import {fileBonus,stampArt,stampDetail,collection} from './dist/album.mjs';
import {card,encounterKeys,school,lessons} from './dist/training.mjs';
import {spaceRows} from './dist/guide.mjs';
import {storeyHTML} from './dist/map.mjs';
import {journal,storyPage} from './dist/book.mjs';
import {headquarters} from './dist/hq.mjs';
import {BOSSES,COMP,VOLUMES} from './dist/office.mjs';
const save=init({version:1,coins:180,highest:CAMPAIGN_LENGTH+1,stars:{},streak:0,companions:{0:1},equipped:0,boosts:{cut:3,cross:3,prism:2},settings:{theme:'dark',music:true,sound:true,muted:false,musicVolume:40,soundVolume:72,motion:true,haptic:true,training:true},mode:'bonus',journey:null,trial:null,stamps:{},pin:0,seen:{},certified:{},finds:{},records:{}});
const sprite=i=>{assert.ok(i===24||COMP[i]);return '<span></span>'};
const check=h=>{assert.ok(h.length);assert.doesNotMatch(h,/undefined|NaN/)}
today(save);
let rivals=0;
for(let l=1;l<=CAMPAIGN_LENGTH;l++){
 let s=makeLevel(l);save.stars[l]=3;
 for(const k of encounterKeys(s)){check(card(k));save.seen[k]=true}
 for(let i=0;i<s.tiles.length;i++)if(s.mask[i])check(spaceRows(save,s,i).map(x=>x.name+x.text+x.art).join(''));
 if(l%10===0){
  let c=l/10;
  check(storeyHTML(save,c-1,sprite));check(storyPage(save,c-1));check(stampArt(c));check(stampDetail(save,c));
  if(BOSSES[s.boss].rival){
   rivals++;
   save.mode='journey';save.journey=Object.assign(s,{partner:0,charge:0,uses:0});
   while(s.status==='playing'){
    let m=suggest(s);s=save.journey=move(s,m.a,m.b,{record:false}).state;
    if(s.status==='playing')encodeSave(save)
   }
   finishBoard(save,s);assert.equal(s.status,'won');save.mode='bonus';
  }
  let b=save.bonus=bonusBoard(c);
  while(b.status==='playing'){
   await readSave(new Blob([encodeSave(save)]));
   const m=suggest(b);b=save.bonus=move(b,m.a,m.b,{record:false}).state;
  }
  assert.equal(b.status,'won');const balance=save.coins;
  assert.equal(fileBonus(save,b),true);assert.equal(save.coins,balance+50);
  assert.equal(fileBonus(save,b),false);
  fileBonus(save,{...b,rewarded:false});assert.equal(save.coins,balance+50);
  save.pin=c;assert.equal((await readSave(new Blob([encodeSave(save)]))).pin,c)
 }
}
for(let i=0;i<6;i++)check(headquarters(save,i,sprite));
for(let i=0;i<VOLUMES.length;i++)check(collection(save,sprite,i));
for(const tab of ['library','lessons','folds','mix'])check(school(save,tab));
for(const id of lessons)save.certified[id]=true;
for(const id of Object.keys(OBSTACLES))check(card(id));
check(journal(save,false));check(journal(save,true));
assert.equal(Object.keys(save.stamps).length,CAMPAIGN_LENGTH/10);
console.log(CAMPAIGN_LENGTH,'case views, all',CAMPAIGN_LENGTH/10,'stamp rewards and replays,',rivals,'rival saves,',lessons.length,'lesson cards, 6 departments and all collectible displays passed.');

const {combinationBoard,combinationRule}=await import('./dist/training.mjs');
const {POWER_RULES,legalMoves}=await import('./dist/engine.mjs');
const {describeGoals}=await import('./dist/objectives.mjs');
const {comboName}=await import('./dist/effects.mjs');
let combinations=0;
for(const p of Object.keys(POWER_RULES))for(const q of Object.keys(POWER_RULES)){
 const s=combinationBoard([p,q]);
 assert.equal(s.boss,null);
 assert.deepEqual(legalMoves(s),[{a:18,b:19}]);
 check(combinationRule([p,q]));check(describeGoals(s)[0].text);
 assert.equal(move(s,18,18).valid,false);
 assert.equal(move(s,18,19,{booster:'cut'}).valid,false);
 for(const [a,b] of [[18,19],[19,18]]){
  const {valid,state,frames}=move(s,a,b);
  assert.ok(valid);assert.equal(state.status,'won');
  const f=frames.filter(f=>f.kind==='clear');
  assert.ok(f[0].powerFX.some(k=>k.combined));
  assert.equal(describeGoals(state)[0].done,1);
  check(comboName(f[0].powerFX));
  const seals=f.flatMap(k=>k.removedObstacles).filter(i=>s.obstacles[i]?.type==='foil');
  if(s.pair.includes('plane')&&s.pair.some(k=>['row','col'].includes(k))){
   assert.equal(seals.length,3);assert.equal(comboName(f[0].powerFX),'Rocket mail!');
  }
  combinations++;
 }
}
assert.equal(combinations,162);
console.log('All 81 combination lessons passed in both directions. Rocket mail clears three seals.');
