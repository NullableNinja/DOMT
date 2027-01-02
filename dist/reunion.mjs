// One line on the opening card for an old rule that has been away for a while.
import {AWAY} from './arrivals.mjs';
import {boardRules,pageRules,bossRules,seenKey} from './curriculum.mjs';
import {CAMPAIGN,RECIPE_BY_ID} from './level-catalog.mjs';
import {BOSSES} from './office.mjs';
import {lesson} from './training.mjs';
import {mayStay} from './engine.mjs';
// Most first sentences say enough. These need a better one, or a plainer name.
const LINES={
 bubble:'Each pop hits everything next door.',tape:'Match beside the tape to free the piece.',mailbox:'Match beside it to fire a rocket along its row.',
 cargo:['Parcels','Match below a parcel to lower it to its exit.'],seams:['Stitches','Match beside a stitch to cut it.'],frost:'Match on it twice to thaw the piece.',
 current:['Moving strip','It carries its pieces one step after every move.'],wind:['Turning board','Pieces fall a new way after every third move.'],
 elementseal:'Match its element beside it, or hit it with a power-up.',copier:'Match beside it twice for two planes.',glue:'Match on it to free the piece.',restore:['Repairs','Match through the green to spread it.'],portals:['Foldgates','Pieces fall in one gate and out of the other.'],
 flap:'Match beside the gate twice to open it.',lanyard:'Match on or beside it twice.',staple:'Match on it twice.',press:'Match beside it three times before it stamps more ink.',
 clock:'Match on or beside it before it gains a layer.',scorch:'Match on or beside it before it spreads.',overtime:'Match on it twice within three moves.',blackout:'Match on it before it stains the row.',
 crease:'Match on it twice before it folds back.',shutter:'Match beside it twice while it is open.',shredder:'Match beside it twice before it drops more scraps.',magnet:'Match on it twice. It pulls in its own color.',
 receipt:'Collect seven of its color, or hit it with a power.'
};
const meets=(level,rule)=>{
 const p=CAMPAIGN[level-1];
 return pageRules(p.set?p:{...p,set:Object.fromEntries((p.types||RECIPE_BY_ID[p.recipe].types).map(t=>[t,1]))},RECIPE_BY_ID[p.recipe]).includes(rule)||
  level%10===0&&bossRules((level/10-1)%BOSSES.length,[300,1000,2000,3000,4000,5000,6000].includes(level),p.tactic).includes(rule);
};
// Levels since the campaign last used this rule, or 0 if it never has.
export function away(level,rule){
 for(let l=level-1;l>0;l--)if(meets(l,rule))return level-l;
 return 0;
}
// Said once, on the first board that holds more obstacles than it asks for. After that the count is enough.
export function choiceNote(s,seen){
 const g=s.goals.find(x=>x.kind==='obstacles');
 return g&&!seen.spare&&mayStay(s)?['<b>Your pick</b> Any '+g.total+' will do. The rest can stay.']:[];
}
export function returnNote(s,seen){
 if(s.boss!==null||s.custom||s.variant||!CAMPAIGN[s.level-1])return [];
 const back=[...boardRules(s)].filter(r=>seen[seenKey(r)]).map(r=>({r,n:away(s.level,r)})).filter(x=>x.n>=AWAY).sort((a,b)=>b.n-a.n)[0];
 // Obstacles that nobody asked for. Worth saying the first few times.
 if(!back)return s.level<=40&&s.obstacles.some(Boolean)&&!s.obstacles.some(o=>o?.goal)?['<b>Colors only today.</b> You can leave the obstacles alone.']:[];
 const [title,rule]=lesson(seenKey(back.r)),own=LINES[back.r],[name,text]=Array.isArray(own)?own:[title,own||rule.match(/^.*?[.!?](?= |$)/)[0]];
 return ['<b>'+name+' again</b> '+text];
}
