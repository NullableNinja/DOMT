// The play screen, level openings and win screens. Pure markup: app.mjs owns state and actions.
import {parcelFrames,parcelDemo} from './parcels.mjs';
import {outlined} from './outline.mjs';
import {leaning,hands,trimOf} from './boss-show.mjs';
import {gem,obstacleMarkup} from './art.mjs';
import {OBSTACLES} from './engine.mjs';
import {progressOf,remaining} from './objectives.mjs';

const svg=(size,body)=>'<svg width="'+size+'" height="'+size+'" viewBox="0 0 34 34" aria-hidden="true">'+body+'</svg>';
const ink=(d,c,w=3.6)=>'<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"/>';
export const ICON={
 turn:'<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M14 36a19 19 0 1 1 8 13" fill="none" stroke="#ffc531" stroke-width="7" stroke-linecap="round"/><path d="M5 29l9 14 12-11z" fill="#ffc531"/><path d="M33 22v17m-8-7 8 9 8-9" fill="none" stroke="#fff2d4" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
 belt:'<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="4" y="20" width="56" height="24" rx="12" fill="#6a4f73"/><path d="M15 26l7 6-7 6m12-12 7 6-7 6m12-12 7 6-7 6" fill="none" stroke="#ffc531" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
 home:svg(30,'<path d="M17 5 3.5 16.5h3.7V28a1.6 1.6 0 0 0 1.6 1.6h5.4v-8.2h5.6v8.2h5.4a1.6 1.6 0 0 0 1.6-1.6V16.5h3.7z" fill="currentColor" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>'),
 pause:svg(30,ink('M12 9v16M22 9v16','currentColor',5)),
 end:svg(30,ink('M8 18l6 6 13-14','currentColor',4.5)),
 shuffle:svg(34,ink('M4 10h6c8 0 7 14 15 14h4M4 24h6c3 0 5-2 6-5M19 14c1-2 3-4 6-4h4M25 5l5 5-5 5M25 19l5 5-5 5','#5fe3d4')),
 fold:svg(34,'<path d="M3 8l14 4v17L3 25z" fill="#fff2d4"/><path d="M31 8l-14 4v17l14-4z" fill="#e3c993"/><path d="M17 12v17" stroke="#8f6c3c" stroke-width="1.6" stroke-dasharray="3 2"/>'),
 next:'<svg width="22" height="24" viewBox="0 0 22 24" aria-hidden="true">'+ink('M5 3l12 9L5 21','currentColor',5)+'</svg>',
 coin:'<svg class="dk-coin" viewBox="-1 -1 42 44" aria-hidden="true">'+outlined('<circle cx="20" cy="22.5" r="18" fill="#b8741a"/><circle cx="20" cy="19" r="18" fill="#ffc531"/><circle cx="20" cy="19" r="12.5" fill="none" stroke="#b8741a" stroke-width="2" stroke-dasharray="4 3"/><path d="M20 12.5l2 4.3 4.6.6-3.4 3.2.9 4.6-4.1-2.3-4.1 2.3.9-4.6-3.4-3.2 4.6-.6z" fill="#b8741a"/>',1.6)+'</svg>'
};
const P='M50 8l12.6 26.6 29 3.7-21.3 20 5.5 28.9L50 73 24.2 87.2l5.5-28.9-21.3-20 29-3.7z';
const star=(on,i)=>'<span class="dk-star s'+i+'"><svg viewBox="0 0 100 100" aria-hidden="true">'+outlined('<path d="'+P+'" fill="#dcc596" stroke="#dcc596" stroke-width="10" stroke-linejoin="round"/>',1.7)+'</svg>'+(on?'<svg class="dk-lit" viewBox="0 0 100 100" aria-hidden="true">'+outlined('<path d="'+P+'" transform="translate(0 6)" fill="#b8741a" stroke="#b8741a" stroke-width="12" stroke-linejoin="round"/><path d="'+P+'" fill="#ffc531" stroke="#ffc531" stroke-width="12" stroke-linejoin="round"/><path d="M50 12v42L30 84M50 54l38-14M50 54l21 28M50 54L12 40" fill="none" stroke="#e59f1c" stroke-width="2.5" stroke-linecap="round"/>',1.7)+'</svg>':'')+'</span>';
export const starRow=n=>'<div class="dk-stars" role="img" aria-label="'+n+' of 3 stars">'+[1,2,3].map(i=>star(i<=n,i)).join('')+'</div>';

