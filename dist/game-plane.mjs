// Paper Airplane: one finger steers, the office rolls by underneath.
import {gem} from './art.mjs';
const svg=(box,body)=>'<svg viewBox="0 0 '+box+'" aria-hidden="true">'+body+'</svg>',cut=(d,c)=>'<path d="M'+d+'z" fill="'+c+'"/>';
export const planeArt=svg('100 110',cut('50 3 97 92 62 84 50 107 38 84 3 92','#fff8ea')+cut('50 3 97 92 62 84','#ecd9b0')+cut('50 3 62 84 50 107','#1ddac9')+cut('50 3 38 84 50 107','#037c86')+cut('50 3 38 84 3 92','#fffdf4')+cut('22 66 33 62 29 86 11 90','#d8343c')+cut('78 66 67 62 71 86 89 90','#b92833'));
const ring=(r,c)=>'<circle cx="60" cy="60" r="'+r+'" fill="'+c+'"/>';
const target=svg('120 124','<circle cx="60" cy="65" r="57" fill="#0e071366"/>'+ring(57,'#fff2d4')+ring(46,'#d8343c')+ring(33,'#fff2d4')+ring(18,'#ffc531')+'<path d="M60 49l3.4 7.4 8 .9-5.9 5.5 1.6 7.9-7.1-4-7.1 4 1.6-7.9-5.9-5.5 8-.9z" fill="#b8741a"/>');
const desk=svg('140 112',cut('4 20H136V110H4','#1a0f20aa')+cut('4 8H136V98H4','#6f342f')+cut('4 4H136V88H4','#a35a45')+cut('12 12H128V80H12','#c67a58')+cut('24 20 62 16 66 60 28 64','#fff2d4')+cut('30 27 56 24 56 28 31 31','#cdb787')+cut('31 37 57 34 57 38 32 41','#cdb787')+cut('76 20H118V50H76','#35273d')+cut('80 24H114V46H80','#12a396')+cut('72 54H122V68H72','#ecd9b0')+'<circle cx="52" cy="72" r="9" fill="#d8343c"/><circle cx="52" cy="72" r="5.5" fill="#4b2328"/>');
const fan=svg('80 80','<circle cx="40" cy="44" r="36" fill="#0e071366"/><circle cx="40" cy="40" r="36" fill="#6f7e99"/><circle cx="40" cy="40" r="30" fill="#35273d"/><g class="pa-blades">'+[0,120,240].map(a=>'<path transform="rotate('+a+' 40 40)" d="M40 40C30 26 32 14 42 12 54 14 52 28 40 40z" fill="#c2cbd5"/>').join('')+'</g><circle cx="40" cy="40" r="7" fill="#ffc531"/>');
const memo=svg('44 36',cut('2 6H42V34H2','#cdb787')+cut('2 2H42V30H2','#fff8ea')+cut('2 2 22 20 42 2','#ecd9b0')+'<circle cx="22" cy="19" r="5" fill="#d8343c"/>');
const ART={target,memo,desk};
export const grade=off=>off<17?['Bullseye!',100]:off<36?['Great!',50]:off<62?['Nice!',25]:null;

