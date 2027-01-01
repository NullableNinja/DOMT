// Two original background tracks, written as notes and played live. Playing them
// costs no download, has no loop point, and lets every pass differ a little.
// Bars are four beats. Melody notes are [beat, MIDI note, beats long].
import {RATE,blank,struck,glide,hiss,finish,hz,dice} from './synth.mjs';
export const TUNES={
 office:{name:'Office',note:'A tune for every floor.'},
 lofi:{name:'Lo-fi',note:'Slow and sleepy.'},
 jazz:{name:'Jazz',note:'A little swing.'}
};
export const tuneOf=settings=>Object.hasOwn(TUNES,settings.musicPack||'')?settings.musicPack:'office';

// Chord: [bass note, keyboard notes].
const CHORDS={
 Cmaj9:[36,[52,59,62,67]],Em7:[40,[55,59,62,67]],Fmaj9:[41,[57,60,64,67]],Fm6:[41,[56,60,62,65]],
 Am7:[45,[55,60,64,67]],Dm7:[38,[53,57,60,62]],G9sus:[43,[53,57,60,62]],G13:[43,[53,57,59,64]],
 A7:[45,[55,61,64,69]],E7:[40,[56,59,62,64]],
 F69:[41,[57,60,62,67]],Bb6:[46,[55,58,62,65]],Bbm6:[46,[55,58,61,65]],Abdim:[44,[56,59,62,65]],
 Gm7:[43,[53,58,62,65]],C9:[36,[52,58,62,67]],G9:[43,[53,57,59,62]],D9:[38,[54,60,64,69]],
 Dm6:[38,[53,57,59,62]],Bb9:[46,[56,60,62,65]]
};
const HEAD='F69|F69|Bb6|Bbm6|Am7|Abdim|';
const opening=[[.5,72,.5],[1,76,.5],[1.5,77,1.5],[4.5,74,.5],[5,72,.5],[5.5,69,1.5],[8.5,70,.5],[9,74,.5],[9.5,77,1.5],[12.5,79,.5],[13,77,.5],[13.5,73,2],[17,72,1],[18,76,1],[19,79,1],[20.5,77,.5],[21,74,.5],[21.5,71,1.5]];
const bridge='Dm7|G9|Dm7|G9|Gm7|Bbm6|Am7 D9|Gm7 C9';
// Each part is [chords, melody, density]. Density 0 rests the drums, 1 is light, 2 is full.
export const SCORE={
 lofi:{bpm:74,swing:.57,parts:{
  a:['Cmaj9|Em7|Fmaj9|Fm6|Cmaj9|Am7|Dm7|G9sus',[[1,76,.5],[1.5,79,.5],[2.5,74,1.5],[5.5,71,.5],[6,74,2],[9,72,.5],[9.5,76,.5],[10.5,69,1.5],[13,68,1],[14,72,2],[17,76,.5],[17.5,79,1],[18.5,83,1.5],[21.5,81,.5],[22,79,1],[23,76,1],[25,77,.5],[25.5,76,.5],[26,74,1],[27,69,1],[29,72,1],[30,74,2]],2],
  a2:['Cmaj9|Em7|Fmaj9|Fm6|Cmaj9|Am7|Dm7|G9sus',[[.5,79,1],[1.5,76,.5],[2,74,2],[6,79,.5],[6.5,76,1.5],[8.5,81,1],[9.5,79,.5],[10,76,2],[13,77,.5],[13.5,74,.5],[14,72,2],[17,71,.5],[17.5,74,.5],[18,76,2],[21,79,.5],[21.5,76,.5],[22,72,2],[25,74,.5],[25.5,77,.5],[26,81,2],[29,79,1],[30,74,2]],2],
  b:['Fmaj9|Em7|Dm7|Cmaj9|Fmaj9|Em7 A7|Dm7|G13',[[0,81,1.5],[1.5,79,.5],[2,76,2],[4,79,1.5],[5.5,74,.5],[6,71,2],[8,77,1.5],[9.5,76,.5],[10,72,2],[12,76,1.5],[13.5,74,.5],[14,67,2],[16,69,.5],[16.5,72,.5],[17,76,1],[18,79,2],[20,79,1],[21,74,1],[22,73,1],[23,76,1],[24,77,1.5],[25.5,74,.5],[26,69,2],[28.5,71,.5],[29,74,.5],[29.5,76,.5],[30,79,2]],2],
  c:['Am7|Am7|Fmaj9|Fmaj9|Dm7|Em7|Fmaj9|G9sus',[[1,72,3],[5,71,1],[6,69,2],[9,76,3],[13,72,1],[14,69,2],[17,74,1],[18,77,2],[21,79,1],[22,74,2],[25,76,1],[26,72,2],[29,74,3]],0],
  rest:['Cmaj9|Em7|Fmaj9|Fm6|Cmaj9|Am7|Dm7|G9sus',[[2.5,79,1.5],[10.5,76,1.5],[18.5,74,1.5],[26.5,77,1.5]],1],
  x:['Am7|Am7|Fmaj9|Em7|Am7|Dm7|E7|Am7',[[1,69,.5],[1.5,72,.5],[2,76,2],[5.5,74,.5],[6,72,2],[9,69,.5],[9.5,72,.5],[10,79,2],[13.5,74,.5],[14,71,2],[17,76,.5],[17.5,79,.5],[18,81,2],[21.5,77,.5],[22,74,2],[25,71,1],[26,68,2],[29,69,3]],2],
  y:['Dm7|Am7|Dm7|Am7|Fmaj9|Em7|E7|E7',[[0,77,1.5],[1.5,74,.5],[2,69,2],[4,76,1.5],[5.5,72,.5],[6,69,2],[8,74,1.5],[9.5,77,.5],[10,81,2],[12,79,1],[13,76,3],[17,72,1],[18,76,2],[21,74,1],[22,79,2],[25,80,1],[26,76,2],[29,74,1],[30,71,2]],2],
  z:['Am7|Am7|Fmaj9|Em7|Am7|Dm7|E7|Am7',[[2,76,2],[10,72,2],[18,79,2],[26,71,2]],1]
 },forms:[['a','a2','b','a','c','b','rest'],['a2','b','rest','a','b','c','a2']],boss:[['x','y','x','z','y','x'],['x','z','y','x','y','z']]},
 jazz:{bpm:116,swing:.64,parts:{
  a:[HEAD+'Gm7|C9',[...opening,[24.5,70,.5],[25,74,.5],[25.5,77,.5],[26,74,2],[28.5,76,.5],[29,74,.5],[29.5,72,1]],2],
  a2:[HEAD+'Gm7 C9|F69',[...opening,[24,70,.5],[24.5,74,.5],[25,77,1],[26,76,.5],[26.5,74,.5],[27,70,1],[28,69,.5],[28.5,72,.5],[29,77,2]],2],
  b:[bridge,[[0,81,1.5],[1.5,77,.5],[2,74,1.5],[4.5,71,.5],[5,74,.5],[5.5,79,2],[8,81,1],[9,77,.5],[9.5,74,1.5],[12.5,76,.5],[13,74,.5],[13.5,71,1.5],[16,70,1],[17,74,.5],[17.5,77,2],[20,82,1],[21,79,1],[22,77,1.5],[24,76,1],[25,72,1],[26,78,1],[27,72,1],[28,74,1],[29,70,1],[30,76,1],[31,79,.5]],2],
  s:[HEAD+'Gm7|C9',[[1,69,.5],[1.5,72,.5],[2,74,.5],[2.5,77,.5],[3,76,.5],[3.5,74,.5],[4,72,1],[5.5,69,.5],[6,67,1.5],[8.5,70,.5],[9,72,.5],[9.5,74,.5],[10,77,.5],[10.5,79,.5],[11,77,1],[12,73,1],[13.5,70,.5],[14,67,1.5],[16.5,72,.5],[17,76,.5],[17.5,79,.5],[18,76,.5],[18.5,72,.5],[19,69,1],[20,68,.5],[20.5,71,.5],[21,74,.5],[21.5,77,1.5],[24,74,.5],[24.5,70,.5],[25,67,1],[26.5,74,.5],[27,70,1],[28,76,.5],[28.5,74,.5],[29,70,.5],[29.5,67,1]],2],
  s2:[HEAD+'Gm7 C9|F69',[[0,77,.5],[1.5,77,.5],[2,74,1],[3.5,72,.5],[4,69,2],[8,74,.5],[9.5,74,.5],[10,77,1],[11.5,79,.5],[12,82,1],[13.5,79,.5],[14,73,1.5],[16,72,.5],[16.5,76,1],[18.5,79,1],[20,77,.5],[20.5,74,.5],[21,71,.5],[21.5,68,1.5],[24,70,.5],[24.5,74,.5],[25,77,.5],[25.5,74,.5],[26,76,.5],[26.5,79,.5],[27,76,.5],[28,77,3]],2],
  b2:[bridge,[[0,74,3],[4,71,1],[5.5,74,2],[8,77,3],[12,79,1],[13.5,76,2],[16,74,1],[17.5,70,2],[20,73,1],[21.5,77,2],[24,76,1.5],[26,78,1.5],[28,79,1.5],[30,76,1.5]],1],
  rest:[HEAD+'Gm7|C9',[[1.5,77,1.5],[9.5,74,1.5],[17.5,72,1.5],[25.5,70,1.5]],1],
  x:['Dm6|Dm6|Bb9|A7|Dm6|Gm7|Bb9 A7|Dm6',[[0,74,.5],[1.5,77,.5],[2,81,1],[4.5,80,.5],[5,79,.5],[5.5,77,.5],[6,74,1.5],[8,74,.5],[9.5,77,.5],[10,80,1],[12.5,79,.5],[13,76,.5],[13.5,73,2],[16,74,.5],[17.5,77,.5],[18,83,1],[20.5,82,.5],[21,79,.5],[21.5,74,1.5],[24,77,1],[25,74,1],[26,73,1],[27,76,1],[28,74,3]],2],
  y:['Gm7|Dm6|Gm7|Dm6|Bb9|Bb9|A7|A7',[[0,70,1],[1.5,74,1.5],[3,79,.5],[4,77,3],[8,74,1],[9.5,79,1.5],[12,81,1],[13.5,77,2],[16,80,1.5],[17.5,77,.5],[18,74,2],[20.5,72,.5],[21,74,.5],[21.5,77,1.5],[24,76,1.5],[25.5,73,1.5],[28.5,73,.5],[29,76,.5],[29.5,79,2]],2],
  z:['Dm6|Dm6|Bb9|A7|Dm6|Gm7|Bb9 A7|Dm6',[[5.5,69,1.5],[13.5,76,1.5],[21.5,77,1.5]],1]
 },forms:[['a','a2','b','a2','s','s2','b2','a2'],['a','s2','b','a2','rest','s','b2','a2']],boss:[['x','x','y','x','z','y','x','z'],['x','z','y','x','x','y','z','x']]}
};

