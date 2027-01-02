// The weekly story comes out one page a day. Items, totals and prizes never wait. Only the
// reading does: page one is out on Monday, page six on Saturday, and anyone who starts late reads
// everything they have earned at once. Older stories stay in Back issues.
import {caseView,storyAt,thisWeek,storyOf} from './caseweek.mjs';
import {STORIES} from './caseweek-story.mjs';
import {isOpen} from './schedule.mjs';
import {slot} from './people.mjs';

const DAYS=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
export const PAGES=6;
// The share of the week's total that finds each page. These follow overall progress, never prize steps.
const SHARES=[10,26,43,60,80,100];
export const pagesFound=(n,total)=>SHARES.filter(x=>n>=Math.ceil(x*total/100)).length;
export const foundIn=v=>pagesFound(v.n,v.total);
export const weekday=day=>(day+3)%7;
// The day page i (from 0) comes out.
export const pageDay=i=>DAYS[i];

// How far somebody has read, kept on this device only: {week, page}. It is a bookmark, not
// progress, so losing it costs nothing. Without one (the day this arrived, or storage switched
// off) everything already earned counts as read and stays readable.
const KEY=slot('unfolded-page-v1');
let store,mark;
function load(){
 if(mark!==undefined)return mark;
 mark=null;
 try{store??=globalThis.localStorage;const x=JSON.parse(store.getItem(KEY));if(Number.isSafeInteger(x?.week)&&x.week>=0&&Number.isSafeInteger(x.page)&&x.page>=0&&x.page<=PAGES)mark={week:x.week,page:x.page}}catch{}
 return mark;
}
function keep(week,page){mark={week,page};try{store.setItem(KEY,JSON.stringify(mark))}catch{}}
export const usePages=storage=>{store=storage;mark=undefined};
// Once at startup, before anything new is earned.
export function openPages(s,day){const v=caseView(s,day);if(!load())keep(v.week,foundIn(v))}
const readTo=v=>{const m=load();return m?m.week===v.week?m.page:0:foundIn(v)};

// Pages out by now. One that was read never closes again, even if the clock goes back.
export const pagesOpen=(v,day=dayOf())=>Math.min(foundIn(v),Math.max(weekday(day)+1,readTo(v)));
const dayOf=(d=new Date())=>Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000;
export const pagesRead=v=>Math.min(foundIn(v),readTo(v));
// Everything that is out has been on screen.
export function readPages(s,day=dayOf()){
 if(!s.benefits?.case||!isOpen(s,'shredder'))return;
 const v=caseView(s,day),open=pagesOpen(v,day);
 if(open>readTo(v))keep(v.week,open);
}
// A win sheet shows a single page. It counts when it is the next one.
export function readPage(s,i,day=dayOf()){const v=caseView(s,day);if(i===readTo(v)&&i<pagesOpen(v,day))keep(v.week,i+1)}
// The story with a page to read, for the prompt on Home.
export function newPage(s,day=dayOf()){
 if(!s.benefits?.case||!isOpen(s,'shredder'))return null;
 const v=caseView(s,day);return pagesOpen(v,day)>pagesRead(v)?v.story:null;
}

// Stories from weeks that have ended, newest first. A story that came round twice is listed once,
// with the better of the two.
export function backIssues(s,day=dayOf()){
 const now=thisWeek(day),best=new Map();
 for(const [k,w] of Object.entries(s.benefits?.case?.weeks||{}).sort((a,b)=>b[0]-a[0])){
  const week=+k,pages=pagesFound(...storyOf(w));if(week>=now||!pages)continue;
  const story=storyAt(week),old=best.get(story.id);
  if(old)old.pages=Math.max(old.pages,pages);else best.set(story.id,{story,week,pages});
 }
 return [...best.values()].slice(0,STORIES.length);
}
