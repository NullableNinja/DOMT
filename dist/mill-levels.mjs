import {millPlans,millReady} from './mill-budgets.mjs';
import {readSheet} from './press-levels.mjs';
// The Mill, cases 5,001–6,000. Rule boards open and split each chapter of ten, and a
// boss closes it. Outside bosses, no board asks for more than four rules.
// Keep the central nine squares intact so every rule fits every silhouette.
export const millCutouts=[
 ['Water wheel','5d999997d','Paddles all the way round and four gaps for the wet.'],
 ['Millpond','355799999','It is deepest just before the bank.'],
 ['Mill race','nnn999ooo','The water comes in high on the left and goes out low on the right.'],
 ['Apron','557999999','A narrow bib over a wide, sensible skirt.'],
 ['Sluice gate','9d9999a9a','Two rails with a board that slides between them.'],
 ['Pulp vat','c99999977','Open at the top, with a handle at each side.'],
 ['Wooden ladle','lln9993xx','A deep bowl and a long way down.'],
 ['Drying rack','9a9999aca','Five pegs and room for one more sock.'],
 ['Wellington','lnn999999','One boot. It is always the left one.'],
 ['Stepping stones','aavwvwvaa','Somebody small has been across here.'],
 ['The dam','999999531','Widest where it has been added to.'],
 ['Returns tray','c9999999b','In at the top, out at the bottom, sooner or later.'],
 ['Pencil stub','135799999','There is still a little left in it.'],
 ['Stuck drawer','999999b9b','It opens if you lift and say please.'],
 ['Wool patch','9v9v9w9w9','Darned by someone with a great many arms.'],
 ['Rope ladder','b7b999b7b','Hold on with everything and go up one at a time.'],
 ['Two desks','c9b999b9c','The line down the middle has gates in it.'],
 ['Keystone','999797775','Take this one out and mind your tail.'],
 ['First leak','799799779','It has found the three weakest places.'],
 ['Crossword grid','v9w999v9w','Two hares started it from opposite ends.']
];
export const readPlan=(row,k)=>readSheet(row,k,5001);
// The volume needs 5,000 cases in front of it. Where an earlier volume has not shipped
// yet, its levels keep the long file’s own sheets, board for board.
export function drawMill(campaign,debuts,shapes,longPage){
 if(!millReady)return;
 while(campaign.length<5000)campaign.push({...longPage(campaign.length+1),filed:true});
 for(const [k,row] of millPlans.entries()){
  if(k%50===0)debuts[5001+k]=shapes.find(s=>s.name===millCutouts[k/50][0]).id;
  campaign.push(readPlan(row,k));
 }
}
