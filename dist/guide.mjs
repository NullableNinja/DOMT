// What everything on the level screen is called and does, in one sentence each.
// The callout, the press-and-hold tag and "What's on this board" all read from here.
// tags.mjs puts it on screen.
import {company,friendship} from './pets.mjs';
import {isOpen} from './schedule.mjs';
import {gem,guideIcon} from './art.mjs';
import {coinArt} from './cashart.mjs';
import {COLORS,OBSTACLES} from './engine.mjs';
import {lesson,card,encounterKeys} from './training.mjs';
import {itemArt} from './caseweek-ui.mjs';
import {caseView,isTough} from './caseweek.mjs';
import {describeGoals,scenarioName,attackText} from './objectives.mjs';
import {conceptLabel} from './futures.mjs';
import {GIFTS} from './progress.mjs';
import {COMP,BOSSES} from './office.mjs';
import {litTiles,ballArt} from './ball.mjs';
import {MOVE_PACK} from './spend.mjs';
import {marksOn} from './marks.mjs';

const cap=x=>x[0].toUpperCase()+x.slice(1),many=(n,one,more=one+'s')=>n+' '+(n===1?one:more);
const goldArt=c=>'<span class="eb-foil">'+gem(c)+'<i></i></span>';

/* ---- Marks ---- */
export function markInfo(s,b,kind){
 if(kind==='coin')return {name:'Coin',text:'Clear it, win the level, keep it.',art:coinArt()};
 if(kind==='item'){
  const {story}=caseView(s);
  return {name:cap(story.one),text:'Clear it to read more of this week’s story.',art:itemArt(story.id)};
 }
 const t=b.tiles.find(t=>t?.gilded);
 return {name:'Golden Paper',text:'Match it to keep the shiny one in your Collection.',art:goldArt(t?.c>=0?t.c:0)};
}

/* ---- One space on the board ---- */
const SPACE={exit:{name:'Delivery exit',text:'Parcels leave here. Clear the pieces under one to bring it down.',art:'✉'}};
const from=k=>{const [name,text,art]=lesson(k);return {name,text,art}};
// Most important first, and never more than three. A plain shape only speaks when nothing else does.
export function spaceRows(s,b,i,{hints=[],gold=isOpen(s,'gold')}={}){
 const t=b.tiles[i],o=b.obstacles[i],out=[];
 if(hints.includes(i))out.push({name:'Hint',text:hints[0]===hints[1]?'The yellow outline is a good move. Tap it.':'The yellow outline is a good move. Swap the two.',art:'✧'});
 if(t?.coin)out.push(markInfo(s,b,'coin'));
 if(t?.clue)out.push(markInfo(s,b,'item'));
 if(t?.gilded&&gold)out.push({...markInfo(s,b,'gold'),art:goldArt(t.c)});
 if(o){const x=from(o.type);out.push({...x,text:x.text+' '+(o.hp>1?o.hp+' hits left.':'')+(o.color!=null?' Needs '+COLORS[o.color]+'.':'')})}
 if(t?.cargo)out.push(from('cargo'));
 else if(t?.p){const x=from(t.p);out.push({...x,text:(t.p==='prism'?'':'Tap to fire. ')+x.text.replace(/^[^.]*\. /,'')+(t.p==='prism'?'':' The small shape is what it also matches: '+COLORS[t.c]+'.')})}
 if(b.coinCells?.[i])out.push({name:'Gold spot',text:'Clear this space for '+many(b.coinCells[i],'coin')+'.',art:coinArt()});
 if(b.concept&&conceptLabel(b,i))out.push({name:scenarioName(b),text:describeGoals(b)[0].detail,art:'✎'});
 if(b.exits?.includes(i))out.push(SPACE.exit);
 if(b.portals?.some(p=>p.from===i||p.to===i))out.push(from('portals'));
 if(b.current?.includes(i))out.push(from('current'));
 if(b.seams?.some(e=>e.hp>0&&(e.a===i||e.b===i)))out.push(from('seams'));
 if(b.patches&&(b.patches[i]||!out.length&&b.patches.some(Boolean)))out.push(b.patches[i]?{name:'Green space',text:'Match across it to spread the green to the rest.',art:lesson('restore')[2]}:null);
 const rows=out.filter(Boolean);
 if(!rows.length&&t)rows.push({name:COLORS[t.c],text:'Match 3 or more of this shape.',art:gem(t.c)});
 return rows.slice(0,3);
}

