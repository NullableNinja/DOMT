// Rescue: where it stands, its board that never refills, its count, the cabinet, its prize and its save.
// OLD=/path/to/an/older/dist node rescue-test.mjs also asks that version to read the saves of this one.
import assert from 'node:assert/strict';
import {SCENES,sceneOf,fitClock,spareClock,TENTHS,RELIEF,reliefAt,passes,tight,BREATHS,STEPS,TOTAL,STOCK,HEAD,PRIZE,PIECES,rescueStage,rescueHere,rescueBoard,isRescue,clocked,nearness,triesOf,opened,stockOf,drains,bestOf,timeUp,fileRescue,playRescue,lineOf,afterRescueMove} from './dist/rescue.mjs';
import {kindAt} from './dist/stage-kinds.mjs';
import {rushStage} from './dist/rush.mjs';
import {rescueIntro,rescueResult,roomMarkup} from './dist/rescue-ui.mjs';
import {bonusBoard,CAMPAIGN_BONUSES} from './dist/bonus.mjs';
import {stampDetail,stampArt} from './dist/album.mjs';
import {findMatches,legalMoves,runsDry,move,copy} from './dist/engine.mjs';
import {prepPath,nextStop,skipStop} from './dist/stops.mjs';
import {stageOffer} from './dist/side-stage.mjs';
import {stopsHTML} from './dist/map.mjs';
import {prepSchedule} from './dist/schedule.mjs';
import {init} from './dist/progress.mjs';
import {prepBenefits} from './dist/benefits.mjs';
import {prepareExtras} from './dist/overtime.mjs';
import {bounds} from './dist/pieces.mjs';
import {encodeSave,readSave} from './dist/transfer.mjs';
import {PLAYERS,game} from './rescue-report.mjs';
const save=(level,x={})=>{const s={version:2,coins:300,highest:level,stars:Object.fromEntries(Array.from({length:level-1},(_,i)=>[i+1,3])),streak:0,companions:{0:1},equipped:0,boosts:{cut:0,cross:0,prism:0},
 settings:{theme:'dark',music:true,sound:true,motion:true,musicVolume:40,soundVolume:70},mode:'journey',journey:null,seen:{},certified:{},finds:{},records:{},stamps:{},schedule:{open:{}},path:{from:1,skip:0,world:Math.floor((level-1)/10)},...x};
 init(s);prepareExtras(s);prepBenefits(s);prepSchedule(s);prepPath(s);return s};
let seed=7;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
const any=s=>{const m=legalMoves(s);return m[Math.floor(rand()*m.length)]};
const old=process.env.OLD?await import(process.env.OLD+'/transfer.mjs'):null;
// What comes out of a file is the board that went in, and the version before reads that board too. Things learned
// since have names it does not know, with or without a rescue, so they are left out of the question.
const round=async s=>{const text=encodeSave(s),back=await readSave(new Blob([text]));if(old){const o=JSON.parse(text);o.seen={};await old.readSave(new Blob([JSON.stringify(o)]))}return back};

/* One table says what stands where. */
assert.deepEqual(Array.from({length:16},(_,i)=>i+1).filter(rescueStage),[3,7,11,15]);assert.ok(!rescueStage(10000000));
for(let n=1;n<=CAMPAIGN_BONUSES;n++){assert.equal(rushStage(n),kindAt(n)==='rush');assert.equal(rescueStage(n),kindAt(n)==='rescue');if(kindAt(n)==='quiet')assert.ok(!runsDry(bonusBoard(n)))}

