// Rescue on screen: the little room over the board, the friend in it, the cabinet that rolls nearer, the clock and
// the cards. See rescue.mjs for the rules and rescue-paper.mjs for the loose paper.
import {fitClock,spareClock,TENTHS,SECONDS,HOLD,passes,tight,BREATHS,STEPS,TOTAL,PRIZE,isRescue,clocked,nearness,sceneOf,lineOf,triesOf,bestOf} from './rescue.mjs';
import {createPaper,FULL} from './rescue-paper.mjs';
import {rushClock,firstSlow} from './rush-ui.mjs';
import {bossArt,load} from './boss-art.mjs';
import {outlined} from './outline.mjs';
import {ICON,scraps} from './desk.mjs';
import {plain,pair} from './sheets.mjs';
const minutes=t=>{const s=Math.ceil(t/10);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
const AROUND=2*Math.PI*17;
// How much time was left: 2 is two fifths or more, 0 is the last moment.
export const pride=s=>{const part=s.moves/(clocked(s)?TENTHS:BREATHS);return part>.4?2:part>.15?1:0};
// Said once. After that the green disc is enough.
export const SLOW='Take your time. The clock slows down.';
export const roomLeft=s=>s.goals[0].total-s.goals[0].done;

/* ---- Pictures ---- */
const friend=(s,pose,set='combat')=>{const t=sceneOf(s.bonus);return bossArt(t.who,'<span class="creature"></span>',{pose,set,name:t.friend})};
const drawer=(y,open=0)=>'<path d="M'+(10-open)+' '+y+'h'+(140+open)+'v62H'+(10-open)+'z" fill="'+(open?'#7fb7ad':'#6aa79c')+'"/><path d="M'+(10-open)+' '+(y+50)+'h'+(140+open)+'v12H'+(10-open)+'z" fill="#4b857b"/><path d="M'+(56-open)+' '+(y+10)+'h48v14h-48z" fill="#fff3d6"/><path d="M'+(60-open)+' '+(y+32)+'h40v9h-40z" fill="#ffc531"/>';
const cabinet='<svg viewBox="-16 -62 182 382" aria-hidden="true">'+outlined('<path d="M62-4C40-30 46-50 58-58c6 12 10 24 14 34 4-16 12-28 24-32 0 18-6 34-16 52z" fill="#4f9d62"/><path d="M50-8h44l-6 26H56z" fill="#d8683a"/><path d="M108 0h26v18h-26z" fill="#fff3d6"/><path d="M0 14h160v270H0z" fill="#3f756c"/><path d="M0 14h160v12H0z" fill="#8cc5ba"/>'+drawer(36)+drawer(112,14)+drawer(188)+'<circle cx="32" cy="296" r="17" fill="#2c2733"/><circle cx="128" cy="296" r="17" fill="#2c2733"/><circle cx="32" cy="296" r="6" fill="#ffc531"/><circle cx="128" cy="296" r="6" fill="#ffc531"/>',2)+'</svg>';
const cubby=(x,y,k)=>'<path d="M'+x+' '+y+'h72v52h-72z" fill="#3b2230"/>'+[['#fff3d6',8,18],['#ffc531',20,10],['#9fdcc0',14,24],['#f3b0a2',26,16]].slice(0,k%4+1).map(([c,a,h],i)=>'<path d="M'+(x+5+i*16)+' '+(y+52-h-14)+'h13v'+(h+14)+'h-13z" fill="'+c+'"/>').join('');
const wall='<svg class="rs-wall" viewBox="0 0 900 400" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0h900v400H0z" fill="#8a4a44"/><path d="M0 0h900v26H0z" fill="#6d3639"/><path d="M0 330h900v70H0z" fill="#6d3639"/>'+
 '<path d="M206 48h500v202H206z" fill="#b9783f"/><path d="M206 48h500v10H206z" fill="#dba162"/>'+Array.from({length:18},(_,i)=>cubby(220+i%6*80,66+Math.floor(i/6)*60,i*7+3)).join('')+
 '<path d="M740 60h120v110H740z" fill="#f4dfae"/><path d="M752 72h96v86h-96z" fill="#29506b"/><path d="M796 72h8v86h-8zM752 111h96v8h-96z" fill="#f4dfae"/><circle cx="826" cy="92" r="10" fill="#fff3c4"/>'+
 outlined('<path d="M62 0h108v46H62z" fill="#d99a2b"/><path d="M48 40h136v24H48z" fill="#ffc531"/><path d="M62 0h22v40H62z" fill="#f3bb4c"/>',3)+'<text x="116" y="59" text-anchor="middle" font-size="21" font-weight="900" fill="#3b2206" font-family="inherit">MAIL</text></svg>';
const drum=(x,k)=>'<path d="M'+x+' 150h96v170h-96z" fill="#e8ecec"/><path d="M'+x+' 150h96v26h-96z" fill="#b9c8cb"/><circle cx="'+(x+48)+'" cy="240" r="34" fill="#8aa3a9"/><circle cx="'+(x+48)+'" cy="240" r="25" fill="#315b6b"/><path d="M'+(x+26)+' 246q12-12 22 0t22 0v8q-22 18-44 0z" fill="'+k+'"/><circle cx="'+(x+80)+'" cy="163" r="6" fill="#ffc531"/>';
const sock=(x,c,d)=>'<path d="M'+x+' 62h24v40l18 14q6 12-8 14h-22q-12-2-12-16z" fill="'+c+'"/><path d="M'+x+' 62h24v11h-24zM'+x+' 84h24v8h-24z" fill="'+d+'"/>';
const washWall='<svg class="rs-wall" viewBox="0 0 900 400" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0h900v400H0z" fill="#3d7f86"/><path d="M0 200h900v200H0z" fill="#2f6a72"/><path d="'+Array.from({length:9},(_,i)=>'M'+(i*100+50)+' 200v200').join('')+'M0 260h900M0 320h900" stroke="#3d7f86" stroke-width="5"/><path d="M0 194h900v12H0z" fill="#f4dfae"/>'+
 '<path d="M200 50Q450 84 720 46" fill="none" stroke="#f4dfae" stroke-width="5"/>'+sock(250,'#f36f8f','#ffe1e6')+sock(335,'#ffc531','#dca032')+sock(600,'#b184e8','#f0e4ff')+drum(470,'#f3b0a2')+drum(590,'#9fdcc0')+
 '<path d="M750 60h104v104H750z" fill="#f4dfae"/><circle cx="802" cy="112" r="40" fill="#23485a"/><circle cx="802" cy="112" r="40" fill="none" stroke="#dba162" stroke-width="9"/><circle cx="814" cy="98" r="9" fill="#fff3c4"/>'+
 outlined('<path d="M74 0h84v40H74z" fill="#8fa5ab"/><path d="M58 36h116v26H58z" fill="#c9d6d8"/><path d="M74 0h20v36H74z" fill="#c9d6d8"/>',3)+'<text x="116" y="57" text-anchor="middle" font-size="22" font-weight="900" fill="#1f3a44" font-family="inherit">SOAP</text></svg>';
// Everybody knows a washing machine that walks while it spins.
const washer='<svg viewBox="-16 -62 182 382" aria-hidden="true">'+outlined('<path d="M20 30h54v-44h-10v-16H30v16H20z" fill="#f36f8f"/><path d="M26 4h42v16H26z" fill="#fff3d6"/><path d="M96 30q-4-22 14-24 4-16 20-10 18-2 16 16 8 8-2 18z" fill="#fffdf6"/><path d="M0 28h160v262H0z" fill="#eef1ef"/><path d="M0 28h160v56H0z" fill="#c4d2d4"/><path d="M0 268h160v22H0z" fill="#a9bbbe"/><path d="M14 42h56v26H14z" fill="#8fa5ab"/><circle cx="98" cy="56" r="12" fill="#ffc531"/><circle cx="134" cy="56" r="12" fill="#d8323a"/><circle cx="80" cy="176" r="62" fill="#8fa5ab"/><circle cx="80" cy="176" r="48" fill="#2b5566"/><path d="M12 290h30v20H12zM118 290h30v20h-30z" fill="#2c2733"/>',2)+'<path d="M34 186q22-20 46 0t46 0q-4 36-46 38-40-2-46-38z" fill="#8fd6ea"/><path d="M56 190l24-22 12 14-20 24z" fill="#f36f8f"/><path d="M86 200l30-10 4 14-28 12z" fill="#ffc531"/><circle cx="62" cy="158" r="8" fill="#fff"/><circle cx="96" cy="154" r="5" fill="#fff"/></svg>';
const ROOMS={mail:{wall,threat:cabinet},wash:{wall:washWall,threat:washer}};
export const roomMarkup=s=>'<div class="rs-room rs-in-'+sceneOf(s.bonus).id+'" aria-hidden="true">'+ROOMS[sceneOf(s.bonus).id].wall+'<div class="rs-floor"></div><div class="rs-stool"></div><div class="rs-friend"><div class="rs-body">'+friend(s,'idle')+'</div></div><div class="rs-cabinet"><div class="rs-body">'+ROOMS[sceneOf(s.bonus).id].threat+'</div></div><div class="rs-lamp"></div></div><canvas class="rs-paper" aria-hidden="true"></canvas>';

/* ---- The room in play ---- */
// host: {state, busy, free, motion, save, away, tick, over, sound}
export function createRescue(host){
 let left=0,still=0,going=false,last=0,timer=0,said=-1,paper=null,shell=null,near=-1,pose='idle',back=0,bored=0,watch=null,ended=false;
 const on=()=>isRescue(host.state())&&host.state().status==='playing';
 const q=c=>shell?.querySelector(c);
 function step(now=performance.now()){
  const gone=Math.min(250,now-last);last=now;const s=host.state();
  if(!on()||!clocked(s)){stop();return}
  // It waits while things fall, behind a card, and in the background.
  if(!going||host.busy()||!host.free()||document.hidden)return;
  const held=still>=HOLD;left=Math.max(0,left-passes(still,gone));still+=gone;
  if(!held&&still>=HOLD)brace();
  s.moves=Math.max(1,Math.ceil(left/100));paint(s);roll(s);
  const sec=Math.ceil(left/1000);if(sec!==said&&sec>0){said=sec;if(sec<=10||tight(s)&&sec%2===0)host.tick(sec)}
  bored+=gone;if(bored>(tight(s)?4200:6500))fidget();
  if(!left){stop();host.over()}
 }
 function stop(){clearInterval(timer);timer=0;going=false}
 function run(){if(going||!on()||!clocked(host.state()))return;going=true;last=performance.now();clearInterval(timer);timer=setInterval(step,100)}
 function paint(s){
  const el=document.querySelector('.rs-clock');if(!el)return;
  const text=minutes(s.moves),b=el.querySelector('b');
  if(b.textContent!==text){b.textContent=text;el.classList.toggle('last',s.moves<=100);el.querySelector('.ru-pie').setAttribute('stroke-dasharray',(AROUND*s.moves/TENTHS).toFixed(2)+' 200')}
 }
 const rest=s=>tight(s)?'hurt':'idle';
 // He puts himself against it while somebody thinks.
 const brace=()=>{bored=0;push();if(firstSlow())host.say(SLOW);document.querySelector('.rs-clock')?.classList.add('held')};
 function look(to,ms=0){
  clearTimeout(back);const art=q('.rs-friend .boss-art');if(art&&pose!==to){pose=to;art.dataset.pose=to}
  if(ms)back=setTimeout(()=>{if(!ended&&on())look(rest(host.state()))},ms);
 }
 const act=(sel,frames,ms,easing='ease-out')=>{if(host.motion())q(sel)?.animate(frames,{duration:ms,easing})};
 const hop=(high=16,ms=420)=>act('.rs-friend .rs-body',[{transform:'none'},{transform:'scale(1.08,.9)',offset:.15},{transform:'translateY(-'+high+'%) scale(.96,1.06)',offset:.5},{transform:'scale(1.07,.92)',offset:.85},{transform:'none'}],ms);
 const push=()=>{look('windup',700);act('.rs-friend .rs-body',[{transform:'none'},{transform:'translateX(9%) rotate(7deg)',offset:.3},{transform:'translateX(5%) rotate(4deg)',offset:.5},{transform:'translateX(10%) rotate(8deg)',offset:.7},{transform:'none'}],760);act('.rs-cabinet .rs-body',[{transform:'none'},{transform:'rotate(1.5deg)',offset:.35},{transform:'none',offset:.5},{transform:'rotate(2deg)',offset:.75},{transform:'none'}],760);paper?.stir(5.2,.7,1.6)};
 // A good match pushes the cabinet away from him. Where it comes to rest is what the clock says.
 const shove=big=>{const far=big?34:20;act('.rs-cabinet .rs-body',[{transform:'none'},{transform:'translateX('+far+'%) rotate(6deg)',offset:.28,easing:'ease-in-out'},{transform:'translateX('+far*.8+'%) rotate(0deg)',offset:.5,easing:'ease-in'},{transform:'none'}],big?1100:850);host.sound('roll')};
 // Something small to do every few seconds while somebody thinks.
 let turn=0;
 function fidget(){bored=0;const k=turn++%3;if(k===0)push();else if(k===1){look('strike',650);hop(6,380)}else{look('idle',900);act('.rs-friend .rs-body',[{transform:'none'},{transform:'rotate(-6deg)',offset:.25},{transform:'rotate(5deg)',offset:.6},{transform:'none'}],700)}}
 // The cabinet stands in one of thirteen places. It rolls with a bump, and the friend notices.
 function roll(s,quiet=false){
  const n=nearness(s);if(n===near)return;
  const was=near;near=n;shell?.style.setProperty('--near',n);
  if(was<0||quiet)return;
  // The washing machine walks on its feet, left and right, and everything on it shakes.
  const wash=sceneOf(s.bonus).id==='wash';
  if(wash)act('.rs-cabinet .rs-body',Array.from({length:10},(_,k)=>({transform:k===9?'none':'rotate('+(k%2?-4:4)+'deg) translateY('+(k%2?-2:0)+'%)'})),620);
  else act('.rs-cabinet .rs-body',n>was?[{transform:'none'},{transform:'rotate(-3deg)',offset:.4},{transform:'rotate(1deg)',offset:.75},{transform:'none'}]:[{transform:'none'},{transform:'rotate(5deg)',offset:.4},{transform:'none'}],420);
  if(n>was){host.sound(n>=9?'warning':wash?'walk':'roll');look(rest(s));paper?.stir(8-n*.2,.35,1.4)}
 }
 const want=s=>s.status==='won'?0:Math.round(FULL*(1-s.goals[0].done/s.goals[0].total)**.9);
 function fit(){
  const b=shell?.querySelector('#board'),c=q('.rs-paper');if(!b||!c)return;
  const w=c.clientWidth;if(w)paper.size(w/9,Math.min(1.5,devicePixelRatio||1));
 }
 return {
  on,stop,tenths:()=>Math.ceil(left/100),
  open(s){
   fitClock(s);stop();paper?.stop();watch?.disconnect();clearTimeout(back);shell=document.getElementById('boardShell');if(!shell)return;
   load(sceneOf(s.bonus).who);load(sceneOf(s.bonus).who,'portrait');
   shell.insertAdjacentHTML('afterbegin',roomMarkup(s));left=s.moves*100;still=0;said=-1;near=-1;pose='idle';ended=s.status!=='playing';bored=0;
   paper=createPaper(q('.rs-paper'),{set:sceneOf(s.bonus).id,calm:!host.motion(),room:parseFloat(getComputedStyle(shell).getPropertyValue('--room'))||4});paper.set(s.mask,want(s));paper.settle();roll(s,true);look(s.status==='won'?'idle':rest(s));
   if(s.status==='won'){shell.classList.add('rs-free')}
   watch=new ResizeObserver(fit);watch.observe(shell);requestAnimationFrame(fit);
  },
  // The board was drawn: the paper sees the new gaps.
  board(s){if(paper&&!ended)paper.set(s.mask,want(s))},
  resume(s){if(isRescue(s)&&s.turn>0)run()},
  swipe:run,
  // What the move did, as soon as its pieces lie still.
  news(x,s){
   left=s.moves*100;still=0;bored=0;document.querySelector('.rs-clock')?.classList.remove('held');paper.set(s.mask,want(s),x.ran*2);paint(s);roll(s);
   if(s.status!=='playing')return '';
   if(x.channels>0){look('strike',1100);hop(24,480);host.sound('goal');return x.channels>1?'Two drains open!':'A drain is open!'}
   if(x.big){look('strike',1000);hop(26,500)}else if(x.good){look(turn++%2?'idle':'strike',900);hop(15)}
   else{look('idle',600);hop(7,340)}
   if(x.good)shove(x.big)
   return '';
  },
  // A new row comes up on the lift, or the friend shakes the stack.
  rise(){const b=document.getElementById('board');if(!host.motion()||!b)return 20;const p=b.clientWidth/9;b.animate([{transform:'translateY('+p+'px)'},{transform:'translateY(-3%)',offset:.8},{transform:'none'}],{duration:260,easing:'ease-out'});host.sound('lift');return 260},
  shake(){push();paper?.stir(4.5,1,5);const b=document.getElementById('board');if(host.motion())b?.animate([{transform:'none'},{transform:'translateX(-6px) rotate(-.6deg)'},{transform:'translateX(6px) rotate(.6deg)'},{transform:'translateX(-4px)'},{transform:'none'}],{duration:340})},
  // Free. What is left of the stack drops out, all the paper after it, and the friend stands in the light.
  async free(s,wait){
   ended=true;stop();clearTimeout(back);const cells=[...document.querySelectorAll('#board .cell:not(.hole,.cropped)')];shell.classList.add('rs-out');
   if(host.motion())cells.forEach((c,i)=>c.animate([{transform:'none',opacity:1},{transform:'translateY(-18%) rotate('+(i%2?8:-8)+'deg)',offset:.2},{transform:'translateY('+(760+i%5*90)+'%) rotate('+(i%2?80:-70)+'deg)',opacity:1}],{duration:760,delay:(i*37)%220,easing:'cubic-bezier(.5,0,.9,.6)',fill:'forwards'}));
   else cells.forEach(c=>{c.style.visibility='hidden'});
   host.sound('flood');paper.release();look('strike');shell.style.setProperty('--near',0);await wait(host.motion()?900:20);
   look('idle');shell.classList.add('rs-free');hop(30,560);host.sound('goal');await wait(620);look('strike');hop(34,560);await wait(800);
   // The more time there was, the more he makes of it.
   if(pride(s)>1){look('idle');hop(38,480);await wait(480);look('strike');hop(42,520);await wait(600)}
   look('idle');
  },
  // Too late: a bump, a squashed cap and a sneeze.
  async caught(wait){
   ended=true;stop();clearTimeout(back);shell.style.setProperty('--near',STEPS);look('hurt');host.sound('break');
   act('.rs-friend .rs-body',[{transform:'none'},{transform:'scale(.72,1.12)',offset:.25},{transform:'scale(1.14,.86)',offset:.55},{transform:'none'}],520);await wait(620);
   look('rage');paper.stir(3.6,2.4,4.5);host.sound('sneeze');shell.insertAdjacentHTML('beforeend','<b class="rs-achoo">'+sceneOf(host.state().bonus).cry+'</b>');hop(10,300);await wait(900);look('defeated');await wait(350);
   shell?.querySelector('.rs-achoo')?.remove();
  },
  paper:()=>paper
 };
}

/* ---- The card over the board ---- */
export function rescueHUD(hud,s){
 const clock=clocked(s),part=s.goals[0].done/s.goals[0].total,left=roomLeft(s),free=sceneOf(s.bonus).free;let root=hud.querySelector('.rs-hud');
 if(!root||root.dataset.n!==s.bonus+'-'+clock){
  hud.innerHTML='<div class="rs-hud" data-n="'+s.bonus+'-'+clock+'">'+(clock?'<div class="moves ru-clock rs-clock" role="timer" aria-label="Time left">'+rushClock(s.moves/TENTHS)+'<b></b></div>':'<div class="moves rs-moves"><span>MOVES</span><b></b></div>')+
   '<button class="targets" data-action="goals" aria-label="What to do"><span class="rs-todo"><b></b><small>to clear</small></span><span class="rs-bar"><i></i></span></button></div>';
  root=hud.firstChild;
 }
 const b=root.querySelector('.moves b'),text=clock?minutes(s.moves):String(s.moves);if(b.textContent!==text){b.textContent=text;root.querySelector('.ru-pie')?.setAttribute('stroke-dasharray',(AROUND*s.moves/TENTHS).toFixed(2)+' 200')}
 root.querySelector('.moves').classList.toggle('danger',!clock&&s.moves<=6);
 const n=root.querySelector('.rs-todo b'),t=left?String(left):free;if(n.textContent!==t)n.textContent=t;
 root.querySelector('.rs-todo small').hidden=!left;root.querySelector('.rs-bar').style.setProperty('--at',part.toFixed(3));
}

/* ---- Before, in between and after ---- */
const title=(small,big)=>'<h2><small>'+small+'</small>'+big+'</h2>';
const face=(s,mood)=>'<div class="rs-face">'+friend(s,mood,'portrait')+'</div>';
export function rescueIntro(s){
 const t=sceneOf(s.bonus),clock=clocked(s);
 if(s.turn)return title('Rescue · '+t.name,t.friend+' is waiting')+face(s,'thoughtful')+'<p>'+roomLeft(s)+' to clear, '+(clock?minutes(s.moves)+' left.':s.moves+(s.moves===1?' move left.':' moves left.'))+'</p><button class="primary" data-action="start-board">Keep going</button>';
 return title('Rescue','Help '+t.help+'!')+face(s,triesOf(s)?'embarrassed':'surprised')+'<p>'+t.stuck+' Make matches to let '+t.runs+' run out.</p>'+(triesOf(s)?'<p class="rs-small">Head start: some of it is gone already.</p>':'')+
  '<button class="primary" data-action="start-board">Start</button><p class="rs-small">'+(clock?SECONDS+' seconds, from your first swipe.':BREATHS+' moves. A good match gives one back.')+'</p>'+
  '<button class="secondary" data-action="rush-clock">'+(clock?'Play without a clock':'Play with the clock')+'</button>';
}
export function rescueResult(s,save,onward,practice=false){
 const t=sceneOf(s.bonus),won=s.status==='won',on=onward?'<button class="primary" data-action="path-next">'+onward+'</button>':'<button class="primary" data-action="map">Back to the map</button>';
 if(!won)return title('Rescue',roomLeft(s)*4<=s.goals[0].total?'So close!':'Good try!')+face(s,'embarrassed')+'<p>'+t.friend+' is fine. '+t.late+'</p>'+(spareClock(s)?'<button class="primary" data-action="rescue-calm">Once more, without a clock</button><button class="secondary" data-action="retry">Once more with the clock</button>':'<button class="primary" data-action="retry">Once more, with a head start</button>')+'<span class="fs-gap"></span>'+(onward&&!practice?pair(plain('path-next',onward),plain('map','Map')):plain('map','Back to the map'));
 return '<div class="ru-end">'+scraps(28)+title((practice?'Practice · ':'')+'Rescue',t.friend+' is free!')+face(s,['embarrassed','happy','smug'][pride(s)])+'<p class="rs-says">'+lineOf(s)+'</p><p class="rs-small">'+(clocked(s)?minutes(s.moves)+' to spare. ':s.moves+(s.moves===1?' move to spare. ':' moves to spare. '))+['Phew!','Nicely done.','He is telling everybody.'][pride(s)]+'</p>'+
  (practice||!s.reward?'':'<span class="dk-earned" aria-label="'+s.reward+' coins earned">'+ICON.coin+'<b data-count="'+s.reward+'">+'+s.reward+'</b></span>')+
  (practice?'<button class="primary" data-action="map">Back to the map</button>':on)+'<span class="fs-gap"></span>'+(onward&&!practice?pair(plain('retry','Play again'),plain('map','Map')):plain('retry','Play again'))+'</div>';
}
export {PRIZE,TOTAL,bestOf};
