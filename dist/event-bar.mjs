// The bar of a running event: what is collected on the left, how far it is to the next prize, that prize on the
// right, and the time left on a small tab. It knows nothing about the event itself, so every event can have one.
// caseweek-ui.mjs fills it for the Case of the Week. It hangs under the top row of the map, and a small one
// stands on the win sheet.
const pct=(n,goal)=>Math.max(0,Math.min(100,100*n/Math.max(1,goal))).toFixed(1);
import {local as fmt} from './numbers.mjs';
const CLOCK='<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6.2" fill="#fff2d4" stroke="currentColor" stroke-width="2"/><path d="M8 4.600V8l2.300 1.700" fill="none" stroke="currentColor" stroke-width="1.800" stroke-linecap="round"/></svg>';
// color: [frame, its edge]. item, prize: pictures. amount: "x1", or "50" for coins. plus: just found, on the small one.
// was: where the fill starts from. time: null where there is no room for it.
export function eventBar({color,item,n,goal,prize,amount='',time='',label,small=false,was=n,plus=0,full=false,attrs=''}){
 const tag=small?'span':'button';
 return '<'+tag+' class="wb'+(small?' small':'')+(full?' full':'')+'" '+(small?'role="img" ':'')+attrs+' style="--wb:'+color[0]+';--wbd:'+color[1]+'" aria-label="'+label+'">'+
  '<span class="wb-item" aria-hidden="true">'+item+(plus?'<em>+'+fmt(plus)+'</em>':'')+'</span>'+
  '<span class="wb-trough cw-rail" aria-hidden="true"><i style="--was:'+pct(was,goal)+'%;--now:'+pct(n,goal)+'%"></i><b>'+(full?'Done':fmt(n)+'/'+fmt(goal))+'</b></span>'+
  (prize?'<span class="wb-prize" aria-hidden="true">'+prize+(amount?'<em>'+amount+'</em>':'')+'</span>':'')+
  (time?'<span class="wb-time" aria-hidden="true">'+CLOCK+time+'</span>':'')+'</'+tag+'>';
}
// Calm words: whole days, and hours only on the last day. `end` is the first moment after the event.
export function timeLeft(end,now=new Date()){
 const day=d=>Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5,days=Math.round(day(end)-day(now));
 if(days>1)return days+' days';
 const hours=Math.max(1,Math.ceil((end-now)/36e5));
 return hours+(hours===1?' hour':' hours');
}

/* ---- After a level ---- */
const FILL=520,FLY=460;
// steps: what the bar showed and shows now, one entry for each prize on the way: {from, to, goal, prize, amount}.
// Each but the last ends full. Whatever happens, the bar ends as it was drawn.
// It stands at the old count from the start, and `start` is called when the way is clear.
export function playBar(root,steps,{item,from=()=>null,start=f=>f(),moving=true,sound=()=>{},tick=()=>{},buzz=()=>{}}={}){
 const el=root.querySelector('.wb:not(.small)');if(!el||!steps.length)return;
 const fill=el.querySelector('.wb-trough i'),text=el.querySelector('.wb-trough b'),slot=el.querySelector('.wb-prize'),left=el.querySelector('.wb-item'),end={now:fill.style.getPropertyValue('--now'),text:text.textContent,prize:slot?.innerHTML};
 if(!moving||!el.animate)return;
 const put=(n,goal)=>{text.textContent=fmt(n)+'/'+fmt(goal)},live=()=>el.isConnected,at=(ms,f)=>setTimeout(()=>{if(live())f()},ms);
 const show=s=>{fill.style.setProperty('--now',pct(s.from,s.goal)+'%');put(s.from,s.goal);if(slot&&s.prize)slot.innerHTML=s.prize+(s.amount?'<em>'+s.amount+'</em>':'')};
 show(steps[0]);
 start(()=>{if(!live())return;
 // The items come first. A handful is enough for any number.
 const a=from()?.getBoundingClientRect(),b=left.getBoundingClientRect(),many=Math.min(6,Math.max(1,steps.reduce((n,s)=>n+s.to-s.from,0)));let t=120;
 if(a?.width)for(let k=0;k<many;k++){
  const x=a.left+a.width/2,y=a.top+a.height/2,dx=b.left+b.width/2-x,dy=b.top+b.height/2-y,i=document.createElement('i');i.className='wb-fly';i.innerHTML=item;i.style.cssText='left:'+(x-17)+'px;top:'+(y-17)+'px';document.body.append(i);
  const side=(k%2?1:-1)*(18+k*6),fly=i.animate([{transform:'scale(.3)',opacity:0},{transform:'translate('+side+'px,-26px) scale(1.15)',opacity:1,offset:.28},{transform:'translate('+dx+'px,'+dy+'px) scale(.8)',opacity:1}],{duration:FLY,delay:t+k*60,easing:'cubic-bezier(.45,0,.7,1)',fill:'both'});
  fly.onfinish=fly.oncancel=()=>i.remove();
  at(t+k*60+FLY,()=>{left.animate([{transform:'scale(1.16)'},{transform:'none'}],{duration:170,easing:'ease-out'});tick(k/many)});
 }
 t+=a?.width?FLY+40:0;
 steps.forEach((s,k)=>{
  const last=k===steps.length-1,ms=Math.max(240,Math.round(FILL/Math.sqrt(steps.length)));
  at(t,()=>{if(k)show(s);fill.style.setProperty('--now',pct(s.to,s.goal)+'%');
   fill.animate([{transform:'translateX('+(pct(s.from,s.goal)-100)+'%)'},{transform:'translateX('+(pct(s.to,s.goal)-100)+'%)'}],{duration:ms,easing:'cubic-bezier(.3,.7,.4,1)'});
   const n=Math.min(6,s.to-s.from);for(let j=1;j<=n;j++)at(ms*j/n,()=>{put(Math.round(s.from+(s.to-s.from)*j/n),s.goal);tick(j/n)})});
  t+=ms+60;
  if(last)return;
  // Full: the prize jumps out of its end, a stamp falls on it, and the next one slides in.
  at(t,()=>{sound('goal');buzz(20);el.classList.add('won');slot?.animate([{transform:'none'},{transform:'translateY(-7px) scale(1.5) rotate(-6deg)',offset:.35},{transform:'scale(1.2)',offset:.7},{transform:'scale(.2) translateY(20px)',opacity:0}],{duration:620,easing:'ease-out',fill:'forwards'});
   slot?.insertAdjacentHTML('afterend','<strong class="wb-stamp" aria-hidden="true">✓</strong>')});
  at(t+620,()=>{el.classList.remove('won');el.querySelector('.wb-stamp')?.remove();slot?.getAnimations().forEach(x=>x.cancel());show(steps[k+1]);slot?.animate([{transform:'translateX(46px)',opacity:0},{transform:'translateX(-4px)',opacity:1,offset:.75},{transform:'none'}],{duration:280,easing:'ease-out'})});
  t+=780;
 });
 at(t,()=>{fill.style.setProperty('--now',end.now);text.textContent=end.text;if(slot&&end.prize!==undefined&&slot.innerHTML!==end.prize)slot.innerHTML=end.prize});
 });
}
