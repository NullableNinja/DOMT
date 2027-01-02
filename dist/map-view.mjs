// Scrolls the storybook map. Only the storeys near the screen exist, everything hangs from
// the ground up, and positions are kept in storeys so a resize or a new floor moves nothing.
import {nextStop} from './stops.mjs';
import {SLOTS,BOSS,TOP,HALF,placeOf,worldAt,worldOf,heightOf,pipAt,inkOf,inkEdge,pageFor,storeyHTML,roofHTML,count} from './map.mjs';

const MOST=4000; // Storeys in one building. Past that, browsers run out of scroll height.
const PER=SLOTS.length;
// Kept between visits to Home: the height in view, where Pip stood and what was unfolded.
const memory={u:null,place:null,highest:0,top:null,goal:null,base:0,rest:null};
let live=null;
export const forgetSpot=()=>{memory.u=null};
export const aimAt=world=>{memory.goal=world};
export const viewedWorld=()=>live?.world??(memory.u==null?null:Math.floor(memory.u));

export const mapShell=()=>'<div class="mp" role="group" aria-label="All levels. Use the arrow keys to move between them"><div class="mp-tower"><div class="mp-roof"></div><div class="mp-storeys"></div><div class="mp-pip" aria-hidden="true"></div><div class="mp-ground"></div></div></div>';

/* Painted pages load when they come near. Without one, the stand-in room stays. */
const art=new Map();
function paint(el,w){
 const p=pageFor(w);if(!p)return;
 const own=window.DOMTFiles,src=own?own(p.file):new URL(p.file+(p.v?'?v='+p.v:''),document.baseURI).href;
 if(!src)return;
 const put=()=>{el.style.setProperty('--art','url("'+src+'")');el.classList.add('painted')};
 const seen=art.get(src);
 if(seen===true)return put();
 if(seen>Date.now())return;
 const img=new Image();img.decoding='async';
 img.onload=()=>{const done=()=>{art.set(src,true);if(el.isConnected)put()};img.decode?img.decode().then(done,done):done()};
 img.onerror=()=>art.set(src,Date.now()+20000); // Offline and not stored. Try again later.
 img.src=src;
}

