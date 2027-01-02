// What a boss's card says about his rhythm is what he does, and notes during play keep off what a player plays by.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {makeLevel,move,legalMoves,guardianClock} from './dist/engine.mjs';
import {BIG,bigBoss} from './dist/big-bosses.mjs';
import {bossLine} from './dist/boss-marks.mjs';
import {attackText} from './dist/objectives.mjs';
import {BOSSES} from './dist/office.mjs';
import {createToasts} from './dist/toasts.mjs';
import {clash,onSign,signSpot} from './dist/quiet.mjs';
import {seat} from './dist/desk-note.mjs';

// ---- A boss does what his card says ----
// The rhythm in a sentence: the move of the first strike and the moves between two. Null when it names none.
const N={second:2,third:3,fourth:4,fifth:5,two:2,three:3,four:4};
function rhythm(text){
 let m;
 if(m=text.match(/from your (\w+) move on.*after every move/))return {first:N[m[1]],every:1};
 if(m=text.match(/naps for (\w+) moves/))return {first:N[m[1]]+1,every:N[m[1]]+1};
 if(m=text.match(/every (second|third|fourth|fifth) move/))return {first:N[m[1]],every:N[m[1]]};
 if(m=text.match(/every (two|three|four|\d) moves/))return {first:N[m[1]]||+m[1],every:N[m[1]]||+m[1]};
 if(/after every( single)? move/.test(text))return {first:1,every:1};
 return null;
}
assert.deepEqual(rhythm('one ink blot lands after every single move.'),{first:1,every:1},'the old sentence of 250 would be caught');
// Plays a fight that cannot be won or lost and notes the moves on which the marks were due, and what the line under his
// health said before each move.
function fight(level,half){
 let s=makeLevel(level);s.maxHP=s.bossHP=90000;s.permitFiled=s.permitFiled===undefined?undefined:true;if(s.permitFiled===undefined)delete s.permitFiled;s.moves=99;
 if(half){s.bossHP=45003}
 const due=[],said=[];let from=0;
 for(let k=0;k<16;k++){
  const legal=legalMoves(s);if(!legal.length)break;
  const was=s.phase,m=legal[k*7%legal.length],text=attackText(s),aims=s.aims?.length||0,r=move(s,m.a,m.b);if(!r.valid)continue;
  const struck=aims>0&&!r.state.aims.some(a=>s.aims.some(b=>b.i===a.i&&b.type===a.type&&!b.blocked))||r.frames.some(f=>f.kind==='attack');
  s=r.state;if(s.phase!==was){from=s.turn;due.length=said.length=0;continue}
  const n=text.match(/in (\d+) move|(\d+) move to go/);if(aims||+(n?.[1]||n?.[2])!==1)said.push([s.turn-from,+(n?.[1]||n?.[2]),struck&&aims>0]);if(struck&&aims)due.push(s.turn-from);
  if(half&&from&&said.length>8)break;
 }
 return {s,due,said,from};
}
const levels=[];for(let l=10;l<=1000;l+=10)levels.push(l);for(let l=1100;l<=7000;l+=100)levels.push(l);
let spoke=0,strikes=0;
for(const level of levels)for(const half of [false,true]){
 const fresh=makeLevel(level);if(fresh.boss==null||!fresh.aims)continue;
 const {due,said,from}=fight(level,half);if(half&&!from)continue;
 const big=bigBoss(fresh),name=level+' '+BOSSES[fresh.boss].name+(half?' after half':''),text=half?big?.then||'':bossLine(fresh),beat=rhythm(text);
 assert(due.length>=2,name+' strikes');strikes+=due.length;
 if(beat&&!half){spoke++;assert.equal(due[0],beat.first,name+': the first strike. '+text);assert.equal(due[1]-due[0],beat.every,name+': the next one. '+text)}
 if(beat&&half)assert.equal(due[1]-due[0],beat.every,name+': '+text);
 // With eight of his things on the board he has no room to mark, and that turn says nothing about the rhythm.
 // "in 2 moves" means the second move from now, every time.
 for(const [turn,n,struck] of said){assert(n>=1,name+' says when');assert.equal(struck,n===1,name+' move '+turn+' said '+n)}
}
for(const l of [100,250,500,600])assert(rhythm(BIG[l].says),l+' names a rhythm');
assert.equal(rhythm(BIG[250].says).first,guardianClock(makeLevel(250)).remaining,'the card of 250 and the line on the board agree');

