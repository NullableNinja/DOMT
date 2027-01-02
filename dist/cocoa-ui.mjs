// Draws the cup of cocoa and runs its clock. The rules and the save are in cocoa.mjs.
// The cup itself is the clock: it empties as it cools. Minutes only, never seconds.
import {gem} from './art.mjs';
import {outlined} from './outline.mjs';
import {FULL,MINUTES,cups,isWarm,minutesLeft,drink,serve,cool,cooling,tellEnd} from './cocoa.mjs';
import {onBoard} from './bring.mjs';
import {powerAt,UPGRADE} from './ladder.mjs';
import {POWERS} from './engine.mjs';
import {isOpen} from './schedule.mjs';

const p=(fill,d)=>'<path fill="'+fill+'" d="'+d+'"/>';
// Cut from paper, with a window so the cocoa shows. `full` is 0 to 1.
export function cupArt(full=1,warm=full>0){
 const top=27,low=66,y=low-(low-top-5)*Math.max(0,Math.min(1,full)),x=v=>7*(v-top)/(low-top),l=(13+x(y)).toFixed(1),r=(47-x(y)).toFixed(1);
 return '<svg class="co-art'+(warm?' warm':'')+'" viewBox="0 0 64 76" aria-hidden="true" focusable="false">'+
  (warm?'<g class="co-steam" fill="none" stroke="#fff8ea" stroke-width="4" stroke-linecap="round"><path d="M22 18q-5-5 0-9t0-8"/><path d="M37 18q-5-5 0-9t0-8"/></g>':'')+outlined(
  '<path d="M47 33h6q9 1 7 12-2 10-14 11" fill="none" stroke="#7a1f24" stroke-width="7" stroke-linecap="round"/><path d="M47 32h6q8 1 6 11-2 9-13 10" fill="none" stroke="#d1343b" stroke-width="5" stroke-linecap="round"/>'+
  p('#7a1f24','M7 25h46l-7 47a4 4 0 0 1-4 3H18a4 4 0 0 1-4-3z')+p('#d1343b','M7 22h46l-7 47a4 4 0 0 1-4 3H18a4 4 0 0 1-4-3z')+
  p('#fff2d4','M12 27h36l-6 39H18z')+
  (full>0?p('#6b3a22','M'+l+' '+y.toFixed(1)+'H'+r+'L41.600 66H18.400z')+p('#8d5231','M'+l+' '+y.toFixed(1)+'H'+r+'l-.9 5H'+(+l+.9).toFixed(1)+'z')+
   '<g transform="translate(0 '+(y-4).toFixed(1)+')">'+p('#cdb787','M21 1l8-1 1 7-8 1z')+p('#fffaf0','M21 0l8-1 1 6-8 1z')+p('#fffaf0','M33 1l7 1-1 6-7-1z')+'</g>':'')+
  p('#ff8178','M5 19h50v6H5z')+p('#fff8ea','M15 30h4l2 28h-3z').replace('/>',' opacity=".55"/>'),2)+'</svg>';
}
const some=n=>n===1?'1 minute':n+' minutes',levels=n=>n===1?'1 level':n+' levels';
// On a streak the Rocket is upgraded instead.
const onStreak=s=>isOpen(s,'streak')&&!!powerAt(s.streak||0),better=()=>POWERS[UPGRADE];
const level=s=>s.cocoa?s.cocoa.left/FULL:0;
// Beside Play on the map. A cup that waits, or the warm one with its time. Nothing otherwise.
export function cupButton(s){
 const warm=isWarm(s),n=cups(s);
 if(!warm&&!n)return '';
 const m=minutesLeft(s);
 return '<button class="co-cup'+(warm?' on':'')+'" data-action="cocoa" aria-label="Hot cocoa. '+(warm?some(m)+' left':n>1?n+' cups are waiting':'A cup is waiting')+'">'+cupArt(warm?level(s):1,true)+'<b aria-hidden="true">'+(warm?m+' min':n>1?'×'+n:'Cocoa')+'</b></button>';
}
// On the board, in the line with the score. Only while this level has its Popper.
export const cupMark=(s,b)=>b.cocoa&&s.mode==='journey'&&s.cocoa?'<span class="co-mark" id="cocoaMark">'+markInside(s)+'</span>':'';
const markInside=s=>cupArt(level(s),isWarm(s))+'<b>'+(isWarm(s)?minutesLeft(s)+' min':'Last sip')+'</b><span class="sr-only"> of cocoa</span>';
// The cup in full: what it does, and when to start it.
export function cupSheet(s,gift=false){
 const warm=isWarm(s),n=cups(s);
 return '<div class="co-sheet"><div class="co-stage" aria-hidden="true">'+cupArt(warm?level(s):1,true)+'<span class="co-gives">'+gem(1,'bomb')+'</span></div><h2>'+(warm?'Still warm':gift?'Pip made you cocoa':'Hot cocoa')+'</h2>'+
  '<p>'+(warm?'<b>'+some(minutesLeft(s))+' left.</b> ':'For '+MINUTES+' minutes of play, ')+(warm?'New':'new')+' levels start with a <b>Popper</b>. Retries too.'+(onStreak(s)?' Your streak’s Rocket turns into a <b>'+better()+'</b>.':'')+'</p>'+
  '<p class="co-fine">It only cools while you play those levels. Stop any time.</p>'+
  (warm?'<button class="primary" data-action="close">Got it</button>'+(n?'<p class="co-fine">'+(n>1?n+' more cups are':'One more cup is')+' waiting.</p>':''):
   '<button class="primary" data-action="cocoa-drink">Drink it now</button><button class="secondary" data-action="'+(gift?'cocoa-later':'close')+'">Save it for later</button>')+'</div>';
}
// What a new level has on it before the first move. Shown on the opening banner.
export function startsWith(b){
 const list=onBoard(b);if(!list.length||b.turn)return '';
 return '<span class="co-with"><span>Starts with</span>'+list.map(([k],i)=>'<i>'+gem(i,k)+'</i>').join('')+'</span>';
}
const row=(full,title,text)=>'<div class="co-row" role="status">'+cupArt(full)+'<span><b>'+title+'</b><small>'+text+'</small></span></div>';

