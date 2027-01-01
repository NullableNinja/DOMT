// node late-report.mjs /tmp/late.json [rerun.json ...]
import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {CAMPAIGN, NEW_LAYOUTS, SHAPE_BY_ID} from './dist/level-catalog.mjs';
import {makeLevel} from './dist/engine.mjs';
import {VOLUMES,bossFor} from './dist/office.mjs';
import {writePace} from './report-pace.mjs';
// The Late Shift report covers the historical 700-case cohort.
const LAST_CASE=1000;
const run=new Map();
for(const src of process.argv.slice(2))for(const item of JSON.parse(readFileSync(src)))run.set(item.level,item);
assert.equal(run.size,LAST_CASE-300);
const mean=a=>a.reduce((sum,n)=>sum+n,0)/a.length;
const quant=(a,q)=>a.toSorted((a,b)=>a-b)[Math.ceil(q*a.length)-1];
const fmt=x=>x.toFixed(1);
const escape=s=>'"'+String(s).replaceAll('"','""')+'"';
const raw=[['case','volume','opponent','recipe','shape','starting_moves_with_pip','plays','wins','losses','win_percent','observed_routes','mean_turns','median_turns','p90_turns','mean_seconds','median_seconds','p90_seconds','mean_win_seconds','mean_win_spare_moves','extra','new_shape','colors','seed']];
const stats=[];
for(let level=301;level<=LAST_CASE;level++){
 const b=makeLevel(level),{moves,rows,recipe,shape}=run.get(level),volume=VOLUMES[Math.floor((level-1)/50)],plan=CAMPAIGN[level-1];
 assert.equal(rows.length,200);
 assert.equal(recipe,b.recipe);assert.equal(shape,b.shape);assert.equal(moves,b.moves+2,'Stale run for case '+level);
 const wins=rows.filter(r=>r[0]),turns=rows.map(r=>r[1]),times=rows.map(r=>r[2]);
 assert.ok(wins.length&&times.every(x=>x>0&&Number.isFinite(x)));
 const pct=wins.length/2;
 raw.push([level,volume,b.boss!==null?bossFor(b).name:'',recipe,shape,moves,rows.length,wins.length,200-wins.length,pct,new Set(rows.map(r=>r[4])).size,fmt(mean(turns)),quant(turns,.5),quant(turns,.9),fmt(mean(times)),fmt(quant(times,.5)),fmt(quant(times,.9)),fmt(mean(wins.map(r=>r[2]))),fmt(mean(wins.map(r=>moves-r[3]))),plan.extra,NEW_LAYOUTS[level]?'yes':'',b.colors,plan.seed]);
 stats.push({volume,level,pct,times,turns,wins:wins.length});
}
writeFileSync('docs/late-balance.csv',raw.map(row=>row.map(v=>typeof v==='string'&&!Number.isFinite(+v)?escape(v):v).join(',')).join('\n')+'\n');
writePace(301,stats.map(x=>Math.round(quant(x.times,.5))));
const group=items=>{
 const times=items.flatMap(x=>x.times);
 return [fmt(mean(items.map(x=>x.pct)))+'%',fmt(mean(items.flatMap(x=>x.turns))),fmt(quant(times,.5)),fmt(quant(times,.9))];
};
const ruleKey=plan=>plan.recipe+'/'+plan.extra;
const prior=new Set(CAMPAIGN.slice(0,300).map(ruleKey)),original=prior.size;
let lastDebut;
const rows=VOLUMES.slice(6,LAST_CASE/50).map((name,i)=>{
 const slice=stats.slice(i*50,i*50+50);
 const first=slice[0].level,last=slice.at(-1).level;
 const layouts=Object.entries(NEW_LAYOUTS).filter(([n])=>+n>=first&&+n<=last).map(([n,key])=>SHAPE_BY_ID[key].name+' ('+n+')').join(', ');
 const before=prior.size;
 for(const {level} of slice){
  const key=ruleKey(CAMPAIGN[level-1]);
  if(!prior.has(key))lastDebut=level;
  prior.add(key);
 }
 assert.ok(prior.size>before,'Volume needs at least one new rule combination');
 return '| '+[name,first+'–'+last,...group(slice),prior.size-before,layouts].join(' | ')+' |';
});
const low=stats.toSorted((a,b)=>a.pct-b.pct).slice(0,5);
const longest=stats.toSorted((a,b)=>quant(b.times,.5)-quant(a.times,.5)).slice(0,5);
const [pct,turns,median,p90]=group(stats),wins=stats.reduce((s,r)=>s+r.wins,0);
const md=`# Timing and difficulty for cases 301–1,000

The visible-board player won ${wins.toLocaleString('en-US')} of 140,000 attempts (${pct}). A typical attempt lasted ${median} modeled seconds, with 90% finishing in ${p90} seconds or less. Attempts averaged ${turns} turns. The 70 boss encounters had an ${group(stats.filter(r=>r.level%10===0))[0]} win rate.

Each new chapter has ten different layouts and ten different scenarios. Twenty-two new silhouettes debut between 301 and 976. The table gives the first case for each silhouette. Each volume also adds combinations of a scenario and its extra rule. The count includes a scenario played on its own for the first time. Across these volumes there are ${prior.size-original} new combinations, with the last appearing at case ${lastDebut}.

| Volume | Cases | Wins | Mean turns | Median seconds | 90th percentile seconds | New combinations | First appearance |
| --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
${rows.join('\n')}

## Where to watch for friction

The lowest win rates were ${low.map(s=>'case '+s.level+' ('+fmt(s.pct)+'%)').join(', ')}. The longest median times were ${longest.map(s=>'case '+s.level+' ('+fmt(quant(s.times,.5))+'s)').join(', ')}. Watch players on a phone for missed objectives, unreadable counters and power-ups triggered by accident. Each section has both short and involved cases, so the curve should be assessed over several chapters.

## How to reproduce

Run these commands with Node.js 24 from the repository root.

\`\`\`sh
node balance-test.mjs 200 /tmp/late.json 301 1000
node late-report.mjs /tmp/late.json
node late-test.mjs
\`\`\`

Each of the 700 new cases uses 200 attempts with the [same player policy and timing assumptions as the first 300](balance.md). Every attempt starts on the shipped board and includes Pip’s two extra moves. Tools, free shuffles, folds, staff skills, office upgrades, optional challenges and purchased moves are excluded. The player sees legal actions, scores visible opportunities and occasionally picks a random legal action. Each case’s first route is replayed with full animation events to check its result and modeled time. The first 300 cases have their [separate results](balance.csv). The [new case data](late-balance.csv) covers the next 700.

Timing estimates include decisions and board effects. They exclude menus, reading, pauses, missed swipes and device delays. Human results may differ. Initial seed tuning used a separate trial stream. Cases with poor win rates or large difficulty swings received budget adjustments and were replayed on the same benchmark. The report measures performance on the tuning set. The independent hint check plays each case once without Pip or any other bonuses and requires five moves to spare, plus a second-phase attack on each boss.
`;
writeFileSync('docs/late-balance.md',md);
console.log(md.slice(0,440));
