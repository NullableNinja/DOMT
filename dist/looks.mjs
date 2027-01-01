// Match effects and win parties, drawn on a canvas. Decoration only: nothing here reads or
// changes a board, and motion settings are checked by whoever calls it.
const TAU=Math.PI*2,cream='#fff2d4',gold='#ffc531';
// The six piece colors, each with a lit and a shaded side.
const TONE={'#ff6858':['#ff9d8a','#c3352f'],'#4bc2fe':['#a5e3ff','#1f7fc0'],'#ffcc4b':['#ffe79a','#d0891a'],'#a3df50':['#d2f59a','#5d9a24'],'#cf96ff':['#ead0ff','#8b4bcb'],'#fff0ce':['#ffffff','#cdb787']};
const tone=c=>TONE[c]||['#fff8ea','#cdb787'];
const out=t=>1-(1-t)**3,clamp=t=>Math.max(0,Math.min(1,t));
// The same seed always gives the same scatter, so a preview and the board agree.
const noise=(seed,k)=>{const n=Math.sin(seed*12.9898+k*78.233)*43758.5453;return n-Math.floor(n)};
const shape=(c,fill,...pts)=>{c.fillStyle=fill;c.beginPath();c.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);c.closePath();c.fill()};
const disc=(c,fill,x,y,r)=>{c.fillStyle=fill;c.beginPath();c.arc(x,y,Math.max(0,r),0,TAU);c.fill()};
function starPath(c,r,inner=.48,n=5){c.beginPath();for(let k=0;k<n*2;k++){const a=k*Math.PI/n-Math.PI/2,d=k%2?r*inner:r;c[k?'lineTo':'moveTo'](Math.cos(a)*d,Math.sin(a)*d)}c.closePath()}
function foldedStar(c,r,a,b){for(let k=0;k<5;k++){const u=k*TAU/5-Math.PI/2,p=d=>[Math.cos(u+d)*r*.48,Math.sin(u+d)*r*.48];shape(c,a,0,0,...p(-TAU/10),Math.cos(u)*r,Math.sin(u)*r);shape(c,b,0,0,Math.cos(u)*r,Math.sin(u)*r,...p(TAU/10))}}

