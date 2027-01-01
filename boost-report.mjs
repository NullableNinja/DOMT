// node boost-report.mjs run results.json [plays per start] [first] [last] [step]   (resumes where it stopped)
// node boost-report.mjs read results.json [more.json ...]
// What a cup of cocoa and the Bring along tray are worth, with the same seeded player as
// ladder-report.mjs. `read` also walks players along the campaign, a few levels a day, with the
// real rules: a cup at every second boss, one a day at most, retries included, and the streak ladder.
import {writeFileSync,readFileSync,existsSync} from 'node:fs';
import {STARTS,playLevel,RULES} from './ladder-report.mjs';
import {PACE} from './dist/pace.mjs';
import {FIRST,EVERY,MINUTES} from './dist/cocoa.mjs';
// free: 0 nothing, 1 streak Rocket, 2 streak Rocket and Super Confetti. The rest is added on top.
const FREE=[[],['row'],['row']],ADD={none:[],cocoa:['bomb'],row:['row'],prism:['prism'],rowBomb:['row','bomb'],cocoaPrism:['bomb','prism'],all:['row','bomb','prism']};
const KEYS=[];
for(const free of [0,1,2])for(const [name,add] of Object.entries(ADD)){
 // Three to a board, and a streak's Rocket is not brought twice.
 if(FREE[free].length+add.length>3||free&&add.includes('row'))continue;
 const key=(free===2?'super':'s'+free)+':'+name;STARTS[key]=[...FREE[free],...add];KEYS.push(key);
}
const [mode,out,...rest]=process.argv.slice(2);
if(mode==='run'){
 const [runs=40,first=41,last=400,step=2]=rest.map(Number),data=existsSync(out)?JSON.parse(readFileSync(out)):[],t=Date.now();
 for(let level=data.length?data.at(-1).level+step:first;level<=last;level+=step){
  data.push({level,plays:playLevel(level,runs,KEYS)});
  if(data.length%5===0||level+step>last){writeFileSync(out,JSON.stringify(data));console.log(level,Math.round((Date.now()-t)/1000)+'s')}
 }
}else if(mode==='read'){
 const data=[out,...rest].flatMap(f=>JSON.parse(readFileSync(f))).sort((a,b)=>a.level-b.level),pc=x=>(100*x).toFixed(1);
 const mean=k=>{let w=0,n=0;for(const r of data)for(const [a,b] of r.plays[k]){w+=a;n+=b}return [w/n,n]};
 const plain=mean('s0:none')[0];
 for(const k of KEYS){const [p,n]=mean(k);console.log(k.padEnd(18),pc(p)+'%',(p>=plain?'+':'')+pc(p-plain),'+-'+pc(1.96*Math.sqrt(p*(1-p)/n)))}
 const p=(r,k)=>{let w=0,n=0;for(const [a,b] of r.plays[k]){w+=a;n+=b}return (w+4*mean_[k])/(n+4)},mean_=Object.fromEntries(KEYS.map(k=>[k,mean(k)[0]]));
 // Every level from the first to the last. One that was not played takes the nearest that was.
 const at=Array.from({length:data.at(-1).level-data[0].level+1},(_,i)=>i+data[0].level),near=l=>data.reduce((a,b)=>Math.abs(b.level-l)<Math.abs(a.level-l)?b:a);
 const table=at.map(l=>Object.fromEntries(KEYS.map(k=>[k,p(near(l),k)])));
 let seed=9;const rand=()=>{seed=(seed+0x6d2b79f5)|0;let t=Math.imul(seed^seed>>>15,1|seed);t^=t+Math.imul(t^t>>>7,61|t);return ((t^t>>>14)>>>0)/4294967296};
 // Someone who plays `perDay` tries a day. A try takes the modelled board time.
 const walk=(perDay,cups,minutes=MINUTES,every=EVERY)=>{
  let tries=0,wins=0,hot=0,hotWins=0,given=0,used=0,levels=0,perCup=0;
  for(let who=0;who<300;who++){
   let streak=0,left=0,have=0,giftDay=-1,n=0;
   table.forEach((row,i)=>{
    const level=at[i],sec=PACE[level-1]||75;
    for(let attempt=0;;attempt++){
     if(cups&&!left&&have){have--;left=minutes*60;used++}
     const warm=left>0,free=streak>=10?'super':!attempt&&streak>=5?'s1':'s0',won=rand()<row[free+':'+(warm?'cocoa':'none')];
     tries++;n++;wins+=won;if(warm){hot++;hotWins+=won;perCup+=won;left=Math.max(0,left-sec)}
     if(won){streak++;break}
     streak=RULES.ladder.loss(streak);
    }
    levels++;
    const day=Math.floor(n/perDay);
    if(level>=FIRST&&!((level-FIRST)%every)&&day!==giftDay){giftDay=day;have++;given++}
   });
  }
  return {rate:wins/tries,tries:tries/levels,hot:hot/tries,perCup:perCup/used,every:levels/given};
 };
 for(const perDay of [5,12,30,80]){const a=walk(perDay,false);for(const [m,every] of [[10,20],[12,20],[15,20],[10,10],[12,10]]){const b=walk(perDay,true,m,every);
  console.log(perDay+' tries a day, '+m+' minutes every '+every+' levels: '+pc(a.rate)+'% -> '+pc(b.rate)+'% (+'+pc(b.rate-a.rate)+'), '+pc(b.hot)+'% of tries warm, '+b.perCup.toFixed(1)+' wins a cup, one cup every '+b.every.toFixed(0)+' levels')}}
}
