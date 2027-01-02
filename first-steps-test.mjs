// The first thirty levels: who is hired and when he starts, the tools, the parcel, names and prizes.
import assert from 'assert/strict';import fs from 'fs';
import {makeLevel} from './dist/engine.mjs';
import {describeGoals,counted,onlyKind} from './dist/objectives.mjs';
import {introCard,firstDay,firstDayNote} from './dist/intros.mjs';
import {crewNews} from './dist/crew-ui.mjs';
import {SCHEDULE,introduce,dueIntro,prepSchedule} from './dist/schedule.mjs';
import {onDuty} from './dist/crew.mjs';
import {doorLine,doorLines} from './dist/door-lines.mjs';
import {joinPrizes} from './dist/prizes.mjs';
import {parcelFrames,parcelDemo,exitMark} from './dist/parcels.mjs';
import {lossTips} from './dist/loss-tip.mjs';
import {BOSSES} from './dist/office.mjs';
import {init as normalize} from './dist/progress.mjs';
const draw=i=>'['+i+']',F=id=>SCHEDULE.find(f=>f.id===id);
const save=(n,more={})=>{const s={coins:0,highest:n,stars:{},streak:0,companions:{0:1},equipped:0,boosts:{cut:2,cross:1,prism:1},settings:{},mode:'journey',journey:null,trial:null,schedule:{open:{shuffle:3,tools:7}},...more};normalize(s);return s};
// Hired at 10, first day at 22, and the card shows whoever stands beside the board.
{const s=save(11,{companions:{0:1,1:1}});assert.equal(firstDayNote(s),'First day: level 22.');
 const t=save(22,{companions:{0:1,1:1,2:1}});assert.equal(dueIntro(t).id,'staff');t.journey=onDuty(makeLevel(22),0);
 const card=introCard(t,F('staff'),draw,'');assert.match(card,/\[1\]/);assert.match(card,/Emberfold now works beside your board/);assert.match(card,/>Put Emberfold on duty</);assert.equal(card.match(/<button/g).length,1);
 firstDay(t);introduce(t,'staff');assert.equal(t.equipped,1);assert.equal(t.journey.partner,1);assert.equal(dueIntro(t),null);
 // A board under way keeps its coworker, and somebody picked before keeps the post.
 const u=save(24,{companions:{0:1,1:1,2:1},equipped:2});u.journey=onDuty(makeLevel(24),0);u.journey.turn=3;assert.match(introCard(u,F('staff'),draw,''),/\[2\][\s\S]*Got it/);firstDay(u);assert.equal(u.equipped,2);assert.equal(u.journey.partner,0);
 // Somebody who already had the card, or the older office, never gets it.
 const old=save(40,{companions:{0:1,1:1},schedule:undefined});prepSchedule(old);assert.notEqual(dueIntro(old)?.id,'staff');
 assert.match(crewNews(save(60,{companions:{0:1,1:1}}),draw,''),/\[0\]\[1\][\s\S]*Pip · Quick snip/)}
// Three tools, three rows, the same names as on the buttons.
{const card=introCard(save(7),F('tools'),draw,'');assert.equal(card.match(/<li>/g).length,3);for(const n of ['Scissors','Crosscut','Confetti'])assert.ok(card.includes('<b>'+n));
 const app=fs.readFileSync('dist/app.mjs','utf8');assert.ok(!/'Snip'|'Cross'/.test(app));assert.match(app,/id:'cut',icon:'✂',name:'Scissors'[\s\S]*name:'Crosscut'[\s\S]*name:'Confetti'/)}
