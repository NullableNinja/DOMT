// First Drafts: two rules, 1,000 cases and the gate that keeps them closed until every case has
// a move budget. Run with node volume-seven-test.mjs. FAST=1 plays every seventh case.
import './drafts-preview.mjs';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {CAMPAIGN,CAMPAIGN_LENGTH,SHAPES,NEW_LAYOUTS,onLongFile} from './dist/level-catalog.mjs';
import {move,suggest,makeLevel,shuffleBoard,legalMoves,findMatches,bookFolds,skillCells,isSolid} from './dist/engine.mjs';
import {draftRules,shapes,shapesIn,shapesAhead,tracePlan,onPage,notes,reached,walkOrder} from './dist/draftroom.mjs';
import {ruleBook,markAims,ruleMarks,markSpoken,markStatus,markWindow,markStrip,markNudge,validMarks} from './dist/rulebook.mjs';
import {draftPlans} from './dist/draft-budgets.mjs';
import {castOf} from './dist/arrivals.mjs';
import {futureBoard,conceptHint,conceptStatus,afterConceptMove} from './dist/futures.mjs';
import {describeGoals,scenarioName} from './dist/objectives.mjs';
import {init,prepBoard,CHAPTERS} from './dist/progress.mjs';
import {BOSSES,REGIONS,VOLUMES,bossFor} from './dist/office.mjs';
import {bonusBoard,bonusInfo,CAMPAIGN_BONUSES} from './dist/bonus.mjs';
import {SCENES,ACTS} from './dist/redline-story.mjs';
import {stage} from './dist/theater.mjs';
import {draftScenes} from './dist/draft-story.mjs';
import {draftRooms,scribbleGuest} from './dist/draft-scenes.mjs';
import {readSave,encodeSave} from './dist/transfer.mjs';
const ids=Object.keys(draftRules),key=x=>JSON.stringify(x);
assert.deepEqual(ids,['tracing','behind']);
function play(s,a,b,options){
 const before=key(s),r=move(s,a,b,options);
 assert.ok(r.valid,'Move '+a+' to '+b);
 assert.equal(key(s),before,'Mutated the previous board');
 if(r.frames.at(-1)?.state){assert.deepEqual(r.frames.at(-1).state.concept,r.state.concept);assert.deepEqual(r.frames.at(-1).state.goals,r.state.goals)}
 assert.ok(validMarks(r.state),'Broken marks at '+s.level+': '+key(r.state.concept));
 return r;
}
const swaps=s=>legalMoves(s).filter(m=>m.a!==m.b);
const own=(id,n=99)=>CAMPAIGN.flatMap((c,k)=>k>=6000&&c.fastener===id?[k+1]:[]).slice(0,n);
const deal=level=>{const s=makeLevel(level);s.moves=s.initialMoves=70;return s};

/* Each drill teaches its rule and ends in a win. */
for(const [id,level] of [['tracing',6001],['behind',6501]]){
 let s=futureBoard(id);
 assert.equal(s.level,level);assert.ok(validMarks(s));assert.equal(s.goals[0].done,0);assert.ok(!findMatches(s).length);
 while(s.status==='playing'){
  assert.ok(s.turn<6&&s.demoMove,id);assert.deepEqual(conceptHint(s),s.demoMove);
  const {a,b}=s.demoMove,r=play(s,a,b);
  delete r.state.demoMove;afterConceptMove(s,r.state,r.frames);s=r.state;
 }
 assert.equal(s.status,'won');assert.match(conceptStatus(s),/!$/);assert.equal(markSpoken(s),'');assert.equal(markNudge(s),'');
}

