// The scrapbook in HQ, My things: one card for every favorite level.
import {pageHead} from './sheets.mjs';
import {pageImage} from './book.mjs';
import {chaptersDone} from './progress.mjs';
import {REGIONS} from './engine.mjs';
import {worldOf} from './stops.mjs';
import {favorites,heart,levelHeart} from './favorites.mjs';
// Not from map.mjs: HQ leads here, and the map waits for HQ.
const count=n=>n.toLocaleString('en-US'),worldName=w=>REGIONS[w]?.name||'World '+count(w+1);
const stars=n=>'<span class="sk-stars" role="img" aria-label="'+n+' of 3 stars">'+[1,2,3].map(i=>'<i'+(i<=n?' class="on"':'')+'>★</i>').join('')+'</span>';
// One card, for any kind of level. art: markup of the picture. small: a line under the title. stars and best: left
// out when null. go: what a tap anywhere on it does, {action, attrs, label}. heart: markup, usually from favorites.mjs.
const PLAY='<svg class="sk-play" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="18"/><path d="M15.5 11.5v17L29 20z"/></svg>';
export const scrapCard=({title,small='',art='',stars:n=null,best=null,go,heart:like=''})=>'<article class="sk-card"><div class="sk-photo">'+art+PLAY+'</div><div class="sk-head"><h2><button class="sk-go" data-action="'+go.action+'" '+(go.attrs||'')+'>'+title+'<span class="sr-only">. '+(go.label||'Play again')+'</span></button></h2>'+like+'</div>'+(small?'<p class="sk-small">'+small+'</p>':'')+
 '<div class="sk-facts">'+(n==null?'':stars(n))+(best?'<span class="sk-best">Best <b>'+count(best)+'</b></span>':'')+'</div></article>';
export {heart};
const levelCard=(s,level)=>{
 const w=worldOf(level);
 return scrapCard({title:'Level '+count(level),small:worldName(w),art:pageImage(w,chaptersDone(s,w)),stars:s.stars[level],best:s.bests?.[level],go:{action:'map-level',attrs:'data-level="'+level+'"'},heart:levelHeart(s,level)});
};
export const scrapNote=s=>{const n=favorites(s).length;return n?count(n)+(n===1?' favorite':' favorites'):'Tap a heart to start it'};
export function scrapbook(s){
 const list=favorites(s);
 return '<section class="sh-page sk">'+pageHead('Scrapbook',{back:'things',label:'Back to My things',aside:list.length?'<span class="sh-count">'+list.length+'</span>':''})+
  (list.length?'<div class="sk-grid">'+list.map(l=>levelCard(s,l)).join('')+'</div>':'<div class="sh-card sk-empty">'+heart(true,{action:'map',name:'levels on the map'})+'<p>Tap the heart after a win to keep that level here.</p><button class="tb-go" data-action="map">To the map</button></div>')+'</section>';
}
