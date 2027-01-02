// Two numbers a level brings besides its sheet: how long it usually takes, and what its boss gets on top of the
// sheet because of the marks. They are measured into pace.mjs and boss-budgets.mjs and arrive with the volumes.
import {onVolume,fromSource} from './volumes.mjs';
import {first as written} from './level-sheets.mjs';
const first=fromSource?.first||written,pace=[...first.pace],tuned={...first.bosses};
onVolume(v=>{(v.pace||[]).forEach((n,k)=>{pace[(v.n-1)*1000+k]=n});Object.assign(tuned,v.bosses)});
// Median seconds, or undefined past the campaign.
export const paceOf=level=>pace[level-1];
// Extra health and moves. Bosses nobody has fitted get shares of their own.
export const bossTune=(level,hp,moves)=>tuned[level]||[Math.round(hp*first.later[0]),Math.round(moves*first.later[1])];
