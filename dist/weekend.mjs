// Benefits events occupy the trial slot. The journal is append-only by local
// Monday, so switching time zones, loading a backup or opening last week's
// board can't discard records or turn a replay into a second payday.
import {sceneOf,epilogue} from './redline-story.mjs';
import {makeLevel,move,guardianClock} from './engine.mjs';
import {COMP} from './office.mjs';

const roster=[
 ['Lost & Found','key-tag','first','row col',[2,1,6],'Swap the two Rockets to punch through a row and a column.'],
 ['Accounting','abacus','walls','bomb',[7,8,9],'Slide the Popper against a wall of crates to make space.'],
 ['Human Resources','coffee-mug','teatime','row',[10,11,12],'Aim the Rocket through a row of bubbles for a chain reaction.'],
 ['Records','tall-stacks','papertrail','plane bomb',[13,14,15],'Fly the Popper into a stack of Paperwork. Two hits wipe the ink from a row.'],
 ['IT Support','cooling-fan','wind','col',[16,17,18],'Gravity turns every three moves. A Rocket can clear a path before the turn.'],
 ['Executive','crown','seams','prism',[19,22,23],'Match against the stitches to tear them. Try making a power beside the Confetti Bomb.']
];
// Actual nine-move cumulative scores on these exact boards. The three ghosts
// play quietly in parallel. See weekend-test.mjs for replay and tuning.
const ghosts=[
 [[570,620,830,890,1080,1110,1220,1320,1350],[570,680,980,1020,1070,1170,1360,1420,1630],[570,620,1100,1390,1440,1710,1760,1950,2050]],
 [[55,125,315,465,530,655,710,740,770],[55,125,265,485,725,755,795,935,965],[260,290,320,435,465,515,555,1190,1230]],
 [[160,340,575,650,815,945,1035,1110,1345],[160,340,370,605,825,875,1005,1405,1605],[160,340,575,650,790,1015,1605,2170,2280]],
 [[335,770,825,885,915,1005,1035,1065,1120],[340,435,500,890,930,1065,1105,1275,1315],[340,435,500,890,930,1065,1380,1520,1570]],
 [[50,340,590,745,785,895,925,955,985],[50,115,430,620,675,745,910,1110,1250],[50,230,355,610,640,670,1000,1235,1445]],
 [[250,350,465,495,525,710,740,795,825],[250,350,410,440,505,850,905,995,1025],[250,280,425,455,930,1040,1095,1135,1285]]
];
const ranks=['Applicant','Shortlisted','Finalist','Employee of the Week'];
const raise=[10,20,35],payout=[10,15,25];
const acts=[
 ['Sign Here','first','row col',10,'Mix the two Rockets. Each piece cleared hurts Redline.','You need my signature to leave early. Catch it.'],
 ['Binding Terms','seams','bomb',12,'Clear pieces touching the stitches to tear open a path.','I stitched the fine print to the floor.'],
 ['Last Appeal','wind','prism',14,'Gravity turns every three moves. Mix the Confetti Bomb with a power for a big hit.','I appeal to a higher authority. The ceiling fan.']
];
const cuts=[
 ['ticket','shelves','compass'],
 ['envelope','bank-vault','butterfold'],
 ['heartfold','double-page','ribbon'],
 ['postcard','bookworm','diamond'],
 ['corner-cut','bridge','stagger'],
 ['arch','bow-tie','hourglass']
];
const health=[
 [112,86,194],[72,143,198],[102,156,159],[75,135,165],[120,89,151],[78,79,167]
];
const fmt=n=>n.toLocaleString('en-US');
const isEvent=view=>view==='employee'||view==='revenge';
const int=(n,max)=>Number.isSafeInteger(n)&&n>=0&&n<=max;
const object=o=>o!==null&&typeof o==='object'&&Object.getPrototypeOf(o)===Object.prototype;
const sheet=w=>w%roster.length;
const targets=w=>ghosts[sheet(w)].map(a=>a.at(-1));
const promotions=(w,n)=>targets(w).filter(t=>n>=t).length;
const total=(a,n)=>a.slice(0,n).reduce((sum,k)=>sum+k,0);
const history=(s,w)=>s.benefits?.week?.[w]??{best:0,cleared:0};
const earned=s=>new Set(Object.entries(s.benefits?.week??{}).filter(([,record])=>record.cleared===3).map(([w])=>sheet(+w)));
const formatDate=ms=>new Date(ms).toLocaleDateString('en-US',{month:'short',day:'numeric',timeZone:'UTC'});
function calendar(){
 const d=new Date(),day=(d.getDay()+6)%7;
 // Arithmetic on calendar fields in UTC avoids short/long daylight-saving days.
 const monday=Date.UTC(d.getFullYear(),d.getMonth(),d.getDate()-day);
 return {day,w:Math.floor((monday/86400000+3)/7),monday};
}
export function prepWeek(s){
 s.benefits??={};
 s.benefits.week??={};
 s.benefits.runs??={};
 return s.benefits.week;
}
export function validWeek(s){
 const weeks=s?.benefits?.week,runs=s?.benefits?.runs;
 if(runs!==undefined&&(!object(runs)||!Object.entries(runs).every(([view,r])=>
  isEvent(view)&&object(r)&&Object.keys(r).length===3&&r.moves?.length>0&&
  (view!=='revenge'||r.stage<=history(s,r.w).cleared)&&replay(view,r)?.status==='playing')))return false;
 return weeks===undefined||object(weeks)&&Object.entries(weeks).every(([w,r])=>
  /^(0|[1-9][0-9]{0,5})$/.test(w)&&object(r)&&Object.keys(r).length===2&&int(r.best,100000000)&&int(r.cleared,3));
}
export function weekSummary(s){
 const {w,day}=calendar(),{best,cleared}=history(s,w),count=promotions(w,best);
 return {
  employee:count===3?'Top honors · '+fmt(best):'Promotions · '+count+'/3',
  revenge:day<4?'Fri–Sun · Practice now':cleared===3?'Weekend cleared':'Stage '+(cleared+1)+' of 3'
 };
}