export function mountMap(root,s,{draw,mate='',extras='',stands=[],calm=false,decor='',onWorld}={}){
 live?.stop();
 const $=q=>root.querySelector(q),box=$('.mp'),hold=$('.mp-storeys'),roof=$('.mp-roof'),pip=$('.mp-pip'),ground=$('.mp-ground'),tower=$('.mp-tower'),back=$('.mp-back'),pill=$('.mp-where'),bar=root.querySelector('.hm>.wb,.wb'),front=$('.hm-front');
 const place=placeOf(nextStop(s)),top=worldOf(s.highest),shown=new Map();
 let from=memory.place,was=memory.highest||s.highest;
 if(from==null||from>place||was>s.highest){from=place;was=s.highest}
 const fresh=memory.top!=null&&top>memory.top; // A new storey has to unfold first.
 let pending=(from!==place||fresh)&&!calm,moved=calm&&from!==place,base=memory.base,n,S,W,roofH,groundH,frame=0,quiet=0,ahead=0,turn=false,off=false,run=0;
 if(!pending){from=place;was=s.highest}
 pip.innerHTML='<span>'+mate+'</span>';

 // The folded world shows a strip of its own painting, which also fetches it for later.
 const topOff=w=>{roof.innerHTML=roofHTML(w);paint(roof.firstChild,w+1)};
 const rebase=w=>{base=top<MOST?0:Math.max(0,Math.min(top-MOST+1,w-MOST/2|0));n=top-base+1;memory.base=base;
  ground.innerHTML=base?'<button class="tb-plain" data-action="map-world" data-world="0">Down to level 1</button>':'<p>This is where Pip started.</p>';
  for(const el of shown.values())el.remove();shown.clear()};
 // Read once per layout. Scrolling must not measure anything else.
 let H=0,P={top:0,bottom:0},pin=null;
 function layout(){
  const side=getComputedStyle(root).display==='grid';H=box.clientHeight;P={top:side?20:112,bottom:side?20:front.offsetHeight,bar:side?8:66};
  // The bar of an event takes its own strip at the top.
  if(bar){const low=(bar.offsetTop||0)+bar.offsetHeight+20;P.bar=low;P.top=Math.max(P.top,low)}
  // Edge to edge on every phone. On a wide screen the building is a column in the middle.
  W=box.clientWidth<=620&&H>=480||box.clientWidth<480?box.clientWidth:480;S=Math.round(W*1.5);
  roofH=Math.round(Math.max(230,H*.6));groundH=Math.max(70,P.bottom+44);
  // The world button hangs on the left. Where a short screen has no room for it above the next stops, it goes
  // to the other side if that is better.
  const hang=east=>{root.classList.toggle('where-east',east);pin=pill&&{east,left:pill.offsetLeft-4,right:pill.offsetLeft+pill.offsetWidth+4,bottom:pill.offsetTop+pill.offsetHeight+4};return lack(place)};
  const west=hang(false);if(pin&&west>0&&hang(true)>=west)hang(false);
  tower.style.cssText='--w:'+W+'px;--s:'+S+'px;--g:'+groundH+'px;--r:'+roofH+'px;--base:'+base+';width:'+W+'px;height:'+(roofH+n*S+groundH)+'px';
  stand(from);
 }
 // The height at the middle of the free part of the screen, and the scroll that puts one there.
 const eye=()=>P.top+(H-P.top-P.bottom)*.54;
 const scrollFor=u=>roofH+n*S-(u-base)*S-eye();
 // Where the eye goes for the next stop: that one and the two after it stand clear of the buttons below
 // and of everything at the top, whatever shape the screen has.
 // `room` is how far the next stop can go down for it, and `lack` what is still missing then.
 const wish=p=>{
  let need=0;const y=q=>eye()-(heightOf(q)-heightOf(p))*S,half=q=>{const k=q%PER;return k===BOSS?Math.max(76,Math.min(108,W*.235))/2+9:k===TOP||k===HALF?W*.11+4:(q===p?Math.max(60,Math.min(80,W*.172))+4:Math.max(45,Math.min(60,W*.128)))/2+6};
  for(let q=p;q<p+3;q++){const x=SLOTS[q%PER][0]*W/100+box.offsetLeft,under=pin&&(pin.east?x+half(q)>pin.left:x-half(q)<pin.right);need=Math.max(need,(under?pin.bottom:P.bar)+half(q)-y(q))}
   // Pip stands beside the stop and a little higher. He is no reason to hang the button elsewhere, only to look further up.
  const a=pipAt(p),z=Math.max(70,Math.min(100,W*.215))/2,x=a.x*W/100+box.offsetLeft,under=pin&&(pin.east?x+z>pin.left:x-z<pin.right);
  return {need,pip:(under?pin.bottom:P.bar)+z*.92-y(p)+(a.h-heightOf(p))*S,room:H-P.bottom+14-half(p)-12-y(p)};
 };
 const lack=p=>{const {need,room}=wish(p);return need-room},view=p=>{const {need,pip,room}=wish(p);return heightOf(p)+Math.min(Math.max(need,pip),room)/S};
 // The scroll position is read once per scroll. Asking again in the middle of a build is slow.
 let Y=0;const heightNow=()=>base+(roofH+n*S-Y-eye())/S,goTo=y=>{box.scrollTop=Y=y};
 const clampTop=y=>Math.max(0,Math.min(roofH+n*S+groundH-H,y));
 // A jump scrolls after the floors are in, and the signs are read right after that. One layout for it all.
 let jump=null;const put=u=>{jump=Y=clampTop(scrollFor(u));memory.u=heightNow();sync()};
 // Kept for a turn of the phone: whoever still looks at the next stop goes on looking at it.
 const aim=()=>{put(view(place));memory.rest=memory.u};
 function stand(p){const a=pipAt(p);set(a.x,a.h,0,a.open)}
 const set=(x,h,hop=0,open)=>{if(open)pip.classList.toggle('west',open==='west');pip.style.transform='translate3d('+(x*W/100)+'px,'+(roofH+n*S-(h-base)*S-hop)+'px,0)'};

 function build(w){
  const ink=inkOf(w,pending?was:s.highest),t=document.createElement('template');
  t.innerHTML=storeyHTML(s,w,draw,{ink,extras:(w===top?extras:'')+(stands[top-w]||'')});
  const el=t.content.firstChild;
  if(decor)el.querySelector('.mp-art').insertAdjacentHTML('beforeend',decor);
  if(pending&&fresh&&w===top)el.classList.add('folded');
  let after=null;for(const [k,x] of shown)if(k>w&&(!after||k<+after.dataset.world))after=x;
  hold.insertBefore(el,after);shown.set(w,el);paint(el,w);
 }
 function sync(){
  const hi=Math.min(top,Math.floor(base+(roofH+n*S-Y)/S)),lo=Math.max(base,Math.floor(base+(roofH+n*S-Y-H)/S));
  let busy=false;
  for(let w=lo;w<=hi;w++)if(!shown.has(w)){build(w);busy=true}
  // The neighbors follow one at a time, after the picture is there, so a fast flick never does all the
  // work at once. Once both stand there is nothing left to do, and the map rests until somebody scrolls.
  const next=()=>[hi+1,lo-1].find(w=>w>=base&&w<=top&&!shown.has(w));
  if(turn&&!busy&&next()!=null)build(next());
  turn=false;
  for(const [w,el] of shown)if((w<lo-1||w>hi+1)&&!el.contains(document.activeElement)){el.remove();shown.delete(w)}
  const mid=Math.max(base,Math.min(top,Math.floor(heightNow())));
  if(api.world!==mid){api.world=mid;if(pill)pill.querySelector('span').textContent=count(mid+1);clearTimeout(quiet);quiet=setTimeout(()=>{if(!off)onWorld?.(mid)},700)}
  if(jump!=null){box.scrollTop=jump;jump=null}
  // A sign is shown whole or not at all. Its height is read once, when it first comes by.
  const sign=(el,floor)=>{const x=el?.querySelector('.mp-plate');if(!x)return;const h=el.signH||=x.offsetHeight,y=floor-Y;x.classList.toggle('away',y-h*.38<P.top||y+h*.62>H-P.bottom+34)};
  for(const [w,el] of shown)sign(el,roofH+n*S-(w-base)*S);
  sign(roof.firstChild,roofH);
  const y=roofH+n*S-(heightOf(place)-base)*S-Y;
  back?.classList.toggle('off',y>P.top-20&&y<H-P.bottom+10);
  if(next()!=null)soon();
 }
 const queue=()=>{frame||=requestAnimationFrame(()=>{frame=0;if(!off&&root.isConnected)sync()})};
 // Counted from the first picture on. On a slow phone a plain timer is over before anything can be seen.
 const soon=()=>{if(!ahead)ahead=requestAnimationFrame(()=>{ahead=setTimeout(()=>{ahead=0;turn=true;queue()},60)})};
 const onScroll=()=>{Y=box.scrollTop;memory.u=heightNow();queue()};

 const later=[];
 // Everything that is waiting happens at once: a tap, a scroll or a key skips the show.
 function finish(){
  if(!pending)return;
  pending=false;cancelAnimationFrame(run);from=place;
  for(const [w,el] of shown){el.classList.remove('folded','unfold');el.style.setProperty('--ink',inkEdge(inkOf(w,s.highest)))}
  root.classList.remove('walking');roof.classList.remove('low','rise');topOff(top);
  stand(place);remember();
  for(const [f,rest] of later.splice(0))api.settled(f,rest);
 }
 const remember=()=>{Object.assign(memory,{place,highest:s.highest,top})};
 const skip=()=>{if(pending&&document.getElementById('modal')?.hidden!==false)finish()};
 function walk(){
  if(off||!pending||!root.isConnected)return;
  for(const [w,el] of shown)el.style.setProperty('--ink',inkEdge(inkOf(w,s.highest)));
  const rise=fresh?820:0,stops=[];
  // A long winning run walks only its last few steps.
  for(let p=Math.max(from,place-4);p<=place;p++)stops.push(pipAt(p));
  // Between two storeys the road goes through the floor at the middle.
  for(let i=1;i<stops.length;i++)if(Math.floor(stops[i].h)>Math.floor(stops[i-1].h)){const h=Math.floor(stops[i].h);stops.splice(i,0,{x:50,h});i++}
  const legs=stops.length-1,step=Math.max(190,Math.min(420,1300/Math.max(1,legs))),u0=heightNow(),u1=view(place),began=performance.now(),all=rise+Math.max(legs*step,500);
  root.classList.add('walking');
  if(fresh){const el=shown.get(top);el?.classList.replace('folded','unfold');roof.classList.replace('low','rise')}
  const tick=now=>{
   if(off||!pending)return;
   const t=Math.min(1,(now-began)/all),e=t<.5?2*t*t:1-(2-2*t)**2/2;
   goTo(clampTop(scrollFor(u0+(u1-u0)*e)));
   if(legs){const d=Math.max(0,Math.min(legs-1e-6,(now-began-rise)/step)),i=Math.floor(d),f=d-i,a=stops[i],b=stops[i+1];set(a.x+(b.x-a.x)*f,a.h+(b.h-a.h)*f,Math.sin(f*Math.PI)*W*.035,b.open)}
   if(t<1)run=requestAnimationFrame(tick);else{finish();memory.rest=memory.u=heightNow()}
  };
  run=requestAnimationFrame(tick);
 }
 // Cards come first. The walk waits until nothing covers the map.
 let watch=null;
 function whenClear(){
  const m=document.getElementById('modal'),go=()=>setTimeout(()=>{if(!off&&m?.hidden!==false)walk()},380);
  if(!m||m.hidden)return go();
  watch=new MutationObserver(()=>{if(m.hidden){watch.disconnect();go()}});watch.observe(m,{attributes:true,attributeFilter:['hidden']});
 }
 function scrollToU(u){
  skip();const near=Math.abs(heightNow()-u)<2.2;
  if(calm||!near){if(!calm&&n>3)put(u+Math.sign(heightNow()-u)*.5);else return put(u)}
  box.scrollTo({top:clampTop(scrollFor(u)),behavior:'smooth'});
 }
 function focusPlace(p,step){
  const end=(top+1)*PER-1;
  for(;p>=base*PER&&p<=end;p+=step){
   const w=worldAt(p);if(!shown.has(w))build(w);
   const el=shown.get(w).querySelector('[data-place="'+p+'"]');if(!el)continue;
   for(const x of hold.querySelectorAll('.mp-stop[tabindex="0"]'))x.tabIndex=-1;
   el.tabIndex=0;el.focus({preventScroll:true});
   const y=clampTop(scrollFor(heightOf(p)));
   if(Math.abs(y-Y)>H*.12)box.scrollTo({top:y,behavior:calm||Math.abs(y-Y)>S*1.5?'instant':'smooth'});
   return;
  }
 }
 const onKey=e=>{
  skip();
  const at=+(document.activeElement?.dataset?.place??place),go={ArrowUp:[at+1,1],ArrowRight:[at+1,1],ArrowDown:[at-1,-1],ArrowLeft:[at-1,-1],PageUp:[Math.min(at+PER,(top+1)*PER-1),-1],PageDown:[Math.max(at-PER,base*PER),1],Home:[place,1],End:[base*PER,1]}[e.key];
  if(!go||e.altKey||e.ctrlKey||e.metaKey)return;
  e.preventDefault();focusPlace(...go);
 };
 const api=live={world:null,
  // The level in the middle of the screen, or the next one while that is in view.
  get near(){return api.world==null||api.world===worldAt(place)?s.highest:api.world*10+5},
  stop(){if(off)return;off=true;cancelAnimationFrame(run);cancelAnimationFrame(frame);clearTimeout(quiet);watch?.disconnect();size.disconnect();if(live===api)live=null},
  here(){scrollToU(view(place))},
  toWorld(w){w=Math.max(0,Math.min(top,w));const u=w===worldAt(place)?view(place):w+.45;if(w<base||w>=base+n){rebase(w);layout();put(u);return}scrollToU(u)},
  toLevel(l){const p=placeOf({kind:'level',id:l}),w=worldAt(p);if(w<base){rebase(w);layout()}put(heightOf(p));focusPlace(p,1)},
  // Runs f once the new floor is open and Pip has arrived, if the map is still there.
  settled(f,rest=450){if(pending)later.push([f,rest]);else setTimeout(()=>{if(!off)f()},rest)},
  skip};
 // A phone turned on its side, or a keyboard sliding in, keeps the same spot in view.
 let first=true;const size=new ResizeObserver(()=>{if(off||first){first=false;return}const u=memory.u,still=memory.rest!=null&&Math.abs(u-memory.rest)<.01;finish();layout();if(still)aim();else if(u!=null)put(u)});

 const to=memory.goal;memory.goal=null;
 const goal=to==null?null:to===worldAt(place)?-1:Math.max(0,Math.min(top,to))+.45;
 rebase(goal===-1||moved?worldAt(place):goal==null?memory.u==null?top:Math.floor(memory.u):Math.floor(goal));
 topOff(pending&&fresh?top-1:top);if(pending&&fresh)roof.classList.add('low');
 layout();size.observe(box);size.observe(front);
 if(goal===-1||goal==null&&!pending&&(moved||memory.u==null))aim();else put(goal??(pending?heightOf(Math.max(from,place-4)):memory.u));
 if(pending)whenClear();else remember();
 box.addEventListener('scroll',onScroll,{passive:true});box.addEventListener('keydown',onKey);
 for(const e of ['pointerdown','wheel','touchstart'])box.addEventListener(e,skip,{passive:true});
 return api;
}
export const mapNow=()=>live;
