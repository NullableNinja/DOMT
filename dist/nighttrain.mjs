// The Night Train, cases 4,001–5,000. Four rules about running one.
// They use the same hooks as the Mail Room and the Print Shop. Every mark lives in
// s.concept, and hits come from the shared resolver, so matches, cascades, powers and
// tools all count.
export const trainRules={
 quiet:{name:'Quiet cars',text:'Tuck everybody in',tip:'Clear a passenger’s space to tuck them in. The car you match in then goes quiet for one move, and nobody can be tucked in there.'},
 points:{name:'Points',text:'Stop at every station',tip:'The train rolls one space after each move. Match sideways and it stays on its track. Match up and down and it changes tracks.'},
 timetable:{name:'Timetable',text:'Load the luggage',tip:'The train stops on every third move. Only then do pieces you clear on the platform go aboard.'},
 tunnel:{name:'Tunnel',text:'Find what was lost in the dark',tip:'Clear a dark space to look there. The number says how many steps away the lost thing is, and the light shows where it can’t be.'}
};
export const isTrain=s=>!!s?.concept&&Object.hasOwn(trainRules,s.concept.id);
const left=s=>s.goals[0].total-s.goals[0].done;
const note=(s,indices,detail)=>s.events.push({type:'mail',indices,detail});
const plural=(n,word)=>n+' '+word+(n===1?'':'s');
const row=(n,i)=>Math.floor(i/n);
const loaded=t=>t&&!t.cargo;
const mix=(...list)=>{let x=2166136261;for(const k of list)x=Math.imul(x^k,16777619)>>>0;x=Math.imul(x^(x>>>15),0x45d9f3b)>>>0;return (x^(x>>>13))>>>0};
// Spaces that can be part of a match somewhere on this sheet.
const reachable=(n,mask)=>mask.map((ok,i)=>{
 if(!ok)return false;
 const x=i%n,y=row(n,i),on=(a,b)=>a>=0&&b>=0&&a<n&&b<n&&mask[b*n+a];
 return [[1,0],[0,1]].some(([h,v])=>[-2,-1,0].some(k=>[0,1,2].every(j=>on(x+h*(k+j),y+v*(k+j)))));
});

/* ---- Quiet cars ---- */
// Three cars, side by side.
export const carOf=(n,i)=>Math.floor((i%n)*3/n);
const berths=(s,car)=>{
 const ok=reachable(s.n,s.mask),edge=s.n>6?1:0;
 return ok.flatMap((fine,i)=>fine&&carOf(s.n,i)===car&&row(s.n,i)>=edge&&row(s.n,i)<s.n-edge?[i]:[]);
};
// The next passenger in this car has a berth away from the last one.
function nextBerth(s,car,from,turn){
 const all=berths(s,car),n=s.n,far=all.filter(i=>from<0||Math.abs(row(n,i)-row(n,from))>1),pool=far.length?far:all;
 return pool[mix(s.level,car,turn)%pool.length];
}

/* ---- Points ---- */
// Two tracks, one above the other, with points all the way along.
function layRails(s){
 const {n,mask}=s,mid=n>>1;let best=null;
 for(const r of [mid,mid-1]){
  let a=mid,b=mid;
  const on=x=>x>=0&&x<n&&mask[r*n+x]&&mask[(r+1)*n+x];
  while(on(a-1))a--;while(on(b+1))b++;
  if(!best||b-a>best[2]-best[1])best=[r,a,b];
 }
 const [r,a,b]=best;
 return [0,1].flatMap(k=>Array.from({length:b-a+1},(_,x)=>(r+k)*n+a+x));
}
const span=c=>c.spots.length/2;
// The train’s place `ahead` moves from now, as columns along the track. It turns round at the end.
const along=(c,ahead)=>{let {at,way}=c;const last=span(c)-1;for(let k=0;k<ahead;k++){if(at+way<0||at+way>last)way=-way;at+=way}return [at,way]};
const stopAt=(c,at,rail)=>rail*span(c)+at;
// How many moves until the train passes this station.
export const ticks=(c,k)=>{for(let j=1;j<=span(c)*2;j++)if(along(c,j)[0]===k%span(c))return j;return Infinity};
function nextStop(s){
 const c=s.concept,L=span(c),free=[];
 // Two to four moves ahead, so there is time to choose the track.
 for(let j=2;j<=4;j++){
  const at=along(c,j)[0];
  if(c.stops.some(k=>k%L===at)||at===c.at)continue;
  free.push(stopAt(c,at,0),stopAt(c,at,1));
 }
 const pool=free.length?free:c.spots.map((_,k)=>k).filter(k=>k%L!==c.at&&!c.stops.some(x=>x%L===k%L));
 return pool[mix(s.level,c.more,c.at,c.rail)%pool.length];
}

