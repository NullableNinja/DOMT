// Opening something whose thousand levels are not on this device yet, see volumes.mjs. Nearly nobody sees
// this: the volumes around the player are there before the first screen, the next one comes along while they
// play, and after the first visit all of them are kept for offline play. Practice, friends' links and the
// sample pages can jump anywhere, and those ask here first.
import {here,need,LAST} from './volumes.mjs';
export const EVERYTHING=LAST*1000;
// The test room needs every rule there is, so it comes when somebody opens it, or at the start if a test
// was left half played.
export let trials=[],tests=new Map(),newTrial,filterTrials,testRoom,rows;
export async function openTests(){
 await need(EVERYTHING);
 ({trials,tests,newTrial,filterTrials,testRoom,rows}=await import('./testroom.mjs'));
}
if(globalThis.volumesAhead?.tests)await openTests();

// The last level a page or a link shows something of, or 1 if the first thousand is enough.
const ends=(page,{volume,setId,theaterId,bookVolume})=>page==='album'?volume*50+50:page==='storybook'?bookVolume*50+50:page==='showtime'?theaterId*10+10:
 page==='set'?(/^(?:stamps|pips)-(\d+)$/.exec(setId)?.[1]??0)*50+50:1;
export const pageLevel=(page,at)=>Math.max(1,ends(page,at)||1);
export const linkLevel=hash=>globalThis.volumesAhead?.link?.(hash)||1;

// bring(level,go) is false if everything is there, and the caller carries on. Otherwise it is true, the caller
// stops, and go() runs as soon as the volume has arrived, unless the player has gone elsewhere by then.
export function createWaiting({say,where}){
 let turn=0,quiet=0;
 const wait=(job,go)=>{
  const mine=++turn,from=where(),patience=setTimeout(()=>{if(mine===turn)say('Fetching that from the archive…')},350);
  job.then(()=>{if(mine===turn&&where()===from)go()},e=>{if(mine===turn)say(e.stale?'There is a newer version of the game. Reload the page to go on.':'That part is not on this device yet. Connect to the internet and try again.')})
   .finally(()=>clearTimeout(patience));
  return true;
 };
 return {
  bring:(level,go)=>!here(level)&&wait(need(level),go),
  bringTests:go=>!tests.size&&wait(openTests(),go),
  // The next volume, well before the player gets there. After a failure it rests for a minute.
  ahead(highest){
   if(here(highest+60)||Date.now()<quiet)return;
   quiet=Date.now()+60000;need(highest+60).catch(()=>{});
  }
 };
}
