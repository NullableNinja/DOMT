// The Mill, cases 5,001–6,000. Three rules about water, pulp and second thoughts.
// They use the same hooks as the Mail Room and the Print Shop. Lumps and rejected
// pieces are marked on the tiles themselves, so they ride along with every drop.
export const millRules={
 sluice:{name:'Sluice',text:'Turn every wheel',tip:'Every space you clear becomes a channel. Dig one unbroken channel from the spring to the wheel.'},
 pulp:{name:'Pulp',text:'Press new sheets',tip:'Push a lump and it rolls until something stops it. Lumps that touch stick together. Enough of them make a sheet.'},
 rejects:{name:'Rejects',text:'Approve every reject',tip:'Match four or more to approve a red-marked piece, or hit it with a power. A match of three sends it back to the top.'}
};
export const isMill=s=>!!s?.concept&&Object.hasOwn(millRules,s.concept.id);
const left=s=>s.goals[0].total-s.goals[0].done;
const note=(s,indices,detail)=>s.events.push({type:'mail',indices,detail});
const plural=(n,word)=>n+' '+word+(n===1?'':'s');
const row=(n,i)=>Math.floor(i/n);
const beside=(n,i)=>[i-n,i+n,i%n?i-1:-1,i%n<n-1?i+1:-1].filter(j=>j>=0&&j<n*n);
const gap=(n,a,b)=>Math.abs(a%n-b%n)+Math.abs(row(n,a)-row(n,b));
const plain=t=>t&&!t.cargo&&!t.p&&!t.red;
// Coins, clues and gold are keepsakes, so they never decide where a lump lands: a board plays out the same
// with or without them. The nearest free piece takes over what the lump would have covered.
const KEEP=['coin','clue','gilded'];
function handOn(s,i){
 const old=s.tiles[i],kept=old?KEEP.filter(k=>old[k]!==undefined):[];if(!kept.length)return;
 const far=j=>gap(s.n,i,j)+(old.gilded&&s.tiles[j].c!==old.c?99:0);
 const j=s.tiles.flatMap((t,j)=>j!==i&&plain(t)&&!s.obstacles[j]&&!KEEP.some(k=>t[k]!==undefined)?[j]:[]).sort((a,b)=>far(a)-far(b)||a-b)[0];
 if(j!==undefined)for(const k of kept)s.tiles[j][k]=old[k];
}
// The same draw every time for the same board, without touching the refill stream.
function dice(s,salt){
 let x=Math.imul(s.level*61+s.variant*7+s.turn*131+s.goals[0].done*977+salt*17+5,2654435761)>>>0;
 x=Math.imul(x^(x>>>15),0x45d9f3b)>>>0;
 return ((x^(x>>>16))>>>0)/4294967296;
}
const pickFrom=(s,list,salt)=>list[Math.floor(dice(s,salt)*list.length)];

/* ---- Sluice ---- */
// Spaces that can be part of a match somewhere on this sheet.
const reachable=(n,mask)=>mask.map((ok,i)=>{
 if(!ok)return false;
 const x=i%n,y=row(n,i),on=(a,b)=>a>=0&&b>=0&&a<n&&b<n&&mask[b*n+a];
 return [[1,0],[0,1]].some(([h,v])=>[-2,-1,0].some(k=>[0,1,2].every(j=>on(x+h*(k+j),y+v*(k+j)))));
});
// How many spaces are still to be dug between the spring and every other space.
export function digging(s,from=s.concept.spots[0],dug=s.concept.dug){
 const {n,mask}=s,ok=reachable(n,mask),cut=new Set(dug),cost=Array(mask.length).fill(Infinity),queue=[from];
 cost[from]=0;
 while(queue.length){
  const i=queue.shift();
  for(const j of beside(n,i)){
   if(!ok[j])continue;
   const step=cost[i]+(cut.has(j)?0:1);
   if(step>=cost[j])continue;
   cost[j]=step;cut.has(j)?queue.unshift(j):queue.push(j);
  }
 }
 return cost;
}
// Channels the spring has filled. Water runs from space to space, never diagonally.
export function wetSpaces(s){
 const {n,concept:c}=s,cut=new Set(c.dug),wet=new Set([c.spots[0]]);
 for(const i of wet)for(const j of beside(n,i))if(cut.has(j))wet.add(j);
 return wet;
}
// What is left to dig. The wheel turns as soon as there is water beside it.
export const toDig=s=>{const cost=digging(s);return Math.min(...beside(s.n,s.concept.wheel).map(j=>cost[j]))};
function nextWheel(s,from,reach){
 const cost=digging(s,from,[]),off=cost.map(d=>d&&d<Infinity?Math.abs(d-reach):Infinity),best=Math.min(...off);
 return pickFrom(s,off.flatMap((d,i)=>d===best?[i]:[]),from);
}

