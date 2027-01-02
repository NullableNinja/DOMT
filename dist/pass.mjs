// Send a case to a friend. A link names a board, a score and a coworker's face. Nothing else.
//   #file/c/62/4210/7           level 62 of the campaign
//   #file/t20830/4210/4/7       Today's File for that date, with 4 moves to spare
//   #file/d20820.0/147/4210/7   the old Case of the Day, still readable
//   #file/d20820.5/147/4210/7   the fifth redeal of that day, for newer players
// There is no server. Anyone can type any score, so a board from a link never pays and never counts.
// The one exception is today's own file: a link to it opens the player's own copy, which pays once.
import {makeLevel,REDEAL} from './engine.mjs';
import {describeGoals} from './objectives.mjs';
import {boardRules,taughtBy} from './curriculum.mjs';
import {dailyConfig,redealSeed,dayIndex} from './progress.mjs';
import {ownMoves} from './spend.mjs';
import {isOpen} from './schedule.mjs';
import {COMP} from './office.mjs';
import {card} from './training.mjs';
import {FIRST_FILE,FILE_PAY,fileOn,isFile,fileBoard,fileName,fileDate,toSpare,beats} from './today-file.mjs';
import {fileStars,starText,fileThumb,fileView} from './today-card.mjs';

const SHAPE=/^#file\/(c|d(\d{5})\.(\d{1,2}))\/([1-9]\d{0,4})\/([1-9]\d{0,6})\/(0|[1-9]\d?)$/;
const DAILY=/^#file\/t(\d{5})\/([1-9]\d{0,6})\/(0|[1-9]\d?)\/(0|[1-9]\d?)$/;
const REDEALS=24,FIRST_DAY=20454,LAST_DAY=40000,FROM=10;
const fmt=n=>n.toLocaleString('en-US');

// Only numbers come out, each inside its own limits. Anything odd is null.
export function readPass(text){
 if(typeof text!=='string'||text.length>=50)return null;
 const t=DAILY.exec(text);
 if(t){
  const [day,score,spare,face]=t.slice(1).map(Number);
  if(face>=COMP.length||day<FIRST_FILE||day>LAST_DAY||spare>=fileBoard(day).moves)return null;
  const f=fileOn(day);return {file:true,day,deal:0,variant:f.variant,level:f.board,score,spare,face};
 }
 const m=SHAPE.exec(text);
 if(!m)return null;
 const [,kind,day,deal]=m,level=+m[4],score=+m[5],face=+m[6];
 if(face>=COMP.length)return null;
 if(kind==='c')return {day:null,deal:0,variant:0,level,score,face};
 const d=+day,k=+deal;
 if(d<FIRST_DAY||d>LAST_DAY||k>REDEALS)return null;
 if(k)return level<10||level>300||level%10===0?null:{day:d,deal:k,variant:redealSeed(d,k-1),level,score,face};
 const shared=dailyConfig(d);
 return shared.board===level?{day:d,deal:0,variant:shared.variant,level,score,face}:null;
}
export const writePass=p=>p.file?'#file/t'+p.day+'/'+p.score+'/'+p.spare+'/'+p.face:'#file/'+(p.day===null?'c':'d'+p.day+'.'+p.deal)+'/'+p.level+'/'+p.score+'/'+p.face;

// The pass for a board somebody just won, or null if a friend could not get the same one.
export function passFor(save,b){
 if(b?.status!=='won'||!(b.score>0))return null;
 const face=COMP[save.equipped]?save.equipped:0;
 let p=null;
 if(save.mode==='trial'){const from=readPass(b.pass);if(from)p={...from,score:b.score,spare:ownMoves(b),face}}
 else if(save.mode==='challenge'&&isFile(b,b.day))p={file:true,day:b.day,score:b.score,spare:ownMoves(b),face};
 else if(save.mode==='challenge'&&Number.isInteger(b.day)){
  const shared=dailyConfig(b.day);
  const deal=shared.board===b.level&&shared.variant===b.variant?0:b.variant>=REDEAL?Array.from({length:REDEALS},(_,k)=>k+1).find(k=>redealSeed(b.day,k-1)===b.variant):undefined;
  if(deal!==undefined)p={day:b.day,deal,level:b.level,score:b.score,face};
 }else if(['journey','replay'].includes(save.mode)&&b.level>=FROM&&!b.variant&&!b.custom&&!b.lab)p={day:null,deal:0,level:b.level,score:b.score,face};
 const link=p&&writePass(p);
 return link&&readPass(link)?link:null;
}

