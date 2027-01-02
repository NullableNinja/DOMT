// Rush Hour on screen: the clock, the counters, its cards, and the quick pace of its board. See rush.mjs for
// the rules. app.mjs asks this module and keeps no time of its own.
import {SECONDS,TENTHS,MOVES,PRIZES,isRush,clocked,cleared,stepsOf,stepsDone,themeOf,bestOf,resultOf,paid} from './rush.mjs';
import {bonusInfo} from './bonus.mjs';
import {coinArt} from './cashart.mjs';
import {ICON,scraps} from './desk.mjs';
import {outlined} from './outline.mjs';
import {gem} from './art.mjs';
import {plain,pair} from './sheets.mjs';
const fmt=n=>n.toLocaleString('en-US');
const minutes=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
export const secondsLeft=s=>Math.ceil(s.moves/10);

/* ---- With or without the clock. Kept beside the save of whoever plays, and not in it. ---- */
let key='',slow='';
export const clockFor=slot=>{key=slot+'-clock-v1';slow=slot+'-slow-v1'};
// True once for each player: the Rescue says that its clock slows down. Where nothing can be kept, it stays quiet.
export const firstSlow=()=>{try{if(localStorage.getItem(slow))return false;localStorage.setItem(slow,'1');return localStorage.getItem(slow)==='1'}catch{return false}};
const stored=()=>{try{return localStorage.getItem(key)}catch{return null}};
// Calm mode starts without it until somebody chooses.
export const wantsClock=calm=>{const v=stored();return v===null?!calm:v!=='off'};
export const setClock=on=>{try{localStorage.setItem(key,on?'on':'off')}catch{}};

/* ---- The clock ---- */
// The red paper disc is the time that is left. A circle drawn with a stroke as wide as itself is a pie.
const AROUND=2*Math.PI*17;
export const rushClock=(part=1,cls='')=>'<svg class="ru-face '+cls+'" viewBox="0 0 100 104" aria-hidden="true">'+outlined('<path d="M20 20 8 9M80 20 92 9" stroke="#7d1a24" stroke-width="9" stroke-linecap="round"/><circle cx="17" cy="15" r="12" fill="#ffc531"/><circle cx="83" cy="15" r="12" fill="#ffc531"/><path d="M24 92l-8 9M76 92l8 9" stroke="#7d1a24" stroke-width="9" stroke-linecap="round"/><circle cx="50" cy="57" r="44" fill="#a3212c"/><circle cx="50" cy="54" r="44" fill="#d8323a"/>',1.4)+
 '<circle cx="50" cy="54" r="36" fill="#fff6e2"/><circle class="ru-pie" cx="50" cy="54" r="17" fill="none" stroke="#ffc531" stroke-width="34" stroke-dasharray="'+(AROUND*part).toFixed(2)+' 200" transform="rotate(-90 50 54) scale(1 -1) translate(0 -108)"/><g stroke="#8a6a5d" stroke-width="3" stroke-linecap="round"><path d="M50 21v5M50 82v5M17 54h5M78 54h5"/></g></svg>';