// Instruments. Levels are [volume, stereo position].
const INSTRUMENTS={
 keys:{level:[.165,-.22],make:m=>finish(struck(blank(3.2),0,hz(m),[[1,1,5],[2,.3,2.2],[3,.13,.8],[4,.05,.5],[9,.025,.12]],1,.006),.7,.12)},
 comp:{level:[.155,-.28],make:m=>finish(struck(blank(1.4),0,hz(m),[[1,1,1.3],[2,.45,.7],[3,.2,.4],[5,.05,.2]],1,.004),.7,.1)},
 felt:{level:[.3,.2],make:m=>finish(struck(blank(2.2),0,hz(m),[[1,1,2.6],[2,.18,.8],[3.01,.09,.35],[5.2,.03,.1]],1,.005),.7,.1)},
 vibes:{level:[.25,.22],make:m=>{
  const x=struck(blank(2.3),0,hz(m),[[1,1,2.2],[4,.16,.6],[10,.03,.08]],1,.003);
  for(let i=0;i<x.length;i++)x[i]*=.86+.14*Math.cos(2*Math.PI*4.8*i/RATE);
  return finish(x,.7,.1);
 }},
 bass:{level:[.34,0],make:m=>finish(struck(blank(1.5),0,hz(m),[[1,1,1.9],[2,.55,.8],[3,.28,.45],[4,.1,.25]],1,.006),.7,.08)},
 kick:{level:[.25,0],make:()=>finish(glide(blank(.28),0,.26,120,48,[[1,1],[2,.3]],1,{fall:12,curve:.35}),.8)},
 snare:{level:[.13,.05],make:()=>{const x=blank(.22);hiss(x,0,.2,1900,1500,.9,1,{fall:20});return finish(glide(x,0,.1,210,170,[[1,1]],.5,{fall:26}),.8)}},
 hat:{level:[.032,.34],make:()=>finish(hiss(blank(.07),0,.07,5100,5100,.5,1,{fall:52,attack:.001}),.8)},
 ride:{level:[.036,.34],make:()=>{const x=blank(.5);hiss(x,0,.5,5100,4800,.35,1,{fall:9,attack:.001});return finish(struck(x,0,3120,[[1,.3,.4],[1.34,.22,.3],[1.63,.18,.2]],1,.001),.8,.1)}},
 brush:{level:[.05,-.1],make:()=>finish(hiss(blank(.26),0,.26,2600,3400,1,1,{attack:.07,fall:9}),.8,.08)},
 shaker:{level:[.11,-.3],make:()=>finish(hiss(blank(.08),0,.08,4400,5000,.6,1,{attack:.014,fall:34}),.8)}
};
const PITCHED=['keys','comp','felt','vibes','bass'];
// One recording covers three neighboring notes.
const sampleOf=(name,midi)=>PITCHED.includes(name)?Math.round(midi/3)*3:0;
export const makeSample=(name,midi)=>INSTRUMENTS[name].make(midi);

