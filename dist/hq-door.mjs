// The way into Headquarters. Its rooms are four modules full of drawings. Nobody sees them before the first
// world is done, so somebody who is new, maybe on a slow line, does not wait for them: they come along
// quietly behind the first screen. Everybody else has them before the first screen, like every other module,
// see `ahead` in make-worker.mjs. Either way HQ opens at once.
let hq=null,coming=null,quiet=0;
// From this level on they belong to the start. World 1 ends with level 10.
export const ROOMS_FROM=9;
export const roomsHere=()=>!!hq;
const fetched=()=>import('./hq.mjs').then(m=>{hq=m},e=>{coming=null;throw e});
export const fetchRooms=()=>coming??=fetched();
// After a failure it rests for a minute.
export function roomsAhead(arrived=()=>{}){
 if(hq||Date.now()<quiet)return;
 quiet=Date.now()+60000;setTimeout(()=>fetchRooms().then(arrived,()=>{}),2000);
}
// In Node, and in the single-file game, which has everything in it, there is nothing to wait for.
if(!(globalThis.volumesAhead?.far<ROOMS_FROM))await fetchRooms().catch(()=>{});

// A page that only shows a piece of the office goes without until the rooms are there.
export const spotFace=w=>hq?.spotFace(w)??'';
export const mapPiece=(s,w)=>hq?.mapPiece(s,w)??'';
export const worldSpot=(s,i)=>hq?.worldSpot(s,i)??-1;
export const spotOffer=w=>hq?.spotOffer(w)??'';
// These are only used behind the door, see bringRooms() in waiting.mjs.
export const openOffice=(...x)=>hq.openOffice(...x);
export const headquarters=(...x)=>hq.headquarters(...x);
export const officeAct=(...x)=>hq.officeAct(...x);
export const officeFloor=()=>hq.officeFloor();
export const floorsCard=s=>hq.floorsCard(s);
export const hotspot=(...x)=>hq.hotspot(...x);
export const findReady=(...x)=>hq.findReady(...x);
export const swipeOffice=(...x)=>hq.swipeOffice(...x);
