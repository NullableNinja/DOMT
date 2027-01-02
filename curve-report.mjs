// node balance-test.mjs 200 /tmp/curve.json 1 2000
// node curve-report.mjs /tmp/curve.json [rerun.json ...]
// Writes docs/learning-curve.md and docs/learning-curve.csv from real plays.
// Levels with no new plays keep their row in the CSV, as long as the board still has the same moves.
import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {CAMPAIGN} from './dist/level-catalog.mjs';
import {makeLevel,OBSTACLES,FOLDS} from './dist/engine.mjs';
import {introductions,foldLevels,practice,volumePractice,boardRules,SETTLED} from './dist/curriculum.mjs';
import {volumeRules} from './dist/arrivals.mjs';
import {fasteners} from './dist/fasteners.mjs';
import {target} from './tune-curve.mjs';
import {PACE} from './dist/pace.mjs';
import {writePace} from './report-pace.mjs';
import {endingOf,STUCK,TAIL} from './goal-pace.mjs';
const plays=new Map();
for(const path of process.argv.slice(2))for(const r of JSON.parse(readFileSync(path)))plays.set(r.level,r);
const sort=a=>a.toSorted((a,b)=>a-b),median=a=>sort(a)[Math.floor((a.length-1)/2)],mean=a=>a.reduce((x,y)=>x+y,0)/a.length;
const pct=x=>(x*100).toFixed(0)+'%';
const terrain={cargo:'Parcels',seams:'Stitched seams',current:'Moving paper strip',restore:'Repairs',portals:'Foldgates',wind:'Turning gravity'};
const nameOf=rule=>rule==='flap'?'Secret pocket':terrain[rule]||OBSTACLES[rule].name;
const num=x=>x===undefined||x===''?null:+x/100,part=x=>x===null||x===undefined?'':(x*100).toFixed(1);
const stats=[],old=new Map(readFileSync('docs/learning-curve.csv','utf8').trim().split('\n').slice(1).map(l=>l.split(',')).map(r=>[+r[0],r]));
for(let level=1;level<=SETTLED;level++){
 const run=plays.get(level),page=CAMPAIGN[level-1],s=makeLevel(level);
 if(!run){
  const r=old.get(level);assert.equal(+r[3],s.moves,'Level '+level+' needs new plays');assert.equal(r[2],[...boardRules(s)].join(' '),'Level '+level+' needs new plays');
  stats.push({level,kind:r[1],rules:[...boardRules(s)],moves:+r[3],runs:+r[4],win:r[5]/100,left:+r[6],share:r[7]/100,close:r[8]/100,seconds:+r[9],kid:num(r[10]),stuck:num(r[11]),tail:num(r[12]),dead:num(r[13])});continue;
 }
 assert.equal(run.moves,s.moves+2,'Stale plays for level '+level);assert.equal(run.shape,s.shape);
 const left=run.rows.filter(r=>r[0]).map(r=>run.moves-r[3]);
 stats.push({level,kind:page.kind,rules:[...boardRules(s)],moves:s.moves,win:left.length/run.rows.length,left:median(left),share:median(left)/run.moves,
  close:left.filter(n=>n<=3).length/left.length,seconds:median(run.rows.map(r=>r[2])),runs:run.rows.length,
  // A clip or a ticket is not a number of pieces, so nobody can say what the last two are.
  ...(run.kid===undefined?{}:{kid:run.kid,...page.fastener?{}:endingOf(run.rows.map(r=>r[5]))})});
}
// Bosses have their own player. `node tune-bosses.mjs report` writes their rows and times, so run it after this.
writePace(1,PACE.map((n,k)=>k<SETTLED&&(k+1)%10?Math.round(stats[k].seconds):n));
writeFileSync('docs/learning-curve.csv','level,kind,rules,moves,plays,win_percent,median_moves_left,left_share_percent,close_win_percent,median_seconds,child_percent,stuck_percent,long_last_two_percent,idle_moves_percent\n'+
 stats.map(r=>[r.level,r.kind,r.rules.join(' '),r.moves,r.runs,(r.win*100).toFixed(1),r.left,(r.share*100).toFixed(1),(r.close*100).toFixed(1),r.seconds.toFixed(1),part(r.kid),part(r.stuck),part(r.tail),part(r.dead)].join(',')).join('\n')+'\n');