function opening(b,powers){
 const [first,second]=powers.split(' '),n=b.n,mid=(n-1)/2;
 const weight=i=>Math.abs(i%n-mid+(second ? 0.5 : 0))+Math.abs(Math.floor(i/n)-mid);
 const open=i=>b.mask[i]&&b.tiles[i]&&!b.tiles[i].cargo&&!b.obstacles[i];
 const pair=i=>i%n<n-1&&open(i+1)&&!b.seams.some(e=>e.a===i&&e.b===i+1||e.a===i+1&&e.b===i);
 const spot=b.mask.map((_,i)=>i).filter(i=>open(i)&&(!second||pair(i))).sort((a,c)=>weight(a)-weight(c)||a-c)[0];
 b.tiles[spot].p=first;
 if(second)b.tiles[spot+1].p=second;
}
function build(w,view,stage,practice){
 const j=sheet(w),boss=view==='revenge';
 const [department,cut,recipe,powers,,tip]=roster[j];
 const [title,terrain,bossGift,turns,instruction]=acts[stage];
 const moves=boss?turns:9;
 const b=makeLevel(boss?30+30*stage:5+50*j,5081+j*137+stage*47,{
  shape:boss?cuts[j][stage]:cut,recipe:boss?terrain:recipe,boss
 });
 opening(b,boss?bossGift:powers);
 if(boss)b.bossHP=b.maxHP=health[j][stage];
 else b.goals=[{kind:'race',total:targets(w)[2],done:0}];
 return Object.assign(b,{weekEvent:view,weekStage:stage,weekId:w,weekMoves:[],practiceWeek:practice,
  weekName:boss?title:department,weekTip:boss?instruction:tip,
  custom:true,partner:0,charge:0,uses:0,foldUsed:true,moves,initialMoves:moves});
}
export function weekAction(s,view,demo,dataset){
 const {action}=dataset;
 view=dataset.view||view;
 const res={changed:false,toast:''};
 if(!isEvent(view))return res;
 const practice=!!demo||String(dataset.practice)==='1';
 if(action==='week-view')return {...res,view};
 if(action==='week-resume'){
  const b=resumeBoard(s,view,demo);
  if(b)res.board=b;
  return res;
 }
 if(action!=='week-start')return res;
 const {w,day}=calendar(),stage=Number(dataset.stage??0);
 if(!int(stage,view==='employee'?0:2))return res;
 if(!practice&&view==='revenge'){
  if(day<4)return {...res,view,toast:'Weekend prizes open on Friday. Practice is always open.'};
  if(stage>history(s,w).cleared)return {...res,view,toast:'Clear the previous stage first.'};
 }
 const board=build(w,view,stage,practice);
 return {...res,board,changed:trackWeek(s,board)};
}
export function afterWeekMove(prev,next,frames=[],a,b){
 if(!isEvent(prev?.weekEvent)||next?.weekEvent!==prev.weekEvent||prev.status!=='playing'||
  next.turn!==prev.turn+1||next.moves!==prev.moves-1)return false;
 a??=frames[0]?.a??frames[0]?.powerFX?.[0]?.i;
 b??=frames[0]?.b??a;
 if(!Number.isInteger(a)||!Number.isInteger(b))return false;
 next.weekMoves=[...prev.weekMoves,[a,b]];
 if(prev.weekEvent==='employee'){
  // Finish all nine moves even after a promotion, for higher ranks and bests.
  const [min,,top]=targets(prev.weekId);
  next.status=next.moves?'playing':next.score>=min?'won':'lost';
  next.goals[0].done=Math.min(top-Number(!!next.moves),next.score);
  for(const f of frames)if(f.state?.turn===next.turn)f.state.goals[0].done=Math.min(top,f.state.score);
 }
 return true;
}