/* ---- Timetable ---- */
function layPlatform(s,tier){
 const {n,mask}=s,mid=n>>1,[w,rows]=globalThis.PLAT||[5,[mid,mid+1]],half=w>>1;
 return rows.flatMap(r=>Array.from({length:half*2+1},(_,k)=>r*n+mid-half+k)).filter(i=>mask[i]);
}

/* ---- Tunnel ---- */
const steps=(n,a,b)=>Math.abs(a%n-b%n)+Math.abs(row(n,a)-row(n,b));
function layTunnel(s,tier){
 const {n,mask}=s,mid=n>>1,[w,h]=globalThis.TUN||[[2,2],[2,2],[3,2],[3,2],[3,3]][tier],ok=reachable(n,mask);
 return mask.flatMap((_,i)=>ok[i]&&Math.abs(i%n-mid)<=w&&Math.abs(row(n,i)-mid)<=h?[i]:[]);
}
// Where it could still be, going only by the numbers on show.
export const suspects=s=>{
 const {spots,clue}=s.concept,known=spots.flatMap((i,k)=>clue[k]?[[i,clue[k]]]:[]);
 return spots.filter((i,k)=>!clue[k]&&known.every(([j,d])=>steps(s.n,i,j)===d));
};
const guess=s=>{const all=suspects(s),mid=(s.n>>1)*(s.n+1);return all.toSorted((a,b)=>steps(s.n,a,mid)-steps(s.n,b,mid)||a-b)[all.length>>2]};
function hideAt(s,from,turn){
 const {spots}=s.concept,far=spots.filter(i=>from<0?i!==(s.n>>1)*(s.n+1):steps(s.n,i,from)>=3),pool=far.length?far:spots;
 return pool[mix(s.level,turn,77)%pool.length];
}
// Hints and airplanes go by the numbers too. They never peek at the hiding place.
export const blindfold=s=>s?.concept?.id==='tunnel'&&left(s)>0?{...s,concept:{...s.concept,hide:guess(s)}}:s;

/* ---- Setting the marks ---- */
// `tier` runs from 0 on the teaching board to 4 late in the volume. `size` counts
// passengers, stations, pieces of luggage or lost things.
export function attachTrain(s,id,tier=0,size=0){
 const c={id,spots:[]};
 let total=Math.max(size,2);
 s.concept=c;
 if(id==='quiet'){
  total=Math.max(3,total);
  c.spots=[0,1,2].map(k=>nextBerth(s,k,-1,0));c.quiet=[false,false,false];c.loud=[];c.more=total-3;
 }else if(id==='points'){
  c.spots=layRails(s);c.at=0;c.way=1;c.rail=mix(s.level)%2;c.stops=[];c.last=-1;
  const shown=Math.min(total,tier?2:1);c.more=total;
  while(c.stops.length<shown){c.stops.push(nextStop(s));c.more--}
 }else if(id==='timetable'){
  c.spots=layPlatform(s,tier);c.wait=2;c.load=0;
 }else{
  c.spots=layTunnel(s,tier);c.clue=c.spots.map(()=>0);c.hide=hideAt(s,-1,0);
 }
 s.goals=[{kind:'concept',total,done:0}];
}

