// The pages for the grown-up: signing in, who is in the account, nicknames, deleting. See family.mjs.
// A sum stands in front, so that a child does not end up at a question for an email address.
import {newSum} from './gate.mjs';
import {cleanMail,cleanPin,shortMail} from './family.mjs';
import {called,esc} from './people-ui.mjs';
import {plain} from './sheets.mjs';
const went={offline:'Can’t reach the account right now. Nothing changed. Try again in a moment.',busy:'That’s enough tries for now. Wait a few minutes, then try again.',again:'To sign out everywhere, sign in once more and then choose it again.',fresh:'To delete the account, sign in once more with a code. Then choose “Delete the account” again within ten minutes.',known:'We can’t find a family account with that address. Start one on a grown-up’s own phone or tablet, then sign in here.',local:'This browser won’t keep the sign-in. Check that private browsing is off.',login:'Please sign in again.',full:'Six players is the most in one account.',missing:'That player is no longer in the account.'};
const level=n=>n>0?'Level '+Number(n).toLocaleString('en-US'):'New game';
export function createFamilyPages({family,people,art,modal,toast,leave,joined,ages}){
 const $=id=>document.getElementById(id);
 let passed=false,sum=[6,7],mail='',sent=0,working=false,view='',since='',mails=0;
 const note=text=>'<p class="fa-note" role="alert">'+(text||'')+'</p>';
 const page=(title,body,name)=>{view=name;modal('<h2>'+title+'</h2>'+body,true,'pp-dialog fa-dialog')};
 const on=name=>view===name&&!!document.querySelector('.fa-dialog');
 const face=p=>'<i class="pp-face" aria-hidden="true">'+art(p.face)+'</i>';
 const shown=p=>{const q=p.local&&people.list.find(x=>x.id===p.local);return called(q||{face:p.face,name:p.name})};
 function gate(text=''){
  {const x=newSum();sum=[x.a,x.b]}
  page('For grown-ups',note(text)+'<label for="faSum">What is '+sum[0]+' × '+sum[1]+'?</label><input id="faSum" inputmode="numeric" autocomplete="off" maxlength="3"><button class="primary" data-action="fam-sum">Continue</button>'+plain('settings','Back'),'gate');$('faSum').focus()
 }
 function start(text=''){
  page('Save for the family',note(text)+(ages.onlyKnown(people.on)?'<p>Sign in to the family account you started on your own phone or tablet.</p><p>Everybody in that account then shows up here. Players who are already here stay only on this device, unless you add them in the next step.</p>':'<p>Sign in with your email, and every player here is saved and shows up on your other devices.</p>')+'<label for="faMail">Your email</label><input id="faMail" type="email" inputmode="email" autocomplete="email" autocapitalize="off" spellcheck="false" maxlength="254" value="'+esc(mail)+'"><button class="primary" data-action="fam-send">Email me a code</button>'+
   '<p class="pp-small">We keep your email address, and for each player a face and the game. No password, no ads, no newsletter. You can delete all of it here at any time.</p>'+plain('settings','Back'),'start')
 }
 function pin(text=''){
  page('Check your email',note(text)+'<p>We sent a code to <b>'+esc(mail)+'</b>. It can take a minute. Look in the spam folder too.</p>'+(mails>1?'<p>Still nothing? Check the address above. Our mail may also be having a bad day. Every game is safe on this device, so you can stop here and try again tomorrow.</p>':'')+'<label for="faPin">Code</label><input id="faPin" class="fa-pin" inputmode="numeric" autocomplete="one-time-code" maxlength="9" enterkeyhint="done"><button class="primary" data-action="fam-enter">Sign in</button>'+
   '<button class="secondary" data-action="fam-send">Send a new code</button><button class="text-btn" data-action="fam-other">Use another address</button>'+(mails>1?'<button class="text-btn" data-action="close">Stop for now</button>':''),'pin');$('faPin').focus()
 }
 function who(text=''){
  const {here,there}=family.open;
  page('Who is who?',note(text)+(here.length?'<p>'+(there.length?'Some players are in your account already. Is one of these the same person?':'Who goes into your account?')+'</p><div class="pp-rows">'+here.map(p=>{
   const same=there.find(s=>s.name&&s.name===p.name)||null;
   return '<div class="pp-row fa-who">'+face(p)+'<b>'+esc(called(p))+'<small>'+level(p.highest)+(p.young?' · Under 16':'')+'</small></b><select data-who="'+p.id+'" aria-label="'+esc(called(p))+'"><option value="new">Add to the account</option>'+there.map(s=>'<option value="'+s.id+'"'+(s===same&&!p.waits?' selected':'')+'>Same as '+esc(called(s))+', '+level(s.highest).toLowerCase()+'</option>').join('')+'<option value="off"'+(p.waits?' selected':'')+'>Only on this device</option></select></div>'}).join('')+'</div>':'<p>Your players come to this device now.</p>')+
   (here.some(p=>p.waits)?'<p>Nobody goes into the account unless you choose it here. “Only on this device” changes nothing for them.</p>':'')+
   '<label class="fa-check"><input id="faNames" type="checkbox"'+(family.names?' checked':'')+'><span>Save nicknames too<small>Otherwise only the face is saved, and nicknames stay on this device.</small></span></label><button class="primary" data-action="fam-arrange">'+(here.length?'Save to my account':'Continue')+'</button>'+(here.length?'<p class="pp-small">You say yes for every player you add.</p>':''),'who')
 }
 function account(text=''){
  const list=family.list,inside=list.filter(p=>!p.gone),gone=list.filter(p=>p.gone),out=family.out;
  const row=(p,name,small,buttons)=>'<div class="pp-row">'+face(p)+'<b>'+esc(name)+'<small>'+small+'</small></b><span>'+buttons+'</span></div>';
  const does=(a,id,text,name)=>'<button class="pp-do" data-action="fam-'+a+'" data-id="'+id+'" aria-label="'+text+' '+esc(name)+'">'+text+'</button>';
  page('Family account',note(text)+'<p>Signed in as <b>'+esc(family.mail)+'</b></p><div class="pp-rows">'+inside.map(p=>row(p,shown(p),level(p.highest)+(p.local?'':' · Not on this device'),p.local?does('out',p.id,'Take out',shown(p)):does('here',p.id,'Bring here',shown(p))+does('out',p.id,'Take out',shown(p)))).join('')+'</div>'+
   (out.length?'<h3>Only on this device</h3><div class="pp-rows">'+out.map(p=>row(p,called(p),'Not in the account',does('take',p.id,'Add',called(p)))).join('')+'</div>':'')+
   (gone.length?'<h3>Taken out</h3><div class="pp-rows">'+gone.map(p=>row(p,shown(p),'Deleted after 30 days',does('back',p.id,'Put back',shown(p))+does('forget',p.id,'Delete now',shown(p)))).join('')+'</div>':'')+
   '<label class="fa-check"><input id="faNames" type="checkbox" data-fam="names"'+(family.names?' checked':'')+'><span>Save nicknames too<small>Turning this off deletes them from the account.</small></span></label>'+
   '<button class="secondary" data-action="fam-bye">Sign out on this device</button><button class="secondary" data-action="fam-all">Sign out on every device</button><button class="dangerbtn" data-action="fam-erase">Delete the account</button>'+plain('settings','Back to Settings'),'account')
 }
 const busy=text=>page('One moment',note('')+'<p role="status">'+text+'</p><div class="sync-busy"></div>','busy');
 // Runs one request. Whatever goes wrong is said on the page it came from.
 async function run(text,work,back){
  if(working)return;
  working=true;busy(text);
  try{await work();working=false;return true}
  catch(e){working=false;if(on('busy')){if(['login','again','fresh'].includes(e.code)&&back!==pin)start(went[e.code]);else back(e.say||went[e.code]||went.offline)}return false}
 }
 const home=()=>{if(on('busy')||on('account'))account();joined()};
 async function open(){
  if(!family.signedIn)return start(family.lapsed?went.login:'');
  if(await run('Looking up your players…',()=>family.look(),start)){if(!on('busy'))return;family.ready?home():who()}
 }
 async function send(){
  const typed=on('start')?cleanMail($('faMail').value):mail;
  if(!typed){start('That doesn’t look like an email address.');return}
  mail=typed;
  if(Date.now()-sent<60000&&since===mail)return pin('A code is on its way. You can ask for a new one after a minute.');
  await run('Sending a code…',async()=>{
   try{await family.write(mail)}catch(e){if(e.code==='refused'&&ages.onlyKnown(people.on)&&['otp_disabled','signup_disabled','user_not_found'].includes(e.why))e.say=went.known;else if(e.code==='refused')e.say=e.why==='email_address_invalid'||e.why==='validation_failed'?'That address doesn’t work. Check the spelling.':'We can’t send a code to that address right now.';throw e}
   if(since!==mail)mails=0;
   mails++;sent=Date.now();since=mail
  },start)&&pin()
 }
 async function enter(){
  const code=cleanPin($('faPin').value);
  if(!code)return pin('That code isn’t complete. Type every digit from the email.');
  if(await run('Signing in…',async()=>{try{await family.enter(mail,code)}catch(e){if(e.code==='refused')e.say='That code didn’t work, or it’s too old. Check it, or send a new one.';throw e}},pin)){mail=since='';mails=0;if(on('busy'))family.ready?open():who()}
 }
 function takeOut(p,sure){
  const name=esc(shown(p));
  page(sure?'Really take '+name+' out?':'Take '+name+' out?',(sure?'<p>The saved game in the account is deleted in 30 days. Until then you can put '+name+' back.</p>':'<div class="pp-one">'+face(p)+'</div><p>The game stays on every device that has it, but it is no longer saved in your account.</p>')+'<button class="secondary" data-action="fam">Keep '+name+'</button><button class="dangerbtn" data-action="fam-'+(sure?'gone':'sure')+'" data-id="'+p.id+'">'+(sure?'Yes, take out':'Take out')+'</button>','out')
 }
 document.addEventListener('change',e=>{if(e.target.dataset?.fam==='names'){const yes=e.target.checked;run(yes?'Saving nicknames…':'Deleting nicknames…',()=>family.setNames(yes),account).then(ok=>ok&&home())}});
 document.addEventListener('keydown',e=>{if(e.key!=='Enter'||e.isComposing)return;const a={faSum:'sum',faMail:'send',faPin:'enter'}[e.target.id];if(a){e.preventDefault();act('fam-'+a,{})}});
 function act(a,data){
  if(a==='settings')passed=false;
  if(a!=='fam'&&!a.startsWith('fam-'))return false;
  const p=family.list.find(x=>x.id===data.id);
  if(!ages.maySignIn(people.on)&&!ages.group(people.on)&&ages.ask&&!data.asked)ages.ask(()=>act('fam',{asked:1}));
  else if(!ages.maySignIn(people.on)){passed=false;page('For grown-ups','<p>The family account belongs to somebody who is 16 or older. They open it from their own player.</p>'+plain('settings','Back'),'young')}
  else if(a==='fam'){passed?open():gate()}
  else if(a==='fam-sum'){if(+$('faSum').value===sum[0]*sum[1]){passed=true;open()}else gate('Not quite. Here is another one.')}
  else if(!passed)gate();
  else if(a==='fam-send')send();
  else if(a==='fam-enter')enter();
  else if(a==='fam-other')start();
  else if(a==='fam-arrange'){
   const choice=Object.fromEntries([...document.querySelectorAll('[data-who]')].map(x=>[x.dataset.who,x.value])),names=$('faNames').checked,same=Object.values(choice).filter(x=>x!=='new'&&x!=='off');
   if(new Set(same).size<same.length)toast('Two players can’t be the same one.');
   else run('Saving everybody’s game…',()=>family.arrange(choice,names),who).then(ok=>ok&&home())
  }
  else if(a==='fam-out'&&p)takeOut(p);
  else if(a==='fam-sure'&&p)takeOut(p,true);
  else if(a==='fam-gone')run('Taking out…',()=>family.remove(data.id),account).then(ok=>ok&&home());
  else if(a==='fam-back')run('Putting back…',()=>family.remove(data.id,true),account).then(ok=>ok&&home());
  else if(a==='fam-here')run('Bringing the game…',()=>family.bring(data.id),account).then(ok=>{if(!ok)return;if(people.list.length>=6&&!family.list.find(x=>x.id===data.id)?.local)toast('This device has six players. Remove one first.');home()});
  else if(a==='fam-take')run('Saving the game…',()=>family.take(data.id),account).then(ok=>ok&&home());
  else if(a==='fam-bye')run('Signing out…',async()=>{await family.signOut();leave()},account).then(ok=>{if(ok&&on('busy')){passed=false;page('Signed out','<p>The players stay on this device. Sign in again whenever you like.</p><button class="primary" data-action="close">Done</button>','bye')}});
  else if(a==='fam-all')run('Signing out everywhere…',async()=>{await family.signOutAll();leave()},account).then(ok=>{if(ok&&on('busy')){passed=false;page('Signed out everywhere','<p>Every device has to sign in again with a code from your email. The players stay where they are.</p><button class="primary" data-action="close">Done</button>','bye')}});
  else if(a==='fam-forget'&&p)page('Delete '+esc(shown(p))+' now?','<p>This deletes the saved game in the account at once and for good. A game on a device stays there.</p>'+plain('fam','Keep it for now')+'<button class="dangerbtn" data-action="fam-forgot" data-id="'+p.id+'">Delete now</button>','out');
  else if(a==='fam-forgot')run('Deleting…',()=>family.forget(data.id),account).then(ok=>ok&&home());
  else if(a==='fam-erase')page('Delete the account?','<p>This deletes the account with your email address and every game saved in it, at once and for good. The players stay on this device.</p><p>A copy saved with a save code from before is not part of the account. Delete it under Cloud saves. Our mail service and technical logs keep your address a little longer.</p>'+plain('fam','Keep the account')+'<button class="dangerbtn" data-action="fam-wipe">Delete…</button>','erase');
  else if(a==='fam-wipe')page('Really delete it?','<p>Nobody can bring it back. Games on your other devices stay there, but they are no longer saved together.</p>'+plain('fam','Keep the account')+'<button class="dangerbtn" data-action="fam-wiped">Delete everything in the account</button>','erase');
  else if(a==='fam-wiped')run('Deleting…',async()=>{await family.erase();leave()},account).then(ok=>{if(ok&&on('busy')){passed=false;page('All deleted','<p>Your account is gone. The players stay on this device.</p><button class="primary" data-action="close">Done</button>','bye')}});
  return true
 }
 return {act,row:()=>['child','teen'].includes(ages.group(people.on))||!ages.group(people.on)&&!ages.ask?'':'<button class="secondary" data-action="fam">'+(family.signedIn?'Family account':family.lapsed?'Family account · Sign in again':'Save for the whole family')+'</button>'}
}
