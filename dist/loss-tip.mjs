// One true thing to try next, read from the board that was just lost.
import {bookFolds,FOLDS} from './engine.mjs';
import {describeGoals,obstacleGroups,remaining} from './objectives.mjs';
import {COMP} from './office.mjs';
import {ready} from './crew.mjs';
import {foldOpen,foldMark} from './curriculum.mjs';
import {isOpen} from './schedule.mjs';

const TOOL={
 cut:n=>'You still have '+n+' Scissors. Snipping costs no moves.',
 cross:n=>'You still have '+n+' Crosscut'+(n>1?'s':'')+'. One clears a row and a column, no move spent.',
 prism:n=>'You still have '+n+' Confetti. It clears every piece of one color, no move spent.'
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
 if(g.kind==='obstacles'){const o=obstacleGroups(b)[0];if(o)return o.name+' in the way: '+o.count+'. '+o.rule}
 return g.label+': '+n+' to go. '+(g.detail||'');
}
// Every tip that is true for this board, best first. Each only names help the player could have used.
export function lossTips(s,b){
 const out=[],goals=describeGoals(b),short=goals.filter(g=>remaining(g)>0);
 if(b.status!=='lost'||!short.length)return out;
 const campaign=s.mode==='journey'||s.mode==='replay',practice=s.mode==='trial',c=COMP[b.partner||0];
 if((practice||campaign&&b.level>4&&isOpen(s,'staff'))&&ready(b))out.push({id:'skill',text:c.name+'’s '+c.skill+' was ready. Tap the portrait to use it.'});
 const board={...b,status:'playing'};
 // Only a fold the player has made before. The name alone explains nothing.
 if(!b.foldUsed&&Object.keys(FOLDS).some(k=>foldMark(s.seen,k,'used')&&(practice||b.day!=null||foldOpen(k,b.level,s.seen))&&bookFolds(board,k).length))out.push({id:'fold',text:'Your free fold was unused. It costs no moves.'});
 if(campaign&&b.level>4&&isOpen(s,'tools')){
  const goal=short.reduce((a,x)=>remaining(x)/x.total>remaining(a)/a.total?x:a),k=bestTool(s,goal),n=s.boosts?.[k];
  if(k)out.push({id:'tool',tool:k,text:TOOL[k](n)});
 }
 out.push({id:'goal',text:capital(shortGoal(b,goals))});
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
