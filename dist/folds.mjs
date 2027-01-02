// Folds on the real board: which one opens first, what lights up, the first guided fold
// and the row of folds under the board. Rules stay in engine.mjs, pictures in fold-art.mjs.
import {notice} from './notice.mjs';
import {FOLDS,bookFolds,foldTargets,foldMate,move} from './engine.mjs';
import {foldLevels,foldMark,markFold,newFold} from './curriculum.mjs';
import {FOLD_ICON} from './fold-art.mjs';
import {ICON,tool} from './desk.mjs';

const paired=k=>k==='book'||k==='copy',SHORT={book:'Book',copy:'Copy',accordion:'Squeeze',tear:'Tear',fusion:'Fusion'};
const WAITS={book:'No mirrored pair fits yet. Play on and look again.',copy:'Copy needs a power across from a plain piece.',fusion:'Fusion needs two powers on the board.'};
export const foldIcon=kinds=>kinds.length===1?FOLD_ICON[kinds[0]]:ICON.fold;
export const foldWait=kinds=>WAITS[kinds[0]]||'No fold fits yet. Play on and look again.';
// A pocket is only mentioned on a board that has one.
export const foldRule=(s,k)=>FOLDS[k].rule+(k==='tear'&&s.fold&&!s.fold.opened?' The folded pocket opens too.':'');

/* ---- Fewer taps ---- */
// The Fold button goes straight to the board: the fold being taught, then the last one used.
export function firstFold(s,kinds,last){
 const ready=k=>kinds.includes(k)&&bookFolds(s,k).length;
 return [lead(s),last,...kinds.slice().reverse()].find(k=>k&&ready(k))||null;
}
const ASK={book:['Tap a lit piece','Now tap its mirror'],copy:['Tap a lit power','Now tap its mirror'],tear:['Tap a column','Tap again to rip'],accordion:['Tap a row','Tap again to squeeze'],fusion:['Tap a power','Tap another power']};
const SHOW={book:'Swipe to its mirror →',copy:'Swipe to its mirror',tear:'Swipe down to rip ↓',accordion:'Swipe to squeeze →',fusion:'Tap both powers'};
export const foldAsk=(s,k,selected=null)=>selected===null&&tries.mark&&tries.kind===k&&tries.key===keyOf(s)?SHOW[k]:ASK[k][selected===null?0:1];
// True when a second tap on `i` finishes the fold. A column or a row can be tapped anywhere.
export function foldConfirms(s,k,a,i){
 if(a===null)return false;
 if(k==='tear')return a%s.n===i%s.n;
 if(k==='accordion')return Math.floor(a/s.n)===Math.floor(i/s.n);
 return bookFolds(s,k).some(([x,y])=>x===a&&y===i||x===i&&y===a);
}
// The two ends move() expects for that second tap. A column or a row is one place, not two.
export const foldEnds=(k,a,i)=>k==='tear'||k==='accordion'?[i,i]:[a,i];
// A long swipe folds in one go. It gives the other end, null when it was really a tap,
// or -1 when it went nowhere useful and nothing should happen.
export function foldSwipe(s,k,i,dx,dy,cell){
 const far=Math.max(Math.abs(dx),Math.abs(dy)),flat=Math.abs(dx)>Math.abs(dy),has=j=>bookFolds(s,k).some(([x,y])=>x===i&&y===j||x===j&&y===i);
 if(far<cell)return null;
 if(far<cell*1.4)return -1;
 if(paired(k)){const j=foldMate(s,i);return flat&&dx>0===j>i&&has(j)?j:-1}
 if(k==='tear')return !flat&&has(i)?i:-1;
 if(k==='accordion')return flat&&has(i)?i:-1;
 const r=Math.floor(i/s.n)+Math.round(dy/cell),c=i%s.n+Math.round(dx/cell),j=r*s.n+c;
 return r>=0&&c>=0&&r<s.n&&c<s.n&&j!==i&&has(j)?j:-1;
}
// What stands in the tray while a fold is open.
export function foldSay(s,k){
 return '<div class="dk-crew fo-say"><span>'+FOLD_ICON[k]+'</span><p><b>'+FOLDS[k].name+'</b> '+foldRule(s,k)+'</p></div>';
}
export function foldRow(s,kinds,k){
 return [...Object.keys(foldLevels).filter(x=>kinds.includes(x)).map(x=>{
  const ok=bookFolds(s,x).length>0;
  return tool({action:'pick-fold',attrs:'data-id="'+x+'" aria-pressed="'+(x===k)+'"'+(ok?'':' aria-disabled="true"'),art:FOLD_ICON[x],name:SHORT[x],label:FOLDS[x].name+'. '+(ok?foldRule(s,x):WAITS[x]||''),active:x===k});
 }),tool({action:'book-fold',art:'<i class="fo-x" aria-hidden="true">×</i>',name:'Cancel',label:'Cancel fold'})];
}