/* ---- Pulp and rejects ---- */
export const lumps=s=>s.tiles.flatMap((t,i)=>t?.pulp?[i]:[]);
export const redPieces=s=>s.tiles.flatMap((t,i)=>t?.red?[i]:[]);
const held=s=>s.concept.id==='pulp'?lumps(s):redPieces(s);
// A lump may trade places with any ordinary neighbor. That is the whole trick.
export function slidesPulp(s,a,b){
 const t=s.tiles[a],u=s.tiles[b];
 return s.concept.id==='pulp'&&left(s)>0&&!!t&&!!u&&!!t.pulp!==!!u.pulp&&!t.p&&!u.p;
}
// Where a lump goes when it is pushed from `from` to `to`: on in the same direction
// until an edge, a power or another lump stops it. It also stops beside a lump.
export function rollPath(s,from,to,clear=()=>true){
 const n=s.n,step=to-from,path=[to];
 const touches=i=>beside(n,i).some(j=>j!==from&&s.tiles[j]?.pulp&&!path.includes(j));
 for(let i=to;!touches(i);){
  const j=i+step,t=s.tiles[j];
  if(!beside(n,i).includes(j)||!s.mask[j]||!t||t.pulp||t.cargo||t.p||!clear(i,j))break;
  path.push(i=j);
 }
 return path;
}
// Fewest pushes before two lumps touch. Anything past two counts as three.
export function pushes(s){
 const {n,mask}=s,meets=(t,i)=>beside(n,i).some(j=>t[j]?.pulp);
 const after=tiles=>tiles.flatMap((t,from)=>!t?.pulp?[]:beside(n,from).flatMap(to=>{
  if(!mask[to]||!tiles[to]||tiles[to].p||tiles[to].cargo)return [];
  const path=rollPath({n,mask,tiles},from,to),next=tiles.slice();
  let at=from;
  for(const j of path){[next[at],next[j]]=[next[j],next[at]];at=j}
  return [[next,at]];
 }));
 const first=after(s.tiles);
 return first.some(([t,i])=>meets(t,i))?1:first.some(([t])=>after(t).some(([u,i])=>meets(u,i)))?2:3;
}
// Keep the promised number on the board. `cells` are the empty spaces a new one may
// drop into. Without them an ordinary piece takes the mark where it lies.
function supply(s,cells){
 const c=s.concept,on=held(s),want=Math.min(c.hold,c.id==='pulp'?c.hold:left(s));
 for(let k=on.length;k<want&&left(s);k++){
  let free=cells?cells.filter(i=>!s.tiles[i]):s.tiles.flatMap((t,i)=>plain(t)&&!s.obstacles[i]?[i]:[]);
  if(!free.length)return;
  // Spread them out. Two lumps that arrive together would do the player’s job.
  const room=i=>Math.min(3,...on.map(j=>gap(s.n,i,j))),most=Math.max(...free.map(room));
  free=free.filter(i=>room(i)===most);
  if(c.id==='pulp'&&most<2)return;
  const i=pickFrom(s,free,k+c.sent);
  if(c.id==='pulp'){handOn(s,i);s.tiles[i]={c:-1,p:null,cargo:true,pulp:1}}
  else if(cells)s.tiles[i]={c:Math.floor(dice(s,k+c.sent+50)*s.colors),p:null,red:true};
  else s.tiles[i].red=true;
  c.sent++;on.push(i);
 }
}

// A late top-up counts as work, so the page draws the board once more.
const topUp=s=>{const before=s.concept.sent;supply(s);return s.concept.sent>before?{empty:[],again:false}:null};

