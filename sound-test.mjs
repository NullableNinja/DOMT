// Check the synthesized sound packs and background tracks without a browser.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {RATE} from './dist/synth.mjs';
import {PACKS,VOICES,TRIM,NOTE,STEPS,climb,keyOf,packCue,packOf} from './dist/soundpacks.mjs';
import {TUNES,SCORE,compose,makeSample,levelOf,chordAt,samplesFor,tuneOf} from './dist/band.mjs';
import {soundPicker,pickSound} from './dist/sound-picker.mjs';
import {init} from './dist/progress.mjs';
import {readSave,encodeSave} from './dist/transfer.mjs';

// K-weighting follows the ear: less bass, a little more treble. (ITU-R BS.1770)
function biquad(x,b0,b1,b2,a1,a2){let p=0,q=0,r=0,s=0;return x.map(v=>{const y=b0*v+b1*p+b2*q-a1*r-a2*s;q=p;p=v;s=r;r=y;return y})}
function ear(x){
 const k=Math.tan(Math.PI*1681.97/RATE),q=.7071752,h=1.584893,m=h**.4996667,a=1+k/q+k*k;
 const y=biquad(Float64Array.from(x),(h+m*k/q+k*k)/a,2*(k*k-h)/a,(h-m*k/q+k*k)/a,2*(k*k-1)/a,(1-k/q+k*k)/a);
 const j=Math.tan(Math.PI*38.1355/RATE),c=1+j/.500327+j*j;
 return biquad(y,1,-2,1,2*(j*j-1)/c,(1-j/.500327+j*j)/c);
}
const db=v=>10*Math.log10(v+1e-12),peak=x=>x.reduce((a,v)=>Math.max(a,Math.abs(v)),0);
const rms=x=>db(x.reduce((a,v)=>a+v*v,0)/x.length);
function loudest(x,n=RATE*.1){let sum=0,top=0;for(let i=0;i<x.length;i++){sum+=x[i]**2;if(i>=n)sum-=x[i-n]**2;top=Math.max(top,sum/n)}return db(top)}

// Loudest 100 ms of each Paper cue, measured from the recorded files as the game plays them.
const PAPER={ui:-37.4,turn:-28.5,swap:-37.1,invalid:-24.2,match:-15.3,break:-30,goal:-14,wind:-18.4,portal:-18.4,unfold:-24.9,warning:-20.9,attack:-19,win:-12.5,loss:-20.9,shuffle:-22.5,resolve:-21.5,done:-14.1,paws:-36.5,trace:-17.2};
const files=readFileSync(new URL('dist/audio.mjs',import.meta.url),'utf8');
for(const [,kind] of files.slice(files.indexOf(' function cue(')).matchAll(/case '(\w+)'/g))assert(kind in PAPER,'Measure the new cue '+kind);
const paperVoices=files.match(/fxFiles=\[(.*?)\]/)[1].match(/\w+/g);
const made={};
for(const pack of Object.keys(VOICES)){
 for(const name of paperVoices)assert(VOICES[pack][name],pack+' needs its own '+name);
 for(const [name,make] of Object.entries(VOICES[pack])){
  const x=made[pack+name]=make();
  assert(x.every(Number.isFinite)&&peak(x)<=.81&&peak(x)>.7,pack+' '+name+' peak');
  // Starts from silence and ends in it, so nothing clicks.
  assert(Math.abs(x[0])<.02&&Math.abs(x.at(-1))<.001&&peak(x.slice(-32))<.02,pack+' '+name+' edges');
  assert(x.length/RATE<(name==='win'?1.8:name==='loss'?1.35:.95),pack+' '+name+' length');
  assert(TRIM[pack][name]>0&&TRIM[pack][name]*peak(x)*.95<1.2,pack+' '+name+' level');
 }
 for(const [kind,target] of Object.entries(PAPER)){
  // Every note of the cue, added up the way the browser does.
  const notes=packCue(pack,kind),x=new Float32Array(2*RATE);
  for(const [name,volume,rate=1,delay=0] of notes){
   const v=made[pack+name],at=Math.round(delay*RATE);
   for(let i=0;i*rate<v.length-1&&at+i<x.length;i++){const p=i*rate,k=p|0;x[at+i]+=volume*TRIM[pack][name]*(v[k]+(v[k+1]-v[k])*(p-k))}
  }
  const level=loudest(ear(x));
  assert(Math.abs(level-target)<2,pack+' '+kind+' is '+(level-target).toFixed(1)+' dB from Paper');
  assert(peak(x)<1,pack+' '+kind+' clips');
 }
 assert(made[pack+'plink'].length/RATE<.45);
}
assert.equal(packCue('paper','ui'),null);
// A chain climbs a scale, then holds. In every pack, and in tune with whatever music is on.
const notesIn={open:[0,2,4,7,9],bright:[2,4,7,9,11]};
for(const pack of Object.keys(PACKS))for(const key of ['open','bright']){
 const midi=Array.from({length:STEPS},(_,k)=>NOTE[pack]+12*Math.log2(climb(pack,k+1,key)));
 for(const [k,m] of midi.entries()){
  assert(Math.abs(m-Math.round(m))<1e-9&&notesIn[key].includes(Math.round(m)%12),pack+' '+key+' step '+(k+1));
  // The next note of the scale each time: never the same, never a skip.
  if(k)assert(m-midi[k-1]>1.5&&m-midi[k-1]<3.5,pack+' '+key+' leaps');
  assert.equal(packCue(pack,'match',k+1,key)[0][2],climb(pack,k+1,key));
 }
 assert(midi[0]-NOTE[pack]<3&&midi[STEPS-1]<=96,pack+' stays in a kind range');
 assert.equal(climb(pack,40,key),climb(pack,STEPS,key));assert.equal(climb(pack,0,key),climb(pack,1,key));
 for(const kind of ['done','resolve'])for(const [name,,rate] of packCue(pack,kind,1,key))
  if(name==='plink')assert(notesIn[key].includes(Math.round(NOTE[pack]+12*Math.log2(rate))%12),pack+' '+kind+' note');
}
for(const theme of ['meadow','sky','guardian'])assert.equal(keyOf('office',theme),'bright');
for(const [style,theme] of [['office','ink'],['office','snow'],['lofi','meadow'],['jazz/boss','guardian'],[]])assert.equal(keyOf(style,theme),'open');

