// The goal card at the start of a level never stands in the way of a first move. A finger that comes
// down on a piece it can see puts the card away and goes on to the board, so the same swipe plays.
// A finger on the card itself only puts it away. Nobody can swap a piece the card was hiding.
const AGAIN=250,MOVED=9;
// Spaces whose middle shows beside the card. `hit` says what lies on top at a point of the screen.
export function inSight(cells,card,hit){
 const seen=new Set();
 for(const {i,x,y} of cells){const top=hit(x,y);if(top&&(top===card||!card.contains(top)))seen.add(i)}
 return seen;
}
// `start` puts the card away. `through(cell,seen,event)` hands the finger to the board.
export function openThrough(card,board,{start,through,now=()=>performance.now()}){
 const born=now();let away=null;
 const close=()=>{if(card.isConnected)start()};
 card.addEventListener('pointerdown',e=>{
  if(e.isPrimary===false||e.button)return;
  away=null;
  // The second half of a double tap on Play is not a move. It still closes the card, as any click does.
  const sharp=now()-born<AGAIN,under=document.elementsFromPoint(e.clientX,e.clientY),cell=under[0]===card&&under.find(x=>x.closest?.('#board .cell'))?.closest('.cell');
  if(sharp||!cell||cell.disabled||!board.contains(cell)){away={id:e.pointerId,x:e.clientX,y:e.clientY};return}
  const i=+cell.dataset.i,n=Math.round(Math.sqrt(board.children.length)),near=[i,i-1,i+1,i-n,i+n].map(k=>board.children[k]).filter(Boolean);
  const seen=inSight(near.map(c=>{const r=c.getBoundingClientRect();return {i:+c.dataset.i,x:r.left+r.width/2,y:r.top+r.height/2}}),card,(x,y)=>document.elementFromPoint(x,y));
  e.preventDefault();close();through(cell,seen,e);
 });
 // A swipe across the card makes no click, so it is ended here.
 card.addEventListener('pointermove',e=>{if(away?.id===e.pointerId&&Math.hypot(e.clientX-away.x,e.clientY-away.y)>MOVED){away=null;close()}});
 card.addEventListener('pointerup',e=>{if(away?.id===e.pointerId){away=null;setTimeout(close,90)}});
}
// The same touch, told to the board: lifting, swiping and tapping work as if the card had never been there.
export const handOn=(cell,e)=>cell.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true,composed:true,pointerId:e.pointerId,pointerType:e.pointerType,isPrimary:e.isPrimary,button:0,buttons:1,clientX:e.clientX,clientY:e.clientY}));
