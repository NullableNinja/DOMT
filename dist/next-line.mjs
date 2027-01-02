// One true line about what comes next, on the sheet after a first win. The first line in LINES
// that has something to say is used. To add one, put a function in the list, most special first.
// Rules: it must be true of the very next level or win, it names what the player will get or meet,
// and it never hurries anyone. Say nothing about a rule the player has not met yet.
import {BOSSES} from './office.mjs';
import {CAMPAIGN_LENGTH} from './level-catalog.mjs';
import {toolFor,chaptersDone} from './progress.mjs';
import {isOpen} from './schedule.mjs';
import {toughPay} from './tough.mjs';
import {nextStop} from './stops.mjs';
import {doorLine} from './door-lines.mjs';
import {whoAt} from './boss-order.mjs';

const TOOLS={cut:'Scissors',cross:'Crosscut',prism:'Confetti'};
// The tool the world pays after this many more wins, if it has not been paid already.
const toolIn=(s,wins)=>{
 if(s.highest>CAMPAIGN_LENGTH||!isOpen(s,'tools'))return '';
 const world=Math.floor((s.highest-1)/10),n=chaptersDone(s,world)+wins;
 return !s.milestones?.[world+'-'+n]&&TOOLS[toolFor(s.highest+wins-1,n)]||'';
};
const bossName=s=>BOSSES[whoAt(s,s.highest)].name;
export const LINES=[
 (s,stop)=>stop.kind==='bonus'?stop.rush?'Rush Hour next. Skip it if you like.':stop.rescue?'Somebody needs a hand. Skip it if you like.':'Bonus case next. Skip it if you like.':'',
 (s,stop)=>stop.kind==='payday'?'Payday next. Six free moves.':'',
 s=>s.highest%10===0?bossName(s)+' is behind the next door.':'',
 s=>toolIn(s,1)&&'Next win: free '+toolIn(s,1)+'.',
 s=>toughPay(s.highest)?'Tough file next. First win pays +'+toughPay(s.highest)+'.':'',
 s=>toolIn(s,2)&&'Two more wins bring free '+toolIn(s,2)+'.',
 s=>s.highest%10===8?'Three more wins finish this picture.':'',
 s=>doorLine(s.highest,whoAt(s,Math.ceil(s.highest/10)*10))
];
// Only for the numbered levels. Past the last one the sheet has its own words.
export function nextLine(s){
 if(!(s.highest>1&&s.highest<=CAMPAIGN_LENGTH))return '';
 const stop=nextStop(s);
 for(const say of LINES){const line=say(s,stop);if(line)return line}
 return '';
}
