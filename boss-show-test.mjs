// A boss makes his entrance: who gets a meeting, what he says, which way a hit pushes him, and that none of it touches a rule or a save.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {LOOKS,MEET,meets,meeting,meetingArt,leaning,hands,linesOf,teaseFor,lookOf,trimOf} from './dist/boss-show.mjs';
import {SHEETS} from './dist/boss-sheets.mjs';
import {BOSSES} from './dist/office.mjs';
import {BIG} from './dist/big-bosses.mjs';
import {makeLevel} from './dist/engine.mjs';
import {bossCard} from './dist/desk.mjs';
import {wayOf,halves,arrival} from './dist/boss-hit.mjs';
import {shots} from './dist/effects.mjs';

// ---- Everybody can lean, hold on, blink and talk ----
const lum=h=>{const c=[1,3,5].map(k=>parseInt(h.slice(k,k+2),16)/255).map(v=>v<=.03928?v/12.92:((v+.055)/1.055)**2.4);return .2126*c[0]+.7152*c[1]+.0722*c[2]};
for(const id of new Set(BOSSES.map(b=>b.sprite))){
 const k=LOOKS[id];assert(k&&SHEETS[id],'looks for '+id);assert.equal(k.eyes.length,2);
 for(const [x,y,w,h] of k.eyes)assert(x>15&&x+w<90&&y>15&&y+h<75&&w<30&&h<16,id+' has his eyes in his face');
 assert(1.05/(lum(k.trim[0])+.05)>=3,'the white level sign is readable on the color of '+id);
 assert(linesOf(id).length>=2&&linesOf(id).every(t=>t.length<=26&&!/\d{3}/.test(t)),'short lines for '+id);
}
assert(lookOf(999).trim,'a figure nobody has drawn yet still gets a card');assert.match(trimOf(999),/--who:#/);
assert.match(leaning(9,'X'),/bs-lids.*<i /);assert.equal(hands(9).match(/<svg/g).length,2);

// ---- One meeting each, on a first try ----
const save=(x={})=>({mode:'journey',stars:{},equipped:1,...x});
const due=[];for(let l=10;l<=1000;l+=10)if(meets(save(),{...makeLevel(l),level:l}))due.push(l);
for(const l of Object.keys(BIG))assert(due.includes(+l),'big boss '+l);
const faces=due.filter(l=>!BIG[l]).map(l=>BOSSES[makeLevel(l).boss].sprite);
assert.equal(new Set(faces).size,faces.length,'nobody else twice');assert(!faces.includes(24),'Redline has a scene of his own');
assert(due.length<=13+18&&due.includes(10)&&!due.some(l=>l>300&&!BIG[l]),due.join());
const s=makeLevel(100);
for(const [name,a,b] of [['a replay',{mode:'replay'},{}],['practice',{mode:'trial'},{}],['a lost try',{benefits:{help:{level:100,losses:1}}},{}],['a board in play',{},{turn:1}],['a board seen before',{},{introduced:true}],['a test',{},{testId:'x'}]])
 assert.equal(meets(save(a),{...s,...b}),false,'not for '+name);
assert(meets(save({benefits:{help:{level:90,losses:3}}}),s));

// ---- It ends by itself, or at once ----
assert(MEET.end<=1300&&MEET.still<=1300&&MEET.stamp<MEET.tear&&MEET.tear<MEET.end);
assert.match(meetingArt(9,{name:'A',art:''},{name:'B',art:''}),/>against</);
{const made=()=>{const on={};return {on,classList:{add(){}},style:{},setAttribute(){},addEventListener:(k,f)=>on[k]=f,remove(){this.gone=true}}};
 const keys={};let el;globalThis.document={createElement:()=>el=made(),addEventListener:(k,f)=>keys[k]=f,removeEventListener:k=>delete keys[k]};
 const go=(wait)=>meeting({s,boss:{id:9,name:'A',art:''},mate:{name:'B',art:''},root:{append(){}},wait});
 let p=go(()=>{});el.on.pointerdown({preventDefault(){},stopPropagation(){}});await p;assert(el.gone,'any tap');assert.deepEqual(keys,{},'nothing is left listening');
 p=go(()=>{});keys.keydown();await p;assert(el.gone,'any key');
 const clock=[];p=go((f,ms)=>clock.push([ms,f]));for(const [,f] of clock.sort((a,b)=>a[0]-b[0]))f();await p;assert(el.gone);assert(Math.max(...clock.map(c=>c[0]))<=1300);
 assert.equal(meets(save(),s),false,'not again on a retry in the same sitting');delete globalThis.document;
}
// His card leaves out his line before a meeting, and he says it when his first strike lands. Then every third one.
const card=intro=>bossCard({s,level:'Level 100',boss:{...BOSSES[s.boss],intro},art:'',attack:'Rule.',goals:[],goalArt(){},room:''});
assert.match(card('Hello.'),/dk-quote/);assert.doesNotMatch(card(''),/dk-quote|“”/);
assert.equal(teaseFor({...s,turn:2}),BOSSES[s.boss].intro);assert.deepEqual([4,6,8].map(turn=>!!teaseFor({...s,turn})),[false,false,true]);
const other=makeLevel(200);assert.equal(teaseFor({...other,turn:3}),linesOf(15)[0],'without a meeting the card has said it');

assert.match(card(''),/bs-hp"><b>372<\/b>HP/,'the card says what there is to beat');
assert.equal(meetingArt(9,{name:'A',art:'x'},{name:'B',art:'y'}).match(/sg-pup/g).length,2,'two puppets on sticks');

// ---- Hits ----
const face={left:100,width:60,top:100,height:60},board={left:0,width:360,top:220,height:360};
const left=wayOf(face,board,[36,37],9),right=wayOf(face,board,[43,44],9);
assert(left.x>0&&right.x<0&&left.y<0&&right.y<0,'pushed away from where the pieces came from, and up');
assert(Math.abs(Math.hypot(left.x,left.y)-1)<1e-9);assert(Number.isFinite(wayOf(face,board,[],9).x));
assert(halves({from:60,to:50,max:100})&&!halves({from:50,to:40,max:100})&&!halves({from:60,to:0,max:100}));
assert.deepEqual([3,4,5].map(n=>shots(n,0)),[3,4,5],'every piece of an ordinary match flies');assert(shots(40,1)<=10&&shots(40,1)>shots(40,.3));
assert(arrival()<300,'no later than before');
for(const f of ['boss-show.mjs','boss-hit.mjs'])assert.doesNotMatch(readFileSync('dist/'+f,'utf8'),/localStorage|persist\(|save\.[a-z]+\s*=[^=]|bossHP\s*=[^=]/,f+' changes nothing');
assert.doesNotMatch(readFileSync('dist/boss-show.css','utf8'),/infinite/,'nothing keeps moving at rest');
console.log('Boss entrances verified:',due.length,'meetings,',Object.keys(LOOKS).length,'looks');
