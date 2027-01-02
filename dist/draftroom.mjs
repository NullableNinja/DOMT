// First Drafts, cases 6,001–7,000. Two rules about doing a thing twice: you trace your own
// last match, and somebody else walks over it. Same hooks as the Mill. Notes are marked on
// the tiles themselves, so they ride along with every drop.
export const draftRules={
 tracing:{name:'Tracing paper',text:'Trace every shape',tip:'Make a match, then make the same shape again with your next match. Each shape counts once. A power can go in between.'},
 behind:{name:'A page behind',text:'Pick up every note',tip:'Scribble follows one match behind. He clears his path and picks up the notes beside it.'}
};
// What the boards after the first one add to that.
const more={tracing:' A tool or a coworker can finish a draft. Lose no draft on a page for 2 extra moves.',behind:' A power adds just one space to his path. Three notes at once give you a move.'};
// Pip's own drawings start here, and get a card of their own.
const GIFTS=6251,giftTip='The shape with ears is Pip’s. Our small fox drew it already, so make it just once. The others still need two in a row.';
export const draftTip=s=>s.concept.id==='tracing'&&[s.concept.page,...s.concept.more].some(p=>p.includes('*'))?giftTip:draftFirst(s)?'':draftRules[s.concept.id].tip+more[s.concept.id];
export const draftCard=s=>isDraft(s)&&s.level===GIFTS?{id:'fastener',name:'Pip was here',text:giftTip}:null;
// Boards that open a rule have enough to say. Other tips wait for the next one.
export const draftFirst=s=>isDraft(s)&&[6001,GIFTS,6501].includes(s.level);
export const isDraft=s=>!!s?.concept&&Object.hasOwn(draftRules,s.concept.id);
const left=s=>s.goals[0].total-s.goals[0].done;
const note=(s,indices,detail)=>s.events.push({type:'mail',indices,detail});
const plural=(n,word)=>n+' '+word+(n===1?'':'s');
const row=(n,i)=>Math.floor(i/n);
const beside=(n,i)=>[i-n,i+n,i%n?i-1:-1,i%n<n-1?i+1:-1].filter(j=>j>=0&&j<n*n);
const gap=(n,a,b)=>Math.abs(a%n-b%n)+Math.abs(row(n,a)-row(n,b));
// The same draw every time for the same board, without touching the refill stream.
function dice(s,salt){
 let x=Math.imul(s.level*67+s.variant*11+s.turn*139+s.goals[0].done*983+salt*19+3,2654435761)>>>0;
 x=Math.imul(x^(x>>>15),0x45d9f3b)>>>0;
 return ((x^(x>>>16))>>>0)/4294967296;
}
const pickFrom=(s,list,salt)=>list[Math.floor(dice(s,salt)*list.length)];
// What the move in progress is doing. It is set by `startDrafts` and never saved.
let now={at:[],tool:false,skill:null,confetti:false,cells:[],walking:false,next:null,far:null,fired:false,had:false,blast:false,chain:0};

