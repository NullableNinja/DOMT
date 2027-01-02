// Points you can see: each clear pops its score, and the total rolls up.
const fmt=n=>n.toLocaleString();
export const gained=(frame,before)=>Math.max(0,(frame?.state?.score||0)-(before?.score||0));
export const sizeOf=n=>n>=1500?'huge':n>=600?'big':n>=200?'good':'';
export function popPoints(frame,before,shell,on=true){
 const n=gained(frame,before);if(!on||!n||!shell||!frame.indices?.length)return n;
 const box=shell.getBoundingClientRect();let x=0,y=0,k=0;
 for(const i of frame.indices){
  const r=shell.querySelector('[data-i="'+i+'"]')?.getBoundingClientRect();
  if(r?.width){x+=r.left+r.width/2;y+=r.top+r.height/2;k++}
 }
 if(!k)return n;
 // Keep the slip inside the board, even for an edge match.
 const edge=52,el=document.createElement('span'),size=sizeOf(n);
 el.className='pts '+size;el.setAttribute('aria-hidden','true');el.innerHTML='+'+fmt(n)+(frame.chain>1?'<i>×'+frame.chain+'</i>':'');
 el.style.left=Math.max(edge,Math.min(box.width-edge,x/k-box.left))+'px';
 el.style.top=Math.max(30,Math.min(box.height-20,y/k-box.top))+'px';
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
