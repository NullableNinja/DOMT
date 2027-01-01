// node balance-test.mjs 200 /tmp/curve.json 1 1000
// node curve-report.mjs /tmp/curve.json [rerun.json ...]
// Writes docs/learning-curve.md and docs/learning-curve.csv from real plays.
import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {CAMPAIGN} from './dist/level-catalog.mjs';
import {makeLevel,OBSTACLES,FOLDS} from './dist/engine.mjs';
import {introductions,foldLevels,practice,boardRules,LAST} from './dist/curriculum.mjs';
import {target} from './tune-curve.mjs';
const plays=new Map();
for(const path of process.argv.slice(2))for(const r of JSON.parse(readFileSync(path)))plays.set(r.level,r);
const sort=a=>a.toSorted((a,b)=>a-b),median=a=>sort(a)[Math.floor((a.length-1)/2)],mean=a=>a.reduce((x,y)=>x+y,0)/a.length;
const pct=x=>(x*100).toFixed(0)+'%';
const terrain={cargo:'Parcels',seams:'Stitched seams',current:'Moving paper strip',restore:'Repairs',portals:'Foldgates',wind:'Turning gravity'};
const nameOf=rule=>rule==='flap'?'Secret pocket':terrain[rule]||OBSTACLES[rule].name;
const stats=[];
for(let level=1;level<=LAST;level++){
 const run=plays.get(level),page=CAMPAIGN[level-1],s=makeLevel(level);
 assert.equal(run.moves,s.moves+2,'Stale plays for level '+level);assert.equal(run.shape,s.shape);
 const left=run.rows.filter(r=>r[0]).map(r=>run.moves-r[3]);
 stats.push({level,kind:page.kind,rules:[...boardRules(s)],moves:s.moves,win:left.length/run.rows.length,left:median(left),share:median(left)/run.moves,
  close:left.filter(n=>n<=3).length/left.length,seconds:median(run.rows.map(r=>r[2])),runs:run.rows.length});
}
writeFileSync('docs/learning-curve.csv','level,kind,rules,moves,plays,win_percent,median_moves_left,left_share_percent,close_win_percent,median_seconds\n'+
 stats.map(r=>[r.level,r.kind,r.rules.join(' '),r.moves,r.runs,(r.win*100).toFixed(1),r.left,(r.share*100).toFixed(1),(r.close*100).toFixed(1),r.seconds.toFixed(1)].join(',')).join('\n')+'\n');
const row=(name,a)=>'| '+[name,a.length,pct(mean(a.map(r=>r.win))),pct(Math.min(...a.map(r=>r.win))),mean(a.map(r=>r.left)).toFixed(1),pct(mean(a.map(r=>r.share))),pct(mean(a.map(r=>r.close))),mean(a.map(r=>r.seconds)).toFixed(0)].join(' | ')+' |';
const head='| Levels | Count | Wins | Lowest | Moves left | Share of budget | Wins with 3 or fewer left | Seconds |\n| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |\n';
const spans=[[1,10],[11,40],[41,100],[101,300],[301,500],[501,700],[701,900],[901,1000]].map(([a,b])=>row(a+'–'+b,stats.slice(a-1,b)));
const kinds=Object.entries({guided:'Guided lessons',debut:'First appearance',practice:'Practice',opener:'Openers',rest:'Breathers',build:'Normal',peak:'Peaks (slot 9)',show:'Showpieces',hard:'Hard files',boss:'Bosses'})
 .map(([k,name])=>row(name,stats.filter(r=>r.kind===k)));
const misses=stats.filter(r=>{const t=target(r.level,r.kind);return r.win<t.low-.05||r.win>t.high+.05||r.share>t.left+.06});
const ideas=[...introductions.map(([level,rule])=>[level,nameOf(rule),'Board rule',Object.entries(practice).filter(([,r])=>r===rule).map(([n])=>n).join(', ')]),
 ...Object.entries(foldLevels).map(([id,level])=>[level,FOLDS[id].name,'Free fold',''])].sort((a,b)=>a[0]-b[0]);
const tally=(a,b)=>{const n=stats.slice(a-1,b).map(r=>r.rules.length);return '| '+[a+'–'+b,(mean(n)).toFixed(1),Math.max(...n)].join(' | ')+' |'};
writeFileSync('docs/learning-curve.md',`# The learning curve for levels 1–1,000

Each new rule gets a level to itself. Two or three gentle boards use it right after, with at most one familiar rule. Then it joins the mix. Change the order in \`dist/curriculum.mjs\`.

- Up to two rules on a board through level 40, three through level 100, and four after that.
- One showpiece in every fifty levels (148, 198, 248…) uses five or six rules the player has known for a long time.
- One hard file in every fifty levels (126, 176, 226…) is followed by a breather.
- A rule comes back within 50 levels, so nobody has to learn it twice.
- Bosses attack only with rules the player has practiced.
- Folds have their own levels. Players who unlocked a fold under the old table keep it.

Folds sit at least three levels from a new rule, apart from the first two lessons (4 and 5). Twelve rules and five folds cannot all sit six levels apart before level 100.

## What arrives when

| Level | New | Type | Practice |
| ---: | --- | --- | --- |
${ideas.map(r=>'| '+r.join(' | ')+' |').join('\n')}

## Rules on one board

| Levels | Average | Most |
| --- | ---: | ---: |
${[[1,40],[41,100],[101,300],[301,1000]].map(x=>tally(...x)).join('\n')}

## How it plays

These numbers come from ${stats.reduce((n,r)=>n+r.runs,0).toLocaleString('en-US')} simulated plays, ${stats[0].runs} on each level. The player sees the board, makes some mistakes and starts with Pip’s two extra moves. It never uses tools, folds or staff skills, so real players have a little more help. \`docs/learning-curve.csv\` has every level.

${head}${spans.join('\n')}

${head.replace('Levels','Kind')}${kinds.join('\n')}

${misses.length?misses.length+' levels are more than five points outside their planned win range, or leave clearly more spare moves than planned. Two hundred plays can miss by three points through luck alone. Look at these first: '+misses.map(r=>r.level+' ('+pct(r.win)+', '+r.left+' left)').join(', ')+'.':'Every level is within five points of its planned range.'}

## Tuning it again

\`\`\`sh
TUNE_DIR=/tmp/curve WORKERS=2 node tune-curve.mjs        # picks a deal, goal size and move budget for each level
node balance-test.mjs 200 /tmp/curve.json 1 1000       # plays every level 200 times
node curve-report.mjs /tmp/curve.json                  # writes this page
node curve-test.mjs                                    # checks the limits above
\`\`\`

Dailies and endless cases still use the older boards.
`);
console.log('Outside the plan:',misses.length,misses.map(r=>r.level).join(','));
