// Levels somebody likes. A heart on the sheet of a won or finished level keeps it, the scrapbook shows them.
// Kept in save.seen as fav-<level>, in the order they were picked. That is the one list every older version lets
// pass: a new name of its own would make them refuse the whole backup. See docs/star-gems.md.
import {isOpen} from './schedule.mjs';
export const MOST=200;
const PRE='fav-';
export const isFavorite=(s,level)=>!!s.seen?.[PRE+level];
const keysOf=s=>Object.keys(s.seen||{}).filter(k=>k.startsWith(PRE));
// Only levels that were won, each a plain number, and never more than the book holds.
export const okFavorite=(s,k)=>/^fav-[1-9]\d{0,8}$/.test(k)&&!!s.stars?.[k.slice(PRE.length)];
export function tidyFavorites(s){
 let n=0;
 for(const k of keysOf(s))if(!okFavorite(s,k)||++n>MOST)delete s.seen[k];
}
// The newest first.
export const favorites=s=>keysOf(s).filter(k=>okFavorite(s,k)).map(k=>+k.slice(PRE.length)).reverse();
// What a tap did: 'on', 'off', 'full', or null for a level that was never won.
export function toggleFavorite(s,level){
 const k=PRE+level;if(!okFavorite(s,k))return null;
 if(s.seen?.[k]){delete s.seen[k];return 'off'}
 if(favorites(s).length>=MOST)return 'full';
 (s.seen??={})[k]=true;return 'on';
}
// A sync may take single hearts away, because somebody may have. It may not lose the whole book without asking.
export const keepsFavorites=(a,b)=>!favorites(a).length||favorites(b).length>0;
// The heart arrives with the page it fills.
export const mayLike=(s,level)=>isOpen(s,'scrapbook')&&!!s.stars?.[level];

export const HEART='<svg viewBox="0 0 48 48" aria-hidden="true"><path class="fv-back" d="M24 43C10 33 4 25 4 16.500A10.500 10.500 0 0 1 24 12a10.500 10.500 0 0 1 20 4.500C44 25 38 33 24 43z"/><path class="fv-fold" d="M24 12v31C38 33 44 25 44 16.500A10.500 10.500 0 0 0 24 12z"/></svg>'.replaceAll('.500','.5');
export const heart=(on,{action='favorite',attrs='',name='this level'}={})=>'<button class="fv-heart" data-action="'+action+'" '+attrs+' aria-pressed="'+!!on+'" aria-label="Favorite '+name+'">'+HEART+'</button>';
export const levelHeart=(s,level)=>mayLike(s,level)?heart(isFavorite(s,level),{attrs:'data-level="'+level+'"',name:'level '+level.toLocaleString('en-US')}):'';
// On a win sheet it sits in the corner of the picture, and without a picture there is none. It goes in last, so that it never takes the focus from the button that leads on.
export function heartOnWin(root,s,level){
 const html=levelHeart(s,level);if(!html)return;
 root.querySelector('.dk-end.win .restoration')?.insertAdjacentHTML('beforeend',html);
}
// Every heart of that level on the screen, without drawing anything again.
export const paintHearts=(root,level,on)=>{for(const b of root.querySelectorAll('.fv-heart[data-level="'+level+'"]')){b.setAttribute('aria-pressed',String(on));b.classList.toggle('pop',on)}};