/* ---- Match effects ---- */
// Each paints one cleared piece at 0,0. t runs from 0 to 1 and s is the width of a tile.
const BURSTS={
 petals(c,t,s,color,seed){
  const [lit]=tone(color),hues=['#ffb3cc','#ff8fb3','#fff0f4',lit];
  c.globalAlpha=clamp((1-t)*2.6);
  for(let k=0;k<7;k++){
   const a=TAU*(k+noise(seed,k)*.7)/7,d=s*(.35+.62*noise(seed,k+9))*out(t),r=s*(.15+.07*noise(seed,k+20));
   c.save();c.translate(Math.cos(a)*d+Math.sin(t*7+k)*s*.08,Math.sin(a)*d+s*.6*t*t);c.rotate(a+t*4*(k%2?1:-1));c.scale(1,.45+.55*Math.abs(Math.cos(t*6+k)));
   c.fillStyle=hues[k%4];c.beginPath();c.moveTo(-r,0);c.quadraticCurveTo(0,-r*1.1,r*1.15,-r*.2);c.lineTo(r*.9,0);c.lineTo(r*1.15,r*.2);c.quadraticCurveTo(0,r*1.1,-r,0);c.fill();
   c.strokeStyle='#c94f7a66';c.lineWidth=s*.02;c.beginPath();c.moveTo(-r,0);c.lineTo(r*.6,0);c.stroke();c.restore();
  }
 },
 ink(c,t,s,color,seed){
  const [lit,dark]=tone(color),grow=out(clamp(t*3.2));
  c.globalAlpha=clamp((1-t)*2.2);
  const blob=(fill,k,r)=>{c.fillStyle=fill;c.beginPath();for(let j=0;j<=18;j++){const a=TAU*j/18,d=r*(j%2?1:.66+.5*noise(seed+k,j%18));c[j?'lineTo':'moveTo'](Math.cos(a)*d,Math.sin(a)*d)}c.fill();c.lineJoin='round';c.strokeStyle=fill;c.lineWidth=r*.3;c.stroke()};
  blob(dark,0,s*.43*grow);blob(color,3,s*.31*grow);disc(c,lit,-s*.1*grow,-s*.13*grow,s*.06*grow);
  for(let k=0;k<7;k++){const a=TAU*(k+noise(seed,k))/7,d=s*(.5+.45*noise(seed,k+5))*grow,r=s*(.05+.06*noise(seed,k+11));c.save();c.rotate(a);shape(c,dark,d*.55,-r*.3,d,-r*.8,d,r*.8,d*.55,r*.3);disc(c,k%2?color:dark,d,0,r);c.restore()}
  // A drip that keeps sliding.
  c.fillStyle=dark;c.fillRect(-s*.07,0,s*.1,s*(.3+.42*t));disc(c,dark,-s*.02,s*(.3+.42*t),s*.07);
 },
 stamps(c,t,s,color,seed){
  const [lit,dark]=tone(color),hit=clamp(t*5),z=1.9-.9*out(hit);
  c.globalAlpha=Math.min(hit*1.4,clamp((1-t)*2.4));c.rotate((noise(seed,1)-.5)*.7);c.scale(z,z);
  const r=s*.44;
  c.fillStyle=cream;c.beginPath();for(let side=0;side<4;side++)for(let k=0;k<6;k++){const u=-r+2*r*k/6,x=[u,r,-u,-r][side],y=[-r,u,r,-u][side];c[side||k?'lineTo':'moveTo'](x,y);const n=[[0,.09],[-.09,0],[0,-.09],[.09,0]][side];c.lineTo(x+[r/6,0,-r/6,0][side]+n[0]*r,y+[0,r/6,0,-r/6][side]+n[1]*r)}c.fill();
  c.fillStyle=dark;c.fillRect(-r*.78,-r*.78,r*1.56,r*1.56);c.fillStyle=color;c.fillRect(-r*.78,-r*.78,r*.78,r*1.56);
  starPath(c,r*.6);c.fillStyle=lit;c.fill();
  c.strokeStyle='#2e1d2fbb';c.lineWidth=s*.035;for(let k=0;k<3;k++){const y=r*(.35+k*.24);c.beginPath();c.moveTo(-r*.2,y);c.quadraticCurveTo(r*.25,y-r*.18,r*.55,y);c.quadraticCurveTo(r*.8,y+r*.14,r*1.1,y);c.stroke()}
 },
 stars(c,t,s,color,seed){
  const [lit,dark]=tone(color);
  c.globalAlpha=clamp((1-t)*2.6);
  for(let k=0;k<5;k++){
   const a=TAU*(k+noise(seed,k)*.6)/5-1.2,d=s*(.5+.5*noise(seed,k+7))*out(t),r=s*(.15+.1*noise(seed,k+3))*Math.min(1,t*6);
   c.save();c.translate(Math.cos(a)*d,Math.sin(a)*d+s*.3*t*t);c.rotate(a+t*5*(k%2?1:-1));foldedStar(c,r,k%3?lit:cream,k%3?dark:'#cdb787');c.restore();
  }
  c.globalAlpha*=clamp(1-t*2.2);c.rotate(t*2);foldedStar(c,s*.42*out(clamp(t*3)),gold,'#e59f1c');
 },
 leaf(c,t,s,color,seed){
  c.globalAlpha=clamp(1-t*3)*.8;disc(c,'#fff6c8',0,0,s*.46*out(clamp(t*4)));
  for(let k=0;k<11;k++){
   const a=TAU*(k+noise(seed,k)*.8)/11,d=s*(.3+.68*noise(seed,k+4))*out(t),r=s*(.08+.11*noise(seed,k+13)),turn=Math.cos(t*9+k*1.7);
   c.globalAlpha=clamp((1-t)*2.8);c.save();c.translate(Math.cos(a)*d+Math.sin(t*6+k)*s*.07,Math.sin(a)*d+s*.55*t*t);c.rotate(a*2+t*2);c.scale(1,turn);
   shape(c,turn>0?'#ffe79a':'#c98a1a',-r,-r*.5,r*.3,-r*.9,r,r*.1,r*.2,r*.8,-r*.8,r*.5);shape(c,turn>.55?'#fffbe6':gold,-r,-r*.5,r*.3,-r*.9,r*.1,r*.2);c.restore();
  }
 }
};
export const BURST_MS=430;
let effect='scraps';
export const setEffect=id=>{effect=id};
// What the board draws for one cleared piece, or null for the usual paper scraps.
export function pieceBurst(color,seed){
 const draw=Object.hasOwn(BURSTS,effect)?BURSTS[effect]:null;
 return draw&&((c,t,s)=>draw(c,t,s,color,seed));
}
// Plain torn scraps, so the starting effect has a preview as well.
function torn(c,t,s,color,seed){
 c.globalAlpha=clamp((1-t)*3);
 for(let k=0;k<7;k++){const a=TAU*(k+noise(seed,k))/7,d=s*(.3+.4*noise(seed,k+4))*out(t),r=s*(.07+.07*noise(seed,k+8));c.save();c.translate(Math.cos(a)*d,Math.sin(a)*d+s*.3*t*t);c.rotate(a+t*5);shape(c,k%3?color:cream,-r,-r*.5,r*.8,-r*.5,r*.6,r*.5,-r,r*.6);c.restore()}
}