/* Every board is settled and full, with and without the head start. */
for(let n=3;n<=CAMPAIGN_BONUSES;n+=4)for(const clock of [true,false])for(const tries of [0,1,2]){
 const b=rescueBoard(n,{clock,tries});
 assert.ok(isRescue(b)&&b.n===9&&!findMatches(b).length&&legalMoves(b,1).length);assert.equal(b.level,n*10);assert.equal(b.tiles.filter(Boolean).length,PIECES);
 assert.equal(clocked(b),clock);assert.equal(b.moves,clock?TENTHS:BREATHS);assert.equal(triesOf(b),tries);assert.equal(b.goals[0].done,HEAD[tries]);assert.equal(stockOf(b)*9+HEAD[tries],STOCK*9);assert.equal(nearness(b),0);assert.ok(lineOf(b));
}
assert.equal(triesOf(rescueBoard(3,{tries:9})),2);

/* Whole games: nothing falls in, the count is exact, there is always a move, and every state can be saved. */
let shakes=0,rises=0,channels=0;
for(let g=0;g<60;g++){
 const clock=g%2===0;let s=rescueBoard(3+g%5*4,{clock,tries:g%3,seed:g*911+5}),left=TENTHS;
 const first=JSON.stringify(s);
 while(s.status==='playing'){
  const m=any(s),before=JSON.stringify(s),r=playRescue(s,m.a,m.b,clock?left=Math.max(1,left-30):undefined);assert.ok(r.valid);assert.equal(JSON.stringify(s),before);
  let was=s,sum=s.goals[0].done;
  for(const f of r.frames){
   const now=f.state.tiles.filter(Boolean).length,then=was.tiles.filter(Boolean).length;
   if(f.kind==='rise'){rises++;assert.equal(stockOf(f.state),stockOf(was)-1);assert.ok(now>then)}
   else{assert.ok(now<=then,f.kind+' put pieces in');if(f.kind==='fall')sum+=opened(f.state)-opened(was)+0}
   if(f.kind==='shuffle'){shakes++;assert.deepEqual(f.state.tiles.filter(Boolean).map(t=>t.c).sort(),was.tiles.filter(Boolean).map(t=>t.c).sort())}
   if(f.kind!=='clear'&&f.kind!=='swap')for(let c=0;c<9;c++)for(let r=3;r<9;r++)assert.ok(f.state.mask[r*9+c]||!f.state.mask[(r-1)*9+c],'a gap under a piece');
   was=f.state;
  }
  const n=r.state;if(drains(n).length){channels++;for(const c of drains(s))assert.ok(drains(n).includes(c),'a drain closed')}
  if(n.status==='playing'){assert.equal(n.goals[0].done,sum+drains(n).length);assert.ok(legalMoves(n,1).length&&!findMatches(n).length)}
  // The same move gives the same board.
  assert.equal(JSON.stringify(playRescue(s,m.a,m.b,clock?left:undefined).state),JSON.stringify(n));
  s=n;if(clock)left=s.moves;
  if(s.status==='playing'&&g<12){const file=save(36,{mode:'bonus',bonus:{...copy(s),introduced:true}}),back=await round(file);assert.deepEqual(back.bonus.tiles,s.tiles);assert.deepEqual(back.bonus.mask,s.mask);assert.deepEqual([stockOf(back.bonus),back.bonus.moves,back.bonus.goals[0].done],[stockOf(s),s.moves,s.goals[0].done]);assert.ok(isRescue(back.bonus))}
 }
 assert.equal(s.status,'won');assert.deepEqual(bounds(s),{left:0,right:8,top:2,bottom:8});assert.notEqual(JSON.stringify(s),first);
}
assert.ok(shakes&&rises&&channels);

/* A board so empty that no order helps gets a power instead of a dead end. */
{const s=rescueBoard(3);s.cargoStarts=[0];s.tiles=s.tiles.map(()=>null);s.mask=s.mask.map(()=>false);
 [[72,0],[73,0],[74,1],[75,0],[76,2],[77,3]].forEach(([i,c])=>{s.mask[i]=true;s.tiles[i]={c,p:null}});
 const r=playRescue(s,74,75);assert.ok(r.valid);assert.ok(r.state.tiles.some(t=>t?.p)&&legalMoves(r.state,1).length)}

