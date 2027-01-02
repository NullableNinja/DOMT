// How the puzzle fits the screen and how it reads without sight or a steady hand.
// Presentation only: nothing here changes a board, a rule or the order of cells.

// The rows and columns in use. Irregular shapes often leave whole outer lines empty.
export function bounds(s){
 const used=i=>s.mask[i]||!!s.fold?.cells?.includes(i);
 let left=s.n,right=-1,top=s.n,bottom=-1;
 for(let i=0;i<s.mask.length;i++)if(used(i)){
  const r=Math.floor(i/s.n),c=i%s.n;
  left=Math.min(left,c);right=Math.max(right,c);top=Math.min(top,r);bottom=Math.max(bottom,r);
 }
 return right<0?{left:0,right:s.n-1,top:0,bottom:s.n-1}:{left,right,top,bottom};
}
// Every cell stays in the page at its own index. The empty outer ones just take no room.
export function frameBoard(board,shell,s){
 const b=bounds(s);
 board.style.setProperty('--board-n',s.n);
 shell?.style.setProperty('--cols',b.right-b.left+1);shell?.style.setProperty('--rows',b.bottom-b.top+1);
 return i=>{const r=Math.floor(i/s.n),c=i%s.n;return c>=b.left&&c<=b.right&&r>=b.top&&r<=b.bottom};
}

// With large pieces on, the tools share one row with the helper and the hint.
export function setDrawer(kit,open){
 if(!kit)return;
 kit.classList.toggle('tools-open',open);
 if(document.documentElement.classList.contains('large'))kit.querySelector(open?'.dk-tools button:not(:disabled)':'.dk-open')?.focus({preventScroll:true});
}

// While a move plays out, the tools cannot be used but keep their look: only what is really
// not available goes grey. Nothing is drawn again unless it changed, so nothing blinks.
export function drawKit(kit,html,busy){
 if(!kit)return;
 if(kit.drawn!==html){
  // Somebody on a keyboard stays on the same button, or on the first one that still works.
  const at=kit.contains?.(document.activeElement)?{...document.activeElement.dataset}:null;
  kit.innerHTML=html;kit.drawn=html;
  if(at){const all=[...kit.querySelectorAll('button:not(:disabled)')];(all.find(b=>['action','boost','id','open'].every(k=>b.dataset[k]===at[k]))||all.find(b=>b.offsetWidth))?.focus({preventScroll:true})}
 }
 for(const b of kit.querySelectorAll(busy?'button:not(:disabled,[aria-disabled=true])':'[data-busy]')){
  b.toggleAttribute('data-busy',busy);busy?b.setAttribute('aria-disabled','true'):b.removeAttribute('aria-disabled');
 }
}

/* ---- Swipes ---- */
// How much of a tile a finger travels before the swap starts.
export const SWIPE=.4;
// Where a swipe from space i goes: null while it is not one yet, -1 over the edge of the board.
// A slanted start waits a little longer for its direction, unless the finger is already up.
export function swipeTo(n,i,dx,dy,far,wait=true){
 const x=Math.abs(dx),y=Math.abs(dy),long=Math.max(x,y),short=Math.min(x,y);far=Math.max(12,far);
 if(long<=far||wait&&long<far*1.5&&short>long*.8)return null;
 const r=Math.floor(i/n)+(x>y?0:Math.sign(dy)),c=i%n+(x>y?Math.sign(dx):0);
 return r<0||c<0||r>=n||c>=n?-1:r*n+c;
}

