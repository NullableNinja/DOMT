// Watch it again: a finished game on the same desk, drawn by the same code, with Pip next to it. Loaded only when
// somebody opens it. app.mjs hands over what it draws with as `g`. The game is in replay.mjs, what Pip thinks in coach.mjs.
import {replay,act} from './replay.mjs';
import {createCoach,triedText,lineEnd,helpedMost} from './coach.mjs';
import {ICON} from './desk.mjs';
import {levelTitle} from './objectives.mjs';
import {place} from './pieces.mjs';
import {FOLDS} from './engine.mjs';
import {handOver} from './effects.mjs';
import {clearStamp} from './last-stamp.mjs';
import {dayLine} from './numbers.mjs';

const svg=d=>'<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">'+d+'</svg>';
const PLAY=svg('<path d="M7 4.5v15a1 1 0 0 0 1.6.8l11-7.5a1 1 0 0 0 0-1.6l-11-7.5A1 1 0 0 0 7 4.5z"/>'),PAUSE=svg('<rect x="6" y="4" width="4.5" height="16" rx="1.5"/><rect x="13.5" y="4" width="4.5" height="16" rx="1.5"/>'),
 BACK=svg('<rect x="4.5" y="5" width="3" height="14" rx="1.2"/><path d="M19 5.6v12.8a1 1 0 0 1-1.6.8l-8-6.4a1 1 0 0 1 0-1.6l8-6.4a1 1 0 0 1 1.6.8z"/>'),FORE=svg('<rect x="16.5" y="5" width="3" height="14" rx="1.2"/><path d="M5 5.6v12.8a1 1 0 0 0 1.6.8l8-6.4a1 1 0 0 0 0-1.6l-8-6.4a1 1 0 0 0-1.6.8z"/>');
const TOOL={cut:'Scissors',cross:'Crosscut',prism:'Confetti'};
const plural=(n,w)=>n+' '+w+(n===1?'':'s');
export const CHANGED='This level plays differently now, so this old game can’t be shown. Your result stays as it is.';

