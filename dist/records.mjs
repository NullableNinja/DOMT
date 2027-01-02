// Strings in the remote save never enter the UI. Only validated numbers,
// timestamps, and the game's own labels appear on the comparison slips.
import {local} from './numbers.mjs';
import {albumStamps} from './opening-bonus.mjs';
import {inARow} from './streak.mjs';
import {allCards} from './cards.mjs';
import {gems} from './gems.mjs';
import {isOpen} from './schedule.mjs';
const fmt=n=>local(Number(n||0));
const clock=ms=>new Date(ms).toLocaleString(undefined,{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'});
const button=(a,t,cls='secondary',n='')=>'<button class="'+cls+'" data-action="cloud-'+a+'" data-id="'+n+'">'+t+'</button>';
const tag='<span class="sync-crest" aria-hidden="true"><svg viewBox="0 0 94 60"><path fill="#fff3cf" d="M21 48C0 48 0 23 18 21Q20 7 35 11C49-9 76 6 74 23C93 22 96 48 76 48Z"/><path fill="#e6ad55" d="M21 48 75 29 58 57 48 49 38 55 37 48Z"/><path fill="#a74c39" d="M38 55 45 46 75 29 48 49Z"/><path fill="#e67045" d="M45 46 75 29 59 57Z"/><path fill="#ffd677" d="M21 48 75 29 37 48Z"/></svg></span>';
// What was collected: cards once there is one, gems once the player knows them.
const kept=s=>{const [n,of]=allCards(s),out=[n&&fmt(n)+' of '+fmt(of)+' cards',isOpen(s,'pets')&&gems(s)&&fmt(gems(s))+' gems'].filter(Boolean);return out.length?'<small>'+out.join(' &nbsp;·&nbsp; ')+'</small>':''};
const slip=(name,s,detail)=>'<div class="sync-slip"><span>'+name+(s?'<small>'+detail+'</small>':'')+'</span>'+(s?
 '<strong>Level '+fmt(s.highest)+'</strong><b>'+fmt(s.coins)+' coins &nbsp;·&nbsp; '+fmt(Object.values(s.stars).reduce((sum,n)=>sum+n,0))+' stars</b>'+
 '<small>'+fmt(inARow(s))+' wins in a row &nbsp;·&nbsp; '+fmt(albumStamps(s).length)+' stamps</small>'+
 kept(s)+(s.benefits?'<small>'+fmt(s.benefits.gold.reduce((n,c)=>n+c,0))+' gold pieces · '+fmt(Object.values(s.benefits.staff.field).reduce((n,c)=>n+c,0))+' trips'+(s.benefits.staff.trip?' · Courier away':'')+'</small>':''):
 '<strong>No cloud save</strong><small>Ready for your first backup</small>')+'</div>';
const notes={
 off:'Your game stays on this device. Check your signed-in account for a save before turning on sync.',
 checking:'Checking your copies…',pending:'Changes saved on this device. Waiting to sync.',
 synced:'Your campaign is backed up. Play on another device with the same account.',
 compare:'Review both copies before choosing which one to keep.',
 conflict:'Progress differs. Sync has paused so you can choose a copy.',
 restored:'Cloud save restored. Opening your case file…',
 local:'Local saving is unavailable. Check Save &amp; recovery before syncing.',
 stale:'Another tab changed your save. Reload the game before continuing.',
 invalid:'This save could not be verified. Finish the current move or check for an update.',
 offline:'Can’t reach cloud saves right now. Keep playing here. Linked devices retry when connected.',
 large:'This file exceeds the cloud limit. Download a copy in Save &amp; recovery.',
 login:'Open the private preview while signed in to use cloud saves. Your device copy stays here.',
 account:'The signed-in account changed. Reopen this game with the original account or disconnect first.',
 missing:'That older copy has expired. Check for newer copies.',
};
export function syncLabel(v){
 return !v?.linked?'Cloud saves':v.stage==='synced'?'Cloud saved · '+clock(v.time):v.stage==='checking'?'Syncing…':v.stage==='offline'||v.stage==='pending'?'Saved here · Sync pending':'Cloud saves · Review'
}
export function cloudScreen(v,s,confirm=''){
 const {stage,head,pick,linked,working}=v,copy=pick||head;
 const signed=!!head&&['conflict','compare','synced'].includes(stage);
 let out=tag+'<span class="eyebrow">Records desk · Private preview</span><h2>Cloud saves</h2>';
 if(confirm==='disconnect'){
  return out+'<p>Stop automatic sync on this browser? Both the cloud save and this device’s progress will stay available.</p>'+button('stop','Disconnect this device','primary')+button('cancel','Cancel')
 }
 if(confirm==='push'||confirm==='pull'){
  const push=confirm==='push';
  return out+'<p>'+(push?'Use this device’s progress for your account? The previous cloud version stays in history.':
   pick?'Restore this older copy here? Sync will turn off so you can check your progress before sharing it.':'Replace this device’s progress with the cloud copy? The original stays in Save &amp; recovery.')+'</p>'+
   slip(push?'Keep this device':pick?'Earlier cloud copy':'Keep cloud',push?s:copy.save,push?'Save to account':clock(copy.savedAt))+
   button('yes',push?'Use this device':'Restore on this device','primary')+button('cancel','Cancel')
 }
 out+='<p role="status">'+notes[stage]+'</p>';
 if(working)return out+'<div class="sync-busy"></div>';
 out+=slip('This device',s,s.journey?.turn&&s.journey.status==='playing'?fmt(s.journey.moves)+' moves left on level '+fmt(s.journey.level):'Saved in this browser');
 if(signed){
  out+=slip(pick?'Earlier cloud copy':'Cloud',copy.save,copy.save?clock(copy.savedAt)+' · Copy '+fmt(copy.revision):'');
  if(pick)out+=button('pull','Restore this earlier copy','primary')+button('inspect','Back to latest');
  else if(!head.save)out+=button('push','Turn on automatic sync','primary');
  else if(stage!=='synced')out+=button('pull','Use cloud progress','primary')+button('push','Use this device');
  else out+=button('sync','Sync now','primary');
  if(!pick&&head.revision>1){
   out+='<h3>Earlier copies</h3><div class="sync-history">';
   for(let i=1;i<=2&&head.revision>i;i++)out+=button('history','Review '+(i===1?'previous':'older')+' save','secondary',head.revision-i);
   out+='</div>'
  }
 }else out+=button('inspect',stage==='off'?'Check my cloud save':'Check again','primary');
 out+='<p class="sync-foot">Sync keeps your last three campaign saves with this account. Practice boards and test notes stay here. GitHub Pages uses separate saves.</p>';
 if(linked)out+=button('disconnect','Disconnect this device','text-btn');
 return out+'<button class="secondary" data-action="saves">Save &amp; recovery</button>'
}

/* ---- The public game: a save code instead of an account ---- */
const said={...notes,
 off:'',synced:'Your game is backed up. It saves again by itself as you play.',
 login:'Enter your save code to reach your cloud save.',account:'This code belongs to a different game. Turn cloud saves off here, then enter the right code.',
 offline:'Can’t reach cloud saves right now. Keep playing. Your game is safe here and will back up later.',
 conflict:'This device and the cloud have different progress. Choose the one to keep.',
 compare:'Choose the one to keep.',
};
// The same, for a player in the grown-up's account.
const home={synced:'This game is saved in the family’s account. It saves again by itself.',login:'Ask your grown-up to sign in again. Until then this game is safe on this device.',account:'This player is no longer in the family’s account. The game stays on this device.'};
const keepsake=code=>'<section class="sh-box sync-code"><h3>Your save code</h3><output aria-label="Save code">'+code.split('-').map(x=>'<span>'+x+'</span>').join('<i>-</i>')+'</output>'+
 '<p>Keep this somewhere safe. It’s the only way to get your game back on another phone, or if this browser loses it. Anyone with it can open your save.</p>'+
 '<div class="sh-pair">'+button('copy','Copy code')+button('share','Send to myself')+'</div></section>';
export function codeScreen(v,s,confirm='',{code=null,entry=false,note='',family=false}={}){
 const {stage,head,pick,linked,working}=v,copy=pick||head,signed=!!head&&['conflict','compare','synced'].includes(stage);
 if(family){code=null;entry=false;note=note||home[stage]||''}
 const out=tag+'<h2>Cloud saves</h2>',foot='<button class="text-btn" data-action="settings">Back to Settings</button>';
 if(working)return out+'<p role="status">'+notes.checking+'</p><div class="sync-busy"></div>';
 if(confirm==='disconnect')return out+'<p>Stop backing up from this device? Your game stays here, and the cloud copy stays too. Keep your code if you may want it again.</p>'+keepsake(code)+button('stop','Turn off on this device','primary')+button('cancel','Cancel');
 if(confirm==='erase')return out+'<p>Delete your cloud save and its code? Your game stays on this device, but no other device will be able to load it.</p>'+button('wipe','Delete cloud save','dangerbtn')+button('cancel','Cancel');
 if(confirm==='push'||confirm==='pull'){
  const push=confirm==='push';
  return out+'<p>'+(push?'Keep this device’s game? It replaces the latest cloud save.':pick?'Load this older copy? Cloud saves turn off so you can check it first.':'Load the cloud save? It replaces the game on this device. A copy of this one stays in Save &amp; recovery.')+'</p>'+
   slip(push?'This device':pick?'Earlier cloud copy':'Cloud',push?s:copy.save,push?'Kept and backed up':clock(copy.savedAt))+button('yes',push?'Keep this device':'Load it here','primary')+button('cancel','Cancel')
 }
 if(entry)return out+'<p>'+(note||'Enter the code from your other device.')+'</p><label class="sync-entry-code"><span>Save code</span><input id="saveCode" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="40" placeholder="ABCDE-12345-…"></label>'+button('use','Find my game','primary')+button('back','Cancel');
 if(!linked&&!signed&&!code&&!family)return out+'<p role="status">'+(note||'Your game is only on this device. Back it up so a lost phone or a cleared browser can’t erase it. Free, with no account or email.')+'</p>'+button('start','Turn on cloud saves','primary')+button('enter','I have a save code')+foot;
 let body=(note||said[stage])?'<p role="status">'+(note||said[stage])+'</p>':'';
 const choosing=signed&&stage!=='synced';
 if(choosing){
  body+=slip('This device',s,'Playing here now')+slip(pick?'Earlier cloud copy':'Cloud',copy.save,copy.save?clock(copy.savedAt):'');
  if(pick)body+=button('pull','Load this earlier copy','primary')+button('inspect','Back to latest');
  else if(!head.save)body+=button('push','Turn on cloud saves','primary');
  else body+=button('pull','Use the cloud save','primary')+button('push','Keep this device')
 }else body+=linked?button('sync','Back up now','primary'):button('inspect','Check my cloud save','primary');
 if(code&&!choosing)body+=keepsake(code);
 if(signed&&!pick&&head.revision>1){
  body+='<h3>Earlier copies</h3><div class="sync-history">';
  for(let i=1;i<=2&&head.revision>i;i++)body+=button('history',i===1?'One before':'Two before','secondary',head.revision-i);
  body+='</div>'
 }
 if(!linked&&!family)body+=button('enter','Use a different code');
 if(family&&['login','account'].includes(stage))body+='<button class="secondary" data-action="fam">For grown-ups</button>';
 return out+body+(linked&&!family?button('disconnect','Turn off on this device','text-btn'):'')+(code&&!choosing?button('erase','Delete cloud save','text-btn'):'')+foot
}
// Shown once on Home, after a player has something worth losing.
export const safeCard=s=>tag+'<h2>Back up your game</h2><p>You’re on level '+fmt(s.highest)+', and it’s saved only on this device. Turn on cloud saves and you can get it back on any phone. It’s free, with no account or email.</p><button class="primary" data-action="cloud-begin">Turn on cloud saves</button><button class="secondary" data-action="close">Not now</button>';
