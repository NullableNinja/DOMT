// The Mail Room, cases 2,001–3,000. Four rules for moving mail around the sheet.
// Like the paper fasteners, every mark lives in s.concept and never in the view.
// Hits come from the shared resolver, so matches, cascades, powers and tools all count.
import {fasteners} from './fasteners.mjs';
export const mailRules={
 address:{name:'Return address',text:'Return both parcels to their stamps',tip:'Clear the arrows next to a parcel. It slides over cleared spaces to its matching stamp.'},
 postage:{name:'Postage due',text:'Pay the postage on every parcel',tip:'Each red tag is a price. In one move, clear the parcel’s space and at least that many pieces.'},
 express:{name:'Express lane',text:'Load letters onto the cart',tip:'Clear the space under the cart to load a letter. The cart rolls one space after every move.'},
 letters:{name:'Dead letters',text:'Drop the lost letters into their trays',tip:'Clear the pieces below a letter to lower it. Match the letter itself and it goes back to the top.'}
};
export const conceptRules={...fasteners,...mailRules};
export const isMail=s=>!!s?.concept&&Object.hasOwn(mailRules,s.concept.id);
const names=['Red','Blue'];
const left=s=>s.goals[0].total-s.goals[0].done;
const note=(s,indices,detail)=>s.events.push({type:'mail',indices,detail});
const plural=(n,word)=>n+' '+word+(n===1?'':'s');

/* ---- Setting the marks ---- */
const at=(r,c)=>r*9+c;
// Each parcel stays inside the box between its corner and its stamp. Boxes
// never overlap, so a parcel cannot cover the other parcel's stamp.
const routes=[
 [[3,3,5,3],[5,5,3,5]],[[3,3,3,5],[5,5,5,3]],
 [[3,3,5,4],[5,5,3,5]],[[3,3,4,5],[5,5,5,3]],
 [[3,2,5,3],[5,6,3,5]],[[2,3,3,5],[6,5,5,3]],
 [[2,3,5,3],[6,5,3,5]],[[3,2,3,5],[5,6,5,3]],
 [[2,2,5,3],[6,6,3,5]],[[2,2,3,5],[6,6,5,3]],
 [[2,3,6,3],[6,5,2,5]],[[3,2,3,6],[5,6,5,2]],
 [[2,2,3,6],[6,6,5,2]],[[2,2,6,3],[6,6,2,5]],
 [[1,3,7,3],[7,5,1,5]],[[3,1,3,7],[5,7,5,1]],
 [[1,2,6,3],[7,6,2,5]],[[2,1,3,6],[6,7,5,2]]
];
const tracks=[
 [[4,3],[4,4],[4,5]],[[3,4],[4,4],[5,4]],
 [[4,2],[4,3],[4,4],[4,5],[4,6]],[[2,4],[3,4],[4,4],[5,4],[6,4]],
 [[3,3],[3,4],[3,5],[4,5],[5,5],[5,4],[5,3],[4,3]],
 [[3,2],[3,3],[4,3],[4,4],[4,5],[5,5],[5,6]],[[5,2],[5,3],[4,3],[4,4],[4,5],[3,5],[3,6]]
];
const parcels=[[30,50],[32,48],[30,40,50],[32,40,48],[31,39,41],[39,41,49],[31,40,49],[39,40,41]];
const choose=(list,tier,salt,fits)=>{
 // Start near the requested difficulty and step down to a layout that fits.
 const ok=list.map((x,i)=>i).filter(i=>fits(list[i])),near=ok.filter(i=>i<=tier[1]);
 const band=near.filter(i=>i>=tier[0]),pool=band.length?band:near.slice(-2);
 return list[pool[salt%pool.length]];
};
const laneTop=(s,i)=>{while(i>=s.n&&s.mask[i-s.n])i-=s.n;return i};
const laneEnd=(s,i)=>{while(s.mask[i+s.n])i+=s.n;return i};
// The tray is two spaces deep, so the last drop never hangs on a single square.
const trayTop=(s,i)=>Math.max(laneTop(s,i),laneEnd(s,i)-s.n);
const above=(s,i)=>Math.max(0,(trayTop(s,i)-i)/s.n);
// `tier` runs from 0 on the teaching board to 4 late in the volume. When `size`
// asks for more mail than fits, the rest arrives as the first pieces are filed.
export function attachMail(s,id,tier=0,size=0){
 const salt=Math.floor(s.level/10)+s.level,c={id,spots:[]};
 let total=2;
 if(id==='address'){
  const clear=([r,a,q,b])=>{
   for(let y=Math.min(r,q);y<=Math.max(r,q);y++)for(let x=Math.min(a,b);x<=Math.max(a,b);x++)if(!s.mask[at(y,x)])return false;
   return true;
  };
  const pair=choose(routes,[[0,0],[2,5],[4,9],[8,13],[10,17]][tier],salt,p=>p.every(clear));
  c.spots=pair.map(p=>at(p[0],p[1]));c.ends=pair.map(p=>at(p[2],p[3]));
 }else if(id==='postage'){
  c.spots=[...choose(parcels,[[0,0],[0,3],[2,7],[2,7],[2,7]][tier],salt,()=>true)];
  const base=[4,6,7,8,9][tier];
  c.fees=c.spots.map((_,k)=>base+k%2+(tier>2&&k===1?1:0));
  c.paid=c.spots.map(()=>false);c.count=0;c.hit=[];total=c.spots.length;
 }else if(id==='express'){
  const track=choose(tracks,[[2,2],[0,3],[2,4],[2,6],[4,6]][tier],salt,t=>t.every(([r,x])=>s.mask[at(r,x)]));
  c.spots=track.map(([r,x])=>at(r,x));
  c.ring=track.length===8;c.at=tier&&!c.ring?0:Math.floor(track.length/2);c.step=1;c.hit=false;
  total=[3,3,4,4,5][tier];
 }else{
  // Each tray sits at the bottom of the letter's own column.
  const drop=[2,3,4,5,5][tier],count=[2,2,2,2,3][tier];
  const lanes=[3,5,4,2,6].filter(x=>s.mask[at(4,x)]).map(x=>trayTop(s,at(4,x))).filter(i=>(i-laneTop(s,i))/s.n>=2);
  c.spots=lanes.slice(0,count).map((i,k)=>Math.max(laneTop(s,i),i-s.n*(drop-(tier>1&&k===1?1:0))));
  c.home=c.spots.map(()=>false);total=c.spots.length;
 }
 if(id!=='express'){
  c.more=Math.max(0,size-total);
  if(id!=='postage')c.from=[...c.spots];
 }
 s.concept=c;s.goals=[{kind:'concept',total:Math.max(total,size),done:0}];
}