// Its own clock: with motion off the game hurries everything along, and nobody could follow.
const rest=ms=>new Promise(r=>setTimeout(r,ms));
let now=null;
export const watching=()=>!!now;
export function stopWatch(){if(!now)return;now.gone=true;now.turn++;clearTimeout(now.timer);now=null}
// A game Pip has already begun to look at, before anybody asked for it. Only ever the last one.
let ready=null;
// Pip thinks in slices. While pieces move they are short and only in the gaps the browser has to spare. While the
// board rests they are longer, but still shorter than a finger notices, and the next one follows at once.
const IN_MOTION=6,AT_REST=24;
const later=(f,moving)=>moving&&globalThis.requestIdleCallback?requestIdleCallback(f,{timeout:120}):setTimeout(f,4);
function slice(coach,ms){
 const end=performance.now()+ms;
 try{while(!coach.step()&&performance.now()<end);}catch(e){console.error(e);coach.done=true}
}
export function thinkAhead(text,still){
 if(now||ready?.text===text&&ready.coach.done)return;
 if(ready?.text!==text){const r=replay(text);if(!r.ok)return;ready={text,r,coach:createCoach(r)}}
 const {coach}=ready;
 later(function go(){
  if(now||ready?.coach!==coach||!still())return;
  if(document.hidden){setTimeout(()=>later(go),1000);return}
  slice(coach,AT_REST);if(!coach.done)later(go);
 });
}
// Opens a recording. Gives what to say when it cannot be shown.
// `at` is where it stood when somebody left it for a practice: it stays there and waits.
export function openWatch(text,g,at=null){
 const was=ready?.text===text?ready:null,r=was?.r||replay(text);if(!r.ok)return r.why==='changed'?CHANGED:'This game can’t be read any more.';
 stopWatch();ready={text,r,coach:was?.coach||createCoach(r)};
 now={...r,g,at:Math.min(at??0,r.actions.length),waits:at!==null,playing:false,speed:1,turn:0,coach:ready.coach,tip:null,told:new Set(),seen:new Set(),shown:new Set(),demo:false,moving:0,timer:0,gone:false,calm:!g.motion()};
 return '';
}
const nameOf=s=>s.bonus||s.payday||s.day!=null?now.g.title(s):levelTitle(s);
export function watchPage(){
 const w=now,s=w.states[0],{g}=w;
 return '<div class="dk wt" style="'+g.room(s)+'"><div class="dk-room" aria-hidden="true"></div>'+
  '<header class="dk-top"><button class="dk-round" data-watch="close" aria-label="Back">'+svg('<path fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" d="M14.5 5 7.5 12l7 7"/>')+'</button><h1 class="dk-tab"><small>Watch again</small><span>'+nameOf(s)+'</span></h1><button class="wt-how" data-watch="how">How it went</button></header>'+
  '<div class="wt-top"><div id="hud" class="hud dk-hud"></div><div class="wt-tip" role="status" hidden></div></div><div class="dk-field"><div class="board-shell" id="boardShell"><div id="board" class="board" role="group" aria-label="The board, '+place.size(s)+'"></div><div id="overlay" class="board-overlay"></div></div></div>'+
  '<div class="dk-tray wt-tray"><p class="wt-line"><span class="wt-now"></span><span class="wt-mind"></span></p>'+
  '<div class="wt-strip"><div class="wt-track" aria-hidden="true"></div><input class="wt-range" type="range" min="0" max="'+w.actions.length+'" step="1" value="0" aria-label="Move"></div>'+
  '<div class="wt-keys"><button class="wt-speed" data-watch="speed"></button><button class="dk-round" data-watch="back" aria-label="One move back">'+BACK+'</button><button class="dk-round wt-play" data-watch="play"></button><button class="dk-round" data-watch="fore" aria-label="One move on">'+FORE+'</button><button class="wt-next" data-watch="tip" disabled>Pip’s tips</button></div><div class="wt-do"><button class="wt-try" data-watch="try">Try from here</button><button class="wt-go" data-watch="go">Keep watching</button></div></div></div>';
}
const $=q=>document.querySelector(q);
export function mountWatch(){
 const w=now,root=$('.wt');if(!w||!root)return;
 // The stamp of the win would be put back on the goals with every board.
 clearStamp();
 root.addEventListener('click',e=>{
  const b=e.target.closest('[data-watch]');
  // The board and the goals are a picture here.
  if(!b){if(e.target.closest('[data-action]'))e.stopPropagation();return}
  e.stopPropagation();w.g.sound('ui');press(b.dataset.watch);
 });
 const range=$('.wt-range');
 range.addEventListener('input',()=>{halt();show(+range.value)});
 // Arrow keys work anywhere on the page. On the strip itself the browser does it.
 root.addEventListener('keydown',e=>{
  if(e.target===range)return;
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();press(e.key==='ArrowRight'?'fore':'back')}
 });
 show(w.at);think();
 if(w.waits)return;
 w.timer=setTimeout(()=>{if(now===w&&!w.gone&&!w.turn)play()},w.calm?600:900);
}
function press(a){
 const w=now;if(!w)return;
 // Whatever is pressed while Pip shows his move, the game comes back first.
 if(w.demo){halt();w.demo=false;show(w.at)}
 if(a==='demo')demo();
 else if(a==='play')w.playing?halt():play();
 else if(a==='back'){halt();show(Math.max(0,w.at-1))}
 else if(a==='fore'){halt();if(w.at<w.actions.length)forward(w.turn)}
 else if(a==='speed'){w.speed={1:2,2:4,4:1}[w.speed];keys()}
 else if(a==='tip'){const all=w.coach.tips,t=all.find(t=>!w.seen.has(t.at))||all.find(t=>t.at>w.at)||all[0];if(t){halt();show(t.at)}}
 else if(a==='go'){if(w.tip)w.told.add(w.tip.at);play()}
 else if(a==='try'){const t=w.tip;halt();w.g.tryFrom(w.states[t.at],t.at)}
 else if(a==='how'){halt();w.g.modal(howItWent(),true,'wt-dialog')}
 else if(a==='close'){halt();w.g.close()}
}
function halt(){const w=now;w.turn++;w.playing=false;clearTimeout(w.timer);$('#boardShell')?.classList.remove('combo-board');keys()}
function play(){
 const w=now;if(w.at>=w.actions.length)show(0);
 clearTimeout(w.timer);w.playing=true;const id=++w.turn;keys();run(id);
}
const alive=id=>now&&!now.gone&&now.turn===id&&!!$('.wt');
async function run(id){
 while(alive(id)&&now.at<now.actions.length){
  // Pip has something to say here. The game waits until it has been read.
  const t=tipAt(now.at);if(t&&!now.told.has(t.at)){now.playing=false;now.turn++;show(now.at);return}
  await forward(id);if(!alive(id))return;
  await rest((now.calm?900:560)/now.speed);
 }
 if(alive(id)){now.playing=false;keys();line()}
}
const tipAt=i=>now.coach.tips.find(t=>t.at===i)||null;

