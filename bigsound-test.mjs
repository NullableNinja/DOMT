// Big moves sound big: matches by size, powers by kind, pairs in layers, never a wall of noise.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {PACKS,NOTE,packCue,degree,climb} from './dist/soundpacks.mjs';
import {bornIn,shapeOf,shapeNotes,madeNotes,powerNotes,newsNotes,duckFor,inKey} from './dist/bigsound.mjs';
import {impactPlan} from './dist/impact.mjs';
import {beside} from './dist/points.mjs';
import {skillStrip,drain,paperOf} from './dist/skill-open.mjs';
import {makeLevel,move} from './dist/engine.mjs';
import {COMP} from './dist/office.mjs';
const SCALE={open:[0,2,4,7,9],bright:[2,4,7,9,11]},packs=Object.keys(PACKS),keys=['open','bright'],text=n=>n.map(x=>x.join()).join(' ');
const each=f=>{for(const pack of packs)for(const key of keys)f(pack,key,pack+' '+key)};
const sane=(notes,label,pack,key)=>{for(const [name,volume,rate,at=0] of notes){
 assert(volume>0&&volume<=1&&rate>.3&&rate<5&&at>=0&&at<1.6,label+' '+name);
 if(name==='plink'){const m=NOTE[pack]+12*Math.log2(rate);assert(Math.abs(m-Math.round(m))<1e-6&&SCALE[key].includes(Math.round(m)%12),label+' note '+m);assert(m<=101,label+' is shrill '+m)}
}};
// Real matches: three, four, a corner and five all differ, and so does every power at its birth.
const board=pat=>{
 const s=makeLevel(12);s.goals=[{kind:'color',total:900,done:0,c:3}];s.mask.fill(true);s.obstacles.fill(null);s.seams=[];
 for(let r=0;r<s.n;r++)for(let c=0;c<s.n;c++)s.tiles[r*s.n+c]={c:(c+r*2)%3+1,p:null};
 for(const [r,c] of pat)s.tiles[r*s.n+c]={c:0,p:null};
 return s;
};
const real={three:[[4,1],[4,2],[3,3]],four:[[4,1],[4,2],[3,3],[4,4]],five:[[4,1],[4,2],[3,3],[4,4],[4,5]],corner:[[4,1],[4,2],[3,3],[5,3],[6,3]]};
const waves={};
for(const [shape,pat] of Object.entries(real)){
 const s=board(pat),n=s.n,res=move(s,3*n+3,4*n+3);assert(res.valid,shape);
 const frame=waves[shape]=res.frames.find(f=>f.kind==='clear'),born=bornIn(frame,s);
 assert.equal(shapeOf(born),shape);assert.equal(born.length,shape==='three'?0:1);
}
each((pack,key,label)=>{
 const heard=new Set();
 for(const shape of ['three','four','corner','five','six'])for(const chain of [1,5,8,20]){
  const notes=[...packCue(pack,'match',chain,key),...shapeNotes(pack,key,shape,chain)];sane(notes,label+' '+shape,pack,key);
  if(chain===1)heard.add(text(notes));
  const plinks=notes.filter(n=>n[0]==='plink').length;
  if(shape==='four')assert.equal(plinks,2);if(shape==='five')assert.equal(plinks,3);
  if(shape==='corner')assert(notes.some(n=>n[0]==='plink'&&n[2]===climb(pack,Math.min(8,chain),key)/2));
 }
 assert.equal(heard.size,5);
 const made=['row','plane','bomb','kite','stamp','fan','crane','prism'].map(p=>madeNotes(pack,key,[p]));
 made.forEach(n=>{sane(n,label+' made',pack,key);assert(n.length<=3&&n.every(x=>x[3]>=.1))});
 assert.equal(new Set(made.map(text)).size,8);
 const weight=n=>n.reduce((sum,x)=>sum+x[1],0);assert(made.every((n,i)=>i===7||weight(n)<weight(made[7])),'Super Confetti is the grandest');
 const news=['coin','buy','gift','ready','praise','filed','skill'].map(k=>newsNotes(pack,key,k));
 news.forEach(n=>sane(n,label+' news',pack,key));assert.equal(new Set(news.map(text)).size,7);
 assert.equal(newsNotes(pack,key,'goal'),null);
 const ticks=newsNotes(pack,key,'coin',14);assert.equal(ticks.length,3);assert(ticks.every((t,i)=>!i||t[2]>ticks[i-1][2]&&t[3]>ticks[i-1][3]));
 assert.equal(newsNotes(pack,key,'coin',1).length,1);
});
assert.equal(inKey('paper','flutter',.78,'open'),.78);assert.equal(inKey('arcade','flutter',.78,'open'),1);assert.equal(inKey('arcade','flutter',1.2,'bright'),1.5);
// Every pair, straight from the engine.
const kinds=['row','col','bomb','prism','plane','crane'],table=[],loud=n=>n.reduce((s,x)=>s+x[1],0);let most=0;
for(const p of kinds)for(const q of kinds){
 const s=board([]),n=s.n,a=4*n+3;s.tiles[a].p=p;s.tiles[a+1].p=q;
 const frame=move(s,a,a+1).frames.find(f=>f.kind==='clear'),plan=impactPlan(frame,n),ev=frame.powerFX;
 each((pack,key,label)=>{
  const notes=powerNotes(pack,key,ev,plan,true);sane(notes,label+' '+p+'+'+q,pack,key);most=Math.max(most,notes.length);
  assert(notes.length<=14,p+'+'+q+' starts '+notes.length);
  const solo=board([]);solo.tiles[a].p=p;const f=move(solo,a,a).frames.find(f=>f.kind==='clear');
  assert(loud(notes)>loud(powerNotes(pack,key,f.powerFX,impactPlan(f,n),true)),p+'+'+q+' is more than '+p);
  assert(powerNotes(pack,key,ev,plan,false).every(x=>x[3]<.4),'calm has no long tail');
  if(pack==='paper'&&key==='open')table.push({pair:p+'+'+q,notes:notes.length,loud:loud(notes),tears:notes.filter(x=>x[0]==='tear')});
 });
 assert(duckFor(ev));
}
assert(table.every(x=>x.pair==='prism+prism'||x.loud<table.find(y=>y.pair==='prism+prism').loud),'two Super Confetti are the biggest');
const volley=table.find(x=>x.pair==='row+prism').tears;assert(volley.length>=5,'a volley, not one rocket');
assert(volley.every((x,i)=>!i||x[1]>volley[i-1][1]&&x[3]>=volley[i-1][3]+.044),'it swells');
assert.equal(duckFor([{type:'row'}]),null);

