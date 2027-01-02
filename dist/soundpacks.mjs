// Sound effect packs. Paper plays the recorded files. Arcade and Soft are made
// here from scratch and keep to one pentatonic scale, C D E G A, so the cues sit
// together and over the Lo-fi and Jazz tracks.
import {blank,struck,glide,hiss,finish,hz} from './synth.mjs';
export const PACKS={
 paper:{name:'Paper',note:'Folds, snips and stamps.'},
 arcade:{name:'Arcade',note:'Bouncy little bleeps.'},
 soft:{name:'Soft',note:'Quiet wooden taps.'}
};
export const packOf=settings=>Object.hasOwn(PACKS,settings.soundPack||'')?settings.soundPack:'paper';
// A chain climbs five notes at a time. Which five depends on the music, so a chain is always
// part of the tune: open is C D E G A, bright swaps the C for a B. docs/sound.md has the list.
const SCALES={open:[0,2,4,7,9],bright:[2,4,7,9,11]};
// The note each pack's plink is made on. Paper's is measured from the recording.
export const NOTE={paper:79,arcade:72,soft:67};
// Short high notes lose strength. This many dB for each semitone keeps a long chain as strong as a short one.
const LIFT={paper:.06,arcade:.17,soft:.22};
export const STEPS=8;
const OFFICE={meadow:'bright',sky:'bright',guardian:'bright'};
export const keyOf=(style='',theme='')=>style==='office'&&OFFICE[theme]||'open';
const rateOf=(pack,midi)=>Math.pow(2,(midi-NOTE[pack])/12);
// It starts at the pack's own note, or the next one up that fits, and tops out instead of getting shrill.
export const climb=(pack,chain=1,key='open')=>degree(pack,Math.max(1,Math.min(STEPS,chain)),key);
// The nth note of the scale, counted from there.
export function degree(pack,n,key='open'){
 for(let midi=NOTE[pack];;midi++)if(SCALES[key].includes(midi%12)&&!--n)return rateOf(pack,midi);
}
export const lift=(pack,rate)=>Math.pow(10,LIFT[pack]*12*Math.log2(rate)/20);
// The cues that play notes of the scale. G and D are in both, so those two never clash.
function tuned(pack,kind,chain,key){
 const plink=(volume,rate,delay=0)=>['plink',volume,rate,delay],G=rateOf(pack,pack==='paper'?79:67),D=G*Math.pow(2,7/12);
 switch(kind){
  case 'match':{const rate=climb(pack,chain,key);return [plink(.46*lift(pack,rate),rate),...pack==='paper'?[['tap',.26,1.2]]:[]]}
  // A copy is traced: one stroke of the pencil, then it is on the page.
  case 'trace':return [['turn',.34,1.5],plink(.3,G,.16),plink(.34,D,.27)];
  // A draft is lost: one short rub of the eraser.
  case 'slip':return [['tear',.17,1.9]];
  // Scribble’s feet: four quick light taps, two and two. The other packs have a sharper tap, so he treads softer there.
  case 'paws':{const k={arcade:.78,soft:.8}[pack]||1;return [[.3,1.72,0],[.24,2.02,.09],[.3,1.72,.25],[.24,2.02,.34]].map(([v,rate,delay])=>['tap',v*k,rate,delay])}
  case 'resolve':return [plink(.24,2*climb(pack,1,key))];
  case 'done':return [['stamp',.83,.8],plink(.4,G,.13),plink(.44,D,.22)];
 }
}

// Pieces landing, one soft tap for a whole wave. More pieces sound heavier: a little louder and deeper.
export function landing(pack,count){
 const weight=Math.min(1,Math.max(0,count-3)/30);
 return ['tap',.17+.17*weight,({paper:.86,arcade:.5,soft:.66}[pack])*(1-.22*weight)];
}