/* The cabinet comes nearer with time, goes back after a good match, and arrives only when it is over. */
{const s=rescueBoard(3);let last=0;for(let t=TENTHS;t>0;t--){s.moves=t;const n=nearness(s);assert.ok(n>=last&&n-last<=2&&n<STEPS);last=n}assert.equal(last,STEPS-1);
 s.moves=300;const near=nearness(s);let good=null;for(const m of legalMoves(s)){const r=playRescue(s,m.a,m.b,300);if(r.news.good){good=r;break}}assert.ok(good.state.moves>300&&nearness(good.state)<=near);
 const c=rescueBoard(3,{clock:false});c.moves=BREATHS-3;assert.equal(nearness(c),1);c.moves=BREATHS-6;assert.equal(nearness(c),2);
 assert.equal(afterRescueMove(s,s,[]),null);
 assert.ok(timeUp(s));assert.equal(s.status,'lost');assert.equal(nearness(s),STEPS);assert.ok(!timeUp(s));
 // Too late costs nothing and pays nothing.
 const file=save(36,{mode:'bonus',bonus:s}),coins=file.coins;assert.ok(fileRescue(file,s));assert.equal(file.coins,coins);assert.deepEqual(file.stamps,{});await round(file);
 assert.match(rescueResult(s,file,'Level 36'),/Once more, with a head start[^]*Level 36/)}

/* The prize: once, and the same for everybody. */
for(const clock of [true,false]){
 const s=rescueBoard(3,{clock});Object.assign(s,{status:'won',moves:clock?412:20,turn:20});s.goals[0].done=TOTAL;
 const file=save(36,{mode:'bonus',bonus:s}),coins=file.coins;assert.ok(fileRescue(file,s));assert.equal(s.reward,PRIZE);assert.equal(file.coins,coins+PRIZE);assert.equal(bestOf(file,3).seconds,clock?41:38);assert.ok(!fileRescue(file,s));
 const back=await round(file);assert.equal(back.stamps[3],file.stamps[3]);
 const again=rescueBoard(3);Object.assign(again,{status:'won',moves:600});again.goals[0].done=TOTAL;assert.ok(fileRescue(file,again));assert.equal(again.reward,0);assert.equal(file.coins,coins+PRIZE);assert.equal(bestOf(file,3).seconds,60);
 assert.ok(rescueHere(file,3));assert.match(stampDetail(file,3),/60 seconds to spare/);assert.match(rescueResult(s,file,''),/Memo is free!/);
}

/* Who won the quiet stage keeps it, and one that is half played goes on. */
{const won=save(36,{stamps:{3:1480}});assert.ok(!rescueHere(won,3));assert.equal(bestOf(won,3),null);assert.match(stampDetail(won,3),/Best score · 1,480/);assert.ok(rescueHere(won,7));
 const quiet=bonusBoard(3);quiet.turn=2;const half=save(36,{bonus:quiet});assert.ok(!rescueHere(half,3));
 const untouched=save(36,{bonus:bonusBoard(3)});assert.ok(rescueHere(untouched,3));}
/* On the way: offered after level 35, and never in the way. */
{const s=save(36),x=nextStop(s);assert.equal(x.kind,'bonus');assert.equal(x.id,3);assert.ok(x.rescue&&!x.rush);assert.match(stageOffer(x),/Help Memo!/);assert.match(stopsHTML(s,3,()=>''),/RESCUE/);skipStop(s);assert.equal(nextStop(s).kind,'level');
 assert.ok(nextStop(save(46)).rush);assert.ok(!nextStop(save(16)).rush&&!nextStop(save(16)).rescue)}
assert.ok(stampArt(3,812).includes('postage'));
for(const s of [rescueBoard(3),rescueBoard(3,{clock:false}),rescueBoard(3,{tries:1})]){assert.match(rescueIntro(s),/Help Memo!/);assert.match(roomMarkup(s),/rs-cabinet/)}

