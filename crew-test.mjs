// Coworkers' skills and the help budget. See dist/crew.mjs.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {makeLevel,move,legalMoves,skillCells,findMatches,guardianClock,FREE_MOVES} from './dist/engine.mjs';
import {init,prepBoard,recordMove,finishBoard,today} from './dist/progress.mjs';
import {COMP,EQUIPMENT} from './dist/office.mjs';
import {HELP,SKILLS,helpFor,onDuty,skillOf,ready,spent,aimless} from './dist/crew.mjs';
import {skillAim,skillSays,skillHush,mateButton,skillCard,crewNews,crewNewsDue,crewGift} from './dist/crew-ui.mjs';
import {staffRoom,staffCard} from './dist/staffroom.mjs';
import {prepBenefits,openCase,closeCase} from './dist/benefits.mjs';
import {prepareExtras} from './dist/overtime.mjs';
import {prepSchedule} from './dist/schedule.mjs';
import {encodeSave,readSave} from './dist/transfer.mjs';
import {controlInfo} from './dist/guide.mjs';
import {lossTips} from './dist/loss-tip.mjs';
import {describeGoals,progressOf} from './dist/objectives.mjs';
import {hintBoard,markProgress} from './dist/rulebook.mjs';
// Safes and memos hand back a move when they open.
const gifts=b=>b.obstacles.filter(o=>['safe','memo'].includes(o?.type)).length;
const clone=x=>JSON.parse(JSON.stringify(x));
const settings={theme:'dark',music:true,sound:true,muted:false,motion:true,haptic:true,training:true,hints:true,musicVolume:40,soundVolume:72};
const all=n=>Object.fromEntries(Array.from({length:n},(_,i)=>[i+1,2]));
function save(highest,partner=0){
 const s={version:2,mode:'journey',coins:500,highest,stars:all(highest-1),streak:0,companions:{...Object.fromEntries(COMP.filter(c=>c.unlock<highest).map(c=>[c.sprite,1])),[partner]:1},equipped:0,boosts:{cut:0,cross:0,prism:0},settings:{...settings},seen:{},certified:{},finds:{},records:{},trial:null,journey:null};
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

// A skill costs a move, so a spot that brings nothing says so before the second tap. Every coworker,
// on every kind of board, a few moves in, with the real move as the judge.
const kindOf=b=>b.boss!==null?'boss':b.concept?'mark':b.goals.some(g=>g.kind==='cargo')?'parcels':b.goals.some(g=>g.kind==='seams')?'stitches':b.goals.some(g=>g.kind==='restore')?'restore':b.goals.some(g=>g.kind==='obstacles')?'blockers':'colors';
const WASTE='Nothing you need there · tap again: 1 move',WAIT='Nothing useful in reach · tap again: 1 move';
{const tally={},met={},table=[];
 for(let l=20;l<5000;l+=37){let b=makeLevel(l);for(let k=0;k<6&&b.status==='playing';k++){const m=legalMoves(b),x=m[k*7%m.length];b=move(b,x.a,x.b,{record:false}).state}
  const kind=kindOf(b);if(b.status!=='playing'||b.moves<2||(met[kind]=(met[kind]||0)+1)>(kind==='mark'?14:5))continue;table.push([kind,b])}
 assert.deepEqual(Object.keys(met).sort(),['blockers','boss','colors','mark','parcels','restore','stitches']);
 for(const c of COMP)for(const [kind,board] of table){
  const b=Object.assign(clone(board),{partner:c.sprite,once:true,charge:c.cost,uses:0}),same=JSON.stringify(b),t=tally[c.name+' '+kind]??={aims:0,warned:0};
  const open=skillAim(b);assert.equal(open.warn,'');if(open.stuck)continue;
  for(let i=c.sprite%4;i<b.mask.length;i+=4){
   if(!b.mask[i])continue;const aim=skillAim(b,i);if(aim.bad)continue;
   const r=move(b,i,i,{booster:c.tool});if(!r.valid){assert.ok(aimless(c.tool));continue}
   t.aims++;const n=r.state,at=c.name+' '+b.level+' '+i,was=describeGoals(b).map(progressOf),hp=x=>x.obstacles.reduce((s,o)=>s+(o?o.hp:0),0)+(x.seams||[]).reduce((s,e)=>s+e.hp,0),powers=x=>x.tiles.filter(t=>t?.p).length;
   const better=x=>describeGoals(x).some((g,k)=>progressOf(g)>was[k])||hp(x)<hp(b)||powers(x)>powers(b),first=r.frames.find(f=>f.kind==='fall')?.state||n;
   if(aim.warn){
    // The cut itself brought nothing. Anything good after it came with new pieces.
    t.warned++;assert.equal(aim.warn,aimless(c.tool)?WAIT:WASTE);assert.ok(aim.confirm,'The second tap still uses it');
    assert.ok(!better(first),at);if(better(n)){t.lucky=(t.lucky||0)+1;assert.ok(r.frames.filter(f=>f.kind==='clear').length>1,at)}
    assert.ok(!['pair','pause','mend'].includes(c.tool)&&kind!=='boss',at);
   }else if(!['pair','pause'].includes(c.tool)&&!better(n)){
    // Silent without a goal or a blocker: a power on the way, a parcel lower down, or a mark further on.
    const cargo=x=>x.tiles.flatMap((t,i)=>t?.cargo?[i]:[]).join();
    assert.ok(r.frames.some(f=>f.created?.length)||cargo(n)!==cargo(b)||cargo(first)!==cargo(b)||b.concept&&markProgress(move(hintBoard(b),i,i,{booster:c.tool}).state)>markProgress(hintBoard(b)),at);
   }
  }
  assert.equal(JSON.stringify(b),same,'Aiming changes nothing');
 }
 // Everyone was tried on at least three kinds. Those who aim were warned on some, never at a boss.
 for(const c of COMP){const seen=Object.keys(met).filter(k=>tally[c.name+' '+k]?.aims);assert.ok(seen.length>=3,c.name+' '+seen);
  if(['near','paint','square'].includes(c.tool))assert.ok(seen.filter(k=>tally[c.name+' '+k].warned).length>=3,c.name);
  if(c.tool==='lines')assert.ok(seen.some(k=>tally[c.name+' '+k].warned),c.name)}
 const aims=Object.values(tally).reduce((n,t)=>n+t.aims,0),[warned,lucky]=['warned','lucky'].map(k=>Object.values(tally).reduce((n,t)=>n+(t[k]||0),0));console.log('Aims tried: '+aims+', warned: '+warned+', of which a lucky fall would have helped '+lucky+'.')}
// The rule on a board small enough to read: only red counts, and nothing lines up afterwards by itself.
{const b=makeLevel(1);Object.assign(b,{boss:null,concept:null,obstacles:b.obstacles.map(()=>null),seams:[],goals:[{kind:'color',c:0,total:9,done:0}],status:'playing',moves:9,once:true,uses:0});delete b.opening;
 b.mask.forEach((ok,i)=>{if(ok)b.tiles[i]={c:1+(i%b.n+2*Math.floor(i/b.n))%4,p:null}});
 const mid=(b.n>>1)*(b.n+1),use=(tool,x=b)=>skillAim({...x,partner:COMP.find(c=>c.tool===tool).sprite},mid),quiet=(tool,edit)=>{const x=clone(b);edit(x);assert.equal(use(tool,x).warn,'',tool)};
 // Whatever the refill brings, only what lies there speaks.
 for(b.rng=1;b.rng<60;b.rng++){assert.equal(use('square').warn,WASTE);assert.equal(use('near').warn,WASTE)}
 const {cells,confirm}=use('square');assert.equal(cells.length,9);assert.ok(confirm);
 quiet('square',x=>x.tiles[mid+1].c=0);
 // Three reds outside the cut that fall into one row are a plan, not luck.
 quiet('square',x=>{for(const j of [mid-2*b.n-1,mid-2*b.n,mid+b.n-2])x.tiles[j].c=0});
 quiet('square',x=>x.obstacles[mid+1]={type:'crate',hp:2,goal:false});
 quiet('square',x=>Object.assign(x,{boss:0,bossHP:30,maxHP:40,phase:1,goals:[]}));
 quiet('pair',()=>{});quiet('pause',()=>{});
 // A board from before the rules changed fires at once and costs nothing, so it is never warned.
 const old=clone(b);delete old.once;assert.ok(!use('near',old).warn)}

// The line under the board says it, a screen reader hears it every time, and it leaves with the skill.
{const line={innerHTML:'',set textContent(x){this.innerHTML=x},querySelector(){return /sk-say/.test(this.innerHTML)||null}},aloud={textContent:''};
 skillSays(line,'Tap again · 1 move');assert.doesNotMatch(line.innerHTML,/sk-waste/);assert.equal(aloud.textContent,'');
 skillSays(line,'Tap again · 1 move',WASTE,aloud);assert.ok(line.innerHTML.includes('sk-waste">'+WASTE));assert.equal(aloud.textContent,WASTE);
 skillSays(line,'',WASTE,aloud);assert.notEqual(aloud.textContent,WASTE);assert.equal(aloud.textContent.trim(),WASTE);
 skillHush(line);assert.equal(line.innerHTML,'');line.textContent='Tap the other power';skillHush(line);assert.equal(line.innerHTML,'Tap the other power')}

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
 assert.match(mateButton(b,{art:'',active:false}),/of \d+ pieces/);
 b.charge=c.cost;assert.match(mateButton(b,{art:''}),/ready!/);
 b.uses=1;b.charge=0;assert.match(mateButton(b,{art:''}),/Back next level/);
 b.status='lost';b.moves=0;assert.ok(!lossTips(s,b).some(t=>t.id==='skill'));
}
// Press and hold tells the same rule as the card, for new boards and for old ones.
{const s=save(701,22),b=deal(s),el={matches:x=>x==='.dk-mate',dataset:{}},hold=()=>controlInfo(el,s,b,{}).text;
 assert.match(hold(),/^Vice’s skill\. .*Clear 28 pieces.*Takes 1 move, once per level/);b.charge=28;assert.match(hold(),/Ready/);
 b.uses=1;b.charge=0;assert.match(hold(),/Used/);delete b.once;assert.match(hold(),/one color\. Free\. Clear 59 pieces to fill the bar again/);
 b.free=2;assert.match(controlInfo({matches:x=>x==='.moves',dataset:{}},s,b,{}).text,/next 2 moves are free/)}
