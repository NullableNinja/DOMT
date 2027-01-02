// node drafts-report.mjs results.jsonl [trials.json] : turns the output of
// calibrate-drafts.mjs into shipped numbers. Measured cases go into
// dist/draft-budgets.mjs and docs/seventh-thousand.csv. Cases without a result keep
// their dash, so a sample never opens the volume. Once all 1,000 are in, this also
// writes the display estimates. DRY=1 only prints the summary.
import './drafts-preview.mjs';
import {readFileSync,writeFileSync} from 'node:fs';
import {draftPlans} from './dist/draft-budgets.mjs';
import {draftRules} from './dist/draftroom.mjs';
import {summary} from './level-targets.mjs';
import {kindOf,aims} from './calibrate-drafts.mjs';
import {writePlans} from './drafts-file.mjs';
import {writePace} from './report-pace.mjs';
const found=new Map(readFileSync(process.argv[2],'utf8').trim().split('\n').map(t=>JSON.parse(t)).map(r=>[r.level,r]));
const cases=[...found.values()].filter(c=>!c.failed).sort((a,b)=>a.level-b.level);
for(const c of cases)Object.assign(c,summary(c.rows,c.moves+2));
// FRESH=file holds lines of calibrate-drafts.mjs with ENDS: plays by players who had no say in the numbers.
if(process.env.FRESH)for(const f of readFileSync(process.env.FRESH,'utf8').trim().split('\n').map(t=>JSON.parse(t))){
 const c=found.get(f.level);if(c&&c.moves===f.moves)for(const k of ['rate','left','close','time','quick'])c[k]=f[k];
}
const pct=n=>(100*n).toFixed(1)+'%',mean=(list,f)=>list.reduce((n,x)=>n+f(x),0)/list.length;
const median=list=>list.slice().sort((a,b)=>a-b)[Math.ceil(list.length/2)-1];
const line=(name,list)=>{
 if(!list.length)return;
 const rows=list.flatMap(c=>c.rows),wins=rows.filter(r=>r[0]).length;
 console.log('| '+[name,list.length,pct(wins/rows.length),pct(mean(list,c=>c.left)),pct(list.reduce((n,c)=>n+c.close*c.rate,0)/list.reduce((n,c)=>n+c.rate,0)),mean(rows,r=>r[1]).toFixed(1),median(rows.map(r=>r[2])).toFixed(0)].join(' | ')+' |');
};
console.log('| Cases | Measured | Win rate | Median share left | Wins with 3 or fewer left | Turns | Seconds |');
for(const kind of Object.keys(aims)){
 const list=cases.filter(c=>kindOf(c.level)===kind),[,low,high,left]=aims[kind];
 line(kind,list);
 console.log('   rate in band',list.filter(c=>c.rate>=low&&c.rate<=high).length,'left on target',list.filter(c=>c.left<=left+.005).length);
}
line('all',cases);
const ruleOf=c=>c.page.fastener;
for(const [k,{name}] of Object.values(draftRules).entries())line(name+' era',cases.filter(c=>Math.floor((c.level-6001)/250)===k));
for(const [id,{name}] of Object.entries(draftRules))line(name+' boards',cases.filter(c=>ruleOf(c)===id));
const show=(name,list,f)=>console.log(name,list.slice(0,6).map(c=>c.level+' '+f(c)).join(', '));
show('Lowest',cases.toSorted((a,b)=>a.rate-b.rate),c=>pct(c.rate));
show('Most left',cases.toSorted((a,b)=>b.left-a.left),c=>pct(c.left));
show('Longest',cases.toSorted((a,b)=>b.time-a.time),c=>c.time);
console.log('Shortest hint spare',Math.min(...cases.map(c=>c.moves-c.hint)),'· wins in under 8 turns',pct(mean(cases,c=>c.quick)));
console.log('No budget found for',[...found.values()].filter(c=>c.failed).map(c=>c.level).join(', ')||'none');
if(!process.env.DRY){
 const plans=draftPlans.slice();
 for(const c of cases){
  const row=plans[c.level-6001].split(' '),p=c.page;
  row[0]=p.recipe;row[2]=p.extra||'-';row[4]=p.tier??row[4];row[5]=p.amount+(p.spare?'s':'');row[6]=p.types.map(t=>t===p.only?t+'!':t).join('+')||'-';row[8]=p.collect;row[7]=p.fastener?p.size:p.bossHP??row[7];row[9]=p.collection;row[11]=p.colors;row[12]=p.seed;row[13]=c.moves;
  plans[c.level-6001]=row.join(' ');
 }
 writePlans(plans);
 if(cases.length===1000)writePace(6001,cases.map(c=>Math.round(c.time)));
 writeFileSync(new URL('./docs/seventh-thousand.csv',import.meta.url),'level,kind,rule,moves,win_rate,median_left,wins_with_3_or_fewer_left,median_seconds,hint_moves\n'+
  cases.map(c=>[c.level,kindOf(c.level),ruleOf(c)||'',c.moves,c.rate.toFixed(3),c.left.toFixed(3),c.close.toFixed(3),c.time,c.hint].join(',')).join('\n')+'\n');
}
if(process.argv[3])writeFileSync(process.argv[3],JSON.stringify(cases.map(c=>({level:c.level,moves:c.moves+2,rows:c.rows}))));