/* ---- What lights up on the board ---- */
const TINT=['#ffd35c','#5fe3d4','#ff9ec4','#b7e36b','#9fc3ff'];
const at=(s,i)=>({r:Math.floor(i/s.n),c:i%s.n});
export function foldBands(s,k){
 const seen=new Map();
 for(const [i] of bookFolds(s,k)){const key=k==='tear'?i%s.n:Math.floor(i/s.n);if(!seen.has(key))seen.set(key,[]);seen.get(key).push(i)}
 return [...seen.values()];
}
// Drawn over the cells inside the shell, so the board itself is never rebuilt for it.
export function paintFold(shell,board,s,k,selected=null){
 shell?.querySelector('.fo-layer')?.remove();
 if(!shell||!board||!k||!board.children.length)return;
 const box=shell.getBoundingClientRect();if(!box.width)return;
 const spot=i=>{const q=board.children[i].getBoundingClientRect();return {x:q.left-box.left,y:q.top-box.top,w:q.width,h:q.height}};
 const layer=document.createElement('div');layer.className='fo-layer';layer.setAttribute('aria-hidden','true');
 const mark=tries.mark&&tries.kind===k&&tries.key===keyOf(s)?tries.mark:null;
 const pc=(v,of)=>(100*v/of).toFixed(3)+'%';
 let html='',svg='';
 if(k==='tear'||k==='accordion'){
  const column=k==='tear';
  for(const list of foldBands(s,k)){
   const a=spot(list[0]),b=spot(list.at(-1)),on=selected!==null&&foldConfirms(s,k,selected,list[0]),hint=selected===null&&mark&&foldConfirms(s,k,mark[0],list[0]);
   html+='<i class="fo-lane '+k+(on?' on':hint?' hint':selected!==null||mark?' off':'')+'" style="left:'+pc(a.x,box.width)+';top:'+pc(a.y,box.height)+';width:'+pc(b.x+b.w-a.x,box.width)+';height:'+pc(b.y+b.h-a.y,box.height)+'">'+(on||hint?(column?'<b></b><b></b>':'<b>›</b><b>‹</b>'):'')+'</i>';
  }
 }else{
  const pairs=bookFolds(s,k);
  const thread=(a,b,n,cls='')=>{
   const p=spot(a),q=spot(b),px=p.x+p.w/2,qx=q.x+q.w/2;
   if(paired(k)){const y=p.y+p.h*.12,up=p.h*(.3+.13*(at(s,b).c-at(s,a).c));return '<path class="'+cls+'" style="--tint:'+TINT[n%TINT.length]+'" d="M'+px+' '+y+'Q'+(px+qx)/2+' '+(y-up)+' '+qx+' '+y+'"/>'}
   return '<path class="'+cls+'" style="--tint:'+TINT[0]+'" d="M'+px+' '+(p.y+p.h/2)+'L'+qx+' '+(q.y+q.h/2)+'"/>';
  };
  pairs.forEach(([a,b],n)=>{
   const mine=selected!==null&&(a===selected||b===selected),hinted=selected===null&&mark?.includes(a)&&mark.includes(b);
   if(paired(k))for(const i of [a,b])board.children[i].style.setProperty('--fo-tint',TINT[n%TINT.length]);
   if(paired(k)||mine||pairs.length===1||hinted)svg+=thread(a,b,n,mine||hinted?'on':selected!==null||mark?'off':'');
  });
  if(paired(k)){
   // The crease runs between the two middle columns, or through the middle one.
   const cells=s.mask.map((ok,i)=>ok?i:-1).filter(i=>i>=0),row=cells.find(i=>s.mask[foldMate(s,i)]&&foldMate(s,i)!==i);
   if(row!==undefined){const p=spot(row),q=spot(foldMate(s,row)),all=cells.map(spot),top=Math.min(...all.map(x=>x.y)),low=Math.max(...all.map(x=>x.y+x.h));
    html+='<i class="fo-crease" style="left:'+pc((p.x+p.w/2+q.x+q.w/2)/2,box.width)+';top:'+pc(top,box.height)+';height:'+pc(low-top,box.height)+'"></i>'}
  }
 }
 layer.innerHTML=html+(svg?'<svg viewBox="0 0 '+box.width+' '+box.height+'">'+svg+'</svg>':'');
 shell.append(layer);
 if(mark&&(selected===null||mark.includes(selected))){
  const [a,b]=mark,c=board.children[a];
  if(selected===null){c.classList.add('teacher');c.dataset.arrow=k==='tear'?'↓':k==='fusion'?'●':b<a?'←':'→'}
  if(b!==a)board.children[b].classList.add('lesson-end');
 }
}

