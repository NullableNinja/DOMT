// Where a note may stand on the level screen, and that only one speaks at a time. What a player plays by is never
// covered: the moves, the goals, a boss's health and the line with his next strike, and the score.
//
// The free places are the strip between the board and the score, the side under the goals when the phone is held
// sideways, and the sign with the level at the top. That sign says nothing new during play, so it can spare itself.
const box=x=>{const r=x?.getBoundingClientRect();return r?.width&&r.height?r:null};
const desk=()=>document.querySelector?.('#main>.dk')||null;
export const KEPT='.dk-hud .moves,.dk-hud .goals,.dk-hud .cash-target,.dk-hud .hpbar,.dk-hud .boss-caption,.dk-score';
export const clash=(a,b,slack=1)=>a.left<b.right-slack&&a.right>b.left+slack&&a.top<b.bottom-slack&&a.bottom>b.top+slack;
export const covers=(el,root=desk())=>{const a=box(el);return !!a&&[...root?.querySelectorAll(KEPT)||[]].some(x=>{const b=box(x);return b&&clash(a,b)})};
// Plain numbers in, plain numbers out. Upright it is the row between the two round buttons and above the goals,
// sideways the sign itself, as far down as the moves leave it free: they lie at a slant.
export function signSpot({wide,tab,home,pause,hud,width}){
 if(wide)return tab&&{left:tab.left,right:tab.right,top:tab.top,bottom:Math.min(tab.bottom,(hud?.top??Infinity)-4)};
 return hud&&{left:(home?.right??4)+4,right:(pause?.left??width-4)-4,top:3,bottom:hud.top-4};
}
export function sign(dk=desk()){
 if(!dk)return null;
 const rounds=[...dk.querySelectorAll('.dk-top .dk-round')].map(box).filter(Boolean).sort((a,b)=>a.left-b.left),tops=[...dk.querySelectorAll('.dk-hud .moves,.dk-hud .targets')].map(box).filter(Boolean);
 return signSpot({wide:innerWidth>=innerHeight,tab:box(dk.querySelector('.dk-top .dk-tab')),home:rounds[0],pause:rounds.at(-1),hud:tops.length?{top:Math.min(...tops.map(r=>r.top))}:null,width:innerWidth});
}
// Puts a fixed note on the sign. Words too many for it get smaller, never cut off. False when they still reach down to
// the moves: then it belongs somewhere else.
export function onSign(el,at=sign()){
 if(!at||at.right-at.left<90)return false;
 const room=at.bottom-at.top;
 el.style.maxWidth=Math.floor(at.right-at.left)+'px';el.classList.remove('small');el.classList.toggle('small',el.offsetHeight>room);
 el.style.left=(at.left+at.right)/2+'px';
 // Too tall for the sign it grows upward, away from the moves.
 const over=el.offsetHeight-room,top=Math.max(2,over>0?at.top-over:at.top-over/2);el.style.top=top+'px';
 return top+el.offsetHeight<=at.bottom+4;
}
// What is being said right now. A new note asks here first.
const SAYING='#toast.show,.dk>.mk-tag,.dk>.mk-note,.dk>.bs-say,.dg-slip,.fg-moment';
export const saying=(but='')=>[...document.querySelectorAll(SAYING)].some(x=>!but||!x.matches(but));
