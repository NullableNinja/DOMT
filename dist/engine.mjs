import {attachFastener,hitFastener} from './fasteners.mjs';
import {isMarked,ruleBook,attachMarks,settleMarks,startMarks,swapMarks,hitMarks,riders,landMarks,advanceMarks,stampMarks,workMarks,slidesIn,isMill,isDraft,rollPath,markAims,markProgress,hintBoard} from './rulebook.mjs';
// Pure deterministic puzzle engine. Browser-independent.
import {recast,bossPlan,setList} from './curriculum.mjs';
import {arrange} from './scenes.mjs';
import {chooseMarks,reachable,styleFor,blockDamage} from './boss-aim.mjs';
import {bigBoss,beatOf,throwsOf} from './big-bosses.mjs';
import {bossTune} from './level-numbers.mjs';
import {FILE_SEED,FILE_SHEETS} from './today-sheets.mjs';
import {SHAPES,SHAPE_BY_ID,RECIPES,RECIPE_BY_ID,chooseRecipe,chooseShape,mustBeHere,recipeForLevel,endlessPage,longPage,CAMPAIGN,CLASSIC,CAMPAIGN_LENGTH,onLongFile} from './level-catalog.mjs';
export {SHAPES,RECIPES,SHAPE_BY_ID,RECIPE_BY_ID,CAMPAIGN_LENGTH};
export const COLORS=['Flame','Water','Lightning','Earth','Spirit','Air'];
export const OBSTACLES={
 crate:{name:'Cardboard crate',hp:1,icon:'▤',solid:true,sprite:0,rule:'Match beside it or hit it with a power-up. Opens a blocked space.'},
 slime:{name:'Paper slime',hp:2,icon:'◕',sprite:9,rule:'Match directly on the slime twice.'},
 laminate:{name:'Laminate',hp:2,icon:'◈',rule:'Match directly on it twice.'},
 envelope:{name:'Sealed letter',hp:2,icon:'✉',solid:true,sprite:2,rule:'Match beside the letter twice or hit it with a power-up.'},
 glue:{name:'Glue',hp:1,icon:'●',rule:'Locks swaps. Clear a match on it.'},
 staple:{name:'Staples',hp:2,icon:'⌇',rule:'Locks swaps. Match directly twice.'},
 ink:{name:'Ink blot',hp:1,icon:'✱',rule:'Match directly on the stained tile.'},
 wax:{name:'Wax seal',hp:2,icon:'✿',rule:'Hit it twice with direct matches or power-ups.'},
 cocoon:{name:'Cocoon',hp:3,icon:'◉',rule:'Match beside it three times.'},
 ribbon:{name:'Ribbon',hp:3,icon:'╳',rule:'Match on or beside it three times.'},
 scorch:{name:'Scorch',hp:1,icon:'♨',rule:'Match on or beside it. Untouched scorch can spread every third move.'},
 foil:{name:'Foil seal',hp:1,icon:'ϟ',sprite:6,rule:'Only a power-up or tool can break the seal.'},
 corrugated:{name:'Corrugated wall',hp:3,icon:'▤',solid:true,sprite:1,rule:'Three adjacent matches or tool hits open this blocked space.'},
 frost:{name:'Frozen paper',hp:2,icon:'❄',sprite:8,rule:'Anchors the piece in place. Match directly on it twice.'},
 elementseal:{name:'Element seal',hp:2,icon:'✧',rule:'Match the indicated element beside or on it, or hit with a power-up.'},
 flap:{name:'Folded gate',hp:2,icon:'⌑',solid:true,sprite:4,rule:'Match beside the gate twice to unfold a hidden section.'},
 press:{name:'Ink press',hp:3,icon:'▣',solid:true,sprite:3,rule:'Match beside it three times. It can stamp fresh ink every third move.'},
 shutter:{name:'Paper shutter',hp:2,icon:'▥',solid:true,sprite:5,rule:'Match beside an open shutter twice. Powers also work when closed.'},
 cache:{name:'Tool parcel',hp:2,icon:'✦',solid:true,sprite:7,rule:'Two adjacent hits reveal a paper power-up.'},
 crease:{name:'Stubborn crease',hp:2,icon:'⌁',rule:'Match directly twice. Recovers a layer if untouched for two moves.'},
 colorlock:{name:'Chromatic lock',hp:5,icon:'◆',solid:true,rule:'Collect five of the marked element anywhere. Powers can also damage the lock.'},
 pod:{name:'Seed pod',hp:2,icon:'●',solid:true,sprite:10,rule:'Two adjacent hits release a parcel to deliver to an exit.'},
 safe:{name:'Petty cash safe',hp:2,icon:'$',solid:true,rule:'Match beside it twice to earn a move.'},
 cabinet:{name:'File cabinet',hp:3,icon:'▥',solid:true,rule:'Adjacent matches remove one drawer. A power hit removes two.'},
 copier:{name:'Copy machine',hp:2,icon:'▧',solid:true,rule:'Match beside it twice. It spits out two Paper Airplanes if space permits.'},
 shredder:{name:'Shredder',hp:2,icon:'⋮',solid:true,rule:'Match beside it twice before it dumps scraps every third turn.'},
 mailbox:{name:'Pneumatic mailbox',hp:1,icon:'➤',solid:true,rule:'Match beside it to send a rocket through its row.'},
 archivebox:{name:'Side drawer',hp:3,icon:'↔',solid:true,rule:'Match to its left or right three times, or hit with powers.'},
 desk:{name:'Rolltop desk',hp:3,icon:'↕',solid:true,rule:'Match above or below it three times, or hit with powers.'},
 vault:{name:'Double vault',hp:2,icon:'⬟',solid:true,rule:'Only two power or tool hits open this vault.'},
 tape:{name:'Packing tape',hp:1,icon:'◩',rule:'Piece locked. Match beside it or fire a power through it.'},
 memo:{name:'Overdue memo',hp:1,icon:'＋',rule:'Match directly on it to gain one move.'},
 payroll:{name:'Pay stub',hp:1,icon:'¢',rule:'Match on it to cash a bonus of 500 points.'},
 spotlight:{name:'Desk lamp',hp:1,icon:'✸',rule:'Match directly on it to leave a Paper Popper in its place.'},
 carbon:{name:'Carbon sheet',hp:2,icon:'❖',rule:'Match directly on it twice. It prints matching pieces on adjacent squares.'},
 paperwork:{name:'Paperwork',hp:2,icon:'≡',rule:'Match on or beside twice. Clears all ink across its row.'},
 blackout:{name:'Redaction',hp:1,icon:'▬',rule:'Match on it. Every second turn it stains the nearest clear cell in its row.'},
 bubble:{name:'Bubble wrap',hp:1,icon:'◌',rule:'Match on it. The pop hits adjacent obstacles and can set off more bubbles.'},
 lanyard:{name:'Security badge',hp:2,icon:'Ω',rule:'Piece locked. Match on or beside it twice.'},
 clock:{name:'Time clock',hp:1,icon:'◷',rule:'Match on or beside it. Gains one layer every third turn, up to three.'},
 magnet:{name:'Desk magnet',hp:2,icon:'∩',rule:'Match on it twice. Every third turn it pulls a piece of its own color next door.'},
 contract:{name:'Binding contract',hp:3,icon:'§',rule:'One direct match voids it. An adjacent match removes two layers.'},
 overtime:{name:'Unpaid overtime',hp:2,icon:'⌛',rule:'Match on or beside twice. It regains both layers after three untouched turns.'},
 docket:{name:'Court docket',hp:2,icon:'¶',rule:'Match directly twice, or once in a cascade.'},
 audit:{name:'Audit notice',hp:2,icon:'✓',rule:'Two adjacent matches or one power hit. Matching on it fails inspection.'},
 receipt:{name:'Itemized receipt',hp:7,icon:'#',rule:'Collect seven of its marked element anywhere or hit it with one power.'},
 permit:{name:'Permit to defeat',hp:2,icon:'✎',solid:true,rule:'Match beside this form twice to file it. The boss cannot lose until you do.'},
 printer:{name:'Printer jam',hp:1,icon:'▨',solid:true,rule:'Match beside it to clear the jam before the next row feeds.'}
};
export const POWERS={row:'Paper Rocket',col:'Paper Rocket',plane:'Paper Airplane',bomb:'Paper Popper',prism:'Confetti Bomb',kite:'Cutting Kite',stamp:'Rubber Stamp',fan:'Paper Fan',crane:'Origami Crane',dragon:'Paper Popper'};
export const POWER_RULES={
 row:{make:'4 across',rule:'Rips through the entire row.'},
 col:{make:'4 down',rule:'Rips through the entire column.'},
 plane:{make:'2×2 square',rule:'Clears nearby pieces and flies to a goal. Pair with a rocket to launch it at the best line.'},
 bomb:{make:'5 in a T, L or +',rule:'Bursts into a 3×3 patch.'},
 prism:{make:'5 in a line',rule:'Swap with a color to scatter confetti across every piece of that color. Tap to clear the most common color.'},
 kite:{make:'T, L or + with 6+ pieces',rule:'Slices both diagonals from corner to corner.'},
 stamp:{make:'4 in a line joined to a square',rule:'Stamps the border of a 5×5 box and its center.'},
 fan:{make:'A square joined to a line of 3',rule:'Sweeps a row and a shorter row above and below it.'},
 crane:{make:'T with a 5-piece bar or 6+ in a line',rule:'Flies to three priority targets. Fires twice as many when paired with another crane.'}
};
export const FOLDS={
 book:{name:'Book Fold',rule:'Swap two pieces that mirror each other across the middle.'},
 copy:{name:'Carbon Copy',rule:'Copy a power onto the piece that mirrors it.'},
 accordion:{name:'Accordion Fold',rule:'Squeeze a row. The middle two pieces pop.'},
 tear:{name:'Tear Away',rule:'Rip out a whole column. Free, once a level.'},
 fusion:{name:'Origami Fusion',rule:'Combine two powers, however far apart they are.'}
};
import {BOSSES,REGIONS} from './office.mjs';
import {bossAt,actsAs} from './boss-order.mjs';
export {BOSSES,REGIONS};
const clone=x=>JSON.parse(JSON.stringify(x));
export const copy=clone;
function rng(s){s.rng=(Math.imul(s.rng,1664525)+1013904223)>>>0;return s.rng/4294967296}
function pick(s,a){return a[Math.floor(rng(s)*a.length)]}
function tile(s){return {c:Math.floor(rng(s)*s.colors),p:null}}
export const coords=(s,i)=>[Math.floor(i/s.n),i%s.n];
const index=(s,r,c)=>r>=0&&c>=0&&r<s.n&&c<s.n?r*s.n+c:-1;
export function neighbors(s,i){let [r,c]=coords(s,i);return [[r-1,c],[r+1,c],[r,c-1],[r,c+1]].map(([a,b])=>index(s,a,b)).filter(j=>j>=0&&s.mask[j])}
export const isSolid=(s,i)=>!!(s.schema>=2&&OBSTACLES[s.obstacles?.[i]?.type]?.solid);
const locked=(s,i)=>['glue','staple','frost','tape','lanyard'].includes(s.obstacles?.[i]?.type);
const seamBetween=(s,a,b)=>s.seams?.some(e=>e.hp>0&&((e.a===a&&e.b===b)||(e.b===a&&e.a===b)));
export const blockedSwap=(s,a,b)=>locked(s,a)||locked(s,b)||seamBetween(s,a,b);
// Rescue (rescue.mjs): nothing falls in from above, and a space that ran empty closes for good.
export const TIMED=1800,UNTIMED=9036;
export const runsDry=s=>!!s?.bonus&&(s.initialMoves===TIMED||s.initialMoves===UNTIMED);
const occupiable=(s,i)=>s.mask[i]&&!isSolid(s,i);
const isColor=(s,i,c)=>c>=0&&i>=0&&s.mask[i]&&s.tiles[i]&&s.tiles[i].c===c&&s.tiles[i].p!=='prism';
export function findMatches(s){
 const runs=[],n=s.n;
 for(let axis=0;axis<2;axis++)for(let a=0;a<n;a++){
  let run=[],prev=-1;
  for(let b=0;b<=n;b++){
   let i=b<n?(axis===0?a*n+b:b*n+a):-1,t=i>=0?s.tiles[i]:null,c=t&&s.mask[i]&&t.p!=='prism'?t.c:-1;
   if(c!==prev||c<0){if(run.length>=3)runs.push({cells:run,kind:axis===0?'h':'v'});run=[]}
   if(c>=0)run.push(i);prev=c;
  }
 }
 for(let r=0;r<n-1;r++)for(let c=0;c<n-1;c++){let i=r*n+c,t=s.tiles[i];if(t&&t.c>=0&&[i+1,i+n,i+n+1].every(j=>isColor(s,j,t.c))&&t.p!=='prism')runs.push({cells:[i,i+1,i+n,i+n+1],kind:'square'})}
 const groups=[];
 for(const run of runs){
  let hits=groups.filter(g=>run.cells.some(i=>g.cells.includes(i)));
  if(!hits.length)groups.push({cells:[...run.cells],runs:[run]});
  else{let g=hits[0];g.cells=[...new Set([...g.cells,...run.cells,...hits.slice(1).flatMap(x=>x.cells)])];g.runs.push(run,...hits.slice(1).flatMap(x=>x.runs));for(const h of hits.slice(1))groups.splice(groups.indexOf(h),1)}
 }
 for(const g of groups){
  let lines=g.runs.filter(r=>r.kind!=='square'),long=lines.find(r=>r.cells.length>=5),h=lines.find(r=>r.kind==='h'),v=lines.find(r=>r.kind==='v'),four=lines.find(r=>r.cells.length===4);
  // A single creation per connected match. Larger formations outrank embedded ones.
  const squares=g.runs.length-lines.length;
  g.power=lines.some(r=>r.cells.length>=6)||long&&h&&v?'crane':long?'prism':squares>=2||four&&squares?'stamp':
   squares&&lines.length?'fan':h&&v?(g.cells.length>=6?'kite':'bomb'):
   four?(four.kind==='h'?'row':'col'):squares?'plane':null;
 }
 return groups;
}
// Only the swapped cells can start a new line or square on a settled board.
// This avoids a full-board search for every candidate on every hint.
function matchesAt(s,i){
 const t=s.tiles[i],n=s.n,c=t?.c;
 if(!t||c<0||t.p==='prism')return false;
 const col=i%n,eq=j=>isColor(s,j,c);
 const l=col>0&&eq(i-1),r=col<n-1&&eq(i+1),u=eq(i-n),d=eq(i+n);
 return (l&&(r||col>1&&eq(i-2)))||(r&&col<n-2&&eq(i+2))||
  (u&&(d||eq(i-2*n)))||(d&&eq(i+2*n))||
  (l&&(u&&eq(i-n-1)||d&&eq(i+n-1)))||(r&&(u&&eq(i-n+1)||d&&eq(i+n+1)));
}
export function legalMoves(s,limit=Infinity){
 if((s.combinationDemo||s.lesson)&&s.status==='playing'){
  if(s.opening)return [{a:s.opening.a,b:s.opening.b}];
  if(s.followUp!=null)return [{a:s.followUp,b:s.followUp}];
 }
 let moves=[];
 for(let i=0;i<s.tiles.length;i++)if(s.tiles[i]){
  if(s.tiles[i].p&&moves.push({a:i,b:i})>=limit)return moves;
  if(locked(s,i)||s.tiles[i].cargo&&!s.tiles[i].pulp)continue;
  for(const j of neighbors(s,i))if(j>i&&s.tiles[j]&&(!s.tiles[j].cargo||s.tiles[j].pulp)&&!blockedSwap(s,i,j)){
   if(s.tiles[i].pulp||s.tiles[j].pulp){if(slidesIn(s,i,j)&&moves.push({a:i,b:j})>=limit)return moves;continue}
   if(s.shift==='perfect'&&(!s.tiles[i].p||!s.tiles[j].p))continue;
   if(s.tiles[i].p||s.tiles[j].p){if(moves.push({a:i,b:j})>=limit)return moves;continue}
   if(s.tiles[i].c===s.tiles[j].c)continue;
   if(s.concept&&slidesIn(s,i,j)){if(moves.push({a:i,b:j})>=limit)return moves;continue}
   [s.tiles[i],s.tiles[j]]=[s.tiles[j],s.tiles[i]];
   const g=matchesAt(s,i)||matchesAt(s,j);
   [s.tiles[i],s.tiles[j]]=[s.tiles[j],s.tiles[i]];
   if(g&&moves.push({a:i,b:j})>=limit)return moves;
  }
 }
 return moves;
}
function freshBoard(s){
 for(let tries=0;tries<80;tries++){
  const retained=s.tiles||[];s.tiles=s.mask.map((x,i)=>occupiable(s,i)?(retained[i]?.cargo?retained[i]:tile(s)):null);
  // Build a stable board by rejecting any local color that creates a match.
  for(let i=0;i<s.tiles.length;i++)if(s.tiles[i]&&!s.tiles[i].cargo){
   let [r,c]=coords(s,i),allowed=[];
   for(let color=0;color<s.colors;color++){
    const left=c>=2&&isColor(s,i-1,color)&&isColor(s,i-2,color);
    const up=r>=2&&isColor(s,i-s.n,color)&&isColor(s,i-2*s.n,color);
    const square=r>0&&c>0&&[i-1,i-s.n,i-s.n-1].every(j=>isColor(s,j,color));
    if(!left&&!up&&!square)allowed.push(color);
   }s.tiles[i].c=pick(s,allowed);
  }
  if(!findMatches(s).length&&legalMoves(s,2).length>=2)return;
 }
 // Preserve goals and geometry on an exceptionally constrained board. A folded glider creates a legal move.
 const i=s.tiles.findIndex((t,j)=>t&&t.c>=0&&!isSolid(s,j));
 if(i>=0&&!findMatches(s).length){s.tiles[i].p='plane';return}
 throw Error('Unable to generate board');
}
// Pieces for a board that somebody drew, see maker.mjs. Throws if it has no room for any.
export function dealBoard(s){freshBoard(s);return s}
const goal=(s,kind,total,extra={})=>{if(total>0)s.goals.push({kind,total,done:0,...extra})};
const active=s=>s.mask.map((ok,i)=>ok?i:-1).filter(i=>i>=0);
const reserve=(s,i)=>s.reserved.includes(i)||!!s.obstacles[i];
const put=(s,i,type,isGoal=true,extra={})=>{if(!s.mask[i]||s.obstacles[i]||!OBSTACLES[type])return false;s.obstacles[i]={type,hp:OBSTACLES[type].hp,goal:isGoal,...extra};return true};
function findLanes(s){let lanes=[];for(let c=0;c<s.n;c++){let a=[];for(let r=0;r<=s.n;r++){let i=r*s.n+c;if(r<s.n&&s.mask[i])a.push(i);else{if(a.length>=3)lanes.push(a);a=[]}}}return lanes.sort((a,b)=>b.length-a.length)}
function addCargoSetup(s,count=2){
 let lanes=findLanes(s),used=new Set();for(let lane of lanes){if(used.has(lane[0]%s.n))continue;let a=lane[0],b=lane.at(-1);if(reserve(s,a)||reserve(s,b))continue;used.add(a%s.n);s.cargoStarts.push(a);s.exits.push(b);s.reserved.push(a,b);if(s.cargoStarts.length>=count)break}
}
function addSeams(s,count=5){
 let mid=Math.floor(s.n/2)-1,pairs=[];
 for(let r=0;r<s.n;r++){let a=r*s.n+mid,b=a+1;if(s.mask[a]&&s.mask[b])pairs.push({a,b,hp:1})}
 if(pairs.length<count){for(let a of active(s)){let b=a+s.n;if(s.mask[b]&&!pairs.some(e=>e.a===a&&e.b===b))pairs.push({a,b,hp:1});if(pairs.length>=count)break}}
 s.seams=pairs.slice(0,count);
}
function addPortals(s){
 let n=s.n,pairs=[],used=new Set();
 // Prefer genuine gaps. A portal sends a piece from an upstream segment to an empty inlet below.
 for(let c=0;c<n&&pairs.length<3;c++){for(let r=0;r<n-2;r++){let a=r*n+c;if(!s.mask[a]||s.mask[a+n])continue;for(let rr=r+2;rr<n;rr++){let b=rr*n+c;if(s.mask[b]&&!used.has(a)&&!used.has(b)){pairs.push({from:a,to:b});used.add(a);used.add(b);r=n;break}}}}
 if(!pairs.length){let lanes=findLanes(s);for(let k=0;k+1<lanes.length&&pairs.length<2;k+=2){let a=lanes[k].at(-1),b=lanes[k+1][0];if(a!==b&&!used.has(a)&&!used.has(b)){pairs.push({from:a,to:b});used.add(a);used.add(b)}}}
 s.portals=pairs;s.reserved.push(...used);
}
function addCurrent(s){
 let n=s.n;outer:for(let size of [4,3,2])for(let r=0;r<=n-size;r++)for(let c=0;c<=n-size;c++){
  let p=[];for(let x=0;x<size;x++)p.push(r*n+c+x);for(let y=1;y<size;y++)p.push((r+y)*n+c+size-1);for(let x=size-2;x>=0;x--)p.push((r+size-1)*n+c+x);for(let y=size-2;y>=1;y--)p.push((r+y)*n+c);
  if(p.every(i=>s.mask[i])){s.current=p;s.reserved.push(...p);break outer}
 }
}
function addFold(s){
 let n=s.n,all=active(s),hidden=all.filter(i=>Math.floor(i/n)>=n-2&&i%n>=n-3);
 if(hidden.length<3){hidden=all.slice(-Math.min(5,all.length>>2))}
 const set=new Set(hidden),gate=all.find(i=>!set.has(i)&&neighbors(s,i).some(j=>set.has(j))&&neighbors(s,i).some(j=>!set.has(j)));
 if(gate==null||!hidden.length)return;
 hidden.forEach(i=>s.mask[i]=false);s.fold={gate,cells:hidden,opened:false};s.reserved.push(gate);
 put(s,gate,'flap',false);
}
function addRestore(s){
 let all=active(s),m=Math.floor(s.n/2)*s.n+Math.floor(s.n/2),i=s.mask[m]?m:all[Math.floor(all.length/2)],seed=[i,...neighbors(s,i).slice(0,2)];
 s.patches=Array(s.n*s.n).fill(false);seed.forEach(j=>{s.patches[j]=true;s.reserved.push(j)});
}
function setupFeature(s,feature,parcels){
 if(feature==='seams'||feature==='cargo-seams')addSeams(s,Math.min(5,s.n-1));
 if(feature==='fold')addFold(s);
 if(feature==='cargo'||feature==='cargo-seams')addCargoSetup(s,parcels||(s.n===6?1:2));
 if(feature==='portals')addPortals(s);
 if(feature==='current')addCurrent(s);
 if(feature==='wind')s.gravity={dir:['down','left','up','right'][s.variant%4],rotates:true};
 if(feature==='restore')addRestore(s);
}
function placeObstacles(s,recipe,page){
 let all=active(s),count=Math.min(recipe.amount+(page?0:Math.min(3,Math.floor(s.level/30))),Math.floor(all.length*.25)),types=recipe.types;
 if(!count||!types.length)return;
 const mid=(s.n-1)/2,anchor=pick(s,all);
 for(let j=0;j<count;j++){
  let type=j<types.length?types[j]:pick(s,types);
  if(!OBSTACLES[type])continue;
  if(type==='foil'&&s.obstacles.filter(o=>o?.type==='foil').length>=4)type='slime';
  if(type==='press'&&s.obstacles.filter(o=>o?.type==='press').length>=2)type='ink';
  if(type==='colorlock'&&s.obstacles.filter(o=>o?.type==='colorlock').length>=3)type='elementseal';
  let candidates=all.filter(i=>!reserve(s,i)&&neighbors(s,i).length>=2);
  // Cluster blockers into authored patterns, not solely random scatter.
  if(type==='pod')candidates=candidates.filter(i=>findLanes(s).some(l=>l.includes(i)&&l.indexOf(i)<l.length-2&&!reserve(s,l.at(-1))));
  if(type==='archivebox'||type==='desk'){
   candidates=candidates.filter(i=>neighbors(s,i).some(j=>!reserve(s,j)&&
    (type==='desk'?Math.abs(j-i)===s.n:Math.abs(j-i)===1)));
  }
  if(!candidates.length)continue;
  let scored=candidates.map(i=>{let [r,c]=coords(s,i),[ar,ac]=coords(s,anchor),v=rng(s)*2;
   if(recipe.id==='walls'||recipe.id==='shutters'||recipe.id==='archive')v+=Math.abs(r-mid)*.5-Math.abs(c-mid)*.3;
   if(recipe.id==='slime'||recipe.id==='restore'||recipe.id==='scorch')v-=Math.abs(r-ar)*.7+Math.abs(c-ac)*.7;
   if(recipe.id==='windows')v+=(4-neighbors(s,i).length)*1.4;
   if(recipe.id==='workshop'||recipe.id==='foil')v-=Math.abs(r-mid)*.35+Math.abs(c-mid)*.35;
   if(page?.pattern)v+=arrange(page.pattern,r,c,s.n,type);
   // Where matches seldom come by: at the rim, in corners and beside holes.
   if(page?.away)v+=page.away*((4-neighbors(s,i).length)*.9+Math.max(Math.abs(r-mid),Math.abs(c-mid))*.25);
   return {i,v};
  }).sort((a,b)=>b.v-a.v);
  let i=scored[0].i,extra={};
  if(type==='colorlock'||type==='elementseal'||type==='receipt')extra.color=Math.floor(rng(s)*s.colors);
  if(type==='shutter')extra.phase=j%2;
  if(type==='crease')extra.lastHit=0;
  if(type==='pod'){let lane=findLanes(s).find(l=>l.includes(i)&&l.indexOf(i)<l.length-2);extra.exit=lane.at(-1);if(!s.exits.includes(extra.exit))s.exits.push(extra.exit);s.reserved.push(extra.exit)}
  if(type==='archivebox'||type==='desk'){
   const open=neighbors(s,i).find(j=>!reserve(s,j)&&(type==='desk'?Math.abs(j-i)===s.n:Math.abs(j-i)===1));
   if(open!=null)s.reserved.push(open);
  }
  // `only` names the one kind that is the job. Everything else is just in the way.
  put(s,i,type,s.boss===null&&!page?.scenery&&(!page?.only||type===page.only),extra);
 }
}
// Variants from here up re-deal the board in today's campaign, not the older catalog.
export const REDEAL=0xf0000000;
export function makeLevel(level,variant=0,options={}){
 level=Math.max(1,Math.min(100000000,Math.floor(level)||1));
 let boss=options.boss===false||options.recipe?null:level%10===0?Math.floor(level/10-1)%BOSSES.length:null;
 if(options.boss===true)boss=Math.max(0,Math.floor(level/10-1))%BOSSES.length;
 const journey=!options.shape&&!options.recipe&&options.boss===undefined;
 if(journey&&!options.overtime)mustBeHere(level);
 // Overtime still uses its own v2.0 recipe stream, including its seeded tutorial.
 const plan=journey&&onLongFile(level)&&!variant&&!options.overtime?longPage(level):null;
 const postgame=plan&&(plan.tuned||options.deal)?plan:(journey&&(onLongFile(level)||options.overtime)?endlessPage(level,variant):null);
 // Dailies ask for a variant. They keep the boards they were checked on.
 let page=journey?postgame||(variant&&variant<REDEAL?CLASSIC[level-1]:variant>=FILE_SEED?FILE_SHEETS[level]:null)||CAMPAIGN[level-1]:null;
 // The tuning script tries other deals on the same page.
 if(page&&options.deal)page={...page,...options.deal};
 let {recipe,shape}=page?{recipe:RECIPE_BY_ID[page.recipe],shape:SHAPE_BY_ID[page.shape]}:recipeForLevel(level,variant);
 if(!journey){
  recipe=chooseRecipe(level,variant,options.recipe);
  shape=chooseShape(level,variant,recipe,options.shape);
 }
 // The curve lists a set and the Mail Room its obstacle types. The long file caps how many a recipe uses.
 if(page)recipe={...recipe,types:page.set?setList(page.set):page.types||recipe.types.slice(0,page.kinds),amount:page.amount,moves:page.moves};
 let feature=recipe.feature;
 // Boss recipes may alter terrain but never require noncombat objective completion.
 let n=shape.n,s={schema:2,level,variant,n,rng:(Math.imul(level,2654435761)+Math.imul(variant+(page?.seed||0),1717987))>>>0,colors:page?.colors||6,mask:[...shape.mask],tiles:[],obstacles:Array(n*n).fill(null),moves:recipe.moves,initialMoves:0,goals:[],score:0,turn:0,boss,bossHP:0,maxHP:0,combo:0,status:'playing',shape:shape.id,recipe:recipe.id,feature,gravity:{dir:'down',rotates:false},seams:[],portals:[],current:[],patches:null,fold:null,exits:[],cargoStarts:[],reserved:[],changedHazards:[],events:[]};
 setupFeature(s,feature,page?.parcels);
 if(page?.extra)setupFeature(s,page.extra,page.parcels);
 // Obstacles beside clips, tickets and the like leave the middle free for the marks.
 const kept=page?.fastener&&page.set?[30,31,32,39,40,41,48,49,50].filter(i=>!s.reserved.includes(i)):[];
 s.reserved.push(...kept);
 placeObstacles(s,recipe,page);
 if(kept.length)s.reserved=s.reserved.filter(i=>!kept.includes(i));
 if(boss!==null){
  // Campaign bosses mark their targets. Boards without `aims` keep the older, unmarked strikes. So do the
  // trial deals of the tuning scripts: they fit the plain sheet, and tune-bosses.mjs adds the marks after.
  if(page&&!options.deal)s.aims=[];
  s.phase=1;s.phaseTurn=0;s.finale=!!(page&&!postgame&&[300,1000,2000,3000,4000,5000,6000,7000].includes(level));
  if(page?.tactic)s.tactic={...page.tactic};
  s.maxHP=s.bossHP=page?.bossHP||[135,165,195,220,245,325][level/10-1]||150+Math.min(155,Math.floor(level/10)*15);
  if(BOSSES[boss].permit){
   const available=active(s).filter(i=>!s.obstacles[i]&&!s.cargoStarts.includes(i)&&!s.exits.includes(i));
   const priority=i=>neighbors(s,i).filter(j=>!isSolid(s,j)).length-(reserve(s,i)?5:0);
   available.sort((a,b)=>priority(b)-priority(a));
   if(available.length&&put(s,available[0],'permit',false))s.permitFiled=false;
  }
  s.moves=page?.moves||36;
  // Extra health and moves that keep each boss as hard as it was before the marks. See tune-bosses.mjs.
  if(s.aims&&options.tune!==false&&(!variant||variant>=REDEAL)){const [hp,more]=options.tune||bossTune(level,s.maxHP,s.moves);s.maxHP=s.bossHP=Math.max(40,s.maxHP+hp);s.moves+=more}
  if(journey&&!options.deal&&!options.overtime)recast(s,bossAt(level));
 }
 else{
  let obstacleCount=s.obstacles.filter(o=>o?.goal).length;
  if(page?.collect!=null){
   const colors=Array.from({length:s.colors},(_,c)=>c);
   for(let k=0;k<page.collect;k++)goal(s,'color',page.collection,{c:colors.splice(Math.floor(rng(s)*colors.length),1)[0]});
  }else if(page?.collectFoil||feature==='collect'||feature==='wind'||feature==='portals'||feature==='current'||feature==='press'||feature==='spread')goal(s,'color',level===1&&!page?.collection?10:page?.collection?page.collection:page?Math.min(28,13+Math.floor(level/4)):18+Math.min(14,Math.floor(level/7)),{c:level===1?0:Math.floor(rng(s)*s.colors)});
  // About one in six may stay where the last one would be a hunt.
  if(page?.spare)obstacleCount-=Math.round(obstacleCount/6);
  if(obstacleCount)goal(s,'obstacles',obstacleCount);
  if(s.fold)goal(s,'unfold',1);
  if(s.seams.length)goal(s,'seams',s.seams.length);
  let cargoCount=s.cargoStarts.length+s.obstacles.filter(o=>o?.type==='pod').length;
  if(cargoCount)goal(s,'cargo',cargoCount);
  if(s.patches){let total=Math.ceil(active(s).length*(page?.cover||.5));goal(s,'restore',total);s.goals.find(g=>g.kind==='restore').done=s.patches.filter(Boolean).length}
  if(!s.goals.length)goal(s,'color',24,{c:Math.floor(rng(s)*s.colors)});
  if(!page&&s.mask.filter(Boolean).length<45)s.moves+=3;
  if(!page&&level>30)s.moves+=Math.min(6,Math.floor(level/40));
 }
 if(page?.fastener){if(Object.hasOwn(ruleBook,page.fastener))attachMarks(s,page.fastener,page.tier,page.size);else attachFastener(s,page.fastener)}
 if(page?.also){let n=s.obstacles.filter(o=>o?.goal).length;if(page.spare)n-=Math.round(n/6);if(n)goal(s,'obstacles',n)}
 s.initialMoves=s.moves;freshBoard(s);
 for(let i of s.cargoStarts)if(s.tiles[i])s.tiles[i]={c:-1,p:null,cargo:true};
 if(findMatches(s).length||legalMoves(s,1).length<1)freshBoard(s);
 if(isMarked(s))settleMarks(s);
 for(const gift of page?[page.giftPower,page.secondGift]:[])if(POWERS[gift]){
  const center=(n-1)/2,dist=i=>Math.abs(i%n-center)+Math.abs(Math.floor(i/n)-center);
  const spot=active(s).filter(i=>s.tiles[i]&&!s.tiles[i].cargo&&!s.tiles[i].p&&!s.obstacles[i]).sort((a,b)=>dist(a)-dist(b))[0];
  if(spot!=null)s.tiles[spot].p=gift;
 }
 // The first swipe of level 2 makes an Airplane out of what the level asks for: Water and Flame trade places.
 if(page&&variant===0&&level===2)for(const t of s.tiles)if(t?.c<2)t.c=1-t.c;
 if(page&&variant===0&&[1,2,6,7].includes(level))s.opening={
  1:{a:14,b:20,power:'row'},2:{a:36,b:37,power:'plane'},6:{a:27,b:35,power:'prism'},7:{a:16,b:17,power:'bomb'}
 }[level];
 if(page&&level===8&&variant===0){
  s.tiles[17].p='row';s.tiles[18].p='bomb';s.opening={a:17,b:18,pair:true};
 }
 return s;
}
// Fixed two-move training cases. Each lesson starts on a settled board and uses
// the real move resolver. The second action is derived from where the new power
// actually lands after gravity, so the marker always follows the toy.
const LESSONS={
 row:[19,27,[25,26,27,28]],
 col:[26,27,[11,19,27,35]],
 plane:[19,27,[27,28,35,36]],
 bomb:[19,27,[26,27,28,35,43]],
 prism:[19,27,[25,26,27,28,29]],
 kite:[19,27,[25,26,27,28,35,43]],
 stamp:[19,27,[25,26,27,28,35,36]],
 fan:[19,27,[26,27,28,35,36]],
 crane:[19,27,[25,26,27,28,29,35,43]],
 slime:[19,27,[26,27,28]],
 foil:[19,27,[25,26,27,28]]
};
export function powerLesson(id){
 if(!Object.hasOwn(LESSONS,id))throw RangeError('Unknown lesson');
 const [a,b,pattern]=LESSONS[id];
 const s=makeLevel(1,0,{shape:'full-sheet',recipe:'first',boss:false});
 s.custom=true;s.lesson=id;s.goals=[];s.moves=s.initialMoves=2;
 for(let i=0;i<s.tiles.length;i++){
  s.tiles[i].c=1+(i%8+2*Math.floor(i/8))%5;
 }
 for(const i of pattern)s.tiles[i].c=0;
 s.tiles[b].c=s.tiles[a].c;s.tiles[a].c=0;
 s.opening={a,b};
 if(id==='slime'||id==='foil'){
  put(s,id==='slime'?27:31,id);goal(s,'obstacles',1);
  if(id==='foil')s.opening.power='row';
  if(id==='slime')for(const i of [11,18,20])s.tiles[i].c=1;
 }else{
  s.opening.power=id;goal(s,'fire',1,{power:id});
 }
 return s;
}
function line(s,i,axis){let [r,c]=coords(s,i);return s.mask.map((ok,j)=>ok&&(axis==='row'?Math.floor(j/s.n)===r:j%s.n===c)?j:-1).filter(j=>j>=0)}
function area(s,i,radius){let [r,c]=coords(s,i);return s.mask.map((ok,j)=>ok&&Math.abs(Math.floor(j/s.n)-r)<=radius&&Math.abs(j%s.n-c)<=radius?j:-1).filter(j=>j>=0)}
// Prioritize visible objectives and blocked deliveries before ordinary pieces.
// Reserving each destination prevents a squadron sending three planes to one seal.
function target(s,i,exclude=new Set()){
 let choices=active(s).filter(j=>j!==i&&!exclude.has(j)&&!s.tiles[j]?.cargo);
 if(!choices.length)return i;
 let cargoLanes=new Set();
 s.tiles.forEach((t,k)=>{if(t?.cargo)for(let j=k+s.n;s.mask[j];j+=s.n)cargoLanes.add(j)});
 const seams=new Set((s.seams||[]).filter(e=>e.hp>0).flatMap(e=>[e.a,e.b]));
 const color=s.goals.find(g=>g.kind==='color'&&g.done<g.total)?.c;
 const mail=new Set(markAims(s));
 // Where some may stay, a plane takes one it can finish and leaves the tough ones.
 const easy=mayStay(s)>0;
 let top=-1,best=[];
 for(const j of choices){
  const o=s.obstacles[j];
  let weight=o?.type==='permit'?150:o?.type==='flap'?105:o?.goal?100:cargoLanes.has(j)?85:seams.has(j)?75:o?60:s.tiles[j]?.c===color?45:1;
  if(easy&&o?.goal)weight-=Math.min(8,2*(o.hp-1));
  else if(o?.goal&&['foil','pod','press','cache','crease','vault','receipt','audit'].includes(o.type))weight+=9;
  if(o&&cargoLanes.has(j))weight+=10;
  if(mail.has(j))weight+=95;
  if(weight>top){top=weight;best=[]}
  if(weight===top)best.push(j);
 }
 return pick(s,best);
}
// Select the landing that helps the most, measured across the entire payload.
// A rocket stays aligned with its nose even if it flies across a board gap.
function payloadTarget(s,source,exclude,type){
 if(type!=='row'&&type!=='col')return target(s,source,exclude);
 const goalColor=s.goals.find(g=>g.kind==='color'&&g.done<g.total)?.c;
 const seams=new Set((s.seams||[]).filter(e=>e.hp>0).flatMap(e=>[e.a,e.b]));
 const route=new Set();
 for(const [i,t] of s.tiles.entries())if(t?.cargo)for(let j=i+s.n;s.mask[j];j+=s.n)route.add(j);
 const mail=new Set(markAims(s)),easy=mayStay(s)>0;
 const value=j=>{
  const o=s.obstacles[j];
  if(mail.has(j))return 90;
  return o?.type==='permit'||o?.type==='flap'?140:o?.goal?
   (easy?87-2*Math.min(6,o.hp):['vault','foil','receipt','audit'].includes(o.type)?110:85):
   route.has(j)?70:seams.has(j)?60:s.tiles[j]?.c===goalColor&&goalColor!==undefined?40:
   s.tiles[j]?.p&&!exclude.has(j)?30:o?15:s.tiles[j]?.cargo?0:1;
 };
 let choice=source,top=-1;
 for(const i of active(s)){
  if(exclude.has(i)||s.tiles[i]?.cargo)continue;
  const score=line(s,i,type).reduce((sum,j)=>sum+value(j),0)*200+
   value(i)+Math.abs(i%s.n-source%s.n)+Math.abs(Math.floor(i/s.n)-Math.floor(source/s.n));
  if(score>top){choice=i;top=score}
 }
 return choice;
}
const advanced=['kite','stamp','fan','crane'];
function flock(s,i,count,exclude=new Set([i])){
 const hits=[];
 for(let k=0;k<count;k++){
  const j=target(s,i,exclude);if(exclude.has(j))break;
  hits.push(j);exclude.add(j);
 }
 return hits;
}
function mostCommonColor(s,except=-1){
 const counts=Array(s.colors).fill(0);
 for(const t of s.tiles)if(t&&t.c>=0&&t.c!==except)counts[t.c]++;
 const high=Math.max(...counts);
 return high?counts.indexOf(high):null;
}
function powerCells(s,i,p,c){
 if(advanced.includes(p)){
  if(p==='crane')return flock(s,i,3);
  const [r,col]=coords(s,i);
  return active(s).filter(j=>{
   const x=Math.abs(col-j%s.n),y=Math.abs(r-Math.floor(j/s.n));
   if(p==='kite')return x===y;
   if(p==='stamp')return i===j||Math.max(x,y)===2;
   return y===0||y===1&&x<=2;
  });
 }
 if(p==='row'||p==='col')return line(s,i,p);
 if(p==='bomb')return area(s,i,1);
 if(p==='dragon')return [...area(s,i,2),...line(s,i,'row'),...line(s,i,'col')];
 if(p==='plane')return [i,...neighbors(s,i),target(s,i)];
 if(p==='prism'){c??=mostCommonColor(s);return s.tiles.map((t,j)=>t&&t.c===c?j:-1).filter(j=>j>=0)}
 return [i];
}
// Resolve a fusion once and send the renderer the exact launches, landing
// cells and hit lines. Other powers caught in the blast still chain as usual.
function combine(s,a,b,p,q){
 const set=new Set([a,b]),fx=[],c=s.tiles[b].c;
 const emit=(i,type,targets,combo,delay=0,color=c)=>{
  const cells=[...new Set(targets)].filter(j=>s.mask[j]);
  for(const j of cells)set.add(j);
  fx.push({i,type,c:color,targets:cells,combo,combined:true,delay});
 };
 const splash=(i)=>{for(const j of neighbors(s,i))set.add(j)};
 if(p==='prism'&&q==='prism'){
  const cells=active(s);
  emit(a,'prism',cells,'confetti-storm');emit(b,'prism',cells,'confetti-storm',75);
 }else if(p==='prism'||q==='prism'){
  let source=p==='prism'?a:b,other=source===a?b:a,{c:color,p:kind}=s.tiles[other];
  let cells=powerCells(s,source,'prism',color).filter(j=>j!==source);
  emit(source,'prism',cells,'confetti-chain',0,color);
  const landed=new Set();
  for(let [k,i] of cells.entries()){
   let targets;
   if(kind==='plane'){
    let t=target(s,i,landed);landed.add(t);targets=[t];splash(i);
   }else targets=powerCells(s,i,kind,color);
   emit(i,kind,targets,'confetti-chain',250+(k%4)*50,color);
  }
 }else if(p==='plane'&&q==='plane'){
  const landed=new Set([a,b]);
  for(let k=0;k<3;k++){
   let i=k===1?a:b,t=target(s,i,landed);landed.add(t);
   emit(i,'plane',[t],'squadron',k*75);
  }
  splash(a);splash(b);
 }else if(p==='plane'||q==='plane'){
  const source=p==='plane'?a:b,other=p==='plane'?q:p;
  const t=payloadTarget(s,source,new Set([a,b]),other),combo=other==='bomb'?'airburst':'airmail';
  emit(source,'plane',[t],combo);fx.at(-1).payload=other;fx.at(-1).cargoOrigin=source===a?b:a;splash(a);splash(b);
  emit(t,other,other==='bomb'?area(s,t,2):powerCells(s,t,other,c),combo,620);
 }else if(advanced.includes(p)||advanced.includes(q)){
  const combo=p===q?'overtime':'double-duty';
  if(p==='crane'||q==='crane'){
   const origin=p==='crane'?a:b,other=p==='crane'?q:p;
   const points=flock(s,origin,other==='crane'?6:3,new Set([a,b]));
   emit(origin,'crane',points,combo);
   if(other!=='crane')for(const [k,j] of points.entries())emit(j,other,powerCells(s,j,other,c),combo,400+k*75);
  }else{
   emit(a,p,powerCells(s,a,p,c),combo);
   emit(b,q,powerCells(s,b,q,c),combo,110);
   // The fold reinforces both impact points. A doubled stamp fills the die.
   if(p===q){
    const targets=p==='stamp'?area(s,b,2):p==='fan'?[...line(s,b,'col'),...line(s,a,'col')]:[...line(s,b,'row'),...line(s,b,'col')];
    emit(b,p,targets,combo,220);
   }else {splash(a);splash(b)}
  }
 }else if(p==='bomb'&&q==='bomb'){
  emit(a,'bomb',area(s,a,3),'big-pop');emit(b,'bomb',area(s,b,3),'big-pop',90);
 }else if(p==='bomb'||q==='bomb'){
  // Choose three real lanes per axis even when the activation is at a corner.
  const [r,col]=coords(s,b);
  for(const axis of ['row','col']){
   const at=axis==='row'?r:col;
   const lanes=Array.from({length:s.n},(_,k)=>k).sort((x,y)=>Math.abs(x-at)-Math.abs(y-at));
   let k=0;
   for(const lane of lanes){
    let j=axis==='row'?lane*s.n+col:r*s.n+lane,targets=line(s,j,axis);
    if(!targets.length)continue;
    if(!s.mask[j])j=targets.reduce((best,x)=>Math.abs(x-j)<Math.abs(best-j)?x:best);
    emit(j,axis,targets,'barrage',k*55);
    if(++k===3)break;
   }
  }
 }else{
  emit(b,'row',line(s,b,'row'),'crossfire');emit(b,'col',line(s,b,'col'),'crossfire');
 }
 return {set:[...set],initialFX:fx};
}
function addGoal(s,kind,n=1){
 const g=s.goals.find(x=>x.kind===kind);if(!g)return;
 g.done=Math.min(g.total,g.done+n);
 // Whatever is left may stay. Nothing aims at it any more.
 if(kind==='obstacles'&&g.done>=g.total)for(const o of s.obstacles)if(o?.goal)o.goal=false;
}
// How many obstacles may stay: the board holds these on top of what its goal asks for.
export function mayStay(s){
 const g=s.goals.find(x=>x.kind==='obstacles');
 return g?Math.max(0,s.obstacles.filter(o=>o?.goal).length-(g.total-g.done)):0;
}
// Layers still to break, counting only the easiest obstacles the goal needs.
const powerOnly=new Set(['foil','vault']);
function layersLeft(s){
 const g=s.goals.find(x=>x.kind==='obstacles'),hard=o=>o.hp+(powerOnly.has(o.type)?9:0);let all=s.obstacles.filter(o=>o?.goal&&o.type!=='permit');
 if(mayStay(s))all=all.sort((x,y)=>hard(x)-hard(y)).slice(0,g.total-g.done);
 return all.reduce((n,o)=>n+o.hp,0);
}
function recordEvent(s,type,indices,detail=''){s.events??=[];s.events.push({type,indices,detail})}
const directOnly=new Set(['laminate','glue','staple','ink','wax','slime','frost','crease',
 'memo','payroll','spotlight','carbon','blackout','bubble','magnet']);
