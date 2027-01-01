// Strings in the remote save never enter the UI. Only validated numbers,
// timestamps, and the game's own labels appear on the comparison slips.
const fmt=n=>Number(n||0).toLocaleString();
const clock=ms=>new Date(ms).toLocaleString(undefined,{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'});
const button=(a,t,cls='secondary',n='')=>'<button class="'+cls+'" data-action="cloud-'+a+'" data-id="'+n+'">'+t+'</button>';
const tag='<span class="sync-crest" aria-hidden="true"><svg viewBox="0 0 94 60"><path fill="#fff3cf" d="M21 48C0 48 0 23 18 21Q20 7 35 11C49-9 76 6 74 23C93 22 96 48 76 48Z"/><path fill="#e6ad55" d="M21 48 75 29 58 57 48 49 38 55 37 48Z"/><path fill="#a74c39" d="M38 55 45 46 75 29 48 49Z"/><path fill="#e67045" d="M45 46 75 29 59 57Z"/><path fill="#ffd677" d="M21 48 75 29 37 48Z"/></svg></span>';
const slip=(name,s,detail)=>'<div class="sync-slip"><span>'+name+'</span>'+(s?
 '<strong>Level '+fmt(s.highest)+'</strong><b>'+fmt(s.coins)+' coins &nbsp;·&nbsp; '+fmt(Object.values(s.stars).reduce((sum,n)=>sum+n,0))+' stars</b>'+
 '<small>'+fmt(s.streak)+' wins in a row &nbsp;·&nbsp; '+fmt(Object.keys(s.stamps||{}).length)+' stamps</small>'+
 (s.benefits?'<small>'+fmt(s.benefits.gold.reduce((n,c)=>n+c,0))+' gold pieces · '+fmt(Object.values(s.benefits.staff.field).reduce((n,c)=>n+c,0))+' trips'+(s.benefits.staff.trip?' · Courier away':'')+'</small>':'')+'<small>'+detail+'</small>':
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
