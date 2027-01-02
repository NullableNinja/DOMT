// Bosses mark their targets one move ahead. Clearing a piece on a mark blocks that hit.
import {actsAs} from './dist/boss-order.mjs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {makeLevel,move,legalMoves,suggest,extendBoard,guardianClock,copy,BOSSES,OBSTACLES} from './dist/engine.mjs';
import {STYLES,styleOf,wordsFor,itemName,blockDamage,openMarks,validAims,chooseMarks,reachable} from './dist/boss-aim.mjs';
import {beatOf} from './dist/big-bosses.mjs';
import {bossLine,countdown,aimLine,markArt,markLabel,marksSpoken,firstMark,markRow,besideOf} from './dist/boss-marks.mjs';
import {attackText,previews,describeGoals} from './dist/objectives.mjs';
import {restPose} from './dist/boss-art.mjs';
import {bossCard} from './dist/desk.mjs';
import {init} from './dist/progress.mjs';
import {spaceRows} from './dist/guide.mjs';
import {shiftBoard} from './dist/shifts.mjs';
import {encodeSave,readSave} from './dist/transfer.mjs';
import {policy} from './play-policy.mjs';

/* ---- The rule, on real boards ---- */
const events=(r,type)=>r.frames.flatMap(f=>f.events||[]).filter(e=>e.type===type);
const campaign=[...Array.from({length:30},(_,k)=>10*(k+1)),400,730,1000,1010,1450,2000,2220,2780,3000,3330,3670,4000,4010,9990];
let strikes=0,blocks=0,foils=0,turns=0,answerable=0,shown=0;
for(const level of campaign)for(const blocksToo of [true,false]){
 let s=makeLevel(level);const bot=policy(level*7+blocksToo,{blocks:blocksToo}),label='Level '+level;
 assert.deepEqual(s.aims,[],label);
 while(s.status==='playing'){
  const m=bot.choose(s),r=move(s,m.a,m.b),next=r.state,clock=guardianClock(s),blocked=new Set(events(r,'block').flatMap(e=>e.indices));
  turns++;
  const before=JSON.stringify(s);assert.deepEqual(move(s,m.a,m.b,{record:false}).state,next,label+' must not depend on recording');assert.equal(JSON.stringify(s),before);
  assert.ok(validAims(next),label+' turn '+next.turn);
  const marks=openMarks(s).map(a=>a.i);
  for(const i of blocked)assert.ok(marks.includes(i),'Only a marked space can be blocked');
  const strike=r.frames.find(f=>f.kind==='attack');
  if(strike){
   strikes++;assert.equal(clock.remaining,1);assert.ok(s.aims.length);
   const splash=BOSSES[actsAs(s)].kind===2&&!BOSSES[s.boss].rival;
   if(strike.foiled){foils++;assert.deepEqual(strike.indices,[]);assert.equal(blocked.size,marks.length)}
   const open=marks.filter(i=>!blocked.has(i));
   if(!splash)for(const i of strike.indices)assert.ok(open.includes(i),label+' hit a space nobody was shown');
   else assert.ok(strike.indices.filter(i=>!open.includes(i)).length<=(s.phase===2?2:1));
   for(const a of s.aims)if(strike.indices.includes(a.i)&&open.includes(a.i))assert.equal(strike.state.obstacles[a.i]?.type,a.type);
  }
  blocks+=blocked.size;
  // Damage adds up: one for each piece, five for each power, and the bonus for each blocked hit.
  if(next.status==='playing'&&next.aims.length){
   shown++;assert.equal(guardianClock(next).remaining,1);
   // On a crowded board now and then nothing open can be cleared at all. Any other marks have an answer.
   const all=legalMoves(next);
   if(all.some(m=>events(move(next,m.a,m.b),'block').length))answerable++;
   else if(![...reachable(next,all)].some(i=>next.tiles[i]&&!next.tiles[i].p&&!next.tiles[i].cargo&&!next.obstacles[i]&&!next.reserved.includes(i)))shown--;
   assert.equal(restPose(next),'windup');
  }
  if(next.phase!==s.phase&&next.status==='playing')assert.deepEqual(next.aims,[],'A new phase starts with a clear board');
  if(next.status==='won')assert.deepEqual(next.aims,[]);
  s=next;
 }
}
assert.ok(strikes>200&&blocks>200&&foils>20);
assert.equal(answerable,shown,'Some marks could not be answered');

