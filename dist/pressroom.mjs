// The Print Shop, cases 3,001–4,000. Four rules about running a press.
// They use the same hooks as the Mail Room. Every mark lives in s.concept, and hits
// come from the shared resolver, so matches, cascades, powers and tools all count.
export const pressRules={
 roller:{name:'Ink roller',text:'Roll ink onto every plate',tip:'After each move the roller rolls one space toward the side where you cleared more. Roll it onto the gold plates.'},
 headline:{name:'Headline',text:'Set the headline',tip:'Match three for a small letter and four or more for a capital. Fire a power for a gold one.'},
 lantern:{name:'Lantern',text:'Light every lamp',tip:'Make a match that touches the light and Smudge walks along it toward the lamp. Lead her all the way there.'},
 plate:{name:'Letterpress',text:'Print every page',tip:'Gather four of any one element on the plate and the press prints, one page a move. Pieces slide on and off its edge without a match.'}
};
export const isPress=s=>!!s?.concept&&Object.hasOwn(pressRules,s.concept.id);
const left=s=>s.goals[0].total-s.goals[0].done;
const note=(s,indices,detail)=>s.events.push({type:'mail',indices,detail});
const plural=(n,word)=>n+' '+word+(n===1?'':'s');
const row=(n,i)=>Math.floor(i/n),near=(n,a,b)=>Math.abs(a%n-b%n)+Math.abs(row(n,a)-row(n,b))<=1;
const loaded=t=>t&&!t.cargo;

/* ---- Ink roller ---- */
// The track stops short of the edge, so there are always columns to play in on both
// sides and the roller can be turned around.
function layTrack(s,reach,r){
 const n=s.n,open=Array.from({length:n},(_,x)=>s.mask.filter((ok,i)=>ok&&i%n===x).length>2),mid=n>>1;
 const spare=(x,way)=>{let k=0;for(let y=x+way;y>=0&&y<n;y+=way)k+=open[y];return k};
 let a=mid,b=mid;
 while(mid-a<reach&&s.mask[r*n+a-1]&&spare(a-1,-1)>=4-reach)a--;
 while(b-mid<reach&&s.mask[r*n+b+1]&&spare(b+1,1)>=4-reach)b++;
 return Array.from({length:b-a+1},(_,k)=>r*n+a+k);
}
// The next plate is somewhere the roller has to be steered to.
function nextPlate(s){
 const c=s.concept,free=[...c.spots.keys()].filter(k=>Math.abs(k-c.at)>1&&!c.plates.includes(k));
 const far=free.filter(k=>Math.abs(k-c.at)>2),pool=far.length?far:free;
 return pool.length?pool[(s.level+s.goals[0].done*3)%pool.length]:null;
}
const heading=c=>Math.sign(c.count[1]-c.count[0]);

/* ---- Headline ---- */
// One line for every length the calibration may ask for. Spaces are free.
const headlines=[
 ['HELLO','TOAST','GOOSE'],['ROOF OK','TEA OUT','PICKLE'],['BISCUIT','FOX WINS','RAIN DUE'],['HARE LATE','SOUP IS ON','GOOD NEWS'],
 ['STOP PRESS','SNAIL WINS','DESK GROWS'],['MOTH ATE MAP','SOCK IS BACK','OWL IS RIGHT'],['CAT SITS DOWN','FOX FINDS HAT','LUNCH AT NOON'],
 ['GOOSE GETS CAR','BUTTON IS LOST','DOOR OPENS OUT'],['TEAPOT RETIRES','BISCUIT IS MINE','MOLE SEES LIGHT'],['SPIDER HAS SOCKS','STAMP SITS STILL','DRAGON HAS COUGH'],
 ['EVERYONE HAS CAKE','CAT SAYS MAYBE NOT','SOUP WINS AN AWARD'],['THE ROOF LIKES RAIN','MOTH SAYS IT WAS HIM','CHAIR SEEKS FRIEND'],
 ['NOBODY FORGOT LUNCH','TEAPOT THANKS STAFF','HARE SMILES AT CLOUD'],['GOOSE PROMOTED AGAIN','BISCUITS DUE AT THREE','CLOCK ADMITS MISTAKE'],
 ['PENCIL RUNS FOR OFFICE','OCTOPUS NEEDS MITTENS','BUILDING TAKES THE DAY'],['EVERY WINDOW WAVES BACK','THE SNAIL WILL BE ON TIME','SQUIRREL OPENS A BRANCH']
];
// How often a letter is small, and how often small or capital. The rest are gold.
const cases=[[.72,1],[.55,.88],[.45,.78],[.36,.68],[.28,.6]];
function setType(level,length,tier){
 const need=[];
 for(let k=0;k<length;k++){
  let x=Math.imul(level*41+k*17+7,2654435761)>>>0;x=Math.imul(x^(x>>>15),0x45d9f3b)>>>0;
  const r=x/4294967296,[small,caps]=cases[tier];
  // A capital comes before the first gold letter, because that is how you get a power.
  need.push(r<small?0:r<caps||!need.includes(1)||tier<3&&need.at(-1)===2?1:2);
 }
 return need.join('');
}
// The kind of letter a match sets: 0 small, 1 capital, 2 gold.
const typeOf=direct=>!direct.length?2:new Set(direct).size>3?1:0;
export const wantedType=s=>+s.concept.need[s.goals[0].done];

