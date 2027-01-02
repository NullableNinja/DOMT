// Rendering only. Consume resolved engine frames, without changing tiles or random seeds.
import {materialTone} from './art.mjs';
import {pieceBurst,BURST_MS} from './looks.mjs';
import {impactPlan,AFTER,STEP,FUSE,DELIVERY} from './impact.mjs';
import {STEPS,gradeOf} from './births.mjs';
import {LEAVE,FLY,arrival,force} from './boss-hit.mjs';
import {quick} from './fall.mjs';
const paper=['#ff6858','#4bc2fe','#ffcc4b','#a3df50','#cf96ff','#fff0ce'];
const cream='#fff0c2',gold='#ffbc45',rose='#fb6558',mint='#8be1c5';
const bossPalette=['#ff7940','#f1bb70','#ce90ff','#b0ed87','#ff8298'];
const TAU=Math.PI*2;
const comboTitles={
  squadron:'Paper squadron!',airmail:'Rocket mail!',airburst:'Air drop!',
  'double-duty':'Double duty!',overtime:'Overtime!',
  crossfire:'Crossfire!',barrage:'Rocket barrage!', 'big-pop':'Big pop!',
  'confetti-chain':'Confetti chain!', 'confetti-storm':'Confetti storm!'
};
export function comboName(events){
  const e=events?.find(e=>e.combo);
  if(e?.combo==='airmail'&&e.payload&&!['row','col'].includes(e.payload))return 'Special delivery!';
  return comboTitles[e?.combo]||'Double fold!';
}
const bounded=t=>Math.max(0,Math.min(1,t));
const out=t=>1-(1-t)**3;
const mix=(a,b,t)=>a+(b-a)*t;
const mid=(a,b)=>({x:(a.x+b.x)/2,y:(a.y+b.y)/2});
const arc=(a,b,t,dx=0,dy=0)=>({x:mix(a.x,b.x,t)+4*t*(1-t)*dx,y:mix(a.y,b.y,t)+4*t*(1-t)*dy});
const sample=(a,n)=>a.length<=n?a:Array.from({length:n},(_,k)=>a[Math.floor(k*a.length/n)]);
const deg=rad=>rad*180/Math.PI;
const transform=(x,y,angle,scale)=>'translate3d('+x+'px,'+y+'px,0) rotate('+angle+'deg) scale('+scale+')';
function allowed(board,shell,enabled){
  return enabled&&board?.isConnected&&shell?.isConnected&&!document.hidden&&
    !shell.closest('.still')&&!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}
