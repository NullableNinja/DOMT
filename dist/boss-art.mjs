// Boss figures. A sheet holds six poses; a boss without one keeps the staff art.
import {SHEETS} from './boss-sheets.mjs';
export const POSES=['idle','windup','strike','hurt','rage','defeated'];
export const MOODS=['smug','angry','surprised','embarrassed','thoughtful','happy'];
// How each boss attacks: the mark it leaves and its color, for all 19 sprites.
export const ATTACKS={
 24:['slash','#e0303c'],1:['burst','#ff9a2e'],2:['slam','#c98a4b'],4:['slam','#f2d27a'],6:['slash','#b184e8'],7:['burst','#ffc531'],
 8:['splash','#4561d8'],9:['slam','#c22634'],10:['burst','#7fd8f0'],19:['slam','#3f6fd0'],20:['burst','#ffe06a'],12:['slash','#ff6fa0'],
 14:['burst','#c9b79a'],3:['splash','#5a4bb8'],15:['slash','#f5efe0'],16:['slash','#39404f'],18:['slash','#ffd9a0'],21:['splash','#2f8fa8'],23:['slam','#f0b642']
};
export const hasSheet=id=>Object.hasOwn(SHEETS,id);
const file=(id,set)=>'boss-'+SHEETS[id]+(set==='portrait'?'-portraits':'')+'.webp';
const src=f=>globalThis.window?.DOMTFiles?.(f)||f;
const loads=new Map();
// Loading, ready or failed, per file. Figures on screen switch over when it lands.
export function load(id,set='combat',make=()=>new Image()){
 if(!hasSheet(id))return 'none';
 const f=file(id,set),seen=loads.get(f);
 if(seen&&!(seen>0))return seen;
 if(seen>Date.now())return 'loading';
 if(typeof document==='undefined')return 'loading';
 loads.set(f,'loading');
 const img=make();
 img.onload=()=>{loads.set(f,'ready');for(const el of document.querySelectorAll('.boss-art[data-file="'+f+'"]'))el.classList.add('on')};
 // A later screen may try again, for example once the phone is back online.
 img.onerror=()=>loads.set(f,Date.now()+30000);
 img.src=src(f);
 return 'loading';
}
export function bossArt(id,fallback,{pose='idle',set='combat',name='',state=load(id,set)}={}){
 const names=set==='portrait'?MOODS:POSES;
 if(state==='none'||!names.includes(pose))return fallback;
 const f=file(id,set);
 return '<span class="creature boss-art '+set+(state==='ready'?' on':'')+'" data-boss="'+id+'" data-file="'+f+'" data-pose="'+pose+'" role="img" aria-label="'+name+'">'+
  '<i style="background-image:url('+src(f)+')"></i>'+fallback+'</span>';
}
// With spaces marked he stands ready to throw.
export const restPose=s=>s.boss==null?'idle':s.bossHP<=0?'defeated':s.aims?.some(a=>!a.blocked)?'windup':s.phase===2?'rage':'idle';
export const wasHit=(before,after)=>before?.boss!=null&&after?.boss===before.boss&&after.bossHP<before.bossHP;

// One boss acts at a time. Anything new, or leaving the board, clears the last act.
let timers=[],moment=null,actor=null;
const later=(fn,ms)=>timers.push(setTimeout(fn,ms));
const show=pose=>{for(const el of document.querySelectorAll('.boss-hud .boss-art'))el.dataset.pose=pose};
export function clearBoss(){timers.forEach(clearTimeout);timers=[];moment=null;if(actor)drop(actor)}
const drop=el=>{el.parentElement?.classList.remove('acting');el.remove();if(actor===el)actor=null};
export const hudPose=s=>s.bossHP<=0?'defeated':moment||restPose(s);
export function flinch(s,motion=true){
 // An attack in progress reads better than a flinch on top of it.
 if(!motion||actor||s.bossHP<=0)return;
 clearBoss();moment='hurt';show('hurt');
 later(()=>{moment=null;show(restPose(s))},420);
}
const WINDUP=170,STRIKE=430,GONE=680;
const mark=(kind,color)=>'<span class="ba-mark '+kind+'" style="--hit:'+color+'">'+(kind==='slash'?'':Array.from({length:10},(_,k)=>'<i style="--k:'+k+'"></i>').join(''))+'</span>';
// The whole boss leaps over the board. It covers the same 430 ms the game already waits.
export function strike(s,id,figure,shell,root,motion=true,stand=''){
 if(!motion||!shell)return;
 clearBoss();
 const [kind,color]=ATTACKS[id]||['slam','#e0303c'],el=document.createElement('div');
 el.className='boss-actor'+stand;el.setAttribute('aria-hidden','true');el.innerHTML=mark(kind,color)+figure('windup');
 shell.append(el);shell.classList.add('acting');actor=el;moment='windup';show('windup');
 later(()=>{
  moment='strike';show('strike');el.classList.add('hit');
  const art=el.querySelector('.boss-art');if(art)art.dataset.pose='strike';
  const far=kind==='slam'?9:6;
  root?.animate?.([0,1,-.8,.5,-.3,0].map(k=>({transform:'translate('+(kind==='slash'?k*far:0)+'px,'+(kind==='slash'?k*2:k*far)+'px)'})),{duration:300,easing:'ease-out'});
 },WINDUP);
 later(()=>{moment=null;show(restPose(s));el.classList.add('leave')},STRIKE);
 later(()=>{if(actor===el)drop(el)},GONE);
}
// Every hit was blocked: he leaps in, finds his paws empty and slinks off. Same 430 ms.
export function foil(s,figure,shell,motion=true){
 if(!motion||!shell)return;
 clearBoss();
 const el=document.createElement('div');el.className='boss-actor foiled';el.setAttribute('aria-hidden','true');el.innerHTML=figure('windup');
 shell.append(el);shell.classList.add('acting');actor=el;moment='hurt';show('windup');
 later(()=>{show('hurt');el.classList.add('hit');const art=el.querySelector('.boss-art');if(art)art.dataset.pose='hurt'},WINDUP);
 later(()=>{moment=null;show(restPose(s));el.classList.add('leave')},STRIKE);
 later(()=>{if(actor===el)drop(el)},GONE);
}
// Half health: the boss loses its temper over the board for the length of that pause.
export function rage(figure,shell,motion=true){
 if(!motion||!shell)return;
 clearBoss();
 const el=document.createElement('div');el.className='boss-actor roar';el.setAttribute('aria-hidden','true');el.innerHTML=figure('rage');
 shell.append(el);shell.classList.add('acting');actor=el;show('rage');
 later(()=>el.classList.add('leave'),760);later(()=>{if(actor===el)drop(el)},1010);
}
