// The title My badge shows by itself, earned by what somebody did: levels, bosses, wins in a row, weekly
// stories and pets. Worked out from the save each time, so there is nothing to store and nothing to lose.
// Whoever picks another title on the badge keeps that one.
import {comma} from './numbers.mjs';
import {longestStreak} from './ladder.mjs';
import {storyDone} from './caseweek.mjs';
const n3=comma;
// Every list goes up in the same steps, so a 4 among the pets is about as far along as a 4 among the
// levels. The highest step wins, and on a draw the first list here: levels are what everybody has.
export const TRACKS=[
 {at:s=>Object.keys(s.pets?.own||{}).length,say:n=>n===1?'For giving a pet a home':'For giving '+n+' pets a home',want:n=>n+' pets at home',
  steps:[[2,1,'Pet person'],[3,2,'Snack provider'],[4,4,'Lap of honor'],[5,6,'Head of treats'],[6,8,'Leader of the pack'],[7,10,'Everybody’s favorite'],[8,12,'Friend of every pet']]},
 {at:s=>Object.values(s.benefits?.case?.weeks||{}).filter(storyDone).length,say:n=>n===1?'For finishing a weekly story':'For finishing '+n+' weekly stories',want:n=>n+' weekly stories',
  steps:[[2,1,'Curious reader'],[3,2,'Page turner'],[4,4,'Story hunter'],[5,8,'Bookworm'],[6,15,'Chief storyteller'],[7,30,'Walking library'],[8,52,'A year of stories']]},
 {at:longestStreak,say:n=>'For '+n+' wins in a row',want:n=>n+' wins in a row',
  steps:[[2,5,'On a roll'],[3,10,'Glitterball star'],[4,20,'Hard to stop'],[5,35,'Smooth operator'],[6,60,'Never misses'],[7,100,'Perfect hundred'],[8,200,'Out of this world']]},
 {at:s=>Object.keys(s.stars||{}).filter(l=>l%10===0).length,say:n=>'For beating '+n3(n)+' bosses',want:n=>n3(n)+' bosses',
  steps:[[2,5,'Boss spotter'],[3,10,'Case closer'],[4,20,'Boss tamer'],[5,40,'Boss whisperer'],[6,75,'Talk of the top floor'],[7,125,'Nobody’s underling'],[8,200,'Boss of bosses'],[9,350,'Legend of room ten'],[10,700,'Last one standing']]},
 {at:s=>Math.max(0,(s.highest||1)-1),say:n=>'For beating level '+n3(n),want:n=>'level '+n3(n),
  steps:[[1,10,'Junior clerk'],[2,30,'Clerk'],[3,75,'Senior clerk'],[4,150,'Section chief'],[5,300,'Department head'],[6,500,'Floor director'],[7,1000,'Office legend'],[8,1500,'Keeper of the folds'],[9,2500,'Grand archivist'],[10,5000,'Living archive'],[11,10000,'The whole department']]}
];
const START={step:0,name:'New hire',why:'Employee badge'};
export function earnedTitle(s){
 let best=START;
 for(const t of TRACKS){
  const n=t.at(s),x=t.steps.findLast(([,of])=>n>=of);
  if(x&&x[0]>best.step)best={step:x[0],name:x[2],why:t.say(x[1])};
 }
 return best;
}
// The title after this one, by the way that is closest to done.
export function nextTitle(s){
 const now=earnedTitle(s).step;let best=null;
 for(const t of TRACKS){
  const x=t.steps.find(([step])=>step>now);if(!x)continue;
  const part=t.at(s)/x[1];if(!best||part>=best.part)best={part,name:x[2],want:t.want(x[1])};
 }
 return best&&{name:best.name,want:best.want};
}
