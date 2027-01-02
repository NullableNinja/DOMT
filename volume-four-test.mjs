// The Print Shop: four rules, 1,000 cases, 100 chapters and the gate that keeps
// them closed until every case has a move budget. Run with
// node volume-four-test.mjs [trials.json from press-report.mjs]. FAST=1 plays every
// seventh case instead of all of them.
import './press-preview.mjs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {CAMPAIGN,CAMPAIGN_LENGTH,SHAPES,NEW_LAYOUTS,endlessPage} from './dist/level-catalog.mjs';
import {move,suggest,makeLevel,shuffleBoard,legalMoves,findMatches} from './dist/engine.mjs';
import {pressRules,walk,litSpaces,wantedType,plateReady} from './dist/pressroom.mjs';
import {ruleBook,markAims,ruleMarks,markSpoken,markStatus,markWindow,markStrip,markNudge as pressNudge,validMarks} from './dist/rulebook.mjs';
import {pressPlans} from './dist/press-budgets.mjs';
import {futureBoard,conceptHint,conceptStatus,afterConceptMove} from './dist/futures.mjs';
import {describeGoals,scenarioName} from './dist/objectives.mjs';
import {init,today,prepBoard,finishBoard,CHAPTERS} from './dist/progress.mjs';
import {bossAt} from './dist/boss-order.mjs';
import {BOSSES,REGIONS,VOLUMES,bossFor} from './dist/office.mjs';
import {bands,summary} from './level-targets.mjs';
import {kindOf} from './calibrate-press.mjs';
import {readSave,encodeSave} from './dist/transfer.mjs';
import {bonusBoard,bonusInfo,CAMPAIGN_BONUSES} from './dist/bonus.mjs';
import {fileBonus} from './dist/album.mjs';
import {SCENES,ACTS} from './dist/redline-story.mjs';
import {stage,observeStages} from './dist/theater.mjs';
import {devil} from './dist/press-scenes.mjs';
import {storyScroll} from './dist/folio.mjs';
const ids=Object.keys(pressRules),key=x=>JSON.stringify(x);
assert.deepEqual(ids,['roller','headline','lantern','plate']);
function play(s,a,b,options){
 const before=key(s),r=move(s,a,b,options);
 assert.ok(r.valid,'Move '+a+' to '+b);
 assert.equal(key(s),before,'Mutated the previous board');
 assert.deepEqual(r.frames.at(-1).state.concept,r.state.concept);
 assert.deepEqual(r.frames.at(-1).state.goals,r.state.goals);
 return r;
}
const swaps=s=>legalMoves(s).filter(m=>m.a!==m.b);
const own=(s,n)=>CAMPAIGN.flatMap((c,k)=>k>=3000&&c.fastener===s?[k+1]:[]).slice(0,n);

