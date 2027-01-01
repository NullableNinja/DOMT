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
