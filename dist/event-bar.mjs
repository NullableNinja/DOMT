// The bar of a running event: what is collected on the left, how far it is to the next prize, that prize on the
// right, and the time left on a small tab. It knows nothing about the event itself, so every event can have one.
// caseweek-ui.mjs fills it for the Case of the Week. It hangs under the top row of the map, and a small one
// stands on the win sheet.
const pct=(n,goal)=>Math.max(0,Math.min(100,100*n/Math.max(1,goal))).toFixed(1);
import {local as fmt} from './numbers.mjs';
const CLOCK='<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6.2" fill="#fff2d4" stroke="currentColor" stroke-width="2"/><path d="M8 4.600V8l2.300 1.700" fill="none" stroke="currentColor" stroke-width="1.800" stroke-linecap="round"/></svg>';
// color: [frame, its edge]. item, prize: pictures. amount: "x1", or "50" for coins. plus: just found, on the small one.
// tag: a short word on the item, like "x3", for anything that makes the collecting count more.
// still: a full one that is not tapped.
// was: where the fill starts from. time: null where there is no room for it.
export function eventBar({color,item,n,goal,prize,amount='',time='',label,small=false,still=false,was=n,plus=0,tag='',full=false,attrs=''}){
 const kind=small||still?'span':'button';
 return '<'+kind+' class="wb'+(small?' small':'')+(full?' full':'')+'" '+(small||still?'role="img" ':'')+attrs+' style="--wb:'+color[0]+';--wbd:'+color[1]+'" aria-label="'+label+'">'+
  '<span class="wb-item" aria-hidden="true">'+item+(plus?'<em>+'+fmt(plus)+(tag?'<strong class="wb-tag">'+tag+'</strong>':'')+'</em>':tag?'<strong class="wb-tag">'+tag+'</strong>':'')+'</span>'+
  '<span class="wb-trough cw-rail" aria-hidden="true"><i style="--was:'+pct(was,goal)+'%;--now:'+pct(n,goal)+'%"></i><b>'+(full?'Done':fmt(n)+'/'+fmt(goal))+'</b></span>'+
  (prize?'<span class="wb-prize" aria-hidden="true">'+prize+(amount?'<em>'+amount+'</em>':'')+'</span>':'')+
  (time?'<span class="wb-time" aria-hidden="true">'+CLOCK+time+'</span>':'')+'</'+kind+'>';
}
// Calm words: whole days, and hours only on the last day. `end` is the first moment after the event.
export function timeLeft(end,now=new Date()){
 const day=d=>Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5,days=Math.round(day(end)-day(now));
 if(days>1)return days+' days';
 const hours=Math.max(1,Math.ceil((end-now)/36e5));
 return hours+(hours===1?' hour':' hours');
}