// The parcel only ever moves down and its demo has real matches.
{const f=parcelFrames();let row=0;for(const x of f){const at=x.tiles.indexOf('P');if(at<0)continue;assert.equal(at%3,1);assert.ok(Math.floor(at/3)>=row);row=Math.floor(at/3)}assert.equal(row,2);assert.equal(f.at(-1).tiles.includes('P'),false);
 const runs=t=>[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8]].filter(([a,b,c])=>t[a]!=='P'&&t[a]===t[b]&&t[b]===t[c]);
 for(const x of f)if(/clearing|swapping/.test(x.html))assert.equal(runs(x.tiles).length,1);else assert.equal(runs(x.tiles).length,0,x.tiles.join());
 assert.ok(f.every(x=>x.html.includes(exitMark)));assert.match(parcelDemo(),/Match below.*Out it goes/)}
// Every exit has the edge of the board below it, so the slot never covers a piece.
for(let l=1;l<=3000;l+=l<400?1:7){const b=makeLevel(l);for(const i of b.exits||[])assert.ok(i+b.n>=b.n*b.n||!b.mask[i+b.n],'Level '+l)}
// A goal of one kind has its name, from the first move to the last.
{const label=b=>describeGoals(b).find(g=>g.kind==='obstacles');
 assert.equal(label(makeLevel(4)).label,'Crates');assert.equal(label(makeLevel(4)).text,'Clear 6 crates');assert.equal(label(makeLevel(12)).label,'Bubble wrap');assert.equal(label(makeLevel(42)).label,'Tape');assert.equal(counted('Crates',1),'Crate');
 assert.equal(label(makeLevel(19)).label,'Obstacles');
 const b=makeLevel(19),g=b.goals.find(x=>x.kind==='obstacles');b.obstacles=b.obstacles.map(o=>o?.type==='bubble'?null:o);g.done=5;label(makeLevel(4));assert.equal(label(b).label,'Obstacles','one kind left of two');
 const c=makeLevel(4);c.goals.find(x=>x.kind==='obstacles').done=6;c.obstacles=c.obstacles.map(()=>null);label(makeLevel(19));assert.equal(label(c).label,'Crates','all done');
 const seen=new Set;for(let l=1;l<=3000;l++){const b=makeLevel(l),x=b.goals?.some(g=>g.kind==='obstacles')&&b.boss===null&&onlyKind(b);if(x){seen.add(x);const d=label(b);assert.ok(d.label!=='Obstacles'&&d.label.length<=14&&!/undefined/.test(d.text),l+d.text)}}assert.ok(seen.size>35)}
// Lines about the boss: short, no two alike in one world, and no words nobody would say to a child.
{const {OWN,SHARED}=doorLines();for(const b of BOSSES)assert.ok(OWN[b.name]?.length>=3,b.name);assert.equal(new Set([...Object.values(OWN).flat(),...SHARED]).size,Object.values(OWN).flat().length+SHARED.length);
 for(let w=0;w<500;w++){const x=Array.from({length:10},(_,i)=>doorLine(w*10+i+1));assert.equal(new Set(x).size,10,w+': '+x.join('|'));for(const y of x)assert.ok(y.length<=52&&!/[{}]/.test(y),y)}}
// The same tool twice is one chip. One prize keeps its reason.
assert.deepEqual(joinPrizes(['10 straight wins · +1 Scissors','+1 Confetti','+1 Confetti','First fold · +30 ✦']),['10 straight wins · +1 Scissors','+2 Confetti','First fold · +30 ✦']);
assert.deepEqual(joinPrizes(['5 straight wins · +1 Scissors','+1 Scissors']),['+2 Scissors']);assert.deepEqual(joinPrizes([]),[]);
// The tip after a loss sounds different on the next level.
{const say=l=>{const b=makeLevel(l);b.status='lost';b.moves=0;const s=save(40,{boosts:{cut:0,cross:0,prism:2},schedule:{open:{tools:7}}});return lossTips(s,b).find(t=>t.id==='tool')?.text};
 const x=[12,13,14,15,16,17].map(say);assert.ok(x.every(Boolean));for(let i=1;i<x.length;i++)assert.notEqual(x[i],x[i-1]);assert.ok(x.every(t=>/\b2\b/.test(t)))}
console.log('The first steps passed.');
