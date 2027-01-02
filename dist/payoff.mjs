// What a win gives back, one thing at a time: stars, coins, the week's prize, paper confetti.
// It plans when each part lands, so that the picture and its sound start together and two sounds
// never start on top of each other. Everything is already paid and saved before any of this runs.
import {notesOf,AHEAD} from './payoff-sounds.mjs';
import {shakeOf} from './react.mjs';

/* ---- Plans, in milliseconds after the sheet appears ---- */
// A star is in place this long after its animation starts, and a slammed stamp this long. See desk.css.
const LANDS=190,SLAMS=225;
export const GAP=230,COUNT=600;
export function sheetPlan({stars=0,coins=0,boss=false,rank=false}={}){
 const slam=boss?1025:0,first=boss?1450:540,star=Array.from({length:stars},(_,k)=>first+k*GAP);
 let at=star.at(-1)??first;const burst=at;
 const from=at+190,to=from+COUNT;if(coins)at=to;
 // The week's bar fills, its prize arrives, and only then the confetti.
 const bar=rank?at+160:0,prize=rank?bar+620:0;
 return {slam,star,count:coins?[from,to]:null,bar,prize,burst:rank?prize+380:burst,end:rank?prize:at+(coins?180:120)};
}
// The moments a count makes a sound: few, evenly spread, and never more than there are coins.
export const ticksFor=(coins,ms=COUNT)=>{const n=Math.min(Math.abs(coins),Math.floor(ms/75));return Array.from({length:Math.max(0,n-1)},(_,k)=>Math.round(ms*(k+1)/n))};
// When each spare move leaves the counter and when it lands. It lands exactly when the gift used
// to appear, so the show is no longer than it was.
export const FLY=270;
export function dartPlan(n,intro,gap){
 const fly=Math.min(FLY,Math.max(60,intro-40));
 return Array.from({length:n},(_,k)=>[{at:intro+k*gap-fly,k,leaves:true,fly},{at:intro+k*gap,k,leaves:false,fly}]).flat().sort((a,b)=>a.at-b.at||a.leaves-b.leaves);
}

/* ---- Numbers that count ---- */
const counting=new WeakMap();
const fmt=n=>n.toLocaleString('en-US');
// Only the newest count on an element goes on. `text` writes the number its own way.
export function countUp(el,{from=0,to=+el?.dataset.count,at=700,ms=COUNT,text=n=>'+'+fmt(n),done}={}){
 if(!el)return;
 const mine={},start=performance.now()+at;counting.set(el,mine);el.textContent=text(from);
 const tick=now=>{
  if(!el.isConnected||counting.get(el)!==mine)return;
  const t=Math.max(0,Math.min(1,(now-start)/ms));el.textContent=text(t<1?Math.round(from+(to-from)*(1-(1-t)**2)):to);
  if(t<1)requestAnimationFrame(tick);else{counting.delete(el);done?.()}
 };
 requestAnimationFrame(tick);
}