// Write one pass: sorted {at,name,midi,gain,rate,hold,rush} events in seconds.
export function compose(style,boss=false,pass=0){
 const tune=SCORE[style],forms=boss?tune.boss:tune.forms,form=forms[pass%forms.length];
 const beat=60/tune.bpm,random=dice(pass*7919+(boss?31:1)+style.length*101),events=[];
 const jazz=style==='jazz',lead=jazz?'vibes':'felt',hands=jazz?'comp':'keys';
 // Off-beats lean late. Everything drifts by a few milliseconds.
 const time=b=>{const whole=Math.floor(b),part=b-whole;return (whole+(part<.5?part*2*tune.swing:tune.swing+(part-.5)*2*(1-tune.swing)))*beat};
 const add=(name,b,midi,gain,long=0,late=0,rush=false)=>{
  const root=sampleOf(name,midi),loose=(random()-.5)*.012;
  events.push({at:Math.max(0,time(b)+late+loose),name,midi,gain:gain*(.9+random()*.2),root,rate:root?Math.pow(2,(midi-root)/12):.97+random()*.06,hold:long*beat,rush});
 };
 form.forEach((id,section)=>{
  const [changes,melody,density]=tune.parts[id],start=section*32,bars=changes.split('|').map(b=>b.split(' '));
  const second=form.indexOf(id)<section;
  bars.forEach((bar,n)=>{
   const b=start+n*4,each=4/bar.length,last=n===7;
   bar.forEach((name,j)=>{
    const at=b+j*each,[root,notes]=CHORDS[name];
    const chord=(x,long,gain)=>notes.forEach((m,k)=>add(hands,x,m,gain*(k===3?.85:1),long,k*(jazz?.004:.014)));
    if(jazz){
     // Short answers around the beat, never the same place for long.
     const spot=each===2?[0]:[[0,2.5],[.5,2],[1.5],[1,3.5],[0,1.5]][Math.floor(random()*5)];
     for(const x of spot)chord(at+x,random()<.5?.45:.9,.9);
     const next=CHORDS[(bar[j+1]||bars[(n+1)%8][0])][0],tones=notes.map(m=>{while(m>root+12)m-=12;while(m<root)m+=12;return m}).sort((x,y)=>x-y);
     const step=next>root?-1:1,line=each===2?[root,next+step]:[root,tones[1+Math.floor(random()*2)],tones[2+Math.floor(random()*2)],next+step];
     // Density 1 drops to a two-feel.
     line.forEach((m,k)=>{if(density===2||each===2||k%2===0)add('bass',at+k,m,k?.85:1,density===2?.92:1.8)});
    }else{
     chord(at,each-.3,1);
     if(each===4&&random()<(density===2?.55:.8))chord(at+2.5,1.3,.6);
     add('bass',at,root,1,Math.min(each,2.2));
     if(each===4&&density)add('bass',at+2.5,random()<.6?root:root+7,.8,1.2);
     if(density===2&&random()<.4)add('bass',at+each-.5,root,.5,.4);
    }
   });
   if(density)for(let k=0;k<4;k++){
    const x=b+k;
    if(jazz){
     add('ride',x,0,k%2?1:.8);if(k%2)add('ride',x+.5,0,.6);
     if(k%2)add('brush',x,0,1);
     if(last&&k===3&&density===2)add('snare',x+.5,0,.5);
     if(boss&&k%2===0)add('kick',x,0,.45);
    }else{
     if(k===0||boss&&k===2)add('kick',x,0,1);
     if(k===2&&!boss||boss&&k===1)add('kick',x+.5,0,.8);
     if(k%2&&density===2)add('snare',x,0,last&&k===3?.8:1);
     add('hat',x,0,.9);if(random()<.85)add('hat',x+.5,0,.6);
    }
   }
   // Hidden under the music until a cascade calls for it.
   for(let k=0;k<8;k++)add('shaker',b+k/2,0,k%2?.7:1,0,0,true);
  });
  for(const [at,midi,long] of melody){
   // On a repeat, leave out some of the passing notes.
   if(second&&long<=.5&&random()<.25)continue;
   add(lead,start+at,midi,long>1?1:.86,Math.max(long,.6)+.4);
   if(!jazz&&long>=1)add(lead,start+at+.75,midi,.2,1);
  }
 });
 events.sort((a,b)=>a.at-b.at);
 return {events,length:form.length*32*beat};
}
// The keyboard, lead and bass parts of a score, without touch or timing.
export const chordAt=(style,id,beat)=>{const bar=SCORE[style].parts[id][0].split('|')[Math.floor(beat/4)].split(' ');return CHORDS[bar[Math.floor(beat%4/4*bar.length)]]};
export const levelOf=name=>INSTRUMENTS[name].level;
// The recordings a style needs. A rare extra note is made when it comes up.
export function samplesFor(style){
 const seen=new Map();
 for(const boss of [false,true])for(const pass of [0,1])for(const e of compose(style,boss,pass).events)seen.set(e.name+e.root,[e.name,e.root]);
 return [...seen.values()];
}