/* ---- Tracing paper ---- */
// Each shape has one letter: where its squares go, its name, and how hard it is to find.
export const shapes={
 r:{cells:[[0,0],[0,1],[0,2]],name:'row of three'},
 c:{cells:[[0,0],[1,0],[2,0]],name:'column of three'},
 s:{cells:[[0,0],[0,1],[1,0],[1,1]],name:'square'},
 C:{cells:[[0,0],[1,0],[2,0],[3,0]],name:'column of four'},
 R:{cells:[[0,0],[0,1],[0,2],[0,3]],name:'row of four'},
 o:{cells:[[0,0],[1,0],[2,0],[2,1],[2,2]],name:'corner'}
};
const hard='rcsCRo';
// A page is its letters. A star in front means that Pip already drew that one.
export const onPage=page=>[...page.matchAll(/(\*?)([rcsCRo])/g)].map(([,star,k])=>({k,pip:!!star}));
// Every shape that fits inside a match of these spaces. A long row covers a short one, so a
// bigger match is never worse than the small one it holds.
export function shapesIn(n,cells,colorAt){
 const all=new Set(cells),found=new Set();
 const run=(i,step)=>{
  const c=colorAt(i),ok=j=>all.has(j)&&colorAt(j)===c&&(step>1||row(n,j)===row(n,i));
  let size=1;
  for(let j=i-step;ok(j);j-=step)size++;
  for(let j=i+step;ok(j);j+=step)size++;
  return size;
 };
 for(const i of all){
  const h=run(i,1),v=run(i,n),c=colorAt(i);
  if(h>2)found.add('r');if(h>3)found.add('R');
  if(v>2)found.add('c');if(v>3)found.add('C');
  if(h>2&&v>2)found.add('o');
  if(i%n<n-1&&[i+1,i+n,i+n+1].every(j=>all.has(j)&&colorAt(j)===c))found.add('s');
 }
 return found;
}
const stuck=new Set(['glue','staple','frost','tape','lanyard']);
// Shapes that one swap could make on this board. Enough for a hint to plan the copy.
export function shapesAhead(s){
 const {n,tiles:t}=s,found=new Set(),fit=i=>t[i]&&t[i].c>=0&&!t[i].p&&!t[i].cargo&&!stuck.has(s.obstacles[i]?.type);
 const seam=(a,b)=>s.seams?.some(e=>e.hp>0&&(e.a===a&&e.b===b||e.a===b&&e.b===a));
 for(let i=0;i<t.length;i++)if(fit(i))for(const j of [i%n<n-1?i+1:-1,i+n]){
  if(j<0||j>=t.length||!fit(j)||t[i].c===t[j].c||seam(i,j))continue;
  const at=k=>k===i?t[j].c:k===j?t[i].c:t[k]&&t[k].p!=='prism'?t[k].c:-1;
  for(const k of [i,j]){
   const c=at(k),x=k%n,eq=m=>m>=0&&m<t.length&&at(m)===c;
   let a=0,b=0,u=0,d=0;
   while(a<x&&eq(k-a-1))a++;while(x+b<n-1&&eq(k+b+1))b++;
   while(eq(k-(u+1)*n))u++;while(eq(k+(d+1)*n))d++;
   const h=a+b+1,v=u+d+1;
   if(h>2)found.add('r');if(h>3)found.add('R');if(v>2)found.add('c');if(v>3)found.add('C');if(h>2&&v>2)found.add('o');
   if((a&&u&&eq(k-n-1))||(a&&d&&eq(k+n-1))||(b&&u&&eq(k-n+1))||(b&&d&&eq(k+n+1)))found.add('s');
  }
 }
 return found;
}
// The shapes that would move the page on right now: the one you drafted and any of Pip’s.
// Without a draft it is everything still open.
function wanted(c){
 const open=onPage(c.page).map((p,k)=>({...p,k2:k})).filter(p=>!c.filed[p.k2]);
 return [...new Set(open.filter(p=>c.draft<0||p.k2===c.draft||p.pip).map(p=>p.k))];
}
// Colors for a few of the new pieces, so that one swap makes this shape. Null when it does not fit.
function offer(s,k,cells){
 const {n,tiles:t}=s,empty=new Set(cells.filter(i=>!t[i])),ok=i=>s.mask[i]&&!s.obstacles[i]&&(empty.has(i)||t[i]&&t[i].c>=0&&!t[i].p&&!t[i].cargo),found=[];
 const seam=(a,b)=>s.seams?.some(e=>e.hp>0&&(e.a===a&&e.b===b||e.a===b&&e.b===a));
 for(let i=0;i<t.length;i++){
  const spots=shapes[k].cells.map(([y,x])=>i%n+x<n?i+y*n+x:-1);
  if(!spots.every(j=>j>=0&&j<t.length&&ok(j)))continue;
  for(const gone of spots)for(const from of beside(n,gone)){
   if(spots.includes(from)||!ok(from)||seam(from,gone))continue;
   const four=[...spots.filter(j=>j!==gone),from],old=four.filter(j=>!empty.has(j)),fill=four.filter(j=>empty.has(j));
   if(!fill.length||new Set(old.map(j=>t[j].c)).size>1)continue;
   found.push({old,fill,gone});
  }
 }
 // The fewer pieces it takes, the less it looks arranged.
 found.sort((a,b)=>a.fill.length-b.fill.length);
 const all=t.flatMap((_,i)=>i),from=Math.floor(dice(s,31)*Math.min(6,found.length));
 for(let m=0;m<Math.min(found.length,300);m++){
  const {old,fill,gone}=found[(from+m)%found.length],first=Math.floor(dice(s,32+m)*s.colors);
  for(let q=0;q<(old.length?1:s.colors);q++){
   const c=old.length?t[old[0]].c:(first+q)%s.colors,tiles=t.slice();
   for(const j of fill)tiles[j]={c,p:null};
   if(empty.has(gone))tiles[gone]={c:(c+1+Math.floor(dice(s,60+m)*(s.colors-1)))%s.colors,p:null};
   else if(t[gone].c===c)continue;
   if(!shapesIn(n,all,i=>tiles[i]&&tiles[i].c>=0&&!tiles[i].p?tiles[i].c:-1-i).size)return tiles;
  }
 }
 return null;
}
// Squares are rare. Nobody should have to fish for one, so the new pieces bring what the page needs
// whenever they can. A copy to go with a fresh draft comes only every other time, because finding a
// pair first is the game. After a lost draft it always comes, and so does a copy that lay ready and
// went down in a chain reaction. Firing a power brings one too, so a power is never just a lost move.
function restock(s,cells){
 const c=s.concept,want=wanted(c);
 if(!left(s)||!want.length)return;
 const ahead=shapesAhead(s),there=want.some(k=>ahead.has(k)),lost=(now.had||now.blast)&&c.draft>=0;
 // What lies ready once the match itself has dropped.
 if(now.chain===1)now.had=there;
 if(there||!lost&&c.draft>=0&&c.clean&&s.moves%2)return;
 const k=c.draft>=0?onPage(c.page)[c.draft].k:want.sort((a,b)=>hard.indexOf(a)-hard.indexOf(b))[0],tiles=offer(s,k,cells);
 if(tiles)s.tiles=tiles;
}
// What a match of these shapes does to the page: {file:k}, {draft:k} or nothing.
export function tracePlan(c,found){
 const page=onPage(c.page),open=page.flatMap((p,k)=>!c.filed[k]&&found.has(p.k)?[k]:[]);
 if(c.draft>=0&&found.has(page[c.draft].k))return {file:c.draft};
 const by=k=>hard.indexOf(page[k].k),best=list=>list.sort((a,b)=>by(b)-by(a))[0];
 const pips=open.filter(k=>page[k].pip),own=open.filter(k=>!page[k].pip);
 return pips.length?{file:best(pips)}:own.length?{draft:best(own)}:{};
}
// A page that Pip drew alone has no draft to lose.
const drafted=c=>onPage(c.page).some(p=>!p.pip);
// Moves for a page on which no draft was ever rubbed out.
export const CLEAN=2;
const bigger=(k,found)=>k==='r'&&found.has('R')||k==='c'&&found.has('C')||'rc'.includes(k)&&found.has('o');
function fileShape(s,k,cells,found=new Set){
 const c=s.concept,g=s.goals[0],{k:shape,pip}=onPage(c.page)[k];
 // Pip's drawing can be copied in between. Your own draft stays where it is.
 c.filed[k]=true;if(!pip||c.draft===k)c.draft=-1;g.done++;
 const full=c.filed.every(Boolean),more=bigger(shape,found);
 note(s,cells,g.done===g.total?'Every shape traced!':full?'Page full!':now.confetti?'Confetti fits any shape!':now.skill?'Finished for you!':more?'A bigger match counts too!':pip?'Just like Pip’s!':'A perfect copy!');
 Object.assign(s.events.at(-1),{shape,slot:k,filed:true});
 // Every draft on this page was copied at once.
 if(full&&c.clean&&drafted(c)){s.moves+=CLEAN;s.events.push({type:'clean',indices:[],detail:'Clean page! +'+CLEAN+' moves'})}
}
function trace(s,cells){
 const c=s.concept,t=s.tiles,found=shapesIn(s.n,cells,i=>t[i]?.p==='prism'?-1:t[i]?.c??-1);
 const {file,draft}=tracePlan(c,found);
 if(file>=0)return fileShape(s,file,cells,found);
 // A tool or a fold may help, but it never rubs out a draft.
 if(now.tool&&c.draft>=0){if(now.skill)fileShape(s,c.draft,cells);return}
 if(c.draft>=0&&c.clean){c.clean=false;s.events.push({type:'slip',indices:[],detail:'Draft lost'})}
 c.draft=draft??-1;
 if(draft>=0)s.events.push({type:'draft',indices:cells,detail:'Now the same again',shape:onPage(c.page)[draft].k,slot:draft});
}