/* ---- Playing a move ---- */
// Spaces next to a parcel that bring it closer to its stamp.
function steps(n,from,to){
 const dr=Math.sign(Math.floor(to/n)-Math.floor(from/n)),dc=Math.sign(to%n-from%n);
 return [...(dr?[from+dr*n]:[]),...(dc?[from+dc]:[])];
}
const gap=(n,a,b)=>Math.abs(a%n-b%n)+Math.abs(Math.floor(a/n)-Math.floor(b/n));
function slide(n,from,to,set){
 return steps(n,from,to).filter(i=>set.has(i)).map(i=>slide(n,i,to,set)).sort((a,b)=>gap(n,a,to)-gap(n,b,to))[0]??from;
}
export function startMail(s){
 const c=s.concept;
 if(c.id==='postage'){c.count=0;c.hit=[]}
 if(c.id==='express')c.hit=false;
}
// A letter rides its piece through a swap.
export function swapMail(s,a,b){
 const c=s.concept;
 if(c.id==='letters')c.spots=c.spots.map((i,k)=>c.home[k]?i:i===a?b:i===b?a:i);
}
// Returns spaces that keep their piece. Only letters use it, against powers.
export function hitMail(s,set,direct,chain){
 const c=s.concept,g=s.goals[0],safe=new Set();
 if(g.done===g.total)return safe;
 if(c.id==='address')c.spots.forEach((from,k)=>{
  const to=slide(s.n,from,c.ends[k],set);
  if(to===from)return;
  c.spots[k]=to;
  if(to===c.ends[k]){g.done++;note(s,[to],names[k]+' parcel returned!')}
  else s.events.push({type:'slide',indices:[from,to],detail:''});
 });
 else if(c.id==='postage'){
  c.count+=[...set].filter(i=>s.tiles[i]&&!s.tiles[i].cargo).length;
  c.spots.forEach((i,k)=>{if(!c.paid[k]&&set.has(i)&&!c.hit.includes(k))c.hit.push(k)});
  const settled=c.hit.filter(k=>!c.paid[k]&&c.fees[k]<=c.count);
  for(const k of settled){c.paid[k]=true;g.done++}
  if(settled.length)note(s,settled.map(k=>c.spots[k]),settled.length>1?plural(settled.length,'parcel')+' paid!':'Postage paid!');
 }else if(c.id==='express'){
  const i=c.spots[c.at];
  if(!c.hit&&set.has(i)){c.hit=true;g.done++;note(s,[i],g.done===g.total?'Express mail loaded!':'Letter loaded!')}
 }else c.spots.forEach((i,k)=>{
  if(c.home[k]||!set.has(i))return;
  // Only the player's own match sends it back. A cascade just slips out from under it.
  if(!direct.includes(i))safe.add(i);
  else if(chain===1)(c.up??=[]).push(k);
 });
 return safe;
}
// Two letters never share a space, except in the tray, where both are filed. This one goes to the nearest free space above, or below if the lane is full.
function makeRoom(s,k){
 const c=s.concept,taken=i=>c.spots.some((j,o)=>o!==k&&!c.home[o]&&i===j);
 if(c.home[k]||!taken(c.spots[k])||!above(s,c.spots[k]))return;
 const top=laneTop(s,c.spots[k]);let i=c.spots[k];
 while(i>=top&&taken(i))i-=s.n;
 if(i<top)for(i=top;taken(i);)i+=s.n;
 if(s.mask[i]&&above(s,i))c.spots[k]=i;
}
// Until version 2.9.3 a cascade could leave two letters on one space, and no copy of such a save could be made or
// read. Takes them apart. The board may come from a file nobody has checked yet.
export function mendMail(s){
 const c=s.concept;
 if(c?.id!=='letters'||!Number.isSafeInteger(s.n)||s.n<4||!Array.isArray(c.spots)||c.spots.length>3||!Array.isArray(c.home)||!Array.isArray(s.mask)||
  !c.spots.every(i=>Number.isSafeInteger(i)&&i>=0&&s.mask[i]===true))return;
 c.spots.forEach((_,k)=>makeRoom(s,k));
}
// Remember which piece each letter is riding before gravity moves it.
export const riders=s=>s.concept?.id==='letters'?s.concept.spots.map(i=>s.tiles[i]):null;
export function landMail(s,ride){
 const c=s.concept,g=s.goals[0],up=c.up||[];
 delete c.up;
 c.spots.forEach((i,k)=>{
  const j=c.home[k]||up.includes(k)||!ride[k]?-1:s.tiles.indexOf(ride[k]);
  if(j>=0)c.spots[k]=j;
 });
 for(const k of up){
  let i=laneTop(s,c.spots[k]);
  while(c.spots.some((j,o)=>o!==k&&!c.home[o]&&i===j)&&s.mask[i+s.n])i+=s.n;
  c.spots[k]=i;note(s,[i],'Matched! Back to the top.');
 }
 // A cascade may take the very piece under a letter. The letter waits where it is, unless another one just landed there.
 const waits=k=>!ride[k]||!s.tiles.includes(ride[k]);
 c.spots.map((_,k)=>k).sort((a,b)=>waits(b)-waits(a)).forEach(k=>makeRoom(s,k));
 const filed=c.spots.map((i,k)=>k).filter(k=>!c.home[k]&&!above(s,c.spots[k])&&!up.includes(k));
 for(const k of filed){c.home[k]=true;g.done++}
 if(filed.length)note(s,filed.map(k=>c.spots[k]),filed.length>1?plural(filed.length,'letter')+' filed!':'Letter filed!');
}
function nextStop(c){
 if(c.ring)return [(c.at+1)%c.spots.length,1];
 const step=c.spots[c.at+c.step]===undefined?-c.step:c.step;
 return [c.at+step,step];
}
const isHome=(c,k)=>c.id==='address'?c.spots[k]===c.ends[k]:c.id==='postage'?c.paid[k]:c.home[k];
const field=[30,50,32,48,40,31,49,39,41];
// The next parcel or letter takes the place of one that is done.
function restock(s){
 const c=s.concept,fresh=[];
 c.spots.forEach((_,k)=>{
  if(!c.more||!isHome(c,k))return;
  if(c.id==='address')c.spots[k]=c.from[k];
  else if(c.id==='postage'){
   const free=field.filter(i=>!c.spots.includes(i));
   c.spots[k]=free[(s.goals[0].done+k)%free.length];c.paid[k]=false;
   c.hit=c.hit.filter(j=>j!==k);
  }else{
   const taken=c.spots.filter((_,o)=>o!==k&&!c.home[o]);
   let i=c.from[k];
   if(taken.includes(i))for(i=laneTop(s,i);taken.includes(i);)i+=s.n;
   c.spots[k]=i;c.home[k]=false;
  }
  c.more--;fresh.push(c.spots[k]);
 });
 if(fresh.length)note(s,fresh,c.id==='letters'?'Another lost letter!':'Another parcel!');
}
export function advanceMail(s){
 const c=s.concept;
 if(!left(s))return;
 if(c.id!=='express')return restock(s);
 const from=c.spots[c.at];
 [c.at,c.step]=nextStop(c);
 s.events.push({type:'cart',indices:[from,c.spots[c.at]],detail:''});
}

