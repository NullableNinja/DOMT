// How much news one visit may bring. After an update nothing introduces itself before the first level is over.
// From then on one thing a visit, whatever it is about. What has to wait comes with the next visit.
// A feature whose own level has just been reached is no backlog: new players meet those one by one, at the
// distance schedule.mjs keeps. Every other card asks free() first and says took() when it is shown.
// Far along almost every level has a note of its own, and that note goes first. So now and then a piece of news
// takes its place, at most on every second visit, and the note waits for the next board with the same thing.
// docs/whats-open-when.md has the order.
import {slot} from './people.mjs';
const KEY=slot('unfolded-visit-v1');
// A tab that lay in the background this long is a new visit.
const AWAY=4*3600000;
// This many levels after its own, a feature is part of the backlog of an older player.
const LATE=10;
const EVERY=2;
export const backlog=(f,highest)=>!!f&&highest>f.at+LATE;
export function createVisit({version,highest,store,now=Date.now,key=KEY}){
 const disk=()=>store||globalThis.localStorage,mine=version.split('.').slice(0,2).join('.');
 let told=false,ended=false,left=0,fresh=false,since=EVERY;
 const note=()=>{fresh=false;try{disk().setItem(key,mine+' '+since)}catch{}};
 // since: visits begun since news last took the place of a note.
 const begin=()=>{told=ended=false;since=Math.min(EVERY,since+1);if(!fresh)note()};
 try{const [was,n='']=(disk().getItem(key)||'').split(' ');fresh=was!==mine;if(!fresh){if(/^\d$/.test(n))since=+n;begin()}}catch{}
 if(highest<=1)note();
 return {
  // May something introduce itself now?
  free:()=>!fresh&&!told,
  took(instead=false){told=true;if(instead){since=0;note()}},
  // May it even take the place of a level's own note?
  over:()=>!fresh&&!told&&since>=EVERY,
  // May something old and small come up, like a medal from weeks ago? Only after a level, and only on a visit
  // that has nothing else to say.
  quiet:()=>ended&&!fresh&&!told,
  // A level, a bonus stage or a room has ended, won or lost.
  played(){ended=true;if(fresh)note()},
  // The page went out of sight, or came back.
  hidden(){left=now()},
  back(){if(left&&now()-left>=AWAY)begin();left=0},
  get fresh(){return fresh}
 };
}
