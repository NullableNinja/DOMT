// What a win gives back: notes in the key of the music, a plan in which nothing falls together,
// and darts that take no longer than the gifts used to.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {notesOf,AHEAD} from './dist/payoff-sounds.mjs';
import {sheetPlan,ticksFor,dartPlan,createPayoff,FLY,GAP} from './dist/payoff.mjs';
import {NOTE,climb,keyOf} from './dist/soundpacks.mjs';
import {pace,LIMIT} from './dist/spare-show.mjs';

const packs=Object.keys(NOTE),files=readFileSync('dist/audio.mjs','utf8').match(/fxFiles=\[(.*?)\]/)[1],SCALE={open:[0,2,4,7,9],bright:[7,9,11,2,4]};
assert.deepEqual([...packs].sort(),['arcade','paper','soft']);
for(const pack of packs)for(const key of ['open','bright']){
 const pitch=n=>NOTE[pack]+12*Math.log2(n[2]);
 const all=[['lift'],['easy'],['near'],['last'],['ring'],['slam'],['star',0],['star',1],['star',2],...Array.from({length:12},(_,k)=>['gift',k,12]),['tick',0],['tick',1]];
 for(const [kind,k,n] of all){
  const notes=notesOf(kind,pack,key,k,n);assert(notes.length,kind);
  for(const x of notes){
   assert(files.includes("'"+x[0]+"'"),x[0]+' is a voice every pack has');
   assert(x[1]>.05&&x[1]<=.95&&x[2]>=.5&&x[2]<=4&&x[3]>=0&&x[3]<=.6,[pack,key,kind,x].join());
   if(x[0]==='plink'){const m=pitch(x);assert(Math.abs(m-Math.round(m))<.02&&SCALE[key].includes(Math.round(m)%12),pack+' '+key+' '+kind+' is in the key of the music')}
  }
 }
 const stars=[0,1,2].map(k=>pitch(notesOf('star',pack,key,k)[0]));assert(stars[0]<stars[1]&&stars[1]<stars[2],'The stars rise');
 const end=Math.round(pitch(notesOf('star',pack,key,2)[0]))%12;assert.equal(end,key==='open'?0:7,'The third star comes home');
 for(const n of [1,2,5,8,12]){const g=Array.from({length:n},(_,k)=>notesOf('gift',pack,key,k,n)[0][2]);assert(g.every((r,k)=>!k||r>=g[k-1]),'Gifts never fall');if(n>1)assert(g.at(-1)>g[0]);if(n<=8)assert.equal(g[0],climb(pack,1,key))}
}
assert.notDeepEqual(notesOf('easy','paper','open'),notesOf('last','paper','open'),'A close win sounds different');
// The recorded stamp needs .3 s to hit; the thud falls on the slam in every pack.
for(const [pack,lead] of [['paper',.3],['arcade',0],['soft',0]]){const [s]=notesOf('slam',pack);assert(Math.abs(s[3]+lead/s[2]-AHEAD/1000)<.02,pack)}

/* ---- The plan of a sheet ---- */
for(const boss of [false,true])for(const rank of [false,true])for(const coins of [0,1,6,40,200])for(const stars of [1,2,3]){
 const p=sheetPlan({stars,coins,boss,rank}),on=[...p.star,...p.count?[...ticksFor(coins).map(t=>p.count[0]+t),p.count[1]]:[],...rank?[p.prize]:[]];
 if(boss)on.unshift(p.slam);
 for(let i=1;i<on.length;i++)assert(on[i]-on[i-1]>=60,'Sounds keep apart: '+on);
 assert(p.star.every((t,k)=>!k||t-p.star[k-1]===GAP));
 if(p.count)assert(p.count[0]>p.star.at(-1));
 if(rank)assert(p.bar>=(p.count?.[1]??0)&&p.prize>p.bar&&p.burst>p.prize,'Stars, coins, the bar, the prize, confetti');
 assert(on.at(-1)<=3600,'It stays short');
}
assert(ticksFor(200).length<=8);assert.deepEqual(ticksFor(1),[]);assert.deepEqual(ticksFor(0),[]);

/* ---- Darts ---- */
for(let n=1;n<=12;n++)for(const rest of [0,8,40]){
 const frames=[...Array.from({length:n},()=>({kind:'gift'})),...Array.from({length:rest},()=>({kind:'clear'}))],beat=pace(frames),plan=dartPlan(n,beat.intro,beat.gift);
 assert.equal(plan.length,2*n);
 for(let k=0;k<n;k++){const [go]=plan.filter(e=>e.k===k&&e.leaves),[land]=plan.filter(e=>e.k===k&&!e.leaves);assert.equal(land.at,beat.intro+k*beat.gift,'A gift lands when it used to appear');assert(go.at>=0&&land.at-go.at<=FLY&&go.at<land.at)}
 assert(plan.every((e,i)=>!i||e.at>=plan[i-1].at));assert(plan.at(-1).at+beat.gift<LIMIT);
}

/* ---- One sound at a time, and nothing once the player has moved on ---- */
{const heard=[],p=createPayoff({play:(...a)=>heard.push(a),settings:()=>({}),moving:()=>false});
 assert.equal(p.sting('easy'),true);assert.equal(p.gift(0,3),false,'Two starts together make one sound');assert.deepEqual(heard.map(h=>h[0]),['easy']);
 assert.equal(p.sheet({querySelector:()=>null}),null,'A sheet without stars is left alone');
 const el={textContent:'90'};p.hold(el,50,()=>90);assert.equal(el.textContent,'50');assert.equal(p.held(),50);p.settle();assert.equal(el.textContent,'90','The purse tells the truth as soon as the map is left');assert.equal(p.held(),undefined);
 p.hold(el,90,()=>90);assert.equal(p.held(),undefined)}

/* ---- Wiring ---- */
const app=readFileSync('dist/app.mjs','utf8'),css=readFileSync('dist/payoff.css','utf8'),html=readFileSync('dist/index.html','utf8'),audio=readFileSync('dist/audio.mjs','utf8');
assert(html.indexOf('payoff.css')>html.indexOf('desk.css')&&html.indexOf('payoff.css')<html.indexOf('edges.css'));
assert(css.includes('.dk.decided .dk-more'));assert(readFileSync('dist/sw.js','utf8').includes('payoff-sounds.mjs'),'It works offline');
assert(/sing=notes=>\{for\(const note of notes\)play\(\.\.\.note\)\}/.test(audio)&&/notes=write=>sing\(/.test(audio),'Notes go through the same door as every other sound, so mute and volume count');
assert(/if\(!\$\('modal'\)\.hidden\|\|document\.querySelector\('\.hm-recap'\)\|\|later\.up\|\|toasts\.up\)\{clockTimer=/.test(app),'The clock waits for the recap');
assert(!/function countUp/.test(app));
console.log('Payoff tests pass: notes in key for every pack, stars and coins in turn, darts on time, one sound at a time.');
