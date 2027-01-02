// The bar of a running event: true numbers, calm time, no gap without an event, and a film that ends where it must.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {eventBar,timeLeft,playBar} from './dist/event-bar.mjs';
import {weekBar,barSteps,caseWin} from './dist/caseweek-ui.mjs';
import {thisWeek,storyAt,caseView} from './dist/caseweek.mjs';
import {SOURCES,sourceOf,needOf,ranksAt,TOP,MOST} from './dist/caseladder.mjs';
import {homeView} from './dist/home.mjs';
import {init} from './dist/progress.mjs';
import {prepBenefits} from './dist/benefits.mjs';
import {prepareExtras} from './dist/overtime.mjs';
import {prepSchedule} from './dist/schedule.mjs';
import {prepEvents} from './dist/events.mjs';
const save=(highest=147,x={})=>{const s={version:2,mode:'journey',coins:100,highest,stars:Object.fromEntries(Array.from({length:highest-1},(_,i)=>[i+1,2])),streak:0,companions:{0:1},equipped:0,boosts:{cut:0,cross:0,prism:0},settings:{},seen:{},...x};init(s);prepareExtras(s);prepBenefits(s);prepSchedule(s);prepEvents(s);return s};
const clean=h=>{assert.doesNotMatch(h,/undefined|NaN|null|\[object/);return h};
const wk=thisWeek(),t=sourceOf(storyAt(wk));
const put=(s,k,q=ranksAt(t,k),tt=t)=>{s.benefits.case={weeks:{[wk]:{n:0,p:0,t:tt,k,q}},roses:0};return s};

/* ---- Time: days, and hours only on the last one. Nothing hurries. ---- */
const at=(d,h=12,m=0)=>new Date(2027,0,d,h,m),end=new Date(2027,0,11);
assert.deepEqual([4,5,9].map(d=>timeLeft(end,at(d))),['7 days','6 days','2 days']);
assert.equal(timeLeft(end,at(9,23,59)),'2 days');assert.equal(timeLeft(end,at(10,0,0)),'24 hours');assert.equal(timeLeft(end,at(10,19,30)),'5 hours');assert.equal(timeLeft(end,at(10,23,40)),'1 hour');
for(let d=4;d<=10;d++)assert.match(weekBar(save(),at(d)),new RegExp('>'+(d<10?11-d+' days':'12 hours')+'<'),'the week ends with Sunday, day '+d);
// The clocks change in the middle of a week, and it is still a whole number of days.
for(let m=0;m<12;m++)for(let d=1;d<28;d+=3)assert.match(timeLeft(new Date(2027,m,d+4),new Date(2027,m,d,15)),/^4 days$/);

/* ---- Where it stands, and where not ---- */
for(const s of [save(3),save(20,{schedule:{open:{shuffle:3}}})]){assert.equal(weekBar(s),'');assert.deepEqual(barSteps(s),[]);const h=homeView(s,()=>'',{bar:weekBar(s)});assert.doesNotMatch(h,/has-bar|class="wb/)}
{const s=save(),h=homeView(s,()=>'',{bar:weekBar(s)});assert.match(h,/class="hm[^"]* has-bar"/);assert.equal(h.match(/class="wb"/g).length,1);assert.match(h,/class="wb" data-action="events"/);assert.doesNotMatch(h,/data-due="case"/)}

/* ---- The numbers: from one prize to the next, and never more than there is ---- */
for(let i=0;i<SOURCES.length;i++)for(let q=0;q<=TOP+2;q++)for(const more of [0,1]){
 const from=q?needOf(i,q):0,need=needOf(i,q+1),k=Math.min(need-1,from+more),s=put(save(),k,q,i),h=clean(weekBar(s)),[,n,goal]=/<b>([\d,]+)\/([\d,]+)<\/b>/.exec(h);
 assert.equal(n,(k-from).toLocaleString('en-US'));assert.equal(goal,(need-from).toLocaleString('en-US'));assert.match(h,/<em>(x1|\d+)<\/em>/);assert.match(h,/aria-label="Case of the Week\. [^"]+ more for [^"]+ left\."/);assert.match(h,/--wb:#[0-9a-f]{6};--wbd:#[0-9a-f]{6}/);}
{const h=clean(weekBar(put(save(),needOf(t,MOST),MOST)));assert.match(h,/<b>Done<\/b>/);assert.doesNotMatch(h,/wb-prize/)}

/* ---- What came since the map was last seen ---- */
{const s=put(save(),1);barSteps(s);assert.deepEqual(barSteps(s),[],'nothing new, nothing plays');
 put(s,2);if(needOf(t,1)>2){const [x]=barSteps(s);assert.deepEqual([x.from,x.to,x.goal],[1,2,needOf(t,1)])}
 // Over a prize: the bar fills, and the next one starts at nothing.
 put(s,needOf(t,2)-1);barSteps(s);put(s,needOf(t,2)+1);const two=barSteps(s),size=needOf(t,2)-needOf(t,1);
 assert.deepEqual(two.map(x=>[x.from,x.to,x.goal]),[[size-1,size,size],[0,1,needOf(t,3)-needOf(t,2)]]);assert.notEqual(two[0].prize+two[0].amount,two[1].prize+two[1].amount);
 // Exactly full: it still moves on to the next prize.
 put(s,needOf(t,3)-1);barSteps(s);put(s,needOf(t,3));assert.deepEqual(barSteps(s).map(x=>x.to),[needOf(t,3)-needOf(t,2),0]);
 // A very long run plays its end only, and a smaller number (another device) plays nothing.
 put(s,0);barSteps(s);put(s,needOf(t,12));assert.equal(barSteps(s).length,3);put(s,4);assert.deepEqual(barSteps(s),[]);
 const was=JSON.stringify(s);weekBar(s);barSteps(s);assert.equal(JSON.stringify(s),was,'looking changes nothing');}

/* ---- The film, on a stand-in page ---- */
{const timers=[],el=()=>{const n={style:{v:{},setProperty(k,x){n.style.v[k]=x},getPropertyValue:k=>n.style.v[k]},textContent:'',innerHTML:'',isConnected:true,classList:{add(){},remove(){}},animate:()=>({cancel(){}}),getAnimations:()=>[],insertAdjacentHTML(){},setAttribute(){},append(){},remove(){},getBoundingClientRect:()=>({left:0,top:0,width:40,height:40})};return n};
 const old=globalThis.setTimeout,doc=globalThis.document;globalThis.setTimeout=(f,ms)=>{timers.push([ms,f])};globalThis.document={createElement:el,body:{append(){}}};
 try{for(const steps of [[{from:1,to:3,goal:6,prize:'A',amount:'x1'}],[{from:5,to:6,goal:6,prize:'A',amount:'x1'},{from:0,to:2,goal:8,prize:'B',amount:'50'}]]){
  const parts={'.wb-trough i':el(),'.wb-trough b':el(),'.wb-prize':el(),'.wb-item':el()},last=steps.at(-1),bar={...el(),querySelector:q=>parts[q]},root={querySelector:()=>bar};
  parts['.wb-trough i'].style.v['--now']=(100*last.to/last.goal).toFixed(1)+'%';parts['.wb-trough b'].textContent=last.to+'/'+last.goal;parts['.wb-prize'].innerHTML=last.prize+'<em>'+last.amount+'</em>';const final=()=>[parts['.wb-trough i'].style.v['--now'],parts['.wb-trough b'].textContent,parts['.wb-prize'].innerHTML].join(),want=final();
  playBar(root,steps,{item:'',moving:false});assert.equal(final(),want,'calm: it is simply there');
  let go;const seen=[],won=[];playBar(root,steps,{item:'',from:el,gain:'+9',paid:(x,s)=>won.push(s),start:f=>{go=f},sound:k=>seen.push(k),tick:()=>seen.push('tick')});assert.equal(parts['.wb-trough b'].textContent,steps[0].from+'/'+steps[0].goal,'it waits at the old count');go();
  while(timers.length){timers.sort((a,b)=>a[0]-b[0]);const [ms,f]=timers.shift();const n=timers.length;f();for(let i=n;i<timers.length;i++)timers[i][0]+=ms}
  assert.equal(final(),want,'it ends as it was drawn');assert.ok(seen.includes('tick'));assert.equal(seen.filter(x=>x==='goal').length,steps.length-1);assert.deepEqual(won,steps.slice(0,-1),'each prize on the way pays once');
 }}finally{globalThis.setTimeout=old;globalThis.document=doc}}

// A word on the item, for whoever makes the collecting count more.
assert.match(weekBar(save(),undefined,{tag:'x3'}),/wb-tag">x3</);assert.doesNotMatch(weekBar(save()),/wb-tag/);

/* ---- The small one on a win sheet ---- */
{const s=put(save(),2),b={level:147,status:'won',clues:1};s.journey=b;const x=caseWin(s,b);if(x&&!x.page){clean(x.html);assert.match(x.html,/<span class="wb small/);assert.match(x.html,/<em>\+1<\/em>/);assert.doesNotMatch(x.html,/<button/);assert.doesNotMatch(x.html,/wb-time/)}
 const r=needOf(t,3);put(s,r,3);const y=caseWin(s,{...b,clues:1});if(y&&!y.page){assert.match(y.html,/cw-row up/);const g=r-needOf(t,2);assert.match(y.html,new RegExp('<b>'+g+'/'+g+'</b>'),'a won prize stands at the end of a full bar')}}
// The coins a prize brings are known to the bar, so they can fly from it.
{const s=put(save(),0);barSteps(s);put(s,needOf(t,2));const paid=barSteps(s).slice(0,-1).map(x=>x.coins);assert.deepEqual(paid,[30,40])}
const css=readFileSync(new URL('./dist/event-bar.css',import.meta.url),'utf8');assert.doesNotMatch(css.replace(/@keyframes[^}]*}[^}]*}/g,''),/infinite/);assert.match(css,/prefers-reduced-motion/);
assert.equal(caseView(save()).n,0);
console.log('Event bar passed: every rank of every source, a week of time left, and a film that ends where the bar stands.');