/* Cases 2,001–3,000 are the released ones, with the volume open or closed. */
const RELEASED='2f94ddd1a81e97bf73ffb42539328de1d59b17f0a2a07b2d33d9cf550c137a12';
// Bosses by their plain sheet: the marks come on top (tune-bosses.mjs).
const plain=n=>{const s=makeLevel(n,0,{tune:false});delete s.aims;return s};
const hash=()=>{const h=createHash('sha256');for(let l=2001;l<=3000;l++)h.update(JSON.stringify(plain(l)));return h.digest('hex')};
const open=hash();
assert.equal(open,RELEASED,'A released case changed');
// Without the preview the long file deals these levels until the last budget is in.
const ready=pressPlans.every(row=>!row.endsWith(' -'));
{
 const out=JSON.parse(execFileSync(process.execPath,['--input-type=module','-e',`
  import {CAMPAIGN_LENGTH,SHAPES} from './dist/level-catalog.mjs';import {makeLevel} from './dist/engine.mjs';
  import {CHAPTERS} from './dist/progress.mjs';import {VOLUMES} from './dist/office.mjs';import {CAMPAIGN_BONUSES} from './dist/bonus.mjs';import {SCENES} from './dist/redline-story.mjs';
  import {createHash} from 'node:crypto';
  const h=createHash('sha256');for(let l=2001;l<=3000;l++){const s=makeLevel(l,0,{tune:false});delete s.aims;h.update(JSON.stringify(s))}
  console.log(JSON.stringify({length:CAMPAIGN_LENGTH,shapes:SHAPES.length,chapters:CHAPTERS.length,volumes:VOLUMES.length,bonuses:CAMPAIGN_BONUSES,scenes:SCENES.length,hash:h.digest('hex'),finale:makeLevel(4000).finale}));`],{cwd:new URL('.',import.meta.url),encoding:'utf8'}));
 assert.equal(out.hash,open);
 if(!ready)assert.deepEqual({...out,hash:0},{length:3000,shapes:140,chapters:300,volumes:60,bonuses:300,scenes:116,hash:0,finale:false});
 else assert.ok([4000,5000,6000,7000].includes(out.length)); // More once the Night Train and the Mill are open too.
}
console.log('Cases 1,001–3,000 match the release. The volume is '+(ready?'open.':'closed to players.'));

/* Each drill teaches its rule and ends in a win. */
for(const [k,id] of ids.entries()){
 let s=futureBoard(id);
 assert.equal(s.level,3001+k*250);assert.ok(validMarks(s));
 assert.equal(s.goals[0].done,0);assert.ok(!findMatches(s).length);
 while(s.status==='playing'){
  assert.ok(s.turn<10&&s.demoMove,id);
  assert.deepEqual(conceptHint(s),s.demoMove);
  const {a,b}=s.demoMove,r=play(s,a,b);
  delete r.state.demoMove;afterConceptMove(s,r.state,r.frames);s=r.state;
 }
 assert.equal(s.status,'won');assert.match(conceptStatus(s),/!$/);assert.equal(markSpoken(s),'');assert.equal(pressNudge(s),'');
}

/* Ink roller: one space a move, toward the busier side. A tie stays put. */
for(const level of own('roller',8)){
 let s=makeLevel(level);
 while(s.status==='playing'){
  const {at,plates}=s.concept,m=suggest(s),n=play(s,m.a,m.b).state,c=n.concept,[l,r]=c.count;
  if(n.goals[0].done<n.goals[0].total){
   assert.equal(c.at,Math.max(0,Math.min(c.spots.length-1,at+Math.sign(r-l))),'Rolled the wrong way at '+level);
   assert.ok(!c.plates.includes(c.at)&&c.plates.length>0);
   assert.equal(n.goals[0].done-s.goals[0].done,plates.includes(c.at)?1:0);
  }
  s=n;
 }
}
{
 const s=makeLevel(3001),i=s.concept.spots[0],cut=play(s,i,i,{booster:'cut'}).state;
 assert.equal(cut.concept.at,s.concept.at,'A tool is not a move, so the roller waits');
 assert.equal(cut.concept.count[0]>0,true,'What a tool clears still counts toward the next roll');
}

/* Headline: only the player’s own action sets type, and only the next letter. */
{
 let wrong=0,right=0;
 for(const level of own('headline',10)){
  const s=makeLevel(level);
  for(const m of swaps(s)){
   const r=move(s,m.a,m.b),want=wantedType(s),gain=r.state.goals[0].done-s.goals[0].done;
   assert.ok(gain===0||gain===1,'At most one letter a move');
   if(s.tiles[m.a].p||s.tiles[m.b].p)continue;
   const first=r.frames.find(f=>f.kind==='clear');
   if(!first)continue;
   gain?right++:wrong++;
   if(gain===0)assert.notEqual(r.state.concept.last,want);
  }
  const i=s.tiles.findIndex((t,k)=>t&&!t.cargo&&!s.obstacles[k]),t=structuredClone(s);
  t.concept.need='2'+t.concept.need.slice(1);
  assert.equal(move(t,i,i,{booster:'cut'}).state.goals[0].done,1,'A tool sets a gold letter');
 }
 assert.ok(right>20&&wrong>20,'The size of a match has to matter');
}

