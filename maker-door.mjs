// The way to the drafting table. Its modules come along when somebody draws, or opens a friend's level,
// so the first screen never waits for them. The offline copy has them like everything else.
import {slot} from './people.mjs';
import {isOpen} from './schedule.mjs';
export const isMade=link=>typeof link==='string'&&/^#file\/m\d*\//.test(link.slice(0,20));
// The clock of a made level: whole seconds in which the player could have moved.
export const clockText=ms=>{const t=Math.min(3599,Math.max(0,Math.floor((ms||0)/1000)));return Math.floor(t/60)+':'+String(t%60).padStart(2,'0')};
export const madeClock=s=>s.made?'<span class="mk-clock" role="timer" aria-label="Time">'+clockText(s.ms)+'</span>':'';
const ICON='<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M6 12h46v40H6z" fill="#164566"/><path d="M6 9h46v40H6z" fill="#21618f"/><path d="M12 15h10v10H12zM24 15h10v10H24zM12 27h10v10H12zM36 27h10v10H36z" fill="#f7ecd2"/><path d="M24 27h10v10H24z" fill="#9a5f33"/><path d="M58 17 37 48l-9 5 1-10L50 12z" fill="#ffc531"/><path d="m50 12 4-5 8 5-4 5z" fill="#d8343c"/><path d="m29 43 8 5-9 5z" fill="#fff2d4"/></svg>';
export const tableIcon=()=>ICON;
// The door in HQ. `ready` until somebody has been there once.
export const tableDoor=()=>{let been=false;try{been=JSON.parse(localStorage.getItem(slot('unfolded-makes-v1')))?.told===true}catch{}return been};
export function createMakerDoor(env){
 let app=null,coming=null,before=0,quiet=false;
 const load=()=>coming??=import('./maker-app.mjs').then(m=>app=m.createMaker(env),e=>{coming=null;throw e});
 const go=(name,...a)=>{if(app){app[name](...a);return}if(quiet)return;quiet=true;load().then(()=>{quiet=false;app[name](...a)},()=>{quiet=false;env.toast('That needs the internet once. Try again when you are online.')})};
 // Only while a move could be made: not while pieces fall, a sheet is open or the game is out of sight.
 setInterval(()=>{
  const now=performance.now(),gone=Math.min(400,now-before);before=now;
  const s=env.state();if(!s?.made||s.status!=='playing'||!env.ready())return;
  s.ms=(s.ms||0)+gone;const el=document.querySelector('.mk-clock'),text=clockText(s.ms);if(el&&el.textContent!==text)el.textContent=text;
 },200);
 return {go,load,get app(){return app}};
}
export const madeOpen=s=>isOpen(s,'maker');
