// The last checks of tune-middle.sh, with a repair each.
//   node tune-repair.mjs rocket 301 1000              finds the Rocket's space, and deals a level again where none helps
//   node tune-repair.mjs hint 301 1000                a move more where the built-in hint does not win with one to spare
//   node tune-repair.mjs floor JUDGE.json 301 1000    a move more where too few win without streak or coworker
//   node tune-repair.mjs tough JUDGE.json 301 1000    a stamp is no fib: a Tough file is harder than the levels beside it
import {execFileSync} from 'node:child_process';
import {readFileSync,writeFileSync} from 'node:fs';
const env=process.env,DIR=env.TUNE_DIR,run=(args,more={},quiet)=>execFileSync(process.execPath,args,{env:{...env,...more},encoding:'utf8',maxBuffer:1<<28,stdio:['ignore',quiet?'pipe':'inherit','inherit']});
const [what,...rest]=process.argv.slice(2),ROUNDS=+env.ROUNDS||6;
// Moves more or fewer in the level's own row.
function give(level,more){
 const boss=level%10===0,at=Math.floor((level-1)/1000),page=boss?'dist/boss-budgets.mjs':'dist/curriculum-budgets'+(at?'-'+(at+1):'')+'.mjs';let text=readFileSync(page,'utf8');
 if(boss)text=text.replace(new RegExp('(^|[,\\n])('+level+':\\[-?\\d+,)(-?\\d+)'),(_,a,b,n)=>a+b+(+n+more));
 else{let n=0;const from=text.indexOf('budgets=[')+9;text=text.slice(0,from)+text.slice(from).replace(/\[(-?\d+),(\d+)/g,(t,seed,moves)=>++n===level-at*1000?'['+seed+','+(+moves+more):t)}
 writeFileSync(page,text);
}
// Which of these levels does the hint lose, or win with its last move? A new process, because the rows have changed.
const narrow=levels=>run(['--input-type=module','-e',`
 import {makeLevel,move,suggest} from './dist/engine.mjs';
 console.log(process.env.LEVELS.split(',').filter(l=>{let s=makeLevel(+l);while(s.status==='playing'){const a=suggest(s);s=move(s,a.a,a.b).state}return s.status!=='won'||s.moves<1}).join(' '))`],{LEVELS:levels.join()},true).trim().split(' ').filter(Boolean).map(Number);
const span=(from,to)=>Array.from({length:to-from+1},(_,k)=>+from+k);
if(what==='rocket'){
 // tune-rocket.mjs names another space for the Rocket where the middle hurts. Only a level that no space helps is dealt again.
 const [from,to]=rest.map(Number),look=levels=>{
  const out=run(['tune-rocket.mjs'],{LEVELS:levels.join()},true);console.log(out.trim());
  return [...(out.match(/Still more than .*/)?.[0]||'').matchAll(/(\d+) \(\d/g)].map(m=>+m[1]);
 };
 let bad=look(Array.from({length:to-from+1},(_,k)=>from+k));
 for(let k=0;k<ROUNDS&&bad.length;k++){
  console.log('Dealt again: '+bad.join(' '));
  const levels=bad.map(String);
  run(['tune-curve.mjs','retune',...levels],{STREAM:91001+k*1000,TRIES:env.TRIES||'60',RUNS:env.RUNS||'200'});
  run(['tune-curve.mjs','refit',...levels],{STREAM:191001+k*1000,RUNS:env.REFIT||'300'});
  bad=look(bad);
 }
 console.log(bad.length?'The Rocket still hurts on: '+bad.join(' '):'The Rocket costs no level more than ten points.');
}else if(what==='floor'){
 const [file,from,to]=rest,LOW=from>2000?68:55,rate=r=>100*r.rows.filter(x=>x[0]).length/r.rows.length;
 const load=f=>JSON.parse(readFileSync(f,'utf8'));
 if(!env.KEEP)run(['balance-test.mjs',env.PLAYS||'200',file,from,to],{},true);
 const all=new Map(load(file).map(r=>[r.level,r])),low=()=>[...all.values()].filter(r=>r.level>20&&rate(r)<LOW).map(r=>r.level);
 for(let k=0,bad=low();k<ROUNDS&&bad.length;k++,bad=low()){
  console.log('Under '+LOW+'%, one more move: '+bad.join(' '));
  for(const level of bad)give(level,1);
  const part=DIR+'/floor.json';run(['balance-test.mjs',env.PLAYS||'200',part],{LEVELS:bad.join()},true);
  for(const r of load(part))all.set(r.level,r);
  writeFileSync(file,JSON.stringify([...all.values()].sort((a,b)=>a.level-b.level)));
 }
 const bad=low();console.log(bad.length?'Still under '+LOW+'%: '+bad.join(' '):'Everybody wins at least '+LOW+'% without a streak or a coworker.');
}else if(what==='hint'){
 const [from,to]=rest.map(Number);let bad=narrow(span(from,to));
 for(let k=0;k<ROUNDS*2&&bad.length;k++){
  console.log('The hint has no move to spare, one more: '+bad.join(' '));
  for(const level of bad)give(level,1);
  bad=narrow(bad);
 }
 if(bad.length)throw Error('The hint still fails on '+bad.join(' '));
 console.log('The hint wins every level with a move to spare.');
}else if(what==='tough'){
 const [file,from,to]=rest,load=f=>JSON.parse(readFileSync(f,'utf8')),all=new Map(load(file).map(r=>[r.level,r])),rate=l=>{const r=all.get(l);return r&&100*r.rows.filter(x=>x[0]).length/r.rows.length};
 const {toughKind}=await import('./dist/tough.mjs'),{volumeRule}=await import('./dist/curriculum.mjs');
 const beside=l=>[l-1,l+1].filter(n=>n>=+from&&n<=+to&&n%10&&!toughKind(n)&&!volumeRule(n)),stamped=span(+from,+to).filter(toughKind);
 // Under 62 in a hundred the stamped level stays as it is, and the easier one beside it gets the move instead.
 const wrong=()=>stamped.map(l=>[l,beside(l).filter(n=>rate(n)<=rate(l))]).filter(([,near])=>near.length);
 const fixed=new Set();
 for(let k=0,bad=wrong();k<ROUNDS&&bad.length;k++,bad=wrong()){
  const less=bad.map(([l])=>l).filter(l=>rate(l)>=62&&!fixed.has(l)),more=[...new Set(bad.filter(([l])=>!less.includes(l)).flatMap(([,near])=>near))];
  for(const l of less)give(l,-1);
  for(const l of less.length?narrow(less):[]){give(l,1);fixed.add(l)}
  for(const l of more)give(l,1);
  console.log('Tough but easier than beside it: '+bad.map(([l,near])=>l+' ('+Math.round(rate(l))+' against '+near.map(n=>Math.round(rate(n)))+')').join(' '));
  const part=DIR+'/tough.json';run(['balance-test.mjs',env.PLAYS||'200',part],{LEVELS:[...new Set([...less,...more])].join()},true);
  for(const r of load(part))all.set(r.level,r);
  writeFileSync(file,JSON.stringify([...all.values()].sort((a,b)=>a.level-b.level)));
 }
 const bad=wrong();console.log(bad.length?'Still easier than beside them: '+bad.map(([l])=>l).join(' '):'Every Tough file is harder than the levels beside it.');
}else throw Error('rocket, hint, floor or tough');