/* Every pose Smudge can take in the pop-ups is a place on her sheet. */
{const css=readFileSync(new URL('./dist/theater.css',import.meta.url),'utf8'),seen=new Set();
 for(let i=0;i<20;i++){const pose=devil(i).match(/pt-smudge (\w+)/)[1];seen.add(pose);assert.ok(css.includes('.pt-smudge.'+pose+'{--pose:'),pose)}
 assert.equal(seen.size,4);assert.ok(css.includes('url(smudge.webp)'))}
/* Lantern: Smudge only moves when the light is touched, and never further away. */
{
 let still=0,walks=0;
 for(const level of own('lantern',10)){
  let s=makeLevel(level);
  while(s.status==='playing'){
   for(const m of swaps(s)){
    const n=move(s,m.a,m.b,{record:false}).state;
    if(n.goals[0].done===s.goals[0].done)assert.ok(walk(n)[n.concept.spots[0]]<=walk(s)[s.concept.spots[0]],'Walked away from the lamp at '+level);
    n.concept.spots[0]===s.concept.spots[0]?still++:walks++;
   }
   assert.ok(litSpaces(s).includes(s.concept.spots[0])&&litSpaces(s).length<=5);
   const m=suggest(s);s=move(s,m.a,m.b,{record:false}).state;
  }
 }
 assert.ok(still>100&&walks>100,'The light has to matter');
}

/* Letterpress: one page a move at most, and free swaps across the edge only. */
{
 let free=0;
 for(const level of own('plate',10)){
  const s=makeLevel(level),bed=new Set(s.concept.spots);
  for(const m of swaps(s)){
   const r=move(s,m.a,m.b);
   if(r.frames.some(f=>f.kind==='clear')||s.tiles[m.a].p||s.tiles[m.b].p)continue;
   free++;
   assert.ok(bed.has(m.a)!==bed.has(m.b),'A free swap has to cross the edge');
   assert.equal(r.state.moves,s.moves-1);assert.ok(validMarks(r.state));assert.ok(r.state.goals[0].done<=s.goals[0].done+1);
   assert.ok(!findMatches(r.state).length);
  }
  for(let i=0;i<80;i++)if(i%9<8&&s.tiles[i]&&s.tiles[i+1]&&bed.has(i)===bed.has(i+1)&&!legalMoves(s).some(m=>m.a===i&&m.b===i+1||m.b===i&&m.a===i+1))assert.equal(move(s,i,i+1).valid,false,'Inside and outside, a swap needs a match');
 }
 assert.ok(free>20);
}
console.log('Four rules, their drills and tool interactions passed.');

