import assert from 'node:assert/strict';
import {makeLevel,move,suggest,bookFolds,OBSTACLES} from './dist/engine.mjs';
import {init,today,finishBoard} from './dist/progress.mjs';
import {readSave,encodeSave} from './dist/transfer.mjs';
import {bonusBoard} from './dist/bonus.mjs';
import {fileBonus,stampArt,stampDetail,collection} from './dist/album.mjs';
import {card,encounterKeys,school,lookAt,lessons} from './dist/training.mjs';
import {bookMap,journal,dailyView,storyPage} from './dist/book.mjs';
import {headquarters} from './dist/hq.mjs';
import {BOSSES,COMP} from './dist/office.mjs';
const save=init({version:1,coins:180,highest:301,stars:{},streak:0,companions:{0:1},equipped:0,boosts:{cut:3,cross:3,prism:2},settings:{theme:'dark',music:true,sound:true,muted:false,musicVolume:40,soundVolume:72,motion:true,haptic:true,training:true},mode:'bonus',journey:null,trial:null,stamps:{},pin:0,seen:{},certified:{},finds:{},records:{}});
const sprite=i=>{assert.ok(i===24||COMP[i]);return '<span></span>'};
const check=h=>{assert.ok(h.length);assert.doesNotMatch(h,/undefined|NaN/)}
today(save);
for(let l=1;l<=300;l++){
 let s=makeLevel(l);save.stars[l]=3;
 for(const k of encounterKeys(s)){check(card(k));save.seen[k]=true}
 for(let i=0;i<s.tiles.length;i++)if(s.mask[i])check(lookAt(s,i));
 if(l%10===0){
  let c=l/10;
  check(bookMap(save,c-1,sprite));check(storyPage(save,c-1));check(stampArt(c));check(stampDetail(save,c));
  if(BOSSES[c-1].rival){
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
for(let i=0;i<6;i++){check(headquarters(save,i,sprite));check(collection(save,sprite,i))}
for(const tab of ['library','lessons','folds','mix'])check(school(save,tab));
for(const id of lessons)save.certified[id]=true;
for(const id of Object.keys(OBSTACLES))check(card(id));
check(journal(save,false));check(journal(save,true));check(dailyView(save));
assert.equal(Object.keys(save.stamps).length,30);
console.log('300 case views, all 30 stamp rewards and replays, 9 rival saves, 11 lesson cards, 6 departments and all collectible displays passed.');
