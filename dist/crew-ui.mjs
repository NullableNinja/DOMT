// How a coworker's skill looks: the button beside the board, its card, its aim and the one letter
// that tells earlier players what changed. The rules are in crew.mjs.
import {COMP,officeStatus} from './office.mjs';
import {HELP,skillOf,spent,ready,aimless,fillsIn} from './crew.mjs';
import {mateOf} from './boss-order.mjs';
import {skillCells,move} from './engine.mjs';
import {hintBoard,isMarked,markProgress} from './rulebook.mjs';
import {isOpen} from './schedule.mjs';
import {gem} from './art.mjs';

export function mateButton(b,{art,active}){
 const k=skillOf(b),mate=COMP[mateOf(b)],have=Math.min(k.cost,b.charge||0),full=ready(b),used=spent(b);
 const state=used?'used, back next level':full?'ready':have+' of '+k.cost+' pieces';
 return '<button class="dk-mate'+(full?' full':'')+(used?' sk-used':'')+(active?' active':'')+'" data-action="skill" aria-label="'+mate.name+' · '+k.name+' · '+state+' · '+k.text+'">'+art+
  '<span><b>'+(full?k.name+' ready!':k.name)+'</b>'+(used?'<small class="sk-done">Used. Back next level.</small>':'<span class="dk-gauge"><i style="transform:scaleX('+have/k.cost+')"></i></span>')+'</span></button>';
}
// Tapping the coworker while the skill is not ready.
export function skillCard(b,art){
 const k=skillOf(b),mate=COMP[mateOf(b)],have=b.charge||0;
 return '<div class="tb-card sk-card"><div class="tb-portrait">'+art+'</div><small>'+(fillsIn(b)||mate.name)+'</small><h2>'+k.name+'</h2><p class="tb-perk">'+k.text+(k.when?' '+k.when:'')+'</p>'+
  (spent(b)?'<p class="tb-foot">Used on this level. Ready to charge again on the next one.</p>':
   '<div class="dk-gauge"><i style="transform:scaleX('+Math.min(1,have/k.cost)+')"></i></div><p class="tb-foot">'+have+' of '+k.cost+' pieces cleared. '+(k.once?'Works once per level and takes 1 move.':'Fills again after each use on this level.')+'</p>')+
  '<button class="tb-go" data-action="close">Back to the level</button></div>';
}
// Does this use of the skill bring the level any closer? The boards before and after are compared.
// A goal that moves counts, and so does damage to a boss. A blocker or a stitch that gives way, a
// new power, a clue, a parcel on its way down or a mark a step further on all help a little later.
// What lies on the board now may fall and line up. A chain that needs pieces nobody has seen yet is
// luck: it would hush the warning on every second spot and tell what is about to drop. Marks that
// do their work when the board has settled are judged on the settled board.
function helps(b,i,tool){
 const r=move({...b,tiles:b.tiles.map(t=>t&&{...t,known:true})},i,i,{booster:tool});if(!r.valid)return null;
 const luck=isMarked(b)?-1:r.frames.findIndex((f,k)=>k&&f.kind==='clear'&&f.indices.some(j=>!r.frames[k-1].state.tiles[j]?.known));
 const frames=luck<0?r.frames:r.frames.slice(0,luck),n=luck<0?r.state:frames.at(-1).state;
 const parcels=x=>x.goals.some(g=>g.kind==='cargo')?x.tiles.flatMap((t,j)=>t?.cargo?[j]:[]).join():'';
 return (b.boss!==null?n.bossHP<b.bossHP:n.goals.some((g,k)=>g.done>b.goals[k].done))||
  b.obstacles.some((o,k)=>o&&(n.obstacles[k]?.type!==o.type||n.obstacles[k].hp<o.hp))||(b.seams||[]).some((e,k)=>n.seams[k]?.hp<e.hp)||
  frames.some(f=>f.created?.length||f.clues)||parcels(n)!==parcels(b)||isMarked(b)&&markProgress(n)>markProgress(b);
}
// What a tap on space i would do. `cells` light up, `confirm` asks for a second tap, `warn` says
// that it would be a waste. The player may still go ahead.
export function skillAim(b,i){
 const k=skillOf(b),out={cells:[],confirm:false,bad:'',warn:'',stuck:false,start:k.name+' · '+k.text+(!k.once?'':aimless(k.tool)?' Takes 1 move. Tap the board.':' Takes 1 move. Tap a piece to aim.'),status:k.once&&!aimless(k.tool)?'Tap to aim':'Tap the board'};
 if(!k.once)return {...out,start:k.name+' · '+k.text+' Tap a target.',status:k.name};
 if(k.tool==='mend'){
  out.cells=skillCells(b,'mend',b.mask.indexOf(true));
  if(!out.cells.length)return {...out,stuck:true,start:'No blockers to hit right now. '+k.name+' will wait.'};
 }
 if(['pause','pair'].includes(k.tool)&&b.moves<2)return {...out,stuck:true,start:k.name+' needs a second move after it.'};
 if(i===undefined||k.tool==='pause')return out;
 // A board with a secret is tried on its best guess, so that the answer gives nothing away.
 const good=helps(hintBoard(b),i,k.tool),aimed=!aimless(k.tool);
 if(good===null)return aimed?{...out,bad:{paint:'No room to paint there. Try another piece.',pair:'That one needs a plain neighbor. Try another piece.'}[k.tool]||'Tap a piece.'}:out;
 const warn=k.tool==='pair'||good?'':aimed?'Nothing you need there · tap again: 1 move':'Nothing useful in reach · tap again: 1 move';
 return aimed?{...out,cells:skillCells(b,k.tool,i),confirm:true,warn}:{...out,confirm:!!warn,warn};
}
// The line under the board while a skill is in hand. A waste is said aloud too, also twice in a row.
export function skillSays(line,text,warn='',aloud=null){
 if(line)line.innerHTML=text||warn?'<span class="sk-say'+(warn?' sk-waste':'')+'">'+(warn||text)+'</span>':'';
 if(warn&&aloud)aloud.textContent=aloud.textContent===warn?warn+'\u00a0':warn;
}
// The skill was used or put away.
export const skillHush=line=>{if(line?.querySelector('.sk-say'))line.textContent=''};
// One line for a staff page or card.
export const skillLine=(c,text)=>'<div class="tb-skill">'+'<span class="sk-art" aria-hidden="true">'+gem(text.art[1],text.art[0])+'</span>'+'<span><b>'+c.skill+'</b>'+text.text+' '+text.when+'</span></div>';
export const crewFoot='Everyone brings '+HELP.moves+' extra moves and one skill per level. Using it takes 1 move.';