function hit(s,i,set,powerSet,removed,spawns,chain){
 let o=s.obstacles[i];if(!o)return;
 let direct=set.has(i),near=neighbors(s,i),adj=near.some(j=>set.has(j)),powered=powerSet.has(i),damage=0;
 if(o.type==='colorlock'||o.type==='receipt'){
  damage=o.type==='receipt'&&powered?o.hp:[...set].filter(j=>s.tiles[j]?.c===o.color).length+(powered?1:0);
 }
 else if(o.type==='elementseal')damage=powered||[i,...near].some(j=>set.has(j)&&s.tiles[j]?.c===o.color)?1:0;
 else if(o.type==='foil'||o.type==='vault')damage=powered?1:0;
 else if(o.type==='shutter')damage=powered||((Math.max(0,s.turn-1)%2)===(o.phase||0)&&adj)?1:0;
 else if(o.type==='archivebox'||o.type==='desk')damage=powered||near.some(j=>set.has(j)&&Math.abs(j-i)===(o.type==='desk'?s.n:1))?1:0;
 else if(o.type==='tape')damage=powered||adj?1:0;
 else if(o.type==='cabinet'||o.type==='audit')damage=powered?2:adj?1:0;
 else if(o.type==='contract')damage=direct?3:adj?2:0;
 else if(o.type==='docket')damage=direct?(chain>1?2:1):0;
 else if(directOnly.has(o.type))damage=direct?1:0;
 else damage=direct||adj?1:0;
 if(!damage)return;
 o.hp-=damage;o.lastHit=s.turn;
 if(o.hp<=0){
  if(o.goal)addGoal(s,'obstacles');
  if(o.type==='scorch'||o.type==='press')s.changedHazards?.push(o.type);
  s.obstacles[i]=null;removed.push(i);
  // A board that is already won hands out no more moves. They would be left over after the finale.
  if((o.type==='safe'||o.type==='memo')&&s.status!=='won'){s.moves++;recordEvent(s,'extra-move',[i],'One move approved.')}
  if(o.type==='payroll'){s.score+=500;recordEvent(s,'payroll',[i],'Payday! +500 points.')}
  if(o.type==='permit'){s.permitFiled=true;recordEvent(s,'filed',[i],'Permission to win granted!')}
  if(o.type==='copier'||o.type==='spotlight'){
   const p=o.type==='copier'?'plane':'bomb';
   const spots=[i];
   if(p==='plane'){
    const second=near.find(j=>s.tiles[j]&&!s.tiles[j].p&&!s.tiles[j].cargo&&!locked(s,j)&&!spawns.some(([k])=>j===k));
    if(second!=null)spots.push(second);
   }
   for(const j of spots)spawns.push([j,{c:s.tiles[j]?.c??Math.floor(rng(s)*s.colors),p}]);
   recordEvent(s,'cache',spots,p==='plane'?'Copies ready for takeoff!':'A Popper takes the spotlight!');
  }
  if(o.type==='carbon'){
   const spots=near.filter(j=>s.tiles[j]&&!s.tiles[j].p&&!s.tiles[j].cargo&&!locked(s,j)&&!set.has(j));
   for(const j of spots)spawns.push([j,{c:s.tiles[i]?.c??0,p:null}]);
   recordEvent(s,'carbon',[i,...spots],'Printed in triplicate.');
  }
  if(o.type==='cache'){spawns.push([i,{c:Math.floor(rng(s)*s.colors),p:pick(s,['row','col','plane','bomb'])}]);recordEvent(s,'cache',[i],'A tool parcel unfolded!')}
  if(o.type==='pod'){spawns.push([i,{c:-1,p:null,cargo:true}]);recordEvent(s,'cargo',[i],'Parcel released!')}
  if(o.type==='flap'&&s.fold&&!s.fold.opened){
   s.fold.opened=true;for(let j of s.fold.cells)s.mask[j]=true;addGoal(s,'unfold');recordEvent(s,'unfold',s.fold.cells,'A hidden paper pocket unfolds!');
  }
 }
}
function compact(s){
 const dir=s.gravity?.dir||'down',n=s.n,vertical=dir==='down'||dir==='up',reverse=dir==='down'||dir==='right';
 for(let lane=0;lane<n;lane++){
  let segment=[];
  const flush=()=>{if(!segment.length)return;let old=segment.map(i=>s.tiles[i]).filter(Boolean);for(let k=0;k<segment.length;k++)s.tiles[segment[k]]=old[k]||null;segment=[]};
  for(let k=0;k<=n;k++){
   if(k===n){flush();break}
   let along=reverse?n-1-k:k,i=vertical?along*n+lane:lane*n+along;
   if(!occupiable(s,i)||locked(s,i)){flush();if(isSolid(s,i)||!s.mask[i])s.tiles[i]=null;continue}
   segment.push(i);
  }
 }
}
function refill(s,compressedRow,back=null){
 const orig=new Map(s.tiles.map((t,i)=>[t,i]).filter(([t])=>t));
 if(compressedRow!=null){
  const slots=line(s,compressedRow,'row').filter(i=>!isSolid(s,i)&&!locked(s,i)&&!s.tiles[i]?.cargo);
  const remaining=slots.map(i=>s.tiles[i]).filter(Boolean);
  const start=Math.floor((slots.length-remaining.length)/2);
  slots.forEach((i,k)=>{s.tiles[i]=remaining[k-start]||null});
 }
 const ride=riders(s,back);
 compact(s);
 let transfers=[];
 for(let p of s.portals||[]){if(occupiable(s,p.from)&&occupiable(s,p.to)&&!locked(s,p.from)&&!locked(s,p.to)&&s.tiles[p.from]&&!s.tiles[p.to]){s.tiles[p.to]=s.tiles[p.from];s.tiles[p.from]=null;transfers.push(p)}}
 if(transfers.length)compact(s);
 let delivered=[];
 for(let i of s.exits||[])if(s.tiles[i]?.cargo){s.tiles[i]=null;delivered.push(i);addGoal(s,'cargo');s.score+=120}
 if(delivered.length)compact(s);
 if(ride)landMarks(s,ride);
 let falling=[],dir=s.gravity?.dir||'down',[dy,dx]={down:[1,0],up:[-1,0],left:[0,-1],right:[0,1]}[dir]||[1,0];
 for(let i=0;i<s.tiles.length;i++){
  if(!occupiable(s,i)){s.tiles[i]=null;continue}
  if(!s.tiles[i]&&runsDry(s)){s.mask[i]=false;continue}
  if(!s.tiles[i]){s.tiles[i]=tile(s);falling.push({i,d:2,dr:2*dy,dc:2*dx});continue}
  let from=orig.get(s.tiles[i]);if(from===undefined)falling.push({i,d:2,dr:2*dy,dc:2*dx});else if(from!==i){let [ar,ac]=coords(s,from),[br,bc]=coords(s,i);falling.push({i,d:Math.max(Math.abs(br-ar),Math.abs(bc-ac)),dr:br-ar,dc:bc-ac})}
 }
 if(transfers.length)recordEvent(s,'portal',transfers.flatMap(p=>[p.from,p.to]),'Through the foldgate!');
 if(delivered.length)recordEvent(s,'delivery',delivered,delivered.length+' parcel'+(delivered.length===1?'':'s')+' delivered!');
 return falling;
}
function resolve(s,base,creations,frames,pow=false,skipPowers=new Set(),chain=1,initialFX=[],compressedRow=null,encore=null){
 let set=new Set(base.filter(i=>i>=0&&s.mask[i])),queue=[...set],used=new Set(),powerCount=skipPowers.size,powerFX=[...initialFX],powerSet=new Set(pow?[...set]:[]),eventStart=s.events?.length||0;
 const lessonSources=s.lesson?s.tiles.map((t,i)=>t?.p===s.lesson?i:-1).filter(i=>i>=0):null;
 const triggered=new Set();
 function extend(targets){
  for(const j of targets){powerSet.add(j);if(!set.has(j)){set.add(j);queue.push(j)}}
 }
 while(queue.length){
  const i=queue.shift(),t=s.tiles[i],o=s.obstacles[i];
  // Resolve detonations through a queue. Targets fire only once per wave.
  if(t?.p&&!used.has(i)&&!skipPowers.has(i)){
   used.add(i);powerCount++;
   const targets=powerCells(s,i,t.p,t.p==='prism'?null:t.c);
   // Tapped and chained bombs choose a color independently of the source tile.
   if(encore&&!encore.source&&t.p==='prism')encore.source={i,c:s.tiles[targets[0]]?.c};
   powerSet.add(i);
   if(frames)powerFX.push({i,type:t.p,c:t.c,targets});
   extend(targets);
  }
  if(o?.type==='bubble'){
   const hits=neighbors(s,i).filter(j=>s.obstacles[j]);
   recordEvent(s,'bubble',[i,...hits],'Bubble wrap pops!');
   extend(hits);
  }
  // These two devices can also trigger when only a neighboring piece is hit.
  for(const j of [i,...neighbors(s,i)]){
   const type=s.obstacles[j]?.type;
   if(type!=='mailbox'&&type!=='paperwork'||triggered.has(j))continue;
   if(type==='paperwork'&&s.obstacles[j].hp>1)continue;
   triggered.add(j);
   const targets=line(s,j,'row');
   if(type==='mailbox'){
    if(frames)powerFX.push({i:j,type:'row',c:0,targets});
    powerCount++;extend(targets);
   }else{
    const blots=targets.filter(k=>s.obstacles[k]?.type==='ink');
    extend(blots);recordEvent(s,'filed',[j,...blots],'Row wiped clean.');
   }
  }
 }
 let safe=null;
 if(isMarked(s))safe=hitMarks(s,set,pow?[]:base,chain);
 else if(s.concept)hitFastener(s,set,pow?[]:base);
 let removedObstacles=[],spawns=[];for(let i=0;i<s.obstacles.length;i++)hit(s,i,set,powerSet,removedObstacles,spawns,chain);
 // Stitch seams constrain swaps until either endpoint is cleared.
 for(let seam of s.seams||[])if(seam.hp>0&&(set.has(seam.a)||set.has(seam.b))){seam.hp--;if(!seam.hp){addGoal(s,'seams');recordEvent(s,'seam',[seam.a,seam.b],'Stitch torn open!')}}
 if(s.patches&&[...set].some(i=>s.patches[i])){
  let changed=[];for(let i of set)if(s.mask[i]&&!isSolid(s,i)&&!s.patches[i]){s.patches[i]=true;changed.push(i)}
  if(changed.length){addGoal(s,'restore',changed.length);recordEvent(s,'restore',changed,'Paper restored!')}
 }
 let cleared=[],gilded=[],coins=[],clues=[];for(const i of set){let t=s.tiles[i];if(!t||t.cargo)continue;if(safe?.has(i)){t.p=null;continue}if(t.gilded)gilded.push(t.c);if(t.coin)coins.push(i);if(t.clue)clues.push(i);cleared.push(i);let g=s.goals.find(g=>g.kind==='color'&&g.c===t.c);if(g)g.done=Math.min(g.total,g.done+1);s.tiles[i]=null}
 for(let [i,t] of [...creations,...spawns])if(!isSolid(s,i)&&!s.tiles[i]?.cargo)s.tiles[i]=t;
 s.score+=cleared.length*10*chain+removedObstacles.length*25+powerCount*50;
 if(s.lesson&&[...used,...skipPowers].some(i=>lessonSources.includes(i)))addGoal(s,'fire');
 if(s.boss!==null){
  const blocked=blockMarks(s,cleared);
  s.bossHP=Math.max(s.permitFiled===false?1:0,s.bossHP-cleared.length-powerCount*5-(pow?5:0)-blocked*blockDamage(s));
 }
 s.combo=Math.max(s.combo,chain);
 // A payload must arrive before any power caught in its blast fires.
 if(initialFX[0]?.payload)for(const fx of powerFX)fx.delay??=710;
 if(frames)frames.push({kind:'clear',indices:cleared,...(gilded.length?{gilded}:{}),...(coins.length?{coins}:{}),...(clues.length?{clues}:{}),created:[...creations,...spawns].map(x=>x[0]),removedObstacles,chain,powerFX,events:s.events?.slice(eventStart)||[],state:frames.eventsOnly?undefined:clone(s)});
 let fallStart=s.events?.length||0,falling=refill(s,compressedRow,safe);
 if(frames)frames.push({kind:'fall',falling,created:[...creations,...spawns].map(x=>x[0]),events:s.events?.slice(fallStart)||[],state:frames.eventsOnly?undefined:clone(s)});
}
function betweenTurns(s,frames){
 if(!(s.schema>=2))return;
 const eventStart=s.events?.length||0,shifted=[],dir=s.gravity?.dir||'down',dirs=['down','left','up','right'];
 if(isMarked(s))advanceMarks(s);
 if(s.gravity?.rotates&&s.turn%3===0){s.gravity.dir=dirs[(dirs.indexOf(dir)+1)%4];recordEvent(s,'wind',[],'Wind shifts '+s.gravity.dir+'!')}
 if(s.current?.length){
  let path=s.current.filter(i=>occupiable(s,i)&&!locked(s,i));
  if(path.length>=2){let last=s.tiles[path.at(-1)];for(let k=path.length-1;k>0;k--)s.tiles[path[k]]=s.tiles[path[k-1]];s.tiles[path[0]]=last;
   shifted.push(...path);recordEvent(s,'current',path,'Paper current advances.')}
 }
 for(let i=0;i<s.obstacles.length;i++){
  let o=s.obstacles[i];if(!o)continue;
  if(o.type==='clock'&&s.turn%3===0&&o.hp<3){
   o.hp++;recordEvent(s,'heal',[i],'The clock gains a layer.');
  }
  if(o.type==='overtime'&&o.hp<2&&s.turn-o.lastHit>=3){
   o.hp=2;recordEvent(s,'heal',[i],'Overtime renewed.');
  }
  if(o.type==='magnet'&&s.turn%3===0&&s.tiles[i]?.c>=0){
   const ordinary=j=>s.tiles[j]&&!s.tiles[j].p&&!s.tiles[j].cargo&&!locked(s,j);
   const near=neighbors(s,i);
   const target=near.find(j=>ordinary(j)&&s.tiles[j].c!==s.tiles[i].c);
   const source=s.tiles.findIndex((t,j)=>j!==i&&!near.includes(j)&&ordinary(j)&&t.c===s.tiles[i].c);
   if(target!=null&&source>=0){
    [s.tiles[target],s.tiles[source]]=[s.tiles[source],s.tiles[target]];
    recordEvent(s,'magnet',[source,target,i],'Magnetic pull!');
   }
  }
  if(o.type==='blackout'&&s.turn%2===0||o.type==='shredder'&&s.turn%3===0){
   const clear=j=>s.tiles[j]&&!s.tiles[j].p&&!s.tiles[j].cargo&&!s.obstacles[j]&&!s.reserved?.includes(j);
   const site=(o.type==='blackout'?line(s,i,'row').sort((a,b)=>Math.abs(i-a)-Math.abs(i-b)):neighbors(s,i)).find(clear);
   if(site!=null){
    put(s,site,o.type==='blackout'?'ink':'ribbon',false,o.type==='shredder'?{hp:1}:{});
    recordEvent(s,'spread',[i,site],o.type==='blackout'?'Another line redacted.':'Paper scraps pile up.');
   }
  }
  if(o.type==='crease'&&o.hp<OBSTACLES.crease.hp&&s.turn-(o.lastHit||0)>=2){o.hp++;o.lastHit=s.turn;recordEvent(s,'heal',[i],'A crease tightens.')}
  if(o.type==='shutter')shifted.push(i);
  if(o.type==='press'&&s.turn%3===0){let spots=neighbors(s,i).filter(j=>s.tiles[j]&&!s.tiles[j].p&&!s.tiles[j].cargo&&!s.obstacles[j]&&!s.reserved?.includes(j));if(spots.length){let j=pick(s,spots);s.obstacles[j]={type:'ink',hp:1,goal:false};recordEvent(s,'press',[i,j],'The ink press stamps a new blot.')}}
 }
 if(s.turn%3===0&&!s.changedHazards?.includes('scorch')){
  let scorch=s.obstacles.map((o,i)=>o?.type==='scorch'?i:-1).filter(i=>i>=0);
  if(scorch.length&&scorch.length<9){let spots=scorch.flatMap(i=>neighbors(s,i)).filter(j=>s.tiles[j]&&!s.tiles[j].p&&!s.tiles[j].cargo&&!s.obstacles[j]&&!s.reserved?.includes(j));if(spots.length){let j=pick(s,spots);s.obstacles[j]={type:'scorch',hp:1,goal:false};recordEvent(s,'spread',[j],'Scorched paper spreads!')}}
 }
 let events=s.events?.slice(eventStart)||[];
 if(frames&&(events.length||shifted.length))frames.push({kind:'mechanic',indices:[...new Set([...shifted,...events.flatMap(e=>e.indices)])],events,state:frames.eventsOnly?undefined:clone(s)});
}
function groupsToResolution(s,groups,prefer=[]){
 let creations=[],set=[];
 for(const g of groups){set.push(...g.cells);if(g.power){let i=prefer.find(j=>g.cells.includes(j)&&!s.tiles[j]?.p)??g.cells.find(j=>!s.tiles[j]?.p);if(i!==undefined)creations.push([i,{c:s.tiles[i].c,p:g.power}])}}
 return {set,creations};
}
// All guardians telegraph a three-turn opening. At half health the countdown
// resets, giving the player a full two moves to plan before the next strike.
export function guardianClock(s){
 const period=beatOf(s),elapsed=Math.max(0,s.turn-(s.phaseTurn||0));
 // Who strikes after every move takes one breath at the start and at half health: nothing is marked yet.
 return {period,remaining:period-elapsed%period+(period===1&&!elapsed?1:0)};
}
const plan=s=>bossPlan(s.boss,s.finale,s.tactic);
const SIDEWAYS='Pieces start to fall sideways.',STITCHES='A row of stitches appears. Match beside it to open it.';
export function phaseRule(s){
 if(bigBoss(s))return bigBoss(s).then;
 // Early bosses swap in rules the player has already practiced.
 if(s.tactic){
  const {hazard,late,twist}=plan(s),name=OBSTACLES[late].name;
  return [{sideways:SIDEWAYS,seams:STITCHES,reverse:'Pieces fall the other way.',belt:s.current?.length?'The moving strip turns around.':''}[twist],
   BOSSES[actsAs(s)].kind===2&&!s.finale&&(s.aims?'Hits also change the color of some pieces.':'Two pieces change color each strike.'),late!==hazard&&name+' joins the attack.'].filter(Boolean).join(' ')||(s.aims?'Three spaces are marked at a time.':'Each strike hits three spaces.');
 }
 if(BOSSES[s.boss]?.rival)return s.aims?'Redline will tape three marked pieces at a time. Match one to stop it there.':'Redline tapes three pieces in a slanted line.';
 if(s.finale&&[2000,5000].includes(s.level))return 'Frost joins the ribbons, and pieces fall the other way.';
 if(s.finale&&[1000,4000].includes(s.level))return 'Frost joins the wax, and pieces fall the other way.';
 return s.finale?'Frost joins the fire, and pieces fall the other way.':[
  SIDEWAYS,
  STITCHES,
  s.aims?'Pieces fall the other way, and hits change the color of some.':'Pieces fall the other way, and two change color each strike.',
  s.current?.length?'The moving strip turns around, and frost arrives.':'Frost joins the attack.',
  'Sticky glue joins the attack.'
 ][BOSSES[actsAs(s)].kind];
}
function enterPhase(s,frames){
 if(s.boss===null||s.phase===2||s.bossHP<=0||s.bossHP>s.maxHP/2)return;
 s.phase=2;s.phaseTurn=s.turn;if(s.aims)s.aims=[];
 let affected=[];
 const {twist}=plan(s);
 if(BOSSES[s.boss].rival){s.redline=(s.redline||0)+1}
 else if(twist==='reverse'){
  s.gravity??={dir:'down',rotates:true};
  s.gravity.dir=({down:'up',up:'down',left:'right',right:'left'})[s.gravity.dir];
  s.gravity.rotates=true;
 }else if(twist==='sideways'){
  s.gravity={dir:'left',rotates:true};
 }else if(twist==='seams'){
  s.seams??=[];
  const row=Math.floor((s.n-1)/2);
  for(let c=0;c<s.n;c++){
   const a=row*s.n+c,b=a+s.n;
   if(s.mask[a]&&s.mask[b]&&!seamBetween(s,a,b)){s.seams.push({a,b,hp:1});affected.push(a,b)}
  }
 }else if(twist==='belt'&&s.current?.length){
  s.current.reverse();affected=[...s.current];
 }
 const detail=phaseRule(s);
 recordEvent(s,'phase',affected,detail);
 if(frames)frames.push({kind:'mechanic',indices:affected,events:[s.events.at(-1)],state:frames.eventsOnly?undefined:clone(s)});
}
// Clearing a piece on a marked space blocks that hit. Returns how many were blocked.
function blockMarks(s,cleared){
 const hit=(s.aims||[]).filter(a=>!a.blocked&&cleared.includes(a.i));
 if(!hit.length)return 0;
 for(const a of hit)a.blocked=true;
 recordEvent(s,'block',hit.map(a=>a.i),'Blocked! '+hit.length*blockDamage(s)+' extra damage.');
 return hit.length;
}
const canTake=(s,i)=>!!s.tiles[i]&&!s.tiles[i].cargo&&!s.obstacles[i]&&!s.reserved?.includes(i);
// One move before a strike the boss picks its spaces, in full view.
function aimBoss(s){
 if(!s.aims)return;
 s.aims=[];
 if(s.bossHP<=0||guardianClock(s).remaining!==1||s.phase===2&&s.turn===s.phaseTurn)return;
 const boss=BOSSES[s.boss],{hazard,late}=plan(s),style=styleFor(s),own=throwsOf(s);
 // The same guard as ever against a forest of crates or locks on a long fight.
 const room={},types=[];
 for(let k=0;k<(own?.length??(s.phase===2?3:2));k++){
  const type=own?own[k]:boss.rival?'tape':k===2?late:hazard;
  room[type]??=(own||['crate','glue','frost','staple','tape'].includes(type)?8:Infinity)-s.obstacles.filter(o=>o?.type===type).length;
  if(room[type]-->0)types.push(type);
 }
 const free=active(s).filter(i=>canTake(s,i)&&(style==='powers'&&!OBSTACLES[types[0]]?.solid||!s.tiles[i].p));
 chooseMarks(s,style,types.length,free,reachable(s,legalMoves(s)),s.redline||0).forEach((i,k)=>s.aims.push({i,type:types[k]}));
}
// Whatever is still marked lands exactly where it was marked. Nothing else does.
function landStrike(s,frames){
 const boss=BOSSES[s.boss],landed=[];
 for(const {i,type,blocked} of s.aims){
  // A crate cannot crush a power-up that fell into its shadow.
  if(blocked||!canTake(s,i)||OBSTACLES[type].solid&&s.tiles[i].p)continue;
  put(s,i,type,false);
  if(isSolid(s,i))s.tiles[i]=null;
  landed.push(i);
 }
 if(boss.rival)s.redline=(s.redline||0)+1;
 // Some strikes splash. A neighbor of the hit changes color.
 const splashed=[];
 if(!boss.rival&&BOSSES[actsAs(s)].kind===2)for(const i of landed.slice(0,s.phase===2?2:1)){
  const near=neighbors(s,i).filter(j=>s.tiles[j]&&!s.tiles[j].p&&!s.tiles[j].cargo&&!landed.includes(j)&&!splashed.includes(j));
  if(!near.length)continue;
  const j=pick(s,near);splashed.push(j);
  s.tiles[j].c=(s.tiles[j].c+1+Math.floor(rng(s)*(s.colors-1)))%s.colors;
 }
 const foiled=s.aims.length>0&&s.aims.every(a=>a.blocked);
 s.aims=[];
 if(frames&&(landed.length||foiled))frames.push({kind:'attack',indices:[...landed,...splashed],...(foiled?{foiled}:{}),state:frames.eventsOnly?undefined:clone(s)});
}
function bossAttack(s,frames){
 if(s.boss===null||s.bossHP<=0||s.turn===(s.phaseTurn||0))return;
 const {period,remaining}=guardianClock(s);
 if(remaining!==period)return;
 if(s.aims){landStrike(s,frames);return}
 const boss=BOSSES[s.boss],fierce=s.phase===2,count=fierce?3:2,spawned=[];
 if(boss.rival){
  const line=s.redline||0,remaining=8-s.obstacles.filter(o=>o?.type==='tape').length;
  const candidates=active(s).filter(i=>s.tiles[i]&&!s.tiles[i].p&&!s.tiles[i].cargo&&!s.obstacles[i]&&!s.reserved.includes(i));
  const rank=i=>(i%s.n+Math.floor(i/s.n)+s.n-(line%s.n))%s.n;
  candidates.sort((a,b)=>rank(a)-rank(b));
  for(const i of candidates.slice(0,Math.max(0,Math.min(count,remaining)))){
   if(put(s,i,'tape',false))spawned.push(i);
  }
  s.redline=line+1;
  if(frames&&spawned.length)frames.push({kind:'attack',indices:spawned,state:frames.eventsOnly?undefined:clone(s)});
  return;
 }
 const {hazard,late}=plan(s);
 for(let k=0;k<count;k++){
  let candidates=s.tiles.map((t,i)=>t&&!t.p&&!t.cargo&&!s.obstacles[i]&&!s.reserved?.includes(i)?i:-1).filter(i=>i>=0);
  if(!candidates.length)break;
  let type=fierce&&k===2?late:hazard;
  // Guard against an unwinnable forest of crates or locks on a long fight.
  if(['crate','glue','frost','staple'].includes(type)&&s.obstacles.filter(o=>o?.type===type).length>=8)continue;
  let i=pick(s,candidates);
  s.obstacles[i]={type,hp:OBSTACLES[type].hp,goal:false};
  if(isSolid(s,i))s.tiles[i]=null;
  spawned.push(i);
 }
 if(BOSSES[actsAs(s)].kind===2){
  let choices=s.tiles.map((t,i)=>t&&!t.p&&!t.cargo?i:-1).filter(i=>i>=0);
  for(let k=0;k<(fierce?2:1)&&choices.length;k++){
   let i=pick(s,choices);choices.splice(choices.indexOf(i),1);
   s.tiles[i].c=(s.tiles[i].c+1+Math.floor(rng(s)*(s.colors-1)))%s.colors;
   if(!spawned.includes(i))spawned.push(i);
  }
 }
 if(frames&&spawned.length)frames.push({kind:'attack',indices:spawned,state:frames.eventsOnly?undefined:clone(s)});
}
function cascades(s,frames,chain=2,encore=null){
 let limit=0;
 for(;limit<32;limit++){
  const groups=findMatches(s);if(!groups.length)break;
  const {set,creations}=groupsToResolution(s,groups);
  resolve(s,set,creations,frames,false,new Set(),chain++,[],null,encore);
 }
 if(limit===32){freshBoard(s);if(frames)frames.push({kind:'shuffle',state:frames.eventsOnly?undefined:clone(s)})}
 // One encore per move, chosen from the settled refill. Its own chain still
 // triggers powers and objectives, but cannot schedule another encore.
 if(!encore?.source||encore.used)return;
 encore.used=true;
 const source=encore.source,full=source.combo==='confetti-storm';
 const c=full?source.c:mostCommonColor(s,source.c);
 if(c==null)return;
 const targets=full?active(s):powerCells(s,source.i,'prism',c);
 const fx={i:source.i,type:'prism',c,targets,encore:true};
 const frameIndex=frames?.length;
 resolve(s,targets,[],frames,true,new Set(),chain,[fx]);
 if(frames)frames[frameIndex].encore=true;
 cascades(s,frames,chain+1);
}
// A full plate prints once everything has landed, one page a move. If what falls in
// fills it again, that page waits for the end of the next move.
function printPages(s,frames,encore){
 const from=s.events.length,type=stampMarks(s);
 if(type){
  if(frames)frames.push({kind:'mechanic',indices:type,events:s.events.slice(from),state:frames.eventsOnly?undefined:clone(s)});
  resolve(s,type,[],frames,false,new Set(),2);cascades(s,frames,3,encore);settleMarks(s);
 }
 // The last frame is what the player sees next, so it carries the new count.
 const shown=frames?.at(-1)?.state?.concept;
 if(shown?.want!==undefined)shown.want=s.concept.want;
 if(shown&&isDraft(s)){shown.spots=[...s.concept.spots];if(s.concept.sent)shown.sent=s.concept.sent}
}
// The Mill’s own work, once everything has landed: water reaches a wheel, or two
// lumps that touch become one and leave a gap to fill.
function workMill(s,frames,encore){
 for(let k=0;k<24;k++){
  const from=s.events.length,work=workMarks(s);
  if(!work)return;
  if(frames)frames.push({kind:'mechanic',indices:[...new Set(s.events.slice(from).flatMap(e=>e.indices))],events:s.events.slice(from),state:frames.eventsOnly?undefined:clone(s)});
  if(work.empty.length){
   const fallStart=s.events.length,falling=refill(s);
   if(frames)frames.push({kind:'fall',falling,created:[],events:s.events.slice(fallStart),state:frames.eventsOnly?undefined:clone(s)});
   cascades(s,frames,2,encore);
  }
  if(work.then){work.then();if(frames)frames.push({kind:'mechanic',indices:[],events:[],state:frames.eventsOnly?undefined:clone(s)})}
  if(!work.again)return;
 }
}
function finish(s,frames){
 if(runsDry(s)){rise(s,frames);shake(s,frames);return}
 if(s.boss!==null?s.bossHP<=0:s.goals.every(g=>g.done>=g.total))s.status='won';
 else if(s.moves<=0||s.shift==='perfect'&&!s.tiles.some(t=>t?.p))s.status='lost';
 else checkSwapBudget(s,frames);
 if(s.status!=='playing')delete s.free;
}
// The spine runs between columns, or through the middle column on odd boards.
// A bonus fold swaps exactly one reflected pair. It never moves terrain or cargo.
export function foldMate(s,i){return i+s.n-1-2*(i%s.n)}
// Return the exact selectable pairs for the preview and for validation.
// Fold actions consume the one fold allowance. They never advance the clock.
export function bookFolds(s,kind='book'){
 if(!s||s.status!=='playing'||s.foldUsed||s.lesson||(!s.custom&&!s.lab&&s.day==null&&s.level<5))return [];
 const pairs=[];
 const free=i=>s.mask[i]&&s.tiles[i]&&!s.tiles[i].cargo&&!locked(s,i);
 if(kind==='tear'||kind==='accordion'){
  for(const i of active(s)){
   if(kind==='tear'||line(s,i,'row').filter(free).length>=2)pairs.push([i,i]);
  }
  return pairs;
 }
 if(kind==='fusion'){
  const powers=active(s).filter(i=>free(i)&&s.tiles[i].p);
  for(const [k,i] of powers.entries())for(const j of powers.slice(k+1))pairs.push([i,j]);
  return pairs;
 }
 if(kind!=='copy'&&kind!=='book')return [];
 for(let i=0;i<s.tiles.length;i++){
  const j=foldMate(s,i);
  if(j<=i||!free(i)||!free(j))continue;
  if(kind==='copy'){
   if(!!s.tiles[i].p!==!!s.tiles[j].p&&!s.tiles[i].red&&!s.tiles[j].red)pairs.push([i,j]);
   continue;
  }
  if(j===i+1)continue;
  if(s.tiles[i].p||s.tiles[j].p){pairs.push([i,j]);continue}
  if(s.tiles[i].c===s.tiles[j].c)continue;
  [s.tiles[i],s.tiles[j]]=[s.tiles[j],s.tiles[i]];
  const ok=matchesAt(s,i)||matchesAt(s,j);
  [s.tiles[i],s.tiles[j]]=[s.tiles[j],s.tiles[i]];
  if(ok)pairs.push([i,j]);
 }
 return pairs;
}
// Expose the same targets to the UI as the resolver uses.
export function foldTargets(s,kind,i){
 if(kind==='tear'){
  const targets=line(s,i,'col');
  if(s.fold&&!s.fold.opened&&!targets.includes(s.fold.gate))targets.push(s.fold.gate);
  return targets;
 }
 if(kind==='accordion'){
  const slots=line(s,i,'row').filter(j=>s.tiles[j]&&!locked(s,j)&&!s.tiles[j].cargo);
  const mid=Math.floor(slots.length/2);return slots.slice(mid-1,mid+1);
 }
 return bookFolds(s,kind).filter(pair=>pair.includes(i)).map(([a,b])=>a===i?b:a);
}
// Printer pressure advances independently from ordinary drops and matches.
// Protected cells never get overwritten. Clearing old jams earns room to play.
export function applyJam(s){
 if(!s||s.status!=='playing')return [];
 const row=s.n-1-(s.jamRows||0);
 if(row<=0){s.status='lost';return []}
 s.jamRows=(s.jamRows||0)+1;
 const indices=[];
 for(let i=row*s.n;i<(row+1)*s.n;i++){
  if(!s.tiles[i]||s.tiles[i].p||s.tiles[i].cargo||s.obstacles[i]||s.reserved?.includes(i))continue;
  if(put(s,i,'printer',false)){s.tiles[i]=null;indices.push(i)}
 }
 recordEvent(s,'jam',indices,'Printer jam advances!');
 checkSwapBudget(s,null);return indices;
}
// A manual shuffle relocates existing loose elements. Anchors, parcels and
// powers stay put. The automatic rescue below is independent of this credit.
function loose(s,i){
 const t=s.tiles[i];
 return t&&t.c>=0&&!t.p&&!t.cargo&&occupiable(s,i)&&!locked(s,i);
}
export function canShuffle(s){
 if(!s||s.status!=='playing'||s.moves<=0||s.shuffleUsed||s.opening||s.followUp!=null||
    s.day!=null||s.bonus!=null||s.shift||s.lesson||s.lab||s.combinationDemo||s.custom)return false;
 const first=s.tiles.findIndex((t,i)=>loose(s,i));
 return first>=0&&s.tiles.some((t,i)=>loose(s,i)&&t.c!==s.tiles[first].c);
}
export function shuffleBoard(input){
 const permutation=Array.from({length:input?.tiles?.length||0},(_,i)=>i);
 const fail=()=>({valid:false,state:input,permutation});
 if(!canShuffle(input)||findMatches(input).length)return fail();
 const cells=permutation.filter(i=>loose(input,i));
 const s={...input,tiles:input.tiles.slice()};
 // Do not consume the refill stream while looking for a good permutation.
 // Each accepted exchange keeps the board settled, including square matches.
 const stream={rng:(s.rng^0x4d495821)>>>0};
 let best=null,score=0;
 for(let pass=0;pass<16;pass++){
  for(const i of cells){
   const j=pick(stream,cells);
   if(s.tiles[i].c===s.tiles[j].c)continue;
   [s.tiles[i],s.tiles[j]]=[s.tiles[j],s.tiles[i]];
   if(matchesAt(s,i)||matchesAt(s,j))[s.tiles[i],s.tiles[j]]=[s.tiles[j],s.tiles[i]];
  }
  const changed=cells.filter(i=>s.tiles[i].c!==input.tiles[i].c);
  if(!changed.length)continue;
  // Do not count tapping or firing an existing power as a playable swap.
  const swaps=legalMoves(s).filter(({a,b})=>a!==b&&!s.tiles[a].p&&!s.tiles[b].p).length;
  if(!swaps)continue;
  const quality=changed.length/cells.length+Math.min(swaps,3)/10;
  if(quality>score){best=s.tiles.slice();score=quality}
  if(changed.length>=cells.length*.6&&swaps>=3)break;
 }
 if(!best)return fail();
 // Identical pieces that ended up in their original color slot stay still
 // during the animation. Reassign their twins to the visibly changed slots.
 const changed=cells.filter(i=>best[i].c!==input.tiles[i].c);
 const sources=Array.from({length:input.colors},()=>[]);
 for(const i of changed)sources[input.tiles[i].c].push(i);
 for(const i of changed)permutation[i]=sources[best[i].c].pop();
 const state=clone(input);
 state.tiles=permutation.map(i=>state.tiles[i]);
 state.shuffleUsed=true;state.events=[];state.changedHazards=[];
 return {valid:true,state,permutation};
}
// The stack stands on a lift. When every column has run down by a piece, it comes up by a row, as long as
// there are rows left under the floor. A column that is empty to the bottom stays open.
// cargoStarts[0] is the number of those rows: a field that every version knows and none reads on such a board.
function rise(s,frames){
 const n=s.n,at=s.mask.length-n,top=2*n,lanes=Array.from({length:n},(_,c)=>c).filter(c=>s.mask[at+c]);
 while(s.cargoStarts[0]>0&&lanes.length&&lanes.every(c=>!s.mask[top+c])){
  s.cargoStarts[0]--;
  for(let i=top;i<at;i++){s.tiles[i]=s.tiles[i+n];s.mask[i]=s.mask[i+n]}
  for(const c of lanes){
   s.tiles[at+c]={c:0,p:null};const from=Math.floor(rng(s)*s.colors);
   for(let k=0;k<s.colors;k++){s.tiles[at+c].c=(from+k)%s.colors;if(!matchesAt(s,at+c))break}
  }
  if(frames)frames.push({kind:'rise',state:frames.eventsOnly?undefined:clone(s)});
 }
}
// Out of matches on a board without refill: the same pieces in other places. If no order of them gives a
// match, the lowest one becomes a power, so there is always a move.
function shake(s,frames){
 const cells=s.tiles.flatMap((t,i)=>t?[i]:[]);if(!cells.length||legalMoves(s,1).length)return;
 const old=s.tiles;let found=false;
 for(let k=0;k<80&&!found;k++){
  const list=cells.map(i=>old[i]);for(let j=list.length-1;j>0;j--){const q=Math.floor(rng(s)*(j+1));[list[j],list[q]]=[list[q],list[j]]}
  s.tiles=old.map(()=>null);cells.forEach((i,j)=>{s.tiles[i]=list[j]});
  found=!findMatches(s).length&&legalMoves(s,4).length>=(k<40?4:1);
 }
 if(!found){s.tiles=old;s.tiles[cells.at(-1)].p='bomb'}
 if(frames)frames.push({kind:'shuffle',state:frames.eventsOnly?undefined:clone(s)});
}
function checkSwapBudget(s,frames){
 // A continue must always restore a playable board, even on a last-turn dead end.
 if(!legalMoves(s,1).length){
  freshBoard(s);
  if(frames)frames.push({kind:'shuffle',state:frames.eventsOnly?undefined:clone(s)});
 }
}
export function extendBoard(input){
 if(input.status!=='lost'||input.day!=null)return input;
 const s=clone(input);
 s.moves=5;s.status='playing';s.rewarded=false;
 checkSwapBudget(s,null);return s;
}

