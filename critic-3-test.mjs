// The third critic's round: what comes round again after level 300, and who stands there.
import assert from 'node:assert/strict';
import {makeLevel,move,suggest,BOSSES} from './dist/engine.mjs';
import {CAMPAIGN} from './dist/level-catalog.mjs';
import {BIG} from './dist/big-bosses.mjs';
import {mateOf,ORDER,seatOf,bossAt,guardian,whoAt,caseOf} from './dist/boss-order.mjs';
import {styleOf} from './dist/boss-aim.mjs';
import {bossFor,COMP} from './dist/office.mjs';
import {onDuty,skillOf,skillTold} from './dist/crew.mjs';
import {staffLevels} from './dist/arrivals.mjs';
import {CHAPTERS} from './dist/progress.mjs';
import {pictureOf,SPOTS} from './dist/pictures.mjs';
import {lookOf} from './dist/lights.mjs';
import {worldStyle,pageImage} from './dist/book.mjs';

/* ---- Pictures and rooms ---- */
const pics=Array.from({length:1000},(_,i)=>pictureOf(i)),last=new Map();let least=1e9;
for(let i=0;i<1000;i++){
 const p=pics[i],at=last.get(p.key);last.set(p.key,i);
 if(i<30)continue;
 if(at!==undefined){least=Math.min(least,i-at);assert(i-at>=80,'world '+(i+1)+' repeats after '+(i-at));assert(p.look,'a picture that returns has a light of its own')}
 if(p.page>300)assert(i>=p.page-p.page%100,'a later building stays a surprise');
}
for(let i=30;i<117;i++)assert.equal(pics[i].times,0,'world '+(i+1)+' shows something new');
for(let i=0;i<30;i++){assert(!pics[i].look&&!pics[i].flip&&!pics[i].page);assert(!worldStyle(i).includes('--room'))}
assert.equal(pageImage(0,10),pageImage(7,10).replace('World','World').replace(/aria-label="[^"]*"/,pageImage(0,10).match(/aria-label="[^"]*"/)[0]),'worlds 1 to 30 are as they were');
for(const [x,y,w] of Object.values(SPOTS))assert(x>=0&&x+w<=960&&y+w*.6<=1440);
for(let f=6;f<200;f++){const a=lookOf(f*5),b=lookOf(f*5+5);assert.notEqual(a.room,b.room);assert.notEqual(a.name,b.name)}
{const rooms=new Map();for(let f=6;f<200;f++){const x=lookOf(f*5),k=[x.room,x.name,x.flip].join();if(rooms.has(k))assert(f-rooms.get(k)>=42,'the same room in the same light after '+(f-rooms.get(k)));rooms.set(k,f)}}
console.log('pictures ok, shortest return',least,'worlds');