/* ---- Lantern ---- */
// Spaces that can be part of a match somewhere on this sheet.
const reachable=(n,mask)=>mask.map((ok,i)=>{
 if(!ok)return false;
 const x=i%n,y=row(n,i),on=(a,b)=>a>=0&&b>=0&&a<n&&b<n&&mask[b*n+a];
 return [[1,0],[0,1]].some(([h,v])=>[-2,-1,0].some(k=>[0,1,2].every(j=>on(x+h*(k+j),y+v*(k+j)))));
});
// Steps from every space to the lamp, around any holes in the sheet.
export function walk(s,lamp=s.concept.lamp){
 const {n,mask}=s,ok=reachable(n,mask),steps=Array(mask.length).fill(Infinity),queue=[lamp];
 steps[lamp]=0;
 for(const i of queue)for(const j of [i-n,i+n,i%n?i-1:-1,i%n<n-1?i+1:-1])if(ok[j]&&steps[j]===Infinity){steps[j]=steps[i]+1;queue.push(j)}
 return steps;
}
function nextLamp(s,from,reach,turn){
 const steps=walk(s,from),off=steps.map(d=>d&&d<Infinity?Math.abs(d-reach):Infinity),best=Math.min(...off);
 const pool=off.flatMap((d,i)=>d===best?[i]:[]);
 return pool[(s.level*7+turn*11)%pool.length];
}
export const litSpaces=s=>s.mask.flatMap((ok,i)=>ok&&near(s.n,i,s.concept.spots[0])?[i]:[]);

/* ---- Letterpress ---- */
const onPlate=(s,color=s.concept.want)=>s.concept.spots.filter(i=>s.tiles[i]?.c===color&&loaded(s.tiles[i]));
// The element the plate holds most of. A tie stays with the one that was ahead.
export const plateReady=s=>onPlate(s).length>=s.concept.need;
function leader(s){
 const count=Array(s.colors).fill(0);
 for(const i of s.concept.spots)if(loaded(s.tiles[i]))count[s.tiles[i].c]++;
 const top=Math.max(...count);
 return count[s.concept.want]===top?s.concept.want:count.indexOf(top);
}
// Two neighbors may always trade places across the edge of the plate.
export function slidesIn(s,a,b){
 const {spots}=s.concept;
 return left(s)>0&&spots.includes(a)!==spots.includes(b)&&!!s.tiles[a]&&!!s.tiles[b]&&s.tiles[a].c!==s.tiles[b].c&&!s.tiles[a].p&&!s.tiles[b].p;
}

/* ---- Setting the marks ---- */
// `tier` runs from 0 on the teaching board to 4 late in the volume. `size` counts
// plates, letters, lamps or pages.
export function attachPress(s,id,tier=0,size=0){
 const salt=Math.floor(s.level/10)+s.level,n=s.n,mid=(n>>1)*(n+1),c={id,spots:[mid]};
 let total=Math.max(size,2);
 if(id==='roller'){
  const reach=[2,2,2,3,3][tier],rows=[n>>1,(n>>1)-1,(n>>1)+1];
  c.spots=layTrack(s,reach,rows[tier?salt%3:0]);
  c.at=c.spots.findIndex(i=>i%n===n>>1);c.count=[0,0];c.rolled=true;
  const ends=[0,c.spots.length-1];
  c.plates=(salt%2?ends.reverse():ends).slice(0,tier?2:1);c.more=total-c.plates.length;
 }else if(id==='headline'){
  total=Math.max(5,Math.min(20,total));
  c.spots=[];c.words=headlines[total-5][salt%3];c.need=setType(s.level,total,tier);c.last=-1;
 }else if(id==='lantern'){
  c.reach=[3,3,4,5,6][tier];c.lamp=nextLamp(s,mid,c.reach,0);c.last=1;
 }else{
  c.spots=[-1,0,1].flatMap(r=>[-1,0,1].map(x=>mid+r*n+x));c.need=4;c.want=salt%s.colors;
 }
 s.concept=c;s.goals=[{kind:'concept',total,done:0}];
}
// Once the pieces have landed, see which element is ahead on the plate.
export function settlePress(s){if(s.concept.id==='plate')s.concept.want=leader(s)}