// Players who hired someone before skills changed get one letter, and three tools with it.
export const crewNewsDue=s=>!s.seen?.crew&&isOpen(s,'staff')&&Object.keys(s.companions).length>1;
export const crewNewsSeen=s=>{(s.seen??={}).crew=true};
export function crewGift(s){if(!crewNewsDue(s))return false;crewNewsSeen(s);for(const k of ['cut','cross','prism'])s.boosts[k]++;return true}
export function crewNews(s,creature,room){
 const team=Object.keys(s.companions).map(Number).filter(i=>i),mine=s.equipped,c=COMP[mine],gear=[[2,'tea trolley'],[5,'corner desk']].filter(([i])=>officeStatus(s,i).equipped).map(([,n])=>n);
 return '<div class="dk-card in-card" data-intro="news" style="'+room+'"><span class="dk-tab">New at the office</span><div class="dk-sheet"><h2>New tricks</h2>'+
  '<div class="dk-exhibit sk-trio" aria-hidden="true">'+[...new Set([mine,...team.toReversed()])].slice(0,3).map(i=>creature(i)).join('')+'</div>'+
  '<p class="dk-rule">Every coworker has a new skill. It takes one move and works once per level. Everyone brings '+HELP.moves+' extra moves.'+(gear.length?' Your '+gear.join(' and ')+' now help'+(gear.length>1?'':'s')+' only when you play a level again.':'')+'</p><p class="dk-rule">Bosses now show where they will strike. Match there to block it. Trying again is always free.</p>'+
  '<p class="in-kept sk-mine"><small>'+c.name+' · '+c.skill+'</small><b>'+skillOf({partner:mine,once:true}).text+'</b></p><p class="in-kept"><small>With thanks from the staff</small><b>+1 Scissors, Crosscut and Confetti</b></p></div><button class="dk-go" data-action="intro-done">Got it</button></div>';
}
