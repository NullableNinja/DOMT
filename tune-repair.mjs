// The last two checks of tune-middle.sh, with a repair.
//   node tune-repair.mjs rocket 301 1000              finds the Rocket's space, and deals a level again where none helps
//   node tune-repair.mjs floor JUDGE.json 301 1000    a move more where too few win without streak or coworker
import {execFileSync} from 'node:child_process';
import {readFileSync,writeFileSync} from 'node:fs';
const env=process.env,DIR=env.TUNE_DIR,run=(args,more={},quiet)=>execFileSync(process.execPath,args,{env:{...env,...more},encoding:'utf8',maxBuffer:1<<28,stdio:['ignore',quiet?'pipe':'inherit','inherit']});
const [what,...rest]=process.argv.slice(2),ROUNDS=+env.ROUNDS||6;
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
 const [file,from,to]=rest,LOW=55,rate=r=>100*r.rows.filter(x=>x[0]).length/r.rows.length;
 const load=f=>JSON.parse(readFileSync(f,'utf8'));
 if(!env.KEEP)run(['balance-test.mjs',env.PLAYS||'200',file,from,to],{},true);
 const all=new Map(load(file).map(r=>[r.level,r])),low=()=>[...all.values()].filter(r=>r.level>20&&rate(r)<LOW).map(r=>r.level);
 for(let k=0,bad=low();k<ROUNDS&&bad.length;k++,bad=low()){
  console.log('Under '+LOW+'%, one more move: '+bad.join(' '));
  for(const level of bad){
   const boss=level%10===0,at=Math.floor((level-1)/1000),page=boss?'dist/boss-budgets.mjs':'dist/curriculum-budgets'+(at?'-'+(at+1):'')+'.mjs';let text=readFileSync(page,'utf8');
   if(boss)text=text.replace(new RegExp('(^|[,\\n])('+level+':\\[-?\\d+,)(-?\\d+)'),(_,a,b,n)=>a+b+(+n+1));
   else{let n=0;const from=text.indexOf('budgets=[')+9;text=text.slice(0,from)+text.slice(from).replace(/\[(-?\d+),(\d+)/g,(t,seed,moves)=>++n===level-at*1000?'['+seed+','+(+moves+1):t)}
   writeFileSync(page,text);
  }
  const part=DIR+'/floor.json';run(['balance-test.mjs',env.PLAYS||'200',part],{LEVELS:bad.join()},true);
  for(const r of load(part))all.set(r.level,r);
  writeFileSync(file,JSON.stringify([...all.values()].sort((a,b)=>a.level-b.level)));
 }
 const bad=low();console.log(bad.length?'Still under '+LOW+'%: '+bad.join(' '):'Everybody wins at least '+LOW+'% without a streak or a coworker.');
}else throw Error('rocket or floor');
