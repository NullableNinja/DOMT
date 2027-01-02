// How far real weeks get on the Case of the Week's ladder.
// node weekly-sim.mjs measure <file>  plays boards in six bands and saves after each one (resumes).
// node weekly-sim.mjs report <file>   deals whole weeks from those boards: casual, regular, keen.
import fs from 'node:fs';
import {makeLevel,move,finale} from './dist/engine.mjs';
import {policy} from './play-policy.mjs';
import {SOURCES,RANKS,TOP,rankPrize,needOf,ranksAt,spotsIn} from './dist/caseladder.mjs';
import {isTough} from './dist/caseweek.mjs';
const [what,file]=process.argv.slice(2),data=fs.existsSync(file)?JSON.parse(fs.readFileSync(file)):{};
const BANDS={30:30,150:130,700:670,3000:2940,6000:5970};
if(what==='measure')for(const [band,from] of Object.entries(BANDS))for(let level=from;level<from+60;level+=2){
 const key=band+':'+level;if(data[key])continue;
 const s=makeLevel(level),bot=policy(level*7919,'fair'),n=SOURCES.map(()=>0);
 while(s.status==='playing'){
  let tiles=s.tiles.slice();const m=bot.choose(s);if(!m)break;
  const r=move(s,m.a,m.b,{record:true}),show=r.state.status==='won'&&!r.state.concept?finale(r.state)?.frames||[]:[];
  for(const f of [...r.frames,...show]){SOURCES.forEach((_,t)=>n[t]+=spotsIn(t,tiles,f).length);tiles=f.state?.tiles.slice()||tiles}
  Object.assign(s,r.state);
 }
 data[key]={n,won:+(s.status==='won'),tough:+isTough(level)};fs.writeFileSync(file,JSON.stringify(data));
}
// New levels won in a week, as in docs/gems-and-pets.md.
const PLAYERS={casual:15,regular:40,keen:98};
if(what==='report'){
 let seed=7;const rnd=n=>(seed=Math.imul(seed^seed>>>15,2246822519)+0x9e3779b9>>>0)%n;
 for(const band in BANDS){
  const boards=Object.entries(data).filter(([k])=>k.startsWith(band+':')).map(([,v])=>v),mean=f=>boards.reduce((n,b)=>n+f(b),0)/boards.length;
  console.log('\nLevel '+band+': '+boards.length+' boards, '+Math.round(mean(b=>b.won)*100)+'% won. Found a board: '+SOURCES.map((x,t)=>x.id+' '+mean(b=>b.n[t]).toFixed(1)).join(', '));
  for(const [who,wins] of Object.entries(PLAYERS)){
   const q=[],days=[],per=SOURCES.map(()=>[]);
   for(let k=0;k<400;k++){const t=k%SOURCES.length;let won=0,n=0,end=0,played=0;
    while(won<wins){const b=boards[rnd(boards.length)];played++;n+=b.n[t]*(b.tough?2:1);if(b.won)won++;if(!end&&n>=needOf(t,TOP))end=won/wins*7}
    const r=ranksAt(t,n);q.push(r);per[t].push(r);days.push(end||8)}
   q.sort((a,b)=>a-b);
   const coins=q.map(r=>Array.from({length:r},(_,i)=>rankPrize(i+1).coins||0).reduce((a,b)=>a+b,0)),gems=q.map(r=>RANKS.slice(0,r).reduce((n,[,p])=>n+(p.gems||0),0)),avg=x=>x.reduce((a,b)=>a+b,0)/x.length;
   console.log('  '+who.padEnd(8)+' rank '+q[20]+' to '+q[379]+', middle '+q[200]+'; '+avg(gems).toFixed(0)+' gems, '+avg(coins).toFixed(0)+' coins; ladder finished '+Math.round(days.filter(d=>d<8).length/4)+'%, before the last day '+Math.round(days.filter(d=>d<6).length/4)+'%; by source '+per.map(x=>avg(x).toFixed(0)).join(' '));
  }
 }
}
