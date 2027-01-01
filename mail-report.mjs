// node mail-report.mjs results.jsonl : turns the output of calibrate-mail.mjs into
// shipped numbers. Writes the display estimates, docs/third-thousand.csv and a
// results file for mailroom-test.mjs, then prints the summary used in the docs.
import {readFileSync,writeFileSync} from 'node:fs';
import {CAMPAIGN} from './dist/level-catalog.mjs';
import {mailRules} from './dist/mailroom.mjs';
import {bands,kindOf,summary} from './calibrate-mail.mjs';
import {writePace} from './report-pace.mjs';
const all=new Map(readFileSync(process.argv[2],'utf8').trim().split('\n').map(t=>JSON.parse(t)).map(r=>[r.level,r]));
const cases=[...all.values()].sort((a,b)=>a.level-b.level);
const pct=n=>(100*n).toFixed(1)+'%',mean=(list,f)=>list.reduce((n,x)=>n+f(x),0)/list.length;
const median=list=>list.slice().sort((a,b)=>a-b)[Math.ceil(list.length/2)-1];
for(const c of cases)Object.assign(c,summary(c.rows,c.moves+2));
const line=(name,list)=>{
 const rows=list.flatMap(c=>c.rows),wins=rows.filter(r=>r[0]).length;
 console.log('| '+[name,list.length,pct(wins/rows.length),pct(mean(list,c=>c.left)),pct(list.reduce((n,c)=>n+c.close*c.rate,0)/list.reduce((n,c)=>n+c.rate,0)),mean(rows,r=>r[1]).toFixed(1),median(rows.map(r=>r[2])).toFixed(0)].join(' | ')+' |');
};
for(const kind of Object.keys(bands)){
 const list=cases.filter(c=>kindOf(c.level)===kind),[,low,high,left]=bands[kind];
 line(kind,list);
 console.log('   rate in band',list.filter(c=>c.rate>=low&&c.rate<=high).length,'left on target',list.filter(c=>c.left<=left+.005).length);
}
line('all',cases);
for(const [k,{name}] of Object.values(mailRules).entries())line(name+' era',cases.filter(c=>Math.floor((c.level-2001)/250)===k));
for(const [id,{name}] of Object.entries(mailRules))line(name+' boards',cases.filter(c=>CAMPAIGN[c.level-1].fastener===id));
console.log('Lowest',cases.slice().sort((a,b)=>a.rate-b.rate).slice(0,6).map(c=>c.level+' '+pct(c.rate)).join(', '));
console.log('Most left',cases.slice().sort((a,b)=>b.left-a.left).slice(0,6).map(c=>c.level+' '+pct(c.left)).join(', '));
console.log('Longest',cases.slice().sort((a,b)=>b.time-a.time).slice(0,6).map(c=>c.level+' '+c.time).join(', '));
console.log('Shortest hint spare',Math.min(...cases.map(c=>c.moves-c.hint)),'· wins in under 8 turns',pct(mean(cases,c=>c.quick)));
writePace(2001,cases.map(c=>Math.round(c.time)));
writeFileSync('docs/third-thousand.csv','level,kind,moves,win_rate,median_left,wins_with_3_or_fewer_left,median_seconds,hint_moves\n'+
 cases.map(c=>[c.level,kindOf(c.level),c.moves,c.rate.toFixed(3),c.left.toFixed(3),c.close.toFixed(3),c.time,c.hint].join(',')).join('\n')+'\n');
if(process.argv[3])writeFileSync(process.argv[3],JSON.stringify(cases.map(c=>({level:c.level,moves:c.moves+2,rows:c.rows}))));
