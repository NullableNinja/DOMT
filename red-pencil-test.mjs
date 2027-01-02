// The report behind docs/red-pencil.md, on made-up totals with known trouble spots.
import assert from 'node:assert/strict';
import {analyse,rowsOf,report,plan,spanOf,MINIMUM} from './tools/red-pencil.mjs';
import {REPAIRS} from './dist/repairs.mjs';
import {VERSION} from './dist/online.mjs';
const row=(level,x={})=>({week:'2027-01-04',version:'2.7.0',level,players:100,starts:120,wins:95,losses:25,tries_to_win:119,moves_left:600,moves_given:2400,close_wins:30,bought_wins:2,...x});
const rows=[...Array.from({length:40},(_,i)=>row(i+41)),
 row(39,{players:200,starts:600,wins:120,losses:480,tries_to_win:600,moves_left:200,moves_given:2800}),
 row(29,{players:160,starts:300,wins:120,losses:180,tries_to_win:280,moves_left:400,moves_given:2900}),
 // Too few starts to stand alone. Together they make a group.
 ...[109,119,129,139].map(n=>row(n,{players:20,starts:30,wins:15,losses:15,tries_to_win:28,moves_left:60,moves_given:360})),
 row(2999,{players:2,starts:2,wins:0,losses:2,tries_to_win:0,moves_left:0,moves_given:0}),
 // Unfinished week: this would top the list if it counted.
 row(77,{week:'2027-01-11',players:900,starts:900,wins:0,losses:900,tries_to_win:0,moves_left:0,moves_given:0}),
 row(50,{version:'2.6.1',players:900,starts:2000,wins:100,losses:1900,tries_to_win:900,moves_left:10,moves_given:2400})];
const all=analyse(rows),now=analyse(rows,{version:'2.7.0'});
assert.deepEqual(now.worst.slice(0,2).map(r=>r.level),[39,29]);assert.equal(all.worst[0].level,50);assert.equal(now.worst.length,20);
assert.ok(now.worst.every(r=>r.starts>=MINIMUM)&&!now.worst.some(r=>[109,2999].includes(r.level)));
assert.equal(now.worst.find(r=>r.level===77)?.stopped??5,5,'The newest week is left out');assert.equal(now.newest,'2027-01-11');
assert.deepEqual(now.groups.map(g=>[g.key,g.levels,g.starts]),[['peak 101–300',4,120]]);assert.equal(now.waiting,1);
// Percentages are weighted by where people really played.
const about=plan(),peaks=now.types.find(t=>t.key==='peak 11–40');
assert.ok(Math.abs(peaks.sim-(600*about(39).win+300*about(29).win)/900)<1e-9);assert.ok(Math.abs(peaks.win-240/900)<1e-9);assert.match(report(now),/peak 11–40 \|.*harder than planned/);
assert.equal(now.types.find(t=>t.key==='peak 2001–3000').sim,about(2999).win);
assert.equal(about(3500).win,null);assert.equal(about(3500).kind,'boss');assert.ok(about(1500).win>.5);assert.equal(spanOf(4000),'3001+');
// Every shape the SQL editor may save.
for(const x of [rows,[{levels:rows}],[{levels:JSON.stringify(rows)}],{levels:rows}])assert.equal(rowsOf(JSON.stringify(x)).length,rows.length);
assert.deepEqual(rowsOf('[{"levels":null}]'),[]);assert.match(report(analyse([])),/Nothing to rank yet/);assert.match(report(analyse([row(5)])),/Nothing to rank yet/);
assert.throws(()=>rowsOf('{"a":1}'));assert.throws(()=>rowsOf(JSON.stringify([row(1,{wins:'x'})])));
for(const text of [report(now),report(all)])assert.doesNotMatch(text,/NaN|undefined|Infinity/);
// A repair list names the running release and real levels.
if(REPAIRS.levels.length){assert.equal(REPAIRS.release,VERSION);assert.ok(REPAIRS.levels.every(n=>Number.isSafeInteger(n)&&n>0))}
console.log('Red pencil report passed: ranking, small groups, the unfinished week, and real against simulated wins.');