// The once-a-level skills in crew.mjs. Cuts, lines and planes hit like a power. Paint makes one
// big match. Powers that are put down and a stopped clock wait for the player, so nothing clears yet.
const plainTile=(s,i)=>!!s.tiles[i]&&s.tiles[i].c>=0&&!s.tiles[i].p&&!s.tiles[i].cargo&&!locked(s,i)&&!(s.concept?.id==='letters'&&s.concept.spots.includes(i));
export function skillCells(s,kind,i){
 if(!s.mask[i])return [];
 if(kind==='square')return area(s,i,1);
 if(kind==='lines')return [...new Set([...line(s,i,'row'),...line(s,i,'col')])];
 if(kind==='near'){const c=s.tiles[i]?.c;return c>=0?area(s,i,2).filter(j=>s.tiles[j]?.c===c):[]}
 // Reject boards have no blockers, so there it approves two red pieces, which is worth about the same.
 // First Drafts has the same: he fetches two notes, or finishes the shape you are tracing.
 if(kind==='mend'){const all=s.obstacles.flatMap((o,j)=>o?[j]:[]),id=s.concept?.id;return all.length||!['rejects','tracing','behind'].includes(id)?all:id==='tracing'?[i]:s.tiles.flatMap((t,j)=>t?.red||t?.note?[j]:[]).slice(0,2)}
 if(kind==='paint')return plainTile(s,i)?[i,...neighbors(s,i).filter(j=>plainTile(s,j))]:[];
 // A rejected piece waits for its match, so it never turns into a power.
 if(kind==='pair'){const fit=j=>plainTile(s,j)&&!s.tiles[j].red;return fit(i)?[i,...neighbors(s,i).filter(fit).slice(-1)]:[]}
 return [i];
}
export const FREE_MOVES=2;
function coworkerSkill(s,kind,a){
 const set=skillCells(s,kind,a),c=s.tiles[a]?.c??0,done={set,pow:true,initialFX:[],creations:[]};
 if(!set.length)return null;
 if(kind==='square')done.initialFX=[{i:a,type:'bomb',c,targets:set}];
 else if(kind==='lines')done.initialFX=['row','col'].map(type=>({i:a,type,c,targets:set}));
 else if(kind==='near')done.initialFX=[{i:a,type:'prism',c,targets:set}];
 else if(kind==='mend')done.initialFX=set.map((i,k)=>({i,type:'cut',c:s.tiles[i]?.c??0,targets:[i],delay:Math.min(k*35,420)}));
 else if(kind==='planes'){done.set=flock(s,a,5);done.initialFX=done.set.map((j,k)=>({i:a,type:'plane',c,targets:[j],delay:k*90}))}
 else if(kind==='paint'){
  for(const j of set)s.tiles[j].c=c;
  const groups=findMatches(s);if(!groups.length)return null;
  Object.assign(done,groupsToResolution(s,groups,[a]),{pow:false,creations:[]});
 }else if(kind==='pair'){
  if(set.length<2)return null;
  set.forEach((i,k)=>s.tiles[i].p=['row','bomb'][k]);done.quiet=true;done.placed=set;
 }else if(kind==='pause'){s.free=FREE_MOVES;done.quiet=true;done.placed=[]}
 else return null;
 for(const fx of done.initialFX)fx.skill=true;
 return done;
}

