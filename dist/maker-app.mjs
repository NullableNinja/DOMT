// The drafting table at work: pages, hands, the gauge, playing a drawn level and sending it.
// The markup is in maker-ui.mjs, what a level may be in maker.mjs, the shelf in maker-store.mjs.
import {writeLevel,readLevel,readMade,isNewer,madeLink,readCard,titleOf,FIRST,SECOND} from './maker-code.mjs';
import {madeBoard,missing,paint,setJob,setMoves,setColors,setSheet,surprise,newDraft} from './maker.mjs';
import {measure,feel,fitting} from './maker-sim.mjs';
import {shelfHere} from './maker-store.mjs';
import {clockText} from './maker-door.mjs';
import {tablePage,cells,foot,shelfPage,tagline,titleSheet,dropSheet,offerSheet,ownSheet,friendSheet,introSheet,sheets} from './maker-ui.mjs';
import {newRules,isNew,shareLink} from './pass.mjs';

const PAST=40;
export function createMaker(env){
 const shelf=shelfHere(),v={part:'things',tool:'crate',past:[],feel:null,turns:null,level:null,auto:true,from:null};
 const save=()=>env.save(),face=()=>{const f=save().equipped;return Number.isInteger(f)&&f>=0&&f<24?f:0};
 const roll=n=>Math.floor(Math.random()*n);
 const blank=()=>({...newDraft(face(),[roll(FIRST.length),roll(SECOND.length)]),seed:roll(65536)});
 {const d=shelf.data.draft;if(d)Object.assign(v,{level:d.level,auto:d.auto,from:d.from})}
 // ---- the table ----
 let stop=null,due=0,measured='';
 const keepDraft=()=>{shelf.data.draft={level:v.level,auto:v.auto,from:v.from};if(!shelf.keep()&&!v.warned){v.warned=true;env.toast('This browser is out of room, so your drawing is not saved.')}};
 const shape=l=>JSON.stringify([l.n,l.mask,l.obstacles,l.colors,l.goals,l.seed]);
 function gauge(){
  const key=shape(v.level);
  if(missing(v.level)){stop?.();stop=null;clearTimeout(due);measured='';v.turns=v.feel=null;return}
  if(key===measured&&v.turns){v.feel=feel(v.turns,v.level.moves);return}
  if(key===measured)return;
  measured=key;v.turns=v.feel=null;stop?.();clearTimeout(due);
  // A finger that is still painting gets all the time there is.
  due=setTimeout(()=>{const b=madeBoard(v.level);if(b)stop=measure(b,turns=>{
   if(measured!==key)return;v.turns=turns;
   if(v.auto&&v.level.moves!==fitting(turns)){v.level={...v.level,moves:fitting(turns)};keepDraft()}
   v.feel=feel(turns,v.level.moves);refresh();
  })},350);
 }
 const page=()=>env.tab()==='draft';
 // Only what changed is drawn again, so a finger on the board keeps its board and the tray its place.
 function refresh(all=false){
  if(!page())return;
  const root=env.root().querySelector('.mk');if(!root)return draw();
  const need=missing(v.level),board=root.querySelector('.mk-board'),at=board.contains(document.activeElement)?document.activeElement.dataset.i:null;
  if(all){const tray=root.querySelector('.mk-tray'),x=tray?.scrollLeft||0,on=document.activeElement?.closest?.('[data-mk]')?.dataset,was=on&&{...on};draw();const now=env.root().querySelector('.mk-tray');if(now&&v.part===root.dataset.part)now.scrollLeft=x;
   if(was)[...env.root().querySelectorAll('[data-mk]')].find(b=>['mk','id','by'].every(k=>b.dataset[k]===was[k]))?.focus({preventScroll:true});return}
  board.innerHTML=cells(v.level,need?.cells);if(at!=null)focusCell(+at);
  root.querySelector('.mk-foot').innerHTML=foot(v,need);root.querySelector('.mk-name small').textContent=tagline(beaten());root.querySelector('[data-mk=undo]').disabled=!v.past.length;
  const moves=root.querySelector('[data-moves]');if(moves)moves.textContent=v.level.moves;
 }
 function focusCell(i){const b=env.root().querySelector('.mk-board');for(const c of b.children)c.tabIndex=-1;const c=b.children[i];if(c){c.tabIndex=0;c.focus({preventScroll:true})}}
 function change(next,{redraw=false,past=true}={}){
  if(typeof next==='string'){env.toast(next);env.buzz([18,35,18]);return false}
  if(past){v.past.push(v.level);if(v.past.length>PAST)v.past.shift()}
  v.level=next;keepDraft();gauge();refresh(redraw);return true;
 }
 function draw(){
  v.level??=blank();gauge();
  env.root().innerHTML=tablePage(save(),{...v,beaten:beaten()},shelf.data.won);hands(env.root().querySelector('.mk-board'));
 }
 const beaten=()=>{const code=writeLevel({...v.level,face:face()});return !!(code&&shelf.own(code)?.m)};
 // One stroke paints one thing. It starts with what the first space needs: a second stroke over the same takes it off.
 function hands(board){
  let stroke=null;
  const at=e=>{const c=document.elementFromPoint(e.clientX,e.clientY)?.closest?.('.mk-cell');return c&&board.contains(c)?+c.dataset.i:-1};
  const dab=i=>{
   if(i<0||stroke.done.has(i))return;stroke.done.add(i);
   const next=paint(v.level,i,stroke.what);
   if(typeof next==='string'){if(!stroke.said)env.toast(next);stroke.said=true;return}
   if(JSON.stringify(next)===JSON.stringify(v.level))return;
   if(!stroke.past){stroke.past=true;v.past.push(v.level);if(v.past.length>PAST)v.past.shift()}
   v.level=next;env.buzz(6);env.sound('ui');const need=missing(v.level);board.innerHTML=cells(v.level,need?.cells);
  };
  const begin=i=>({done:new Set(),what:brush(i)});
  const finish=()=>{if(!stroke)return;const did=stroke.past;stroke=null;if(did){keepDraft();gauge();refresh()}};
  board.addEventListener('pointerdown',e=>{if(e.button!==0||e.isPrimary===false)return;const i=at(e);if(i<0)return;e.preventDefault();try{board.setPointerCapture(e.pointerId)}catch{}stroke=begin(i);dab(i)});
  board.addEventListener('pointermove',e=>{if(!stroke)return;if(e.pointerType==='mouse'&&!e.buttons){finish();return}
   for(const p of e.getCoalescedEvents?.().length?e.getCoalescedEvents():[e])dab(at(p))});
  for(const k of ['pointerup','pointercancel','lostpointercapture'])board.addEventListener(k,finish);
  board.addEventListener('contextmenu',e=>e.preventDefault());
  board.addEventListener('click',e=>{if(e.detail!==0)return;const c=e.target.closest('.mk-cell');if(c)press(+c.dataset.i)});
  const press=i=>{stroke=begin(i);dab(i);finish();focusCell(i)};
  board.addEventListener('keydown',e=>{
   const c=e.target.closest('.mk-cell');if(!c)return;const i=+c.dataset.i,{n}=v.level,x=i%n,y=Math.floor(i/n);
   const to={ArrowLeft:x?i-1:i,ArrowRight:x<n-1?i+1:i,ArrowUp:y?i-n:i,ArrowDown:y<n-1?i+n:i}[e.key];
   if(to!==undefined){e.preventDefault();focusCell(to)}
  });
 }
 function brush(i){
  const o=v.level.obstacles[i],on=v.level.mask[i];
  if(v.part==='sheet')return on?'cut':'mend';
  if(v.part==='job')return on?'erase':'mend';
  return v.tool!=='erase'&&o?.type===v.tool&&o.color===undefined?'erase':v.tool;
 }
 // ---- playing ----
 function start(link,made,l){
  const code=writeLevel(l),b=madeBoard(l,code);if(!b){env.toast('That level does not work in this version of the game.');return}
  Object.assign(b,{madeLink:link,made,madeName:titleOf(l),ms:0});env.play(b);
 }
 const bad=link=>env.toast(isNewer(link)?'This level comes from a newer game. Update first: close the game and open it again.':'That link is damaged. Ask for a fresh one.');
 function play(link){
  const p=readMade(link);if(!p||missing(p.level)){bad(link);return}
  const mine=!!shelf.own(p.code);if(!mine)shelf.meet(p.code,p.card);
  start(link,mine?'own':'friend',p.level);
 }
 function tryIt(){
  if(missing(v.level))return;const l={...v.level,face:face()},code=writeLevel(l);if(!code)return;
  if(!shelf.put(code,v.from)){env.toast('The shelf is full. Take a level off it first.');return}
  v.level=l;v.from=code;keepDraft();start(madeLink(code),'own',l);
 }
 const cardOf=(r,maker)=>r?.m?{maker,face:face(),moves:r.m,seconds:r.t}:null;
 function result(s){
  const p=readMade(s.madeLink);if(!p){env.home();return}
  const won=s.status==='won',mine=s.made==='own',seconds=Math.max(1,Math.round((s.ms||0)/1000));
  const was=s.madeResult,r=was||(won?shelf.beat(p.code,mine,s.turn,seconds):null);if(r&&!was){s.madeResult=r;env.persist()}
  const you={moves:s.turn,seconds};
  env.modal(mine?ownSheet(s,p,you,r,env.draw):friendSheet(s,p,you,r,env.draw,face(),isNew(save())),false,'dk-dialog sheet');
  env.focus();
 }
 function offer(link){
  const p=readMade(link);
  if(!p||missing(p.level)){bad(link);return}
  const own=shelf.own(p.code),b=madeBoard(p.level,p.code);
  env.modal(offerSheet(p,link,b,env.draw,{own,rules:newRules(save(),b),fresh:isNew(save())}),false,'dk-dialog sheet');env.focus();
 }
 function send(code){
  const own=shelf.own(code),r=own||shelf.friend(code);if(!r?.m)return;
  const l=readLevel(code),name=titleOf(l),score=r.m+(r.m===1?' move':' moves')+' and '+clockText(r.t*1000);
  env.allow(()=>shareLink(own?'I made a level: '+name+'. Beat '+score+'.':'I played '+name+' in '+score+'. Your turn.',madeLink(code,cardOf(r,!!own)),env.say));
 }
 const acts={
  leave(){env.go(shelf.data.own.length||shelf.data.friends.length?'makes':'things')},
  shelf(){env.go('makes')},
  undo(){if(!v.past.length)return;v.level=v.past.pop();env.sound('turn');keepDraft();gauge();refresh(true)},
  clear(){const s=v.level;change({...s,mask:Array(s.n**2).fill(true),obstacles:Array(s.n**2).fill(null),goals:[]},{redraw:true});env.sound('turn')},
  dice(){v.auto=true;env.sound('unfold');env.buzz([10,30,10]);change(surprise(save(),Math.random,face()),{redraw:true})},
  part({id}){if(!['sheet','things','job'].includes(id))return;v.part=id;env.sound('ui');refresh(true)},
  tool({id}){v.tool=id;env.sound('ui');refresh(true)},
  sheet({id}){const x=sheets[+id];if(x){env.sound('ui');change(setSheet(v.level,x),{redraw:true})}},
  job({id,by}){env.sound('ui');change(setJob(v.level,+id,Math.sign(+by)),{redraw:true})},
  moves({by}){v.auto=false;env.sound('ui');change(setMoves(v.level,Math.sign(+by)),{redraw:true})},
  colors({by}){const c=v.level.colors+Math.sign(+by);if(c>=4&&c<=6){env.sound('ui');change(setColors(v.level,c),{redraw:true})}},
  title(){env.modal(titleSheet(v.level),true,'dk-dialog sheet');env.focus()},
  word({id,by}){const k=+id,len=[FIRST,SECOND][k].length,t=[...v.level.title];t[k]=(t[k]+Math.sign(+by)+len)%len;name(t)},
  words(){name([roll(FIRST.length),roll(SECOND.length)])},
  try:tryIt,
  // What lay on the table is one undo away.
  fresh(){const old=v.level;v.level=blank();v.auto=true;v.from=null;v.past=old&&(old.goals.length||old.obstacles.some(Boolean)||old.mask.includes(false))?[old]:[];v.part='things';keepDraft();env.go('draft')},
  edit({id}){
   const l=readLevel(id);if(!l)return;
   Object.assign(v,{level:{...l,face:face()},from:id,past:[],auto:false,part:'things'});keepDraft();env.close();env.go('draft');
  },
  again({id}){play(madeLink(id,readCard(shelf.friend(id)?.card)))},
  play({id}){play(id)},
  send({id}){send(id)},
  drop({id}){const r=shelf.own(id);if(r){env.modal(dropSheet(r),false,'dk-dialog sheet');env.focus()}},
  dropped({id}){shelf.drop(id);env.close();env.go('makes')},
  table(){env.close();env.back();env.go('draft')},
  home(){env.close();env.back();env.home()},
  begin(){env.close();env.back();env.begin()},
  close(){env.close()},
  intro(){told();env.close();env.go(shelf.data.own.length?'makes':'draft')}
 };
 function name(t){change({...v.level,title:t},{redraw:true});env.sound('ui');const on=document.activeElement?.closest?.('[data-mk]')?.dataset,was=on&&{...on};env.modal(titleSheet(v.level),true,'dk-dialog sheet');if(was)[...document.querySelectorAll('#modal [data-mk]')].find(b=>['mk','id','by'].every(k=>b.dataset[k]===was[k]))?.focus({preventScroll:true})}
 document.addEventListener('click',e=>{
  const b=e.target.closest?.('[data-mk]');if(!b||b.disabled||env.busy())return;
  const act=Object.hasOwn(acts,b.dataset.mk)&&acts[b.dataset.mk];if(act)act(b.dataset);
 });
 const told=()=>{if(!shelf.data.told){shelf.data.told=true;shelf.keep()}};
 return {
  page(which){told();if(which==='draft')draw();else env.root().innerHTML=shelfPage(shelf.data)},
  enter(){told();env.go(shelf.data.own.length||shelf.data.friends.length?'makes':'draft')},
  play,offer,result,
  intro(){told();env.modal(introSheet(),false,'dk-dialog sheet');env.focus()}
 };
}
