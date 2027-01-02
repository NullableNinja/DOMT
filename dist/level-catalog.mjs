import {cutouts,drawBenefits} from './benefits-levels.mjs';
import {silhouettes,longPlanner} from './long-file.mjs';
import {orderRecipes} from './fun-file.mjs';
import {soloRecipes,drawCurriculum,SETTLED} from './curriculum.mjs';
import {drawClassic} from './curve-classic.mjs';
import {sceneRecipes} from './scenes.mjs';
import {mailCutouts,drawMail} from './mail-levels.mjs';
import {readSheets} from './level-sheets.mjs';
import {pressReady} from './press-budgets.mjs';
import {pressCutouts,drawPress} from './press-levels.mjs';
import {trainReady} from './train-budgets.mjs';
import {trainCutouts,drawTrain} from './train-levels.mjs';
import {millReady} from './mill-budgets.mjs';
import {millCutouts,drawMill} from './mill-levels.mjs';
import {draftsReady} from './draft-budgets.mjs';
import {draftCutouts,drawDrafts} from './draft-levels.mjs';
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
SHAPES.push(...[...cutouts,...mailCutouts].map(row=>dieCut(...row)));
if(pressReady)SHAPES.push(...pressCutouts.map(row=>dieCut(...row)));
if(trainReady)SHAPES.push(...trainCutouts.map(row=>dieCut(...row)));
if(millReady)SHAPES.push(...millCutouts.map(row=>dieCut(...row)));
if(draftsReady)SHAPES.push(...draftCutouts.map(row=>dieCut(...row)));
// The long file's own cutouts stay out of the numbered catalog above.
const LONG_BASE=SHAPES.slice(0,120);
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
RECIPES.push(recipe('benefits','Benefits card','Help Pip check the benefits ledger.',['union-badge'],[],'collect',24,0));
RECIPES.push(...[['mailroom','Mail round'],['practice','Practice round'],['secondpost','Second post']].map(([id,name])=>
 recipe(id,name,'Help Pip move the mail across the sheet.',['parcel-tag'],[],'collect',24,0)));
if(pressReady)RECIPES.push(...[['pressrun','Press run'],['proof','First proof'],['secondproof','Second proof'],['typeset','Typesetting']].map(([id,name])=>
 recipe(id,name,'Help Pip get the paper printed.',['front-page'],[],'collect',24,0)));
if(trainReady)RECIPES.push(...[['nightrun','Night run'],['rehearsal','Dry run'],['secondrun','Second run'],['stopover','Stopover']].map(([id,name])=>
 recipe(id,name,'Help Pip get the train through the night.',['sleeping-car'],[],'collect',24,0)));
if(millReady)RECIPES.push(...[['millrun','Mill run'],['firstdip','First dip'],['seconddip','Second dip'],['watermark','Watermark']].map(([id,name])=>
 recipe(id,name,'Help Pip get the wheel turning.',['water-wheel'],[],'collect',24,0)));
if(draftsReady)RECIPES.push(...[['firsttry','First try'],['warmup','Warm-up'],['secondtry','Second try'],['faircopy','Fair copy']].map(([id,name])=>
 recipe(id,name,'Help Pip look through the drawers.',['lighthouse'],[],'collect',24,0)));
