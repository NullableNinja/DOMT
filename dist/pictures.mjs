// Which picture each world restores, and how it is lit. Levels 1 to 300 keep the twelve storybook pages
// and offices they always had. From world 31 on, the picture is a piece of the floor Pip has just
// climbed, cut from the map painting beside the road. When a floor has shown all its pieces
// lately, the picture that has waited longest comes back instead, turned around and in another light.
import {PAGES} from './map-art.mjs';
import {pageFor} from './map-pages.mjs';
import {lookOf} from './lights.mjs';

export const SETTLED=30;
// Three places on every painting are free of the road: [left, top, width] on a page of 960 by 1440.
export const SPOTS={a:[433,614,469],b:[62,1017,427],c:[577,107,326]};
// Cut out one by one. These show a bare corner, a cut-off shape or the same thing as their neighbor.
const LEFT_OUT=new Set(['1c','6c','7c','401b','401c','403a','403b','403c','404c','405b','501c','502c','503b','503c']);
const spotsOn=page=>['a','b','c'].map(k=>page+k).filter(k=>PAGES[page]&&!LEFT_OUT.has(k));
const classic=i=>{const floor=Math.floor(i/5),k=i%5,office=k===4;return (office?'office':'story')+(office?floor%6:(floor*4+k)%6)};
const numberOf=new Map(Object.entries(PAGES).map(([n,p])=>[p.file,+n]));
// Each later volume opens its own building, so its pages stay a surprise until then.
const opens=page=>page<=SETTLED?SETTLED:page-page%100;
const pool=[...Array.from({length:12},(_,k)=>(k<6?'story':'office')+k%6),...Object.keys(PAGES).flatMap(spotsOn)];
// A floor shows its own piece if that piece was away for this many worlds.
const REST=80;

const dealt=[],last=new Map(),shown=new Map();
function deal(upTo){
 for(let i=dealt.length;i<=upTo;i++){
  let key;
  if(i<SETTLED)key=classic(i);
  else{
   const away=k=>last.has(k)?i-last.get(k):Infinity,own=spotsOn(numberOf.get(pageFor(i)?.file)).sort((a,b)=>away(b)-away(a)||0)[0];
   key=own&&away(own)>=REST?own:pool.filter(k=>opens(parseInt(k)||1)<=i).reduce((best,k)=>away(k)>away(best)?k:best);
  }
  const times=shown.get(key)||0;
  shown.set(key,times+1);last.set(key,i);dealt.push({key,times});
 }
}
export function pictureOf(i){
 deal(i);
 const {key,times}=dealt[i],page=parseInt(key),base=page?{page,spot:key.at(-1)}:{office:key[0]==='o',cell:+key.at(-1)};
 return {...base,key,times,flip:i>=SETTLED&&times%2===1,look:i>=SETTLED&&times?lookOf(i,times):null};
}
// How lights.css finds the piece on the painting: how much bigger the page is than the frame, and the
// place as a share of what is left over. The height follows the frame, so the middle is given.
export function cutOut({page,spot}){
 const [x,y,w]=SPOTS[spot],{file,v}=PAGES[page],own=globalThis.DOMTFiles,src=own?own(file):file+(v?'?v='+v:'');
 return "--pic:url('"+src+"');--size:"+(96000/w).toFixed(1)+'%;--left:'+(100*x/(960-w)).toFixed(2)+'%;--mid:'+(y+w*.3)+';--wide:'+w;
}
