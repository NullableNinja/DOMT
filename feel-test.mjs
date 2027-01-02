// The moments around a move: the spare-move show, the finished-goal stamp, and what comes next.
import {CAMPAIGN_LENGTH} from './dist/level-catalog.mjs';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {makeLevel,move,suggest,finale} from './dist/engine.mjs';
import {LIMIT,pace,lasts} from './dist/spare-show.mjs';
import {PRAISE} from './dist/points.mjs';
import {nextLine} from './dist/next-line.mjs';
import {doorLine} from './dist/door-lines.mjs';
import {init,prepBoard,finishBoard,TOOL_WINS} from './dist/progress.mjs';
import {prepPath,nextStop,skipStop} from './dist/stops.mjs';
import {bossFor} from './dist/office.mjs';
import {toughPay} from './dist/tough.mjs';
import {streakNote,lossOffers} from './dist/helpers.mjs';
import {assistance} from './dist/benefits-ui.mjs';
import {lossSheet} from './dist/desk.mjs';
import {counted} from './dist/objectives.mjs';
import {stampsFor,closeCall} from './dist/last-stamp.mjs';
const app=readFileSync(new URL('dist/app.mjs',import.meta.url),'utf8');
export const play=(l,stop=s=>false)=>{let s=makeLevel(l),prior,frames;while(s.status==='playing'&&!stop(s)){const m=suggest(s),r=move(s,m.a,m.b);prior=s;frames=r.frames;s=r.state}return {s,prior,frames}};

// Every show fits its limit, never slows down, and leaves no frame without time on screen.
let shows=0,longest=0;
for(let l=1;l<=600;l+=l<60?2:23){
 const {s}=play(l),f=s.status==='won'&&finale(s);if(!f)continue;
 const p=pace(f.frames),n=f.frames.filter(x=>x.kind==='clear').length,ms=lasts(f.frames,p);
 assert(ms<=LIMIT+1,'Level '+l+' takes '+Math.round(ms));longest=Math.max(longest,ms);shows++;
 for(let k=1;k<n;k++)assert(p.clear(k)<=p.clear(k-1));
 assert(p.gift>=70&&p.clear(n-1)>15,'Level '+l+' is a blur');
}
assert(shows>25);
// The show never borrows a word of praise.
const show=app.slice(app.indexOf('async function playSpare'),app.indexOf('function finalize('));
assert(!/praise/i.test(show));for(const w of PRAISE.flat())assert(!show.includes(w));
console.log(shows,'spare-move shows, the longest',(longest/1000).toFixed(1)+' s.');

// The stamp lands in the frame that finished the goal, once for each goal, and last on a win.
const goals=(...done)=>({boss:null,status:'playing',moves:3,goals:done.map((n,c)=>({kind:'color',c,total:5,done:n}))});
const frames=(...rows)=>rows.map(r=>({kind:'clear',state:goals(...r)})),won=(...d)=>({...goals(...d),status:'won'});
assert.deepEqual(stampsFor(goals(3),frames([4],[5],[5]),won(5)),[{frame:1,goals:[0],last:true}]);
assert.deepEqual(stampsFor(goals(3,2),frames([5,3],[5,5]),won(5,5)),[{frame:0,goals:[0],last:false},{frame:1,goals:[1],last:true}]);
assert.deepEqual(stampsFor(goals(3,2),frames([5,5]),won(5,5)),[{frame:0,goals:[0,1],last:true}]);
assert.deepEqual(stampsFor(goals(3,2),frames([5,2]),goals(5,2)),[{frame:0,goals:[0],last:false}]);
// Grew back in the middle: only the last time counts. Grew back for good: no stamp.
assert.deepEqual(stampsFor(goals(4),frames([5],[4],[5],[5]),won(5)),[{frame:2,goals:[0],last:true}]);
assert.deepEqual(stampsFor(goals(4),frames([5],[4]),goals(4)),[]);
// Already finished, or a board with an ending of its own.
assert.deepEqual(stampsFor(goals(5),frames([5]),goals(5)),[]);
for(const x of [{boss:0},{concept:{}},{payday:1},{rival:1},{weekEvent:'a'},{testId:'x'},{lesson:'x'},{shift:'rush'}])assert.deepEqual(stampsFor({...goals(3),...x},frames([5]),won(5)),[]);
assert.equal(closeCall({...won(5),moves:0}),'Just in time!');assert.equal(closeCall({...won(5),moves:1}),'One to spare!');
assert.equal(closeCall({...won(5),moves:1,boughtMoves:5}),'');assert.equal(closeCall({...won(5),moves:2}),'');assert.equal(closeCall({...goals(3),moves:0,status:'lost'}),'');
// On real boards every ordinary win gets exactly one big stamp, and nothing about the board changes.
let stamps=0;
for(let l=1;l<=700;l+=l<80?3:31){
 if(l%10===0)continue;
 let s=makeLevel(l);const met=new Set();
 while(s.status==='playing'){
  const m=suggest(s),r=move(s,m.a,m.b),copy=JSON.stringify([s,r.frames,r.state]),list=stampsFor(s,r.frames,r.state);
  assert.equal(JSON.stringify([s,r.frames,r.state]),copy);
  assert.equal(list.filter(x=>x.last).length,r.state.status==='won'?1:0,'Level '+l);
  for(const x of list)assert(r.frames[x.frame].kind!=='swap'&&(!x.last||x===list.at(-1)));
  s=r.state;stamps+=list.length
 }
}
assert(stamps>30);console.log(stamps,'finished goals stamped in their own frame.');

