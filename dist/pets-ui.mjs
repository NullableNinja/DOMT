// The pet pages under Staff, and the few places a pet turns up in play.
import {COMP} from './office.mjs';
import {pageHead} from './sheets.mjs';
import {icon} from './book.mjs';
import {PAPERS,PATTERNS} from './recolour.mjs';
import {CHARMS,petFigure,charmIcon,setPose} from './pet-art.mjs';
import {gemArt,gemChip,gemSheet,gemCount,gems} from './gems.mjs';
import {PETS,GOALS,TAGS,WINS_PER_CHARM,petOf,lookOf,setLook,owns,offer,deedOf,adopt,onDuty,trainer,putOn,takeOff,winsWith,charmsOpen,petsOpen} from './pets.mjs';
import {LINES,STORIES,jokeFor} from './pet-story.mjs';

const n3=n=>n.toLocaleString('en-US');
export const figure=(s,id,o={})=>petFigure(id,lookOf(s,id),{name:petOf(id).name,...o});
// The face beside the board and on the sheets after it. Empty when no pet is on duty.
export function petMate(s,board){
 const p=onDuty(s);if(!p)return '';
 return figure(s,p.id,{pose:board?.status==='won'?'glad':board?.status==='lost'?'startled':'idle'});
}
export const petName=s=>onDuty(s)?.name||'';
// Snippet's habit: a few steps behind Pip, all over the map.
export const mapTrail=s=>onDuty(s)?.id==='snippet'?'<span class="pz-trail">'+figure(s,'snippet')+'</span>':'';
// The third door on the Staff page. It is not there until the pets are.
export function petDoor(s){
 if(!petsOpen(s))return '';
 const on=onDuty(s),have=PETS.filter(p=>owns(s,p.id)),free=PETS.some(p=>offer(s,p)==='deed');
 return '<button class="pz-door'+(free?' ready':'')+'" data-action="pets"><span class="pz-pair" aria-hidden="true">'+PETS.map(p=>figure(s,p.id)).join('')+'</span><span><b>Pets</b><small>'+(free?'One is ready to come home':on?on.name+' is on duty':have.length?have.map(p=>p.name).join(' and ')+' at home':'A new face for an old job')+'</small></span></button>';
}
export const introArt=s=>figure(s,'crumple',{pose:'ready'});

