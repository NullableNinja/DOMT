// A win sheet says little: one coin total, one line, one chip for tools, and only new things by name.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {tellWin,toolsWon} from './dist/telling.mjs';
import {scoreSlip} from './dist/points.mjs';
import {prepBenefits} from './dist/benefits.mjs';
import {init,finishBoard} from './dist/progress.mjs';
import {prepEvents} from './dist/events.mjs';
import {prepPath} from './dist/stops.mjs';
import {prepSchedule,isOpen} from './dist/schedule.mjs';
import {thisWeek,caseView,prizeFor} from './dist/caseweek.mjs';
import {needOf} from './dist/caseladder.mjs';
import {longestStreak,keepLongest,dropStep} from './dist/ladder.mjs';
import {claimSet,nextFind} from './dist/collect.mjs';
import {crewNews} from './dist/crew-ui.mjs';
import {openingCall} from './dist/desk.mjs';
import {describeGoals} from './dist/objectives.mjs';
import {makeLevel} from './dist/engine.mjs';
import {BADGES} from './dist/progress.mjs';

function save(n,x={}){
 const stars={};for(let i=1;i<n;i++)stars[i]=3;
 const s={version:2,mode:'journey',coins:100,highest:n,stars,streak:3,companions:{0:1,1:1},equipped:0,boosts:{cut:0,cross:0,prism:0},settings:{},seen:{},bests:{},medals:{},milestones:{},...x};
 init(s);prepBenefits(s);prepEvents(s);prepSchedule(s);prepPath(s);BADGES.forEach((_,i)=>{s.medals[i]=true});return s;
}
const won=(s,level,x={})=>{const b={level,status:'won',moves:3,initialMoves:20,score:900,boss:null,partner:0,tiles:[],goals:[],obstacles:[],...x};s.journey=b;finishBoard(s,b);return b};

// Everything paid in coins is in the one number, and is named nowhere.
{const s=save(97),had=s.coins,b=won(s,97,{purse:9}),t=tellWin(s,b);
 assert.equal(t.coins,s.coins-had);assert.doesNotMatch(t.loot.join()+t.line,/coins|seal|Coin pieces/i);assert.match(t.line,/^<span class="wt-idle">[A-Z]/);}
// A rank: its coins join the total, its tool joins the chip. What the row in a row brings is said there, and
// not a second time in the chip. Before the ball is introduced only the chip can say it.
for(const open of [true,false]){const s=save(97,{streak:4});if(!open)delete s.schedule.open.streak;const week=thisWeek(),b=won(s,97),base=tellWin(s,b).coins,t=caseView(s).t;
 b.clues=needOf(t,3);s.benefits.case.weeks[week]={n:0,p:0,t,k:needOf(t,3),q:3};
 const prizes=[1,2,3].map(r=>prizeFor(s,t,week,r,s.benefits.case.weeks[week])),tell=tellWin(s,b);
 assert.equal(tell.coins-base,prizes.reduce((n,p)=>n+(p.coins||0),0));
 const tools=toolsWon(s,b);assert.equal(isOpen(s,'streak'),open);assert.equal(s.boosts.cut,1,'five straight wins are paid');
 assert.equal(tools.cut,(open?0:1)+prizes.filter(p=>p.tool==='cut').length,open?'the row shows its own gift':'five straight wins and the rank in one chip');
 assert.equal(tell.loot.filter(x=>/Scissors|Crosscut|Confetti/.test(x)).length,1);assert.match(tell.line,/Rank 3!/);assert.doesNotMatch(tell.line,/coins · |\+\d+ coins/);}
// The boss's own words belong to the boss's card, one level later.
{const s=save(99),b=won(s,99);assert.doesNotMatch(tellWin(s,b).line,/one-stamp problem/);}
// New best is for a second look at a level.
assert.doesNotMatch(scoreSlip({score:5,personalBest:true,first:true}),/New best/);assert.match(scoreSlip({score:5,personalBest:true}),/New best/);
// The best streak starts from the current one, grows with it and stays when it breaks.
{const s=save(50,{streak:12});assert.equal(longestStreak(s),12);keepLongest(s);won(s,50);assert.equal(s.longest,13);dropStep(s);dropStep(s);assert.equal(s.streak,0);assert.equal(longestStreak(s),13);}
// A set that was collected has no cards left to show.
{const s=save(120);s.rewards={waiting:['medals-1','medals-2','gold-1']};s.benefits.gold[1]=1;assert.ok(claimSet(s,'medals'));assert.equal(nextFind(s),'gold-1');assert.deepEqual(s.rewards.waiting,['gold-1']);}
assert.match(crewNews(save(60),()=>'',''),/Bosses now show where they will strike\. Match there to block it\. Trying again is always free\./);
// The opening slip and the bar give the same number for paper that starts half mended.
{let b,g,r;for(let l=3001;!(r?.done>0);l++){b=makeLevel(l);g=describeGoals(b);r=g.find(x=>x.kind==='restore')}assert.ok(openingCall(b,g,()=>'').includes('<strong>'+r.total+'</strong>'));}
const app=readFileSync(new URL('./dist/app.mjs',import.meta.url),'utf8');
assert.match(app,/tellNews\(filed&&s\.status==='won'\?rankNews\(save,s\):null\)/,'a loss never cheers');
for(const f of ['staffbenefits','places','home'])assert.doesNotMatch(readFileSync(new URL('./dist/'+f+'.mjs',import.meta.url),'utf8'),/'[^'\n]*\b[Ee]xpedition\b[^'\n]*'/);
console.log('A win says one total, one line and one chip.');
