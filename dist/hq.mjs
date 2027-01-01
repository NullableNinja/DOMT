import {roomDressing,roomTier} from './renovate.mjs';
import {officeStatus,COMP,DEPARTMENTS,EQUIPMENT} from './office.mjs';
import {worldStyle} from './book.mjs';
import {hqTabs} from './places.mjs';
const finds=[
 ['A sock is ringing.','The brass key is under a missing key report.','8 unresolved socks. 9 signed confessions.'],
 ['The adding machine has requested a raise.','Someone deducted the decimal point.','Receipts go in. Even longer receipts come out.'],
 ['An empty chair has won Employee of the Month.','The roses were promoted to management.','The break room has filed for a longer break.'],
 ['Last week’s records are still warm.','It shreds documents in alphabetical order.','One drawer is labelled Things We Should Have Kept.'],
 ['The server is hiding behind the monitor.','The motherboard wants to talk to your supervisor.','The network is a single, heavily unionized wire.'],
 ['Someone framed the original blank page.','The chair signed for its own delivery.','The CEO’s pen has been doing all the work.']
];
const stopNames=['Front desk','Workstation','Files'];
export function headquarters(s,i,creature){
 const d=DEPARTMENTS[i],z=officeStatus(s,i),gear=EQUIPMENT[i],tier=roomTier(s,i);
 const team=COMP.filter(c=>c.unlock===0?i===0:c.unlock>i*50&&c.unlock<=i*50+50),hired=team.filter(c=>s.companions[c.sprite]);
 const fresh=k=>z.open&&z.stage>=k&&!s.finds[i+'-'+k];
 return '<section class="tb tb-hq'+(z.open?'':' shut')+'"><header class="tb-head"><h1 class="tb-sign"><small>Floor '+(i+1)+'</small>'+d.name+'</h1></header>'+hqTabs('hq')+
 '<nav class="tb-lift" aria-label="Floors">'+DEPARTMENTS.map((x,k)=>{const o=officeStatus(s,k);return '<button class="'+(i===k?'on':'')+(o.open?'':' shut')+'" data-action="floor" data-id="'+k+'" aria-label="Floor '+(k+1)+', '+x.name+(o.open?'':', closed')+'"'+(i===k?' aria-current="true"':'')+'>'+(k+1)+'</button>'}).join('')+'</nav>'+
 '<div class="office-view" style="'+worldStyle(i*5)+';--restored:'+(z.stage*20)+'%"><div class="world"></div><div class="world lit-room"></div>'+roomDressing(s,i)+
 stopNames.map((n,k)=>'<button class="pin'+(fresh(k)?' gift':'')+'" style="left:'+[18,51,83][k]+'%;top:'+[58,36,65][k]+'%" data-action="inspect-room" aria-label="'+n+(fresh(k)?', coins to collect':'')+'" data-id="'+k+'">'+(fresh(k)?'!':'+')+'</button>').join('')+
 (hired.length?'<button class="resident" data-action="companions" aria-label="Meet the staff">'+creature(hired[0].sprite)+'</button>':'')+(z.open?'':'<p class="tb-closed">Opens after level '+i*50+'</p>')+'</div>'+
 '<article class="tb-sheet"><h2>'+d.landmark+'</h2><p>'+d.desc+'</p><div class="tb-repairs" role="img" aria-label="'+z.stage+' of 5 repairs">'+[1,2,3,4,5].map(k=>'<i class="'+(k<=z.stage?'on':k===z.stage+1&&z.open?'next':'')+'">'+(k<=z.stage?'✓':k*10)+'</i>').join('')+'</div>'+
 '<p class="tb-small">'+z.wins+' of 50 levels · '+(z.equipped?'Fully restored':z.open?'next repair at '+(z.stage+1)*10:'closed for now')+'</p>'+
 '<button class="'+(z.open?'tb-go':'tb-plain')+'" data-action="studio" data-id="'+i+'">Renovate · '+tier+' of 3</button><div class="tb-pair"><button class="tb-plain" data-action="to-chapter" data-page="'+(i*5+Math.min(4,z.stage))+'">See these levels</button><button class="tb-plain" data-action="read-new" data-page="'+(i*5+Math.min(4,z.stage))+'">Read this part</button></div></article>'+
 '<article class="tb-gear'+(z.equipped?' on':'')+'"><div><small>'+(z.equipped?'Equipment active':'Restore the floor to use it')+'</small><h2>'+gear.name+'</h2><p>'+gear.desc+'</p></div></article>'+
 '<button class="tb-sheet tb-team" data-action="companions"><b>Floor staff · '+hired.length+' of '+team.length+'</b><span>'+team.map(c=>creature(c.sprite,s.companions[c.sprite]?'':'awaiting')).join('')+'</span></button></section>'
}
export function hotspot(s,i,k){
 const z=officeStatus(s,i),key=i+'-'+k;
 let available=z.open&&z.stage>=k&&!s.finds[key];
 return '<div class="tb-find"><small>'+DEPARTMENTS[i].name+'</small><h2>'+stopNames[k]+'</h2><p>'+finds[i][k]+'</p>'+
 (available?'<button class="tb-go" data-action="find" data-id="'+k+'">Collect 15 coins</button>':'<p>'+(s.finds[key]?'✓ 15 coins collected':!z.open?'Open the floor to investigate.':'Repair this department '+k+' times to collect.')+'</p>')+
 '<button class="dk-plain wide" data-action="close">Back to HQ</button></div>'
}