/* ---- A page behind ---- */
export const notes=s=>s.tiles.flatMap((t,i)=>t?.note?[i]:[]);
const wide=(s,list)=>{const all=new Set(list);for(const i of list)for(const j of beside(s.n,i))if(s.mask[j])all.add(j);return all};
// Notes he reaches from these spaces.
export const reached=(s,path=s.concept.spots)=>{const near=wide(s,path);return notes(s).filter(i=>near.has(i))};
// He has short legs. After a big tool he keeps to the spaces nearest the notes.
const LEGS=10;
function shorten(s,path){
 const on=notes(s),far=i=>Math.min(99,...on.map(j=>gap(s.n,i,j)));
 return [...new Set(path)].filter(i=>s.mask[i]).sort((a,b)=>far(a)-far(b)||a-b).slice(0,LEGS).sort((a,b)=>a-b);
}
// He steps over powers and anything that is stuck down. Those belong to the player.
const loose=(s,i)=>s.tiles[i]&&!s.tiles[i].p&&!s.tiles[i].cargo&&!s.obstacles[i];
// The top of a tower one or two spaces wide. No row fits beside a note up there, so it has to be dropped.
const tower=(s,i)=>{
 const wide=j=>{let a=j,b=j;while(a%s.n&&s.mask[a-1])a--;while(b%s.n<s.n-1&&s.mask[b+1])b++;return b-a+1};
 return row(s.n,i)<3&&[i,i+s.n].every(j=>s.mask[j]&&wide(j)<3)&&s.mask[i+2*s.n];
};
// Where notes may lie. On a high shelf they have to be dropped, a pair has three spaces
// between it, and on a split board the next one is always across from where he is going.
// A stack is three notes on top of each other: one column beside it gets them all.
const lays={
 shelf:tower,
 pair:(s,i,on)=>!on.length||on.some(j=>row(s.n,i)===row(s.n,j)&&Math.abs(i-j)===4&&[1,2,3].every(k=>loose(s,Math.min(i,j)+k))),
 stack:(s,i,on,path,all)=>on.length?on.some(j=>Math.abs(i-j)===s.n):all.includes(i+s.n)&&all.includes(i+2*s.n),
 split:(s,i,on,path)=>{const mid=(s.n-1)/2,away=[...on,...path][0];return i%s.n!==mid&&(away===undefined||(away%s.n<mid)!==(i%s.n<mid))}
};
function supply(s,cells){
 const c=s.concept,on=notes(s),want=Math.min(c.hold,left(s)),trail=now.next||c.spots,path=wide(s,trail),n=s.n;
 // The next stack comes when the last one is gone.
 if(c.lay==='stack'&&on.length)return;
 for(let k=on.length;k<want;k++){
  const all=cells?cells.filter(i=>!s.tiles[i]):s.tiles.flatMap((t,i)=>loose(s,i)&&!t.red&&!t.coin&&!t.clue&&!t.gilded&&(row(n,i)>0||c.lay==='shelf')&&row(n,i)<n-3?[i]:[]);
  const laid=lays[c.lay]?all.filter(i=>lays[c.lay](s,i,on,trail,all)):[],free=laid.length?laid:all;
  const room=i=>Math.min(3,...on.map(j=>gap(n,i,j)))-(path.has(i)?2:0),most=Math.max(...free.map(room));
  if(!free.length||most<1)return;
  const i=pickFrom(s,free.filter(i=>room(i)===most),k+c.sent);
  s.tiles[i]={c:-1,p:null,cargo:true,note:true};
  c.sent++;on.push(i);
 }
}

