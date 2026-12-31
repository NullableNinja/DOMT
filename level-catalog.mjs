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
export const SHAPE_BY_ID=Object.fromEntries(SHAPES.map(o=>[o.id,o]));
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
export const RECIPE_BY_ID=Object.fromEntries(RECIPES.map(o=>[o.id,o]));
// Journey sheets are authored as a sequence. Seed offsets let us certify one board
// without changing the layout of any other level or any Board Laboratory seed.
const page=(recipe,shape,moves,amount,colors=6,extra='',seed=0)=>({recipe,shape,moves,amount,colors,extra,seed});
export const CAMPAIGN=[
 // Meadow. One new rule at a time.
 page('first','pocket',18,0,5,'',23),
 page('walls','postcard',18,4,5,'',5),
 page('slime','diamond',19,5,5,'',262),
 page('windows','window',19,6,5,'',6),
 page('seams','full-sheet',20,3,5),
 page('fold','fold-margin',22,4,5),
 page('delivery','ribbon',23,3,5,'',12),
 page('workshop','corner-cut',22,5,5,'',3),
 page('wind','compass',23,4,5,'',4),
 page('first','full-sheet',20,0,5,'',15),
 // Mushroom Mile. Introduce the mechanisms and their counters.
 page('press','arch',22,5,5,'',1),
 page('restore','heartfold',21,4,5,'',5),
 page('portals','shelves',24,5,5,'',4),
 page('current','window',23,5,5,'',9),
 page('chromatic','compass',22,5,5,'',6),
 page('shutters','envelope',22,5,5,'',2),
 page('frost','diamond',24,6,5),
 page('creases','hourglass',23,6,5,'',5),
 page('pods','folio',25,4,5,'',1),
 page('seams','diamond',23,4,5,'',28),
 // Cloudbound. Put the sixth element in play on larger sheets.
 page('scorch','cliffs',22,6,6,'',2),
 page('mixed','butterfold',23,7,5,'',1),
 page('archive','quadrants',25,6,6,'',3),
 page('foil','folio',23,7,6,'',3),
 page('storm','accordion',25,6,6,'',5),
 page('rescue','keyhole',26,5,5,'',5),
 page('portals','islets',24,6,6,'seams',2),
 page('delivery','long-bookmark',26,5,5,'',2),
 page('current','corner-cut',24,6,6,'wind',2),
 page('wind','bridge',24,5),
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
export const CAMPAIGN_LENGTH=CAMPAIGN.length;
// Each column of ten post-story levels has a distinct rhythm. The pools are
// disjoint, so a player never sees a repeated scenario before the next battle.
// Deliveries always stay vertical and use just seams as a possible extra rule.
const rotations=[
 ['walls','slime','windows'],
 ['fold','shutters'],
 ['wind','current','portals'],
 ['delivery','pods','rescue'],
 ['chromatic','workshop'],
 ['restore','creases','seams'],
 ['archive','press','frost'],
 ['scorch','foil'],
 ['mixed','storm']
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
 const cycle=Math.floor((level-1-CAMPAIGN_LENGTH)/10),slot=(level-1)%10;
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
  if(base.feature==='seams')features=['wind','current','portals','restore'];
  if(['quadrants','shelves'].includes(shape))features=features.filter(f=>f!=='restore');
  extra=pick(features,7);
 }
 const amount=Math.min(12,Math.max(base.types.length,[5,5,6,4,7,7,7,8,9][slot]+(slot>=4?Math.min(2,tier):0)));
 const moves=[22,24,26,31,25,27,28,29,29][slot]+Number(narrow)*3+Number(colors===6)*2+(recipe==='archive'?3:0);
 return {...page(recipe,shape,moves,amount,colors,extra),collection:16+slot+tier,collectFoil:recipe==='foil'};
}
export function chooseRecipe(level,variant=0,forced=null){
 if(forced&&RECIPE_BY_ID[forced])return RECIPE_BY_ID[forced];
 return RECIPE_BY_ID[(CAMPAIGN[level-1]||endlessPage(level,variant)).recipe];
}
export function chooseShape(level,variant,recipe,forced=null){
 if(forced&&SHAPE_BY_ID[forced])return SHAPE_BY_ID[forced];
 const arr=recipe.shapes.map(x=>SHAPE_BY_ID[x]).filter(Boolean);
 return arr[(level-1+variant*7)%arr.length]||SHAPE_BY_ID['full-sheet'];
}
export function recipeForLevel(level,variant=0){
 const stage=CAMPAIGN[level-1]||endlessPage(level,variant);
 return {recipe:RECIPE_BY_ID[stage.recipe],shape:SHAPE_BY_ID[stage.shape],boss:level%10===0};
}