/* ---- The board ---- */
function show(i){
 const w=now,s=w.states[i];w.at=i;w.tip=tipAt(i);
 w.g.board(s);w.g.hud(s);line();strip();tip();
}
function point(x,cls='teacher'){
 const all=$('#board')?.children,a=all?.[x.a],b=x.b===undefined?a:all?.[x.b];if(!a)return;
 const n=now.states[0].n,d=x.b===undefined?0:x.b-x.a;
 a.classList.add(cls);a.dataset.arrow=!d?'●':d===1?'→':d===-1?'←':d===n?'↓':d===-n?'↑':'●';
 if(b!==a)b.classList.add('lesson-end');
}
// One move, with the same frames as in the game. Faster speeds leave out the fireworks.
async function forward(id){
 const w=now,i=w.at;
 w.tip=null;tip();
 await animate(id,w.states[i],w.actions[i],w.speed);
 // Whoever pressed something else in the meantime decides what is shown.
 if(!alive(id))return;
 handOver($('#boardShell'));show(i+1);
}
// Pip's move, just once and on the real board, and then back to where the game was.
async function demo(){
 const w=now,t=w.tip;if(!t)return;
 halt();const id=w.turn,s=w.states[t.at],r=act(s,t.x);if(!r)return;
 const seat=seated();w.demo=true;w.shown.add(t.at);$('.wt-tip').hidden=true;$('.wt').classList.remove('tipped');$('.wt-now').textContent='Watch what happens!';keys();seat();
 point(t.x);await rest(500);if(!alive(id))return;
 await animate(id,s,t.x,1);if(!alive(id))return;
 handOver($('#boardShell'));w.g.board(r.state);w.g.hud(r.state);await rest(w.calm?2000:1400);if(!alive(id))return;
 // Back to the button it was asked with, unless somebody has gone on to another one.
 const waited=seat.demo&&document.activeElement===$('.wt-play');
 w.demo=false;show(t.at);
 if(waited)$('.wt-demo').focus({preventScroll:true});
}
async function animate(...x){const w=now;w.moving++;try{await frames(...x)}finally{w.moving--}}
async function frames(id,s,x,speed){
 const w=now,{g}=w,r=act(s,x,{record:true}),wait=ms=>rest(ms/speed);
 if(x.k!=='swap'){point(x);await wait(420)}
 if(alive(id)&&!w.calm&&speed<4&&r){
  let before=s;
  for(const f of r.frames){
   if(!alive(id))break;
   if(f.kind==='swap'){g.sound('swap');await g.swap(x.a,x.b);if(!alive(id))break;g.board(f.state);before=f.state;continue}
   if(f.kind==='clear'){
    if(f.powerFX?.length&&speed===1){await g.powers(f);if(!alive(id))break}
    g.frame(f,before);if(f.indices.length)g.match(f,before);await wait(170);if(!alive(id))break;
    g.hud(f.state);g.board(f.state,f);handOver($('#boardShell'));before=f.state;continue;
   }
   if(!f.state)continue;
   g.board(f.state,f);g.hud(f.state);before=f.state;await wait(f.kind==='fall'?240:f.kind==='attack'||f.events?.length?320:160);
  }
 }else if(alive(id)){if(x.k==='swap'){point(x);await wait(w.calm?500:260)}}
}

