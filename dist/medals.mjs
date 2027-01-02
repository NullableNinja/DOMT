// The one list of medals. The first sixteen pay coins when they are won and are kept in save.medals.
// The last three come from courier trips. They pay nothing and are read from the trips themselves,
// so whoever earned one has it, and no save needs to know about them.
import {BADGES} from './progress.mjs';
const staff=s=>s.benefits?.staff||{},trips=s=>Object.values(staff(s).field||{});
const looks=s=>{let n=0;for(let x=staff(s).seasons||0;x;x>>=1)n+=x&1;return n};
export const TRIPS=[
 ['Keys to the office','Finish a first trip',s=>trips(s).reduce((a,b)=>a+b,0),1],
 ['Career courier','Promote one chief envoy',s=>Math.max(0,...trips(s)),10],
 ['All-weather fox','Collect all four seasonal looks',looks,4]
];
export const MEDALS=[...BADGES,...TRIPS];
// The set's reward asks for these and nothing more.
export const PAYING=BADGES.length;
export const isTrip=i=>i>=PAYING;
export const hasMedal=(s,i)=>isTrip(i)?MEDALS[i][2](s)>=MEDALS[i][3]:!!s.medals?.[i];
export const medalCount=s=>MEDALS.filter((_,i)=>hasMedal(s,i)).length;
export const medalSteps=(s,i)=>[Math.min(MEDALS[i][3],MEDALS[i][2](s)),MEDALS[i][3]];