// ---- One note at a time, the one for the next move first ----
function desk(){
 const q=[],log=[];let clock=0,turn=1,free=true;
 const t=createToasts({show:m=>log.push(m),hide:()=>log.push('-'),covered:()=>false,free:()=>free,now:()=>turn,wait:(f,ms)=>{const x={f,at:clock+ms};q.push(x);return x}});
 globalThis.clearTimeout=x=>{const i=q.indexOf(x);if(i>=0)q.splice(i,1)};
 return {t,log,run(ms){const end=clock+ms;for(;;){const x=q.filter(x=>x.at<=end).sort((a,b)=>a.at-b.at)[0];if(!x)break;q.splice(q.indexOf(x),1);clock=x.at;x.f()}clock=end},next(){turn++},free(v){free=v}};
}
const real=globalThis.clearTimeout;
{const d=desk();d.t.toast('5 moves left',false,2);d.t.toast('Set complete',false,0);d.t.toast('Ready!');assert.deepEqual(d.log,['5 moves left']);d.run(2200);assert.deepEqual(d.log,['5 moves left','-','Ready!'],'what counts first, then one more')}
{const d=desk();d.t.toast('5 moves left',false,2);d.t.toast('Ready!');d.next();d.run(2200);assert.deepEqual(d.log,['5 moves left','-'],'old news falls away')}
{const d=desk();d.free(false);d.t.toast('5 moves left',false,2);assert(d.t.up);d.run(500);assert.deepEqual(d.log,[]);d.free(true);d.run(100);assert.deepEqual(d.log,['5 moves left'])}
{const d=desk();d.free(false);d.t.toast('5 moves left',false,2);d.next();d.run(300);d.free(true);d.run(300);assert(!d.log.includes('5 moves left'));assert(!d.t.up,'nothing is left waiting')}
{const d=desk();d.t.toast('One');d.t.toast('Two');assert.deepEqual(d.log,['One','Two'],'an answer to a tap is never late');d.t.toast('Turned!',true);assert.equal(d.log.at(-1),'Turned!')}
globalThis.clearTimeout=real;

// ---- The free places ----
const r=(left,top,right,bottom)=>({left,top,right,bottom});
const small=signSpot({wide:false,home:r(11,4,55,48),pause:r(268,4,312,48),hud:{top:50},width:320});assert(small.right-small.left>=190&&small.bottom<50&&small.top>=0);
const side=signSpot({wide:true,tab:r(3,62,179,117)});assert.deepEqual(side,r(3,62,179,117));assert.equal(signSpot({wide:true,tab:r(3,52,140,95),hud:{top:87}}).bottom,83,'a slanted card below keeps its corner');
assert(clash(r(0,0,10,10),r(5,5,20,20))&&!clash(r(0,0,10,10),r(10,0,20,10)));
assert.equal(seat({view:{height:320},shell:r(190,64,380,254),line:r(400,10,560,40),side:r(4,120,178,290),note:{height:30}}),null,'no room under the goals');
// A note on the sign: one line in the middle, two upward, and too many go elsewhere.
{const el=(h,small)=>({style:{},now:h,classList:{remove(){el_.now=h},toggle(_,on){if(on)el_.now=small}},get offsetHeight(){return this.now}});let el_;
 const at={left:60,right:264,top:3,bottom:46},put=(h,small=h)=>{el_=el(h,small);return [onSign(el_,at),parseFloat(el_.style.top)]};
 assert.deepEqual(put(25),[true,12]);assert.deepEqual(put(60,44),[true,2]);assert.equal(put(80,64)[0],false,'it would lie on the moves');
 const low={left:3,right:179,top:62,bottom:117};el_=el(70,64);assert.equal(onSign(el_,low),true);assert.equal(parseFloat(el_.style.top)+64,117,'it grows upward, away from the moves');}
const html=f=>readFileSync('dist/'+f,'utf8');
assert.match(html('quiet.mjs'),/\.moves.*\.goals.*\.hpbar.*\.boss-caption.*\.dk-score/,'what is never covered');
assert.doesNotMatch(html('quiet.mjs'),/localStorage|persist\(|await /,'a note changes nothing and keeps nobody waiting');
console.log('Quiet notes verified.',spoke,'cards name a rhythm,',strikes,'strikes on time.');
