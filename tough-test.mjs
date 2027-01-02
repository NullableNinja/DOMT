// Tough files match the plan, pay once, and every tip on a loss is true of the board that was lost.
import {spareMoves} from './dist/spare-coins.mjs';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {toughKind,toughPay,toughStamp,toughTag,TOUGH_PAY} from './dist/tough.mjs';
import {CAMPAIGN,longPage} from './dist/level-catalog.mjs';
import {lossTips,lossTip,lossWords} from './dist/loss-tip.mjs';
import {describeGoals,obstacleGroups,remaining} from './dist/objectives.mjs';
import {makeLevel,move,suggest,bookFolds,extendBoard,FOLDS} from './dist/engine.mjs';
import {foldOpen} from './dist/curriculum.mjs';
import {SETTLED} from './dist/arrivals.mjs';
import {init,today,finishBoard,starsFor} from './dist/progress.mjs';
import {prepareExtras} from './dist/overtime.mjs';
import {prepBenefits} from './dist/benefits.mjs';
import {prepSchedule} from './dist/schedule.mjs';
import {COMP} from './dist/office.mjs';
import {lossTalk} from './dist/boss-talk.mjs';
import {createToasts} from './dist/toasts.mjs';
import {encodeSave,readSave} from './dist/transfer.mjs';

/* ---- The plan ---- */
const rows=file=>readFileSync(file,'utf8').trim().split('\n').slice(1).map(r=>r.split(','));
const planned=new Map();
for(let l=1;l<=SETTLED;l++)planned.set(l,{kind:CAMPAIGN[l-1].kind});
for(const r of rows('docs/learning-curve.csv')){assert.equal(r[1],planned.get(+r[0]).kind);planned.set(+r[0],{kind:r[1],win:+r[5],child:r[10]===''||r[10]===undefined?undefined:+r[10]})}
for(const r of rows('docs/third-thousand.csv'))planned.set(+r[0],{kind:r[1],win:100*r[3]});
if(CAMPAIGN.length>3000)for(const r of rows('docs/fourth-thousand.csv'))planned.set(+r[0],{kind:r[1],win:100*r[4]});
if(CAMPAIGN.length>4000)for(const r of rows('docs/fifth-thousand.csv'))planned.set(+r[0],{kind:r[1],win:100*r[4]});
if(CAMPAIGN.length>5000)for(const r of rows('docs/sixth-thousand.csv'))planned.set(+r[0],{kind:r[1],win:100*r[4]});
if(CAMPAIGN.length>6000)for(const r of rows('docs/seventh-thousand.csv'))planned.set(+r[0],{kind:r[1],win:100*r[4]});
assert.equal(planned.size,CAMPAIGN.length);
const count={peak:0,hard:0};
// A stamp is no fib. Without help a tough file is lost one time in five, or a child finds it clearly harder than
// the levels around it. Where moves are fitted to a child, its first tries say more.
const around=l=>{const near=[];for(let k=Math.max(21,l-9);k<l+10;k++){const p=planned.get(k);if(p?.child!==undefined&&!['peak','hard'].includes(p.kind))near.push(p.child)}return near.reduce((a,b)=>a+b,0)/near.length};
for(const [l,{kind,win,child}] of planned){
 const want=l>40&&['peak','hard'].includes(kind)?kind:null;
 assert.equal(toughKind(l),want,'level '+l);
 if(want){count[want]++;if(win!==undefined)assert.ok(win<=82||child<=around(l)-5,'level '+l+' is won '+win+'% of the time')}
 // Nothing under the stamp is a boss, and the two gentle ninth levels go without.
 if(want)assert.ok(l%10);
}
// The close ones before level 41 are still kinder than a tough file, and carry no stamp.
for(const l of [15,19,29,35,39])assert.ok(planned.get(l).win>=70&&!toughKind(l));
// Nobody is rushed on a quick puzzle: fasteners rest, ninth cases do not.
for(let l=1009;l<=2000;l+=10)assert.ok(!CAMPAIGN[l-1].fastener);
console.log('Tough files in '+planned.size+' levels: '+count.peak+' peaks and '+count.hard+' hard files.');
// The long file is marked as soon as a page is tuned and never before.
for(let l=CAMPAIGN.length+1;l<=CAMPAIGN.length+400;l++){const p=longPage(l);assert.equal(toughKind(l),p.tuned&&['peak','hard'].includes(p.part)?p.part:null)}
assert.equal(toughKind(10001),null);assert.equal(toughKind(undefined),null);assert.equal(toughStamp(50),'');assert.equal(toughTag(50),'');
assert.match(toughStamp(49),/Tough file.*First win \+15 coins/);assert.doesNotMatch(toughStamp(49,true),/coins/);

