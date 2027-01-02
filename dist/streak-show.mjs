// The count on a win sheet plays first and big: a paper tag drops in with the newest link, stays about half a
// second and settles into its row. At 10, 25, 50 and 100 the chain hangs across the whole screen, with paper
// confetti in its colors. It lies over the sheet without catching a tap, so every button works the whole
// time, and any tap ends it. The row below already says everything, for a reader and for somebody in a hurry.
import {chainArt,PAPER} from './streak-ui.mjs';
import {heatOf,momentOf} from './streak.mjs';
const DROP=170,SETTLE=240;
// In milliseconds after the sheet appears. A boss is stamped first.
export function rowPlan(n,{boss=false,best=false,slam=0}={}){
 const size=momentOf(n),at=boss?slam+150:220,stay=size?[0,520,610,700,780][size]:best?560:430,ends=at+DROP+stay;
 return {size,at,lands:at+DROP,settles:ends-(size?0:30),done:ends+SETTLE-(size?0:30)};
}
const scraps=size=>{
 const n=[0,18,28,40,56][size],r=k=>{const x=Math.sin(k*127.1+size*31.7)*43758.5;return x-Math.floor(x)};
 return Array.from({length:n},(_,k)=>'<i style="--x:'+((r(k)*2-1)*(38+size*4)).toFixed(0)+'vw;--y:'+(-8-r(k+99)*(18+size*5)).toFixed(0)+'vh;--t:'+(r(k+7)*900-450).toFixed(0)+'deg;--d:'+(r(k+33)*.14).toFixed(2)+'s;background:'+PAPER[k%PAPER.length][k%3?0:1]+'"></i>').join('');
};
const big=(n,size,best)=>'<div class="st-big h'+heatOf(n)+(size?' wide m'+size:'')+'" aria-hidden="true">'+(size?'<div class="st-scraps">'+scraps(size)+'</div>':'')+
 chainArt(n,size?{wide:Math.min(340,Math.min(24,n)*20+24),tall:52,fresh:true}:{wide:Math.max(120,Math.min(24,n)*20+24),tall:46,fresh:true})+
 '<div class="st-card">'+(best?'<em>New best!</em>':'')+'<b>'+(n-1)+'</b><span>in a row!</span></div></div>';
export function showRow(root,{plan={},moving,sound,play,buzz,during}){
 const el=root.querySelector('.st-row'),num=el?.querySelector('[data-row]');if(!num)return 0;
 const n=+num.dataset.row,best=!!el.querySelector('.st-best'),gift=el.classList.contains('gift'),p=rowPlan(n,{best,boss:!!root.querySelector('.dk-closed'),slam:plan.slam});
 const say=()=>{if(p.size)play('fan',p.size-1);else sound('link',n);buzz(p.size?[18,26,22,26,...Array(p.size).fill([26,26]).flat(),44]:n>=20?[16,24,30]:n>=10?[14,22,22]:n>=5?[12,20,14]:14)};
 const cheer=()=>{if(p.size)return;if(best)play('best');else if(gift)play('present')};
 if(!moving){during(root,el,420,say);during(root,el,660,cheer);return 0}
 el.classList.add('wait');root.insertAdjacentHTML('beforeend',big(n,p.size,best));
 const top=root.lastElementChild,card=top.querySelector('.st-card'),b=card.querySelector('b'),own=[];let over=false;
 const end=()=>{if(over)return;over=true;own.forEach(clearTimeout);removeEventListener('pointerdown',end,true);removeEventListener('keydown',end,true);top.remove();el.classList.remove('wait');el.classList.add('open')};
 const then=(ms,f)=>own.push(setTimeout(()=>{if(root.hidden||!el.isConnected)end();else if(!over)f()},ms));
 addEventListener('pointerdown',end,true);addEventListener('keydown',end,true);
 then(p.at,()=>top.classList.add('in'));
 then(p.lands,()=>{b.textContent=n;top.classList.add('hit');say()});
 then(p.settles,()=>{
  // From the middle of the screen to its own place in the row.
  const from=b.getBoundingClientRect(),to=num.getBoundingClientRect(),k=to.height/Math.max(1,from.height),c=card.getBoundingClientRect();
  top.classList.add('out');
  card.animate?.([{translate:'0 0',scale:1,opacity:1},{translate:(to.left+to.width/2-c.left-c.width/2)+'px '+(to.top+to.height/2-c.top-c.height/2)+'px',scale:Math.max(.2,k),opacity:.25}],{duration:SETTLE,easing:'cubic-bezier(.5,0,.75,.6)',fill:'forwards'});
 });
 then(p.done,()=>{end();cheer()});
 return p.done;
}
