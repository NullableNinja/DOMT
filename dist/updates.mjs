// A new version, from "downloaded" to "on screen". docs/updates.md tells the whole way.
//   A start or a refresh:  the worker itself sees to it, before the game has loaded anything. See make-worker.mjs.
//   While somebody plays:  a note on the map and a line beside the version number. Nothing happens without a press.
//   Other open tabs:       they keep the files of their own release, which the new worker leaves in place for them,
//                          and load again when nobody looks at them and they lie on the map. Saved first.
export const HOUR=3600000,WAIT=6000;
const PLACES=['map','play','events','hq','things','companions','pets'],NOTE='domt-back',FOLLOWED='domt-followed';
const label=(()=>{try{return new URL(import.meta.url).searchParams.get('v')||''}catch{return ''}})();

// Which release is this worker? null: it does not understand the question, so it cannot be told to take over either.
export const ask=(worker,ms=2500)=>new Promise(done=>{
 const c=new MessageChannel(),end=x=>{clearTimeout(t);c.port1.close();done(x)},t=setTimeout(end,ms,null);
 c.port1.onmessage=e=>end(typeof e.data==='string'?e.data:null);
 try{worker.postMessage({domt:'build'},[c.port2])}catch{end(null)}
});

// keep(): save now. False when the game could not be saved; then nobody is sent anywhere.
// quiet(): the map, nothing open, nothing moving. place(): where the player is. changed(): tell the screen.
export function createUpdates({sw,keep,quiet,place,changed=()=>{},mine=label,doc=globalThis.document,reload=()=>location.reload(),now=Date.now,store=globalThis.sessionStorage,online=()=>globalThis.navigator?.onLine!==false}){
 let reg=null,state='',going=false,last=0;
 const set=s=>{if(s!==state){state=s;changed(s)}};
 const note=()=>{try{store.setItem(NOTE,JSON.stringify({...place(),from:mine,t:now()}))}catch{}};
 async function look(){
  const w=reg?.waiting;
  if(!w){if(state!=='behind')set('');return}
  const build=await ask(w);
  if(reg.waiting!==w||going)return;
  // The page is that release already, because it was loaded past the worker. Nothing on the screen changes.
  if(build&&build===mine){w.postMessage({domt:'take-over'});return}
  if(state!=='behind'&&sw.controller)set(build?'ready':'deaf');
 }
 // Another tab let the new version in.
 async function moved(){
  if(going||!sw.controller)return;
  const build=await ask(sw.controller);
  if(going||!build)return;
  if(build===mine){state==='behind'||look();return}
  set('behind');follow(build);
 }
 let to='';
 function follow(build=to){
  to=build;
  if(state!=='behind'||going||!doc.hidden||!quiet())return;
  // Once for each release. If it did not help, the note on the map stays.
  try{if(store.getItem(FOLLOWED)===to||!keep())return;store.setItem(FOLLOWED,to)}catch{return}
  going=true;note();reload();
 }
 function pulse(){
  if(!reg||doc.hidden||!online()||now()-last<HOUR)return;
  last=now();Promise.resolve(reg.update()).catch(()=>{});
 }
 sw?.addEventListener('controllerchange',moved);
 doc?.addEventListener('visibilitychange',()=>doc.hidden?follow():pulse());
 return {
  get state(){return state},
  get ready(){return state==='ready'||state==='behind'},
  on(r){
   reg=r;last=now();
   const watch=()=>{const w=r.installing;w?.addEventListener('statechange',()=>{if(w.state==='installed'||w.state==='redundant')look()})};
   r.addEventListener('updatefound',watch);watch();look();
   // The files of older releases are thrown away once no other tab can need them.
   sw.controller?.postMessage({domt:'alone'});
  },
  pulse,
  // False: not saved, so nothing happened.
  async press(){
   if(going)return true;
   if(!keep())return false;
   going=true;note();
   const w=reg?.waiting;
   if(w)await new Promise(done=>{sw.addEventListener('controllerchange',done,{once:true});setTimeout(done,WAIT);w.postMessage({domt:'take-over'})});
   reload();return true;
  },
  // After the page has loaded again: where the player was, for one minute and once.
  back(){
   let x=null;try{x=JSON.parse(store.getItem(NOTE));store.removeItem(NOTE)}catch{}
   if(!x||!PLACES.includes(x.tab)||!(now()-x.t>=0&&now()-x.t<60000))return null;
   return {tab:x.tab,world:Number.isInteger(x.world)&&x.world>=0?x.world:null,updated:typeof x.from==='string'&&x.from!==mine};
  }
 };
}

const sheet='<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#cdb787" d="M9 8h22l9 9v25H9z"/><path fill="#fff6e2" d="M8 5h22l10 10v24H8z"/><path fill="#ecd9b0" d="M30 5v10h10z"/><path fill="none" stroke="#1fa39a" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round" d="M24 15v15m-7-6 7 7 7-7"/></svg>';
// It takes the place of the one prompt on the map, so nothing is added. The prompt is back after the update.
export function mapNote(root){
 const slot=root?.querySelector('.hm:not(.fresh) .hm-slot');
 if(!slot||slot.querySelector('.up-note')||slot.querySelector('.bm'))return;
 slot.querySelector('.hm-due')?.remove();
 slot.insertAdjacentHTML('beforeend','<button class="hm-due up-note" data-action="update"><span class="art" aria-hidden="true">'+sheet+'</span><span><b>New version ready</b><em>Update</em></span></button>');
}
export const settingsRow=on=>on?'<div class="setting up-row"><span>New version ready<small>Saves your game, then opens it.</small></span><button class="secondary" data-action="update">Update</button></div>':'';
