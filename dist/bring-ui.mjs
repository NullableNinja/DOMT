// Draws the Bring along tray and runs it. The rules and the prices are in bring.mjs and catalog.mjs.
// Picks live only in the open tray. Nothing is paid or written down until the level starts.
import {comma} from './numbers.mjs';
import {gem} from './art.mjs';
import {outlined} from './outline.mjs';
import {coinArt} from './cashart.mjs';
import {BRING} from './catalog.mjs';
import {ordinary} from './spend.mjs';
import {roomFor} from './ladder.mjs';
import {minutesLeft} from './cocoa.mjs';
import {bringOpen,ownedOf,priceOf,onBoard,canBring,canPick,canReach,costOf,nextTry,bringAlong} from './bring.mjs';

const NAMES={row:['Rocket','Clears a row'],bomb:['Popper','Clears a square'],prism:['Confetti','Clears one color']};
const FROM={streak:'Streak',both:'Streak + cocoa',cocoa:'Cocoa',help:'From Pip',mine:'Packed'};
const fmt=comma;
const bag='<svg class="br-bag" viewBox="0 0 60 60" aria-hidden="true">'+outlined('<g transform="rotate(14 38 22)"><path d="M38 2q9 8 7 24H31Q29 10 38 2z" fill="#fff2d4"/><path d="M38 2q5 4 6.400 10H31.600Q33 6 38 2z" fill="#ff5a52"/><circle cx="38" cy="17" r="3.600" fill="#1f7fb8"/></g><path d="M9 25h42l-3 30a3 3 0 0 1-3 3H15a3 3 0 0 1-3-3z" fill="#8a4f16"/><path d="M9 22h42l-3 30a3 3 0 0 1-3 3H15a3 3 0 0 1-3-3z" fill="#e8a13c"/><path d="M9 22l5-4 5 4 5-4 6 4 5-4 6 4 5-4 5 4-.7 6H9.700z" fill="#ffd07a"/><path d="M30 31l2.600 5.300 5.900.8-4.300 4.100 1 5.800-5.200-2.800-5.200 2.800 1-5.800-4.300-4.100 5.900-.8z" fill="#fff8ea"/>',1.9)+'</svg>';
const place=(s,[id,from])=>'<li class="'+from+'">'+gem(Math.max(0,BRING.indexOf(id)),id)+'<small>'+FROM[from]+'</small></li>';
const choice=(s,b,picks,id)=>{
 const on=picks.includes(id),own=ownedOf(s,id),have=onBoard(b).some(([k,from])=>k===id&&from==='mine'),free=on||canPick(s,b,picks,id),[name,does]=NAMES[id],cost=priceOf(id);
 return '<button class="br-pick'+(on?' on':'')+'" data-action="bring-pick" data-id="'+id+'" aria-pressed="'+on+'" aria-label="'+name+'. '+does+'. '+(own?own+' in your desk':cost+' coins')+'"'+(free?'':' disabled')+'>'+gem(BRING.indexOf(id),id)+'<b>'+name+'</b><small>'+does+'</small>'+
  '<em class="'+(own||have?'':'buy')+'">'+(on||have?'✓ Packed':own?'You have '+own:coinArt()+cost)+'</em></button>';
};
export function bringSheet(s,b,picks=[]){
 const now=onBoard(b),mine=picks.map(id=>[id,'mine']),cost=costOf(s,picks),open=roomFor(b)-mine.length;
 const active=[b.cocoa&&minutesLeft(s)?'Cocoa · '+minutesLeft(s)+' min left':'',b.superConfetti?'Super Confetti is on':''].filter(Boolean);
 return '<div class="br-sheet"><div class="br-head"><h2>Bring along</h2><span class="br-purse" aria-label="'+fmt(s.coins)+' coins">'+coinArt()+fmt(s.coins)+'</span></div>'+
  '<p>Up to two to start level '+fmt(b.level)+'.</p>'+
  '<ol class="br-places" aria-label="On the board at the start">'+[...now,...mine].map(x=>place(s,x)).join('')+'<li class="empty"><span></span><small>Empty</small></li>'.repeat(Math.max(0,open))+'</ol>'+
  (active.length?'<p class="br-active">'+active.join('<br>')+'</p>':'')+
  '<div class="br-list">'+BRING.map(id=>choice(s,b,picks,id)).join('')+'</div>'+
  (picks.length?'<button class="primary br-go" data-action="bring-go">Play'+(cost?'<span>'+coinArt()+cost+'</span>':'')+'</button>':'<button class="secondary br-go" data-action="close">Not this time</button>')+'</div>';
}
// In the crew row before the first move, in the corner the extra moves use later.
export const bringChip=(s,b,tip)=>canBring(s,b)&&canReach(s)?'<button class="dk-more br-chip" data-action="bring" aria-label="Bring a power-up along">'+bag+'<small>Bring</small>'+(tip?'<span class="br-tip">New: pack a power-up!</span>':'')+'</button>':'';
// On the loss sheet. Cards before a level do not have it: the button is right behind them.
export const bringRow=(s,b)=>bringOpen(s)&&ordinary(s,b)&&canReach(s)&&roomFor(b)>0?'<button class="hp-offer br-row" data-action="bring">'+bag+'<span><b>Bring along</b><small>Start with a power-up</small></span><em>›</em></button>':'';

