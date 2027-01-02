// Coworkers' skills and the help budget. See dist/crew.mjs.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {makeLevel,move,legalMoves,skillCells,findMatches,guardianClock,FREE_MOVES} from './dist/engine.mjs';
import {init,prepBoard,recordMove,finishBoard,today} from './dist/progress.mjs';
import {COMP,EQUIPMENT} from './dist/office.mjs';
import {HELP,SKILLS,helpFor,onDuty,skillOf,ready,spent,aimless} from './dist/crew.mjs';
import {skillAim,mateButton,skillCard,crewNews,crewNewsDue,crewGift} from './dist/crew-ui.mjs';
import {staffRoom,staffCard} from './dist/staffroom.mjs';
import {prepBenefits,openCase,closeCase} from './dist/benefits.mjs';
import {prepareExtras} from './dist/overtime.mjs';
import {prepSchedule} from './dist/schedule.mjs';
import {encodeSave,readSave} from './dist/transfer.mjs';
import {controlInfo} from './dist/guide.mjs';
import {petName} from './dist/pets-ui.mjs';
import {lossTips} from './dist/loss-tip.mjs';
// Safes and memos hand back a move when they open.
const gifts=b=>b.obstacles.filter(o=>['safe','memo'].includes(o?.type)).length;
const clone=x=>JSON.parse(JSON.stringify(x));
const settings={theme:'dark',music:true,sound:true,muted:false,motion:true,haptic:true,training:true,hints:true,musicVolume:40,soundVolume:72};
const all=n=>Object.fromEntries(Array.from({length:n},(_,i)=>[i+1,2]));
function save(highest,partner=0){
 const s={version:2,mode:'journey',coins:500,highest,stars:all(highest-1),streak:0,companions:Object.fromEntries(COMP.filter(c=>c.unlock<highest).map(c=>[c.sprite,1])),equipped:0,boosts:{cut:0,cross:0,prism:0},settings:{...settings},seen:{},certified:{},finds:{},records:{},trial:null,journey:null};
 init(s);today(s);prepareExtras(s);prepBenefits(s);prepSchedule(s);if(s.companions[partner])s.equipped=partner;return s;
}
const deal=(s,l=s.highest,retry=false)=>{const b=onDuty(makeLevel(l),s.equipped);prepBoard(s,b);openCase(s,b,retry);return s.journey=b};
const roundTrip=s=>readSave(new Blob([encodeSave(s)],{type:'application/json'}));

// Nobody is simply bigger. Three coworkers share each skill, and the quick one pays nothing extra.
assert.equal(COMP.length,24);
assert.equal(new Set(COMP.map(c=>[c.tool,c.cost,c.scraps].join())).size,24);
for(const [id,k] of Object.entries(SKILLS)){
 const team=COMP.filter(c=>c.tool===id).sort((a,b)=>a.cost-b.cost);
 assert.equal(team.length,3,id);assert.ok(k.text.length<100&&k.when.length<60);
 team.forEach((c,i)=>assert.ok(!i||c.scraps>=team[i-1].scraps&&c.cost>team[i-1].cost,c.name));
}

// The budget. A first try is the measured board with two extra moves, for everyone and everywhere.
for(const level of [60,100,301,701,1501,2900,3500])for(const c of COMP){
 const s=save(level,c.sprite),b=deal(s),base=makeLevel(level).moves;
 assert.equal(b.moves,base+HELP.moves,c.name+' '+level);assert.equal(b.initialMoves,b.moves);
 assert.ok(b.charge<skillOf(b).cost,'The meter always has something to fill');
 assert.equal(b.once,true);
}
// Equipment helps a level that is played again, and so does Pip.
{const s=save(310);let b=deal(s);const first=b.moves;
 Object.assign(b,{status:'lost',moves:0});finishBoard(s,b);closeCase(s,b);
 b=deal(s);assert.equal(b.moves,first+3,'Trolley and desk on a second try at a boss');
 s.benefits.help.losses=2;b=deal(s,310,true);assert.equal(b.moves,first+6);
 b=deal(s,311);assert.equal(b.moves,makeLevel(311).moves+2);
 s.mode='replay';const r=onDuty(makeLevel(50),0);prepBoard(s,r);assert.equal(r.moves,makeLevel(50).moves+5)}

