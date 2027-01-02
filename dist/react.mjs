// The office notices what you do. Every reaction here starts from one thing the player did, and
// nothing here reads or changes a board, a rule, a random order or how long the game waits.
// The first half plans motion as plain numbers. The second half plays it, moving only
// translate, rotate, scale and opacity.
import {bounds} from './pieces.mjs';
import {progressOf} from './objectives.mjs';

/* ---- Plans ---- */
// The owner asked for a shake he can notice: the first version, held to 6 px, was quieter than before.
export const CAP={px:10,deg:.7};
export const SHAKES={full:'Full',gentle:'Gentle',off:'Off'};
const AMOUNT={full:1,gentle:.5,off:0};
export const shakeOf=settings=>Object.hasOwn(AMOUNT,settings?.shake)?settings.shake:'full';
const held=(v,max)=>Math.max(-max,Math.min(max,v))||0;
const px=v=>+held(v,CAP.px).toFixed(2)+'px';
const deg=v=>+held(v,CAP.deg).toFixed(3)+'deg';

// The desk is a stack of separate things, so they never move as one sheet:
// each answers a little later, a little less, and some lean the other way.
const PARTS={
 field:{far:1,lean:.8,late:0},
 hud:{far:.72,lean:-1,late:16},
 top:{far:.5,lean:.7,late:26},
 line:{far:.5,lean:0,late:12},
 kit:{far:.72,lean:-.7,late:22},
 room:{far:-.45,lean:0,late:12}
};
// How a push dies away: [when, how far]. Dry for a refusal, looser for a blast, flat for a drop.
// The far point has to stay for a few frames. A swing that is over in one frame is only a buzz.
const SHAPES={
 knock:[[0,0],[.17,1],[.32,.84],[.58,-.36],[.8,.12],[1,0]],
 push:[[0,0],[.14,1],[.24,.86],[.5,-.34],[.74,.12],[1,0]],
 drop:[[0,0],[.3,-1],[.56,.62],[.76,-.2],[1,0]]
};
// One push for every part of the desk. x and y are -1 to 1, size is 0 to 1.
export function plan(shape,{x=0,y=0,turn=0,dip=0,size=1,ms=250,at=0}={}){
 const out={},long=Math.max(1,Math.hypot(x,y));x/=long;y/=long;size=Math.min(1,size);
 for(const [name,p] of Object.entries(PARTS)){
  const side=name==='room'?-1:1;
  out[name]={
   frames:SHAPES[shape].map(([offset,k])=>({offset,
    translate:px(x*k*p.far*size*CAP.px)+' '+px(y*k*p.far*size*CAP.px),
    rotate:deg(turn*k*p.lean*size*CAP.deg),
    ...(dip&&name==='field'?{scale:String(+(1-Math.max(0,k)*dip*size).toFixed(4))}:{})})),
   options:{duration:ms,delay:at+p.late*(side>0?1:.5),easing:'linear'}
  };
 }
 return out;
}
// Several shakes in a few seconds get smaller, and a rest brings the full one back.
export function createCalmer(){
 let tired=0,last=-1e9;
 return now=>{
  tired*=Math.exp(-Math.max(0,now-last)/1700);last=now;
  const k=Math.max(.4,1/(1+.45*tired));tired++;return k;
 };
}
// What a power does to the desk, and when its blast lands. See launch() in effects.mjs.
const KIND={row:['row',150],col:['col',150],bomb:['pop',240],dragon:['pop',240],prism:['jump',190],stamp:['pop',215],
 plane:['peck',450],crane:['peck',330],kite:['peck',210],fan:['peck',230],cut:['peck',110]};
