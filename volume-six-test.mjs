// The Mill: three rules, 1,000 cases, 100 chapters and the gate that keeps
// them closed until every case has a move budget. Run with
// node volume-six-test.mjs [trials.json from mill-report.mjs]. FAST=1 plays every
// seventh case instead of all of them.
import './mill-preview.mjs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {existsSync,readFileSync} from 'node:fs';
import {CAMPAIGN,CAMPAIGN_LENGTH,SHAPES,NEW_LAYOUTS,endlessPage,longPage,onLongFile} from './dist/level-catalog.mjs';
import {move,suggest,makeLevel,shuffleBoard,legalMoves,findMatches,bookFolds} from './dist/engine.mjs';
import {plateReady} from './dist/pressroom.mjs';
import {millRules,lumps,redPieces,wetSpaces,toDig} from './dist/millroom.mjs';
import {ruleBook,markAims,ruleMarks,markSpoken,markStatus,markWindow,markStrip,markNudge as pressNudge,validMarks} from './dist/rulebook.mjs';
import {millPlans} from './dist/mill-budgets.mjs';
import {futureBoard,conceptHint,conceptStatus,afterConceptMove} from './dist/futures.mjs';
import {describeGoals,scenarioName} from './dist/objectives.mjs';
import {init,today,prepBoard,finishBoard,CHAPTERS} from './dist/progress.mjs';
import {bossAt} from './dist/boss-order.mjs';
import {BOSSES,REGIONS,VOLUMES,bossFor} from './dist/office.mjs';
import {bands,summary} from './level-targets.mjs';
import {kindOf} from './calibrate-mill.mjs';
import {readSave,encodeSave} from './dist/transfer.mjs';
import {bonusBoard,bonusInfo,CAMPAIGN_BONUSES} from './dist/bonus.mjs';
import {fileBonus} from './dist/album.mjs';
import {SCENES,ACTS} from './dist/redline-story.mjs';
import {stage,observeStages} from './dist/theater.mjs';
import {storyScroll} from './dist/folio.mjs';
const ids=Object.keys(millRules),key=x=>JSON.stringify(x);
assert.deepEqual(ids,['sluice','pulp','rejects']);
function play(s,a,b,options){
 const before=key(s),r=move(s,a,b,options);
 assert.ok(r.valid,'Move '+a+' to '+b);
 assert.equal(key(s),before,'Mutated the previous board');
 assert.deepEqual(r.frames.at(-1).state.concept,r.state.concept);
 assert.deepEqual(r.frames.at(-1).state.goals,r.state.goals);
 return r;
}
const swaps=s=>legalMoves(s).filter(m=>m.a!==m.b);
const own=(s,n)=>CAMPAIGN.flatMap((c,k)=>k>=5000&&c.fastener===s?[k+1]:[]).slice(0,n);

/* Bosses by their plain sheet: the marks come on top (tune-bosses.mjs).
   Cases 2,001–3,000 are the released ones. */
const RELEASED='2f94ddd1a81e97bf73ffb42539328de1d59b17f0a2a07b2d33d9cf550c137a12';
const hash=()=>{const h=createHash('sha256');for(let l=2001;l<=3000;l++){const s=makeLevel(l,0,{tune:false});delete s.aims;h.update(JSON.stringify(s))}return h.digest('hex')};
const open=hash();
assert.equal(open,RELEASED,'A released case changed');
// The long file deals these levels until the last budget is in. The Mill's own flag
// opens it early, now that the Print Shop is open for everyone. A gap in front of it keeps its long-file boards.
const ready=millPlans.every(row=>!row.endsWith(' -'));
const closed=flags=>JSON.parse(execFileSync(process.execPath,['--input-type=module','-e',`
  ${flags.map(f=>'globalThis.'+f+'=true;').join('')}
  const {CAMPAIGN_LENGTH,SHAPES}=await import('./dist/level-catalog.mjs');const {makeLevel}=await import('./dist/engine.mjs');
  const {CHAPTERS}=await import('./dist/progress.mjs');const {VOLUMES}=await import('./dist/office.mjs');const {CAMPAIGN_BONUSES,bonusBoard}=await import('./dist/bonus.mjs');const {SCENES}=await import('./dist/redline-story.mjs');
  const {createHash}=await import('node:crypto');
  const hash=(from,to,f=makeLevel)=>{const h=createHash('sha256');for(let l=from;l<=to;l++)h.update(JSON.stringify(f(l)));return h.digest('hex')};
  console.log(JSON.stringify({length:CAMPAIGN_LENGTH,chapters:CHAPTERS.length,volumes:VOLUMES.length,bonuses:CAMPAIGN_BONUSES,scenes:SCENES.some(x=>x.level>5000&&x.id[0]==='b'),old:hash(2001,3000,l=>{const s=makeLevel(l,0,{tune:false});delete s.aims;return s}),press:hash(3001,4000),gap:hash(4001,5000),stamps:hash(401,500,bonusBoard),later:hash(6001,6100),finale:makeLevel(6000).finale}));`],{cwd:new URL('.',import.meta.url),encoding:'utf8'}));
