// node tools/draw-pets.mjs   (needs Playwright and ImageMagick)
// Cuts the stand-in pets out of paper in code, on the same 3 x 2 sheet a finished drawing uses:
// art-source/pets/<key>-code.png, its exact colour parts in <key>-code-parts.png, and where hats,
// scarves and the pattern sit in <key>-code.json. A finished art-source/pets/<key>.png wins over
// these. Then run node tools/build-pet-art.mjs.
import {execFileSync,execSync} from 'node:child_process';
import {createRequire} from 'node:module';
import {writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
const need=createRequire(import.meta.url);let pw;
try{pw=need('playwright')}catch{pw=need(execSync('npm root -g').toString().trim()+'/playwright')}
const at=p=>fileURLToPath(new URL('../'+p,import.meta.url));

// Runs in the page. Units are the 512 px cell, feet on y = 0, up is negative.
function cutPets(kind,parts){
 const SCALE=2,W=512,canvas=document.createElement('canvas');canvas.width=W*3*SCALE;canvas.height=W*2*SCALE;
 const c=canvas.getContext('2d');let seed=1,pins={};
 const rnd=()=>{seed=Math.imul(seed^seed>>>15,0x2c1b3c6d)+0x9e3779b9|0;let t=seed^seed>>>13;t=Math.imul(t,0x297a2d39);return((t^t>>>16)>>>0)/4294967296};
 const INK={ink:'#2b2029',white:'#fffdf6',blush:'#f08f7f',tongue:'#d8566a',beak:'#f0812c',main:'#f8cf4e',second:'#3fa79b'};
 const MASK={main:'#ff0000',second:'#00ff00'};
 const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
 const tone=(k,b)=>{if(parts)return MASK[k]||'#000000';const [r,g,l]=hex(INK[k]),f=b<0?1+b:1,w=b>0?b:0;
  // Shadows lean plum and lights lean warm, like the painted staff.
  return 'rgb('+[r*f+(b<0?-b*26:0)+(255-r)*w,g*f+(b<0?-b*8:0)+(250-g)*w,l*f+(b<0?-b*34:0)+(228-l)*w].map(v=>Math.round(Math.max(0,Math.min(255,v)))).join()+')'};
 const LX=-.58,LY=-.81,lit=(x,y)=>{const n=Math.hypot(x,y)||1;return(x*LX+y*LY)/n};
 const trace=p=>{c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath()};
 const mid=p=>p.reduce((a,q)=>[a[0]+q[0]/p.length,a[1]+q[1]/p.length],[0,0]);
 function base(p,k,drop=1){
  c.save();if(!parts&&drop){c.shadowColor='rgba(40,18,44,'+.42*Math.min(1,drop)+')';c.shadowBlur=11*SCALE*drop;c.shadowOffsetX=3*SCALE*drop;c.shadowOffsetY=6*SCALE*drop}
  c.fillStyle=tone(k,-.05);trace(p);c.fill();c.restore();
 }
 const tri=(a,b,d,k,v)=>{const s=tone(k,v);c.fillStyle=c.strokeStyle=s;c.lineWidth=.9;c.lineJoin='round';trace([a,b,d]);c.fill();c.stroke()};
 // The pale edge of a cut sheet, only where the light catches it.
 function rim(p,o=.55){if(parts)return;const m=mid(p);c.lineCap='round';
  p.forEach((a,i)=>{const b=p[(i+1)%p.length],l=lit((a[0]+b[0])/2-m[0],(a[1]+b[1])/2-m[1]);if(Math.abs(l)<.15)return;
   c.strokeStyle=l>0?'rgba(255,252,238,'+o*l+')':'rgba(45,18,50,'+-.3*l+')';c.lineWidth=l>0?2.6:1.8;c.beginPath();c.moveTo(a[0]*.992+m[0]*.008,a[1]*.992+m[1]*.008);c.lineTo(b[0]*.992+m[0]*.008,b[1]*.992+m[1]*.008);c.stroke()})}
 // One folded piece: every triangle around the fold catches its own light.
 function fold(p,k,{apex=mid(p),depth=.2,rough=.05,lift=0,drop=1,edge=.55}={}){
  base(p,k,drop);p.forEach((a,i)=>{const b=p[(i+1)%p.length];tri(apex,a,b,k,lift+depth*lit((a[0]+b[0])/2-apex[0],(a[1]+b[1])/2-apex[1])+(rnd()-.5)*rough)});rim(p,edge)}
 const ring=(x,y,rx,ry,n,turn=0,wob=.03)=>Array.from({length:n},(_,i)=>{const t=turn+i*2*Math.PI/n,w=1+(rnd()-.5)*wob*2;return [x+Math.cos(t)*rx*w,y+Math.sin(t)*ry*w]});
 // A rounded form: an outer and an inner ring of folds.
 function round(x,y,rx,ry,k,{n=14,core=.56,depth=.24,rough=.06,lift=0,drop=1,edge=.55,wob=.022,turn=.2,plain=false,cx=-.1,cy=-.12}={}){
  const o=ring(x,y,rx,ry,n,turn,wob),q=ring(x+rx*cx,y+ry*cy,rx*core,ry*core,n,turn+Math.PI/n,wob*2),m=[x+rx*cx,y+ry*cy];
  base(o,k,drop);
  for(let i=0;i<n;i++){const j=(i+1)%n,v=(a,b,d,w)=>tri(a,b,d,k,lift+w*lit((a[0]+b[0]+d[0])/3-x,(a[1]+b[1]+d[1])/3-y)+(rnd()-.5)*rough);
   v(o[i],o[j],q[i],depth);v(q[i],q[j],o[j],depth*.72);
   tri(m,q[i],q[j],k,lift+.05+(plain?.02:depth*.3)*lit((q[i][0]+q[j][0])/2-m[0],(q[i][1]+q[j][1])/2-m[1])+(rnd()-.5)*rough*(plain?.3:.8))}
  rim(o,edge);return o}
 const line=(p,k,w,a=1)=>{if(parts&&MASK[k])return;c.save();c.globalAlpha=parts?(a>.7?1:0):a;c.strokeStyle=parts?'#000':tone(k,0);c.lineWidth=w;c.lineCap=c.lineJoin='round';c.beginPath();c.moveTo(...p[0]);if(p.length===3)c.quadraticCurveTo(...p[1],...p[2]);else if(p.length===4)c.bezierCurveTo(...p[1],...p[2],...p[3]);else for(const q of p.slice(1))c.lineTo(...q);c.stroke();c.restore()};
 const dot=(x,y,rx,ry,k,v=0,a=1,t=0)=>{c.save();c.globalAlpha=parts&&a<.9?0:a;c.fillStyle=tone(k,v);c.beginPath();c.ellipse(x,y,rx,ry,t,0,7);c.fill();c.restore()};
 const turned=(x,y,t,f,sx=1,sy=1)=>{c.save();c.translate(x,y);c.rotate(t);c.scale(sx,sy);f();c.restore()};
 const spot=(name,x,y,more={})=>{const m=c.getTransform(),t=new DOMPoint(x,y).matrixTransform(m);pins[name]={x:t.x,y:t.y,turn:Math.atan2(m.b,m.a)*180/Math.PI,...more}};

 function eye(x,y,r,mode,side){
  if(mode==='shut'){line([[x-r,y-2],[x,y+r*.72],[x+r,y-2]],'ink',6.5);return}
  if(mode==='glad'){line([[x-r,y+r*.35],[x,y-r*1.05],[x+r,y+r*.35]],'ink',8);return}
  const big=mode==='wide'?1.16:1;
  if(mode==='wide'){base(ring(x,y,r*1.34,r*1.44,18,0,0),'white',.35);dot(x,y,r*1.34,r*1.44,'white',0)}
  dot(x+1.5,y+4,r*.97*(big>1?.86:1),r*1.13*(big>1?.86:1),'ink',-.5,.35);
  dot(x,y,r*(big>1?.86:1),r*1.14*(big>1?.86:1),'ink');
  dot(x,y+r*.46,r*.62,r*.46,'ink',.2,.95);
  dot(x-r*.3,y-r*.42,r*.34,r*.38,'white');dot(x+r*.34,y+r*.34,r*.15,r*.16,'white');
 }
 const brow=(x,y,w,t,k='ink')=>turned(x,y,t,()=>line([[-w,2],[0,-5],[w,2]],k,6));
 function mouth(x,y,w,mode){
  if(mode==='smile')line([[x-w,y],[x,y+w*.85],[x+w,y]],'ink',5.5);
  else if(mode==='calm')line([[x-w*.6,y+2],[x,y+w*.5],[x+w*.6,y+2]],'ink',5);
  else{const h=mode==='oh'?w*.95:w*1.25,ww=mode==='oh'?w*.62:w*1.12;c.save();c.beginPath();if(mode==='oh')c.ellipse(x,y+h*.45,ww,h*.72,0,0,7);else{c.moveTo(x-ww,y);c.quadraticCurveTo(x,y-5,x+ww,y);c.quadraticCurveTo(x+ww*.86,y+h*1.35,x,y+h*1.35);c.quadraticCurveTo(x-ww*.86,y+h*1.35,x-ww,y)}c.fillStyle=tone('ink',0);c.fill();c.clip();dot(x,y+h*1.25,ww*.8,h*.62,'tongue');c.restore()}
 }

 /* ---- Snippet: a duckling made of offcuts ---- */
 function strip(p,w0,w1,k,v,drop=.5){ // A ribbon of cut paper along four points, folded twice.
  const P=[],N=6,B=u=>[0,1].map(i=>(1-u)**3*p[0][i]+3*(1-u)**2*u*p[1][i]+3*(1-u)*u*u*p[2][i]+u**3*p[3][i]);
  for(let i=0;i<=N;i++){const u=i/N,a=B(u),b=B(Math.min(1,u+.02)),z=B(Math.max(0,u-.02)),d=Math.hypot(b[0]-z[0],b[1]-z[1])||1,w=w0+(w1-w0)*u;P.push([a,[-(b[1]-z[1])/d*w,(b[0]-z[0])/d*w]])}
  const L=P.map(([a,n])=>[a[0]+n[0],a[1]+n[1]]),R=P.map(([a,n])=>[a[0]-n[0],a[1]-n[1]]),all=[...L,...R.slice().reverse()];
  base(all,k,drop);for(let i=0;i<N;i++){const f=v+(i%2?.07:-.06)+.1*lit(P[i+1][1][0],P[i+1][1][1]);tri(L[i],L[i+1],R[i],k,f+.03);tri(R[i],R[i+1],L[i+1],k,f-.05)}rim(all,.42)}
 function snippet(o){
  const lift=o.up||0,h=o.squash||1;
  for(const s of [-1,1]){const [fx,fy,ft]=o.feet?.[s]||[s*46,-13,0];turned(fx,fy,ft,()=>{if(lift)strip([[0,-34],[0,-24],[0,-14],[0,-4]],8,8,'beak',-.08,.4);fold([[-14,-12],[13,-12],[s*6+38,9],[s*6+16,5],[s*6+4,13],[s*6-10,5],[s*6-34,9]],'beak',{apex:[0,-8],depth:.2,drop:.7})})}
  turned(0,0,0,()=>{
   // Tail: a few scraps that did not fit anywhere else.
   for(const [dx,dy,t] of [[168,-176,.0],[176,-142,.1],[160,-112,.2]])strip([[70,-92],[112,-96],[140,-118+t*40],[dx,dy]],20,13,t===.1?'main':'second',.04-t*.5);
   round(0,-106,126,98,'main',{n:16,plain:true,depth:.24,rough:.045,cx:-.06,cy:-.04});
   // Ragged lower feathers.
   for(const [x,y,t,k] of [[-74,-42,.5,1],[74,-42,-.5,1],[-44,-27,.26,1],[44,-27,-.26,1],[0,-22,0,1]])turned(x,y,t,()=>fold([[-25,-16],[0,-22],[25,-16],[17,8],[5,3],[-3,13],[-10,4],[-19,9]],'main',{apex:[-3,-8],depth:.13,lift:-.03,drop:.3,edge:.3}));
   spot('patch',0,-112,{rx:66,ry:48});
   const wing=s=>{const t=o.wing?.[s]??.18;turned(s*104,-142,s*-t,()=>{for(let i=3;i>=0;i--){const a=.34+i*.27,l=116-i*8;strip([[0,0],[s*Math.cos(a)*l*.2+s*8,Math.sin(a)*l*.34],[s*Math.cos(a+.5)*l*.6,Math.sin(a+.34)*l*.72],[s*Math.cos(a+.62)*l*.94,Math.sin(a+.42)*l]],19,15,i===2?'main':'second',.1-i*.05,.55)}round(s*2,3,20,19,'second',{n:9,lift:.06,drop:0,edge:.12,depth:.12})})};
   for(const s of [-1,1])wing(s);
  });
  turned(0,-258*h,o.tilt||0,()=>{
   // The tuft: three springy offcuts.
   const k=o.tuft||0;
   strip([[6,-84],[10,-118],[40+k*-20,-128-k*26],[62-k*34,-112-k*46]],13,8,'second',-.06);strip([[-4,-86],[-16,-122],[-52+k*26,-130-k*24],[-64+k*40,-104-k*50]],13,8,'second',.06);strip([[0,-84],[-8,-120],[8,-142-k*14],[28-k*24,-152-k*20]],14,7,'main',.06);
   round(0,0,121,103,'main',{n:17,depth:.22,rough:.045,lift:.02,drop:1.1,cx:-.08,cy:-.1});
   for(const s of [-1,1]){dot(s*80,30,22,14,'blush',0,.4,s*-.15);dot(s*80,30,16,10,'blush',0,.9,s*-.15);eye(s*47,-10,24,o.eyes||'open',s);if(o.brow!=null)brow(s*48,-51,15,s*o.brow)}
   const open=o.beak||0;
   if(open){fold([[-36,25],[36,25],[22,40+open*26],[0,48+open*30],[-22,40+open*26]],'beak',{apex:[0,32],depth:.16,lift:-.2,drop:.6});dot(0,29+open*12,20,7+open*9,'ink');dot(0,36+open*18,13,5+open*5,'tongue')}
   else fold([[-26,30],[26,30],[14,44],[-14,44]],'beak',{apex:[0,33],depth:.14,lift:-.22,drop:.5});
   fold([[-43,24],[-27,10],[0,1],[27,10],[43,24],[24,36],[0,40],[-24,36]],'beak',{apex:[-4,14],depth:.24,lift:.06,drop:.6});for(const s of [-1,1])dot(s*9,13,2.6,3.6,'ink',0,.75,s*.3);
   spot('head',0,-102,{size:1});
  });
  spot('neck',0,-258*h+98,{size:1});
 }

 const POSES={
  snippet:[{wing:{'-1':.05,1:.05}},{eyes:'keen',beak:.5,brow:.1,wing:{'-1':.75,1:.75},tuft:.3,tilt:-.05},{eyes:'glad',beak:1,wing:{'-1':1.75,1:1.75},tuft:.5,up:1,hop:54,lean:.16,size:.88,feet:{'-1':[-52,2,.3],1:[44,6,-.2]}},{eyes:'wide',beak:.45,brow:.3,wing:{'-1':1.1,1:1.1},tuft:1,size:.97},{eyes:'glad',beak:.9,wing:{'-1':1.5,1:1.5},tuft:.35,hop:14,tilt:.07,up:1,size:.94,feet:{'-1':[-46,0,0],1:[46,0,0]}},{eyes:'shut',lie:1,tilt:.15,squash:.86,wing:{'-1':-.05,1:-.05},tuft:-.25}]
 }[kind];
 const out=[];
 POSES.forEach((o,i)=>{
  seed=41;pins={};const cx=(i%3+.5)*W,cy=Math.floor(i/3)*W+471,z=o.size||1,b=1.02;
  c.save();c.setTransform(SCALE,0,0,SCALE,0,0);c.beginPath();c.rect((i%3)*W,Math.floor(i/3)*W,W,W);c.clip();
  c.translate(cx,cy-(o.hop||0));if(o.lean){c.translate(0,-170*z);c.rotate(o.lean);c.translate(0,170*z)}
  c.scale(b*z*(o.lie?1.07:1),b*z*(o.lie?.84:1));
  ({snippet})[kind](o);
  c.restore();
  out.push(Object.fromEntries(Object.entries(pins).map(([k,v])=>[k,{x:+((v.x/SCALE-(i%3)*W)/W*100).toFixed(1),y:+((v.y/SCALE-Math.floor(i/3)*W)/W*100).toFixed(1),turn:Math.round(v.turn),...(v.rx?{rx:+(v.rx*b*z/W*100).toFixed(1),ry:+(v.ry*b*z*(o.lie?.84:1)/W*100).toFixed(1)}:{size:+(v.size*z).toFixed(2)})}])));
 });
 if(!parts){ // Paper fibres and a little tooth, only where there is paper.
  const im=c.getImageData(0,0,canvas.width,canvas.height),d=im.data,w=canvas.width;seed=5;
  const tooth=Float32Array.from({length:256*256},()=>(rnd()-.5)*9);
  for(let i=0;i<d.length;i+=4){if(!d[i+3])continue;const p=i/4,x=p%w,y=p/w|0,n=tooth[(y&255)*256+(x&255)]+tooth[((y>>2)&255)*256+((x>>1)+90&255)]*.7;d[i]+=n;d[i+1]+=n;d[i+2]+=n}
  c.putImageData(im,0,0);c.globalCompositeOperation='source-atop';
  for(let i=0;i<5200;i++){const x=rnd()*canvas.width,y=rnd()*canvas.height,t=rnd()*7,l=6+rnd()*16;c.strokeStyle=rnd()<.5?'rgba(255,255,255,.13)':'rgba(60,30,50,.09)';c.lineWidth=.8+rnd();c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+Math.cos(t)*l,y+Math.sin(t)*l+4,x+Math.cos(t+.5)*l*1.7,y+Math.sin(t+.5)*l*1.7);c.stroke()}
 }
 return {png:canvas.toDataURL('image/png').split(',')[1],pins:out}
}
const browser=await pw.chromium.launch(),page=await browser.newPage();
for(const key of ['snippet'])for(const parts of [false,true]){
 const {png,pins}=await page.evaluate('('+cutPets+')("'+key+'",'+parts+')'),file=at('art-source/pets/'+key+'-code'+(parts?'-parts':'')+'.png');
 writeFileSync(file,Buffer.from(png,'base64'));
 execFileSync('convert',[file,'-resize','1536x1024!','-strip','-define','png:compression-level=9',file]);
 if(!parts)writeFileSync(at('art-source/pets/'+key+'-code.json'),JSON.stringify(pins)+'\n');
 console.log(file);
}
await browser.close();
