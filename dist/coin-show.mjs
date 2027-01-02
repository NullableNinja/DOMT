// Coins that feel like coins. Wherever some are earned they burst out of their source, spin, and fly in a loose
// stream to the purse: it gives a little at each landing, the number climbs with them and the clinks rise.
// Spending is the same the other way round, short and quiet. One function for every place.
//
// Nothing here owns money. The sum is saved before, the number ends at what it is told, and any tap ends the show.
// Each coin is two elements that only move, turn and fade, so the browser draws them without the page's help.
import {coinArt} from './cashart.mjs';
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
const face=(()=>{let url;return ()=>url??='url("data:image/svg+xml,'+encodeURIComponent(coinArt().replace(/<svg(?![^>]*xmlns)/,'<svg xmlns="http://www.w3.org/2000/svg"'))+'")'})();
const fixed=n=>n.toFixed(1);
// One coin from a point to another, by way of a little jump. It starts turned a bit differently every time.
export function flyCoin(x0,y0,x1,y1,{delay=0,ms=500,size=26,jump=46,k=0,quiet=false}={}){
 const el=document.createElement('i');el.className='cs';el.setAttribute('aria-hidden','true');el.innerHTML='<b></b>';
 el.style.cssText='left:'+fixed(x0-size/2)+'px;top:'+fixed(y0-size/2)+'px;width:'+size+'px;height:'+size+'px';const coin=el.firstChild;coin.style.backgroundImage=face();document.body.append(el);
 const r=x=>{const s=Math.sin((k+1)*x)*43758.5;return s-Math.floor(s)},dx=x1-x0,dy=y1-y0,side=(r(12.9)*2-1)*jump,up=-(.35+.65*r(78.2))*jump,sway=(r(39.4)*2-1)*Math.min(44,Math.hypot(dx,dy)*.16);
 const at=(x,y,s)=>'translate3d('+fixed(x)+'px,'+fixed(y)+'px,0) scale('+s+')';
 const path=el.animate([{transform:at(0,0,.3),opacity:0,easing:'cubic-bezier(.15,.8,.4,1)'},{opacity:1,offset:.08},{transform:at(side,up,1.12),offset:.34,easing:'cubic-bezier(.5,0,.9,.6)'},{transform:at(side*.45+dx*.45+sway,up*.5+dy*.42,1),offset:.7,easing:'cubic-bezier(.3,.2,.8,1)'},{transform:at(dx,dy,.72),opacity:1}],{duration:ms,delay,fill:'both'});
 const turns=(r(5.1)<.5?-1:1)*(quiet?360:540+360*Math.round(r(3.3))),from=r(7.7)*60;
 coin.animate([{transform:'rotateY('+fixed(from)+'deg)'},{transform:'rotateY('+turns+'deg)'}],{duration:ms,delay,fill:'both'});
 path.onfinish=path.oncancel=()=>el.remove();
 return el;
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
  p.leaves.forEach((t,k)=>{const w=Math.min(a.width*.5,90),s=Math.sin(k*91.7)*w/2;out.push(flyCoin(x0+(spend?0:s),y0,x1+(spend?s*.3:0),y1,{delay:t,ms:p.fly,k,quiet:spend,size:spend?22:p.glow?30:26,jump:spend?22:p.glow?74:n>20?60:44}))});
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
