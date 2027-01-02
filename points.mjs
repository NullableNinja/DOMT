// Points you can see: each clear pops its score, and the total rolls up.
import {local} from './numbers.mjs';
const fmt=local;
export const gained=(frame,before)=>Math.max(0,(frame?.state?.score||0)-(before?.score||0));
export const sizeOf=n=>n>=1500?'huge':n>=600?'big':n>=200?'good':'';
// How loud a label is, 0 to 5. A plain three says nothing: the total counts up already. A new power
// carries a small one. In a chain it grows with the step and with the points, and `last` makes sure
// that it never shrinks again. In a fight the number over the boss is the one that counts.
export const LOUD=[0,.4,.46,.56,.7,.86];
export function loudness(frame,n,{show=false,last=0}={}){
 if(!n||!frame?.indices?.length||frame.state?.boss!=null)return 0;
 const chain=frame.chain||1,points=n>=1500?5:n>=600?4:n>=200?2:1;
 if(show)return points;
 if(chain<2)return frame.powerFX?.length?points:(frame.created||[]).some(i=>frame.state.tiles?.[i]?.p)?1:0;
 return Math.max(points,Math.min(5,chain-1),last);
}
// From here on a label may be wider than a piece.
export const BIG=3;
// Slips and praise of the move before make room: for the next swipe, for a power that goes off,
// and for a new slip or a new power in the same place.
function sweep(el){
 if(el.dataset.swept)return;el.dataset.swept=1;
 const end=()=>el.remove(),fade=el.animate?.({opacity:0},{duration:110,easing:'ease-out',fill:'forwards'});
 fade?fade.finished.then(end,end):end();
}
export function sweepPoints(shell,overlay=null){
 for(const el of [...shell?.querySelectorAll('.pts')||[],...overlay?.children||[]])sweep(el);
}
// Where a label hides the least: on the emptied spaces of its own match, away from live pieces and most
// of all from powers. `cells` have burst, `rest` is everything else, each {x,y,w,p} with y downwards.
export function onBurst(cells,rest,box,half=20,tall=10){
 if(!cells.length)return null;
 const w=cells[0].w,mx=cells.reduce((n,c)=>n+c.x,0)/cells.length,my=cells.reduce((n,c)=>n+c.y,0)/cells.length;
 const hides=(q,c)=>Math.max(0,Math.min(q.x+half,c.x+w/2)-Math.max(q.x-half,c.x-w/2))*Math.max(0,Math.min(q.y+tall,c.y+w/2)-Math.max(q.y-tall,c.y-w/2))/w/w;
 const spots=[...cells];for(const c of cells)if(cells.some(d=>Math.abs(d.x-c.x-w)<w*.3&&Math.abs(d.y-c.y)<1))spots.push({x:c.x+w/2,y:c.y});
 let best=null;
 for(const c of spots){
  const q={x:Math.max(half+2,Math.min(box.width-half-2,c.x)),y:Math.max(tall+2,Math.min(box.height-tall-2,c.y))};
  const bad=rest.reduce((n,c)=>n+hides(q,c)*(c.p?4:1),0)+Math.hypot(q.x-mx,q.y-my)/w*.12;
  if(!best||bad<best.bad-1e-9)best={...q,bad};
 }
 return best;
}
let loudest=0;
export function popPoints(frame,before,shell,on=true,spot=null,{show=false}={}){
 const n=gained(frame,before);if((frame.chain||1)<2)loudest=0;
 const loud=loudness(frame,n,{show,last:loudest});
 if(!on||!loud||!shell)return n;
 const box=spot?{}:shell.getBoundingClientRect(),s=frame.state,cells=[],rest=[],hit=new Set(frame.indices),made=new Set((frame.created||[]).filter(i=>s.tiles?.[i]?.p));
 const at=i=>{if(spot){const c=spot(i);if(c){box.width=c.w;box.height=c.h}return c?{i,x:c.x,y:c.y,w:c.size}:null}const r=shell.querySelector('[data-i="'+i+'"]')?.getBoundingClientRect();return r?.width?{i,x:r.left+r.width/2-box.left,y:r.top+r.height/2-box.top,w:r.width}:null};
 for(let i=0;i<(s.mask||[]).length;i++){if(!s.mask[i])continue;const c=at(i);if(c)(hit.has(i)&&!made.has(i)?cells:rest).push({...c,p:!!s.tiles?.[i]?.p})}
 // Four, five and a corner: the label belongs to the power they folded.
 const own=!show&&(frame.chain||1)<2&&!frame.powerFX?.length?rest.find(c=>made.has(c.i)):null;
 if(!own&&!cells.length)return n;
 loudest=Math.max(loudest,show?0:loud);
 const tile=(own||cells[0]).w,chain=frame.chain||1,text='+'+fmt(n),wide=loud>=BIG;
 // A piece is nine tenths of its space. A small label stays inside it.
 let font=LOUD[loud]*tile;if(!wide)font=Math.min(font,tile*.86/(text.length*.6));
 const half=(text.length*.31+(wide&&chain>1?.75:0))*font,el=document.createElement('span');
 const q=own?{x:own.x,y:own.y+tile*.3}:onBurst(cells,rest,box,half,font*.55);
 el.className='pts l'+loud;el.setAttribute('aria-hidden','true');el.innerHTML=text+(wide&&chain>1?'<i>×'+chain+'</i>':'');
 if(own)el.dataset.on=own.i;if(show)el.dataset.stay=1;
 for(const old of shell.querySelectorAll('.pts'))if(!show||Math.hypot(parseFloat(old.style.left)-q.x,parseFloat(old.style.top)-q.y)<tile*1.6)sweep(old);
 el.style.cssText='left:'+q.x+'px;top:'+q.y+'px;font-size:'+font.toFixed(1)+'px;--tilt:'+(own||!wide?0:(frame.indices[0]%2?-1:1)*4)+'deg';
 shell.append(el);setTimeout(()=>el.remove(),show?700:900);
 return n;
}
// The pieces fall and the label goes with them: one on a power falls along, and all are gone at the landing.
export function settlePoints(shell,drops,n,pitch=0){
 for(const el of shell?.querySelectorAll('.pts:not([data-stay])')||[]){
  if(el.dataset.bye)continue;el.dataset.bye=1;
  const end=Math.max(80,drops.land),d=el.dataset.on?drops.list.find(d=>!d.fresh&&!d.gate&&d.i+Math.round(d.y)*n+Math.round(d.x)===+el.dataset.on):null;
  if(d&&pitch)el.animate?.([{translate:'0px 0px'},{translate:(-d.x*pitch).toFixed(1)+'px '+(-d.y*pitch).toFixed(1)+'px'}],{duration:d.time,delay:d.delay,easing:'cubic-bezier(.333,0,.667,.333)',fill:'forwards'});
  const fade=el.animate?.({opacity:0},{duration:80,delay:end-80,fill:'forwards'});
  if(fade)fade.finished.then(()=>el.remove(),()=>el.remove());else setTimeout(()=>el.remove(),end);
 }
}
export const clearPoints=shell=>{for(const el of shell?.querySelectorAll('.pts:not([data-stay])')||[])el.remove()};
const rolling=new WeakMap();
export function rollScore(el,to,on=true){
 if(!el)return;
 const from=rolling.get(el)??Number(el.textContent.replace(/\D/g,''));
 if(!on||from>=to){rolling.set(el,to);el.textContent=fmt(to);return}
 el.dataset.to=to;el.closest('.dk-score')?.classList.add('bump');
 const start=performance.now(),tick=now=>{
  if(!el.isConnected||el.dataset.to!==String(to))return;
  // The first frame can carry a time from just before the start. It must not count below zero.
  const t=Math.min(1,Math.max(0,now-start)/380),v=Math.round(from+(to-from)*(1-(1-t)**3));
  rolling.set(el,v);
  // New digits in the same text node. A new node would restyle the whole line every frame.
  if(el.firstChild)el.firstChild.data=fmt(v);else el.textContent=fmt(v);
  if(t<1)requestAnimationFrame(tick);else el.closest('.dk-score')?.classList.remove('bump');
 };
 requestAnimationFrame(tick);
}
export const scoreSlip=s=>'<div class="pts-slip"><span><small>Score</small><b>'+fmt(s.score)+'</b></span>'+
 (s.spare?'<span><small>'+s.spare.moves+' spare '+(s.spare.moves===1?'move':'moves')+'</small><b>+'+fmt(s.spare.bonus)+'</b></span>':'')+
 (s.personalBest&&!s.first?'<em>New best!</em>':'')+'</div>';

