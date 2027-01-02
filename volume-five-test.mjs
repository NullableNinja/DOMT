// The Night Train: four rules, 1,000 cases, 100 chapters and the gate that keeps
// them closed until every case has a move budget. Run with
// node volume-five-test.mjs [trials.json from train-report.mjs]. FAST=1 plays every
// seventh case instead of all of them.
import './train-preview.mjs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {CAMPAIGN,CAMPAIGN_LENGTH,SHAPES,NEW_LAYOUTS,endlessPage} from './dist/level-catalog.mjs';
import {move,suggest,makeLevel,shuffleBoard,legalMoves,findMatches} from './dist/engine.mjs';
import {plateReady} from './dist/pressroom.mjs';
import {trainRules,carOf,suspects,ticks,nextStation,blindfold} from './dist/nighttrain.mjs';
import {ruleBook,markAims,ruleMarks,markSpoken,markStatus,markWindow,markStrip,markNudge as pressNudge,validMarks} from './dist/rulebook.mjs';
import {trainPlans} from './dist/train-budgets.mjs';
import {futureBoard,conceptHint,conceptStatus,afterConceptMove} from './dist/futures.mjs';
import {describeGoals,scenarioName} from './dist/objectives.mjs';
import {init,today,prepBoard,finishBoard,CHAPTERS} from './dist/progress.mjs';
import {bossAt} from './dist/boss-order.mjs';
import {BOSSES,REGIONS,VOLUMES,bossFor} from './dist/office.mjs';
import {bands,summary} from './level-targets.mjs';
import {kindOf} from './calibrate-train.mjs';
import {readSave,encodeSave} from './dist/transfer.mjs';
import {bonusBoard,bonusInfo,CAMPAIGN_BONUSES} from './dist/bonus.mjs';
import {fileBonus} from './dist/album.mjs';
import {COMP} from './dist/office.mjs';
import {SKILLS,skillOf,onDuty,useSkill} from './dist/crew.mjs';
import {SCENES,ACTS} from './dist/redline-story.mjs';
import {stage,observeStages} from './dist/theater.mjs';
import {storyScroll} from './dist/folio.mjs';
const ids=Object.keys(trainRules),key=x=>JSON.stringify(x);
assert.deepEqual(ids,['quiet','points','timetable','tunnel']);
function play(s,a,b,options){
 const before=key(s),r=move(s,a,b,options);
 assert.ok(r.valid,'Move '+a+' to '+b);
 assert.equal(key(s),before,'Mutated the previous board');
 // Lights and timetables change with the last redraw, without a beat of their own.
 if(s.concept.id==='points'||s.concept.id==='tunnel')assert.deepEqual(r.frames.at(-1).state.concept,r.state.concept);
 assert.deepEqual(r.frames.at(-1).state.goals,r.state.goals);
 return r;
}
const left=s=>s.goals[0].total-s.goals[0].done;
const swaps=s=>legalMoves(s).filter(m=>m.a!==m.b);
const own=(s,n)=>CAMPAIGN.flatMap((c,k)=>k>=4000&&c.fastener===s?[k+1]:[]).slice(0,n);

/* Bosses by their plain sheet: the marks come on top (tune-bosses.mjs).
   Cases 1,001–3,000 are the released ones and 3,001–4,000 are the Print Shop’s, with the volume open or closed. */