// A fresh practice copy. Staff, tools and equipment stay out of it, so everyone gets the same
// board. Campaign levels include the two moves Pip gives every new player.
export function passBoard(link){
 const p=readPass(link);if(!p)return null;
 const b=p.file?fileBoard(p.day):makeLevel(p.level,p.variant);
 b.partner=b.charge=b.uses=0;b.introduced=true;b.pass=link;
 if(p.day===null)b.moves+=COMP[0].moves;
 b.initialMoves=b.moves;
 return b;
}

const place=p=>p.day===null?'level '+fmt(p.level):'a Case of the Day';
export const passTitle=b=>{const p=readPass(b.pass);return p?.file?fileName(p.day):p?.day===null?'Level '+p.level:'Case of the Day'};
export function passText(link){
 const p=readPass(link);
 if(p.file)return 'DOMT file '+(p.day-FIRST_FILE+1)+' · '+starText(fileStars(p.day,p.spare))+' · '+toSpare(p.spare)+'. Your turn.';
 return 'I scored '+fmt(p.score)+' on '+place(p)+' at the Dept. of Matching Things. Your turn.';
}
export const isNew=save=>save.highest===1&&!save.stars?.[1];

// Rules on this board that the player has not been taught yet.
export function newRules(save,b){
 const known=new Set([...taughtBy(save.highest||1),...Object.keys(save.seen||{})]);
 return [...(isNew(save)?['intro']:[]),...(b.boss!=null&&save.highest<=10?['boss']:[]),...[...boardRules(b)].filter(r=>!known.has(r))];
}

const PLANE='<svg viewBox="0 0 32 32" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round" d="M28 4 4 15l8 4 3 9zM28 4 12 19"/></svg>';
export const passButton=link=>link?'<button class="dk-plain pf-send" data-action="pass-send" data-link="'+link+'" aria-label="Pass this file along">'+PLANE+'<small>Pass on</small></button>':'';

const rulesMarkup=rules=>{const shown=rules.slice(0,2);return shown.length?'<div class="pf-rules">'+shown.map(k=>k==='intro'?'<p>Swap two neighbors. Line up three of the same shape.</p>':card(k,true)).join('')+(rules.length>2?'<p>'+(rules.length-2)+' more '+(rules.length===3?'rule':'rules')+' on this board. Hold a piece to read about it.</p>':'')+'</div>':''};
// A file from a day that has not come yet, for this clock. A friend further east can be a day ahead.
export const tooEarly=(link,day)=>{const p=readPass(link);return !p?.file||p.day<=day?'':p.day===day+1?'That is tomorrow’s file. It opens here at midnight, and your link will still work.':'That file is not out yet. Keep the link for '+fileDate(p.day)+'.'};
const mine=(save,draw,p,you)=>side(draw,p.face,'Them',toSpare(p.spare),!!you&&beats(p,you))+side(draw,save.equipped||0,'You',you?toSpare(you.spare):'Not filed',!!you&&beats(you,p));
function fileOffer(save,p,link,draw,racing,day){
 const b=fileBoard(p.day),own=p.day===day&&isOpen(save,'file'),v=own?fileView(save,day):null;
 return '<div class="dk-end pf"><div class="pf-who"><i>'+draw(p.face)+'</i><h2>A friend solved '+fileName(p.day)+' with '+toSpare(p.spare)+'.</h2></div>'+
  (v?.won?'<div class="pf-two">'+mine(save,draw,p,v)+'</div>':'<div class="pf-same"><span class="tf-look">'+fileThumb(p.day)+'</span><p><b>Same file, same pieces.</b> '+(p.day===day?'From today':'From '+fileDate(p.day))+'. '+b.moves+' moves. '+describeGoals(b).map(g=>g.text).join(' · ')+'</p></div>')+
  rulesMarkup(newRules(save,b))+
  '<p class="pf-safe">'+(own?v.won?'You solved this one today. Another go is free.':'This is your own file for today too, so the first win pays '+FILE_PAY+' coins.':racing?'Just for fun, but a race you left halfway will start over.':'Just for fun. Your own game stays exactly as it is.')+'</p>'+
  '<div class="dk-actions"><button class="dk-plain" data-action="pass-leave">Not now</button><button class="dk-go" data-action="pass-play" data-link="'+link+'"><span>'+(v?.won?'Play again':v?.going?'Continue':'Play this file')+'</span></button></div></div>';
}
export function passOffer(save,link,draw,racing=false,day=dayIndex()){
 const p=readPass(link);if(p.file)return fileOffer(save,p,link,draw,racing,day);
 const b=passBoard(link),fresh=isNew(save);
 return '<div class="dk-end pf"><div class="pf-who"><i>'+draw(p.face)+'</i><h2>A friend scored '+fmt(p.score)+' on '+place(p)+'. Can you beat it?</h2></div>'+
  // The board says its goals in pictures a second later, which is enough on a first visit.
  (fresh?'':'<p class="pf-job"><b>'+b.moves+' moves.</b> '+describeGoals(b).map(g=>g.text).join(' · ')+'</p>')+
  rulesMarkup(newRules(save,b))+
  '<p class="pf-safe">'+(fresh?'Just for fun. Your own game starts at level 1, and it starts easy.':racing?'Just for fun, but a race you left halfway will start over.':'Just for fun. Your own game stays exactly as it is.')+'</p>'+
  '<div class="dk-actions">'+(fresh?'<button class="dk-plain" data-action="pass-start">Level 1</button>':'<button class="dk-plain" data-action="pass-leave">Not now</button>')+'<button class="dk-go" data-action="pass-play" data-link="'+link+'"><span>Play</span></button></div></div>';
}