export function playDesk({title,kicker='',room,playing,meta='',board,tools,extra='',ball=''}){
 return '<div class="dk'+(board.includes('class="pz-walk"')?' has-walk':'')+'" style="'+room+'"><div class="dk-room" aria-hidden="true"></div>'+
 '<header class="dk-top"><button class="dk-round dk-home" data-action="leave" aria-label="Home">'+ICON.home+'</button><h1 class="dk-tab'+(title.length>16?' long':'')+'">'+(kicker?'<small>'+kicker+'</small>':'')+'<span>'+title+'</span></h1>'+ball+
 '<button class="dk-round" data-action="'+(playing?'pause':'result')+'" aria-label="'+(playing?'Pause':'Results')+'">'+(playing?ICON.pause:ICON.end)+'</button></header>'+
 '<div id="hud" class="hud dk-hud"></div><div id="boardMeta" class="dk-meta">'+meta+'</div><div class="dk-field">'+board+'</div>'+
 '<div class="dk-tray">'+extra+'<div id="mobileboost" class="dk-kit">'+tools+'</div></div></div>';
}
export const tool=({action,art,name,count,label,attrs='',disabled=false,active=false})=>
 '<button class="dk-tool'+(active?' active':'')+'" data-action="'+action+'" '+attrs+' aria-label="'+(label||name)+'" '+(disabled?'disabled':'')+'>'+art+'<span>'+name+'</span>'+(count===undefined?'':'<b class="dk-num">'+count+'</b>')+'</button>';

