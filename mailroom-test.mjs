// The four Mail Room rules and all 1,000 of their cases. Run with
// node mailroom-test.mjs. Optional argument is the JSON from
// WORKERS=2 node balance-test.mjs 200 /tmp/mail.json 2001 3000
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {CAMPAIGN,CAMPAIGN_LENGTH,SHAPES,NEW_LAYOUTS,endlessPage} from './dist/level-catalog.mjs';
import {move,suggest,makeLevel,shuffleBoard,legalMoves,findMatches} from './dist/engine.mjs';
import {mailRules,mailAims,mailMarks,mailSpoken,mailStatus,mailWindow,validMail} from './dist/mailroom.mjs';
import {mailPlans} from './dist/mail-budgets.mjs';
import {drawMail} from './dist/mail-levels.mjs';
import {futureBoard,conceptHint,conceptMarks,conceptStatus,afterConceptMove} from './dist/futures.mjs';
import {describeGoals,scenarioName} from './dist/objectives.mjs';
import {init,prepBoard,finishBoard} from './dist/progress.mjs';
import {bands,kindOf,summary} from './calibrate-mail.mjs';
import {PACE} from './dist/pace.mjs';
import {readSave,encodeSave} from './dist/transfer.mjs';
const ids=Object.keys(mailRules),key=x=>JSON.stringify(x);
function play(s,a,b,options){
 const before=key(s),r=move(s,a,b,options);
 assert.ok(r.valid,'Move '+a+' to '+b);
 assert.equal(key(s),before,'Mutated the previous board');
 assert.deepEqual(r.frames.at(-1).state.concept,r.state.concept);
 assert.deepEqual(r.frames.at(-1).state.goals,r.state.goals);
 return r;
}

/* Each drill teaches its rule and ends in a win. */
assert.deepEqual(ids,['address','postage','express','letters']);
for(const [k,id] of ids.entries()){
 let s=futureBoard(id);
 assert.equal(s.level,2001+k*250);assert.ok(validMail(s));
 assert.equal(s.goals[0].done,0);assert.ok(!findMatches(s).length);
 while(s.status==='playing'){
  assert.ok(s.turn<10&&s.demoMove,id);
  assert.deepEqual(conceptHint(s),s.demoMove);
  const {a,b}=s.demoMove,r=play(s,a,b);
  delete r.state.demoMove;afterConceptMove(s,r.state,r.frames);s=r.state;
 }
 assert.equal(s.status,'won');assert.match(conceptStatus(s),/!$/);assert.equal(mailSpoken(s),'');
}

/* Return address: a parcel only slides over cleared spaces, always toward home. */
{
 const s=makeLevel(2001),c=s.concept,[from]=c.spots,[to]=c.ends;
 assert.deepEqual(c.spots,[30,50]);assert.deepEqual(c.ends,[48,32]);
 const gap=(a,b)=>Math.abs(a%9-b%9)+Math.abs(Math.floor(a/9)-Math.floor(b/9));
 // Scissors on a distant piece do nothing. On the arrow they slide the parcel.
 assert.deepEqual(play(s,0+4,0+4,{booster:'cut'}).frames[0].state.concept.spots,c.spots);
 const r=play(s,39,39,{booster:'cut'}).state;
 assert.ok(gap(r.concept.spots[0],to)<gap(from,to));
 for(let level=2001;level<=3000;level++)if(CAMPAIGN[level-1].fastener==='address'){
  let b=makeLevel(level);
  while(b.status==='playing'){
   const m=suggest(b),n=move(b,m.a,m.b,{record:false}).state;
   b.concept.spots.forEach((i,k)=>assert.ok(gap(n.concept.spots[k],b.concept.ends[k])<=gap(i,b.concept.ends[k])||n.concept.more<b.concept.more));
   b=n;
  }
 }
}

/* Postage due: too few pieces pays nothing, and the count starts over. */
{
 const s=makeLevel(2251),i=s.concept.spots[0];
 s.concept.fees=[20,20];
 const r=play(s,i,i,{booster:'cut'}).state;
 if(r.concept.count<20){assert.equal(r.goals[0].done,0);assert.deepEqual(r.concept.paid,[false,false])}
 assert.match(mailStatus({...r,status:'playing'}),/Needs 20|parcels paid/);
 const again=legalMoves(r).find(m=>m.a!==m.b);
 if(again){
  const n=play(r,again.a,again.b),cleared=n.frames.filter(f=>f.kind==='clear').reduce((t,f)=>t+f.indices.length,0);
  assert.ok(n.state.concept.count>=3&&n.state.concept.count<=cleared,'The count starts over');
 }
 const cheap=makeLevel(2251);cheap.concept.fees=[3,3];
 const blast=play(cheap,i,i,{booster:'cross'}).state;
 assert.ok(blast.concept.paid[0],'A tool pays when it clears enough');
}

