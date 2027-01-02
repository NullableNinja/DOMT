// The office noticing what you do: how far it may move, when, and what each setting means.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {CAP,SHAKES,plan,pushOf,forceOf,createCalmer,warmth,shakeOf,shakeRow,pickShake,createReact} from './dist/react.mjs';
import {makeLevel,move,POWER_RULES} from './dist/engine.mjs';
import {init} from './dist/progress.mjs';
import {encodeSave,readSave} from './dist/transfer.mjs';
import {prepBenefits} from './dist/benefits.mjs';
import {prepSchedule} from './dist/schedule.mjs';

// No plan leaves the comfort limits, whatever it is asked for, and every part comes back to rest.
const ALLOWED=new Set(['offset','translate','rotate','scale']);
function check(moves,most=CAP.px){
 let far=0;
 for(const {frames,options} of Object.values(moves)){
  assert.ok(options.duration<=450&&options.delay>=0);
  for(const f of frames){
   for(const k of Object.keys(f))assert.ok(ALLOWED.has(k),k);
   const [x,y]=f.translate.split(' ').map(parseFloat);far=Math.max(far,Math.hypot(x,y));
   assert.ok(Math.abs(x)<=CAP.px&&Math.abs(y)<=CAP.px&&Math.abs(parseFloat(f.rotate))<=CAP.deg);
   if(f.scale)assert.ok(Math.abs(+f.scale-1)<=.015);
   assert.doesNotMatch(JSON.stringify(f),/NaN|undefined|Infinity/);
  }
  assert.equal(parseFloat(frames.at(-1).translate),0);assert.equal(parseFloat(frames.at(-1).rotate),0);
 }
 assert.ok(far<=most+.01,far+' > '+most);return far;
}
assert.deepEqual(CAP,{px:10,deg:.7});
for(const shape of ['knock','push','drop'])for(const size of [0,.5,1,9])check(plan(shape,{x:3,turn:-4,size}));
const knock=plan('knock',{x:1,turn:1});
assert.equal(new Set(Object.values(knock).map(p=>p.options.delay)).size,Object.keys(knock).length,'every part of the desk answers at its own moment');
assert.ok(Object.values(knock).every(p=>p.options.duration+p.options.delay<=300),'a refusal is over at once');
// The far point of a knock stays on screen for at least two or three frames, then it dies away quickly.
{const f=knock.field.frames,ms=knock.field.options.duration,x=t=>{const i=Math.max(1,f.findIndex(k=>k.offset*ms>=t)),a=f[i-1],b=f[i];return parseFloat(a.translate)+(parseFloat(b.translate)-parseFloat(a.translate))*(t/ms-a.offset)/(b.offset-a.offset)};
 let wide=0,turns=0,last=1;for(let t=0;t<ms;t++){if(x(t)>=CAP.px*.75)wide++;const way=Math.sign(Math.round(x(t)));if(way&&way!==last){turns++;last=way}}
 assert.equal(knock.field.options.easing,'linear');assert.ok(wide>=42,'wide for '+wide+' ms');assert.ok(turns<=2,'one knock, not a buzz');}
assert.ok(parseFloat(knock.room.frames[1].translate)<0,'the room leans the other way');

// Force has a direction, and grows with the blast.
const at=(type,i,cleared=12,more={})=>forceOf([{type,i,targets:[i],...more}],cleared,8);
assert.equal(forceOf([],9,8),null);assert.equal(forceOf(undefined,9,8),null);
const first=(f,part='field')=>pushOf(f)[part].frames[1].translate.split(' ').map(parseFloat);
assert.ok(first(at('row',24))[0]>0&&first(at('row',24))[1]===0);assert.ok(first(at('row',31))[0]<0);
assert.ok(first(at('col',4))[1]<0&&first(at('col',4))[0]===0,'a column lifts the board');
assert.ok(first(at('bomb',0))[0]>0&&first(at('bomb',63))[0]<0,'a Popper pushes away from its own place');
assert.equal(at('prism',20).kind,'jump');
assert.equal(forceOf([{type:'row',i:3},{type:'col',i:3}],14,8).kind,'jump');
assert.ok(at('bomb',20,30).size>at('bomb',20,5).size);assert.ok(at('bomb',20,500,{combined:true}).size<=1);
assert.equal(at('bomb',20,9,{delay:710}).at,950,'the push waits for a delivered power');
// Every power and every pair of them on a real board stays inside the limits.
let seen=0;const powers=Object.keys(POWER_RULES);
for(const p of powers)for(const q of powers){
 const b=makeLevel(20,0,{recipe:'first',shape:'full-sheet',boss:false});b.tiles[18].p=p;b.tiles[19].p=q;
 const f=move(b,18,19).frames.find(x=>x.kind==='clear'),before=JSON.stringify(f.powerFX),push=forceOf(f.powerFX,f.indices.length,b.n);
 assert.ok(push,p+' and '+q);check(pushOf(push));assert.equal(JSON.stringify(f.powerFX),before);seen++;
}