// What comes next is true. Win level after level and check each promise against what then happens.
const day=new Date('2026-03-02T12:00:00'),tools={Scissors:'cut',Crosscut:'cross',Confetti:'prism'},used=new Set(),sheets=new Set();let said='';
const fresh=()=>init({coins:0,highest:1,stars:{},streak:0,companions:{0:1},equipped:0,boosts:{cut:0,cross:0,prism:0},mode:'journey'});
const win=(s,level=s.highest)=>{const b=makeLevel(level);prepBoard(s,b);b.status='won';s.journey=b;s.mode='journey';assert(finishBoard(s,b,day));return b};
for(const skip of [false,true]){
 const s=fresh();prepPath(s);
 for(let l=1;l<=3000;l++){
  if(l>320&&l%10===1&&l%170>10){for(let k=l;k<l+10;k++)s.stars[k]=3;s.highest=l+10;l+=9;s.journey=null;continue}
  const line=nextLine(s),before={...s.boosts},stop=nextStop(s);s.journey=null;
  assert.equal(line==='',l===1,'Level '+l);assert(line.length<=52,line);
  if(stop.kind==='bonus'){assert.match(line,stop.rush?/^Rush Hour next/:stop.rescue?/^Somebody needs/:/^Bonus case/);if(skip)skipStop(s);else(s.stamps??={})[stop.id]=1;const after=nextLine(s);assert(after&&after!==line);check(after)}
  else if(stop.kind==='payday'){assert.match(line,/^Payday next/);if(skip)skipStop(s);else s.paydays[stop.id]=0;check(nextLine(s))}
  else check(line);
  function check(line){
   if(line!==doorLine(l))used.add(line.replace(/\d+/g,'#').replace(/^.* is /,'X is ').replace(/free \w+/,'free T'));
   const tool=line.match(/^Next win: free (\w+)/)?.[1],two=line.match(/^Two more wins bring free (\w+)/)?.[1],tough=line.match(/pays \+(\d+)/)?.[1];
   const door=line.match(/^(.*) is behind/)?.[1],boss=bossFor(makeLevel(Math.ceil(l/10)*10))?.name,later=line===doorLine(l)&&line;
   if(later){assert(line.toLowerCase().includes(boss.toLowerCase()),line);assert(!/level (\d+)/i.test(line)||+line.match(/level (\d+)/i)[1]===Math.ceil(l/10)*10,line);assert.notEqual(line,said);said=line;sheets.add(line)}
   if(door)assert.equal(boss,door,'Level '+l);
   if(/Three more/.test(line))assert.equal(l%10,8);
   if(two)assert.equal(TOOL_WINS[l%10+1],tools[two]);
   if(tough)assert.equal(toughPay(l),+tough);
   const b=win(s);assert(b.first);
   if(tool){assert.equal(b.gift,tools[tool]);assert(s.boosts[b.gift]>before[b.gift])}
  }
 }
 s.highest=CAMPAIGN_LENGTH+1;assert.equal(nextLine(s),'');
}
used.delete('');assert(sheets.size>100,sheets.size);assert.equal(used.size,5,[...used].join(' | '));
// No tool is promised before tools open, or twice.
const shut=fresh();prepPath(shut);shut.schedule={from:1,open:{},seen:{}};shut.highest=6;for(let l=1;l<6;l++)shut.stars[l]=3;
assert(!/free (S|C)/.test(nextLine(shut)));
const twice=fresh();prepPath(twice);twice.highest=3;twice.stars={1:3,2:3};twice.milestones['0-3']=true;assert(!/Scissors/.test(nextLine(twice)));
// Nothing hurries, and only the plain sentence is ever replaced.
assert(!/only|hurry|don.t stop|last chance|\?/i.test([...used].join(' ')));
assert.match(readFileSync(new URL('./dist/telling.mjs',import.meta.url),'utf8'),/tale&&!\(few&&tale\.rank\)\?idle\(tale\.html\):idle\(nextLine\(s\)\)/);
console.log('What comes next held for',used.size,'kinds of line.');

