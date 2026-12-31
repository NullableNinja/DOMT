// Summarize a raw run, optionally replacing selected cases after retuning.
// Usage: node balance-report.mjs /tmp/run.json [/tmp/rerun.json ...]
import {readFileSync,writeFileSync} from 'node:fs';
import {makeLevel,BOSSES} from './dist/engine.mjs';
import {DEPARTMENTS,departmentIndex} from './dist/office.mjs';
import assert from 'node:assert/strict';
const cases=new Map();
for(const path of process.argv.slice(2))for(const record of JSON.parse(readFileSync(path)))cases.set(record.level,record);
assert.equal(cases.size,300);
const mean=a=>a.reduce((sum,n)=>sum+n,0)/a.length;
const p=(a,f)=>a.toSorted((a,b)=>a-b)[Math.ceil(f*a.length)-1];
const fmt=x=>x.toFixed(1);
const escape=s=>'"'+String(s).replaceAll('"','""')+'"';
const raw=[['case','department','opponent','recipe','shape','starting_moves_with_pip','plays','wins','losses','win_percent','observed_routes','mean_turns','median_turns','p90_turns','mean_seconds','median_seconds','p90_seconds','mean_win_seconds','mean_win_spare_moves']];
const stats=[];
for(let level=1;level<=300;level++){
 const b=makeLevel(level),{moves,rows,recipe,shape}=cases.get(level),dep=departmentIndex(level);
 assert.equal(rows.length,200);
 assert.equal(recipe,b.recipe);assert.equal(shape,b.shape);assert.equal(moves,b.moves+2);
 const wins=rows.filter(r=>r[0]),turns=rows.map(r=>r[1]),times=rows.map(r=>r[2]);
 assert.ok(wins.length&&times.every(x=>x>0&&Number.isFinite(x)));
 const winRate=wins.length/2;
 raw.push([level,DEPARTMENTS[dep].name,b.boss!==null?BOSSES[b.boss].name:'',recipe,shape,moves,rows.length,wins.length,200-wins.length,winRate,new Set(rows.map(r=>r[4])).size,fmt(mean(turns)),p(turns,.5),p(turns,.9),fmt(mean(times)),fmt(p(times,.5)),fmt(p(times,.9)),fmt(mean(wins.map(r=>r[2]))),fmt(mean(wins.map(r=>moves-r[3])))]);
 stats.push({dep,level,winRate,times,turns});
}
writeFileSync('docs/balance.csv',raw.map(row=>row.map(v=>typeof v==='string'&&!Number.isFinite(+v)?escape(v):v).join(',')).join('\n')+'\n');
const table=DEPARTMENTS.map(({name},dep)=>{
 const slice=stats.filter(s=>s.dep===dep),times=slice.flatMap(s=>s.times);
 return '| '+[name,dep*50+1+'–'+(dep+1)*50,fmt(mean(slice.map(s=>s.winRate)))+'%',fmt(mean(slice.flatMap(s=>s.turns))),fmt(p(times,.5)),fmt(p(times,.9))].join(' | ')+' |';
});
const low=stats.toSorted((a,b)=>a.winRate-b.winRate).slice(0,5);
const totals=stats.flatMap(r=>r.times);
const md=`# Campaign timing and difficulty

Each of the 300 release cases was played 200 times using the shipped puzzle resolver. The 60,000 simulated attempts won ${fmt(mean(stats.map(s=>s.winRate)))}% overall. Across all attempts, median modeled play time was ${fmt(p(totals,.5))} seconds. Nine in ten took at most ${fmt(p(totals,.9))} seconds.

| Department | Cases | Wins | Mean turns | Median seconds | 90th percentile seconds |
| --- | --- | ---: | ---: | ---: | ---: |
${table.join('\n')}

## Cases worth watching on a phone

The five lowest simulated win rates were ${low.map(s=>'case '+s.level+' ('+fmt(s.winRate)+'%)').join(', ')}. These are the first places to check whether targets and counters are legible, especially on a smaller screen. The campaign deliberately alternates lighter files with more involved assignments. The intended rise in difficulty is measured over departments.

## How the playtest works

- Every run starts from the same shipped layout for its case, with Pip’s two starting moves. There are no activated skills, tools, folds, extra lives, extra moves purchased, or office bonuses. Board objects that award a move still work.
- An independent seeded player follows marked openings, then scores visible matches, goals, blockers, cargo paths, seams, powers and opportunities to make specials. It never checks a refill, simulates a candidate action, or calls the hint solver. Lapse probability varies from 4% to 20% by player. During a lapse, it picks a random legal action. Other choices include score noise. Scripted early lessons may take identical routes. The CSV reports unique observed route fingerprints.
- Durations include every valid turn through the result, wins and losses. The model adds 1.6 seconds for reading a marked move or 1.75–2.65 seconds for an ordinary decision, plus small random input and deliberation delays. It adds time for swaps, clear and refill waves, power flights, boss attacks, gravity effects and the result using the game's animation events. Simultaneous launches overlap. It excludes menu navigation, loading, reading dialogs, failed swipes and pauses.
- This is an estimate of active play. A simulated player can see every legal move and does not misread art or struggle with a touch gesture. The results cannot establish actual human win rates or phone performance. With 200 independent trials, sampling uncertainty near an 80% win rate alone is about six percentage points in either direction at 95% confidence.
- Calibration used a separate seed range with extended budgets to find long-tail retries. Cases with extreme retry rates were reseeded or given a simpler color palette without changing their silhouettes or missions. Move budgets were tuned individually, retaining at least five moves of margin for the separate no-tool hint test. Every case affected by subsequent budget changes was replayed. The release benchmark is a regression check, not a blind evaluation.

## Reproducing the measurements

Run from the repository root with Node 24.

\`\`\`sh
node balance-test.mjs 200 /tmp/domt-run.json
node balance-report.mjs /tmp/domt-run.json
node campaign-test.mjs
\`\`\`

The benchmark logs host execution time separately. Every stage’s first simulated route is also replayed through full animation recording to check that event-only recording and normal play produce the same state and duration. The raw results include win status, elapsed turns, modeled seconds, net moves spent and a route fingerprint for each trial. See [all campaign cases](balance.csv) and [the separate bonus-stage results](bonus.csv).
`;
writeFileSync('docs/balance.md',md);console.log(md.slice(0,1100));
// Store rounded seconds for compact briefing text, separately from analytics.
const entries=stats.map(x=>Math.round(p(x.times,.5)));
const groups=Array.from({length:30},(_,k)=>' '+entries.slice(k*10,k*10+10).join(',')+',');
writeFileSync('dist/pace.mjs','// Modeled median seconds per case. Generated by balance-report.mjs.\nexport const PACE=[\n'+groups.join('\n')+'\n];\n');