/* ---- Setting the page ---- */
// Pages for each tier. A row and a column side by side trace themselves, so they only open the
// volume. Twin squares ask for a plan: two that are nearly the same, one after the other.
// Three that all have to be made twice come last of all: one game in ten needed 28 moves for it.
// A corner or a long line is easy to make once and very hard to make twice running (one game
// in ten took over 80 moves), so those belong to Pip. A page with a long line never has the short
// one as well, because four in a row is both.
const books=[
 ['rc'],
 ['rc','rs','cs'],
 ['ss','rs','cs'],
 ['rss','cs','css'],
 ['ss*R','cs*R','rs*C','ss*o']
];
// From case 6,251 on, one shape of every page is already there. Tier 10 opens with the first two.
const gifts=['rc*s','cs*R','rs*C','ss*o'];
// Boards with an idea of their own. 5 and 14 are narrow, 6 and 15 have a wall down the middle, 7 has
// three shapes to draft on every page, and on 8 and 18 a Confetti Bomb is waiting that can be any shape.
// On 16 a Rocket sets up Pip's row of four, and on 17 he drew every page himself.
const ideas={5:['rs','cs'],6:['cs','rs'],7:['rcs'],8:['css','rs'],14:['rs*C','rs'],15:['cs*r','rs*c'],16:['cs*R','ss*r'],17:['*s*R*o','*c*R*s'],18:['cs*R','rss']};
const waiting={8:'prism',16:'row',18:'prism'};
// `tier` runs from 0 on the teaching board to 4 late in the volume. `size` counts pages, or notes.
// Ten more on the tier means that Pip has been there first.
const room=(s,k)=>s.mask.filter((_,i)=>shapes[k].cells.every(([y,x])=>i%s.n+x<s.n&&s.mask[i+y*s.n+x]&&!s.obstacles[i+y*s.n+x])).length;
export const LAYS=['','','','','','shelf','pair','split','stack'];
export function attachDrafts(s,id,tier=0,size=0){
 if(id==='tracing'){
  // A long line or a corner needs some space. A narrow sheet leaves them out.
  const wide=p=>onPage(p).every(({k})=>'rcs'.includes(k)||room(s,k)>25),idea=ideas[tier],own=p=>wide(p)?p:'ss'+(tier<4?'':'*r');
  const list=idea||(tier>=10?gifts.slice(tier>10?1:0,tier-10+2):books[tier]).map(own),from=idea||tier===10||tier===1?0:Math.floor(dice(s,7)*list.length);
  const pages=Array.from({length:Math.max(size,1)},(_,k)=>list[(from+k)%list.length]);
  s.goals=[{kind:'concept',total:pages.reduce((n,p)=>n+onPage(p).length,0),done:0}];
  s.concept={id,spots:[],page:pages[0],filed:onPage(pages[0]).map(()=>false),draft:-1,clean:true,pages:pages.length,more:pages.slice(1)};
  now.setup=waiting[tier]||null;
  return;
 }
 s.goals=[{kind:'concept',total:Math.max(size,1),done:0}];
 s.concept={id,spots:[],hold:[2,3,3,3,3,3,2,2,3,4][tier],lay:LAYS[tier]||'',sent:0};
}
// Five spaces round a corner with four of one color, and a fifth piece of it close to the gap.
function nearCorner(s){
 const {n,tiles:t}=s,at=i=>t[i]&&!t[i].p&&!t[i].cargo&&!s.obstacles[i]?t[i].c:-1;
 for(let y=0;y<n;y++)for(let x=0;x<n;x++)for(const a of [1,-1])for(const b of [1,-1]){
  if(x+2*a<0||x+2*a>=n||y+2*b<0||y+2*b>=n)continue;
  const i=y*n+x,five=[i,i+a,i+2*a,i+b*n,i+2*b*n];
  for(const gone of five){
   const rest=five.filter(j=>j!==gone),c=at(rest[0]);
   if(c<0||!s.mask[gone]||s.obstacles[gone]||rest.some(j=>at(j)!==c))continue;
   if(t.some((_,j)=>at(j)===c&&!five.includes(j)&&gap(n,j,gone)<3))return true;
  }
 }
 return false;
}
// A page asks for a corner only when the board nearly has one. Otherwise Pip drew a column.
const fitPage=(s,page)=>page.includes('*o')&&!shapesAhead(s).has('o')&&!nearCorner(s)?page.replace('*o','*c'):page;
// A Rocket with three of a color right above its row and the fourth right below. Fire it, they
// drop, and one swap makes Pip's row of four.
function setUp(s){
 const {n}=s,all=s.tiles.flatMap((_,i)=>i),mid=(n-1)/2,spots=[];
 const settled=tiles=>!shapesIn(n,all,i=>tiles[i]&&tiles[i].c>=0&&!tiles[i].p?tiles[i].c:-1-i).size;
 for(let y=2;y<n-1;y++)for(let x=0;x<n-3;x++)for(const gap of [1,2])spots.push([y,x,gap]);
 spots.sort((a,b)=>Math.abs(a[0]-5)+Math.abs(a[1]+1.5-mid)-Math.abs(b[0]-5)-Math.abs(b[1]+1.5-mid));
 // Some boards have a row of four to begin with. Then the Rocket brings a second one.
 const had=shapesAhead(s).has('R');
 for(const [y,x,gap] of spots){
  const three=[0,1,2,3].filter(k=>k!==gap).map(k=>(y-1)*n+x+k),below=(y+1)*n+x+gap,fire=y*n+x+gap,over=fire-n;
  // Every column has to fall freely, so nothing may sit in it above the Rocket.
  if(![...three,below,fire,over].every(i=>s.mask[i]&&loose(s,i))||![0,1,2,3].every(k=>loose(s,y*n+x+k)))continue;
  for(let c=0;c<s.colors;c++){
   const tiles=s.tiles.map((t,i)=>three.includes(i)||i===below?{...t,c}:i===fire?{...t,p:'row'}:t);
   if(tiles[over].c===c||!settled(tiles)||!had&&shapesAhead({...s,tiles}).has('R'))continue;
   s.tiles=tiles;return;
  }
 }
}
// At the start of a board, and again after every walk.
export function settleDrafts(s){
 const c=s.concept;
 if(c.id!=='behind'){
  c.page=fitPage(s,c.page);
  const gift=now.setup;now.setup=null;
  if(gift==='row')setUp(s);
  if(gift==='prism'){const mid=(s.n-1)/2,far=i=>Math.abs(row(s.n,i)-mid)+Math.abs(i%s.n-mid),i=s.tiles.flatMap((_,i)=>loose(s,i)?[i]:[]).sort((a,b)=>far(a)-far(b))[0];if(i>=0)s.tiles[i]={...s.tiles[i],p:'prism'}}
  return;
 }
 if(now.next){c.spots=now.next;now.next=null}
 now.walking=false;
 if(left(s))supply(s);else c.spots=[];
}

