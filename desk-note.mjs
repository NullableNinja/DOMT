// Where a message from the game sits while a board is open: in the empty strip between the board and
// the score, where it hides no button. Everywhere else the style sheets decide.
const GAP=3,FOOT=4;
// Plain numbers in, plain numbers out. All boxes are {left,top,right,bottom} on the screen.
// `line` is the score line, `next` the first thing with buttons under it, `side` the goals of a wide screen.
export function seat({view,shell,line,next,side,note}){
 // On its side the board fills the height. The free strip is under the goals, left of the board.
 if(side){
  const low=view.height-note.height-FOOT-GAP;
  return {left:(side.left+side.right)/2,top:Math.min(low,side.bottom+GAP*3)};
 }
 const h=note.height+FOOT,left=(shell.left+shell.right)/2,room=line.top-shell.bottom;
 if(room>=h+GAP)return {left,top:shell.bottom+(room-h)/2+1};
 // A short phone has no empty strip. Then the message lies on the score line, clear of the buttons below.
 const low=next.top-h-GAP+1;
 // A long one would hide the bottom row. It stands over the goals instead, never on a space.
 return {left,top:low>=shell.bottom-FOOT?low:Math.max(FOOT,shell.top-h)};
}
const box=x=>{const r=x?.getBoundingClientRect();return r?.width?r:null};
export function seatNote(el){
 const clear=()=>{el.classList.remove('on-desk');el.style.cssText=''};
 clear();
 const dk=document.querySelector('#main>.dk'),modal=document.getElementById('modal');
 if(!dk||modal&&!modal.hidden)return;
 const shell=box(dk.querySelector('.board-shell')),row=dk.querySelector('.dk-line'),line=box(row)||box(dk.querySelector('.dk-tray')),wide=innerWidth>=innerHeight;
 let next=row?.nextElementSibling;while(next&&!box(next))next=next.nextElementSibling;
 const hud=box(dk.querySelector('.dk-hud')),meta=box(dk.querySelector('.dk-meta'));
 if(!shell||!line||!next||!hud)return;
 const side=wide?{left:hud.left,right:hud.right,bottom:Math.max(hud.bottom,meta?.bottom||0)}:null;
 el.classList.add('on-desk');
 el.style.maxWidth=(side?side.right-side.left-4:Math.min(innerWidth-20,440))+'px';
 const at=seat({view:{height:innerHeight},shell,line,next:box(next),side,note:{height:el.offsetHeight}});
 el.style.left=at.left+'px';el.style.top=at.top+'px';
}
// Turning the phone moves the strip.
export function keepSeated(el){addEventListener('resize',()=>{if(el.classList.contains('show'))seatNote(el)})}
