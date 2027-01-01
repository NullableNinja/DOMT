// Small, repeatable sound synthesis. Everything returns plain samples, so the
// same code feeds the game, the tests and the listening copies.
export const RATE=32000;
export const hz=midi=>440*Math.pow(2,(midi-69)/12);
export const blank=seconds=>new Float32Array(Math.ceil(seconds*RATE));
export function dice(seed){
 let n=seed>>>0;
 return ()=>{n=n+0x6d2b79f5>>>0;let t=Math.imul(n^n>>>15,1|n);t^=t+Math.imul(t^t>>>7,61|t);return ((t^t>>>14)>>>0)/4294967296};
}
// Struck and plucked things: each partial is [multiple, strength, seconds to fade by 60 dB].
export function struck(out,at,freq,partials,gain=1,attack=.002){
 const from=Math.floor(at*RATE),rise=Math.max(1,attack*RATE);
 for(const [multiple,strength,fade] of partials){
  const f=freq*multiple;if(f>RATE*.45)continue;
  // A decaying resonator costs two multiplies a sample, where Math.sin costs dozens.
  const r=Math.exp(-6.91/(fade*RATE)),w=2*Math.PI*f/RATE,k=2*r*Math.cos(w),q=r*r;
  let a=0,b=-Math.sin(w)/r;
  const end=Math.min(out.length,from+Math.ceil(fade*RATE));
  for(let i=from,n=0;i<end;i++,n++){
   out[i]+=a*strength*gain*(n<rise?n/rise:1);
   const next=k*a-q*b;b=a;a=next;
  }
 }
 return out;
}
// A tone that can slide. Shape: harmonics as [multiple, strength].
export function glide(out,at,seconds,from,to,harmonics,gain=1,{attack=.004,release=.03,fall=0,curve=1}={}){
 const start=Math.floor(at*RATE),n=Math.min(Math.floor(seconds*RATE),out.length-start);let phase=0;
 for(let i=0;i<n;i++){
  const t=i/RATE,f=from*Math.pow(to/from,Math.pow(i/n,curve));phase+=f/RATE;
  const env=Math.min(1,t/attack,(n-i)/(release*RATE))*Math.exp(-fall*t);
  let y=0;for(const [m,s] of harmonics)if(f*m<RATE*.45)y+=s*Math.sin(2*Math.PI*phase*m);
  out[start+i]+=y*gain*env;
 }
 return out;
}
// Filtered noise for paper, brushes, breath and impacts. The band can sweep.
export function hiss(out,at,seconds,from,to,width,gain=1,{attack=.003,fall=12,seed=7}={}){
 const start=Math.floor(at*RATE),n=Math.min(Math.floor(seconds*RATE),out.length-start),random=dice(seed);
 let low=0,band=0;
 for(let i=0;i<n;i++){
  const t=i/RATE,f=from*Math.pow(to/from,i/n),g=2*Math.sin(Math.PI*Math.min(f,RATE*.16)/RATE);
  const x=random()*2-1,high=x-low-width*band;band+=g*high;low+=g*band;
  out[start+i]+=band*gain*Math.min(1,t/attack,(n-i)/(RATE*.02))*Math.exp(-fall*t);
 }
 return out;
}
// Ease the last moments to zero, and never let a stray peak through.
export function finish(out,peak=.8,tail=.02){
 const n=Math.min(out.length,Math.floor(tail*RATE));
 for(let i=0;i<n;i++)out[out.length-1-i]*=i/n;
 let top=0;for(const y of out)top=Math.max(top,Math.abs(y));
 if(top)for(let i=0;i<out.length;i++)out[i]*=peak/top;
 return out;
}
