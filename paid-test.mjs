// What a win sheet says it pays is what the player has more afterwards, on ordinary levels, with a boss,
// with a row of wins and its gifts, with coins on the board and with moves to spare.
import assert from 'node:assert/strict';
import {init,prepBoard,finishBoard} from './dist/progress.mjs';
import {prepBenefits} from './dist/benefits.mjs';
import {prepareExtras} from './dist/overtime.mjs';
import {prepSchedule} from './dist/schedule.mjs';
import {makeLevel} from './dist/engine.mjs';
import {tellWin} from './dist/telling.mjs';
const at=(highest,streak)=>{const s={version:2,mode:'journey',coins:1000,highest,stars:Object.fromEntries(Array.from({length:highest-1},(_,i)=>[i+1,2])),streak,companions:{0:1},equipped:0,boosts:{cut:0,cross:0,prism:0},settings:{theme:'dark',music:true,sound:true,muted:false,musicVolume:40,soundVolume:72,motion:true,haptic:true,training:true},journey:null,trial:null};
 init(s);prepBenefits(s);prepareExtras(s);prepSchedule(s);return s};
let n=0,bosses=0,gifts=0;
for(const level of [5,10,50,53,60,100,150,200,250,300,310,317,320,400,500,600,700,800,900,1000,1001,1500,2000,5990])for(const streak of [0,4,9,24,49,99])for(const [moves,purse] of [[0,0],[6,0],[14,12]]){
 const s=at(level,streak),b=makeLevel(level);prepBoard(s,b);s.journey=b;Object.assign(b,{status:'won',moves,score:9000});if(b.boss!==null)b.bossHP=0;if(purse)b.purse=purse;
 const had=s.coins;finishBoard(s,b);const told=tellWin(s,b);
 assert.equal(told.coins,s.coins-had,'level '+level+', '+(streak+1)+' in a row, '+moves+' moves to spare');n++;if(b.boss!==null)bosses++;if(b.streakGift)gifts++;
}
console.log('Paid passed: '+n+' win sheets, '+bosses+' with a boss and '+gifts+' with a gift, say what was paid.');