/* ---- Words and the strip ---- */
function done(x,s){
 return x.k==='shuffle'?'Shuffle':x.k==='more'||x.k==='on'?'Five more moves':x.k==='skill'?'Coworker’s skill':x.k==='tool'?TOOL[x.id]:x.k==='fold'?FOLDS[x.id].name:x.a===x.b?'Power':'';
}
function line(){
 const w=now,n=w.actions.length,el=$('.wt-now');if(!el)return;
 const last=w.at===n,x=w.at?w.actions[w.at-1]:null,what=x?done(x):'',left=w.states[w.at].moves;
 el.textContent=tipAt(w.at)?'Pip’s tip for move '+(w.at+1):last?(w.states[n].status==='won'?'And that was the win.':'That was the last move.'):w.at?'Move '+w.at+' of '+n+(what?' · '+what:''):'The start';
 const r=$('.wt-range');if(r){r.value=w.at;r.setAttribute('aria-valuetext',(w.at?'Move '+w.at+' of '+n:'The start')+', '+plural(left,'move')+' left'+(tipAt(w.at)?', Pip has a tip here':''))}
 mind();
}
function mind(){
 const el=$('.wt-mind');if(!el)return;const c=now.coach,k=c.tips.length;
 // On a slow phone a tip can come when its move has gone by. Then it waits here, and the button lights up.
 const late=c.tips.filter(t=>t.at<now.at&&!now.seen.has(t.at)).length;$('.wt-next')?.classList.toggle('lit',!!late);
 const text=c.sure?'':late?'Pip found '+(late===1?'a tip':late+' tips')+'!':!c.done?'Pip is looking…':k?'':now.states.at(-1).status==='won'?'Pip has nothing to add!':'No tips. Just bad luck!';
 if(el.textContent!==text)el.textContent=text;
 const b=$('.wt-next');if(b){b.disabled=!k;b.innerHTML='<i aria-hidden="true">'+now.g.pip()+'</i><span>'+(k===1?'1 tip':k?k+' tips':'Tips')+'</span>'}
}
function strip(){
 const w=now,el=$('.wt-track');if(!el)return;const n=w.actions.length,x=i=>(i/n*100).toFixed(2)+'%';
 el.style.setProperty('--at',x(w.at));
 el.innerHTML='<i class="wt-done"></i>'+(n<=45?Array.from({length:n+1},(_,i)=>'<b style="left:'+x(i)+'"></b>').join(''):'')+w.coach.tips.map(t=>'<em class="'+(t.at===w.at?'on':'')+'" style="left:'+x(t.at)+'"></em>').join('');
}
function keys(){
 const w=now,b=$('.wt-play');if(!b)return;
 b.innerHTML=w.playing?PAUSE:PLAY;b.setAttribute('aria-label',w.playing?'Pause':w.at>=w.actions.length?'Play from the start':'Play');
 const v=$('.wt-speed');v.textContent=w.speed+'×';v.setAttribute('aria-label','Speed '+w.speed+' times. Change');
}
// Buttons come and go while the keyboard is on one of them. Then the focus moves to the one that took its place:
// Pip's first answer while he talks, otherwise Play. Whoever was somewhere else is left there.
function seated(){
 const had=document.activeElement,inside=!!had?.closest?.('.wt');
 return Object.assign(()=>{
  if(!inside||had.isConnected&&had.offsetParent)return;
  $(now?.tip&&!now.demo?'.wt-go':'.wt-play')?.focus({preventScroll:true});
 },{demo:inside&&had.matches('.wt-demo')});
}
function tip(){
 const seat=seated();talk();seat();
}
function talk(){
 const w=now,el=$('.wt-tip'),t=w.tip;if(!el)return;
 const was=!el.hidden;el.hidden=!t;$('.wt').classList.toggle('tipped',!!t);keys();
 if(!t){if(was)el.innerHTML='';return}
 const back=w.shown.has(t.at)&&t.then;
 el.innerHTML='<span class="wt-pip" aria-hidden="true">'+w.g.pip()+'</span><div><p><b>'+(back||t.say).replace(/^Here! /,'<span class="wt-here">Here! </span>')+'</b></p></div><button class="wt-demo" data-watch="demo" aria-label="Show this move'+(back?' again':'')+'">'+PLAY+'</button><p class="wt-tried">'+triedText(t)+'</p>';
 $('.wt-try').hidden=!w.g.canTry(w.states[t.at]);
 w.seen.add(t.at);w.told.add(t.at);mind();point(t.x);
 // What has no visible reason is shown without asking.
 if(t.then&&t.say.startsWith('Watch')&&!w.shown.has(t.at)&&!(w.waits&&t.at===w.at&&!w.turn)){clearTimeout(w.timer);w.timer=setTimeout(()=>{if(now===w&&w.tip===t&&!w.playing&&$('.wt')&&!$('.wt-stats'))demo()},1900)}
}