/* ---- Help ---- */
// Spaces worth hitting next. Airplanes and cranes aim here too.
export function mailAims(s){
 if(!isMail(s)||!left(s))return [];
 const c=s.concept;
 if(c.id==='address')return c.spots.flatMap((i,k)=>steps(s.n,i,c.ends[k]));
 if(c.id==='postage')return c.spots.filter((_,k)=>!c.paid[k]);
 if(c.id==='express')return [c.spots[c.at]];
 return c.spots.filter((i,k)=>!c.home[k]&&s.mask[i+s.n]).map(i=>i+s.n);
}
// How far along the mail is, for choosing between two useful hints.
export function mailProgress(s){
 if(!isMail(s))return 0;
 const c=s.concept;
 if(c.id==='address')return -c.spots.reduce((n,i,k)=>n+gap(s.n,i,c.ends[k]),0);
 if(c.id==='letters')return -c.spots.reduce((n,i,k)=>n+(c.home[k]?0:above(s,i)),0);
 return 0;
}
// What is left to send, for goal cards.
export const mailNoun=s=>(['address','postage'].includes(s.concept.id)?'Parcel':'Letter')+(left(s)===1?'':'s');
export function mailText(s){
 const c=s.concept,n=s.goals[0].total;
 return c.id==='postage'?'Pay the postage on '+plural(n,'parcel'):c.id==='express'?'Load '+plural(n,'letter')+' onto the cart':
  c.id==='letters'?'Drop '+plural(n,'lost letter')+' into the tray':'Return '+plural(n,'parcel')+' to '+(n===1?'its stamp':'their stamps');
}
export function mailStatus(s){
 const c=s.concept,{done,total}=s.goals[0];
 if(done===total)return {address:'Parcels returned!',postage:'Postage paid!',express:'Cart loaded!',letters:'Letters filed!'}[c.id];
 const fee=c.id==='postage'&&c.count&&c.hit.filter(k=>!c.paid[k]).map(k=>c.fees[k]).sort((a,b)=>a-b)[0];
 const text=fee?'Cleared '+c.count+' · Needs '+fee:
  {address:done+' / '+total+' parcels returned',postage:done+' / '+total+' parcels paid',express:done+' / '+total+' letters loaded',letters:done+' / '+total+' letters filed'}[c.id];
 return s.status==='lost'?'Out of moves · '+text:text;
}
const place=(s,i)=>'row '+(Math.floor(i/s.n)+1)+', column '+(i%s.n+1);
// Spoken after every move. A moving mark needs its new position.
export function mailSpoken(s){
 const c=s.concept;
 if(!left(s))return '';
 if(c.id==='express')return ' The cart is at '+place(s,c.spots[c.at])+', rolling to '+place(s,c.spots[nextStop(c)[0]])+'.';
 return c.spots.map((i,k)=>c.id==='address'?i===c.ends[k]?'':' '+names[k]+' parcel at '+place(s,i)+', '+plural(gap(s.n,i,c.ends[k]),'space')+' from its stamp.':
  c.id==='letters'?c.home[k]?'':' Letter at '+place(s,i)+', '+plural(above(s,i),'space')+' above its tray.':
  c.paid[k]?'':' Parcel at '+place(s,i)+' needs '+c.fees[k]+'.').join('');
}

