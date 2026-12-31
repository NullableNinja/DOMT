// Rendering only. Consume resolved engine frames, without changing tiles or random seeds.
const paper=['#ff6858','#4bc2fe','#ffcc4b','#a3df50','#cf96ff','#fff0ce'];
const cream='#fff0c2',gold='#ffbc45',rose='#fb6558',mint='#8be1c5';
const bossPalette=['#ff7940','#f1bb70','#ce90ff','#b0ed87','#ff8298'];
const TAU=Math.PI*2;
const comboTitles={
  squadron:'Paper squadron!',airmail:'Rocket mail!',airburst:'Air drop!',
  crossfire:'Crossfire!',barrage:'Rocket barrage!', 'big-pop':'Big pop!',
  'confetti-chain':'Confetti chain!', 'confetti-storm':'Confetti storm!'
};
export const comboName=events=>comboTitles[events?.find(e=>e.combo)?.combo]||'Double fold!';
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
// All measurements happen once. Flights remain aligned if the document scrolls.
function stage(board,shell,gem){
  const hud=document.getElementById('hud');
  const rect=shell.getBoundingClientRect(),head=hud?.getBoundingClientRect();
  const top=Math.max(0,rect.top-(head?.top??rect.top));
  const layer=document.createElement('div');
  layer.className='pf-stage';layer.setAttribute('aria-hidden','true');
  layer.style.top=-top+'px';shell.appendChild(layer);
  const r=layer.getBoundingClientRect(),w=r.width,h=r.height;
  const coords=el=>{
    if(!el)return null;
    const b=el.getBoundingClientRect();
    return {x:b.left+b.width/2-r.left,y:b.top+b.height/2-r.top,size:b.width,el};
  };
  const cells=new Map(Array.from(board.querySelectorAll('.cell[data-i]'),el=>[+el.dataset.i,coords(el)]));
  const point=i=>cells.get(i),size=point(0)?.size||w/8;
  const center={x:w/2,y:h-w/2};
  const goals=Array.from(hud?.querySelectorAll('.goals .goal')||[],el=>({...coords(el.querySelector('.goalicon')||el),kind:el.dataset.goalKind}));
  const boss=coords(hud?.querySelector('.boss-hud .creature')||hud?.querySelector('.boss-hud'));
  const canvas=document.createElement('canvas');
  const ctx=canvas.getContext('2d');
  const scale=Math.min(window.devicePixelRatio||1,1.5);
  let end=0,count=0,bits=0;
  const jobs=[],animations=[];
  function draw(at,duration,fn){
    if(!ctx||jobs.length>=150)return;
    end=Math.max(end,at+duration);
    jobs.push({at,duration,fn});
  }
  function tween(el,frames,duration,delay=0,easing='linear'){
    if(!el?.animate)return;
    const anim=el.animate(frames,{duration,delay,easing,fill:'both'});
    animations.push(anim);end=Math.max(end,duration+delay);
  }
  function sticker(p,width,markup,extra=''){
    if(!p||count>=18)return null;
    const el=document.createElement('span');count++;
    el.className='pf-fly '+extra;
    Object.assign(el.style,{left:p.x-width/2+'px',top:p.y-width/2+'px',width:width+'px',height:width+'px'});
    if(typeof markup==='string')el.innerHTML=markup;
    else if(markup)el.appendChild(markup.cloneNode(true));
    layer.appendChild(el);return el;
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
  // One canvas per overlapping frame, with a fixed upper bound on particles and DOM clones.
  function run(){
    if(!end||!w||!h){layer.remove();return}
    if(jobs.length){
      canvas.width=Math.ceil(w*scale);canvas.height=Math.ceil(h*scale);
      layer.prepend(canvas);ctx.scale(scale,scale);
    }
    const start=performance.now();
    let raf,timer,done=false;
    function dispose(){
      if(done)return;done=true;
      cancelAnimationFrame(raf);clearTimeout(timer);
      for(const a of animations)a.cancel();
      layer.remove();
    }
    function step(now){
      const time=now-start;
      if(time>=end||!layer.isConnected||document.hidden){dispose();return}
      if(ctx&&jobs.length){
        ctx.clearRect(0,0,w,h);
        for(const job of jobs){
          const t=(time-job.at)/job.duration;
          if(t<0||t>=1)continue;
          ctx.save();job.fn(ctx,t);ctx.restore();
        }
      }
      raf=requestAnimationFrame(step);
    }
    timer=setTimeout(dispose,end+100);
    raf=requestAnimationFrame(step);
  }
  return {layer,w,h,size,center,goals,boss,point,draw,tween,sticker,scatter,ring,run,gem};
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
function dart(f,p,type,at){
  const row=type==='row',s=f.size;
  for(const sign of [-1,1]){
    const length=row?(sign<0?p.x:f.w-p.x):(sign<0?p.y-f.h+f.w:f.h-p.y);
    const dx=row?length*sign:0,dy=row?0:length*sign;
    const angle=(row?sign<0:sign>0)?180:0;
    const rocket=f.sticker(p,s*1.25,f.gem(0,type));
    f.tween(rocket,[
      {transform:transform(0,0,angle,.3),opacity:0},
      {offset:.24,transform:transform(0,0,angle,1.04),opacity:1},
      {offset:.83,transform:transform(dx*.89,dy*.89,angle,1),opacity:1},
      {transform:transform(dx*1.22,dy*1.22,angle,.8),opacity:0}
    ],470,at);
    f.draw(at+95,440,(c,t)=>{
      c.translate(p.x,p.y);c.rotate(Math.atan2(dy,dx));
      const len=Math.max(0,length*bounded(t*1.4)),thick=s*.21;
      c.globalAlpha=bounded((1-t)*3);
      const steps=Math.max(1,Math.ceil(len/(s*.15)));
      for(const side of [-1,1]){
        c.save();c.scale(1,side);c.beginPath();c.moveTo(0,0);
        for(let k=0;k<=steps;k++)c.lineTo(k*len/steps,thick*(.7+.33*(k%2)));
        c.lineTo(len,0);c.closePath();c.fillStyle=side>0?'#f7b23e':'#fff0b3';c.fill();
        c.restore();
      }
      c.setLineDash([7,5]);line(c,{x:0,y:0},{x:len,y:0},'#aa4527',1.5);
      polygon(c,[len-s*.65,0,len+s*.1,-s*.12,len+s*.1,s*.12],'#fffbe4');
    });
  }
}
function confettiLinks(f,p,targets,at,storm){
  const chosen=sample(targets,storm?16:12);
  for(const [i,q] of chosen.entries()){
    const color=paper[i%6],dx=(i%2?1:-1)*f.size*.6;
    f.draw(at+120+i%5*22,330,(c,t)=>{
      const fraction=out(t);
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

function launch(f,e,k,busy){
  const p=f.point(e.i);
  if(!p)return 0;
  const targets=(e.targets||[]).map(f.point).filter(Boolean);
  const s=f.size,at=e.delay??Math.min(k*55,230),n=busy?6:18;
  const type=e.type==='dragon'?'bomb':e.type;
  if(type==='row'||type==='col'){
    dart(f,p,type,at);
    for(const q of sample(targets,8)){
      const t=Math.hypot(q.x-p.x,q.y-p.y)/f.w;
      f.scatter(q,busy?1:3,s*.78,at+108+260*t,[gold,cream,rose],300);
    }
    return at+482;
  }
  if(type==='plane'){
    const q=targets.at(-1)||p,carrier=e.combo==='airmail'||e.combo==='airburst';
    const duration=carrier?435:busy?460:520;
    const dx=q.x-p.x,dy=q.y-p.y;
    const bend=(k%2?-1:1)*s;
    const airplane=f.sticker(p,s*1.54,f.gem(e.c,'plane'));
    flight(f,airplane,p,q,{at,duration,dx:Math.abs(dx)<Math.abs(dy)?bend:0,dy:Math.min(-s*.75,-Math.abs(dx)*.42),plane:true,color:mint});
    f.ring(q,s*.54,at+duration-100,mint,235);
    f.scatter(q,n,s*1.26,at+duration-45,[mint,cream,gold],345);
    return at+duration+45;
  }
  if(type==='bomb'||type==='prism'){
    const prism=type==='prism',big=e.combo==='big-pop',storm=e.combo==='confetti-storm';
    const el=f.sticker(p,s*(big?1.8:1.42),f.gem(e.c,type));
    const blast=at+(prism?180:240);
    f.tween(el,prism?[
      {transform:'rotate(-35deg) scale(.5)',opacity:0},
      {offset:.34,transform:'rotate(15deg) scale(1.33)',opacity:1},
      {offset:.6,transform:'rotate(120deg) scale(.97)',opacity:1},
      {transform:'rotate(300deg) scale(1.7)',opacity:0}
    ]:[
      {transform:'rotate(-8deg) scale(.72)',opacity:0},
      {offset:.32,transform:'rotate(5deg) scale(.89,1.24)',opacity:1},
      {offset:.66,transform:'rotate(-3deg) scale(1.28,.4)',opacity:1},
      {offset:.85,transform:'rotate(4deg) scale(1.03,1.55)',opacity:.95},
      {transform:'scale(1.76,1.34)',opacity:0}
    ],prism?310:349,at);
    if(prism)confettiLinks(f,p,targets,at,storm);
    const radius=storm?f.w*.64:big?s*3.55:prism?s*2:s*1.59;
    creasedBlast(f,p,radius,blast,prism?'#fd87bd':gold);
    f.ring(p,radius,blast+30,prism?mint:cream);
    f.scatter(p,busy&&!prism?10:storm?56:38,radius*1.18,blast,paper,530);
    return blast+330;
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
  f.scatter(p,8,s*.79,160,[cream,gold],310);return at+300;
}
export async function playPowers(events,board,shell,gem,enabled=true){
  if(!events?.length||!allowed(board,shell,enabled))return;
  const f=stage(board,shell,gem);
  let hold=0;
  const hits=new Map(),combo=events.find(e=>e.combined)?.combo;
  if(combo){
    const p=f.point(events[0].i)||f.center;
    f.ring(p,f.size*1.22,0,gold,280);
    if(combo==='barrage'||combo==='crossfire')creasedBlast(f,p,f.size*1.26,5,rose);
    if(combo==='confetti-storm'){
      for(let i=0;i<4;i++){
        const corner={x:i%2?f.w:0,y:i<2?f.h-f.w:f.h};
        f.scatter(corner,16,f.w*.42,285+i*38,paper,530);
      }
    }
  }
  // Show every impacted cell, sampling only the large duplicate launch animations.
  const launches=events.length>8?[events[0],...sample(events.slice(1),7)]:events;
  launches.forEach((e,k)=>{hold=Math.max(hold,launch(f,e,k,events.length>3))});
  for(const e of events){
    const at=(e.delay||0)+(e.type==='plane'?400:e.type==='cut'?100:200);
    for(const i of e.targets||[])hits.set(i,Math.min(hits.get(i)??Infinity,at));
  }
  for(const [i,at] of hits){
    const p=f.point(i);if(!p)continue;
    const delay=at+Math.min(125,Math.hypot(p.x-f.center.x,p.y-f.center.y)*.36);
    f.draw(delay,190,(c,t)=>{
      const r=f.size*(.23+.26*t);
      c.globalAlpha=.72*Math.sin(t*Math.PI);c.translate(p.x,p.y);
      c.strokeStyle=cream;c.lineWidth=2;c.strokeRect(-r,-r,2*r,2*r);
    });
  }
  f.run();
  if(hold)await new Promise(resolve=>setTimeout(resolve,Math.min(1040,hold)));
}

const materials={
  slime:['#c6fb7b','#78b951'],frost:['#d9faff','#88defb'],ink:['#aca4e7','#563f88'],
  foil:['#e3ebff','#95afd2'],scorch:['#f68548','#ec5039'],wax:['#ea6046','#a42d2e'],
  press:['#9d879e','#655575'],ribbon:['#f8717d','#eea8c3'],glue:['#b7dd77','#fae792']
};
const kraft=['#d59452','#f2c486','#fff1d6'];
function hitObstacle(f,p,o,broken){
  if(!p||!o)return;
  const el=p.el.querySelector('.obstacle'),palette=materials[o.type]||kraft;
  if(!broken){
    f.tween(el,[{transform:'translateX(0)'},{transform:'translateX(7%) rotate(4deg)'},{transform:'translateX(-7%) rotate(-5deg)'},{transform:'translateX(0)'}],175);
    f.scatter(p,4,f.size*.5,40,palette,255);
    return;
  }
  f.tween(el,[{opacity:1},{opacity:0}],72);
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
function collect(f,frame,before){
  const s=frame.state,cleared=frame.indices||[],events=frame.events||[];
  const cellsFor=type=>events.filter(e=>e.type===type).flatMap(e=>e.indices);
  function send(indices,goal,markup,color=gold,isBoss=false){
    const targets=sample(indices.map(f.point).filter(Boolean),isBoss?3:4);
    if(!targets.length||!goal)return;
    targets.forEach((p,j)=>{
      const tile=before?.tiles?.[+p.el.dataset.i];
      const item=(typeof markup==='function'?markup(p):markup)||p.el.querySelector('.piece>.gem')||(tile?f.gem(tile.c):null);
      const el=f.sticker(p,f.size*(isBoss ? .54 : .71),item);
      flight(f,el,p,goal,{at:26+j*29,duration:300,dx:(p.x>f.w*.5?-1:1)*f.size*(.37+j*.22),dy:-f.size*.5,tilt:j%2?38:-38,color});
    });
    f.ring(goal,goal.size*.69,276,color,217);
    f.scatter(goal,8,goal.size*.78,280,[color,cream],215);
  }
  if(s.boss!=null&&frame.kind==='clear'&&f.boss){
    const damage=(before?.bossHP??s.bossHP)-s.bossHP;
    if(damage>0){
      send(cleared,f.boss,null,rose,true);
      const p={x:f.boss.x+f.boss.size*.48,y:f.boss.y+f.boss.size*.11};
      const el=f.sticker(p,f.boss.size,'','pf-score');
      if(el)el.textContent='−'+damage;
      f.tween(el,[{transform:'scale(.6)',opacity:0},{offset:.33,transform:'translateY(-20%) scale(1.14)',opacity:1},{transform:'translateY(-65%) scale(.9)',opacity:0}],405,224);
    }
    return;
  }
  for(const [index,g] of (s.goals||[]).entries()){
    const old=before?.goals?.[index];
    const delta=old?g.done-old.done:Infinity;
    if(delta<=0)continue;
    const goal=f.goals.find(q=>q.kind===g.kind)||f.goals[index];
    if(!goal?.el)continue;
    let indices=[],art=goal.el.firstElementChild,color=gold;
    switch(g.kind){
      case 'color':indices=cleared.filter(i=>before?.tiles?.[i]?.c===g.c||f.point(i)?.el.querySelector('.piece>.c'+g.c));color=paper[g.c];art=f.gem(g.c);break;
      case 'obstacles':
        indices=(frame.removedObstacles||[]).filter(i=>before?.obstacles?.[i]?.goal!==false);
        art=p=>p.el.querySelector('.obstacle .tile-art')||p.el.querySelector('.obstacle .ob-icon')||goal.el.firstElementChild;
        break;
      case 'cargo':indices=cellsFor('delivery');break;
      case 'seams':indices=cellsFor('seam').filter((_,k)=>k%2===0);break;
      case 'unfold':indices=s.fold?[s.fold.gate]:[];break;
      case 'restore':indices=cellsFor('restore');color=mint;break;
    }
    send(indices.slice(0,delta),goal,art,color);
  }
}

function matchBurst(f,frame,before){
  const s=frame.state,removed=new Set(frame.removedObstacles||[]);
  const powers=(frame.created||[]).filter(i=>s.tiles[i]?.p);
  const chain=Math.min(frame.chain||1,5);
  for(const i of frame.indices||[]){
    const p=f.point(i);if(!p)continue;
    const tile=before?.tiles?.[i],color=paper[tile?.c]||cream;
    const piece=p.el.querySelector('.piece');
    const join=powers.find(k=>s.tiles[k].c===tile?.c&&Math.abs(k%s.n-i%s.n)+Math.abs(Math.floor(k/s.n)-Math.floor(i/s.n))<5);
    const q=f.point(join);
    f.tween(piece,[
      {transform:'scale(1) rotate(0deg)',opacity:1},
      {offset:.3,transform:'scale(1.12,.94) rotate(-5deg)',opacity:1},
      {transform:q?transform(q.x-p.x,q.y-p.y,52,.17):'perspective(100px) rotateY(78deg) rotate(-20deg) scale(.45)',opacity:0}
    ],182,0,'ease-in');
    if(!q)f.scatter(p,(frame.indices.length>15?2:5)+Math.min(chain-1,2),f.size*(.48+.055*chain),54,[color,color,cream],305);
  }
  const old=before?.obstacles||[];
  for(let i=0;i<old.length;i++){
    const o=old[i];
    if(o&&(removed.has(i)||s.obstacles[i]?.hp<o.hp))hitObstacle(f,f.point(i),o,removed.has(i));
  }
  for(const i of powers){
    const p=f.point(i);if(!p)continue;
    f.ring(p,f.size*.94,146,gold,360);
    f.scatter(p,12,f.size*1.18,156,[cream,gold,rose],385);
    const folded=f.sticker(p,f.size*1.21,f.gem(s.tiles[i].c,s.tiles[i].p));
    f.tween(folded,[
      {transform:'perspective(140px) rotateY(83deg) rotate(-22deg) scale(.6)',opacity:0},
      {offset:.43,transform:'perspective(140px) rotateY(-12deg) rotate(7deg) scale(1.12)',opacity:1},
      {transform:'perspective(140px) rotateY(0) scale(.86)',opacity:0}
    ],252,98);
  }
}
function attack(f,frame){
  const s=frame.state,from=f.boss||{x:f.center.x,y:f.h-f.w};
  const color=bossPalette[s.boss]||rose;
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
      const color=type==='phase'?(bossPalette[s.boss]||rose):cream;
      if(type==='phase')f.ring(f.boss||f.center,f.size*1.47,0,color,410);
      const a={up:-Math.PI/2,down:Math.PI/2,left:Math.PI,right:0}[s.gravity?.dir]||0;
      f.draw(0,410,(c,t)=>{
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
export function playFrame(frame,board,shell,gem,enabled=true,before=null){
  if(!allowed(board,shell,enabled)||!frame?.state)return;
  if(!frame.events?.length&&!['clear','attack','shuffle'].includes(frame.kind))return;
  const f=stage(board,shell,gem);
  if(frame.kind==='clear'||frame.kind==='fall')collect(f,frame,before);
  if(frame.kind==='clear')matchBurst(f,frame,before);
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