// Repeats within seconds get smaller, never to nothing, and a rest brings the full one back.
const calmer=createCalmer(),runs=[0,300,600,900,1200,1500,1800,2100].map(calmer);
assert.equal(runs[0],1);for(let i=1;i<runs.length;i++)assert.ok(runs[i]<=runs[i-1]&&runs[i]>=.4);
assert.ok(runs[3]<.6);assert.ok(calmer(14000)>.97);

// The light waits for the third wave and never leaps.
assert.equal(warmth(1),0);assert.equal(warmth(2),0);
for(let c=3;c<14;c++){assert.ok(warmth(c)>0&&warmth(c)<=.8);if(c>3)assert.ok(warmth(c)-warmth(c-1)<=.11)}

// The setting: full unless chosen otherwise, kept in the save and refused when it makes no sense.
assert.deepEqual(Object.keys(SHAKES),['full','gentle','off']);
assert.equal(shakeOf({}),'full');assert.equal(shakeOf({shake:'toString'}),'full');assert.equal(shakeOf({shake:'off'}),'off');
assert.equal((shakeRow({motion:true,shake:'gentle'}).match(/aria-pressed="true"/g)||[]).length,1);
assert.match(shakeRow({motion:true,shake:'gentle'}),/data-pick="gentle" aria-pressed="true"/);
assert.equal(shakeRow({motion:false}),'','no choice to make while animations are off');
globalThis.document={documentElement:{dataset:{},classList:{contains:()=>false}}};
const buttons=Object.keys(SHAKES).map(pick=>({dataset:{pick},setAttribute(k,v){this[k]=v}}));for(const b of buttons)b.parentElement={children:buttons};
const settings={motion:true};
pickShake(buttons[2],settings);assert.equal(settings.shake,'off');assert.equal(document.documentElement.dataset.shake,'off');assert.equal(buttons[2]['aria-pressed'],'true');
pickShake(buttons[0],settings);assert.ok(!('shake' in settings),'the default takes no room in the save');
pickShake({dataset:{pick:'constructor'},parentElement:{children:[]}},settings);assert.ok(!('shake' in settings));
delete globalThis.document;
const fresh=shake=>{const s=init({version:2,coins:180,highest:1,stars:{},streak:0,companions:{0:1},equipped:0,boosts:{cut:3,cross:3,prism:2},settings:{theme:'dark',music:true,sound:true,muted:false,musicVolume:40,soundVolume:72,motion:true,haptic:true,training:true,...(shake===undefined?{}:{shake})},mode:'journey',journey:null});prepBenefits(s);prepSchedule(s);return s};
const trip=async s=>readSave(new Blob([encodeSave(s)]));
for(const shake of [undefined,'gentle','off'])assert.equal((await trip(fresh(shake))).settings.shake,shake);
for(const bad of ['full','wild',3,null,true]){let ok=false;try{await trip(fresh(bad));ok=true}catch{}assert.ok(!ok,'refuses '+bad)}

// With nothing on screen every reaction is a quiet no-op, so a page without a board never breaks.
const listeners=[];
Object.assign(globalThis,{document:{hidden:false,documentElement:{dataset:{},classList:{contains:()=>false}},addEventListener:(...a)=>listeners.push(a),getElementById:()=>null,querySelector:()=>null},window:{addEventListener:()=>{}},matchMedia:()=>({matches:false})});
const r=createReact(()=>({motion:true})),s=makeLevel(3);
r.mount();r.refuse(s,1,2,false);r.blast({powerFX:[{type:'row',i:3}],indices:[1]},s);r.wave({chain:6,indices:[1,2]});r.stamp(false);r.strike('slam');r.rest(s,9);r.letGo();r.stop();
assert.ok(listeners.every(([type,,o])=>type==='click'||type==='visibilitychange'||o.passive),'touch is only ever watched, never held up');

// Presentation only: it cannot reach a board, a save or a random number.
const source=readFileSync(new URL('./dist/react.mjs',import.meta.url),'utf8'),css=readFileSync(new URL('./dist/react.css',import.meta.url),'utf8'),app=readFileSync(new URL('./dist/app.mjs',import.meta.url),'utf8');
assert.doesNotMatch(source,/Math\.random|localStorage|engine\.mjs|preventDefault|persist|sleep\(/);
assert.match(css,/prefers-reduced-motion/);assert.match(readFileSync(new URL('./dist/index.html',import.meta.url),'utf8'),/react\.css/);
assert.ok(!/await react\./.test(app),'the game never waits for a reaction');
console.log(seen+' pairs of powers stay within '+CAP.px+' px and '+CAP.deg+' degrees. Direction, repeats, light, settings and old saves passed.');
