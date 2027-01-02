// The Pets tab, and the few places a pet turns up in play.
import {pageHead} from './sheets.mjs';
import {PAPERS,PATTERNS} from './recolour.mjs';
import {CHARMS,petFigure,charmIcon,setPose} from './pet-art.mjs';
import {gemArt,gemChip,gemSheet,gemCount,gems} from './gems.mjs';
import {PETS,TAGS,WINS_PER_CHARM,petOf,lookOf,setLook,owns,offer,deedOf,adopt,company,friendship,bring,stayHome,winsWith,charmsOpen,waiting,doorOpen,nextUp,pickNext} from './pets.mjs';
import {LINES,STORIES,HELLO,CUTS,jokeFor,voteFor} from './pet-story.mjs';
import {CHAPTERS} from './progress.mjs';

const n3=n=>n.toLocaleString('en-US');
export const figure=(s,id,o={})=>petFigure(id,lookOf(s,id),{name:petOf(id).name,...o});
export const introArt=s=>figure(s,'crumple',{pose:'ready'});
// On the map every pet keeps a few steps behind Pip. Vellum's habit: she is up in the air, drifting.
export const mapTrail=s=>{const p=company(s);return p?'<span class="pz-trail'+(p.id==='vellum'?' sky':'')+'">'+figure(s,p.id,{still:true})+'</span>':''};

/* ---- Beside the board ---- */
const hi=p=>'data-action="pet-hi" aria-label="'+p.name+'. Say hello"';
const mood=b=>b?.status==='won'?'glad':b?.status==='lost'?'startled':'idle';
// It sits in the strip between the board and the score, where nothing else is.
export const boardPal=(s,b)=>{const p=company(s);return p?'<button class="pz-pal" '+hi(p)+'>'+figure(s,p.id,{pose:mood(b)})+'</button>':''};
// Tack's habit: back and forth along the top edge of the board. Where nothing is free above the board,
// on short and sideways screens, pets.css gives him the seat in the strip instead.
export const boardWalk=(s,b)=>{const p=company(s);return p?.id==='tack'?'<span class="pz-walk">'+figure(s,'tack',{pose:mood(b)})+'<button '+hi(p)+'></button></span>':''};
const seatOf=root=>[...root.querySelectorAll('.pz-pal,.pz-walk')].find(x=>x.getClientRects().length);
const MOODS={chain:['glad',1500],power:['trick',1600],strike:['startled',1400],tight:['startled',1800],close:['glad',3000],win:['glad',3000],lose:['startled',3000]};
let calmer=0,hushed=0;
const settle=(el,ms)=>{clearTimeout(calmer);calmer=setTimeout(()=>{if(el.isConnected)setPose(el,'idle')},ms)};
const hop=(el,moving)=>{el.classList.remove('hop');if(moving){void el.offsetWidth;el.classList.add('hop')}};
// What just happened on the board, told to whoever is watching.
export function petReact(root,kind,{moving=true,x=0}={}){
 const el=seatOf(root)?.querySelector('.pet');if(!el)return;
 if(kind==='move'){if(moving&&['snippet','tack'].includes(el.dataset.pet)&&el.parentNode.matches('.pz-pal'))waddle(el.parentNode,x);return}
 // Thunderclip's habit. Four in a row is a long chain.
 if(kind==='chain'&&x>3&&el.dataset.pet==='thunderclip')rumble(el.parentNode);
 const [pose,ms]=MOODS[kind];setPose(el,pose);hop(el,moving);settle(el,ms);
}
function rumble(seat){
 seat.querySelector('.pz-bolts')?.remove();
 seat.insertAdjacentHTML('beforeend','<svg class="pz-bolts" viewBox="0 0 100 40" aria-hidden="true"><path d="m14 2-12 19h9L5 38 24 15H14l7-13zM86 2l12 19h-9l6 17-19-23h10L79 2z" fill="#ffd75e" stroke="#2b122e" stroke-width="2" stroke-linejoin="round"/></svg>');
 setTimeout(()=>seat.querySelector('.pz-bolts')?.remove(),1300);
}
// Snippet's habit: off to wherever the last move was, as far as the strip is empty.
function waddle(pal,x){
 let room=0,before=pal.previousElementSibling;
 while(before&&!before.getBoundingClientRect().width)before=before.previousElementSibling;
 const line=pal.parentNode.getBoundingClientRect(),from=pal.offsetLeft-pal.parentNode.offsetLeft;
 room=from-(before?before.getBoundingClientRect().right-line.left+14:0);
 if(room<20||getComputedStyle(pal).position==='absolute')return;
 const to=Math.max(-room,Math.min(0,x-line.left-from-pal.offsetWidth/2));
 pal.classList.toggle('back',to>(parseFloat(pal.style.getPropertyValue('--go'))||0));pal.style.setProperty('--go',to.toFixed(0)+'px');
}
let last=-1;
const lineOf=id=>{const lines=LINES[id];last=(last+1+Math.floor(Math.random()*(lines.length-1)))%lines.length;return lines[last]};
function greet(s,root,moving){
 const p=company(s),seat=seatOf(root),el=seat?.querySelector('.pet');if(!el)return;
 root.querySelector('.pz-hi')?.remove();clearTimeout(hushed);
 const say=document.createElement('p');say.className='pz-hi'+(seat.matches('.pz-walk')?' top':'');say.setAttribute('role','status');say.textContent=lineOf(p.id);
 const shell=root.querySelector('#boardShell')||seat;shell.append(say);
 {const a=seat.getBoundingClientRect(),b=say.getBoundingClientRect();say.style.setProperty('--tip',Math.max(20,Math.min(b.width-20,a.left+a.width/2-b.left)).toFixed(0)+'px')}
 setPose(el,last%3?'ready':'trick');hop(el,moving);settle(el,3600);hushed=setTimeout(()=>say.remove(),3600);
}