const quick=r=>!!CAMPAIGN[r.level-1].fastener;
const row=(name,a)=>'| '+[name,a.length,pct(mean(a.map(r=>r.win))),pct(Math.min(...a.map(r=>r.win))),mean(a.map(r=>r.left)).toFixed(1),pct(mean(a.map(r=>r.share))),pct(mean(a.map(r=>r.close))),mean(a.map(r=>r.seconds)).toFixed(0)].join(' | ')+' |';
const head='| Levels | Count | Wins | Lowest | Moves left | Share of budget | Wins with 3 or fewer left | Seconds |\n| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |\n';
const spans=[[1,10],[11,40],[41,100],[101,300],[301,500],[501,700],[701,900],[901,1000],[1001,1250],[1251,1500],[1501,1750],[1751,2000]].map(([a,b])=>row(a+'–'+b,stats.slice(a-1,b)));
const kinds=Object.entries({guided:'Guided lessons',debut:'First appearance',practice:'Practice',opener:'Openers',rest:'Breathers',build:'Normal',peak:'Peaks (slot 9)',show:'Showpieces',talk:'Drawings',climb:'Tougher ones',gift:'Generous ones',hard:'Hard files',boss:'Bosses'})
 .map(([k,name])=>row(name,stats.filter(r=>r.kind===k&&!quick(r))));
kinds.push(row('Clips, tickets, blots and pins',stats.filter(quick)));
const toughOne=r=>['peak','hard'].includes(r.kind),ends=[[11,40],[41,100],[101,300],[301,500],[501,750],[751,1000],[1001,1250],[1251,1500],[1501,1750],[1751,2000]].map(([a,b])=>{
 const list=stats.slice(a-1,b).filter(r=>r.kid!==null&&r.kid!==undefined),of=(l,k)=>l.length?pct(mean(l.map(r=>r[k]))):'–',pieces=list.filter(r=>!quick(r));
 return list.length?'| '+[a+'–'+b,of(list.filter(r=>!toughOne(r)),'kid'),of(list.filter(toughOne),'kid'),pct(Math.min(...list.map(r=>r.kid))),of(pieces,'stuck'),of(pieces,'tail'),of(pieces,'dead'),list.filter(r=>r.stuck>STUCK||r.tail>TAIL).length].join(' | ')+' |':''}).filter(Boolean);
const misses=stats.filter(r=>{const t=target(r.level,r.kind,quick(r));return r.win<t.low-.05||r.win>t.high+.05||r.share>t.left+.06});
const ideas=[...introductions.map(([level,rule])=>[level,nameOf(rule),'Board rule',Object.entries(practice).filter(([,r])=>r===rule).map(([n])=>n).join(', ')]),
 ...volumeRules.filter(([n])=>n<=SETTLED).map(([level,id])=>[level,fasteners[id].name,'Quick puzzle',Object.entries(volumePractice).filter(([,r])=>r===id).map(([n])=>n).join(', ')]),
 ...Object.entries(foldLevels).map(([id,level])=>[level,FOLDS[id].name,'Free fold',''])].sort((a,b)=>a[0]-b[0]);