/* ---- Playing a move ---- */
export function startDrafts(s,a,b,tool,skill){
 now={at:[a,b],tool,skill,confetti:!tool&&[a,b].some(i=>s.tiles[i]?.p==='prism'),cells:[],walking:false,next:null,far:null,fired:false,had:false,blast:false,chain:0};
 // Notes that were out of his reach when the move began.
 if(s.concept.id==='behind'&&s.concept.spots.length){const near=new Set(reached(s));now.far=new Set(notes(s).filter(i=>!near.has(i)).map(i=>s.tiles[i]))}
}
export function hitDrafts(s,set,direct,chain){
 const c=s.concept,g=s.goals[0];
 now.chain=chain;if(chain===1)now.blast=!direct.length;
 if(g.done===g.total)return null;
 if(c.id==='tracing'){
  if(chain>1)return null;
  if(direct.length)trace(s,[...direct]);
  // A tool or a coworker finishes the draft for you. Confetti and the mending skill also find the
  // easiest shape when there is none. Without that, help would be worth nothing on these boards.
  else if(now.skill==='mend'||now.confetti||now.skill&&c.draft>=0){
   const page=onPage(c.page),k=c.draft>=0?c.draft:page.map((_,k)=>k).filter(k=>!c.filed[k]).sort((a,b)=>hard.indexOf(page[a].k)-hard.indexOf(page[b].k))[0];
   if(k>=0)fileShape(s,k,[...set]);
  }
  return null;
 }
 // He follows matches. A power keeps the path he has and adds its own space to it, and no more, or
 // every blast would do his work and the rule would not matter. Confetti is rare enough to count
 // in full. So does a tool, because the player aims it.
 if(chain===1)now.fired=!direct.length&&!now.tool;
 if(chain===1)now.cells=(direct.length?[...direct]:now.tool||now.confetti?[...set]:now.at).filter(i=>s.tiles[i]||s.mask[i]&&s.obstacles[i]);
 // A note leaves with Scribble, or with a tool that the player aims at it.
 if(!now.walking&&!(now.tool&&chain===1))return null;
 const got=[...set].filter(i=>s.tiles[i]?.note);
 // Only his own step counts. What a cascade sets off afterwards leaves the notes alone.
 const walk=now.walking,dropped=walk&&got.some(i=>now.far?.has(s.tiles[i]));
 if(walk){c.spots=[];now.walking=false}
 for(const i of got)delete s.tiles[i].cargo;
 if(got.length){
  g.done=Math.min(g.total,g.done+got.length);
  note(s,got,g.done===g.total?'He has all his notes!':got.length>1?got.length+' notes!':'A note!');
  s.events.at(-1).notes=true;
  s.events.at(-1).carried=walk;
  // Two in one walk, or one that the player dropped in front of him, is worth a cheer. Three are worth a move.
  const two=walk&&got.length>1,three=walk&&got.length>2;
  if(three)s.moves++;
  if(two||dropped)s.events.push({type:'cheer',indices:got,detail:three?got.length+' at once! +1 move':dropped&&two?'Special delivery!':dropped?'Right at his feet!':'Two at once!'});
 }
 return null;
}
export const liftDrafts=s=>left(s)?[]:null;
export function landDrafts(s){
 if(!left(s))return;
 const cells=s.mask.flatMap((ok,i)=>ok&&!s.tiles[i]&&!s.obstacles[i]?[i]:[]);
 if(s.concept.id==='behind')supply(s,cells);else restock(s,cells);
}
// Once everything has landed, Scribble walks. The spaces of the move that just ended are
// where he goes next time, and the board shows them from now on.
export function walkDrafts(s){
 const c=s.concept;
 if(c.id!=='behind'||!left(s))return null;
 if(now.tool){if(now.cells.length)c.spots=shorten(s,[...c.spots,...now.cells]);return null}
 const path=c.spots,steps=[...new Set([...path.filter(i=>loose(s,i)),...reached(s,path)])];
 now.next=shorten(s,now.fired?[...path,...now.cells]:now.cells);
 if(now.fired)s.events.push({type:'print',indices:now.next,detail:now.confetti?'Confetti leaves a whole path!':'He follows matches. A power adds just one space.'});
 if(!steps.length){settleDrafts(s);return null}
 now.walking=true;
 s.events.push({type:'walk',indices:path,detail:''});
 return steps;
}
// A full page turns once the player has seen it full.
export function workDrafts(s){
 const c=s.concept;
 if(c.id!=='tracing'||!c.filed.every(Boolean)||!c.more.length)return null;
 s.events.push({type:'page',indices:[],detail:'Next page'});
 return {empty:[],again:false,then(){c.page=fitPage(s,c.more.shift());c.filed=onPage(c.page).map(()=>false);c.draft=-1;c.clean=true}};
}