const RELEASED='36cdc1ca22fca1ef4593ab2a8eae74cfb9c9c605c54e20d656b573d4f7d4bbc4';
const hash=(from,to)=>{const h=createHash('sha256');for(let l=from;l<=to;l++){const s=makeLevel(l,0,{tune:false});delete s.aims;h.update(JSON.stringify(s))}return h.digest('hex')};
assert.equal(hash(1001,3000),RELEASED,'A released case changed');
// Without the preview the long file deals these levels until the last budget is in.
const ready=trainPlans.every(row=>!row.endsWith(' -'));
for(const four of [true,false]){
 const out=JSON.parse(execFileSync(process.execPath,['--input-type=module','-e',`
  ${four?'globalThis.volumeFourPreview=true;':''}
  const {CAMPAIGN_LENGTH,SHAPES}=await import('./dist/level-catalog.mjs');const {makeLevel}=await import('./dist/engine.mjs');
  const {CHAPTERS}=await import('./dist/progress.mjs');const {VOLUMES}=await import('./dist/office.mjs');const {CAMPAIGN_BONUSES}=await import('./dist/bonus.mjs');const {SCENES}=await import('./dist/redline-story.mjs');
  const {createHash}=await import('node:crypto');
  const hash=(from,to)=>{const h=createHash('sha256');for(let l=from;l<=to;l++){const s=makeLevel(l,0,{tune:false});delete s.aims;h.update(JSON.stringify(s))}return h.digest('hex')};
  console.log(JSON.stringify({length:CAMPAIGN_LENGTH,shapes:SHAPES.length,chapters:CHAPTERS.length,volumes:VOLUMES.length,bonuses:CAMPAIGN_BONUSES,scenes:SCENES.length,old:hash(1001,3000),press:hash(3001,4000),finale:makeLevel(5000).finale}));`],{cwd:new URL('.',import.meta.url),encoding:'utf8'}));
 assert.equal(out.old,RELEASED);
 if(four)assert.equal(out.press,hash(3001,4000),'The train moved a Print Shop case');
 // The train never leaves before the Print Shop has opened.
 if(out.length<4000||!ready)assert.ok(out.length<=4000&&!out.finale&&out.chapters*10===out.length&&out.bonuses===out.chapters&&out.volumes*50===out.length);
 if(four&&!ready)assert.deepEqual({...out,old:0,press:0},{length:4000,shapes:160,chapters:400,volumes:80,bonuses:400,scenes:146,old:0,press:0,finale:false});
 if(four&&ready)assert.ok(out.length>=5000);
}
console.log('Cases 1–4,000 are unchanged. The volume is '+(ready?'open.':'closed to players.'));

/* Each drill teaches its rule and ends in a win. */
for(const [k,id] of ids.entries()){
 let s=futureBoard(id);
 assert.equal(s.level,4001+k*250);assert.ok(validMarks(s));
 assert.equal(s.goals[0].done,0);assert.ok(!findMatches(s).length);
 while(s.status==='playing'){
  assert.ok(s.turn<10&&s.demoMove,id);
  assert.deepEqual(conceptHint(s),s.demoMove);
  const {a,b}=s.demoMove,r=play(s,a,b);
  delete r.state.demoMove;afterConceptMove(s,r.state,r.frames);s=r.state;
 }
 assert.equal(s.status,'won');assert.match(conceptStatus(s),/!$/);assert.equal(markSpoken(s),'');assert.equal(pressNudge(s),'');
}

/* Quiet cars: a passenger is only tucked in while the car is awake, and the car you match in sleeps next. */
{
 let refused=0,tucked=0;
 for(const level of own('quiet',10)){
  let s=makeLevel(level);
  while(s.status==='playing'){
   for(const m of swaps(s)){
    const r=move(s,m.a,m.b),n=r.state,c=n.concept,first=r.frames.find(f=>f.kind==='clear');
    if(left(n)>0){
     const played=s.tiles[m.a].p||s.tiles[m.b].p?[carOf(s.n,m.b)]:null;
     if(played)assert.deepEqual(c.quiet.flatMap((q,k)=>q?[k]:[]),played);
     assert.ok(c.quiet.some(Boolean),'Every move makes a car quiet');
    }
    const berth=s.concept.spots.findIndex((i,k)=>s.concept.quiet[k]&&first?.indices.includes(i));
    if(berth>=0){refused++;assert.equal(n.concept.spots[berth],s.concept.spots[berth],'Tucked in somebody in a quiet car')}
    tucked+=n.goals[0].done-s.goals[0].done;
   }
   const m=suggest(s);s=move(s,m.a,m.b,{record:false}).state;
  }
 }
 assert.ok(refused>20&&tucked>50,'Quiet has to matter');
 const s=makeLevel(4001),i=s.concept.spots[1],cut=play(s,i,i,{booster:'cut'}).state;
 assert.equal(cut.goals[0].done,1,'A tool tucks somebody in');assert.deepEqual(cut.concept.quiet,s.concept.quiet,'A tool is not a move');
}

/* Points: one space a move, straight on after a sideways match and across after an up-and-down one. */
{
 const turns=[0,0];
 for(const level of own('points',10)){
  let s=makeLevel(level);
  while(s.status==='playing'){
   const c=s.concept,at=ticks(c,nextStation(c));
   for(const m of swaps(s)){
    const r=move(s,m.a,m.b),n=r.state.concept,hit=r.state.goals[0].done-s.goals[0].done;
    assert.equal(Math.abs(n.at-c.at),1,'Rolled more than a space at '+level);
    assert.ok(hit===0||hit===1&&at===1);
    const turned=n.rail!==c.rail;turns[+turned]++;
    assert.equal(turned,n.last===1);
    if(s.tiles[m.a].p||s.tiles[m.b].p){assert.ok(!turned,'A power goes straight on');continue}
    const cells=new Set(r.frames.find(f=>f.kind==='clear').indices),run=(i,d)=>cells.has(i)&&cells.has(i+d)&&cells.has(i+2*d);
    if(turned)assert.ok([...cells].some(i=>run(i,s.n)),'Turned without a column of three');
   }
   const m=suggest(s);s=move(s,m.a,m.b,{record:false}).state;
  }
 }
 assert.ok(turns[0]>100&&turns[1]>100);
 const s=makeLevel(4251),i=s.tiles.findIndex((t,k)=>t&&!s.obstacles[k]);
 assert.equal(play(s,i,i,{booster:'cross'}).state.concept.at,s.concept.at,'A tool is not a move, so the train waits');
}

