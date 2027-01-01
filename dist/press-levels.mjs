import {pressPlans,pressReady} from './press-budgets.mjs';
// The Print Shop, cases 3,001–4,000. Rule boards open and split each chapter of ten,
// and a boss closes it. Outside bosses, no board asks for more than four rules.
// Keep the central nine squares intact so every rule fits every silhouette.
export const pressCutouts=[
 ['Front page','999999977','A broad sheet with its bottom corners turned in.'],
 ['Composing stick','lln999999','A long rail with a stop that slides along it.'],
 ['Ink drum','379999973','A round drum, widest where the ink sits.'],
 ['Newsboy cap','57999999k','A soft crown leans over its own peak.'],
 ['Type case','aa9999aaa','Shallow drawers open above and below the shelf.'],
 ['Hand press','x57999b99','A tall screw stands over the bed.'],
 ['Drying line','999999ddd','Three sheets hang from one long wire.'],
 ['Inky thumb','3579999nn','A thumb comes down a little to the left.'],
 ['Proof sheet','v9v9w9w9v','Nibbled margins change sides halfway down.'],
 ['Late edition','ooo999999','The headline starts two columns in.'],
 ['Smudge’s lantern','z5799997x','A ring, a wide glass and a narrow foot.'],
 ['Ink spill','jn9999wok','It started top left and did not stay there.'],
 ['Galley tray','9d99999d9','Thumb holes at both ends, for carrying it level.'],
 ['Wooden type','bb9999999','Two notches show which way is up.'],
 ['Dog ear','jnv999999','One corner has been folded down to mark the place.'],
 ['Masthead','999999777','A proud title over a plain column.'],
 ['Cellar hatch','9a999997a','It lifts from the middle at both ends.'],
 ['Cutting table','bb9999bbb','Four sturdy legs and a flat top.'],
 ['Last column','977999775','What is left when the margins close in.'],
 ['Folding carriage','799999pd9','Windows, a step and somewhere to put your feet.']
];
const starters=['plane','fan','col','crane','row','stamp','bomb','kite'];
const list=text=>text==='-'?[]:text.split('+');
export const readPlan=(row,k)=>readSheet(row,k,3001);
// A written-out case as a sheet for the engine. Later volumes start from another level.
export function readSheet(row,k,from){
 const [recipe,shape,extra,rule,tier,amount,types,size,collect,collection,cover,colors,seed,moves]=row.split(' ');
 const level=from+k,slot=k%10,sheet={recipe,shape,moves:+moves||30,amount:+amount,colors:+colors,extra:extra==='-'?'':extra,seed:+seed,
  types:list(types),collect:+collect,collection:+collection,cover:cover/100};
 if(rule!=='-')Object.assign(sheet,{fastener:rule,tier:+tier,size:+size});
 else if(slot===9)sheet.bossHP=+size;
 else if(['security','foil','strongroom'].includes(recipe))sheet.giftPower='crane';
 else if(slot===3||slot===7)sheet.giftPower=starters[(level+Math.floor(k/50))%8];
 return sheet;
}
// Each rule gets a quiet first board and three short practice boards in its first
// chapter. After that it opens every chapter and shares slot seven with older rules.
export function drawPress(campaign,debuts,shapes){
 if(!pressReady)return;
 for(const [k,row] of pressPlans.entries()){
  if(k%50===0)debuts[3001+k]=shapes.find(s=>s.name===pressCutouts[k/50][0]).id;
  campaign.push(readPlan(row,k));
 }
}