/* A parcel that has just arrived starts unpaid and untouched. */
for(let level=2251;level<=3000;level++)if(CAMPAIGN[level-1].fastener==='postage'){
 let b=makeLevel(level);
 while(b.status==='playing'){
  const m=suggest(b),n=move(b,m.a,m.b,{record:false}).state,c=n.concept;
  assert.ok(c.hit.every(k=>c.paid[k]||c.fees[k]>c.count),'Unpaid parcel at '+level);
  b=n;
 }
}

/* Express lane: one letter per move, then one stop along the track. */
{
 let s=makeLevel(2501);
 const c=s.concept,at=c.spots[c.at];
 const far=play(s,0,0,{booster:'cut'}).state;
 assert.equal(far.concept.at,c.at,'Tools do not spend a turn, so the cart waits');
 const r=play(s,at,at,{booster:'cross'}).state;
 assert.equal(r.goals[0].done,1);
 while(s.status==='playing'){
  const m=suggest(s),n=move(s,m.a,m.b,{record:false}).state;
  assert.ok(n.goals[0].done-s.goals[0].done<=1);
  if(n.status==='playing'){
   assert.equal(Math.abs(n.concept.at-s.concept.at),1);
   assert.match(mailSpoken(n),/The cart is at row \d, column \d, rolling to/);
  }
  s=n;
 }
 const ring=CAMPAIGN.findIndex((p,k)=>k>=2500&&p.fastener==='express'&&makeLevel(k+1).concept.ring)+1;
 if(ring){let b=makeLevel(ring);for(let k=0;k<9&&b.status==='playing';k++){const m=legalMoves(b).find(m=>m.a!==m.b),n=move(b,m.a,m.b,{record:false}).state;if(n.status==='playing')assert.equal(n.concept.at,(b.concept.at+1)%8);b=n}}
}

/* Dead letters: pieces under a letter lower it, its own match lifts it, powers cannot. */
{
 const s=makeLevel(2751),i=s.concept.spots[0];
 assert.equal(move(s,i,i,{booster:'cut'}).valid,false,'Scissors cannot open a letter');
 const r=play(s,i+9,i+9,{booster:'cut'}).state;
 assert.equal(r.concept.spots[0],i+9);assert.deepEqual(r.tiles[i+9],s.tiles[i],'It rides the same piece');
 const cross=play(s,i,i,{booster:'cross'});
 assert.ok(!cross.frames[0].indices.includes(i),'A cross leaves the letter');
 assert.ok(cross.state.concept.spots[0]>i);
 let ups=0;
 for(let level=2751;level<=3000;level++)if(CAMPAIGN[level-1].fastener==='letters'){
  const b=makeLevel(level);
  for(const m of legalMoves(b).filter(m=>m.a!==m.b)){
   const n=move(b,m.a,m.b,{record:false}).state;
   b.concept.spots.forEach((p,k)=>{if(Math.floor(n.concept.spots[k]/9)<Math.floor(p/9)&&![m.a,m.b].includes(p))ups++});
   assert.equal(n.concept.up,undefined);assert.ok(validMail(n));
   for(const [k,p] of n.concept.spots.entries())if(!n.concept.home[k])assert.ok(n.tiles[p],'A letter always rides a piece');
  }
 }
 assert.ok(ups>20,'Matching a letter sends it up');
}
console.log('Four rules, their drills and tool interactions passed.');

