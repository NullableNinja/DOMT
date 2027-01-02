// Measures the cues that play notes: pitch, loudness and peak for every pack, as the game mixes
// them. Needs ffmpeg for the recorded Paper files. Give a folder to also write WAV files to hear.
//   node tools/listen.mjs [folder]
import {execFileSync} from 'node:child_process';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {RATE} from '../dist/synth.mjs';
import {VOICES,TRIM,NOTE,STEPS,packCue} from '../dist/soundpacks.mjs';
const audio=new URL('../dist/audio/',import.meta.url),made=new Map();
const file=n=>{const b=execFileSync('ffmpeg',['-v','error','-i',fileURLToPath(new URL(n+'.mp3',audio)),'-ac','1','-ar',RATE,'-f','f32le','-'],{maxBuffer:1e9});return new Float32Array(b.buffer.slice(b.byteOffset,b.byteOffset+b.length))};
const voice=(pack,n)=>{const k=pack+n;if(!made.has(k))made.set(k,VOICES[pack]?VOICES[pack][n]():file(n));return made.get(k)};
// The same sum the browser does: pitch by playback rate, volume and trim, then added up.
export function mix(pack,notes,seconds){
 const out=new Float32Array(Math.ceil(seconds*RATE));
 for(const [name,volume,rate=1,delay=0] of notes){
  const x=voice(pack,name),gain=volume*(TRIM[pack]?.[name]??1),at=Math.round(delay*RATE);
  for(let i=0;at+i<out.length&&i*rate<x.length-1;i++){const p=i*rate,k=p|0;out[at+i]+=gain*(x[k]+(x[k+1]-x[k])*(p-k))}
 }
 return out;
}
function biquad(x,b0,b1,b2,a1,a2){let p=0,q=0,r=0,s=0;return x.map(v=>{const y=b0*v+b1*p+b2*q-a1*r-a2*s;q=p;p=v;s=r;r=y;return y})}
function ear(x){
 const k=Math.tan(Math.PI*1681.97/RATE),q=.7071752,h=1.584893,m=h**.4996667,a=1+k/q+k*k;
 const y=biquad(Float64Array.from(x),(h+m*k/q+k*k)/a,2*(k*k-h)/a,(h-m*k/q+k*k)/a,2*(k*k-1)/a,(1-k/q+k*k)/a);
 const j=Math.tan(Math.PI*38.1355/RATE),c=1+j/.500327+j*j;
 return biquad(y,1,-2,1,2*(j*j-1)/c,(1-j/.500327+j*j)/c);
}
const loud=(x,n=RATE*.1)=>{let sum=0,top=0;x=ear(x);for(let i=0;i<x.length;i++){sum+=x[i]**2;if(i>=n)sum-=x[i-n]**2;top=Math.max(top,sum/n)}return 10*Math.log10(top+1e-12)};
const peak=x=>x.reduce((a,v)=>Math.max(a,Math.abs(v)),0);
// The strongest tone, to a hundredth of a semitone.
function pitch(x){
 const from=Math.round(.05*RATE),w=x.slice(from,from+Math.round(.16*RATE));
 const size=m=>{const f=440*2**((m-69)/12);let c=0,s=0;for(let i=0;i<w.length;i++){const h=.5-.5*Math.cos(2*Math.PI*i/w.length),a=2*Math.PI*f*i/RATE;c+=w[i]*h*Math.cos(a);s+=w[i]*h*Math.sin(a)}return Math.hypot(c,s)};
 let best=55,top=0;for(let m=55;m<104;m+=.2){const v=size(m);if(v>top){top=v;best=m}}
 for(let m=best-.2,stop=best+.2;m<stop;m+=.01){const v=size(m);if(v>top){top=v;best=m}}
 return best;
}
const NAMES='C C# D D# E F F# G G# A A# B'.split(' '),name=m=>NAMES[Math.round(m)%12]+(Math.floor(Math.round(m)/12)-1);
const wav=(path,x)=>{const b=Buffer.alloc(44+x.length*2);b.write('RIFF',0);b.writeUInt32LE(36+x.length*2,4);b.write('WAVEfmt ',8);b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(1,22);b.writeUInt32LE(RATE,24);b.writeUInt32LE(RATE*2,28);b.writeUInt16LE(2,32);b.writeUInt16LE(16,34);b.write('data',36);b.writeUInt32LE(x.length*2,40);x.forEach((v,i)=>b.writeInt16LE(Math.round(Math.max(-1,Math.min(1,v))*32767),44+i*2));writeFileSync(path,b)};
const folder=process.argv[2];if(folder)mkdirSync(folder,{recursive:true});
let bad=0;
for(const pack of Object.keys(NOTE)){
 for(const key of ['open','bright']){
  const rows=[];let first;
  for(let n=1;n<=STEPS;n++){
   const cue=packCue(pack,'match',n,key),want=NOTE[pack]+12*Math.log2(cue[0][2]),got=pitch(mix(pack,[cue[0]],.5)),x=mix(pack,cue,.7),l=loud(x);first??=l;
   const off=got-want;if(Math.abs(off)>.05||Math.abs(l-first)>1||peak(x)>1)bad++;
   rows.push(name(got).padEnd(3)+' '+(off>=0?'+':'')+off.toFixed(2)+' '+l.toFixed(1)+'dB');
  }
  console.log(pack.padEnd(7)+key.padEnd(7)+rows.join(' | '));
  // A chain of eight at the speed the board plays it, with the closing note.
  const song=Array.from({length:STEPS},(_,i)=>packCue(pack,'match',i+1,key).map(([a,v,r,d=0])=>[a,v,r,d+i*.38])).flat();
  song.push(...packCue(pack,'resolve',1,key).map(([a,v,r])=>[a,v,r,STEPS*.38+.1]));
  const x=mix(pack,song,STEPS*.38+1);if(peak(x)>1)bad++;
  if(folder)wav(folder+'/'+pack+'-'+key+'-chain.wav',x);
 }
 for(const kind of ['resolve','done']){const x=mix(pack,packCue(pack,kind),1.3);if(peak(x)>1)bad++;console.log(pack.padEnd(7)+kind.padEnd(8)+loud(x).toFixed(1)+'dB, peak '+peak(x).toFixed(2));if(folder)wav(folder+'/'+pack+'-'+kind+'.wav',x)}
}
if(bad){console.log(bad+' to look at');process.exitCode=1}