/* ---- Help ---- */
export function draftAims(s){
 const c=s.concept;
 if(!left(s)||c.id!=='behind')return [];
 return [...wide(s,notes(s))].filter(i=>!s.tiles[i]?.cargo&&!c.spots.includes(i));
}
// How close the next piece of work is, one move ahead: a draft whose copy is on the board
// is worth far more than one without, and so is a path that will reach a note.
export function draftProgress(s){
 const c=s.concept;
 if(!left(s))return 0;
 if(c.id==='behind'){
  const on=notes(s),path=c.spots;
  return 4*reached(s).length-(path.length?Math.min(...on.map(j=>Math.min(...path.map(i=>gap(s.n,i,j)))))/4:0);
 }
 const ahead=shapesAhead(s),page=onPage(c.page);
 const gift=page.some((p,k)=>p.pip&&!c.filed[k]&&ahead.has(p.k))?1:0;
 return gift+(c.draft<0?0:ahead.has(page[c.draft].k)?4:.5);
}
export const draftNoun=s=>({tracing:'Shape',behind:'Note'})[s.concept.id]+(left(s)===1?'':'s');
export function draftText(s){
 const n=s.goals[0].total;
 return s.concept.id==='tracing'?'Trace '+plural(n,'shape'):'Pick up '+plural(n,'note');
}
export function draftStatus(s){
 const c=s.concept,{done,total}=s.goals[0],score=done+' / '+total;
 if(done===total)return {tracing:'Every shape traced!',behind:'All his notes!'}[c.id];
 if(s.status==='lost')return 'Out of moves · '+score;
 if(c.id==='tracing')return score+' · '+(c.draft>=0?'Same again!':c.filed.every(Boolean)?'Page full!':onPage(c.page).some((p,k)=>p.pip&&!c.filed[k])?'Copy Pip’s':'Draft a shape');
 const n=reached(s).length;
 return score+' · '+(n?'He can reach '+n:c.spots.length?'He goes here':'Match nearby');
}
const place=(s,i)=>'row '+(row(s.n,i)+1)+', column '+(i%s.n+1);
// Spoken after every move.
export function draftSpoken(s){
 const c=s.concept;
 if(!left(s))return '';
 if(c.id==='tracing'){
  const page=onPage(c.page),open=page.filter((p,k)=>!c.filed[k]&&k!==c.draft).map(p=>shapes[p.k].name+(p.pip?', drawn by Pip, make it once':''));
  return (c.draft>=0?' Draft: '+shapes[page[c.draft].k].name+'. Make it again.':'')+(open.length?' Still to trace: '+open.join('; ')+'.':'');
 }
 return ' '+notes(s).map(i=>'Note at '+place(s,i)+'.').join(' ')+(c.spots.length?' Scribble walks '+plural(c.spots.length,'space')+' after your next move.':'');
}
export function draftNudge(s){
 const c=s.concept;
 if(!left(s))return '';
 return c.id==='tracing'?c.draft>=0?'Look for another '+shapes[onPage(c.page)[c.draft].k].name+'.':'Look for a shape on the page.':'Look for a match right beside a note.';
}

