// The pet pages under Staff, and the few places a pet turns up in play.
import {COMP} from './office.mjs';
import {pageHead} from './sheets.mjs';
import {icon} from './book.mjs';
import {PAPERS,PATTERNS,light} from './recolour.mjs';
import {CHARMS,petFigure,charmIcon,setPose} from './pet-art.mjs';
import {gemArt,gemChip,gemSheet,gemCount,gems} from './gems.mjs';
import {PETS,GOALS,TAGS,WINS_PER_CHARM,petOf,lookOf,setLook,owns,offer,deedOf,adopt,onDuty,trainer,putOn,takeOff,winsWith,charmsOpen,petsOpen} from './pets.mjs';
import {LINES,STORIES,HELLO,jokeFor} from './pet-story.mjs';

const n3=n=>n.toLocaleString('en-US');
export const figure=(s,id,o={})=>petFigure(id,lookOf(s,id),{name:petOf(id).name,...o});
// The face beside the board and on the sheets after it. Empty when no pet is on duty.
export function petMate(s,board){
 const p=onDuty(s);if(!p)return '';
 const face=figure(s,p.id,{pose:board?.status==='won'?'glad':board?.status==='lost'?'startled':'idle'});
 return p.id==='tack'&&board?.status==='playing'?'<span class="creature pz-seat">'+backSoon(PAPERS[lookOf(s,'tack')[0]])+face+'</span>':face;
}
// The note Tack leaves on his seat while he is out walking.
const backSoon=p=>{
 const ink=light(...[1,3,5].map(i=>parseInt(p.main.slice(i,i+2),16)))>128?'#2e1d2f':'#fff8ea';
 return '<svg class="pz-note" viewBox="0 0 70 70" aria-hidden="true"><g transform="rotate(-6 35 35)" font-size="15" font-weight="800" text-anchor="middle" fill="'+ink+'"><path d="M9 11h52v38L49 61H9z" fill="'+p.main+'"/><path d="M61 49H49v12z" fill="#00000038"/><path d="M9 11h52v9H9z" fill="#00000014"/><path d="M28 8h14" stroke="'+p.second+'" stroke-width="7" stroke-linecap="round"/><text x="35" y="37">back in</text><text x="32" y="53">5 min</text></g></svg>';
};
export const petName=s=>onDuty(s)?.name||'';
// Snippet's habit: a few steps behind Pip, all over the map.
export const mapTrail=s=>onDuty(s)?.id==='snippet'?'<span class="pz-trail">'+figure(s,'snippet',{still:true})+'</span>':'';
// Tack's habit: a slow lap of the board's frame, upside down and all. It never takes a tap.
export const boardWalk=s=>onDuty(s)?.id==='tack'?'<span class="pz-walk" aria-hidden="true">'+figure(s,'tack',{still:true})+'</span>':'';
// The third door on the Staff page. It is not there until the pets are.
export function petDoor(s){
 if(!petsOpen(s))return '';
 const on=onDuty(s),have=PETS.filter(p=>owns(s,p.id)),free=PETS.some(p=>offer(s,p)==='deed'),rate=p=>p===on?3:owns(s,p.id)?2:offer(s,p)==='deed'?1:0;
 return '<button class="pz-door'+(free?' ready':'')+'" data-action="pets"><span class="pz-pair" aria-hidden="true">'+[...PETS].sort((a,b)=>rate(b)-rate(a)).slice(0,2).map(p=>figure(s,p.id,{still:true})).join('')+'</span><span><b>Pets</b><small>'+(free?'One is ready to come home':on?on.name+' is on duty':have.length?have.length>2?have.length+' at home':have.map(p=>p.name).join(' and ')+' at home':'A new face for an old job')+'</small></span></button>';
}
export const introArt=s=>figure(s,'crumple',{pose:'ready'});

