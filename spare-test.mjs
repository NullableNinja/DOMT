// A coin for every move to spare: the player's own, once a level, paid with the win and never by the show.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {init,prepBoard,finishBoard,starsFor} from './dist/progress.mjs';
import {prepBenefits} from './dist/benefits.mjs';
import {prepareExtras} from './dist/overtime.mjs';
import {prepSchedule} from './dist/schedule.mjs';
import {makeLevel,finale,move,suggest} from './dist/engine.mjs';
import {fountainOf,shareOut} from './dist/coin-show.mjs';
import {spareMoves,sparePay,spareWords} from './dist/spare-coins.mjs';
import {tellWin} from './dist/telling.mjs';
import {notesOf} from './dist/payoff-sounds.mjs';
const fresh=(highest=34)=>{const s={version:2,mode:'journey',coins:0,highest,stars:Object.fromEntries(Array.from({length:highest-1},(_,i)=>[i+1,2])),streak:0,companions:{0:1},equipped:0,boosts:{cut:0,cross:0,prism:0},settings:{theme:'dark',music:true,sound:true,muted:false,musicVolume:40,soundVolume:72,motion:true},seen:{}};init(s);prepareExtras(s);prepBenefits(s);prepSchedule(s);return s};
const win=(s,level,x={})=>{const b=makeLevel(level);Object.assign(b,{partner:0,charge:0,uses:0});prepBoard(s,b);s.journey=b;Object.assign(b,{status:'won'},x);const expected=sparePay(s,b);finishBoard(s,b);return [b,expected]};
const base=b=>25+starsFor(b)*10+(b.boss!==null?45:0)+(b.winBonus||0);
for(const [x,own] of [[{moves:0},0],[{moves:1},1],[{moves:7},7],[{moves:15},15],[{moves:22},22],[{moves:7,boughtMoves:5},2],[{moves:4,boughtMoves:5},0],[{moves:7,assisted:3},4],[{moves:7,assisted:5},2],[{moves:2,assisted:5},0],[{moves:12,assisted:5,boughtMoves:5},2]]){
 const s=fresh(),[b,expected]=win(s,34,x);assert.equal(expected,own);assert.equal(spareMoves(b),own);assert.equal(b.reward,base(b)+own,JSON.stringify(x));assert.ok(s.coins>=b.reward);
 // Filing it again, or winning the level again, pays nothing for moves.
 const had=s.coins;assert.equal(finishBoard(s,b),false);assert.equal(s.coins,had);s.mode='replay';const r=makeLevel(34);Object.assign(r,{partner:0,status:'won',moves:9});s.replay=r;assert.equal(sparePay(s,r),0);finishBoard(s,r);assert.ok(r.reward<=20);}
// A lost board, practice, Today's File and the other modes pay none.
{const s=fresh(),b={...makeLevel(34),moves:6};assert.equal(sparePay(s,{...b,status:'lost'}),0);assert.equal(sparePay(s,{...b,status:'playing'}),0);for(const mode of ['trial','replay','challenge','bonus','payday','shift']){s.mode=mode;assert.equal(sparePay(s,{...b,status:'won'}),0,mode)}}
// However many coins leap, and out of however many explosions: all of them leap, and the sum ends at the pay.
for(let pay=0;pay<=40;pay++){const many=fountainOf(pay);assert.ok(many<=16&&(pay?many>=1:!many)&&(pay>3||many===pay));
 for(const waves of [[1],[2,3,1],[0,4,0,2],[1,1,1,1,1,1,1,1],[7,0,0]]){const s=shareOut(many,waves);assert.equal(s.reduce((a,b)=>a+b,0),many);s.forEach((n,k)=>assert.ok(waves[k]||!n,'nothing leaps where nothing goes off'))}}
// On real boards, and closing the game between the last swap and the show loses nothing.
let seen=0;for(let l=31;l<=120&&seen<12;l+=4){const s=fresh(l);let b=makeLevel(l);Object.assign(b,{partner:0,charge:0,uses:0});prepBoard(s,b);while(b.status==='playing'){const m=suggest(b);b=move(b,m.a,m.b).state}
 if(b.status!=='won'||!b.moves)continue;seen++;s.journey=b;const pay=sparePay(s,b),show=finale(b);assert.equal(pay,b.moves);
 if(show){const waves=show.frames.filter(f=>f.kind==='clear').map(f=>f.powerFX?.filter(x=>x.type!=='cut').length||0);assert.equal(shareOut(fountainOf(pay),waves).reduce((a,c)=>a+c,0),fountainOf(pay),'level '+l)}
 const back=JSON.parse(JSON.stringify(s));finishBoard(back,back.journey);finishBoard(s,b);assert.equal(back.coins,s.coins,'level '+l)}
assert.ok(seen>=8);
// Said on the sheet while there is room, and never in the crowded one.
assert.equal(spareWords(1),'1 move to spare: +1');assert.equal(spareWords(7),'7 moves to spare: +7');
{const s=fresh(34);s.medals=Object.fromEntries(Array.from({length:400},(_,i)=>[i,true]));const [b]=win(s,34,{moves:7});assert.deepEqual(tellWin(s,b).loot,['7 moves to spare: +7']);
 const t=fresh(134);t.medals={...s.medals};const [c]=win(t,134,{moves:7});assert.ok(!tellWin(t,c).loot.join().includes('spare'));}
// The clink belongs to the coin: a dart without one sounds as before.
for(let k=0;k<12;k++){assert.equal(notesOf('gift','paper','open',k,12).length,1);const [a,c]=notesOf('gift','paper','open',k,12,true);assert.deepEqual([a],notesOf('gift','paper','open',k,12));assert.ok(c[2]>a[2]&&c[1]<a[1])}
const app=readFileSync(new URL('./dist/app.mjs',import.meta.url),'utf8');assert.match(app,/each one pays a coin the first time you win a level/);assert.ok(!/save\.coins/.test(app.slice(app.indexOf('async function playSpare'),app.indexOf('function finalize('))),'the show pays nothing itself');
console.log('Spare moves passed: one coin each, on the first win, for moves that are the player\'s own.');
