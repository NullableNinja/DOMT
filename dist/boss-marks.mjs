// Everything the player sees of a boss's marks: the spaces he aims at, the beat when a hit is
// blocked and the words on the card. The rules are in engine.mjs and the aiming in boss-aim.mjs.
import {guideIcon} from './art.mjs';
import {BOSSES} from './office.mjs';
import {STYLES,styleOf,wordsFor,itemName,blockDamage,openMarks} from './boss-aim.mjs';
import {bossPlan,taughtBy} from './curriculum.mjs';

const sprite=s=>BOSSES[s.boss].sprite,main=s=>BOSSES[s.boss].rival?'tape':bossPlan(s.boss,s.finale,s.tactic).hazard;
const many=(n,word)=>n+' '+word+(n===1?'':'s'),cap=t=>t[0].toUpperCase()+t.slice(1);

/* ---- Words ---- */
// The one line on every boss card.
export const bossLine=s=>{const w=wordsFor(sprite(s));return 'Every match hurts '+w.them+'. Match on the marked spaces to block '+w.their+' '+itemName(main(s))+'.'+
 // Redline comes with tape twelve levels before it has a card of its own.
 (explains(s).length?' Tape holds a piece in place. Match beside it to free it.':'')};
// What the boss's card has told about for good. No lesson repeats it. Everything else he throws gets a small
// callout when it lands, see teachNew in app.mjs: a fight never stops for a lesson.
export function explains(s){return s.aims&&BOSSES[s.boss]?.rival&&!taughtBy(s.level).includes('tape')?['tape']:[]}
// Under the health bar. `n` is the number of moves until the strike.
export function countdown(s,n){
 const open=openMarks(s).length,item=cap(itemName(main(s)));
 if(n===1&&s.aims.length)return open?item+' in 1 move'+(item.length>8?'!':/s$/.test(item)?'. Block them!':'. Block it!'):'All blocked! 1 move to go.';
 return item+' in '+many(n,'move');
}
export const aimLine=s=>{const w=wordsFor(sprite(s));return cap(w.they)+(w.they==='they'?' aim ':' aims ')+STYLES[styleOf(sprite(s))].says+'.'};
export const markFor=(s,i)=>s.boss==null?undefined:openMarks(s).find(a=>a.i===i);
const ARTICLE={crate:'A ',ribbon:'A ',staple:'A ',blackout:'A ',scorch:'An '};
const warning=(s,a)=>(ARTICLE[a.type]?ARTICLE[a.type]+itemName(a.type,true):cap(itemName(a.type,true)))+' lands here after your next move. Clear this piece to block it for '+blockDamage(s)+' extra damage.';
export const markLabel=(s,i)=>{const a=markFor(s,i);return a?', marked. '+warning(s,a):''};
// What pressing and holding a marked space says, and the callout on the first one. See guide.mjs.
export const markRow=(s,i)=>{const a=markFor(s,i);return a?{name:'Marked space',text:warning(s,a),art:guideIcon(a.type)}:null};
// For the screen reader, after each move.
export function marksSpoken(s,frames,where){
 if(!s.aims||s.boss==null)return '';
 const blocked=frames.flatMap(f=>f.events||[]).filter(e=>e.type==='block').reduce((n,e)=>n+e.indices.length,0),hit=frames.find(f=>f.kind==='attack'&&f.indices.length),open=openMarks(s);
 return (blocked?' '+many(blocked,'hit')+' blocked.':'')+(hit?' '+BOSSES[s.boss].name+' strikes '+many(hit.indices.length,'space')+'.':'')+
  (open.length?' Marked for the next strike: '+open.map(a=>where(a.i)).join(', ')+'.':'');
}
// The space to point at, the first time a player ever sees marks. The top one, so the callout above it hides none.
export const firstMark=(s,seen)=>seen.marks?null:openMarks(s).map(a=>a.i).sort((a,b)=>a-b)[0]??null;

/* ---- On the board ---- */
const LOOK={crate:'fall',paperwork:'fall',overtime:'fall',bubble:'fall',staple:'fall',slime:'drip',glue:'drip',ink:'drip',wax:'drip',tape:'strip',ribbon:'strip',blackout:'strip',scorch:'glow',frost:'glow'};
const TONE={slime:'#84d13f',glue:'#f3cf63',ink:'#5b6ef0',wax:'#e2413f',scorch:'#ff8a2b',frost:'#9fe6ff',tape:'#e8b45c',ribbon:'#ff7fb0',blackout:'#4a4458'};
const corners='<svg class="aim-frame" viewBox="0 0 60 60" aria-hidden="true"><path d="M4 18V8a4 4 0 0 1 4-4h10M42 4h10a4 4 0 0 1 4 4v10M56 42v10a4 4 0 0 1-4 4H42M18 56H8a4 4 0 0 1-4-4V42"/><path d="M4 18V8a4 4 0 0 1 4-4h10M42 4h10a4 4 0 0 1 4 4v10M56 42v10a4 4 0 0 1-4 4H42M18 56H8a4 4 0 0 1-4-4V42"/></svg>';
const drip='<svg class="aim-drip" viewBox="0 0 60 34" preserveAspectRatio="none" aria-hidden="true"><path d="M2 0h56v9c0 6-7 6-7 0 0-3-5-3-5 1v12c0 7-8 7-8 0v-8c0-5-6-5-6 0v3c0 6-8 6-8 0v-4c0-4-5-4-5 0v9c0 7-8 7-8 0V9c0-4-4-3-4 0 0 6-5 5-5 0z"/></svg><i class="aim-drop"></i>';
export function markArt(s,i){
 const a=markFor(s,i);if(!a)return '';
 const look=LOOK[a.type]||'fall';
 return '<span class="aimed '+look+'" style="--aim:'+(TONE[a.type]||'#c98a4b')+'" aria-hidden="true"><i class="aim-shade"></i>'+(look==='drip'?drip:look==='strip'?'<i class="aim-strip"></i>':'')+corners+'<span class="aim-item">'+guideIcon(a.type)+'</span></span>';
}