/* ---- Marks ---- */
const svg=(body,cls='')=>'<svg viewBox="0 0 24 24" aria-hidden="true"'+(cls?' class="'+cls+'"':'')+'>'+body+'</svg>';
const box=svg('<path d="M3 7l9-4 9 4v11l-9 4-9-4z" fill="#d59a57" stroke="#4b2a1c" stroke-width="1.6" stroke-linejoin="round"/><path d="M3 7l9 4 9-4M12 11v11" fill="none" stroke="#4b2a1c" stroke-width="1.4"/><path d="M7.5 5l9 4v4" fill="none" stroke="#fff4d5" stroke-width="2"/>');
// Two stamps differ by shape as well as color.
const seals=['<path d="M12 7.2l1.6 3.2 3.5.5-2.5 2.5.6 3.5-3.2-1.7-3.2 1.7.6-3.5-2.5-2.5 3.5-.5z" fill="#fff"/>','<path d="M12 7l5 5-5 5-5-5z" fill="#fff"/>'];
const stamp=k=>svg('<path d="M3 3h3l1.5 1.5L9 3h6l1.5 1.5L18 3h3v3l-1.5 1.5L21 9v6l-1.5 1.5L21 18v3h-3l-1.5-1.5L15 21H9l-1.5-1.5L6 21H3v-3l1.5-1.5L3 15V9l1.5-1.5L3 6z" fill="'+['#d8382c','#1f6fc4'][k]+'" stroke="#fff4d5" stroke-width="1.2"/>'+seals[k]);
const cart=svg('<path d="M2 4h3l2 11h12l2-8H6" fill="#f4c24d" stroke="#4b2a1c" stroke-width="1.7" stroke-linejoin="round"/><path d="M8 7l5 4 5-4" fill="none" stroke="#4b2a1c" stroke-width="1.3"/><circle cx="9" cy="19" r="2.3" fill="#4b2a1c"/><circle cx="17" cy="19" r="2.3" fill="#4b2a1c"/>');
const letter=svg('<path d="M2 5h20v14H2z" fill="#fffaf0" stroke="#4b2a1c" stroke-width="1.6" stroke-linejoin="round"/><path d="M2 5l10 8L22 5" fill="none" stroke="#4b2a1c" stroke-width="1.6"/><path d="M4 20L20 4" stroke="#d8382c" stroke-width="2"/>');
const tray=svg('<path d="M2 9l3 10h14l3-10h-6l-1.5 3h-5L8 9z" fill="#f4c24d" stroke="#4b2a1c" stroke-width="1.7" stroke-linejoin="round"/><path d="M12 2v6m-3-3l3 3 3-3" fill="none" stroke="#4b2a1c" stroke-width="2"/>');
const arrows=(n,d)=>d===1?'→':d===-1?'←':d===n?'↓':'↑';
const mark=(cls,label,body)=>'<span role="img" aria-label="'+label+'" class="concept-mark mail '+cls+'">'+body+'</span>';
const tab=(body,cls='')=>'<span class="punch-tab '+cls+'">'+body+'</span>';
export function mailMarks(s,i){
 if(!isMail(s))return '';
 const c=s.concept,n=s.n,finished=!left(s);
 if(c.id==='address'){
  const k=c.spots.indexOf(i),e=c.ends.indexOf(i);
  if(k>=0){
   const home=c.ends[k]===i;
   return mark((home?'punched':'parcel')+' route-'+k,names[k]+' parcel'+(home?', returned':''),tab(home?'✓':box)+(home?'':'<span class="mail-chip">'+stamp(k)+'</span>'));
  }
  if(e>=0)return mark('stamp active route-'+e+(steps(n,c.spots[e],i).includes(i)?' next':''),names[e]+' stamp',tab(stamp(e)));
  const o=c.spots.findIndex((p,j)=>steps(n,p,c.ends[j]).includes(i));
  return o<0?'':mark('arrow active route-'+o,'Slide the '+names[o].toLowerCase()+' parcel here',tab(arrows(n,i-c.spots[o])));
 }
 if(c.id==='postage'){
  const k=c.spots.indexOf(i);
  return k<0?'':c.paid[k]?mark('punched','Parcel, postage paid',tab('✓')):
   mark('parcel active','Parcel, clear '+c.fees[k]+' pieces in one move',tab(box)+'<span class="mail-fee'+(c.fees[k]>9?' wide':'')+'">'+c.fees[k]+'</span>');
 }
 if(c.id==='express'){
  const k=c.spots.indexOf(i);
  if(k<0)return '';
  if(k===c.at)return mark(finished?'punched':'cart active','Mail cart'+(finished?', loaded':', load a letter here'),tab(finished?'✓':cart)+(finished?'':'<span class="mail-chip">'+arrows(n,c.spots[nextStop(c)[0]]-i)+'</span>'));
  // Rails run behind the pieces toward the stops on either side.
  const ends=[c.spots[k-1]??(c.ring?c.spots.at(-1):undefined),c.spots[k+1]??(c.ring?c.spots[0]:undefined)].filter(j=>j!==undefined);
  return finished?'':mark('track','Cart track',ends.map(j=>'<i class="rail-'+({[-1]:'l',1:'r',[-n]:'u',[n]:'d'})[j-i]+'"></i>').join(''));
 }
 const k=c.spots.findIndex((p,j)=>p===i&&!c.home[j]);
 if(k>=0)return mark('letter','Lost letter, do not match',tab(letter));
 const below=c.spots.filter((p,j)=>!c.home[j]&&p%n===i%n&&p<i&&i<=laneEnd(s,p))[0];
 if(below!==undefined){
  const t=trayTop(s,below);
  return i===t?mark('tray active','Letter tray',tab(tray)):i>t?mark('tray base','Letter tray',''):mark('arrow active','Clear this to lower the letter',tab('↓'));
 }
 return c.spots.some((p,j)=>c.home[j]&&p===i)?mark('punched','Letter filed',tab('✓')):'';
}
// The space that stands for the rule on a goal card.
export const mailIcon=s=>s.concept.spots[s.concept.at??0];
// Nine spaces that show the whole rule on a lesson card.
export function mailWindow(s){
 const c=s.concept;
 const top=c.id==='letters'?Math.min(s.n-3,Math.floor(Math.min(...c.spots)/s.n)):3;
 return [0,1,2].flatMap(r=>[3,4,5].map(x=>(top+r)*s.n+x));
}

