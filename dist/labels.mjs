// Small paper labels on the board. They name a new power and play carries on underneath.
// The full rule stays on hold-to-inspect and in Training.
import {notice} from './notice.mjs';
import {POWER_RULES} from './engine.mjs';
import {giftLevels} from './curriculum.mjs';

const NAMES={row:'Rocket',col:'Rocket',plane:'Airplane',bomb:'Popper',dragon:'Popper',prism:'Confetti',kite:'Kite',fan:'Fan',stamp:'Stamp',crane:'Crane'};
const isPower=k=>Object.hasOwn(NAMES,k)||Object.hasOwn(POWER_RULES,k);
// Nothing opens over the board in the first ten levels.
export const QUIET=10;
// Powers in those levels are named on the board, so they never need a card before it.
export const quietKey=(level,k)=>level<=QUIET&&(k==='socket'||k==='mix'||isPower(k));
// The fancier powers have a level and a card of their own. Luck can make one sooner.
const planned=Object.fromEntries(Object.entries(giftLevels).filter(([,p])=>p!=='col').map(([n,p])=>[p,+n]));
export const waitsFor=(p,reached)=>(planned[p]||0)>reached;

// The one label this board needs now, or null. `known` is what it teaches. A power that
// has its own level later is named here and explained there, so it teaches nothing yet.
// `named` holds the powers already labelled.
export function labelFor(b,seen,reached=b.level,named=new Set()){
 if(b.opening?.pair&&!seen.mix)return {i:b.opening.a,key:'mix',name:'Two powers!',text:'Swipe them together.',known:['mix','socket',b.tiles[b.opening.a]?.p,b.tiles[b.opening.b]?.p].filter(Boolean)};
 const i=b.tiles.findIndex(t=>t?.p&&NAMES[t.p]&&!seen[t.p]&&!named.has(t.p));
 if(i<0)return null;
 const p=b.tiles[i].p;
 return {i,key:p,name:NAMES[p]+'!',text:'Tap it.',known:waitsFor(p,reached)?[]:['socket',...(p==='row'||p==='col'?['row','col']:p==='dragon'?['bomb']:[p])]};
}
export function clearLabel(shell){shell?.querySelector('.pl')?.remove();notice(shell,'label',false)}
// Sits above its piece, or below it in the top row, and never leaves the board.
export function showLabel(shell,board,label){
 clearLabel(shell);
 const cell=board?.children[label.i];if(!shell||!cell)return;
 const el=document.createElement('span');
 el.className='pl';el.innerHTML='<b>'+label.name+'</b> '+label.text;
 shell.append(el);notice(shell,'label',true);
 const at=cell.getBoundingClientRect(),box=shell.getBoundingClientRect(),w=el.offsetWidth,h=el.offsetHeight;
 const middle=at.left+at.width/2-box.left,left=Math.max(4,Math.min(box.width-w-4,middle-w/2)),under=at.top-box.top<h+4;
 el.classList.toggle('under',under);
 el.style.left=100*left/box.width+'%';
 el.style.top=100*((under?at.bottom+5:at.top-h-5)-box.top)/box.height+'%';
 el.style.setProperty('--tip',Math.max(12,Math.min(w-12,middle-left))+'px');
}