/* ---- Setting the marks ---- */
// `tier` runs from 0 on the teaching board to 4 late in the volume. `size` counts
// wheels, sheets or approvals.
export function attachMill(s,id,tier=0,size=0){
 const n=s.n,mid=(n>>1)*(n+1),total=Math.max(size,1);
 s.goals=[{kind:'concept',total,done:0}];
 if(id==='sluice'){
  const c=s.concept={id,spots:[mid],dug:[],wheel:mid,reach:[4,5,5,6,7][tier]};
  // Start from a bank, so the first channel crosses the sheet.
  const cost=digging(s,mid,[]),far=cost.flatMap((d,i)=>d>=3&&d<Infinity?[i]:[]);
  c.spots=[far.length?pickFrom(s,far,3):mid];
  c.wheel=nextWheel(s,c.spots[0],c.reach);
 }else s.concept={id,spots:[],hold:id==='pulp'?[4,4,4,3,3][tier]:[2,3,3,4,4][tier],...(id==='pulp'?{need:[3,4,4,4,4][tier]}:{}),sent:0};
}
// Once the pieces have landed, set out the first lumps or red marks.
export function settleMill(s){
 if(s.concept.id==='sluice')return;
 supply(s);
}

/* ---- Playing a move ---- */
// Pieces joined to `i` inside the spaces of one match.
function group(s,i,cells){
 const inside=new Set(cells),c=s.tiles[i].c,found=new Set([i]);
 for(const k of found)for(const j of beside(s.n,k))if(inside.has(j)&&s.tiles[j]?.c===c)found.add(j);
 return [...found];
}
// Returns the pieces that are sent back instead of being cleared.
export function hitMill(s,set,direct){
 const c=s.concept,g=s.goals[0];
 if(g.done===g.total||c.id==='pulp')return null;
 if(c.id==='sluice'){
  const cut=new Set(c.dug);
  for(const i of set)if(s.tiles[i]&&i!==c.spots[0]&&i!==c.wheel)cut.add(i);
  c.dug=[...cut].sort((a,b)=>a-b);
  return null;
 }
 const back=new Set(),yes=[];
 for(const i of set){
  if(!s.tiles[i]?.red)continue;
  const near=direct.includes(i)?group(s,i,direct):null;
  if(near&&near.length<4&&!near.some(j=>s.tiles[j].p))back.add(i);else yes.push(i);
 }
 if(yes.length){
  g.done=Math.min(g.total,g.done+yes.length);
  note(s,yes,g.done===g.total?'Everything approved!':yes.length>1?yes.length+' approved!':'Approved!');
 }else if(back.size)s.events.push({type:'sentback',indices:[...back],detail:'Sent back!'});
 return back;
}
// Before the columns drop: take out every piece that is being sent back. The engine
// calls this for each clear, and `landMill` once the columns have settled.
export function liftMill(s,back){
 if(!back?.size)return [];
 return [...back].map(i=>{const t=s.tiles[i];s.tiles[i]=null;return {t,i}});
}
export function landMill(s,up){
 const c=s.concept,{n}=s;
 if(c.id==='sluice')return;
 for(const {t,i} of up){
  // The highest gap in the same column. A full column takes the nearest gap instead.
  let top=-1;
  for(let j=i;j>=0&&s.mask[j];j-=n)if(!s.tiles[j])top=j;
  if(top<0)top=s.tiles.findIndex((x,j)=>!x&&s.mask[j]&&!s.obstacles[j]);
  if(top>=0)s.tiles[top]=t;
 }
 supply(s,s.mask.flatMap((ok,i)=>ok&&!s.tiles[i]&&!s.obstacles[i]?[i]:[]));
}
// Work that waits for the board to settle. Returns the spaces it empties, or null
// when there is nothing left to do.
export function workMill(s){
 const c=s.concept,g=s.goals[0];
 if(!left(s))return null;
 if(c.id==='sluice'){
  const wet=wetSpaces(s);
  if(!beside(s.n,c.wheel).some(j=>wet.has(j)))return null;
  const route=[...wet];
  g.done++;note(s,[...route,c.wheel],g.done===g.total?'Every wheel turns!':'The wheel turns!');
  s.events.at(-1).water=true;
  // Show the full river first. Then the next stretch starts at this wheel, with dry
  // ground all around it.
  return {empty:[],again:false,then:left(s)?()=>{c.spots=[c.wheel];c.dug=[];c.wheel=nextWheel(s,c.spots[0],c.reach)}:null};
 }
 if(c.id==='rejects'){return topUp(s)}
 const on=lumps(s);
 for(const a of on)for(const b of beside(s.n,a))if(s.tiles[b]?.pulp&&b!==a){
  // The bigger lump stays where it is. Of two equals the lower one does.
  const [stay,go]=s.tiles[a].pulp>s.tiles[b].pulp||s.tiles[a].pulp===s.tiles[b].pulp&&a>b?[a,b]:[b,a];
  const size=s.tiles[a].pulp+s.tiles[b].pulp;
  s.tiles[go]=null;
  if(size<c.need){s.tiles[stay]={...s.tiles[stay],pulp:size};s.events.push({type:'merge',indices:[go,stay],detail:''});return {empty:[go],again:true}}
  // A finished sheet folds itself into a plane.
  s.tiles[stay]={c:Math.floor(dice(s,stay)*s.colors),p:'plane'};
  g.done++;note(s,[stay],g.done===g.total?'The last sheet is pressed!':'A fresh sheet!');
  return {empty:[go],again:true};
 }
 return topUp(s);
}