/* Every case in the plan, calibrated or not, can be dealt, saved and won. */
// Totals grow with every later volume that is open.
const later=CAMPAIGN_LENGTH/1000-4;assert.ok([0,1,2].includes(later));assert.equal(pressPlans.length,1000);assert.equal(SHAPES.length,160+20*later);
const mix=c=>[c.recipe,c.shape,c.extra].join('/'),before=new Set(CAMPAIGN.slice(0,3000).map(mix));
for(let k=3000;k<4000;k++){assert.ok(!before.has(mix(CAMPAIGN[k])),'A sheet, job and extra come back at '+(k+1));before.add(mix(CAMPAIGN[k]))}
for(let k=3000;k<4000;k+=10)for(const f of ['shape','recipe'])assert.equal(new Set(CAMPAIGN.slice(k,k+10).map(c=>c[f])).size,10,'Repeated '+f+' at '+(k+1));
function load(s){
 const kinds=new Set(s.obstacles.filter(Boolean).map(o=>o.type));
 return kinds.size+[s.gravity.rotates,s.portals.length,s.current.length,s.seams.length,s.patches,s.fold,s.concept,s.cargoStarts.length].filter(Boolean).length;
}
const profile=init({highest:1,stars:{},mode:'journey',coins:0,boosts:{cut:0,cross:0,prism:0},equipped:0,settings:{theme:'dark',musicVolume:40,soundVolume:72}});
const roundtrip=async save=>readSave(new Blob([encodeSave(save)]));
const openings=new Set();
let tuned=0,wins=0;
for(let level=3001;level<=4000;level++){
 const plan=CAMPAIGN[level-1],slot=(level-1)%10,s=makeLevel(level),measured=!pressPlans[level-3001].endsWith(' -');
 openings.add(key([s.mask,s.tiles.map(t=>t?.c),s.obstacles,s.goals]));
 if(level%50===1)assert.equal(plan.shape,NEW_LAYOUTS[level]);
 const debut=Math.floor((level-3001)/10)%25===0;
 assert.equal(!!plan.fastener,slot===0||slot===6||debut&&(slot===1||slot===3));
 if(debut&&plan.fastener){assert.equal(plan.fastener,ids[Math.floor((level-3001)/250)]);assert.equal(plan.extra,'');assert.ok(plan.tier<2)}
 assert.ok(load(s)<=(level%50===0?5:debut?3:4),'Too many rules at '+level);
 assert.ok(s.goals.length<=3,'Too many goals at '+level);
 assert.equal(s.boss!==null,slot===9);
 const isNew=ids.includes(plan.fastener);
 if(isNew){
  assert.ok(level>=3001+250*ids.indexOf(plan.fastener),'Early rule at '+level);
  assert.ok(validMarks(s));assert.equal(scenarioName(s),ruleBook[plan.fastener].name);
  const marks=s.tiles.map((_,i)=>ruleMarks(s,i));
  for(const i of markAims(s))assert.ok(s.mask[i]&&marks[i],'Every aim has a mark at '+level);
  assert.doesNotMatch(marks.join('')+markStrip(s)+markStatus(s)+markSpoken(s)+pressNudge(s)+describeGoals(s)[0].detail,/NaN|undefined/);
  assert.ok(markWindow(s).every(i=>i>=0&&i<81));
  const mixed=shuffleBoard(s);
  assert.ok(mixed.valid);assert.equal(findMatches(mixed.state).length,0);assert.ok(validMarks(mixed.state));
 }
 if(measured)tuned++;
 if(measured&&plan.fastener==='plate')assert.ok(!plateReady(s),'A full plate on the first move at '+level);
 if(process.env.FAST&&level%7)continue;
 if(!plan.fastener&&!measured)continue;
 // A board nobody has measured yet gets room to finish. A measured one has to be won in time.
 if(!measured)s.moves=s.initialMoves=70;
 profile.highest=level;profile.streak=0; // No Super Confetti: these are plain hints.
 let b=profile.journey=prepBoard(profile,{...s,partner:0,uses:0}),tried=false;
 while(b.status==='playing'){
  const m=suggest(b),raw=move(b,m.a,m.b,{record:false}),full=move(b,m.a,m.b);
  assert.deepEqual(full.state,raw.state);if(isNew)assert.ok(validMarks(full.state),'Broken marks at '+level);
  profile.journey=b=full.state;
  if(b.status==='playing'&&!tried){
   const copy=(await roundtrip(profile)).journey;
   for(const k of ['concept','goals','tiles','moves'])assert.deepEqual(copy[k],b[k]);
   assert.deepEqual(suggest(copy),suggest(b));tried=true;
  }
 }
 assert.equal(b.status,'won','Hints on '+level);
 assert.ok(finishBoard(profile,b));assert.ok(!finishBoard(profile,b));
 assert.equal((await roundtrip(profile)).journey.status,'won');wins++;
}
assert.equal(openings.size,1000,'Every deal is different');
console.log(wins+' cases won by hints through saves. '+tuned+' of 1,000 have a measured budget.');