/* ---- Bosses ---- */
const face=l=>BOSSES[bossAt(l)].sprite,ordinary=l=>l%50&&!BOSSES[seatOf(l)].rival;
for(const [l,who] of Object.entries(ORDER)){
 assert(ordinary(+l)&&l>300&&l<1000);assert(!BOSSES[who].rival);
 assert.equal(styleOf(BOSSES[who].sprite),styleOf(BOSSES[seatOf(l)].sprite),l+' aims as the board was tuned');
}
for(const [who,l] of Object.entries(staffLevels))if(l)assert.equal(BOSSES[bossAt(l)].recruit,+who,'level '+l+' still brings '+COMP[who].name);
for(let l=310;l<=600;l+=10)if(ordinary(l)&&!Object.values(staffLevels).includes(l))assert.notEqual(face(l),face(l-300),l+' copies '+(l-300));
for(let l=300;l<=1000;l+=50)for(const near of [l-10,l+10])if(near>300&&near<1000)assert.notEqual(face(near),face(l),near+' is next to '+l);
for(let l=310;l<1000;l+=10)for(let k=10;k<=30;k+=10)if(face(l)!==24)assert.notEqual(face(l),face(l-k));
assert(!Object.entries(staffLevels).some(([who,l])=>l<=310&&+who===face(310)),'310 is nobody the player hired');
// The same board, move for move.
const bare=b=>{const {boss,tactic,lastEvent,events,...rest}=b;return JSON.stringify(rest)};
for(const l of Object.keys(ORDER).map(Number)){
 const now=makeLevel(l),old=structuredClone(now);old.boss=seatOf(l);delete old.tactic;if(CAMPAIGN[l-1].tactic)old.tactic={...CAMPAIGN[l-1].tactic};
 let a=now,b=old;
 for(let t=0;t<14&&a.status==='playing';t++){const m=suggest(a);if(!m)break;const x=move(a,m.a,m.b),y=move(b,m.a,m.b);a=x.state||x;b=y.state||y;assert.equal(bare(a)===bare(b),true,'level '+l+' turn '+t+' plays differently')}
}
// Nobody fights himself, on any level, and the line is not his own either.
for(let l=10;l<=10000;l+=10)for(const who of Object.keys(COMP).map(Number).slice(1)){
 const g=guardian(l,who);assert(BIG[l]?g===bossAt(l):BOSSES[g].sprite!==who,COMP[who].name+' at '+l);
 assert.equal(styleOf(BOSSES[g].sprite),styleOf(BOSSES[bossAt(l)].sprite));
}
{
 // A big boss keeps his own fight. Pip sits beside the player, with everything the coworker brings.
 for(const l of Object.keys(BIG).map(Number)){
  const who=BOSSES[bossAt(l)].sprite,b=onDuty(makeLevel(l),who),mine=skillOf(b),other=who===1?2:1;
  assert.equal(b.boss,bossAt(l));assert.equal(mateOf(b),0,'level '+l);assert.equal(b.partner,who);
  assert.equal(mine.name,COMP[who].skill);assert.equal(mine.tool,COMP[who].tool);assert.equal(mine.cost,COMP[who].cost);
  assert(skillTold(b).text.startsWith('Pip fills in for '+COMP[who].name));assert.equal(mateOf(onDuty(makeLevel(l),other)),other);
  // A board dealt before he had a page of his own, played on or not, keeps the coworker it began with.
  for(const turn of [0,3]){const old=Object.assign(makeLevel(l),{shape:'arch',turn});if(turn)old.partner=who;else onDuty(old,who);assert.equal(mateOf(old),who);if(!turn)assert.notEqual(BOSSES[old.boss].sprite,who)}
 }
 const b=onDuty(makeLevel(610),21),f=bossFor(b);assert.notEqual(f.sprite,21);assert(f.intro.includes('Stapleton'));
 onDuty(b,1);assert.equal(b.boss,ORDER[610]);assert.equal('“'+bossFor(b).intro+'”',CHAPTERS[60].face);
 // He sat beside the player and still ranks up; the one who covered does not.
 const won=onDuty(makeLevel(610),21);won.partner=21;assert.equal(caseOf(won),bossAt(610));won.partner=1;assert.equal(caseOf(won),won.boss);
 // A board dealt before the order changed keeps its boss, its words are his own.
 const old=makeLevel(310);old.boss=seatOf(310);old.turn=3;onDuty(old,1);assert.equal(old.boss,0);assert.equal(bossFor(old).intro,BOSSES[0].intro);
 const s={highest:310,equipped:1,stars:{},journey:{...old,status:'playing'}};assert.equal(whoAt(s,310),0);assert.equal(whoAt({...s,journey:null},310),4);
}
// The story names whoever is there. Nobody who lost the place is left in the lines.
const NAMES=['Emberfold','Boximus','Hoot','Nibble','Sock Collector','Pearl','Abacus','Stapleton','Auditor','Pep','Stampede','Memo','Karen','Dusty','Shredder','Byte','Ticket','CEO'];
const nameOf=i=>NAMES.find(n=>BOSSES[i].name.includes(n));
for(const l of Object.keys(ORDER).map(Number)){
 const c=CHAPTERS[l/10-1],text=[c.intro,c.third,c.sixth,c.face].join(' '),was=nameOf(seatOf(l));
 if(nameOf(ORDER[l])!==was&&!(l===370))assert(!text.includes(was),l+' still talks of '+was);
}
console.log('bosses ok');

