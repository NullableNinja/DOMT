// Coins that feel like coins. Wherever some are earned they burst out of their source, spin, and fly in a loose
// stream to the purse: it gives a little at each landing, the number climbs with them and the clinks rise.
// Spending is the same the other way round, short and quiet. One function for every place.
//
// Nothing here owns money. The sum is saved before, the number ends at what it is told, and any tap ends the show.
// Each coin is two elements that only move, turn and fade, so the browser draws them without the page's help.
import {stripURL,VIEWS} from './coin-face.mjs';
import {local} from './numbers.mjs';
export const MOST=24,LONGEST=900,SPENT=380;
// How many coins stand for n, when each leaves and lands, and whether the purse glows.
export function coinPlan(n,spend=false){
 n=Math.max(0,Math.floor(n));
 const many=spend?Math.min(n,n<100?3:n<400?5:7):n<=20?Math.min(n,1+Math.ceil(n/4)):n<100?8+Math.round((n-21)/13):Math.min(MOST,18+Math.floor((n-100)/50));
 const all=spend?SPENT:LONGEST-20,fly=spend?270:n<=20?520:500,gap=many>1?Math.min(spend?34:62,(all-fly)/(many-1)):0;
 return {many,fly,leaves:Array.from({length:many},(_,k)=>Math.round(k*gap)),lands:Array.from({length:many},(_,k)=>Math.round(k*gap+fly)),glow:!spend&&n>=100};
}
// What the number says after the k-th landing: never more than the sum, and the sum with the last.
export const stepAt=(from,to,k,many)=>k>=many-1?to:Math.round(from+(to-from)*(k+1)/many);
const fixed=n=>n.toFixed(1);
const part=(cls,x,y,size)=>{const el=document.createElement('i');el.className=cls;el.setAttribute('aria-hidden','true');el.style.cssText='left:'+fixed(x-size/2)+'px;top:'+fixed(y-size/2)+'px;width:'+size+'px;height:'+size+'px';document.body.append(el);return el};
const gone=(a,el)=>{a.onfinish=a.oncancel=()=>el.remove()};
// One coin from a point to another, by way of a little jump. Every one turns a bit differently.
// size: at the start. small: how much of it is left at the end. shadow: {x, y} is where it lifts off from, and its
// shadow stays on that ground. trail: how many sparks follow it. Gives back everything it put on the page.
export function flyCoin(x0,y0,x1,y1,{delay=0,ms=500,size=26,small=.72,jump=46,k=0,quiet=false,shadow=false,trail=0}={}){
 const r=x=>{const s=Math.sin((k+1)*x)*43758.5;return s-Math.floor(s)},dx=x1-x0,dy=y1-y0,side=(r(12.9)*2-1)*jump,up=-(.35+.65*r(78.2))*jump,sway=(r(39.4)*2-1)*Math.min(44,Math.hypot(dx,dy)*.16),out=[];
 const at=(x,y,s)=>'translate3d('+fixed(x)+'px,'+fixed(y)+'px,0) scale('+s.toFixed(2)+')',mid=(1+small)/2;
 const way=(big,seen=1)=>[{transform:at(0,0,.3*big),opacity:0,easing:'cubic-bezier(.15,.8,.4,1)'},{opacity:seen,offset:.08},{transform:at(side,up,1.12*big),offset:.34,easing:'cubic-bezier(.5,0,.9,.6)'},{transform:at(side*.45+dx*.45+sway,up*.5+dy*.42,mid*big),offset:.7,easing:'cubic-bezier(.3,.2,.8,1)'},{transform:at(dx,dy,small*big),opacity:seen}];
 const time={duration:ms,delay,fill:'both'};
 if(shadow){const s=part('cs-shade',x0,y0+size*.34,size);out.push(s);gone(s.animate([{transform:at(0,0,.4),opacity:0},{transform:at(side*.5,0,1),opacity:.5,offset:.16},{transform:at(side+dx*.05,dy*.03,.72),opacity:.3,offset:.4},{transform:at(side+dx*.3,dy*.3,.5),opacity:0,offset:.66},{transform:at(side+dx*.3,dy*.3,.5),opacity:0}],time),s)}
 for(let j=1;j<=trail;j++){const s=part('cs-spark'+(j%2?'':' b'),x0,y0,size*.2);out.push(s);gone(s.animate(way(1.2-.25*j,.9),{...time,delay:delay+j*46}),s)}
 const el=part('cs',x0,y0,size);el.innerHTML='<b></b>';const coin=el.firstChild;coin.style.backgroundImage=stripURL();out.push(el);
 // From view to view. Half a turn is all eight of them.
 const back=r(5.1)<.5,half=quiet?300:230+r(3.3)*110;
 coin.animate([{transform:'translateX('+(back?-100:0)+'%)'},{transform:'translateX('+(back?0:-100)+'%)'}],{duration:half,delay:delay-half,iterations:Math.ceil(ms/half)+2,iterationStart:Math.floor(r(7.7)*VIEWS)/VIEWS,easing:'steps('+VIEWS+')',fill:'both'});
 gone(el.animate(way(1),time),el);
 return out;
}
const middle=r=>[r.left+r.width/2,r.top+r.height/2],rectOf=x=>x?.getBoundingClientRect?x.getBoundingClientRect():x;
let running=null;
// from, to: an element, or a rectangle that was measured before the page changed. n: how many coins it is about.
// number: {el, from, to, text} climbs with the landings, and `to` may be a function that knows the sum. Leave it out where something else counts.
// aim(): where `to` will stand, when it is still on its way in itself. Asked when the coins set off.
// at: wait this long first. Gives back when the last one has landed, in milliseconds, or 0 when nothing flies.
export function showCoins({from,to,n,number=null,aim=null,at=0,spend=false,moving=true,clink=()=>{},buzz=()=>{}}){
 endCoins();
 const a=rectOf(from),b=rectOf(to),p=coinPlan(n,spend),sum=()=>typeof number.to==='function'?number.to():number.to,write=x=>{if(number?.el.isConnected)number.el.textContent=(number.text||local)(x)};
 if(!moving||!p.many||!a?.width||!b?.width||!document.body.animate){if(number)write(sum());return 0}
 let [x0,y0]=middle(a),[x1,y1]=middle(b);const out=[],timers=[],purse=to?.animate?to:null,ms=at+p.lands.at(-1);let last=-1e9;
 const end=()=>{
  if(running!==end)return;running=null;timers.forEach(clearTimeout);for(const el of out)el.remove();removeEventListener('pointerdown',end,true);removeEventListener('keydown',end,true);if(number)write(sum());
 };
 const later=(t,f)=>timers.push(setTimeout(f,t));running=end;
 if(number)write(number.from);
 later(at,()=>{
  if(at){[x0,y0]=middle(rectOf(from));[x1,y1]=middle(aim?.()||rectOf(to))}
  // Several sources side by side throw from their whole width.
  p.leaves.forEach((t,k)=>{const w=Math.min(a.width*.5,90),s=Math.sin(k*91.7)*w/2;out.push(...flyCoin(x0+(spend?0:s),y0,x1+(spend?s*.3:0),y1,{delay:t,ms:p.fly,k,quiet:spend,size:spend?22:p.glow?30:26,jump:spend?22:p.glow?74:n>20?60:44}))});
  // The purse gives when they go out, and once more with every one that comes in.
  if(spend)purse?.animate([{transform:'scale(.94)'},{transform:'none'}],{duration:200,easing:'ease-out'});
 });
 p.lands.forEach((t,k)=>later(at+t,()=>{
  if(number)write(stepAt(number.from,sum(),k,p.many));
  if(spend){if(!k)clink(0);return}
  purse?.animate([{transform:'scale(1.1)'},{transform:'none'}],{duration:130,easing:'ease-out'});
  // Ears need a moment between two of them.
  const now=at+t;if(now-last>=48||k===p.many-1){last=now;clink(p.many>1?k/(p.many-1):0)}
  if(k===p.many-1){buzz(n>=100?[12,24,18]:10);if(p.glow){const g=document.createElement('i');g.className='cs-glow';g.style.cssText='left:'+fixed(x1)+'px;top:'+fixed(y1)+'px';document.body.append(g);const fade=g.animate([{transform:'scale(.4)',opacity:0},{transform:'scale(1)',opacity:.9,offset:.3},{transform:'scale(1.35)',opacity:0}],{duration:420,easing:'ease-out'});fade.onfinish=fade.oncancel=()=>g.remove()}}
 }));
 later(ms+20,end);
 addEventListener('pointerdown',end,true);addEventListener('keydown',end,true);
 return ms;
}
export const endCoins=()=>running?.();
export const coinsFly=()=>!!running;

