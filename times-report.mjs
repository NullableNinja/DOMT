// What wins in a row do to a week of the Case of the Week: before and after, for four players.
// node weekly-sim.mjs measure <file>   plays the boards once (about two minutes)
// node times-report.mjs <file>         deals 2,000 weeks for each player from them
// Whether a first try is won is drawn by lot, so that every player has the share it says. Lost tries keep what they found.
import fs from 'node:fs';
import {SOURCES,TOP,KEEP_RANK,GOLD_RANK,needOf,ranksAt,rankPrize} from './dist/caseladder.mjs';
import {timesFor,timesAt} from './dist/times.mjs';
import {office,mondayCoins} from './dist/race.mjs';
const data=Object.entries(JSON.parse(fs.readFileSync(process.argv[2]))),WEEKS=2000,LEVEL=90;
// [new levels a week, first tries won, levels they play at]
const PLAYERS={child:[6,.68,150],casual:[15,.8,150],regular:[40,.86,700],keen:[98,.92,3000],'keen, at the very top':[98,.95,6000]};
let seed=11;const rnd=()=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296,pick=a=>a[Math.floor(rnd()*a.length)];
const sum=(r,k)=>{let n=0;for(let i=1;i<=r;i++)n+=rankPrize(i)[k]||0;return n};
// The ladder before: 24 ranks, and then one for every eight boards.
const oldRank=(t,n)=>ranksAt(t,n);
const oldCoins=r=>sum(Math.min(r,TOP),'coins')+Math.max(0,r-TOP)*60;
const mid=(a,f=.5)=>[...a].sort((x,y)=>x-y)[Math.floor(a.length*f)],avg=a=>a.reduce((x,y)=>x+y,0)/a.length;
console.log('player | boards found, before > after (middle) | rank | coins (average) | with Monday | share of level coins | gems | keepsake | golden | place (middle) | first | capped levels | worst level, in boards | helped levels that move the bar less than they found');
for(const [who,[wins,first,band]] of Object.entries(PLAYERS)){
 const all=data.filter(([k])=>k.startsWith(band+':')).map(([,v])=>v),won=all.filter(b=>b.won),lost=all.filter(b=>!b.won),o={a:[],b:[],qa:[],qb:[],ca:[],cb:[],m:[],ga:[],gb:[],place:[],keep:[0,0],gold:[0,0],cap:0,levels:0,most:0,lower:0};
 for(let k=0;k<WEEKS;k++){
  const t=k%SOURCES.length;let n=0,bare=0,row=Math.floor(Math.log(rnd())/Math.log(first));
  for(let i=0;i<wins;i++){
   if(rnd()>=first){do{const b=pick(lost),x=b.n[t]*(b.tough?2:1);n+=x;bare+=x}while(rnd()>=first);row=0}
   const b=pick(won),w=b.tough?2:1,{all,extra}=timesFor(t,b.n[t],w,timesAt(row));n+=b.n[t]*w+extra;bare+=b.n[t]*w;row++;
   o.levels++;if(extra){o.helped=(o.helped||0)+1;const was=n-b.n[t]*w-extra,e=n-bare-extra,r=ranksAt(t,was,e);if(needOf(t,r+1,n-bare)-n>needOf(t,r+1,e)-was-(b.n[t]*w+extra))o.slow=(o.slow||0)+1}if(extra<b.n[t]*(all-w))o.cap++;o.most=Math.max(o.most,(b.n[t]*w+extra)/SOURCES[t].rate);
  }
  const qa=oldRank(t,bare),qb=ranksAt(t,n,n-bare),ca=oldCoins(qa),cb=sum(qb,'coins');
  if(cb<ca||qb<qa)o.lower++;
  o.a.push(bare/SOURCES[t].rate);o.b.push(n/SOURCES[t].rate);o.qa.push(qa);o.qb.push(qb);o.ca.push(ca);o.cb.push(cb);o.m.push(n?mondayCoins(qb):0);o.ga.push(sum(Math.min(qa,TOP),'gems'));o.gb.push(sum(qb,'gems'));
  for(const [i,q] of [qa,qb].entries()){if(q>=KEEP_RANK)o.keep[i]++;if(q>=GOLD_RANK)o.gold[i]++}
  o.place.push(1+office(k,t).filter(x=>x.n>n).length);
 }
 const f=x=>Math.round(x),p=x=>Math.round(x/WEEKS*100)+'%',add=avg(o.cb)+avg(o.m)-avg(o.ca);
 console.log([who+' ('+wins+' wins, '+first*100+'%)',f(mid(o.a))+' > '+f(mid(o.b)),mid(o.qa)+' > '+mid(o.qb),f(avg(o.ca))+' > '+f(avg(o.cb)),'+'+f(avg(o.m))+' = '+f(avg(o.cb)+avg(o.m)),'+'+(add/(wins*LEVEL)*100).toFixed(1)+'%',avg(o.ga).toFixed(1)+' > '+avg(o.gb).toFixed(1),p(o.keep[0])+' > '+p(o.keep[1]),p(o.gold[0])+' > '+p(o.gold[1]),mid(o.place),p(o.place.filter(x=>x===1).length),(o.cap/o.levels*100).toFixed(1)+'%',o.most.toFixed(1),Math.round((o.slow||0)/o.helped*100)+'%'].join(' | ')+(o.lower?' | LOWER IN '+o.lower:''));
}