// The flight is a list of rows. Each x runs from -1 on the left to 1 on the right.
const ROUTE='memo target memo target desk memo target fan target memo desk target memo fan target desk memo target memo target desk target memo'.split(' ');
export function plan(random=Math.random){
 const list=[];let y=620,x=0;
 const turn=()=>{let to;do to=random()*1.8-.9;while(Math.abs(to-x)<.35||Math.abs(to-x)>1.25);return to};
 for(const kind of ROUTE){
  const from=x;
  if(kind==='memo'){x=turn();for(let i=0;i<5;i++)list.push({kind,y:y+i*58,x:from+(x-from)*(1-Math.cos(Math.PI*i/4))/2});y+=5*58+110}
  else if(kind==='target'){x=turn();list.push({kind,y:y+40,x});y+=250}
  else if(kind==='desk'){list.push({kind,y:y+40,x:x<0?Math.max(-.8,x):Math.min(.8,x)});y+=230}
  else{const dir=x>0?-1:1;list.push({kind,y,dir});y+=330}
 }
 return {list,end:y+420};
}
export function paperPlane(stage,api){
 if(api.calm)return lanes(stage,api);
 const {list,end}=plan(),W=stage.clientWidth,H=stage.clientHeight,span=W/2-58,planeY=H*.74;
 stage.innerHTML='<div class="pa-floor" aria-hidden="true"></div><div class="pa-world" aria-hidden="true"></div><div class="pa-shadow" aria-hidden="true">'+planeArt+'</div><div class="pa-plane" aria-hidden="true">'+planeArt+'</div><p class="mg-tip">Slide to steer</p>';
 const q=s=>stage.querySelector(s),floor=q('.pa-floor'),world=q('.pa-world'),plane=q('.pa-plane'),shadow=q('.pa-shadow');
 let dist=0,x=0,want=0,lean=0,chain=0,streak=0,slow=0,hold=0,grip=null,next=0,landed=false,spin=0;
 const shown=new Set(),put=(o,node)=>{node.className='pa-'+o.kind;node.style.transform='translate('+(W/2+(o.x??0)*span)+'px,'+(-o.y)+'px)';world.append(node);o.node=node;shown.add(o)};
 const strip=document.createElement('div');strip.innerHTML='<i></i>'+target;put({kind:'strip',y:end,x:0},strip);
 const draw=o=>{
  const node=document.createElement('div');
  if(o.kind==='fan'){node.innerHTML='<span class="'+(o.dir>0?'left':'right')+'">'+fan+'</span>'+[0,1,2,3].map(i=>'<i style="--k:'+i+'"></i>').join('');node.style.setProperty('--d',o.dir);put(o,node);node.style.transform='translate(0,'+(-o.y-260)+'px)'}
  else{node.innerHTML=ART[o.kind];put(o,node)}
 };
 stage.addEventListener('pointerdown',e=>{grip={x:e.clientX,at:want};stage.setPointerCapture?.(e.pointerId);q('.mg-tip')?.classList.add('gone')});
 stage.addEventListener('pointermove',e=>{if(!grip)return;
  const to=grip.at+(e.clientX-grip.x)*1.3/span;want=Math.max(-1,Math.min(1,to));
  // Sliding past the wall takes a new grip, so turning back answers at once.
  if(to!==want)grip={x:e.clientX,at:want}});
 for(const type of ['pointerup','pointercancel'])stage.addEventListener(type,()=>{grip=null});
 const held={ArrowLeft:-1,a:-1,ArrowRight:1,d:1},key=e=>{
  if(!stage.isConnected||landed){for(const t of ['keydown','keyup'])document.removeEventListener(t,key);return}
  if(!(e.key in held))return;
  e.preventDefault();q('.mg-tip')?.classList.add('gone');
  if(e.type==='keydown')hold=held[e.key];else if(hold===held[e.key])hold=0;
 };
 document.addEventListener('keydown',key);document.addEventListener('keyup',key);
 function pass(o){
  const off=Math.abs(o.x-x)*span,at=W/2+x*span;
  if(o.kind==='memo'){
   if(off>46){chain=0;return}
   o.node.classList.add('got');chain++;api.add(10);api.sound('match',Math.min(8,chain));
  }else if(o.kind==='desk'){
   if(off>72)return;
   chain=streak=0;slow=.55;spin=1;api.sound('invalid');api.buzz(30);api.pop(at,planeY-70,'Bump!','soft');
  }else if(o.kind==='target'){
   const g=grade(off);
   if(!g){streak=0;return}
   const bonus=g[1]===100?25*Math.min(4,streak++):(streak=0);
   o.node.classList.add('hit');api.add(g[1]+bonus);api.pop(at,planeY-76,g[0]+' +'+(g[1]+bonus),g[1]===100?'big':'');
   api.sound(g[1]===100?'goal':'match',4);api.buzz(g[1]===100?[14,20,14]:12);
   plane.firstChild.animate([{scale:1},{scale:.78,offset:.4},{scale:1}],{duration:320,easing:'ease-out'});
  }else if(o.kind==='fan')api.sound('wind');
 }
 api.loop(dt=>{
  slow=Math.max(0,slow-dt);spin=Math.max(0,spin-dt*1.8);
  const near=Math.max(0,1-(end-dist)/430);
  dist=Math.min(end,dist+(270+70*dist/end)*(slow?.45:1)*(1-.45*near)*dt);
  want=Math.max(-1,Math.min(1,want+hold*1.9*dt));
  const wind=list.find(o=>o.kind==='fan'&&dist>o.y&&dist<o.y+260);
  if(wind){const push=wind.dir*.75*dt;want=Math.max(-1,Math.min(1,want+push));if(grip)grip.at+=push}
  const was=x;x+=(want-x)*Math.min(1,dt*12);lean+=((x-was)*span/dt*.075-lean)*Math.min(1,dt*14);
  while(next<list.length&&list[next].y<dist+H)draw(list[next++]);
  for(const o of [...shown]){
   if(o.kind!=='strip'&&!o.past&&o.y<=dist){o.past=true;pass(o)}
   if(o.y<dist-H*.3-(o.kind==='fan'?260:0)&&o.kind!=='strip'){o.node.remove();shown.delete(o)}
  }
  world.style.transform='translateY('+(planeY+dist)+'px)';floor.style.transform='translateY('+(dist%160)+'px)';
  const px=W/2+x*span,size=1-.3*near,high=24*(1-near),angle=Math.max(-34,Math.min(34,lean))+360*spin*spin;
  plane.style.transform='translate('+px+'px,'+planeY+'px) rotate('+angle+'deg) scale('+size+')';
  shadow.style.transform='translate('+(px+high*.7)+'px,'+(planeY+high)+'px) rotate('+angle+'deg) scale('+size*.94+')';
  api.meter(dist/end);
  if(dist<end)return;
  landed=true;
  const off=Math.abs(x)*span,points=off<18?300:off<46?200:off<84?100:50;
  api.add(points);api.pop(px,planeY-86,(points===300?'Perfect landing! +':points>=200?'Smooth landing! +':'Landed! +')+points,'big');api.sound('goal');api.buzz([18,24,30]);
  strip.classList.add('hit');setTimeout(api.end,1150);
  return false;
 });
}