/* ---- Playing a move ---- */
// `at` is the space a power is fired from. A tool is not a move, so the train waits for it.
export function startTrain(s,a,b,tool){
 const c=s.concept;
 if(c.id==='quiet')c.loud=tool?[]:[carOf(s.n,b)];
 if(c.id==='points')c.last=0;
 if(c.id==='timetable')c.load=0;
}
// Three of a kind in one column, among the spaces the player matched.
const upright=(s,direct)=>{const on=new Set(direct),{n,tiles:t}=s;return direct.some(i=>on.has(i+n)&&on.has(i+2*n)&&t[i]?.c===t[i+n]?.c&&t[i]?.c===t[i+2*n]?.c)};
export function hitTrain(s,set,direct,chain){
 const c=s.concept,g=s.goals[0];
 if(g.done===g.total)return;
 if(c.id==='quiet'){
  if(chain===1&&direct.length)c.loud=[...new Set(direct.map(i=>carOf(s.n,i)))].sort();
  const met=c.spots.flatMap((i,k)=>i>=0&&set.has(i)&&!c.quiet[k]?[k]:[]);
  if(!met.length)return;
  const at=met.map(k=>c.spots[k]);
  for(const k of met){g.done++;const from=c.spots[k];c.spots[k]=-1;if(c.more>0){c.more--;c.spots[k]=nextBerth(s,k,from,g.done)}}
  note(s,at,g.done===g.total?'Good night, everybody!':met.length>1?plural(met.length,'passenger')+' tucked in!':'Tucked in!');
 }else if(c.id==='points'){
  if(chain===1&&upright(s,direct))c.last=1;
 }else if(c.id==='timetable'){
  if(c.wait)return;
  const aboard=c.spots.filter(i=>set.has(i)&&loaded(s.tiles[i])).slice(0,left(s));
  if(!aboard.length)return;
  g.done+=aboard.length;c.load+=aboard.length;note(s,aboard,g.done===g.total?'All aboard!':aboard.length+' aboard!');
 }else{
  const at=c.hide;
  if(set.has(at)){
   g.done++;note(s,[at],g.done===g.total?'Everything found!':'Found it!');
   c.clue=c.spots.map(()=>0);
   if(left(s))c.hide=hideAt(s,at,g.done);
   return;
  }
  c.spots.forEach((i,k)=>{if(set.has(i))c.clue[k]=steps(s.n,i,at)});
 }
}
export function advanceTrain(s){
 const c=s.concept,g=s.goals[0];
 if(!left(s))return;
 if(c.id==='quiet')c.quiet=[0,1,2].map(k=>c.loud.includes(k));
 if(c.id==='timetable')c.wait=(c.wait+2)%3;
 if(c.id!=='points')return;
 const from=c.spots[stopAt(c,c.at,c.rail)];
 [c.at,c.way]=along(c,1);if(c.last)c.rail^=1;
 const here=stopAt(c,c.at,c.rail),to=c.spots[here],k=c.stops.indexOf(here);
 s.events.push({type:'cart',indices:[from,to],detail:''});
 if(k<0)return;
 g.done++;c.stops.splice(k,1);note(s,[to],g.done===g.total?'Every station called at!':'Station stop!');
 if(c.more){c.stops.push(nextStop(s));c.more--}
}