function polygon(ctx,pts,fill){
  ctx.fillStyle=fill;ctx.beginPath();ctx.moveTo(pts[0],pts[1]);
  for(let i=2;i<pts.length;i+=2)ctx.lineTo(pts[i],pts[i+1]);
  ctx.closePath();ctx.fill();
}
function line(ctx,a,b,color,width=2){
  ctx.strokeStyle=color;ctx.lineWidth=width;
  ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();
}
// Where the spaces of a board are, measured once. The pieces in them change with every wave, the spaces
// do not, until the board gets another size. The browser says when that happens.
const places=new WeakMap();
const ground=(board,shell)=>{
  const key=board.childElementCount+' '+shell.style?.cssText,old=places.get(shell);
  return old&&old.board===board&&old.key===key?old:null;
};
function remember(board,shell,found){
  if(typeof ResizeObserver!=='function')return;
  places.get(shell)?.watch.disconnect();
  let first=true;
  const watch=new ResizeObserver(()=>{if(first)first=false;else{places.delete(shell);watch.disconnect()}});
  watch.observe(shell);places.set(shell,{...found,board,key:board.childElementCount+' '+shell.style?.cssText,watch});
}
// One canvas for everything that is drawn over a board at a time. A power and the pieces it bursts
// overlap, and every canvas is handed to the screen in full for every frame it changes.
const sheets=new WeakMap();
function paperFor(shell,layer,w,h){
  const old=sheets.get(shell);
  // A desk in the middle of a knock measures a few pixels more.
  if(old&&Math.abs(old.w-w)<9&&Math.abs(old.h-h)<9&&old.host.isConnected)return old;
  const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');if(!ctx)return null;
  const scale=Math.min(window.devicePixelRatio||1,document.documentElement?.classList?.contains('easy')?1:1.5);
  canvas.width=Math.ceil(w*scale);canvas.height=Math.ceil(h*scale);
  layer.prepend(canvas);ctx.scale(scale,scale);
  const acts=new Set();let drawn=-1,clean=true;
  const sheet={w,h,host:layer,
    join(act){acts.add(act)},
    // True while somebody else still draws on it.
    leave(act){
      acts.delete(act);if(acts.size)return sheet.host===act.layer;
      if(sheets.get(shell)===sheet)sheets.delete(shell);
      if(sheet.host!==act.layer)sheet.host.remove();
      return false;
    },
    draw(now){
      if(now===drawn)return;drawn=now;
      if(!clean)ctx.clearRect(0,0,w,h);
      clean=true;
      for(const act of acts)for(const job of act.jobs){
        const t=(now-act.start-job.at)/job.duration;
        if(t<0||t>=1)continue;
        clean=false;
        ctx.save();job.fn(ctx,t);ctx.restore();
      }
    }
  };
  sheets.set(shell,sheet);
  return sheet;
}
// A finger on the board: a good moment to measure, because nothing has changed yet. A blast right
// after the swap would have to lay out the new board first.
export function getReady(board,shell){
  if(typeof ResizeObserver!=='function'||!board||!shell||ground(board,shell))return;
  const rect=shell.getBoundingClientRect(),head=document.getElementById('hud')?.getBoundingClientRect(),top=Math.max(0,rect.top-(head?.top??rect.top));
  const from={left:rect.left,top:rect.top-top},cells=new Map();
  for(const el of board.children){const b=el.getBoundingClientRect();cells.set(+el.dataset.i,{x:b.left+b.width/2-from.left,y:b.top+b.height/2-from.top,size:b.width})}
  remember(board,shell,{rect,top,cells});
}
// Where space i is, counted from the corner of the board. Null while that is not known.
export const spotOf=(board,shell)=>{const g=board&&shell&&ground(board,shell);return g&&(i=>{const c=g.cells.get(i);return c?.size?{x:c.x,y:c.y-g.top,size:c.size,w:g.rect.width,h:g.rect.height}:null})};
// A move that begins exactly as the piece already lies there.
const atRest=({transform:t='none',opacity:o=1})=>o===1&&/^(none|scale\(1\) rotate\(0deg\)|rotate\(0deg\)|translateX\(0\))$/.test(t);
// Nine rockets are one drawing. It is read once and copied after that.
const patterns=new Map();
function cutOut(markup){
  let t=patterns.get(markup);
  if(!t){if(patterns.size>60)patterns.clear();t=document.createElement('template');t.innerHTML=markup;if(!t.content)return null;patterns.set(markup,t)}
  return t.content.cloneNode(true);
}
// All measurements happen once. Flights remain aligned if the document scrolls.
function stage(board,shell,gem){
  const hud=document.getElementById('hud');
  const known=ground(board,shell);
  const rect=known?.rect||shell.getBoundingClientRect(),head=known?null:hud?.getBoundingClientRect();
  const top=known?.top??Math.max(0,rect.top-(head?.top??rect.top));
  // Everything is measured before anything is added. The other way round, the browser has to lay out
  // the whole board on the spot, and that was the longest freeze of a blast.
  const r={left:rect.left,top:rect.top-top},w=rect.width,h=rect.height+top;
  const coords=el=>{
    if(!el)return null;
    const b=el.getBoundingClientRect();
    return {x:b.left+b.width/2-from.left,y:b.top+b.height/2-from.top,size:b.width,el};
  };
  let from=r;
  const cells=known?new Map():new Map(Array.from(board.querySelectorAll('.cell[data-i]'),el=>[+el.dataset.i,coords(el)]));
  if(known)for(const [i,c] of known.cells)cells.set(i,{...c,el:board.children[i]});
  else remember(board,shell,{rect,top,cells:new Map([...cells].map(([i,{x,y,size}])=>[i,{x,y,size}]))});
  // Corner cells may be cropped away, and a board may be taller than it is wide.
  const spaces=cells.size,point=i=>cells.get(i),size=[...cells.values()].find(c=>c.size)?.size||w/8;
  const top0=h-rect.height,center={x:w/2,y:h-rect.height/2};
  // The goal card is drawn again all the time, so it is measured when something flies there, and only then.
  const late=find=>{let got;return ()=>{if(got===undefined){if(known){const now=shell.getBoundingClientRect();from={left:now.left,top:now.top-top}}got=find()??null}return got}};
  const goals=late(()=>Array.from(hud?.querySelectorAll('.goals .goal')||[],el=>({...coords(el.querySelector('.goalicon')||el),kind:el.dataset.goalKind})));
  const boss=late(()=>coords(hud?.querySelector('.boss-hud :is(.creature,.employee,.staff-art)')||hud?.querySelector('.boss-hud')));
  const layer=document.createElement('div');
  layer.className='pf-stage';layer.setAttribute('aria-hidden','true');
  layer.style.top=-top+'px';shell.appendChild(layer);
  let end=0,count=0,bits=0;
  const jobs=[],moves=[],animations=[],flying=new Set();
  // `rate` runs the whole stage faster. `shift` starts everything that follows later.
  const time={rate:1,shift:0};
  const until=at=>{end=Math.max(end,at)};
  function draw(at,duration,fn){
    if(jobs.length>=170)return;
    at=at*time.rate+time.shift;duration*=time.rate;
    end=Math.max(end,at+duration);
    jobs.push({at,duration,fn});
  }
  function tween(el,frames,duration,delay=0,easing='linear'){
    if(!el?.animate)return;
    duration*=time.rate;delay=delay*time.rate+time.shift;
    el.closest?.('.cell')?.setAttribute('data-fx','');
    // Started together in run(). Between two additions to the page, every start makes the browser
    // work out the styles again.
    moves.push([el,frames,{duration,delay,easing,fill:flying.has(el)?'forwards':'both'}]);end=Math.max(end,duration+delay);
  }
  function sticker(p,width,markup,extra=''){
    if(!p||count>=18)return null;
    const el=document.createElement('span');count++;
    el.className='pf-fly '+extra;
    Object.assign(el.style,{left:p.x-width/2+'px',top:p.y-width/2+'px',width:width+'px',height:width+'px'});
    if(typeof markup==='string'){const made=cutOut(markup);if(made)el.appendChild(made);else el.innerHTML=markup}
    else if(markup)el.appendChild(markup.cloneNode(true));
    // Nothing that flies shows before its turn.
    el.style.opacity=0;flying.add(el);
    return el;
  }
  function scatter(p,n,radius,at=0,palette=paper,duration=430){
    if(!p)return;
    const num=Math.min(n,116-bits);
    if(num<1)return;
    bits+=num;
    const scraps=Array.from({length:num},(_,k)=>{
      const angle=TAU*k/num+.3+Math.random()*.32;
      const d=radius*(.46+.54*Math.random());
      return {dx:d*Math.cos(angle),dy:d*Math.sin(angle),turn:Math.random()*4+3,
        phase:Math.random()*TAU,width:Math.max(3,size*(.07+.12*Math.random())),
        color:palette[k%palette.length],kind:k%3};
    });
    draw(at,duration,(c,t)=>{
      const drift=1-(1-t)**2;
      c.globalAlpha=bounded((1-t)*3.6);
      for(const q of scraps){
        c.save();
        c.translate(p.x+q.dx*drift+Math.sin(t*8+q.phase)*size*.05,p.y+q.dy*drift+radius*(t*t*.64-t*.27));
        c.rotate(q.phase+t*q.turn);c.scale(1,Math.cos(t*q.turn*1.4+q.phase));
        const a=q.width;
        polygon(c,q.kind===0?[-a,-a*.42,a*.85,-a*.42,a*.6,a*.4,-a,a*.45]:
          q.kind===1?[-a,-a*.45,a*.6,0,-a*.3,a*.85]:[-a*.62,-a*.6,a*.5,-a*.52,a*.73,a*.6,-a*.62,a*.65],q.color);
        polygon(c,[-a*.42,-a*.33,a*.44,.08*a,-a*.2,a*.32],'#0002');
        c.restore();
      }
    });
  }
  function ring(p,radius,at=0,color=cream,duration=340){
    if(!p)return;
    draw(at,duration,(c,t)=>{
      const d=radius*(.1+.9*out(t));
      c.translate(p.x,p.y);c.rotate(.75*t);c.globalAlpha=1-t*t;
      c.strokeStyle=color;c.lineWidth=Math.max(1,size*.05)*(1-t*.8);
      c.setLineDash([d*.18,d*.08]);c.beginPath();c.arc(0,0,d,0,TAU);c.stroke();
      for(let k=0;k<8;k++){
        c.rotate(TAU/8);
        const l=size*.18*Math.sin(t*Math.PI);
        polygon(c,[d,0,d+l*.6,-l*.35,d+1.7*l,0,d+l*.6,l*.35],color);
      }
    });
  }
  function run(){
    if(!end||!w||!h){layer.remove();return}
    let raf,timer,done=false;
    const start=performance.now();
    const sheet=jobs.length?paperFor(shell,layer,w,h):null;
    function dispose(){
      if(done)return;done=true;
      cancelAnimationFrame(raf);clearTimeout(timer);
      for(const a of animations)a.cancel();
      for(const el of flying)el.remove();
      // The drawing of a later stage may still be on this layer.
      if(!sheet?.leave(act))layer.remove();
    }
    const act={start,jobs,layer,dispose,end:start+end};
    function step(now){
      if(now>=act.end||!layer.isConnected||document.hidden){dispose();return}
      enter(now-start);
      // Whoever comes first in a frame draws for all.
      sheet?.draw(now);
      raf=requestAnimationFrame(step);
    }
    sheet?.join(act);
    // What flies is added just before its turn. A blast that lasts half a second would otherwise lay out
    // all its rockets and poppers in the very first frame. A piece that lies still until it is hit can
    // wait as well.
    const turns=new Map();
    for(const [el,frames,options] of moves){
      const flies=flying.has(el);
      if(flies||atRest(frames[0])){const t=turns.get(el)||{el,flies,at:Infinity,moves:[]};t.at=Math.min(t.at,options.delay-(flies?70:24));t.moves.push([frames,options]);turns.set(el,t)}
      else animations.push(el.animate(frames,options));
    }
    for(const el of flying)if(!turns.has(el))layer.appendChild(el);
    let waiting=[...turns.values()].sort((a,b)=>a.at-b.at);
    function enter(time){
      let n=0;while(n<waiting.length&&waiting[n].at<=time){if(waiting[n].flies)layer.appendChild(waiting[n].el);n++}
      for(const {el,moves} of waiting.splice(0,n))if(el.isConnected!==false)for(const [frames,options] of moves)animations.push(el.animate(frames,{...options,delay:options.delay-time}));
    }
    enter(0);
    timer=setTimeout(dispose,end+100);
    raf=requestAnimationFrame(step);
  }
  return {layer,w,h,top:top0,size,center,get goals(){return goals()},get boss(){return boss()},point,draw,tween,sticker,scatter,ring,run,gem,spaces,time,until,wait:()=>0};
}

