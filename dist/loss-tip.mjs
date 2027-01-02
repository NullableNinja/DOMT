// One true thing to try next, read from the board that was just lost.
import {bookFolds,FOLDS} from './engine.mjs';
import {describeGoals,obstacleGroups,remaining} from './objectives.mjs';
import {COMP} from './office.mjs';
import {ready} from './crew.mjs';
import {mateOf} from './boss-order.mjs';
import {foldOpen,foldMark} from './curriculum.mjs';
import {isOpen} from './schedule.mjs';

// Several ways to say the same true thing, one for each level in turn.
const TOOL={
 cut:[n=>'You still have '+n+' Scissors. Snipping costs no moves.',n=>'Your Scissors are still in the drawer, all '+n+'. One snip, one piece gone, no move spent.',
  n=>'One stubborn piece? You have '+n+' Scissors for that, and they work for free.',n=>n+' Scissors left. They take a single piece and never a move.'],
 cross:[n=>'You still have '+n+' Crosscut'+(n>1?'s':'')+'. One clears a row and a column, no move spent.',n=>'A Crosscut takes a whole row and a whole column. You have '+n+' left.',
  n=>n+' Crosscut'+(n>1?'s':'')+' never left the desk. Aim where a full row and column are in the way.',n=>'When it’s crowded, try a Crosscut. You have '+n+', and it costs no move.'],
 prism:[n=>'You still have '+n+' Confetti. It clears every piece of one color, no move spent.',n=>'Short on one color? Tap it with Confetti and it all goes. You have '+n+'.',
  n=>n+' Confetti left. Try it on the color that is everywhere.',n=>'Confetti works late too. One tap takes a whole color, and you have '+n+'.']
};
// Which tool suits what was missing.
function bestTool(s,goal){
 const order=goal.kind==='color'||goal.kind==='boss'?['prism','cross','cut']:remaining(goal)<=2?['cut','cross','prism']:['cross','cut','prism'];
 return order.find(k=>s.boosts?.[k]>0);
}
const capital=x=>x[0].toUpperCase()+x.slice(1);
function shortGoal(b,goals){
 const open=goals.filter(g=>remaining(g)>0),g=open.reduce((a,x)=>remaining(x)/x.total>remaining(a)/a.total?x:a),n=remaining(g);
 if(g.kind==='boss')return b.permitFiled===false?'The permit never got filed. Match beside it to file it.':n+' HP to go. Firing powers does extra damage.';
 if(g.kind==='color')return open.length<goals.length?'Only '+g.label+' was short, by '+n+'.':goals.length>1?g.label+' was furthest off, by '+n+'.':n+' more '+g.label+' and it was yours.';
 if(g.kind==='obstacles'){const o=obstacleGroups(b)[0];if(o)return o.name+' in the way: '+Math.min(o.count,n)+'. '+o.rule}
 return g.label+': '+n+' to go. '+(g.detail||'');
}
// Every tip that is true for this board, best first. Each only names help the player could have used.
export function lossTips(s,b){
 const out=[],goals=describeGoals(b),short=goals.filter(g=>remaining(g)>0);
 if(b.status!=='lost'||!short.length)return out;
 const campaign=s.mode==='journey'||s.mode==='replay',practice=s.mode==='trial',c=COMP[b.partner||0];
 if((practice||campaign&&b.level>4&&isOpen(s,'staff'))&&ready(b))out.push({id:'skill',text:COMP[mateOf(b)].name+'’s '+c.skill+' was ready. Tap the portrait to use it.'});
 const board={...b,status:'playing'};
 // Only a fold the player has made before. The name alone explains nothing.
 if(!b.foldUsed&&Object.keys(FOLDS).some(k=>foldMark(s.seen,k,'used')&&(practice||b.day!=null||foldOpen(k,b.level,s.seen))&&bookFolds(board,k).length))out.push({id:'fold',text:'Your free fold was unused. It costs no moves.'});
 if(campaign&&b.level>4&&isOpen(s,'tools')){
  const goal=short.reduce((a,x)=>remaining(x)/x.total>remaining(a)/a.total?x:a),k=bestTool(s,goal),n=s.boosts?.[k];
  if(k)out.push({id:'tool',tool:k,text:(n===1&&k==='cut'?TOOL.cut[[0,2,3][b.level%3]]:TOOL[k][b.level%TOOL[k].length])(n)});
 }
 // What was missing and which tool helps take turns to go first.
 const goal={id:'goal',text:capital(shortGoal(b,goals))};
 if(b.level%2&&out.at(-1)?.id==='tool')out.splice(-1,0,goal);else out.push(goal);
 return out;
}
// The best one first, then the next one if the same level is lost again.
export function lossTip(s,b){
 const list=lossTips(s,b),h=s.benefits?.help,again=s.mode==='journey'&&h?.level===b.level?Math.max(0,h.losses-1):0;
 return list[again%list.length]||null;
}
// What the sheet says. A boss keeps its own line and the tip goes underneath.
export function lossWords(s,b,said){
 const tip=lossTip(s,b)?.text||'';
 return said?said+(tip?'<small class="lt-tip"><b>Pip’s note</b> '+tip+'</small>':''):tip||'The paper isn’t going anywhere. Take another run at it.';
}