/* All 1,000 cases. */
assert.ok(CAMPAIGN_LENGTH>=3000&&CAMPAIGN_LENGTH%1000===0);assert.equal(mailPlans.length,1000);
// The sheets come from their own table, whatever happens to earlier chapters.
const alone=[];
drawMail(alone,SHAPES.slice(0,140),(recipe,shape,moves,amount,colors,extra,seed)=>({recipe,shape,moves,amount,colors,extra,seed}),{});
assert.deepEqual(alone,CAMPAIGN.slice(2000,3000));
// How many different things a board asks a player to read.
function load(s){
 const kinds=new Set(s.obstacles.filter(Boolean).map(o=>o.type));
 const terrain=[s.gravity.rotates,s.portals.length,s.current.length,s.seams.length,s.patches,s.fold,s.concept,s.cargoStarts.length];
 return kinds.size+terrain.filter(Boolean).length;
}
// A volume that is still on the long file brings no silhouettes.
assert.equal(SHAPES.length,CAMPAIGN.filter(c=>!c.filed).length/50+80);
assert.equal(new Set(CAMPAIGN.slice(2000,3000).map(c=>[c.recipe,c.shape,c.extra].join('/'))).size,1000);
const profile=init({highest:1,stars:{},mode:'journey',coins:0,boosts:{cut:0,cross:0,prism:0},equipped:0,settings:{theme:'dark',musicVolume:40,soundVolume:72}});
const roundtrip=async save=>readSave(new Blob([encodeSave(save)]));
const openings=new Set();
let wins=0,mail=0;
for(let level=2001;level<=3000;level++){
 const plan=CAMPAIGN[level-1],slot=(level-1)%10,s=makeLevel(level);
 assert.deepEqual(s,makeLevel(level));
 openings.add(key([s.mask,s.tiles.map(t=>t?.c),s.obstacles,s.goals]));
 if(level%50===1)assert.equal(plan.shape,NEW_LAYOUTS[level]);
 const debut=Math.floor((level-2001)/10)%25===0;
 assert.equal(!!plan.fastener,slot===0||slot===6||debut&&(slot===1||slot===3));
 if(debut&&plan.fastener){assert.equal(plan.fastener,ids[Math.floor((level-2001)/250)]);assert.equal(plan.extra,'');assert.ok(plan.tier<2)}
 // A debut chapter stays at three rules and others at four. Volume finales may show off.
 assert.ok(load(s)<=(level%50===0?5:debut?3:4),'Too many rules at '+level);
 assert.equal(s.boss!==null,slot===9);
 if(!plan.fastener)continue;
 const isNew=ids.includes(plan.fastener);
 if(isNew){
  mail++;
  assert.ok(level>=2001+250*ids.indexOf(plan.fastener),'Early rule at '+level);
  assert.ok(validMail(s));assert.equal(scenarioName(s),mailRules[plan.fastener].name);
  assert.ok(mailAims(s).every(i=>s.mask[i]));
  const marks=s.tiles.map((_,i)=>mailMarks(s,i));
  for(const i of mailAims(s))assert.ok(marks[i],'Every aim has a mark at '+level);
  assert.doesNotMatch(marks.join('')+mailStatus(s)+mailSpoken(s)+describeGoals(s)[0].detail,/NaN|undefined/);
  assert.ok(mailWindow(s).every(i=>i>=0&&i<81));
 }
 const shuffled=shuffleBoard(s);
 assert.ok(shuffled.valid);assert.deepEqual(shuffled.state.concept,s.concept);
 assert.equal(findMatches(shuffled.state).length,0);
 profile.highest=level;
 let b=profile.journey=prepBoard(profile,{...s,partner:0,uses:0}),tried=false;
 while(b.status==='playing'){
  const m=suggest(b),raw=move(b,m.a,m.b,{record:false}),full=move(b,m.a,m.b);
  assert.deepEqual(full.state,raw.state);assert.deepEqual(full.frames.at(-1).state.concept,raw.state.concept);
  if(isNew)assert.ok(validMail(full.state));
  profile.journey=b=full.state;
  if(b.status==='playing'&&!tried){
   const copy=(await roundtrip(profile)).journey;
   for(const k of ['concept','goals','tiles','moves'])assert.deepEqual(copy[k],b[k]);
   assert.deepEqual(suggest(copy),suggest(b));tried=true;
  }
 }
 assert.equal(b.status,'won','Hints on '+level);assert.ok(b.moves>=3,'Narrow at '+level);
 assert.ok(finishBoard(profile,b));assert.ok(!finishBoard(profile,b));
 assert.equal((await roundtrip(profile)).journey.status,'won');wins++;
}
assert.equal(openings.size,1000,'Every deal is different');assert.equal(wins,208);
for(const [k,id] of ids.entries()){
 const debut=CAMPAIGN[2000+250*k];
 assert.equal(debut.fastener,id);assert.equal(debut.extra,'');assert.equal(debut.tier,0);
}

/* A tampered mail board is refused. */
const bad=async(level,change)=>{
 profile.highest=3000;
 const b=profile.journey=prepBoard(profile,{...makeLevel(level),partner:0,uses:0});
 await roundtrip(profile);change(b.concept,b);
 await assert.rejects(roundtrip(profile),'Accepted a bad '+b.concept.id);
};
for(const change of [c=>c.spots[0]=81,c=>c.ends[0]=c.ends[1],c=>c.extra=1,c=>c.more=2,c=>c.from=[0,0,0],(c,b)=>b.goals[0].done=1,c=>c.id='constructor',c=>c.spots[0]='30'])await bad(2001,change);
for(const change of [c=>c.fees[0]=0,c=>c.paid[0]=true,c=>c.hit=[7],c=>c.count=-1,c=>delete c.fees])await bad(2251,change);
for(const change of [c=>c.at=99,c=>c.step=0,c=>c.spots[1]=0,c=>c.ring='yes'])await bad(2501,change);
for(const change of [c=>c.home[0]=true,c=>c.up=[0]])await bad(2751,change);