/* ---- Pictures ---- */
const svg=(body,box='0 0 24 24')=>'<svg viewBox="'+box+'" aria-hidden="true">'+body+'</svg>';
const line='stroke="#3a1b20" stroke-linejoin="round" stroke-linecap="round"';
// A pencil drawing of a fox: pale paper, crayon orange, enormous ears and one button eye.
export const scribbleBody='<path d="M6 41 20 58 11 62z" fill="#f79a4c" '+line+' stroke-width="2.400"/><path d="M19 30 5 3 31 20zM45 30 59 3 33 20z" fill="#fffaf0" '+line+' stroke-width="2.800"/><path d="M19 23 11 10 25 19zM45 23 53 10 39 19z" fill="#f79a4c"/><path d="M12 15l7 6M52 15l-7 6M10 10l5 5M54 10l-5 5" fill="none" '+line+' stroke-width="1.300"/><path d="M13 34Q16 19 32 19T51 34Q49 47 32 55 15 47 13 34z" fill="#fffaf0" '+line+' stroke-width="2.800"/><path d="M15 31q6 4 9 13l-5 1q-5-6-4-14zM49 31q-6 4-9 13l5 1q5-6 4-14z" fill="#f79a4c"/><path d="M17 34l6 8M19 31l6 9M47 34l-6 8" fill="none" '+line+' stroke-width="1.200"/><circle cx="24" cy="35" r="5" fill="#4aa3ff" '+line+' stroke-width="2"/><path d="M22.600 33.600h.1M25.400 33.600h.1M22.600 36.400h.1M25.400 36.400h.1" '+line+' stroke-width="1.700"/><path d="M37 35q3-4 6 0" fill="none" '+line+' stroke-width="2.600"/><path d="M29 45h6l-3 3.500z" fill="#3a1b20" '+line+' stroke-width="1.600"/><path d="M26 60q6-4 12 0" fill="none" '+line+' stroke-width="1.600"/>';
export const scribbleArt=()=>'<span class="draft-fox" aria-hidden="true">'+svg(scribbleBody,'0 0 64 64')+'</span>';
// A folded note with a dog-ear and his own paw on it.
export const noteArt=()=>'<span class="draft-note" aria-hidden="true">'+svg('<g stroke-linejoin="round"><path d="M4 3.500 16.500 2.500 20.500 7 20 21 4.500 21.500z" fill="#fffaf0" stroke="#3a1b20" stroke-width="1.700"/><path d="M16.500 2.500 16.300 7.200 20.500 7z" fill="#f79a4c" stroke="#3a1b20" stroke-width="1.300"/><path d="M4.300 9 20.300 8.500" stroke="#c9b48e" stroke-width=".9"/></g><ellipse cx="12.200" cy="16.800" rx="3.400" ry="2.700" fill="#3a1b20"/><circle cx="8.200" cy="13.400" r="1.400" fill="#3a1b20"/><circle cx="11" cy="11.800" r="1.400" fill="#3a1b20"/><circle cx="14" cy="11.900" r="1.400" fill="#3a1b20"/><circle cx="16.600" cy="13.700" r="1.400" fill="#3a1b20"/>')+'</span>';
const paw=svg('<g fill="#fff4d5" stroke="#3a1b20" stroke-width="1.700"><ellipse cx="12" cy="16" rx="5.600" ry="4.600"/><circle cx="4.800" cy="10.500" r="2.500"/><circle cx="9.400" cy="6" r="2.600"/><circle cx="14.800" cy="6" r="2.600"/><circle cx="19.200" cy="10.500" r="2.500"/></g>');
const mark=(cls,label,body='')=>'<span role="img" aria-label="'+label+'" class="concept-mark draft '+cls+'">'+body+'</span>';
// A shape drawn as real little squares.
export function shapeArt(k){
 const cells=shapes[k].cells,h=Math.max(...cells.map(c=>c[0]))+1,w=Math.max(...cells.map(c=>c[1]))+1;
 const u=w>3||h>3?5.7:7.2,x0=12-w*u/2,y0=12-h*u/2,at=n=>n.toFixed(1);
 return svg(cells.map(([y,x])=>'<rect x="'+at(x0+x*u+.5)+'" y="'+at(y0+y*u+.5)+'" width="'+at(u-1)+'" height="'+at(u-1)+'" rx="1"/>').join(''));
}
const pageNumber=c=>c.pages-c.more.length;
// The page itself, for the goal panel and the lesson card. Ears on a card mean that Pip drew it.
export function draftStrip(s){
 const c=s?.concept;
 if(c?.id==='behind')return scribbleArt();
 if(c?.id!=='tracing')return '';
 const say={open:'to draft',draft:'drafted, make it again',pip:'drawn by Pip, make it once',filed:'traced'};
 return '<span class="draft-page" role="img" aria-label="'+onPage(c.page).map((p,k)=>{const st=c.filed[k]?'filed':k===c.draft?'draft':p.pip?'pip':'open';return shapes[p.k].name+', '+say[st]}).join('. ')+(c.pages>1?'. Page '+pageNumber(c)+' of '+c.pages:'')+(drafted(c)?'. '+(c.clean?'Clean page, '+CLEAN+' extra moves if you lose no draft':'A draft was lost, so no extra moves for this page'):'')+'">'+
  onPage(c.page).map((p,k)=>'<i class="'+(c.filed[k]?'filed':k===c.draft?'now':p.pip?'pip':'')+'">'+shapeArt(p.k)+'</i>').join('')+(c.pages>1||drafted(c)?'<b>'+(c.pages>1?'Page '+pageNumber(c)+' of '+c.pages:'')+(drafted(c)?'<em class="'+(c.clean?'':'gone')+'">Clean page: +'+CLEAN+'</em>':'')+'</b>':'')+'</span>';
}
export function draftMarks(s,i){
 if(s.concept?.id!=='behind'||!s.concept.spots.includes(i)||!left(s))return '';
 return mark('steps','Scribble walks here next','<span class="punch-tab">'+paw+'</span>');
}
// The lesson shows him at work: three paw prints, and a note right above them.
export function draftLesson(s){
 if(s.concept?.id!=='behind')return s;
 const at=draftWindow(s);
 return {...s,tiles:s.tiles.map((t,i)=>at.indexOf(i)===1?{c:-1,p:null,cargo:true,note:true}:at.includes(i)&&t?.note?{c:3,p:null}:t),concept:{...s.concept,spots:at.slice(3,6)}};
}
export const draftIcon=s=>Math.max(0,s.concept.id==='behind'?notes(s)[0]??0:0);
// Nine spaces that show the whole rule on a lesson card.
export function draftWindow(s){
 const n=s.n,clamp=x=>Math.max(1,Math.min(n-2,x)),at=notes(s)[0]??n*n>>1,y=clamp(row(n,at)),x=clamp(at%n);
 return [-1,0,1].flatMap(r=>[-1,0,1].map(k=>(y+r)*n+x+k));
}
// Scribble hops along his path, always to the nearest space he has not been to. His ears do
// most of the work. Smudge glides with a lamp, so the two never look alike. He takes each note as
// he passes it, and then carries them all up to the counter himself.
export function walkOrder(n,path){
 const rest=[...path],out=rest.splice(0,1);
 while(rest.length){const from=out.at(-1);rest.sort((a,b)=>gap(n,from,a)-gap(n,from,b)||a-b);out.push(rest.shift())}
 return out;
}
export async function playWalk(s,path,board,moving,sound){
 if(!moving||!path.length||!board)return;
 const cells=board.querySelectorAll('.cell'),fox=document.createElement('span'),order=walkOrder(s.n,path),beat=Math.max(70,Math.min(130,720/order.length));
 fox.className='draft-walker';fox.innerHTML=scribbleArt();board.append(fox);
 const at=i=>{const c=cells[i];return c?[c.offsetLeft+c.offsetWidth/2,c.offsetTop+c.offsetHeight/2,c.offsetWidth]:[0,0,0]};
 const [x,y,size]=at(order[0]);fox.style.width=fox.style.height=size*1.15+'px';
 const spot=([x,y],lift,tilt)=>'translate('+x+'px,'+y+'px) translate(-50%,-50%) translateY('+lift+'%) rotate('+tilt+'deg)';
 const stops=[{transform:spot([x,y],-60,0),opacity:0}];
 order.forEach((i,k)=>{const p=at(i),q=order[k+1]==null?p:at(order[k+1]);stops.push({transform:spot(p,0,k%2?7:-7),opacity:1},{transform:spot([(p[0]+q[0])/2,(p[1]+q[1])/2],-38,k%2?-4:4),opacity:1})});
 const got=reached(s,path).slice(0,left(s));
 if(!got.length)stops.at(-1).opacity=0;
 sound('paws');
 got.forEach((i,k)=>{
  // Where he stands when the note is next to him.
  const step=Math.max(0,order.findIndex(j=>gap(s.n,i,j)<2)),delay=60+beat*(step+.3),note=cells[i]?.querySelector('.draft-note'),held=document.createElement('span');
  held.className='draft-held';held.style.setProperty('--k',k);held.innerHTML=noteArt();fox.append(held);
  held.animate([{opacity:0,transform:'scale(1.9)'},{opacity:1,transform:'none'}],{duration:160,delay,fill:'both',easing:'ease-out'});
  note?.animate([{opacity:1,transform:'none'},{opacity:0,transform:'scale(.6)'}],{duration:130,delay,fill:'both'});
 });
 try{await fox.animate(stops,{duration:beat*order.length+120,easing:'linear',fill:'forwards'}).finished}catch{}
 const from=fox.getBoundingClientRect(),to=document.querySelector('#hud .draft-fox')?.getBoundingClientRect();
 if(!got.length||!to){fox.remove();return}
 // He leaves the sheet while the board goes on with its work.
 fox.getAnimations().forEach(a=>a.cancel());
 document.body.append(fox);fox.classList.add('going');fox.style.cssText='left:'+from.left+'px;top:'+from.top+'px;width:'+from.width+'px;height:'+from.height+'px';
 const dx=to.left+to.width/2-from.left-from.width/2,dy=to.top+to.height/2-from.top-from.height/2,small=to.width/from.width;
 const hop=fox.animate([{transform:'none'},{transform:'translate('+dx*.3+'px,'+(dy*.55-26)+'px) scale(1.12) rotate(-8deg)',offset:.45},{transform:'translate('+dx+'px,'+dy+'px) scale('+small+')'}],{duration:520,easing:'ease-in-out'});
 hop.onfinish=hop.oncancel=()=>{
  fox.remove();
  document.querySelector('#hud .draft-fox')?.animate([{transform:'scale(1.3)'},{transform:'none'}],{duration:220,easing:'ease-out'});
 };
}