// Arcade: rounded square waves, so it is playful without the sting.
const chip=[[1,1],[3,.26],[5,.1],[7,.04]],round=[[1,1],[2,.22],[3,.08]];
const blip=(out,at,midi,seconds=.1,gain=1,fall=9)=>glide(out,at,seconds,hz(midi),hz(midi),chip,gain,{fall,release:.02});
const arcade={
 tap:()=>finish(glide(blank(.05),0,.05,hz(84),hz(79),round,1,{fall:45})),
 turn:()=>finish(glide(blank(.11),0,.11,hz(67),hz(76),round,1,{fall:12})),
 snap:()=>{const x=blank(.08);glide(x,0,.035,hz(72),hz(72),round,.8,{fall:20});return finish(glide(x,.035,.045,hz(79),hz(79),round,1,{fall:20}))},
 // A quick hop from the octave below gives the match its bounce.
 plink:()=>{const x=blank(.24);glide(x,0,.04,hz(60),hz(72),chip,.7,{release:.008});blip(x,.035,72,.2,1,14);return finish(x)},
 tear:()=>{const x=blank(.16);hiss(x,0,.16,3600,900,.6,1,{fall:20});return finish(glide(x,0,.12,hz(67),hz(48),chip,.35,{fall:16}))},
 pop:()=>{const x=blank(.3);hiss(x,0,.2,1800,300,.8,.7,{fall:18});return finish(glide(x,0,.28,hz(67),hz(36),round,1,{fall:10,curve:.5}))},
 flutter:()=>{const x=blank(.34);[60,67,64,72,69,76,72,79].forEach((m,i)=>blip(x,i*.04,m,.05,.5+i*.06,6));return finish(x)},
 shuffle:()=>{const x=blank(.4);[72,64,69,60,67,76,62,72].forEach((m,i)=>{blip(x,i*.045,m,.04,.6);hiss(x,i*.045,.03,4200,3000,.9,.3,{fall:40,seed:i+1})});return finish(x)},
 stamp:()=>{const x=blank(.22);hiss(x,0,.05,1400,500,.9,.5,{fall:30});return finish(glide(x,0,.2,hz(60),hz(40),chip,1,{fall:13,curve:.4}))},
 celebrate:()=>{const x=blank(.9);[72,76,79,84].forEach((m,i)=>blip(x,i*.07,m,.5,.8,7));return finish(x)},
 invalid:()=>{const x=blank(.24);blip(x,0,57,.08,1,8);glide(x,.1,.12,hz(52),hz(50),chip,1,{fall:9});return finish(x)},
 goal:()=>{const x=blank(.42);blip(x,0,79,.07,.8);blip(x,.07,84,.3,1,9);blip(x,.14,88,.24,.35,10);return finish(x)},
 warning:()=>{const x=blank(.34);blip(x,0,76,.1,1,8);blip(x,.16,76,.15,1,10);return finish(x)},
 attack:()=>{const x=blank(.46);glide(x,0,.4,hz(64),hz(37),chip,1,{fall:5,curve:.7});hiss(x,.04,.3,1500,260,.8,.9,{fall:9});return finish(x)},
 unfold:()=>{const x=blank(.34);[60,64,67,72,76].forEach((m,i)=>blip(x,i*.045,m,.13,.5+i*.12,14));return finish(x)},
 win:()=>{
  const x=blank(1.55);
  [[0,67],[.11,72],[.22,76],[.33,74],[.44,79],[.66,84]].forEach(([at,m],i)=>blip(x,at,m,i===5?.8:.12,1,i===5?4:5));
  for(const m of [72,76,79])glide(x,.66,.8,hz(m),hz(m),round,.34,{fall:4,attack:.01});
  for(const [at,m] of [[.78,88],[.9,91],[1.02,96]])blip(x,at,m,.2,.22,14);
  return finish(x);
 },
 loss:()=>{const x=blank(1);[[0,69],[.17,67],[.34,64]].forEach(([at,m])=>blip(x,at,m,.15,1,5));glide(x,.51,.45,hz(62),hz(57),chip,1,{fall:5,release:.1});return finish(x)}
};