/* ---- Saved boards ---- */
// True only for a state this module could have produced.
export function validMail(b){
 const c=b.concept,g=b.goals[0],size=b.n*b.n;
 const keys={address:'id spots ends from more',postage:'id spots fees paid count hit more',express:'id spots ring at step hit',letters:'id spots home from more'}[c?.id];
 const int=(x,lo,hi)=>Number.isSafeInteger(x)&&x>=lo&&x<=hi;
 const list=(x,lo,hi,ok)=>Array.isArray(x)&&x.length>=lo&&x.length<=hi&&x.every(ok);
 const cell=i=>int(i,0,size-1)&&b.mask[i]===true,bool=v=>typeof v==='boolean';
 const unique=x=>new Set(x).size===x.length;
 if(!keys||Object.keys(c).sort().join(' ')!==keys.split(' ').sort().join(' ')||!list(c.spots,2,8,cell))return false;
 const size1=c.spots.length;
 const waiting=c.spots.filter((_,k)=>c.id!=='express'&&!isHome(c,k)).length;
 if(c.id!=='express'&&(!int(c.more,0,20)||g.done+c.more+waiting!==g.total))return false;
 if(c.id==='address')return size1===2&&list(c.from,2,2,cell)&&unique(c.spots)&&list(c.ends,2,2,cell)&&unique(c.ends)&&
  c.spots[0]!==c.ends[1]&&c.spots[1]!==c.ends[0]&&
  [...c.spots,...c.from].every((from,j)=>{
   const k=j%2;
   const to=c.ends[k],seen=[from];
   for(const i of seen)for(const j of steps(b.n,i,to))if(!b.mask[j])return false;else if(!seen.includes(j))seen.push(j);
   return true;
  });
 if(c.id==='postage')return size1<=3&&unique(c.spots)&&list(c.fees,size1,size1,n=>int(n,3,20))&&
  list(c.paid,size1,size1,bool)&&int(c.count,0,10000)&&
  list(c.hit,0,size1,k=>int(k,0,size1-1))&&unique(c.hit);
 if(c.id==='express')return size1>=3&&unique(c.spots)&&int(g.total,2,24)&&bool(c.ring)&&bool(c.hit)&&int(c.at,0,size1-1)&&(c.step===1||c.step===-1)&&
  c.spots.every((i,k)=>k===0&&!c.ring||gap(b.n,i,c.spots.at(k-1))===1);
 return size1<=3&&list(c.home,size1,size1,bool)&&list(c.from,size1,size1,cell)&&
  unique(c.spots.filter((_,k)=>!c.home[k]));
}