/* Shapes: what the swap makes is what the page counts. Nothing else. */
{
 const at=(list,n=5)=>[...shapesIn(n,list.map(([y,x])=>y*n+x),()=>0)].sort().join('');
 assert.equal(at([[0,0],[0,1],[0,2]]),'r');assert.equal(at([[0,0],[1,0],[2,0]]),'c');assert.equal(at([[1,1],[1,2],[2,1],[2,2]]),'s');
 assert.equal(at([[0,0],[0,1],[0,2],[0,3]]),'Rr');assert.equal(at([[0,1],[1,1],[2,1],[3,1]]),'Cc');assert.equal(at(shapes.o.cells),'cor');
 assert.equal(at([[0,3],[0,4],[1,0]]),'','A row stops at the edge of the sheet');
 for(const {cells,name} of Object.values(shapes)){assert.ok(name);assert.ok(cells.length>2&&cells.length<6)}
 const c=(page,filed,draft)=>({page,filed,draft});
 assert.deepEqual(tracePlan(c('rcs',[false,false,false],-1),new Set('r')),{draft:0});
 assert.deepEqual(tracePlan(c('rcs',[false,false,false],0),new Set('r')),{file:0});
 assert.deepEqual(tracePlan(c('rcs',[true,false,false],-1),new Set('r')),{},'Each shape counts once');
 assert.deepEqual(tracePlan(c('rc*o',[false,false,false],0),new Set('rco')),{file:0},'A bigger match covers the small draft');
 assert.deepEqual(tracePlan(c('rc*o',[false,false,false],-1),new Set('rco')),{file:2},'Pip’s needs one copy');
}
{
 let drafted=0,filed=0,lost=0,kept=0,powers=0,confetti=0,pages=0,ahead=0,gifts=0,cleans=0,slips=0;
 for(const level of [...own('tracing',16),...own('tracing').filter(l=>l>6250).slice(0,18)]){
  let s=deal(level),first=key([s.concept.page,s.concept.more]);
  assert.equal(first,key([makeLevel(level).concept.page,makeLevel(level).concept.more]),'The same pages every time');
  for(const p of [s.concept.page,...s.concept.more]){
   const page=onPage(p),own=page.filter(x=>!x.pip).map(x=>x.k).join('');
   assert.ok(page.length<4&&own.length<4,'A page asks for too much: '+p);
   assert.ok(!(p.includes('R')&&p.includes('C')),'Two long shapes on one page');
   assert.ok(!own.includes('o'),'Nobody has to make a corner twice');
   if(level<6251)assert.ok(!p.includes('*'),'Pip is early at '+level);
   if(level>6061)assert.notEqual(p,'rc','A page that traces itself at '+level);
   assert.ok(!/r.*R|R.*r|c.*C|C.*c/.test(p),'Four in a row would be two things at '+level);
  }
  while(s.status==='playing'){
   for(const m of swaps(s)){
    const plain=!s.tiles[m.a].p&&!s.tiles[m.b].p,r=play(s,m.a,m.b),c=s.concept,n=r.state.concept,up=r.state.goals[0].done-s.goals[0].done;
    // Confetti fits any shape. Every other power leaves the page as it is.
    if([m.a,m.b].some(i=>s.tiles[i].p==='prism')){assert.equal(up,1,'Confetti was wasted at '+level);assert.ok(c.draft<0||n.page!==c.page||n.filed[c.draft]||onPage(c.page).every((x,k)=>k===c.draft||c.filed[k]));confetti++;continue}
    if(!plain){assert.ok(!up&&n.draft===c.draft,'A power touched the draft at '+level);powers++;continue}
    assert.ok(up===0||up===1);
    // One swap never makes a shape the hint could not see coming.
    const t=structuredClone(s.tiles);[t[m.a],t[m.b]]=[t[m.b],t[m.a]];
    const made=new Set(findMatches({...s,tiles:t}).flatMap(g=>[...shapesIn(s.n,g.cells,i=>t[i].c)]));
    const seen=shapesAhead(s);for(const k of made)assert.ok(seen.has(k),k+' was hidden at '+level);ahead+=made.size;
    const gift=up&&onPage(c.page).some((x,k)=>x.pip&&!c.filed[k]&&made.has(x.k))&&!(c.draft>=0&&made.has(onPage(c.page)[c.draft].k));
    // Two moves for a page without a slip, and never for anything else.
    const clean=r.state.events.filter(e=>e.type==='clean').length;gifts+=!!gift;cleans+=clean;
    assert.equal(r.state.moves,s.moves-1+2*clean+r.state.events.filter(e=>e.type==='extra-move').length);
    assert.ok(!clean||c.clean&&onPage(c.page).some(x=>!x.pip)&&up&&onPage(c.page).length-c.filed.filter(Boolean).length===1);
    if(c.draft>=0&&!up&&n.draft!==c.draft&&n.page===c.page){assert.equal(n.clean,false,'A slip at '+level);assert.equal(r.state.events.some(e=>e.type==='slip'),c.clean,'Nobody said that the draft is gone at '+level);slips++}
    if(up){filed++;assert.equal(n.draft,gift?c.draft:-1)}else if(n.draft>=0&&n.draft!==c.draft)drafted++;else if(c.draft>=0&&n.draft<0)lost++;
    if(c.draft>=0&&made.has(onPage(c.page)[c.draft].k))assert.equal(up,1,'The same shape again has to count at '+level);
    if(n.page!==c.page||n.more.length<c.more.length)pages++;
   }
   // A tool finishes the draft, and never rubs it out.
   if(s.concept.draft>=0){
    const i=s.tiles.findIndex((x,k)=>x&&!x.p&&!x.cargo&&!s.obstacles[k]);
    for(const tool of ['cut','cross','square','near','planes','paint']){const r=move(s,i,i,{booster:tool});if(r.valid){assert.equal(r.state.goals[0].done,s.goals[0].done+1,tool+' left the draft as it was');kept++}}
    if(!s.obstacles.some(Boolean))assert.equal(play(s,i,i,{booster:'mend'}).state.goals[0].done,s.goals[0].done+1,'Mending finishes the draft');
    const mixed=shuffleBoard(s);if(mixed.valid)assert.deepEqual(mixed.state.concept,s.concept,'A shuffle lost the draft');
    for(const [a,b] of bookFolds(s).slice(0,4)){const r=play(s,a,b,{book:true});assert.ok(r.state.concept.draft>=0||r.state.goals[0].done>s.goals[0].done,'A fold lost the draft')}
   }
   const m=suggest(s);s=play(s,m.a,m.b).state;
  }
  assert.equal(s.status,'won','Hints finish '+level);
 }
 assert.ok(drafted>300&&filed>200&&lost>50&&kept>100&&powers>50&&confetti>5&&pages>10&&ahead>1000&&gifts>20&&cleans>20&&slips>50,[drafted,filed,lost,kept,powers,confetti,pages,ahead,gifts,cleans,slips].join());
}
// Nobody has to fish. Whatever a page needs turns up within a move or two, even for the worst
// player there is, who takes any match that does not help.
{
 let waits=0,moves=0,most=0;
 for(const level of own('tracing').filter((_,k)=>k%2)){
  let s=deal(level),dry=0;
  for(let k=0;k<40&&s.status==='playing';k++){
   const c=s.concept,page=onPage(c.page),ahead=shapesAhead(s),need=page.filter((p,j)=>!c.filed[j]&&(c.draft<0||j===c.draft||p.pip)).map(p=>p.k);
   dry=need.some(x=>ahead.has(x))?0:dry+1;most=Math.max(most,dry);waits+=dry>0;moves++;
   assert.ok(dry<(need.includes('o')?12:7),'Nothing to trace for '+dry+' moves at '+level);
   const list=swaps(s).filter(m=>!s.tiles[m.a].p&&!s.tiles[m.b].p),m=list.length?list[(k*7+level)%list.length]:swaps(s)[0];
   s=play(s,m.a,m.b).state;
  }
 }
 assert.ok(waits/moves<.12,'Pages wait too often: '+waits+' of '+moves);
 console.log('A page waited on '+Math.round(waits/moves*100)+'% of moves, '+most+' in a row at most.');
}
// The waiting Rocket really does set up Pip's row of four.
for(let level=6251;level<=7000;level++)if(CAMPAIGN[level-1].tier===16&&CAMPAIGN[level-1].fastener==='tracing'){
 const s=makeLevel(level),i=s.tiles.findIndex(t=>t?.p==='row');
 assert.ok(i>=0,'No Rocket at '+level);assert.equal(s.concept.page,'cs*R');
 const fired=play(s,i,i),drop=fired.frames.find(f=>f.kind==='fall').state;
 assert.ok(shapesAhead(drop).has('R'),'The Rocket sets up nothing at '+level);
}
for(let level=6001;level<=7000;level++){const c=CAMPAIGN[level-1];if(c.fastener==='tracing'&&[8,18].includes(c.tier))assert.equal(makeLevel(level).tiles.filter(t=>t?.p==='prism').length,1,'No Confetti at '+level)}
// Every fifty levels have a board with an idea of its own.
for(let k=6000;k<7000;k+=50)assert.ok(CAMPAIGN.slice(k,k+50).some(c=>c.fastener==='tracing'?c.tier>4&&c.tier<9||c.tier>13:c.fastener==='behind'&&c.tier>4),'Nothing special after '+k);
// An older rule that a skill cannot help has a few obstacles beside it, and both have to be done.
for(let level=6001;level<=7000;level++){
 const page=CAMPAIGN[level-1];if(!['points','headline','pulp','timetable','roller','plate'].includes(page.fastener))continue;
 const s=makeLevel(level);assert.deepEqual(s.goals.map(g=>g.kind),['concept','obstacles'],'Level '+level);
 assert.equal(s.goals[1].total,s.obstacles.filter(o=>o?.goal).length);assert.equal(page.types.length,1);assert.ok(s.goals[1].total>2&&s.goals[1].total<8);
 const half=structuredClone(s);half.goals[0].done=half.goals[0].total;assert.notEqual(half.status,'won');
}
// No two boards about the same thing within five cases, and no older rule twice in a row.
{
 let last=null;
 for(let level=6001;level<=7000;level++){
  const c=CAMPAIGN[level-1];
  if(c.fastener&&level%250>10){const now=[c.fastener,c.tier].join();if(last)assert.ok(level-last.level>5||last.now!==now,'The same idea at '+last.level+' and '+level);last={level,now}}
  for(let b=1;b<5;b++)assert.notEqual(c.recipe,CAMPAIGN[level-1-b].recipe,'The same job at '+(level-b)+' and '+level);
 }
}
console.log('Tracing paper: drafts, copies, powers, tools, shuffles and hints.');