/* ---- Openings ---- */
const VERB={color:'Collect',obstacles:'Clear',seams:'Cut',restore:'Mend',cargo:'Deliver',unfold:'Open',fire:'Fire',boss:'Defeat'};
// A goal that starts part way, like paper that is already mended, opens with the number on the bar.
const due=(s,g)=>s.turn||g.kind==='boss'?remaining(g):g.total;
const moves=n=>'in '+n+' move'+(n===1?'':'s');
// A routine level opens on the board itself. One banner, no popup.
export function openingCall(s,goals,goalArt,note='',row=''){
 const todo=goals.filter(g=>remaining(g)>0),one=todo.length===1?todo[0]:null;
 const label=todo.map(g=>g.text).join(', ')+' '+moves(s.moves);
 const body=one?.kind==='concept'?'<span class="dk-call-art">'+goalArt(s,one)+'</span><span class="dk-call-copy"><b>'+one.text+'</b><b>'+moves(s.moves)+'</b></span>':one?'<span class="dk-call-art">'+goalArt(s,one)+'</span><span class="dk-call-copy"><b>'+(VERB[one.kind]||'Clear')+'</b><strong>'+due(s,one)+'</strong><b>'+(one.kind==='boss'?'HP ':'')+moves(s.moves)+'</b></span>':
  '<span class="dk-call-copy"><span class="dk-call-many">'+todo.map(g=>'<span><span class="dk-call-art">'+goalArt(s,g)+'</span><strong>'+due(s,g)+'</strong></span>').join('')+'</span><b>'+moves(s.moves)+'</b></span>';
 return '<button class="dk-call" data-action="start-board" aria-label="'+label+'. Start now">'+row+'<span class="dk-call-sheet">'+body+'</span><span class="dk-call-tap">'+(note||'Tap to start now')+'</span></button>';
}
const only=new Set(['laminate','glue','staple','ink','wax','slime','frost','crease','memo','payroll','spotlight','carbon','blackout','bubble','magnet','docket']);
const beside=new Set(['tape','audit','elementseal','cabinet','archivebox','desk']);
const gathered=new Set(['colorlock','receipt']);
// Which hit to show at each step. Checked against engine.move() in desk-test.mjs.
export function demoPlan(id){
 const o=OBSTACLES[id];
 if(!o||['foil','vault','shutter'].includes(id))return null;
 if(gathered.has(id))return [{at:'beside',left:o.hp-3}];
 if(id==='contract')return [{at:'on',left:0}];
 if(id==='mailbox'||id==='printer')return [{at:'beside',left:0}];
 const kind=i=>only.has(id)?'on':beside.has(id)||o.solid?'beside':i===0&&o.hp>1?'beside':'on';
 return Array.from({length:o.hp},(_,i)=>({at:kind(i),left:o.hp-i-1}));
}
// 3x3 boards. Swap always brings cell 5 or 8 upward; `hit` is the row that clears.
const SCENES={
 beside:{tiles:[0,0,3,4,null,0,2,1,3],from:5,to:2,hit:[0,1,2]},
 on:{tiles:[1,3,2,4,4,3,2,1,4],from:8,to:5,hit:[3,4,5]},
 side:{tiles:[0,2,3,0,null,1,3,0,2],from:7,to:6,hit:[0,3,6]}
};
export const sceneFor=(id,at)=>SCENES[at==='on'?'on':id==='archivebox'?'side':'beside'];
export function demoFrames(id){
 const plan=demoPlan(id),def=OBSTACLES[id];if(!plan)return [];
 const out=[];let hp=def.hp;
 const fake={boss:null,turn:0};
 plan.forEach((step,n)=>{
  const sc=sceneFor(id,step.at),center=step.at==='on'?4:def.solid?null:4;
  const draw=(tiles,o,extra={})=>({step:n,html:tiles.map((c,i)=>{
   const cls=['dk-mini',extra.hit?.includes(i)?'clearing':'',extra.swap?.includes(i)?'swapping':'',extra.struck&&i===4?'struck':'',extra.fresh?.includes(i)?'fresh':''].filter(Boolean).join(' ');
   const block=i===4&&o>0?obstacleMarkup(fake,0,{type:id,hp:o,goal:true,...(['elementseal','colorlock','receipt'].includes(id)?{color:0}:{})},!!def.solid):'';
   return '<span class="'+cls+'" style="--i:'+i+'">'+(c===null||c===undefined?'':'<span class="piece">'+gem(c)+'</span>')+block+'</span>'
  }).join(''),hand:extra.hand?sc:null,ms:extra.ms});
  const t=[...sc.tiles];t[4]=center===null?null:4;
  const u=[...t];[u[sc.from],u[sc.to]]=[u[sc.to],u[sc.from]];
  const after=u.map((c,i)=>sc.hit.includes(i)?[3,1,2,0,2,1,1,0,3][i]:c);if(center===null&&step.left>0)after[4]=null;else if(center===null)after[4]=2;
  out.push(draw(t,hp,{hand:true,ms:1000}),draw(u,hp,{swap:[sc.from,sc.to],ms:380}),draw(u,hp,{hit:sc.hit,struck:true,ms:330}));
  hp=Math.max(0,step.left);
  out.push({...draw(after,hp,{fresh:sc.hit,struck:true,ms:n===plan.length-1?1500:800}),done:n+1});
 });
 return out;
}
// Plays until its card closes. With motion off, show the board before and after.
export function playDemo(root,motion){
 const stage=root.querySelector('.dk-demo'),id=stage?.dataset.ob;if(!id)return;
 const frames=id==='cargo'?parcelFrames():demoFrames(id),grid=stage.querySelector('.dk-mini-board'),hand=stage.querySelector('.dk-hand');
 const steps=[...root.querySelectorAll('.dk-step')];
 const show=f=>{
  grid.innerHTML=f.html;
  hand.className='dk-hand'+(f.hand?' on':'');
  if(f.hand){const {from,to}=f.hand;hand.style.cssText='--c:'+from%3+';--r:'+Math.floor(from/3)+';--mx:'+(to%3-from%3)+';--my:'+(Math.floor(to/3)-Math.floor(from/3))}
  steps.forEach((el,i)=>el.classList.toggle('on',i<(f.done??f.step)));
 };
 if(!motion){show({...frames[0],hand:null});return}
 let i=0;
 const tick=()=>{if(!stage.isConnected)return;const f=frames[i%frames.length];show(f);i++;setTimeout(tick,f.ms)};
 tick();
}
const WHERE={on:'On it',beside:'Beside it'};
function demoMarkup(id){
 if(id==='cargo')return parcelDemo();
 const plan=demoPlan(id);if(!plan)return '';
 const side=id==='desk'?'Above or below':id==='archivebox'?'Left or right':null;
 return '<div class="dk-demo" data-ob="'+id+'" aria-hidden="true"><div class="dk-mini-wrap"><div class="dk-mini-board"></div><span class="dk-hand"></span></div>'+
  '<div class="dk-steps">'+plan.map((p,i)=>'<span class="dk-step"><i>'+(i+1)+'</i>'+(plan.length>2?'':side||WHERE[p.at])+'</span>').join('')+'</div></div>';
}
export const tally=(s,goals,goalArt)=>'<div class="dk-tally"><span class="dk-tag"><b>'+s.moves+'</b>move'+(s.moves===1?'':'s')+'</span>'+goals.map(g=>'<span class="dk-goal"><span class="goalicon">'+goalArt(s,g)+'</span><span><b>'+due(s,g)+'</b><small>'+(g.kind==='boss'?'HP':g.label)+'</small></span></span>').join('')+'</div>';
export function openingCard({s,level,fresh,goals,goalArt,tips=[],mate,room}){
 const [first,...rest]=fresh;
 return '<div class="dk-card" style="'+room+'"><div class="dk-card-art" aria-hidden="true">'+mate+'</div><span class="dk-tab">'+level+'</span><div class="dk-sheet">'+
  '<h2>'+first.name+'</h2><p class="dk-rule">'+first.text+'</p>'+(first.demo||demoMarkup(first.id)||'<div class="dk-exhibit" aria-hidden="true">'+first.art+'</div>')+
  rest.map(x=>'<div class="dk-also"><span aria-hidden="true">'+x.art+'</span><p><b>'+x.name+'</b> '+x.text+'</p></div>').join('')+
  tips.map(t=>'<p class="dk-tip">'+t+'</p>').join('')+(goals.length?tally(s,goals,goalArt):'')+'</div><button class="dk-go" data-action="start-board">Play</button></div>';
}
// The card says what there is to beat and has one thing to explain: the marks.
export const besides=goals=>goals.filter(g=>g.kind!=='boss');
export function bossCard({s,level,boss,art,attack,goals,goalArt,tips=[],room}){
 return '<div class="dk-card boss bs-card" style="'+room+';'+trimOf(boss.sprite)+'"><span class="dk-tab">'+level+'</span><div class="dk-suspect">'+leaning(boss.sprite,art)+'</div><div class="dk-sheet">'+hands(boss.sprite)+
  '<h2>'+boss.name+'</h2>'+(boss.intro?'<p class="dk-quote">“'+boss.intro+'”</p>':'')+'<p class="dk-rule">'+attack+'</p>'+
  tips.map(t=>'<p class="dk-tip">'+t+'</p>').join('')+tally(s,besides(goals),goalArt).replace('</span>','</span><span class="dk-tag bs-hp"><b>'+s.bossHP+'</b>HP</span>')+'</div><button class="dk-go" data-action="start-board">Face '+boss.name+'</button></div>';
}