// The outline of the match, stamped where it was made, then a card that flies to its place on
// the page. Gray pencil for a draft, blue ink for a copy.
export function playTrace({indices,shape,slot,filed},board,moving){
 const card=()=>document.querySelector('.targets .draft-page')?.children[slot];
 if(!moving||!board||!shape||!card()||!Element.prototype.animate)return;
 const boxes=indices.map(i=>board.children[i]?.getBoundingClientRect()).filter(Boolean);if(!boxes.length)return;
 const sheet=document.createElement('span');sheet.className='draft-stamp'+(filed?' filed':'');
 const x=Math.min(...boxes.map(b=>b.left)),y=Math.min(...boxes.map(b=>b.top)),w=Math.max(...boxes.map(b=>b.right))-x,h=Math.max(...boxes.map(b=>b.bottom))-y;
 sheet.style.cssText='left:'+x+'px;top:'+y+'px;width:'+w+'px;height:'+h+'px';
 sheet.innerHTML=boxes.map(b=>'<i style="left:'+(b.left-x)+'px;top:'+(b.top-y)+'px;width:'+b.width+'px;height:'+b.height+'px"></i>').join('');
 document.body.append(sheet);
 const to=card().getBoundingClientRect(),dx=to.left+to.width/2-x-w/2,dy=to.top+to.height/2-y-h/2,small=Math.min(1,to.width/Math.max(w,h));
 const go=sheet.animate([{transform:'scale(1.25)',opacity:0},{transform:'none',opacity:1,offset:.22},{transform:'none',opacity:1,offset:.5,easing:'ease-in'},{transform:'translate('+dx+'px,'+dy+'px) scale('+small+')',opacity:.5}],{duration:620,easing:'ease-out'});
 go.onfinish=()=>{sheet.remove();card()?.animate([{transform:'scale(1.35)'},{transform:'none'}],{duration:220,easing:'ease-out'})};
 go.oncancel=()=>sheet.remove();
}
// A full page stays long enough to be seen with all its ticks, and is then put away.
export async function playPage(moving){
 const page=document.querySelector('.targets .draft-page');
 if(!moving||!page?.animate)return;
 try{await page.animate([{transform:'none',opacity:1},{transform:'none',opacity:1,offset:.6},{transform:'translate(-14px,-34px) rotate(-9deg) scale(.7)',opacity:0}],{duration:900,easing:'ease-in',fill:'forwards'}).finished}catch{}
}
export function nextPage(moving){
 if(moving)document.querySelector('.targets .draft-page')?.animate?.([{transform:'translateX(26px)',opacity:0},{transform:'none',opacity:1}],{duration:260,easing:'ease-out'});
}

/* ---- Saved boards ---- */
// True only for a state this module could have produced.
export function validDrafts(b){
 const c=b.concept,g=b.goals[0],size=b.n*b.n;
 const int=(x,lo,hi)=>Number.isSafeInteger(x)&&x>=lo&&x<=hi;
 const keys={tracing:'clean draft filed id more page pages spots',behind:'hold id lay sent spots'}[c?.id];
 if(!keys||Object.keys(c).sort().join(' ')!==keys||!int(g.total,1,40)||!Array.isArray(c.spots))return false;
 const marked=b.tiles.filter(t=>t&&'note' in t);
 if(c.id==='behind')return int(c.hold,1,4)&&LAYS.includes(c.lay)&&int(c.sent,0,100000)&&marked.length<=c.hold&&marked.every(t=>t.note===true&&t.cargo===true&&t.c===-1)&&
  c.spots.length<=LEGS&&c.spots.every((i,k)=>int(i,0,size-1)&&b.mask[i]===true&&(!k||i>c.spots[k-1]));
 const page=p=>typeof p==='string'&&/^(\*?[rcsCRo]){2,4}$/.test(p)&&new Set(onPage(p).map(x=>x.k)).size===onPage(p).length-(/s\*?s/.test(p)?1:0);
 if(marked.length||c.spots.length||!page(c.page)||!Array.isArray(c.more)||c.more.length>12||typeof c.clean!=='boolean'||!int(c.pages,c.more.length+1,13)||!c.more.every(page))return false;
 const now=onPage(c.page),later=c.more.reduce((n,p)=>n+onPage(p).length,0),done=Array.isArray(c.filed)?c.filed.filter(Boolean).length:-1;
 return done>=0&&c.filed.length===now.length&&c.filed.every(x=>typeof x==='boolean')&&int(c.draft,-1,now.length-1)&&(c.draft<0||!c.filed[c.draft]&&!now[c.draft].pip)&&
  g.total-g.done===now.length-done+later&&(done<now.length||g.done===g.total);
}
export const draftBook={rules:draftRules,after:6000,attach:attachDrafts,settle:settleDrafts,start:startDrafts,advance(){},hit:hitDrafts,lift:liftDrafts,land:landDrafts,stamp:walkDrafts,work:workDrafts,
 strip:draftStrip,tip:draftTip,aims:draftAims,progress:draftProgress,noun:draftNoun,text:draftText,status:draftStatus,spoken:draftSpoken,nudge:draftNudge,
 marks:draftMarks,icon:draftIcon,window:draftWindow,valid:validDrafts};
