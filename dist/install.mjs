// Cache readiness belongs to app.checkOffline(). Neither a cached response nor a
// dismissed prompt tells us whether the game is installed. Never persist those
// transient signals to a player save, and never prompt without a tap.
const win=globalThis.window;
const nav=win?.navigator||{};
const portable=()=>!!win?.DOMTFiles;
const standalone=()=>!!nav.standalone||!!win?.matchMedia?.('(display-mode: standalone)')?.matches;
const platform=()=>{
 const ua=nav.userAgent||'';
 if(/iPhone|iPad|iPod/.test(ua)||(/Mac/.test(ua)&&nav.maxTouchPoints>1))return 'ios';
 if(/Android/.test(ua))return 'android';
 return 'desktop'
};
// Open in an iPhone or iPad browser, not from the Home Screen.
export const iosTab=()=>!portable()&&platform()==='ios'&&!standalone();
let deferred=null,installing=false,installed=false,outcome='';
let persistence='',requesting=false;
const available=()=>!portable()&&!!win?.isSecureContext;
const active=()=>installed||standalone();
function storage(){
 try{return available()&&nav.storage?.persist?nav.storage:null}catch{return null}
}
const caption=()=>active()?'App &amp; offline play':'Install game';
function update(){
 const doc=win?.document;
 if(!doc)return;
 // A delayed Chrome event can arrive while the install sheet is open.
 // Replace only its controls, preserving the download meter and modal focus.
 for(const el of doc.querySelectorAll('[data-install-label]'))el.innerHTML=caption();
 const group=doc.querySelector('[data-install-options]');
 if(group)group.innerHTML=options();
}
if(available()){
 win.addEventListener('beforeinstallprompt',event=>{
  if(typeof event.prompt!=='function'||standalone())return;
  event.preventDefault();
  deferred=event;installed=false;outcome='';update();
 });
 win.addEventListener('appinstalled',()=>{
  deferred=null;installed=true;outcome='';update();
 });
}
export function installLink(){
 if(portable())return '';
 return '<button type="button" class="domt-install-link" data-action="install"><span class="di-icon" aria-hidden="true"></span>'+
 '<span data-install-label>'+caption()+'</span><span aria-hidden="true">›</span></button>'
}

const guides={
 ios:['iPhone or iPad · Safari',[
  'Open this game in <b>Safari</b>. Tap <b>Share</b> in the toolbar or under <b>More</b>.',
  'Choose <b>Add to Home Screen</b>. If it’s missing, check <b>Edit Actions</b>.',
  'Keep <b>Open as Web App</b> on if shown. Tap <b>Add</b>.'
 ]],
 android:['Android · Chrome',[
  'Open the game in <b>Chrome</b>. Tap <b>⋮</b> beside the address bar.',
  'Tap <b>Install and create shortcut</b> or <b>Add to Home screen</b>.',
  'Choose <b>Install</b> when offered. A shortcut may open in a browser tab.'
 ]],
 desktop:['Computer',[
  'In Chrome, open <b>⋮</b>, then <b>Cast, save, and share</b> and <b>Install page as app</b>.',
  'In Safari on Mac, choose <b>Share</b>, then <b>Add to Dock</b>.'
 ]]
};
function guide(id,open=false){
 const [name,steps]=guides[id];
 return '<details'+(open?' open':'')+'><summary>'+name+'</summary><'+(id==='desktop'?'ul':'ol')+'>'+
 steps.map(line=>'<li>'+line+'</li>').join('')+(id==='desktop'?'</ul>':'</ol>')+'</details>'
}
function options(){
 if(portable())return '<p>To install the app, open the online game link in a browser.</p>';
 if(active())return '<p class="di-status" role="status">✓ '+(standalone()?'You’re playing in the app.':'Installed. Open the game from your device’s apps.')+'</p>';
 if(!available())return '<p>Open the game’s HTTPS link directly in a regular browser to install it.</p>';
 if(installing)return '<p class="di-status" role="status">Check the browser prompt to continue.</p>';
 if(outcome==='accepted')return '<p class="di-status" role="status">Install requested. Look for the game icon on your device.</p>';
 const target=platform(),other=Object.keys(guides).filter(id=>id!==target);
 return (deferred?'<button class="primary" data-action="install-now">Install game</button>':
  outcome?'<p role="status">'+(outcome==='dismissed'?'Installation dismissed.':'Install prompt unavailable.')+' You can use the browser menu later.</p>':'')+
  guide(target,!deferred)+'<details class="di-others"><summary>Other devices</summary>'+other.map(id=>guide(id)).join('')+'</details>'
}
function protection(){
 if(!storage())return '';
 if(persistence==='granted')return '<p role="status">Persistent storage is on. Clearing browser data can still erase local progress.</p>';
 if(persistence==='denied')return '<p role="status">Your browser kept its default storage policy. Keep a downloaded save as a backup.</p>';
 return '<p>Optional storage protection asks this browser to keep local data when space runs low.</p>'+
 '<button class="secondary" data-action="install-persist" '+(requesting?'disabled':'')+'>'+(requesting?'Checking storage…':'Protect local data')+'</button>'
}
async function readProtection(){
 if(persistence||requesting)return;
 try{
  if(await storage()?.persisted?.()){
   persistence='granted';
   const group=win?.document?.querySelector('[data-install-protection]');
   if(group)group.innerHTML=protection()
  }
 }catch{/* Storage may be blocked. The backup link still works. */}
}
export function installSheet(s){
 const level=Number.isSafeInteger(s?.highest)?s.highest:1;
 readProtection();
 return '<section class="domt-install"><header><span aria-hidden="true" class="di-icon"></span><div>'+
 '<small>Settings</small><h2>Game app</h2></div></header>'+
 '<article><strong>Keep level '+level+'</strong><p>Download a save before switching apps. The Home Screen app can have its own storage. If progress is missing, import your save there.</p>'+
 '<button class="secondary" data-action="saves">Save &amp; recovery</button></article>'+
 '<div data-install-options>'+options()+'</div>'+
 '<h3>Offline play</h3><p id="offlineStatus" role="status">Checking local copy…</p>'+
 '<button id="offlineRetry" style="display:none" hidden class="secondary" data-action="retry-offline">Retry download</button>'+
 '<div data-install-protection>'+protection()+'</div>'+
 '<button class="text-btn" data-action="close">Done</button></section>'
}
// An install prompt is single-use. Call prompt synchronously in the click
// handler, with no await before it, so the browser retains user activation.
export async function promptInstall(refresh=update){
 if(installing||!deferred||active()||!available())return;
 const event=deferred;
 deferred=null;installing=true;
 try{
  const choice=await event.prompt()||await event.userChoice;
  outcome=choice?.outcome==='accepted'?'accepted':'dismissed'
 }catch{outcome='unavailable'}
 finally{installing=false;refresh()}
}
export async function requestPersistence(refresh=()=>{}){
 const store=storage();
 if(!store||requesting||persistence)return;
 requesting=true;
 try{persistence=await store.persist()?'granted':'denied'}
 catch{persistence='denied'}
 finally{requesting=false;refresh()}
}