/* Two rooms take turns, and everybody in them has everything to say. */
assert.deepEqual([3,7,11,15].map(n=>sceneOf(n).id),['mail','wash','mail','wash']);
for(const t of SCENES)for(const k of ['name','friend','help','free','stuck','runs','cry','late'])assert.ok(t[k],t.id+' '+k);
for(const t of SCENES)assert.equal(new Set(Array.from({length:10},(_,i)=>3+4*i).filter(n=>sceneOf(n)===t).map(n=>lineOf({bonus:n}))).size,5,t.id);
{const s=rescueBoard(7);assert.match(rescueIntro(s),/Help the Sock Collector![^]*let the foam run out/);assert.match(roomMarkup(s),/rs-in-wash/);assert.doesNotMatch(roomMarkup(s)+rescueIntro(s),/undefined/);s.status='lost';assert.match(rescueResult(s,save(76),''),/Just a little dizzy/);s.status='won';assert.match(rescueResult(s,save(76),''),/All clean![^]*Everybody will hear about this/)}

/* Every sound it asks for is one the game can make. A wrong name is silent and says nothing. */
{const {readFileSync}=await import('node:fs'),read=f=>readFileSync(new URL('./dist/'+f,import.meta.url),'utf8');
 const table=/RESCUE_SOUNDS=(\{[^}]*\})/.exec(read('app.mjs'))[1],cues=new Set([...read('audio.mjs').matchAll(/case '(\w+)':/g)].map(m=>m[1]));
 const names=new Map([...table.matchAll(/(\w+):\['(\w+)'/g)].map(m=>[m[1],m[2]]));assert.ok(names.size>=7);
 for(const [k,name] of names)assert.ok(cues.has(name),k+' asks for '+name);
 const asked=[...read('rescue-ui.mjs').matchAll(/host\.sound\(([^)]*)\)/g)].flatMap(m=>[...m[1].matchAll(/'(\w+)'/g)].map(x=>x[1]));assert.ok(asked.length>=7);
 for(const k of asked)assert.ok(names.has(k),'no sound for '+k)}

/* Time given back: little while the cabinet is far, much at the last moment, and never more for a smaller match. */
for(const size of [0,1,2]){let last=1e9;for(let left=0;left<=TENTHS;left+=10){const r=reliefAt(left,size);assert.ok(r<=last&&r>=0);if(size)assert.ok(r>=reliefAt(left,size-1));last=r}assert.equal(reliefAt(TENTHS,size),RELIEF.far[size]);assert.equal(reliefAt(0,size),RELIEF.near[size])}
/* A board half played under the old three minutes opens with a full clock, and one within the time as it was. */
{const s=rescueBoard(3);s.turn=4;for(const [had,gets] of [[1800,TENTHS],[1630,TENTHS],[TENTHS,TENTHS],[410,410]]){s.moves=had;const back=await round(save(36,{mode:'bonus',bonus:{...copy(s),introduced:true}}));fitClock(back.bonus);assert.equal(back.bonus.moves,gets);assert.ok(nearness(back.bonus)>=0&&nearness(back.bonus)<STEPS);assert.match(rescueIntro(back.bonus),gets===TENTHS?/1:10 left/:/0:41 left/);
  const m=any(back.bonus),r=playRescue(back.bonus,m.a,m.b);assert.ok(r.valid&&r.state.moves<=TENTHS)}
 const calm=rescueBoard(3,{clock:false});assert.equal(fitClock(calm).moves,BREATHS)}
/* After the second loss the way without the clock comes first. Never for somebody who already plays that way. */
{const sheet=(tries,clock=true)=>{const s=rescueBoard(3,{tries,clock});s.moves=0;s.status='lost';return rescueResult(s,save(36),'Level 36')},first=html=>/class="primary" data-action="([\w-]+)"/.exec(html)[1];
 assert.equal(first(sheet(0)),'retry');assert.equal(first(sheet(1)),'rescue-calm');assert.equal(first(sheet(2)),'rescue-calm');assert.match(sheet(1),/data-action="retry"/);assert.equal(first(sheet(1,false)),'retry');assert.ok(!spareClock(rescueBoard(3,{tries:1})))}