const C=[0,2,4,5,7,9,11],outside={lofi:[8,1],jazz:[10,1,8,6]};
for(const style of Object.keys(SCORE)){
 const {parts,forms,boss,bpm}=SCORE[style];
 for(const [id,[changes,melody]] of Object.entries(parts)){
  assert.equal(changes.split('|').length,8,style+' '+id);
  let end=0;
  for(const [at,midi,long] of melody){
   const label=style+' '+id+' beat '+at;
   assert(at>=end&&at+long<=33&&midi>=64&&midi<=84,label);end=at+Math.min(long,.5);
   assert(C.includes(midi%12)||outside[style].includes(midi%12),label+' key');
   // A held note must not sit a semitone above a chord note, the classic sour clash.
   if(long>=1)for(const tone of chordAt(style,id,at)[1])assert((midi-tone)%12!==1,label+' clashes');
   // Chromatic notes belong to the chord they are heard over, or pass by step.
   if(!C.includes(midi%12)&&!(style==='jazz'&&midi%12===10)){
    const next=melody.find(n=>n[0]>at),passing=long<1&&next&&Math.abs(next[1]-midi)<=2;
    assert(passing||chordAt(style,id,at)[1].some(t=>t%12===midi%12),label+' is outside the chord');
   }
  }
  for(let i=1;i<melody.length;i++)assert(Math.abs(melody[i][1]-melody[i-1][1])<=12,style+' '+id+' leap');
 }
 for(const form of [...forms,...boss]){
  assert(form.length*32*60/bpm>=90,style+' repeats too soon');
  form.forEach(id=>assert(parts[id]));
 }
 for(const isBoss of [false,true]){
  const {events,length}=compose(style,isBoss);
  assert.deepEqual(compose(style,isBoss).events,events);
  assert.notDeepEqual(compose(style,isBoss,2).events,events,'later passes vary');
  let widest=0;for(let i=1;i<events.length;i++){assert(events[i].at>=events[i-1].at);widest=Math.max(widest,events[i].at-events[i-1].at)}
  assert(widest<1&&events.at(-1).at<length+.02,style+' has no holes');
  // Count voices sounding together, which is what an old phone pays for.
  const marks=events.flatMap(e=>{const d=makeLength(e);return [[e.at,1],[e.at+d,-1]]}).sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
  let now=0,most=0;for(const [,n] of marks)most=Math.max(most,now+=n);
  assert(most<=26,style+' uses '+most+' voices');
 }
 assert(samplesFor(style).length<40);
}
function makeLength(e){const d=sample(e).length/RATE/e.rate;return e.hold?Math.min(d,e.hold+.12):d}
function sample(e){return made[e.name+e.root]||=makeSample(e.name,e.root)}
// Mix forty seconds around the seam between two passes, then listen for trouble there.
function mix(style,boss,from,seconds){
 const L=new Float32Array(seconds*RATE),R=new Float32Array(L.length);
 let base=0;
 for(let pass=0;base<from+seconds;pass++){
  const {events,length}=compose(style,boss,pass);
  for(const e of events){
   const at=base+e.at-from;if(e.rush||at>seconds||at<-3)continue;
   const x=sample(e),[level,side]=levelOf(e.name),turn=(side+1)*Math.PI/4,g=level*e.gain*Math.SQRT2,start=Math.round(at*RATE);
   for(let i=Math.max(0,-start);i*e.rate<x.length-1&&start+i<L.length;i++){
    const fade=e.hold?Math.min(1,1-(i/RATE-e.hold)/.12):1;if(fade<=0)break;
    const p=i*e.rate,k=p|0,y=(x[k]+(x[k+1]-x[k])*(p-k))*fade*g;
    L[start+i]+=y*Math.cos(turn);R[start+i]+=y*Math.sin(turn);
   }
  }
  base+=length;
 }
 return [L,R];
}
for(const style of Object.keys(SCORE))for(const boss of [false,true]){
 const label=style+(boss?' boss':''),length=compose(style,boss).length,[L,R]=mix(style,boss,length-20,40);
 const level=(rms(L)+rms(R))/2,seam=x=>{let top=0;for(let i=19.5*RATE|0;i<20.5*RATE;i++)top=Math.max(top,Math.abs(x[i]-x[i-1]));return top};
 // The Office loops average -22 dB.
 assert(Math.abs(level+22)<2,label+' averages '+level.toFixed(1));
 assert(Math.max(peak(L),peak(R))<.98,label+' peaks at '+Math.max(peak(L),peak(R)).toFixed(2));
 assert(seam(L)<.3&&seam(R)<.3,label+' clicks at the seam');
 for(let s=0;s<40;s++)assert(rms(L.slice(s*RATE,(s+1)*RATE))>-42,label+' goes quiet');
 console.log(label.padEnd(10),Math.round(length)+' s a pass,',level.toFixed(1)+' dB average, peak',Math.max(peak(L),peak(R)).toFixed(2));
}