// Every skill on real boards: it works, costs no move, strikes no blow for the boss, leaves a
// settled board that saves and loads, and never works twice.
const seen={};
for(const level of [64,110,200,305,480,710,1005,1260,1501,1720,2005,2210,2900,3050,3260,3500,3760,4200,6100,9500])for(const c of COMP.slice(0,24)){
 if(seen[c.tool+level])continue;seen[c.tool+level]=true;
 const s=save(level,c.sprite);let b=deal(s);
 for(let i=0;i<3&&b.status==='playing';i++){const m=legalMoves(b)[0],r=move(b,m.a,m.b);recordMove(s,r.state,r.frames);b=s.journey=r.state}
 if(b.status!=='playing')continue;
 b.charge=c.cost;assert.ok(ready(b));
 const at=b.tiles.findIndex((t,i)=>move(b,i,i,{booster:c.tool,record:false}).valid);
 if(at<0){assert.equal(c.tool,'mend',c.tool+' '+level);assert.ok(!b.obstacles.some(Boolean));assert.ok(skillAim(b).stuck);continue}
 const aim=skillAim(b,at);assert.ok(aimless(c.tool)||aim.confirm&&aim.cells.includes(at));assert.equal(aim.bad,'');
 const r=move(b,at,at,{booster:c.tool}),n=r.state;
 assert.ok(r.valid);assert.ok(n.status!=='playing'||n.moves===b.moves-1+gifts(b)-gifts(n),c.tool+' '+level);assert.equal(n.turn,b.turn);assert.ok(n.score>=b.score);
 assert.ok(!r.frames.some(f=>f.kind==='attack'));assert.equal(findMatches(n).length,0);
 const fired=s.stats.fired;recordMove(s,n,r.frames,true,c.tool);assert.ok(s.stats.fired>=fired);
 if(n.status!=='playing')continue;
 assert.ok(spent(n)&&!ready(n));assert.equal(n.uses,1);
 s.journey=n;const back=await roundTrip(s);assert.deepEqual(back.journey.tiles,n.tiles);assert.equal(back.journey.free,n.free);
 const m=legalMoves(n)[0],later=move(n,m.a,m.b);recordMove(s,later.state,later.frames);assert.equal(later.state.charge,0,'A used skill does not fill again');
 if(c.tool==='pause'){
  // Two free moves. The clock, the boss and everything that creeps stand still.
  let p=n;for(let k=FREE_MOVES;k--&&p.status==='playing';){assert.equal(p.free,k+1);const m=legalMoves(p)[0],r=move(p,m.a,m.b);p=r.state;assert.equal(p.turn,n.turn);assert.ok(p.moves>=n.moves);assert.ok(!r.frames.some(f=>f.kind==='attack'))}
  if(p.status==='playing'){assert.equal(p.free,undefined);const m=legalMoves(p)[0];assert.equal(move(p,m.a,m.b).state.turn,n.turn+1)}
 }
}
assert.ok(Object.keys(seen).length>100);

// A board that was in play before keeps its old tool, price and refills.
{const s=save(301,22);const b=s.journey=Object.assign(makeLevel(301),{partner:22,charge:59,uses:3});b.moves+=6;b.initialMoves=b.moves;
 assert.equal((await roundTrip(s)).journey.charge,59);
 const k=skillOf(b);assert.deepEqual([k.tool,k.cost,k.once],['prism',59,false]);assert.ok(ready(b));
 const i=b.tiles.findIndex(t=>t?.c>=0),r=move(b,i,i,{booster:k.tool});recordMove(s,r.state,r.frames,true,k.tool);
 assert.equal(r.state.charge,0);assert.equal(r.state.uses,4);assert.ok(!spent(r.state));
 const m=legalMoves(r.state)[0],q=move(r.state,m.a,m.b);recordMove(s,q.state,q.frames);assert.ok(q.state.charge>0)}
