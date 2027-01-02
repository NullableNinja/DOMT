// How pieces fall: when each one starts, how far it comes and when it lands. The engine has already
// decided where everything ends up, and this changes none of it. Times in milliseconds.
import {isSolid} from './engine.mjs';
import {bounds} from './pieces.mjs';

// The same kinds the engine holds in place. Nothing falls through them.
export const HELD=['glue','staple','frost','tape','lanyard'];
// Squash and settle, after the landing. Nobody waits for it.
export const SETTLE=90;
// Later waves of a chain are quicker, down to seven tenths.
export const quick=chain=>Math.max(.7,1-.1*(Math.max(1,chain||1)-1));
// From rest, so a long way takes longer, but not by much.
export const time=rows=>35+105*Math.sqrt(Math.max(1,rows));
// Columns do not start together. Neighbors are 12 to 16 ms apart, and no column waits for long.
const COLUMN=[14,0,13,27,12,28,15,2,16,3];
const LATER=3,MOST=12;
const WAYS={down:[1,0],up:[-1,0],left:[0,-1],right:[0,1]};

// Runs of spaces a piece can fall through without a stop, each from the far end back to where new pieces enter.
function runs(s,dir){
 const n=s.n,out=[],[dy,dx]=WAYS[dir];
 for(let lane=0;lane<n;lane++){
  let run=null;
  for(let k=0;k<n;k++){
   const along=dy+dx>0?n-1-k:k,i=dy?along*n+lane:lane*n+along;
   if(!s.mask[i]||isSolid(s,i)||HELD.includes(s.obstacles?.[i]?.type)){run=null;continue}
   if(!run)out.push(run={lane,cells:[]});
   run.cells.push(i);
  }
 }
 return out;
}
const alike=(a,b)=>!!a&&!!b&&a.c===b.c&&(a.p||'')===(b.p||'')&&!a.cargo===!b.cargo;
// After a blast that takes a good part of the board, the fall starts this much before the last burst is
// over. Each column still waits for its own last hit, so the board never stands empty.
const EARLY=70,MANY=24;
export const early=frame=>frame.indices?.length>=MANY?EARLY:0;
// Which piece ends up where, and how far it has come.
function ways(frame,was,s,dir){
 const n=s.n,[dy,dx]=WAYS[dir],box=bounds(s);
 const falls=new Map((frame.falling||[]).map(f=>[f.i,f])),gates=(frame.events||[]).some(e=>e.type==='portal')?s.portals||[]:[],list=[];
 const edge=i=>({down:Math.floor(i/n)===box.top,up:Math.floor(i/n)===box.bottom,right:i%n===box.left,left:i%n===box.right})[dir];
 for(const {lane,cells} of runs(s,dir)){
  // Pieces that were already here keep their order. What is left over is new.
  const here=cells.map((i,k)=>was?.tiles[i]?k:-1).filter(k=>k>=0),fresh=[];let next=0,order=0;
  const add=d=>list.push({...d,lane,order:order++});
  cells.forEach((i,k)=>{
   const f=falls.get(i);if(!f){const at=here.indexOf(k,next);if(at>=0)next=at+1;return}
   const rows=f.dr??f.d??1,cols=f.dc??0,far=dy?rows*dy:cols*dx,side=dy?cols:rows,from=here.indexOf(k+far,next);
   if(side&&!gates.length)add({i,x:-cols,y:-rows,rows:Math.hypot(rows,cols)});
   else if(!side&&far>0&&from>=0&&alike(was.tiles[cells[k+far]],s.tiles[i])){next=from+1;add({i,x:-cols,y:-rows,rows:far})}
   else{
    const gate=gates.find(p=>cells.indexOf(p.to)>=k&&(side||far!==2));
    if(gate){const d=cells.indexOf(gate.to)-k;add({i,x:-dx*d,y:-dy*d,rows:Math.max(1,d),gate:true})}
    else fresh.push([i,k]);
   }
  });
  // They come as one stack from behind the edge of the board, or from behind whatever stopped them.
  const top=cells.length-1,open=edge(cells[top]),tall=fresh.length?top-fresh[0][1]+1:0;
  for(const [i,k] of fresh)add({i,x:-dx*tall||0,y:-dy*tall||0,rows:tall,fresh:true,...(open?{}:{under:top-k})});
 }
 // A space that is held fast but empty gets its piece right there.
 const had=new Set(list.map(d=>d.i));
 for(const i of falls.keys())if(!had.has(i))list.push({i,x:0,y:0,rows:1,gate:true,held:true,order:0,lane:dy?i%n:Math.floor(i/n)});
 return list;
}
// was: the board just before the fall. `within` squeezes the whole fall into a given time. `free` tells
// how long from now a space still burns. `known` is an earlier plan of the same fall: the ways are the
// same, only the times are worked out again.
export function fallPlan(frame,was,s,{chain=1,within=Infinity,free=null,known=null}={}){
 const n=s.n,dir=WAYS[s.gravity?.dir]?s.gravity.dir:'down',[dy,dx]=WAYS[dir],speed=quick(chain),list=known?known.list.map(d=>({...d})):ways(frame,was,s,dir);
 if(!list.length)return null;
 const first=Math.min(...list.map(d=>COLUMN[d.lane%COLUMN.length]));
 const waits=new Map();
 if(free)for(let i=0;i<s.mask.length;i++)if(s.mask[i]&&!was?.tiles[i]){const lane=dy?i%n:Math.floor(i/n);waits.set(lane,Math.max(waits.get(lane)??0,free(i)))}
 for(const d of list){d.delay=(COLUMN[d.lane%COLUMN.length]-first+Math.min(MOST,d.order*LATER))*speed+(waits.get(d.lane)??0);d.time=time(d.rows)*speed}
 const land=Math.max(...list.map(d=>d.delay+d.time)),squeeze=Math.min(1,within/land);
 for(const d of list){d.delay*=squeeze;d.time*=squeeze;
  // Close enough to its space to be the piece under a finger.
  d.near=d.delay+d.time*Math.sqrt(Math.max(0,1-.35/Math.max(.35,d.rows)));d.end=d.delay+d.time}
 const ends=list.map(d=>d.end).sort((a,b)=>a-b);
 return {list,by:new Map(list.map(d=>[d.i,d])),land:land*squeeze,tap:ends[ends.length>>1],dir,lift:dy+dx<0,settle:SETTLE*Math.max(.6,speed*squeeze)};
}