/* ---- A paper dart ---- */
const DART='<svg viewBox="0 0 44 36" aria-hidden="true"><path d="M-22 18H6M-12 9H2M-12 27H2" stroke="#fff6e2" stroke-width="3" stroke-linecap="round" opacity=".55"/><g stroke="#1d1220" stroke-width="1.8" stroke-linejoin="round"><path d="M3 2 42 18 3 34 11 18z" fill="#fffaf0"/><path d="M11 18 42 18 3 34z" fill="#ffc531"/></g></svg>';
function throwDart(from,to,ms){
 const a=from.getBoundingClientRect(),b=to?.getBoundingClientRect();if(!a.width||!b?.width||!document.body.animate)return null;
 const x0=a.left+a.width/2,y0=a.top+a.height*.55,x1=b.left+b.width/2,y1=b.top+b.height/2;
 // A little sideways on the way out, then straight for the tile.
 const cx=x0+(x1-x0)*.5+(x1<x0?-1:1)*Math.min(60,Math.abs(y1-y0)*.25),cy=y0+(y1-y0)*.2,frames=[];
 for(let i=0;i<=8;i++){
  const t=i/8,u=1-t,x=u*u*x0+2*u*t*cx+t*t*x1,y=u*u*y0+2*u*t*cy+t*t*y1,dx=u*(cx-x0)+t*(x1-cx),dy=u*(cy-y0)+t*(y1-cy);
  frames.push({transform:'translate('+x.toFixed(1)+'px,'+y.toFixed(1)+'px) translate(-50%,-50%) rotate('+(Math.atan2(dy,dx)*180/Math.PI).toFixed(1)+'deg) scale('+(.7+.5*Math.sin(Math.PI*Math.min(1,t*1.15))).toFixed(2)+')',opacity:i?1:.6});
 }
 // The angle never takes the long way round.
 const el=document.createElement('i');el.className='po-dart';el.setAttribute('aria-hidden','true');el.innerHTML=DART;document.body.append(el);
 const end=()=>el.remove();el.animate(frames,{duration:ms,easing:'cubic-bezier(.35,.1,.7,1)',fill:'both'}).finished.then(end,end);
 return el;
}
// The moves that are left fly off one by one. `wait` ends at once when the player skips.
export async function flyGifts({count,intro,gap,wait,stopped,from,to,leave,land}){
 const start=performance.now(),out=new Set();
 try{
  for(const e of dartPlan(count,intro,gap)){
   const left=e.at-(performance.now()-start);if(left>1)await wait(left);
   if(stopped())return;
   if(e.leaves){const a=from(),el=a&&throwDart(a,to(e.k),e.fly);if(el)out.add(el);leave(e.k)}else land(e.k);
  }
  await wait(gap);
 }finally{if(stopped())for(const el of out)el.remove()}
}

