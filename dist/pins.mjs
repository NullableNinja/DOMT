// Redline's six pins. His weekend battles used to hand them out. Now every fifth day with all
// three goals done brings the next one. A pin won in a battle still counts.
import {fullDays} from './daygoals.mjs';
const DAYS=5,ALL=[0,1,2,3,4,5];
const battles=s=>new Set(Object.entries(s.benefits?.week||{}).filter(([,r])=>r.cleared===3).map(([w])=>w%6));
const open=s=>{const had=battles(s);return ALL.filter(i=>!had.has(i))};
export function pinsWon(s){return new Set([...battles(s),...open(s).slice(0,Math.floor(fullDays(s)/DAYS))])}
export const pinNext=s=>open(s)[Math.floor(fullDays(s)/DAYS)];
export const pinDays=s=>fullDays(s)%DAYS;
