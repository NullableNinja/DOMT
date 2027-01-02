import {trainPlans,trainReady} from './train-budgets.mjs';
import {readSheet} from './press-levels.mjs';
// The Night Train, cases 4,001–5,000. Rule boards open and split each chapter of ten,
// and a boss closes it. Outside bosses, no board asks for more than four rules.
// Keep the central nine squares intact so every rule fits every silhouette.
export const trainCutouts=[
 ['Sleeping car','999999pp9','A long body over two pairs of wheels.'],
 ['Top bunk','n99999999','Somebody has left the ladder out.'],
 ['Night cap','3579999kk','It droops a little to the right.'],
 ['Ticket punch','f9999999g','Two neat holes, in opposite corners.'],
 ['Dining car','9a99999a9','A window at each end and a table for everyone.'],
 ['Water tower','799997555','A wide tank on a narrow frame.'],
 ['Signal lamp','x57999975','A hood, a round glass and a short post.'],
 ['Cow catcher','777999995','It narrows at the front, to be polite to cows.'],
 ['Level crossing','d9999999d','Two gates, one road, no cars.'],
 ['Driver’s cab','jjj999999','The roof stops short so that somebody can lean out.'],
 ['Empty coat','ee9999777','Two shoulders, and nobody in them.'],
 ['Station clock','z57999975','It hangs from two hooks and is nearly right.'],
 ['Platform bench','bb9999999','Two posts and a very long seat.'],
 ['Luggage rack','9999999dd','Everything hangs from the bottom rail.'],
 ['Coal tender','b99999999','It is heaped up at both ends.'],
 ['Whistle','799999lll','One long note, and then the handle.'],
 ['Tunnel mouth','579999bbb','A round roof over two rails.'],
 ['Toast rack','pp9999999','Two slots at the top. Both are empty.'],
 ['Snow plow','mk9999999','It leans into the weather.'],
 ['End of the line','9999999ps','The rails stop and the buffers begin.']
];
export const readPlan=(row,k)=>readSheet(row,k,4001);
// Each rule gets a quiet first board and three short practice boards in its first
// chapter. After that it opens every chapter and shares slot seven with older rules.
export function drawTrain(campaign,debuts,shapes){
 if(!trainReady)return;
 for(const [k,row] of trainPlans.entries()){
  if(k%50===0)debuts[4001+k]=shapes.find(s=>s.name===trainCutouts[k/50][0]).id;
  campaign.push(readPlan(row,k));
 }
}
