// The grown-ups' corner in Settings, and Pip's reminder that the picked time is over. What is counted, and how,
// is in playtime.mjs. The gate is a sum, not a password: it keeps small children out and nobody can forget it.
import {LIMITS,MORE} from './playtime.mjs';
const TIMES={15:'15 minutes',30:'half hour',45:'45 minutes',60:'hour',90:'hour and a half'};
const PLACE={0:'Off',15:'15 min',30:'30 min',45:'45 min',60:'1 hour',90:'1½ hours'};
export const restWords=v=>(v.extra?'That was '+MORE+' more minutes.':'That’s the '+TIMES[v.limit]+' you picked.')+' Good place to stop.';
// Two buttons of one size. No cross, no third way, and nothing else on it.
export const restCard=(v,pip)=>'<div class="gr-rest" data-rest><div class="gr-pip" aria-hidden="true">'+pip+'</div><h2>'+restWords(v)+'</h2><div class="gr-two"><button data-action="gr-stop">Stop for today</button><button data-action="gr-more">'+MORE+' more minutes</button></div></div>';
export const gateCard=(a,b,{wrong=false,back='settings'}={})=>'<form class="gr-gate" data-gate><h2>For grown-ups</h2><label for="grSum">'+(wrong?'Not quite. Try this one: what':'What')+' is '+a+' × '+b+'?</label><input id="grSum" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="4" autocomplete="off" aria-label="'+a+' times '+b+'"><button class="primary" type="submit">Go on</button><button class="secondary" type="button" data-action="'+back+'">Back</button></form>';
const toggle=(name,small,action,on,off=false)=>'<div class="setting'+(off?' off':'')+'"><span>'+name+'<small>'+small+'</small></span><button class="toggle" role="switch" aria-label="'+name+'" aria-checked="'+on+'" data-action="'+action+'" '+(off?'disabled':'')+'>'+(on?'On':'Off')+'</button></div>';
const minutes=n=>{const m=Math.floor(n/60);return m+(m===1?' minute':' minutes')};
export const cornerCard=v=>'<h2>Grown-ups’ corner</h2><section class="sh-box gr-time"><h3 id="grTime">Play time a day</h3><div class="gr-limits" role="group" aria-labelledby="grTime">'+LIMITS.map(n=>'<button data-action="gr-limit" data-id="'+n+'" aria-pressed="'+(v.limit===n)+'">'+PLACE[n]+'</button>').join('')+'</div>'+
 '<p>'+(v.limit?'Played today: <b>'+minutes(v.used)+'</b>. Pip says when it is time, between two levels.':'Pick a time and Pip says when it is over, between two levels.')+'</p></section>'+
 '<section class="settings-panel sh-box">'+toggle('Ask a grown-up to go on','More minutes need a sum like the one just now.','gr-ask',v.ask,!v.limit)+toggle('Lock Reset progress','Starting over needs the sum too.','gr-lock',v.lock)+'</section>'+
 '<p class="gr-note">Kept on this device only.</p><button class="primary sh-stick" data-action="close">Done</button>';

export function createCorner({time,modal,close,pip,home,settings,reset,dice=Math.random}){
 let sum=null,then=null,go=null,inside=false,resting=false;
 const draw=(wrong,back)=>{const n=(lo,hi)=>lo+Math.floor(dice()*(hi-lo+1)),a=n(6,9),b=n(12,19);sum={right:a*b,back};modal(gateCard(a,b,{wrong,back}),false,'gr-dialog');document.getElementById('grSum')?.focus()};
 const gate=(f,back)=>{then=f;draw(false,back)};
 const corner=(focus='')=>{inside=true;modal(cornerCard(time.view()),true,'settings-dialog gr-dialog');if(focus)document.querySelector('#modal '+focus)?.focus({preventScroll:true})};
 const rest=()=>modal(restCard(time.view(),pip()),false,'gr-dialog gr-resting');
 const more=()=>{time.more();resting=false;const f=go;go=null;close();f?.()};
 if(globalThis.document){
  document.addEventListener('submit',e=>{
   if(!e.target.matches('[data-gate]'))return;
   e.preventDefault();if(!sum)return;
   const said=document.getElementById('grSum').value.trim();if(!said)return;
   if(Number(said)!==sum.right)return draw(true,sum.back);
   const f=then;sum=then=null;f?.();
  });
  for(const k of ['pointerdown','keydown','wheel'])document.addEventListener(k,()=>time.touch(),{passive:true,capture:true});
  setInterval(()=>time.tick(),5000);document.addEventListener('visibilitychange',()=>time.tick());
 }
 return {
  // Between two boards. True when the reminder is up, and then `f` runs if somebody goes on.
  rest(f){if(!time.due())return false;go=f;rest();return true},
  // Stopped for today: nothing calls for attention any more until somebody plays again.
  get resting(){return resting&&time.due()},
  act(a,data){
   if(!a.startsWith('gr-')&&a!=='reset-confirm')return false;
   const v=time.view();
   if(a==='reset-confirm'){if(!v.lock)return false;gate(reset,'settings');return true}
   if(a==='gr-open')gate(corner,'settings');
   else if(a==='gr-stop'){resting=true;go=null;close();home()}
   else if(a==='gr-more')v.ask?gate(more,'gr-back'):more();
   else if(a==='gr-back')rest();
   else if(!inside||!document.querySelector('#modal .gr-limits'))return true;
   else if(a==='gr-limit'){time.setLimit(+data.id);corner('[data-id="'+data.id+'"]')}
   else if(a==='gr-ask'||a==='gr-lock'){const k=a.slice(3);time.set(k,!v[k]);corner('[data-action="'+a+'"]')}
   return true;
  }
 };
}