// `g` lends the few things that belong to app.mjs.
export function createBring(g){
 let picks=[],told=false;
 const save=()=>g.save(),lost=()=>g.state()?.status==='lost',board=()=>lost()?nextTry(save(),g.state()):g.state();
 const allowed=()=>{const b=board();return !!b&&bringOpen(save())&&ordinary(save(),g.state())&&b.status==='playing'&&!b.turn&&roomFor(b)>0};
 function draw(focus){
  const root=document.querySelector('#modal .br-sheet');if(!root)return;
  root.outerHTML=bringSheet(save(),board(),picks);
  document.querySelector('#modal '+focus)?.focus({preventScroll:true});
 }
 return {
  act(a,data){
   if(a==='bring'){
    if(!allowed())return true;
    picks=[];seen();g.over(bringSheet(save(),board(),picks),'br-dialog',lost());
   }else if(a==='bring-pick'){
    const id=data.id,at=picks.indexOf(id);
    if(at>=0)picks.splice(at,1);else if(canPick(save(),board(),picks,id))picks.push(id);
    draw('[data-id="'+id+'"]');
   }else if(a==='bring-go'){
    if(!picks.length||!allowed())return true;
    // Emptied first, so a second tap has nothing left to pay for.
    const list=picks,again=lost();picks=[];
    if(again)g.retry();
    const s=save(),b=g.state(),coins=s.coins,spots=bringAlong(s,b,list);
    g.persist();g.redraw();
    if(!again)g.start();
    if(!spots){g.toast('No room on this board. Nothing was used.');return true}
    for(const i of spots)document.querySelector('#board [data-i="'+i+'"]')?.classList.add('gifted');
    g.sound('gift');g.buzz(15);
    if(s.coins<coins)document.getElementById('announcer').textContent=coins-s.coins+' coins spent.';
   }else return false;
   return true;
  },
  // The label stays until the tray is opened or the first move is made. A level with something
  // of its own to teach goes first: there the button comes without its label.
  chip(b,lesson){
   const s=save(),tip=!lesson&&!s.seen?.bring;
   const html=bringChip(s,b,tip);if(html&&tip)told=true;
   return html;
  },
  row:b=>bringRow(save(),b),
  // The first move is being played.
  gone(){const el=document.querySelector('.br-chip');if(!el)return;
   // Hidden behind another tag all along, it has not been read. It comes back on the next level.
   if(told&&el.querySelector('.br-tip')?.offsetWidth)seen();
   el.remove()}
 };
 function seen(){told=false;(save().seen??={}).bring=true}
}