/* A page behind: he goes where the board said he would, and nowhere else. */
{
 let threes=0,walks=0,caught=0,stepped=0,beside=0,carried=0,twos=0,dropped=0,prints=0,keeps=0,long=0;
 const left=s=>s.goals[0].total-s.goals[0].done;
 const laid={shelf:0,pair:0,split:0,stack:0};
 const near=(s,list)=>{const all=new Set(list);for(const i of list)for(const j of [i-s.n,i+s.n,i%s.n?i-1:-1,i%s.n<s.n-1?i+1:-1])if(j>=0&&j<s.mask.length)all.add(j);return all};
 for(const level of own('behind',40)){
  let s=deal(level);
  assert.deepEqual(s.concept.spots,[],'No trail before the first move');
  {const [a,b]=notes(s),y=i=>Math.floor(i/s.n),lay=s.concept.lay;
   if(lay==='shelf')laid.shelf+=notes(s).every(i=>y(i)<3&&!(i%s.n&&i%s.n<s.n-1&&s.mask[i-1]&&s.mask[i+1]));
   if(lay==='pair')laid.pair+=y(a)===y(b)&&b-a===4;
   if(lay==='stack'){const on=notes(s);laid.stack+=on.length===3&&on[1]-on[0]===s.n&&on[2]-on[1]===s.n}
   if(lay==='split')laid.split+=(a%s.n<4)!==(b%s.n<4)}
  assert.equal(notes(s).length,Math.min(s.concept.hold,s.goals[0].total));
  while(s.status==='playing'){
   for(const m of swaps(s)){
    const plain=!s.tiles[m.a].p&&!s.tiles[m.b].p,r=play(s,m.a,m.b),walk=r.frames.findIndex(f=>f.events?.some(e=>e.type==='walk'));
    const up=r.state.goals[0].done-s.goals[0].done;
    if(walk<0){assert.equal(up,0,'A note left without him at '+level);continue}
    walks++;caught+=up;
    const cheer=r.state.events.find(e=>e.type==='cheer');twos+=up>1;threes+=up>2;dropped+=/feet|delivery/.test(cheer?.detail);prints+=r.state.events.some(e=>e.type==='print');
    // Two notes at once get a cheer. Only three are worth a move.
    assert.equal(!!cheer?.detail.includes('+1 move'),up>2);assert.ok(up<2||cheer);
    assert.equal(r.state.moves,s.moves-1+(up>2)+r.state.events.filter(e=>e.type==='extra-move').length,'Moves at '+level);
    const said=s.concept.spots,before=r.frames[walk].state,clear=r.frames.slice(walk).find(f=>f.kind==='clear');
    // The board showed this path before the player moved.
    assert.deepEqual(r.frames[walk].events.find(e=>e.type==='walk').indices,said);
    const got=notes(before).filter(i=>near(s,said).has(i));
    assert.equal(Math.min(got.length,s.goals[0].total-s.goals[0].done),up);
    // He lifts plain pieces on his path and the notes beside it. Powers and blockers stay.
    for(const i of clear.indices)assert.ok((said.includes(i)&&!before.tiles[i].p&&!before.obstacles[i])||before.tiles[i].note&&near(s,said).has(i),'He took something at '+level+' '+i);
    for(const i of said)if(before.tiles[i]?.p){stepped++;assert.ok(!clear.indices.includes(i),'He took a power')}
    for(const i of said)if(before.obstacles[i]&&!isSolid(before,i))beside++;
    if(up===0&&reached(s).length)carried++;
    // A power on its own never costs the player his path. Confetti adds a long one.
    const printed=r.state.events.find(e=>e.type==='print'),path=r.state.concept.spots;
    if(printed&&r.state.status==='playing'&&left(r.state)){
     if(printed.detail.includes('Confetti')){assert.ok(path.length>2,'Confetti left no path at '+level);long++}
     else if(said.length<9){for(const i of said)assert.ok(path.includes(i),'A power lost his path at '+level);keeps+=said.length>0}
    }
    if(r.state.status==='playing')assert.ok(r.state.concept.spots.length<=10&&(!plain||r.state.concept.spots.length));
   }
   const i=notes(s)[0];
   if(i!=null&&!s.obstacles[i])assert.equal(play(s,i,i,{booster:'cut'}).state.goals[0].done,s.goals[0].done+1,'Scissors reach a note');
   if(i!=null&&!s.obstacles.some(Boolean)){const r=play(s,i,i,{booster:'mend'});assert.equal(r.state.goals[0].done-s.goals[0].done,Math.min(2,notes(s).length));assert.ok(skillCells(s,'mend',i).length<=2)}
   const m=suggest(s);s=play(s,m.a,m.b).state;
  }
  assert.equal(s.status,'won','Hints finish '+level);assert.equal(notes(s).length>=0,true);
 }
 assert.ok(walks>300&&caught>200&&stepped>5&&carried>10&&twos>10&&threes>3&&dropped>5&&prints>5&&keeps>5&&long>2,[walks,caught,stepped,beside,carried,twos,threes,dropped,prints,keeps,long].join());
 assert.ok(Object.values(laid).every(n=>n>1),'Notes are not where the board wants them: '+key(laid));
 assert.deepEqual(walkOrder(9,[0,1,2,11,20]),[0,1,2,11,20]);assert.deepEqual(walkOrder(9,[]),[]);
}
console.log('A page behind: the trail is a promise, powers stay, and only he picks up notes.');

