// What happened since the player last saw Home. Nothing here is saved.
import {coinArt} from './cashart.mjs';
import {ballArt,nextText} from './ball.mjs';
import {BOSSES} from './engine.mjs';
import {bossAt} from './boss-order.mjs';
import {isOpen} from './schedule.mjs';
const stars=(s,from,to)=>{let n=0;for(let l=from;l<to;l++)n+=s.stars[l]||0;return n};
export const standing=s=>({highest:s.highest,coins:s.coins,streak:s.streak||0});
export function recap(s,before){
 const won=s.highest-before.highest;
 if(won<=0)return null;
 const end=s.highest-1,chapter=Math.floor(end/10),boss=chapter>Math.floor((before.highest-1)/10)?BOSSES[bossAt(chapter*10)]:null;
 return {won,from:before.highest,stars:stars(s,before.highest,s.highest),coins:Math.max(0,s.coins-before.coins),
  streak:isOpen(s,'streak')?s.streak||0:0,was:Math.min(before.streak,s.streak||0),chapter:boss?chapter:0,boss:boss?.name};
}
// next: the line to leave on, once a day. See bookmark.mjs.
export function recapSlip(r,next=''){
 const hot=r.streak>=10,title=r.chapter?'World '+r.chapter+' complete!':r.won===1?'Level '+r.from+' cleared!':r.won+' levels cleared!';
 return '<div class="hm-recap" role="status"><button class="hm-recap-close" data-action="recap-close" aria-label="Close">×</button><h2>'+title+'</h2>'+
  '<p>'+(r.stars?'<span><i aria-hidden="true">★</i><b>+'+r.stars+'</b><span class="sr-only"> stars</span></span>':'')+(r.coins?'<span>'+coinArt()+'<b data-count="'+r.coins+'">+'+r.coins+'</b><span class="sr-only"> coins</span></span>':'')+'</p>'+
  (r.streak?'<button class="hm-ball'+(hot?' hot':'')+'" data-action="streak">'+ballArt(r.streak,r.was)+'<span><b>'+(hot?'Super Confetti is on!':r.streak+' of 10')+'</b><small>'+(hot?'Keep winning to keep it':nextText(r.streak))+'</small></span></button>':'')+(next?'<p class="hm-next">'+next+'</p>':'')+'</div>';
}
// soon: it takes its place at once and is seen when openRecap says so, so nothing on the map shifts.
export function showRecap(root,r,{moving=true,next='',soon=false}={}){
 const tags=[...root.querySelectorAll('.mp-stop[data-level]')].filter(t=>+t.dataset.level>=r.from&&+t.dataset.level<r.from+r.won);
 tags.forEach((t,k)=>{t.classList.add('won');t.style.setProperty('--n',k)});
 (root.querySelector('.hm-go')||root.querySelector('.hm-play'))?.insertAdjacentHTML('beforebegin',recapSlip(r,next));
 if(soon)root.querySelector('.hm-recap')?.classList.add('soon');
 root.querySelector('.hm')?.classList.add('recapping');
 return moving?tags.length:0;
}
export function openRecap(root=document){const el=root.querySelector('.hm-recap');el?.classList.remove('soon');return el}
export function closeRecap(root=document){
 root.querySelector('.hm')?.classList.remove('recapping');
 root.querySelector('.hm-recap')?.remove();
}
