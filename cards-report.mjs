// How long a card collection takes. node cards-report.mjs [players]
// Real rules from dist/cards.mjs, real sources. Weekly ranks follow RANKS: about one board for each new level
// plus the ones played again. Everybody picks the dearest missing card they can pay for, and nobody is helped.
import {welcome,openPack,packs,pick,canPick,cardsIn,scraps,isFull,countOf,priceOf} from './dist/cards.mjs';
import {RANKS} from './dist/caseladder.mjs';
const N=+process.argv[2]||4000;
let seed=20270102;const rnd=()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296};
export function weeksFor(perWeek,from=100){
 const s={highest:from+1,stars:{},boosts:{cut:0,cross:0,prism:0},coins:0,benefits:{case:{weeks:{}}}};
 for(let l=1;l<=from;l++)s.stars[l]=3;
 welcome(s);
 for(let day=1;day<=7*80;day++){
  const week=Math.ceil(day/7),target=from+Math.floor(perWeek*day/7);
  for(let l=s.highest;l<=target;l++)s.stars[l]=3;s.highest=target+1;
  const boards=perWeek*1.15*((day-1)%7+1)/7;
  s.benefits.case.weeks[week]={q:RANKS.filter(([n])=>n<=boards).length};
  while(packs(s))openPack(s,{rnd});
  for(;;){const c=cardsIn('office').filter(c=>canPick(s,'office',c.n)).sort((a,b)=>b.stars-a.stars)[0];
   // Save for the dearest missing one.
   const top=Math.max(0,...cardsIn('office').filter(c=>s.cards.books.office.have[c.n]==='0').map(priceOf));
   if(!c||priceOf(c)<top)break;pick(s,'office',c.n)}
  if(isFull(s,'office'))return {weeks:day/7,packs:s.cards.opened,picked:s.cards.scraps[1],left:scraps(s)};
 }
 return {weeks:99,packs:s.cards.opened,picked:0,left:0};
}
if(process.argv[1].endsWith('cards-report.mjs')){
 console.log('| New levels a week | Half are done after | Nine in ten | Slowest of '+N+' | Packs |\n| --- | --- | --- | --- | --- |');
 for(const n of [15,25,40,60,98]){
  const all=Array.from({length:N},()=>weeksFor(n)).sort((a,b)=>a.weeks-b.weeks),at=q=>all[Math.min(N-1,Math.floor(q*N))].weeks.toFixed(1);
  console.log('| '+n+' | '+at(.5)+' weeks | '+at(.9)+' | '+at(1)+' | '+(all.reduce((t,x)=>t+x.packs,0)/N).toFixed(0)+' |');
 }
}