// Soft: wooden bars under a felt mallet. Little sits above 3 kHz.
const wood=[[1,1,.42],[3.93,.3,.13],[9.2,.06,.05]],block=[[1,1,.07],[2.4,.35,.05]];
const bar=(out,at,midi,gain=1)=>struck(out,at,hz(midi),wood,gain,.004);
const knock=(out,at,f,gain=1)=>struck(out,at,f,block,gain,.002);
const soft={
 tap:()=>finish(knock(blank(.09),0,760)),
 turn:()=>{const x=blank(.2);hiss(x,0,.16,500,1100,1.1,.35,{attack:.05,fall:9});return finish(bar(x,.03,67,.6))},
 snap:()=>{const x=blank(.12);knock(x,0,620,.8);return finish(knock(x,.045,780))},
 plink:()=>finish(bar(blank(.44),0,67)),
 tear:()=>{const x=blank(.18);hiss(x,0,.14,1300,600,1.2,.6,{fall:22,attack:.01});return finish(knock(x,.01,420,.7))},
 pop:()=>{const x=blank(.34);glide(x,0,.3,260,120,[[1,1],[2,.35],[3,.12]],1,{fall:11,attack:.006,curve:.5});return finish(bar(x,.015,60,.4))},
 flutter:()=>{const x=blank(.42);hiss(x,0,.4,420,1200,1.1,.35,{attack:.14,fall:3});[60,64,67,69,72].forEach((m,i)=>bar(x,i*.05,m,.28+i*.06));return finish(x,.8,.06)},
 shuffle:()=>{const x=blank(.42);[640,820,560,740,900,600,700].forEach((f,i)=>knock(x,i*.05,f,.7+.3*(i%2)));return finish(x)},
 stamp:()=>{const x=blank(.3);glide(x,0,.26,210,130,[[1,1],[2,.5],[3,.2]],1,{fall:14,attack:.004,curve:.4});return finish(knock(x,0,480,.5))},
 celebrate:()=>{const x=blank(.9);[67,72,76,79].forEach((m,i)=>bar(x,i*.08,m,.8));return finish(x)},
 invalid:()=>{const x=blank(.26);knock(x,0,430);return finish(knock(x,.11,330))},
 goal:()=>{const x=blank(.62);bar(x,0,67,.7);bar(x,.075,72,.85);bar(x,.15,76);return finish(x)},
 warning:()=>{const x=blank(.5);knock(x,0,660);knock(x,.14,660);return finish(bar(x,.14,69,.55))},
 attack:()=>{const x=blank(.55);glide(x,0,.45,220,110,[[1,1],[2,.5],[3,.25],[4,.1]],1,{fall:7,attack:.006,curve:.5});bar(x,.02,57,.6);bar(x,.12,54,.5);return finish(x)},
 unfold:()=>{const x=blank(.6);[60,64,67,72].forEach((m,i)=>bar(x,i*.06,m,.6+i*.12));return finish(x)},
 win:()=>{
  const x=blank(1.75);
  [[0,64],[.13,67],[.26,69],[.39,72],[.58,76],[.77,79]].forEach(([at,m])=>bar(x,at,m,.85));
  for(const m of [60,64,69,72,84])bar(x,1,m,.55);
  return finish(x);
 },
 loss:()=>{const x=blank(1.3);[[0,69],[.2,67],[.4,64],[.66,60]].forEach(([at,m])=>bar(x,at,m,.9));bar(x,.66,57,.6);return finish(x)}
};
export const VOICES={arcade,soft};

// Each cue is a list of [voice, volume, rate, delay]. Cues missing here use the
// Paper arrangement, played with this pack's voice of the same name.
const shared={
 ui:['tap',.28],turn:['turn',.5],swap:['snap',.37],invalid:['invalid',.54],goal:['goal',.57],
 wind:['flutter',.7],portal:['flutter',.7],unfold:['unfold',.68],warning:['warning',.8],
 attack:['attack',.88],win:['win',.77],loss:['loss',.77],shuffle:['shuffle',.64],break:['tear',.55]
};
export function packCue(pack,kind,chain=1,key='open'){
 return tuned(pack,kind,chain,key)||(VOICES[pack]&&shared[kind]?[shared[kind]]:null);
}
// Measured so every pack lands at the loudness of the Paper files. See docs/sound.md.
export const TRIM={
 arcade:{tap:0.28,turn:0.26,snap:0.17,invalid:0.29,plink:0.73,tear:0.35,goal:0.6,flutter:0.34,unfold:0.28,warning:0.22,attack:0.34,win:0.81,loss:0.2,shuffle:0.43,pop:0.6,stamp:0.32,celebrate:0.82},
 soft:{tap:0.44,turn:0.35,snap:0.27,invalid:1.21,plink:1.48,tear:0.58,goal:1.16,flutter:0.53,unfold:0.36,warning:0.61,attack:0.47,win:1.42,loss:0.56,shuffle:0.88,pop:0.6,stamp:0.4,celebrate:1.11}
};