// A stitched ribbon follows the same quadratic curve as the flying paper.
function flight(f,el,a,b,{dx=0,dy=0,at=0,duration=350,tilt=0,color=cream,plane=false,scale=1}={}){
  if(!a||!b)return;
  const xy=t=>arc(a,b,t,dx,dy);
  const path=Array.from({length:13},(_,k)=>{
    const u=k/12,t=u*u*(3-2*u),p=xy(t);
    let angle=tilt*Math.sin(u*Math.PI);
    if(plane){
      const heading=deg(Math.atan2(b.y-a.y+4*(1-2*t)*dy,b.x-a.x+4*(1-2*t)*dx));
      angle=(heading<0&&b.x<a.x?heading+360:heading)+34;
    }
    const zoom=scale*(.78+Math.sin(u*Math.PI)*.3-.38*t*t);
    return {transform:transform(p.x-a.x,p.y-a.y,angle,zoom),opacity:bounded((1-u)*7)};
  });
  f.tween(el,path,duration,at);
  f.draw(at,duration,(c,u)=>{
    const t=u*u*(3-2*u),start=Math.max(0,t-.35);
    c.lineCap='round';c.globalAlpha=.8*bounded((1-u)*5);
    for(let k=0;k<6;k++){
      const s=mix(start,t,k/6),e=mix(start,t,(k+.65)/6);
      line(c,xy(s),xy(e),color,1+k*.45);
    }
  });
}
function creasedBlast(f,p,radius,at,color=gold){
  f.draw(at,305,(c,t)=>{
    c.translate(p.x,p.y);c.rotate(.23*t);
    const d=radius*(.18+.82*out(t)),base=d*(.14+.85*t*t);
    c.globalAlpha=Math.sin(Math.PI*t**.55)*.87;
    for(let i=0;i<15;i++){
      c.rotate(TAU/15);
      const peak=d*(i%2?.8:1);
      polygon(c,[base,-base*.17,peak,0,base,base*.17],i%3===0?cream:color);
      polygon(c,[base,0,peak,0,base,base*.17],'#71342140');
    }
  });
}
// Both rockets cross every space in the same time, so each piece bursts as the nose arrives.
function dart(f,p,type,at,fuse){
  const row=type==='row',s=f.size,speed=s/STEP[type],tail=s*2.6;
  for(const sign of [-1,1]){
    const length=row?(sign<0?p.x:f.w-p.x):(sign<0?p.y-f.top:f.h-p.y);
    const ux=row?sign:0,uy=row?0:sign;
    const angle=(row?sign<0:sign>0)?180:0;
    const away=length+s*.8,time=fuse+away/speed,go=fuse/time;
    const rocket=f.sticker(p,s*1.25,f.gem(0,type));
    f.tween(rocket,[
      {transform:transform(0,0,angle,.84),opacity:1},
      {offset:go*.6,transform:transform(-ux*s*.16,-uy*s*.16,angle,1.1),opacity:1},
      {offset:go,transform:transform(0,0,angle,1.04),opacity:1},
      {offset:(fuse+length/speed)/time,transform:transform(ux*length,uy*length,angle,1),opacity:1},
      // Past the edge it is gone, and does not wait there for the others.
      {transform:transform(ux*away,uy*away,angle,1),opacity:0}
    ],time,at);
    const flight=(length+tail)/speed;
    f.draw(at+fuse,flight,(c,t)=>{
      const head=Math.min(length,t*flight*speed),back=Math.min(length,Math.max(0,t*flight*speed-tail)),len=head-back,thick=s*.2;
      if(len<1)return;
      c.translate(p.x,p.y);c.rotate(Math.atan2(uy,ux));
      c.globalAlpha=.92;
      const steps=Math.max(2,Math.ceil(len/(s*.17)));
      for(const side of [-1,1]){
        c.beginPath();c.moveTo(back,0);
        for(let k=1;k<=steps;k++)c.lineTo(back+k*len/steps,side*thick*(.25+.75*k/steps)*(.7+.33*(k%2)));
        c.lineTo(head,0);c.closePath();c.fillStyle=side>0?'#f7b23e':'#fff0b3';c.fill();
      }
      c.setLineDash([7,5]);line(c,{x:back,y:0},{x:head,y:0},'#aa4527',1.5);
    });
  }
}
// Each streamer arrives when its piece bursts.
function confettiLinks(f,p,targets,at,fuse,storm){
  const chosen=sample(targets,storm?16:12),arrive=.46,long=310;
  for(const [i,q] of chosen.entries()){
    const color=paper[i%6],dx=(i%2?1:-1)*f.size*.6;
    const hit=fuse+STEP.prism*Math.hypot(q.x-p.x,q.y-p.y)/f.size;
    f.draw(at+Math.max(0,hit-long*arrive),long,(c,t)=>{
      const fraction=bounded(t/arrive)**.8;
      c.globalAlpha=bounded((1-t)*2.1);c.lineCap='round';
      let prev=p;
      for(let k=1;k<=7;k++){
        const next=arc(p,q,fraction*k/7,dx,-f.size*.6);
        line(c,prev,next,k%2?color:cream,Math.max(1,f.size*.072));prev=next;
      }
      c.translate(prev.x,prev.y);c.rotate(t*6);
      const r=f.size*.11;
      polygon(c,[0,-r,r,0,0,r,-r,0],color);
    });
  }
}

// The carrier and its parcel share the same route until release. Their timing
// ends when the payload launches, see impact.mjs, so the shot really leaves the target.
function specialDelivery(f,e,p,q,at){
  const start=f.point(e.cargoOrigin)||p,s=f.size;
  const dx=q.x-p.x,dy=q.y-p.y;
  const lift=Math.min(s*1.22,Math.max(s*.6,p.y*.64));
  const bend=Math.abs(dx)<s*1.4?(p.x>f.w/2?-1:1)*s*1.1:0;
  const route=t=>arc(p,{x:q.x,y:q.y-s*.56},t,bend,-lift);
  const airframe=f.sticker(p,s*1.22,f.gem(e.c,'plane'));
  const cargo=f.sticker(start,s,f.gem(e.c,e.payload));
  const samples=Array.from({length:28},(_,j)=>j/27);
  const path=t=>route(bounded((t-90)/360));
  let heading=0;
  const planeFrames=samples.map(u=>{
    const t=u*650,a=path(t),b=path(t+14);
    if(t<90)heading=dx<0?-98:-18;
    if(t>=90&&t<430){
      let angle=deg(Math.atan2(b.y-a.y,b.x-a.x))+34;
      while(angle-heading>180)angle-=360;
      while(angle-heading< -180)angle+=360;
      heading=angle;
    }
    const rise=bounded(t/90),leave=bounded((t-450)/200);
    const x=a.x-p.x+(dx<0?-1:1)*s*1.45*leave;
    const y=a.y-p.y-s*(rise*.19+1.65*leave*leave);
    return {transform:transform(x,y,heading*rise-(dx<0?-1:1)*80*leave,.85+Math.sin(Math.PI*u)*.37),opacity:1-leave*leave};
  });
  const cargoFrames=samples.map(u=>{
    const t=u*650,a=path(t),gather=out(bounded(t/110)),release=bounded((t-450)/148);
    const x=mix(start.x,a.x,gather)-start.x;
    const y=mix(start.y,a.y+s*.27,gather)-start.y+s*.29*release**2;
    const scale=1-.4*gather+.45*release;
    return {transform:transform(x,y,Math.sin(u*TAU*1.5)*(1-release)*8,scale),opacity:bounded((650-t)/39)};
  });
  f.tween(airframe,planeFrames,650,at);
  f.tween(cargo,cargoFrames,650,at);
  f.draw(at+75,525,(c,t)=>{
    c.globalAlpha=.87*bounded((1-t)*4);
    c.lineWidth=Math.max(2,s*.045);c.strokeStyle=mint;c.setLineDash([s*.12,s*.09]);
    c.beginPath();c.moveTo(p.x,p.y);
    for(let k=1;k<=20;k++){const r=path(t*525*k/20+75);c.lineTo(r.x,r.y)}
    c.stroke();
    c.translate(q.x,q.y);c.rotate(.6*(1-out(t)));
    c.setLineDash([]);c.lineWidth=s*.06;c.strokeStyle='#fffbe2';
    for(let k=0;k<4;k++){
      c.rotate(TAU/4);
      const d=s*(.45+.16*(1-out(t)));
      c.beginPath();c.moveTo(-d,-d*.46);c.lineTo(-d,-d);c.lineTo(-d*.46,-d);c.stroke();
    }
  });
  if(e.payload==='row'||e.payload==='col'){
    f.draw(at+420,265,(c,t)=>{
      c.translate(q.x,q.y);if(e.payload==='col')c.rotate(Math.PI/2);
      c.globalAlpha=Math.sin(t*Math.PI);
      c.setLineDash([s*.13,s*.15]);
      line(c,{x:-f.h,y:0},{x:f.h,y:0},gold,Math.max(2,s*.05));
    });
  }
  f.scatter(p,9,s*.83,55+at,[mint,cream],290);
  f.ring(q,s*.79,at+550,mint,270);
}