/* ---- News that waits ---- */
{
 const {createLater,READ}=await import('./dist/later.mjs');
 const disk=new Map(),store={getItem:k=>disk.get(k)??null,setItem:(k,v)=>disk.set(k,v),removeItem:k=>disk.delete(k)};
 let now=0,jobs=[],screen='win',turn=1,seen=[],up=0,most=0;
 const pause=(f,ms)=>jobs.push([now+ms,f]),run=ms=>{const end=now+ms;for(;;){jobs.sort((a,b)=>a[0]-b[0]);if(!jobs.length||jobs[0][0]>end)break;const [t,f]=jobs.shift();now=t;f()}now=end};
 const make=()=>createLater({store,pause,clock:()=>now,stays:()=>screen!=='win',free:()=>screen==='map'||screen==='board'&&turn,
  show:x=>{seen.push(x.kind+(x.n||x.q||''));up++;most=Math.max(most,up);return {el:{remove(){up--}},ms:2500}}});
 let q=make();const goals={kind:'goals',list:[{i:0,text:'Win 2 levels',coins:30}]},rank={kind:'rank',q:5,week:40,prize:{tool:'cut'}};
 q.add(goals);q.add(rank);q.add({kind:'gems',n:5});q.add({kind:'gems',n:3});q.add({kind:'gems',n:-1});q.add({kind:'rank',q:1,week:4,prize:{coins:3}});
 run(60000);assert.deepEqual(seen,[],'nothing lies over the win');
 // The page is opened again on the win. Everything is still there.
 jobs=[];q=make();q.start();assert.equal(q.waiting,3);run(9000);assert.deepEqual(seen,[]);
 screen='map';run(600);assert.deepEqual(seen,['goals']);
 // A tap too soon: it was not read, so it comes back. So it does after a reload at that moment.
 screen='win';run(1000);assert.equal(up,0);assert.equal(q.waiting,3);
 screen='map';run(20000);assert.deepEqual(seen,['goals','goals','rank5','gems8']);assert.equal(most,1,'never two at once');assert.equal(up,0);assert.equal(disk.size,0);assert.equal(jobs.length,0,'nothing keeps looking');
 // On a board one is enough for one move, and nothing comes before the first.
 seen=[];screen='board';turn=false;q.add(goals);q.add(rank);run(9000);assert.deepEqual(seen,[]);turn='5:1';run(9000);assert.deepEqual(seen,['goals']);turn='5:2';run(9000);assert.deepEqual(seen,['goals','rank5']);assert(READ>1000);
 // A page that shows it in full has been opened: the rest still comes.
 seen=[];screen='win';q.add(goals);q.add({kind:'stamp',text:'Clocked in · 1 day · +10 coins'});q.add(rank);q.told('goals');q.told('stamp');assert.equal(make().waiting,1);screen='map';run(9000);assert.deepEqual(seen,['rank5']);assert.equal(up,0);
 disk.set('unfolded-news-v1','[{"kind":"gems","n":1e99},{"kind":"toString"},7,{"kind":"goals","list":[{}]}]');assert.equal(make().waiting,0);disk.set('unfolded-news-v1','{');assert.equal(make().waiting,0);
}
// A screen that has just come up sells nothing for half a second. Everything else can be tapped at once.
{const {createGuard,WAIT}=await import('./dist/purse-guard.mjs');let now=0;const g=createGuard(()=>now),app=(await import('node:fs')).readFileSync('dist/app.mjs','utf8');assert(!g.holds('ft-fit'));g.shown();assert(g.holds('ft-fit')&&g.holds('continue')&&!g.holds('next')&&!g.holds('map'));now=WAIT;assert(!g.holds('ft-fit'));g.shown(true);assert(g.holds('map'));now+=WAIT;assert(!g.holds('map'));assert(WAIT>=500);
 for(const a of ['ft-fit','buy','buy-ware','buy-helper','buy-kit','add-floor','buy-moves','continue','save-streak'])assert(app.includes("case '"+a+"'"),a)}
console.log('news ok');
// The slip about a finished world goes above Play, also when the cup of cocoa stands beside Play.
assert.match((await import('node:fs')).readFileSync('dist/recap.mjs','utf8'),/querySelector\('\.hm-go'\)\|\|root\.querySelector\('\.hm-play'\)/);

/* ---- Small things ---- */
{
 // Level 2 begins with what it asks for, and still makes the Airplane.
 const b=makeLevel(2),r=move(b,b.opening.a,b.opening.b).state;assert(r.goals[0].done>=4);assert.equal(r.tiles[b.opening.b].p,'plane');
 // Redline's words fit a first loss, and only the next ones start with "Again?".
 const {sceneOf,loseLine,REVIEW_LEVELS}=await import('./dist/redline-story.mjs');
 for(const l of REVIEW_LEVELS.filter(l=>l<=1000)){const x=sceneOf({...makeLevel(l)});if(!x)continue;assert.doesNotMatch(loseLine(x,1),/^Again|\|/);assert.doesNotMatch(loseLine(x,2),/\|/)}
 assert.match(loseLine(sceneOf(makeLevel(30)),2),/^Again\?/);
 // The kinds of an obstacle goal keep their order while they are cleared.
 const {kindsLeft}=await import('./dist/objectives.mjs');
 for(const l of [303,318,319,339,348,648]){const s=makeLevel(l),all=kindsLeft(s).map(k=>k.type);assert(all.length>1);
  for(const gone of all){const t=structuredClone(s);t.obstacles=t.obstacles.map(o=>o?.type===gone?null:o);assert.deepEqual(kindsLeft(t).map(k=>k.type),all.filter(k=>k!==gone))}
  const back=structuredClone(s);back.obstacles.reverse();assert.deepEqual(kindsLeft(back).map(k=>k.type),all)}
 // A long page of the weekly story waits for the Events page, and the ticket tells a rank.
 const {calm}=await import('./dist/win-row.mjs');assert(calm({mode:'journey'},{level:304}));assert(!calm({mode:'journey'},{level:40}));assert(!calm({mode:'replay'},{level:304}));
}
console.log('small things ok');