// Rebuild exclusively from bounded input pairs. No imported tiles, scores,
// boss damage or prize quantities are trusted when resuming a paid event.
function replay(view,{w,stage,moves},practice=false){
 if(!isEvent(view)||!int(w,999999)||!int(stage,view==='employee'?0:2)||
  !Array.isArray(moves)||moves.length>14)return null;
 let run=build(w,view,stage,practice);
 for(const pair of moves){
  if(!Array.isArray(pair)||pair.length!==2||!pair.every(i=>Number.isInteger(i)&&run.mask[i]))return null;
  const r=move(run,...pair,{record:false});
  if(!r.valid||!afterWeekMove(run,r.state,[],...pair))return null;
  run=r.state;
 }
 return run;
}
function replayOK(b){
 if(typeof b.practiceWeek!=='boolean')return false;
 const run=replay(b.weekEvent,{w:b.weekId,stage:b.weekStage,moves:b.weekMoves},b.practiceWeek);
 return run?.status===b.status&&run.score===b.score&&run.turn===b.turn&&run.bossHP===b.bossHP&&run.moves===b.moves;
}
export function trackWeek(s,b){
 const view=b?.weekEvent;
 if(!isEvent(view)||b.practiceWeek!==false)return false;
 if(!b.turn||b.status!=='playing'){
  if(!s.benefits?.runs?.[view])return false;
  delete s.benefits.runs[view];
 }else{
  prepWeek(s);
  s.benefits.runs[view]={w:b.weekId,stage:b.weekStage,moves:b.weekMoves.map(pair=>pair.slice())};
 }
 return true;
}
function resumeBoard(s,view,demo){
 const r=!demo&&s.benefits?.runs?.[view];
 if(r){
  const board=replay(view,r);
  if(board?.status==='playing')return board;
 }
 const b=s.trial;
 return b?.weekEvent===view&&b.status==='playing'&&b.turn&&(!demo||b.practiceWeek)?b:null;
}
export function fileWeek(s,b){
 if(!isEvent(b?.weekEvent)||s.mode!=='trial'||s.trial!==b||b.rewarded||
  !['won','lost'].includes(b.status)||!replayOK(b))return false;
 const {w,day}=calendar(),record=history(s,w),boss=b.weekEvent==='revenge';
 trackWeek(s,b);
 b.rewarded=true;
 b.reward=0;
 // A prior week's trial may be resumed to see the finish, never to claim
 // an award from a different roster or jump past that weekend's checkpoints.
 if(b.practiceWeek||b.weekId!==w||boss&&(day<4||b.weekStage>record.cleared)){
  b.weekExpired=!b.practiceWeek;
  b.practiceWeek=true;
  return true;
 }
 if(boss){
  if(b.status==='won'&&record.cleared===b.weekStage){
   b.newPin=b.weekStage===2&&!earned(s).has(sheet(w));
   b.reward=payout[record.cleared++];
  }
 }else{
  b.personalBest=b.score>record.best;
  b.priorRank=promotions(w,record.best);
  record.best=Math.max(record.best,b.score);
  b.reward=total(raise,promotions(w,record.best))-total(raise,b.priorRank);
 }
 prepWeek(s)[w]=record;
 s.coins+=b.reward;
 return true;
}