// Choices are optional, survive export and import, and reject nonsense.
const blank=()=>init({coins:180,highest:1,stars:{},streak:0,companions:{0:1},equipped:0,boosts:{cut:3,cross:3,prism:2},settings:{theme:'dark',music:true,sound:true,muted:false,musicVolume:40,soundVolume:72,motion:true,haptic:true,training:true},mode:'journey',journey:null});
const trip=async s=>(await readSave(new File([encodeSave(s)],'save.json'))).settings;
assert(!('soundPack' in await trip(blank())));
assert.equal(packOf({}),'paper');assert.equal(tuneOf({}),'office');
assert.equal(packOf({soundPack:'toString'}),'paper');assert.equal(tuneOf({musicPack:'gone'}),'office');
for(const soundPack of Object.keys(PACKS))for(const musicPack of Object.keys(TUNES)){
 const s=blank();Object.assign(s.settings,{soundPack,musicPack});
 assert.deepEqual(await trip(s),s.settings);
}
for(const bad of [{soundPack:'nope'},{musicPack:'toString'},{musicPack:3}]){const s=blank();Object.assign(s.settings,bad);await assert.rejects(()=>trip(s))}
const picks=soundPicker('music',{musicPack:'jazz'});
assert.match(picks,/data-pick="jazz" aria-pressed="true"/);assert.equal(picks.match(/<button/g).length,3);
const line={};globalThis.document={getElementById:()=>line};
const press=(pick,settings,heard=true)=>{const b={dataset:{kind:'sound',pick},setAttribute(){}};b.parentElement={children:[b]};let saved=0;pickSound(b,settings,{preview:()=>heard},()=>saved++);assert.equal(saved,1)};
const s={};press('soft',s);assert.equal(s.soundPack,'soft');press('paper',s);assert(!('soundPack' in s));
press('arcade',s,false);assert.match(line.textContent,/off/);
console.log('Sound packs: every cue sits within 2 dB of Paper. Melodies, seams, voices and saved choices pass.');
