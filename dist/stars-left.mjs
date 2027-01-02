// Stars still to be had. The sheet of a finished level says what is left there, and the list of every such
// level opens from the world list on the map, nearest first. What ten stars are worth is in gems.mjs.
import {gemArt,starsOf,starSteps,toStep,STEP,STEP_GEMS} from './gems.mjs';
import {isOpen} from './schedule.mjs';
const n3=n=>n.toLocaleString('en-US'),some=(n,one)=>n3(n)+' '+one+(n===1?'':'s');
// Once in the save, so a second phone does not tell it again. Lives in save.seen, where older versions let it be.
export const TOLD='star-gems';
const PAGE=60;
// Finished levels with a star or two missing. `near` is the level they are measured from.
export const missingStars=(s,near=s.highest)=>Object.entries(s.stars||{}).filter(([,n])=>n>0&&n<3).map(([l,n])=>({level:+l,stars:n})).sort((a,b)=>Math.abs(a.level-near)-Math.abs(b.level-near)||b.level-a.level);
// Gems are not spoken of before the pets are there to spend them on.
const gemsToo=s=>isOpen(s,'pets');
const toGo=s=>n3(toStep(s))+' to go for <span class="ms-gems">'+gemArt()+STEP_GEMS+' gems</span>';
export function starHint(s,level){
 const n=s.stars?.[level]||0;
 return n>0&&n<3?'<p class="ms-hint"><b>'+(3-n)+' more star'+(n===2?'':'s')+' here.</b>'+(gemsToo(s)?' <span>'+toGo(s)+'</span>':'')+'</p>':'';
}
// In the world list. Nothing is said to somebody who has them all.
export function missingDoor(s){
 const n=missingStars(s).length;
 return n?'<button class="ms-door" data-action="stars-left"><i aria-hidden="true">★</i><span><b>Missing stars</b><small>On '+some(n,'level')+(gemsToo(s)?'. '+toGo(s):'')+'</small></span><em aria-hidden="true">›</em></button>':'';
}
const row=x=>'<button data-action="map-stop" data-level="'+x.level+'" aria-label="Level '+n3(x.level)+', '+x.stars+' of 3 stars"><b>'+x.level+'</b><small aria-hidden="true">'+[1,2,3].map(i=>'<i'+(i<=x.stars?' class="on"':'')+'>★</i>').join('')+'</small></button>';
export function missingCard(s,near=s.highest,show=PAGE){
 const list=missingStars(s,near),more=list.length-show;
 return '<div class="ms"><h2>Missing stars</h2><p>'+(list.length?some(list.length,'level')+', nearest first.'+(gemsToo(s)?' '+toGo(s)+'.':''):'None. You have every star so far.')+'</p>'+
  '<div class="ms-list">'+list.slice(0,show).map(row).join('')+'</div>'+(more>0?'<button class="secondary" data-action="stars-left" data-near="'+near+'" data-show="'+(show+PAGE)+'">Show more</button>':'')+'</div>';
}
/* ---- On a win ---- */
export const starGain=(s,before)=>gemsToo(s)?(starSteps(s)-before)*STEP_GEMS:0;
export const starChip=n=>gemArt()+'+'+n+' gems<em class="ms-for"> for '+n3(n/STEP_GEMS*STEP)+' stars</em>';
// On the sheet of a win that left stars behind, one line that leads to the list: always the first time, later
// only where nothing else is new. Not before HQ, and not under a boss, where a whole world is the news.
// Returns true when that was the first time, which the caller saves.
export const LINE='star-line';
const USUAL='.dk-stars,.dk-scraps,.dk-end-head,.dk-said,.pts-slip,.pz-after,.dk-actions,.ms-more';
let firstOn=0;
export function moreOnWin(root,s,level){
 const n=3-(s.stars?.[level]||3),sheet=root.querySelector('.dk-end.win');if(!n||!sheet||!isOpen(s,'hq'))return false;
 const first=!s.seen?.[LINE];
 if(first)firstOn=level;else if(firstOn!==level&&[...sheet.children].some(x=>!x.matches(USUAL)))return false;
 sheet.querySelector('.dk-actions').insertAdjacentHTML('beforebegin','<button class="ms-more" data-action="stars-left" data-near="'+level+'"><i aria-hidden="true">★</i>'+n+' more star'+(n===1?'':'s')+' here<span class="sr-only">. See every level with missing stars</span><em aria-hidden="true">›</em></button>');
 if(first)(s.seen??={})[LINE]=true;
 return first;
}
/* ---- Told once ---- */
export const starNews=s=>gemsToo(s)&&!s.seen?.[TOLD]&&starSteps(s)>0;
export const starNewsSeen=s=>{(s.seen??={})[TOLD]=true};
export function starNewsCard(s,room){
 return '<div class="dk-card in-card" data-intro="stars" style="'+room+'"><span class="dk-tab">Good news</span><div class="dk-sheet"><h2>Stars bring gems</h2>'+
  '<div class="dk-exhibit ms-exhibit" aria-hidden="true"><i>★</i>'+gemArt()+'</div><p class="dk-rule">Every '+STEP+' stars are now worth '+STEP_GEMS+' folded gems. All the stars you already have count.</p>'+
  '<p class="in-kept"><small>For your '+n3(starsOf(s))+' stars</small><b>+'+n3(starSteps(s)*STEP_GEMS)+' gems</b></p></div><button class="dk-go" data-action="intro-done">Got it</button></div>';
}