// A swipe made while the last move still plays. It counts only when both pieces are the ones the
// player saw, will not be moved, cleared or covered by anything still to come, and make a move.
// turn: the frames being played and the board they end on. shown: what the screen shows now.
// was: the board when the finger came down.
const seen=(s,i)=>{const t=s?.tiles[i];return t?[t.c,t.p||'',t.cargo?1:0,t.gilded?1:0,s.obstacles?.[i]?.type||''].join():null};
// Is the piece that belongs on space i still on its way, so that a finger there means another one?
export const inAir=(shown,i,now)=>{const d=shown?.drops?.by.get(i);return !!d&&now-shown.at<d.near};
const stirs=(f,i)=>!!(f.falling?.some(x=>x.i===i)||f.created?.includes(i)||f.kind==='clear'&&f.indices?.includes(i)||f.kind==='shuffle'||f.kind==='book');
export function aheadFits(turn,shown,a,b,{was=shown.state,now=Infinity,legal=()=>true}={}){
 const at=turn.frames.findIndex(f=>f.state===shown.state),rest=turn.frames.slice(at+1);
 return [a,b].every(i=>{
  const face=seen(shown.state,i);
  return face!==null&&seen(was,i)===face&&!inAir(shown,i,now)&&rest.every(f=>!stirs(f,i)&&seen(f.state,i)===face)&&seen(turn.next,i)===face;
 })&&legal();
}
// A finger that came down while the last move still played, and swipes now that the board is free.
// Both pieces must be the very ones it came down on: nothing moved, cleared or covered them since.
export const stillThere=(was,now,stirred,...spaces)=>spaces.every(i=>{const face=seen(now,i);return face!==null&&seen(was,i)===face&&!stirred?.has(i)});
// What a finger that comes down now cannot mean: pieces still in the air, or only just put there.
export const unsettled=(shown,size,now)=>shown?stirredBy(shown.frame,size).filter(i=>shown.drops?.by.has(i)?inAir(shown,i,now):now-shown.at<140):[];
export const stirredBy=(f,size)=>f?Array.from({length:size},(_,i)=>i).filter(i=>stirs(f,i)):[];
// How long the board rests after a fall: until the last piece has landed (`land`, see fall.mjs). A new
// power or the news of an event is given a moment more, but the last fall of a move waits for little else.
export const afterFall=(frame,last=false,land=175)=>{
 const told=frame.events?.length,slow=frame.events?.some(e=>e.type==='unfold');
 return Math.max(land,last&&(told||frame.created?.length)&&!slow?230:told?420:frame.created?.length?280:0);
};

/* ---- Keyboard and screen readers ---- */
export const BOARD_HELP='Arrow keys move around. Shift and an arrow swaps two pieces. Enter picks a piece or fires a power. Press I to look closer.';
// Where a space sits, counted from the first row and column on screen.
export const place=(s,i)=>place.within(s)(i);
place.within=s=>{const b=bounds(s);return i=>'row '+(Math.floor(i/s.n)-b.top+1)+' column '+(i%s.n-b.left+1)};
place.size=s=>{const b=bounds(s);return (b.bottom-b.top+1)+' rows, '+(b.right-b.left+1)+' columns'};
const ways={ArrowLeft:[0,-1],ArrowRight:[0,1],ArrowUp:[-1,0],ArrowDown:[1,0]};
// The next space that way, jumping over gaps. -1 when there is none, null for any other key.
// With `beside`, only the very next space counts.
export function step(s,i,key,beside=false){
 const way=Object.hasOwn(ways,key)?ways[key]:null;if(!way)return null;
 let r=Math.floor(i/s.n)+way[0],c=i%s.n+way[1];
 for(;r>=0&&c>=0&&r<s.n&&c<s.n;r+=way[0],c+=way[1]){
  if(s.mask[r*s.n+c])return r*s.n+c;
  if(beside)return -1;
 }
 return -1;
}
// One stop for the Tab key, not eighty-one. It follows the player around the board.
let cursor=0;
export function setCursor(board,s,at){
 if(at!=null)cursor=+at;
 if(!s.mask[cursor])cursor=s.mask.findIndex(Boolean);
 for(const el of board.querySelectorAll('.cell[tabindex="0"]'))if(el!==board.children[cursor])el.tabIndex=-1;
 const el=board.children[cursor];if(el)el.tabIndex=0;
}
// What a move did, in one breath.
export function spoken(frames,changes,after){
 const waves=frames.filter(f=>f.kind==='clear'&&f.indices?.length),n=waves.reduce((sum,f)=>sum+f.indices.length,0);
 return [n?'Cleared '+n+(waves.length>1?' in '+waves.length+' waves':''):'',...changes,
  after.status==='playing'?after.moves+(after.moves===1?' move left':' moves left'):''].filter(Boolean).join('. ')+'.';
}
// Closing a card puts the focus back where the player left it.
let held=null;
export function holdFocus(){const el=document.activeElement;held=el&&el!==document.body?{el,cell:el.closest?.('.cell')?.dataset.i,action:el.dataset?.action}:null}
export function giveFocusBack(){
 const h=held;held=null;if(!h)return;
 const el=h.el.isConnected?h.el:h.cell!=null?document.querySelector('#board .cell[data-i="'+h.cell+'"]'):h.action?document.querySelector('#app [data-action="'+h.action+'"]'):null;
 el?.focus({preventScroll:true});
}