/* ---- Playing a move ---- */
export function startPress(s){
 const c=s.concept;
 // A tool spends no move, so what it clears is added to the next one.
 if(c.id==='roller'&&c.rolled){c.count=[0,0];c.rolled=false}
}
export function hitPress(s,set,direct,chain){
 const c=s.concept,g=s.goals[0];
 if(g.done===g.total)return;
 if(c.id==='roller'){
  // A belt can set off another clear after the roller has gone. The tally on show stays the one that moved it.
  if(c.rolled)return;
  const mid=c.spots[c.at]%s.n;
  for(const i of set)if(loaded(s.tiles[i])&&i%s.n!==mid)c.count[i%s.n<mid?0:1]++;
 }else if(c.id==='headline'){
  // One letter for each move, set by what the player did and not by what fell after.
  if(chain>1)return;
  c.last=typeOf(direct);
  if(c.last!==wantedType(s))return;
  g.done++;c.last=-1;
  const word=wordAt(c,g.done-1);
  if(word.end===g.done-1)note(s,[],g.done===g.total?'Hot off the press!':word.text+'!');
 }else if(c.id==='lantern'&&chain===1){
  const from=c.spots[0],lit=litSpaces(s),steps=walk(s);
  c.last=0;
  if(![...set].some(i=>lit.includes(i)))return;
  c.last=1;
  const to=[...set].reduce((a,b)=>steps[b]<steps[a]?b:a,from);
  if(to===from)return;
  c.spots[0]=to;c.last=2;
  if(to!==c.lamp)return s.events.push({type:'slide',indices:[from,to],detail:''});
  g.done++;note(s,[to],g.done===g.total?'Every lamp lit!':'Lamp lit!');
  if(left(s))c.lamp=nextLamp(s,to,c.reach,g.done);
 }
}
export function advancePress(s){
 const c=s.concept,g=s.goals[0];
 if(c.id!=='roller'||!left(s))return;
 c.rolled=true;
 const from=c.at,to=Math.max(0,Math.min(c.spots.length-1,from+heading(c)));
 if(to===from)return;
 c.at=to;s.events.push({type:'cart',indices:[c.spots[from],c.spots[to]],detail:''});
 const k=c.plates.indexOf(to);
 if(k<0)return;
 g.done++;c.plates.splice(k,1);note(s,[c.spots[to]],g.done===g.total?'Every plate inked!':'Plate inked!');
 const next=c.more?nextPlate(s):null;
 if(next!==null){c.plates.push(next);c.more--}
}
// The pieces a full plate prints once everything has landed, or null.
export function stampPress(s){
 const c=s.concept,g=s.goals[0];
 if(c.id!=='plate'||!left(s))return null;
 c.want=leader(s);
 const set=onPlate(s);
 if(set.length<c.need)return null;
 g.done++;note(s,set,g.done===g.total?'Last page printed!':'Page printed!');
 return set;
}