const tally=(a,b)=>{const n=stats.slice(a-1,b).map(r=>r.rules.length);return '| '+[a+'–'+b,(mean(n)).toFixed(1),Math.max(...n)].join(' | ')+' |'};
writeFileSync('docs/learning-curve.md',`# The learning curve for levels 1–${SETTLED.toLocaleString('en-US')}

Each new rule gets a level to itself. Two or three gentle boards use it right after, with at most one familiar rule. Then it joins the mix. The order and the reasons are in \`docs/arrivals.md\`, and the table is \`dist/arrivals.mjs\`.

- From level 11: two easy cases, a few normal ones, a close one and a breather.
- One rule on a board through level 17, two through level 100, and three after that.
- One showpiece in every fifty levels (148, 198, 248…) uses the whole cast.
- One hard file in every fifty levels (126, 176, 226…) is followed by a breather.
- From 1,001 on a board has a drawing of its own once in ten levels, and twice in ten a clip, ticket, blot or pin board gives a short break.
- Every twenty levels has a cast of four to six rules. Nothing else turns up, bosses included.
- A rule that stays away for 40 levels comes back with a one-line reminder.
- Players who unlocked a fold or met a rule under an older table keep it.

Levels up to ${SETTLED.toLocaleString('en-US')} follow this plan. Levels ${(SETTLED+1).toLocaleString('en-US')}–3,000 still have their older boards, with up to four rules each. They come next.

## What arrives when

| Level | New | Type | Practice |
| ---: | --- | --- | --- |
${ideas.map(r=>'| '+r.join(' | ')+' |').join('\n')}

## Rules on one board

| Levels | Average | Most |
| --- | ---: | ---: |
${[[1,20],[21,100],[101,300],[301,1000],[1001,2000]].map(x=>tally(...x)).join('\n')}

## How it plays

These numbers come from ${stats.reduce((n,r)=>n+r.runs,0).toLocaleString('en-US')} simulated plays, ${stats[0].runs} on each level. The player sees the board, makes some mistakes and starts with Pip’s two extra moves. It never uses tools, folds or staff skills, so real players have a little more help. \`docs/learning-curve.csv\` has every level.

${head}${spans.join('\n')}

${head.replace('Levels','Kind')}${kinds.join('\n')}

${misses.length?misses.length+' levels are more than five points outside their planned win range, or leave clearly more spare moves than planned. Two hundred plays can miss by three points through luck alone. Look at these first: '+misses.map(r=>r.level+' ('+pct(r.win)+', '+r.left+' left)').join(', ')+'.':'Every level is within five points of its planned range.'}

## A child, and how the games end

The child of \`kid.mjs\` looks less far, follows every seventh hint and taps the coworker's button almost anywhere. It should win three of four ordinary levels at the first try and three of five tough ones, and it decides how many moves a level gets.

A game gets stuck when more than three moves in a row bring nothing with three pieces or fewer to go. At most one game in twenty should. Hardly more than one in twenty-five should need more than four moves for the last two pieces. A parcel on its way down counts as getting somewhere. Quick puzzles are left out of these columns. \`tune-ending.mjs\` mends the boards that end worse.

| Levels | Child, ordinary | Child, tough | Lowest | Stuck near the end | Long on the last two | Moves without progress | Boards past a limit |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
${ends.join('\n')}

## Levels set by hand

Levels 21–${SETTLED.toLocaleString('en-US')} keep the boards they were drawn with, except where a game too often hung on its last piece. \`tune-ending.mjs\` took the smallest change that helped: one obstacle in six may stay, five colors instead of six, another deal, fewer pieces, something more to collect, or one parcel in place of two. Where a board mixes kinds and only a part is asked for, one kind is the job and the rest is in the way. Its rows are in \`dist/curriculum-budgets.mjs\`, and \`REFIT=1\` fits only the moves. \`docs/careers.csv\` shows how the levels go with coworkers, equipment and streak powers. Goals set by hand are in \`amended\` in \`dist/curriculum.mjs\`.

## Tuning it again

\`\`\`sh
TUNE_DIR=/tmp/curve WORKERS=2 node tune-curve.mjs        # picks a deal, goal size and move budget for each level
node balance-test.mjs 200 /tmp/curve.json 1 2000       # plays every level 200 times
node curve-report.mjs /tmp/curve.json                  # writes this page
TUNE_DIR=/tmp/ending node tune-ending.mjs 21 300        # mends how boards end, then WRITE=1 writes the rows
node curve-test.mjs                                    # checks the limits above
\`\`\`

Dailies and endless cases still use the older boards.
`);
console.log('Outside the plan:',misses.length,misses.map(r=>r.level).join(','));