const side=(draw,face,name,score,best)=>'<span class="'+(best?'best':'')+'"><i>'+draw(face)+'</i><small>'+name+'</small><b>'+score+'</b></span>';
// Files are compared by moves to spare, then by points. `link` is the friend's file when the player
// met it on their own copy of today's file.
function fileVerdict(p,you,won){
 if(!won)return ['Out of moves','Solve the file to put your moves up against theirs.'];
 const gap=you.spare-p.spare,points=you.score-p.score,n=Math.abs(gap),by=n+(n===1?' move':' moves');
 return gap>0?['You beat it!',by+' better. They should hear about this.']:gap?['Filed, but not beaten',by+' short of theirs. So close to smug.']:points>0?['You beat it!','The same moves to spare, and '+fmt(points)+' more points.']:points?['Filed, but not beaten','The same moves to spare. They are '+fmt(-points)+' points ahead.']:['A perfect tie','The same file, the same result. Redline is checking both.'];
}
export function passResult(save,b,draw,link=b.pass){
 const p=readPass(link),won=b.status==='won',gap=b.score-p.score,fresh=isNew(save),back=passFor(save,b),file=p.file,you={spare:ownMoves(b),score:b.score};
 const told=file?fileVerdict(p,you,won):null;
 const title=told?told[0]:!won?'Out of moves':gap>0?'You beat it!':gap?'Finished, but not beaten':'A perfect tie';
 const line=told?told[1]+(b.reward?' <b>+'+b.reward+' coins</b>':''):!won?'Finish the board to put your score up against theirs.':gap>0?fmt(gap)+' points clear. They should hear about this.':gap?fmt(-gap)+' points short. Spare moves are worth a lot.':'The same score. Redline is checking both.';
 const again='<button class="'+(won?'dk-plain':'dk-go')+'" data-action="retry"><span>Try again</span></button>';
 const send=back?'<button class="'+(fresh?'dk-plain wide':'dk-go')+'" data-action="pass-send" data-link="'+back+'"><span>Send one back</span></button>':'';
 const start='<button class="'+(won?'dk-go':'dk-plain wide')+'" data-action="pass-start"><span>Start from level 1</span></button>';
 return '<div class="dk-end pf"><h2>'+title+'</h2>'+(file?'<p class="pf-day">'+fileName(p.day)+' · '+fileDate(p.day)+'</p>':'')+'<div class="pf-two">'+(file?mine(save,draw,p,won?you:null):side(draw,p.face,'Them',fmt(p.score),won&&gap<0)+side(draw,save.equipped||0,'You',won?fmt(b.score):'Not finished',won&&gap>0))+'</div>'+
  '<p class="pf-job">'+line+(fresh?' There are thousands more levels, and they start easy.':'')+'</p>'+
  (fresh?won?send:start:'')+
  '<div class="dk-actions">'+(won?again+(fresh?start:send):'<button class="dk-plain" data-action="pass-leave">Home</button>'+again)+'</div>'+
  (won?'<button class="dk-link" data-action="pass-leave">'+(fresh?'Look around first':'Back to my own game')+'</button>':'')+'</div>';
}

// The phone's own share sheet if it has one, otherwise the clipboard, otherwise the plain link.
export async function sendPass(link,say,env=globalThis){
 if(!readPass(link))return;
 const here=env.location,base=/^https?:$/.test(here.protocol)?here.origin+here.pathname:'https://nullableninja.github.io/DOMT/';
 const url=base+link,text=passText(link);
 if(env.navigator.share)try{await env.navigator.share({text,url});return}catch(e){if(e?.name==='AbortError')return}
 try{await env.navigator.clipboard.writeText(text+'\n'+url);say('Link copied. Paste it to a friend.')}
 catch{env.prompt?.('Copy this link for a friend',url)}
}