/* Timetable: nothing goes aboard between stops. Every third move, each platform piece does. */
{
 let off=0,on=0;
 for(const level of own('timetable',10)){
  let s=makeLevel(level);
  while(s.status==='playing'){
   for(const m of swaps(s)){
    const r=move(s,m.a,m.b,{record:false}).state,gain=r.goals[0].done-s.goals[0].done;
    if(s.concept.wait){assert.equal(gain,0,'Loaded an empty platform at '+level);off++}else on+=gain;
    if(left(r)>0)assert.equal(r.concept.wait,(s.concept.wait+2)%3);
   }
   const m=suggest(s);s=move(s,m.a,m.b,{record:false}).state;
  }
 }
 assert.ok(off>100&&on>100);
}

/* Tunnel: the numbers are true, hints never use the hiding place, and a look narrows it down. */
{
 let looks=0;
 for(const level of own('tunnel',10)){
  let s=makeLevel(level);
  while(s.status==='playing'){
   assert.ok(suspects(s).includes(s.concept.hide),'Ruled out the right space at '+level);
   const others=suspects(s),m=suggest(s);
   // Wherever it is really hidden, the same board gives the same hint.
   for(const hide of others.slice(0,3)){const t=structuredClone(s);t.concept.hide=hide;assert.deepEqual(suggest(t),m,'The hint peeked at '+level);assert.deepEqual(markAims(t),markAims(s))}
   assert.ok(others.includes(blindfold(s).concept.hide));
   const n=play(s,m.a,m.b).state;
   if(n.status==='playing'&&n.goals[0].done===s.goals[0].done){assert.ok(suspects(n).length<=others.length);looks++}
   s=n;
  }
 }
 assert.ok(looks>10);
}
console.log('Four rules, their drills and tool interactions passed.');

