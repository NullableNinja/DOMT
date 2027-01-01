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

/* ---- Keyboard and screen readers ---- */
export const BOARD_HELP='Arrow keys move around. Shift and an arrow swaps two pieces. Enter picks a piece or fires a power. Press I to look closer.';
// Where a space sits, counted from the first row and column on screen.
export function place(s,i){const b=bounds(s);return 'row '+(Math.floor(i/s.n)-b.top+1)+' column '+(i%s.n-b.left+1)}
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
