// Pure deterministic puzzle engine. Browser-independent.
import {SHAPES,SHAPE_BY_ID,RECIPES,RECIPE_BY_ID,chooseRecipe,chooseShape,recipeForLevel,endlessPage,CAMPAIGN,CAMPAIGN_LENGTH} from './level-catalog.mjs';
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
 pod:{name:'Seed pod',hp:2,icon:'●',solid:true,sprite:10,rule:'Two adjacent hits release a parcel to deliver to an exit.'}

};
export const POWERS={row:'Paper Rocket',col:'Paper Rocket',plane:'Paper Airplane',bomb:'Paper Popper',prism:'Confetti Bomb',dragon:'Paper Popper'};
export const BOSSES=[
 {name:'Emberfold',title:'The Scorched Dragon',sprite:1,ability:'Scorches tiles. At half health fire strikes every 2 moves.',hazard:'scorch'},
 {name:'Boximus',title:'Cardboard Colossus',sprite:2,ability:'Builds crates. At half health a new stitched seam divides the board.',hazard:'crate'},
 {name:'Professor Hoot',title:'Origami Sorcerer',sprite:3,ability:'Spills ink and recolors pieces. At half health the wind reverses.',hazard:'ink'},
 {name:'Nibble',title:'The Hungry Mimic',sprite:4,ability:'Glues pieces. At half health the current reverses and frost appears.',hazard:'glue'},
 {name:'Sporelord',title:'The Overgrown',sprite:5,ability:'Wraps pieces in ribbons. At half health glue joins the attack.',hazard:'ribbon'}
];
export const REGIONS=[
 {name:'The First Fold',landmark:'The Whispering Meadow',color:'#438e82',desc:'Wildflowers, wayward foxes, and the first page of the never-ending book.'},
 {name:'Mushroom Mile',landmark:'The Lantern Grove',color:'#b75c66',desc:'A forest stitched from velvet paper and improbable mushrooms.'},
 {name:'Cloudbound',landmark:'The Floating Isles',color:'#5999bb',desc:'Mountains hang from invisible thread in an endlessly blue sky.'},
 {name:'Inkdeep',landmark:'The Midnight Archive',color:'#71629c',desc:'Lost stories sleep between the folds.'},
 {name:'The Sunlit Scraps',landmark:'The Golden Dunes',color:'#d48d40',desc:'Torn-paper dunes conceal glittering secrets.'},
 {name:'Frosted Edges',landmark:'The Snowglass Peaks',color:'#7a9aaf',desc:'Crystalline paper and companions with very cold feet.'}
];
const clone=x=>JSON.parse(JSON.stringify(x));
export const copy=clone;
function rng(s){s.rng=(Math.imul(s.rng,1664525)+1013904223)>>>0;return s.rng/4294967296}
function pick(s,a){return a[Math.floor(rng(s)*a.length)]}
function tile(s){return {c:Math.floor(rng(s)*s.colors),p:null}}
export const coords=(s,i)=>[Math.floor(i/s.n),i%s.n];
const index=(s,r,c)=>r>=0&&c>=0&&r<s.n&&c<s.n?r*s.n+c:-1;
export function neighbors(s,i){let [r,c]=coords(s,i);return [[r-1,c],[r+1,c],[r,c-1],[r,c+1]].map(([a,b])=>index(s,a,b)).filter(j=>j>=0&&s.mask[j])}
export const isSolid=(s,i)=>!!(s.schema>=2&&OBSTACLES[s.obstacles?.[i]?.type]?.solid);
const locked=(s,i)=>['glue','staple','frost'].includes(s.obstacles?.[i]?.type);
const seamBetween=(s,a,b)=>s.seams?.some(e=>e.hp>0&&((e.a===a&&e.b===b)||(e.b===a&&e.a===b)));
const blockedSwap=(s,a,b)=>locked(s,a)||locked(s,b)||seamBetween(s,a,b);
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
  g.power=long?'prism':h&&v?'bomb':four?(four.kind==='h'?'row':'col'):g.runs.some(r=>r.kind==='square')?'plane':null;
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
 let moves=[];
 for(let i=0;i<s.tiles.length;i++)if(s.tiles[i]){
  if(s.tiles[i].p&&moves.push({a:i,b:i})>=limit)return moves;
  if(locked(s,i)||s.tiles[i].cargo)continue;
  for(const j of neighbors(s,i))if(j>i&&s.tiles[j]&&!s.tiles[j].cargo&&!blockedSwap(s,i,j)){
   if(s.tiles[i].p||s.tiles[j].p){if(moves.push({a:i,b:j})>=limit)return moves;continue}
   if(s.tiles[i].c===s.tiles[j].c)continue;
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
function setupFeature(s,feature){
 if(feature==='seams'||feature==='cargo-seams')addSeams(s,Math.min(5,s.n-1));
 if(feature==='fold')addFold(s);
 if(feature==='cargo'||feature==='cargo-seams')addCargoSetup(s,s.n===6?1:2);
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
  if(!candidates.length)continue;
  let scored=candidates.map(i=>{let [r,c]=coords(s,i),[ar,ac]=coords(s,anchor),v=rng(s)*2;
   if(recipe.id==='walls'||recipe.id==='shutters'||recipe.id==='archive')v+=Math.abs(r-mid)*.5-Math.abs(c-mid)*.3;
   if(recipe.id==='slime'||recipe.id==='restore'||recipe.id==='scorch')v-=Math.abs(r-ar)*.7+Math.abs(c-ac)*.7;
   if(recipe.id==='windows')v+=(4-neighbors(s,i).length)*1.4;
   if(recipe.id==='workshop'||recipe.id==='foil')v-=Math.abs(r-mid)*.35+Math.abs(c-mid)*.35;
   return {i,v};
  }).sort((a,b)=>b.v-a.v);
  let i=scored[0].i,extra={};
  if(type==='colorlock'||type==='elementseal')extra.color=Math.floor(rng(s)*s.colors);
  if(type==='shutter')extra.phase=j%2;
  if(type==='crease')extra.lastHit=0;
  if(type==='pod'){let lane=findLanes(s).find(l=>l.includes(i)&&l.indexOf(i)<l.length-2);extra.exit=lane.at(-1);if(!s.exits.includes(extra.exit))s.exits.push(extra.exit);s.reserved.push(extra.exit)}
  put(s,i,type,s.boss===null,extra);
 }
}
export function makeLevel(level,variant=0,options={}){
 level=Math.max(1,Math.min(100000000,Math.floor(level)||1));
 let boss=options.boss===false||options.recipe?null:level%10===0?Math.floor(level/10-1)%BOSSES.length:null;
 if(options.boss===true)boss=Math.max(0,Math.floor(level/10-1))%BOSSES.length;
 const journey=!options.shape&&!options.recipe&&options.boss===undefined;
 const postgame=journey&&level>CAMPAIGN_LENGTH?endlessPage(level,variant):null;
 const page=journey?CAMPAIGN[level-1]||postgame:null;
 let {recipe,shape}=recipeForLevel(level,variant);
 if(!journey){
  recipe=chooseRecipe(level,variant,options.recipe);
  shape=chooseShape(level,variant,recipe,options.shape);
 }
 if(page)recipe={...recipe,amount:page.amount,moves:page.moves};
 let feature=recipe.feature;
 // Boss recipes may alter terrain but never require noncombat objective completion.
 let n=shape.n,s={schema:2,level,variant,n,rng:(Math.imul(level,2654435761)+Math.imul(variant+(page?.seed||0),1717987))>>>0,colors:page?.colors||6,mask:[...shape.mask],tiles:[],obstacles:Array(n*n).fill(null),moves:recipe.moves,initialMoves:0,goals:[],score:0,turn:0,boss,bossHP:0,maxHP:0,combo:0,status:'playing',shape:shape.id,recipe:recipe.id,feature,gravity:{dir:'down',rotates:false},seams:[],portals:[],current:[],patches:null,fold:null,exits:[],cargoStarts:[],reserved:[],changedHazards:[],events:[]};
 setupFeature(s,feature);
 if(page?.extra)setupFeature(s,page.extra);
 placeObstacles(s,recipe,page);
 if(boss!==null){
  s.phase=1;s.phaseTurn=0;s.finale=!!(page&&level===CAMPAIGN_LENGTH);
  s.maxHP=s.bossHP=postgame?postgame.bossHP:page?[135,165,195,220,245,325][level/10-1]:150+Math.min(155,Math.floor(level/10)*15);
  s.moves=page?.moves||36;
 }
 else{
  let obstacleCount=s.obstacles.filter(o=>o?.goal).length;
  if(postgame?.collectFoil||feature==='collect'||feature==='wind'||feature==='portals'||feature==='current'||feature==='press'||feature==='spread')goal(s,'color',level===1?10:postgame?postgame.collection:page?Math.min(28,13+Math.floor(level/4)):18+Math.min(14,Math.floor(level/7)),{c:level===1?0:Math.floor(rng(s)*s.colors)});
  if(obstacleCount)goal(s,'obstacles',obstacleCount);
  if(s.fold)goal(s,'unfold',1);
  if(s.seams.length)goal(s,'seams',s.seams.length);
  let cargoCount=s.cargoStarts.length+s.obstacles.filter(o=>o?.type==='pod').length;
  if(cargoCount)goal(s,'cargo',cargoCount);
  if(s.patches){let total=Math.ceil(active(s).length*.50);goal(s,'restore',total);s.goals.find(g=>g.kind==='restore').done=s.patches.filter(Boolean).length}
  if(!s.goals.length)goal(s,'color',24,{c:Math.floor(rng(s)*s.colors)});
  if(!page&&s.mask.filter(Boolean).length<45)s.moves+=3;
  if(!page&&level>30)s.moves+=Math.min(6,Math.floor(level/40));
 }
 s.initialMoves=s.moves;freshBoard(s);
 for(let i of s.cargoStarts)if(s.tiles[i])s.tiles[i]={c:-1,p:null,cargo:true};
 if(findMatches(s).length||legalMoves(s,1).length<1)freshBoard(s);
 if(page&&level<=4&&variant===0)s.opening=[{a:14,b:20,power:'row'},{a:36,b:37,power:'plane'},{a:27,b:35,power:'prism'},{a:16,b:17,power:'bomb'}][level-1];
 if(page&&level===8&&variant===0){
  s.tiles[17].p='row';s.tiles[18].p='bomb';s.opening={a:17,b:18,pair:true};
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
 let top=-1,best=[];
 for(const j of choices){
  const o=s.obstacles[j];
  let weight=o?.type==='flap'?105:o?.goal?100:cargoLanes.has(j)?85:seams.has(j)?75:o?60:s.tiles[j]?.c===color?45:1;
  if(o?.goal&&['foil','pod','press','cache','crease'].includes(o.type))weight+=9;
  if(o&&cargoLanes.has(j))weight+=10;
  if(weight>top){top=weight;best=[]}
  if(weight===top)best.push(j);
 }
 return pick(s,best);
}
function powerCells(s,i,p,c){
 if(p==='row'||p==='col')return line(s,i,p);
 if(p==='bomb')return area(s,i,1);
 if(p==='dragon')return [...area(s,i,2),...line(s,i,'row'),...line(s,i,'col')];
 if(p==='plane')return [i,...neighbors(s,i),target(s,i)];
 if(p==='prism'){if(c==null){let counts=Array(s.colors).fill(0);s.tiles.forEach(t=>{if(t&&t.c>=0)counts[t.c]++});c=counts.indexOf(Math.max(...counts))}return s.tiles.map((t,j)=>t&&t.c===c?j:-1).filter(j=>j>=0)}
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
  const t=target(s,source,new Set([a,b])),combo=other==='bomb'?'airburst':'airmail';
  emit(source,'plane',[t],combo);splash(a);splash(b);
  emit(t,other,other==='bomb'?area(s,t,2):powerCells(s,t,other,c),combo,430);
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
function addGoal(s,kind,n=1){let g=s.goals.find(x=>x.kind===kind);if(g)g.done=Math.min(g.total,g.done+n)}
function recordEvent(s,type,indices,detail=''){s.events??=[];s.events.push({type,indices,detail})}
function hit(s,i,set,powerSet,removed,spawns){
 let o=s.obstacles[i];if(!o)return;
 let direct=set.has(i),near=neighbors(s,i),adj=near.some(j=>set.has(j)),powered=powerSet.has(i),damage=0;
 if(o.type==='colorlock'){damage=[...set].filter(j=>s.tiles[j]?.c===o.color).length+(powered?1:0)}
 else if(o.type==='elementseal'){damage=powered||[i,...near].some(j=>set.has(j)&&s.tiles[j]?.c===o.color)?1:0}
 else if(o.type==='foil')damage=powered?1:0;
 else if(o.type==='shutter')damage=powered||((Math.max(0,s.turn-1)%2)===(o.phase||0)&&adj)?1:0;
 else if(['laminate','glue','staple','ink','wax','slime','frost','crease'].includes(o.type))damage=direct?1:0;
 else damage=direct||adj?1:0;
 if(!damage)return;
 o.hp-=damage;o.lastHit=s.turn;
 if(o.hp<=0){
  if(o.goal)addGoal(s,'obstacles');
  if(o.type==='scorch'||o.type==='press')s.changedHazards?.push(o.type);
  s.obstacles[i]=null;removed.push(i);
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
function refill(s){
 const orig=new Map(s.tiles.map((t,i)=>[t,i]).filter(([t])=>t));
 compact(s);
 let transfers=[];
 for(let p of s.portals||[]){if(occupiable(s,p.from)&&occupiable(s,p.to)&&!locked(s,p.from)&&!locked(s,p.to)&&s.tiles[p.from]&&!s.tiles[p.to]){s.tiles[p.to]=s.tiles[p.from];s.tiles[p.from]=null;transfers.push(p)}}
 if(transfers.length)compact(s);
 let delivered=[];
 for(let i of s.exits||[])if(s.tiles[i]?.cargo){s.tiles[i]=null;delivered.push(i);addGoal(s,'cargo');s.score+=120}
 if(delivered.length)compact(s);
 let falling=[],dir=s.gravity?.dir||'down',[dy,dx]={down:[1,0],up:[-1,0],left:[0,-1],right:[0,1]}[dir]||[1,0];
 for(let i=0;i<s.tiles.length;i++){
  if(!occupiable(s,i)){s.tiles[i]=null;continue}
  if(!s.tiles[i]){s.tiles[i]=tile(s);falling.push({i,d:2,dr:2*dy,dc:2*dx});continue}
  let from=orig.get(s.tiles[i]);if(from!==undefined&&from!==i){let [ar,ac]=coords(s,from),[br,bc]=coords(s,i);falling.push({i,d:Math.max(Math.abs(br-ar),Math.abs(bc-ac)),dr:br-ar,dc:bc-ac})}
 }
 if(transfers.length)recordEvent(s,'portal',transfers.flatMap(p=>[p.from,p.to]),'Through the foldgate!');
 if(delivered.length)recordEvent(s,'delivery',delivered,delivered.length+' parcel'+(delivered.length===1?'':'s')+' delivered!');
 return falling;
}
function resolve(s,base,creations,frames,pow=false,skipPowers=new Set(),chain=1,initialFX=[]){
 let set=new Set(base.filter(i=>i>=0&&s.mask[i])),queue=[...set],used=new Set(),powerCount=skipPowers.size,powerFX=[...initialFX],powerSet=new Set(pow?[...set]:[]),eventStart=s.events?.length||0;
 while(queue.length){let i=queue.shift(),t=s.tiles[i];if(t?.p&&!used.has(i)&&!skipPowers.has(i)){used.add(i);powerCount++;let targets=powerCells(s,i,t.p,t.p==='prism'?null:t.c);powerSet.add(i);if(frames)powerFX.push({i,type:t.p,c:t.c,targets});for(const j of targets){powerSet.add(j);if(!set.has(j)){set.add(j);queue.push(j)}}}}
 let removedObstacles=[],spawns=[];for(let i=0;i<s.obstacles.length;i++)hit(s,i,set,powerSet,removedObstacles,spawns);
 // Stitch seams constrain swaps until either endpoint is cleared.
 for(let seam of s.seams||[])if(seam.hp>0&&(set.has(seam.a)||set.has(seam.b))){seam.hp--;if(!seam.hp){addGoal(s,'seams');recordEvent(s,'seam',[seam.a,seam.b],'Stitch torn open!')}}
 if(s.patches&&[...set].some(i=>s.patches[i])){
  let changed=[];for(let i of set)if(s.mask[i]&&!isSolid(s,i)&&!s.patches[i]){s.patches[i]=true;changed.push(i)}
  if(changed.length){addGoal(s,'restore',changed.length);recordEvent(s,'restore',changed,'Paper restored!')}
 }
 let cleared=[];for(const i of set){let t=s.tiles[i];if(!t||t.cargo)continue;cleared.push(i);let g=s.goals.find(g=>g.kind==='color'&&g.c===t.c);if(g)g.done=Math.min(g.total,g.done+1);s.tiles[i]=null}
 for(let [i,t] of [...creations,...spawns])if(!isSolid(s,i)&&!s.tiles[i]?.cargo)s.tiles[i]=t;
 s.score+=cleared.length*10*chain+removedObstacles.length*25+powerCount*50;
 if(s.boss!==null)s.bossHP=Math.max(0,s.bossHP-cleared.length-powerCount*5-(pow?5:0));
 s.combo=Math.max(s.combo,chain);
 if(frames)frames.push({kind:'clear',indices:cleared,created:[...creations,...spawns].map(x=>x[0]),removedObstacles,chain,powerFX,events:s.events?.slice(eventStart)||[],state:clone(s)});
 let fallStart=s.events?.length||0,falling=refill(s);
 if(frames)frames.push({kind:'fall',falling,created:[...creations,...spawns].map(x=>x[0]),events:s.events?.slice(fallStart)||[],state:clone(s)});
}
function betweenTurns(s,frames){
 if(!(s.schema>=2))return;
 const eventStart=s.events?.length||0,shifted=[],dir=s.gravity?.dir||'down',dirs=['down','left','up','right'];
 if(s.gravity?.rotates&&s.turn%3===0){s.gravity.dir=dirs[(dirs.indexOf(dir)+1)%4];recordEvent(s,'wind',[],'Wind shifts '+s.gravity.dir+'!')}
 if(s.current?.length){
  let path=s.current.filter(i=>occupiable(s,i)&&!locked(s,i));
  if(path.length>=2){let last=s.tiles[path.at(-1)];for(let k=path.length-1;k>0;k--)s.tiles[path[k]]=s.tiles[path[k-1]];s.tiles[path[0]]=last;
   shifted.push(...path);recordEvent(s,'current',path,'Paper current advances.')}
 }
 for(let i=0;i<s.obstacles.length;i++){
  let o=s.obstacles[i];if(!o)continue;
  if(o.type==='crease'&&o.hp<OBSTACLES.crease.hp&&s.turn-(o.lastHit||0)>=2){o.hp++;o.lastHit=s.turn;recordEvent(s,'heal',[i],'A crease tightens.')}
  if(o.type==='shutter')shifted.push(i);
  if(o.type==='press'&&s.turn%3===0){let spots=neighbors(s,i).filter(j=>s.tiles[j]&&!s.tiles[j].p&&!s.tiles[j].cargo&&!s.obstacles[j]&&!s.reserved?.includes(j));if(spots.length){let j=pick(s,spots);s.obstacles[j]={type:'ink',hp:1,goal:false};recordEvent(s,'press',[i,j],'The ink press stamps a new blot.')}}
 }
 if(s.turn%3===0&&!s.changedHazards?.includes('scorch')){
  let scorch=s.obstacles.map((o,i)=>o?.type==='scorch'?i:-1).filter(i=>i>=0);
  if(scorch.length&&scorch.length<9){let spots=scorch.flatMap(i=>neighbors(s,i)).filter(j=>s.tiles[j]&&!s.tiles[j].p&&!s.tiles[j].cargo&&!s.obstacles[j]&&!s.reserved?.includes(j));if(spots.length){let j=pick(s,spots);s.obstacles[j]={type:'scorch',hp:1,goal:false};recordEvent(s,'spread',[j],'Scorched paper spreads!')}}
 }
 let events=s.events?.slice(eventStart)||[];
 if(frames&&(events.length||shifted.length))frames.push({kind:'mechanic',indices:[...new Set([...shifted,...events.flatMap(e=>e.indices)])],events,state:clone(s)});
}
function groupsToResolution(s,groups,prefer=[]){
 let creations=[],set=[];
 for(const g of groups){set.push(...g.cells);if(g.power){let i=prefer.find(j=>g.cells.includes(j)&&!s.tiles[j]?.p)??g.cells.find(j=>!s.tiles[j]?.p);if(i!==undefined)creations.push([i,{c:s.tiles[i].c,p:g.power}])}}
 return {set,creations};
}
// All guardians telegraph a three-turn opening. At half health the countdown
// resets, giving the player a full two moves to plan before the next strike.
export function guardianClock(s){
 const period=s.phase===2?2:3,elapsed=Math.max(0,s.turn-(s.phaseTurn||0));
 return {period,remaining:period-elapsed%period};
}
export function phaseRule(s){
 return s.finale?'Frost joins the fire and the wind reverses.':[
  'A second wind turns the board sideways.',
  'A new line of stitches closes across the board.',
  'The wind reverses and Hoot recolors two pieces per strike.',
  'The paper strip reverses and Nibble adds frost.',
  'Sporelord adds sticky glue to the ribbons.'
 ][s.boss];
}
function enterPhase(s,frames){
 if(s.boss===null||s.phase===2||s.bossHP<=0||s.bossHP>s.maxHP/2)return;
 s.phase=2;s.phaseTurn=s.turn;
 let affected=[];
 if(s.finale||s.boss===2){
  s.gravity??={dir:'down',rotates:true};
  s.gravity.dir=({down:'up',up:'down',left:'right',right:'left'})[s.gravity.dir];
  s.gravity.rotates=true;
 }else if(s.boss===0){
  s.gravity={dir:'left',rotates:true};
 }else if(s.boss===1){
  s.seams??=[];
  const row=Math.floor((s.n-1)/2);
  for(let c=0;c<s.n;c++){
   const a=row*s.n+c,b=a+s.n;
   if(s.mask[a]&&s.mask[b]&&!seamBetween(s,a,b)){s.seams.push({a,b,hp:1});affected.push(a,b)}
  }
 }else if(s.boss===3&&s.current?.length){
  s.current.reverse();affected=[...s.current];
 }
 const detail=phaseRule(s);
 recordEvent(s,'phase',affected,detail);
 if(frames)frames.push({kind:'mechanic',indices:affected,events:[s.events.at(-1)],state:clone(s)});
}
function bossAttack(s,frames){
 if(s.boss===null||s.bossHP<=0||s.turn===(s.phaseTurn||0))return;
 const {period,remaining}=guardianClock(s);
 if(remaining!==period)return;
 const boss=BOSSES[s.boss],fierce=s.phase===2,count=fierce?3:2,spawned=[];
 const extra=s.finale?'frost':s.boss===3?'frost':s.boss===4?'glue':boss.hazard;
 for(let k=0;k<count;k++){
  let candidates=s.tiles.map((t,i)=>t&&!t.p&&!t.cargo&&!s.obstacles[i]&&!s.reserved?.includes(i)?i:-1).filter(i=>i>=0);
  if(!candidates.length)break;
  let type=fierce&&k===2?extra:boss.hazard;
  // Guard against an unwinnable forest of crates or locks on a long fight.
  if(['crate','glue','frost'].includes(type)&&s.obstacles.filter(o=>o?.type===type).length>=8)continue;
  let i=pick(s,candidates);
  s.obstacles[i]={type,hp:OBSTACLES[type].hp,goal:false};
  if(isSolid(s,i))s.tiles[i]=null;
  spawned.push(i);
 }
 if(s.boss===2){
  let choices=s.tiles.map((t,i)=>t&&!t.p&&!t.cargo?i:-1).filter(i=>i>=0);
  for(let k=0;k<(fierce?2:1)&&choices.length;k++){
   let i=pick(s,choices);choices.splice(choices.indexOf(i),1);
   s.tiles[i].c=(s.tiles[i].c+1+Math.floor(rng(s)*(s.colors-1)))%s.colors;
   if(!spawned.includes(i))spawned.push(i);
  }
 }
 if(frames&&spawned.length)frames.push({kind:'attack',indices:spawned,state:clone(s)});
}
function cascades(s,frames,chain=2){
 for(let limit=0;limit<32;limit++){let groups=findMatches(s);if(!groups.length)return;let {set,creations}=groupsToResolution(s,groups);resolve(s,set,creations,frames,false,new Set(),chain++);}
 freshBoard(s);if(frames)frames.push({kind:'shuffle',state:clone(s)});
}
function finish(s,frames){
 if(s.boss!==null?s.bossHP<=0:s.goals.every(g=>g.done>=g.total))s.status='won';
 else if(s.moves<=0)s.status='lost';
 else checkSwapBudget(s,frames);
}
// The spine runs between columns, or through the middle column on odd boards.
// A bonus fold swaps exactly one reflected pair. It never moves terrain or cargo.
export function foldMate(s,i){return i+s.n-1-2*(i%s.n)}
export function bookFolds(s){
 if(!s||s.status!=='playing'||s.foldUsed||s.day!=null||(!s.custom&&!s.lab&&s.level<5))return [];
 const pairs=[];
 for(let i=0;i<s.tiles.length;i++){
  const j=foldMate(s,i);
  if(j<=i+1||!s.mask[i]||!s.mask[j]||!s.tiles[i]||!s.tiles[j]||
     s.tiles[i].cargo||s.tiles[j].cargo||locked(s,i)||locked(s,j))continue;
  if(s.tiles[i].p||s.tiles[j].p){pairs.push([i,j]);continue}
  if(s.tiles[i].c===s.tiles[j].c)continue;
  [s.tiles[i],s.tiles[j]]=[s.tiles[j],s.tiles[i]];
  const ok=matchesAt(s,i)||matchesAt(s,j);
  [s.tiles[i],s.tiles[j]]=[s.tiles[j],s.tiles[i]];
  if(ok)pairs.push([i,j]);
 }
 return pairs;
}
function checkSwapBudget(s,frames){
 // A continue must always restore a playable board, even on a last-turn dead end.
 if(!legalMoves(s,1).length){
  freshBoard(s);
  if(frames)frames.push({kind:'shuffle',state:clone(s)});
 }
}
export function extendBoard(input){
 if(input.status!=='lost'||input.day!=null)return input;
 const s=clone(input);
 s.moves=5;s.status='playing';s.rewarded=false;
 checkSwapBudget(s,null);return s;
}

export function move(input,a,b,{record=true,booster=null,book=false}={}){
 if(book&&(booster||!bookFolds(input).some(pair=>pair.includes(a)&&pair.includes(b)&&a!==b)))return {valid:false,state:input,frames:[]};
 let s=clone(input),frames=record?[]:null;if(s.status!=='playing'||!s.mask[a]||(!s.tiles[a]&&!booster)||(booster==='cut'&&s.tiles[a]?.cargo&&!s.obstacles[a])||(booster==='prism'&&(!s.tiles[a]||s.tiles[a].c<0)))return {valid:false,state:input,frames:[]};
 s.events=[];s.changedHazards=[];let set=[],creations=[],pow=false,skip=new Set(),initialFX=[];
 if(booster==='cut'){set=[a];pow=true;initialFX.push({i:a,type:'cut',c:s.tiles[a]?.c??0,targets:set})}
 else if(booster==='cross'){set=[...line(s,a,'row'),...line(s,a,'col')];pow=true;initialFX.push({i:a,type:'row',c:s.tiles[a]?.c??0,targets:line(s,a,'row')},{i:a,type:'col',c:s.tiles[a]?.c??0,targets:line(s,a,'col')})}
 else if(booster==='prism'){set=powerCells(s,a,'prism',s.tiles[a].c);pow=true;initialFX.push({i:a,type:'prism',c:s.tiles[a]?.c??0,targets:set})}
 else if(a===b){if(!s.tiles[a].p)return {valid:false,state:input,frames:[]};set=[a];pow=true}
 else {
  if((!book&&!neighbors(s,a).includes(b))||!s.tiles[b]||s.tiles[a].cargo||s.tiles[b].cargo||blockedSwap(s,a,b))return {valid:false,state:input,frames:[]};
  [s.tiles[a],s.tiles[b]]=[s.tiles[b],s.tiles[a]];
  let p=s.tiles[a].p,q=s.tiles[b].p;
  if(p||q){
   pow=true;set=[a,b];
   if(p&&q){
    skip=new Set([a,b]);
    ({set,initialFX}=combine(s,a,b,p,q));
   }else if(p==='prism'||q==='prism'){let i=p?a:b,c=p?s.tiles[b].c:s.tiles[a].c;let targets=powerCells(s,i,'prism',c);set.push(...targets);skip.add(i);initialFX.push({i,type:'prism',c,targets})}
  }else{let groups=findMatches(s);if(!groups.length)return {valid:false,state:input,frames:[]};({set,creations}=groupsToResolution(s,groups,[b,a]))}
  if(book)s.foldUsed=true;
  if(frames)frames.push({kind:book?'book':'swap',a,b,state:clone(s)});
 }
 delete s.opening;
 if(!booster&&!book){s.moves--;s.turn++}
 resolve(s,set,creations,frames,pow,skip,1,initialFX);cascades(s,frames);
 if(!booster&&!book&&!(s.boss!==null&&s.bossHP<=0)){betweenTurns(s,frames);cascades(s,frames,2)}
 enterPhase(s,frames);
 if(!booster&&!book&&s.boss!==null){bossAttack(s,frames);cascades(s,frames,2);enterPhase(s,frames)}
 finish(s,frames);
 return {valid:true,state:s,frames:frames||[]};
}
export function suggest(s){
 if(s.opening&&s.turn===0)return {a:s.opening.a,b:s.opening.b};
 let moves=legalMoves(s),best=null,score=-Infinity;
 for(const m of moves){let r=move(s,m.a,m.b,{record:false});if(!r.valid)continue;let v=(r.state.score-s.score)*.1+(s.bossHP-r.state.bossHP)*6+(r.state.status==='won'?100000:0);
 for(let j=0;j<s.goals.length;j++)v+=(r.state.goals[j].done-s.goals[j].done)*(s.goals[j].kind==='obstacles'?45:20);
 let hp=x=>x.obstacles.reduce((n,o)=>n+(o?.goal?o.hp:0),0);v+=(hp(s)-hp(r.state))*12;
 const distance=x=>x.tiles.reduce((n,t,i)=>{if(!t?.cargo)return n;let exits=x.exits||[];if(!exits.length)return n;let [ar,ac]=coords(x,i);return n+Math.min(...exits.map(j=>{let [br,bc]=coords(x,j);return Math.abs(br-ar)+Math.abs(bc-ac)*2}))},0);
 v+=(distance(s)-distance(r.state))*16;
 v+=r.state.tiles.filter(t=>t?.p).length*4;
 if(v>score){score=v;best=m}}
 return best;
}