// One word of praise when the whole combo has landed, never the same one twice
// in a row. Long chains and big scores both count.
export const PRAISE=[
 ['Nice!','Sweet!','Neat!','Crisp!'],
 ['Great!','Awesome!','Super!','Sharp!'],
 ['Amazing!','Fantastic!','Brilliant!','Wonderful!'],
 ['Outstanding!','Spectacular!','Incredible!','Magnificent!'],
 ['Unbelievable!','Legendary!','Paper-fect!','Un-fold-gettable!']
];
export function praiseTier(chain,points){
 const byChain=chain>=9?5:chain>=7?4:chain>=6?3:chain>=5?2:0;
 const byPoints=points>=6500?5:points>=4000?4:points>=2500?3:points>=1500?2:points>=1000?1:0;
 return Math.max(byChain,byPoints);
}
let last='';
export function praise(chain,points,pick=Math.random()){
 const tier=praiseTier(chain,points);if(!tier)return null;
 const words=PRAISE[tier-1].filter(w=>w!==last);
 last=words[Math.floor(pick*words.length)];
 return {tier,word:last};
}
export function showPraise(p,points,overlay){
 if(!p||!overlay)return;
 overlay.innerHTML='<span class="praise t'+p.tier+'"><b>'+[...p.word].map((c,i)=>'<i style="--k:'+i+'">'+c+'</i>').join('')+'</b>'+(points?'<small>+'+fmt(points)+'</small>':'')+'</span>';
}
