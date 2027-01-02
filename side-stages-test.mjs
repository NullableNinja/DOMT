// The table of side stages on the whole build: every stop has exactly one kind, and what was begun stays.
import assert from 'node:assert/strict';
import {kindAt} from './dist/stage-kinds.mjs';
import {rushStage,rushHere,isRush,rushBoard} from './dist/rush.mjs';
import {rescueStage,rescueHere,isRescue,rescueBoard} from './dist/rescue.mjs';
import {bonusBoard} from './dist/bonus.mjs';
import {prepPath,nextStop,goesOn} from './dist/stops.mjs';
import {init,today} from './dist/progress.mjs';
import {prepareExtras} from './dist/overtime.mjs';
import {prepSchedule} from './dist/schedule.mjs';
import {readSave,encodeSave} from './dist/transfer.mjs';
import {legalMoves,move} from './dist/engine.mjs';
const at=level=>{
 const s=init({highest:level,mode:'journey',coins:500,stars:Object.fromEntries(Array.from({length:level-1},(_,i)=>[i+1,3])),boosts:{cut:3,cross:2,prism:1},equipped:0,
  settings:{theme:'dark',musicVolume:30,soundVolume:50},stamps:{},finds:{},seen:{},records:{},certified:{}});
 today(s);prepareExtras(s);prepSchedule(s);return s;
};
const list={rush:[],rescue:[],quiet:[]};
for(let level=25;level<=325;level+=10){
 const n=(level-5)/10,s=at(level+1),kind=kindAt(n),flags=[rushStage(n),rescueStage(n)].filter(Boolean).length;list[kind].push(level);
 assert.equal(flags,kind==='quiet'?0:1,'level '+level+' has one kind');
 assert.deepEqual([rushHere(s,n),rescueHere(s,n)],[kind==='rush',kind==='rescue'],'a new player after '+level);
 // The stop on the map says the same.
 prepPath(s);s.path&&(s.path.done=Math.min(s.path.done??level,level-1));const stop=nextStop(s);
 if(stop?.after===level&&stop.kind==='bonus')assert.deepEqual([!!stop.rush,!!stop.rescue],[kind==='rush',kind==='rescue'],'the stop after '+level);
 // Only the right board is made there.
 if(kind!=='rush')assert.throws(()=>rushBoard(n));if(kind!=='rescue')assert.throws(()=>rescueBoard(n));
 // An older version left the quiet stage half played. It stays, also in a file, and it can be played on.
 let b=bonusBoard(n);Object.assign(b,{bonus:n,partner:0,charge:0,uses:0});const m=legalMoves(b).find(x=>x.a!==x.b);b=move(b,m.a,m.b).state;assert(b.turn>0&&b.status==='playing');
 const old=at(level+1);old.bonus=b;const back=await readSave(new Blob([encodeSave(old)]));
 for(const save of [old,back]){
  assert.deepEqual([rushHere(save,n),rescueHere(save,n)],[false,false],'half played after '+level);assert(!isRush(save.bonus)&&!isRescue(save.bonus));
  assert(goesOn(save,n));const go=legalMoves(save.bonus).find(x=>x.a!==x.b);assert.equal(move(save.bonus,go.a,go.b).state.turn,save.bonus.turn+1);
 }
 // One that was only opened gives way. Its own board goes on, begun or not.
 old.bonus={...bonusBoard(n),bonus:n};assert.equal(goesOn(old,n),kind==='quiet');if(kind==='rush')old.bonus=rushBoard(n);if(kind==='rescue')old.bonus=rescueBoard(n);assert(goesOn(old,n)&&!goesOn(old,n+1));
 // And so does one that was won there.
 const won=at(level+1);won.stamps[n]=12340;assert.deepEqual([rushHere(won,n),rescueHere(won,n)],[false,false],'won long ago after '+level);
}
assert.deepEqual(list.rush,[45,65,85,105,125,145,165,185,205,225,245,265,285,305,325]);
assert.deepEqual(list.rescue,[35,75,115,155,195,235,275,315]);
assert.deepEqual(list.quiet,[25,55,95,135,175,215,255,295]);
console.log('Side stages passed: one kind at each of '+Object.values(list).flat().length+' stops, and a quiet stage that was begun or won stays.');
