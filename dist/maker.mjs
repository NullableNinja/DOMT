// Levels that players make. What a drawing needs before it can be played, and the board it becomes.
// How one travels in a link is in maker-code.mjs, the drafting table itself in maker-ui.mjs.
import {OBSTACLES,SHAPES,dealBoard,legalMoves} from './engine.mjs';
import {taughtBy} from './curriculum.mjs';
import {TYPES,TINTED,FIRST,SECOND,KINDS,TINTS,GOALS,MOST,STEP,MOVES,sound} from './maker-code.mjs';

// The tray starts with these. Every other one joins once its level has taught it.
export const STARTERS=['crate','bubble','tape','slime','ink','glue','envelope','frost'];
export const tray=save=>{const met=new Set([...taughtBy(save.highest||1),...Object.keys(save.seen||{})]);return [...STARTERS,...TYPES.filter(t=>!STARTERS.includes(t)&&met.has(t))]};
export const ROOM=20; // open spaces a board keeps
const LOCKS=['glue','staple','frost','tape','lanyard'],ANYWHERE=['colorlock','receipt'],POWER=['foil','vault'];
// Broken by a match next to them, apart from the blocks, which all are.
const BESIDE=['tape','ribbon','scorch','elementseal','paperwork','lanyard','clock','contract','overtime','audit','cocoon'];
const ONLY_BESIDE=['tape','audit','cocoon'];

export const newDraft=(face=0,title=[0,0])=>({n:8,mask:Array(64).fill(true),obstacles:Array(64).fill(null),colors:5,moves:20,seed:1,goals:[],face,title});
const near=(n,i)=>[i>=n?i-n:-1,i<n*n-n?i+n:-1,i%n?i-1:-1,i%n<n-1?i+1:-1].filter(j=>j>=0);
// Every line of three and every square of four on a sheet of this size.
const groupsOf=n=>{
 const all=[];
 for(let r=0;r<n;r++)for(let c=0;c<n;c++){
  const i=r*n+c;
  if(c<n-2)all.push([i,i+1,i+2]);if(r<n-2)all.push([i,i+n,i+2*n]);
  if(c<n-1&&r<n-1)all.push([i,i+1,i+n,i+n+1]);
 }
 return all;
};
const known={};
// Spaces with an obstacle that no match could ever reach, however well somebody plays. Works like peeling:
// whatever can be cleared now is taken away, and then it looks again.
export function stuck(l){
 const {n}=l,groups=known[n]??=groupsOf(n),left=l.obstacles.map(o=>o?.type||null);
 for(;;){
  const open=i=>l.mask[i]&&!(left[i]&&OBSTACLES[left[i]].solid),free=i=>open(i)&&!LOCKS.includes(left[i]),hit=new Set();let square=false;
  for(const g of groups)if(g.every(open)&&g.some(i=>free(i)&&near(n,i).some(j=>!g.includes(j)&&free(j)))){g.forEach(i=>hit.add(i));square||=g.length===4}
  const gone=left.flatMap((t,i)=>{
   if(!t)return [];
   const at=near(n,i).filter(j=>hit.has(j)),ok=ANYWHERE.includes(t)?hit.size>0:POWER.includes(t)?square:
    t==='desk'?at.some(j=>Math.abs(j-i)===n):t==='archivebox'?at.some(j=>Math.abs(j-i)===1):
    OBSTACLES[t].solid?at.length>0:hit.has(i)&&!ONLY_BESIDE.includes(t)||BESIDE.includes(t)&&at.length>0;
   return ok?[i]:[];
  });
  if(!gone.length)return left.flatMap((t,i)=>t?[i]:[]);
  for(const i of gone)left[i]=null;
 }
}
// The one thing to do next, in one line, or null if the level can be played. `cells` shows where.
export function missing(l){
 const open=l.mask.filter((ok,i)=>ok&&!OBSTACLES[l.obstacles[i]?.type]?.solid).length;
 if(open<ROOM)return {text:'Too tight. Leave '+(ROOM-open)+' more open '+(ROOM-open===1?'space':'spaces')+'.',cells:[]};
 if(!l.goals.length&&!l.obstacles.some(Boolean))return {text:'Paint an obstacle, or pick a piece to collect.',cells:[],job:true};
 const cells=stuck(l);
 if(cells.length)return {text:cells.length===1?'Nobody can reach this '+OBSTACLES[l.obstacles[cells[0]].type].name.toLowerCase()+'. Make some room.':'Nobody can reach these '+cells.length+' spaces. Make some room.',cells};
 if(!sound(l)||!madeBoard(l))return {text:'There is no first move. Leave a wider open patch.',cells:[]};
 return null;
}
// The same level gives the same board with the same refills, every time and for everybody: all chance comes
// from the seed. No coworker, tools, folds or gifts. Null if the drawing has no first move.
export function madeBoard(l,code=null){
 const s={schema:2,level:27,variant:0,n:l.n,rng:(Math.imul(l.seed+1,2654435761)^0x6d616b65)>>>0,colors:l.colors,mask:[...l.mask],tiles:[],
  obstacles:l.obstacles.map(o=>o&&{type:o.type,hp:OBSTACLES[o.type].hp,goal:true,...(o.color===undefined?{}:{color:o.color}),...(o.type==='crease'?{lastHit:0}:{})}),
  moves:l.moves,initialMoves:l.moves,goals:l.goals.map(g=>({kind:'color',total:g.total,done:0,c:g.c})),score:0,turn:0,boss:null,bossHP:0,maxHP:0,combo:0,status:'playing',
  shape:'drawn',recipe:'drawn',feature:'obstacles',gravity:{dir:'down',rotates:false},seams:[],portals:[],current:[],patches:null,fold:null,exits:[],cargoStarts:[],reserved:[],changedHazards:[],events:[],
  custom:true,foldUsed:true,introduced:true,partner:0,charge:0,uses:0};
 const total=s.obstacles.filter(Boolean).length;if(total)s.goals.push({kind:'obstacles',total,done:0});
 // Half the shutters start open.
 s.obstacles.filter(o=>o?.type==='shutter').forEach((o,k)=>{o.phase=k%2});
 try{dealBoard(s)}catch{return null}
 // A gift piece is how the dealer rescues a board without a swap. Here that means the drawing is too tight.
 if(s.tiles.some(t=>t?.p)||!legalMoves(s,1).length)return null;
 if(code)s.made=code;
 return s;
}