/* ---- Blocking ---- */
function marked(level,phase=1){
 let s=makeLevel(level);s.moves=s.initialMoves=90;
 for(let k=0;k<90&&s.status==='playing';k++){
  if(s.aims.length&&(s.phase||1)===phase)return s;
  const calm=legalMoves(s).map(m=>move(s,m.a,m.b,{record:false}).state).filter(x=>x.status==='playing').sort((a,b)=>phase===2&&s.phase!==2?a.bossHP-b.bossHP:b.bossHP-a.bossHP)[0];s=calm;
 }
 throw Error('No marks on '+level);
}
{
 const s=marked(10),target=s.aims[0],plain=copy(s);delete plain.aims;
 const hit=move(s,target.i,target.i,{booster:'cut'}),miss=move(plain,target.i,target.i,{booster:'cut'});
 const first=r=>r.frames.find(f=>f.kind==='clear').state.bossHP;
 assert.equal(first(miss)-first(hit),blockDamage(s),'A tool blocks too');
 assert.equal(hit.state.turn,s.turn);assert.ok(hit.state.aims.find(a=>a.i===target.i).blocked,'The mark stays blocked until the strike');
 assert.equal(hit.state.aims.length,s.aims.length,'A tool does not make the boss aim again');
 assert.ok(!hit.state.events.some(e=>e.type==='block'&&e.indices.includes(s.aims[1].i)));
 const other=hit.state.tiles.findIndex((t,i)=>t&&i!==target.i&&!s.aims.some(a=>a.i===i));
 const again=move(hit.state,target.i,target.i,{booster:'cut'});
 assert.ok(!events(again,'block').some(e=>e.indices.includes(target.i)),'One block per mark');assert.ok(other>=0);
 // A permit still keeps the last health point.
 const form=marked(50);form.bossHP=2;form.phase=2;form.phaseTurn=form.turn-1;assert.equal(move(form,form.aims[0].i,form.aims[0].i,{booster:'cut'}).state.bossHP,1);
 // Bought moves pick the fight up where it stopped.
 const over=copy(s);over.status='lost';over.moves=0;const more=extendBoard(over);assert.deepEqual(more.aims,s.aims);assert.equal(more.status,'playing');
}
// The hint sees the bonus: it takes a block when one is there and nothing better is.
{let seen=0,taken=0;for(const level of campaign.slice(0,24)){const s=marked(level),m=suggest(s);seen++;taken+=!!events(move(s,m.a,m.b),'block').length}assert.ok(taken/seen>.5,taken+' of '+seen)}
// Aiming takes nothing from the random stream, so refills are the ones every boss board always had.
{const s=marked(20),free=s.tiles.flatMap((t,i)=>t?[i]:[]),rng=s.rng;for(const style of Object.keys(STYLES)){const a=chooseMarks(s,style,3,free,new Set(free),1);assert.equal(a.length,3);assert.equal(new Set(a).size,3);assert.deepEqual(chooseMarks(s,style,3,free,new Set(free),1),a)}assert.equal(s.rng,rng);
 const row=i=>Math.floor(i/s.n),col=i=>i%s.n,pick=style=>chooseMarks(s,style,3,free,new Set(free),1);
 assert.equal(new Set(pick('row').map(row)).size,1);assert.equal(new Set(pick('column').map(col)).size,1);assert.equal(new Set(pick('diagonal').map(i=>row(i)+col(i))).size,1);
 assert.equal(new Set(pick('color').map(i=>s.tiles[i].c)).size,1)}

// Every set can be answered when any free space can, also when that space is far from every corner.
{const s=marked(20),n=s.n,free=s.tiles.flatMap((t,i)=>t?[i]:[]),off=(a,b)=>Math.abs(a%n-b%n)+Math.abs(Math.floor(a/n)-Math.floor(b/n));
 for(const style of Object.keys(STYLES))for(const only of free){const a=chooseMarks(s,style,3,free,new Set([only]),1);assert.equal(new Set(a).size,3);assert.ok(a.includes(only),style+' left out '+only)}
 // The one that gives way goes to the nearest space of its own corner.
 const ends=[0,n-1,n*(n-1),n*n-1],open=free.filter(i=>ends.every(e=>off(i,e)>4)),before=chooseMarks(s,'corners',3,free,new Set(),1),after=chooseMarks(s,'corners',3,free,new Set(open),1);
 assert.ok(open.length>1);assert.deepEqual(after.slice(0,2),before.slice(0,2));assert.ok(open.includes(after[2]));assert.equal(off(after[2],before[2]),Math.min(...open.map(i=>off(i,before[2]))))}

