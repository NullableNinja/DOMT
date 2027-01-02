// Staff: who is on duty, then a badge for everyone. Details and the duty button open on a card.
import {COMP} from './office.mjs';
import {icon} from './book.mjs';
const skill=(c,tools)=>{const k=tools.findIndex(b=>b.id===c.tool);return '<div class="tb-skill">'+icon(4+k)+'<span><b>'+c.skill+'</b>'+tools[k].desc+' Charges with '+c.cost+' pieces.</span></div>'};
export function staffRoom(save,creature,tools,mate='',doors='',pet=''){
 const now=COMP[save.equipped],team=COMP.map((c,i)=>i),hired=team.filter(i=>save.companions[i]),open=team.filter(i=>!save.companions[i]).sort((a,b)=>COMP[a].unlock-COMP[b].unlock);
 return '<section class="tb tb-staff"><header class="tb-head"><h1 class="tb-sign">Staff</h1></header>'+
 '<article class="tb-duty"><div class="tb-portrait">'+(mate||creature(save.equipped))+'</div><div><small>On duty · '+(pet?'Trained by '+now.name:'Rank '+save.companions[save.equipped])+'</small><h2>'+(pet||now.name)+'</h2><p>'+now.desc+'</p></div>'+skill(now,tools)+'</article>'+doors+
 '<h2 class="tb-label">Hired <span>'+hired.length+' of '+COMP.length+'</span></h2><div class="tb-badges">'+hired.map(i=>'<button class="tb-badge'+(i===save.equipped?' on':'')+'" data-action="coworker" data-id="'+i+'" aria-label="'+COMP[i].name+', rank '+save.companions[i]+(i===save.equipped?', on duty':'')+'">'+creature(i)+'<b>'+COMP[i].name+'</b><small>'+(i===save.equipped?pet?'Training':'On duty':'Rank '+save.companions[i])+'</small></button>').join('')+'</div>'+
 (open.length?'<h2 class="tb-label">Next to join</h2><div class="tb-badges open">'+open.slice(0,3).map((i,k)=>'<button class="tb-badge'+(k?'':' soon')+'" data-action="coworker" data-id="'+i+'" aria-label="'+COMP[i].name+', beat level '+COMP[i].unlock+' to hire">'+creature(i)+'<small>Level '+COMP[i].unlock+'</small></button>').join('')+'</div>':'')+
 '<p class="tb-foot">Some bosses join you after you beat them. When one comes back, a new win adds a rank.</p></section>';
}
export function staffCard(save,i,creature,tools,pet=''){
 const c=COMP[i],rank=save.companions[i],on=save.equipped===i&&!pet;
 return '<div class="tb-card"><div class="tb-portrait'+(rank?'':' open')+'">'+creature(i)+'</div><small>'+c.title+(rank?' · Rank '+rank:'')+'</small><h2>'+c.name+'</h2><p class="tb-perk">'+c.desc+'</p>'+skill(c,tools)+
 (rank?'<button class="tb-go" data-action="equip" data-id="'+i+'" '+(on?'disabled':'')+'>'+(on?'On duty':'Put on duty')+'</button><p class="tb-foot">Changes apply to your next new level.</p>':'<p class="tb-hire">Beat level '+c.unlock+' to hire</p>')+'</div>';
}