/* ---- Win parties ---- */
const PAPER=['#ff5a52','#ffc531','#25c2b0','#f76fa0','#9a6bea','#4fb0f5'];
// Each paints the whole screen at `ms` after the win. The size of things follows the screen.
const PARTIES={
 planes(c,ms,w,h){
  const u=Math.min(w,h)*.085;
  for(let k=0;k<11;k++){
   const t=(ms-k*130)/1500;if(t<0||t>1)continue;
   const left=k%2===0,lane=h*(.1+.72*noise(4,k));
   const at=v=>[(left?v:1-v)*(w+u*6)-u*3,lane-Math.sin(v*Math.PI)*h*.14+Math.sin(v*Math.PI*2+k)*h*.05];
   const [x,y]=at(t),[x2,y2]=at(t+.01);
   c.save();c.setLineDash([u*.28,u*.24]);c.strokeStyle='#fff2d4aa';c.lineWidth=u*.07;c.beginPath();for(let j=0;j<=10;j++){const [a,b]=at(Math.max(0,t-.2+.02*j));c[j?'lineTo':'moveTo'](a,b)}c.stroke();c.restore();
   c.save();c.translate(x,y);c.rotate(Math.atan2(y2-y,x2-x));if(!left)c.scale(1,-1);const z=u*(.9+.5*noise(9,k)),col=PAPER[k%6];
   shape(c,'#cdb787',z,0,-z*.9,-z*.62,-z*.45,0);shape(c,cream,z,0,-z*.9,-z*.62,-z*.62,-z*.12);shape(c,col,z,0,-z*.45,0,-z*.75,z*.45);shape(c,'#2e1d2f33',z,0,-z*.45,0,-z*.5,z*.18);c.restore();
  }
 },
 tape(c,ms,w,h){
  const u=Math.min(w,h)*.03;
  for(let k=0;k<26;k++){
   const t=(ms-noise(2,k)*700)/1900;if(t<0||t>1)continue;
   const x=w*noise(5,k),y=-h*.3+t*h*1.5,len=h*(.13+.14*noise(7,k)),col=PAPER[k%6],wide=u*(.55+.4*noise(8,k));
   for(let j=0;j<16;j++){const a=j/16,px=v=>x+Math.sin(v*11+ms/170+k)*u*1.7,face=Math.cos(a*11+ms/170+k);c.fillStyle=face>0?col:cream;c.globalAlpha=face>0?1:.92;const y1=y+a*len,y2=y+(a+.072)*len;c.beginPath();c.moveTo(px(a)-wide/2,y1);c.lineTo(px(a)+wide/2,y1);c.lineTo(px(a+.0625)+wide/2,y2);c.lineTo(px(a+.0625)-wide/2,y2);c.fill()}
  }
  c.globalAlpha=1;
  for(let k=0;k<46;k++){const t=(ms-noise(3,k)*900)/1700;if(t<0||t>1)continue;const r=u*(.3+.35*noise(6,k));c.save();c.translate(w*noise(11,k)+Math.sin(t*9+k)*u*2,-h*.05+t*h*1.1);c.rotate(t*8+k);c.scale(1,Math.cos(t*10+k));c.fillStyle=PAPER[(k+2)%6];c.fillRect(-r,-r*.7,r*2,r*1.4);c.restore()}
 },
 lanterns(c,ms,w,h){
  const u=Math.min(w,h)*.078;
  for(let k=0;k<13;k++){
   const t=(ms-k*85)/2350;if(t<0||t>1)continue;
   const z=u*(.7+.65*noise(4,k)),x=w*(.06+.88*((k*.382+.1)%1))+Math.sin(t*5+k)*u*.7,y=h*1.12-t*h*(1.15+.35*noise(2,k)),[a,b,d]=[['#ffb13d','#ff7a2e','#c4501a'],['#ff8f8a','#d8343c','#9f1f2f'],['#ffe79a','#ffc531','#b8741a']][k%3];
   c.save();c.globalAlpha=Math.min(1,t*6,(1-t)*5);c.translate(x,y);c.rotate(Math.sin(t*6+k)*.1);
   const glow=c.createRadialGradient(0,z*.2,0,0,z*.2,z*2.3);glow.addColorStop(0,'#ffd26a88');glow.addColorStop(1,'#ffd26a00');c.fillStyle=glow;c.fillRect(-z*2.4,-z*2.4,z*4.8,z*4.8);
   shape(c,b,-z*.8,-z*.9,z*.8,-z*.9,z*1.02,z*.1,z*.62,z*1.05,-z*.62,z*1.05,-z*1.02,z*.1);shape(c,a,-z*.25,-z*.9,z*.3,-z*.9,z*.38,z*.1,z*.22,z*1.05,-z*.2,z*1.05,-z*.34,z*.1);shape(c,d,z*.55,-z*.9,z*.8,-z*.9,z*1.02,z*.1,z*.62,z*1.05,z*.42,z*1.05,z*.72,z*.1);
   c.fillStyle='#5b2b1f';c.fillRect(-z*.62,z*1.02,z*1.24,z*.17);c.fillRect(-z*.8,-z*1.02,z*1.6,z*.15);disc(c,'#fff6c8',0,z*.55,z*.2);c.restore();
  }
 },
 fireworks(c,ms,w,h){
  const u=Math.min(w,h);
  for(let k=0;k<8;k++){
   const start=k*230,rise=clamp((ms-start)/380),x=w*(.14+.72*((k*.618+.2)%1)),top=h*(.1+.34*noise(3,k)),y=h*.95-(h*.95-top)*out(rise),col=PAPER[k%6],col2=PAPER[(k+2)%6];
   if(ms<start)continue;
   if(rise<1){c.strokeStyle=gold;c.lineCap='round';c.lineWidth=u*.011;c.beginPath();c.moveTo(x,y);c.lineTo(x,y+u*.09*(1-rise)+u*.02);c.stroke();disc(c,cream,x,y,u*.011);continue}
   const t=(ms-start-380)/900;if(t>1)continue;
   const big=u*(.2+.1*noise(6,k));c.save();c.translate(x,top+t*t*h*.05);c.globalAlpha=clamp((1-t)*2);
   disc(c,'#fff6c8',0,0,big*.3*clamp(1-t*5));
   for(const [n,f,fill] of [[14,1,col],[10,.58,col2]])for(let j=0;j<n;j++){const a=TAU*j/n+k,d=big*f*out(t);c.save();c.rotate(a);c.translate(d,0);const l=u*.034*f*(1-t*.5);shape(c,fill,l,0,-l*.5,-l*.42,-l,0);shape(c,cream,l,0,-l*.5,l*.42,-l,0);c.restore()}
   c.restore();
  }
 },
 confetti(c,ms,w,h){
  const u=Math.min(w,h)*.03;
  for(let k=0;k<50;k++){const t=(ms-noise(3,k)*700)/1800;if(t<0||t>1)continue;const r=u*(.4+.5*noise(6,k));c.save();c.translate(w*noise(11,k)+Math.sin(t*8+k)*u*2,-h*.05+t*h*1.1);c.rotate(t*8+k);c.scale(1,Math.cos(t*10+k));c.fillStyle=PAPER[k%6];c.fillRect(-r,-r*.7,r*2,r*1.4);c.restore()}
 }
};
export const PARTY_MS=2700;
// Over the win sheet and out of the way of every tap. Ends early if the sheet is closed.
export function celebrate(id){
 document.querySelector('.win-party')?.remove();
 const draw=id!=='confetti'&&Object.hasOwn(PARTIES,id)?PARTIES[id]:null,root=document.getElementById('modal');
 if(!draw||document.hidden||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const canvas=document.createElement('canvas'),c=canvas.getContext('2d'),w=innerWidth,h=innerHeight,k=Math.min(devicePixelRatio||1,1.5);if(!c)return;
 canvas.className='win-party';canvas.setAttribute('aria-hidden','true');canvas.width=w*k;canvas.height=h*k;document.body.append(canvas);
 const start=performance.now();
 const step=now=>{
  const ms=now-start;
  if(ms>PARTY_MS||!canvas.isConnected||root.hidden&&ms>150||document.hidden){canvas.remove();return}
  c.setTransform(k,0,0,k,0,0);c.clearRect(0,0,w,h);c.globalAlpha=1;draw(c,ms,w,h);requestAnimationFrame(step);
 };
 requestAnimationFrame(step);
}

/* ---- Previews ---- */
const PIECES=['#ff6858','#4bc2fe','#a3df50'];
// Every canvas in the shop plays its own little loop. With motion off it holds one good moment.
export function playPreviews(root,motion){
 const still=!motion||matchMedia('(prefers-reduced-motion: reduce)').matches;
 const list=[...root.querySelectorAll('canvas[data-effect],canvas[data-show]')].map((el,i)=>{
  const k=Math.min(devicePixelRatio||1,2),w=el.clientWidth,h=el.clientHeight;el.width=w*k;el.height=h*k;
  return {el,c:el.getContext('2d'),w,h,k,i,pieces:[...el.parentElement.querySelectorAll('.piece')]};
 }).filter(x=>x.c&&x.w);
 if(!list.length)return;
 const paint=(x,ms)=>{
  const {c,w,h,k,el}=x;c.setTransform(k,0,0,k,0,0);c.clearRect(0,0,w,h);
  if(el.dataset.show){c.globalAlpha=1;PARTIES[el.dataset.show]?.(c,still?1050:ms%(PARTY_MS+300),w,h);return}
  // Three pieces clear, then three new ones drop in.
  const t=still?.42:(ms%1700-420)/760,draw=BURSTS[el.dataset.effect]||torn,box=el.getBoundingClientRect();
  x.pieces.forEach((p,j)=>{
   const gone=t>0&&t<1;p.style.opacity=gone?0:1;p.style.transform=t<0?'scale('+Math.min(1,.6+(ms%1700)/300)+')':'';
   if(!gone)return;
   const r=p.parentElement.getBoundingClientRect();c.save();c.globalAlpha=1;c.translate(r.left+r.width/2-box.left,r.top+r.height/2-box.top);draw(c,t,r.width,PIECES[j%3],j*7+3);c.restore();
  });
 };
 if(still){list.forEach(x=>paint(x,0));return}
 const start=performance.now();
 const step=now=>{
  const live=list.filter(x=>x.el.isConnected);if(!live.length)return;
  if(!document.hidden)for(const x of live){const r=x.el.getBoundingClientRect();if(r.bottom>0&&r.top<innerHeight)paint(x,now-start+x.i*230)}
  requestAnimationFrame(step);
 };
 requestAnimationFrame(step);
}