/* ---- Words ---- */
const ids=new Set(BOSSES.map(b=>b.sprite));
for(const id of ids)assert.ok(STYLES[styleOf(id)]);
assert.ok(new Set([...ids].map(styleOf)).size>=6,'Bosses should differ');
assert.notEqual(styleOf(BOSSES[0].sprite),styleOf(BOSSES[1].sprite),'The first two bosses should not feel the same');
assert.equal(bossLine(makeLevel(10)),'Every match hurts him. Match on the marked spaces to block his crates.');
assert.equal(bossLine(makeLevel(30)),'Every match hurts him. Match on the marked spaces to block his red tape. Tape holds a piece in place. Match beside it to free it.');
assert.match(bossLine(makeLevel(70)),/hurts her.*block her /);assert.match(bossLine(makeLevel(550)),/hurts it.*block its /);assert.match(bossLine(makeLevel(110)),/hurts them.*block their /);
assert.equal(wordsFor(12).them,'her');
for(const level of campaign){
 const s=makeLevel(level);assert.match(attackText(s),new RegExp(' in '+Math.max(2,beatOf(s))+' moves?\\b'));assert.doesNotMatch([bossLine(s),aimLine(s),...previews(s),describeGoals(s)[0].detail].join(' '),/undefined|NaN|strikes\./);
 assert.ok(itemName(s.tactic?.hazard||BOSSES[s.boss].hazard)!=='strikes',level+' throws something without a name');
}
{const s=marked(10);assert.match(countdown(s,1),/^Crates in 1 move\. Block them!$/);assert.match(attackText(s),/1 move/);
 const i=s.aims[0].i,card=bossCard({s,level:'',boss:BOSSES[0],art:'',attack:bossLine(s),goals:[],goalArt:()=>'',room:''});
 assert.equal(card.split('Every match hurts him').length,2);
 assert.match(markArt(s,i),/aimed fall/);assert.equal(markArt(s,i===0?1:0),'');assert.match(markLabel(s,i),/A crate lands here/);assert.match(marksSpoken(s,[],()=>'row 1 column 1'),/Marked for the next strike/);
 assert.equal(firstMark(s,{marks:true}),null);assert.equal(firstMark(s,{}),Math.min(...s.aims.map(a=>a.i)));
 assert.equal(markRow(s,i).name,'Marked space');assert.match(markRow(s,i).text,/lands here after your next move/);assert.equal(markRow(s,i===0?1:0),null);assert.equal(spaceRows({seen:{},highest:10},s,i)[0].name,'Marked space');
 s.aims.forEach(a=>a.blocked=true);assert.match(countdown(s,1),/All blocked/);assert.equal(markArt(s,i),'')}

// A boss's card explains the marks and nothing else: no permit, no health.
{const s=makeLevel(350),card=bossCard({s,level:'',boss:BOSSES[4],art:'',attack:bossLine(s),goals:describeGoals(s),goalArt:()=>'',room:''});assert.equal(s.permitFiled,false);assert.match(card,/marked spaces/);assert.doesNotMatch(card,/[Pp]ermit to/);assert.equal(card.match(/HP/g).length,1,'his health stands beside the moves, once')}
// The word beside a space never lies on the word over the board.
for(let y=20;y<500;y+=3){const to=besideOf(y,18,230,290);assert(to+18<=230||to-18>=290,y+' '+to);if(y+18<=230||y-18>=290)assert.equal(to,y)}
assert(besideOf(40,18,30,90)-18>=90,'no room above, so below');