/* ---- Help ---- */
export function trainAims(s){
 const c=s.concept;
 if(!left(s))return [];
 return c.id==='quiet'?c.spots.filter((i,k)=>i>=0&&!c.quiet[k]):c.id==='timetable'&&!c.wait?c.spots.filter(i=>loaded(s.tiles[i])):c.id==='tunnel'?[guess(s)]:[];
}
// Crossings the train still needs for the next station, 0 or 1.
export const nextStation=c=>c.stops.toSorted((a,b)=>ticks(c,a)-ticks(c,b))[0];
export function trainProgress(s){
 const c=s.concept;
 if(!left(s))return 0;
 if(c.id==='points'){const k=nextStation(c);return Math.floor(k/span(c))===c.rail?1:0}
 // Keep the best move for the train.
 if(c.id==='timetable')return s.tiles.filter(t=>t?.p).length/4+c.spots.filter(i=>s.tiles[i]?.p).length/4;
 if(c.id==='tunnel')return -suspects(s).length/40;
 return 0;
}
export const trainNoun=s=>({quiet:'Passenger',points:'Station',timetable:'Bag',tunnel:'Lost thing'})[s.concept.id]+(left(s)===1?'':'s');
export function trainText(s){
 const c=s.concept,n=s.goals[0].total;
 return c.id==='quiet'?'Tuck in '+plural(n,'passenger'):c.id==='points'?'Stop at '+plural(n,'station'):
  c.id==='timetable'?'Load '+plural(n,'bag')+' while the train is in':'Find '+plural(n,'lost thing')+' in the tunnel';
}
const cars=['Left','Middle','Right'];
export function trainStatus(s){
 const c=s.concept,{done,total}=s.goals[0],of=done+' / '+total;
 if(done===total)return {quiet:'Good night, everybody!',points:'Every station called at!',timetable:'All aboard!',tunnel:'Everything found!'}[c.id];
 if(s.status==='lost')return 'Out of moves · '+of;
 // One short line. A second one would push the board down in the middle of a game.
 if(c.id==='quiet'){const shh=c.quiet.flatMap((q,k)=>q?[k]:[]);return of+(shh.length>1?' · '+shh.length+' cars quiet':shh.length?' · '+cars[shh[0]]+' car quiet':' tucked in')}
 if(c.id==='points'){const k=ticks(c,nextStation(c));return of+' · Station '+(k===1?'next':'in '+k)}
 if(c.id==='timetable')return of+(c.wait?' · Train in '+c.wait:' · Train is in!');
 return of+' found'+(c.clue.some(Boolean)?' · '+plural(suspects(s).length,'dark space'):'');
}
const place=(s,i)=>'row '+(row(s.n,i)+1)+', column '+(i%s.n+1);
// Spoken after every move. A moving mark needs its new position.
export function trainSpoken(s){
 const c=s.concept;
 if(!left(s))return '';
 if(c.id==='quiet')return c.spots.map((i,k)=>i<0?'':' '+cars[k]+' car'+(c.quiet[k]?', quiet':'')+': passenger at '+place(s,i)+'.').join('');
 if(c.id==='points')return ' The train is at '+place(s,c.spots[stopAt(c,c.at,c.rail)])+', rolling '+(c.way>0?'right':'left')+'.'+c.stops.toSorted((a,b)=>ticks(c,a)-ticks(c,b)).map(k=>' Station in '+plural(ticks(c,k),'move')+', on '+(Math.floor(k/span(c))===c.rail?'this':'the other')+' track.').join('');
 if(c.id==='timetable')return c.wait?' The train stops in '+plural(c.wait,'move')+'.':' The train is in. Clear the platform now.';
 const all=suspects(s);
 return all.length<4?' It can only be at '+all.map(i=>place(s,i)).join(', or ')+'.':' It could be in any of '+all.length+' dark spaces.';
}
// Where to look instead, for a swap that lined nothing up.
export function trainNudge(s){
 const c=s.concept;
 if(!left(s))return '';
 if(c.id==='quiet')return 'Look for three in a row on top of a passenger.';
 if(c.id==='points'){const k=nextStation(c);return Math.floor(k/span(c))===c.rail?'Three side by side keeps the train on this track.':'Three in a column moves the train to the other track.'}
 return c.id==='timetable'?c.wait?'Any three in a row brings the train closer.':'Look for three in a row on the platform.':'Look for three in a row in the dark.';
}

