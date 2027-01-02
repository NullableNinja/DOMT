// Small paper tags on the level screen: the callout for a new mark, the press-and-hold tag
// and the label where a mark lands. They sit above the board and never take a tap or a swipe.
import {notice} from './notice.mjs';
import {covers,onSign,saying,sign} from './quiet.mjs';
const shell=()=>document.querySelector('#main .dk');
let open=null,onTag=false;
const rowHTML=x=>'<span class="mk-row">'+(x.art?'<i class="mk-art" aria-hidden="true">'+x.art+'</i>':'')+'<span><b>'+x.name+'.</b> '+x.text+'</span></span>';

export function closeTag(){
 if(!open)return;
 const {el,ring,at,gone}=open;open=null;
 notice(el,'callout',false);el.remove();ring?.remove();gone?.(onTag?Infinity:performance.now()-at);
}
// `target` is the real thing on screen. `callout` adds a ring around it and stays until the
// player taps or plays. `gone` hears how long the tag was up. A tap on it counts as read.
export function showTag(target,rows,{callout=false,gone=null}={}){
 closeTag();
 const dk=shell();if(!dk||!target||!rows.length)return false;
 const el=document.createElement('div');el.className='mk-tag'+(callout?' callout':'');el.innerHTML=rows.map(rowHTML).join('');
 dk.append(el);notice(dk,'callout',callout);
 // Offsets ignore any recoil the screen is playing.
 // What belongs to a space stays off the goals: below them, or beside them when the phone is held sideways.
 const box=dk.getBoundingClientRect(),at=target.getBoundingClientRect(),field=target.closest('#board')?.getBoundingClientRect(),hud=field&&dk.querySelector('.dk-hud')?.getBoundingClientRect(),beside=hud&&hud.right<=field.left+8;
 if(beside)el.style.maxWidth=Math.min(300,field.width)+'px';
 const w=el.offsetWidth,h=el.offsetHeight,from=beside?field.left-box.left:8,to=beside?Math.min(field.right-box.left,box.width-8):box.width-8;
 const top=at.top-box.top,mid=at.left+at.width/2-box.left,seen=Math.max(0,-box.top,hud&&!beside?hud.bottom-box.top:0),gap=callout?12:10;
 const left=Math.max(from,Math.min(to-w,mid-w/2)),under=top-h-gap<seen+4;
 el.classList.toggle('under',under);
 el.style.left=left+'px';el.style.top=(under?top+at.height+gap:top-h-gap)+'px';
 el.style.setProperty('--tip',Math.max(18,Math.min(w-18,mid-left))+'px');
 let ring=null;
 if(callout){
  ring=document.createElement('span');ring.className='mk-ring';
  ring.style.cssText='left:'+(at.left-box.left)+'px;top:'+top+'px;width:'+at.width+'px;height:'+at.height+'px';dk.append(ring);
 }
 open={el,ring,at:performance.now(),gone};
 return true;
}
export const tagOpen=()=>!!open?.el.isConnected;
// True while the tap that closed a tag is still going on. That tap should do nothing else.
export const tappedTag=()=>onTag;

const inside=(r,e)=>e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom;
// A press anywhere puts the tag away. `info(el)` gives the row for a control, or null.
export function bindTags({selector,info,ready,buzz}){
 let press=null,held=false;
 const drop=()=>{clearTimeout(press?.clock);press=null};
 document.addEventListener('pointerdown',e=>{
  held=false;onTag=!!open&&inside(open.el.getBoundingClientRect(),e);closeTag();drop();
  const el=e.isPrimary!==false&&e.button===0&&!onTag&&e.target.closest?.('#main .dk')&&e.target.closest(selector);
  if(!el||!ready())return;
  press={x:e.clientX,y:e.clientY};
  press.clock=setTimeout(()=>{press=null;const row=el.isConnected&&ready()&&info(el);if(row&&showTag(el,[row])){held=true;buzz(25)}},450);
 },true);
 document.addEventListener('pointermove',e=>{if(press&&Math.hypot(press.x-e.clientX,press.y-e.clientY)>9)drop()},true);
 for(const end of ['pointerup','pointercancel'])document.addEventListener(end,drop,true);
 // The click that ends a hold, or that only meant to close a tag, goes no further.
 document.addEventListener('click',e=>{if(e.detail&&(held||onTag)){e.preventDefault();e.stopPropagation()}held=onTag=false},true);
 document.addEventListener('contextmenu',e=>{if(e.target.closest?.('#main .dk')?.contains(e.target.closest(selector)))e.preventDefault()});
 document.addEventListener('keydown',()=>closeTag(),true);
 globalThis.addEventListener?.('resize',()=>closeTag());
}

/* ---- Where it went ---- */
// Beside its counter. The first one of each kind on a board stays a little longer.
const met=new WeakMap();
export function firstTime(board,kind){
 const had=met.get(board)||new Set(),fresh=!had.has(kind);had.add(kind);met.set(board,had);return fresh;
}
export function landNote(target,text,{slow=false,kind='',waited=0}={}){
 const dk=shell();if(!dk||!target?.isConnected)return null;
 // One at a time. The counter says the same, so a label with no room to speak is left out.
 if(saying('.mk-note'))return null;
 // Only Golden Paper cannot wait: a piece is flying to it already.
 if(kind!=='gold'&&dk.querySelector('.mk-note:not([data-kind="'+kind+'"])')){if(waited<8)setTimeout(()=>landNote(target,text,{slow,kind,waited:waited+1}),150);return null}
 dk.querySelector('.mk-note[data-kind="'+kind+'"]')?.remove();
 const el=document.createElement('span');el.className='mk-note';el.dataset.kind=kind;el.textContent=text;el.setAttribute('aria-hidden','true');
 dk.append(el);
 const box=dk.getBoundingClientRect(),at=target.getBoundingClientRect(),w=el.offsetWidth,h=el.offsetHeight;
 el.style.left=Math.max(6,Math.min(box.width-w-6,at.left+at.width/2-box.left-w/2))+'px';
 const floor=at.top;
 // Never over a space of the board. On a short phone it stands beside its counter instead.
 const board=dk.querySelector('#board')?.getBoundingClientRect(),tight=board&&at.top>=board.bottom-1&&floor-h-4<board.bottom;
 el.style.top=(tight?at.top+at.height/2-h/2:floor-h-4)-box.top+'px';
 if(tight)el.style.left=Math.max(6,at.left-box.left-w-8)+'px';
 // No room beside the counter: the sign with the level takes it.
 const r=el.getBoundingClientRect(),spot=(covers(el,dk)||r.top<0||r.left<0)&&sign(dk);
 if(spot){onSign(el,spot);el.style.left=(spot.left+spot.right-el.offsetWidth)/2-box.left+'px';el.style.top=parseFloat(el.style.top)-box.top+'px'}
 // A fade for everyone, with a small lift where motion is welcome.
 const still=document.documentElement.classList.contains('still')||matchMedia('(prefers-reduced-motion:reduce)').matches,stay=slow?1900:1100,low=still?'none':'translateY(8px)';
 el.animate?.([{opacity:0,transform:low},{opacity:1,transform:'none',offset:.14},{opacity:1,transform:'none',offset:.82},{opacity:0,transform:'none'}],{duration:stay,easing:'ease-out',fill:'both'});
 setTimeout(()=>el.remove(),stay);
 return el;
}