// Each department has a permanent enamel pin, drawn from folded paper shapes.
export const pins=[
 ['Missing Key','#196d66','<path d="M29 40 14 55l1 5 7-1 1-5 5-1 7-8z"/><circle cx="39" cy="35" r="10" fill="none" stroke="#ffe0a2" stroke-width="7"/>','It opens a drawer full of identical keys.'],
 ['Petty Cash','#995223','<path d="m32 20 20 19-20 19-20-19z"/><path d="m32 20 20 19-20 19z" fill="#ef9728"/><rect x="26" y="33" width="12" height="12" fill="#995223"/>','A square coin. It stopped rolling under the cabinet.'],
 ['Tea Break','#ab394d','<path d="M14 32h31l-4 17-5 4H23l-6-5zm-1 23h33l-4 3H17z"/><path d="M43 35q18-3 3 11l-6 1M26 29l-4-5 5-5m7 10-4-5 5-5" fill="none" stroke="#ffe0a2" stroke-width="3"/>','A ten-minute break, steeped for three days.'],
 ['Folded File','#674490','<path d="m14 26 15-1 5 5 16-2-3 22-30 3z"/><path d="m12 35 35-3 5 20-35 1z" fill="#ffa947"/><path d="M18 38h13v5H18z"/>','Contents classified as marginally interesting.'],
 ['Hot Fix','#24649f','<path d="m33 19 13 1-12 15 13-1-28 25 9-18-12 1z"/><path d="m28 41 19-7-28 25z" fill="#ffc449"/>','Repairs any problem that goes away on its own.'],
 ['Acting CEO','#763047','<path d="m12 27 11 8 9-14 9 14 11-8-6 20H18zm6 23h28v5H18z"/><path d="M32 21v26h14l6-20-11 8z" fill="#ffc34a"/>','Officially in charge until the cat wakes up.']
];
const eventName=view=>view==='employee'?'Employee of the Week':'Redline’s Revenge';
export function pin(k){
 return '<svg class="wk-pin" viewBox="0 0 64 72" aria-hidden="true"><path fill="#b8333c" d="M17 0h30v19L32 29 17 19z"/><path fill="#ffc865" d="M22 0h4v22l-4-3zm16 0h4v19l-4 3z"/><path fill="#f2ac37" d="m32 10 25 13 4 27-22 20-27-6L2 39 16 16z"/><circle cx="32" cy="39" r="25" fill="'+pins[k][1]+'" stroke="#fff0b9" stroke-width="3"/><g fill="#ffe0a2">'+pins[k][2]+'</g></svg>';
}
const link=(view,practice,stage,caption,kind='rr-gold')=>
 '<button class="rr-btn '+kind+'" data-action="week-start" data-view="'+view+'" data-stage="'+stage+'" data-practice="'+Number(practice)+'">'+caption+'</button>';