/* ---- Marks ---- */
const svg=(body,box='0 0 24 24')=>'<svg viewBox="'+box+'" aria-hidden="true">'+body+'</svg>',ink='#2a1a3a';
// Someone in a nightcap who is not asleep yet.
const passenger=svg('<path d="M4 14a8 8 0 0 1 16 0v5q0 3-3 3H7q-3 0-3-3z" fill="#ffd9a8" stroke="'+ink+'" stroke-width="1.6"/><path d="M3.500 12Q4 3 13 2.500q7 0 8.500 6-3-1-4 .5 2 1 2.500 3.500z" fill="#d8382c" stroke="'+ink+'" stroke-width="1.6" stroke-linejoin="round"/><circle cx="21" cy="9.500" r="2.200" fill="#fff4d5" stroke="'+ink+'" stroke-width="1.200"/><circle cx="9" cy="16" r="1.800" fill="'+ink+'"/><circle cx="15.500" cy="16" r="1.800" fill="'+ink+'"/><path d="M10.500 19.500h3.500" stroke="'+ink+'" stroke-width="1.500" stroke-linecap="round"/>');
const moon=svg('<path d="M15 2.500a10 10 0 1 0 7 14A9 9 0 0 1 15 2.500z" fill="#ffe394" stroke="'+ink+'" stroke-width="1.600" stroke-linejoin="round"/>');
const engine=svg('<path d="M4 4h7v6h6V6h3v4q2 1 2 4v4H4z" fill="#2b56b8" stroke="'+ink+'" stroke-width="1.700" stroke-linejoin="round"/><path d="M6 6h3v3.500H6z" fill="#ffe394"/><circle cx="8" cy="19" r="3" fill="#d8382c" stroke="'+ink+'" stroke-width="1.500"/><circle cx="17" cy="19" r="3" fill="#d8382c" stroke="'+ink+'" stroke-width="1.500"/><circle cx="21" cy="13" r="1.700" fill="#ffe394"/>');
const station=svg('<path d="M4 11v10M20 11v10M2 21.500h20" stroke="'+ink+'" stroke-width="2.200" stroke-linecap="round"/><path d="M1.500 11L5 4h14l3.500 7z" fill="#d8382c" stroke="'+ink+'" stroke-width="1.600" stroke-linejoin="round"/><path d="M6.500 12.500h11v5h-11z" fill="#fff4d5" stroke="'+ink+'" stroke-width="1.500"/>');
const arrow=up=>svg('<path d="M2 12h20M7 6.500L2 12l5 5.500M17 6.500L22 12l-5 5.500" fill="none" stroke="'+ink+'" stroke-width="3.200" stroke-linecap="round" stroke-linejoin="round"'+(up?' transform="rotate(90 12 12)"':'')+'/>');
const mark=(cls,label,body)=>'<span role="img" aria-label="'+label+'" class="concept-mark train '+cls+'">'+body+'</span>';
const tab=(body,cls='')=>'<span class="punch-tab '+cls+'">'+body+'</span>';
export function trainMarks(s,i){
 if(!isTrain(s)||!s.mask[i])return '';
 const c=s.concept,n=s.n,finished=!left(s),x=i%n;
 if(c.id==='quiet'){
  const k=carOf(n,i),wall=(x%(n/3)===0?' wall':'')+(finished||c.quiet[k]?' hush':''),who=c.spots.indexOf(i);
  // The moon hangs at the top of a quiet car.
  const top=!finished&&c.quiet[k]&&i===s.mask.findIndex((ok,j)=>ok&&j%n===Math.floor((k+.5)*n/3));
  if(who<0)return wall?mark('car'+wall,c.quiet[k]&&!finished?'Quiet car':'',top?tab(moon,'moon'):''):'';
  return mark('car'+wall,'','')+mark('berth'+(c.quiet[k]?' shh':''),c.quiet[k]?'Passenger in a quiet car, wait a move':'Passenger to tuck in',tab(passenger));
 }
 if(c.id==='points'){
  const k=c.spots.indexOf(i),L=span(c);
  if(k<0)return '';
  const at=k%L,rail=Math.floor(k/L),ends=(at?'<i class="rail-l"></i>':'')+(at<L-1?'<i class="rail-r"></i>':'');
  if(k===stopAt(c,c.at,c.rail))return mark(finished?'punched':'engine'+(c.way<0?' back':''),finished?'Train, every station done':'Train, rolling '+(c.way>0?'right':'left'),tab(finished?'✓':engine));
  if(finished)return mark('rails','',ends);
  const next=at===along(c,1)[0],stop=c.stops.includes(k),straight=rail===c.rail,how=straight?'a sideways match':'an up-and-down match';
  const chip=next?'<span class="way-chip">'+arrow(!straight)+'</span>':'';
  if(stop)return mark('station'+(next?' ahead':''),'Station, '+plural(ticks(c,k),'move')+' away'+(next?', needs '+how:''),ends+tab(station)+chip);
  return mark('rails'+(next?' ahead':''),next?'The train comes here after '+how:'Track',ends+chip);
 }
 if(c.id==='timetable'){
  if(!c.spots.includes(i))return '';
  const on=j=>c.spots.includes(j),edge=(on(i-n)?'':' t')+(on(i+n)?'':' b')+(x&&on(i-1)?'':' l')+(x<n-1&&on(i+1)?'':' r'),here=!finished&&!c.wait;
  const first=c.spots.filter(j=>row(n,j)===row(n,c.spots[0]));
  return mark('deck'+edge+(here?' here':''),finished?'Platform':here?'Platform, the train is in':'Platform, train in '+plural(c.wait,'move'),
   i===first[first.length>>1]&&!finished?'<span class="bed-tag">'+engine+'<b>'+(c.wait?'in '+c.wait:'Load!')+'</b></span>':'');
 }
 const k=c.spots.indexOf(i);
 if(k<0||finished)return '';
 if(c.clue[k])return mark('looked','Looked here, '+plural(c.clue[k],'step')+' away',tab(c.clue[k],c.clue[k]<3?'hot':c.clue[k]<5?'warm':'cold'));
 return suspects(s).includes(i)?mark('dark','Dark, it could be here',''):mark('lit','Not here','');
}
// The space that stands for the rule on a goal card.
export function trainIcon(s){
 const c=s.concept;
 return c.id==='quiet'?Math.max(...c.spots):c.id==='points'?c.spots[stopAt(c,c.at,c.rail)]:c.id==='timetable'?c.spots[c.spots.length>>1]:guess(s);
}
// Nine spaces that show the whole rule on a lesson card.
export function trainWindow(s){
 const c=s.concept,n=s.n,clamp=x=>Math.max(1,Math.min(n-2,x));
 const middle=c.id==='quiet'?(c.spots.find(i=>carOf(n,i)===1)??n*n>>1):c.id==='points'?c.spots[stopAt(c,Math.max(1,Math.min(span(c)-2,c.at+c.way)),0)]:c.spots[c.spots.length>>1];
 const y=clamp(row(n,middle)),x=clamp(middle%n);
 return [-1,0,1].flatMap(r=>[-1,0,1].map(k=>(y+r)*n+x+k));
}