const RATE=.55,FALL=130,BLAST=240,ENDING=10;
// host: {state, free, quiet, motion, save, tick, over}. `free` is true while nobody covers the board, `over` is
// called once when the time is up and the board is at rest.
export function createRush(host){
 let left=0,going=false,held=false,last=0,timer=0,hurried=false,waits=new Set(),said=-1,board=null;
 const on=()=>isRush(host.state())&&host.state().status==='playing';
 function step(now=performance.now()){
  // A gap is a phone that rang or an app in the background. It never costs more than a moment.
  const gone=Math.min(250,now-last);last=now;
  const s=host.state();
  if(!on()||!clocked(s)){stop();return}
  if(!going||held||!host.free()||document.hidden)return;
  left=Math.max(0,left-gone);s.moves=Math.max(1,Math.ceil(left/100));
  paint(s);
  const sec=Math.ceil(left/1000);
  if(sec!==said&&sec<=ENDING&&sec>0){said=sec;host.tick(sec)}
  if(!left&&!host.busy()){stop();host.over()}
 }
 function stop(){clearInterval(timer);timer=0;going=false}
 function run(){if(going||!on()||!clocked(host.state()))return;going=true;last=performance.now();clearInterval(timer);timer=setInterval(step,100)}
 function paint(s){
  const el=document.querySelector('.ru-clock');if(!el)return;
  const sec=Math.ceil(left/1000),text=String(sec),b=el.querySelector('b');
  if(b.textContent!==text){b.textContent=text;el.classList.toggle('last',sec<=ENDING)}
  el.querySelector('.ru-pie').setAttribute('stroke-dasharray',(AROUND*left/SECONDS/1000).toFixed(2)+' 200');
  el.classList.toggle('held',held);
 }
 const api={
  on,clocked:()=>on()&&clocked(host.state()),
  // A board was opened. Nothing runs yet.
  open(s){stop();held=false;hurried=false;said=-1;board=s.bonus;left=s.moves*100},
  // The first swipe starts a new clock. One that was stopped goes on as soon as its card is put away.
  swipe:run,resume(s){if(isRush(s)&&s.turn>0)run()},
  stop,
  tenths:()=>Math.ceil(left/100),
  due:()=>api.clocked()&&left<=0,
  // Long chains are a present and take no time.
  hold(yes){if(held===yes)return;held=yes;if(on()&&clocked(host.state()))paint(host.state())},
  /* The board moves at nearly twice the pace, and a swipe that waits for it ends every wait at once. */
  begin(){hurried=false;waits.clear()},
  hurried:()=>hurried,
  // Resolves when somebody swipes on, for what waits for itself, like the first hit of a blast.
  cut:()=>new Promise(done=>{if(hurried)done();else waits.add(done)}),
  hurry(){hurried=true;for(const go of waits)go();waits.clear()},
  sleep(ms,exact=false){
   const t=!host.motion()?Math.min(ms,20):hurried?0:exact?ms:ms*RATE;
   return new Promise(done=>{const go=()=>{clearTimeout(id);waits.delete(go);done()},id=setTimeout(go,t);waits.add(go)});
  },
  fall:()=>hurried?50:FALL,blast:()=>BLAST
 };
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&going){step();host.away()}});
 globalThis.addEventListener?.('pagehide',()=>{if(going){step();host.save()}});
 return api;
}

/* ---- The card over the board ---- */
// Three coins on a strip. The way from one to the next is equally long, whatever it takes.
function along(n,count,clock){
 const at=[0,...stepsOf(n,clock)];
 for(let k=1;k<4;k++)if(count<at[k])return (k-1+(count-at[k-1])/(at[k]-at[k-1]))/3;
 return 1;
}
const track=(n,count,clock)=>{
 const done=stepsDone(n,count,clock);
 return '<span class="ru-track" style="--at:'+along(n,count,clock).toFixed(3)+'"><i></i>'+stepsOf(n,clock).map((x,k)=>'<span class="ru-step'+(k<done?' on':'')+'" style="--k:'+(k+1)+'">'+coinArt()+'<small>'+x+'</small></span>').join('')+'</span>';
};
export function rushHUD(hud,s){
 const n=s.bonus,clock=clocked(s),count=cleared(s),sec=secondsLeft(s);
 let root=hud.querySelector('.ru-hud');
 if(!root||root.dataset.n!==n+'-'+clock){
  hud.innerHTML='<div class="ru-hud" data-n="'+n+'-'+clock+'">'+(clock?'<div class="moves ru-clock" role="timer" aria-label="Seconds left">'+rushClock(s.moves/TENTHS)+'<b>'+sec+'</b></div>':'<div class="moves ru-moves"><span>MOVES</span><b>'+s.moves+'</b></div>')+
   '<button class="targets" data-action="goals" aria-label="Review prizes"><span class="ru-count"><b>'+fmt(count)+'</b><small>cleared</small></span>'+track(n,count,clock)+'</button></div>';
  return;
 }
 if(!clock)root.querySelector('.ru-moves b').textContent=s.status==='won'?0:s.moves;
 const b=root.querySelector('.ru-count b'),text=fmt(count);if(b.textContent===text)return;
 b.textContent=text;
 const t=root.querySelector('.ru-track'),done=stepsDone(n,count,clock);t.style.setProperty('--at',along(n,count,clock).toFixed(3));
 t.querySelectorAll('.ru-step').forEach((x,k)=>x.classList.toggle('on',k<done));
}