/* ---- Crease patterns for a pet that is not drawn yet ---- */
const sheetOf=(shape,folds,more='')=>'<svg class="pz-plan" viewBox="0 0 160 104" aria-hidden="true"><path d="M3 5l154-3 1 98-155 2z" fill="#2f66ad"/><path d="M3 5l154-3v7L3 12z" fill="#ffffff1f"/>'+Array.from({length:9},(_,i)=>'<path d="M'+(i*18+8)+' 4v97" stroke="#ffffff1c"/>').join('')+Array.from({length:5},(_,i)=>'<path d="M4 '+(i*18+14)+'h153" stroke="#ffffff1c"/>').join('')+'<path d="'+shape+'" fill="#dff0ff24" stroke="#f2f9ff" stroke-width="2.4" stroke-linejoin="round"/><path d="'+folds+'" fill="none" stroke="#cfe6fb" stroke-width="1.5" stroke-dasharray="5 4"/>'+more+'<path d="M157 100l-19 1 17-17z" fill="#1c4680"/></svg>';
const PLANS={
 vellum:()=>sheetOf('M14 56 26 36 58 24 92 28 118 48 132 34 130 20 142 30 154 26 148 42 136 56 116 72 84 84 44 82 20 70z','M26 36 44 82M58 24 44 82M58 24 84 84M92 28 84 84M92 28 116 72M118 48 84 84M14 56 118 48','<path d="M62 62 78 60 72 80z" fill="#dff0ff33" stroke="#f2f9ff" stroke-width="2" stroke-linejoin="round"/><path d="M26 54q4 4 8 0" fill="none" stroke="#f2f9ff" stroke-width="2.4" stroke-linecap="round"/>')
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
  PETS.map(p=>{const how=offer(s,p),d=deedOf(s,p);return '<button class="pz-card'+(p.rank==='Rare'?'':' wide')+(on===p?' on':how==='deed'?' ready':'')+'" data-action="pet" data-id="'+p.id+'"><span class="pz-round" aria-hidden="true">'+figure(s,p.id,{still:true})+'</span><b>'+p.name+'</b><small>'+(p.rank==='Rare'?'':p.rank+' pet. ')+p.kind+'</small><em>'+(on===p?'On duty':say[how]||gemArt()+p.price+' or '+Math.floor(d.n/d.of*100)+'% earned')+'</em></button>'}).join('')+'</div>'+
  '<h2 class="tb-label">Still on the folding table</h2><div class="pz-goals">'+GOALS.map(p=>goalCard(s,p)).join('')+'</div><p class="tb-foot">Not finished yet. Your progress counts already.</p></section>';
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
const storyCard=(s,p,page=0)=>{const t=STORIES[p.id];return '<article class="tb-card pz-story"><div class="tb-portrait">'+figure(s,p.id,{pose:page?'glad':'asleep'})+'</div><h2>'+t.title+'</h2>'+(page?t.more:t.pages).map(x=>'<p>'+x+'</p>').join('')+(t.more?'<button class="tb-plain" data-action="pet-story" data-page="'+(page?0:1)+'">'+(page?'Back to page 1':'Turn the page')+'</button>':'')+'</article>'};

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
  render();act('glad',HELLO[here][0],3600);sound('win');buzz([20,30,50]);
  window.scrollTo({top:0,behavior:moving?'smooth':'auto'});return;
 }
 if(a==='pet-on'){if(putOn(save,here)){again();act('ready',HELLO[here][1],2600);sound('goal');toast(p.name+' is on duty.')}return}
 if(a==='pet-job'){
  const was=save.equipped,strip=root.querySelector('.pz-crew')?.scrollLeft||0;if(!COMP[+id]||!save.companions[+id])return;
  save.equipped=+id;again();const row=root.querySelector('.pz-crew');if(row)row.scrollLeft=was===+id?strip:0;
  if(was!==+id&&onDuty(save))toast('The new job starts on your next new level.');return;
 }
 if(a==='pet-off'){if(takeOff(save)){again();act('asleep',HELLO[here][2],2600);toast(trainer(save).name+' is back beside your board.')}return}
 if(a==='pet-story'&&owns(save,here))modal(storyCard(save,p,+b.dataset.page||0),true,'dk-dialog staff-dialog');
}
/* ---- After a board ---- */
// Inkling's print: the underside of one arm, pressed down by somebody who was being careful.
const CUPS=[[13,40,9.5],[31,33,8],[45,23,6.3],[54,12,4.6],[59,4,3]];
const print=c=>'<svg class="pz-print" viewBox="0 0 70 54" aria-hidden="true"><g fill="none" stroke="'+c+'">'+CUPS.map(([x,y,r])=>'<circle cx="'+x+'" cy="'+y+'" r="'+(r*.68).toFixed(1)+'" stroke-width="'+(r*.62).toFixed(1)+'"/>').join('')+'</g></svg>';
// Greg's arm comes in from the side, brings down a stamp and leaves. He chooses the words.
const STAMPS=['FINE.','SEEN IT','GOOD ENOUGH','OK THEN','STILL HERE','NOT BAD','SURE'];
const arm=p=>'<svg class="pz-arm" viewBox="0 0 150 90" aria-hidden="true"><path d="M150 18C104 6 62 12 42 48l24 12c14-26 44-26 84-10z" fill="'+p.main+'"/><path d="M150 50C110 34 80 34 66 60l-9-5c17-30 50-34 93-16z" fill="#00000026"/>'+[[136,40],[116,34],[97,32],[80,38],[67,49]].map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="5.5" fill="'+p.second+'"/>').join('')+'<path d="M36 46l34 15-6 13-34-15z" fill="#7a3f22"/><path d="M28 58l40 18-4 9-40-18z" fill="#b32a3b"/></svg>';
// Once a winning sheet is up: the news of a charm first, otherwise the pet's own habit.
export function petAfter(s,root,won,charm){
 const p=onDuty(s);if(!p||!won)return;
 const end=root.querySelector('.dk-end.win'),said=end?.querySelector('.dk-said'),spot=said||root.querySelector('.dk-folder .dk-hired'),words=said?.querySelector('p');
 if(!spot)return;
 const say=line=>{const el=document.createElement('p');el.className='pz-after';el.textContent=line;spot.insertAdjacentElement('afterend',el)};
 const look=lookOf(s,p.id),paper=PAPERS[look[0]],wins=winsWith(s,p.id);
 if(p.id==='inkling'&&end)said.insertAdjacentHTML('beforeend',print(paper.second));
 if(p.id==='greg'&&end){
  const box=said.classList.contains('pictured')?said.firstElementChild:null;
  (box||said).insertAdjacentHTML('beforeend','<span class="pz-stamp'+(box?'':' low')+'" aria-hidden="true"><i>'+STAMPS[wins%STAMPS.length]+'</i>'+arm(paper)+'</span>');
 }
 if(charm){say(p.name+' found a charm: '+CHARMS[charm-1].name.toLowerCase()+'.');return}
 if(p.id!=='crumple'||!words)return;
 // One thing to read at a time: a page of the weekly story goes first, and a joke replaces small talk.
 const joke=jokeFor(wins);
 if(words.textContent==='One more piece of the office restored.')words.textContent=joke;
 else if(!words.querySelector('em'))say(joke);
}