/* ---- Saved boards ---- */
// True only for a state this module could have produced.
export function validTrain(b){
 const c=b.concept,g=b.goals[0],n=b.n,size=n*n;
 const keys={quiet:'id spots quiet loud more',points:'id spots at way rail stops last more',timetable:'id spots wait load',tunnel:'id spots clue hide'}[c?.id];
 const int=(x,lo,hi)=>Number.isSafeInteger(x)&&x>=lo&&x<=hi;
 const list=(x,lo,hi,ok)=>Array.isArray(x)&&x.length>=lo&&x.length<=hi&&x.every(ok),unique=x=>new Set(x).size===x.length;
 const cell=i=>int(i,0,size-1)&&b.mask[i]===true;
 if(!keys||Object.keys(c).sort().join(' ')!==keys.split(' ').sort().join(' ')||!int(g.total,1,60))return false;
 if(c.id==='quiet')return n%3===0&&list(c.spots,3,3,(i,k)=>i===-1||cell(i)&&carOf(n,i)===k)&&list(c.quiet,3,3,x=>typeof x==='boolean')&&
  list(c.loud,0,3,k=>int(k,0,2))&&unique(c.loud)&&int(c.more,0,40)&&g.done+c.more+c.spots.filter(i=>i>=0).length===g.total;
 if(c.id==='points'){
  const L=c.spots?.length/2;
  return list(c.spots,6,2*n,cell)&&Number.isInteger(L)&&c.spots.every((i,k)=>k%L===0?k===0||i===c.spots[0]+n:i===c.spots[k-1]+1&&i%n>0)&&
   int(c.at,0,L-1)&&(c.way===1||c.way===-1)&&int(c.rail,0,1)&&int(c.last,-1,1)&&int(c.more,0,40)&&
   list(c.stops,0,2,k=>int(k,0,2*L-1)&&k%L!==c.at)&&unique(c.stops.map(k=>k%L))&&g.done+c.more+c.stops.length===g.total;
 }
 if(!list(c.spots,3,49,cell)||!unique(c.spots))return false;
 if(c.id==='timetable')return int(c.wait,0,2)&&int(c.load,0,1000);
 return list(c.clue,c.spots.length,c.spots.length,d=>int(d,0,2*n))&&c.spots.includes(c.hide)&&
  c.spots.every((i,k)=>!c.clue[k]||c.clue[k]===steps(n,i,c.hide));
}
export const trainBook={rules:trainRules,after:4000,attach:attachTrain,start:startTrain,hit:hitTrain,advance:advanceTrain,hintBoard:blindfold,
 aims:trainAims,progress:trainProgress,noun:trainNoun,text:trainText,status:trainStatus,spoken:trainSpoken,nudge:trainNudge,
 marks:trainMarks,icon:trainIcon,window:trainWindow,valid:validTrain};