/* "So close!" only when it was: a quarter or less to go. */
for(const [left,says] of [[101,'Good try!'],[27,'Good try!'],[26,'So close!'],[1,'So close!']]){const s=rescueBoard(3);s.goals[0].done=TOTAL-left;s.moves=0;s.status='lost';const html=rescueResult(s,save(36),'');assert.ok(html.includes(says)&&!html.includes(says==='So close!'?'Good try!':'So close!'),left+' left')}
/* That the clock slows down is said once to each player, and never where nothing can be kept. */
{const {clockFor,firstSlow}=await import('./dist/rush-ui.mjs'),box=new Map(),was=globalThis.localStorage,use=x=>Object.defineProperty(globalThis,'localStorage',{value:x,configurable:true});
 use({getItem:k=>box.get(k)??null,setItem:(k,v)=>box.set(k,v)});clockFor('a');assert.ok(firstSlow()&&!firstSlow()&&!firstSlow());clockFor('b');assert.ok(firstSlow()&&!firstSlow());clockFor('a');assert.ok(!firstSlow());
 use({getItem(){throw Error('blocked')},setItem(){throw Error('blocked')}});assert.ok(!firstSlow());use({getItem:()=>null,setItem(){}});assert.ok(!firstSlow());use(was)}
/* Whoever looks around for long is helped: after four seconds the clock runs at a quarter, however it is cut up. */
assert.equal(passes(0,3000),3000);assert.equal(passes(0,8000),5000);assert.equal(passes(5000,4000),1000);
{let sum=0;for(let t=0;t<9000;t+=100)sum+=passes(t,100);assert.equal(sum,passes(0,9000))}
{const s=rescueBoard(3);assert.ok(!tight(s));s.moves=Math.floor(TENTHS/3);assert.ok(tight(s))}

/* At human speeds: an ordinary player is free with 20 to 40 seconds left, a child of six at the first try nearly
   always and at the second for sure, and nobody is in the last third within the first half minute. */
const halfway=a=>a.sort((x,y)=>x-y)[a.length>>1],rows=rescueStages(PLAYERS);
function rescueStages(list){const out={};for(const [who,make,every] of list)out[who]=[0,1].map(tries=>Array.from({length:100},(_,k)=>game(make,every,k*7907+11,{tries,n:k%2?7:3})));return out}
const won=g=>g.filter(x=>x.won).length/g.length;
for(const [who,[first,second]] of Object.entries(rows)){const a=won(first),turns=first.reduce((n,g)=>n+g.turns,0)/first.length;
 console.log(who.padEnd(16),'first',a,'second',won(second),'left',halfway(first.filter(g=>g.won).map(g=>g.left))/10);
 assert.ok(turns>=12&&turns<=26,who+' '+turns);assert.ok(first.every(g=>g.early>TENTHS/3),who+' is in danger too early')}
{const left=halfway(rows.ordinary[0].map(g=>g.left))/10;assert.ok(left>=20&&left<=40,'ordinary '+left);assert.ok(won(rows.ordinary[0])>=.98&&won(rows.unhurried[0])>=.97)}
{const [a,b]=rows['child of six'].map(won);assert.ok(a>=.85,'child '+a);assert.ok(1-(1-a)*(1-b)>=.97)}
/* Without the clock it stays as gentle as it was. */
for(const [who,make,every] of PLAYERS)assert.ok(Array.from({length:40},(_,k)=>game(make,every,k*7907+11,{clock:false})).every(g=>g.won),who);
console.log('Rescue test passed: '+shakes+' shakes, '+rises+' rows from below'+(old?', read by the older version too':''));