/* ---- Blocked, and landed ---- */
// A short word over the whole board, like "Approved!", and the word beside a space may come in the same move. The small
// one makes room: above the large one if it fits there, otherwise below. Sizes are read without their animations.
export function besideOf(y,half,top,bottom,roof=24){
 if(y+half<=top||y-half>=bottom)return y;
 return y<=(top+bottom)/2&&top-half>=roof?top-half:bottom+half;
}
export function makeRoom(shell){
 const big=shell?.querySelector('#overlay .combo-text'),small=big&&shell.querySelectorAll('.aim-note');if(!small?.length)return;
 const box=shell.getBoundingClientRect(),lay=big.offsetParent?.getBoundingClientRect()||box,top=lay.top-box.top+big.offsetTop,slack=big.offsetHeight*.35;
 for(const el of small)el.style.top=besideOf(el.offsetTop,el.offsetHeight*.75,top-slack,top+big.offsetHeight+slack)+'px';
}
const note=(shell,i,text,cls='')=>{
 const cell=shell?.querySelector('[data-i="'+i+'"]')?.getBoundingClientRect();if(!cell)return;
 const box=shell.getBoundingClientRect(),el=document.createElement('span');
 el.className='aim-note '+cls;el.setAttribute('aria-hidden','true');el.textContent=text;shell.append(el);
 const w=el.offsetWidth/2+6;
 el.style.left=Math.max(w,Math.min(box.width-w,cell.left+cell.width/2-box.left))+'px';
 el.style.top=Math.max(24,cell.top-box.top-cell.height*.4)+'px';
 makeRoom(shell);setTimeout(()=>el.remove(),1000);
};
// The boss's own crate bounces off the match and comes back to him. It plays over the clear, so a
// blocked hit never makes the player wait.
export function blockBeat(frame,prior,shell,on=true){
 const hit=frame.events?.find(e=>e.type==='block');if(!hit||!shell)return false;
 const damage=hit.indices.length*blockDamage(frame.state),types=new Map((prior?.aims||[]).map(a=>[a.i,a.type]));
 note(shell,hit.indices[0],'Blocked!','good');
 if(!on||!shell.animate)return true;
 const face=()=>document.querySelector('.dk-hud .boss-art,.dk-hud .boss-hud .creature'),home=face()?.getBoundingClientRect();if(!home)return true;
 hit.indices.forEach((i,k)=>{
  const c=shell.querySelector('[data-i="'+i+'"]')?.getBoundingClientRect();if(!c)return;
  const el=document.createElement('span');el.className='aim-back';el.setAttribute('aria-hidden','true');el.innerHTML=guideIcon(types.get(i)||'crate');
  el.style.cssText='left:'+c.left+'px;top:'+c.top+'px;width:'+c.width+'px;height:'+c.height+'px';document.body.append(el);
  const dx=home.left+home.width/2-c.left-c.width/2,dy=home.top+home.height/2-c.top-c.height/2,side=k%2?-1:1;
  el.animate([
   {transform:'translate(0,-30%) scale(.8)'},
   {offset:.16,transform:'translate(0,6%) scale(1.25,.7)',easing:'cubic-bezier(.3,.1,.5,1)'},
   {offset:.6,transform:'translate('+(dx*.55+side*26)+'px,'+(dy*.72)+'px) rotate('+side*250+'deg) scale(1.15)',easing:'ease-in'},
   {transform:'translate('+dx+'px,'+dy+'px) rotate('+side*480+'deg) scale(.55)'}
  ],{duration:420,delay:k*70,fill:'both'}).finished.catch(()=>{}).finally(()=>el.remove());
 });
 setTimeout(()=>{
  const hud=face()?.closest('.boss-hud');if(!hud)return;
  const pow=document.createElement('span');pow.className='aim-pow';pow.setAttribute('aria-hidden','true');pow.innerHTML='<b>−'+damage+'</b>';
  const at=face().getBoundingClientRect();pow.style.left=at.left+at.width/2+'px';pow.style.top=at.top+at.height/2+'px';
  document.body.append(pow);setTimeout(()=>pow.remove(),650);
  face().animate?.([{transform:'none'},{transform:'translateX(-9%) rotate(-12deg) scale(1.1,.86)'},{transform:'translateX(6%) rotate(8deg)'},{transform:'none'}],{duration:320,easing:'ease-out'});
 },400);
 return true;
}
// Says what landed, next to where it landed. The tools and the move counter stay clear.
export function strikeNote(frame,prior,shell){
 const s=frame.state,i=frame.indices[0];if(i==null)return;
 const kinds=[...new Set((prior?.aims||[]).filter(a=>!a.blocked).map(a=>a.type))];
 note(shell,i,cap(itemName(kinds[0]||main(s),frame.indices.length===1))+'!');
}
// Where the leaping boss should stand so the spaces he hits stay in view.
export const standClear=(s,hits)=>{const rows=hits.map(i=>Math.floor(i/s.n));return rows.length&&rows.reduce((a,b)=>a+b,0)/rows.length>(s.n-1)/2?' high':' low'};