// For large headless playtests, measure retains animation events without cloning
// the board into each frame. inPlace is for legal actions on disposable copies.
export function move(input,a,b,{record=true,booster=null,book=false,measure=false,inPlace=false}={}){
 const kind=book===true?'book':book;
 const invalid=()=>({valid:false,state:input,frames:[]});
 if(input.combinationDemo&&(book||booster||!input.opening||!((a===18&&b===19)||(a===19&&b===18))))return invalid();
 if(input.lesson){
  const expected=legalMoves(input,1)[0];
  if(book||booster||!expected||!(a===expected.a&&b===expected.b||a===expected.b&&b===expected.a))return invalid();
  // Accept a swipe in either direction, retaining the intended target square.
  a=expected.a;b=expected.b;
 }
 if(input.shift==='perfect'&&(booster||book||!input.tiles[a]?.p||!input.tiles[b]?.p))return invalid();
 if(book&&(booster||!bookFolds(input,kind).some(([x,y])=>x===a&&y===b||x===b&&y===a)))return invalid();
 let s=inPlace?input:clone(input),frames=record||measure?[]:null;
 if(measure)frames.eventsOnly=true;
 if(s.status!=='playing'||!s.mask[a]||(!s.tiles[a]&&!booster&&!book)||
    (booster==='cut'&&s.tiles[a]?.cargo&&!s.tiles[a].note&&!s.obstacles[a])||(booster==='prism'&&(!s.tiles[a]||s.tiles[a].c<0))||
    (booster==='cut'&&s.concept?.id==='letters'&&s.concept.spots.some((i,k)=>i===a&&!s.concept.home[k])))return invalid();
 s.events=[];s.changedHazards=[];let set=[],creations=[],pow=false,slid=false,skip=new Set(),initialFX=[];
 if(isMarked(s))startMarks(s,a,b??a,!!(booster||book),booster);
 else if(s.concept)s.concept.single=false;
 if(book){
  s.foldUsed=true;s.foldKind=kind;delete s.opening;
  if(kind==='copy'){
   const [source,target]=s.tiles[a].p?[a,b]:[b,a];
   s.tiles[target].p=s.tiles[source].p;
   recordEvent(s,kind,[source,target],'Carbon copy made!');
   if(frames)frames.push({kind:'book',foldKind:kind,a,b,state:frames.eventsOnly?undefined:clone(s),created:[target],events:s.events});
   return {valid:true,state:s,frames:frames||[]};
  }
  if(kind==='tear'||kind==='accordion'){
   set=foldTargets(s,kind,a);pow=true;
   if(kind==='tear'&&s.fold&&!s.fold.opened){
    const gate=s.obstacles[s.fold.gate];if(gate?.type==='flap')gate.hp=1;
   }
   recordEvent(s,kind,set,FOLDS[kind].name+'!');
   if(frames)frames.push({kind:'book',foldKind:kind,a,b,state:frames.eventsOnly?undefined:clone(s),events:[...s.events]});
   initialFX.push({i:a,type:kind==='tear'?'col':'bomb',c:s.tiles[a]?.c??0,targets:set});
  }else if(kind==='fusion'){
   pow=true;skip=new Set([a,b]);
   ({set,initialFX}=combine(s,a,b,s.tiles[a].p,s.tiles[b].p));
   recordEvent(s,kind,[a,b],'Origami Fusion!');
   if(frames)frames.push({kind:'book',foldKind:kind,a,b,state:frames.eventsOnly?undefined:clone(s),events:[...s.events]});
  }
 }
 if(booster==='cut'){set=[a];pow=true;initialFX.push({i:a,type:'cut',c:s.tiles[a]?.c??0,targets:set})}
 else if(booster==='cross'){set=[...line(s,a,'row'),...line(s,a,'col')];pow=true;initialFX.push({i:a,type:'row',c:s.tiles[a]?.c??0,targets:line(s,a,'row')},{i:a,type:'col',c:s.tiles[a]?.c??0,targets:line(s,a,'col')})}
 else if(booster==='prism'){set=powerCells(s,a,'prism',s.tiles[a].c);pow=true;initialFX.push({i:a,type:'prism',c:s.tiles[a]?.c??0,targets:set})}
 else if(booster){
  const hit=coworkerSkill(s,booster,a);if(!hit)return invalid();
  // The skill takes one move but no turn, so nothing creeps and no boss strikes back.
  if(hit.quiet&&s.moves<2)return invalid();
  s.moves--;
  ({set,pow,initialFX,creations}=hit);
  if(hit.quiet){if(frames)frames.push({kind:'skill',skill:booster,a,created:hit.placed,events:[],state:frames.eventsOnly?undefined:clone(s)});return {valid:true,state:s,frames:frames||[]}}
 }
 else if(!book&&a===b){if(!s.tiles[a].p)return invalid();set=[a];pow=true}
 else if(!book||kind==='book'){
  if((!book&&!neighbors(s,a).includes(b))||!s.tiles[b]||(s.tiles[a].cargo||s.tiles[b].cargo)&&!(s.concept&&!book&&slidesIn(s,a,b))||blockedSwap(s,a,b))return {valid:false,state:input,frames:[]};
  slid=!!s.concept&&!book&&slidesIn(s,a,b);
  [s.tiles[a],s.tiles[b]]=[s.tiles[b],s.tiles[a]];
  if(isMarked(s))swapMarks(s,a,b);
  // A lump keeps rolling the way it was pushed. Everything it passes moves up one.
  if(slid&&isMill(s)){
   const path=rollPath(s,s.tiles[b].pulp?a:b,s.tiles[b].pulp?b:a,(i,j)=>!blockedSwap(s,i,j));
   for(let k=1;k<path.length;k++)[s.tiles[path[k-1]],s.tiles[path[k]]]=[s.tiles[path[k]],s.tiles[path[k-1]]];
  }
  let p=s.tiles[a].p,q=s.tiles[b].p;
  if(p||q){
   pow=true;set=[a,b];
   if(p&&q){
    skip=new Set([a,b]);
    ({set,initialFX}=combine(s,a,b,p,q));
   }else if(p==='prism'||q==='prism'){let i=p?a:b,c=p?s.tiles[b].c:s.tiles[a].c;let targets=powerCells(s,i,'prism',c);set.push(...targets);skip.add(i);initialFX.push({i,type:'prism',c,targets})}
  }else{let groups=findMatches(s);if(!groups.length&&!slid)return {valid:false,state:input,frames:[]};if(groups.length)({set,creations}=groupsToResolution(s,groups,[b,a]))}
  if(frames)frames.push({kind:book?'book':'swap',foldKind:kind,a,b,state:frames.eventsOnly?undefined:clone(s)});
 }
 delete s.opening;delete s.followUp;
 // A stopped clock: this move is free, and nothing on the board gets a turn.
 const paused=!booster&&!book&&s.free>0;
 if(paused){if(!--s.free)delete s.free}
 else if(!booster&&!book){s.moves--;s.turn++}
 if(s.combinationDemo&&initialFX.some(f=>f.combined))addGoal(s,'mix');
 const encore=s.superConfetti===true?{source:initialFX.find(f=>f.type==='prism')}:null;
 // A piece slid onto the plate clears nothing by itself.
 if(set.length||!slid){resolve(s,set,creations,frames,pow,skip,1,initialFX,kind==='accordion'?a:null,encore);cascades(s,frames,2,encore)}
 if(!booster&&!book&&!paused&&!(s.boss!==null&&s.bossHP<=0)){betweenTurns(s,frames);cascades(s,frames,2,encore)}
 if(isMarked(s)){printPages(s,frames,encore);workMill(s,frames,encore)}
 enterPhase(s,frames);
 if(!booster&&!book&&!paused&&s.boss!==null){bossAttack(s,frames);cascades(s,frames,2,encore);enterPhase(s,frames)}
 if(s.lesson==='slime'&&input.turn===0&&s.status==='playing'){
  s.opening={a,b};
 }
 if(s.lesson&&s.status==='playing'&&input.opening?.power){
  const index=s.tiles.findIndex(t=>t?.p===input.opening.power);
  if(index!==-1)s.followUp=index;
 }
 finish(s,frames);
 if(s.boss!==null&&s.aims){if(s.bossHP<=0)s.aims=[];else if(!booster&&!book&&!paused)aimBoss(s)}
 return {valid:true,state:s,frames:frames||[]};
}
// Perfect Filing is deliberately tiny (at most three moves). A hint searches
// for a full solution before suggesting a tempting but terminal single hit.
function perfectHint(s,depth){
 for(const action of legalMoves(s)){
  const next=move(s,action.a,action.b,{record:false}).state;
  if(next.status==='won'||depth>1&&next.status==='playing'&&perfectHint(next,depth-1))return action;
 }
 return null;
}
export const suggest=s=>ideas(s,1)[0]||null;
// The best moves first. Each idea after the first uses different spaces.
export function ideas(s,count=4){
 const chosen=[];
 if(s.shift==='perfect'&&s.status==='playing'){
  const answer=perfectHint(s,Math.min(3,s.moves));if(answer)return [answer];
 }
 if(s.lesson&&s.followUp!=null&&s.tiles[s.followUp]?.p)return [{a:s.followUp,b:s.followUp}];
 if(s.opening&&(s.turn===0||s.lesson)){const first={a:s.opening.a,b:s.opening.b};if(count<2||s.lesson)return [first];chosen.push(first)}
 s=hintBoard(s);
 const ranked=[];
 for(const m of legalMoves(s)){let r=move(s,m.a,m.b,{record:false});if(!r.valid)continue;let v=(r.state.score-s.score)*.1+(s.bossHP-r.state.bossHP)*6+(r.state.status==='won'?100000:0);
 for(let j=0;j<s.goals.length;j++)v+=(r.state.goals[j].done-s.goals[j].done)*(s.goals[j].kind==='obstacles'?45:s.goals[j].kind==='concept'?5000:20);
 let hp=x=>x.obstacles.reduce((n,o)=>n+(o?.type==='permit'?o.hp*15:0),layersLeft(x));v+=(hp(s)-hp(r.state))*12;
 const distance=x=>x.tiles.reduce((n,t,i)=>{if(!t?.cargo)return n;let exits=x.exits||[];if(!exits.length)return n;let [ar,ac]=coords(x,i);return n+Math.min(...exits.map(j=>{let [br,bc]=coords(x,j);return Math.abs(br-ar)+Math.abs(bc-ac)*2}))},0);
 v+=(distance(s)-distance(r.state))*16+(markProgress(r.state)-markProgress(s))*600;
 v+=r.state.tiles.filter(t=>t?.p).length*4;
 ranked.push({m,v})}
 ranked.sort((x,y)=>y.v-x.v);
 for(const {m} of ranked){
  if(chosen.length>=count)break;
  if(!chosen.some(c=>[c.a,c.b].includes(m.a)||[c.a,c.b].includes(m.b)))chosen.push(m);
 }
 return chosen;
}
// After a win, spare moves become paper powers that set themselves off. The
// result only adds to the score: stars, goals and the filed board stay as won.
const partyPowers=['row','col','row','col','bomb','bomb','plane','prism'];
export const MOVE_POINTS=250;
export function finale(won,limit=12){
 // Moves bought with coins are not spare moves.
 const own=won.moves-(won.boughtMoves||0);
 if(won.status!=='won'||!(own>0))return null;
 const s=clone(won),frames=[];s.moves=own;
 let n=(won.rng^0x9e3779b9)>>>0;
 const rand=()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296};
 delete s.superConfetti;delete s.opening;delete s.followUp;s.events=[];
 const spots=s.tiles.flatMap((t,i)=>t&&t.c>=0&&!t.p&&!t.cargo&&!s.obstacles[i]?[i]:[]);
 const total=Math.min(s.moves,limit,Math.floor(spots.length/2));
 // Extra spare moves beyond the limit still pay their points.
 for(let k=0;k<total;k++){
  const [i]=spots.splice(Math.floor(rand()*spots.length),1),used=k===total-1?s.moves:1;
  s.tiles[i].p=partyPowers[Math.floor(rand()*partyPowers.length)];
  s.moves-=used;s.score+=used*MOVE_POINTS;
  frames.push({kind:'gift',i,points:used*MOVE_POINTS,state:clone(s)});
 }
 for(let wave=0;wave<8;wave++){
  const armed=s.tiles.flatMap((t,i)=>t?.p?[i]:[]);if(!armed.length)break;
  // Set off about a third at a time, so the board keeps going.
  const lit=[];
  while(armed.length&&lit.length<Math.max(2,Math.ceil(total/3)))lit.push(armed.splice(Math.floor(rand()*armed.length),1)[0]);
  resolve(s,lit,[],frames,true);cascades(s,frames,2);
 }
 return {score:s.score,bonus:s.score-won.score,moves:own,state:s,frames};
}
