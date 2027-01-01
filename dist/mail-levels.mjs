import {mailPlans} from './mail-budgets.mjs';
// The Mail Room, cases 2,001–3,000. Rule boards open and split each chapter of
// ten, and a boss closes it. Outside bosses, no board asks for more than four rules.
// Keep the central nine squares intact so every rule fits every silhouette.
export const mailCutouts=[
 ['Parcel tag','3579999a9','A string hole sits below a pointed tab.'],
 ['Pillar box','799799979','Two collars pinch a wide post box.'],
 ['Mail sack','d57999997','Two tied corners open into a full sack.'],
 ['Airmail wing','v9999nnll','The sheet tapers along one trailing edge.'],
 ['Sorting rack','99a999a99','Two slots line up in the middle lane.'],
 ['Letter scale','995799977','A flat pan rests on a wide base.'],
 ['Wax stamp','x79999977','A short grip widens into a heavy seal.'],
 ['Postbag','bd9999997','Two straps hang over a deep bag.'],
 ['Trolley','oo99999aa','A raised rail rolls on two wheels.'],
 ['Turnpike','kk9999jjj','One lane enters high and leaves low.'],
 ['Express van','nnv99999d','A sloped hood sits over two wheels.'],
 ['Ferry ticket','9v9w9v9w9','Small notches alternate down both sides.'],
 ['Coin chute','llnv99755','Drops slide from one corner to the slot.'],
 ['Brass scoop','ww7777755','A long edge pours toward a narrow lip.'],
 ['Semaphore','jv99999wk','Two flags point in opposite directions.'],
 ['Lost shelf','9w99v99w9','Three bites break up a full cabinet.'],
 ['Bicycle bell','377999935','A round bell sits on a tiny clamp.'],
 ['Signal box','777999b99','A low window opens above the track.'],
 ['Pigeon loft','3579999q9','Two nesting holes sit under a steep roof.'],
 ['Grand sorting hall','a7999997a','Split doors open at both ends of the hall.']
];
const starters=['fan','row','crane','plane','stamp','col','kite','bomb'];
const list=text=>text==='-'?[]:text.split('+');
// Each rule gets a quiet first board and three short practice boards in its first
// chapter. After that it opens every chapter and shares slot seven with older rules.
export function drawMail(campaign,shapes,page,debuts){
 for(const [k,row] of mailPlans.entries()){
  const [recipe,shape,extra,rule,tier,amount,kinds,colors,seed,moves]=row.split(' ');
  const level=2001+k,slot=k%10,volume=Math.floor(k/50),chapter=Math.floor(k/10)%5;
  if(k%50===0)debuts[level]=shapes[120+volume].id;
  const sheet=page(recipe,shape,+moves,+amount,+colors,extra==='-'?'':extra,+seed);
  sheet.kinds=list(kinds);
  sheet.collection=19+Math.floor(volume/5)+Math.floor(slot/2);
  sheet.collectFoil=recipe==='foil';
  if(rule!=='-')Object.assign(sheet,{fastener:rule,tier:+tier});
  // Giant powers chain through foldgates, so two guardians need more health.
  else if(slot===9)sheet.bossHP=(level===3000?460:310+volume*4+chapter*9)+([2430,2550].includes(level)?190:0);
  else if(['security','foil','strongroom'].includes(recipe))sheet.giftPower='crane';
  else if(slot===3||slot===7)sheet.giftPower=starters[(level+volume)%8];
  campaign.push(sheet);
 }
}