/* Every case in the plan, calibrated or not, can be dealt, saved and won. */
assert.ok(CAMPAIGN_LENGTH>=5000);assert.equal(trainPlans.length,1000);assert.equal(SHAPES.length,CAMPAIGN_LENGTH/50+80);
const mix=c=>[c.recipe,c.shape,c.extra].join('/'),before=new Set(CAMPAIGN.slice(0,4000).map(mix));
for(let k=4000;k<5000;k++){assert.ok(!before.has(mix(CAMPAIGN[k])),'A sheet, job and extra come back at '+(k+1));before.add(mix(CAMPAIGN[k]))}
for(let k=4000;k<5000;k+=10)for(const f of ['shape','recipe'])assert.equal(new Set(CAMPAIGN.slice(k,k+10).map(c=>c[f])).size,10,'Repeated '+f+' at '+(k+1));
function load(s){
 const kinds=new Set(s.obstacles.filter(Boolean).map(o=>o.type));
 return kinds.size+[s.gravity.rotates,s.portals.length,s.current.length,s.seams.length,s.patches,s.fold,s.concept,s.cargoStarts.length].filter(Boolean).length;
}
const profile=init({highest:1,stars:{},mode:'journey',coins:0,boosts:{cut:0,cross:0,prism:0},equipped:0,settings:{theme:'dark',musicVolume:40,soundVolume:72}});
const roundtrip=async save=>readSave(new Blob([encodeSave(save)]));
const openings=new Set();
let tuned=0,wins=0;
for(let level=4001;level<=5000;level++){
 const plan=CAMPAIGN[level-1],slot=(level-1)%10,s=makeLevel(level),measured=!trainPlans[level-4001].endsWith(' -');
 openings.add(key([s.mask,s.tiles.map(t=>t?.c),s.obstacles,s.goals]));
 if(level%50===1)assert.equal(plan.shape,NEW_LAYOUTS[level]);
 const debut=Math.floor((level-4001)/10)%25===0;
 assert.equal(!!plan.fastener,slot===0||slot===6||debut&&(slot===1||slot===3));
 if(debut&&plan.fastener){assert.equal(plan.fastener,ids[Math.floor((level-4001)/250)]);assert.equal(plan.extra,'');assert.ok(plan.tier<2)}
 assert.ok(load(s)<=(level%50===0?5:debut?3:4),'Too many rules at '+level);
 assert.ok(s.goals.length<=3,'Too many goals at '+level);
 assert.equal(s.boss!==null,slot===9);
 const isNew=ids.includes(plan.fastener);
 if(isNew){
  assert.ok(level>=4001+250*ids.indexOf(plan.fastener),'Early rule at '+level);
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

/* Coworkers: every skill works beside every train rule. It takes a move but no turn, so the train stands still. */
{
 const still=(a,b)=>{const c=a.concept,d=b.concept;if(!left(b))return;if(c.id==='quiet')assert.deepEqual(d.quiet,c.quiet);if(c.id==='points')assert.deepEqual([d.at,d.way,d.rail],[c.at,c.way,c.rail]);if(c.id==='timetable')assert.equal(d.wait,c.wait)};
 let used=0,freed=0;
 for(const id of ids)for(const level of own(id,6))for(const kind of Object.keys(SKILLS)){
  profile.highest=level;profile.equipped=COMP.find(c=>c.tool===kind).sprite;profile.companions[profile.equipped]=1;
  let b=profile.journey=prepBoard(profile,onDuty(makeLevel(level),profile.equipped));
  for(let k=0;k<2&&b.status==='playing';k++){const m=suggest(b);b=move(b,m.a,m.b,{record:false}).state}
  if(b.status!=='playing')continue;
  const at=b.tiles.findIndex((_,i)=>move(b,i,i,{booster:skillOf(b).tool,record:false}).valid);
  if(at<0){assert.equal(kind,'mend');continue}
  let n=move(b,at,at,{booster:kind,record:false}).state;
  useSkill(n);assert.equal(n.turn,b.turn);still(b,n);assert.ok(validMarks(n),kind+' at '+level);used++;
  if(n.status!=='playing')continue;
  profile.journey=n;assert.deepEqual((await roundtrip(profile)).journey.concept,n.concept,kind+' at '+level);
  while(n.free){const m=suggest(n),q=move(n,m.a,m.b,{record:false}).state;still(n,q);assert.ok(validMarks(q));n=q;freed++;if(n.status!=='playing')break;profile.journey=n;await roundtrip(profile)}
  if(n.status==='playing'){const m=suggest(n);assert.ok(validMarks(move(n,m.a,m.b,{record:false}).state))}
 }
 assert.ok(used>150&&freed>=40,used+' skills, '+freed+' free moves');
 profile.equipped=0;console.log(used+' coworker skills used on train boards. The train waits for them.');
}

/* A tampered board is refused. */
const bad=async(level,change)=>{
 profile.highest=5000;
 const b=profile.journey=prepBoard(profile,{...makeLevel(level),partner:0,uses:0});
 await roundtrip(profile);change(b.concept,b);
 await assert.rejects(roundtrip(profile),'Accepted a bad '+b.concept.id);
};
for(const change of [c=>c.spots[0]=c.spots[1],c=>c.spots=[c.spots[0]],c=>c.quiet=[1,0,0],c=>c.loud=[3],c=>c.more=9,c=>c.extra=1,(c,b)=>b.goals[0].done=1,c=>c.id='constructor'])await bad(4001,change);
for(const change of [c=>c.at=99,c=>c.way=0,c=>c.rail=2,c=>c.stops=[c.at],c=>c.stops=['4'],c=>c.more=9,c=>c.spots.reverse(),c=>c.spots=c.spots.slice(2),c=>c.last=5])await bad(4251,change);
for(const change of [c=>c.wait=3,c=>c.load=-1,c=>c.spots=[40,40,41],c=>c.spots=[40]])await bad(4501,change);
for(const change of [c=>c.hide=0,c=>c.clue=[1],c=>c.clue[0]=c.clue[0]?0:99,c=>c.clue[c.spots.indexOf(c.hide)]=1,c=>c.hide='40'])await bad(4751,change);
{
 // A train rule cannot be smuggled onto a Print Shop level.
 profile.highest=5000;profile.journey={...prepBoard(profile,{...makeLevel(4001),partner:0,uses:0}),level:3001};
 await assert.rejects(roundtrip(profile));
}

/* Someone is already playing endless boards up here. They must load and finish unchanged. */
for(const level of [4001,4010,4030,4251,4501,4751,4999,5000]){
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
assert.equal(CHAPTERS.length,CAMPAIGN_LENGTH/10);assert.equal(REGIONS.length,CAMPAIGN_LENGTH/10);assert.equal(VOLUMES.length,CAMPAIGN_LENGTH/50);
assert.equal(new Set(REGIONS.map(r=>r.name)).size,CAMPAIGN_LENGTH/10,'A chapter title repeats');
assert.equal(new Set(VOLUMES).size,CAMPAIGN_LENGTH/50,'A volume title repeats');
const lines=CHAPTERS.slice(400,500).flatMap((c,k)=>[c.intro,c.third,c.sixth,c.face,c.end].map(text=>[text,401+k]));
assert.equal(new Set(lines.map(x=>x[0])).size,500,'A line repeats');
for(const [text,chapter] of lines){
 assert.ok(text.length>=12&&text.length<=190,chapter+': '+text);
 assert.doesNotMatch(text,/['"<>&—]|\.\.\./,chapter+': '+text);
}
for(let c=401;c<=500;c++){
 const level=c*10,s=makeLevel(level),boss=bossFor(s);
 assert.equal(boss.name,BOSSES[bossAt(c*10)].name);assert.equal(boss.defeat,CHAPTERS[c-1].end);
 if(boss.rival)assert.ok(SCENES.some(x=>x.level===level&&boss.title.endsWith('Review '+x.title.match(/\d+/)[0])),'No review at '+level);
}
assert.ok(makeLevel(5000).finale&&!makeLevel(4990).finale);assert.match(CHAPTERS[449].end,/Case 4,500 filed/);assert.match(CHAPTERS[499].end,/Case 5,000 filed/);
const reviews=SCENES.filter(x=>x.level>4000&&x.act===5);
assert.equal(reviews.length,30);assert.equal(ACTS[5],'Eleven letters');
globalThis.document={createElement(){return {setAttribute(){}}}};
const seen=new Set();
for(let i=400;i<500;i++){
 const html=stage(i,()=>'');
 assert.ok(html.includes(REGIONS[i].name));assert.doesNotMatch(html,/undefined|NaN/);seen.add(html.match(/--pt-dye:([^"]+)/)[1]);
}
assert.equal(seen.size,20);assert.equal(stage(CAMPAIGN_LENGTH/10,()=>''),'');
assert.ok(CAMPAIGN_BONUSES>=500);
const names=new Set(),save=init({highest:5001,stars:Object.fromEntries(Array.from({length:5000},(_,i)=>[i+1,1])),mode:'bonus',coins:0,stamps:{},boosts:{cut:0,cross:0,prism:0},companions:{0:1},equipped:0,settings:{theme:'dark',musicVolume:40,soundVolume:72}});
today(save);
for(let c=1;c<=500;c++){
 names.add(bonusInfo(c).name);if(c<=400)continue;
 let b=save.bonus=bonusBoard(c);
 assert.ok(!findMatches(b).length);assert.equal((await roundtrip(save)).bonus.shape,b.shape);
 while(b.status==='playing'){const m=suggest(b);b=save.bonus=move(b,m.a,m.b,{record:false}).state}
 assert.equal(b.status,'won','Hints on bonus '+c);assert.ok(fileBonus(save,b));
}
assert.equal(names.size,500);assert.equal(Object.keys((await roundtrip(save)).stamps).length,100);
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

/* The painted people: every picture a chapter names is on disk, and none is downloaded before it is shown. */
{
 const {guestOf,person,passer,plateGuest}=await import('./dist/train-cast.mjs');const {STORY_ART}=await import('./dist/story-art.mjs');const {paths}=await import('./dist/download.mjs');
 const {existsSync}=await import('node:fs');
 for(const [name,poses] of Object.entries(STORY_ART)){assert.equal(poses.length,6);poses.forEach((v,k)=>assert.ok(existsSync(new URL('./dist/story-'+name+'-'+(k+1)+'.webp',import.meta.url))))}
 let guests=0;
 for(let c=1;c<=500;c++){const g=guestOf(c);if(!g){assert.equal(plateGuest(c),'');continue}guests++;assert.ok(c>400&&STORY_ART[g[0]][g[1]-1]);assert.match(plateGuest(c),/alt="[^"]{9,}"/);assert.match(passer(c,'mole'),/loading="lazy"/)}
 assert.equal(guests,17);assert.match(person(['blueline',2],'x'),/YOU’RE LATE/);
 assert.ok(!paths.some(p=>/^story-\w+-\d/.test(p)));
 console.log('17 chapters have a painted guest.');
}
