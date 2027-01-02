// Who sees the first questions, when, and what happens next. The wording is in age-ui.mjs, the rules in age.mjs.
//   offer({fresh})     by itself: a new player before the first level, everybody else once, on the map.
//   need(what,then)    before a friend's link or a save code. Runs `then` at once if the player may.
//   erase(then)        before a game is wiped or replaced. Asks every time: one sum opens one door, not all later ones.
//   known(then)        before an email sign-in: makes sure there is an answer, and the caller looks at it.
//   about()            from Settings.
import {askAge,askAgree,askGrownUp,askSum,askAbout,createPad,keyFor} from './age-ui.mjs';
import {newSum} from './gate.mjs';
const WHY={cloud:'A cloud save keeps a copy of this game on a computer far away. It holds the game and no name.',
 share:'This makes a link with a level and a score in it, to send to somebody you know.',
 erase:'This wipes or replaces a whole game.',
 change:'The age group decides what is switched on.'};
// `other()` gives the way to the other players, if there are any.
// `box` is the dialog layer. `play` starts the first level. `answered` hears about a new age group.
export function createDoor({age,box,modal,close,pip,play,answered,other=null,say=()=>{}}){
 let step='',fresh=false,pad=null,sum=null,next=null,held=null,why='';
 const label=()=>fresh?'Play':'Carry on';
 function show(name,markup){
  step=name;modal(markup,!fresh,'age-dialog');
  const body=box.querySelector('.ag');pad=body.querySelector('.ag-pad')?createPad(body):null;
  // The title first, so a screen reader starts there and Enter cannot press a number by accident.
  const h=body.querySelector('h2');h.tabIndex=-1;h.focus({preventScroll:true});
 }
 function begin(){
  // What was open underneath comes back as it was: a result sheet, or Settings.
  if(!step&&!box.hidden&&box.childNodes.length){held=[...box.childNodes];box.replaceChildren()}
 }
 function leave(then){
  step='';pad=sum=null;fresh=false;const back=held;held=null;next=null;
  if(back){box.replaceChildren(...back);box.querySelector('button')?.focus({preventScroll:true})}else close();
  then?.()
 }
 const question=()=>show('age',askAge(pip(),fresh&&!!other?.()));
 const agreement=()=>age.ageGroup()==='child'?show('grownup',askGrownUp(pip(),fresh?'Play anyway':'Carry on')):show('agree',askAgree(pip(),label()));
 const grownUps=(reason,then)=>{why=reason;next=then;sum=newSum();show('sum',askSum(pip(),sum,WHY[reason]))};
 // After the last question: on to the level, or to what was asked for.
 function done(){
  age.meet();const first=fresh,then=next;
  if(first)return leave(play);
  leave(then)
 }
 function offer(o={}){
  if(!box.hidden||step)return false;
  const due=age.due(o);if(!due)return false;
  fresh=!!o.fresh;if(!fresh||due==='grownup')age.meet();
  if(due==='age')question();else agreement();
  return true
 }
 function need(what,then){
  const may=()=>what==='cloud'?age.mayUseCloud():age.mayShare();
  if(may())return then();
  begin();
  const again=()=>may()?then():age.ageGroup()==='child'?need(what,then):null;
  if(!age.ageGroup()){next=again;question();return}
  grownUps(what,then)
 }
 const erase=then=>{begin();grownUps('erase',then)};
 // Only the age, for somebody who has not been asked. `then` runs whatever the answer is.
 function known(then){if(age.ageGroup())return then();begin();next=then;question()}
 function about(){begin();show('about',askAbout(pip(),age.ageGroup(),{agreed:!!age.agreed(),open:!!age.ageGroup()&&!age.current(),fixed:age.fixed}))}
 const change=()=>{if(age.ageGroup()==='grown'||!age.ageGroup()){next=null;question()}else grownUps('change',null)};
 function act(id){
  if(!step)return;
  if(/^(?:n\d|back)$/.test(id))return pad?.press(id);
  if(id==='age'&&step==='age'){const n=pad.age();if(n===null)return;age.answer(n);answered(age.ageGroup());return age.approved?agreement():done()}
  if(id==='other'&&step==='age'){const go=other();return leave(go)}
  if(id==='agree'&&step==='agree'){age.agree();return done()}
  if(id==='adult'&&step==='grownup'){age.agree('adult');return done()}
  if(id==='later'&&step==='grownup'){next=null;return done()}
  if(id==='sum'&&step==='sum'){
   if(pad.value!==sum.answer){sum=newSum();const text=box.querySelector('.ag-big');text.textContent='What is '+sum.text+'?';return pad.clear('Not quite. Here is another one.')}
   if(why==='change'){next=null;return question()}
   const then=next;age.open(why);return leave(then)
  }
  if(id==='change'&&step==='about')return change();
  if(id==='finish'&&step==='about')return agreement()
 }
 // True when a sheet of ours was up. A new player cannot close it: the first level is one tap further.
 function dismiss(){if(!step)return false;if(!fresh)leave();return true}
 function key(e){
  if(!step||!pad||e.defaultPrevented)return false;
  const k=keyFor(e);
  if(k){e.preventDefault();pad.press(k);return true}
  if(e.key==='Enter'&&!e.target.closest?.('button,a')){e.preventDefault();act(step);return true}
  return false
 }
 return {offer,need,erase,known,about,act,dismiss,key,get open(){return !!step}}
}