/* A tampered board is refused. */
const bad=async(level,change)=>{
 profile.highest=4000;
 const b=profile.journey=prepBoard(profile,{...makeLevel(level),partner:0,uses:0});
 await roundtrip(profile);change(b.concept,b);
 await assert.rejects(roundtrip(profile),'Accepted a bad '+b.concept.id);
};
for(const change of [c=>c.at=99,c=>c.count=[0],c=>c.count[0]=-1,c=>c.plates=[c.at],c=>c.more=9,c=>c.spots[1]=c.spots[0],c=>c.extra=1,c=>c.rolled='yes',(c,b)=>b.goals[0].done=1,c=>c.id='constructor'])await bad(3001,change);
for(const change of [c=>c.need='9',c=>c.words='<b>',c=>c.words='toast',c=>c.last=5,c=>c.spots=[40]])await bad(3251,change);
for(const change of [c=>c.lamp=81,c=>c.spots[0]=c.lamp,c=>c.reach=0,c=>c.last=9,c=>c.spots=['40']])await bad(3501,change);
for(const change of [c=>c.spots.reverse(),c=>c.need=1,c=>c.want=9,c=>c.spots=c.spots.slice(1)])await bad(3751,change);
{
 // A Print Shop rule cannot be smuggled onto a Mail Room level or the other way round.
 profile.highest=4000;profile.journey={...prepBoard(profile,{...makeLevel(3001),partner:0,uses:0}),level:2001};
 await assert.rejects(roundtrip(profile));
}

/* Someone is already playing endless boards up here. They must load and finish unchanged. */
for(const level of [3001,3010,3030,3251,3501,3751,3999,4000]){
 const board=makeLevel(level,5,{overtime:true});
 assert.equal(board.shape,endlessPage(level,5).shape);
 const save=init({highest:level,stars:Object.fromEntries(Array.from({length:level-1},(_,i)=>[i+1,2])),mode:'journey',coins:4321,streak:7,boosts:{cut:1,cross:1,prism:1},companions:{0:1},equipped:0,settings:{theme:'dark',musicVolume:40,soundVolume:72}});
 today(save);
 let b=save.journey=prepBoard(save,{...board,partner:0,uses:0}),same=structuredClone(b);
 for(let k=0;b.status==='playing';k++){
  if(k<3)b=save.journey=(await roundtrip(save)).journey;
  for(const f of ['tiles','obstacles','goals','moves','shape','recipe','rng','concept'])assert.deepEqual(b[f],same[f],f+' at '+level);
  const m=suggest(same);
  same=move(same,m.a,m.b,{record:false}).state;b=save.journey=move(b,m.a,m.b,{record:false}).state;
 }
 finishBoard(save,b);
 const after=await roundtrip(save);
 assert.equal(after.highest,b.status==='won'?level+1:level);
 assert.ok(after.coins>=4321);assert.equal(Object.keys(after.stars).length,b.status==='won'?level:level-1);
 // The chapters they played through as endless cases are open to read.
 const page=Math.floor((level-1)/10);
 const html=storyScroll(after,false,()=>'',Math.floor(page/5));
 assert.ok(html.includes(REGIONS[Math.floor(page/5)*5].name));assert.doesNotMatch(html,/undefined|NaN/);
}
console.log('Tampered boards are refused. Endless boards already in play finish unchanged, with level, stars and coins kept.');

