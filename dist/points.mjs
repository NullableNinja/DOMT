// Points you can see: each clear pops its score, and the total rolls up.
const fmt=n=>n.toLocaleString();
export const gained=(frame,before)=>Math.max(0,(frame?.state?.score||0)-(before?.score||0));
export const sizeOf=n=>n>=1500?'huge':n>=600?'big':n>=200?'good':'';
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
export function popPoints(frame,before,shell,on=true,spot=null){
 const n=gained(frame,before);if(!on||!n||!shell||!frame.indices?.length)return n;
 const box=spot?{left:0,top:0}:shell.getBoundingClientRect();let x=0,y=0,k=0;
 for(const i of frame.indices){
  if(spot){const c=spot(i);if(c){x+=c.x;y+=c.y;k++;box.width=c.w;box.height=c.h}continue}
  const r=shell.querySelector('[data-i="'+i+'"]')?.getBoundingClientRect();
  if(r?.width){x+=r.left+r.width/2;y+=r.top+r.height/2;k++}
 }
 if(!k)return n;
 x=x/k-box.left;y=y/k-box.top;
 // A power that was just folded stays in sight: the slip sits above it, or below it at the top.
 const folded=(frame.created||[]).filter(i=>frame.state.tiles?.[i]?.p);
 const made=spot?folded.map(spot).filter(Boolean).map(c=>({x:c.x,y:c.y,w:c.size})):folded.map(i=>shell.querySelector('[data-i="'+i+'"]')?.getBoundingClientRect()).filter(r=>r?.width)
  .map(r=>({x:r.left+r.width/2-box.left,y:r.top+r.height/2-box.top,w:r.width}));
 const over=(a,b,r,tall)=>Math.abs(a-r.x)<r.w/2+38&&Math.abs(b-r.y)<r.w*tall;
 for(const r of made)if(over(x,y,r,.9))y=r.y<r.w*1.5?r.y+r.w*1.1:r.y-r.w*.95;
 // Keep the slip inside the board, even for an edge match.
 const edge=52,el=document.createElement('span'),size=sizeOf(n);
 el.className='pts '+size;el.setAttribute('aria-hidden','true');el.innerHTML='+'+fmt(n)+(frame.chain>1?'<i>×'+frame.chain+'</i>':'');
 x=Math.max(edge,Math.min(box.width-edge,x));y=Math.max(30,Math.min(box.height-20,y));
 for(const old of shell.querySelectorAll('.pts')){
  const a=parseFloat(old.style.left),b=parseFloat(old.style.top);
  if(Math.abs(a-x)<96&&Math.abs(b-y)<52||made.some(r=>over(a,b,r,.9)))sweep(old);
 }
 el.style.left=x+'px';el.style.top=y+'px';
 el.style.setProperty('--tilt',(frame.indices[0]%2?-1:1)*(size?5:3)+'deg');
 shell.append(el);setTimeout(()=>el.remove(),1000);
 return n;
}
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
 const byChain=chain>=9?5:chain>=7?4:chain>=6?3:chain>=5?2:chain>=4?1:0;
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