const hashOf=(from,to,f=makeLevel)=>{const h=createHash('sha256');for(let l=from;l<=to;l++)h.update(JSON.stringify(f(l)));return h.digest('hex')};
{
 const four=closed(['volumeFourPreview','volumeFivePreview']);
 assert.equal(four.old,RELEASED);
 assert.equal(four.press,hashOf(3001,4000),'The Mill moved a Print Shop case');
 assert.equal(four.gap,hashOf(4001,5000),'The Mill moved a case at 4,001–5,000');
 assert.equal(four.stamps,hashOf(401,500,bonusBoard),'The Mill moved a bonus case before it');
 assert.equal(four.later,hashOf(6001,6100),'The Mill moved a case after it');
 const alone=closed(['volumeSixPreview']);
 for(const out of [four,alone]){
  assert.equal(out.chapters*10,out.length);assert.equal(out.bonuses,out.chapters);assert.equal(out.volumes*50,out.length);
 }
 if(!ready)assert.ok(four.length<6000&&!four.finale&&!four.scenes,'The Mill opened to players');
 assert.ok(alone.length===6000&&alone.finale&&alone.scenes,'The preview did not open');
 assert.equal(alone.old,RELEASED);
}
console.log('Cases 1,001–3,000 match the release, and 3,001–5,000 and 6,001 on are untouched. The volume is '+(ready?'open.':'closed to players.'));

/* Each drill teaches its rule and ends in a win. */
for(const [k,id] of ids.entries()){
 let s=futureBoard(id);
 assert.equal(s.level,5001+k*250);assert.ok(validMarks(s));
 assert.equal(s.goals[0].done,0);assert.ok(!findMatches(s).length);
 while(s.status==='playing'){
  assert.ok(s.turn<10&&s.demoMove,id);
  assert.deepEqual(conceptHint(s),s.demoMove);
  const {a,b}=s.demoMove,r=play(s,a,b);
  delete r.state.demoMove;afterConceptMove(s,r.state,r.frames);s=r.state;
 }
 assert.equal(s.status,'won');assert.match(conceptStatus(s),/!$/);assert.equal(markSpoken(s),'');assert.equal(pressNudge(s),'');
}

/* Sluice: what is cleared is dug, the wheel turns when water reaches it, and then the spring moves. */
for(const level of own('sluice',10)){
 let s=makeLevel(level);
 while(s.status==='playing'){
  const c=s.concept;assert.ok(toDig(s)>=1,'A wheel that is already wet at '+level);
  const m=suggest(s),r=play(s,m.a,m.b),n=r.state,cleared=new Set(r.frames.filter(f=>f.kind==='clear').flatMap(f=>f.indices));
  if(n.goals[0].done===s.goals[0].done){
   assert.ok(c.dug.every(i=>n.concept.dug.includes(i)),'A channel filled in at '+level);
   assert.ok([...cleared].every(i=>i===c.spots[0]||i===c.wheel||!s.tiles[i]||n.concept.dug.includes(i)),'A cleared space stayed shut at '+level);
   assert.equal(n.concept.wheel,c.wheel);
  }else if(n.goals[0].done<n.goals[0].total){
   assert.equal(n.goals[0].done,s.goals[0].done+1,'One wheel a move');
   assert.deepEqual(n.concept.spots,[c.wheel]);assert.deepEqual(n.concept.dug,[]);
   assert.ok(r.frames.some(f=>f.events?.some(e=>e.water)));
  }
  assert.ok(wetSpaces(n).has(n.concept.spots[0]));s=n;
 }
 const t=makeLevel(level),i=t.tiles.findIndex((x,k)=>x&&!x.cargo&&!t.obstacles[k]&&k!==t.concept.spots[0]&&k!==t.concept.wheel);
 assert.ok(play(t,i,i,{booster:'cut'}).state.concept.dug.includes(i),'A tool digs too');
}