/* ---- Pip thinks in the gaps ---- */
function think(){
 const w=now;
 const go=()=>{
  if(now!==w||w.gone||!$('.wt'))return;
  if(document.hidden){setTimeout(()=>later(go),1000);return}
  const c=w.coach,had=c.tips.length,line=!!c.chance;
  slice(c,w.moving?IN_MOTION:AT_REST);
  if(c.tips.length!==had){strip();mind();if(!w.playing&&!w.tip&&tipAt(w.at))show(w.at)}
  // The open card learns what is new without losing its place.
  if(c.done||!line&&c.chance){const card=$('.wt-stats'),y=$('.wt-dialog')?.scrollTop;if(card){const on=card.contains(document.activeElement);card.outerHTML=howItWent();$('.wt-stats h2').id='modal-title';if(y)$('.wt-dialog').scrollTop=y;if(on)$('.wt-stats .primary').focus({preventScroll:true})}}
  if(c.done){mind();return}
  later(go,w.moving);
 };
 later(go);
}

/* ---- How it went ---- */
function chart(c){
 if(!c.chance)return '<p class="wt-wait">Pip is still working this out…</p>';
 // A line that lies on the floor tells nobody anything. It ends where the game was decided.
 const cut=lineEnd(c.chance),n=cut??c.chance.length-1,W=300,H=96,x=i=>8+i/n*(W-16),y=v=>8+(1-v)*(H-16),pts=c.chance.slice(0,n+1).map((v,i)=>x(i).toFixed(1)+' '+y(v).toFixed(1));
 const v=c.chance,part=(a,b)=>{const p=v.slice(a,b);return p.reduce((m,u)=>m+u,0)/Math.max(1,p.length)},say=u=>u>.66?'good':u>.33?'even':'slim',k=Math.max(1,Math.round(n/3));
 const told='The chance started '+say(part(0,k))+', was '+say(part(k,2*k))+' in the middle and '+say(part(2*k,n))+' near the end.';
 return '<figure class="wt-chart"><svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+told+'"><path class="half" d="M8 '+H/2+'H'+(W-8)+'"/><path class="area" d="M8 '+(H-8)+'L'+pts.join('L')+'L'+(W-8)+' '+(H-8)+'z"/><path class="line" d="M'+pts.join('L')+'"/>'+
  c.tips.filter(t=>t.at<=n).map(t=>'<circle class="tip" cx="'+x(t.at).toFixed(1)+'" cy="'+y(v[t.at]).toFixed(1)+'" r="6"/>').join('')+'</svg><figcaption><span>Start</span><span>'+(cut?'Move '+n:'End')+'</span></figcaption></figure>'+
  '<p class="wt-small">'+(c.tips.length?'Higher is better. '+(c.tips.length===1?'The yellow dot is Pip’s tip.':'The yellow dots are Pip’s tips.'):'Higher is better.')+' It is a guess: Pip played on from here and there and counted the wins.'+(c.done?cut?' The line stops at move '+cut+', where the game was as good as decided.':'':' He is still counting, so it may move a little.')+'</p>';
}
function howItWent(){
 const w=now,{coach:c,g}=w,end=w.states.at(-1),won=end.status==='won',k=c.count,helped=c.did?helpedMost(c.did,c.chance&&lineEnd(c.chance)):[];
 const left=won?[]:g.missing(end);
 return '<div class="wt-stats"><h2>How it went</h2>'+
  (c.sure?'':'<section><h3>Chance to win</h3>'+chart(c)+'</section>')+
  (helped.length?'<section><h3>Moves that helped most</h3><ul class="wt-moves">'+helped.map(m=>'<li><b>'+(m.at+1)+'</b><span>'+m.say+'</span></li>').join('')+'</ul></section>':'')+
  (k?.made?'<section><h3>Power-ups</h3><p class="wt-fact"><b>'+k.made+'</b> made'+(won||!k.left?'':', <b>'+k.left+'</b> still on the board at the end')+'.</p></section>':'')+
  (left.length?'<section><h3>Still to go</h3><div class="wt-left">'+left.map(x=>'<span class="dk-goal"><span class="goalicon">'+x.art+'</span><span><b>'+x.n+'</b><small>'+x.label+'</small></span></span>').join('')+'</div></section>':'')+
  '<button class="primary sh-stick" data-action="close">Done</button></div>';
}