/* ---- The Pets tab: a room with the pets in it, then the ones still looking for a home ---- */
const bar=d=>'<span class="tb-bar"><i style="width:'+Math.round(d.n/d.of*100)+'%"></i></span>';
const spot=(s,p,on)=>'<button class="pz-spot'+(on?' with':'')+'" data-action="pet" data-id="'+p.id+'" aria-label="'+p.name+(on?', comes along to levels':'')+'">'+figure(s,p.id,{still:true})+(on?'<em>With you</em>':'')+'<b>'+p.name.replace('Nine-Thirty','<span>Nine-Thirty</span>')+'</b></button>';
// The one that comes along stands on the rug, two more beside it, and everyone else has a shelf.
function room(s){
 const on=company(s),home=PETS.filter(p=>owns(s,p.id)&&p!==on),floor=home.splice(0,on?2:3),shelves=[];
 while(home.length)shelves.push(home.splice(0,3));
 const front=on?[floor[0],on,floor[1]].filter(Boolean):floor;
 return '<div class="pz-room'+(shelves.length?' tall':'')+'"><div class="pz-wall">'+(shelves.length?'':'<span class="pz-window" aria-hidden="true"></span><span class="pz-frame" aria-hidden="true">'+gemArt()+'</span>')+
  shelves.map(row=>'<div class="pz-shelf">'+row.map(p=>spot(s,p)).join('')+'</div>').join('')+'</div>'+
  '<div class="pz-floor">'+(front.length?front.map(p=>spot(s,p,p===on)).join(''):'<p>The rug is ready.<br>Who moves in first?</p>')+'</div></div>';
}
const card=(s,p)=>{
 const d=deedOf(s,p);
 return '<button class="pz-card" data-action="pet" data-id="'+p.id+'"><span class="pz-round" aria-hidden="true">'+figure(s,p.id,{still:true})+'</span><b>'+p.name+'</b><small>'+p.kind+'</small>'+
  '<em class="pz-price">'+gemArt()+p.price+'</em><span class="pz-free"><strong>Or free by playing</strong>'+bar(d)+(d.n?n3(d.n)+' of '+n3(d.of)+' '+p.deed.unit:p.deed.text)+'</span></button>';
};
// Pets whose deed is done move in one a day. This note says who is at the door, or who comes tomorrow,
// and the faces under it let the player put somebody else first.
const SLOW='One new pet a day, so everyone gets a proper welcome.';
function door(s){
 const p=nextUp(s),list=waiting(s),here=doorOpen(s);if(!p)return '';
 return '<section class="tb-sheet pz-door'+(here?' here':'')+'"><button class="pz-guest" data-action="pet" data-id="'+p.id+'" aria-label="Meet '+p.name+'"><span class="pz-round" aria-hidden="true">'+figure(s,p.id,{still:true,pose:here?'ready':'idle'})+'</span><span><b>'+p.name+(here?' is at the door':' comes tomorrow')+'</b><small>'+p.kind+'</small></span></button>'+
  (here?'<button class="tb-go" data-action="pet-in" data-id="'+p.id+'">Let '+p.name+' in</button>':'')+
  (list.length>1?'<h3>Somebody else first?</h3><div class="pz-row pz-queue">'+list.filter(x=>x!==p).map(x=>'<button data-action="pet-next" data-id="'+x.id+'" aria-label="'+x.name+' goes next">'+figure(s,x.id,{mini:true})+'<small>'+x.name+'</small></button>').join('')+'</div>':'')+
  (here?'':'<p class="tb-small">'+SLOW+'</p>')+'</section>';
}
// Pets with the smallest price come first. The dearer ones wait
// in a row for each price, so a new player meets a few at a time.
const unfolded=new Set();
function homeless(s){
 const rest=PETS.filter(p=>!owns(s,p.id)&&!deedOf(s,p).done),prices=[...new Set(rest.map(p=>p.price))],cards=list=>list.length?'<div class="pz-cards">'+list.map(p=>card(s,p)).join('')+'</div>':'';
 const row=price=>{
  const list=rest.filter(p=>p.price===price),on=unfolded.has(price);
  return '<button class="pz-fold" data-action="pet-fold" data-id="'+price+'" aria-expanded="'+on+'"><span class="pz-faces" aria-hidden="true">'+list.map(p=>figure(s,p.id,{mini:true})).join('')+'</span><span><b>'+list.map(p=>p.name).join(', ').replace(/, ([^,]*)$/,' and $1')+'</b><em>'+gemArt()+price+(list.length>1?' each':'')+'</em></span></button>'+(on?cards(list):'');
 };
 return rest.length?'<h2 class="tb-label">Looking for a home</h2>'+cards(rest.filter(p=>p.price===prices[0]))+prices.slice(1).map(row).join(''):'';
}
export function petsPage(s){
 return '<section class="tb pz"><header class="tb-head pz-head"><h1 class="tb-sign">Pets</h1>'+gemChip(s)+'</header><p class="pz-lead">Staff help you. Pets keep you company.</p>'+(doorOpen(s)?door(s)+room(s):room(s)+door(s))+homeless(s)+'</section>';
}