const returnTo=b=>'<button class="rr-btn rr-plain" data-action="week-view" data-view="'+b.weekEvent+'" data-practice="'+Number(b.practiceWeek)+'">'+(b.weekEvent==='employee'?'Standings':'All stages')+'</button>';
function chart(w,draw,score,mode,turn=9){
 const j=sheet(w);
 return '<div class="wk-chart">'+roster[j][4].map((id,i)=>{
  const target=targets(w)[i],hit=score>=target,live=mode==='live';
  return '<div class="wk-strip'+(hit?' wk-hit':'')+'">'+draw(id)+'<div><b>'+COMP[id].name+'</b><small>'+ranks[i+1]+'</small></div><div><b>'+fmt(target)+'</b><small>'+(live?'Now '+fmt(ghosts[j][i][turn-1]??0):hit?'✓ '+(mode==='main'?'Paid':'Reached'):'+'+raise[i]+' coins')+'</small></div></div>';
 }).join('')+'</div>';
}
function exhibit(s){
 const won=earned(s);
 return '<section class="wk-cabinet"><h2>Weekend pins · '+won.size+'/6</h2><div class="wk-medals">'+
  pins.map(([name,,story],k)=>'<details class="'+(won.has(k)?'wk-kept':'wk-blank')+'"><summary>'+pin(k)+'<strong>'+name+'</strong><small>'+(won.has(k)?'Collected ✓':'Locked')+'</small></summary><p>'+(won.has(k)?story:'Clear all three stages during '+roster[k][0]+' week.')+'</p></details>').join('')+
  '</div></section>';
}
function stageList(w,cleared,practice){
 return '<div class="wk-chart">'+acts.map(([title,,,moves],i)=>{
  const won=cleared>i,locked=!practice&&cleared<i;
  return '<div class="wk-strip '+(won?'wk-hit':'')+'"><span class="wk-stub">'+(won?'✓':i+1)+'</span><div><b>'+title+'</b><small>'+moves+' moves · '+health[sheet(w)][i]+' HP</small></div>'+
   link('revenge',practice||locked,i,practice||locked?'Practice':won?'Replay':'Play',practice||won||locked?'rr-plain':'')+'</div>';
 }).join('')+'</div>';
}
function banner(draw,w,boss,title,label,details,cta=''){
 const j=sheet(w);
 return '<div class="wk-poster'+(boss?' wk-red':'')+'"><div class="wk-portrait">'+draw(boss?24:0)+(boss?pin(j):'<span aria-hidden="true">★</span>')+'</div><div><small>'+label+'</small><h2>'+title+'</h2><p>'+details+'</p></div>'+cta+'</div>';
}
export function weekPage(s,draw,view,demo=false){
 const {w,day,monday}=calendar(),boss=view==='revenge',j=sheet(w);
 const {best,cleared}=history(s,w),practice=!!demo||boss&&day<4;
 const active=resumeBoard(s,view,demo),hasTrial=!!active;
 const dates=formatDate(monday+(boss?4:0)*86400000)+' – '+formatDate(monday+6*86400000);
 const resume=hasTrial?'<button class="rr-btn rr-gold" data-action="week-resume" data-view="'+view+'">Resume '+(active.practiceWeek||w!==active.weekId?'practice':boss?'stage '+(active.weekStage+1):'race')+' · '+active.moves+' left</button>':'';
 const label=roster[j][0]+' · '+dates;
 const header='<section class="sectionwrap rr-court wk-page"><header><button data-action="benefits" aria-label="Back to Events">‹</button><h1>'+eventName(view)+'</h1></header>';
 if(boss){
  const title=practice?'Practice open':cleared===3?'Weekend cleared':'Stage '+(cleared+1)+' of 3';
  return header+banner(draw,w,true,title,label,'Take down Redline in three battles for the '+pins[j][0]+' pin.',resume)+
   '<p class="wk-note">Friday through Sunday, local time. '+(practice?'Practice any stage for free. No rewards or records.':'First clears earn 10, 15 and 25 coins. Each win saves your place until Monday.')+'</p>'+
   stageList(w,demo?0:cleared,practice)+exhibit(s)+'</section>';
 }
 const victories=Object.entries(s.benefits?.week??{}).filter(([id,r])=>promotions(+id,r.best)===3).length;
 const rank=promotions(w,best);
 return header+banner(draw,w,false,demo?'Practice':ranks[rank],label,'Best '+fmt(best)+' · '+victories+' top '+(victories===1?'finish':'finishes'),resume||link(view,practice,0,practice?'Practice · 9 moves':'Race · 9 moves'))+
  '<p class="wk-note">Race three simulated coworkers on one board. Tie or beat each score to earn its promotion. '+(demo?'Practice pays no rewards.':'Each promotion pays once a week.')+'</p>'+
  chart(w,draw,demo?0:best,'main')+
  '<p class="wk-note">A new department takes over Monday at midnight, local time. Your best finish stays on file.</p>'+
  (resume?link(view,practice,0,'Restart race','rr-plain'):'')+'</section>';
}