/* Two lost letters on one space. Version 2.9.2 could leave them so after a cascade, and then refused the save. */
{
 const {moves,stored}=JSON.parse(readFileSync(new URL('./mail-doubled.json',import.meta.url))),apart=b=>{const x=b.concept.spots.filter((_,k)=>!b.concept.home[k]);return new Set(x).size===x.length};
 assert.ok(moves.length>3);
 for(const {level,a,b,before} of moves){
  const r=play(before,a,b).state;
  assert.ok(apart(r)&&validMail(r),'Two letters share a space on '+level);
 }
 // The very save it refused. Reading it, or making a copy, moves one letter and nothing else.
 assert.ok(!apart(stored.journey)&&!validMail(stored.journey));
 const file={seen:{},certified:{},finds:{},records:{},...structuredClone(stored)};delete file.journey.events;delete file.journey.changedHazards;
 for(const read of [await readSave(new Blob([JSON.stringify(file)])),await roundtrip(stored)]){
  const was=stored.journey,now=read.journey;
  assert.ok(apart(now)&&validMail(now));
  assert.equal(now.concept.spots.filter((i,k)=>i!==was.concept.spots[k]).length,1);
  for(const k of ['tiles','mask','obstacles','goals','moves','rng','score'])assert.deepEqual(now[k],was[k]);
  for(const k of ['from','home','more'])assert.deepEqual(now.concept[k],was.concept[k]);
  for(const k of ['coins','boosts','streak','stars','highest'])assert.deepEqual(read[k],stored[k]);
 }
 // On the device it opens as it is, and the next move takes the two apart.
 for(const m of legalMoves(stored.journey).filter(m=>m.a!==m.b)){const n=move(stored.journey,m.a,m.b,{record:false}).state;assert.ok(validMail(n))}
 // A file that only looks like one is still refused, and never holds the game up.
 for(const change of [b=>b.n=0,b=>b.n=-9,b=>b.concept.spots=[1e9,1e9],b=>b.concept.home='no',b=>b.mask='x',b=>b.concept.spots=null]){
  const copy=structuredClone(file);change(copy.journey);await assert.rejects(readSave(new Blob([JSON.stringify(copy)])));
 }
}

/* Someone already past 2,000 has a generated board open. It must load unchanged. */
for(const level of [2001,2010,2251,2501,2751,2999,3000]){
 const board=makeLevel(level,5,{overtime:true});
 assert.equal(board.shape,endlessPage(level,5).shape);assert.equal(board.concept,undefined);
 profile.highest=level;
 const m=legalMoves(board).find(m=>m.a!==m.b);
 profile.journey=move(prepBoard(profile,{...board,partner:0,uses:0}),m.a,m.b,{record:false}).state;
 const copy=(await roundtrip(profile)).journey;
 for(const k of ['tiles','obstacles','goals','moves','shape','recipe','rng'])assert.deepEqual(copy[k],profile.journey[k]);
}
const last=makeLevel(3000);
assert.ok(last.finale&&makeLevel(2000).finale&&!makeLevel(2990).finale);
console.log('1,000 distinct cases, '+mail+' mail boards, 208 rule boards won by hints with a move to spare, saves and old endless boards passed.');
if(process.argv[2]){
 const cases=JSON.parse(readFileSync(process.argv[2]));
 let total=0,close=0;
 const groups={};
 assert.equal(cases.length,1000);
 for(const [i,item] of cases.entries()){
  const level=2001+i,won=item.rows.filter(r=>r[0]).length;
  assert.equal(item.level,level);assert.equal(item.moves,makeLevel(level).moves+2);assert.equal(item.rows.length,200);
  assert.equal(PACE[level-1],Math.round(item.rows.map(r=>r[2]).sort((a,b)=>a-b)[99]),'Pace at '+level);
  assert.ok(won>=100,'Review '+level);total+=won;
  const kind=kindOf(level),at=summary(item.rows,item.moves);
  assert.ok(at.rate>=bands[kind][1]-.07&&at.rate<=bands[kind][2]+.07,'Win rate at '+level);
  assert.ok(at.left<=bands[kind][3]+.1,'Too many moves left at '+level);
  (groups[kind]??=[]).push(at);close+=at.close*won;
 }
 // Single cases vary a little. Each kind of case has to land on target overall.
 for(const [kind,list] of Object.entries(groups)){
  const mean=key=>list.reduce((n,x)=>n+x[key],0)/list.length,[,low,high,left]=bands[kind];
  assert.ok(mean('rate')>=low&&mean('rate')<=high,kind+' win rate');
  assert.ok(mean('left')<=left+.02,kind+' moves left');
 }
 assert.ok(close/total>=.35,'Close finishes');
 console.log(total+'/200000 simulated wins. Budgets and timing match the shipped deals.');
}