/* ---- The pay ---- */
const base=highest=>({coins:0,highest,stars:Object.fromEntries(Array.from({length:highest-1},(_,i)=>[i+1,3])),streak:0,companions:{0:1,1:1},equipped:0,boosts:{cut:3,cross:0,prism:0},
 settings:{theme:'dark',music:true,sound:true,muted:false,musicVolume:40,soundVolume:72,motion:true,haptic:true,training:true},mode:'journey',journey:null});
const load=s=>{init(s);today(s);prepareExtras(s);prepBenefits(s);prepSchedule(s);for(const k of ['seen','certified','finds','records','stamps'])s[k]??={};return s};
const win=b=>{for(const g of b.goals)g.done=g.total;return Object.assign(b,{status:'won',bossHP:0,turn:5,introduced:true,partner:0,charge:0,uses:0})};
for(const [l,pay] of [[48,0],[49,15],[126,25],[1026,25],[1039,15],[2035,25]]){
 const s=load(base(l)),b=s.journey=win(makeLevel(l));finishBoard(s,b);
 assert.equal(b.reward,25+starsFor(b)*10+(b.winBonus||0)+pay+spareMoves(b),'level '+l);
 assert.equal((await readSave(new Blob([encodeSave(s)]))).coins,s.coins);
 s.mode='replay';const again=s.replay=win(makeLevel(l)),had=s.coins;finishBoard(s,again);assert.ok(again.reward<=20);assert.equal(s.coins,had+again.reward+30*(again.medals?.length||0));
 s.mode='trial';const free=win(makeLevel(l)),kept=s.coins;finishBoard(s,free);assert.equal(s.coins,kept);
}