// The player: a stand-in for Web Audio counts what really starts and what sounds together.
let clock=0;const begun=[],param=()=>({value:1,cancelScheduledValues(){},setValueAtTime(){},linearRampToValueAtTime(){}}),box=()=>({gain:param(),connect(){},disconnect(){},threshold:{},knee:{},ratio:{}});
const secs={turn:.7,tap:.26,tear:.73,snap:.6,plink:.7,pop:1.28,flutter:.84,shuffle:.68,stamp:.89,celebrate:2.66};
globalThis.document={hidden:false,addEventListener(){}};
globalThis.window={addEventListener(){},AudioContext:class{state='running';destination={};get currentTime(){return clock}createGain(){return box()}createDynamicsCompressor(){return box()}async decodeAudioData(n){return {duration:secs[n]||1,name:n}}resume(){return Promise.resolve()}
 createBufferSource(){return {playbackRate:{value:1},connect(){},start(at=clock){if(secs[this.buffer.name])begun.push({at,to:at+this.buffer.duration/this.playbackRate.value,name:this.buffer.name})},stop(){}}}}};
globalThis.fetch=async u=>({ok:true,arrayBuffer:async()=>String(u).match(/(\w+)\.mp3/)[1]});
const {createAudio,MOST}=await import('./dist/audio.mjs');
const music=createAudio(()=>({sound:true,music:false,soundVolume:80,musicVolume:0}),m=>assert.fail(m));music.unlock();
const settle=async()=>{for(let i=0;i<20;i++)await Promise.resolve();await new Promise(r=>setTimeout(r))};await settle();
const together=()=>Math.max(...begun.map(x=>begun.filter(y=>y.at<=x.at&&y.to>x.at).length));
// The worst moment: a storm, its match, a hundred coins, a goal, praise, then four waves 0.4 s apart.
const storm=board([]),sa=4*storm.n+3;storm.tiles[sa].p=storm.tiles[sa+1].p='prism';
const big=move(storm,sa,sa+1).frames.find(f=>f.kind==='clear');
music.powers(big.powerFX,true,impactPlan(big,storm.n));await settle();const first=begun.length;
music.match({...waves.five,chain:1},null);music.cue('coin',99);music.cue('break');music.cue('goal');music.cue('praise');await settle();
for(let k=2;k<6;k++){clock+=.4;music.match({...waves.five,chain:k},null);music.cue('coin',9);music.cue('break');music.cue('goal');await settle()}
assert(begun.length>25);assert(together()<=MOST,'voices at once: '+together());
const peakTogether=together(),starts=begun.length;
// The same cue twice in one moment is heard once.
clock+=9;begun.length=0;music.cue('ui');music.cue('ui');await settle();assert.equal(begun.length,1);
// A match in Payday: the note and light ticks, no goal cue.
clock+=9;begun.length=0;for(let k=1;k<5;k++){music.match({...waves.three,chain:k},null);music.cue('coin',3);await settle();clock+=.45}
const pay=begun.length;assert(pay<=16);assert(!begun.some(x=>x.name==='stamp'));

