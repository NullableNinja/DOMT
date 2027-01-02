// The browser must resume Web Audio from a real user gesture, especially on phones.
const fxFiles=['turn','tap','tear','snap','plink','pop','flutter','shuffle','stamp','celebrate'];
const paths=Object.fromEntries([...fxFiles,'overtime','meadow','guardian','sky','ink','snow'].map(n=>[n,globalThis.DOMTFiles?.('audio/'+n+'.mp3')||new URL('./audio/'+n+'.mp3',import.meta.url)]));
import {packCue,packOf,keyOf,landing,TRIM,VOICES} from './soundpacks.mjs';
import {RATE} from './synth.mjs';
import {createBand,tuneOf} from './band.mjs';
import {bornIn,shapeOf,shapeNotes,madeNotes,powerNotes,newsNotes,duckFor} from './bigsound.mjs';
// More than this at once is only noise, and an old phone pays for every one. The last few places
// are for what must be heard.
export const MOST=18,ROOM=14;
const LOUD=.5;
export function createAudio(settings,report){
 let ctx,fxBus,musicBus,compressor,band,sampling=0,active=null,theme='meadow',paused=false,ducked=false,failed=false;
 const loads=new Map();
 const level=v=>Math.pow(Math.max(0,Math.min(100,v))/100,1.35);
 const current=()=>settings();
 const musicOn=()=>current().music&&!current().muted&&current().musicVolume>0;
 const fxOn=()=>current().sound&&!current().muted&&current().soundVolume>0;
 function ramp(param,value,duration=.08){
  const at=ctx.currentTime;param.cancelScheduledValues(at);param.setValueAtTime(param.value,at);param.linearRampToValueAtTime(value,at+duration);
 }
 function error(){if(!failed){failed=true;report('Audio unavailable. Tap the sound controls to retry.')}}
 function load(n){
  if(!loads.has(n))loads.set(n,fetch(paths[n]).then(r=>{if(!r.ok)throw new Error(n);return r.arrayBuffer()}).then(bytes=>ctx.decodeAudioData(bytes)).catch(()=>{loads.delete(n);error();return null}));
  return loads.get(n);
 }
 // A synthesized voice from the chosen pack, or the Paper file of that name.
 function voice(n,pack=packOf(current())){
  if(!VOICES[pack]?.[n])return load(n);
  const id=pack+'/'+n;
  if(!loads.has(id))loads.set(id,new Promise(done=>setTimeout(done)).then(()=>{
   const data=VOICES[pack][n](),buffer=ctx.createBuffer(1,data.length,RATE);
   buffer.getChannelData(0).set(data);return buffer;
  }));
  return loads.get(id);
 }
 const loadPack=()=>{const pack=packOf(current());return Promise.all((VOICES[pack]?Object.keys(VOICES[pack]):fxFiles).map(n=>voice(n,pack)))};
 function unlock(){
  if(!ctx){
   try{
    ctx=new (window.AudioContext||window.webkitAudioContext)();
    fxBus=ctx.createGain();musicBus=ctx.createGain();compressor=ctx.createDynamicsCompressor();
    compressor.threshold.value=-8;compressor.knee.value=6;compressor.ratio.value=6;
    fxBus.connect(compressor);musicBus.connect(compressor);compressor.connect(ctx.destination);
    fxBus.gain.value=musicBus.gain.value=0;band=createBand(ctx);
   }catch{error();return}
  }
  if(ctx.state!=='running'&&!document.hidden)ctx.resume().catch(error);
  if(fxOn())loadPack();
  update();
 }
 let requested='';
 // Office loops a file for each floor. The other styles are played by the band.
 const tune=()=>{const style=tuneOf(current());return style==='office'?theme:style+(theme==='guardian'?'/boss':'')};
 function loopFile(buffer){
  const src=ctx.createBufferSource(),vol=ctx.createGain();
  src.buffer=buffer;src.loop=true;src.connect(vol);vol.connect(musicBus);vol.gain.value=0;
  src.start();ramp(vol.gain,1,.6);
  return {stop(){ramp(vol.gain,0,.5);src.stop(ctx.currentTime+.55)}};
 }
 function update(){
  if(!ctx)return;
  const p=current(),hush=paused&&!sampling;
  ramp(fxBus.gain,fxOn()?level(p.soundVolume):0);
  ramp(musicBus.gain,musicOn()&&!hush?level(p.musicVolume)*(ducked&&!sampling?.32:1):0,.15);
  const next=tune(),style=next.split('/')[0];
  if(!musicOn()||hush){requested='';active?.rest?.(true);return}
  if(active?.name===next){requested='';active.rest?.(false);return}
  if(requested===next)return;
  requested=next;
  (paths[next]?load(next):band.prepare(style).catch(()=>{error();return null})).then(ready=>{
   if(requested!==next)return;
   requested='';
   if(!ready||next!==tune()||active?.name===next||!musicOn()||paused&&!sampling)return;
   active?.stop();
   active={name:next,...(paths[next]?loopFile(ready):band.start(style,next!==style,musicBus))};
  });
 }
 // What sounds now or is about to: [from, to, name, rate].
 let sounding=[];
 function room(name,volume,rate,from,to){
  const now=ctx.currentTime;sounding=sounding.filter(v=>v[1]>now);
  const together=sounding.filter(v=>v[0]<to&&v[1]>from);
  // The very same sound twice in one moment is one sound.
  if(together.some(v=>v[2]===name&&v[3]===rate&&Math.abs(v[0]-from)<.02))return false;
  if(together.length>=(volume>=LOUD?MOST:ROOM))return false;
  sounding.push([from,to,name,rate]);return true;
 }
 function play(name,volume=.6,rate=1,delay=0){
  if(!ctx||!fxOn()||document.hidden)return;
  const at=ctx.currentTime;
  const pack=packOf(current());
  voice(name,pack).then(buffer=>{
   if(!buffer||!fxOn()||document.hidden||ctx.currentTime-at>.7)return;
   const from=Math.max(ctx.currentTime,at+delay);
   if(!room(name,volume,rate,from,from+buffer.duration/rate))return;
   const src=ctx.createBufferSource(),vol=ctx.createGain();
   src.buffer=buffer;src.playbackRate.value=rate;vol.gain.value=volume*(TRIM[pack]?.[name]??1);
   src.connect(vol);vol.connect(fxBus);src.start(from);
   src.onended=()=>{src.disconnect();vol.disconnect()};
  });
 }
 const scale=()=>musicOn()?keyOf(tuneOf(current()),theme):'open';
 const sing=notes=>{for(const note of notes)play(...note)};
 // Notes written elsewhere, for this pack and in the key of the music. See payoff-sounds.mjs.
 const notes=write=>sing(write(packOf(current()),scale()));
 function cue(kind,chain=1){
  const pack=packOf(current()),own=newsNotes(pack,scale(),kind,chain)||packCue(pack,kind,chain,scale());
  if(own){sing(own);return}
  switch(kind){
   case 'ui':play('tap',.28,1.05);break;
   case 'turn':play('turn',.52,1.14);break;
   case 'swap':play('snap',.37,1.35);break;
   case 'invalid':play('shuffle',.54,.79);break;
   case 'break':play('tear',.55,1.38);break;
   case 'goal':play('stamp',.57,1.55);play('plink',.55,1.498,.16);break;
   case 'wind':case 'portal':play('flutter',.7,.84);break;
   case 'unfold':play('turn',.68,.82);break;
   case 'tick':play('tap',chain%2?.8:.95,.35);break;
   case 'warning':play('stamp',.83,.75);break;
   case 'attack':play('stamp',.88,.65);play('tear',.86,.8,.1);break;
   case 'win':play('celebrate',.77);play('pop',.6,1,.48);break;
   case 'loss':play('shuffle',.77,.77);play('stamp',.68,.62,.25);break;
   case 'shuffle':play('shuffle',.64);break;
  }
 }
 // A match by its size, and the power it folded. Pieces a power blew up keep the plain note.
 function match(frame,before){
  const pack=packOf(current()),key=scale(),born=bornIn(frame,before);
  cue('match',frame.chain);
  sing([...shapeNotes(pack,key,shapeOf(born),frame.chain),...madeNotes(pack,key,born)]);
 }
 // `after` milliseconds from now. Waves that follow closely share a tap, so taps never pile up. With
 // `more` to come the next match sounds a moment later, so the landing steps back for it. The last
 // landing, when the board comes to rest, is heard in full.
 let landed=-1;
 function land(count,after=0,more=false){
  if(!ctx||!count)return;
  const at=ctx.currentTime+after*.001;if(at-landed<.12)return;
  landed=at;const [name,volume,rate]=landing(packOf(current()),count);play(name,more?volume*.55:volume,rate,after*.001);
 }
 // `plan` says when each power lands. Without it the sounds keep their own times.
 function powers(events,motion,plan=null){
  sing(powerNotes(packOf(current()),scale(),events,plan,motion));
  const step=duckFor(events);if(step)duck(...step);
 }
 // The music steps back for a moment.
 function duck(left,seconds){
  if(!ctx||!musicOn()||paused||ducked)return;
  const gain=musicBus.gain,at=ctx.currentTime,full=level(current().musicVolume);
  gain.cancelScheduledValues(at);gain.setValueAtTime(gain.value,at);
  gain.linearRampToValueAtTime(full*left,at+.05);gain.setValueAtTime(full*left,at+seconds*.6);gain.linearRampToValueAtTime(full,at+seconds*1.4);
 }
 // A short, unpitched office-percussion stem swells under cascades.
 let rush=null,stopRush;
 function intensify(chain){
  if(!ctx||paused||!musicOn()||document.hidden)return;
  if(tuneOf(current())!=='office'){active?.rush?.(Math.min(1,chain*.18));return}
  const at=ctx.currentTime;
  load('overtime').then(buf=>{
   if(!buf||paused||!musicOn()||ctx.currentTime-at>1||document.hidden)return;
   if(!rush){
    const src=ctx.createBufferSource(),vol=ctx.createGain();src.buffer=buf;src.loop=true;
    vol.gain.value=0;src.connect(vol);vol.connect(musicBus);src.start();rush={vol,src};
   }
   ramp(rush.vol.gain,Math.min(.76,chain*.13),.12);
   clearTimeout(stopRush);stopRush=setTimeout(()=>{
    if(!rush)return;
    ramp(rush.vol.gain,0,.68);rush.src.stop(ctx.currentTime+.72);rush=null;
   },2200);
  })
 }
 function visibility(){
  if(!ctx)return;
  if(document.hidden)ctx.suspend().catch(()=>{});
  else{if(ctx.state!=='running')ctx.resume().catch(()=>{});active?.wake?.()}
 }
 // Let the player hear a choice from Settings, even while the level is paused.
 // Returns false when that kind of audio is off.
 let sampler=0,turn=0;
 function endSample(){clearTimeout(sampler);sampling=0}
 function preview(kind){
  unlock();
  if(!ctx)return false;
  const mine=++turn;
  if(kind==='music'){
   if(!musicOn())return false;
   endSample();
   if(paused){sampling=1;sampler=setTimeout(()=>{endSample();update()},9000)}
   update();return true;
  }
  if(!fxOn())return false;
  loadPack().then(()=>{
   [['match',1],['match',2],['match',3],['goal']].forEach((note,i)=>setTimeout(()=>{if(mine===turn)cue(...note)},i*210));
  });
  return true;
 }
 document.addEventListener('visibilitychange',visibility);
 window.addEventListener('pagehide',()=>ctx?.suspend().catch(()=>{}));
 window.addEventListener('pageshow',visibility);
 for(let event of ['pointerdown','keydown','click'])document.addEventListener(event,e=>{
  if(e.isTrusted&&(!ctx||ctx.state!=='running'))unlock();
 },true);
 return {unlock,preview,update,cue,match,land,notes,powers,intensify,scene(boss,quiet=false,chapter=0){theme=boss?'guardian':['meadow','ink','sky','ink','sky','snow'][chapter%6]||'meadow';ducked=quiet;update()},pause(on){paused=on;endSample();update()}};
}