// The streak note: true of both choices, near the top, and never beside the price.
const note=(lost,now)=>streakNote({...fresh(),streak:now,coins:900,highest:147},{...makeLevel(147),status:'lost',lostStreak:lost});
assert.match(note(7,0),/Your 7 lit tiles can stay[^]*Add moves to keep them\. A fresh try starts over\./);
assert.match(note(1,0),/Your lit tile can stay[^]*keep it/);assert.match(note(12,5),/stay on[^]*from 5/);assert.equal(note(0,0),'');
const sheet=lossSheet({title:'t',left:[{art:'',n:1,label:counted('Parcels',1)}],mate:'',line:'l',streak:'STREAK',more:{label:'PRICE'},map:{}});
assert(sheet.indexOf('STREAK')<sheet.indexOf('dk-left')&&sheet.indexOf('dk-left')<sheet.indexOf('PRICE'));assert.match(sheet,/Parcel left/);assert.equal(counted('Parcels',2),'Parcels');
// Pip's gift is on the one big button, and every new try of a level brings it. There is no second free button to miss it with.
{const actions=x=>[...x.matchAll(/data-action="([^"]+)"/g)].map(m=>m[1]),base={title:'t',left:[],mate:'',line:'l',map:{action:'map',label:'Map'}};
 for(const [losses,gift] of [[0,''],[1,''],[2,'+3 moves'],[3,'+3 moves'],[4,'+5 moves and a Rocket'],[9,'+5 moves and a Rocket']]){
  const s={...fresh(),mode:'journey',highest:147,stars:{},coins:900};s.benefits={...s.benefits,help:{level:147,losses,enabled:true,used:0}};
  const b={...makeLevel(147),status:'lost',lostStreak:12},text=assistance(s,b);assert.equal(text,gift);assert.equal(assistance({...s,mode:'replay'},b),'');
  const x=lossSheet({...base,gift:text?{text,art:''}:null,more:{label:'PRICE'},aside:{label:'Bring along',action:'bring'}});
  assert.deepEqual(actions(x),['continue','retry','map','bring']);assert.equal(x.split('dk-go').length,2);assert.equal(x.includes('Pip adds '+gift),!!gift);assert.match(x,/Try again, free/)}
 const app=readFileSync(new URL('./dist/app.mjs',import.meta.url),'utf8');assert(!app.includes('eb-aid'));
 const deals=[...app.matchAll(/openCase\(save,b(,true)?\)/g)];assert.equal(deals.length,2);assert(deals.every(m=>m[1]),'every new board of the journey brings the gift');
 // The second time it only says what it costs, and the streak is not brought up again.
 const s={...fresh(),mode:'journey',coins:900,highest:147,streak:5},b={...makeLevel(147),status:'lost',lostStreak:12};
 assert.deepEqual([lossOffers(s,b).price,lossOffers(s,b).again],[40,false]);assert(streakNote(s,b));
 b.boughtMoves=5;assert.deepEqual([lossOffers(s,b).price,lossOffers(s,b).again],[80,true]);assert.equal(streakNote(s,b),'');
 const again=lossSheet({...base,more:{label:'+5 moves · 80 coins',again:true}});assert.match(again,/class="dk-link wide" data-action="continue"/);assert.equal(lossOffers({...s,coins:10},b).price,null)}
console.log('The streak note and the loss sheet pass.');
