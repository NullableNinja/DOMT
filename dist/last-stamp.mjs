// The moment a goal is finished. Each one lights up as it happens, and the one that wins the
// level gets a red stamp while the board holds still. Everyday goals only: bosses, rooms, races
// and practice have endings of their own.
import {describeGoals,remaining} from './objectives.mjs';
const plain=s=>s.boss===null&&!s.concept&&!s.payday&&!s.rival&&!s.weekEvent&&!s.testId&&!s.lesson&&!s.combinationDemo&&!s.benefitDemo&&!s.shift;
export const HOLD=450;
const left=s=>describeGoals(s).map(remaining);
// Which goals were finished by this move, and in which frame: [{frame, goals, last}].
// An obstacle can grow back during a chain, so a goal counts from the frame it stays finished.
export function stampsFor(before,frames,next){
 if(!plain(before)||!frames.length)return [];
 const from=left(before),to=left(next),seen=frames.map(f=>f.state?left(f.state):null),at=new Map();
 from.forEach((n,i)=>{
  if(!n||to[i])return;
  let k=frames.length-1;
  while(k>0&&(!seen[k-1]||!seen[k-1][i]))k--;
  while(k<frames.length-1&&!seen[k])k++;
  at.set(k,[...at.get(k)||[],i]);
 });
 const list=[...at].sort((a,b)=>a[0]-b[0]).map(([frame,goals])=>({frame,goals,last:false}));
 if(next.status==='won'&&list.length)list.at(-1).last=true;
 return list;
}
// True things to say about how close it was. Moves bought with coins do not make it close.
export const closeCall=next=>next.status!=='won'||!plain(next)?'':next.moves===0?'Just in time!':next.moves===1&&!next.boughtMoves?'One to spare!':'';

let stamp=null;
export function clearStamp(){stamp?.remove();stamp=null}
// The card is drawn again after every frame, so a landed stamp is put back on it.
export function keepStamp(hud){if(stamp&&hud&&stamp.parentElement!==hud){stamp.classList.add('landed');hud.append(stamp)}}
export function landStamp(hud,{goals,last},motion=true){
 if(!hud)return;
 for(const i of goals)hud.querySelectorAll('.goal')[i]?.classList.add('ls-done');
 if(!last)return;
 clearStamp();
 stamp=document.createElement('span');stamp.className='ls-stamp'+(motion?'':' landed');stamp.setAttribute('aria-hidden','true');stamp.textContent='Done';
 hud.append(stamp);
}