/* Every case in the plan can be dealt and saved, and stays inside its cast. */
assert.equal(CAMPAIGN_LENGTH,7000);assert.equal(draftPlans.length,1000);assert.equal(new Set(SHAPES.map(s=>s.id)).size,SHAPES.length);
assert.ok(!onLongFile(6001)&&!onLongFile(7000)&&onLongFile(7001));
const mix=c=>[c.recipe,c.shape,c.extra].join('/'),seen=new Set(CAMPAIGN.slice(0,6000).filter(c=>!c.filed).map(mix));
for(let k=6000;k<7000;k++){assert.ok(!seen.has(mix(CAMPAIGN[k])),'A sheet, job and extra come back at '+(k+1));seen.add(mix(CAMPAIGN[k]))}
for(let k=6000;k<7000;k+=10)for(const f of ['shape','recipe'])assert.equal(new Set(CAMPAIGN.slice(k,k+10).map(c=>c[f])).size,10,'Repeated '+f+' at '+(k+1));
const profile=init({highest:1,stars:{},mode:'journey',coins:0,boosts:{cut:0,cross:0,prism:0},equipped:0,settings:{theme:'dark',musicVolume:40,soundVolume:72}});
let wins=0,measured=0;
for(let level=6001;level<=7000;level++){
 const plan=CAMPAIGN[level-1],slot=(level-1)%10,s=makeLevel(level),cast=castOf(level),tuned=!draftPlans[level-6001].endsWith(' -');measured+=tuned;
 const kinds=new Set(s.obstacles.filter(Boolean).map(o=>o.type)),isNew=ids.includes(plan.fastener);
 const load=kinds.size+[s.gravity.rotates,s.portals.length,s.current.length,s.seams.length,s.patches,s.fold,s.concept,s.cargoStarts.length].filter(Boolean).length;
 assert.ok(load<=(level%50===0?4:3),'Too many rules at '+level);assert.ok(s.goals.length<=3);assert.equal(s.boss!==null,slot===9);
 if(slot!==9)for(const k of kinds)assert.ok(cast.includes(k),k+' is not in the cast at '+level);
 if(level%50===1)assert.equal(plan.shape,NEW_LAYOUTS[level]);
 if(isNew){
  assert.ok(level>=(plan.fastener==='tracing'?6001:6501),'Early rule at '+level);
  assert.ok(validMarks(s));assert.equal(scenarioName(s),ruleBook[plan.fastener].name);
  for(const i of markAims(s))assert.ok(s.mask[i]);
  assert.doesNotMatch(s.tiles.map((_,i)=>ruleMarks(s,i)).join('')+markStrip(s)+markStatus(s)+markSpoken(s)+markNudge(s)+describeGoals(s)[0].detail,/NaN|undefined/);
  assert.ok(markWindow(s).every(i=>i>=0&&i<s.n*s.n));
  // The draft and the trail come back from a save exactly as they were.
  let b=s;for(let k=0;k<2;k++){const m=suggest(b);b=move(b,m.a,m.b).state}
  if(b.status==='playing'){
   profile.highest=level;profile.streak=0;profile.journey=prepBoard(profile,{...b,partner:0,uses:0});
   const back=(await readSave(new Blob([encodeSave(profile)]))).journey;
   assert.deepEqual(back.concept,b.concept);assert.deepEqual(suggest(back),suggest(b));
   for(const spoil of [c=>{c.sent=-1;c.draft=9},c=>{c.spots=[81]},c=>{c.extra=1}]){const bad=structuredClone(b);spoil(bad.concept);assert.ok(!validMarks(bad),'A broken '+plan.fastener+' board was accepted')}
  }
 }
 if(!tuned||process.env.FAST&&level%7)continue;
 let b=s;while(b.status==='playing'){const m=suggest(b);b=move(b,m.a,m.b,{record:false}).state}
 assert.equal(b.status,'won','Hints lose '+level);wins++;
}
console.log('1,000 cases dealt inside their casts. '+measured+' measured, '+wins+' won by hints.');