/* ---- On screen ---- */
// The distance from one space to the next. Read once for each size of the board, never for each piece.
let pitch=0,sized='',turn=0;
// Asking for the size of the window would have the browser lay out the new board first, so it is told instead.
globalThis.addEventListener?.('resize',()=>{turn++});
function measure(board,n){
 const key=[turn,n,board.parentElement?.style.cssText,document.documentElement.className].join();
 if(key!==sized||!pitch){
  const all=[...board.children],a=all.findIndex((x,i)=>(i+1)%n&&x.offsetWidth&&all[i+1]?.offsetWidth);if(a<0)return 0;
  pitch=all[a+1].getBoundingClientRect().left-all[a].getBoundingClientRect().left;sized=key;
 }
 return pitch;
}
// A finger on a resting board: a good moment to measure.
export const readyFall=(board,n)=>{if(board?.children.length)measure(board,n)};
let holds=[],trays=[],rest=0;
function release(){clearTimeout(rest);for(const t of trays)clearTimeout(t);trays=[];for(const a of holds)a.cancel();holds=[];document.querySelector('.board.fl-on')?.classList.remove('fl-on')}
// A value that only has to stay put for a while. Finished at once, so it costs nothing per frame.
const hold=(el,set)=>{const a=el.animate([set,set],{duration:1,fill:'both'});holds.push(a);return a};
const GRAVITY='cubic-bezier(.333,0,.667,.333)';
// Everything one piece does on its way down.
function drop(board,plan,n,p,d,piece){
 const cell=piece.parentElement,side=plan.dir==='left'||plan.dir==='right',way=plan.lift?-1:1;
 const soft=Math.min(1,.55+d.rows*.15),long=1+.06*soft,flat=1-.1*soft,down=5*soft*way;
 const squash=side?'translate('+down+'%,0) scale('+flat+','+long+')':'translate(0,'+down+'%) scale('+long+','+flat+')';
 const whole=d.time+plan.settle;
 const fall=piece.animate([
  {transform:'translate('+(d.x*p).toFixed(1)+'px,'+(d.y*p).toFixed(1)+'px) scale('+(d.gate?.2:1)+')',easing:GRAVITY},
  {transform:'translate(0,0) scale(1)',offset:d.time/whole,easing:'ease-out'},
  {transform:squash,offset:(d.time+plan.settle*.4)/whole,easing:'ease-in-out'},
  {transform:'translate(0,0) scale(1)'}
 ],{duration:whole,delay:d.delay,fill:'backwards',id:'fall'});
 // Cells lie in reading order. Against it, a piece would pass below its neighbors, so the order is turned around.
 if(plan.lift||d.y>0||d.x>0)hold(cell,{zIndex:n+1-(side?d.i%n:Math.floor(d.i/n))});
 if(d.under!==undefined){
  const cut='-'+(d.under*p+3).toFixed(1)+'px',free='-999px';
  hold(cell,{clipPath:'inset('+[['down',cut],['left',free],['up',cut],['right',free]].map(([k])=>k===plan.dir?cut:free).join(' ')+')'});
 }
 return fall;
}
// Pieces that are in their place already, unseen, get their fall ahead of time. It waits at its start,
// and letting go of forty of them takes a third of the time that setting them up does.
export function windFall(board,ready,n,list){
 const plan=ready?.plan,p=plan&&typeof board?.animate==='function'?measure(board,n):0;if(!p)return;
 const own=holds;holds=ready.holds;
 for(const i of list){
  const d=plan.by.get(i),piece=board.children[i]?.querySelector(':scope>.piece');if(!d||!piece)continue;
  const fall=drop(board,plan,n,p,d,piece);fall.pause();ready.wound.set(piece,fall);
 }
 holds=own;
}
export function playFall(board,plan,n,ready=null){
 release();if(!plan||typeof board?.animate!=='function')return;
 const p=measure(board,n);if(!p)return;
 board.classList.add('fl-on');if(ready)holds.push(...ready.holds);
 for(const d of plan.list){
  const cell=board.children[d.i],piece=cell?.querySelector(':scope>.piece');if(!piece)continue;
  const wound=ready?.wound.get(piece);
  // When it may start was settled only now: each column waits for its own last hit.
  if(wound){wound.effect.updateTiming({delay:d.delay});wound.play()}else drop(board,plan,n,p,d,piece);
  // The dark tray under a power arrives with the power, not before it. See --tray in bigsound.css.
  if(cell.classList.contains('special-slot')){const a=hold(cell,{background:'var(--tray)',borderColor:'#0000',boxShadow:'none'});trays.push(setTimeout(()=>a.cancel(),d.end))}
 }
 rest=setTimeout(release,plan.land+plan.settle+60);
}
// A piece that is picked up again has no time to settle.
export function stopFall(...cells){for(const c of cells)for(const a of c?.querySelector(':scope>.piece')?.getAnimations?.()||[])if(a.id==='fall')a.cancel()}