/* ---- One pet ---- */
let here='crumple',asking=0,looking=false,arrived='';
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
 const how=offer(s,p),d=deedOf(s,p),done='<p class="pz-way"><b>'+p.deed.text+'</b><small>Done</small></p>'+bar(d);
 if(how==='deed')return '<div class="tb-sheet pz-get">'+done+'<button class="tb-go" data-action="pet-in" data-id="'+p.id+'">Let '+p.name+' in</button><p class="tb-small">You earned it. No gems needed.</p></div>';
 const ask='<div class="pz-ask"><p>Adopt '+p.name+(how==='soon'?' today':'')+' for '+gemCount(p.price)+'?</p>'+(how==='soon'?'<p class="tb-small">No gems needed if you wait.</p>':'')+'<div class="tb-pair"><button class="tb-plain" data-action="pet-no">Not now</button><button class="tb-plain yes" data-action="pet-get" data-id="'+p.id+'">Yes, please</button></div></div>';
 // The day's door has been used. The free way is the big one, and gems are there for who wants to.
 if(how==='soon'){
  const next=nextUp(s)===p;
  return '<div class="tb-sheet pz-get">'+(asking?ask:done+(next?'<p class="pz-soon">'+p.name+' comes tomorrow</p>':'<button class="tb-go" data-action="pet-next" data-id="'+p.id+'">Let '+p.name+' go next</button>')+'<p class="tb-small">'+SLOW+'</p>'+
   (gems(s)>=p.price?'<button class="tb-plain" data-action="pet-ask">Or today for '+gemArt()+p.price+'</button>':''))+'</div>';
 }
 return '<div class="tb-sheet pz-get">'+(asking?ask:'<button class="tb-go" data-action="pet-ask" '+(how==='short'?'disabled':'')+'>Adopt for '+gemArt()+p.price+'</button>'+(how==='short'?'<p class="tb-small">You have '+n3(gems(s))+' so far.</p>':''))+'<p class="pz-way"><b>Or free: '+p.deed.text.toLowerCase()+'</b><small>'+n3(d.n)+' of '+n3(d.of)+'</small></p>'+bar(d)+'</div>';
}
// Right after a welcome, who the next one is.
const tomorrow=s=>{const p=arrived===here&&!doorOpen(s)&&nextUp(s);return p?'<p class="pz-after-in">'+p.name+' comes tomorrow.</p>':''};
export function petPage(s){
 const p=petOf(here),own=owns(s,here),on=company(s)===p,look=lookOf(s,here);
 return '<section class="tb pz pz-one"><div class="pz-top">'+pageHead(p.name,{back:'pets',label:'Back to Pets',aside:gemChip(s)})+'</div>'+
  '<div class="pz-stage'+(own?' own':'')+'"><button class="pz-big" data-action="pet-tap" aria-label="'+p.name+'. Say hello">'+figure(s,here)+'</button><p class="pz-say" role="status" hidden></p>'+
  '<div class="pz-tag"><b>'+p.name+'</b><small>'+TAGS[look[3]]+'</small></div>'+(on?'<span class="pz-with">With you</span>':'')+'</div>'+
  '<p class="pz-about">'+(own?'<b>'+friendship(s,here)+'.</b> ':'')+p.kind+'. '+p.habit+'</p>'+tomorrow(s)+
  (own?on?'<button class="tb-plain" data-action="pet-off">Let '+p.name+' stay home</button>':'<button class="tb-go" data-action="pet-on">Take '+p.name+' along</button>':getBox(s,p))+
  '<div class="tb-pair pz-more'+(own?'':' one')+'"><button class="tb-plain" data-action="pet-look" aria-expanded="'+looking+'">'+(looking?'Done':'Change look')+'</button>'+(own?'<button class="tb-plain" data-action="pet-story">Read the story</button>':'')+'</div>'+
  (looking?looksBox(s,here):'')+'</section>';
}
function storyCard(s,p,n=0){
 const {title,pages}=STORIES[p.id],last=pages.length-1,turn=(to,text)=>'<button class="tb-plain" data-action="pet-story" data-page="'+to+'">'+text+'</button>';
 return '<article class="tb-card pz-story"><div class="tb-portrait">'+figure(s,p.id,{pose:n?'glad':'asleep'})+'</div><h2>'+title+'</h2>'+(last?'<small class="pz-page">Page '+(n+1)+' of '+(last+1)+'</small>':'')+pages[n].map(x=>'<p>'+x+'</p>').join('')+(n===1&&p.id!=='ninethirty'&&company(s)?.id==='ninethirty'?'<p class="pz-cut">'+CUTS[p.name.length%CUTS.length]+'</p>':'')+
  (last?'<div class="tb-pair'+(n?'':' pz-single')+'">'+(n?turn(n-1,'Back'):'')+(n<last?turn(n+1,'Turn the page'):'<button class="tb-plain" data-action="close">The end</button>')+'</div>':'')+'</article>';
}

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
 if(a==='pet-hi'){greet(save,root,moving);sound(company(save)?.id==='vellum'?'resolve':'turn');return}
 if(a==='pets'){navigate('pets');return}
 if(a==='pet'){if(petOf(id)){here=id;asking=0;looking=false;arrived='';navigate('pet')}return}
 if(a==='pet-fold'){const n=+id;if(!unfolded.delete(n))unfolded.add(n);render();root.querySelector('.pz-fold[data-id="'+n+'"]')?.focus({preventScroll:true});return}
 if(a==='pet-gems'){modal(gemSheet(save),true,'dk-dialog staff-dialog');return}
 if(a==='pet-tap'){const line=lineOf(here);act(last%3?'ready':'trick',line,4200);sound(here==='vellum'?'resolve':'turn');return}
 if(a==='pet-look'){looking=!looking;render();if(looking)root.querySelector('#petLooks')?.scrollIntoView({block:'nearest',behavior:moving?'smooth':'auto'});return}
 if(a==='pet-part'){if(setLook(save,here,+b.dataset.part,+id)){const at=[...root.querySelectorAll('.pz-row')].map(r=>r.scrollLeft);again();root.querySelectorAll('.pz-row').forEach((r,i)=>{r.scrollLeft=at[i]});root.querySelector('[data-part="'+b.dataset.part+'"][data-id="'+id+'"]')?.focus({preventScroll:true})}return}
 // Another face on the note, or the button on a pet's own page. Only the order changes.
 if(a==='pet-next'){if(pickNext(save,id)){const at=root.querySelector('.pz-queue')?.scrollLeft||0;again();const row=root.querySelector('.pz-queue');if(row)row.scrollLeft=at;root.querySelector('.pz-guest')?.focus({preventScroll:true});sound('turn')}return}
 // In it comes. The welcome happens on its own page, whichever button was pressed.
 if(a==='pet-in'){
  const before=structuredClone(save.pets),how=offer(save,petOf(id))==='deed'&&adopt(save,id);
  if(!how){render();return}
  if(!persist()){save.pets=before;render();toast('That didn’t save. Reload and try again.');return}
  here=arrived=id;asking=0;looking=false;navigate('pet');
  if(moving)root.querySelector('.pz-stage')?.classList.add('pz-hello');act('glad',HELLO[id][0],4200);sound('win');buzz([20,30,50]);window.scrollTo({top:0});return;
 }
 if(a==='pet-ask'){asking=Date.now();render();root.querySelector('[data-action="pet-no"]')?.focus({preventScroll:true});return}
 if(a==='pet-no'){asking=0;render();return}
 if(a==='pet-get'){
  // The question has to be on screen for a moment first, so a double tap never answers it.
  if(!asking||Date.now()-asking<400)return;
  const before=structuredClone(save.pets),how=adopt(save,here,{pay:true});asking=0;
  if(!how){render();return}
  // No save, no sale. Another tab may have spent the same gems a second ago.
  if(!persist()){save.pets=before;render();toast('That didn’t save, so nothing was spent. Reload and try again.');return}
  render();act('glad',HELLO[here][0],3600);sound('win');buzz([20,30,50]);
  window.scrollTo({top:0,behavior:moving?'smooth':'auto'});return;
 }
 if(a==='pet-on'){if(bring(save,here)){again();act('ready',HELLO[here][1],2600);sound('goal');toast(p.name+' comes along to your levels.')}return}
 if(a==='pet-off'){if(stayHome(save)){again();act('asleep',HELLO[here][2],2600);toast(p.name+' stays home for now.')}return}
 if(a==='pet-story'&&owns(save,here)){modal(storyCard(save,p,+b.dataset.page||0),true,'dk-dialog staff-dialog');return}
}
/* ---- After a board ---- */
// Inkling's print: the underside of one arm, pressed down by somebody who was being careful.
const CUPS=[[13,40,9.5],[31,33,8],[45,23,6.3],[54,12,4.6],[59,4,3]];
const inkPrint=c=>'<svg class="pz-print" viewBox="0 0 70 54" aria-hidden="true"><g fill="none" stroke="'+c+'">'+CUPS.map(([x,y,r])=>'<circle cx="'+x+'" cy="'+y+'" r="'+(r*.68).toFixed(1)+'" stroke-width="'+(r*.62).toFixed(1)+'"/>').join('')+'</g></svg>';
// Greg's arm comes in from the side, brings down a stamp and leaves. He chooses the words.
// The order in which book.mjs colours the ten pieces of a picture.
const ORDER=[5,0,6,1,7,2,8,3,9,4];
const STAMPS=['FINE.','SEEN IT','GOOD ENOUGH','OK THEN','STILL HERE','NOT BAD','SURE'];
const arm=p=>'<svg class="pz-arm" viewBox="0 0 150 90" aria-hidden="true"><path d="M150 18C104 6 62 12 42 48l24 12c14-26 44-26 84-10z" fill="'+p.main+'"/><path d="M150 50C110 34 80 34 66 60l-9-5c17-30 50-34 93-16z" fill="#00000026"/>'+[[136,40],[116,34],[97,32],[80,38],[67,49]].map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="5.5" fill="'+p.second+'"/>').join('')+'<path d="M36 46l34 15-6 13-34-15z" fill="#7a3f22"/><path d="M28 58l40 18-4 9-40-18z" fill="#b32a3b"/></svg>';
// Habits that are a line to read: Crumple's old joke, a line Quire kept from a finished chapter, and
// a vote from The Nine-Thirty.
const passage=(s,n)=>{const done=Math.max(1,Math.min(CHAPTERS.length,Math.floor((s.highest-1)/10))),i=n*7%done,{intro,third}=CHAPTERS[i];return 'From chapter '+(i+1)+': “'+(intro.length<=third.length?intro:third).replace(/“|”/g,c=>c==='“'?'‘':'’')+'”'};
export const WORDS={crumple:(s,n)=>'“'+jokeFor(n)+'”',quire:passage,ninethirty:(s,n)=>voteFor(n)};
// Once a sheet is up, the pet is on it: on the corner of the picture, or at the end of the words.
// After a win comes the news of a charm, or else the pet's own habit.
export function petAfter(s,root,won,charm){
 const p=company(s),end=root.querySelector('.dk-end'),said=end?.querySelector('.dk-said'),pic=end?.querySelector('.restoration'),spot=said||root.querySelector('.dk-folder .dk-hired');
 if(!p||!spot)return;
 (pic||said||root.querySelector('.dk-folder')).insertAdjacentHTML('beforeend','<span class="pz-by'+(pic?' on':'')+'">'+figure(s,p.id,{pose:won?'glad':'startled'})+'</span>');
 // Mochi's habit: a tissue after a boss, whoever won.
 if(p.id==='mochi'&&s.journey?.boss!=null)root.querySelector('.pz-by').insertAdjacentHTML('beforeend','<svg class="pz-tissue" viewBox="0 0 60 56" aria-hidden="true"><path d="M4 30 16 6l14 9L46 2l10 27-9 22-17-7-18 9z" fill="#d9e6ee"/><path d="M4 30 16 6l14 9-3 29-15 9z" fill="#fff"/><path d="m30 15 16-13 10 27-12-4z" fill="#f3fafd"/></svg>');
 if(!won)return;
 const say=line=>{const el=document.createElement('p');el.className='pz-after';el.textContent=line;spot.insertAdjacentElement('afterend',el);return el};
 const paper=PAPERS[lookOf(s,p.id)[0]],wins=winsWith(s,p.id);
 if(p.id==='inkling'&&said)said.insertAdjacentHTML('beforeend',inkPrint(paper.second));
 if(p.id==='greg'&&said)(pic||said).insertAdjacentHTML('beforeend','<span class="pz-stamp'+(pic?'':' low')+'" aria-hidden="true"><i>'+STAMPS[wins%STAMPS.length]+'</i>'+arm(paper)+'</span>');
 // Tome's habit: a ribbon on the piece this win coloured in.
 const print=p.id==='tome'&&pic?.querySelector('.print'),n=print?print.querySelectorAll('.patch').length:0;
 if(n&&n<10){const k=ORDER[n-1];print.insertAdjacentHTML('beforeend','<svg class="pz-ribbon" viewBox="0 0 20 48" style="left:'+(k%5*20+11)+'%;top:'+(k>4?50:0)+'%" aria-hidden="true"><path d="M2 0h16v46l-8-9-8 9z" fill="'+paper.main+'"/><path d="M2 0h16v6H2z" fill="#0003"/><path d="M5 0h2v42l-2 2z" fill="#fff6"/></svg>')}
 if(charm)say(p.name+' found a charm: '+CHARMS[charm-1].name.toLowerCase()+'.');
 // One thing to read at a time: a page of the weekly story goes before a joke.
 // and a line that would push the main button off the screen is kept for another day.
 else if(WORDS[p.id]&&said&&!said.querySelector('p em')){const el=say(WORDS[p.id](s,wins));if(end.querySelector('.dk-actions')?.getBoundingClientRect().bottom>innerHeight)el.remove()}
}
