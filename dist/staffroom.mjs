// Staff: who is on duty, then a badge for everyone. Details and the duty button open on a card.
import {COMP} from './office.mjs';
import {SKILLS} from './crew.mjs';
import {skillLine,crewFoot} from './crew-ui.mjs';
import {worn,framed,badgeClass,badgePin,sayBox,colorRow,rankNote,soonRow} from './ranks.mjs';
const skill=c=>skillLine(c,SKILLS[c.tool]);
export function staffRoom(save,creature,tools,mate='',doors=''){
 const on=save.equipped,wear=worn(save,creature),now=COMP[save.equipped],team=COMP.map((c,i)=>i),hired=team.filter(i=>save.companions[i]),open=team.filter(i=>!save.companions[i]).sort((a,b)=>COMP[a].unlock-COMP[b].unlock);
 return '<section class="tb tb-staff"><header class="tb-head"><h1 class="tb-sign">Staff</h1></header>'+
 '<article class="tb-duty">'+framed(save,on,mate||wear(on))+'<div><small>On duty · '+'Rank '+save.companions[save.equipped]+'</small><h2>'+now.name+'</h2><p>'+now.desc+'</p></div>'+skill(now)+'</article>'+soonRow(save,creature)+doors+
 '<h2 class="tb-label">Hired <span>'+hired.length+' of '+COMP.length+'</span></h2><div class="tb-badges">'+hired.map(i=>'<button class="tb-badge'+(i===save.equipped?' on':'')+badgeClass(save,i)+'" data-action="coworker" data-id="'+i+'" aria-label="'+COMP[i].name+', rank '+save.companions[i]+(i===save.equipped?', on duty':'')+'">'+wear(i)+badgePin(save,i)+'<b>'+COMP[i].name+'</b><small>'+(i===save.equipped?'On duty':'Rank '+save.companions[i])+'</small></button>').join('')+'</div>'+
 (open.length?'<h2 class="tb-label">Next to join</h2><div class="tb-badges open">'+open.slice(0,3).map((i,k)=>'<button class="tb-badge'+(k?'':' soon')+'" data-action="coworker" data-id="'+i+'" aria-label="'+COMP[i].name+', beat level '+COMP[i].unlock+' to hire">'+creature(i)+'<small>Level '+COMP[i].unlock+'</small></button>').join('')+'</div>':'')+
 '<p class="tb-foot">'+crewFoot+' Some bosses join you after you beat them. When one comes back, a new win adds a rank, and every rank brings something small.</p></section>';
}
export function staffCard(save,i,creature,tools){
 const c=COMP[i],rank=save.companions[i],on=save.equipped===i;
 return '<div class="tb-card">'+(rank?framed(save,i,worn(save,creature)(i)):'<div class="tb-portrait open">'+creature(i)+'</div>')+'<small>'+c.title+(rank?' · Rank '+rank:'')+'</small><h2>'+c.name+'</h2>'+sayBox(save,i)+'<p class="tb-perk">'+c.desc+'</p>'+skill(c)+colorRow(save,i,creature)+rankNote(save,i)+
 (rank?'<button class="tb-go" data-action="equip" data-id="'+i+'" '+(on?'disabled':'')+'>'+(on?'On duty':'Put on duty')+'</button><p class="tb-foot">'+crewFoot+' Starts on your next new level.</p>':'<p class="tb-hire">Beat level '+c.unlock+' to hire</p>')+'</div>';
}