/* Pulp: a lump rolls without a match, never into a power, and sizes always add up. */
{
 let rolls=0,far=0,merges=0,sheets=0;
 const weight=s=>s.tiles.reduce((n,t)=>n+(t?.pulp||0),0);
 for(const level of own('pulp',12)){
  let s=makeLevel(level);
  assert.equal(lumps(s).length,s.concept.hold);
  while(s.status==='playing'){
   for(const m of swaps(s)){
    const pair=[s.tiles[m.a],s.tiles[m.b]];
    if(!pair.some(t=>t.pulp))continue;
    assert.ok(!pair.some(t=>t.p)&&pair.some(t=>!t.pulp));
    const r=move(s,m.a,m.b);assert.ok(r.valid);rolls++;
    assert.equal(r.state.moves,s.moves-1);
    const at=r.frames[0].state.tiles.findIndex((t,i)=>t?.pulp&&!s.tiles[i]?.pulp);
    if(Math.abs(at-(s.tiles[m.a].pulp?m.a:m.b))%8>1)far++;
    merges+=r.frames.some(f=>f.events?.some(e=>e.type==='merge'));
    sheets+=r.state.goals[0].done>s.goals[0].done;
    if(r.state.goals[0].done===s.goals[0].done)assert.ok(weight(r.state)>=weight(s),'Pulp went missing at '+level);
   }
   const m=suggest(s);s=play(s,m.a,m.b).state;
   // Nothing is left touching once a board is quiet.
   if(s.status==='playing'){const on=lumps(s);assert.ok(!on.some(i=>on.includes(i+1)&&i%s.n<s.n-1||on.includes(i+s.n)),'Two lumps still touch at '+level)}
  }
 }
 assert.ok(rolls>200&&far>40&&merges>20&&sheets>5,'Rolling has to do something');
}

/* Rejects: three sends it back, four or a power approves it. */
{
 let back=0,yes=0;
 for(const level of own('rejects',12)){
  let s=makeLevel(level);
  assert.equal(redPieces(s).length,s.concept.hold);
  while(s.status==='playing'){
   for(const m of swaps(s)){
    if(s.tiles[m.a].p||s.tiles[m.b].p)continue;
    const r=move(s,m.a,m.b),first=r.frames.find(f=>f.kind==='clear');
    if(!first)continue;
    const sent=first.events.some(e=>e.type==='sentback'),good=first.events.some(e=>e.type==='mail');
    back+=sent;yes+=good;
    if(sent&&!good)assert.ok(redPieces(r.state).length>0||r.state.status==='won','A reject vanished at '+level);
   }
   const m=suggest(s);s=play(s,m.a,m.b).state;
  }
  const t=makeLevel(level),i=redPieces(t)[0];
  assert.ok(play(t,i,i,{booster:'cut'}).state.goals[0].done>=1,'A tool approves a reject');
 }
 assert.ok(back>40&&yes>20,'The size of a match has to matter: '+back+' back, '+yes+' approved');
}
console.log('Three rules, their drills and tool interactions passed.');

