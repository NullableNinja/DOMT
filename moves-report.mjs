// What five more moves are worth after a lost game: node moves-report.mjs [games] [part/parts]
// Plays levels until enough are lost, asks worth-it.mjs, then plays the five moves anyway.
import {makeLevel,move,extendBoard} from './dist/engine.mjs';
import {onDuty} from './dist/crew.mjs';
import {casual} from './casual-player.mjs';
import {policy} from './play-policy.mjs';
import {canFinish,openGoals} from './dist/worth-it.mjs';
const [,,N='200',part='1/1']=process.argv,[k,parts]=part.split('/').map(Number),rows=[];
const play=(s,p)=>{let t=s;while(t.status==='playing'){const m=p.choose(t),r=move(t,m.a,m.b,{record:false});if(!r.valid)break;t=r.state}return t};
// Half bosses and half other levels, from 10 to 2,000.
for(let g=k-1,lost={boss:0,level:0};lost.boss+lost.level<N/parts&&g<9000;g+=parts){
 const boss=Math.floor(g/parts)%2===0,kind=boss?'boss':'level',level=boss?10+(g*35)%2000-(10+(g*35)%2000)%10||10:11+(g*77)%1980+((11+(g*77)%1980)%10?0:3);
 if(lost[kind]>=Math.ceil(N/parts/2))continue;
 const s=makeLevel(level,1+g%5);s.initialMoves=s.moves;onDuty(s,1);if(boss!==(s.boss!=null))continue;
 const end=play(s,casual(g*7919+3));if(end.status!=='lost')continue;lost[kind]++;
 let wins=0,best=0;for(let i=0;i<5;i++){wins+=play(extendBoard(end),casual(g*131+i*17+1)).status==='won';best+=play(extendBoard(end),policy(g*131+i*17+1)).status==='won'}
 rows.push({kind,level,turn:end.turn,goals:openGoals(end).map(x=>x.done+'/'+(x.done+x.left)).join(' ')+' '+(end.goals||[]).map(x=>x.kind).join(),offer:canFinish(end,5),wins,best,left:Math.max(...openGoals(end).map(x=>x.left/(x.left+x.done)))});
}
console.log(JSON.stringify(rows));