/* ---- Crease patterns for the two that are not drawn yet ---- */
const sheetOf=(shape,folds,more='')=>'<svg class="pz-plan" viewBox="0 0 160 104" aria-hidden="true"><path d="M3 5l154-3 1 98-155 2z" fill="#2f66ad"/><path d="M3 5l154-3v7L3 12z" fill="#ffffff1f"/>'+Array.from({length:9},(_,i)=>'<path d="M'+(i*18+8)+' 4v97" stroke="#ffffff1c"/>').join('')+Array.from({length:5},(_,i)=>'<path d="M4 '+(i*18+14)+'h153" stroke="#ffffff1c"/>').join('')+'<path d="'+shape+'" fill="#dff0ff24" stroke="#f2f9ff" stroke-width="2.4" stroke-linejoin="round"/><path d="'+folds+'" fill="none" stroke="#cfe6fb" stroke-width="1.5" stroke-dasharray="5 4"/>'+more+'<path d="M157 100l-19 1 17-17z" fill="#1c4680"/></svg>';
const PLANS={
 vellum:()=>sheetOf('M14 56 26 36 58 24 92 28 118 48 132 34 130 20 142 30 154 26 148 42 136 56 116 72 84 84 44 82 20 70z','M26 36 44 82M58 24 44 82M58 24 84 84M92 28 84 84M92 28 116 72M118 48 84 84M14 56 118 48','<path d="M62 62 78 60 72 80z" fill="#dff0ff33" stroke="#f2f9ff" stroke-width="2" stroke-linejoin="round"/><path d="M26 54q4 4 8 0" fill="none" stroke="#f2f9ff" stroke-width="2.4" stroke-linecap="round"/>'),
 greg:()=>sheetOf('M52 54h54l-4 40H56zM106 62l15 2-2 20-14 2M58 54 60 32 76 20 92 24 100 36 101 54M58 54 42 50 34 34 22 32 20 42 28 44M101 54 118 48 124 32 138 28 142 38 134 42','M60 32 80 54M76 20 80 54M92 24 80 54M100 36 80 54M56 94 80 54 102 94M52 54 102 94','<path d="M68 42v5M88 42v5" stroke="#f2f9ff" stroke-width="5" stroke-linecap="round"/>')
};
const bar=d=>'<span class="tb-bar"><i style="width:'+Math.round(d.n/d.of*100)+'%"></i></span>';
const deedLine=(s,p)=>{const d=deedOf(s,p);return d.done?'Done':d.of>1?n3(d.n)+' of '+n3(d.of):'Not yet'};
function goalCard(s,p){
 return '<article class="pz-goal"><div>'+PLANS[p.id]()+'</div><div><small>'+p.rank+'</small><b>'+p.name+'</b><p>'+p.kind+'</p><p class="pz-terms">'+p.deed.text+' <b>'+deedLine(s,p)+'</b></p><p class="pz-terms">or '+gemArt()+n3(p.price)+'</p></div></article>';
}
export function petsPage(s){
 const say={owned:'At home',deed:'Ready to come home'},on=onDuty(s);
 return '<section class="tb pz"><div class="pz-top">'+pageHead('Pets',{back:'companions',label:'Back to Staff',aside:gemChip(s)})+'</div>'+
  '<p class="pz-lead">A pet stands in for a coworker. Same job, new face.</p><div class="pz-cards">'+
  PETS.map(p=>{const how=offer(s,p),d=deedOf(s,p);return '<button class="pz-card'+(on===p?' on':how==='deed'?' ready':'')+'" data-action="pet" data-id="'+p.id+'"><span class="pz-round" aria-hidden="true">'+figure(s,p.id)+'</span><b>'+p.name+'</b><small>'+p.kind+'</small><em>'+(on===p?'On duty':say[how]||gemArt()+p.price+' or '+Math.floor(d.n/d.of*100)+'% earned')+'</em></button>'}).join('')+'</div>'+
  '<h2 class="tb-label">Still on the folding table</h2><div class="pz-goals">'+GOALS.map(p=>goalCard(s,p)).join('')+'</div><p class="tb-foot">These two are not finished yet. Your progress counts already.</p></section>';
}

