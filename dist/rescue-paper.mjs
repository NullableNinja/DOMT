// The loose paper of a Rescue: a few dozen balls, letters and parcels on one canvas. Only a drawing. What counts
// is counted in rescue.mjs, and this keeps as many of them in the room as the count says.
// Lengths are in spaces of the board: x from 0 to 9, y from -4 (the ceiling, -4.8 in a taller room) over 0 (the top row) to 7.
import {INK} from './outline.mjs';
export const WIDE=9,HIGH=7,ROOM=4,FULL=50;
const SMALL=.84,SHADE='#2a2230a8';
const GRAVITY=30,ROUNDS=4,CHUTE=1.15;
// Radius, and how it is drawn. Flat things are as round as the rest to each other.
const MAIL=[
 {r:.36,ball:['#fff3d6','#e6cfa0','#fffaf0']},{r:.42,parcel:['#c98d4f','#a66d35','#e9b879','#d8323a']},
 {r:.38,letter:['#fff8e8','#e3cfa6','#d8323a']},{r:.3,ball:['#9fdcc0','#66b292','#c9f2de']},
 {r:.36,ball:['#ffd06a','#dca032','#ffe6a6']},{r:.42,parcel:['#5aa6c9','#3a7f9f','#8fcbe4','#fff3d6']},
 {r:.38,letter:['#ffd9dc','#e9a4ab','#7d1a24']},{r:.32,ball:['#fff3d6','#e6cfa0','#fffaf0']}
];
// Foam and what was in the wash. The same sizes in the same order, so both rooms pour alike.
const WASH=[{r:.36,foam:'#f7fdff'},{r:.42,foam:'#e6f6fb'},{r:.38,sock:['#f36f8f','#ffe1e6']},{r:.3,foam:'#ffffff'},{r:.36,foam:'#e0f3fa'},{r:.42,foam:'#f7fdff'},{r:.38,sock:['#ffc531','#fff3d6']},{r:.32,sock:['#9a6fd6','#f0e4ff']}];
const SETS={mail:MAIL,wash:WASH};
function sprite(k,px){
 const c=document.createElement('canvas'),size=Math.ceil(px*k.r*2.5),g=c.getContext('2d');c.width=c.height=size;
 g.translate(size/2,size/2);g.scale(px*k.r,px*k.r);g.lineJoin='round';const line=.095/k.r*.4;
 const shape=(pts,fill,ink)=>{g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();if(ink){g.strokeStyle=INK;g.lineWidth=line*2;g.stroke()}g.fillStyle=fill;g.fill()};
 if(k.foam){
  g.beginPath();g.arc(0,0,1,0,7);g.strokeStyle=INK;g.lineWidth=line*2;g.stroke();g.fillStyle=k.foam;g.fill();
  g.save();g.clip();g.fillStyle='#a9d9e8';g.beginPath();g.arc(0,0,1.1,0,7);g.arc(-.16,-.2,.98,0,7,true);g.fill();g.restore();
  g.fillStyle='#fff';g.beginPath();g.arc(-.4,-.42,.2,0,7);g.fill();g.strokeStyle='#c3e6f0';g.lineWidth=.09;g.beginPath();g.arc(.2,.16,.34,0,7);g.stroke();
 }else if(k.sock){
  const leg=[[-.62,-1],[.08,-1],[.08,.1],[.86,.42],[.98,.78],[.7,1],[-.3,1],[-.62,.66]];shape(leg,k.sock[0],true);
  shape([[-.62,-1],[.08,-1],[.08,-.68],[-.62,-.68]],k.sock[1]);shape([[-.62,-.4],[.08,-.4],[.08,-.14],[-.62,-.14]],k.sock[1]);shape([[.62,.32],[.86,.42],[.98,.78],[.7,1],[.5,1]],k.sock[1]);
 }else if(k.ball){
  const n=9,ring=Array.from({length:n},(_,i)=>{const a=i/n*Math.PI*2,r=i%2?.9:1.03;return [Math.cos(a)*r,Math.sin(a)*r]}),mid=[-.12,-.18];
  shape(ring,k.ball[0],true);
  for(let i=0;i<n;i++)shape([ring[i],ring[(i+1)%n],mid],i>=0&&i<4?k.ball[1]:i%3===1?k.ball[2]:k.ball[0]);
  g.strokeStyle=k.ball[1];g.lineWidth=.06;g.beginPath();g.moveTo(-.5,-.1);g.lineTo(-.05,.12);g.lineTo(.3,-.35);g.stroke();
 }else if(k.parcel){
  const s=.8;shape([[-s,-s],[s,-s],[s,s],[-s,s]],k.parcel[0],true);shape([[-s,s*.55],[s,s*.55],[s,s],[-s,s]],k.parcel[1]);shape([[-s,-s],[s,-s],[s,-s*.72],[-s,-s*.72]],k.parcel[2]);
  shape([[-.13,-s],[.13,-s],[.13,s],[-.13,s]],k.parcel[3]);shape([[-s,-.13],[s,-.13],[s,.13],[-s,.13]],k.parcel[3]);
 }else{
  const w=1,h=.68;shape([[-w,-h],[w,-h],[w,h],[-w,h]],k.letter[0],true);g.strokeStyle=k.letter[1];g.lineWidth=.1;
  g.beginPath();g.moveTo(-w*.94,h*.92);g.lineTo(-.15,.02);g.moveTo(w*.94,h*.92);g.lineTo(.15,.02);g.moveTo(-w*.94,-h*.92);g.lineTo(0,.22);g.lineTo(w*.94,-h*.92);g.stroke();
  g.fillStyle=k.letter[2];g.beginPath();g.arc(0,.16,.2,0,7);g.fill();
 }
 return c;
}
// Turned once and kept. Turning every picture in every frame is what a slow phone could not keep up with.
const TURNS=32;
function turned(s,k){
 const c=document.createElement('canvas'),g=c.getContext('2d'),size=Math.ceil(s.width*1.16);c.width=c.height=size;
 g.translate(size/2,size/2);g.rotate(k/TURNS*2*Math.PI);g.drawImage(s,-s.width/2,-s.height/2);return c;
}
export function createPaper(canvas,{calm=false,room=ROOM,set='mail'}={}){
 const KINDS=SETS[set];
 const g=canvas.getContext('2d'),top=new Array(WIDE).fill(0);
 let all=[],px=0,sprites=[],frame=0,last=0,quiet=0,want=FULL,owed=0,free=false,turn=0,wait=0,dead=false,stepped=0;
 const add=(x,y,vx=0,vy=0)=>{const k=turn++*5%KINDS.length;all.push({x,y,px:x-vx,py:y-vy,r:KINDS[k].r,k,a:(turn*2.4)%6.28,out:0})};
 const inRoom=()=>all.reduce((n,b)=>n+(b.y<0&&!b.out),0);
 // One sixtieth of a second.
 function step(){
  const fast=calm?.07:.3;
  for(const b of all){
   let vx=(b.x-b.px)*.985,vy=(b.y-b.py)*.985;
   if(Math.abs(vx)+Math.abs(vy)<.0022&&!free)vx=vy=0;
   vx=Math.max(-fast,Math.min(fast,vx));vy=Math.max(-.5,Math.min(fast,vy));
   b.px=b.x;b.py=b.y;b.x+=vx;b.y+=vy+GRAVITY/3600;
  }
  for(let round=0;round<ROUNDS;round++){
   for(let i=0;i<all.length;i++){
    const a=all[i];if(a.out)continue;
    for(let j=i+1;j<all.length;j++){
     const b=all[j],dx=b.x-a.x,far=a.r+b.r;if(dx>far||dx<-far||b.out)continue;
     const dy=b.y-a.y;if(dy>far||dy<-far)continue;
     const d2=dx*dx+dy*dy;if(d2>=far*far)continue;
     const d=Math.sqrt(d2)||.001,k=(far-d)/d*.46,mx=(d2?dx:.001)*k,my=dy*k;a.x-=mx;a.y-=my;b.x+=mx;b.y+=my;
    }
   }
   for(const b of all)if(!b.out)hold(b);
  }
  let most=0;
  for(const b of all){const m=Math.abs(b.x-b.px)+Math.abs(b.y-b.py);b.a+=(b.x-b.px)/b.r*.7;if(m>most)most=m}
  all=all.filter(b=>{
   if(b.y>HIGH+.6){if(!free&&!b.out)owed=Math.max(0,owed-1);return false}
   return !(b.out&&(b.y>1||b.x<-1||b.x>WIDE+1));
  });
  return most;
 }
 // Walls, the stack, and the trap door under an empty column.
 function hold(b){
  if(b.x<b.r)b.x=b.r;else if(b.x>WIDE-b.r)b.x=WIDE-b.r;
  if(free)return;
  const from=Math.max(0,Math.floor(b.x-b.r)),to=Math.min(WIDE-1,Math.floor(b.x+b.r)),own=Math.min(WIDE-1,Math.max(0,Math.floor(b.x)));
  if(b.y>top[own]){ // Its middle is in the stack: up, or back to where it came from.
   const was=Math.min(WIDE-1,Math.max(0,Math.floor(b.px)));
   if(was!==own&&top[was]>=b.y-.2)b.x=was<own?own-.001:own+1.001;else if(top[own]<HIGH)b.y=top[own]-b.r;
  }
  for(let c=from;c<=to;c++){
   const t=top[c];if(t>=HIGH||b.y+b.r<t)continue;
   const nx=Math.max(c,Math.min(c+1,b.x)),ny=Math.max(t,b.y),dx=b.x-nx,dy=b.y-ny,d=Math.hypot(dx,dy);
   if(d>=b.r)continue;
   if(d<.0001){b.y=t-b.r;continue}
   b.x+=dx/d*(b.r-d);b.y+=dy/d*(b.r-d);
  }
  if(top[own]>=HIGH&&b.y>HIGH-b.r&&owed<=0)b.y=HIGH-b.r;
  if(b.x<b.r)b.x=b.r;else if(b.x>WIDE-b.r)b.x=WIDE-b.r;
 }
 // The chute in the ceiling makes up for what the gaps have swallowed. Too much of it flies out of the door.
 function keepCount(){
  if(free)return;
  if(wait>0){wait--;return}
  const n=inRoom();
  if(n<want&&all.length<110){add(CHUTE+(turn%3-1)*.12,-room-.4,(turn%5-1.5)*.02,.1);wait=3}
  else if(n>want+3){let b=null;for(const x of all)if(!x.out&&x.y<0&&(!b||x.y<b.y))b=x;if(b){b.out=1;b.px=b.x-(b.x<4.5?-.05:.05);b.py=b.y+.42;wait=5}}
 }
 const busyCount=()=>{const n=inRoom();return !free&&(n<want||n>want+3)||owed>0&&all.some(b=>b.y>HIGH-1)};
 function draw(){
  g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,canvas.width,canvas.height);
   for(const b of all){
   if(b.y<-room-1)continue;
   const k=((Math.round(b.a/6.28319*TURNS)%TURNS)+TURNS)%TURNS,s=sprites[b.k],p=b.y>.25?s.less[k]??=turned(s.small,k):s.turns[k]??=turned(s.art,k);
   g.drawImage(p,Math.round(b.x*px-p.width/2),Math.round((b.y+room)*px-p.height/2));
  }
  // Down in the board it lies in the shade of the pieces, so they are what one sees first.
  g.globalCompositeOperation='source-atop';g.fillStyle=SHADE;g.fillRect(0,Math.round((room+.05)*px),canvas.width,canvas.height);g.globalCompositeOperation='source-over';
 }
 function tick(now){
  frame=0;if(dead||!canvas.isConnected)return;
  // A slow phone gets fewer pictures and the same speed, up to three steps for one picture.
  const due=Math.min(3,Math.max(1,Math.round((now-last)*60/1000)));last=now;let most=0;
  for(let k=0;k<due;k++){keepCount();most=step();stepped++}
  draw();
  quiet=most<.012&&!busyCount()?quiet+due:0;
  if(quiet<14&&stepped<900)frame=requestAnimationFrame(tick);else for(const b of all){b.px=b.x;b.py=b.y}
 }
 const wake=()=>{quiet=0;stepped=0;if(!frame&&!dead){last=performance.now()-16;frame=requestAnimationFrame(tick)}};
 const api={
  // The stack as it lies now, and how many things belong in the room.
  set(mask,room,drained=0){
   let changed=drained>0;owed+=drained;
   for(let c=0;c<WIDE;c++){let r=0;while(r<HIGH&&!mask[(r+2)*WIDE+c])r++;if(top[c]!==r){top[c]=r;changed=true}}
   if(want!==room){want=room;changed=true}
   if(changed&&px)wake();
  },
  // Everything in its place at once, for a board that is opened again.
  settle(){
   all=[];turn=0;let n=0;
   for(let c=0;c<WIDE;c++)for(let y=top[c]-.5;y>0;y-=.8)add(c+.5,y);
   while(n<want){add(.5+(n%11)*.8+(n/11&1)*.2,-.5-Math.floor(n/11)*.72);n++}
   for(let k=0;k<150;k++)step();for(let k=0;k<40&&busyCount();k++){wait=0;keepCount();step()}
   for(const b of all){b.px=b.x;b.py=b.y}
   if(px)draw();
  },
  size(space,ratio){
   const now=space*ratio;if(!now||Math.abs(now-px)<.01)return;px=now;
   canvas.width=Math.round(WIDE*px);canvas.height=Math.round((HIGH+room)*px);sprites=KINDS.map(k=>({art:sprite(k,px),turns:[],small:sprite({...k,r:k.r*SMALL},px),less:[]}));draw();
  },
  // Somebody pushes, sneezes or bumps into it. x is where, and how hard.
  stir(x,power=1,reach=2){if(calm)return;for(const b of all){const d=Math.abs(b.x-x);if(d<reach&&b.y<.5&&!b.out){const k=(1-d/reach)*power;b.py+=.16*k;b.px-=(b.x<x?-1:1)*.07*k}}wake()},
  // The plug is out: everything runs off at once.
  release(){free=true;wake()},
  count:()=>all.length,inRoom,resting:()=>!frame,things:()=>all,stop(){dead=true;cancelAnimationFrame(frame);frame=0}
 };
 return api;
}