/* ---- The tips ---- */
function lose(l,seed=0){
 let b=Object.assign(makeLevel(l),{partner:seed%4?1:0,charge:0,uses:0,once:true});
 // Play worse than the hint, so that boards really are lost.
 b.moves=b.initialMoves=Math.max(2,Math.floor(b.moves*.25));
 while(b.status==='playing'){const m=suggest(b);b=move(b,m.a,m.b,{record:false}).state}
 return b;
}
const heard={};let lost=0;
for(const l of [6,9,12,19,27,34,49,58,66,82,92,110,112,126,152,212,232,252,300,412,633,704,1001,1029,1100,1260,1510,1800,2001,2035,2100,2310,2600,2850]){
 const b=lose(l,l);if(b.status!=='lost')continue;
 lost++;b.rewarded=true;
 const s=load(base(Math.max(l,140)));s.mode='journey';
 for(const [charge,foldUsed,boosts] of [[999,false,[1,1,1]],[0,false,[2,0,0]],[0,true,[0,0,3]],[0,true,[0,1,0]],[0,true,[0,0,0]]]){
  Object.assign(b,{charge:Math.min(COMP[b.partner].cost,charge),foldUsed});[s.boosts.cut,s.boosts.cross,s.boosts.prism]=boosts;
  for(const k of Object.keys(FOLDS))delete s.seen['fold-'+k+'-used'];
  const before=JSON.stringify(b);let tips=lossTips(s,b),ids=tips.map(t=>t.id);assert.equal(JSON.stringify(b),before);
  assert.equal(ids.includes('skill'),charge>0);
  const open=Object.keys(FOLDS).some(k=>foldOpen(k,l,s.seen)&&bookFolds({...b,status:'playing'},k).length);
  // The fold is only named to a player who has made one.
  assert.ok(!ids.includes('fold'));for(const k of Object.keys(FOLDS))s.seen['fold-'+k+'-used']=true;
  tips=lossTips(s,b);ids=tips.map(t=>t.id);assert.equal(ids.includes('fold'),!foldUsed&&open);
  const t=tips.find(x=>x.id==='tool');assert.equal(!!t,boosts.some(Boolean));if(t)assert.match(t.text,new RegExp('\\b'+s.boosts[t.tool]+'\\b'));
  // The short goal is named with the number that is really left.
  const g=tips.find(x=>x.id==='goal');assert.ok(['goal','tool'].includes(tips.at(-1).id));
  const nums=[...describeGoals(b).filter(x=>remaining(x)>0).map(remaining),...obstacleGroups(b).map(g=>g.count)];
  if(b.permitFiled!==false)assert.ok(nums.some(n=>g.text.includes(String(n))),l+': '+g.text);
  for(const x of tips){assert.ok(x.text.length<=150,l+' '+x.text.length+': '+x.text);assert.doesNotMatch(x.text,/undefined|NaN|null/);heard[x.id]??=x.text}
  if(!boosts.some(Boolean))heard['goal '+l]=g.text;
  // One tip at a time. The next loss on the same level brings the next true one.
  assert.equal(lossTip(s,b).id,ids[0]);s.benefits.help={level:l,losses:2,enabled:true,used:0};assert.equal(lossTip(s,b).id,ids[1%ids.length]);s.benefits.help={level:0,losses:0,enabled:true,used:0};
  const words=lossWords(s,b,b.boss===null?'':lossTalk(b).line);assert.equal((words.match(/Pip’s note/g)||[]).length,b.boss===null?0:1);
 }
 // Closed features are never mentioned, and neither is help the Daily does not allow.
 s.schedule={open:{}};s.boosts={cut:3,cross:3,prism:3};b.charge=COMP[b.partner].cost;b.foldUsed=true;assert.deepEqual(lossTips(s,b).map(t=>t.id),['goal']);
}
assert.ok(lost>20);console.log(lost+' lost boards, for example:\n'+[...new Set(Object.values(heard))].join('\n'));
assert.deepEqual(lossTips(load(base(5)),makeLevel(3)),[]);

/* ---- The last strike ---- */
// It changes the board a player can buy more moves for, so the engine keeps it. The game only stops showing it.
{let differs=0;
 for(let l=20;l<=400&&!differs;l+=10){
  const b=lose(l);if(b.status!=='lost')continue;
  const more=extendBoard(b);assert.equal(more.moves,5);if(b.obstacles.some(o=>o&&!o.goal))differs++;
 }
 assert.ok(differs);
 assert.match(readFileSync('dist/app.mjs','utf8'),/frame\.kind==='attack'&&next\.status!=='lost'/);}
// Messages wait for a result to close, then one is shown.
{let on='',shown=[],open=true,jobs=[];
 const t=createToasts({show:m=>{on=m;shown.push(m)},hide:()=>{on=''},covered:()=>open,wait:f=>{jobs.push(f);return f}});
 const run=()=>{const now=jobs;jobs=[];now.forEach(f=>f())};
 t.toast('strike');assert.equal(on,'strike');
 t.hold();assert.equal(on,'');t.toast('one');t.toast('two');t.hold();run();run();assert.deepEqual(shown,['strike']);
 open=false;run();assert.deepEqual(shown,['strike','two']);assert.ok(!t.holding);run();
 t.toast('later');assert.equal(shown.at(-1),'later');
 t.hold();run();assert.equal(shown.length,3,'nothing was waiting');}
console.log('The pay, the tips and the last strike hold.');
