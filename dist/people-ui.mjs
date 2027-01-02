// "Who's playing?" and the three small pages behind it. What it means to be somebody is in people.mjs.
import {FACES,MOST,KEEP,cleanName} from './people.mjs';
import {COMP} from './office.mjs';
import {plain,pair} from './sheets.mjs';
export const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
// Without a nickname a player goes by the name of the face.
export const called=p=>p.name||COMP[p.face].name.replace(/^Professor /,'').split(' ')[0];
const days=n=>n+(n===1?' day':' days');

export function createWho({people,art,modal,close,settle,toast,started,changed=()=>{},kept=()=>false,guard=(id,then)=>then()}){
 const $=id=>document.getElementById(id);
 let starting=false,form=null;
 const face=(p,extra='')=>'<i class="pp-face'+extra+'" aria-hidden="true">'+art(p.face)+'</i>';
 const find=id=>people.list.find(p=>p.id===id);
 function pick(){
  const list=people.list,on=people.on;
  modal('<h2>Who’s playing?</h2><div class="pp-grid n'+(list.length+(list.length<MOST))+'">'+list.map(p=>
   '<button class="pp-card'+(p.id===on?' on':'')+'" data-action="who-play" data-id="'+p.id+'">'+face(p)+'<b>'+esc(called(p))+'</b>'+(p.id===on?'<span class="sr-only"> is playing now</span>':'')+'</button>').join('')+
   (list.length<MOST?'<button class="pp-card pp-add" data-action="who-add"><i class="pp-face" aria-hidden="true">+</i><b>Add</b><span class="sr-only"> somebody</span></button>':'')+'</div>'+
   (kept()?'<p class="pp-small">The level you were in is kept.</p>':'')+
   (starting?'':'<button class="text-btn" data-action="who-list">Change or remove</button>'),!starting,'pp-dialog')
 }
 // One form for somebody new and for changing a face.
 function edit(id){
  const p=find(id);
  form={id:p?.id||'',face:p?p.face:FACES.find(f=>people.faceFree(f))};
  modal('<h2>'+(p?'Change player':'Pick a face')+'</h2><div class="pp-faces" role="radiogroup" aria-label="Face">'+FACES.map(f=>{
   const free=people.faceFree(f,form.id);
   return '<button class="pp-pick" role="radio" aria-checked="'+(f===form.face)+'" data-action="who-face" data-id="'+f+'" aria-label="'+COMP[f].name+(free?'':', taken')+'"'+(free?'':' disabled')+'>'+face({face:f})+'</button>'}).join('')+'</div>'+
   '<label for="ppName">Nickname, if you like</label><input id="ppName" type="text" maxlength="24" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="done" placeholder="'+called({face:form.face})+'" value="'+esc(p?.name||'')+'">'+
   '<button class="primary" data-action="who-keep">'+(p?'Save':'Add '+esc(called({face:form.face})))+'</button>'+(p?'':'<p class="pp-small">A new game of their own. Nobody else’s game changes.</p>')+plain(p?'who-list':'who','Back'),true,'pp-dialog')
 }
 // The button says who is about to be added.
 function label(){const b=document.querySelector('#modal [data-action=who-keep]');if(b&&form&&!form.id)b.textContent='Add '+called({face:form.face,name:cleanName($('ppName').value)})}
 document.addEventListener('input',e=>{if(e.target.id==='ppName')label()});
 function manage(){
  const list=people.list,gone=people.gone,now=Date.now();
  modal('<h2>Players</h2><div class="pp-rows">'+list.map(p=>'<div class="pp-row">'+face(p)+'<b>'+esc(called(p))+'</b><span>'+
   '<button class="pp-do" data-action="who-edit" data-id="'+p.id+'" aria-label="Change '+esc(called(p))+'">Change</button>'+
   (list.length>1?'<button class="pp-do" data-action="who-remove" data-id="'+p.id+'" aria-label="Remove '+esc(called(p))+'">Remove</button>':'')+'</span></div>').join('')+'</div>'+
   (gone.length?'<h3>Removed</h3><div class="pp-rows">'+gone.map(p=>'<div class="pp-row">'+face(p,' away')+'<b>'+esc(called(p))+'<small>Kept for '+days(Math.max(1,Math.ceil((p.gone+KEEP-now)/864e5)))+'</small></b><span><button class="pp-do" data-action="who-back" data-id="'+p.id+'" aria-label="Bring '+esc(called(p))+' back">Bring back</button></span></div>').join('')+'</div>':'')+
   (list.length<MOST&&list.length<2?plain('who-add','Add another player')+'<i class="pp-gap"></i>':'')+plain(list.length>1?'who':'settings','Back'),true,'pp-dialog')
 }
 function remove(id,sure){
  const p=find(id);if(!p)return manage();
  const name=esc(called(p));
  modal(sure?'<h2>Really remove '+name+'?</h2><p>You can bring '+name+' back for 30 days. After that the game is gone for good.</p><button class="secondary" data-action="who-list">Keep '+name+'</button><button class="dangerbtn" data-action="who-gone" data-id="'+p.id+'">Yes, remove '+name+'</button>':
   '<h2>Remove '+name+'?</h2><div class="pp-one">'+face(p)+'</div><p>The map, coins and pets of '+name+' go away on this device. Nobody else’s game changes.</p><button class="secondary" data-action="who-list">Keep '+name+'</button><button class="dangerbtn" data-action="who-sure" data-id="'+p.id+'">Remove</button>',true,'pp-dialog')
 }
 // Save first, then hand over. If this board cannot be kept, nobody is switched.
 async function hand(change){
  if(!await settle())return;
  if(!change()){toast('This browser is out of space. Nothing changed.');return}
  started()
 }
 return {
  // True when the question is on screen.
  ask(){if(!people.asks)return false;starting=true;pick();return true},
  act(a,data){
   if(a!=='who'&&!a.startsWith('who-'))return false;
   const id=data.id;
   if(a==='who'){starting=false;pick()}
   else if(a==='who-play'){
    if(id===people.on){const first=starting;starting=false;people.rest();close(first)}
    else hand(()=>people.turn(id))
   }
   else if(a==='who-add')starting=false,edit('');
   else if(a==='who-edit')edit(id);
   else if(a==='who-list')starting=false,manage();
   else if(a==='who-face'){
    form.face=+id;
    for(const b of document.querySelectorAll('.pp-pick'))b.setAttribute('aria-checked',String(b.dataset.id===id));
    $('ppName').placeholder=called({face:form.face});label()
   }
   else if(a==='who-keep'){
    const next={face:form.face,name:$('ppName').value};
    if(form.id){if(people.edit(form.id,next)){changed(form.id);document.querySelector('.pp-me')?.replaceWith(make());manage()}else toast('That didn’t save. Try another face.')}
    else if(!people.room())toast('This device has no room for another game.');
    else hand(()=>{const n=people.add(next);return n&&people.turn(n)})
   }
   else if(a==='who-remove')guard(id,()=>remove(id));
   else if(a==='who-sure')remove(id,true);
   else if(a==='who-gone'){
    if(id===people.on)hand(()=>people.remove(id));
    else{if(!people.remove(id))toast('That didn’t work. Nothing changed.');manage()}
   }
   else if(a==='who-back'){if(!people.restore(id))toast(people.list.length>=MOST?'Six players is the most. Remove one first.':'That didn’t work. Nothing changed.');manage()}
   return true
  },
  // The face on the map. Only where there is a choice.
  button(){document.querySelector('.pp-me')?.remove();if(people.several)document.querySelector('.topright .quick-audio')?.before(make())},
  row:()=>'<button class="secondary pp-set" data-action="'+(people.several?'who':people.gone.length?'who-list':'who-add')+'">'+(people.several?face(people.me)+'<span>Who’s playing? <small>'+esc(called(people.me))+'</small></span>':people.gone.length?'Players':'Add another player')+'</button>'
 };
 function make(){
  const b=document.createElement('button'),p=people.me;
  b.className='pp-me';b.dataset.action='who';b.setAttribute('aria-label',called(p)+' is playing. Change player');b.innerHTML=face(p);return b
 }
}
