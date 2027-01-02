// Which season it is and how far its story got. A season has no ladder, no currency and no record
// of its own: everything is worked out from the weekly stories somebody finished, which the save
// keeps for good (save.benefits.case.weeks). Nothing here changes a board or a level.
//
// A season belongs to a month and turns over on the Monday of the week whose Thursday falls in it,
// together with the weekly story. So a week is never split between two seasons.
//
// Each weekly story finished opens one page of the season it was finished in, and one page of the
// newest older season that still has any. Three stories bring the keepsake. Nothing ever closes.
import {SEASONS,START,keepId} from './season-data.mjs';
import {thisWeek,storyDone} from './caseweek.mjs';
import {isOpen,GAP} from './schedule.mjs';
import {slot} from './people.mjs';

const N=SEASONS.length;
export const PAGES=4,KEEP_AT=3,ALL_NEW=7;
const dayOf=(d=new Date())=>Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000;
// Months are counted from year 0, as in the shop. The Thursday of week w is day w*7.
export const monthOfWeek=week=>{const d=new Date(week*7*86400000);return d.getUTCFullYear()*12+d.getUTCMonth()};
export const monthOf=(day=dayOf())=>monthOfWeek(thisWeek(day));
// The season of a month, or null before the first one. run counts how often it has been here before.
export const seasonAt=month=>{const k=month-START;return k<0||!Number.isFinite(k)?null:{...SEASONS[k%N],index:k%N,run:Math.floor(k/N),month}};
export const seasonNow=(day=dayOf())=>seasonAt(monthOf(day));
// Days until the next one, counting today. The last day is a Sunday.
export function daysLeft(day=dayOf()){let week=thisWeek(day);const m=monthOfWeek(week);while(monthOfWeek(week+1)===m)week++;return week*7+4-day}

// How much of season i is out in a month: nothing, its four pages, or also what is new the second
// time: one more line (step 5) and the keepsake in gold (step 7, so three more stories).
const room=(i,month)=>{const runs=Math.floor((month-START-i)/N)+1;return runs<1?0:runs<2?PAGES:ALL_NEW};
// Steps for each season. Weeks are read in order, so the same record always gives the same answer,
// and one more finished week can only add to it.
export function steps(s){
 const n=Array(N).fill(0);
 const weeks=Object.entries(s.benefits?.case?.weeks||{}).filter(([,w])=>storyDone(w)).map(([k])=>+k).sort((a,b)=>a-b);
 for(const week of weeks){
  const month=monthOfWeek(week),k=month-START;if(k<0)continue;
  const now=k%N;if(n[now]<room(now,month))n[now]++;
  for(let back=1;back<N&&back<=k;back++){const i=(k-back)%N;if(n[i]<room(i,month)){n[i]++;break}}
 }
 return n;
}
export const view=(s,i,all=steps(s))=>{const n=all[i];const x=SEASONS[i];return {...x,story:x.pages,index:i,n,pages:Math.min(n,PAGES),extra:n>PAGES,keepsake:n>=KEEP_AT,gold:n>=ALL_NEW}};
// The season on now, with this player's pages in it.
export function current(s,day=dayOf()){
 const x=seasonNow(day);if(!x)return null;
 return {...view(s,x.index),run:x.run,month:x.month};
}
// Older seasons with something in them, newest first, and the one the next finished story adds to.
export function shelf(s,day=dayOf()){
 const month=monthOf(day),k=month-START,all=steps(s),out=[];let next=null;
 for(let back=k<0?N:1;back<N&&back<=k;back++){
  const i=(k-back)%N;
  if(!next&&all[i]<room(i,month))next=view(s,i,all);
  if(all[i])out.push({...view(s,i,all),month:month-back});
 }
 // A clock that ran ahead can leave a season that has not begun. It is still theirs.
 for(let i=0;i<N;i++)if(all[i]&&!out.some(x=>x.index===i)&&(k<0||i!==k%N))out.push({...view(s,i,all),month:null});
 return {list:out,next};
}
// Keepsakes live with the other treasures, so they can stand next to Pip. Returns the new ones.
export function giveKeepsakes(s){
 const got=[];
 steps(s).forEach((n,i)=>{
  for(const [at,gold] of [[KEEP_AT,false],[ALL_NEW,true]]){
   const id=keepId(SEASONS[i].id,gold);if(n<at||s.rewards?.treasures?.[id])continue;
   const r=s.rewards??={};(r.treasures??={})[id]=true;r.treasure??=id;got.push(id);
  }
 });
 return got;
}

/* ---- When it shows ---- */
// Two bookmarks on this device, never in the save: the months whose opening was shown, and how many
// pages of each season were read. Losing them costs one repeated card.
const KEY=slot('unfolded-season-v1');
let store,mark;
const whole=(x,max)=>Number.isSafeInteger(x)&&x>=0&&x<=max;
function load(){
 if(mark)return mark;
 mark={met:[],read:null};
 try{
  store??=globalThis.localStorage;const x=JSON.parse(store.getItem(KEY));
  if(Array.isArray(x?.met))mark.met=x.met.filter(m=>whole(m,1e6)).slice(-60);
  if(x?.read&&typeof x.read==='object')mark.read=Object.fromEntries(SEASONS.filter(y=>whole(x.read[y.id],ALL_NEW)).map(y=>[y.id,x.read[y.id]]));
 }catch{}
 return mark;
}
const keep=()=>{try{store.setItem(KEY,JSON.stringify(mark))}catch{}};
export const useBookmarks=x=>{store=x;mark=undefined};
// Once at startup. On a device without a bookmark, what is already open counts as read.
export function openSeasons(s){const m=load();if(!m.read){m.read=Object.fromEntries(steps(s).map((n,i)=>[SEASONS[i].id,n]).filter(([,n])=>n));keep()}}
export const unread=(s,i,n=steps(s)[i])=>n>(load().read?.[SEASONS[i].id]??0);
export function readSeason(s,i){const m=load(),id=SEASONS[i].id,n=steps(s)[i];(m.read??={})[id]=Math.max(m.read[id]||0,n);keep()}

// Seasons wait for somebody who knows the weekly story: one is finished, or they are well past it.
export const ready=s=>!!s.benefits?.case&&isOpen(s,'shredder')&&(s.highest>=100||Object.values(s.benefits.case.weeks).some(storyDone));
const LATE=4; // A season is not opened in its last days, because the next one is about to.
const quiet=s=>s.highest>=Math.max(-GAP,...Object.values(s.schedule?.open||{}).filter(Boolean))+GAP;
// The opening card, once a season. It keeps the same distance from other introductions as they do
// from each other, and it is no introduction itself, so it never holds one back.
export function openingDue(s,day=dayOf()){
 const x=seasonNow(day);
 return x&&ready(s)&&quiet(s)&&daysLeft(day)>=LATE&&!load().met.includes(x.month)?current(s,day):null;
}
export function opened(month){const m=load();if(!m.met.includes(month)){m.met.push(month);keep()}}
// What the map, the time card and Events show. It starts with the opening card.
export function showing(s,day=dayOf()){
 const x=seasonNow(day);
 return x&&ready(s)&&(load().met.includes(x.month)||daysLeft(day)<LATE&&load().met.length)?current(s,day):null;
}
// A page waiting to be read: this season's, or last month's if it was finished on the last day.
export function newSeasonPage(s,day=dayOf()){
 const x=showing(s,day);if(!x)return null;
 const all=steps(s),before=seasonAt(x.month-1);
 if(unread(s,x.index,all[x.index]))return x;
 return before&&unread(s,before.index,all[before.index])&&load().met.includes(before.month)?view(s,before.index,all):null;
}