export function weekIntro(b,draw){
 const boss=b.weekEvent==='revenge',j=sheet(b.weekId),end=b.status!=='playing',practice=b.practiceWeek;
 const headline=boss?'Stage '+(b.weekStage+1)+' of 3':b.weekName;
 const rules=boss?'Clear pieces to drain Redline’s health. Match beside the tape to unlock tiles. At half health, Redline attacks every two moves.':'Race three simulated coworkers on the same board. Ties go to you. Reach the first score to win, then aim higher.';
 return banner(draw,b.weekId,boss,headline,(practice?'Practice · ':'')+eventName(b.weekEvent),
   b.moves+' moves'+(b.turn?' left':'')+' · '+(boss?b.bossHP+' HP':fmt(b.score)+' points'))+
  '<section class="rr-brief wk-brief">'+(boss?'<blockquote>“'+acts[b.weekStage][5]+'” — Redline</blockquote>':chart(b.weekId,draw,b.score,'live',b.turn))+
  '<p>'+rules+'</p><div class="rr-tip">'+b.weekTip+'</div>'+
  '<p class="rr-small">'+(practice?'Practice only. No scores, prizes or streak changes.':boss?'First clear · +'+payout[b.weekStage]+' coins. Finish all three for the '+pins[j][0]+' pin.':'First promotions pay 10, 20 and 35 coins.')+'</p>'+
  '<button class="rr-btn" data-action="'+(end?'result':'start-board')+'">'+(end?'See results':b.turn?'Resume':practice?'Start practice':boss?'Battle Redline':'Start race')+'</button></section>';
}
export function weekResult(s,b,draw){
 const boss=b.weekEvent==='revenge',win=b.status==='won',j=sheet(b.weekId),stage=b.weekStage;
 const practice=b.practiceWeek,rank=promotions(b.weekId,b.score);
 const remaining=targets(b.weekId)[rank]-b.score;
 const prize=practice?b.weekExpired?'This event ended. You finished in practice.':'Practice only. No rewards or score changes.':
  b.reward?'+'+b.reward+' coins · '+(boss?'Stage cleared':(rank-b.priorRank)+' new promotion'+(rank-b.priorRank===1?'':'s')):win?'Reward already filed.':'Try again for free.';
 const title=boss?win?stage===2?'Revenge denied!':'Stage '+(stage+1)+' cleared':'Redline held on':rank?ranks[rank]:'Almost there!';
 const detail=boss?(win?'“'+['My signature is on the loose.','Quick, find me more thread!'][stage]+'” — Redline':'“'+sceneOf(b).lose+'” — Redline<br>'+b.bossHP+' HP left. '+b.weekTip):rank===3?'You beat all three scores or tied them.':fmt(remaining)+' more points for '+ranks[rank+1]+'.';
 const next=win&&boss&&stage<2&&!b.weekExpired&&calendar().w===b.weekId;
 return banner(draw,b.weekId,boss,title,practice?'Practice':b.personalBest?'New best':eventName(b.weekEvent),boss?b.weekName:fmt(b.score)+' points')+
  '<section class="rr-brief wk-brief">'+(boss?'':chart(b.weekId,draw,b.score,'result'))+
  (boss&&win&&stage===2?epilogue(sceneOf(b)):'<p>'+detail+'</p>')+'<div class="wk-award">'+(b.newPin?pin(j)+'<span>'+pins[j][0]+' pin<br>'+prize+'</span>':prize)+'</div>'+
  (next?link(b.weekEvent,practice,stage+1,'Next · '+acts[stage+1][0]):'')+
  '<div class="rr-options">'+(b.weekExpired?'':link(b.weekEvent,practice,stage,'Retry',''))+returnTo(b)+'</div></section>';
}

export function weekAnnouncement(b){
 const boss=b.weekEvent==='revenge';
 const info=boss?'Redline has '+b.bossHP+' health. '+(b.bossHP?'Red tape in '+guardianClock(b).remaining+' moves. ':''):
  'You have '+b.score+' points. '+roster[sheet(b.weekId)][4].map((id,i)=>COMP[id].name+' has '+(ghosts[sheet(b.weekId)][i][b.turn-1]??0)+'. ').join('');
 return info+b.moves+(b.moves===1?' move left.':' moves left.');
}
export function weekMeta(b){
 const boss=b.weekEvent==='revenge',rank=promotions(b.weekId,b.score);
 const cue=boss?b.bossHP?'Tape in '+guardianClock(b).remaining+' · '+(b.phase===2?'3 locks':'2 locks'):'Redline defeated':
  rank===3?'Top score!':'Goal '+fmt(targets(b.weekId)[rank])+' · '+rank+'/3';
 return '<button class="board-info" data-action="goals"><span>'+(b.practiceWeek?'Practice · ':'')+cue+'</span><b class="info-icon" aria-hidden="true">i</b></button>';
}
export function weekHUD(b){
 const boss=b.weekEvent==='revenge',j=sheet(b.weekId),goal=targets(b.weekId)[2];
 const meter=(value,max)=>'<i><em style="width:'+Math.min(100,100*value/max).toFixed(1)+'%"></em></i>';
 const hp='<b>Redline · Stage '+(b.weekStage+1)+'/3</b><strong>'+b.bossHP+'/'+b.maxHP+' HP</strong>'+meter(b.bossHP,b.maxHP);
 const race='<b>Pip</b><strong>'+fmt(b.score)+'</strong>'+meter(b.score,goal)+'<div>'+roster[j][4].map((id,i)=>'<span>'+COMP[id].name+' <b>'+fmt(ghosts[j][i][b.turn-1]??0)+'</b></span>').join('')+'</div>';
 return '<div class="moves'+(b.moves<3?' danger':'')+'"><span>MOVES</span><b>'+b.moves+'</b></div>'+
  '<button class="wk-hud'+(boss?' wk-red':'')+'" data-action="goals" aria-label="Review rules. '+weekAnnouncement(b)+'">'+(boss?hp:race)+'</button>';
}