/* ---- Playing it ---- */
// play(kind, k, n) sounds one of the notes, `settings` tells how much may shake.
export function createPayoff({play,settings,moving,buzz=()=>{}}){
 let last=-1e9,wallet=null;
 // Two parts that fall together make one sound.
 const sound=(kind,k,n)=>{const now=performance.now();if(now-last<50)return false;last=now;play(kind,k,n);return true};
 const shake=el=>{
  const k={full:1,gentle:.5,off:0}[shakeOf(settings())];if(!k||!moving()||!el?.animate)return;
  el.animate([0,1,-.6,.3,0].map((v,i)=>({translate:(i%2?1:-1)*v*1.5*k+'px '+v*4*k+'px'})),{duration:230,easing:'ease-out'});
 };
 // Runs f at a moment of the sheet, unless the player has moved on.
 const during=(root,mark,ms,f)=>setTimeout(()=>{if(!root.hidden&&mark.isConnected)f()},ms);
 function count(el,root,[from,to],{ring=true,...options}={}){
  const n=+el.dataset.count;countUp(el,{at:from,ms:to-from,...options});
  const ticks=ticksFor(n,to-from);for(const [i,t] of ticks.entries())during(root,el,from+t,()=>sound('tick',i/ticks.length));
  if(ring)during(root,el,to,()=>sound('ring'));
 }
 return {
  sting(kind){return sound(kind)},
  gift(k,n){return sound('gift',k,n)},
  // A new result sheet with stars. Gives back when its show ends and when the confetti flies,
  // or null for a sheet of another kind.
  sheet(root,{rank=false}={}){
   const row=root.querySelector('.dk-stars');if(!row)return null;
   const lit=[...row.querySelectorAll('.dk-lit')],el=root.querySelector('.win [data-count],.dk-closed [data-count]'),boss=root.querySelector('.dk-closed'),up=rank&&root.querySelector('.cw-row.up .cw-rail i');
   if(!moving()){
    // Nothing moves, so the stars are simply there. Their notes still come one by one.
    lit.forEach((x,k)=>during(root,x,120+k*150,()=>sound('star',k)));return {end:0,burst:0};
   }
   const p=sheetPlan({stars:lit.length,coins:el?+el.dataset.count:0,boss:!!boss,rank:!!up});
   lit.forEach((x,k)=>{x.style.animationDelay=p.star[k]-LANDS+'ms';during(root,x,p.star[k],()=>{sound('star',k);if(k===2)buzz(18)})});
   root.querySelector('.dk-scraps')?.style.setProperty('--burst',p.burst+'ms');
   if(boss){
    const stamp=boss.querySelector('.dk-stamp');stamp.style.animationDelay=p.slam-SLAMS+'ms';
    during(root,boss,p.slam-AHEAD,()=>sound('slam'));during(root,boss,p.slam,()=>{shake(boss);buzz(35)});
   }
   if(p.count){
    const box=el.closest('.dk-earned');if(box)box.style.animationDelay=p.count[0]-120+'ms';
    // In a sentence the line comes in with its number, which keeps its place while it counts.
    else{el.closest('p')?.style.setProperty('--come',p.count[0]-140+'ms');el.style.cssText='display:inline-block;text-align:right;min-width:'+Math.ceil(el.getBoundingClientRect().width)+'px'}
    count(el,root,p.count);
   }
   if(up)up.style.animationDelay=p.bar+'ms';
   return p;
  },
  // Wins in a row: the chain gets its new link, the number goes up by one, then the gift or a new best.
  // Gives back how long it takes. Somebody who taps on misses nothing: it is all there already.
  row(root,at=0){
   const el=root.querySelector('.st-row'),num=el?.querySelector('[data-row]');if(!num)return 0;
   const n=+num.dataset.row,gift=el.classList.contains('gift'),best=!!el.querySelector('.st-best'),more=best||gift,note=()=>{sound('link',n);buzz(n>=20?[16,24,30]:n>=10?[14,22,22]:n>=5?[12,20,14]:14)},cheer=()=>{play(best?'best':'present',n);buzz(best?[18,40,18,40,34]:[14,30,24])};
   if(!moving()){during(root,el,420,note);if(more)during(root,el,640,cheer);return 0}
   el.classList.add('wait');num.textContent=n-1;
   during(root,el,at+60,()=>{el.classList.replace('wait','go')});
   during(root,el,at+230,()=>{num.textContent=n;note()});
   if(more)during(root,el,at+560,()=>{el.classList.add('open');cheer()});
   return more?900:480;
  },
  // A receipt: the sum counts up, then `done`.
  receipt(root,done){
   const el=root.querySelector('.ct-paid [data-count]'),sum=root.querySelectorAll('.po-sum');if(!el)return false;
   const n=+el.dataset.count;if(!moving()||!n){done();return true}
   const ms=Math.min(1100,420+n*5),at=380;
   el.style.cssText='display:inline-block;min-width:'+Math.ceil(el.getBoundingClientRect().width)+'px';
   count(el,root,[at,at+ms],{ring:false,text:x=>el.dataset.plus+fmt(x)});
   for(const x of sum)countUp(x,{from:+x.dataset.count-n,at,ms,text:fmt});
   // The fanfare takes the place of the ring.
   during(root,el,at+ms,done);return true;
  },
  // On the map the coins of the last levels are still on their way. `hold` shows the old number,
  // `pour` counts the slip and the purse up together.
  hold(el,from,now){if(!el||from>=now())return;wallet={el,from,now};el.textContent=fmt(from)},
  pour(slip){
   const w=wallet;wallet=null;const n=w?w.now()-w.from:0;
   if(w)countUp(w.el,{from:w.from,to:w.now(),at:420,text:x=>fmt(x>=w.from+n?w.now():x)});
   if(slip)count(slip,document.createElement('i'),[420,420+COUNT]);
  },
  held:()=>wallet?.from,
  // The purse shows the truth again as soon as the map is left.
  settle(){if(wallet){wallet.el.textContent=fmt(wallet.now());wallet=null}}
 };
}