/* ---- Help ---- */
// Spaces worth hitting next. Airplanes and cranes aim here too.
export function millAims(s){
 const c=s.concept;
 if(!left(s))return [];
 if(c.id==='rejects')return redPieces(s);
 if(c.id==='pulp')return [];
 // The undug spaces on the shortest route.
 const near=digging(s),far=digging(s,c.wheel),best=toDig(s),cut=new Set(c.dug);
 const all=near.flatMap((d,i)=>!cut.has(i)&&i!==c.spots[0]&&i!==c.wheel&&d<Infinity&&d+far[i]-1===best?[i]:[]);
 return all;
}
// How close the next piece of work is, for choosing between two useful hints.
export function millProgress(s){
 const c=s.concept;
 if(!left(s))return 0;
 if(c.id==='sluice')return -toDig(s);
 if(c.id==='pulp')return lumps(s).reduce((n,i)=>n+4*(s.tiles[i].pulp-1),0)-pushes(s);
 // Keep a power handy for the next red mark, and do not bounce one without a reason.
 const red=redPieces(s).length;
 return Math.min(red,s.tiles.filter(t=>t?.p).length)/2;
}
export const millNoun=s=>({sluice:'Wheel',pulp:'Sheet',rejects:'Reject'})[s.concept.id]+(left(s)===1?'':'s');
export function millText(s){
 const c=s.concept,n=s.goals[0].total;
 return c.id==='sluice'?'Turn '+plural(n,'wheel'):c.id==='pulp'?'Press '+plural(n,'sheet')+' of paper':'Approve '+plural(n,'reject');
}
export function millStatus(s){
 const c=s.concept,{done,total}=s.goals[0],score=done+' / '+total;
 if(done===total)return {sluice:'Every wheel turns!',pulp:'Paper again!',rejects:'All approved!'}[c.id];
 if(s.status==='lost')return 'Out of moves · '+score;
 if(c.id==='sluice'){const n=toDig(s);return score+' · '+(n?'Dig '+n+' more':'Here it comes!')}
 return c.id==='pulp'?score+' · '+c.need+' lumps a sheet':score+' approved';
}
const place=(s,i)=>'row '+(row(s.n,i)+1)+', column '+(i%s.n+1);
const colors=['Flame','Water','Lightning','Earth','Spirit','Air'];
// Spoken after every move. A moving mark needs its new position.
export function millSpoken(s){
 const c=s.concept;
 if(!left(s))return '';
 if(c.id==='sluice')return ' The spring is at '+place(s,c.spots[0])+'. The wheel is at '+place(s,c.wheel)+'. '+plural(toDig(s),'space')+' still to dig.';
 if(c.id==='pulp')return ' '+lumps(s).map(i=>'Lump of '+s.tiles[i].pulp+' at '+place(s,i)+'.').join(' ');
 return ' '+redPieces(s).map(i=>'Rejected '+colors[s.tiles[i].c]+' at '+place(s,i)+'.').join(' ');
}
// Where to look instead, for a swap that lined nothing up.
export function millNudge(s){
 const c=s.concept;
 if(!left(s))return '';
 return c.id==='sluice'?'Look for three in a row beside the water.':c.id==='pulp'?'Only lumps of pulp slide without a match.':'Look for four of the red-marked color.';
}