function cutKite(f,p,targets,at){
  const s=f.size,tip=f.sticker(p,s*1.35,f.gem(0,'kite'));
  f.tween(tip,[
    {opacity:1,transform:'rotate(-43deg) scale(.74)'},
    {offset:.32,opacity:1,transform:'rotate(17deg) scale(1.15)'},
    {offset:.64,opacity:1,transform:'rotate(-5deg) scale(.9)'},
    {opacity:0,transform:'rotate(21deg) scale(1.36)'}
  ],370,at);
  const rays=new Map();
  for(const q of targets){
    if(q.x===p.x&&q.y===p.y)continue;
    const d=Math.hypot(q.x-p.x,q.y-p.y);
    const key=Math.round(Math.atan2(q.y-p.y,q.x-p.x)*4/Math.PI);
    if((rays.get(key)?.d||0)<d)rays.set(key,{d,q});
  }
  for(const {d,q} of rays.values()){
    const long=STEP.kite*d/s+130,go=1-130/long;
    f.draw(at+FUSE.kite,long,(c,t)=>{
      c.translate(p.x,p.y);c.rotate(Math.atan2(q.y-p.y,q.x-p.x));
      c.globalAlpha=bounded((1-t)*3);
      const len=bounded(t/go)*(d+s*.48),tail=Math.max(0,len-s*1.8);
      line(c,{x:0,y:0},{x:len,y:0},cream,s*.05);
      polygon(c,[tail,0,len,-s*.14,len+s*.15,0],mint);
      polygon(c,[tail,0,len,s*.14,len+s*.15,0],'#4ad6df');
      c.setLineDash([s*.08,s*.09]);
      line(c,{x:0,y:0},{x:len,y:0},'#35263d',1.4);
    });
    f.scatter(q,5,s*.68,at+FUSE.kite+STEP.kite*d/s,[mint,cream,'#ed5b9a'],290);
  }
}
function rubberStamp(f,p,targets,at){
  const s=f.size,handle=f.sticker(p,s*1.8,f.gem(0,'stamp'));
  f.tween(handle,[
    {opacity:0,transform:'translateY(-80%) scale(1.3) rotate(-17deg)'},
    {offset:.26,opacity:1,transform:'translateY(-55%) scale(1.15) rotate(-7deg)'},
    {offset:.52,opacity:1,transform:'translateY(-24%) scale(1.05,.75)'},
    {offset:.65,opacity:1,transform:'translateY(-32%) scale(.91,1.08)'},
    {opacity:0,transform:'translateY(-82%) rotate(18deg) scale(1.1)'}
  ],420,at);
  f.ring(p,s*1.3,at+210,rose,240);
  f.draw(at+190,325,(c,t)=>{
    c.globalAlpha=bounded((1-t)*2.5);
    const d=s*(.35+.11*Math.sin(Math.PI*t));
    for(const q of targets){
      c.fillStyle='#df334a5e';c.fillRect(q.x-d,q.y-d,d*2,d*2);
      c.lineWidth=s*.08;c.strokeStyle=rose;c.strokeRect(q.x-d,q.y-d,d*2,d*2);
      c.lineCap='square';
      line(c,{x:q.x-s*.23,y:q.y},{x:q.x-s*.07,y:q.y+s*.15},cream,s*.09);
      line(c,{x:q.x-s*.07,y:q.y+s*.15},{x:q.x+s*.22,y:q.y-s*.16},cream,s*.09);
    }
  });
  for(const q of sample(targets,7))f.scatter(q,4,s*.68,at+205,[rose,cream],320);
}
function paperFan(f,p,targets,at){
  const s=f.size,fan=f.sticker(p,s*1.6,f.gem(0,'fan'));
  f.tween(fan,[
    {opacity:1,transform:'scale(.6,.84) rotate(-40deg)'},
    {offset:.3,opacity:1,transform:'scale(1) rotate(-21deg)'},
    {offset:.67,opacity:1,transform:'rotate(22deg)'},
    {opacity:0,transform:'scale(.63) rotate(-32deg)'}
  ],385,at);
  const wide=STEP.fan*Math.max(1,...targets.map(q=>Math.hypot(q.x-p.x,q.y-p.y)/s)),long=wide+170;
  f.draw(at+FUSE.fan,long,(c,t)=>{
    c.globalAlpha=bounded((1-t)*3.1);c.lineCap='round';
    for(const [i,q] of targets.entries()){
      const dx=q.x-p.x,dy=q.y-p.y,len=Math.hypot(dx,dy);
      if(len<1)continue;
      const u=bounded(t*long/(STEP.fan*len/s));
      c.save();c.translate(p.x,p.y);c.rotate(Math.atan2(dy,dx));
      const a=len*u,b=Math.max(0,a-s*(1.1+i%3*.2));
      c.lineWidth=s*.058;c.strokeStyle=i%2?cream:'#ff90c7';
      c.beginPath();c.moveTo(b,0);
      c.bezierCurveTo(a*.7,-s*.26,a,-s*.13,a,0);
      c.arc(a-s*.11,0,s*.11,0,Math.PI*1.4);c.stroke();
      c.restore();
    }
  });
  for(const q of sample(targets,6))f.scatter(q,4,s*.9,at+FUSE.fan+STEP.fan*Math.hypot(q.x-p.x,q.y-p.y)/s,[cream,'#f6b0de',gold],340);
}
function craneFlock(f,p,targets,at,compact,fuse){
  const s=f.size;
  const spots=sample(targets,compact?3:6);
  for(const [j,q] of spots.entries()){
    const bird=f.sticker(p,s*(compact ? .87 : 1.12),f.gem(0,'crane'));
    if(bird?.firstElementChild&&q.x>p.x)bird.firstElementChild.style.transform='scaleX(-1)';
    const delay=at+targets.indexOf(q)*STEP.crane;
    flight(f,bird,p,q,{at:delay,duration:fuse+20,dy:-s*(.84+j*.12),dx:(j%2?-1:1)*s*.6,tilt:j%2?-32:32,color:'#ff9eac'});
    f.ring(q,s*.68,delay+fuse-60,'#ff869f',245);
    f.scatter(q,7,s*.89,delay+fuse,[cream,'#ef7686'],275);
  }
}

function launch(f,e,k,busy,at,fuse){
  const p=f.point(e.i);
  if(!p)return;
  const targets=(e.targets||[]).map(f.point).filter(Boolean);
  const s=f.size,n=busy?6:18;
  const type=e.type==='dragon'?'bomb':e.type;
  if(type==='kite')return cutKite(f,p,targets,at);
  if(type==='stamp')return rubberStamp(f,p,targets,at);
  if(type==='fan')return paperFan(f,p,targets,at);
  if(type==='crane')return craneFlock(f,p,targets,at,busy,fuse);
  if(type==='row'||type==='col'){
    dart(f,p,type,at,fuse);
    for(const q of sample(targets,8)){
      const d=Math.hypot(q.x-p.x,q.y-p.y)/s;
      f.scatter(q,busy?1:3,s*.78,at+fuse+STEP[type]*d,[gold,cream,rose],300);
    }
    return;
  }
  if(type==='plane'){
    const q=targets.at(-1)||p,carrier=e.combo==='airmail'||e.combo==='airburst';
    if(carrier&&e.payload){
      const rate=f.time.rate;
      f.time.rate*=DELIVERY/620;specialDelivery(f,e,p,q,at);f.time.rate=rate;
      return;
    }
    const duration=fuse+30;
    const dx=q.x-p.x,dy=q.y-p.y;
    const bend=(k%2?-1:1)*s;
    const airplane=f.sticker(p,s*1.54,f.gem(e.c,'plane'));
    flight(f,airplane,p,q,{at,duration,dx:Math.abs(dx)<Math.abs(dy)?bend:0,dy:Math.min(-s*.75,-Math.abs(dx)*.42),plane:true,color:mint});
    f.ring(q,s*.54,at+fuse-55,mint,235);
    f.scatter(q,n,s*1.26,at+fuse,[mint,cream,gold],345);
    return;
  }
  if(type==='bomb'||type==='prism'){
    const prism=type==='prism',big=e.combo==='big-pop',storm=e.combo==='confetti-storm';
    const el=f.sticker(p,s*(big?1.8:1.42),f.gem(e.c,type));
    const blast=at+fuse,usual=FUSE[type];
    f.tween(el,prism?[
      {transform:'rotate(-35deg) scale(.76)',opacity:1},
      {offset:.34,transform:'rotate(15deg) scale(1.33)',opacity:1},
      {offset:.6,transform:'rotate(120deg) scale(.97)',opacity:1},
      {transform:'rotate(300deg) scale(1.7)',opacity:0}
    ]:[
      {transform:'rotate(-8deg) scale(.76)',opacity:1},
      {offset:.32,transform:'rotate(5deg) scale(.89,1.24)',opacity:1},
      {offset:.66,transform:'rotate(-3deg) scale(1.28,.4)',opacity:1},
      {offset:.85,transform:'rotate(4deg) scale(1.03,1.55)',opacity:.95},
      {transform:'scale(1.76,1.34)',opacity:0}
    ],(prism?310:349)*fuse/usual,at);
    if(prism)confettiLinks(f,p,targets,at,fuse,storm);
    const radius=storm?f.w*.64:big?s*3.55:prism?s*2:s*1.59;
    creasedBlast(f,p,radius,blast,prism?'#fd87bd':gold);
    f.ring(p,radius,blast+30,prism?mint:cream);
    f.scatter(p,busy&&!prism?10:storm?56:38,radius*1.18,blast,paper,530);
    return;
  }
  // A scissors hit splits the surface along the chosen tile's diagonal.
  f.draw(at,290,(c,t)=>{
    c.translate(p.x,p.y);c.rotate(-.72);
    const x=s*(out(t)-.5);
    c.globalAlpha=bounded((1-t)*3);
    line(c,{x:-s*.53,y:0},{x,y:0},cream,3);
    for(const sign of [-1,1]){
      c.save();c.translate(x,0);c.rotate(sign*(.18+Math.abs(Math.sin(7*t))*.52));
      polygon(c,[-s*.24,0,s*.3,0,s*.15,s*.08,-s*.28,s*.06],'#d6edff');
      c.beginPath();c.arc(-s*.29,0,s*.105,0,TAU);c.strokeStyle=rose;c.lineWidth=s*.07;c.stroke();c.restore();
    }
  });
  f.scatter(p,8,s*.79,at+160,[cream,gold],310);
}
// Plays the powers and comes back when the first piece is hit, with the plan for all the others.
// Hand that plan to playFrame, so every piece bursts when its own power arrives.
export async function playPowers(events,board,shell,gem,enabled=true,plan=null){
  if(!events?.length||!allowed(board,shell,enabled))return;
  const f=stage(board,shell,gem);
  plan??=impactPlan({powerFX:events},Math.round(Math.sqrt(f.spaces))||8);
  f.time.rate=plan.rate;
  const combo=events.find(e=>e.combined)?.combo;
  if(combo){
    const p=f.point(events[0].i)||f.center;
    f.ring(p,f.size*1.22,0,gold,280);
    if(combo==='barrage'||combo==='crossfire')creasedBlast(f,p,f.size*1.26,5,rose);
    if(combo==='confetti-storm'){
      for(let i=0;i<4;i++){
        const corner={x:i%2?f.w:0,y:i<2?f.top:f.h};
        f.scatter(corner,16,f.w*.42,285+i*38,paper,530);
      }
    }
  }
  // Show every impacted cell, sampling only the large duplicate launch animations. Rockets in
  // one line look like one rocket, and every line needs its own.
  const lanes=new Set(),apart=events.filter(e=>{
    if(e.type!=='row'&&e.type!=='col')return true;
    const lane=e.type+(e.targets?.[0]??e.i);return !lanes.has(lane)&&!!lanes.add(lane);
  });
  const anchors=apart[0].payload?2:1,most=apart.length-lanes.size>1?8:9;
  const launches=apart.length>most?[...apart.slice(0,anchors),...sample(apart.slice(anchors),most-anchors)]:apart;
  launches.forEach((e,k)=>launch(f,e,k,events.length>3,plan.launch(e),plan.fuse(e)));
  f.time.rate=1;
  // The power itself is what flies, so its space is empty from the start, socket and all.
  for(const [i,at] of plan.fired){
    const p=f.point(i),q=plan.partner?.i===i?f.point(plan.partner.to):null;
    f.tween(p?.el.querySelector('.piece'),q?[{transform:'none',opacity:1},{offset:.7,opacity:1},{transform:transform(q.x-p.x,q.y-p.y,0,.8),opacity:0}]:[{opacity:1},{opacity:0}],q?90:45,at);
    if(p)setTimeout(()=>p.el.classList.remove('special-slot'),at+45);
  }
  for(const [i,at] of plan.hits){
    const p=f.point(i);if(!p||plan.fired.has(i))continue;
    f.draw(at,170,(c,t)=>{
      const r=f.size*(.3+.24*t);
      c.globalAlpha=.8*(1-t);c.translate(p.x,p.y);
      c.strokeStyle=cream;c.lineWidth=2.5*(1-t)+.5;c.strokeRect(-r,-r,2*r,2*r);
    });
  }
  // The emptied spaces stay empty until the board is drawn again.
  f.until(plan.last+AFTER+400);
  f.run();plan.t0=performance.now();
  await new Promise(resolve=>setTimeout(resolve,plan.first));
  return plan;
}

