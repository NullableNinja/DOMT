// The moment a boss is beaten. He lands on the board dizzy, the stamp comes down on his head, he sits
// with a thump and everything holds still. Then he tips over like a cardboard stand-up and the spare
// moves begin. Only a show: nothing here reads or changes a result.
import {ATTACKS,clearBoss} from './boss-art.mjs';
// When the stamp lands, when he tips over and when the last of him is gone, in milliseconds.
// The game waits until TIP. STILL is the hold for players without motion: one picture, no movement.
export const HIT=330,TIP=1000,GONE=1240,STILL=750;
// The frame in which his health ran out, for a fight that was won. In the shape of last-stamp.mjs.
export function fallOf(before,frames,next){
 if(before.boss==null||before.bossHP<=0||next.status!=='won'||next.bossHP>0||!frames.length)return [];
 const k=frames.findIndex(f=>f.state?.boss===before.boss&&f.state.bossHP<=0);
 return [{frame:k<0?frames.length-1:k,goals:[],last:true,boss:before.boss}];
}
const scraps=Array.from({length:12},(_,k)=>'<i style="--k:'+k+'"></i>').join('');
// A boss whose own sheet has not arrived keeps his staff picture, which cannot look beaten. He lies down.
export const fallArt=(id,art,motion=true)=>'<div class="bf-dim"></div><div class="bf-man'+(art.includes('data-pose')?'':' plain')+'"><div class="bf-scraps">'+(motion?scraps:'')+'</div><div class="bf-body">'+art+'<span class="bf-stamp">Done</span></div></div>';
export function bossFall({id,figure,shell,hit=()=>{},after=()=>{},motion=true,wait=(f,ms)=>setTimeout(f,ms)}){
 if(!shell){hit();after();return Promise.resolve()}
 clearBoss();
 const el=document.createElement('div'),color=(ATTACKS[id]||[])[1]||'#e0303c';
 el.className='boss-fall'+(motion?'':' still down');el.style.cssText='--c:'+color+';--side:'+(id%2?-1:1);
 el.innerHTML=fallArt(id,figure(motion?'hurt':'defeated'),motion);
 el.querySelector('.bf-man').setAttribute('aria-hidden','true');
 // The whole board is the way past it, as in the spare-move show.
 const skip=document.createElement('button');skip.className='bf-skip';skip.setAttribute('aria-label','Skip');el.append(skip);
 shell.append(el);
 return new Promise(done=>{
  let struck=false,over=false;
  const land=()=>{
   if(struck)return;struck=true;
   const art=el.querySelector('.boss-art');if(art)art.dataset.pose='defeated';
   el.classList.add('down');hit();
  };
  const end=quick=>{
   if(over)return;over=true;land();skip.remove();
   if(motion&&!quick){el.classList.add('leave');wait(()=>el.remove(),GONE-TIP)}else el.remove();
   after();done();
  };
  skip.addEventListener('click',()=>end(true),{once:true});
  if(motion)wait(land,HIT);else land();
  wait(()=>end(false),motion?TIP:STILL);
 });
}