/* ---- One pet ---- */
let here='crumple',asking=0,looking=false,said=-1;
const swatch=p=>'<i class="pz-swatch" style="--a:'+p.main+';--b:'+p.second+'"></i>';
const dabs=new Map();
function patternChip(i){
 if(!dabs.has(i)){let d='';for(let y=0;y<24;y++)for(let x=0;x<24;x++){const a=PATTERNS[i].at(x*2+.5,y*2+.5);if(a>.3)d+='<path d="M'+x+' '+y+'h1.05v1.05h-1.05z" fill-opacity="'+a.toFixed(1)+'"/>'}dabs.set(i,'<svg class="pz-dab" viewBox="0 0 24 24" shape-rendering="crispEdges" fill="#fff8ea" aria-hidden="true">'+d+'</svg>')}
 return dabs.get(i);
}
function looksBox(s,id){
 const look=lookOf(s,id),open=charmsOpen(s,id),wins=winsWith(s,id);
 const row=(title,part,list)=>'<h3>'+title+'</h3><div class="pz-row'+(part===3?' words':'')+'">'+list.map(([v,name,art,shut])=>'<button data-action="pet-part" data-part="'+part+'" data-id="'+v+'" aria-pressed="'+(look[part]===v)+'" aria-label="'+name+(shut?', '+shut:'')+'" '+(shut?'disabled':'')+'>'+art+(shut?'<small>'+shut+'</small>':'')+'</button>').join('')+'</div>';
 return '<div class="tb-sheet pz-looks" id="petLooks">'+row('Paper',0,PAPERS.map((p,i)=>[i,p.name,swatch(p)]))+row('Pattern',1,PATTERNS.map((p,i)=>[i,p.name,patternChip(i)]))+
  row('Charm',2,[[0,'No charm','<span class="pz-none">None</span>'],...CHARMS.map((c,i)=>[i+1,c.name,charmIcon(i+1),i<open?'':(i+1)*WINS_PER_CHARM+' wins'])])+
  '<p class="tb-small">'+(open===CHARMS.length?'Every charm is open.':owns(s,id)?n3(wins)+(wins===1?' win':' wins')+' together. The next charm opens at '+(open+1)*WINS_PER_CHARM+'.':'Charms open by winning together, one every '+WINS_PER_CHARM+' wins.')+'</p>'+
  row('Name tag',3,TAGS.map((t,i)=>[i,t,t]))+'</div>';
}
function getBox(s,p){
 const how=offer(s,p),d=deedOf(s,p);
 if(how==='deed')return '<div class="tb-sheet pz-get"><p class="pz-way"><b>'+p.deed.text+'</b><small>Done</small></p>'+bar(d)+'<button class="tb-go" data-action="pet-get" data-id="'+p.id+'">Bring '+p.name+' home</button><p class="tb-small">You earned it. No gems needed.</p></div>';
 const ask=asking?'<div class="pz-ask"><p>Swap '+gemCount(p.price)+' for '+p.name+'?</p><div class="tb-pair"><button class="tb-plain" data-action="pet-no">Not now</button><button class="tb-plain yes" data-action="pet-get" data-id="'+p.id+'">Yes, please</button></div></div>':
  '<button class="tb-go" data-action="pet-ask" '+(how==='short'?'disabled':'')+'>'+gemArt()+p.price+'</button>'+(how==='short'?'<p class="tb-small">You have '+n3(gems(s))+' so far.</p>':'');
 return '<div class="tb-sheet pz-get">'+ask+'<p class="pz-way"><b>Or: '+p.deed.text.toLowerCase()+'</b><small>'+n3(d.n)+' of '+n3(d.of)+'</small></p>'+bar(d)+'</div>';
}
function jobBox(s,p){
 const on=onDuty(s)===p,now=trainer(s),crew=COMP.filter(c=>s.companions[c.sprite]);
 crew.sort((a,b)=>(b===now)-(a===now));
 return '<div class="tb-sheet pz-job"><h2>Trained by '+now.name+'</h2><p><b>'+now.skill+'.</b> '+now.desc+'. '+p.name+' does the job exactly as '+now.name+' would.</p><div class="pz-crew">'+crew.map(c=>'<button data-action="pet-job" data-id="'+c.sprite+'" aria-pressed="'+(c===now)+'"><span class="pz-face" data-face="'+c.sprite+'"></span><small>'+c.name+'</small></button>').join('')+'</div>'+
  (on?'<button class="tb-plain" data-action="pet-off">Give '+p.name+' the day off</button>':'<button class="tb-go" data-action="pet-on">Put on duty</button>')+'</div>';
}
export function petPage(s,draw){
 const p=petOf(here),own=owns(s,here),on=onDuty(s)===p,look=lookOf(s,here);
 return '<section class="tb pz pz-one"><div class="pz-top">'+pageHead(p.name,{back:'pets',label:'Back to Pets',aside:gemChip(s)})+'</div>'+
  '<div class="pz-stage'+(own?' own':'')+'"><button class="pz-big" data-action="pet-tap" aria-label="'+p.name+'. Say hello">'+figure(s,here)+'</button><p class="pz-say" role="status" hidden></p>'+
  '<div class="pz-tag"><b>'+p.name+'</b><small>'+TAGS[look[3]]+'</small></div>'+(on?'<span class="pz-duty">On duty</span>':'')+'</div>'+
  '<p class="pz-about"><b>'+p.rank+' pet.</b> '+p.kind+'. '+p.habit+'</p>'+
  (own?'':getBox(s,p))+
  '<div class="tb-pair pz-more'+(own?'':' one')+'"><button class="tb-plain" data-action="pet-look" aria-expanded="'+looking+'">'+(looking?'Done':'Change look')+'</button>'+(own?'<button class="tb-plain" data-action="pet-story">Read the story</button>':'')+'</div>'+
  (looking?looksBox(s,here):'')+(own?jobBox(s,p).replace(/<span class="pz-face" data-face="(\d+)"><\/span>/g,(_,i)=>draw(+i)):'')+'</section>';
}
const storyCard=(s,p)=>{const t=STORIES[p.id];return '<article class="tb-card pz-story"><div class="tb-portrait">'+figure(s,p.id,{pose:'asleep'})+'</div><h2>'+t.title+'</h2>'+t.pages.map(x=>'<p>'+x+'</p>').join('')+'</article>'};