/* ---- Saves ---- */
const newSave=extra=>init({version:2,mode:'journey',coins:180,highest:1,stars:{},streak:0,boosts:{cut:3,cross:2,prism:1},companions:{0:1},equipped:0,settings:{theme:'dark',musicVolume:30,soundVolume:50},stamps:{},finds:{},seen:{},records:{},certified:{},...extra});
const reload=save=>readSave(new Blob([encodeSave(save)]));
const edited=(save,change)=>{const s=JSON.parse(encodeSave(save));change(s.journey);return readSave(new Blob([JSON.stringify(s)]))};
for(const [level,phase] of [[10,1],[10,2],[20,1],[30,2],[40,1],[80,2],[150,1],[300,2]]){
 const s=marked(level,phase),packed=newSave({highest:level,seen:{marks:true},journey:{...copy(s),partner:0,charge:0,uses:0}});
 const back=(await reload(packed)).journey;
 assert.deepEqual(back.aims,s.aims);
 // The same move after a reload ends the same way.
 const m=legalMoves(s)[0],a=move(s,m.a,m.b).state,b=move(back,m.a,m.b).state;
 for(const k of ['tiles','obstacles','bossHP','rng','aims','turn','status'])assert.deepEqual(b[k],a[k],k+' at '+level);
 const other=s.tiles.findIndex((t,i)=>!s.mask[i]);
 for(const change of [
  j=>{j.aims='x'},j=>{j.aims=null},j=>{j.aims=[null]},j=>{j.aims[0].i=-1},j=>{j.aims[0].i=999},j=>{j.aims[0].i=1.5},j=>{j.aims[0].type='foil'},j=>{j.aims[0].type='__proto__'},j=>{delete j.aims[0].type},
  j=>{j.aims[0].blocked=false},j=>{j.aims[0].extra=1},j=>{j.aims[1]={...j.aims[0]}},j=>{j.aims=Array.from({length:4},(_,k)=>({i:k,type:j.aims[0].type}))},j=>{j.turn++},
  ...(other>=0?[j=>{j.aims[0].i=other}]:[])
 ])await assert.rejects(edited(packed,change),undefined,change+' at '+level);
 await edited(packed,j=>{j.aims[0].blocked=true});
}
{const plain=newSave({highest:3,journey:{...makeLevel(3),partner:0,charge:0,uses:0}});await reload(plain);await assert.rejects(edited(plain,j=>{j.aims=[]}))}

/* ---- Boards from before the marks ---- */
// They keep the strikes, health and moves they were dealt, and finish exactly as they would have. The
// digest was written by the engine of version 2.7.
{
 const ends=[];
 for(let level=10;level<=300;level+=10){
  let s=makeLevel(level,0,{shape:'full-sheet',recipe:'first',boss:true});assert.ok(!('aims' in s));const bot=policy(level,{blocks:false});
  while(s.status==='playing'){const m=bot.choose(s);s=move(s,m.a,m.b).state}
  assert.ok(!('aims' in s));ends.push(JSON.stringify(s));
 }
 assert.equal(createHash('sha256').update(ends.join()).digest('hex').slice(0,16),'b2c07e857439afd4','Unmarked fights changed');
}
for(const level of [10,20,30,40,140,290]){ // The big bosses never had a fight without marks.
 let s=makeLevel(level,0,{tune:false});delete s.aims;
 const bot=policy(level);for(let k=0;k<4;k++){const m=bot.choose(s);s=move(s,m.a,m.b).state}
 if(s.status!=='playing')continue;
 const old=newSave({highest:level,journey:{...copy(s),partner:0,charge:0,uses:0}});
 let back=(await reload(old)).journey;assert.ok(!('aims' in back));
 assert.match(attackText(back),/ in \d moves?\.$/);assert.ok(previews(back).every(Boolean));assert.equal(markArt(back,0),'');
 while(back.status==='playing'){const m=suggest(back),r=move(back,m.a,m.b);assert.ok(!events(r,'block').length);back=r.state}
 assert.equal(back.status,'won');
}
assert.deepEqual(shiftBoard('rush',1).aims,[],'Boss Rush marks too');

/* ---- Looks ---- */
const css=readFileSync('dist/boss-marks.css','utf8'),html=readFileSync('dist/index.html','utf8'),app=readFileSync('dist/app.mjs','utf8');
assert.match(html,/boss-marks\.css/);
for(const rule of css.split('\n').filter(l=>/animation:/.test(l)))assert.match(rule,/^ /,'Motion belongs inside the motion query: '+rule);
assert.doesNotMatch(app,/strikes!'/,'The strike is shown where it lands');
console.log(campaign.length*2+' fights, '+turns+' turns: '+strikes+' strikes landed only on marks, '+blocks+' hits blocked, '+foils+' strikes blocked whole. Saves and older boards passed.');