/* ---- Marks ---- */
const svg=(body,box='0 0 24 24')=>'<svg viewBox="'+box+'" aria-hidden="true">'+body+'</svg>';
const line='stroke="#3a1b20" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"';
const spring=svg('<path d="M12 2q7 8 7 12.500a7 7 0 0 1-14 0Q5 10 12 2z" fill="#2fa8e8" '+line+'/><path d="M8.500 14q.3 3.500 3.700 4" fill="none" stroke="#d8f4ff" stroke-width="1.900" stroke-linecap="round"/>');
const wheelArt=svg('<g class="mill-turn">'+[0,45,90,135].map(a=>'<path transform="rotate('+a+' 12 12)" d="M10.9 2h2.2v20h-2.2zM8.600 .8h6.800v3.400H8.600zM8.600 19.800h6.800v3.400H8.600z" fill="#d9822f" stroke="#3a1b20" stroke-width="1"/>').join('')+'<circle cx="12" cy="12" r="6.800" fill="none" stroke="#3a1b20" stroke-width="3.600"/><circle cx="12" cy="12" r="6.800" fill="none" stroke="#ffb85c" stroke-width="1.900"/><circle cx="12" cy="12" r="2.300" fill="#3a1b20"/></g>');
// A lump of wet paper. It grows a little with every lump it takes in.
export function lumpArt(size){
 const k=[0,.88,.96,1.040][size]||1.040;
 return '<span class="mill-lump" aria-hidden="true">'+svg('<ellipse cx="12" cy="21.500" rx="'+(9*k).toFixed(1)+'" ry="2" fill="#1a0e1a66"/><g transform="translate(12 11.800) scale('+k+')" stroke-linejoin="round"><path d="M-10.500 2.500-8.500-5.500-2.500-10 5-9.500 10.500-3.500 10 4.500 4.500 9.800-4.500 9.500z" fill="#efdcb4" stroke="#3a1b20" stroke-width="1.700"/><path d="M-8.500-5.500-2.500-10 1-3.500-4 1z" fill="#fffaf0"/><path d="M-2.500-10 5-9.500 1-3.500z" fill="#f9efd6"/><path d="M5-9.500 10.500-3.500 4.500 1.500 1-3.500z" fill="#e4cc9c"/><path d="M-10.500 2.500-8.500-5.500-4 1-4.500 9.500z" fill="#f4e6c6"/><path d="M-4 1 1-3.500 4.500 1.500 4.500 9.800-4.500 9.500z" fill="#fff4dc"/><path d="M10.500-3.500 10 4.500 4.500 9.800 4.500 1.500z" fill="#cfb27e"/><path d="M-4 1 1-3.500 4.500 1.500M1-3.500-2.500-10M-4 1-8.500-5.500M-4 1-4.500 9.500M4.500 1.500 10.500-3.500M4.500 1.500 4.500 9.800" fill="none" stroke="#b99a68" stroke-width=".8"/><path d="M5.500-7.500c-2.500.5-3 2-5 1.700s-3 .8-4.500 2.300" fill="none" stroke="#3d8fd0" stroke-width="1.300" stroke-linecap="round"/><path d="M-9.500 2.800c1.500 1.800 1.200 3.800 3 4.800" fill="none" stroke="#3d8fd0" stroke-width="1.100" stroke-linecap="round"/></g>')+'</span>';
}
const pencil=svg('<path d="M5 5 19 19M19 5 5 19" stroke="#fff4d5" stroke-width="7.500" stroke-linecap="round"/><path d="M5 5 19 19M19 5 5 19" stroke="#d3222b" stroke-width="4.600" stroke-linecap="round"/>');
const mark=(cls,label,body='')=>'<span role="img" aria-label="'+label+'" class="concept-mark mill '+cls+'">'+body+'</span>';
const tab=body=>'<span class="punch-tab">'+body+'</span>';
export function millMarks(s,i){
 if(!isMill(s))return '';
 const c=s.concept,n=s.n,finished=!left(s);
 if(c.id==='sluice'){
  if(i===c.wheel)return mark(finished?'punched wheel':'wheel',finished?'Wheel, turning':'Wheel to turn',tab(wheelArt));
  const wet=wetSpaces(s);
  if(i!==c.spots[0]&&!c.dug.includes(i))return '';
  // Channels join up through the gaps between the spaces.
  const open=new Set([...c.dug,c.spots[0]]),on=wet.has(i),ends=beside(n,i).filter(j=>open.has(j)||on&&j===c.wheel);
  const arms=ends.map(j=>'<i class="'+(j===i-n?'n':j===i+n?'s':j===i-1?'w':'e')+'"></i>').join('');
  return i===c.spots[0]?mark('spring wet','Spring',arms+tab(spring)):mark('channel'+(on?' wet':''),on?'Channel, full of water':'Dry channel',arms);
 }
 const t=s.tiles[i];
 if(c.id==='pulp')return t?.pulp?'<span role="img" class="mill-size" aria-label="'+t.pulp+' of '+c.need+'">'+Array.from({length:c.need},(_,k)=>'<i'+(k<t.pulp?' class="on"':'')+'></i>').join('')+'</span>':'';
 return t?.red?mark('reject','Rejected. Match four',tab(pencil)):'';
}
// The space that stands for the rule on a goal card.
export function millIcon(s){
 const c=s.concept;
 return c.id==='sluice'?c.wheel:Math.max(0,held(s)[0]??0);
}
// Nine spaces that show the whole rule on a lesson card.
export function millWindow(s){
 const c=s.concept,n=s.n,clamp=x=>Math.max(1,Math.min(n-2,x));
 const at=c.id==='sluice'?c.spots[0]:held(s)[0]??n*n>>1,y=clamp(row(n,at)),x=clamp(at%n);
 return [-1,0,1].flatMap(r=>[-1,0,1].map(k=>(y+r)*n+x+k));
}