const materials={
  slime:['#c6fb7b','#78b951'],frost:['#d9faff','#88defb'],ink:['#aca4e7','#563f88'],
  foil:['#e3ebff','#95afd2'],scorch:['#f68548','#ec5039'],wax:['#ea6046','#a42d2e'],
  press:['#9d879e','#655575'],ribbon:['#f8717d','#eea8c3'],glue:['#b7dd77','#fae792']
};
const kraft=['#d59452','#f2c486','#fff1d6'];
function spill(f,p,type,broken){
  const colors={slime:['#629f36','#a9ed53','#f5ffbc'],ink:['#392953','#785abd','#d9c8f4'],glue:['#B9842D','#eec56c','#fffdad'],bubble:['#5ebacb','#ace8ec','#fffffb']};
  const [base,body,light]=colors[type];
  const s=f.size,count=broken?11:7;
  f.draw(10,broken?395:290,(c,t)=>{
    c.globalAlpha=bounded((1-t)*3.5);
    for(let j=0;j<count;j++){
      const angle=TAU*j/count;
      const z=out(t)*s*(.38+j%3*.12)*(broken?1.65:1);
      const x=p.x+z*Math.cos(angle),y=p.y+z*Math.sin(angle)+s*(t*t*.85-t*.41);
      const r=s*(.06+.016*(j%4))*(1-.39*t);
      c.save();c.translate(x,y);
      c.rotate(angle);
      if(type==='bubble'){
        c.strokeStyle=body;c.lineWidth=Math.max(r*.3,1);
        c.beginPath();c.arc(0,0,r*1.28,0,TAU);c.stroke();
      }else{
        c.fillStyle=base;c.beginPath();
        c.ellipse(0,0,r*(1.65-t*.65),r,0,0,TAU);c.fill();
        c.fillStyle=body;c.beginPath();c.arc(0,-r*.16,r*.83,0,TAU);c.fill();
      }
      c.fillStyle=light;c.beginPath();c.arc(r*.2,-r*.46,r*.31,0,TAU);c.fill();
      c.restore();
    }
  });
}
function hitObstacle(f,p,o,broken){
  if(!p||!o)return;
  const el=p.el.querySelector('.obstacle'),palette=materials[o.type]||[materialTone(o.type),...kraft];
  const liquid=['slime','ink','glue','bubble'].includes(o.type);
  if(liquid)spill(f,p,o.type,broken);
  if(!broken&&liquid){
    f.tween(el,[{transform:'none'},{offset:.4,transform:'scale(1.16,.68) translateY(18%)'},{offset:.72,transform:'scale(.81,1.14)'},{transform:'none'}],177);
    return;
  }
  if(!broken){
    f.tween(el,[{transform:'translateX(0)'},{transform:'translateX(7%) rotate(4deg)'},{transform:'translateX(-7%) rotate(-5deg)'},{transform:'translateX(0)'}],175);
    f.scatter(p,4,f.size*.5,40,palette,255);
    return;
  }
  f.tween(el,[{opacity:1},{opacity:0}],72);
  if(liquid){f.ring(p,f.size*.71,55,palette[0],235);return}
  // Two torn halves retain the obstacle's actual sprite and paper grain.
  if(el)for(const side of [-1,1]){
    const half=f.sticker(p,f.size,el);
    if(!half)continue;
    half.style.clipPath='polygon('+(side<0?'0 0,55% 0,43% 36%,60% 43%,44% 71%,53% 100%,0 100%':'55% 0,100% 0,100% 100%,53% 100%,44% 71%,60% 43%,43% 36%')+')';
    f.tween(half,[
      {transform:'rotate(0deg)',opacity:1},
      {offset:.43,transform:transform(side*f.size*.28,-f.size*.23,side*22,1),opacity:.98},
      {transform:transform(side*f.size*.72,f.size*.79,side*88,.58),opacity:0}
    ],310);
  }
  f.scatter(p,10,f.size*.89,24,palette,370);
}
// A shot at the boss: a dart folded from the paper of the piece, with two strips of it behind. It points up.
const dartArt=c=>{const k=paper[c]||cream;return '<svg class="pf-dart" viewBox="0 0 44 72" aria-hidden="true"><path d="M13 32 9 69l7-6 6 8 6-8 7 6-4-37z" fill="'+k+'" stroke="#fff6e2" stroke-width="2" opacity=".72"/><path d="M22 2 42 44 22 35 2 44z" fill="'+k+'" stroke="#2a1422" stroke-width="5.5" stroke-linejoin="round" paint-order="stroke"/><path d="M22 2v33L2 44z" fill="#fff" opacity=".38"/><path d="M22 2v33l20 9z" fill="#2a1422" opacity=".16"/></svg>'};
// How many of the cleared pieces are seen to fly. All of a three, four or five, more the harder it hits.
export const shots=(n,might)=>Math.min(n,Math.max(5,3+Math.round(7*might)));
// Every shot leaves its own space straight up its own column and only then bends to him.
function volley(f,cleared,before,damage,max,wall=null){
  // Furniture in the way takes what comes up its own columns. See barricade.mjs.
  const own=p=>{const c=+p.el.dataset.i%before.n,w=wall?.find(w=>w.hp>0&&c>=w.from&&c<=w.to);return w?{x:p.x,y:f.top-30,size:f.size}:f.boss};
  const goal=f.boss,might=force(damage,max),wait=i=>f.wait(i);
  // The first to burst is always among them: the number over him comes with it. See reaches().
  const order=[...cleared].filter(i=>f.point(i)).sort((a,b)=>wait(a)-wait(b)||b-a);
  if(!order.length||!goal)return;
  const first=wait(order[0]),list=[order[0],...sample(order.slice(1),shots(order.length,might)-1)];
  list.forEach((i,j)=>{
    const p=f.point(i),goal=own(p),q={x:p.x,y:Math.min(goal.y+(p.y-goal.y)*.12,p.y-f.size*1.4)},to={x:goal.x+(goal===f.boss?(j%3-1)*goal.size*.16:0),y:goal.y+(j%2?.1:-.06)*goal.size};
    f.time.shift=wait(i);
    const el=f.sticker(p,f.size*1.12,dartArt(before?.tiles?.[i]?.c),'pf-shot');
    f.tween(el,Array.from({length:11},(_,k)=>{
      const u=k/10,t=u**1.5,a=1-t,x=a*a*p.x+2*a*t*q.x+t*t*to.x,y=a*a*p.y+2*a*t*q.y+t*t*to.y;
      const dx=a*(q.x-p.x)+t*(to.x-q.x),dy=a*(q.y-p.y)+t*(to.y-q.y);
      return {transform:transform(x-p.x,y-p.y,deg(Math.atan2(dy,dx))+90,.7+.5*Math.sin(Math.PI*Math.min(1,u*1.2))-.2*t),opacity:u>.96?0:1};
    }),FLY,LEAVE+j*13);
  });
  f.time.shift=first;
  if(damage>0)f.ring(goal,goal.size*(.69+.35*might),LEAVE+FLY-24,rose,217);
  if(damage>0)f.scatter(goal,8+Math.round(16*might),goal.size*(.78+.5*might),LEAVE+FLY-20,[...new Set(list.map(i=>paper[before?.tiles?.[i]?.c]||cream)),cream],215+Math.round(120*might));
  f.time.shift=0;
}
function collect(f,frame,before){
  const s=frame.state,cleared=frame.indices||[],events=frame.events||[];
  const cellsFor=type=>events.filter(e=>e.type===type).flatMap(e=>e.indices);
  function send(indices,goal,markup,color=gold){
    const long=300;
    const targets=sample(indices.map(f.point).filter(Boolean),4);
    if(!targets.length||!goal)return;
    const wait=p=>f.wait(+p.el.dataset.i),first=Math.min(...targets.map(wait));
    targets.forEach((p,j)=>{
      const tile=before?.tiles?.[+p.el.dataset.i];
      const item=(typeof markup==='function'?markup(p):markup)||p.el.querySelector('.piece>.gem')||(tile?f.gem(tile.c):null);
      f.time.shift=wait(p);
      const el=f.sticker(p,f.size*.71,item);
      flight(f,el,p,goal,{at:LEAVE+j*29,duration:long,dx:(p.x>f.w*.5?-1:1)*f.size*(.37+j*.22),dy:-f.size*.5,tilt:j%2?38:-38,color});
    });
    f.time.shift=first;
    f.ring(goal,goal.size*.69,long-24,color,217);
    f.scatter(goal,8,goal.size*.78,long-20,[color,cream],215);
    f.time.shift=0;
  }
  if(s.boss!=null&&frame.kind==='clear'&&f.boss){
    const damage=(before?.bossHP??s.bossHP)-s.bossHP;
    if(damage>0||s.wall&&before?.wall){
      // The number, the flinch and the bar belong to the landing. See boss-hit.mjs.
      volley(f,cleared,before,damage,s.maxHP,before?.wall);
    }
    return;
  }
  for(const [index,g] of (s.goals||[]).entries()){
    const old=before?.goals?.[index];
    const delta=old?g.done-old.done:Infinity;
    if(delta<=0)continue;
    // Two goals can be of one kind, so the goal in the same place comes first.
    const goal=f.goals[index]?.kind===g.kind?f.goals[index]:f.goals.find(q=>q.kind===g.kind)||f.goals[index];
    if(!goal?.el)continue;
    let indices=[],art=goal.el.firstElementChild,color=gold;
    switch(g.kind){
      case 'fire':indices=(frame.powerFX||[]).filter(e=>e.type===g.power).map(e=>e.i);art=f.gem(0,g.power);color=mint;break;
      case 'color':indices=cleared.filter(i=>before?.tiles?.[i]?.c===g.c||f.point(i)?.el.querySelector('.piece>.c'+g.c));color=paper[g.c];art=f.gem(g.c);break;
      case 'obstacles':
        indices=(frame.removedObstacles||[]).filter(i=>before?.obstacles?.[i]?.goal!==false);
        art=p=>p.el.querySelector('.obstacle .tile-art')||p.el.querySelector('.obstacle .seal,.obstacle .fitted')||goal.el.firstElementChild;
        break;
      case 'cargo':indices=cellsFor('delivery');break;
      case 'seams':indices=cellsFor('seam').filter((_,k)=>k%2===0);break;
      case 'unfold':indices=s.fold?[s.fold.gate]:[];break;
      case 'restore':indices=cellsFor('restore');color=mint;break;
    }
    send(indices.slice(0,delta),goal,art,color);
  }
}

