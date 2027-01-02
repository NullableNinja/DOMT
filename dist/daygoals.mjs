// Three small goals a day, all met by playing normal levels. Each one pays the moment it is met.
// Rules only; the drawing is in daygoals-ui.mjs. They replaced the errands and the weekly goals.
// Saved inside save.events: today {id: day, g: goals, m: how many, n: so far} and
// done {month: [dates goal 1 paid, goal 2, goal 3, all three]}, so no prize is paid twice
// even if the clock goes back.
import {isOpen} from './schedule.mjs';

// One prize for each goal, in order, and one for the set.
export const PAY=[30,25,25],ALL=40;
const PIECES=['flames','water drops','lightning bolts','leaves','moons'];
const plenty=s=>s.highest>=50;
// Each goal: how many early on, how many from level 50, its words, its picture, and who can do it.
// A few ordinary levels finish any of them. Old levels count too, so nothing here can be out of reach.
const KINDS={
 wins:[2,3,n=>'Win '+n+' levels',['star']],
 spare:[1,1,()=>'Win a level with 5 moves left',['moves']],
 stars:[5,6,n=>'Earn '+n+' stars',['star']],
 rockets:[4,5,n=>'Make '+n+' Rockets',['power','row']],
 planes:[2,3,n=>'Make '+n+' Airplanes',['power','plane']],
 poppers:[2,2,n=>'Make '+n+' Poppers',['power','bomb'],plenty],
 fired:[8,12,n=>'Set off '+n+' power-ups',['power','col']],
 pairs:[1,2,n=>n>1?'Combine '+n+' pairs of power-ups':'Swap two power-ups together',['power','prism'],s=>s.highest>=60],
 ...Object.fromEntries(PIECES.map((name,c)=>['color'+c,[45,60,n=>'Clear '+n+' '+name,['piece',c]]])),
 pieces:[200,300,n=>'Clear '+n+' pieces',['mix']],
 skills:[2,3,n=>'Use a coworker '+n+' times',['mate'],s=>isOpen(s,'staff')&&s.highest>=30],
 cascade:[1,1,()=>'Get a 4× cascade',['power','prism']]
};
const WIN=['wins','spare','wins','stars'],MAKE=['rockets','planes','fired','pairs','poppers'],CLEAR=['color3','skills','color0','pieces','color2','cascade','color1','color4'];
const date=day=>new Date(day*86400000);
const monthOf=day=>date(day).getUTCFullYear()*12+date(day).getUTCMonth();
const bit=day=>2**(date(day).getUTCDate()-1);
const has=(mask,b)=>Math.floor(mask/b)%2===1;
const marks=(e,day)=>e.done?.[monthOf(day)]||[0,0,0,0];
const spin=(list,day,s)=>{const pool=list.filter(k=>!KINDS[k][4]||KINDS[k][4](s));return pool[((day%pool.length)+pool.length)%pool.length]};
// The day's goals are chosen once, on the first visit, and then only read.
export function pickGoals(s,day){return [WIN,MAKE,CLEAR].map(list=>spin(list,day,s))}
function openDay(s,day){
 const e=s.events;if(!e||!isOpen(s,'goals'))return null;
 if(e.today?.id===day)return e.today;
 const g=pickGoals(s,day),m=g.map(k=>KINDS[k][plenty(s)?1:0]),paid=marks(e,day);
 return e.today={id:day,g,m,n:m.map((max,i)=>has(paid[i],bit(day))?max:0)};
}

// What was just met and not shown yet. The screen takes it when the board has settled.
let news=[];
export const takeNews=()=>{const list=news;news=[];return list};
// Taken, but there was no time to read it.
export const keepNews=list=>{news=[...list,...news]};
export function countGoals(s,add,day){
 const t=openDay(s,day);if(!t)return;
 t.g.forEach((k,i)=>{if(add[k])t.n[i]=Math.min(t.m[i],t.n[i]+add[k])});
 const e=s.events,done=(e.done??={})[monthOf(day)]??=[0,0,0,0],b=bit(day),pay=(i,coins,text)=>{done[i]+=b;s.coins+=coins;news.push({i,coins,text})};
 t.g.forEach((k,i)=>{if(t.n[i]>=t.m[i]&&!has(done[i],b))pay(i,PAY[i],KINDS[k][2](t.m[i]))});
 if([0,1,2].every(i=>has(done[i],b))&&!has(done[3],b))pay(3,ALL,'All three done');
 if(!done.some(Boolean))delete e.done[monthOf(day)];
}
export function goalView(s,day){
 const t=openDay(s,day);if(!t)return null;
 const paid=marks(s.events,day),b=bit(day);
 return {goals:t.g.map((k,i)=>({text:KINDS[k][2](t.m[i]),art:KINDS[k][3],n:t.n[i],max:t.m[i],met:has(paid[i],b),coins:PAY[i]})),all:has(paid[3],b)};
}
// Days with all three goals done, ever. It only grows.
export const fullDays=s=>Object.values(s.events?.done||{}).reduce((n,m)=>{let x=m[3],c=0;for(;x>=1;x=Math.floor(x/2))c+=x%2;return n+c},0);

const int=(x,max)=>Number.isSafeInteger(x)&&x>=0&&x<=max;
const plain=x=>!!x&&typeof x==='object'&&Object.getPrototypeOf(x)===Object.prototype;
const three=(a,ok)=>Array.isArray(a)&&a.length===3&&a.every(ok);
export function validGoals({today:t,done}){
 return (t===undefined||plain(t)&&Object.keys(t).sort().join()==='g,id,m,n'&&int(t.id,1000000)&&three(t.g,k=>Object.hasOwn(KINDS,k))&&new Set(t.g).size===3&&
   three(t.m,(n)=>int(n,1000)&&n>0)&&three(t.n,(n,i)=>int(n,t.m[i])))&&
  (done===undefined||plain(done)&&Object.entries(done).every(([k,m])=>/^(0|[1-9][0-9]{0,5})$/.test(k)&&Array.isArray(m)&&m.length===4&&m.every(n=>int(n,2**31-1))));
}
// An automatic cloud update may only add to what was paid, and never turns today's counting back.
export function keepsGoals(a,b){
 const covers=(x,y=0)=>{for(let k=1;k<=x;k*=2)if(has(x,k)&&!has(y,k))return false;return true};
 return Object.entries(a.done||{}).every(([k,m])=>m.every((n,i)=>covers(n,b.done?.[k]?.[i])))&&(!!b.done||!a.done)&&
  (!a.today||!b.today||a.today.id!==b.today.id||a.today.g.join()!==b.today.g.join()||a.today.n.every((n,i)=>b.today.n[i]>=n));
}

// What a move did, in the words the goals use. `before` is the board the move was made on.
export function tallyMove(before,frames){
 const out={pieces:0,rockets:0,planes:0,poppers:0,color0:0,color1:0,color2:0,color3:0,color4:0,cascade:0};
 let tiles=before?.tiles||[];
 for(const f of frames){
  if(f.kind==='clear'){
   out.pieces+=f.indices.length;if((f.chain||0)>=4)out.cascade=1;
   for(const i of f.indices){const c=tiles[i]?.c;if(c>=0&&c<5)out['color'+c]++}
   for(const i of f.created||[]){const p=f.state?.tiles[i]?.p;if(p==='row'||p==='col')out.rockets++;else if(p==='plane')out.planes++;else if(p==='bomb'||p==='dragon')out.poppers++}
  }
  tiles=f.state?.tiles||tiles;
 }
 return out;
}