/* ---- Saved boards ---- */
// True only for a state this module could have produced.
export function validMill(b){
 const c=b.concept,g=b.goals[0],size=b.n*b.n;
 const keys={sluice:'id spots dug wheel reach',pulp:'id spots hold need sent',rejects:'id spots hold sent'}[c?.id];
 const int=(x,lo,hi)=>Number.isSafeInteger(x)&&x>=lo&&x<=hi;
 const cell=i=>int(i,0,size-1)&&b.mask[i]===true;
 if(!keys||Object.keys(c).sort().join(' ')!==keys.split(' ').sort().join(' ')||!int(g.total,1,40)||!Array.isArray(c.spots))return false;
 const marked=b.tiles.filter(t=>t&&('pulp' in t||'red' in t));
 if(c.id==='sluice')return !marked.length&&c.spots.length===1&&cell(c.spots[0])&&cell(c.wheel)&&c.wheel!==c.spots[0]&&int(c.reach,1,9)&&
  Array.isArray(c.dug)&&c.dug.length<=size&&c.dug.every((i,k)=>cell(i)&&i!==c.wheel&&i!==c.spots[0]&&(!k||i>c.dug[k-1]));
 if(c.spots.length||!int(c.hold,1,6)||!int(c.sent,0,100000)||marked.length>c.hold)return false;
 if(c.id==='pulp')return int(c.need,2,4)&&marked.every(t=>t.cargo===true&&t.c===-1&&int(t.pulp,1,c.need-1)&&!('red' in t));
 return marked.every(t=>t.red===true&&!t.cargo&&!t.p&&!('pulp' in t));
}
export const millBook={rules:millRules,after:5000,attach:attachMill,settle:settleMill,start(){},advance(){},hit:hitMill,lift:liftMill,land:landMill,work:workMill,
 aims:millAims,progress:millProgress,noun:millNoun,text:millText,status:millStatus,spoken:millSpoken,nudge:millNudge,
 marks:millMarks,icon:millIcon,window:millWindow,valid:validMill};