// Everything the game does with the cup. `g` lends the few things that belong to app.mjs.
// A win sheet that is too tall stands its picture beside the words, and closes its ranks if that is
// not enough. A closed case makes the picture of the boss smaller first. Nothing changes on a sheet
// that fits, and the button to go on stays in view either way.
export function fitWin(root){
 const win=root.querySelector('.dk-end.win,.dk-closed');
 if(!win)return;
 // Large text enlarges the whole dialog, and its own measures do not show that.
 const box=win.parentElement,zoom=box.getBoundingClientRect().width/box.offsetWidth||1;
 const closed=win.matches('.dk-closed'),tall=()=>closed?win.getBoundingClientRect().height>innerHeight+1:(win.offsetHeight+parseFloat(getComputedStyle(win).marginTop))*zoom>innerHeight-1;
 win.classList.remove('co-tight','co-full');
 for(const step of ['co-tight','co-full'])if(tall())win.classList.add(step);
}
export function createCocoa(g){
 const save=()=>g.save();
 let touched=performance.now(),last=touched,fresh=false,told=null,after=null;
 for(const type of ['pointerdown','keydown'])document.addEventListener(type,()=>{touched=performance.now()},{capture:true,passive:true});
 // Counts the seconds this page was really running, so the clock on the phone does not matter, a
 // sleeping phone costs nothing, and neither does one left on the table: a minute without a touch
 // stops it. A reload can only give back the seconds since the last move.
 setInterval(()=>{
  const now=performance.now(),step=Math.min(1500,now-last);last=now;
  if(document.hidden||!g.playing()||now-touched>60000||!cooling(save(),g.state()))return;
  const before=minutesLeft(save()),done=cool(save(),step);
  if(done||minutesLeft(save())!==before)mark();
  if(done)g.persist();
 },1000);
 function mark(){const el=document.getElementById('cocoaMark');if(el)el.innerHTML=markInside(save())}
 const next=()=>{const then=after;after=null;then?.()};
 // The end is told on the next win, or on the map. Never over a board.
 const ending=()=>{const n=tellEnd(save());return n===null?'':n?'That was '+levels(n)+'!':'That hit the spot.'};
 return {
  act(a){
   if(a==='cocoa')g.modal(cupSheet(save()),true,'co-dialog');
   else if(a==='cocoa-drink'){
    if(!drink(save()))return true;
    // A level that is dealt but not started gets its Popper now.
    serve(save(),save().journey);g.persist();g.close();g.refresh();g.sound('gift');g.buzz([14,30,20]);
    document.querySelector('.co-cup')?.classList.add('fresh');
    g.toast('Cheers! New levels start with a '+(onStreak(save())?better():'Popper')+'.');next();
   }else if(a==='cocoa-later'){g.close();next()}
   else return false;
   return true;
  },
  serve:b=>serve(save(),b),
  given(){fresh=true},
  // Once, after the picture of a finished world: on the map, or on the way to the next level.
  offer(then=null){if(!fresh||!cups(save())||isWarm(save()))return fresh=false;fresh=false;after=then;g.modal(cupSheet(save(),true),!then,'co-dialog');g.sound('gift');return true},
  pop(board,b){if(b.cocoa&&!b.turn)b.tiles.forEach((t,i)=>{if(t?.p==='bomb'||t?.p===UPGRADE)board?.querySelector('[data-i="'+i+'"]')?.classList.add('gifted')})},
  banner(desk,b){desk.querySelector('.co-with')?.remove();desk.querySelector('.dk-call-sheet')?.insertAdjacentHTML('afterend',startsWith(b))},
  // One line on the win sheet: the end, or how much is left.
  result(root,b){
   // A result can be opened again, for example after a look at the ball.
   const end=told?.b===b?told.end:ending();told={b,end};
   const line=end?row(0,end,'The cocoa is finished.'):b.cocoa&&isWarm(save())?row(level(save()),'Still warm','About '+some(minutesLeft(save()))+' left.'):'';
   if(line){
    // On its side a phone has no room for another row, so it shares the one with the small prizes.
    const beside=innerHeight<=520&&innerWidth>innerHeight&&root.querySelector('.win .dk-loot');
    if(beside)beside.insertAdjacentHTML('afterend',line);else (root.querySelector('.dk-actions')||root.querySelector('.dk-foot'))?.insertAdjacentHTML('beforebegin',line);
    if(end)g.persist()}
  },
  farewell(){const end=ending();if(end){g.persist();g.toast(end+' The cocoa is finished.')}}
 };
}
