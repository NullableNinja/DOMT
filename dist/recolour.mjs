// Gives a pet its paper and its pattern. Works on raw pixels, so it is the same for any sheet:
// the drawing keeps its own folds and shadows, and only the two colour parts change.
// parts is a picture of the same size: red where the body is, green where the second colour is.
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const SHADE=[52,26,62],GLOW=[255,250,232];
export const light=(r,g,b)=>.299*r+.587*g+.114*b;
// From how bright a pixel was, next to the average of its part, to the new colour.
export function ramp(colour){
 const base=hex(colour),out=new Uint8ClampedArray(512*3),dark=mix(base,SHADE,.72),pale=mix(base,GLOW,.62);
 for(let i=0;i<512;i++){const d=i/256-1,c=d<0?mix(base,dark,Math.min(1,-d*1.5)):mix(base,pale,Math.min(1,d*2.1));out.set(c,i*3)}
 return out;
}
/* ---- Tiles: 96 x 96, values 0 to 255. Drawn once from a little arithmetic. ---- */
const T=96,wrap=(v,n)=>((v%n)+n)%n,near=(v,n)=>Math.abs(wrap(v+n/2,n)-n/2),soft=(d,w=1)=>Math.max(0,Math.min(1,.5-d/w));
const dice=n=>{n=Math.imul(n^n>>>15,0x2c1b3c6d);n=Math.imul(n^n>>>12,0x297a2d39);return((n^n>>>15)>>>0)/4294967296};
const star=(x,y,r)=>{const a=wrap(Math.atan2(x,-y),Math.PI*.4)-Math.PI*.2;return Math.hypot(x,y)*Math.cos(a)*(1+.62*Math.abs(Math.sin(a*1.25))*2)-r*.72};
const cell=(u,v,n)=>{const row=Math.floor(v/n),x=u+(row%2?n/2:0);return [wrap(x,n)-n/2,wrap(v,n)-n/2,Math.floor(wrap(x,T)/n)+row*9]};
export const PATTERNS=[
 ['Dots',(u,v)=>{const [x,y]=cell(u,v,16);return soft(Math.hypot(x,y)-4.7)}],
 ['Stripes',(u,v)=>soft(near(u+v,16)-3.6)],
 ['Checks',(u,v)=>Math.max(.5*soft(near(u,24)-5.5),0)+Math.max(.5*soft(near(v,24)-5.5),0)],
 ['Stars',(u,v)=>{const [x,y]=cell(u,v,24);return soft(star(x,y+1,9.4))}],
 ['Hearts',(u,v)=>{let [x,y]=cell(u,v,24);x=Math.abs(x)/8.4;y=(-y+1)/8.4;const k=(x*x+y*y-1)**3-x*x*y*y*y;return soft(k*9)}],
 ['Waves',(u,v)=>soft(near(v+3.2*Math.sin(u*Math.PI/12),16)-2.7)],
 ['Crosses',(u,v)=>{const [x,y]=cell(u,v,24),a=Math.abs(x),b=Math.abs(y);return soft(Math.min(Math.max(a-2.4,b-7),Math.max(a-7,b-2.4)))}],
 ['Confetti',(u,v)=>{const [x,y,n]=cell(u,v,16),t=dice(n+5)*6.28,a=x*Math.cos(t)+y*Math.sin(t),b=y*Math.cos(t)-x*Math.sin(t);return soft(Math.max(Math.abs(a)-5.2,Math.abs(b)-2.6))}]
].map(([name,at])=>({name,at}));
// main, second: the two parts. mark: the pattern. print: what is printed on the paper itself.
export const PAPERS=[
 {name:'Kraft',main:'#cb9658',second:'#80503a',mark:'#fff2d4',ink:'#8a5a2c',print:(u,v)=>.34*(dice((u>>1)*71+(v>>1)*977+3)>.93?1:0)},
 {name:'Blueprint',main:'#3f7cc9',second:'#cfe3f4',mark:'#ffffff',ink:'#dff0ff',print:(u,v)=>Math.max(.5*soft(near(u,16)-.5,1.3),.5*soft(near(v,16)-.5,1.3),.8*soft(near(u,48)-.8,1.3),.8*soft(near(v,48)-.8,1.3))},
 {name:'Ledger',main:'#f4e7c6',second:'#5f8fc6',mark:'#cf3f49',ink:'#6f9fd0',print:(u,v)=>.62*soft(near(v,12)-.7,1.3)},
 {name:'Newsprint',main:'#dcd7cc',second:'#565059',mark:'#d8343c',ink:'#57525c',print:(u,v)=>{const row=Math.floor(v/6),col=Math.floor(u/5);return v%6>1.2&&v%6<3.6&&near(u,48)>3&&dice(row*131+col*17+9)>.24?.42:0}},
 {name:'Gift wrap',main:'#fbc93f',second:'#e0475c',mark:'#ffffff',ink:'#e8742f',print:(u,v)=>{const [x,y]=cell(u,v,12);return .62*soft(Math.abs(x)+Math.abs(y)-2.1)}},
 {name:'Carbon',main:'#706a9c',second:'#3c375c',mark:'#8ff0dc',ink:'#b9b2ec',print:(u,v)=>.3*soft(near(u-v,6)-.7,1.4)}
];
const tiles=new Map();
function tile(key,at){
 if(tiles.has(key))return tiles.get(key);
 const t=new Uint8ClampedArray(T*T);for(let y=0;y<T;y++)for(let x=0;x<T;x++)t[y*T+x]=255*(at(x,y)+at(x+.5,y+.5))/2;
 tiles.set(key,t);return t;
}
// Blue in parts is how much blush sits on the paper.
// sheet: {main, second} average brightness, and pins with a patch for each cell.
// from, to: do only these rows, so a phone can take a breath in between.
export function recolour(px,parts,w,h,sheet,paper,pattern,out=new Uint8ClampedArray(px.length),from=0,to=h,right=w){
 const P=PAPERS[paper],A=ramp(P.main),B=ramp(P.second),print=tile('p'+paper,P.print),dots=tile('d'+pattern,PATTERNS[pattern].at),ink=hex(P.ink),second=sheet.patch==='second',prop=sheet.patch==='prop',mark=hex(second?P.main:P.mark),blush=sheet.blush&&hex(sheet.blush),dye=hex(light(...hex(P.main))<light(...hex(P.second))?P.main:P.second);
 const cw=w/3,ch=h/2,zoom=384/cw,ka=256/sheet.main,kb=256/sheet.second;
 const spots=sheet.pins.map(({patch:p})=>{const t=p.turn*Math.PI/180;return {x:p.x/100*cw,y:p.y/100*ch,rx:p.rx/100*cw,ry:p.ry/100*ch,c:Math.cos(t),s:Math.sin(t)}});
 // The pattern sits in one patch a pose: on the body, on a coloured belly, or on a prop.
 const spot=(S,cx,cy,shift)=>{
  const dx=cx-S.x,dy=cy-S.y,q=dx*S.c+dy*S.s,z=dy*S.c-dx*S.s,e=(q/S.rx)**2+(z/S.ry)**2;
  return e<1?dots[wrap((z*zoom+shift*.12+960)|0,T)*T+wrap((q*zoom+shift*.12+960)|0,T)]/255*Math.min(1,(1-e)*3.2)*.92:0;
 };
 for(let y=from;y<to;y++){
  let i=y*w*4;
  const row=y<ch?0:3,cy=y%ch;
  for(let x=0;x<right;x++,i+=4){
   const a=px[i+3];out[i+3]=a;if(!a)continue;
   const r=px[i],g=px[i+1],b=px[i+2],m=parts[i]/255,n=parts[i+1]/255,keep=Math.max(0,1-m-n);
   // On a prop, such as a box, the pattern is printed in the darker of the two colours.
   if(prop&&keep>.5){const col=x/cw|0,k=.8*spot(spots[row+col],x-col*cw,cy,0),dim=.3+.7*Math.min(1,light(r,g,b)/225);if(k){out[i]=r+(dye[0]*dim-r)*k;out[i+1]=g+(dye[1]*dim-g)*k;out[i+2]=b+(dye[2]*dim-b)*k;continue}}
   if(keep>.99){out[i]=r;out[i+1]=g;out[i+2]=b;continue}
   const l=light(r,g,b),ia=Math.min(511,l*ka|0)*3,ib=Math.min(511,l*kb|0)*3;
   let R=A[ia],G=A[ia+1],L=A[ia+2],r2=B[ib],g2=B[ib+1],b2=B[ib+2];
   const col=x/cw|0,cx=x-col*cw,S=spots[row+col];
   if(m>0){
    // The print shifts a little from fold to fold, as it would on a folded sheet.
    const shift=(l-sheet.main)*.09,dim=.55+.45*Math.min(1,l*ka/256);
    const u=(cx*zoom+shift)|0,v=(cy*zoom+shift*.6)|0,p=print[wrap(v,T)*T+wrap(u,T)]/255;
    if(p){R+=(ink[0]*dim-R)*p;G+=(ink[1]*dim-G)*p;L+=(ink[2]*dim-L)*p}
    const k=second||prop?0:spot(S,cx,cy,shift);
    if(k){R+=(mark[0]*dim-R)*k;G+=(mark[1]*dim-G)*k;L+=(mark[2]*dim-L)*k}
    const c=parts[i+2]/255*.62;
    if(c&&blush){R+=(blush[0]*dim-R)*c;G+=(blush[1]*dim-G)*c;L+=(blush[2]*dim-L)*c}
   }
   if(second&&n>0){const k=spot(S,cx,cy,0);if(k){const dim=.55+.45*Math.min(1,l*kb/256);r2+=(mark[0]*dim-r2)*k;g2+=(mark[1]*dim-g2)*k;b2+=(mark[2]*dim-b2)*k}}
   const t=m+n>1?1/(m+n):1,M=m*t,N=n*t;
   out[i]=r*keep+R*M+r2*N;out[i+1]=g*keep+G*M+g2*N;out[i+2]=b*keep+L*M+b2*N;
  }
 }
 return out;
}