/* ---- Endings ---- */
const coins=n=>n?'<span class="dk-earned" aria-label="'+n+' coins earned">'+ICON.coin+'<b data-count="'+n+'">+'+n+'</b></span>':'';
const chips=(list,max=2)=>list.length?'<div class="dk-loot">'+(list.length>max+1?[...list.slice(0,max),'+'+(list.length-max)+' more']:list).map(x=>'<span>'+x.replace(/^(.+) · (\+\d.*)$/,'<i>$1</i> <b>$2</b>')+'</span>').join('')+'</div>':'';
export const scraps=n=>'<span class="dk-scraps" aria-hidden="true">'+Array.from({length:n},(_,i)=>{const a=i*2.399,q=90+(i*53%130);return '<i style="--x:'+Math.round(Math.cos(a)*q)+'px;--y:'+Math.round(Math.sin(a)*q-60)+'px;--r:'+(i*97%360)+'deg;--c:'+i%6+'" class="k'+i%6+'"></i>'}).join('')+'</span>';
// A first win shows the world's picture with its new piece instead of a plain line.
export function winSheet({title,stars,coin,mate,line,loot,main,map,notes='',picture=''}){
 return '<div class="dk-end win">'+starRow(stars)+scraps(22)+'<div class="dk-end-head"><h2>'+title+'</h2>'+coins(coin)+'</div>'+
  (picture?'<div class="dk-said pictured">'+picture+mate+'<p>'+line+'</p></div>':'<div class="dk-said">'+mate+'<p>'+line+'</p></div>')+chips(loot)+notes+
  '<div class="dk-actions"><button class="dk-plain" data-action="'+map.action+'">'+map.label+'</button><button class="dk-go'+(main.label.length>9?' long':'')+'" data-action="'+main.action+'"><span>'+main.label+'</span>'+ICON.next+'</button></div></div>';
}
// What happened, then what can be done about it. On a phone held sideways the two stand side by side.
// One big button, the moves for coins and a quiet way out. Pip's gift is on the big button itself, so that nobody can
// miss it by pressing the wrong one. `aside` is all other help, one tap away.
export function lossSheet({title,left,mate,line,more,map,gift=null,notes='',offers='',streak='',aside=null,again=''}){
 return '<div class="dk-end loss"><div class="dk-told"><div class="dk-end-head"><h2>'+title+'</h2></div><div class="dk-said">'+mate+'<p>'+line+'</p></div>'+streak+
  '<div class="dk-left">'+left.map(g=>'<span class="dk-goal"><span class="goalicon">'+g.art+'</span><span><b>'+g.n+'</b><small>'+g.label+' left</small></span></span>').join('')+'</div>'+notes+'</div><div class="dk-choose">'+offers+
  (more?'<button class="'+(more.again?'dk-link':'dk-plain')+' wide" data-action="continue" '+(more.disabled?'disabled':'')+'>'+more.label+'</button>':'')+
  '<div class="dk-actions"><button class="dk-go'+(gift?' gift':'')+'" data-action="retry">'+(gift?'<i aria-hidden="true">'+gift.art+'</i><span>Try again, free<small>Pip adds '+gift.text+'</small></span>':'<span>Try again, free</span>')+'</button></div>'+
  '<div class="ls-quiet"><button class="dk-link" data-action="'+map.action+'">'+map.label+'</button>'+(aside?'<button class="dk-link" data-action="'+aside.action+'">'+aside.label+'</button>':'')+again+'</div></div></div>';
}
const point=(r,a)=>(200+r*Math.sin(a*Math.PI/180)).toFixed(1)+' '+(200-r*Math.cos(a*Math.PI/180)).toFixed(1);
const pleats=(R,n,a,b)=>'<circle cx="200" cy="200" r="'+(R-10)+'" fill="'+b+'"/>'+Array.from({length:n},(_,i)=>{const w=360/n,at=i*w;return '<path d="M200 200L'+point(R-9,at)+'L'+point(R,at+w/2)+'z" fill="'+a+'"/><path d="M200 200L'+point(R,at+w/2)+'L'+point(R-9,at+w)+'z" fill="'+b+'"/>'}).join('');
const rosette='<svg class="dk-rosette" viewBox="0 0 400 400" aria-hidden="true">'+pleats(194,30,'#12b3a4','#08766f')+pleats(163,26,'#fff2d4','#ecd9b0')+'</svg>';
export function bossWin({boss,stars,coin,line,story,score='',loot,payday,stamp,main,map,room,after=''}){
 return '<div class="dk-closed" style="'+room+'"><div class="dk-closed-room" aria-hidden="true"></div><div class="dk-closed-stage">'+rosette+'<div class="dk-closed-boss">'+boss.art+'</div><span class="dk-cannon" aria-hidden="true"></span><span class="dk-cannon r" aria-hidden="true"></span>'+scraps(34)+starRow(stars)+'</div>'+
  '<div class="dk-folder"><h2 class="dk-stamp">Case <br>closed</h2><p class="dk-hired">'+(coin?'<span><span data-count="'+coin+'">+'+coin+'</span> coins.</span> ':'')+line+'</p>'+(story?'<p class="dk-story">'+story+'</p>':'')+score+after+chips(loot)+
  (payday||stamp?'<div class="dk-extras">':'')+(payday?'<button class="dk-ticket" data-action="payday" data-id="'+payday.id+'"><span><b>Payday</b>'+payday.name+'</span><span><b>6</b>moves</span></button>':'')+
  (stamp?'<button class="dk-post" data-action="stamp" data-id="'+stamp.id+'" aria-label="Bonus. '+stamp.name+'">'+stamp.art+'<b>Bonus</b></button>':'')+(payday||stamp?'</div>':'')+
  '<div class="dk-foot"><button class="dk-go" data-action="'+main.action+'"><span>'+main.label+'</span></button><button class="dk-link" data-action="'+map.action+'">'+map.label+'</button></div></div></div>';
}
export {progressOf};
