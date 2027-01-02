// Opening something whose thousand levels are not on this device yet, see volumes.mjs. Nearly nobody sees
// this: the volumes around the player are there before the first screen, the next one comes along while they
// play, and after the first visit all of them are kept for offline play. Practice, friends' links and the
// sample pages can jump anywhere, and those ask here first.
import {here,need,LAST,ON_ITS_WAY} from './volumes.mjs';
import {roomsHere,fetchRooms} from './hq-door.mjs';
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
// stops, and go() runs as soon as the volume has arrived. Until then it says so and keeps trying, for as long as
// the player stays where they are. `where` names that place, `arrived` hears that a volume came along quietly.
export function createWaiting({say,where,arrived=()=>{},pause=ms=>new Promise(r=>setTimeout(r,ms))}){
 let turn=0,quiet=0;
 const wait=(job,go,late=ON_ITS_WAY)=>{
  const mine=++turn,from=where(),stays=()=>mine===turn&&where()===from,patience=setTimeout(()=>{if(stays())say('Fetching that from the archive…')},350);
  (async()=>{
   // Two minutes at most. Nobody wants a level to open by itself long after they asked for it.
   for(const until=Date.now()+120000;stays();await pause(4000))try{await job();clearTimeout(patience);if(stays())go();return}
   catch(e){
    clearTimeout(patience);if(!stays())return;
    say(e.stale?'There is a newer version of the game. Reload the page to go on.':late);
    if(e.stale||Date.now()>until)return;
   }
  })();
  return true;
 };
 return {
  bring:(level,go)=>!here(level)&&wait(()=>need(level),go),
  bringRooms:go=>!roomsHere()&&wait(fetchRooms,go,'HQ is still on its way. Is the internet connected?'),
  bringTests:go=>!tests.size&&wait(openTests,go),
  // The next volume, well before the player gets there. After a failure it rests for a minute.
  ahead(highest){
   if(here(highest+60)||Date.now()<quiet)return;
   quiet=Date.now()+60000;
   // The first screen goes first.
   pause(2000).then(()=>need(highest+60)).then(()=>arrived(highest),()=>{});
  }
 };
}