/* ---- Help ---- */
// Spaces worth hitting next. Airplanes and cranes aim here too.
export function pressAims(s){
 const c=s.concept;
 if(!left(s))return [];
 return c.id==='lantern'?[c.lamp]:c.id==='plate'?c.spots.filter(i=>loaded(s.tiles[i])&&s.tiles[i].c!==c.want):[];
}
// How close the next piece of work is, for choosing between two useful hints.
export function pressProgress(s){
 const c=s.concept;
 if(!left(s))return 0;
 if(c.id==='roller')return -Math.min(...c.plates.map(k=>Math.abs(k-c.at)));
 if(c.id==='lantern')return -walk(s)[c.spots[0]];
 if(c.id==='plate')return onPlate(s).length;
 // Keep a power for each gold letter that is coming up.
 const gold=[...c.need.slice(s.goals[0].done,s.goals[0].done+4)].filter(x=>x==='2').length;
 return Math.min(gold,s.tiles.filter(t=>t?.p).length)/2;
}
const elements=['flame','drop','bolt','leaf','moon','swirl'],many=['flames','drops','bolts','leaves','moons','swirls'];
// The word being set: its text and where it starts and ends in the line.
function wordAt(c,k){
 let start=0;
 for(const text of c.words.split(' ')){
  if(k<start+text.length)return {text,start,end:start+text.length-1};
  start+=text.length;
 }
}
const types=['small letter','capital','gold letter'];
export const pressNoun=s=>({roller:'Plate',headline:'Letter',lantern:'Lamp',plate:'Page'})[s.concept.id]+(left(s)===1?'':'s');
export function pressText(s){
 const c=s.concept,n=s.goals[0].total;
 return c.id==='roller'?'Roll ink onto '+plural(n,'plate'):c.id==='headline'?'Set the headline. '+n+' letters':
  c.id==='lantern'?'Light '+plural(n,'lamp'):'Print '+plural(n,'page')+'. '+c.need+' of one element each';
}
export function pressStatus(s){
 const c=s.concept,{done,total}=s.goals[0];
 if(done===total)return {roller:'Every plate inked!',headline:'Headline set!',lantern:'Every lamp lit!',plate:'Pages printed!'}[c.id];
 // One short line. A second one would push the board down in the middle of a game.
 const text=c.id==='roller'?done+' / '+total+(c.rolled&&s.turn?' · '+(heading(c)?'Rolled '+(heading(c)<0?'left':'right'):'Stayed put'):' plates inked'):
  c.id==='headline'?['Match three','Match four','Fire a power'][wantedType(s)]+' · '+done+' / '+total:
  c.id==='lantern'?done+' / '+total+(c.last?' lamps lit':' · In the dark'):
  done+' / '+total+(plateReady(s)?' · Plate ready':' pages printed');
 return s.status==='lost'?'Out of moves · '+done+' / '+total:text;
}
const place=(s,i)=>'row '+(row(s.n,i)+1)+', column '+(i%s.n+1);
// Spoken after every move. A moving mark needs its new position.
export function pressSpoken(s){
 const c=s.concept;
 if(!left(s))return '';
 if(c.id==='roller')return ' The roller is at '+place(s,c.spots[c.at])+'. '+c.plates.map(k=>'A plate is '+plural(Math.abs(k-c.at),'space')+' '+(k<c.at?'left':'right')+'.').join(' ');
 if(c.id==='headline')return ' Next is '+c.words.replaceAll(' ','')[s.goals[0].done]+', a '+types[wantedType(s)]+'.';
 if(c.id==='lantern')return ' Smudge is at '+place(s,c.spots[0])+', '+plural(walk(s)[c.spots[0]],'step')+' from the lamp at '+place(s,c.lamp)+'.';
 return ' The plate holds '+onPlate(s).length+' '+many[c.want]+'.';
}

// Where to look instead, for a swap that lined nothing up.
export function pressNudge(s){
 const c=s.concept;
 if(!left(s))return '';
 if(c.id==='roller'){const k=c.plates.reduce((a,b)=>Math.abs(b-c.at)<Math.abs(a-c.at)?b:a);return 'Look for three in a row '+(k<c.at?'left':'right')+' of the roller.'}
 if(c.id==='headline')return ['Three in a row sets the next letter.','Four in a row sets the next letter.','Firing a power sets the next letter.'][wantedType(s)];
 return c.id==='lantern'?'Look for three in a row that touches the light.':'Only swaps across the edge of the plate work without a match.';
}