// Bad values are refused.
for(const edit of [b=>b.once=false,b=>b.uses=2,b=>b.free=1,b=>b.charge=60]){
 const s=save(301,22);deal(s);const raw=JSON.parse(encodeSave(s));edit(raw.journey);
 await assert.rejects(()=>readSave(new Blob([JSON.stringify(raw)])),/intact/);
}

// What the player reads is what the rules do.
const draw=i=>'<i class="creature">'+i+'</i>';
for(const c of COMP){
 const s=save(701,c.sprite),b=deal(s),page=staffRoom(s,draw,[]),card=staffCard(s,c.sprite,draw,[]);
 for(const html of [page,card]){assert.ok(html.includes(SKILLS[c.tool].text));assert.ok(html.includes('2 extra moves and one skill per level'));assert.ok(html.includes('Ready after '+c.cost+' pieces'));assert.doesNotMatch(html,/undefined|NaN/)}
 assert.ok(skillCard(b,draw(b.partner)).includes(SKILLS[c.tool].text));
 assert.match(mateButton(b,{art:'',active:false,busy:false}),/of \d+ pieces/);
 b.charge=c.cost;assert.match(mateButton(b,{art:''}),/ready!/);
 b.uses=1;b.charge=0;assert.match(mateButton(b,{art:''}),/Back next level/);
 b.status='lost';b.moves=0;assert.ok(!lossTips(s,b).some(t=>t.id==='skill'));
}
// Press and hold tells the same rule as the card, for new boards and for old ones.
{const s=save(701,22),b=deal(s),el={matches:x=>x==='.dk-mate',dataset:{}},hold=()=>controlInfo(el,s,b,{}).text;
 assert.match(hold(),/^Vice’s skill\. .*Clear 28 pieces.*Takes 1 move, once per level/);b.charge=28;assert.match(hold(),/Ready/);
 b.uses=1;b.charge=0;assert.match(hold(),/Used/);delete b.once;assert.match(hold(),/one color\. Free\. Clear 59 pieces to fill the bar again/);
 b.free=2;assert.match(controlInfo({matches:x=>x==='.moves',dataset:{}},s,b,{}).text,/next 2 moves are free/)}
// A pet has the job and the limits of the coworker who trained it, under its own name.
{const s=save(701,22);s.pets={own:{tack:0},looks:{},wins:{},on:'tack'};const b=deal(s),name=petName(s),want=makeLevel(701).moves+2;
 assert.equal(name,'Tack');assert.equal(b.moves,want);assert.equal(b.once,true);assert.equal(skillOf(b).tool,COMP[22].tool);
 const button=mateButton(b,{art:'',name}),card=skillCard(b,'',name),page=staffRoom(s,draw,[],'','',name);
 assert.match(button,/aria-label="Tack · /);assert.match(card,/<small>Tack</);assert.match(page,/Trained by Vice[\s\S]*<h2>Tack</);
 for(const html of [card,page])assert.ok(html.includes(SKILLS[COMP[22].tool].text));
 assert.equal((await roundTrip(s)).pets.on,'tack')}
// One letter for people who had coworkers before, with three tools, once.
{const s=save(301,22);assert.ok(crewNewsDue(s));assert.match(crewNews(s,draw,''),/New tricks[\s\S]*tea trolley and corner desk/);
 assert.ok(crewGift(s));assert.ok(!crewGift(s));assert.deepEqual(s.boosts,{cut:1,cross:1,prism:1});deal(s);assert.equal((await roundTrip(s)).seen.crew,true);
 const fresh=save(5);assert.ok(!crewNewsDue(fresh))}

// The boards themselves have not moved. Same fingerprint as version 2.7.
const hash=createHash('sha256');for(let l=1;l<=3000;l++)hash.update(JSON.stringify(makeLevel(l)));
assert.equal(hash.digest('hex').slice(0,16),'b39c451b7f558e93');
console.log('Crew: 24 coworkers, 8 skills, the budget, saves, old boards and every text agree. Boards 1–3,000 unchanged.');
