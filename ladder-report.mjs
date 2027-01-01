// node ladder-report.mjs [runs per start] [output json] [first] [last]
// node ladder-report.mjs read output.json
// What the win streak is worth. Plays every level with each possible start using the usual
// seeded player, then carries a streak from level to level (retrying each until it is won)
// under the old rule and under the ladder. The carry is exact, so only the plays have noise.
// January 2027, levels 41-400, 60 plays for each start (21,600 games each): 82.0% wins under the
// old rule, 84.3% with the ladder, so +2.3 points, give or take 0.4. Every step beats the last:
// plain 83.1%, Rocket (5 wins) 86.0%, Rocket and Super Confetti (10 wins) 87.8%.
// Also tried: Popper 85.9%, Airplane 85.7%, Super Confetti alone 85.3%. None is clearly weaker than
// a Rocket, so a step at 3 added more than 3 points in all without making 6 feel better.
import {writeFileSync,readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {makeLevel,move,copy} from './dist/engine.mjs';
import {policy} from './play-policy.mjs';
import {placePowers,stepOf,caughtAt} from './dist/ladder.mjs';
export const STARTS={plain:[],popper:['bomb'],row:['row'],two:['row','plane'],plane:['plane'],super:[],superRow:['row'],superPlane:['plane'],all:['row','plane']};
const skillOf=seed=>((Math.imul(seed>>>0,1664525)+1013904223)>>>0)/4294967296;
// Which share of players each column stands for. A steady player keeps streaks longer.
export const BANDS=3;
export function playLevel(level,runs,starts=Object.keys(STARTS)){
 const out={};
 for(const start of starts){
  const b=makeLevel(level);b.moves+=2;b.initialMoves=b.moves;
  if(STARTS[start].length)placePowers(b,STARTS[start]);
  if(start.startsWith('super')||start==='all')b.superConfetti=true;
  const rows=out[start]=Array.from({length:BANDS},()=>[0,0]);
  for(let k=0;k<runs;k++){
   const s=copy(b),seed=Math.imul(2654435761,k+50001)^Math.imul(374761393,level),bot=policy(seed),band=rows[Math.floor(skillOf(seed)*BANDS)];
   while(s.status==='playing'){
    const follow=s.opening?.power,m=bot.choose(s);
    move(s,m.a,m.b,{record:false,inPlace:true});
    if(follow&&s.tiles[m.b]?.p===follow)s.followUp=m.b;
   }
   band[0]+=s.status==='won';band[1]++;
  }
 }
 return out;
}
// A rule names the start for a streak (and a retry) and where a loss leaves it.
export const RULES={
 none:{start:()=>'plain',loss:()=>0},
 old:{start:n=>n>=10?'super':'plain',loss:()=>0},
 ladder:{start:(n,retry)=>n>=10?'superRow':retry?'plain':['plain','row'][stepOf(n)],loss:caughtAt},
 // What it would be worth if retries brought the power too.
 retries:{start:n=>['plain','row','superRow'][stepOf(n)],loss:caughtAt}
};
const TOP=10;
// `lift` raises every chance of winning on the log-odds scale, to stand in for people who use tools.
export function carry(data,rule,{lift=0}={}){
 const mean=start=>{let w=0,n=0;for(const r of data)for(const [a,b] of r.plays[start]){w+=a;n+=b}return w/n};
 const base={};for(const k of Object.keys(data[0].plays))base[k]=mean(k);
 let tries=0,wins=0,first=0,levels=0,hot=0,gifts=0;const at=Array(3).fill(0);
 for(let band=0;band<BANDS;band++){
  let chance=new Float64Array(TOP+1);chance[0]=1;
  for(const r of data){
   const odds=start=>{const [w,n]=r.plays[start][band];
    // Small samples per level lean on the average for that start.
    const p=(w+4*base[start])/(n+4),q=Math.log(p/(1-p))+lift;return 1/(1+Math.exp(-q))};
   const p=Object.fromEntries(Object.keys(r.plays).map(k=>[k,odds(k)])),next=new Float64Array(TOP+1);
   let now=chance;
   for(let attempt=0;attempt<60;attempt++){
    const later=new Float64Array(TOP+1);let left=0;
    for(let n=0;n<=TOP;n++){const c=now[n];if(!c)continue;
     const win=p[rule.start(n,attempt)];tries+=c;wins+=c*win;if(!attempt){first+=c*win;at[n>=10?2:n>=5?1:0]+=c}
     if(n>=10)hot+=c;
     next[Math.min(TOP,n+1)]+=c*win;later[rule.loss(n)]+=c*(1-win);left+=c*(1-win)}
    now=later;if(left<1e-9)break;
   }
   chance=next;levels++;
  }
 }
 return {wins:wins/tries,first:first/levels,tries:tries/levels,hot:hot/tries,at:at.map(x=>x/levels)};
}
const pc=x=>(100*x).toFixed(1);
export function report(data){
 const lines=['Wins by start: '+Object.keys(data[0].plays).map(k=>{let w=0,n=0;for(const r of data)for(const [a,b] of r.plays[k]){w+=a;n+=b}return k+' '+pc(w/n)+'%'}).join(', ')];
 for(const lift of [0,.5,1,1.5]){
  const old=carry(data,RULES.old,{lift});
  for(const [name,rule] of Object.entries(RULES)){const r=carry(data,rule,{lift});
   lines.push('lift '+lift+' '+name.padEnd(7)+' wins '+pc(r.wins)+'% ('+(r.wins>=old.wins?'+':'')+pc(r.wins-old.wins)+') first try '+pc(r.first)+'% · levels begun at 0/5/10: '+r.at.map(pc).join(' / '))}
 }
 return lines.join('\n');
}
if(import.meta.url===pathToFileURL(process.argv[1]||'').href){
 if(process.argv[2]==='read')console.log(report(JSON.parse(readFileSync(process.argv[3]))));
 else{
  const [runs=60,out='ladder-results.json',first=41,last=400]=process.argv.slice(2),data=[],t=Date.now();
  for(let level=+first;level<=+last;level++){
   data.push({level,plays:playLevel(level,+runs)});
   if(level%20===0||level===+last){writeFileSync(out,JSON.stringify(data));console.log(level,Math.round((Date.now()-t)/1000)+'s')}
  }
  console.log(report(data));
 }
}