/* The story: 20 volumes, 100 chapters, 30 reviews and 100 bonus cases. */
assert.equal(REGIONS.length,700);assert.equal(CHAPTERS.length,700);assert.equal(VOLUMES.length,140);
assert.equal(new Set(REGIONS.map(r=>r.name)).size,700,'A chapter title repeats');assert.equal(new Set(VOLUMES).size,140,'A volume title repeats');
const lines=CHAPTERS.slice(600).flatMap((c,k)=>[c.intro,c.third,c.sixth,c.face,c.end].map(text=>[text,601+k]));
assert.equal(new Set(lines.map(x=>x[0])).size,500,'A line repeats');
for(const [text,chapter] of lines){assert.ok(text.length>=12&&text.length<=180,chapter+': '+text);assert.doesNotMatch(text,/['"<>&—]|\.\.\./,chapter+': '+text)}
for(let c=601;c<=700;c++){
 const level=c*10,s=makeLevel(level),boss=bossFor(s);
 assert.equal(boss.name,BOSSES[(c-1)%30].name);assert.equal(boss.defeat,CHAPTERS[c-1].end);
 if(boss.rival)assert.ok(SCENES.some(x=>x.level===level&&boss.title.endsWith('Review '+x.title.match(/\d+/)[0])),'No review at '+level);
}
assert.ok(makeLevel(7000).finale&&!makeLevel(6990).finale);assert.match(CHAPTERS[699].end,/Case 7,000 filed/);assert.match(CHAPTERS[649].end,/Case 6,500 filed/);
const reviews=SCENES.filter(x=>x.level>6000&&x.act===ACTS.indexOf('First drafts'));
assert.equal(reviews.length,30);assert.equal(reviews[0].title,'Review 181');for(const x of reviews)for(const l of [...x.before,...x.after,{text:x.lose}])assert.ok(l.text.length<=80,x.id+' '+l.text);
globalThis.document={createElement(){return {setAttribute(){}}}};
const dyes=new Set();
for(let i=600;i<700;i++){const html=stage(i,()=>'');assert.ok(html.includes(REGIONS[i].name));assert.doesNotMatch(html,/undefined|NaN/);dyes.add(html.match(/--pt-dye:([^"]+)/)[1])}
assert.equal(dyes.size,20);assert.equal(stage(700,()=>''),'');
for(let i=0;i<600;i++)assert.ok(!dyes.has(stage(i,()=>'').match(/--pt-dye:([^"]+)/)[1]),'A curtain from chapter '+(i+1)+' comes back');
for(const draw of Object.values(draftRooms))assert.doesNotMatch(draw(),/undefined|NaN/);
// Once he has come down the stairs, Scribble stands in every chapter that mentions him, and in no other.
draftScenes.forEach((c,k)=>{if(k>=49)assert.equal(!!scribbleGuest(601+k),/Scribble/.test(Object.values(c).join(' ')),'Scribble in '+c.name);assert.ok(k>=49||!/Scribble/.test(JSON.stringify(c)),'Somebody says his name too early in '+c.name)});
assert.equal(CAMPAIGN_BONUSES,700);
const names=new Set();let shortest=99,longest=0,total=0;
for(let c=601;c<=700;c++){
 names.add(bonusInfo(c).name);let b=bonusBoard(c);assert.ok(!findMatches(b).length);
 while(b.status==='playing'){const m=suggest(b);b=move(b,m.a,m.b,{record:false}).state}
 assert.equal(b.status,'won','Hints on bonus '+c);shortest=Math.min(shortest,b.turn);longest=Math.max(longest,b.turn);total+=b.turn;
}
assert.equal(names.size,100);
console.log('100 chapters, 30 reviews, 20 stage sets and 100 bonus cases passed. Hints need '+shortest+' to '+longest+' moves for a bonus, '+total/100+' on average.');

/* Without the preview flag players see nothing of this until every case is measured. */
if(draftPlans.some(row=>row.endsWith(' -'))){
 const look="const {CAMPAIGN_LENGTH,onLongFile}=await import('./dist/level-catalog.mjs'),{REGIONS,VOLUMES}=await import('./dist/office.mjs'),{SCENES}=await import('./dist/redline-story.mjs'),{CAMPAIGN_BONUSES}=await import('./dist/bonus.mjs'),{makeLevel}=await import('./dist/engine.mjs');console.log(JSON.stringify([CAMPAIGN_LENGTH,onLongFile(6001),REGIONS.length,VOLUMES.length,SCENES.filter(x=>x.level>6000).length,CAMPAIGN_BONUSES,!!makeLevel(7000).finale,!!makeLevel(6001).concept]))";
 const seen=JSON.parse(execFileSync(process.execPath,['--input-type=module','-e',look],{cwd:new URL('.',import.meta.url),encoding:'utf8'}));
 assert.deepEqual(seen,[6000,true,600,120,0,600,false,false],'First Drafts opened to players');
 console.log('Closed to players: '+draftPlans.filter(row=>row.endsWith(' -')).length+' cases still to measure.');
}