/* ---- Marks ---- */
const svg=(body,box='0 0 24 24')=>'<svg viewBox="'+box+'" aria-hidden="true">'+body+'</svg>';
const roller=svg('<path d="M12 15v3" stroke="#4b2a1c" stroke-width="2.4"/><rect x="9.6" y="16.6" width="4.8" height="6.4" rx="2" fill="#d8382c" stroke="#4b2a1c" stroke-width="1.4"/><path d="M20.5 7.5h1.6V15H12" fill="none" stroke="#4b2a1c" stroke-width="2"/><rect x="2" y="2.5" width="18.5" height="9.6" rx="3" fill="#2b56b8" stroke="#1a1430" stroke-width="1.6"/><path d="M4.6 5.2h12" stroke="#8fb4ff" stroke-width="2" stroke-linecap="round"/>');
const dry=svg('<path d="M3 4h18v16H3z" fill="#f4c24d" stroke="#4b2a1c" stroke-width="1.7" stroke-linejoin="round"/><path d="M8 16.5L12 7l4 9.5M9.4 13.4h5.2" fill="none" stroke="#4b2a1c" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>');
// Smudge at tile size: eyes, cap and lamp. The drawing in the pop-ups turns to mud this small.
export const smudge=svg('<path d="M15.5 9.5q3-.5 4 1.5" fill="none" stroke="#1d1838" stroke-width="2" stroke-linecap="round"/><path d="M2.5 16Q1 8 6.5 5.4 8 2.8 9.7 5 15 5 15.8 11q.9 4.3-1.3 7.2-2 2.3-4.3 1.3-1.7 1.9-3.7.3Q3.3 19.8 2.5 16z" fill="#1d1838" stroke="#8fb4ff" stroke-width="1"/><path d="M3 8.3Q4 3 9.6 2.9 14.8 3.1 15.2 7l2.4 1.3-.7 1Q10 6.8 3 8.300z" fill="#e0b878" stroke="#4b2a1c" stroke-width="1" stroke-linejoin="round"/><circle cx="6.8" cy="10.8" r="2.3" fill="#fff"/><circle cx="12" cy="10.8" r="2.3" fill="#fff"/><circle cx="7.5" cy="11" r="1.1" fill="#1d1838"/><circle cx="12.7" cy="11" r="1.1" fill="#1d1838"/><path d="M7.8 15q1.8 1.6 3.6 0" fill="none" stroke="#fff" stroke-width="1.3" stroke-linecap="round"/><path d="M17.5 12h4.600l1 6.800h-6.600z" fill="#ffd34d" stroke="#4b2a1c" stroke-width="1.3" stroke-linejoin="round"/>');
const lamp=svg('<path d="M12 12v9M8 21.5h8" stroke="#4b2a1c" stroke-width="2.2" stroke-linecap="round"/><path d="M7 3h10l2.5 9.500h-15z" fill="#b9a9c9" stroke="#4b2a1c" stroke-width="1.6" stroke-linejoin="round"/><path d="M9.5 6l-.9 3.6" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>');
const inks=['#ff5e47','#3fbaff','#ffce18','#83d93f','#b17aff','#fff4db'];
const glyphs=['M12 2q6 6 6 12a6 6 0 0 1-12 0q0-3 2-5 1 3 3 3 2-5 1-10z','M12 2q7 8 7 13a7 7 0 0 1-14 0q0-5 7-13z','M14 1 5 14h6l-2 9 10-13h-6z','M4 20Q3 5 20 4q1 16-13 15l-3 3z','M15 2a10 10 0 1 0 7 14A9 9 0 0 1 15 2z','M12 12a3 3 0 1 1 3 3 6 6 0 1 1 5-6 9 9 0 1 1-9-7'];
const glyph=c=>svg('<path d="'+glyphs[c]+'" fill="'+(c===5?'none':inks[c])+'" stroke="'+(c===5?'#5f7f9e':'#3a1b20')+'" stroke-width="'+(c===5?3:1.5)+'" stroke-linejoin="round" stroke-linecap="round"/>');
const mark=(cls,label,body)=>'<span role="img" aria-label="'+label+'" class="concept-mark press '+cls+'">'+body+'</span>';
const tab=body=>'<span class="punch-tab">'+body+'</span>';
export function pressMarks(s,i){
 if(!isPress(s))return '';
 const c=s.concept,n=s.n,finished=!left(s);
 if(c.id==='roller'){
  const k=c.spots.indexOf(i);
  if(k<0)return '';
  if(k===c.at)return mark(finished?'punched':'roller','Ink roller',tab(finished?'✓':roller));
  if(finished)return '';
  if(c.plates.includes(k))return mark('inkplate','Dry plate',tab(dry));
  return mark('track','Roller track',(k?'<i class="rail-l"></i>':'')+(k<c.spots.length-1?'<i class="rail-r"></i>':''));
 }
 if(c.id==='lantern'){
  if(i===c.spots[0])return mark(finished?'punched':'smudge','Smudge with the lantern',tab(finished?'✓':smudge));
  if(finished)return '';
  const lit=near(n,i,c.spots[0]);
  if(i===c.lamp)return mark('lamp'+(lit?' lit':''),'Lamp to light',tab(lamp));
  return lit?mark('lit','In the light',''):'';
 }
 if(c.id==='plate'){
  const k=c.spots.indexOf(i);
  if(k<0)return '';
  const edge=(k<3?' t':'')+(k>5?' b':'')+(k%3?'':' l')+(k%3===2?' r':''),on=!finished&&s.tiles[i]?.c===c.want;
  return mark('bed'+edge+(on?' on':''),on?'On the plate, leave it here':'Printing plate',(on?'<span class="bed-ring"></span>':'')+(k===1&&!finished?'<span class="bed-tag">'+glyph(c.want)+'<b>'+onPlate(s).length+'/'+c.need+'</b></span>':''));
 }
 return '';
}
// The word on the composing stick, for the goal panel and the lesson card.
export function pressStrip(s){
 const c=s?.concept;
 if(c?.id!=='headline')return '';
 const {done,total}=s.goals[0],{text,start}=wordAt(c,Math.min(done,total-1));
 return '<span class="press-strip" role="img" aria-label="'+pressStatus(s)+'">'+[...text].map((x,k)=>{
  const at=start+k,type=+c.need[at];
  return '<i class="type-'+type+(at<done?' set':at===done?' now':'')+'">'+(type?x:x.toLowerCase())+'</i>';
 }).join('')+'</span>';
}
// The space that stands for the rule on a goal card.
export function pressIcon(s){
 const c=s.concept;
 return c.id==='roller'?c.spots[c.at]:c.id==='plate'?Math.max(0,s.tiles.findIndex(t=>t?.c===c.want)):c.id==='lantern'?c.spots[0]:0;
}
// Nine spaces that show the whole rule on a lesson card.
export function pressWindow(s){
 const c=s.concept,n=s.n,clamp=x=>Math.max(1,Math.min(n-2,x));
 const middle=c.id==='roller'?c.spots[Math.round((c.at+c.plates[0])/2)]:c.id==='lantern'?c.spots[0]:c.spots[4]??n*n>>1;
 const y=clamp(row(n,middle)),x=clamp(middle%n);
 return [-1,0,1].flatMap(r=>[-1,0,1].map(k=>(y+r)*n+x+k));
}