// How long after a wave has burst its first piece reaches the boss.
export const reaches=(frame,hits)=>arrival(hits&&frame.indices?.length?Math.min(...frame.indices.map(i=>hits.wait(i))):0);
// Ordinary matches carry their own crease language. Large blasts already own
// the whole stage, so keep extra element ribbons to a few cells per wave.
function traceElement(f,p,k,rank){
  if(k==null||k<0||k>5)return;
  const tint=paper[k],size=f.size;
  f.draw(46+rank*9,315,(c,t)=>{
    const spread=out(t),d=size*(.21+.42*spread);
    c.translate(p.x,p.y);c.lineCap='round';
    c.globalAlpha=.93*bounded((1-t)*2.8);
    c.lineWidth=Math.max(1.2,size*.045*(1-t*.65));
    c.strokeStyle=tint;
    if(k===0){
      for(let j=-1;j<=1;j++){
        const x=d*j*.58,y=-d*(1.35-j*j*.58);
        polygon(c,[x,y,x+d*.15,y+d*.33,x,y+d*.65,x-d*.13,y+d*.4],j===0?gold:rose);
        polygon(c,[x,y+d*.21,x,y+d*.58,x-.13*d,y+d*.4],cream);
      }
    }else if(k===1){
      c.beginPath();c.ellipse(0,0,d,d*.64,0,0,TAU);c.stroke();
      for(let j=0;j<4;j++){
        c.rotate(TAU/4);
        c.fillStyle=j%2?'#a3eafd':tint;
        c.beginPath();c.ellipse(0,-d,size*.045,size*.086,0,0,TAU);c.fill();
      }
    }else if(k===2){
      for(let j=0;j<3;j++){
        c.rotate(TAU/3);
        polygon(c,[0,-d*.26,-d*.29,-d*.76,-.08*d,-.67*d,-.24*d,-1.22*d,.25*d,-.51*d,0,-.55*d],tint);
      }
    }else if(k===3){
      c.rotate(t*1.5);
      for(let j=0;j<3;j++){
        c.rotate(TAU/3);
        polygon(c,[d*.5,0,d,-d*.22,d*1.14,0,d*.84,d*.14],j%2?tint:'#72bd54');
        polygon(c,[d*.5,0,d,-d*.22,d*.84,0],'#d0f696');
      }
    }else if(k===4){
      c.rotate(t*1.7);
      c.beginPath();c.arc(0,0,d*.86,0,Math.PI*1.18);c.stroke();
      for(let j=0;j<3;j++){
        c.rotate(TAU/3);
        polygon(c,[d*.74,0,d,-d*.12,d*1.12,0,d,d*.12],j%2?cream:tint);
      }
    }else{
      c.translate(-size*.26*spread,0);
      for(let j=0;j<2;j++){
        c.rotate(Math.PI);
        c.beginPath();c.moveTo(-d,d*.17);c.quadraticCurveTo(d*.8,d*.6,d*.8,d*.16);
        c.arc(d*.6,d*.16,d*.2,0,Math.PI,true);c.stroke();
      }
    }
  });
}
function matchBurst(f,frame,before,plan){
  const s=frame.state,removed=new Set(frame.removedObstacles||[]);
  const powers=(frame.created||[]).filter(i=>s.tiles[i]?.p);
  const chain=Math.min(frame.chain||1,5),pace=quick(frame.chain);
  let rank=0;
  for(const i of frame.indices||[]){
    const p=f.point(i);if(!p)continue;
    const tile=before?.tiles?.[i],color=paper[tile?.c]||cream;
    const piece=p.el.querySelector('.piece');
    const join=powers.find(k=>s.tiles[k].c===tile?.c&&Math.abs(k%s.n-i%s.n)+Math.abs(Math.floor(k/s.n)-Math.floor(i/s.n))<5);
    const q=f.point(join),born=STEPS[gradeOf(s.tiles[join]?.p)];
    f.time.shift=f.wait(i);
    // A fired power has left already. A struck piece goes at once, a matched one folds away.
    if(plan?.fired.has(i));
    else if(plan&&!q)f.tween(piece,[
      {transform:'scale(1) rotate(0deg)',opacity:1},
      {offset:.24,transform:'scale(1.16,1.1) rotate(-6deg)',opacity:1},
      {transform:'rotate(-26deg) scale(.3)',opacity:0}
    ],140);
    else f.tween(piece,[
      {transform:'scale(1) rotate(0deg)',opacity:1},
      {offset:.3,transform:q?'scale('+born.swell+','+(1.9-.84*born.swell).toFixed(2)+') rotate(-7deg)':'scale(1.12,.94) rotate(-5deg)',opacity:1},
      {transform:q?transform(q.x-p.x,q.y-p.y,52,.17):'perspective(100px) rotateY(78deg) rotate(-20deg) scale(.45)',opacity:0}
    ],182,0,'ease-in');
    if(!q&&!tile?.p&&frame.indices.length<=9&&rank<5)traceElement(f,p,tile?.c,rank++);
    // A match effect from the shop takes the place of the paper scraps.
    const look=q?null:pieceBurst(color,i+(frame.chain||1)*64);
    if(look)f.draw(44,BURST_MS,(c,t)=>{c.translate(p.x,p.y);look(c,t,f.size)});
    else if(!q)f.scatter(p,(frame.indices.length>15?2:5)+Math.min(chain-1,2),f.size*(.48+.055*chain),54,[color,color,cream],305);
  }
  const old=before?.obstacles||[];
  for(let i=0;i<old.length;i++){
    const o=old[i];
    if(o&&(removed.has(i)||s.obstacles[i]?.hp<o.hp)){f.time.shift=f.wait(i);hitObstacle(f,f.point(i),o,removed.has(i))}
  }
  for(const i of powers){
    const p=f.point(i);if(!p)continue;
    f.time.shift=f.wait(i);
    // Four, a corner and five: every step has more paper, more rings and a harder snap. See births.mjs.
    const born=STEPS[Math.max(1,gradeOf(s.tiles[i].p))];
    for(let k=0;k<born.rings;k++)f.ring(p,f.size*(.94+.5*k),60+k*34,k===1?cream:gold,260+k*40);
    if(born.rays)creasedBlast(f,p,f.size*born.rays,70,born.knock>.5?'#fd87bd':gold);
    f.scatter(p,born.scraps,f.size*born.far,80,born.knock>.5?paper:[cream,gold,rose],385+born.scraps*4);
    // One power, one picture: this one stands still and whole until the board draws the real one. See handOver.
    const folded=f.sticker(p,f.size*1.21,f.gem(s.tiles[i].c,s.tiles[i].p),'pf-born');
    f.tween(folded,[
      {transform:'perspective(140px) rotateY(83deg) rotate(-22deg) scale(.6)',opacity:0},
      {offset:.5,transform:'perspective(140px) rotateY(-12deg) rotate(7deg) scale('+(.93*born.pop).toFixed(3)+')',opacity:1},
      {transform:'perspective(140px) rotateY(0) scale('+(.876*born.rest).toFixed(3)+')',opacity:1}
    ],130*pace,25*pace);
  }
  f.time.shift=0;
}
// The board has just drawn the new powers itself, so their pictures go in the same moment.
export const handOver=shell=>{for(const el of shell?.querySelectorAll('.pf-born')||[])el.remove()};
function attack(f,frame){
  const s=frame.state,from=f.boss||{x:f.center.x,y:f.top};
  const color=bossPalette[s.boss%bossPalette.length]||rose;
  f.ring(from,f.size*.8,0,color,240);
  f.tween(from.el,[{transform:'rotate(0deg)'},{transform:'rotate(-11deg) scale(1.21)'},{transform:'rotate(7deg) scale(.91)'},{transform:'rotate(0deg)'}],310);
  for(const [j,i] of frame.indices.entries()){
    const p=f.point(i);if(!p)continue;
    const obj=p.el.querySelector('.obstacle'),kind=s.obstacles[i]?.type;
    const tint=kind==='frost'?'#a5eeff':color;
    const at=20+j*23,arrive=at+222;
    const el=f.sticker(from,f.size*.68,obj||p.el.querySelector('.piece .gem'),'pf-strike');
    flight(f,el,from,p,{dx:(j%2?1:-1)*f.size*.76,dy:-f.size*.21,at,duration:240,tilt:75,color:tint});
    f.tween(obj,[{transform:'scale(.1) rotate(15deg)',opacity:0},{offset:.55,transform:'scale(1.19) rotate(-4deg)',opacity:1},{transform:'scale(1)',opacity:1}],142,arrive-20);
    f.ring(p,f.size*.72,arrive,tint,228);
    f.scatter(p,10,f.size*.85,arrive,[tint,cream],268);
  }
}
function terrain(f,frame){
  const s=frame.state;
  for(const {type,indices} of frame.events||[]){
    const spots=indices.map(f.point).filter(Boolean);
    f.time.shift=indices.length?f.wait(indices[0]):0;
    if(type==='extra-move'||type==='payroll'||type==='filed'){
      const p=spots[0];if(!p)continue;
      const label=f.sticker(p,f.size*1.3,'','pf-score pf-approved');
      if(label)label.textContent=type==='payroll'?'+500':type==='extra-move'?'+1':'✓';
      f.tween(label,[
        {transform:'scale(2) rotate(20deg)',opacity:0},
        {offset:.2,transform:'scale(1.14) rotate(-8deg)',opacity:1},
        {offset:.7,transform:'scale(1)',opacity:1},
        {transform:'translateY(-76%) scale(.7)',opacity:0}
      ],570);
      f.ring(p,f.size*.97,98,mint,340);
    }
    if(['magnet','carbon','bubble'].includes(type)){
      const p=spots[0];if(!p)continue;
      const color=type==='magnet'?rose:type==='carbon'?'#ceb4ff':'#b6f6ff';
      for(const q of spots.slice(1)){
        f.ring(q,f.size*.5,145,color,245);
        f.draw(0,260,(c,t)=>{
          c.globalAlpha=Math.sin(t*Math.PI);
          c.setLineDash([6,3]);
          line(c,p,arc(p,q,out(t),0,-f.size*.16),color,f.size*.065);
        });
      }
      f.ring(p,f.size*.79,0,color,285);
    }
    if(type==='jam'){
      for(const [j,q] of spots.entries()){
        const art=q.el.querySelector('.obstacle');
        f.tween(art,[{opacity:0,transform:'translateY(78%) scaleY(.25)'},{opacity:1,transform:'translateY(-5%) scaleY(1.05)'},{opacity:1,transform:'none'}],225,j*25);
        f.scatter(q,5,f.size*.75,j*25,kraft,340);
      }
    }
    if(type==='seam'){
      const [a,b]=spots;if(!a||!b)continue;
      const p=mid(a,b);
      f.scatter(p,8,f.size*.72,8,kraft,290);
      f.draw(0,290,(c,t)=>{
        c.translate(p.x,p.y);c.rotate(Math.atan2(b.y-a.y,b.x-a.x));c.globalAlpha=1-t*t;
        c.setLineDash([5,3]);
        for(const sign of [-1,1]){
          const d=f.size*.62;
          c.beginPath();c.moveTo(0,sign*d);c.quadraticCurveTo(sign*d*t,sign*d*.32,sign*d*t*.68,sign*d*out(t));
          c.strokeStyle=cream;c.lineWidth=3;c.stroke();
        }
      });
    }
    if(type==='portal')for(let j=0;j<spots.length;j+=2){
      const a=spots[j],b=spots[j+1];if(!b)continue;
      f.ring(a,f.size*.68,0,'#88f2fb',215);f.ring(b,f.size*.68,142,'#d291f8',210);
      const el=f.sticker(a,f.size*.53,b.el.querySelector('.piece .gem'));
      flight(f,el,a,b,{duration:245,dx:f.size*.44,tilt:160,color:'#7fe9f3'});
    }
    if(type==='unfold'||type==='restore'){
      for(const [k,p] of sample(spots,9).entries()){
        const fold=type==='unfold',at=fold?177+k*23:106+k*8;
        f.draw(at,fold?372:244,(c,t)=>{
          const d=f.size*.48;
          c.translate(p.x,p.y);c.globalAlpha=(1-t*t)*.85;
          const x=d*(1-2*out(t));
          polygon(c,[-d,-d,x,-d,x,d,-d,d],fold?'#ecd39e':'#76d895');
          polygon(c,[x,-d,Math.min(d,x+Math.sin(t*Math.PI)*d*.86),-d*.61,x,d],cream);
          line(c,{x,y:-d},{x,y:d},'#7c563961',1.5);
        });
      }
    }
    if(type==='wind'||type==='phase'){
      const color=type==='phase'?(bossPalette[s.boss%bossPalette.length]||rose):cream;
      if(type==='phase')f.ring(f.boss||f.center,f.size*1.47,0,color,410);
      const a={up:-Math.PI/2,down:Math.PI/2,left:Math.PI,right:0}[s.gravity?.dir]||0;
      // A board that turns is worth a longer look.
      f.draw(0,type==='phase'&&s.gravity?.rotates?640:410,(c,t)=>{
        c.translate(f.center.x,f.center.y);c.rotate(a);
        c.globalAlpha=.78*Math.sin(Math.PI*t);
        for(let k=-2;k<=2;k++){
          const x=(t*1.48-.75)*f.w,y=k*f.w*.156;
          c.strokeStyle=color;c.lineWidth=2;
          c.beginPath();c.moveTo(x-f.w*.3,y);c.bezierCurveTo(x-f.w*.1,y,x-f.w*.14,y-f.size*.3,x,y-f.size*.3);c.stroke();
          polygon(c,[x,y-f.size*.42,x+f.size*.32,y-f.size*.3,x,y-f.size*.18],color);
        }
      });
    }
    if(['press','spread','heal','cargo','cache'].includes(type)){
      const p=spots.at(-1);if(!p)continue;
      f.ring(p,f.size*.66,0,type==='spread'?rose:type==='press'?'#dca1fb':gold,315);
    }
  }
}
export function playFrame(frame,board,shell,gem,enabled=true,before=null,plan=null){
  if(!allowed(board,shell,enabled)||!frame?.state)return;
  if(!frame.events?.length&&!['clear','attack','shuffle'].includes(frame.kind))return;
  const f=stage(board,shell,gem);
  const timed=x=>{if(plan){x.wait=plan.wait;x.until(plan.wait()+AFTER+400)}return x};
  timed(f);
  // The pieces burst first. What flies to the goal card is set up a frame later. In a blast it still
  // leaves with its own piece, because the plan knows how much time has gone by.
  if(frame.kind==='clear')setTimeout(()=>{if(!shell.isConnected||document.hidden)return;const late=timed(stage(board,shell,gem));collect(late,frame,before);late.run()},17);
  else if(frame.kind==='fall')collect(f,frame,before);
  if(frame.kind==='clear')matchBurst(f,frame,before,plan);
  if(frame.kind==='attack')attack(f,frame);
  if(frame.kind==='shuffle'){
    for(const i of frame.state.mask.keys()){
      const p=f.point(i);if(!p)continue;
      f.tween(p.el.querySelector('.piece'),[
        {transform:transform((f.center.x-p.x)*.69,(f.center.y-p.y)*.69,-60,.5),opacity:0},
        {transform:'rotate(0deg) scale(1)',opacity:1}
      ],238,(i%4)*11,'ease-out');
    }
  }
  if(frame.events?.length)terrain(f,frame);
  f.run();
}