RECIPES.push(...[...soloRecipes,...sceneRecipes].map(row=>recipe(...row)));
// Color orders only appear on the long file's own sheets, so the board lab leaves them out.
export const RECIPE_BY_ID=Object.fromEntries([...RECIPES,...orderRecipes.map(([id,name,rule])=>recipe(id,name,rule,['full-sheet'],[],'collect',24,0))].map(o=>[o.id,o]));
// Journey sheets are authored as a sequence. Seed offsets let us certify one board
// without changing the layout of any other level or any Board Laboratory seed.
const page=(recipe,shape,moves,amount,colors=6,extra='',seed=0)=>({recipe,shape,moves,amount,colors,extra,seed});
export const CAMPAIGN=[
 // Orientation. Keep unrelated features off each introductory board.
 page('first','pocket',18,0,5),
 page('first','postcard',18,0,5),
 page('droplets','postcard',19,3,5),
 page('blot','postcard',19,4,5),
 page('first','full-sheet',20,0,5),
 page('first','full-sheet',22,0,5),
 page('first','full-sheet',23,0,5),
 page('first','full-sheet',22,0,5),
 page('packing','full-sheet',23,4,5),
 page('first','full-sheet',20,0,5),
 // New rules return beside familiar obstacles and in new silhouettes.
 page('walls','corner-cut',22,5,5),
 page('slime','diamond',21,5,5),
 page('thread','full-sheet',24,0,5),
 page('post','postcard',23,0,5),
 page('unlock','fold-margin',22,0,5),
 page('seal','full-sheet',22,2,5),
 page('press','arch',24,5,5),
 page('restore','heartfold',23,4,5),
 page('portals','shelves',25,0,5),
 page('thread','diamond',23,0,5),
 // Air arrives alone. More challenging terrain follows it.
 page('blot','full-sheet',22,6,6),
 page('current','window',23,5,5),
 page('wind','compass',25,5,6),
 page('delivery','ribbon',23,4,6),
 page('shutters','envelope',25,5,6),
 page('frost','diamond',26,5,5),
 page('chromatic','full-sheet',24,5,6),
 page('pods','folio',26,4,5),
 page('portals','islets',24,4,6),
 page('first','bridge',24,0),
 // Inkdeep. Ink and the repair of increasingly divided pages.
 page('restore','ring',23,6,6,'',11),
 page('windows','stagger',23,8,5,'seams',4),
 page('chromatic','double-page',24,7,6,'portals'),
 page('press','cliffs',25,7,6,'restore',4),
 page('seams','ticket',23,6,5,'current',16),
 page('fold','folio',25,6,6,'restore',10),
 page('archive','arch',25,8,5,'seams',3),
 page('portals','quadrants',26,7,6,'current'),
 page('mixed','stagger',26,10,6,'wind',3),
 page('current','ring',24,6,6,'',1),
 // Sunlit Scraps. Relay mail and break apart stubborn paper.
 page('scorch','arrowhead',23,7,5,'',3),
 page('delivery','bridge',27,6,6,'',2),
 page('workshop','compass',22,9,6,'seams',22),
 page('creases','accordion',26,7,5,'wind',4),
 page('shutters','double-page',27,7,6,'current',14),
 page('pods','keyhole',26,6,5,'seams'),
 page('press','folio',23,8,6,'portals',14),
 page('foil','arrowhead',29,9,5,'restore',10),
 page('storm','butterfold',25,8,6,'seams',1),
 page('press','quadrants',27,5,5,'',12),
 // Frosted Edges. Break the last folds, then face Emberfold again.
 page('frost','shore',24,8,5,'seams',1),
 page('chromatic','crescent',23,7,5,'wind',14),
 page('restore','diamond',22,7,6,'current',3),
 page('fold','fold-margin',26,7,6,'seams',3),
 page('archive','ring',26,9,6,'portals',1),
 page('rescue','bridge',27,7,5,'',11),
 page('creases','hourglass',24,9,5,'restore',14),
 page('mixed','heartfold',26,11,6,'seams',11),
 page('storm','cliffs',24,8,6,'current',1),
 page('wind','folio',25,6,6,'seams',28)
];
// Every tray has nine case types chosen in sequence and one hearing. The first
// office case introduces the rule alone. Later cases layer terrain onto it.
const trays=[
 // Accounting
 'expense delivery payday current double foil portals audit creases',
 'strongroom seams cashbox wind expense restore payday shutters auditwind',
 'double frost strongroom delivery chromatic mixed current cashbox audit',
 'payday scorch auditwind seams double foil storm strongroom pods',
 // Human Resources
 'meeting portals namebadges wind teatime chromatic legal press timeclock',
 'spotlight seams double windows namebadges shutters legal pods allhands',
 'interview meeting foil wind expense archive spotlight restore legal',
 'allhands strongroom teatime storm legal rescue timeclock press meeting',
 'interview portals auditwind frost namebadges creases spotlight mixed timeclock',
 // Records
 'retrieval delivery drawers windows papertrail current shredding fold tapes',
 'appeal wind retrieval seams shutters strongroom drawers news papertrail',
 'tapes chromatic shredding archive namebadges pods audit appeal press',
 'drawers legal news seams retrieval scorch tapes foil appeal',
 'papertrail allhands retrieval shutters news mixed shredding rescue drawers',
 // IT Support
 'repair current magnetic creases duplicate seams desks foil mailrun',
 'late wind repair shutters mailrun chromatic duplicate airmail desks',
 'network archive magnetic retrieval duplicate restore appeal desks late',
 'mailrun interview network windows repair mixed desks tapes duplicate',
 'airmail press magnetic double late storm drawers network mailrun',
 // Executive
 'security delivery spotlight scorch duplicate retrieval legal news auditwind',
 'finalaudit cashbox late frost security chromatic news desks allhands',
 'auditwind network rescue drawers duplicate mailrun timeclock strongroom finalaudit',
 'security seams magnetic foil interview tapes storm appeal airmail',
 'finalaudit press news allhands legal creases network rescue security'
].map(row=>row.split(' '));
const hearings=[
 ['first','portals'],['seams','current'],['wind','portals'],['current','seams'],['press','wind']
];
const gifts=['kite','fan','stamp','crane'];
for(const [level,power] of [[31,'kite'],[34,'fan'],[37,'stamp'],[41,'crane']])CAMPAIGN[level-1].giftPower=power;
for(let i=0;i<10;i++)CAMPAIGN[50+i].shape=SHAPES[30+i%8].id;
CAMPAIGN[50]=page('cashbox','key-tag',24,6,5);
CAMPAIGN[59].bossHP=260;
for(const [chapter,row] of trays.entries()){
 const branch=Math.floor((chapter+6)/5);
 for(let slot=0;slot<10;slot++){
  const level=CAMPAIGN.length+1,kind=(chapter+6)%5,boss=slot===9;
  const id=boss?hearings[kind][0]:row[slot],spec=RECIPE_BY_ID[id];
  let shape=SHAPES[30+branch*8+(slot+chapter*3)%8].id;
  if(spec.feature==='fold'||spec.feature.startsWith('cargo')||(!boss&&slot>1&&slot%3===2))shape=spec.shapes[(slot+chapter)%4]||spec.shapes[0];
  const amount=!spec.types.length?0:Math.max(spec.types.length,5+Math.floor(slot/3)+Math.floor(branch/2));
  const colors=(level+chapter)%4===0||slot===0||spec.feature.startsWith('cargo')?5:6;
  const moves=24+branch+Math.floor(slot/2)+(colors===6?1:0);
  const extras=spec.feature==='obstacles'?['wind','seams','current','portals','restore']:['seams'];
  const extra=boss?hearings[kind][1]:slot>1&&slot%2===0&&spec.feature!=='seams'&&spec.feature!=='cargo-seams'?extras[(level+chapter)%extras.length]:'';
  const config=page(id,shape,moves,amount,colors,extra);
  if(boss)config.bossHP=240+6*chapter+(level===300?75:0);
  if(slot===3||slot===7&&branch>=4)config.giftPower=gifts[(slot+chapter+branch)%4];
  CAMPAIGN.push(config);
 }
}
CAMPAIGN[51].shape="crescent";CAMPAIGN[58].shape="shore";
// Each offset below was selected with the no-tool hint solver. Keep a legal
// opening fold and enough headroom for recovery, including all 30 hearings.
const certified=[
 [23,18],[1863,18],[262,19],[6,19],[0,20],[3835,22],[2512,23],[3,22],[4,23],[21,20], // 1–10
 [1,22],[5,21],[4,24],[9,23],[7,22],[2,22],[0,24],[5,23],[1,25],[28,23], // 11–20
 [3,22],[1,23],[4,25],[4,23],[7,25],[5,26],[2,24],[2,26],[2,24],[0,24], // 21–30
 [12,23],[7,23],[0,24],[6,25],[21,23],[10,25],[3,25],[0,26],[7,26],[1,24], // 31–40
 [7,23],[2,27],[22,22],[4,26],[14,27],[1,26],[14,23],[15,29],[1,25],[12,27], // 41–50
 [8,24],[16,23],[3,22],[3,26],[2,26],[12,27],[18,24],[13,26],[1,24],[28,25], // 51–60
 [20,22],[0,23],[13,24],[3,23],[0,25],[13,25],[0,23],[10,20],[0,25],[5,25], // 61–70
 [0,25],[3,24],[0,22],[0,24],[17,20],[2,28],[0,29],[0,29],[14,20],[1,30], // 71–80
 [1,24],[1,24],[0,27],[3,23],[0,28],[7,23],[0,23],[0,28],[0,20],[5,25], // 81–90
 [16,20],[0,25],[11,20],[0,26],[4,24],[6,26],[4,23],[0,26],[1,26],[0,29], // 91–100
 [1,21],[0,27],[11,25],[0,24],[0,26],[4,25],[0,28],[1,25],[1,27],[2,29], // 101–110
 [30,20],[4,23],[20,28],[0,27],[0,22],[0,23],[0,20],[6,25],[8,20],[4,31], // 111–120
 [8,22],[0,24],[11,23],[1,28],[4,24],[1,23],[5,27],[1,30],[10,21],[2,26], // 121–130
 [1,26],[8,24],[6,25],[0,25],[4,22],[4,28],[2,23],[0,25],[2,20],[2,27], // 131–140
 [19,24],[2,27],[0,23],[2,27],[7,29],[0,26],[5,23],[21,23],[1,28],[1,31], // 141–150
 [12,22],[1,27],[0,23],[6,27],[0,28],[4,28],[1,24],[0,26],[18,20],[0,26], // 151–160
 [17,27],[0,23],[4,28],[0,25],[1,28],[8,21],[1,25],[12,24],[6,23],[8,20], // 161–170
 [7,23],[5,28],[25,22],[1,25],[26,22],[0,29],[7,20],[0,26],[1,24],[2,27], // 171–180
 [6,23],[14,22],[10,24],[2,23],[0,30],[0,29],[0,25],[20,20],[1,23],[4,30], // 181–190
 [9,24],[0,25],[0,29],[25,22],[8,20],[0,30],[3,23],[0,27],[1,20],[0,32], // 191–200
 [8,21],[2,24],[0,28],[3,24],[46,24],[23,24],[6,25],[51,22],[0,20],[1,26], // 201–210
 [7,20],[7,23],[25,24],[5,23],[36,20],[2,29],[19,24],[1,25],[2,33],[0,27], // 211–220
 [14,20],[12,25],[2,26],[1,29],[35,20],[9,24],[0,25],[13,21],[49,20],[6,29], // 221–230
 [9,23],[6,29],[37,20],[0,30],[5,20],[0,28],[3,25],[15,25],[22,20],[7,25], // 231–240
 [8,22],[16,25],[1,25],[4,30],[25,21],[13,25],[6,25],[29,20],[50,20],[10,26], // 241–250
 [22,21],[5,30],[26,20],[10,28],[17,20],[0,26],[12,21],[59,20],[6,22],[0,34], // 251–260
 [35,20],[2,20],[6,20],[17,23],[1,32],[11,30],[34,24],[0,24],[2,25],[5,27], // 261–270
 [26,20],[2,20],[0,27],[9,21],[15,20],[1,20],[2,27],[1,25],[13,25],[5,26], // 271–280
 [1,29],[10,25],[1,31],[12,20],[0,26],[4,20],[1,24],[0,24],[6,21],[15,22], // 281–290
 [24,20],[15,24],[3,20],[4,21],[12,20],[2,32],[17,20],[1,27],[0,35],[2,35], // 291–300
];
certified.forEach(([seed,moves],i)=>Object.assign(CAMPAIGN[i],{seed,moves}));
const FIRST_RUN=CAMPAIGN.length;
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
// Second and third tours, then two final volumes. Each line is a distinct
// sequence of nine jobs. A different job gets the feature board in each chapter.
const volumes=[
 'windows walls delivery shutters meeting fold retrieval repair mixed',
 'payday expense auditwind pods cashbox mailrun double audit strongroom',
 'teatime spotlight meeting interview timeclock legal airmail namebadges allhands',
 'papertrail retrieval drawers seams archive news rescue shredding appeal',
 'repair wind magnetic mailrun network duplicate delivery desks late',
 'cashbox security workshop legal scorch storm interview airmail finalaudit',
 'slime shutters fold wind meeting seams pods windows foil',
 'double strongroom magnetic audit expense rescue payday chromatic cashbox',
 'teatime namebadges current timeclock frost meeting airmail interview allhands',
 'tapes appeal restore drawers creases mailrun retrieval press archive',
 'repair network portals magnetic duplicate pods frost late desks',
 'expense legal shutters auditwind spotlight rescue security allhands finalaudit',
 'meeting wind creases portals timeclock delivery current shutters storm',
 'payday interview audit restore press security airmail current finalaudit'
].map(r=>r.split(' '));
const crossTraining=['wind','current','portals','seams','restore'];
const arrivals=['row','plane','bomb','col','prism','stamp','kite','fan','crane'];
export const NEW_LAYOUTS=Object.fromEntries(SHAPES.slice(78,100).map((s,i)=>[i<14?301+50*i:Math.min(326+100*(i-14),976),s.id]));
function drawCampaign(){
 const premieres=new Map(Object.entries(NEW_LAYOUTS).map(([n,id])=>[id,+n]));
 const filed=new Set(CAMPAIGN.map(c=>[c.recipe,c.shape,c.extra].join('/')));
 for(const [i,series] of volumes.entries()){
  const emblem=SHAPES[78+i].id,local=30+(i%6)*8;
  for(let chapter=0;chapter<5;chapter++){
   const used=new Set();
   for(let slot=0;slot<10;slot++){
    const level=CAMPAIGN.length+1,hearing=slot===9;
    const hearingType=hearings[chapter][0];
    const id=hearing?(series.includes(hearingType)?['repair','payday','walls','first'].find(r=>!series.includes(r)):hearingType):series[(slot*4+chapter*2)%9];
    const spec=RECIPE_BY_ID[id],cargo=spec.feature.startsWith('cargo');
    const options=cargo?(spec.feature==='cargo'?['','seams']:['']):crossTraining.filter(f=>f!==spec.feature&&
     (!['current','portals','fold'].includes(spec.feature)||!['current','portals'].includes(f)));
    if(!cargo&&(spec.feature!=='obstacles'||slot===0))options.push('');
    const extras=options.map((_,k)=>options[(k+i+chapter+slot)%options.length]);
    if(NEW_LAYOUTS[level]&&spec.feature==='obstacles'&&!extras.includes(''))extras.unshift('');
    if(NEW_LAYOUTS[level]&&extras.includes(''))extras.sort((a,b)=>Number(!!a)-Number(!!b));
    // Start and end each volume with the local silhouette. Alternate office
    // props, earlier cutouts and the original job-specific boards in between.
    const featured=slot===[0,2,5,7,9][chapter];
    const localShape=SHAPES[local+(slot+chapter*3+i)%8].id;
    const staple=spec.shapes[roll(level,0,2,spec.shapes.length)];
    const shapes=NEW_LAYOUTS[level]?[NEW_LAYOUTS[level]]:featured?[emblem]:[slot%2===0?localShape:staple,localShape,staple];
    for(let k=0;k<98;k++)shapes.push(SHAPES[2+((level*17+k*13)%98)].id);
    let config;
    for(const shape of shapes){
     if(premieres.get(shape)>level||used.has(shape)||(!featured&&shape===emblem)||hearing&&SHAPE_BY_ID[shape].mask.filter(Boolean).length<47)continue;
     for(const extra of extras){
      if(['shelves','quadrants'].includes(shape)&&[extra,spec.feature].includes('restore'))continue;
      const key=[id,shape,extra].join('/');
      if(filed.has(key))continue;
      const amount=spec.types.length?Math.max(spec.types.length,hearing?5:cargo?4:5+Math.floor(slot/3)+Number(i>=6)):0;
      const colors=cargo||hearing||slot===0||slot===4||slot===8||extra==='restore'||['restore','fold'].includes(spec.feature)?5:6;
      config=page(id,shape,42,amount,colors,extra);
      config.collection=17+Math.floor(slot/2)+Math.floor(i/4);
      config.collectFoil=id==='foil';
      if(hearing)config.bossHP=level===1000?405:275+i*4+chapter*8;
      else if(slot===3||slot===7||['strongroom','security','foil'].includes(id))config.giftPower=spec.types.includes('vault')||id==='foil'?'crane':arrivals[(i+chapter+slot)%arrivals.length];
      used.add(shape);filed.add(key);break;
     }
     if(config)break;
    }
    if(!config)throw Error('No available case '+level);
    CAMPAIGN.push(config);
   }
  }
 }
}
// Drawing all the numbered sheets takes a phone seconds, so make-worker.mjs writes the finished
// ones down and the game reads them back. Tests and tools always draw. sheets-test.mjs compares.
const ready=typeof document==='undefined'||globalThis.volumeSevenPreview===true?null:readSheets();
if(ready){
 CAMPAIGN.splice(0,CAMPAIGN.length,...ready.campaign);
 for(const k of Object.keys(NEW_LAYOUTS))delete NEW_LAYOUTS[k];
 Object.assign(NEW_LAYOUTS,ready.layouts);
}else{
 drawCampaign();
 drawBenefits(CAMPAIGN,SHAPES,RECIPE_BY_ID,page,NEW_LAYOUTS);
 drawMail(CAMPAIGN,SHAPES,page,NEW_LAYOUTS);
 drawPress(CAMPAIGN,NEW_LAYOUTS,SHAPES);
 drawTrain(CAMPAIGN,NEW_LAYOUTS,SHAPES);
}
// Tuned cases past the campaign. Variants and Overtime keep the older procedural stream.
export const longPage=longPlanner([...LONG_BASE,...LONG_SHAPES],RECIPE_BY_ID,page);
if(!ready){drawMill(CAMPAIGN,NEW_LAYOUTS,SHAPES,longPage);drawDrafts(CAMPAIGN,NEW_LAYOUTS,SHAPES,longPage)}
export const CAMPAIGN_LENGTH=CAMPAIGN.length;
// True where the long file deals: past the campaign, or in a gap one volume left open.
export const onLongFile=level=>level>CAMPAIGN_LENGTH||!!CAMPAIGN[level-1]?.filed;
const sheetFor=(level,variant)=>{
 const authored=(variant?CLASSIC[level-1]:null)||!onLongFile(level)&&CAMPAIGN[level-1];
 if(authored)return authored;
 const sheet=variant?null:longPage(level);
 return sheet?.tuned?sheet:endlessPage(level,variant);
};
// Budgeted case data [seed, move limit, colors, optional obstacle cap, optional gift].
// Each chapter is reproducible without loading a file or running a solver in play.
const officeFiles=[
 [0,18,5],[0,18,6],[2,16,6],[1,29,5],[1,10,5],[0,14,5],[0,20,6],[0,14,6],[0,13,5],[1,15,5], // 301–310
 [0,35,5],[0,11,6],[1,22,5],[0,9,5],[0,26,5],[0,14,6],[0,24,6],[0,30,6],[1,13,5],[0,19,5], // 311–320
 [5,19,6,8],[0,22,6],[0,22,5],[0,13,6],[0,23,5],[1,14,5],[0,26,6],[0,11,5],[0,24,5],[0,19,5], // 321–330
 [0,12,5],[0,12,5],[1,25,5],[0,28,6],[1,10,5],[0,29,6],[0,25,5],[0,17,6],[0,24,5],[0,13,5], // 331–340
 [0,17,5],[1,21,5],[0,10,6],[0,12,5],[0,18,5],[0,9,5],[0,21,5],[1,19,5],[0,10,5],[1,17,5], // 341–350
 [0,9,5],[0,24,6],[0,19,6],[0,29,5],[1,9,5],[0,13,6],[0,29,6],[0,11,6],[0,10,5],[0,19,5], // 351–360
 [2,11,5],[1,13,5],[3,16,6,8],[1,11,5],[0,10,5],[0,13,6],[0,26,6],[0,35,5],[2,9,5],[0,16,5], // 361–370
 [0,11,5],[0,12,5],[0,19,5],[2,9,6],[0,15,5],[2,22,6],[1,10,5],[0,10,6],[1,9,5],[1,15,5], // 371–380
 [0,21,5],[0,10,6],[1,12,5],[7,11,6,8],[0,11,5],[0,13,5],[2,35,5],[0,10,6],[0,12,5],[5,13,5], // 381–390
 [0,18,5],[0,14,5],[0,10,6],[2,9,5],[1,17,5],[1,10,5],[0,25,6],[0,15,6],[2,13,5],[8,12,5], // 391–400
 [0,15,5],[1,15,5],[2,11,6],[0,9,6],[6,15,6,8],[0,20,6],[0,18,5],[0,25,6],[0,9,5],[1,17,5], // 401–410
 [0,20,5],[0,11,5],[0,30,6],[2,9,6],[0,14,5],[0,23,5],[0,20,6],[0,10,5],[2,10,5],[0,17,5], // 411–420
 [0,13,5],[0,12,6],[0,13,5],[0,9,6],[0,16,5],[0,12,5],[0,9,5],[0,10,6],[0,15,5],[0,22,5], // 421–430
 [0,28,5],[0,22,5],[0,17,6],[0,12,6],[1,26,5],[0,14,6],[0,20,6],[2,12,6],[1,17,5],[0,16,5], // 431–440
 [2,12,5],[0,13,6],[0,11,5],[0,17,5],[0,26,5],[2,31,6],[0,14,6],[0,30,6],[0,15,5],[0,16,5], // 441–450
 [0,9,5],[0,16,5],[0,15,6],[0,18,6],[2,19,5],[0,17,6],[0,13,5],[0,31,6],[0,9,5],[2,14,5], // 451–460
 [0,14,5],[0,29,5],[0,13,6],[5,12,6,8],[0,11,5],[0,16,5],[0,16,6],[0,24,5],[0,12,5],[0,18,5], // 461–470
 [0,16,5],[0,16,6],[0,18,6],[0,11,6],[0,13,5],[1,22,5],[2,22,6],[0,10,5],[0,9,5],[0,17,5], // 471–480
 [1,29,5],[0,19,6],[0,12,5],[0,15,6],[0,17,5],[0,11,6],[0,20,6],[0,17,6],[0,21,5],[2,13,5], // 481–490
 [0,11,5],[0,12,5],[0,10,5],[0,20,6],[0,23,5],[0,19,6],[1,10,5],[0,9,5],[0,30,5],[0,22,5], // 491–500
 [0,14,5],[2,9,6],[0,9,6],[0,10,6],[0,11,5],[1,13,5],[0,19,5],[0,18,6],[0,9,5],[1,15,5], // 501–510
 [0,10,5],[0,13,5],[0,23,6],[12,11,6,8],[0,15,5],[1,9,5],[0,9,6],[2,9,6],[0,16,5],[0,19,5], // 511–520
 [0,11,5],[2,9,6],[4,14,6,8],[0,12,5],[0,9,5],[0,19,5],[0,23,6],[2,10,6],[0,9,5],[1,25,5], // 521–530
 [0,25,5],[0,15,5],[0,11,5],[0,15,6],[0,9,5],[0,16,6],[0,22,6],[0,25,5],[0,14,5],[0,17,5], // 531–540
 [10,26,6,8],[0,9,5],[0,26,6],[0,19,6],[0,21,5],[0,23,6],[2,18,6],[0,17,6],[0,11,5],[1,32,5], // 541–550
 [0,9,5],[0,19,6],[0,21,6],[2,9,6],[0,16,5],[0,19,6],[0,23,6],[1,15,5],[0,22,5],[6,15,5], // 551–560
 [0,9,5],[0,12,6],[0,11,6],[1,10,5],[0,9,5],[0,20,6],[0,19,6],[3,14,6,8],[0,10,5],[4,14,5], // 561–570
 [0,10,5],[0,9,5],[0,9,5],[1,18,5],[2,9,5],[2,14,6],[0,17,6],[0,23,6],[1,9,5],[0,19,5], // 571–580
 [0,12,5],[2,13,5],[0,21,6],[2,9,6],[0,9,5],[0,21,5],[0,10,5],[0,15,5],[1,9,5],[0,14,5], // 581–590
 [0,14,5],[0,10,6],[0,13,5],[0,9,6],[0,9,5],[0,17,5],[0,22,6],[2,9,6],[0,19,5],[1,20,5], // 591–600
 [1,16,5],[0,21,6],[0,16,6],[0,14,6],[0,19,5],[0,11,5],[0,28,5],[0,18,5],[0,15,5],[0,19,5], // 601–610
 [0,22,5],[0,31,5],[1,15,5],[0,21,6],[1,10,5],[0,14,6],[0,15,6],[1,19,5],[1,17,5],[0,15,5], // 611–620
 [0,13,5],[1,11,5],[0,18,6],[1,29,5],[0,17,5],[0,21,5],[0,15,5],[0,32,6],[0,14,5],[22,9,5,null,"crane"], // 621–630
 [5,17,5],[0,32,6],[0,19,6],[0,18,6],[0,20,5],[0,13,6],[0,14,6],[0,34,6],[0,10,5],[3,14,5], // 631–640
 [0,11,5],[0,22,6],[0,25,6],[0,18,5],[0,21,5],[1,20,5],[0,23,6],[0,23,6],[1,11,5],[3,12,5], // 641–650
 [1,15,5],[0,10,6],[2,9,5],[0,16,6],[0,21,5],[0,12,5],[0,14,6],[0,13,5],[0,17,5],[0,18,5], // 651–660
 [0,17,5],[0,10,5],[0,10,6],[0,20,5],[0,11,5],[0,9,6],[1,12,5],[0,10,6],[0,11,5],[0,25,5], // 661–670
 [2,11,5],[2,11,6],[0,16,6],[0,23,6],[0,9,5],[0,11,5],[0,29,6],[0,33,5],[1,18,5],[0,14,5], // 671–680
 [0,13,5],[0,19,6],[0,29,5],[0,15,6],[0,9,5],[0,16,6],[0,17,6],[0,28,6],[0,17,5],[17,12,5], // 681–690
 [1,15,5],[0,9,6],[0,11,6],[0,9,6],[1,10,5],[0,13,6],[0,20,5],[0,17,6],[1,10,5],[1,18,5], // 691–700
 [0,15,5],[0,17,5],[1,12,5],[7,13,6,8],[1,12,5],[0,21,6],[0,22,5],[0,12,6],[0,9,5],[2,16,5], // 701–710
 [0,17,5],[0,13,5],[0,12,6],[1,14,5],[0,17,5],[0,23,6],[0,19,6],[0,9,6],[1,10,5],[0,23,5], // 711–720
 [0,20,5],[1,13,5],[1,16,5],[0,14,6],[0,23,5],[0,15,5],[1,9,5],[0,14,5],[0,13,5],[0,14,5], // 721–730
 [0,30,5],[0,13,6],[0,21,6],[0,11,5],[0,24,5],[0,9,6],[0,9,6],[0,9,5],[0,10,5],[3,10,5], // 731–740
 [6,18,6,8],[0,18,6],[1,9,5],[0,15,6],[0,13,5],[0,9,6],[0,28,6],[0,29,5],[1,15,5],[1,21,5], // 741–750
 [1,9,5],[1,28,5],[0,15,6],[0,13,6],[0,10,5],[0,15,5],[0,28,6],[0,29,6],[0,9,5],[1,15,5], // 751–760
 [0,9,5],[0,17,6],[0,20,6],[2,13,6],[0,20,5],[2,35,6],[0,25,6],[0,23,6],[0,10,5],[0,23,5], // 761–770
 [0,29,5],[0,30,6],[0,21,6],[0,13,6],[0,9,5],[0,28,6],[0,17,6],[0,10,6],[0,10,5],[0,22,5], // 771–780
 [0,19,5],[0,9,6],[1,10,5],[0,11,6],[0,16,5],[0,20,6],[4,25,5],[0,19,6],[1,11,5],[2,14,5], // 781–790
 [0,11,5],[0,10,5],[0,28,6],[1,11,5],[0,22,5],[0,41,6],[1,10,5],[2,13,5],[0,12,5],[0,16,5], // 791–800
 [0,26,5],[2,9,6],[0,24,6],[0,16,6],[1,9,5],[0,23,6],[0,19,6],[1,9,5],[0,27,5],[0,18,5], // 801–810
 [0,16,5],[0,26,6],[0,21,6],[0,16,5],[1,10,5],[4,11,6,8],[0,29,6],[0,16,5],[0,18,5],[1,14,5], // 811–820
 [1,9,5],[0,20,6],[0,14,6],[1,18,6],[0,14,5],[3,21,5],[0,10,5],[1,29,5],[0,10,5],[0,18,5], // 821–830
 [0,26,5],[0,11,6],[1,20,5],[0,14,6],[2,9,5],[4,22,5],[0,17,6],[2,13,5],[1,17,5],[1,13,5], // 831–840
 [0,18,5],[0,14,6],[2,9,5],[0,19,6],[0,22,5],[0,9,6],[0,24,5],[0,11,6],[0,10,5],[0,31,5], // 841–850
 [2,9,5],[0,9,6],[0,11,5],[0,14,6],[0,16,5],[0,19,6],[0,28,6],[0,22,6],[0,26,5],[4,20,6], // 851–860
 [0,20,5],[0,22,6],[0,10,5],[0,25,5],[1,9,5],[0,9,6],[0,13,5],[0,12,6],[1,10,5],[1,16,5], // 861–870
 [0,24,5],[0,17,6],[0,12,6],[0,9,6],[0,14,5],[0,15,6],[0,12,5],[0,27,5],[0,9,5],[1,18,5], // 871–880
 [1,9,5],[0,11,6],[3,21,5],[1,9,6],[0,9,5],[0,18,6],[1,11,6],[0,12,6],[0,20,5],[2,20,6], // 881–890
 [0,14,5],[0,17,6],[0,15,6],[2,18,5],[0,21,5],[0,9,6],[0,21,5],[0,9,6],[6,22,6,8],[0,18,5], // 891–900
 [2,17,5],[1,10,5],[0,24,6],[3,21,5],[1,13,5],[0,22,6],[0,14,5],[0,20,6],[0,10,5],[2,22,6], // 901–910
 [0,15,5],[0,14,6],[0,16,6],[0,17,5],[0,15,5],[0,10,6],[1,29,6],[4,21,5],[0,16,5],[2,27,6], // 911–920
 [1,9,5],[0,25,6],[0,18,6],[0,18,6],[0,20,5],[2,15,5],[0,20,6],[0,16,5],[0,9,5],[0,23,5], // 921–930
 [0,14,5],[0,19,6],[0,29,5],[1,10,6],[1,11,5],[0,24,6],[0,25,6],[1,23,6],[0,22,5],[0,20,5], // 931–940
 [0,16,5],[0,19,6],[0,25,6],[0,24,5],[0,12,5],[0,13,5],[0,18,5],[2,23,5],[2,9,5],[1,17,5], // 941–950
 [0,11,5],[0,15,5],[0,21,6],[0,10,5],[0,13,5],[0,28,6],[0,23,5],[0,14,6],[0,15,5],[0,22,5], // 951–960
 [1,14,5],[0,18,5],[0,14,6],[0,21,6],[0,9,5],[0,17,6],[0,18,6],[0,10,5],[0,13,5],[0,15,5], // 961–970
 [0,18,5],[0,20,6],[1,9,5],[0,12,5],[0,11,5],[0,32,5],[0,11,6],[0,29,6],[0,17,5],[0,16,5], // 971–980
 [0,18,5],[0,20,6],[0,30,6],[0,9,5],[0,17,5],[1,18,6],[0,12,5],[0,15,6],[2,9,5],[0,17,5], // 981–990
 [0,12,5],[0,10,5],[0,21,6],[2,12,5],[0,16,5],[0,14,6],[0,24,6],[0,9,5],[0,16,5],[3,27,6], // 991–1000
];
if(!ready)officeFiles.forEach(([seed,moves,colors,amount,giftPower],index)=>{
 const sheet=CAMPAIGN[FIRST_RUN+index];
 Object.assign(sheet,{seed,moves,colors});
 if(amount!=null)sheet.amount=amount;
 if(giftPower)sheet.giftPower=giftPower;
});
// The pages above still shape every later level, the dailies and the board lab.
// Level 1–1,000 of the campaign itself follows the learning curve.
export const CLASSIC=ready?ready.classic:CAMPAIGN.slice(0,1000);
const combos=(from,to)=>CAMPAIGN.slice(from,to).map(c=>[c.recipe,c.shape,c.extra].join('/'));
if(!ready){
 const classic=drawClassic({shapes:SHAPES,recipes:RECIPE_BY_ID,layouts:NEW_LAYOUTS,filed:combos(1000,2000),mailed:combos(2000,3000)});
 const key=c=>[c.recipe,c.shape,c.extra].join('/');
 CAMPAIGN.splice(0,1000,...drawCurriculum({shapes:SHAPES,recipes:RECIPE_BY_ID,layouts:NEW_LAYOUTS,classic,last:SETTLED,
  filed:[...combos(1000,3000),...classic.slice(SETTLED).map(key)]}),...classic.slice(SETTLED));
}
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
