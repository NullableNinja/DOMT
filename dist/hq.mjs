import {roomDressing,roomTier} from './renovate.mjs';
import {officeStatus,COMP,DEPARTMENTS,EQUIPMENT} from './office.mjs';
import {worldStyle} from './book.mjs';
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
 let d=DEPARTMENTS[i],z=officeStatus(s,i),gear=EQUIPMENT[i];
 const team=COMP.filter(c=>c.unlock===0?i===0:c.unlock>i*50&&c.unlock<=i*50+50);
 return '<section class="sectionwrap hq"><div class="view-head"><div><span class="eyebrow">Headquarters · Floor '+(i+1)+' / 6</span><h1>'+d.name+'</h1></div><button class="secondary small-btn" data-action="journal">Storybook</button></div><div class="floor-tabs">'+DEPARTMENTS.map((x,k)=>'<button class="'+(i===k?'active':'')+'" data-action="floor" data-id="'+k+'">'+(k+1)+'<small>'+x.name+'</small></button>').join('')+'</div>'+
 '<div class="office-view" style="'+worldStyle(i*5)+';--restored:'+(z.stage*20)+'%"><div class="world"></div><div class="world lit-room"></div>'+roomDressing(s,i)+stopNames.map((n,k)=>'<button class="pin" style="left:'+[18,51,83][k]+'%;top:'+[58,36,65][k]+'%" data-action="inspect-room" aria-label="'+n+'" data-id="'+k+'">+</button>').join('')+
 '<button class="resident" data-action="companions" aria-label="Meet the staff">'+creature(team.find(c=>s.companions[c.sprite])?.sprite??team[0].sprite)+'</button></div>'+
 '<button class="secondary" data-action="studio" data-id="'+i+'">Renovate this floor · '+roomTier(s,i)+' / 3</button>'+
 '<div class="office-info"><article class="paper"><span class="eyebrow">'+z.wins+'/50 cases · '+z.stage+'/5 repairs</span><h2>'+d.landmark+'</h2><p>'+d.desc+'</p><div class="gauge"><i style="width:'+z.wins*2+'%"></i></div><p>'+(z.equipped?'Fully restored':z.open?'Next repair at '+((z.stage+1)*10)+' wins.':'Opens after level '+i*50+'.')+'</p><button class="primary" data-action="to-chapter" data-page="'+(i*5+Math.min(4,z.stage))+'">View cases</button></article>'+
 '<article class="paper"><span class="eyebrow">'+(z.equipped?'Equipment active':'Restore this floor to equip')+'</span><h2>'+gear.name+'</h2><p>'+gear.desc+'</p><button class="staff-line" data-action="companions">'+team.map(c=>creature(c.sprite,s.companions[c.sprite]?'':'awaiting')).join('')+'</button><button class="text-btn" data-action="companions">Manage staff →</button></article></div></section>'
}
export function hotspot(s,i,k){
 const z=officeStatus(s,i),key=i+'-'+k;
 let available=z.open&&z.stage>=k&&!s.finds[key];
 return '<span class="eyebrow">'+DEPARTMENTS[i].name+'</span><h2>'+stopNames[k]+'</h2><p>'+finds[i][k]+'</p>'+
 (available?'<button class="primary" data-action="find" data-id="'+k+'">Collect 15 coins</button>':'<p>'+(s.finds[key]?'✓ 15 coins collected':!z.open?'Open the floor to investigate.':'Repair this department '+k+' times to collect.')+'</p>')+
 '<button class="secondary" data-action="close">Back to HQ</button>'
}