/* The story: 20 volumes, 100 chapters, 30 reviews and 100 bonus cases. */
assert.equal(CHAPTERS.length,400+100*later);assert.equal(REGIONS.length,400+100*later);assert.equal(VOLUMES.length,80+20*later);
assert.equal(new Set(REGIONS.map(r=>r.name)).size,REGIONS.length,'A chapter title repeats');
assert.equal(new Set(VOLUMES).size,VOLUMES.length,'A volume title repeats');
const lines=CHAPTERS.slice(300,400).flatMap((c,k)=>[c.intro,c.third,c.sixth,c.face,c.end].map(text=>[text,301+k]));
assert.equal(new Set(lines.map(x=>x[0])).size,500,'A line repeats');
for(const [text,chapter] of lines){
 assert.ok(text.length>=12&&text.length<=190,chapter+': '+text);
 assert.doesNotMatch(text,/['"<>&—]|\.\.\./,chapter+': '+text);
}
for(let c=301;c<=400;c++){
 const level=c*10,s=makeLevel(level),boss=bossFor(s);
 assert.equal(boss.name,BOSSES[bossAt(c*10)].name);assert.equal(boss.defeat,CHAPTERS[c-1].end);
 if(boss.rival)assert.ok(SCENES.some(x=>x.level===level&&boss.title.endsWith('Review '+x.title.match(/\d+/)[0])),'No review at '+level);
}
assert.ok(makeLevel(4000).finale&&!makeLevel(3990).finale);assert.match(CHAPTERS[399].end,/Case 4,000 filed/);
const reviews=SCENES.filter(x=>x.level>3000&&x.level<=4000&&x.act===4);
assert.equal(reviews.length,30);assert.equal(ACTS[4],'The column');
globalThis.document={createElement(){return {setAttribute(){}}}};
const seen=new Set();
for(let i=300;i<400;i++){
 const html=stage(i,()=>'');
 assert.ok(html.includes(REGIONS[i].name));assert.doesNotMatch(html,/undefined|NaN/);seen.add(html.match(/--pt-dye:([^"]+)/)[1]);
}
assert.equal(seen.size,20);assert.equal(stage(REGIONS.length,()=>''),'');
assert.equal(CAMPAIGN_BONUSES,400+100*later);
const names=new Set(),save=init({highest:4001,stars:Object.fromEntries(Array.from({length:4000},(_,i)=>[i+1,1])),mode:'bonus',coins:0,stamps:{},boosts:{cut:0,cross:0,prism:0},companions:{0:1},equipped:0,settings:{theme:'dark',musicVolume:40,soundVolume:72}});
today(save);
for(let c=1;c<=400;c++){
 names.add(bonusInfo(c).name);if(c<=300)continue;
 let b=save.bonus=bonusBoard(c);
 assert.ok(!findMatches(b).length);assert.equal((await roundtrip(save)).bonus.shape,b.shape);
 while(b.status==='playing'){const m=suggest(b);b=save.bonus=move(b,m.a,m.b,{record:false}).state}
 assert.equal(b.status,'won','Hints on bonus '+c);assert.ok(fileBonus(save,b));
}
assert.equal(names.size,400);assert.equal(Object.keys((await roundtrip(save)).stamps).length,100);
console.log('100 chapters, 30 reviews, 20 stage sets and 100 bonus cases passed.');

if(process.argv[2]){
 const cases=JSON.parse(readFileSync(process.argv[2])),groups={};
 for(const item of cases){
  assert.equal(item.moves,makeLevel(item.level).moves+2,'Stale run at '+item.level);assert.equal(item.rows.length,200);
  const kind=kindOf(item.level),at=summary(item.rows,item.moves);
  assert.ok(at.rate>=bands[kind][1]-.07&&at.rate<=bands[kind][2]+.07,'Win rate at '+item.level);
  (groups[kind]??=[]).push(at);
 }
 for(const [kind,list] of Object.entries(groups)){
  const mean=key=>list.reduce((n,x)=>n+x[key],0)/list.length,[,low,high]=bands[kind];
  assert.ok(mean('rate')>=low&&mean('rate')<=high,kind+' win rate');
 }
 console.log(cases.length+' measured cases match the shipped deals and land in range.');
}
