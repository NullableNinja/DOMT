// Every kind of board this version deals, in every slot it can lie in: begun, three moves played, and the page is
// opened again. setAside() puts away what it does not know, so it has to know all of these.
import assert from 'node:assert/strict';
import {makeLevel,move,suggest,powerLesson,POWERS,FOLDS} from './dist/engine.mjs';
import {setAside} from './dist/transfer.mjs';
import {init} from './dist/progress.mjs';
import {rivalBoard,afterRivalMove} from './dist/rival.mjs';
import {weekAction,afterWeekMove} from './dist/weekend.mjs';
import {combinationBoard,foldingBoard} from './dist/training.mjs';
import {trials,newTrial} from './dist/testroom.mjs';
import {benefitSample} from './dist/benefits.mjs';
import {passBoard,writePass} from './dist/pass.mjs';
import {openingBoard} from './dist/opening-bonus.mjs';
import {bonusBoard} from './dist/bonus.mjs';
import {SHIFTS,countFor,shiftBoard,afterShiftMove} from './dist/shifts.mjs';
import {paydayBoard} from './dist/payday.mjs';
import {fileBoard} from './dist/today-file.mjs';
import {RECIPES} from './dist/level-catalog.mjs';
import {madeBoard,surprise} from './dist/maker.mjs';
import {core} from './dist/replay.mjs';
const copy=x=>structuredClone(x),save=(x={})=>({...init({version:2,coins:900,highest:3000,stars:Object.fromEntries(Array.from({length:2999},(_,i)=>[i+1,3])),streak:7,companions:{0:1,1:2},equipped:1,boosts:{cut:2,cross:1,prism:1},settings:{},mode:'journey',journey:null}),...x});
const kinds={};let boards=0;
function stays(name,slot,b,after){
 if(!b)return;
 b.partner??=0;b.charge??=0;b.uses??=0;
 for(let k=0;k<4;k++){
  const s=save({mode:slot,[slot]:copy(b)}),was=JSON.stringify(s[slot]);setAside(s);
  assert.ok(s[slot],name+' is gone after '+k+' moves ('+b.goals.map(g=>g.kind)+')');assert.equal(JSON.stringify(s[slot]),was,name);assert.equal(s.mode,slot,name);assert.ok(!s.shelved,name);
  if(b.status!=='playing')break;
  const m=b.opening||suggest(b);if(!m)break;const r=move(b,m.a,m.b);if(!r.valid)break;after?.(b,r.state,r.frames,m.a,m.b);b=r.state;
 }
 boards++;for(const g of b.goals)(kinds[slot]??=new Set()).add(g.kind);
}
// Practice: races, the weekly events, mixes, folds, lessons, samples, the test room, a friend's link, the workbench.
for(let id=1;id<=20;id++)for(const practice of [true,false])stays('Race '+id,'trial',rivalBoard(id,practice),afterRivalMove);
for(const view of ['employee','revenge'])for(const stage of [0,1,2])for(const practice of ['1','0']){const s=save();stays(view+' '+stage,'trial',weekAction(s,view,practice==='1',{action:'week-start',stage,view,practice}).board,afterWeekMove)}
const powers=Object.keys(POWERS);for(const a of powers)for(const b of powers)stays('Mix '+a+' '+b,'trial',combinationBoard([a,b]));
for(const k of Object.keys(FOLDS))stays('Fold '+k,'trial',foldingBoard(k));
for(const k of [...powers,'slime','foil','tape','crate','ink']){let b=null;try{b=powerLesson(k)}catch{}stays('Lesson '+k,'trial',b)}
for(const t of trials)stays('Test '+t.id,'trial',newTrial(t.id));
for(const [view,level] of [['campaign',48],['campaign',50],['assist'],['gold']])stays('Sample '+view,'trial',benefitSample(view,level));
for(const level of [34,120,1500,2760])stays('Link '+level,'trial',passBoard(writePass({day:null,deal:0,level,score:900,face:0})));
for(const r of RECIPES)stays('Workbench '+r.id,'trial',Object.assign(makeLevel(1,7,{recipe:r.id,shape:r.shapes[0]}),{custom:true}));
stays('Practice bonus','trial',bonusBoard(12));
// A level somebody drew, and a moment of a game tried again. Only the way back, 3.0.1, throws these away.
{let n=7;const rand=()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296};for(const made of ['own','Ab3'])for(let k=0;k<6;k++)stays('Made '+k,'trial',madeBoard(surprise(save(),rand),made))}
for(const l of [34,150,1260])stays('Again '+l,'trial',Object.assign(core(makeLevel(l)),{introduced:true,fromGame:true,events:[],changedHazards:[]}));
// Everything else that can lie in a save.
for(let l=1;l<=3000;l+=l<130?1:23)for(const slot of ['journey','replay'])stays('Level '+l,slot,makeLevel(l));
for(let day=20800;day<20860;day++)stays('File '+day,'challenge',Object.assign(fileBoard(day),{day}));
stays('Opening','bonus',openingBoard());for(let c=1;c<=300;c+=3)stays('Bonus '+c,'bonus',bonusBoard(c));
for(const id of Object.keys(SHIFTS))for(const round of [1,2,3,7,10])if(round<=countFor(id))stays('Shift '+id,id,shiftBoard(id,round,0,5),afterShiftMove);
for(const c of [1,2,9])stays('Payday '+c,'payday',Object.assign(paydayBoard(c)));
assert.ok(['race','mix','fire','coins'].every(k=>kinds.trial.has(k)),[...kinds.trial].join());
// A board from a later version in the practice slot is thrown away, as practice always is.
for(const f of [b=>{b.goals=[{kind:'beat',total:3,done:0}]},b=>{b.shape='moon-base'}]){const b=makeLevel(34);f(b);const s=setAside(save({mode:'trial',trial:b}));assert.equal(s.trial,null);assert.ok(!s.shelved)}
console.log(boards+' boards of every kind are still there after a new start. Goals in practice: '+[...kinds.trial].join(', ')+'.');