let hush=0;
// Everything a tap on these pages can do. app.mjs hands over what it needs.
export function petAction(a,b,{save,root,navigate,render,persist,modal,toast,sound,buzz,moving}){
 const id=b.dataset.id,p=petOf(here),again=()=>{persist();render()};
 const act=(pose,text,ms=1500)=>{
  const el=root.querySelector('.pz-big .pet'),say=root.querySelector('.pz-say');if(!el)return;
  clearTimeout(hush);setPose(el,pose);el.classList.remove('hop');if(moving){void el.offsetWidth;el.classList.add('hop')}
  if(say&&text){say.textContent=text;say.hidden=false}
  hush=setTimeout(()=>{if(el.isConnected){setPose(el,'idle');if(say)say.hidden=true}},ms);
 };
 if(a==='pets'){navigate('pets');return}
 if(a==='pet'){if(petOf(id)){here=id;asking=0;looking=false;navigate('pet')}return}
 if(a==='pet-gems'){modal(gemSheet(save),true,'dk-dialog staff-dialog');return}
 if(a==='pet-tap'){const lines=LINES[here];said=(said+1+Math.floor(Math.random()*(lines.length-1)))%lines.length;act(said%3?'ready':'trick',lines[said],4200);sound('turn');return}
 if(a==='pet-look'){looking=!looking;render();if(looking)root.querySelector('#petLooks')?.scrollIntoView({block:'nearest',behavior:moving?'smooth':'auto'});return}
 if(a==='pet-part'){if(setLook(save,here,+b.dataset.part,+id)){const at=[...root.querySelectorAll('.pz-row')].map(r=>r.scrollLeft);again();root.querySelectorAll('.pz-row').forEach((r,i)=>{r.scrollLeft=at[i]});root.querySelector('[data-part="'+b.dataset.part+'"][data-id="'+id+'"]')?.focus({preventScroll:true})}return}
 if(a==='pet-ask'){asking=Date.now();render();root.querySelector('[data-action="pet-no"]')?.focus({preventScroll:true});return}
 if(a==='pet-no'){asking=0;render();return}
 if(a==='pet-get'){
  // The question has to be on screen for a moment first, so a double tap never answers it.
  if(offer(save,p)!=='deed'&&(!asking||Date.now()-asking<400))return;
  const before=structuredClone(save.pets),how=adopt(save,here);asking=0;
  if(!how){render();return}
  // No save, no sale. Another tab may have spent the same gems a second ago.
  if(!persist()){save.pets=before;render();toast('That didn’t save, so nothing was spent. Reload and try again.');return}
  render();act('glad','Is this my desk? It is perfect.',3600);sound('win');buzz([20,30,50]);
  window.scrollTo({top:0,behavior:moving?'smooth':'auto'});return;
 }
 if(a==='pet-on'){if(putOn(save,here)){again();act('ready','Ready when you are.',2600);sound('goal');toast(p.name+' is on duty.')}return}
 if(a==='pet-job'){
  const was=save.equipped,strip=root.querySelector('.pz-crew')?.scrollLeft||0;if(!COMP[+id]||!save.companions[+id])return;
  save.equipped=+id;again();const row=root.querySelector('.pz-crew');if(row)row.scrollLeft=was===+id?strip:0;
  if(was!==+id&&onDuty(save))toast('The new job starts on your next new level.');return;
 }
 if(a==='pet-off'){if(takeOff(save)){again();act('asleep','Five minutes.',2600);toast(trainer(save).name+' is back beside your board.')}return}
 if(a==='pet-story'&&owns(save,here))modal(storyCard(save,p),true,'dk-dialog staff-dialog');
}
// After a board, once its sheet is up. Crumple's habit, and the news of a charm.
export function petAfter(s,root,won,charm){
 const p=onDuty(s);if(!p||!won)return;
 const said=root.querySelector('.dk-end.win .dk-said'),spot=said||root.querySelector('.dk-folder .dk-hired'),words=said?.querySelector('p');
 if(!spot)return;
 let line=charm?p.name+' found a charm: '+CHARMS[charm-1].name.toLowerCase()+'.':'';
 if(!line&&p.id==='crumple'&&words){
  // One thing to read at a time: a page of the weekly story goes first, and a joke replaces small talk.
  const joke=jokeFor(winsWith(s,'crumple'));
  if(words.textContent==='One more piece of the office restored.'){words.textContent=joke;return}
  if(!words.querySelector('em'))line=joke;
 }
 if(!line)return;
 const el=document.createElement('p');el.className='pz-after';el.textContent=line;spot.insertAdjacentElement('afterend',el);
}
