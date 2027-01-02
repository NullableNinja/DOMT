// Modes that have left the menus: extra shifts, mini games, Redline's races and the two weekly
// contests. Their code still works, so one can come back. Until then every door to them leads to
// Events, except for a run that was already going, which can be finished and paid.
import {SHIFTS,countFor} from './shifts.mjs';
import {weekOf} from './events.mjs';
import {dayIndex} from './progress.mjs';
import {rivalInfo} from './rival.mjs';

const WEEKLY={employee:'Employee of the Week',revenge:'Redline’s Revenge'};
const ACTIONS=new Set(['game','rivals','rival','quick-race','resume-rival','shifts','shift','new-shift','shift-reset','week-start','week-view','week-resume']);
const shiftOn=b=>b?.status==='playing'&&b.turn>0||b?.status==='playing'&&b.round>1||b?.status==='won'&&b.round<countFor(b.shift);
// What was under way, as [name, button attributes]. The list only ever shrinks.
export function unfinished(s,day=dayIndex()){
 const out=[],t=s.trial;
 for(const id of Object.keys(SHIFTS))if(shiftOn(s[id]))out.push([SHIFTS[id].name,'data-action="shift" data-id="'+id+'"']);
 if(t?.rival&&t.status==='playing'&&t.turn&&t.practiceRival===false)out.push([rivalInfo(t.rival).name,'data-action="resume-rival"']);
 for(const view of Object.keys(WEEKLY))if(s.benefits?.runs?.[view]?.w===weekOf(day))out.push([WEEKLY[view],'data-action="week-resume" data-view="'+view+'" data-practice="0"']);
 return out;
}
// Whether a button belongs to a retired mode and no run of its own is waiting behind it.
export function retired(s,{action,view,id}){
 if(action==='eb-open')return Object.hasOwn(WEEKLY,view);
 if(!ACTIONS.has(action))return false;
 const on=unfinished(s).map(x=>x[1]);
 return !(action==='shift'?on.some(x=>x.includes('data-id="'+id+'"')):action==='resume-rival'?on.some(x=>x.includes('resume-rival')):action==='week-resume'?on.some(x=>x.includes('data-view="'+view+'"')):false);
}
// The result of a last run: its prize and its story, without the doors back in.
export function closeDoors(s,html){
 let cut=0;
 const out=html.replace(/<button\b([^>]*)>.*?<\/button>/gs,(all,attrs)=>{
  const get=k=>attrs.match(new RegExp('data-'+k+'="([^"]*)"'))?.[1];
  if(!retired(s,{action:get('action'),view:get('view'),id:get('id')}))return all;
  cut++;return '';
 });
 return cut?out+'<button class="primary" data-action="events">Back to Events</button>':out;
}
