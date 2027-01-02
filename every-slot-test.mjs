// A page that opens again finds every board as it was left. setAside() runs over the save on every start, and it may
// only put away what this version has never heard of. So here is one of everything that can lie in any slot of the
// save: dealt by the code that deals it in the game, played for three moves, stored, opened again.
// A new kind of board belongs in this list.
import assert from 'node:assert/strict';
import {makeLevel,move,suggest,legalMoves,powerLesson,POWERS,FOLDS,RECIPES,SHAPES} from './dist/engine.mjs';
import {init,prepBoard} from './dist/progress.mjs';
import {onDuty,chargeUp} from './dist/crew.mjs';
import {rivalBoard,afterRivalMove} from './dist/rival.mjs';
import {weekAction,afterWeekMove} from './dist/weekend.mjs';
import {bonusBoard} from './dist/bonus.mjs';
import {openingBoard,OPENING} from './dist/opening-bonus.mjs';
import {rushBoard,afterRushMove} from './dist/rush.mjs';
import {rescueBoard,afterRescueMove} from './dist/rescue.mjs';
import {paydayBoard,afterPaydayMove} from './dist/payday.mjs';
import {shiftBoard,afterShiftMove,SHIFTS,countFor} from './dist/shifts.mjs';
import {afterConceptMove} from './dist/futures.mjs';
import {tests,newTrial} from './dist/testroom.mjs';
import {lessons,combinationBoard,foldingBoard} from './dist/training.mjs';
import {benefitSample,samples} from './dist/benefits.mjs';
import {passBoard,writePass} from './dist/pass.mjs';
import {madeBoard,surprise} from './dist/maker.mjs';
import {fileBoard,FIRST_FILE} from './dist/today-file.mjs';
import {core} from './dist/replay.mjs';
import {encodeSave,readSave,setAside} from './dist/transfer.mjs';
const same=x=>JSON.parse(JSON.stringify(x));
const at=(highest,x={})=>({...init({version:2,coins:900,highest,stars:Object.fromEntries(Array.from({length:highest-1},(_,i)=>[i+1,3])),streak:7,companions:{0:1,1:2},equipped:1,boosts:{cut:2,cross:1,prism:1},
 settings:{theme:'dark',music:true,sound:true,muted:false,musicVolume:40,soundVolume:72,motion:true,haptic:true,training:true},mode:'journey',journey:null}),...x});
// What attempt() in app.mjs does to a board around a move, for the kinds of board that are here.
function after(s,n,frames,a,b){
 if(s.weekEvent)afterWeekMove(s,n,frames,a,b);
 if(s.rival)afterRivalMove(s,n,frames,a,b);
 if(s.payday)afterPaydayMove(s,n,frames,a,b);
 if(s.bonus&&kind==='rush')afterRushMove(s,n,frames);
 if(s.bonus&&kind==='rescue')afterRescueMove(s,n,frames);
 if(s.concept)afterConceptMove(s,n,frames);
 if(n.shift)afterShiftMove(s,n);
 if(!s.payday&&!s.rival&&!s.weekEvent)chargeUp(n,1);
}
let kind='',count=0,halfway=0;const goals=new Set,lost=[];
// `file`: this slot also travels in a backup and in a cloud copy.
async function check(name,mode,start,{file=false,highest=start.bonus===OPENING?700:Math.max(700,start.level+1)}={}){
 let b=start;count++;
 for(let k=0;k<=3;k++){
  for(const g of b.goals)goals.add(g.kind);
  if(b.status!=='playing')break;if(k===3)halfway++;
  const s=at(highest,{[mode]:b,mode}),was=same(s),page=setAside(same(s)),where=name+' after '+k+' moves';
  if(!page[mode]||page.mode!==mode||page.shelved)lost.push(where);
  else{
   assert.deepEqual(same(page),was,where+' changed when the page opened');
   if(file){const back=await readSave(new Blob([encodeSave(s)])),now=same(back[mode]),then=was[mode];
    for(const x of ['events','changedHazards','spare'])delete then[x];
    // Payday goes as moves and is played again, and notes for the screen stay at home.
    for(const x of Object.keys(mode==='payday'?{tiles:1,loot:1,moves:1,turn:1,goals:1,rng:1}:then))assert.deepEqual(now[x],then[x],where+': '+x+' changed on its way through a file')}
  }
  if(k===3)break;
  const go=(m)=>{if(!m)return null;const r=move(b,m.a,m.b);return r.valid?[r,m]:null};
  let hit=go(b.opening)||go(suggest(b));for(const m of hit?[]:legalMoves(b))if(hit=go(m))break;assert(hit,where+' has no move');
  const [r,m]=hit;after(b,r.state,r.frames,m.a,m.b);b=same(r.state);
 }
}
const ours=b=>{prepBoard(at(Math.max(2,b.level)),onDuty(b,1));return b};
for(const l of [1,2,8,34,50,95,104,150,283,300,311,600,1001,1260,1500,1777,2000,2400,3100,4200,5200,5990])await check('level '+l,'journey',ours(makeLevel(l)),{file:true,highest:l});
await check('a level again','replay',ours(makeLevel(41)),{file:true});
for(let d=0;d<8;d++){const b=fileBoard(FIRST_FILE+d);b.day=FIRST_FILE+d;await check('file '+(d+1),'challenge',b,{file:true})}
for(const mode of ['bonus','trial']){const file=mode==='bonus',mark=b=>file?b:Object.assign(b,{previewBonus:true});
 kind='bonus';for(let n=1;n<=64;n+=file?1:7)await check(mode+' stage '+n,mode,mark(bonusBoard(n)),{file});
 await check(mode+' first stage',mode,mark(openingBoard()),{file});
 kind='rush';for(const n of [4,6,8,10,12])for(const clock of [true,false])await check(mode+' rush '+n+clock,mode,mark(rushBoard(n,{clock})),{file});
 kind='rescue';for(const n of [3,7,11,15])for(const clock of [true,false])for(const tries of [0,2])await check(mode+' rescue '+n+clock+tries,mode,mark(rescueBoard(n,{clock,tries})),{file});
 kind='';}
