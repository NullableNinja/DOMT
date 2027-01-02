// What each thousand levels brings along: sheets, chapters, Redline's reviews, bonus stages, pace, bosses and
// the code of its rules. A phone fetches a volume when its player comes near, so a longer game does not make
// the start longer. Volumes always arrive in order: whoever has the fifth has the four before it.
//
//   here(level)      is everything there to play and show this level?
//   need(level)      fetches what is missing and waits for it
//   onVolume(f)      calls f for every volume there is, and again for each one that comes later
//
// make-worker.mjs writes dist/volume-2.json and so on. Tests and tools never read those: in Node everything
// comes straight from the source files, see volume-source.mjs. volumes-test.mjs compares the two.
// The first thousand levels are part of the game itself. Number LAST is the long file.
import {INDEX} from './volume-index.mjs';

// globalThis.playAsBrowser lets a test walk the browser's way in Node.
const SOURCE=globalThis.process?.versions?.node&&!globalThis.playAsBrowser?await import('./volume-source.mjs'):null;
const facts=SOURCE?SOURCE.facts:INDEX;
export const fromSource=SOURCE;
export const CAMPAIGN_LENGTH=facts.length,LAST=facts.last;
// The titles are few and short, and the shelf and the album list them all.
export const TITLES=facts.titles;

// Code that a volume brings. The rules of its boards or the drawings on them, and the scenery of its pop-ups, which is fetched on sight.
const RULES={2:()=>import('./benefits-boards.mjs'),3:()=>import('./mailroom.mjs'),4:()=>import('./pressroom.mjs'),5:()=>import('./nighttrain.mjs'),6:()=>import('./millroom.mjs'),7:()=>import('./draftroom.mjs'),[LAST]:async()=>({...await import('./endless-budgets.mjs'),...await import('./fun-budgets.mjs')})};
const SCENERY={3:()=>import('./mail-scenes.mjs'),4:()=>import('./press-scenes.mjs'),5:()=>import('./train-scenes.mjs'),6:()=>import('./mill-scenes.mjs'),7:()=>import('./draft-scenes.mjs')};

export const ON_ITS_WAY='Your level is still on its way. Is the internet connected?';
const volumes=[],listeners=[],coming=new Map();
let reach=1,line=Promise.resolve();
export const volumeOf=level=>Math.min(LAST,Math.max(1,Math.ceil(level/1000)));
export const here=level=>volumeOf(level)<=reach;
export function onVolume(f){volumes.forEach(f);listeners.push(f)}
function add(v){volumes.push(v);reach=v.n;for(const f of listeners)f(v)}

const label=new URL(import.meta.url).search,pause=ms=>new Promise(r=>setTimeout(r,ms));
async function text(n){
 const name='volume-'+n+'.json';
 // The single-file game carries its own.
 if(globalThis.DOMTText)return globalThis.DOMTText(name);
 // index.html asks for the first ones before any module runs.
 // Only once: if that answer was no good, the next try has to ask again.
 const ahead=globalThis.volumesAhead,early=await ahead?.[n]?.catch(()=>'');if(ahead)delete ahead[n];if(early)return early;
 for(let k=0;;k++)try{
  const r=await fetch(new URL(name+label,import.meta.url));
  if(!r.ok)throw new Error('HTTP '+r.status);
  return await r.text();
 }catch(e){if(k===2)throw e;await pause(400*(k+1))}
}
async function fetchVolume(n){
 // The code comes second. Some browsers never ask again for a module that failed once, so there has to be a line.
 const v=JSON.parse(await text(n));
 // A tab that stayed open while a new version came out must not mix the two.
 if(v.of!==facts.of)throw Object.assign(new SyntaxError('Volume '+n+' is from another release'),{stale:true});
 return {...v,n,rules:await RULES[n]?.()};
}
export function need(level){
 const to=volumeOf(level);
 for(let n=reach+1;n<=to;n++)if(!coming.has(n)){
  const p=fetchVolume(n);coming.set(n,p);p.catch(()=>coming.delete(n));
 }
 const parts=[];for(let n=reach+1;n<=to;n++)parts.push([n,coming.get(n)]);
 if(!parts.length)return line;
 return line=line.catch(()=>{}).then(async()=>{for(const [n,p] of parts)if(n>reach)add(await p)});
}
// The cut paper of every volume up to this one, because later ones borrow from earlier ones.
const scenery=new Map();
export const sceneryFor=n=>SOURCE?SOURCE.scenery.filter(x=>x.n<=n).map(x=>x.art):null;
export async function fetchScenery(n){
 const wanted=Object.keys(SCENERY).filter(k=>k<=n);
 await Promise.all(wanted.map(async k=>{if(!scenery.has(k))scenery.set(k,await SCENERY[k]())}));
 return wanted.map(k=>scenery.get(k));
}

if(SOURCE)SOURCE.volumes.forEach(add);
else{
 // index.html looked at the save and says how far to go. Whoever does not say gets everything.
 // Without these the player's own level cannot open, so there is nothing to show until they are here.
 const to=(globalThis.volumesAhead?.to??LAST)*1000;
 while(!here(to))try{await need(to)}catch(e){
  if(e.stale||!globalThis.document)throw e;
  const main=document.getElementById('main');if(main)main.innerHTML='<p role="status" style="padding:3rem 1.5rem;text-align:center">'+ON_ITS_WAY+'</p>';
  await pause(4000);
 }
}
