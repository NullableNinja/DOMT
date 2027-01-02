// Finds the two colour parts of a painted sheet: the body and the second colour. Everything else,
// such as eyes, mouths, cheeks and props, is left alone. Colours are compared by hue and strength
// with the brightness taken out, so a fold in shadow still belongs to its part.
const lin=Float32Array.from({length:256},(_,i)=>{const c=i/255;return c<=.04045?c/12.92:((c+.055)/1.055)**2.4});
function lab(r,g,b){r=lin[r];g=lin[g];b=lin[b];
 const l=Math.cbrt(.4122214708*r+.5363325363*g+.0514459929*b),m=Math.cbrt(.2119034982*r+.6806995451*g+.1073969566*b),s=Math.cbrt(.0883024619*r+.2817188376*g+.6299787005*b);
 return [.2104542553*l+.793617785*m-.0040720468*s,1.9779984951*l-2.428592205*m+.4505937099*s,.0259040371*l+.7827717662*m-.808675766*s]}
const plane=([l,a,b])=>[a/(l+.08),b/(l+.08)],far=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
export const colourOf=h=>lab(...[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)));
// The two hues that cover the most paper, when nobody has named them.
export function findHues(px){
 const bins=new Map();
 for(let i=0;i<px.length;i+=16){if(px[i+3]<250)continue;const c=lab(px[i],px[i+1],px[i+2]);if(c[0]<.35)continue;const p=plane(c),k=Math.round(p[0]/.03)+','+Math.round(p[1]/.03),b=bins.get(k)||{n:0,l:0,a:0,b:0};b.n++;b.l+=c[0];b.a+=c[1];b.b+=c[2];bins.set(k,b)}
 const top=[...bins.values()].filter(b=>Math.hypot(...plane([b.l/b.n,b.a/b.n,b.b/b.n]))>.03).sort((a,b)=>b.n-a.n).map(b=>[b.l/b.n,b.a/b.n,b.b/b.n]);
 return [top[0],top.find(c=>far(plane(c),plane(top[0]))>.11)];
}
export function findParts(px,w,h,{main,second,keep=[],reach=.09,blush,cheeks=[],bare=[],off=[],area,belly,dark,lean=1,floor=[1,.5],firm,solid}={}){
 const auto=main&&second?null:findHues(px),ref=[main?colourOf(main):auto[0],second?colourOf(second):auto[1]],[A,B]=ref.map(plane),K=[[0,.008],...keep.map(k=>plane(colourOf(k)))];
 const M=new Float32Array(w*h),N=new Float32Array(w*h),reachA=belly?reach:Math.min(reach,far(A,B)*.6),inside=belly&&new Uint8Array(w*h);
 if(belly)spot(belly,p=>{inside[p]=1});
 for(let p=0,i=0;p<w*h;p++,i+=4){
  if(px[i+3]<8)continue;const c=lab(px[i],px[i+1],px[i+2]);
  const q=plane(c),a=far(q,A),b=far(q,B),k=lean*Math.min(...K.map(x=>far(q,x))),k2=lean*Math.min(...K.slice(1).map(x=>far(q,x)),B[1]<-.05?9:far(q,K[0]));
  // Blushes and other soft mixtures fade out instead of breaking up into speckles.
  const ramp=(v,lo,hi)=>Math.max(0,Math.min(1,(v-lo)/(hi-lo))),fit=(d,l,k,reach=reachA)=>ramp(reach-d,0,reach*.35)*ramp(k/(d+k+1e-6),.36,.64)*ramp(c[0],l*.45,l*.62);
  // Deep folds lose their colour, so a dark cool pixel still counts as a cool second part.
  if(a<b||dark||inside&&!inside[p])M[p]=fit(a,ref[0][0]*floor[0],k);else N[p]=c[0]<.34&&B[1]<-.05?ramp(-q[1],.015,.045):fit(b,ref[1][0]*floor[1],k2,B[1]<-.05?reachA*1.7:reachA);
 }
 // Places a colour alone cannot settle, as [x, y, rx, ry] in percent of each pose, and a turn.
 function spot(list,each){list.forEach((L,cell)=>L.forEach(([x,y,rx,ry,turn=0])=>{
  const W=w/3,H=h/2,cx=(cell%3+x/100)*W,cy=(Math.floor(cell/3)+y/100)*H,RX=rx/100*W,RY=ry/100*H,c=Math.cos(turn*Math.PI/180),s=Math.sin(turn*Math.PI/180),R=Math.max(RX,RY);
  for(let j=Math.ceil(cy-R);j<=cy+R;j++)for(let i=Math.ceil(cx-R);i<=cx+R;i++){const u=i-cx,v=j-cy,e=Math.hypot((u*c+v*s)/RX,(v*c-u*s)/RY);if(e<1)each(j*w+i,e)}
 }))}
 // bare: a tongue or a painted cheek in the second colour's own hue stays as drawn.
 spot(bare,p=>{N[p]=0});
 // off: nothing changes here. area: the body is only here. belly: the second colour is only here. dark: the second colour is grey card, so
 // it is found by where it is and how dark it is.
 spot(off,p=>{M[p]=N[p]=0});
 if(area){const yes=new Uint8Array(w*h);spot(area,p=>{yes[p]=1});for(let p=0;p<w*h;p++)if(!yes[p])M[p]=0}
 if(dark)spot(dark,p=>{const i=p*4;if(px[i+3]<8)return;const c=lab(px[i],px[i+1],px[i+2]);if(c[0]<.66&&far(plane(c),B)<.075&&far(plane(c),A)>.05){M[p]=0;N[p]=1}});
 if(solid){const no=new Uint8Array(w*h);spot(solid,p=>{no[p]=1});fillSeams(px,M,N,w,h,ref[0][0]*.68,no)}
 for(const F of [M,N]){tidy(F,w,h);blur(F,w,h)}
 // A soft blush is paper with pink rubbed in: the paper changes and the pink goes back on top.
 const C=new Float32Array(w*h);
 if(blush){
  const P=plane(colourOf(blush)),d=[P[0]-A[0],P[1]-A[1]],len=d[0]**2+d[1]**2;
  spot(cheeks,(p,e)=>{
   const i=p*4,c=lab(px[i],px[i+1],px[i+2]),q=plane(c),t=((q[0]-A[0])*d[0]+(q[1]-A[1])*d[1])/len,off=Math.hypot(q[0]-A[0]-d[0]*t,q[1]-A[1]-d[1]*t);
   if(c[0]<ref[0][0]*.62||off>.07||!firm&&N[p]>.5&&far(q,B)<.03)return;
   N[p]=0;M[p]=1;C[p]=Math.max(0,Math.min(1,t*1.1-.08))*Math.min(1,(1-e)*3);
  });
  blur(C,w,h);
 }
 const out=new Uint8ClampedArray(px.length);
 for(let p=0,i=0;p<w*h;p++,i+=4){out[i]=M[p]*255;out[i+1]=N[p]*255;out[i+2]=C[p]*255;out[i+3]=255}
 return out;
}
// Yellow paper turns orange in its own creases. A coloured sliver too thin to be a beak or a foot is
// a crease, so it belongs to the body. `solid` marks the beak, which is thin in places.
function fillSeams(px,M,N,w,h,low,no,r=6){
 const U=new Uint8Array(w*h);for(let p=0;p<w*h;p++){const i=p*4;if(px[i+3]<100||no[p]||M[p]+N[p]>.6)continue;const c=lab(px[i],px[i+1],px[i+2]);U[p]=c[0]>low&&Math.hypot(...plane(c))>.06?1:0}
 const pass=(F,want)=>{for(const step of [1,w]){const G=F.slice();for(let p=r*w+r;p<w*h-r*w-r;p++){let v=!want;for(let k=-r;k<=r;k++)if(!!G[p+k*step]===want){v=want;break}F[p]=v?1:0}}};
 const core=U.slice();pass(core,false);pass(core,true);
 for(let p=0;p<w*h;p++)if(U[p]&&!core[p]&&N[p]<.5)M[p]=1;
}
// Fills pin-pricks and drops crumbs: a part is never just a few loose pixels.
function tidy(F,w,h,small=90){
 for(const want of [true,false]){
  const seen=new Uint8Array(w*h),stack=[];
  for(let s=0;s<w*h;s++){
   if(seen[s]||(F[s]>.5)!==want)continue;
   const blob=[];stack.push(s);seen[s]=1;
   while(stack.length){const p=stack.pop();blob.push(p);const x=p%w;for(const q of [x?p-1:-1,x<w-1?p+1:-1,p-w,p+w])if(q>=0&&q<w*h&&!seen[q]&&(F[q]>.5)===want){seen[q]=1;stack.push(q)}}
   if(blob.length<small)for(const p of blob)F[p]=want?0:.9;
  }
 }
}
function blur(F,w,h){const G=F.slice();for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const p=y*w+x;F[p]=(G[p]*4+(G[p-1]+G[p+1]+G[p-w]+G[p+w])*2+G[p-w-1]+G[p-w+1]+G[p+w-1]+G[p+w+1])/16}}
