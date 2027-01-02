// Coins in flight: how many, how long, and that the number is always right in the end.
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {stripArt,viewOf,VIEWS} from './dist/coin-face.mjs';
import {createFountain,fountainOf,coinPlan,stepAt,showCoins,endCoins,coinsFly,MOST,LONGEST,SPENT} from './dist/coin-show.mjs';
import {notesOf} from './dist/payoff-sounds.mjs';
/* ---- The plan ---- */
let last=0;
for(let n=1;n<=3000;n++){const p=coinPlan(n),s=coinPlan(n,true);
 assert.ok(p.many>=1&&p.many<=MOST&&p.many<=n,n+' coins show '+p.many);assert.ok(p.many>=last,'more coins never look like fewer');last=p.many;
 assert.ok(p.lands.at(-1)<=LONGEST);assert.ok(s.many<=7&&s.lands.at(-1)<=SPENT&&!s.glow);assert.equal(p.glow,n>=100);
 for(let k=1;k<p.many;k++)assert.ok(p.lands[k]>p.lands[k-1]);}
assert.ok(coinPlan(20).many<=6&&coinPlan(21).many>=8&&coinPlan(99).many<=14&&coinPlan(100).many>=18);
assert.deepEqual([coinPlan(0).many,coinPlan(-5).many,coinPlan(.4).many],[0,0,0]);
for(const [a,b] of [[0,1],[0,7],[1240,1310],[900,600],[5,5]])for(let many=1;many<=24;many++){let was=a;for(let k=0;k<many;k++){const x=stepAt(a,b,k,many);assert.ok(Number.isInteger(x)&&(b>=a?x>=was&&x<=b:x<=was&&x>=b));was=x}assert.equal(was,b)}
/* ---- The show, on a stand-in page ---- */
const timers=new Map(),born=[],heard={};let id=0,time=0;
const el=(more={})=>{const n={style:{},isConnected:true,innerHTML:'',textContent:'',setAttribute(){},append(x){born.push(x);x.isConnected=true},remove(){n.isConnected=false},animate:()=>({}),getBoundingClientRect:()=>({left:10,top:10,width:40,height:20}),...more};n.firstChild??={style:{},animate:()=>({})};return n};
const keep={};for(const [k,v] of Object.entries({document:{createElement:()=>el({isConnected:false}),body:el()},setTimeout:(f,ms)=>{timers.set(++id,[time+ms,f]);return id},clearTimeout:x=>timers.delete(x),addEventListener:(k,f)=>{(heard[k]??=new Set).add(f)},removeEventListener:(k,f)=>heard[k]?.delete(f)})){keep[k]=Object.getOwnPropertyDescriptor(globalThis,k);Object.defineProperty(globalThis,k,{value:v,configurable:true,writable:true})}
const run=(until=1e9)=>{for(;;){const next=[...timers].sort((a,b)=>a[1][0]-b[1][0])[0];if(!next||next[1][0]>until)return;timers.delete(next[0]);time=next[1][0];next[1][1]()}},live=()=>born.filter(x=>x.isConnected).length;
try{
 const num=el(),clinks=[],said=[];let sum=1310;
 const ms=showCoins({from:el(),to:el(),n:70,number:{el:num,from:1240,to:()=>sum},clink:k=>clinks.push(k)});
 assert.ok(ms>0&&ms<=LONGEST);assert.ok(coinsFly());assert.equal(num.textContent,'1,240');
 while(timers.size){const [k,[t,f]]=[...timers].sort((a,b)=>a[1][0]-b[1][0])[0];timers.delete(k);time=t;f();said.push(+num.textContent.replace(',',''))}
 assert.equal(num.textContent,'1,310');assert.ok(said.every((x,i)=>!i||x>=said[i-1]));assert.ok(!coinsFly());assert.equal(live(),0);assert.ok(clinks.length>3&&clinks.every((x,i)=>!i||x>clinks[i-1]),'each clink is higher');
 // A tap in the middle: everything is gone at once and the number is right. Nothing is left that listens.
 time=0;showCoins({from:el(),to:el(),n:400,number:{el:num,from:0,to:400}});run(600);assert.ok(live()>0&&live()<=MOST);assert.notEqual(num.textContent,'400');[...heard.pointerdown][0]();assert.equal(num.textContent,'400');assert.equal(live(),0);assert.equal(timers.size,0);assert.equal(heard.pointerdown.size+heard.keydown.size,0);
 // Another show takes over: the first one is finished first. What came in meanwhile counts too.
 const other=el();time=0;showCoins({from:el(),to:el(),n:50,number:{el:num,from:0,to:()=>sum}});sum=1400;showCoins({from:el(),to:el(),n:5,number:{el:other,from:0,to:5}});assert.equal(num.textContent,'1,400');run();assert.equal(other.textContent,'5');
 // Calm, nothing to show, or a purse that is not there: the number alone, at once.
 for(const x of [{moving:false},{n:0},{to:null},{from:el({getBoundingClientRect:()=>({left:0,top:0,width:0,height:0})})}]){num.textContent='';assert.equal(showCoins({from:el(),to:el(),n:30,number:{el:num,from:1,to:31},...x}),0);assert.equal(num.textContent,'31');assert.ok(!coinsFly())}
 // A wait before it counts in, and a purse that left the page is left alone.
 time=0;const gone=el();showCoins({from:el(),to:el(),n:30,at:300,number:{el:gone,from:0,to:30}});gone.isConnected=false;gone.textContent='x';run();assert.equal(gone.textContent,'x');endCoins();
 // The fountain: the sum climbs to the pay and not past it, and ends right when it is cut short.
 for(const cut of [false,true])for(const pay of [1,3,7,15,40]){time=0;const n=el(),f=createFountain({card:el(),icon:el(),number:n,pay}),all=[];assert.equal(n.textContent,'0');f.burst([{x:5,y:5,wait:0},{x:60,y:5,wait:90}],Math.ceil(fountainOf(pay)/2));f.burst([{x:9,y:9}],99);assert.equal(f.left,0);
  const until=cut?760:1e9;for(;;){const next=[...timers].sort((a,b)=>a[1][0]-b[1][0])[0];if(!next||next[1][0]>until)break;timers.delete(next[0]);time=next[1][0];next[1][1]();all.push(+n.textContent)}assert.ok(all.every((x,i)=>x<=pay&&(!i||x>=all[i-1])));if(!cut)assert.equal(all.at(-1),pay);f.end();assert.equal(n.textContent,String(pay));assert.equal(timers.size,0);assert.equal(live(),0);f.burst([{x:1,y:1}],3);assert.equal(live(),0)}
}finally{for(const k in keep)keep[k]?Object.defineProperty(globalThis,k,keep[k]):delete globalThis[k]}
/* ---- Sound and looks ---- */
assert.equal(new Set(Array.from({length:VIEWS},(_,k)=>viewOf(k))).size,VIEWS);assert.ok(!/NaN|undefined/.test(stripArt()));
for(const pack of ['paper','arcade','soft'])for(const key of ['open','bright'])for(let k=1;k<=10;k++)assert.ok(notesOf('clink',pack,key,k/10)[0][2]>notesOf('clink',pack,key,(k-1)/10)[0][2]);
const src=readFileSync(new URL('./dist/coin-show.mjs',import.meta.url),'utf8');assert.ok(!/requestAnimationFrame|setInterval|\.coins\b/.test(src),'no frames of its own, and no money');assert.ok(!/(left|top|width|height|filter|box-shadow):[^;'"]*\}/.test(src.match(/animate\(\[[^\]]*\]/g).join()),'only movement, turning and fading');
// One module for all of them.
for(const f of readdirSync(new URL('./dist/',import.meta.url)))if(/\.mjs$/.test(f)&&f!=='coin-show.mjs'&&f!=='download.mjs')assert.ok(!/className='cs'/.test(readFileSync(new URL('./dist/'+f,import.meta.url),'utf8')),f);
// The glint asks for the purse each time, because the page is drawn anew. tools/rest-check.cjs watches it in the browser.
assert.ok(/keepGlint\(purseButton,/.test(readFileSync(new URL('./dist/app.mjs',import.meta.url),'utf8')));
console.log('Coins passed: 1 to '+MOST+' of them, '+LONGEST+' ms at most, and the number is right after any tap.');

// Beside the board the card is narrow. There it has two rows, see docs/coins-in-flight.md.
{const {readFileSync}=await import('node:fs');assert.match(readFileSync('dist/app.mjs','utf8'),/at\.width<210\?' slim':''/);assert.match(readFileSync('dist/pay.css','utf8'),/\.cs-reward\.slim\{flex-wrap:wrap/)}
