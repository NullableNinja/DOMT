// How hard the game is with everything a player really brings. Plays careers with the real save
// code: streaks, equipment, coworkers, skills and Pip's help after losses.
//   WORKERS=16 node sim/measure.mjs run crew      plays one set (crew, before, players, powers, help, all)
//   node sim/measure.mjs read                     prints the tables and what passes
//   OUT=out/early FROM=41,91,141,191,241,251 SCALE=14 node sim/measure.mjs run crew, then the same with `table`,
//                                                 writes docs/careers.csv: first tries on each level from 41 to 300
// Writes sim/out/SET.jsonl, one line for each level played. Stop it at any time and run the same
// command again: finished careers are skipped, a career that was cut off is played again.
// SCALE=2 doubles the careers. FROM=4001,4501 starts them at other levels; use an OUT folder of its own.
// The set "before" needs the 2.7 game in sim/live:
//   mkdir -p sim/live && git archive 5bd3bf4 dist play-policy.mjs | tar x -C sim/live
import {readFileSync,writeFileSync,existsSync,mkdirSync,openSync,writeSync} from 'node:fs';
import {Worker,isMainThread,parentPort} from 'node:worker_threads';
import {availableParallelism} from 'node:os';
import {aim} from './skill.mjs';
import {COMP} from '../dist/office.mjs';
const HERE=new URL('.',import.meta.url),OUT=new URL((process.env.OUT||'out')+'/',HERE),LEN=50;
const FROM=process.env.FROM?.split(',').map(Number)||[61,101,301,701,1501,2901,3501],scale=+(process.env.SCALE||1);
// Everybody is measured from the first stretch after they join.
const UNLOCK=COMP.map(c=>c.unlock);
const each=(names,from,runs,extra)=>names.flatMap(staff=>from.filter(f=>UNLOCK[staff]<f).flatMap(f=>
 Array.from({length:runs*scale},(_,run)=>({staff,from:f,run,...extra}))));
const everyone=UNLOCK.map((_,i)=>i);
const SETS={
 // Every coworker under the new rules, and nobody ever using a skill.
 crew:()=>[...each(everyone,FROM,2,{name:'new',bot:'usual'}),...each([0],FROM,6,{name:'new, skill never used',bot:'usual',noSkill:true})],
 // The same players in version 2.7.
 before:()=>[...each(everyone,FROM,1,{name:'2.7',bot:'usual',old:true}),...each([0,22],FROM,2,{name:'2.7',bot:'random',old:true,one:true}),...each([22],FROM,2,{name:'2.7',bot:'careful',old:true})],
 // Players who had no part in choosing the numbers.
 players:()=>[...each([0,3,5,22,23],FROM,2,{name:'new',bot:'random',one:true}),...each([0,4,12,22],FROM,3,{name:'new',bot:'weak'}),
  ...each([0,4,5,12,16,22,23,18],FROM,2,{name:'new',bot:'casual'}),...each([0,5,22],FROM,1,{name:'new',bot:'careful'})],
 // Children, who learn by trying: how many need a fifth try, with Pip's help after losses. See kid.mjs.
 kids:()=>each([0,3,5,22,12],FROM,2,{name:'new',bot:'child'}),
 // Starting powers on first tries: a boost's Popper, and three bought ones.
 // A warm cup on every new level, and power-ups brought along, both through the game's own rules.
 help:()=>[['cocoa',true,0],['1 brought',false,1],['cocoa + 1 brought',true,1],['2 brought',false,2]].flatMap(([n,warm,bring])=>each([0,5,22],[101,701,2901,3501],1,{name:'new + '+n,bot:'usual',warm,bring})),
 powers:()=>[['Popper',['bomb']],['Rocket, Popper, Confetti',['row','bomb','prism']]].flatMap(([n,powers])=>each([0,5,22],FROM,3,{name:'new + '+n,bot:'usual',powers}))
};
const idOf=j=>[j.name,j.bot,j.staff,j.from,j.run].join('|');

