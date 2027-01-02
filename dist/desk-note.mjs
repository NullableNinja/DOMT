// Where a message from the game sits while a board is open: in the empty strip between the board and the score,
// beside the board under the goals, or on the sign with the level. See quiet.mjs.
import {onSign} from './quiet.mjs';
const GAP=3,FOOT=4;
// Plain numbers in, plain numbers out. All boxes are {left,top,right,bottom} on the screen. `line` is the score
// line, `side` the goals of a wide screen. Null when there is no empty place: then the sign takes it.
export function seat({view,shell,line:line||{top:shell.bottom},side,note}){
 if(side)return view.height-side.bottom>=note.height+FOOT+GAP*3?{left:(side.left+side.right)/2,top:side.bottom+GAP*3}:null;
 const h=note.height+FOOT,room=line.top-shell.bottom;
 return room>=h+GAP?{left:(shell.left+shell.right)/2,top:shell.bottom+(room-h)/2+1}:null;
}
const box=x=>{const r=x?.getBoundingClientRect();return r?.width?r:null};
export function seatNote(el){
 const clear=()=>{el.classList.remove('on-desk','small');el.style.cssText=''};
 clear();
 const dk=document.querySelector('#main>.dk'),modal=document.getElementById('modal');
 if(!dk||modal&&!modal.hidden)return;
 const shell=box(dk.querySelector('.board-shell')),row=dk.querySelector('.dk-line'),line=box(row)||box(dk.querySelector('.dk-tray')),wide=innerWidth>=innerHeight;
 const hud=box(dk.querySelector('.dk-hud')),meta=box(dk.querySelector('.dk-meta'));
 if(!shell||!hud)return;
 // Sideways the score may stand under the goals. Then the free place ends there. Some screens show no score at all.
 const foot=wide&&line&&line.left<hud.right&&line.top>=hud.bottom?line.top:innerHeight;
 const side=wide?{left:hud.left,right:hud.right,bottom:Math.max(hud.bottom,meta?.bottom||0)}:null;
 el.classList.add('on-desk');
 el.style.maxWidth=(side?side.right-side.left-4:Math.min(innerWidth-20,440))+'px';
 const at=seat({view:{height:foot},shell,line:line||{top:shell.bottom},side,note:{height:el.offsetHeight}});
 if(!at){
  // The longest news with large text has no free place at all. It lies on the lower edge of the board for a moment,
  // where taps go through it.
  if(!onSign(el)){el.style.maxWidth=Math.min(innerWidth-12,shell.right-shell.left)+'px';el.style.left=(shell.left+shell.right)/2+'px';el.style.top=shell.bottom-el.offsetHeight-FOOT+'px'}
  return
 }
 el.style.left=at.left+'px';el.style.top=at.top+'px';
}
// Turning the phone moves the strip.
export function keepSeated(el){addEventListener('resize',()=>{if(el.classList.contains('show'))seatNote(el)})}