// The calm version: five lanes, one step per tap and nothing moves on its own.
const LANES=5,STEPS=22;
export function laneMap(random=Math.random){
 let lane=2;
 return Array.from({length:STEPS},(_,i)=>{
  if(i===STEPS-1)return {row:Array(LANES).fill(null).map((_,k)=>k===2?'target':null)};
  // One clear path runs through every map, so good planning always pays.
  const step=i<STEPS-3?Math.floor(random()*3)-1:Math.sign(2-lane);
  lane=Math.max(0,Math.min(LANES-1,lane+step));
  const row=Array(LANES).fill(null);row[lane]=i%3===2?'target':'memo';
  const other=(lane+2+Math.floor(random()*2))%LANES;row[other]=i%2?'desk':'memo';
  return {row};
 });
}
function lanes(stage,api){
 const map=laneMap();let at=-1,lane=2,run=0;
 stage.innerHTML='<div class="pl-grid" role="img"></div><div class="pl-keys"><button data-step="-1" aria-label="Fly left">‹</button><button data-step="0">Ahead</button><button data-step="1" aria-label="Fly right">›</button></div>';
 const grid=stage.querySelector('.pl-grid'),names={target:'a target',memo:'a letter',desk:'a desk'};
 function draw(){
  let html='';
  for(let k=4;k>=0;k--)for(let c=0;c<LANES;c++){const what=k?map[at+k]?.row[c]:null;html+='<span class="'+(k===1&&Math.abs(c-lane)<2?'reach':'')+'">'+(what?ART[what]:'')+(!k&&c===lane?'<b class="pl-plane">'+planeArt+'</b>':'')+'</span>'}
  grid.innerHTML=html;api.meter((at+1)/STEPS);
  const row=map[at+1]?.row;
  grid.setAttribute('aria-label',row?'Lane '+(lane+1)+' of 5. Next: left '+(lane?names[row[lane-1]]||'nothing':'wall')+', ahead '+(names[row[lane]]||'nothing')+', right '+(lane<4?names[row[lane+1]]||'nothing':'wall')+'.':'Landed.');
  stage.querySelector('[data-step="-1"]').disabled=!lane;stage.querySelector('[data-step="1"]').disabled=lane===LANES-1;
 }
 function go(step){
  if(!api.live()||at>=STEPS-1||lane+step<0||lane+step>=LANES)return;
  lane+=step;at++;
  const what=map[at].row[lane],last=at===STEPS-1,cell=grid.clientWidth/LANES;
  if(what==='desk'){run=0;api.sound('invalid')}
  else if(what){const points=(what==='memo'?20:last?200:75)+Math.min(5,run++)*5;api.add(points);api.sound(what==='memo'?'match':'goal',Math.min(8,run));api.pop(cell*(lane+.5),grid.clientHeight*.72,'+'+points);api.say('+'+points)}
  else api.sound('turn');
  draw();if(last)setTimeout(api.end,500);
 }
 stage.querySelector('.pl-keys').addEventListener('click',e=>{const b=e.target.closest('[data-step]');if(b)go(+b.dataset.step)});
 const key=e=>{if(!stage.isConnected||at>=STEPS-1)return document.removeEventListener('keydown',key);const step={ArrowLeft:-1,ArrowUp:0,ArrowRight:1}[e.key];if(step!==undefined){e.preventDefault();go(step)}};
 document.addEventListener('keydown',key);draw();
}