const RANK={jump:4,pop:3,row:2,col:2,peck:1};
// The one push a whole blast gives. Rows and columns fired together make everything jump.
export function forceOf(events,cleared,n,plan=null){
 const list=(events||[]).filter(e=>KIND[e.type]);if(!list.length)return null;
 const kinds=new Set(list.map(e=>KIND[e.type][0])),lead=list.reduce((a,b)=>RANK[KIND[b.type][0]]>RANK[KIND[a.type][0]]?b:a);
 let [kind,at]=KIND[lead.type];
 if(kinds.has('row')&&kinds.has('col')&&kind!=='pop')kind='jump';
 const size=Math.min(1,.42+cleared/34+(list.some(e=>e.combined)?.25:0))*(kind==='peck'?.55:1);
 const hit=kind==='peck'&&lead.targets?.length?lead.targets.at(-1):lead.i;
 const ox=n>1?hit%n/(n-1)*2-1:0,oy=n>1?Math.floor(hit/n)/(n-1)*2-1:0;
 // With a plan the push lands on the first piece the power hits, and the edge moves on the last.
 const when=plan?.of(lead);
 return {kind,size,at:when?when.hit:at+(lead.delay||0),...(when?{edge:when.last}:{}),i:hit,ox,oy};
}
export function pushOf(f){
 const away=f.ox>0?-1:1;
 return f.kind==='row'?plan('push',{x:away,turn:away*.5,size:f.size,ms:380,at:f.at}):
  f.kind==='col'?plan('push',{y:-1,size:f.size,ms:400,at:f.at}):
  f.kind==='jump'?plan('push',{y:-1,turn:away*.7,dip:-.006,size:f.size,ms:430,at:f.at}):
  plan('push',{x:-f.ox*.75,y:f.oy>.2?-.8:.8,turn:-f.ox*.9,dip:.014,size:f.size,ms:340,at:f.at});
}
// How warm the light gets. It climbs with the chain and never jumps.
export const warmth=chain=>chain<3?0:Math.min(.8,.35+(chain-3)*.1);
// What hangs in each painted office, in percent of the picture: where it is and where it is tied.
// One row per picture in offices.webp. They are the picture itself, cut out and hung up again.
const HANGING=[
 [[13,24,9,42,13,0],[27,26,5,16,27,10]],[[52,10,7,18,52,0],[4,26,6,32,4,0]],[[46,30,6,22,46,8],[79,30,6,22,79,8]],
 [[26,8,6,18,26,0],[78,8,7,16,78,0],[34,14,5,18,34,0]],[[7,32,9,44,7,0],[78,8,12,20,78,0]],[[51,8,11,22,51,0],[20,22,8,34,20,0]]
];
const PICTURE={'0%,0%':0,'100%,0%':1,'0%,49%':2,'100%,49%':3,'0%,100%':4,'100%,100%':5};

/* ---- Playing them ---- */
const el=(cls,parent,css='')=>{const x=document.createElement('i');x.className=cls;x.setAttribute('aria-hidden','true');x.style.cssText=css;parent.append(x);return x};
const spread=(k,n,from,to)=>n<2?(from+to)/2:from+(to-from)*k/(n-1);