/* ---- Saved boards ---- */
// True only for a state this module could have produced.
export function validPress(b){
 const c=b.concept,g=b.goals[0],size=b.n*b.n;
 const keys={roller:'id spots at count rolled plates more',headline:'id spots words need last',lantern:'id spots reach lamp last',plate:'id spots need want'}[c?.id];
 const int=(x,lo,hi)=>Number.isSafeInteger(x)&&x>=lo&&x<=hi;
 const list=(x,lo,hi,ok)=>Array.isArray(x)&&x.length>=lo&&x.length<=hi&&x.every(ok)&&new Set(x).size===x.length;
 const cell=i=>int(i,0,size-1)&&b.mask[i]===true;
 if(!keys||Object.keys(c).sort().join(' ')!==keys.split(' ').sort().join(' ')||!int(g.total,1,24))return false;
 if(c.id==='headline')return list(c.spots,0,0,cell)&&typeof c.words==='string'&&/^[A-Z]+( [A-Z]+)*$/.test(c.words)&&c.words.replaceAll(' ','').length===g.total&&
  typeof c.need==='string'&&/^[012]+$/.test(c.need)&&c.need.length===g.total&&int(c.last,-1,2);
 if(c.id==='roller')return list(c.spots,3,b.n,cell)&&c.spots.every((i,k)=>!k||i===c.spots[k-1]+1&&i%b.n)&&int(c.at,0,c.spots.length-1)&&
  Array.isArray(c.count)&&c.count.length===2&&c.count.every(x=>int(x,0,100000))&&typeof c.rolled==='boolean'&&
  list(c.plates,0,2,k=>int(k,0,c.spots.length-1)&&k!==c.at)&&int(c.more,0,20)&&g.done+c.plates.length+c.more===g.total;
 if(c.id==='lantern')return list(c.spots,1,1,cell)&&cell(c.lamp)&&int(c.reach,1,8)&&int(c.last,0,2)&&walk(b)[c.spots[0]]<Infinity&&(c.spots[0]!==c.lamp)===(g.done<g.total);
 return list(c.spots,9,9,cell)&&c.spots.every((i,k)=>i===c.spots[0]+Math.floor(k/3)*b.n+k%3)&&c.spots[0]%b.n<=b.n-3&&c.need===4&&int(c.want,0,b.colors-1);
}