/* ---- One career ---- */
const games={};
async function game(old){
 if(games[+!!old])return games[+!!old];
 const R=new URL(old?'live/':'../',HERE).href,g={};
 for(const f of ['dist/engine.mjs','dist/progress.mjs','dist/benefits.mjs','dist/overtime.mjs','dist/schedule.mjs','dist/tough.mjs','dist/ladder.mjs','play-policy.mjs'])Object.assign(g,await import(R+f));
 if(!old){for(const f of ['crew','cocoa','bring'])Object.assign(g,await import(R+'dist/'+f+'.mjs').catch(()=>({})))}
 return games[+!!old]=g;
}
// usual: the seeded, fallible player the boards are measured with. weak: the same, with every third
// move random. random: any legal swap. careful: tries each swap on a copy with other refills and
// takes the best. casual: does that too, but overlooks six swaps in ten.
function player(G,kind,seed){
 let n=(seed^0x5bd1e995)>>>0;const r=()=>(n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296,p=G.policy(seed),any=s=>{const l=G.legalMoves(s);return l[Math.floor(r()*l.length)]};
 if(kind==='random')return any;
 if(kind==='weak')return s=>r()<.35?any(s):p.choose(s);
 if(kind==='usual')return s=>p.choose(s);
 if(kind==='child'){const c=G.child(seed);return s=>c.choose(s)}
 const miss=kind==='casual'?.6:.1;
 const look=x=>(x.status==='won'?500:0)+x.goals.reduce((v,g)=>v+g.done/g.total*40,0)-x.obstacles.reduce((v,o)=>v+(o?.type==='permit'?o.hp*4:o?.goal?o.hp*2:o?.3:0),0)-(x.boss!==null?x.bossHP*.5:0)+x.tiles.reduce((v,t)=>v+(t?.p?1.6:0),0);
 return s=>{
  if(s.opening)return {a:s.opening.a,b:s.opening.b};
  const copy={...s,rng:(r()*4294967296)>>>0};let best,top=-1e9;
  for(const m of G.legalMoves(s)){if(r()<miss)continue;const q=G.move(copy,m.a,m.b,{record:false});if(!q.valid)continue;const v=look(q.state)+r()*1.5;if(v>top){top=v;best=m}}
  return best||any(s);
 };
}
async function career(j,write){
 const G=await game(j.old),s={version:2,mode:'journey',coins:180,highest:j.from,stars:Object.fromEntries(Array.from({length:j.from-1},(_,i)=>[i+1,2])),streak:0,companions:{0:1,[j.staff]:1},equipped:j.staff,boosts:{cut:0,cross:0,prism:0},settings:{},bests:{},milestones:{}};
 G.init(s);G.prepareExtras(s);G.prepBenefits(s);G.prepSchedule(s);
 for(let level=j.from;level<j.from+LEN;level++){
  let tries=0,row;
  while(tries<8){
   let b=Object.assign(G.makeLevel(level),{partner:j.staff,charge:0,uses:0});
   G.prepBoard(s,b);G.openCase(s,b,tries>0);if(j.powers&&!tries)G.placePowers(b,j.powers);
   s.journey=b;
   if(j.warm){s.cocoa={got:1,used:1,left:G.FULL,day:1,run:0};G.serve(s,b)}
   if(j.bring&&!tries){s.coins=1e6;s.schedule.open.bring=0;const picks=['prism','row','bomb'].reduce((p,id)=>p.length<j.bring&&G.canPick(s,b,p,id)?[...p,id]:p,[]);if(picks.length&&!G.bringAlong(s,b,picks))throw Error('Not brought on '+level)}
   const hot=s.streak>=10,start=b.initialMoves;
   const pick=player(G,j.bot,Math.imul(2654435761,j.run*64+tries+910007+j.staff*4099)^Math.imul(374761393,level));
   const k=G.skillOf?G.skillOf(b):null,tool=k?.tool||G.GIFTS[j.staff][1],need=k?.cost||G.GIFTS[j.staff][2],once=!!k?.once;
   while(b.status==='playing'){
    let m,booster=null;
    if(!j.noSkill&&(b.charge||0)>=need&&!(once&&b.uses)){const i=j.bot==='child'&&((b.turn*7919+b.rng)>>>0)%10<6?((b.rng>>>7)%b.tiles.length):aim(G,b,tool);if(i>=0){booster=tool;m={a:i,b:i}}}
    m??=pick(b);
    let q=G.move(b,m.a,m.b,{booster,measure:true});
    if(!q.valid&&booster){booster=null;m=pick(b);q=G.move(b,m.a,m.b,{measure:true})}
    if(!q.valid)throw Error('Refused move on '+level);
    const x=q.state,count=q.frames.reduce((n,f)=>n+(f.kind==='clear'?f.indices.length:0),0);
    if(booster){x.charge=0;x.uses=(b.uses||0)+1}
    else if(!(once&&x.uses))x.charge=Math.min(need,(b.charge||0)+count+(count?b.chargeBonus||0:0));
    s.journey=b=x;
   }
   const won=b.status==='won';tries++;
   row??={id:idOf(j),level,kind:b.boss!==null?'boss':G.toughKind(level)?'tough':b.concept?'special':'plain',won:+won,left:b.moves,start,turns:b.turn,skills:b.uses||0,hot:+hot,put:G.onBoard?G.onBoard(b).length:0};
   if(j.one){s.streak=won?s.streak+1:0;s.stars[level]=1;s.highest=level+1;break}
   G.finishBoard(s,b);G.closeCase(s,b);if(won)break;
  }
  if(!s.stars[level]){row.stuck=1;s.stars[level]=1;s.highest=level+1}
  row.tries=tries;write(row);
 }
}

/* ---- Running and reading ---- */
const file=set=>new URL(set+'.jsonl',OUT);
function rows(set){
 const all=new Map();if(!existsSync(file(set)))return all;
 for(const line of readFileSync(file(set),'utf8').split('\n')){let r;try{r=JSON.parse(line)}catch{continue}if(!all.has(r.id))all.set(r.id,new Map());all.get(r.id).set(r.level,r)}
 return all;
}
async function run(set){
 mkdirSync(OUT,{recursive:true});
 if(set==='before'&&!existsSync(new URL('live/dist/engine.mjs',HERE)))throw Error('Unpack version 2.7 first, see the top of this file.');
 const done=rows(set),jobs=SETS[set]().filter(j=>(done.get(idOf(j))?.size||0)<LEN),fd=openSync(file(set),'a'),t=Date.now(),total=jobs.length;let ended=0,failed=0;
 writeSync(fd,'\n');
 await Promise.all(Array.from({length:Math.min(total,+(process.env.WORKERS||availableParallelism()))},()=>new Promise(resolve=>{
  const w=new Worker(new URL(import.meta.url)),next=()=>{const j=jobs.shift();if(j)w.postMessage(j);else w.terminate().then(resolve)};
  w.on('message',m=>{if(m.row)return writeSync(fd,JSON.stringify(m.row)+'\n');if(m.error){failed++;console.error(m.error)}if(++ended%20===0||ended===total)console.log(set,ended+'/'+total,Math.round((Date.now()-t)/1000)+'s');next()});
  w.on('error',e=>{failed++;console.error(e);resolve()});next();
 })));
 console.log(set,'done',failed?failed+' careers failed':'');if(failed)process.exitCode=1;
}
const pc=(a,b)=>b?100*a/b:NaN,show=x=>Number.isNaN(x)?'   - ':x.toFixed(1).padStart(5);
function sum(list){
 const of=k=>list.filter(r=>r.kind===k),win=l=>pc(l.reduce((n,r)=>n+r.won,0),l.length),won=list.filter(r=>r.won),tries=list.map(r=>r.tries).sort((a,b)=>a-b);
 return {n:list.length,first:win(list),tough:win(of('tough')),boss:win(of('boss')),close:pc(won.filter(r=>r.left<=3).length,won.length),three:pc(list.filter(r=>r.tries<=3&&!r.stuck).length,list.length),p90:tries[Math.floor(tries.length*.9)],stuck:list.filter(r=>r.stuck).length};
}
const line=(name,x)=>name.padEnd(34)+String(x.n).padStart(6)+' '+[x.first,x.tough,x.boss,x.close,x.three].map(show).join('  ')+'  '+String(x.p90).padStart(3)+String(x.stuck).padStart(6);
async function read(){
 const all=Object.keys(SETS).flatMap(set=>[...rows(set).values()].flatMap(m=>[...m.values()].map(r=>{const [name,bot,staff,from]=r.id.split('|');return {...r,name,bot,staff:+staff,from:+from}})));
 const head='\n'+''.padEnd(34)+'levels  first  tough   boss  close  in 3   90% stuck',group=(list,key)=>Map.groupBy(list,key);
 const checks=[],check=(name,x,lo,hi)=>checks.push((x>=lo&&x<=hi?'pass ':'MISS ')+name+': '+show(x).trim()+' (wanted '+lo+' to '+hi+')');
 for(const [who,list] of group(all,r=>r.name+' · '+r.bot)){
  console.log(head+'\n'+line(who,sum(list)));
  for(const [from,l] of group(list,r=>r.from))console.log(line('  from '+from,sum(l)));
  if(new Set(list.map(r=>r.staff)).size>1)for(const [staff,l] of group(list,r=>r.staff))console.log(line('  '+COMP[staff].name+' · '+(who.startsWith('2.7')?'':COMP[staff].tool),sum(l)));
  if(who.startsWith('new')&&!who.includes('+')&&!who.includes('never')&&who.endsWith('usual'))for(const [kind,l] of group(list,r=>COMP[r.staff].tool))console.log(line('  skill '+kind,sum(l)));
  const x=sum(list);
  if(who==='new · usual'){
   check('first tries',x.first,82,92);check('tough files',x.tough,65,80);check('bosses',x.boss,75,88);check('wins with three or fewer moves left',x.close,25,100);
   for(const [from,l] of group(list,r=>r.from))check('first tries from '+from,sum(l).first,82,92);
   for(const [kind,l] of group(list,r=>COMP[r.staff].tool))check('first tries with '+kind,sum(l).first,82,92);
  }
  if(who==='new · random')check('random swaps',x.first,0,45);
  if(who==='new · child')check('children who need a fifth try',pc(list.filter(r=>r.tries>4||r.stuck).length,list.length),0,2);
  if(who==='new · weak'){check('weak player through in three tries',x.three,90,100);check('weak player stuck after eight tries',x.stuck,0,0)}
  if(who==='new · casual')check('casual player, first tries',x.first,75,92);
  if(who.startsWith('new + cocoa ·'))check('with cocoa',x.first,82,94);
  if(who.startsWith('new + Rocket'))check('three starting powers',x.first,82,96);
 }
 console.log('\n'+(checks.join('\n')||'Nothing to check yet.'));
}
// First tries by level, for curve-test.mjs, and how many needed more than five tries (with or without skills). Each row names the moves it was played with, so an old row is noticed.
async function table(){
 const {makeLevel}=await import('../dist/engine.mjs'),by=new Map();
 for(const m of rows('crew').values())for(const r of m.values())if(r.level>40&&r.level<=300)by.set(r.level,[...by.get(r.level)||[],r]);
 const lines=[...by].sort((a,b)=>a[0]-b[0]).map(([level,all])=>{const l=all.filter(r=>!r.id.includes('never')),slow=all.filter(r=>r.tries>5||r.stuck).length,won=l.filter(r=>r.won).map(r=>r.left).sort((a,b)=>a-b);
  return [level,l[0].kind,makeLevel(level).moves,l.length,pc(won.length,l.length).toFixed(1),won[won.length>>1]??0,pc(slow,all.length).toFixed(1)].join(',')});
 writeFileSync(new URL('../docs/careers.csv',HERE),'level,kind,moves,plays,first_try_percent,median_moves_left,over_five_tries_percent\n'+lines.join('\n')+'\n');console.log(lines.length+' levels in docs/careers.csv');
}
if(!isMainThread)parentPort.on('message',async j=>{try{await career(j,row=>parentPort.postMessage({row}));parentPort.postMessage({})}catch(e){parentPort.postMessage({error:idOf(j)+' '+e.stack})}});
else{
 const [what,set='all']=process.argv.slice(2);
 if(what==='run')for(const k of set==='all'?Object.keys(SETS):[set])await run(k);
 else if(what==='read')await read();
 else if(what==='table')await table();
 else console.log('node sim/measure.mjs run [crew|before|players|powers|help|all]  or  node sim/measure.mjs read');
}