/* ---- Your last games ---- */
const day=(t,now=Date.now())=>{const d=x=>{const y=new Date(x);return new Date(y.getFullYear(),y.getMonth(),y.getDate()).getTime()},k=Math.round((d(now)-d(t))/864e5);return k<=0?'Today':k===1?'Yesterday':k<7?k+' days ago':dayLine(new Date(t)).split(', ')[1]};
const PIN=svg('<path d="M6 3.5h12a1 1 0 0 1 1 1V21l-7-4.6L5 21V4.500a1 1 0 0 1 1-1z"/>');
export function gamesPage(list,{head,name}){
 const row=x=>'<li class="sh-card wt-row'+(x.won?' won':'')+'"><button class="wt-open" data-action="watch" data-id="'+x.id+'"><i aria-hidden="true">'+PLAY+'</i><span><b>'+name(x)+'</b><small>'+(x.won?'Won':'Out of moves')+' · '+day(x.at)+'</small></span></button><button class="wt-keep" data-action="watch-keep" data-id="'+x.id+'" aria-pressed="'+!!x.kept+'" aria-label="Keep '+name(x)+'">'+PIN+'<small>'+(x.kept?'Kept':'Keep')+'</small></button></li>';
 const kept=list.filter(x=>x.kept),rest=list.filter(x=>!x.kept),block=(t,a)=>a.length?'<h2 class="wt-head">'+t+'</h2><ul class="wt-list">'+a.map(row).join('')+'</ul>':'';
 return '<section class="sh-page wt-games">'+head+(list.length?block('Kept',kept)+block('The latest',rest)+'<p class="wt-small">The last 20 games stay here, on this device only. Keep the ones you like.</p>':'<p class="sh-card wt-none">Nothing here yet. Finish a level, and you can watch it again.</p>')+'</section>';
}
export const ICONS={play:PLAY,home:ICON.home};