// A pet keeps its coworker company. The seat, the name and the skill stay the coworker's.
{const s=save(701,22);const plain=deal(s),t=save(701,22);t.pets={own:{tack:0},looks:{},wins:{},on:'tack'};const b=deal(t),name=COMP[22].name;
 assert.equal(b.moves,plain.moves);assert.equal(b.once,true);assert.equal(skillOf(b).tool,COMP[22].tool);
 for(const html of [mateButton(b,{art:''}),skillCard(b,''),staffRoom(t,draw,[])]){assert.ok(html.includes(name)&&html.includes(SKILLS[COMP[22].tool].text));assert.doesNotMatch(html,/Tack|[Tt]rained|Training/)}
 assert.equal((await roundTrip(t)).pets.on,'tack')}
// One letter for people who had coworkers before, with three tools, once.
{const s=save(301,22);assert.ok(crewNewsDue(s));assert.match(crewNews(s,draw,''),/New tricks[\s\S]*tea trolley and corner desk/);
 assert.ok(crewGift(s));assert.ok(!crewGift(s));assert.deepEqual(s.boosts,{cut:1,cross:1,prism:1});deal(s);assert.equal((await roundTrip(s)).seen.crew,true);
 const fresh=save(5);assert.ok(!crewNewsDue(fresh))}

// The boards past the newly dealt ones have not moved. Same fingerprint as before levels 301–1,000 were dealt again. Bosses by their plain sheet.
const hash=createHash('sha256');for(let l=1001;l<=3000;l++){const s=makeLevel(l,0,{tune:false});delete s.aims;hash.update(JSON.stringify(s))}
assert.equal(hash.digest('hex').slice(0,16),'36cdc1ca22fca1ef');
console.log('Crew: 24 coworkers, 8 skills, the budget, saves, old boards and every text agree. Boards 1,001–3,000 unchanged.');