// Slips stand beside a match and cover neither the burst nor the new power.
const w=43,at=(r,c)=>({x:c*w+w/2,y:r*w+w/2,w}),field={width:9*w,height:9*w};
for(const [name,cells] of Object.entries({row:[1,2,3].map(c=>at(4,c)),top:[1,2,3].map(c=>at(0,c)),col:[3,4,5,6].map(r=>at(r,8)),corner:[at(4,1),at(4,2),at(4,3),at(5,3),at(6,3)],tall:[0,1,2,3,4].map(r=>at(r,0))})){
 const s=beside(cells,cells.slice(-1),field);
 assert(s.x>=40&&s.x<=field.width-40&&s.y>=15&&s.y<=field.height-15,name);
 for(const c of cells)assert(Math.abs(s.x-c.x)>=40+w/2-2||Math.abs(s.y-c.y)>=15+w/2-5,name+' covers a piece');
}
// One opening for all the coworkers, in their own color, and the bar empties with it.
assert(COMP.every((_,i)=>/^#\w{6}$/.test(paperOf(i))));
const nine={n:9,mask:Array(81).fill(1),obstacles:[],partner:1,once:true},strip=skillStrip(nine,'<i>face</i>',0,'hue-rotate(200deg)');
assert.match(strip,/Fire line/);assert.match(strip,/so-strip low/);assert.match(strip,/--so:#c62828;--so-dye:hue-rotate\(200deg\)/);assert(!/strip low|so-dye/.test(skillStrip(nine,'',80)));
// Light letters can be read on every coworker's paper.
const light=c=>{const [r,g,b]=[1,3,5].map(k=>parseInt(c.slice(k,k+2),16)/255).map(v=>v<.04045?v/12.92:((v+.055)/1.055)**2.4);return .2126*r+.7152*g+.0722*b};
for(const i of COMP.keys())assert((light('#fff6e2')+.05)/(light(paperOf(i))+.05)>3.5,COMP[i].name);
const part={style:{}},label={textContent:''},classes=new Set(['dk-mate','full','active']);
drain({classList:{remove:(...c)=>c.forEach(x=>classes.delete(x)),add:c=>classes.add(c)},querySelector:q=>q==='b'?label:part},{partner:1,once:true});
assert.equal(part.style.transform,'scaleX(0)');assert.equal(label.textContent,'Fire line');assert(!classes.has('full'));
// `goal` means a goal, or the end of a game. Coins, purchases, praise and gifts have their own sound.
const app=readFileSync(new URL('dist/app.mjs',import.meta.url),'utf8');
for(const line of app.split('\n').filter(l=>l.includes("sound('goal')")))assert(!/save\.coins|toast\('\+|buy|claim|praise|ready\(/i.test(line),line.slice(0,120));
// One power, one picture.
const fx=readFileSync(new URL('dist/effects.mjs',import.meta.url),'utf8');
assert.match(fx,/'pf-born'/);assert.equal(app.match(/handOver\(/g).length,2);assert.match(app,/\['clear','fall'\]\.includes\(frame\.kind\)\?'born'/);
console.log('36 pairs layer up to '+most+' starts. At the worst moment '+starts+' sounds start ('+first+' at once from the powers) and '+peakTogether+' sound together. Payday: '+pay+' starts in four waves.');