/* Every case in the plan, calibrated or not, can be dealt, saved and won. */
assert.equal(CAMPAIGN_LENGTH,6000);assert.equal(millPlans.length,1000);assert.equal(new Set(SHAPES.map(s=>s.id)).size,SHAPES.length);
assert.ok(!onLongFile(3001)&&!onLongFile(5001)&&!onLongFile(6000)&&onLongFile(6001));
const mix=c=>[c.recipe,c.shape,c.extra].join('/'),before=new Set(CAMPAIGN.slice(0,5000).filter(c=>!c.filed).map(mix));
for(let k=5000;k<6000;k++){assert.ok(!before.has(mix(CAMPAIGN[k])),'A sheet, job and extra come back at '+(k+1));before.add(mix(CAMPAIGN[k]))}
for(let k=5000;k<6000;k+=10)for(const f of ['shape','recipe'])assert.equal(new Set(CAMPAIGN.slice(k,k+10).map(c=>c[f])).size,10,'Repeated '+f+' at '+(k+1));
function load(s){
 const kinds=new Set(s.obstacles.filter(Boolean).map(o=>o.type));
 return kinds.size+[s.gravity.rotates,s.portals.length,s.current.length,s.seams.length,s.patches,s.fold,s.concept,s.cargoStarts.length].filter(Boolean).length;
}
const profile=init({highest:1,stars:{},mode:'journey',coins:0,boosts:{cut:0,cross:0,prism:0},equipped:0,settings:{theme:'dark',musicVolume:40,soundVolume:72}});
const roundtrip=async save=>readSave(new Blob([encodeSave(save)]));
const openings=new Set();
let tuned=0,wins=0;
for(let level=5001;level<=6000;level++){
 const plan=CAMPAIGN[level-1],slot=(level-1)%10,s=makeLevel(level),measured=!millPlans[level-5001].endsWith(' -');
 openings.add(key([s.mask,s.tiles.map(t=>t?.c),s.obstacles,s.goals]));
 if(level%50===1)assert.equal(plan.shape,NEW_LAYOUTS[level]);
 const debut=Math.floor((level-5001)/10)%25===0&&level<5751;
 assert.equal(!!plan.fastener,slot===0||slot===6||debut&&(slot===1||slot===3));
 if(debut&&plan.fastener){assert.equal(plan.fastener,ids[Math.floor((level-5001)/250)]);assert.equal(plan.extra,'');assert.ok(plan.tier<2)}
 assert.ok(load(s)<=(level%50===0?5:debut?3:4),'Too many rules at '+level);
 assert.ok(s.goals.length<=3,'Too many goals at '+level);
 assert.equal(s.boss!==null,slot===9);
 const isNew=ids.includes(plan.fastener);
 if(isNew){
  assert.ok(level>=5001+250*ids.indexOf(plan.fastener),'Early rule at '+level);
  assert.ok(validMarks(s));assert.equal(scenarioName(s),ruleBook[plan.fastener].name);
  const marks=s.tiles.map((_,i)=>ruleMarks(s,i));
  for(const i of markAims(s))assert.ok(s.mask[i]&&(marks[i]||plan.fastener==='sluice'),'Every aim has a mark at '+level);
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
 assert.equal(b.status,'won','Hints on '+level+' '+plan.fastener+' '+(b.goals[0]?.done??'boss'));
 assert.ok(finishBoard(profile,b));assert.ok(!finishBoard(profile,b));
 assert.equal((await roundtrip(profile)).journey.status,'won');wins++;
}
assert.equal(openings.size,1000,'Every deal is different');
console.log(wins+' cases won by hints through saves. '+tuned+' of 1,000 have a measured budget.');

/* Whatever turns a plain piece into a power leaves rejected pieces alone, and every
   coworker's skill keeps a Mill board whole. */
{
 const {placePowers}=await import('./dist/ladder.mjs'),{skillCells}=await import('./dist/engine.mjs');
 let placed=0,copied=0,used=0;
 for(const id of ['sluice','pulp','rejects'])for(const level of CAMPAIGN.flatMap((p,i)=>p.fastener===id?[i+1]:[]).filter((_,k)=>k%9===0)){
  const powered=makeLevel(level);
  if(placePowers(powered,['row','bomb','prism'])){placed++;assert.ok(validMarks(powered),'Starting powers on '+level)}
  // A power on every plain piece in turn, so each marked piece gets its turn as the target.
  for(let i=0;i<81;i++){
   const s=makeLevel(level),t=s.tiles[i];if(!s.mask[i]||!t||t.cargo||t.red||t.p)continue;
   t.p='row';
   for(const [a,b] of bookFolds(s,'copy').filter(x=>x.includes(i))){copied++;assert.ok(validMarks(move(s,a,b,{book:'copy',record:false}).state),'Carbon Copy on '+level)}
  }
  const s=makeLevel(level);
  for(const booster of ['square','lines','near','mend','planes','paint','pair','pause'])for(let i=level%5;i<81;i+=5){
   if(!s.mask[i]||!skillCells(s,booster,i).length)continue;
   const r=move(s,i,i,{booster,record:false});if(!r.valid)continue;
   used++;assert.ok(validMarks(r.state),booster+' on '+level+' at '+i);assert.equal(findMatches(r.state).length,0);
   if(r.state.status==='playing')assert.ok(suggest(r.state),booster+' leaves a move on '+level);
  }
 }
 assert.ok(placed>10&&copied>300&&used>500);
 // Boximus, the Auditor and Karen have no blocker to hit on a reject board, so they approve two pieces.
 const {skillOf}=await import('./dist/crew.mjs'),{COMP}=await import('./dist/office.mjs'),mender=COMP.findIndex(c=>c.tool==='mend');
 for(const level of CAMPAIGN.flatMap((p,i)=>p.fastener==='rejects'?[i+1]:[])){
  const s=Object.assign(makeLevel(level),{partner:mender,uses:0,charge:0,once:true}),i=s.mask.indexOf(true);
  assert.match(skillOf(s).text,/two red-marked/);assert.equal(skillCells(s,'mend',i).length,2);
  const r=move(s,i,i,{booster:'mend',record:false});
  assert.ok(r.valid&&validMarks(r.state)&&r.state.goals[0].done>=2,'Mend on '+level);
  assert.ok(r.state.moves===s.moves-1&&r.state.turn===s.turn);
 }
 assert.match(skillOf({...makeLevel(5510),partner:mender,once:true}).text,/blocker/);
 console.log('Skills, Carbon Copy and starting powers keep the marks whole.');
}

/* A tampered board is refused. */
const bad=async(level,change)=>{
 profile.highest=6000;
 const b=profile.journey=prepBoard(profile,{...makeLevel(level),partner:0,uses:0});
 await roundtrip(profile);change(b.concept,b);
 await assert.rejects(roundtrip(profile),'Accepted a bad '+b.concept.id);
};
for(const change of [c=>c.wheel=99,c=>c.wheel=c.spots[0],c=>c.dug=[c.wheel],c=>c.dug=[5,5],c=>c.dug='5',c=>c.reach=0,c=>c.spots=[],c=>c.extra=1,c=>c.id='constructor',(c,b)=>{b.tiles.find(t=>t&&!t.p).red=true}])await bad(5001,change);
const lump=b=>b.tiles.find(t=>t?.pulp);
for(const change of [c=>c.hold=9,c=>c.need=1,c=>c.spots=[40],(c,b)=>{lump(b).pulp=4},(c,b)=>{lump(b).pulp='1'},(c,b)=>{lump(b).cargo=false},(c,b)=>{lump(b).red=true},(c,b)=>{b.tiles.find(t=>t&&!t.cargo).pulp=1}])await bad(5251,change);
for(const change of [c=>c.hold=0,c=>c.sent=-1,(c,b)=>{b.tiles.find(t=>t?.red).red='yes'},(c,b)=>{for(const t of b.tiles)if(t&&!t.p)t.red=true},(c,b)=>{b.tiles.find(t=>t?.red).p='row'}])await bad(5501,change);
{
 // A Mill rule cannot be smuggled onto an earlier level or the other way round.
 profile.highest=6000;profile.journey={...prepBoard(profile,{...makeLevel(5001),partner:0,uses:0}),level:4001};
 await assert.rejects(roundtrip(profile));
}

/* Someone is already playing endless boards up here. They must load and finish unchanged. */
for(const level of [5001,5010,5020,5251,5501,5751,5999,6000]){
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
assert.equal(CHAPTERS.length,600);assert.equal(REGIONS.length,600);assert.equal(VOLUMES.length,120);
assert.equal(new Set(REGIONS.map(r=>r.name)).size,600,'A chapter title repeats');
assert.equal(new Set(VOLUMES).size,120,'A volume title repeats');
const lines=CHAPTERS.slice(500).flatMap((c,k)=>[c.intro,c.third,c.sixth,c.face,c.end].map(text=>[text,501+k]));
assert.equal(new Set(lines.map(x=>x[0])).size,500,'A line repeats');
for(const [text,chapter] of lines){
 assert.ok(text.length>=12&&text.length<=190,chapter+': '+text);
 assert.doesNotMatch(text,/['"<>&—]|\.\.\./,chapter+': '+text);
}
for(let c=501;c<=600;c++){
 const level=c*10,s=makeLevel(level),boss=bossFor(s);
 assert.equal(boss.name,BOSSES[bossAt(c*10)].name);assert.equal(boss.defeat,CHAPTERS[c-1].end);
 if(boss.rival)assert.ok(SCENES.some(x=>x.level===level&&boss.title.endsWith('Review '+x.title.match(/\d+/)[0])),'No review at '+level);
}
assert.ok(makeLevel(6000).finale&&!makeLevel(5990).finale);assert.match(CHAPTERS[599].end,/Case 6,000 filed/);assert.match(CHAPTERS[549].end,/Case 5,500 filed/);
const reviews=SCENES.filter(x=>x.level>5000&&x.act===ACTS.indexOf('The river'));
assert.equal(reviews.length,30);assert.equal(reviews[0].title,'Review 151');
globalThis.document={createElement(){return {setAttribute(){}}}};
const seen=new Set();
for(let i=500;i<600;i++){
 const html=stage(i,()=>'');
 assert.ok(html.includes(REGIONS[i].name));assert.doesNotMatch(html,/undefined|NaN/);seen.add(html.match(/--pt-dye:([^"]+)/)[1]);
}
assert.equal(seen.size,20);assert.equal(stage(600,()=>''),'');
assert.equal(CAMPAIGN_BONUSES,600);
const names=new Set(),save=init({highest:6001,stars:Object.fromEntries(Array.from({length:6000},(_,i)=>[i+1,1])),mode:'bonus',coins:0,stamps:{},boosts:{cut:0,cross:0,prism:0},companions:{0:1},equipped:0,settings:{theme:'dark',musicVolume:40,soundVolume:72}});
today(save);
for(let c=1;c<=600;c++){
 if(c>500)names.add(bonusInfo(c).name);else{assert.ok(bonusInfo(c).name);continue}
 let b=save.bonus=bonusBoard(c);
 assert.ok(!findMatches(b).length);assert.equal((await roundtrip(save)).bonus.shape,b.shape);
 while(b.status==='playing'){const m=suggest(b);b=save.bonus=move(b,m.a,m.b,{record:false}).state}
 assert.equal(b.status,'won','Hints on bonus '+c);assert.ok(fileBonus(save,b));
}
assert.equal(names.size,100);assert.equal(Object.keys((await roundtrip(save)).stamps).length,100);
{ // Blueline stands on stage in every chapter that mentions her, and in no other.
 const {blueline}=await import('./dist/mill-scenes.mjs'),{millScenes}=await import('./dist/mill-story.mjs'),{STORY_ART}=await import('./dist/story-art.mjs');
 millScenes.forEach((c,k)=>assert.equal(!!blueline(501+k),/Blueline/.test(Object.values(c).join(' ')),'Blueline in '+c.name));
 for(let k=1;k<=6;k++)assert.ok(existsSync('dist/story-blueline-'+k+'.webp')&&STORY_ART.blueline[k-1]);
 // The downloaded copy does carry them, because it has nowhere to fetch them from.
 assert.ok(!readFileSync('dist/sw.js','utf8').includes('"story-blueline'),'Her pictures should load with a scene, not with the game');
}
console.log('100 chapters, 30 reviews, 20 stage sets and 100 bonus cases passed.');

if(process.argv[2]){
 const moved=JSON.parse(readFileSync(new URL('./mill-moves.json',import.meta.url),'utf8'));
 const cases=JSON.parse(readFileSync(process.argv[2])),groups={},wide=[];
 for(const item of cases){
  // Bosses were played on their plain sheet, before tune-bosses.mjs adds the marks.
  assert.equal(item.moves,makeLevel(item.level,0,{tune:false}).moves+2,'Stale run at '+item.level);assert.equal(item.rows.length,200);
  const kind=kindOf(item.level),at=summary(item.rows,item.moves);
  // These were set by 384 plays each with a coworker, so the players without one read low.
  if(item.level in moved)continue;
  // 200 plays put one level in a thousand seven points out by luck, and 5178, 5451 and 5901 really
  // are three to six points hard. docs/sixth-thousand.md lists them. Nothing may be ten points out.
  const gap=Math.max(bands[kind][1]-at.rate,at.rate-bands[kind][2]);
  assert.ok(gap<=.1,'Win rate at '+item.level);if(gap>.07)wide.push(item.level);
  (groups[kind]??=[]).push(at);
 }
 for(const [kind,list] of Object.entries(groups)){
  const mean=key=>list.reduce((n,x)=>n+x[key],0)/list.length,[,low,high]=bands[kind];
  // Only three levels are 'first', so half a point there is a single play in each.
  assert.ok(mean('rate')>=low-.005&&mean('rate')<=high,kind+' win rate');
 }
 assert.ok(wide.length<=5,'Too many levels far from their band: '+wide.join(', '));
 console.log(cases.length+' measured cases match the shipped deals and land in range.');
}