/* ---- The fountain after a win ---- */
// Every spare move is worth one coin. When the spare powers go off, big coins leap out of them and stream up into
// the card with the sum. The number is the true one, however many coins fly for it.
export const fountainOf=pay=>pay<4?Math.max(0,pay):Math.min(16,Math.max(5,Math.ceil(pay*1.2)));
// waves: how many powers each explosion of the show has. Gives back how many coins leap out of each.
export function shareOut(many,waves){
 let left=many,all=waves.reduce((a,b)=>a+b,0);
 return waves.map(n=>{const mine=all?Math.min(left,Math.ceil(left*n/all)):0;left-=mine;all-=n;return mine});
}
const RISE=680;
// card: the element with the sum, number: {el, text}. burst(points, n) lets n coins leap out of points {x, y, wait}.
// end() puts everything right at once.
export function createFountain({card,icon,number,pay,many=fountainOf(pay),size=44,clink=()=>{},buzz=()=>{}}){
 const out=new Set(),timers=new Set();let flown=0,landed=0,over=false,home=null;
 const write=x=>{if(number?.isConnected)number.textContent=local(x)};write(0);
 return {
  burst(points,n){
   if(over||!points.length)return;home??=icon.getBoundingClientRect();const [x1,y1]=middle(home);
   for(let j=0;j<n&&flown<many;j++){
    const p=points[j%points.length],wait=(p.wait||0)+Math.floor(j/points.length)*70+j%points.length*18,k=flown++;
    for(const el of flyCoin(p.x,p.y,x1,y1,{delay:wait,ms:RISE,size,small:Math.min(.62,home.width/size),jump:size*1.5,k,shadow:true,trail:2}))out.add(el);
    const t=setTimeout(()=>{timers.delete(t);if(over)return;landed++;write(Math.round(pay*landed/many));clink(many>1?(landed-1)/(many-1):1);if(landed===many)buzz(14);
     icon.animate([{transform:'scale(1.22)'},{transform:'none'}],{duration:150,easing:'ease-out'});number?.animate([{transform:'scale(1.16)'},{transform:'none'}],{duration:150,easing:'ease-out'})},wait+RISE);timers.add(t);
   }
  },
  // Whatever did not leap yet does so now, from the last place.
  get left(){return many-flown},
  end(){if(over)return;over=true;timers.forEach(clearTimeout);for(const el of out)el.remove();write(pay)}
 };
}

/* ---- A glint on a purse at rest ---- */
// One sweep now and then, and nothing at all in between: no frame is drawn while it waits.
export function glintNow(purse){
 if(!purse?.animate)return;
 const i=document.createElement('i');i.className='cs-shine';i.setAttribute('aria-hidden','true');i.innerHTML='<b></b>';purse.append(i);
 const a=i.firstChild.animate([{transform:'translateX(-130%) skewX(-18deg)'},{transform:'translateX(230%) skewX(-18deg)'}],{duration:620,easing:'ease-in-out'});a.onfinish=a.oncancel=()=>i.remove();
}
export function keepGlint(purse,ok,wait=()=>9000+Math.random()*7000){
 const next=()=>setTimeout(()=>{if(ok())glintNow(purse());next()},wait());next();
}