/* ---- Everything on this board, for the pause sheet ---- */
const SKIP=['intro','socket','mix','air','skill','folds','boss'];
export function boardList(s,b){
 const marks=marksOn(s,b).map(k=>markInfo(s,b,k)),keys=encounterKeys(b).filter(k=>!SKIP.includes(k));
 const rules=keys.filter(k=>Object.hasOwn(OBSTACLES,k)),powers=[...new Set(b.tiles.flatMap(t=>t?.p?[t.p==='col'?'row':t.p==='dragon'?'bomb':t.p]:[]))];
 const other=keys.filter(k=>!rules.includes(k)&&!b.tiles.some(t=>t?.p===k)&&k!==b.opening?.power&&!(k==='cargo'&&!b.tiles.some(t=>t?.cargo)));
 return {marks,powers,obstacles:[...rules,...other],concept:b.concept?{name:scenarioName(b),text:describeGoals(b)[0].detail,art:'✎'}:null};
}
const row=x=>'<div class="instruction"><span class="mk-art">'+x.art+'</span><div><b>'+x.name+'</b><small>'+x.text+'</small></div></div>';
export function boardSheet(s,b){
 const {marks,powers,obstacles,concept}=boardList(s,b);
 const part=(title,rows)=>rows.length?'<section class="mk-list"><h3>'+title+'</h3>'+rows.join('')+'</section>':'';
 const body=part('On the pieces',marks.map(row))+part('Powers',powers.map(k=>card(k)))+part('Obstacles and rules',[...(concept?[row(concept)]:[]),...obstacles.map(k=>card(k))]);
 return '<h2>What’s on this board</h2>'+(body||'<p>Just plain pieces. Match three or more of the same shape.</p>')+
  '<p class="mk-tip">Press and hold anything on the level screen to see what it is.</p><button class="primary" data-action="close">Back to puzzle</button>';
}

/* ---- The rest of the screen ---- */
const badge=n=>n==='∞'?' Practice has no limit.':n===0?' You have none left.':' The number is how many you have.';
// `tools` are the desk tools with their descriptions. Null when there is nothing to say.
export const HOLDS='.sc-ball,.dk-mate,.dk-tool,.dk-hint:not(.dk-open,.dk-shut),.dk-more,.dk-purse,.cw-count,.pz-pal,.dk-score,.moves,.targets,.board-info';
export function controlInfo(el,s,b,{tools=[],practice=false}={}){
 const is=x=>el.matches(x),a=el.dataset.action;
 if(is('.sc-ball')){const n=litTiles(s);return {name:'Win streak',text:n>=10?'Super Confetti is on. Keep winning new levels to keep it.':'The number is your wins in a row: 5 start you with a Rocket, 10 bring Super Confetti.',art:ballArt(n)}}
 if(is('.dk-mate')){
  const [name,id,need]=GIFTS[b.partner||0],tool=tools.find(x=>x.id===id);
  return {name,text:COMP[b.partner||0].name+'’s skill. Clear '+need+' pieces to fill the bar, then tap and pick a spot: '+(tool?.desc||'a free tool.').replace(/^./,c=>c.toLowerCase())};
 }
 if(a==='boost'){const t=tools.find(x=>x.id===el.dataset.boost);return t&&{name:t.name,text:t.desc+' Costs no move.'+badge(practice?'∞':s.boosts[t.id]||0)}}
 if(a==='shuffle')return {name:'Shuffle',text:'Mixes up the loose pieces. Free, once a level.'};
 if(a==='book-fold')return {name:'Fold',text:'Folds the paper to move faraway pieces together. Free, once a level.'};
 if(a==='hint')return {name:'Hint',text:'Puts a yellow outline on a good move. Free, as often as you like.'};
 if(a==='head-start')return {name:'Head start',text:'Adds a Rocket and a Popper before your first move.'};
 if(a==='more-moves')return {name:'More moves',text:'Buys '+MOVE_PACK+' more moves for this level. The small number is the price.'};
 if(is('.dk-purse'))return {name:'Coins found',text:'From the coin pieces here. Win the level to keep them.',art:coinArt()};
 if(is('.cw-count')){const v=caseView(s);return {name:cap(v.story.many),text:'Found on this level. You have '+Math.min(v.n,v.total)+' of '+v.total+' for this week’s story.',art:itemArt(v.story.id)}}
 if(is('.pz-pal')){const p=company(s);return p&&{name:p.name,text:friendship(s,p.id)+'. Keeps you company and never changes a level. Tap to say hello.'}}
 if(is('.dk-score'))return {name:'Score',text:'Bigger matches and chains score more. Your best one is kept.'};
 if(is('.moves'))return {name:'Moves',text:'Swaps you have left. Finish with some to spare for more stars.'};
 if(is('.targets'))return b.boss!==null?{name:BOSSES[b.boss].name,text:'Every piece you clear does damage. Next attack: '+attackText(b)}:{name:'Level goals',text:'Finish these before your moves run out. Tap for details.'};
 if(el.querySelector('.seal-line'))return {name:'Gold seal',text:'An extra goal. Skip it if you like, or win with it done for 20 coins.'};
 if(is('.board-info'))return {name:'This board',text:'Something here works differently. Tap to read how.'};
 return null;
}

/* ---- Where it went ---- */
// The label beside a counter when a mark lands. `left` is what later waves of the same move add.
export const coinNote=n=>'+'+many(n,'coin');
export function itemNote(s,b,count){
 const v=caseView(s),n=v.n-Math.max(0,(b.clues||0)-count)*(isTough(b.level)?2:1);
 return v.n>=v.total&&n>=v.total?cap(v.story.many)+': all '+v.total+' found':cap(v.story.one)+' '+Math.max(1,Math.min(n,v.total))+' of '+v.total;
}