/* ---- Older phones ---- */
// Most of a board stays put from one frame to the next, so only the cells that changed
// are built again. A cell that an effect has touched no longer matches its own record and
// is replaced, and so is any cell that must play an entrance (`fresh`).
// What lies over or under the piece, as classes. Asking the same with :has() made every
// small change on the board restyle all the pieces.
export const layers=html=>(html.includes('mat-under')?' has-under':'')+(html.includes('mat-over')?' has-over':'')+(/ obstacle blocker[^"]* mask/.test(html)?' has-mask':'');
// Reading back the markup of a whole board takes longer than drawing the cells that changed, so the
// browser keeps a list of the cells that anything has touched, and only those are read.
const drawn=new WeakMap(),watched=new WeakMap();
function touched(board){
 if(typeof MutationObserver!=='function')return ()=>true;
 let w=watched.get(board);
 const note=list=>{for(const r of list){const at=r.target.nodeType===1?r.target:r.target.parentElement,cell=at?.closest?.('.cell');if(cell)w.cells.add(cell)}};
 if(!w){w={cells:new WeakSet(),see:null};w.see=new MutationObserver(note);w.see.observe(board,{subtree:true,childList:true,attributes:true,characterData:true});watched.set(board,w)}
 else note(w.see.takeRecords());
 return cell=>w.cells.has(cell);
}
const asWritten=src=>{const box=document.createElement('template');box.innerHTML=src;return box.content.firstElementChild.outerHTML};
// Cells for a board that is still to come, in places that look empty until then. Their pieces stay unseen
// until the board itself is painted.
const unseen=new WeakMap();
export function paintAhead(board,cells,list){
 const old=drawn.get(board),all=board.children;if(!old||old.length!==cells.length||all.length!==cells.length)return;
 const box=document.createElement('template');box.innerHTML=list.map(i=>cells[i]).join('');
 const made=[...box.content.children],was=list.map(i=>all[i]),held=unseen.get(board)||[];
 list.forEach((i,k)=>{
  old[i]={src:cells[i],out:null,fresh:false};
  const focus=document.activeElement===was[k];made[k].tabIndex=was[k].tabIndex;was[k].replaceWith(made[k]);if(focus)made[k].focus({preventScroll:true});
 });
 for(const el of made){const a=el.querySelector('.piece')?.animate([{opacity:0},{opacity:0}],{duration:1,fill:'both'});if(a)held.push(a)}
 unseen.set(board,held);
}
export function paintCells(board,cells,fresh=()=>false){
 for(const a of unseen.get(board)||[])a.cancel();unseen.delete(board);
 const old=drawn.get(board),all=board.children,keep=old&&old.length===cells.length&&all.length===cells.length;
 if(!keep){
  board.innerHTML=cells.join('');touched(board);
  drawn.set(board,cells.map((src,i)=>({src,out:null,fresh:fresh(i)})));return cells.length;
 }
 for(const el of board.querySelectorAll('.cell[tabindex="0"]'))el.tabIndex=-1;
 const used=touched(board),due=cells.map((_,i)=>i).filter(i=>fresh(i)||old[i].fresh||old[i].src!==cells[i]||used(all[i])&&(old[i].out??=asWritten(cells[i]))!==all[i].outerHTML);
 if(!due.length)return 0;
 const box=document.createElement('template');box.innerHTML=due.map(i=>cells[i]).join('');
 const made=[...box.content.children],was=due.map(i=>all[i]);
 due.forEach((i,k)=>{old[i]={src:cells[i],out:null,fresh:fresh(i)};was[k].replaceWith(made[k])});
 return due.length;
}
// Two turns in a row that stutter switch the board to its plain finish: no idle loops,
// no soft shadows. It lasts until the game is opened again and is never saved.
let rough=0;
export const stutters=gaps=>gaps.length>=5&&gaps.filter(x=>x>42).length>gaps.length*.35;
export function paceTurn(){
 const root=document.documentElement;
 if(root.classList.contains('easy')||typeof requestAnimationFrame!=='function')return ()=>{};
 const gaps=[];let last=0,on=true;
 const tick=t=>{if(!on)return;if(last&&!document.hidden)gaps.push(t-last);last=t;requestAnimationFrame(tick)};
 requestAnimationFrame(tick);
 return ()=>{on=false;rough=stutters(gaps)?rough+1:0;if(rough>=2)root.classList.add('easy')};
}
