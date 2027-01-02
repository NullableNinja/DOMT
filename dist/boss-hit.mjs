// A hit on a boss is felt when the pieces reach him, not before: his health, his flinch and the number
// wait for the first one. Only what is shown waits. The fight itself has long been decided.
import {knockOff,hush,HARD} from './boss-show.mjs';
// When the pieces leave after the burst and how long they fly, in milliseconds. effects.mjs flies them.
export const LATE=17,LEAVE=26,FLY=240;
export const arrival=(wait=0)=>LATE+LEAVE+FLY+wait;
// 0 to 1. A plain three is a tap, a tenth of his health in one wave is as hard as it gets.
export const force=(damage,max)=>Math.min(1,Math.sqrt(Math.max(0,damage)/Math.max(1,max)*10));
export const sizeOfHit=f=>Math.round(24+30*f);
let held=null;const timers=new Map();
// What the bar says while pieces are still in the air.
export function shownHP(s){
 if(held&&!timers.size&&s.bossHP<=held.hp)held=null;
 return held&&held.boss===s.boss?held.hp:s.bossHP;
}
export function expectHit(before,after,ms,land){
 held??={boss:before.boss,hp:before.bossHP,max:before.maxHP||1};
 const from=before.bossHP,t=setTimeout(()=>{
  timers.delete(t);if(!held)return;held.hp=Math.min(held.hp,after.bossHP);
  land({damage:from-after.bossHP,from,to:after.bossHP,max:held.max,force:force(from-after.bossHP,held.max)});
 },ms);
 timers.set(t,{from,after,land});
}
// The move is over. What is still in the air lands now, in one hit, so the numbers add up to what he lost.
export function landHits(){
 if(!held||!timers.size){clearHits();return}
 const rest=[...timers.values()],{max}=held,from=rest[0].from,{after,land}=rest.at(-1),damage=from-after.bossHP;
 clearHits();if(damage>0)land({damage,from,to:after.bossHP,max,force:force(damage,max)});
}
// Whatever is still on its way no longer counts: the board shows the truth.
export function clearHits(){for(const t of timers)clearTimeout(t);timers.clear();held=null}

// Which way a wave from these spaces pushes him: a direction, mostly sideways enough to be seen.
export function wayOf(face,board,indices,n){
 if(!indices?.length||!n)return {x:-1,y:0};
 const mean=f=>indices.reduce((a,i)=>a+f(i),0)/indices.length,x=board.left+(mean(i=>i%n)+.5)/n*board.width,y=board.top+(mean(i=>Math.floor(i/n))+.5)/n*board.height;
 const dx=(face.left+face.width/2-x)*1.6,dy=face.top+face.height/2-y,long=Math.hypot(dx,dy)||1;
 return {x:dx/long,y:dy/long};
}
// The one blow that takes him below half his health.
export const halves=hit=>hit.from>hit.max/2&&hit.to<=hit.max/2&&hit.to>0;
const FACE='.boss-hud .boss-art,.boss-hud .creature';
// While he reels the picture of him stays the same element, so nothing that moves starts again.
export function fillHud(hud,html){
 const old=hud.querySelector(FACE);if(!old){hud.innerHTML=html;return}
 const box=document.createElement('template');box.innerHTML=html;const now=box.content.querySelector(FACE);
 if(!now||now.outerHTML!==old.outerHTML){hud.innerHTML=html;return}
 const pair=q=>[hud.querySelector(q),box.content.querySelector(q)];
 for(const q of ['.moves','.boss-title','.boss-caption']){const [a,b]=pair(q);if(a&&b)a.replaceWith(b)}
 const [a,b]=pair('.targets');a.setAttribute('aria-label',b.getAttribute('aria-label'));
 fillBar(hud,...['aria-valuenow','aria-valuemax'].map(k=>+pair('.hpbar')[1].getAttribute(k)));
}
function fillBar(hud,hp,max){
 const bar=hud.querySelector('.hpbar');if(!bar)return;
 bar.setAttribute('aria-valuenow',hp);bar.querySelector('div').style.width=100*hp/max+'%';bar.querySelector('span').textContent=hp+' / '+max+' HP';
}
let number=null;
// The bar drops, he is knocked back and the number stands over him in red.
export function showHit(hud,hit,motion=true){
 const box=hud?.querySelector('.boss-hud'),face=hud?.querySelector(FACE),root=hud?.closest('.dk');if(!box||!root)return;
 fillBar(hud,hit.to,hit.max);
 hush();
 const at=(face||box).getBoundingClientRect(),desk=root.getBoundingClientRect(),f=hit.force;
 number?.remove();
 const el=number=document.createElement('b');el.className='bh-num';el.setAttribute('aria-hidden','true');el.textContent='−'+hit.damage;
 el.style.cssText='left:'+(at.left+at.width/2-desk.left)+'px;top:'+(at.top+at.height*.64-desk.top)+'px;font-size:'+sizeOfHit(f)+'px';
 root.append(el);setTimeout(()=>el.remove(),motion?760:1100);
 if(!motion||!el.animate)return;
 const top=1.15+.45*f;
 el.animate([{transform:'translate(-50%,-50%) scale(.5)',opacity:0},{transform:'translate(-50%,-56%) scale('+top+') rotate(-5deg)',opacity:1,offset:.14},{transform:'translate(-50%,-56%) scale(1) rotate(-3deg)',opacity:1,offset:.3},{transform:'translate(-50%,-62%) scale(1) rotate(-3deg)',opacity:1,offset:.78},{transform:'translate(-50%,-110%) scale(.9) rotate(-3deg)',opacity:0}],{duration:740,easing:'ease-out',fill:'both'});
 const k=.45+.55*f,board=root.querySelector('#board')?.getBoundingClientRect(),w=board?wayOf(at,board,hit.spaces,hit.n):{x:-1,y:0},t=(x,y,r,s='')=>({transform:'translate('+(x*w.x*k)+'px,'+(y*w.y*k)+'px) rotate('+(r*w.x*k)+'deg)'+s});
 if(hit.to>0&&(f>=HARD||halves(hit)))knockOff(face,root,w,halves(hit));
 face?.animate([{transform:'none'},{...t(11,8,18,' scale('+(1+.12*k)+','+(1-.16*k)+')'),offset:.2},{...t(-6,-3,-8),offset:.5},{...t(3,1,3),offset:.75},{transform:'none'}],{duration:300+120*f,easing:'ease-out'});
 const bar=box.querySelector('.hpbar'),fill=bar?.querySelector('div');if(!fill)return;
 const pct=hp=>100*hp/hit.max;
 // What was lost stays pale for a moment, then it is gone.
 const lost=document.createElement('i');lost.className='bh-lost';lost.style.left=pct(hit.to)+'%';lost.style.width=Math.max(1.5,pct(hit.from-hit.to))+'%';bar.insertBefore(lost,fill.nextSibling);
 lost.animate([{opacity:1},{opacity:1,offset:.35},{opacity:0}],{duration:420,fill:'both'}).finished.then(()=>lost.remove(),()=>lost.remove());
 bar.animate([{transform:'none'},{transform:'translateX('+(-4*k)+'px) scaleY('+(1+.25*k)+')',offset:.25},{transform:'translateX('+(3*k)+'px)',offset:.55},{transform:'none'}],{duration:240,easing:'ease-out'});
}