const AHEAD=1.6,EVERY=300;
export function createBand(ctx){
 const buffers=new Map(),loading=new Map();
 function recording(name,root){
  const id=name+root;
  if(!buffers.has(id)){
   const data=makeSample(name,root),buffer=ctx.createBuffer(1,data.length,RATE);
   buffer.getChannelData(0).set(data);buffers.set(id,buffer);
  }
  return buffers.get(id);
 }
 // Make one recording at a time so an old phone never misses a frame for long.
 function prepare(style){
  if(!loading.has(style))loading.set(style,(async()=>{
   for(const [name,root] of samplesFor(style)){
    recording(name,root);
    await new Promise(r=>setTimeout(r));
   }
   return true;
  })().catch(e=>{loading.delete(style);throw e}));
  return loading.get(style);
 }
 function start(style,boss,out){
  let song=compose(style,boss),pass=0,next=0,base=0,timer=0,stage=null,resting=true,rushing=0;
  function open(){
   const group=ctx.createGain(),rush=ctx.createGain(),buses={};
   rush.gain.value=rushing>ctx.currentTime?.9:0;rush.connect(group);group.connect(out);
   for(const name of new Set(song.events.map(e=>e.name))){
    const [level,side]=levelOf(name),bus=ctx.createGain();let to=name==='shaker'?rush:group;
    bus.gain.value=level;
    if(ctx.createStereoPanner){const pan=ctx.createStereoPanner();pan.pan.value=side;bus.gain.value*=Math.SQRT2;pan.connect(to);to=pan}
    bus.connect(to);buses[name]=bus;
   }
   stage={group,rush,buses,live:new Set()};
  }
  function close(fade){
   const old=stage;stage=null;if(!old)return;
   const at=ctx.currentTime;old.group.gain.setValueAtTime(1,at);old.group.gain.linearRampToValueAtTime(0,at+fade);
   for(const src of old.live)try{src.stop(at+fade+.05)}catch{}
   setTimeout(()=>old.group.disconnect(),fade*1000+400);
  }
  function put(e,at){
   const src=ctx.createBufferSource(),vol=ctx.createGain(),buffer=recording(e.name,e.root),{live,buses}=stage;
   src.buffer=buffer;src.playbackRate.value=e.rate;vol.gain.value=e.gain;
   let end=at+buffer.duration/e.rate;
   if(e.hold&&at+e.hold+.12<end){end=at+e.hold+.12;vol.gain.setValueAtTime(e.gain,at+e.hold);vol.gain.linearRampToValueAtTime(0,end)}
   src.connect(vol);vol.connect(buses[e.name]);src.start(at);src.stop(end+.02);
   live.add(src);src.onended=()=>{live.delete(src);src.disconnect();vol.disconnect()};
  }
  function tick(){
   clearTimeout(timer);if(resting)return;
   if(typeof document!=='undefined'&&document.hidden)return;
   const now=ctx.currentTime;
   // After a stall, move the music along rather than playing the missed notes at once.
   const late=now+.03-(base+song.events[next].at);if(late>0)base+=late;
   while(base+song.events[next].at<now+AHEAD){
    put(song.events[next],base+song.events[next].at);
    if(++next===song.events.length){base+=song.length;song=compose(style,boss,++pass);next=0}
   }
   timer=setTimeout(tick,EVERY);
  }
  function rest(on){
   if(on===resting)return;
   resting=on;clearTimeout(timer);
   if(on){
    // Come back at the start of the bar that was interrupted.
    const bar=240/SCORE[style].bpm,played=ctx.currentTime-base;
    close(.2);
    if(played<0&&pass>0){song=compose(style,boss,--pass);next=0;base-=song.length}
    const from=Math.max(0,Math.floor((ctx.currentTime-base)/bar)*bar);
    next=song.events.findIndex(e=>e.at>=from-.02);if(next<0)next=0;
    return;
   }
   open();base=ctx.currentTime+.08-song.events[next].at;tick();
  }
  function rush(amount){
   if(!stage)return;
   const at=ctx.currentTime,g=stage.rush.gain;rushing=at+2.2;
   g.cancelScheduledValues(at);g.setValueAtTime(g.value,at);g.linearRampToValueAtTime(amount,at+.12);
   g.setValueAtTime(amount,at+2.2);g.linearRampToValueAtTime(0,at+2.9);
  }
  rest(false);
  return {rest,rush,wake:tick,stop(fade=.5){resting=true;clearTimeout(timer);close(fade)}};
 }
 return {prepare,start};
}
