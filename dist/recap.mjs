// What happened since the player last saw Home. Nothing here is saved.
import {coinArt,superArt} from './cashart.mjs';
import {BOSSES} from './engine.mjs';
import {isOpen} from './schedule.mjs';
const stars=(s,from,to)=>{let n=0;for(let l=from;l<to;l++)n+=s.stars[l]||0;return n};
export const standing=s=>({highest:s.highest,coins:s.coins,streak:s.streak||0});
export function recap(s,before){
 const won=s.highest-before.highest;
 if(won<=0)return null;
 const end=s.highest-1,chapter=Math.floor(end/10),boss=chapter>Math.floor((before.highest-1)/10)?BOSSES[(chapter-1)%BOSSES.length]:null;
 return {won,from:before.highest,stars:stars(s,before.highest,s.highest),coins:Math.max(0,s.coins-before.coins),
  streak:isOpen(s,'streak')?s.streak||0:0,was:Math.min(before.streak,s.streak||0),chapter:boss?chapter:0,boss:boss?.name};
}
export function recapSlip(r){
 const hot=r.streak>=10,title=r.chapter?'Chapter '+r.chapter+' closed!':r.won===1?'Level '+r.from+' cleared!':r.won+' levels cleared!';
 return '<div class="hm-recap" role="status"><button class="hm-recap-close" data-action="recap-close" aria-label="Close">×</button><h2>'+title+'</h2>'+
  '<p>'+(r.stars?'<span><i aria-hidden="true">★</i><b>+'+r.stars+'</b><span class="sr-only"> stars</span></span>':'')+(r.coins?'<span>'+coinArt()+'<b>+'+r.coins+'</b><span class="sr-only"> coins</span></span>':'')+'</p>'+
  (r.streak?'<button class="hm-ball'+(hot?' hot':'')+'" data-action="streak">'+superArt()+'<span><b>'+(hot?'Super Confetti is on!':'Super Confetti')+'</b><span class="hm-pips" aria-hidden="true">'+
   Array.from({length:10},(_,k)=>'<i class="'+(k<r.streak?'lit':'')+(k>=r.was&&k<r.streak?' fresh':'')+'" style="--k:'+Math.max(0,k-r.was)+'"></i>').join('')+'</span><small>'+(hot?'Keep winning to keep it':r.streak+' of 10 wins in a row')+'</small></span></button>':'')+'</div>';
}
export function showRecap(root,r,{moving=true}={}){
 const tags=[...root.querySelectorAll('.hm-tag')].filter(t=>+t.dataset.level>=r.from&&+t.dataset.level<r.from+r.won);
 tags.forEach((t,k)=>{t.classList.add('won');t.style.setProperty('--w',k)});
 root.querySelector('.hm-desk')?.insertAdjacentHTML('beforeend',recapSlip(r));
 root.querySelector('.hm')?.classList.add('recapping');
 return moving?tags.length:0;
}
export function closeRecap(root=document){
 root.querySelector('.hm')?.classList.remove('recapping');
 root.querySelector('.hm-recap')?.remove();
}