/* ---- Before, in between and after ---- */
const prizes=(n,clock,done=0)=>'<div class="ru-prizes">'+stepsOf(n,clock).map((x,k)=>'<span class="'+(k<done?'on':'')+'">'+coinArt()+'<b>+'+PRIZES[k]+'</b><small>'+x+' pieces</small></span>').join('')+'</div>';
const title=(small,big)=>'<h2><small>'+small+'</small>'+big+'</h2>';
export function rushIntro(s,save){
 const n=s.bonus,t=themeOf(n),clock=clocked(s),best=bestOf(save,n);
 if(s.turn)return title('Rush Hour · '+t.name,clock?minutes(secondsLeft(s))+' left':s.moves+(s.moves===1?' move left':' moves left'))+
  '<div class="ru-art">'+(clock?rushClock(s.moves/TENTHS):gem(t.c,t.falls[0]))+'</div><p>'+fmt(cleared(s))+' pieces cleared so far.</p><button class="primary" data-action="start-board">Keep going</button>';
 return title('Rush Hour',t.name)+card('<div class="ru-art">'+(clock?rushClock():'<span class="ru-many">'+MOVES+'<small>moves</small></span>')+gem(t.c,t.falls[0])+'</div>'+
  '<p>'+(clock?'Clear as much as you can in one minute.':'Clear as much as you can in '+MOVES+' moves.')+' '+t.desc+'</p>',prizes(n,clock,best?.steps)+
  (best?'<p class="ru-best">'+bestLine(best)+'</p>':'')+
  '<button class="primary" data-action="start-board">Start</button>'+(clock?'<p class="ru-small">The clock starts with your first swipe.</p>':'')+
  '<button class="secondary" data-action="rush-clock">'+(clock?'No clock: play '+MOVES+' moves':'Play one minute with the clock')+'</button>');
}
const card=(left,right)=>'<div class="ru-card"><div>'+left+'</div><div>'+right+'</div></div>';
export const bestLine=b=>'Your best: '+fmt(b.count)+' pieces'+(b.clock?'':' without the clock');
export function rushResult(s,save,onward,practice=false){
 const n=s.bonus,r=resultOf(s),best=bestOf(save,n),up=r.steps<3?stepsOf(n,r.clock)[r.steps]-r.count:0;
 const coins=!practice&&s.reward?'<span class="dk-earned" aria-label="'+s.reward+' coins earned">'+ICON.coin+'<b data-count="'+s.reward+'">+'+s.reward+'</b></span>':'';
 return '<div class="ru-end">'+scraps(28)+title((practice?'Practice · ':'')+'Rush Hour · '+themeOf(n).name,fmt(r.count)+' cleared!')+card('<div class="ru-art">'+(r.clock?rushClock(1):gem(themeOf(n).c,themeOf(n).falls[0]))+coins+'</div>'+prizes(n,r.clock,r.steps)+
  '<p>'+(s.first&&!practice?'New stamp: '+bonusInfo(n).stamp+'. ':'')+(s.personalBest?'New best!':best&&!s.first&&!practice?bestLine(best):up?'Only '+fmt(up)+' more for the next prize.':'Every prize is yours.')+'</p>',
  (practice?'<button class="primary" data-action="map">Back to the map</button>':onward?'<button class="primary" data-action="path-next">'+onward+'</button>':'<button class="primary" data-action="map">Back to the map</button>')+
  '<span class="fs-gap"></span>'+(onward&&!practice?pair(plain('retry','Play again'),plain('map','Map')):plain('retry','Play again')))+'</div>';
}
export const clockRow=(calm,toggle)=>'<div class="setting"><span>Stage clock<small>For Rush Hour and Rescue. Off: moves in place of time, and the same prizes.</small></span>'+toggle('Stage clock','rush-clock',wantsClock(calm))+'</div>';
export {paid};