/* ---- After a level ---- */
const FILL=520,FLY=460,SHOW=820;
// A word that rises from one end of the bar.
const rise=(el,from,text)=>{const a=from.getBoundingClientRect(),b=el.getBoundingClientRect(),i=document.createElement('strong');i.className='wb-rise';i.setAttribute('aria-hidden','true');i.textContent=text;i.style.left=(a.left+a.width/2-b.left)+'px';el.append(i);const x=i.animate([{transform:'translate(-50%,10px) scale(.5)',opacity:0},{transform:'translate(-50%,-14px) scale(1.15)',opacity:1,offset:.25},{transform:'translate(-50%,-20px)',opacity:1,offset:.7},{transform:'translate(-50%,-34px)',opacity:0}],{duration:900,easing:'ease-out',fill:'both'});x.onfinish=x.oncancel=()=>i.remove()};
const sparks=()=>'<span class="wb-sparks">'+[0,1,2,3,4,5,6].map(k=>'<i style="--a:'+(k*51+12)+'deg;--far:'+(34+k%3*9)+'px;--w:'+k%3*50+'ms"></i>').join('')+'</span>';
// steps: what the bar showed and shows now, one entry for each prize on the way: {from, to, goal, prize, amount}.
// Each but the last ends full, and has its little show then: the trough lit, sparks, what was won rising from the
// prize, and `paid(slot, step)` for whoever lets coins fly from there. gain: what is said where the items arrive,
// like "+9", or {found, tag, total} when it is multiplied first: then the number jumps before the bar fills.
// Whatever happens, the bar ends as it was drawn.
// It stands at the old count from the start, and `start` is called when the way is clear.
export function playBar(root,steps,{item,from=()=>null,start=f=>f(),gain='',paid=()=>{},moving=true,sound=()=>{},tick=()=>{},buzz=()=>{}}={}){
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
 if(gain?.total)t=multiply(el,gain,t,at,{sound,buzz,tick});
 else if(gain)at(t-40,()=>rise(el,left,gain));
 steps.forEach((s,k)=>{
  const last=k===steps.length-1,ms=Math.max(240,Math.round(FILL/Math.sqrt(steps.length)));
  at(t,()=>{if(k)show(s);fill.style.setProperty('--now',pct(s.to,s.goal)+'%');
   fill.animate([{transform:'translateX('+(pct(s.from,s.goal)-100)+'%)'},{transform:'translateX('+(pct(s.to,s.goal)-100)+'%)'}],{duration:ms,easing:'cubic-bezier(.3,.7,.4,1)'});
   const n=Math.min(6,s.to-s.from);for(let j=1;j<=n;j++)at(ms*j/n,()=>{put(Math.round(s.from+(s.to-s.from)*j/n),s.goal);tick(j/n)})});
  t+=ms+60;
  if(last)return;
  // Full. One light runs over the whole bar, the prize glows and throws sparks, and what it is rises from it.
  at(t,()=>{sound('goal');buzz(20);el.classList.add('won');slot?.insertAdjacentHTML('beforeend',sparks());slot?.animate([{transform:'none'},{transform:'scale(1.32) rotate(-6deg)',offset:.22},{transform:'scale(1.16)',offset:.75},{transform:'scale(.3) translateY(14px)',opacity:0}],{duration:SHOW,easing:'ease-out',fill:'forwards'});
   if(slot)rise(el,slot,'+'+(s.amount||'x1').replace(/^x/,''));});
  // The word is read first, then the coins go.
  at(t+260,()=>{if(slot)paid(slot,s)});
  at(t+SHOW,()=>{el.classList.remove('won');slot?.getAnimations().forEach(x=>x.cancel());show(steps[k+1]);slot?.animate([{transform:'translateX(46px)',opacity:0},{transform:'translateX(-4px)',opacity:1,offset:.75},{transform:'none'}],{duration:280,easing:'ease-out'})});
  t+=SHOW+200;
 });
 at(t,()=>{fill.style.setProperty('--now',end.now);text.textContent=end.text;if(slot&&end.prize!==undefined&&slot.innerHTML!==end.prize)slot.innerHTML=end.prize});
 });
}
// "+50", a tag lands beside it, and it is "+150". Short, and gone before the bar is full.
const COUNT=300,HOLD=420;
function multiply(el,{found,tag,total},t,at,{sound,buzz,tick}){
 let n,mark;
 at(t,()=>{el.insertAdjacentHTML('beforeend','<span class="wb-gain" aria-hidden="true"><b>+'+fmt(found)+'</b></span>');n=el.querySelector('.wb-gain');n.animate([{transform:'translateY(12px) scale(.5)',opacity:0},{transform:'none',opacity:1}],{duration:160,easing:'ease-out'})});
 at(t+260,()=>{n.insertAdjacentHTML('beforeend','<strong class="wb-tag">'+tag+'</strong>');mark=n.lastElementChild;mark.animate([{transform:'scale(2.6) rotate(-16deg)',opacity:0},{transform:'scale(.92) rotate(3deg)',opacity:1,offset:.6},{transform:'none'}],{duration:240,easing:'ease-out'});sound('stamp');buzz(16)});
 const from=t+520;for(let j=1;j<=8;j++)at(from+COUNT*j/8,()=>{n.firstElementChild.textContent='+'+fmt(Math.round(found+(total-found)*j/8));tick(j/8)});
 at(from+COUNT,()=>n.firstElementChild.animate([{transform:'scale(1.3)'},{transform:'none'}],{duration:200,easing:'ease-out'}));
 at(from+COUNT+HOLD,()=>{const x=n.animate([{opacity:1},{transform:'translateY(14px) scale(.7)',opacity:0}],{duration:200,fill:'forwards'});x.onfinish=x.oncancel=()=>n.remove()});
 return from+COUNT+HOLD-120;
}