// The four folds consume resolved coordinates. A hole or blocked square remains
// fixed while the overlaid sheet moves. Do not clone the entire board on mobile.
export async function playFold(kind,frame,board,shell,gem,enabled=true){
  if(!allowed(board,shell,enabled)||!frame?.state)return;
  const f=stage(board,shell,gem),s=f.size,n=frame.state.n;
  const indices=frame.events?.find(e=>e.type===kind)?.indices||[frame.a,frame.b];
  const [p,q]=indices.map(f.point);
  const origin=f.point(frame.a)||p;
  const foldFill=['#e7be80','#fff0be'];
  if(!p||!origin){f.run();return}
  const focus=q?mid(p,q):p;
  const t0=f.top,tall=f.h-f.top;
  if(kind==='copy'||kind==='fusion'){
    if(!q){f.run();return}
    const fusion=kind==='fusion',end=fusion?focus:q;
    f.draw(0,475,(c,t)=>{
      const angle=Math.PI*t,a=Math.cos(angle),d=(p.x-q.x)*.5;
      c.globalAlpha=.76*Math.sin(angle);
      const axis=focus.x,edge=axis+a*d;
      const y=focus.y-s*.67,b=focus.y+s*.67,shadow=Math.sin(angle)*s*.31;
      if(!fusion){
        polygon(c,[axis,y,edge,y+shadow,edge,b+shadow,axis,b],'#4329427f');
        polygon(c,[axis,y,edge,y-shadow,edge,b-shadow,axis,b],a<0?'#b2ccea':'#355785');
        c.setLineDash([s*.14,s*.11]);
        line(c,{x:axis,y:y-s*.3},{x:axis,y:b+s*.3},'#fff7dc',s*.057);
      }else{
        line(c,p,q,mint,s*.09);
        line(c,p,q,cream,s*.035);
        c.translate(end.x,end.y);c.rotate(angle);
        const radius=out(t)*s;
        for(let i=0;i<8;i++){
          c.rotate(TAU/8);
          polygon(c,[0,0,radius,0,radius*.72,radius*.33],foldFill[i%2]);
        }
      }
    });
    for(const [j,start] of (fusion?[p,q]:[p]).entries()){
      const piece=start.el.querySelector('.piece>.gem');
      if(!piece)continue;
      const el=f.sticker(start,s*1.17,piece);
      const flight=Array.from({length:17},(_,k)=>{
        const u=k/16,angle=u*Math.PI,r=(1-Math.cos(angle))/2;
        const x=(end.x-start.x)*r,y=(end.y-start.y)*r-Math.sin(angle)*s*(j?-.34:.43);
        const turn=fusion?Math.sin(angle)*(j?-47:47):0;
        return {transform:transform(x,y,turn,fusion?1-r*.38:1)+' scaleX('+(fusion?1:Math.max(.15,Math.abs(Math.cos(angle))))+')',opacity:bounded((1-u)*5)};
      });
      f.tween(el,flight,455,0);
    }
    f.ring(end,s*1.25,325,mint,300);
    f.scatter(end,23,s*1.53,345,[mint,cream,gold],385);
  }else if(kind==='accordion'){
    const row=Math.floor(frame.a/n),hinge=focus.x;
    const targets=Array.from({length:n},(_,k)=>f.point(row*n+k)).filter(Boolean);
    const tucked=x=>x+(hinge-x)*.46;
    for(const tile of targets){
      const el=tile.el.querySelector('.piece');if(!el)continue;
      const shift=tucked(tile.x)-tile.x;
      f.tween(el,[
        {transform:'none'},
        {offset:.57,transform:'translateX('+shift+'px) scale(.54,.97)',opacity:.6},
        {offset:.74,transform:'translateX('+shift+'px) scale(.54,1.02)',opacity:.9},
        {transform:'none'}
      ],445,0,'ease-in-out');
    }
    f.draw(0,460,(c,t)=>{
      const depth=Math.sin(Math.PI*t);
      c.globalAlpha=depth*.83;
      for(const r of targets){
        const x=mix(r.x,tucked(r.x),depth),w=s*(1-.46*depth)*.51,h=s*.48;
        polygon(c,[x-w,r.y-h,x,r.y-h-depth*s*.17,x,r.y+h,x-w,r.y+h+depth*s*.15],foldFill[0]);
        polygon(c,[x,r.y-h-depth*s*.17,x+w,r.y-h,x+w,r.y+h+depth*s*.15,x,r.y+h],foldFill[1]);
      }
    });
    for(const r of [p,q].filter(Boolean))f.scatter(r,15,s*1.3,235,foldFill);
  }else if(kind==='tear'){
    const x=origin.x;
    f.draw(0,510,(c,t)=>{
      const blade=t0+tall*bounded(t*1.34),length=blade-t0;
      const end=Math.max(1,Math.floor(length/s*7));
      c.globalAlpha=bounded((1-t)*3);
      for(const sign of [-1,1]){
        c.beginPath();c.moveTo(x+sign*s*.47,t0);
        for(let k=0;k<=end;k++){
          const y=k*length/end;
          const gap=(length>0?1-y/length:0)*s*bounded(t*3)*.24;
          c.lineTo(x+sign*gap+(k%2?-.065:.065)*s,y+t0);
        }
        c.lineTo(x+sign*s*.47,blade);
        c.closePath();c.fillStyle=sign<0?'#ffedbf':'#ffc06f';c.fill();
        c.setLineDash([s*.13,s*.1]);
        line(c,{x:x+sign*s*.38,y:t0},{x:x+sign*s*.38,y:blade},'#b14f47',1.8);
      }
      polygon(c,[x-s*.36,blade-s*.4,x,blade+s*.24,x+s*.36,blade-s*.4,x,blade-s*.12],rose);
    });
    for(const i of indices){
      const spot=f.point(i);if(!spot)continue;
      f.scatter(spot,6,s*.86,Math.max(0,355*(spot.y-t0)/tall),[cream,gold,rose],325);
    }
  }
  f.run();
  await new Promise(resolve=>setTimeout(resolve,465));
}
