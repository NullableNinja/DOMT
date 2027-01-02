// The week's race on the event's page: who found how many items. People who play on this device, and a few
// characters from the office. No names of strangers, no server and no luck: what the office brings is in the
// table below, it lies on the desk from Monday on and never moves. Rules only, race-ui.mjs draws it.
// docs/streak-multiplier.md has the reasons.
import {SOURCES,sourceAt} from './caseladder.mjs';

// [character, everyday boards' worth of items]. The first number is the one to beat: about what a casual
// player finds in a week without a single row of wins. The last one is always the paper plant on the
// windowsill. It finds nothing, so nobody who plays is ever last.
export const PLANT='plant';
const WEEKS=[
 [[2,15],[13,10],[4,6],[9,3]],
 [[8,14],[2,9],[20,6],[1,2.5]],
 [[17,16],[10,11],[2,5],[14,3]],
 [[1,13],[21,9],[5,5],[2,2]],
 [[11,15],[3,10],[13,6],[6,3]],
 [[2,16],[19,10],[16,7],[7,2.5]]
];
// Who steps in when somebody at home already has that face.
const SPARE=[12,15,18,22,14,9,7,17];
const count=(t,boards)=>{const n=boards*sourceAt(SOURCES[t]?t:0).rate;return Math.max(1,n>40?Math.round(n/5)*5+3:Math.round(n))};
export function office(week,t,taken=[]){
 const row=WEEKS[((week%WEEKS.length)+WEEKS.length)%WEEKS.length],used=new Set([...taken,...row.map(([who])=>who)]),spare=SPARE.filter(x=>!used.has(x));
 return [...row.map(([who,boards])=>({office:true,who:taken.includes(who)?spare.shift():who,n:count(t,boards)})),{office:true,who:PLANT,n:0}];
}

/* ---- People on this device ---- */
// Who plays here, set once by the app: look => [{id, face, name, on, got}]. `got` is what look(save) gives
// for that person's save, read and never written. Without it there is one player.
let family=null;
export const raceFamily=f=>{family=f};
const number=x=>Number.isSafeInteger(x)&&x>=0?x:0;
// What a save found in a week. It may be anybody's, so nothing about it is taken for granted.
export const foundIn=(s,week)=>number(s?.benefits?.case?.weeks?.[week]?.k);
// Everybody in the week's race, best first. The one who plays has the number of the save in hand, not of the disk.
// At the same number people stand before the office, and the one who plays before the others.
export function race(s,week,t){
 let people=[];try{people=(family?.(x=>foundIn(x,week))||[]).filter(p=>!p.on)}catch{}
 let me={face:0,name:''};try{me=family?.(()=>0)?.find(p=>p.on)||me}catch{}
 const list=[{me:true,who:me.face,name:me.name||'',n:foundIn(s,week)},...people.slice(0,5).map(p=>({who:p.face,name:p.name||'',n:number(p.got)}))];
 const rows=[...list,...office(week,t,list.map(p=>p.who))].sort((a,b)=>b.n-a.n||!!a.office-!!b.office||!!b.me-!!a.me);
 return rows.map((x,i)=>({...x,place:i+1}));
}
export const placeOf=(s,week,t)=>race(s,week,t).find(x=>x.me).place;
// The ribbon is all that a place brings.
export const ribbonOf=place=>place<=3?place:4;

/* ---- Monday's prize ---- */
// For everybody who found anything, by how far they got on the ladder and never by place. [rank, coins]
export const MONDAY=[[1,20],[5,30],[8,40],[10,60],[14,80],[20,100],[24,120]];
export const mondayCoins=q=>MONDAY.filter(([r])=>q>=r).at(-1)?.[1]??10;