export function createReact(settings,{sound=()=>{}}={}){
 const ease=createCalmer(),moving=new Set(),timers=new Set(),paper=new Set();
 let root=null,parts={},lights=[],desk=null,strongest=0,shaking=[],until=0,cleared=0,seen=null,helped=false,hold=null,dent=null,turn=0,glow=0,cool=0,stirred=0;
 const calm=()=>!settings().motion||matchMedia('(prefers-reduced-motion: reduce)').matches;
 const amount=()=>calm()?0:AMOUNT[shakeOf(settings())];
 const plainPhone=()=>document.documentElement.classList.contains('easy');
 const live=()=>root?.isConnected&&!document.hidden;
 const later=(f,ms)=>{const t=setTimeout(()=>{timers.delete(t);f()},ms);timers.add(t)};
 function play(x,frames,options){
  if(!x?.animate||document.hidden)return null;
  const a=x.animate(frames,typeof options==='number'?{duration:options,easing:'ease-out'}:options);
  moving.add(a);a.finished.then(()=>moving.delete(a),()=>moving.delete(a));return a;
 }
 // Loose paper cleans itself up, and there is never much of it.
 function throwPaper(cls,parent,css,frames,options){
  if(paper.size>26||!parent)return;
  const x=el(cls,parent,css),done=()=>{paper.delete(x);x.remove()};paper.add(x);
  thrown.push(()=>{const a=play(x,frames,{fill:'both',...options});if(!a)return done();a.finished.then(done,done)});
  // All the paper of one moment is laid out first and then set off together. See tween() in effects.mjs.
  if(thrown.length===1)queueMicrotask(()=>{for(const go of thrown.splice(0))go()});
 }
 const thrown=[];
 function stop(){
  for(const t of timers)clearTimeout(t);timers.clear();
  for(const a of [...moving])a.cancel();moving.clear();
  for(const x of paper)x.remove();paper.clear();
  if(hold){clearTimeout(hold.clock);for(const a of hold.made)a.cancel()}
  dent?.remove();shaking=[];until=0;hold=null;dent=null;glow=0;
 }
 // The whole desk makes one movement at a time. A stronger one takes over, a weaker one is let go.
 // While a chain is still running only the parts in `only` move, to leave the phone its breath.
 function shake(moves,size,ms,only=null){
  const k=amount(),now=performance.now();if(!k||!live())return false;
  if(now<until&&size<=strongest)return false;
  for(const a of shaking)a.cancel();
  strongest=size;until=now+ms;
  shaking=Object.entries(moves).filter(([name])=>!only||only.includes(name)).map(([name,m])=>play(parts[name],m.frames,m.options)).filter(Boolean);
  return true;
 }
 const scale=size=>size*amount()*ease(performance.now());

 // Measured once per screen size, never while something moves.
 function box(){
  if(desk)return desk;
  const a=root.getBoundingClientRect(),b=root.querySelector('.board-shell').getBoundingClientRect();
  desk={w:a.width,h:a.height,x:b.left-a.left,y:b.top-a.top,bw:b.width,bh:b.height};
  // Loose sheets stay between the board and the buttons. They never cover Hint or a tool.
  const low=Math.min(...[...root.querySelectorAll('.dk-kit button,.dk-kit .dk-mate-note')].map(x=>x.getBoundingClientRect().top).filter(Boolean));
  parts.under.style.clipPath=Number.isFinite(low)&&innerWidth<innerHeight?'inset(0 0 '+Math.max(0,a.bottom-low+2).toFixed(0)+'px 0)':'';
  return desk;
 }
 window.addEventListener('resize',()=>{desk=null});
 document.addEventListener('visibilitychange',()=>{if(document.hidden){stop();for(const x of lights)x.getAnimations().forEach(a=>a.cancel())}});

 function mount(){
  const at=document.querySelector('#main>.dk');if(!at)return;
  stop();root=at;desk=null;seen=null;helped=false;cleared=stirred=0;
  document.documentElement.dataset.shake=shakeOf(settings());
  later(()=>{if(live())box()},900);
  const q=s=>root.querySelector(s);
  parts={field:q('.dk-field'),hud:q('.dk-hud'),top:q('.dk-top'),line:q('.dk-line'),kit:q('.dk-kit'),room:q('.dk-room')};
  const back=document.createElement('div');back.className='rx-back';back.setAttribute('aria-hidden','true');
  const plain=!root.style.getPropertyValue('--room-light'); // Cut-outs only fit the picture in its own light.
  const room=plain&&PICTURE[root.style.getPropertyValue('--world-x').trim()+','+root.style.getPropertyValue('--world-y').trim()];
  for(const [x,y,rx,ry,px,py] of HANGING[room]||[])el('rx-hang',parts.room,'clip-path:ellipse('+rx+'% '+ry+'% at '+x+'% '+y+'%);transform-origin:'+px+'% '+py+'%');
  lights=[el('rx-warm',back),el('rx-warm low',back)];parts.room.after(back);parts.back=back;
  const under=document.createElement('div');under.className='rx-under';under.setAttribute('aria-hidden','true');root.append(under);parts.under=under;
 }

 /* Light and air */
 function warm(to,ms=260){
  if(to===glow)return;glow=to;
  for(const x of lights)play(x,{opacity:to},{duration:calm()?700:ms,easing:'ease-out',fill:'forwards'});
 }
 function sway(power){
  if(calm()||plainPhone()||!live())return;
  const a=1.6+2.4*power;
  root.querySelectorAll('.rx-hang').forEach((x,i)=>{const d=i%2?-a:a;
   play(x,[0,d,-d*.72,d*.45,-d*.22,0].map(v=>({rotate:v+'deg'})),{duration:1500+i*180,easing:'ease-in-out'})});
 }
 function dust(n){
  if(calm()||plainPhone()||!live())return;const b=box();
  for(let k=0;k<n;k++){const x=spread(k,n,4,94)+(k*37%9)-4,s=5+k*5%5,drift=(k%2?-1:1)*(8+k*7%14);
   throwPaper('rx-scrap c'+k%5,parts.back,'left:'+x+'%;width:'+s+'px;height:'+(s*.7).toFixed(1)+'px',
    [{translate:'0 -14px',rotate:'0deg',opacity:1},{translate:drift+'px '+b.y*.55+'px',rotate:(k%2?-1:1)*200+'deg',opacity:1,offset:.6},{translate:drift*.3+'px '+(b.y+30)+'px',rotate:(k%2?-1:1)*420+'deg',opacity:0}],
    {duration:900+k*83%500,delay:k*41%220,easing:'cubic-bezier(.4,.1,.7,.9)'})}
 }
 // Corners of paper along the edge the blast ran into.
 function ruffle(f,s){
  if(calm()||plainPhone())return;
  const b=bounds(s),r=Math.floor(f.i/s.n),c=f.i%s.n,d=box(),n=3+Math.round(f.size*2),wide=d.bw/(b.right-b.left+1),tall=d.bh/(b.bottom-b.top+1);
  for(const side of [-1,1])for(let k=0;k<n;k++){
   const off=(k-(n-1)/2)*13,row=f.kind==='row';
   const x=row?(side<0?d.x+13:d.x+d.bw-13):d.x+(c-b.left+.5)*wide+off,y=row?d.y+(r-b.top+.5)*tall+off:side<0?d.y+8:d.y+d.bh-8;
   const base=row?(side<0?180:0):side<0?-90:90,flap=(k%2?-1:1)*(16+k*5);
   throwPaper('rx-flap',root,'left:'+x+'px;top:'+y+'px',
    [{rotate:base+'deg',scale:'0 1'},{rotate:base+flap+'deg',scale:'1.15 1',offset:.28},{rotate:base-flap*.6+'deg',scale:'1 .8',offset:.55},{rotate:base+flap*.3+'deg',scale:'.7 1',offset:.8},{rotate:base+'deg',scale:'0 1'}],
    {duration:430,delay:(f.edge??f.at+30)+k*16,easing:'ease-out'});
  }
 }
 // Sheets under the board: they hop out and slip back, or one goes for good.
 function sheets(n,at=0){
  if(calm()||plainPhone()||!live())return;const b=box();
  for(let k=0;k<n;k++){const x=b.x+b.bw*spread(k,n,.1,.72),t=(k%2?-1:1)*(4+k*2);
   throwPaper('rx-sheet',parts.under,'left:'+x+'px;top:'+(b.y+b.bh-62)+'px',
    [{translate:'0 0',rotate:'0deg'},{translate:(k%2?-4:5)+'px '+(34+k*5%9)+'px',rotate:t+'deg',offset:.34},{translate:'0 '+(22+k*4)+'px',rotate:-t*.5+'deg',offset:.62},{translate:'0 0',rotate:'0deg'}],
    {duration:620,delay:at+k*34,easing:'ease-in-out'})}
 }
 function slideOff(){
  if(calm()||!live())return;const b=box();
  throwPaper('rx-sheet big',parts.under,'left:'+(b.x+b.bw*.5)+'px;top:'+(b.y+b.bh-104)+'px',
   [{translate:'0 0',rotate:'0deg'},{translate:'14px 38px',rotate:'4deg',offset:.3},{translate:'26px 44px',rotate:'6deg',offset:.48},{translate:(b.w-b.x-b.bw*.5+40)+'px 52px',rotate:'14deg'}],
   {duration:900,delay:120,easing:'cubic-bezier(.5,.1,.8,.7)'});
 }

 /* People. They use the poses they have and go back to what they were doing. */
 const mate=()=>root?.querySelector('.dk-mate .creature,.dk-mate-note .creature,.dk-mate .pet,.dk-mate-note .pet');
 const chief=()=>root?.querySelector('.boss-hud .creature');
 function pose(x,name,ms){
  const figure=x?.matches('[data-pose]')?x:x?.querySelector('[data-pose]'),was=figure?.dataset.pose;
  if(!figure||was==='defeated'||was==='asleep'||was===name)return;
  figure.dataset.pose=name;later(()=>{if(figure.dataset.pose===name)figure.dataset.pose=was},ms);
 }
 const MOVES={
  no:[{rotate:'0deg'},{rotate:'-9deg',translate:'-2px 0',offset:.2},{rotate:'8deg',translate:'2px 0',offset:.45},{rotate:'-5deg',offset:.7},{rotate:'0deg'}],
  hop:[{translate:'0 0',scale:'1 1'},{translate:'0 2px',scale:'1.07 .9',offset:.14},{translate:'0 -13px',scale:'.95 1.08',offset:.42},{translate:'0 1px',scale:'1.06 .93',offset:.66},{translate:'0 -4px',offset:.82},{translate:'0 0',scale:'1 1'}],
  lean:[{scale:'1',rotate:'0deg'},{scale:'1.14',rotate:'5deg',translate:'3px -3px',offset:.25},{scale:'1.14',rotate:'5deg',translate:'3px -3px',offset:.75},{scale:'1',rotate:'0deg'}],
  duck:[{translate:'0 0',scale:'1 1'},{translate:'0 9px',scale:'1.08 .78',offset:.16},{translate:'0 9px',scale:'1.08 .8',offset:.66},{translate:'0 0',scale:'1 1'}]
 };
 const act=(x,move,ms,delay=0)=>{if(!calm()&&x)play(x,MOVES[move],{duration:ms,delay,easing:'ease-in-out'})};
 const tint=()=>{const shell=root?.querySelector('.board-shell');if(shell&&live())throwPaper('rx-tint',shell,'',[{opacity:0},{opacity:.22,offset:.35},{opacity:0}],{duration:720,easing:'ease-in-out'})};

 /* ---- What the player did ---- */
 // A swap that cannot be: the two pieces shake their heads and the desk knocks once.
 function refuse(s,a,b,hard){
  if(!live())return;
  const down=a!==b&&a%s.n===b%s.n,way=b<a?-1:1;
  if(!amount())tint();
  if(calm())return;
  const size=scale(hard?1:.9);
  shake(plan('knock',{x:down?0:way,y:down?way:0,turn:down?.55*way:way,size,ms:hard?250:230}),size,300);
  const no=.7+.3*Math.min(1,size||1),board=root.querySelector('#board');
  for(const [i,d] of [[a,way],[b,-way]]){
   const at=k=>(down?'0% '+k*d+'%':k*d+'% 0%');
   play(board.children[i]?.querySelector(':scope>.piece'),[[0,26,0],[.2,-7,-11],[.42,5,10],[.64,-3,-7],[.84,1,3],[1,0,0]].map(([offset,k,r])=>({offset,translate:at(k),rotate:r*no+'deg'})),{duration:300,easing:'ease-out'});
  }
  play(root.querySelector('.dk-hud .moves'),[0,-3.2,2.6,-1.4,0].map(r=>({rotate:r*no+'deg'})),{duration:330,delay:40,easing:'ease-out'});
  act(mate(),'no',380,60);pose(mate(),'startled',420);
  const boss=chief();act(boss,'lean',640,40);pose(boss,'windup',640);
 }
 // Before the powers of one wave are shown. The push is timed to land with the blast.
 function blast(frame,s,plan){
  const f=forceOf(frame.powerFX,frame.indices?.length||0,s?.n||8,plan);if(!f||!live()||calm())return;
  const size=scale(f.size),moves=pushOf({...f,size});
  if(size){
   if(parts.field)parts.field.style.transformOrigin=f.kind==='pop'||f.kind==='peck'?(f.ox+1)*50+'% '+(f.oy+1)*50+'%':'';
   shake(moves,size,f.at+430,f.kind==='peck'?['field']:['field','hud','kit']);
  }
  if(f.kind==='row'||f.kind==='col')ruffle(f,s);
  if(f.kind==='jump'){sheets(4,f.at);later(()=>act(mate(),'hop',520),f.at)}
  if(f.kind==='pop')later(()=>act(mate(),'duck',520),f.at);
  stirred=Math.max(stirred,f.size);
 }
 // A power from a corner or from five lands on the board with a small knock. Smaller than any blast.
 function fold(size){
  size*=amount();if(!size||!live())return;
  if(parts.field)parts.field.style.transformOrigin='';
  shake(plan('knock',{y:1,turn:.35,dip:.006,size,ms:230,at:105}),size*.5,335,['field']);
 }
 // Each wave of a chain. The third warms the light, the fifth rattles the tools.
 function wave(frame){
  cleared+=frame.indices?.length||0;
  const chain=frame.chain||1;if(!live()||chain<3)return;
  warm(warmth(chain));clearTimeout(cool);cool=setTimeout(()=>warm(0,900),1500);
  if(chain<5||calm())return;
  const k=Math.min(1,.55+(chain-5)*.15);
  root.querySelectorAll('.dk-tool').forEach((x,i)=>play(x,[0,-2.6,2.2,-1.6,1,0].map((r,j)=>({rotate:r*k*(i%2?-1:1)+'deg',translate:'0 '+(j%2?-2.4*k:0)+'px'})),{duration:300,delay:i*22,easing:'linear'}));
 }
 // The move is over. A big one lands like a dropped stack, a huge one loses a sheet.
 function rest(s,chain){
  const n=cleared,air=stirred;cleared=stirred=0;if(!live()||s.status!=='playing')return;
  const big=chain>=5||n>=32,huge=chain>=8||n>=50;
  if(big&&!calm()){
   const size=scale(huge?1:.75);
   if(parts.field)parts.field.style.transformOrigin='';
   if(size)later(()=>shake(plan('drop',{y:1,turn:.9,size,ms:440}),size,480),17);
   // One frame after the board has been drawn for the last time.
   later(()=>{sway(huge?1:.7);dust(huge?10:6);if(huge)slideOff();else sheets(3,50)},40);
   act(mate(),'hop',560,120);pose(mate(),'glad',900);
   const boss=chief();act(boss,'duck',760,60);pose(boss,'hurt',760);
  }
  // A single strong blast still stirs the room.
  else if(air>=.7){sway(air);dust(5)}
  if(s.moves>3)helped=false;
  else if(!helped&&s.moves>0){
   helped=true;if(calm())return;
   act(mate(),'lean',900,200);if(!big){act(chief(),'lean',900,260);pose(chief(),'windup',900)}
   root.querySelectorAll('.dk-tool:not(:disabled),.dk-mate.full').forEach((x,i)=>play(x,[0,-4,4,-3,2,0].map((r,j)=>({rotate:r*(x.matches('.dk-mate')?.3:1)+'deg',translate:'0 '+(j>0&&j<5?-4:0)+'px'})),{duration:560,delay:420+i*70,easing:'ease-in-out'}));
  }
 }
 // The goal card is drawn again after every wave, so this is where its numbers are compared.
 function hud(s,goals){
  const card=parts.hud?.isConnected?parts.hud:document.getElementById('hud'),last=s.moves<=3&&s.status==='playing'&&s.moves>0;
  card?.classList.toggle('rx-last',last);
  const now={key:[s.level,s.bonus,goals.map(g=>g.kind+g.total)].join(),done:goals.map(progressOf),moves:s.moves},was=seen;seen=now;
  if(!was||was.key!==now.key||!live()||calm())return;
  const shown=card.querySelectorAll('.goal');
  now.done.forEach((v,i)=>{if(v>was.done[i])play(shown[i]?.querySelector('b'),[{scale:'1',translate:'0 0'},{scale:'1.26 1.16',translate:'0 -4px',offset:.3},{scale:'.95 .96',translate:'0 1px',offset:.64},{scale:'1',translate:'0 0'}],{duration:320,easing:'ease-out'})});
  if(last&&now.moves<was.moves)play(card.querySelector('.moves'),[0,-2.4,2.2,-2,1.6,-1,0].map(r=>({rotate:r-4+'deg'})),{duration:460,easing:'linear'});
 }
 // A goal is finished and its tick lands like a stamp.
 function stamp(last){
  const size=last?0:scale(.5);if(!live()||last||!size)return;
  play(parts.hud,[{translate:'0 0',scale:'1'},{translate:'0 3px',scale:'.985',offset:.3},{translate:'0 -1px',offset:.65},{translate:'0 0',scale:'1'}],{duration:260,delay:150,easing:'ease-out'});
 }
 // The boss hits the desk.
 function strike(kind){
  const size=scale(1),slash=kind==='slash';if(!size)return;
  shake(plan('knock',{x:slash?1:0,y:slash?.3:1,turn:slash?.8:.4,size,ms:300}),size+.5,340);
  act(mate(),'duck',560);pose(mate(),'startled',600);sway(.8);
 }

 // A boss sits down hard. The last knock of a fight is never a tired one.
 function fell(){
  const size=amount();if(size)shake(plan('knock',{y:1,turn:.5,dip:.02,size,ms:340}),size+.6,380);
  sway(1);dust(8);sheets(3,40);act(mate(),'hop',620,160);pose(mate(),'glad',1100);
 }

 /* ---- Touch ---- */
 const to=(h,x,frame,ms)=>{const a=play(x,frame,{duration:ms,easing:'ease-out',fill:'forwards'});if(a)h.made=[...h.made.filter(b=>b.replaceState!=='removed'),a]};
 // Lets go of a lifted piece. Anything that explains a held piece can call this first.
 // A swap that starts under the finger gives its own pace, so the piece only ever moves onward.
 function letGo(ms=120,easing='ease-out',up=1){
  const h=hold;hold=null;if(!h)return;
  clearTimeout(h.clock);cancelAnimationFrame(h.frame);
  const back=[h.piece,...h.near.map(p=>p.x)].map((x,k)=>play(x,{translate:'0px 0px',scale:String(k?1:up)},{duration:ms,easing,fill:'forwards'}));
  const drop=()=>{for(const a of [...h.made,...back])a?.cancel()};
  back[0]?back[0].finished.then(drop,drop):drop();
 }
 function lift(cell,e){
  const piece=cell.querySelector(':scope>.piece'),board=cell.parentElement;if(!piece||cell.disabled)return;
  const i=+cell.dataset.i,n=Math.round(Math.sqrt(board.children.length)),size=cell.offsetWidth;
  const near=[[-1,0],[1,0],[0,-1],[0,1]].map(([x,y])=>{const c=i%n+x,r=Math.floor(i/n)+y;
   return {dx:x,dy:y,x:c>=0&&r>=0&&c<n&&r<n?board.children[r*n+c].querySelector(':scope>.piece'):null}}).filter(p=>p.x);
  hold={piece,near,x:e.clientX,y:e.clientY,id:e.pointerId,size,frame:0,made:[]};
  const h=hold;to(h,piece,{scale:'1.1'},90);to(h,cell,{zIndex:[6,6]},1);for(const p of near)to(h,p.x,{translate:p.dx*3.5+'% '+p.dy*3.5+'%'},110);
  // A piece that is only held goes back down, so a label can take over.
  hold.clock=setTimeout(()=>letGo(),240);
 }
 function drag(e){
  const h=hold;if(!h||h.id!==e.pointerId)return;
  h.mx=e.clientX-h.x;h.my=e.clientY-h.y;
  if(Math.hypot(h.mx,h.my)>6)clearTimeout(h.clock);
  h.frame||=requestAnimationFrame(()=>{
   h.frame=0;if(hold!==h)return;
   const wide=Math.abs(h.mx)>=Math.abs(h.my),d=Math.max(-.34,Math.min(.34,(wide?h.mx:h.my)/h.size*.85))*100,at=v=>wide?v+'% 0%':'0% '+v+'%';
   to(h,h.piece,{translate:at(d)},60);
   for(const p of h.near){const toward=(wide?p.dx:p.dy)*d>0;to(h,p.x,{translate:toward?at(-d*.55):p.dx*3.5+'% '+p.dy*3.5+'%'},60)}
  });
 }
 function press(shell,e){
  const r=shell.getBoundingClientRect();dent?.remove();dent=document.createElement('i');dent.className='rx-dent';dent.setAttribute('aria-hidden','true');
  dent.style.cssText='left:'+(e.clientX-r.left)+'px;top:'+(e.clientY-r.top)+'px';shell.prepend(dent);
  play(dent,[{scale:'.4',opacity:0},{scale:'1',opacity:1}],{duration:90,easing:'ease-out',fill:'both'});
 }
 function unpress(){
  const d=dent;dent=null;if(!d)return;
  const a=play(d,[{scale:'1',opacity:1},{scale:'1.12',opacity:.5,offset:.4},{scale:'.9',opacity:0}],{duration:380,easing:'ease-out',fill:'both'}),gone=()=>d.remove();
  a?a.finished.then(gone,gone):gone();
 }
 // Poke the room and it does something small and pointless. It takes turns.
 const SILLY=[
  (at,p)=>throwPaper('rx-ball',at,p,[{translate:'0 0',scale:'.3',rotate:'0deg'},{translate:'6px -34px',scale:'1',rotate:'120deg',offset:.24},{translate:'16px 0',scale:'1.1 .85',rotate:'230deg',offset:.48},{translate:'24px -14px',scale:'1',rotate:'300deg',offset:.64},{translate:'32px 0',rotate:'380deg',opacity:1,offset:.82},{translate:'38px 2px',rotate:'410deg',opacity:0}],{duration:900,easing:'ease-in-out'}),
  (at,p,x)=>{const d=x>innerWidth/2?-1:1;throwPaper('rx-plane',at,p,[{translate:'0 0',rotate:(d<0?-150:-30)+'deg',scale:'.3',opacity:1},{translate:d*40+'px -46px',rotate:(d<0?-165:-15)+'deg',scale:'1',offset:.25},{translate:d*110+'px -30px',rotate:(d<0?170:10)+'deg',scale:'1',offset:.55},{translate:d*(innerWidth*.9)+'px -120px',rotate:(d<0?-160:-20)+'deg',scale:'.9',opacity:1}],{duration:1150,easing:'ease-in'})},
  (at,p)=>{for(let k=0;k<6;k++)throwPaper('rx-scrap c'+k%5,at,p+';width:9px;height:6px',[{translate:'0 0',rotate:'0deg',opacity:1},{translate:Math.cos(k*1.05)*34+'px '+(Math.sin(k*1.05)*26-22)+'px',rotate:k*70+'deg',opacity:1,offset:.4},{translate:Math.cos(k*1.05)*42+'px '+(Math.sin(k*1.05)*26+30)+'px',rotate:k*150+'deg',opacity:0}],{duration:720,easing:'ease-out'})}
 ];
 function poke(e,home){
  if(calm())return;
  const at=home?document.querySelector('.hm'):root,r=at.getBoundingClientRect();
  SILLY[turn++%SILLY.length](at,'left:'+(e.clientX-r.left)+'px;top:'+(e.clientY-r.top)+'px;z-index:7',e.clientX);sound('ui');
  if(home)play(document.querySelector('.mp-pip>span'),MOVES.hop,{duration:520,easing:'ease-in-out'});
  else if(e.clientY-r.top<box().y)sway(.6);
 }
 const LOOSE='button,a,input,label,[role=button],.dk-hud,.dk-tray,.dk-tab,.dk-call,.dk-meta';
 let tap=null;
 const on=(type,f)=>document.addEventListener(type,f,{capture:true,passive:true});
 on('pointerdown',e=>{
  if(e.isPrimary===false||e.button||!(e.target instanceof Element)||document.getElementById('modal')?.hidden===false)return;
  tap=null;letGo();
  // A tap that puts a label away does nothing else.
  if(document.querySelector('.mk-tag'))return;
  const cell=e.target.closest('#board .cell'),shell=e.target.closest('.dk .board-shell');
  if(shell){if(calm())return;if(cell)lift(cell,e);else if(!e.target.closest('button'))press(shell,e);return}
  const home=!!e.target.closest('.mp');
  if((home||e.target.closest('.dk'))&&!e.target.closest(LOOSE))tap={x:e.clientX,y:e.clientY,at:e.timeStamp,home};
 });
 on('pointermove',drag);
 on('pointerup',e=>{letGo();unpress();const t=tap;tap=null;if(t&&e.timeStamp-t.at<350&&Math.hypot(e.clientX-t.x,e.clientY-t.y)<9)poke(e,t.home)});
 on('pointercancel',()=>{letGo();unpress();tap=null});
 // A page laid on the desk has a little weight.
 document.addEventListener('click',e=>{
  if(!e.target.closest?.('.navigation [data-tab]')||calm())return;
  play(document.querySelector('#main>*'),[{translate:'0 10px'},{translate:'0 -2px',offset:.6},{translate:'0 0'}],{duration:230,easing:'ease-out'});
 });
 // Settings shows what each choice feels like.
 function nudge(){const m=plan('knock',{x:1,turn:1,size:amount(),ms:250}).field;if(amount())play(document.querySelector('#modal .dialog'),m.frames,m.options)}
 return {nudge,mount,refuse,blast,fold,wave,rest,hud,stamp,strike,fell,letGo,stop};
}

/* ---- Settings ---- */
export const shakeRow=settings=>!settings.motion?'':'<div class="setting rx-setting"><span>Screen shake</span><div class="sd-pick" role="group" aria-label="Screen shake">'+
 Object.entries(SHAKES).map(([id,name])=>'<button data-action="shake" data-pick="'+id+'" aria-pressed="'+(id===shakeOf(settings))+'">'+name+'</button>').join('')+'</div></div>';
// Full is the default, so it needs no entry in the save.
export function pickShake(button,settings){
 const pick=button.dataset.pick;if(!Object.hasOwn(SHAKES,pick))return;
 if(pick==='full')delete settings.shake;else settings.shake=pick;
 document.documentElement.dataset.shake=pick;
 for(const b of button.parentElement.children)b.setAttribute('aria-pressed',String(b===button));
}