for(const n of [1,2,3,9,20])await check('payday '+n,'payday',paydayBoard(n),{file:true});
for(const id of Object.keys(SHIFTS))for(const round of [1,2,3].filter(r=>r<=countFor(id)))await check('shift '+id+' '+round,id,shiftBoard(id,round,0,77),{file:true});
// Practice, and everything else that is played in its place. None of it is in a file, all of it waits at home.
for(let id=1;id<=20;id++)for(const practice of [false,true])await check('rival '+id+(practice?' practice':''),'trial',rivalBoard(id,practice));
for(const [view,stages] of [['employee',1],['revenge',3]])for(let stage=0;stage<stages;stage++){const r=weekAction(at(700),view,true,{action:'week-start',stage,practice:'1'});assert(r.board,view);await check(view+' '+stage,'trial',r.board)}
{const r=weekAction(at(700),'employee',false,{action:'week-start',stage:0});assert(r.board&&!r.board.practiceWeek);await check('employee of this week','trial',r.board)}
for(const id of tests.keys()){kind=/^bonus-/.test(id)?'bonus':'';await check('test room '+id,'trial',newTrial(id))}kind='';
for(const id of lessons)await check('lesson '+id,'trial',powerLesson(id));
{const all=Object.keys(POWERS);for(const p of all)for(const q of all)if(all.indexOf(p)<=all.indexOf(q))await check('mix '+p+' '+q,'trial',onDuty(combinationBoard([p,q]),1))}
for(const f of Object.keys(FOLDS))await check('fold '+f,'trial',onDuty(foldingBoard(f),1));
for(const [id,l] of [...samples.map(l=>['campaign',l]),['assist',8],['gold',10]])await check('sample '+id+l,'trial',benefitSample(id,l));
for(const r of RECIPES)await check('board lab '+r.id,'trial',Object.assign(makeLevel(27,3,{recipe:r.id,shape:SHAPES[0].id,boss:false}),{custom:true,labConfig:{recipe:r.id}}));
for(const h of SHAPES)await check('board lab '+h.id,'trial',Object.assign(makeLevel(27,3,{recipe:RECIPES[0].id,shape:h.id,boss:false}),{custom:true}));
await check('a friend’s level','trial',passBoard(writePass({day:null,deal:0,level:62,score:4210,face:7})));
{let n=7;const rand=()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296};for(let k=0;k<12;k++)await check('made '+k,'trial',Object.assign(madeBoard(surprise(at(700),rand)),{made:'own',madeName:'Mine'}))}
for(const l of [41,150,311,1260,2400])await check('a moment of a game again '+l,'trial',Object.assign(core(ours(makeLevel(l))),{introduced:true,fromGame:true,events:[],changedHazards:[]}));
assert.deepEqual(lost,[],lost.length+' boards were thrown away when the page opened');
for(const k of ['race','mix','fire','concept','color','cargo','obstacles'])assert(goals.has(k),'no board here asks for '+k);
// A word nobody here knows still goes: put away from a slot that travels, thrown away from practice.
for(const change of [b=>{b.goals=[{kind:'tango',total:3,done:0}]},b=>{b.shape='moon-base'},b=>{b.tiles.find(t=>t&&!t.cargo).p='comet'},b=>{b.obstacles[b.tiles.findIndex(t=>t)]={type:'fog',hp:1,goal:false}}]){
 for(const make of [()=>rivalBoard(3),()=>makeLevel(50)]){const b=make();change(b);const page=setAside(at(700,{trial:b,mode:'trial'}));assert.equal(page.trial,null);assert.equal(page.mode,'journey');assert(!('shelved' in page))}
 const b=ours(makeLevel(41));change(b);const page=setAside(at(41,{journey:b}));assert.equal(page.journey,null);assert.equal(page.shelved.journey.level,41);
}
// A race or a drawn sheet belongs in practice. In the place of a level it is news, as before.
for(const change of [b=>{b.goals=[{kind:'race',total:900,done:0}]},b=>{b.shape='drawn'}]){const b=ours(makeLevel(41));change(b);assert.equal(setAside(at(41,{journey:b})).journey,null)}
assert.equal(setAside(at(41,{trial:null,mode:'trial'})).mode,'journey');
console.log(count+' boards of every kind, '+halfway+' of them half played, are still there when the page opens again. Jobs: '+[...goals].join(', ')+'.');
