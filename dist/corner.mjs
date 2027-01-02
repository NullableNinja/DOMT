// The grown-ups' corner in Settings, and Pip's reminder that the picked time is over. What is counted, and how,
// is in playtime.mjs. The sum is in gate.mjs.
import {LIMITS,MORE} from './playtime.mjs';
import {createGate} from './gate.mjs';
const TIMES={15:'15 minutes',30:'half hour',45:'45 minutes',60:'hour',90:'hour and a half'};
const PLACE={0:'Off',15:'15 min',30:'30 min',45:'45 min',60:'1 hour',90:'1½ hours'};
export const restWords=v=>(v.extra?'That was '+MORE+' more minutes.':'That’s the '+TIMES[v.limit]+' you picked.')+' Good place to stop.';
// Two buttons of one size. No cross, no third way, and nothing else on it.
export const restCard=(v,pip)=>'<div class="gr-rest" data-rest><div class="gr-pip" aria-hidden="true">'+pip+'</div><h2>'+restWords(v)+'</h2><div class="gr-two"><button data-action="gr-stop">Stop for today</button><button data-action="gr-more">'+MORE+' more minutes</button></div></div>';
// The quiet end of the day. It covers everything, offers nothing, and a tap anywhere opens the map.
export const endCard=pip=>'<button class="gr-end" data-action="gr-map"><span class="gr-moon" aria-hidden="true"></span><span class="gr-pip" aria-hidden="true">'+pip+'</span><b>All saved. See you next time.</b><small>Tap to see the map</small></button>';
const toggle=(name,small,action,on,off=false)=>'<div class="setting'+(off?' off':'')+'"><span>'+name+'<small>'+small+'</small></span><button class="toggle" role="switch" aria-label="'+name+'" aria-checked="'+on+'" data-action="'+action+'" '+(off?'disabled':'')+'>'+(on?'On':'Off')+'</button></div>';
const minutes=n=>{const m=Math.floor(n/60);return m+(m===1?' minute':' minutes')};
// With two or more players their faces stand first, and everything below belongs to the one who is picked.
// who: [{id,name,face,group}], name and face as markup. One player alone sees no faces and no name.
const faces=(who,id)=>'<div class="gr-who n'+who.length+'" role="group" aria-label="Whose settings">'+who.map(p=>'<button data-action="gr-who" data-id="'+p.id+'" aria-pressed="'+(p.id===id)+'"><i aria-hidden="true">'+p.face+'</i><b>'+p.name+'</b></button>').join('')+'</div>';
// A grown-up comes for a child: the first one under 13, or else under 16. Anybody else starts with themselves.
export const firstFor=(who,me,grown)=>(grown&&['child','teen'].map(g=>who.find(p=>p.group===g)).find(Boolean)||{id:me}).id;
export const cornerCard=(v,who=[],id='',child=false)=>'<h2>Grown-ups’ corner</h2>'+(who.length>1?faces(who,id):'')+'<section class="sh-box gr-time"><h3 id="grTime">'+(who.length>1?'Play time for '+who.find(p=>p.id===id).name+' <small>a day</small>':'Play time a day')+'</h3><div class="gr-limits" role="group" aria-labelledby="grTime">'+LIMITS.map(n=>'<button data-action="gr-limit" data-id="'+n+'" aria-pressed="'+(v.limit===n)+'">'+PLACE[n]+'</button>').join('')+'</div>'+
 '<p>'+(v.limit?'Played today: <b>'+minutes(v.used)+'</b>. Pip says when it is time, between two levels.':'Pick a time and Pip says when it is over, between two levels.')+'</p></section>'+
 '<section class="settings-panel sh-box">'+toggle('Ask a grown-up to go on','More minutes need a sum like the one just now.','gr-ask',v.ask,!v.limit)+toggle('Lock Reset progress',child?'Always on under 13: starting over, loading another save, removing a player.':'Starting over, loading another save or removing a player needs the sum too.','gr-lock',child||v.lock,child)+'</section>'+
 '<p class="gr-note">Kept on this device only.</p><button class="primary sh-stick" data-action="close">Done</button>';

export function createCorner({time,modal,close,pip,home,grown=()=>false,group=()=>'',who=()=>[],me='',timeOf=()=>time,gate=createGate({modal,grown}),now=()=>performance.now()}){
 let go=null,inside=false,picked=me,resting=false,ended=0;
 // The one who plays keeps the clock that is running. Somebody else's record is opened beside it, and only that.
 const theirs=()=>picked===me?time:timeOf(picked);
 const corner=(focus='')=>{
  const list=who(),top=focus&&document.querySelector('#modal .gr-dialog')?.scrollTop;inside=true;
  if(!list.some(p=>p.id===picked))picked=me; // Removed in another tab.
  modal(cornerCard(theirs().view(),list,picked,(list.find(p=>p.id===picked)||{group:group()}).group==='child'),true,'settings-dialog gr-dialog');
  if(focus){document.querySelector('#modal '+focus)?.focus({preventScroll:true});const d=document.querySelector('#modal .gr-dialog');if(d)d.scrollTop=top}
 };
 const rest=()=>modal(restCard(time.view(),pip()),false,'gr-dialog gr-resting');
 const more=()=>{time.more();resting=false;const f=go;go=null;close();f?.()};
 if(globalThis.document){
  for(const k of ['pointerdown','keydown','wheel'])document.addEventListener(k,()=>time.touch(),{passive:true,capture:true});
  setInterval(()=>time.tick(),5000);document.addEventListener('visibilitychange',()=>time.tick());
 }
 return {
  // Between two boards. True when the reminder is up, and then `f` runs if somebody goes on.
  rest(f){if(!time.due())return false;go=f;rest();return true},
  // Whether wiping or replacing this game needs a grown-up. Somebody of 16 has nothing to ask, as everywhere here.
  get locked(){return group()==='child'||time.view().lock&&!grown()},
  // Stopped for today: nothing calls for attention any more until somebody plays again.
  get resting(){return resting&&time.due()},
  act(a,data){
   if(!a.startsWith('gr-'))return false;
   const v=time.view();
   if(a==='gr-open')gate.ask(()=>{picked=firstFor(who(),me,grown());corner()},{back:'settings',own:true});
   else if(a==='gr-stop'){resting=true;go=null;close();home();ended=now();modal(endCard(pip()),false,'dk-dialog full gr-full')}
   // The second half of a double tap is no wish to see the map.
   else if(a==='gr-map'){if(now()-ended>600)close()}
   else if(a==='gr-more')v.ask?gate.ask(more,{back:'gr-back'}):more();
   else if(a==='gr-back')rest();
   else if(!inside||!document.querySelector('#modal .gr-limits'))return true;
   else if(a==='gr-who'){picked=data.id;corner('.gr-who [data-id="'+data.id+'"]')}
   else if(a==='gr-limit'){theirs().setLimit(+data.id);corner('.gr-limits [data-id="'+data.id+'"]')}
   else if(a==='gr-ask'||a==='gr-lock'){const k=a.slice(3),t=theirs();t.set(k,!t.view()[k]);corner('[data-action="'+a+'"]')}
   return true;
  }
 };
}