/* ---- The first fold, guided once ---- */
// A label points at the Fold button, then the usual arrow marks one good fold. The player can
// skip it or simply play on, and after three moves of their own it goes away for good.
// Fusion and Carbon Copy need powers, so those two may wait for a later board of the same few levels.
const LATE=4,PATIENCE=3;
const tries={key:'',kind:null,mark:null,ignored:0,showing:false};
const keyOf=s=>s.level+'/'+s.variant;
const wants=(seen,k)=>!foldMark(seen,k,'used')&&!foldMark(seen,k,'skip');
const lead=s=>tries.key===keyOf(s)&&tries.showing?tries.kind:null;
export function guideFor(save,s){
 if(save.mode!=='journey'||!s?.introduced||s.status!=='playing'||s.foldUsed||s.pass||s.lab||s.custom||s.level==null)return null;
 if(save.settings?.training===false||save.settings?.hints===false)return null;
 return Object.entries(foldLevels).find(([k,l])=>wants(save.seen,k)&&(s.level===l&&!save.seen?.['fold-'+k]||s.level===l&&k==='book'||s.level>l&&s.level<=l+LATE&&foldMark(save.seen,k,'met'))&&bookFolds(s,k).length)?.[0]||null;
}
// The most useful fold on the board, tried out on a copy.
export function bestFold(s,k){
 const list=k==='tear'||k==='accordion'?foldBands(s,k).map(x=>[x[0],x[0]]):bookFolds(s,k);
 const worth=b=>b.status==='won'?1e9:b.goals.reduce((n,g)=>n+g.done,0)*400+(s.boss===null?0:(s.bossHP-b.bossHP)*10)+b.score;
 let best=null,top=-Infinity;
 for(const [a,b] of list){
  const r=move(s,a,b,{book:k,record:false});if(!r.valid)continue;
  const v=worth(r.state);if(v>top){top=v;best=[a,b]}
 }
 // The swipe starts at the power that is copied, or else on the left.
 if(best&&(k==='fusion'&&at(s,best[1]).c<at(s,best[0]).c||k==='copy'&&!s.tiles[best[0]].p))best.reverse();
 return best;
}
globalThis.addEventListener?.('resize',()=>{const tip=document.querySelector('.fo-tip');if(tip)placeTip(tip.parentElement,tip)});
export const clearFoldTip=(tip=document.querySelector('.fo-tip'))=>{notice(tip,'fold',false);tip?.remove()};
// Called whenever the board comes to rest. True when the guide is on show.
export function guideFold(save,s,desk){
 clearFoldTip();
 const k=guideFor(save,s);
 if(!k||!desk?.querySelector('[data-action="book-fold"]')){tries.showing=false;return false}
 if(tries.key!==keyOf(s)||tries.kind!==k)Object.assign(tries,{key:keyOf(s),kind:k,ignored:0});
 tries.mark=null;tries.showing=true;
 // With large pieces the tools may sit in a drawer. Open it without moving the focus.
 if(document.documentElement.classList.contains('large'))desk.querySelector('.dk-kit')?.classList.add('tools-open');
 const tip=document.createElement('div');tip.className='fo-tip';
 tip.innerHTML='<p><b>'+FOLDS[k].name+'!</b> Tap Fold.</p><button data-action="fold-skip" aria-label="Skip the '+FOLDS[k].name+' tip">Skip</button>';
 desk.append(tip);notice(desk,'fold',true);placeTip(desk,tip);
 // The tray slides in when a board opens, so settle on the button once it has stopped.
 setTimeout(()=>tip.isConnected&&placeTip(desk,tip),480);
 return true;
}
function placeTip(desk,tip){
 const key=[...desk.querySelectorAll('[data-action="book-fold"]')].find(x=>x.offsetWidth);if(!key)return clearFoldTip(tip);
 const a=key.getBoundingClientRect(),d=desk.getBoundingClientRect(),w=tip.offsetWidth,middle=a.left+a.width/2-d.left,left=Math.max(6,Math.min(d.width-w-6,middle-w/2));
 tip.style.left=left+'px';tip.style.top=a.top-d.top-tip.offsetHeight-12+'px';tip.style.setProperty('--tip',Math.max(16,Math.min(w-16,middle-left))+'px');
}
// The Fold button was pressed while the guide was up: pick the fold to mark.
export function openFold(s,k){clearFoldTip();tries.mark=lead(s)===k?bestFold(s,k):null}
export function skipFold(save,s){if(lead(s))markFold(save,tries.kind,'skip');closeGuide()}
function closeGuide(){tries.showing=false;tries.mark=null;clearFoldTip()}
// After every move: remember a fold that was made, and let an ignored guide go.
export function notedFold(save,s,next,k){
 clearFoldTip();document.querySelector('.fo-layer')?.remove();
 if(k){markFold(save,k,'used');closeGuide();const line=document.querySelector('#boardstatus');if(line)line.textContent='';return}
 if(lead(s)&&(++tries.ignored>=PATIENCE||next.status!=='playing')){markFold(save,tries.kind,'skip');closeGuide()}
}
// The card of a new fold has been played past. It is not shown again on a retry.
export function metFold(save,s){const k=save.mode==='journey'&&newFold(s.level,save.seen);if(k)markFold(save,k,'met')}
