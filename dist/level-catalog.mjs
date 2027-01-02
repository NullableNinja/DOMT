import {silhouettes,longPlanner} from './long-file.mjs';
import {orderRecipes} from './fun-file.mjs';
import {soloRecipes} from './curriculum.mjs';
import {sceneRecipes} from './scenes.mjs';
import {readSheets,openSheets} from './level-sheets.mjs';
import {CAMPAIGN_LENGTH,onVolume,here,fromSource} from './volumes.mjs';
export {CAMPAIGN_LENGTH};
// Layouts are original authored cut-paper silhouettes. Procedural recipes populate them.
const make=(id,name,rows,description)=>({id,name,n:rows.length,rows,mask:rows.join('').split('').map(x=>x==='1'),description});
export const SHAPES=[
 make('pocket','Pocket square',['111111','111111','111111','111111','111111','111111'],'Compact 6 × 6 field.'),
 make('postcard','Postcard',Array(7).fill('1111111'),'A little more room to unfold.'),
 make('full-sheet','Full sheet',Array(8).fill('11111111'),'The classic 8 × 8 field.'),
 make('folio','Large folio',Array(9).fill('111111111'),'A generous 9 × 9 field for long rockets.'),
 make('corner-cut','Cut corners',['01111110','11111111','11111111','11111111','11111111','11111111','11111111','01111110'],'Chamfered edges leave fewer corner swaps.'),
 make('diamond','Paper diamond',['00111100','01111110','11111111','11111111','11111111','11111111','01111110','00111100'],'Narrow ends favor targeted tools.'),
 make('hourglass','Hourglass',['11111111','11111111','01111110','00111100','00111100','01111110','11111111','11111111'],'A narrow central neck.'),
 make('arch','Archway',['00111100','01111110','11111111','11111111','11100111','11100111','11100111','11100111'],'Two legs joined by an upper arch.'),
 make('shelves','Two shelves',['11111111','11111111','11111111','00000000','00000000','11111111','11111111','11111111'],'Two separated horizontal chambers.'),
 make('double-page','Open book',['111101111','111101111','111101111','111111111','111111111','111111111','111101111','111101111','111101111'],'Two sides connected at the spine.'),
 make('ribbon','Ribbon lanes',['11100111','11100111','11111111','11111111','11111111','11111111','11100111','11100111'],'Narrow columns feed a central playing field.'),
 make('compass','Compass rose',['00111100','00111100','11111111','11111111','11111111','11111111','00111100','00111100'],'Four arms share a center.'),
 make('ticket','Notched ticket',['11111111','11111111','01111110','11111111','11111111','01111110','11111111','11111111'],'Notches interrupt edge movement.'),
 make('window','Window cutout',['11111111','11111111','11111111','11100111','11100111','11111111','11111111','11111111'],'A window divides long matches.'),
 make('stagger','Staggered windows',['11111111','11111111','11001111','11001111','11110011','11110011','11111111','11111111'],'Two cutouts create separate drop segments.'),
 make('cliffs','Stepped cliffs',['111111000','111111000','111111100','111111110','111111111','011111111','001111111','000111111','000111111'],'Uneven stair-step edges.'),
 make('arrowhead','Arrowhead',['00110000','00111000','11111100','11111110','11111111','11111110','11111100','00111000'],'A broad, pointed silhouette.'),
 make('keyhole','Keyhole',['00111100','01111110','11111111','11111111','01111110','00111100','00111100','00111100'],'A spacious crown and narrow stem.'),
 make('quadrants','Four postcards',['111101111','111101111','111101111','111101111','000000000','111101111','111101111','111101111','111101111'],'Four independent chambers.'),
 make('bridge','Paper bridge',['111000111','111000111','111000111','111111111','111111111','111111111','111000111','111000111','111000111'],'Two tall columns joined by a horizontal span.'),
 make('butterfold','Butterfold',['111000111','111101111','111111111','011111110','011111110','011111110','111111111','111101111','111000111'],'Wing-shaped room geometry.'),
 make('islets','Floating islets',['11101111','11101111','11101111','11111111','11111111','11110111','11110111','11110111'],'Separated strips meet at a central crossing.'),
 make('envelope','Open envelope',['01111110','00111100','01111110','11111111','11111111','11111111','11111111','11111111'],'A triangular folded top leads to a wide base.'),
 make('accordion','Accordion',['111111000','111111000','111111111','111111111','000111111','000111111','111111111','111111111','111111000'],'Interleaved wide and narrow bands.'),
 make('ring','Paper wreath',['011111110','111111111','111111111','111000111','111000111','111000111','111111111','111111111','011111110'],'A deep hole creates four paths.'),
 make('shore','Shoreline',['1111111','1111110','1111111','0111111','0111111','1111110','1111111'],'A small asymmetrical field.'),
 make('heartfold','Heartfold',['011000110','111101111','111111111','111111111','111111111','011111110','001111100','000111000','000010000'],'A heart-like paper cutout.'),
 make('crescent','Crescent',['001111110','011111110','111111000','111100000','111100000','111100000','111111000','011111110','001111110'],'A sweeping arc around a deep void.'),
 make('fold-margin','Folded margin',Array(8).fill('11111111'),'A hidden pocket can unfold into the board.'),
 make('long-bookmark','Bookmark',['001111100','001111100','001111100','001111100','001111100','001111100','001111100','001111100','001111100'],'A tall narrow 5 × 9 playable strip.')
];
// Office die-cuts. A digit marks the width of a centred run, a letter cuts out
// a window or offsets the run. All patterns fit one nine-by-nine board.
const stencils={
 a:'111101111',b:'111000111',c:'110000011',d:'011101110',e:'011000110',
 f:'111011111',g:'111110111',h:'111001111',i:'111100111',
 j:'111111000',k:'000111111',l:'111110000',m:'000011111',
 n:'111111100',o:'001111111',p:'110111011',q:'111010111',
 r:'111101110',s:'011101111',t:'111000000',u:'000000111',
 v:'111111110',w:'011111111',x:'001111100',y:'011010110',z:'001000100'
};
function dieCut(name,pattern,description){
 const rows=[...pattern].map(key=>stencils[key]||'1'.repeat(+key).padStart((9+Number(key))/2,'0').padEnd(9,'0'));
 return make(name.toLowerCase().replaceAll(' ','-').replaceAll('’',''),name,rows,description);
}
SHAPES.push(...[
 ['Key tag','3577a9975','Around the punch hole, plan a diagonal approach.'],
 ['Cuff link','a99955599','Two wide flats share a slender cuff.'],
 ['Mittens','dd9999975','A pair of fingers shelter a wide palm.'],
 ['Coat rack','555999bba','A coat rail feeds two lower stacks.'],
 ['Spool','999555559','A five-cell core separates the flanges.'],
 ['Left sock','jjjjjvv99','Most drops feed the left foot.'],
 ['Return chute','nnnv9wooo','A generous diagonal slide.'],
 ['Cloakroom','bbb999ddd','Six pockets ring a horizontal hall.'],
 ['Coin slot','799aaa997','A narrow slot splits the center.'],
 ['Credit slip','7v99w9997','Wide lanes with staggered corners.'],
 ['Abacus','999ppp999','Two narrow rods interrupt horizontal chains.'],
 ['Open safe','999b5b999','A narrow dial floats in the vault door.'],
 ['Punch card','pp99999pp','Four holes shorten the side lanes.'],
 ['Time card','999f9g999','Two dots interrupt a broad field.'],
 ['Bank vault','bb99999bb','Two deep slots divide the edges.'],
 ['Tax bracket','jnnj9kooo','Two brackets meet at the audit line.'],
 ['Coffee mug','nnnvvggvn','The handle wraps around a small hole.'],
 ['Notice board','999999bbb','Two legs hold up the widest field.'],
 ['Paper clip','7d999adaa','Thread the two openings together.'],
 ['Bow tie','bbda9adbb','Narrow tails close in at the knot.'],
 ['Water cooler','557775999','A broad base catches falling pieces.'],
 ['Staff lift','ddaddaddd','Two slim lift shafts carry separate matches.'],
 ['Necktie','755357775','A narrow knot houses the longest vertical strips.'],
 ['Bean bag','357999997','An off-center curve leaves room for long runs.'],
 ['Tall stacks','ppa999app','Little towers flank the reading desk.'],
 ['Card index','lno999onl','Filed cards create a tapered staircase.'],
 ['Inbox','aaa999999','Two deep inlets join at a broad base.'],
 ['Outbox','999999aaa','Preserve matches on both sides at the foot.'],
 ['Book stand','dadd99977','Twin rows of books sit above joined shelves.'],
 ['Dust jacket','www999vvv','Overhanging corners create staggered drop lanes.'],
 ['Bookworm','jjv9wkook','The worm cuts a crooked track.'],
 ['Binding press','9b99999b9','Two narrow openings block long vertical runs.'],
 ['Modem','dd9999999','Two antennas rise over a solid case.'],
 ['Mouse pad','577999775','A roomy center narrows toward both ends.'],
 ['Server rack','999ddd999','Slots split the central power supply.'],
 ['Paper bug','dd7p9p7dd','The wings leave narrow gaps between the legs.'],
 ['Cable tray','nm79997lo','Lines from both sides route through the middle.'],
 ['Cloud drive','5a9999775','Cloud banks grow wider along the center.'],
 ['Power plug','eee999755','Two prongs emerge from the plug.'],
 ['Cooling fan','ljwr9svom','Four offset blades meet at a broad hub.'],
 ['Podium','999777555','Raise a point on the podium.'],
 ['Blotter','a9v999w9a','Find clean corners on a ragged desk pad.'],
 ['Letterhead','7999a7777','An upper crest sits over a narrow form.'],
 ['Paper gavel','nnn555777','A heavy left edge meets a centered handle.'],
 ['Board table','577999975','A curved table has one end wider than the other.'],
 ['Red carpet','997755577','Two steps lead up to the wider landing.'],
 ['Chair back','777779bbb','Two legs hold the seat in place.'],
 ['Crown','pqa999777','Three points taper toward a solid band.']
].map(row=>dieCut(...row)));
// Case files 301–1000. Each fifty-case volume has a signature silhouette.
SHAPES.push(...[
 ['Unclaimed umbrella','57999q355','A wide canopy feeds a central handle.'],
 ['Coin purse','d77799997','Two clasps sit above a round purse.'],
 ['Lunch pail','5d7999999','A short handle joins the top of the box.'],
 ['Archive trunk','77aaaa999','A key slot splits the upper chamber.'],
 ['Power button','535pqp975','A central switch interrupts a round rim.'],
 ['Board bell','355777997','The desk bell flares at the base.'],
 ['Lost mitten','57777vvn5','A thumb reaches out to one side.'],
 ['Cash register','5557799a9','Two till drawers sit below the register.'],
 ['Time badge','5a9777779','A lanyard slot opens over the badge.'],
 ['Paper lantern','579a9a975','Two ventilation slits interrupt a lantern.'],
 ['Headphones','579dddbaa','A curved band joins two earpieces.'],
 ['Director seal','5799997dd','A broad crest divides into twin ribbons.'],
 ['Clock tower','3577d7779','A clock window splits the tower.'],
 ['Hour hand','357975555','A pointed hand leads down to a long stem.'],
 ['Hourglass stand','997535799','The sand flows through a narrow neck.'],
 ['Alarm clock','dd579997d','Two bells crown the alarm.'],
 ['Mail cart','55999aa9d','A handle draws two trays on wheels.'],
 ['Open notebook','aa9a99aa9','Interruptions mark the notebook spine.'],
 ['File folder','llv999999','An index tab extends above the files.'],
 ['Rubber stamp','575339999','A narrow grip meets a broad stamp.'],
 ['Hour wheel','579b5b975','Two windows divide the clock face.'],
 ['Twin desks','999bb9bbb','Two legs share a single long counter.']
].map(row=>dieCut(...row)));
// The long file's own cutouts stay out of the numbered catalog above.
export const LONG_SHAPES=silhouettes.map(row=>dieCut(...row));
export const SHAPE_BY_ID=Object.fromEntries([...SHAPES,...LONG_SHAPES].map(o=>[o.id,o]));
const recipe=(id,name,description,shapes,types,feature,moves,amount)=>({id,name,description,shapes,types,feature,moves,amount});
export const RECIPES=[
 recipe('first','First Fold','A simple collection puzzle. Learn the elemental pieces.',['pocket','postcard','full-sheet'],[],'collect',24,0),
 recipe('walls','Cardboard Breakthrough','Break solid walls to open space and expose new drops.',['full-sheet','corner-cut','arch','cliffs'],['crate','corrugated'],'obstacles',30,7),
 recipe('slime','Slime & Shine','Two direct hits clear every sticky paper layer.',['postcard','diamond','ticket','window'],['slime','laminate'],'obstacles',30,8),
 recipe('windows','Ink-stained Windows','Clear stains in interrupted columns and isolated pockets.',['window','stagger','ring','hourglass'],['ink','laminate','wax'],'obstacles',32,9),
 recipe('seams','Stitchwork','Tear stitched boundaries by clearing pieces that touch them.',['full-sheet','double-page','bridge','ribbon'],['ribbon','staple'],'seams',32,4),
 recipe('fold','The Hidden Fold','Break a paper gate to unfold a hidden playable pocket.',['fold-margin','full-sheet','folio'],['envelope','slime'],'fold',31,4),
 recipe('delivery','Letter Delivery','Guide paper parcels through clear lanes to the exits.',['keyhole','full-sheet','ribbon','long-bookmark'],['crate','glue'],'cargo',35,4),
 recipe('workshop','Special Workshop','Power-only seals and surprise tool parcels reward clever combinations.',['full-sheet','compass','folio','corner-cut'],['foil','cache','laminate'],'obstacles',36,8),
 recipe('wind','Wind Tunnel','Gravity rotates every three moves, rewriting your opportunities.',['compass','diamond','butterfold','shore'],['slime','ink'],'wind',33,5),
 recipe('press','Stamping Press','Stop the presses before they fill the board with fresh ink.',['full-sheet','cliffs','arch','folio'],['press','ink','crate'],'press',36,6),
 recipe('restore','Restore the Page','Repair torn backing by matching across restored paper.',['full-sheet','diamond','ring','heartfold'],['ink','slime'],'restore',36,4),
 recipe('portals','The Foldgate','Linked entrances and exits transfer falling pieces between chambers.',['shelves','quadrants','double-page','islets'],['glue','envelope'],'portals',35,5),
 recipe('current','Scrap Current','A moving paper strip carries pieces forward after every move.',['window','full-sheet','folio','corner-cut'],['slime','ribbon'],'current',34,6),
 recipe('chromatic','Element Seals','Match the displayed element beside the seal, or use a tool.',['full-sheet','corner-cut','compass','heartfold'],['elementseal','colorlock'],'obstacles',37,6),
 recipe('shutters','Shutter Gallery','Shutters open on alternating turns. Plan your next hit.',['arch','ribbon','double-page','envelope'],['shutter','corrugated','ink'],'obstacles',36,6),
 recipe('frost','Frozen Edges','Frozen and stapled pieces stay anchored until matched.',['diamond','shore','crescent','stagger'],['frost','staple','glue'],'obstacles',35,8),
 recipe('creases','Stubborn Creases','Creases slowly recover if left alone. Keep the pressure on.',['hourglass','ring','accordion','bridge'],['crease','ribbon','slime'],'obstacles',37,7),
 recipe('pods','Seed Pod Rescue','Open pods and escort their paper parcels to a delivery exit.',['full-sheet','keyhole','folio','long-bookmark'],['pod','cocoon','crate'],'cargo',37,4),
 recipe('scorch','Scorched Paper','Fire spreads periodically if you ignore it. Clear the source.',['cliffs','arrowhead','compass','crescent'],['scorch','corrugated','foil'],'spread',37,6),
 recipe('mixed','Patchwork Puzzle','Several obstacle families overlap, requiring a change of tactics.',['stagger','heartfold','butterfold','bridge','accordion'],['slime','envelope','foil','shutter','colorlock','cache'],'obstacles',38,10),
 recipe('archive','Archive Lockdown','Collect elements globally to release locks while clearing walls.',['quadrants','double-page','arch','ring'],['colorlock','corrugated','envelope'],'obstacles',38,8),
 recipe('foil','Foil Foundry','Power-ups are essential to dismantle reinforced seals.',['compass','full-sheet','arrowhead','folio'],['foil','foil','cache','corrugated'],'obstacles',38,10),
 recipe('storm','Shifting Scrap Storm','Alternating gravity plus press obstacles disrupts the field.',['butterfold','accordion','cliffs','diamond'],['press','slime','elementseal'],'wind',39,6),
 recipe('rescue','Ribbon Rescue','Deliver mail while tearing restrictive stitched boundaries.',['keyhole','full-sheet','long-bookmark','bridge'],['glue','staple','envelope'],'cargo-seams',39,5)
];
// Office fixtures enter with one new rule at a time, then return in mixed jobs.
const jobs=[
 ['cashbox','Cash Advance','Break safes from the next tile to buy extra turns.','safe crate','obstacles'],
 ['expense','Expense Report','Collect the marked colors to cancel receipts.','receipt safe','obstacles'],
 ['payday','Pay Day','Clear payroll slips for extra points while balancing the till.','payroll receipt ink','obstacles'],
 ['double','Double Entry','Strike carbon paper twice to duplicate the next color.','carbon payroll','obstacles'],
 ['audit','Spot Check','Power through audits or work around the file.','audit receipt safe','obstacles'],
 ['strongroom','Strongroom','Build power-ups to crack the vaults.','vault cache safe laminate','obstacles'],
 ['meeting','Meeting Notes','Match on memos and use the extra time to open the room.','memo staple','obstacles'],
 ['namebadges','Visitors Pass','Clear locked lanyards from the side or directly.','lanyard memo','seams'],
 ['teatime','Tea Break','Burst bubbles to hit neighboring obstacles.','bubble laminate slime','obstacles'],
 ['legal','Binding Clause','Clear on the contracts for a decisive hit.','contract lanyard memo','obstacles'],
 ['timeclock','Clock In','Target the time clocks before they add a layer.','clock contract bubble','obstacles'],
 ['spotlight','Employee Spotlight','Light up the spotlight to reveal a Paper Popper.','spotlight clock lanyard','current'],
 ['retrieval','File Retrieval','Hit archive boxes from their left or right sides.','archivebox memo wax ink','obstacles'],
 ['drawers','Locked Drawers','Use powers to deal extra damage to cabinets.','cabinet archivebox memo bubble','obstacles'],
 ['papertrail','Paper Trail','Remove paperwork to wipe out ink across the row.','paperwork ink ink wax','obstacles'],
 ['shredding','Document Disposal','Remove shredders before more scraps appear.','shredder paperwork bubble ink','obstacles'],
 ['tapes','Repair Kit','Work beside the tape to release the piece underneath.','tape paperwork ribbon','obstacles'],
 ['appeal','Appeal Hearing','Use a cascade to lift both layers of a docket.','docket clock paperwork','obstacles'],
 ['repair','Power Outage','Fix the blackout before it can spread fresh stains.','blackout ink memo','obstacles'],
 ['magnetic','Magnetic Media','Line up a match near the magnets.','magnet tape ink','wind'],
 ['duplicate','Copy Queue','Break copiers to launch two paper planes.','copier tape blackout','obstacles'],
 ['desks','Desk Duty','Strike desks from above or below. Powers hit any side.','desk memo bubble glue','obstacles'],
 ['mailrun','Outgoing Mail','Open mailboxes to start rocket launches.','mailbox receipt lanyard','obstacles'],
 ['late','After Hours','Finish overtime before it regains a layer.','overtime mailbox clock','obstacles'],
 ['auditwind','Flying Receipts','Follow the receipts as the wind blows through the accounts.','receipt audit bubble memo','wind'],
 ['airmail','Mail Sorting','Clear the mailbox before dispatching your parcels.','mailbox memo lanyard','cargo'],
 ['allhands','All Hands','Use spotlights and bubbles to keep hands off the clock.','spotlight bubble clock tape','seams'],
 ['interview','Hiring Freeze','Melt frozen contracts in a shifting queue.','frost contract memo lanyard','current'],
 ['news','Breaking News','Turn the copy room back into working print.','copier ink paperwork shredder','restore'],
 ['network','Local Network','Route fresh pieces through the link and remove outages.','blackout magnet memo','portals'],
 ['security','Security Sweep','Unlock the vaults and clear the president’s desk.','vault desk spotlight safe','obstacles'],
 ['finalaudit','Final Audit','Match the receipts and fold through the last audit.','receipt audit docket payroll','seams']
];
RECIPES.push(...jobs.map(([id,name,description,types,feature],i)=>
 recipe(id,name,description,[SHAPES[30+i].id,SHAPES[46+i].id,'full-sheet','folio'],types.split(' '),feature,37,7)
));
// Orientation cases isolate a new rule before a later job combines it.
RECIPES.push(
 recipe('droplets','First Spill','Clear pieces directly over each slime patch twice.',['postcard'],['slime'],'obstacles',20,3),
 recipe('blot','Ink Practice','Match once on each stain to clean the ink.',['postcard'],['ink'],'obstacles',20,4),
 recipe('packing','Unpacking','Match alongside the crates to remove them.',['full-sheet'],['crate'],'obstacles',20,4),
 recipe('thread','Loose Thread','Clear a match touching each stitch.',['full-sheet'],[],'seams',22,0),
 recipe('post','First Post','Match below the parcel to deliver it.',['postcard'],[],'cargo',22,0),
 recipe('unlock','Locked Pocket','Match beside the paper gate twice to open it.',['fold-margin'],[],'fold',22,0),
 recipe('seal','Foil Practice','Use a rocket or another power on the foil.',['postcard'],['foil'],'obstacles',22,2)
);
// Recipes of later volumes go here, in front of the solo boards.
RECIPES.push(...[...soloRecipes,...sceneRecipes].map(row=>recipe(...row)));
// Color orders only appear on the long file's own sheets, so the board lab leaves them out.
export const RECIPE_BY_ID=Object.fromEntries([...RECIPES,...orderRecipes.map(([id,name,rule])=>recipe(id,name,rule,['full-sheet'],[],'collect',24,0))].map(o=>[o.id,o]));
// Journey sheets are authored as a sequence. Seed offsets let us certify one board
// without changing the layout of any other level or any Board Laboratory seed.
const page=(recipe,shape,moves,amount,colors=6,extra='',seed=0)=>({recipe,shape,moves,amount,colors,extra,seed});
const gifts=['kite','fan','stamp','crane'];
// Endless boards begin their count after the first office, 300 levels.
const FIRST_RUN=300;
// Each column of ten post-story levels has a distinct rhythm. The pools are
// disjoint, so a player never sees a repeated scenario before the next battle.
// Deliveries always stay vertical and use just seams as a possible extra rule.
const rotations=[
 ['walls','slime','windows','cashbox','payday','meeting','teatime'],
 ['fold','shutters','expense','double','legal','tapes','repair'],
 ['wind','current','portals','magnetic','spotlight','network','interview'],
 ['delivery','pods','rescue','airmail'],
 ['chromatic','workshop','audit','timeclock','retrieval','drawers'],
 ['restore','creases','seams','news','namebadges','allhands'],
 ['archive','press','frost','papertrail','shredding','appeal'],
 ['scorch','foil','duplicate','mailrun','strongroom','desks'],
 ['mixed','storm','security','finalaudit','auditwind','late']
];
const bossStages=[
 ['first',['full-sheet','butterfold','cliffs','double-page'],['seams','current','portals']],
 ['seams',['diamond','arch','ticket','envelope'],['current','portals']],
 ['wind',['bridge','folio','ring','compass'],['seams','current','portals']],
 ['current',['full-sheet','ring','butterfold','ticket'],['wind','portals','seams']],
 ['press',['quadrants','cliffs','arch','folio'],['current','wind','seams']]
];
function roll(level,variant,k,mod){
 let x=(Math.imul(level,0x85ebca6b)+Math.imul(variant,0x27d4eb2d)+Math.imul(k,0x165667b1))>>>0;
 x=Math.imul(x^(x>>>16),0x45d9f3b);
 return ((x^(x>>>16))>>>0)%mod;
}
export function endlessPage(level,variant=0){
 const cycle=Math.floor((level-1-FIRST_RUN)/10),slot=(level-1)%10;
 const tier=Math.min(3,Math.floor(cycle/5));
 const pick=(items,k)=>items[roll(level,variant,k,items.length)];
 if(slot===9){
  const [recipe,layouts,extras]=bossStages[(level/10-1)%bossStages.length];
  const shape=pick(layouts,1),extra=pick(extras,2);
  const colors=shape==='quadrants'||roll(level,variant,3,4)===0?5:6;
  return {...page(recipe,shape,29+Number(colors===6)*3,recipe==='first'?0:4+tier,colors,extra),
   bossHP:275+tier*12+roll(level,variant,4,21)};
 }
 const pool=rotations[slot],recipe=pool[(cycle+variant+slot)%pool.length];
 const base=RECIPE_BY_ID[recipe],shape=pick(base.shapes,5);
 const narrow=['quadrants','arrowhead','long-bookmark','keyhole','shelves','crescent','shore','hourglass'].includes(shape);
 const colors=slot<2||slot===3||narrow||(slot===5&&['creases','seams'].includes(recipe))||roll(level,variant,6,5)===0?5:6;
 let extra='';
 if(slot===3){
  if(recipe!=='rescue'&&cycle%2)extra='seams';
 }else if(slot>=2||slot===1&&tier>0){
  let features=['current','wind','portals','seams','restore'].filter(f=>f!==base.feature);
  // Keep portals and moving strips apart. A repair must start on a
  // connected sheet, with no inaccessible chamber across a cutout.
  if(base.feature==='fold')features=['wind','seams','restore'];
  if(base.feature==='current')features=['wind','seams','restore'];
  if(base.feature==='portals')features=['wind','seams','restore'];
  if(base.feature==='restore')features=['wind','current','portals','seams'];
  if(base.feature==='seams')features=['wind','current','portals','restore'];
  if(['quadrants','shelves'].includes(shape))features=features.filter(f=>f!=='restore');
  extra=pick(features,7);
 }
 const amount=Math.min(12,Math.max(base.types.length,[5,5,6,4,7,7,7,8,9][slot]+(slot>=4?Math.min(2,tier):0)));
 const moves=[24,25,27,31,28,29,29,30,30][slot]+Number(narrow)*3+Number(colors===6)*2+(recipe==='archive'?3:0)+(recipe==='desks'||base.feature==='restore'&&extra==='seams'?2:0);
 const dividedRestore=recipe==='restore'&&shape==='ring'&&extra==='portals';
 const giftPower=recipe==='strongroom'||recipe==='mixed'||dividedRestore?'crane':slot===4||slot===7||slot===8?pick(gifts,8):null;
 return {...page(recipe,shape,moves,amount,colors,extra),collection:16+slot+tier,collectFoil:recipe==='foil',giftPower};
}
// Every numbered sheet, in order. The browser reads them, and has as many as its volumes reach.
// Tests and tools draw them, see catalog-draw.mjs.
export const CAMPAIGN=[],CLASSIC=[],NEW_LAYOUTS={};
let planner;
// Tuned cases past the campaign. Variants and Overtime keep the older procedural stream.
export const longPage=level=>(planner??=longPlanner([...SHAPES.slice(0,120),...LONG_SHAPES],RECIPE_BY_ID,page))(level);
// True where the long file deals: past the campaign, or in a gap one volume left open.
export const onLongFile=level=>level>CAMPAIGN_LENGTH||!!CAMPAIGN[level-1]?.filed;
// A level whose volume is still on its way must never turn into some other board.
export function mustBeHere(level){if(!here(level))throw new Error('Level '+level+' has not arrived yet.')}
// Boards a volume brings beside its own rules go behind the scenes, and its own rules in front of the solo boards.
let tail=soloRecipes.length+sceneRecipes.length;
onVolume(({cutouts=[],recipes=[],sheets,layouts,rules})=>{
 for(const row of cutouts){const shape=dieCut(...row);SHAPES.push(shape);SHAPE_BY_ID[shape.id]=shape}
 RECIPES.splice(RECIPES.length-tail,0,...recipes.map(([id,name,text,shape])=>RECIPE_BY_ID[id]=recipe(id,name,text,[shape],[],'collect',24,0)));
 for(const row of rules?.boardRecipes?.()||[]){RECIPES.push(RECIPE_BY_ID[row[0]]=recipe(...row));tail++}
 if(sheets){if(!CAMPAIGN.length)openFirst();CAMPAIGN.push(...openSheets(sheets));Object.assign(NEW_LAYOUTS,layouts)}
});
function openFirst(){
 const {campaign,classic,layouts}=readSheets();
 CAMPAIGN.push(...campaign);CLASSIC.push(...classic);Object.assign(NEW_LAYOUTS,layouts);
}
if(fromSource){
 const {drawSheets}=await import('./catalog-draw.mjs'),drawn=drawSheets({SHAPES,SHAPE_BY_ID,RECIPE_BY_ID,page,gifts,roll,longPage});
 CAMPAIGN.push(...drawn.campaign);CLASSIC.push(...drawn.classic);Object.assign(NEW_LAYOUTS,drawn.layouts);
}else if(!CAMPAIGN.length)openFirst();
const sheetFor=(level,variant)=>{
 const authored=(variant?CLASSIC[level-1]:null)||!onLongFile(level)&&CAMPAIGN[level-1];
 if(authored)return authored;
 mustBeHere(level);
 const sheet=variant?null:longPage(level);
 return sheet?.tuned?sheet:endlessPage(level,variant);
};

export function chooseRecipe(level,variant=0,forced=null){
 if(forced&&RECIPE_BY_ID[forced])return RECIPE_BY_ID[forced];
 return RECIPE_BY_ID[(CLASSIC[level-1]||CAMPAIGN[level-1]||endlessPage(level,variant)).recipe];
}
export function chooseShape(level,variant,recipe,forced=null){
 if(forced&&SHAPE_BY_ID[forced])return SHAPE_BY_ID[forced];
 const arr=recipe.shapes.map(x=>SHAPE_BY_ID[x]).filter(Boolean);
 return arr[(level-1+variant*7)%arr.length]||SHAPE_BY_ID['full-sheet'];
}
export function recipeForLevel(level,variant=0){
 const stage=sheetFor(level,variant);
 return {recipe:RECIPE_BY_ID[stage.recipe],shape:SHAPE_BY_ID[stage.shape],boss:level%10===0};
}