const any=(a,rand)=>a[Math.floor(rand()*a.length)];
// "Surprise me": a sheet, one or two kinds of obstacle in a mirrored pattern and a job that fits them.
export function surprise(save,rand=Math.random,face=0){
 const sheets=SHAPES.filter(x=>x.n<=9&&x.mask.filter(Boolean).length>=40),kinds=tray(save).filter(t=>!POWER.includes(t));
 for(let tries=0;tries<60;tries++){
  const sheet=any(sheets,rand),{n}=sheet,l={...newDraft(face,[Math.floor(rand()*FIRST.length),Math.floor(rand()*SECOND.length)]),n,mask:[...sheet.mask],obstacles:Array(n*n).fill(null),seed:Math.floor(rand()*65536)};
  const use=[any(kinds,rand),any(kinds,rand)].slice(0,1+Math.floor(rand()*2)),want=6+Math.floor(rand()*9),style=Math.floor(rand()*3);
  const cells=l.mask.flatMap((ok,i)=>ok?[i]:[]),at=i=>{const r=Math.floor(i/n),c=i%n,m=(n-1)/2;return [Math.abs(c-m)*2+r,Math.abs(r-m)+Math.abs(c-m),-r+Math.abs(c-m)*.3][style]+rand()*1.5};
  let put=0;
  for(const {i} of cells.filter(i=>i%n<=(n-1)/2).map(i=>({i,v:at(i)})).sort((a,b)=>a.v-b.v)){
   if(put>=want)break;const type=use[put%4<2?0:use.length-1],twin=i+n-1-2*(i%n);
   for(const j of new Set([i,twin]))if(l.mask[j]&&l.obstacles.filter(o=>o&&TINTED.includes(o.type)).length<(TINTED.includes(type)?4:99)){l.obstacles[j]={type,...(TINTED.includes(type)?{color:Math.floor(rand()*l.colors)}:{})};put++}
  }
  if(rand()<.6)l.goals=[{c:Math.floor(rand()*l.colors),total:15+5*Math.floor(rand()*3)}];
  const hits=l.obstacles.reduce((k,o)=>k+(o?OBSTACLES[o.type].hp:0),0);
  l.moves=Math.max(12,Math.min(35,Math.round(9+hits*.7+l.goals.length*3)));
  if(!missing(l))return l;
 }
 return {...newDraft(face),goals:[{c:0,total:20}]};
}
// Painting. Each returns a new drawing, or a short reason why not.
export function paint(l,i,type){
 const s={...l,mask:[...l.mask],obstacles:[...l.obstacles]};
 if(type==='cut'){s.mask[i]=false;s.obstacles[i]=null;return s}
 if(type==='mend'){s.mask[i]=true;return s}
 if(!s.mask[i])return s;
 if(type==='erase'){s.obstacles[i]=null;return s}
 const others=new Set(s.obstacles.filter((o,j)=>o&&j!==i).map(o=>o.type));
 if(!others.has(type)&&others.size>=KINDS)return KINDS+' kinds are plenty for one board.';
 if(TINTED.includes(type)){
  if(s.obstacles.filter((o,j)=>j!==i&&o?.color!==undefined).length>=TINTS)return 'That is enough of those.';
  // Another tap on the same one turns to the next color.
  const was=s.obstacles[i];s.obstacles[i]={type,color:was?.type===type?(was.color+1)%s.colors:i%s.colors};return s;
 }
 s.obstacles[i]={type};return s;
}
export function setJob(l,c,by){
 const g=l.goals.find(x=>x.c===c),total=Math.max(0,Math.min(MOST,(g?.total||0)+by*STEP));
 if(!g&&l.goals.length>=GOALS)return 'Three kinds to collect is the most.';
 return {...l,goals:total?g?l.goals.map(x=>x===g?{c,total}:x):[...l.goals,{c,total}]:l.goals.filter(x=>x!==g)};
}
export const setMoves=(l,by)=>({...l,moves:Math.max(MOVES[0],Math.min(MOVES[1],l.moves+by))});
export const setColors=(l,colors)=>({...l,colors,goals:l.goals.filter(g=>g.c<colors),obstacles:l.obstacles.map(o=>o?.color>=colors?{...o,color:o.color%colors}:o)});
export const setSheet=(l,sheet)=>{
 if(sheet.n===l.n)return {...l,mask:[...sheet.mask],obstacles:l.obstacles.map((o,i)=>sheet.mask[i]?o:null)};
 return {...l,n:sheet.n,mask:[...sheet.mask],obstacles:Array(sheet.n**2).fill(null)};
};
