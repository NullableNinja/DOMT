// Send a case to a friend. A link names a board, a score and a coworker's face. Nothing else.
//   #file/c/62/4210/7           level 62 of the campaign
//   #file/d20820.0/147/4210/7   the shared Case of the Day
//   #file/d20820.5/147/4210/7   the fifth redeal of that day, for newer players
// There is no server. Anyone can type any score, so a shared board never pays and never counts.
import {makeLevel,REDEAL} from './engine.mjs';
import {describeGoals} from './objectives.mjs';
import {boardRules,taughtBy} from './curriculum.mjs';
import {dailyConfig,redealSeed} from './progress.mjs';
import {COMP} from './office.mjs';
import {card} from './training.mjs';

const SHAPE=/^#file\/(c|d(\d{5})\.(\d{1,2}))\/([1-9]\d{0,4})\/([1-9]\d{0,6})\/(0|[1-9]\d?)$/;
const REDEALS=24,FIRST_DAY=20454,LAST_DAY=40000,FROM=10;
const fmt=n=>n.toLocaleString('en-US');

// Only numbers come out, each inside its own limits. Anything odd is null.
export function readPass(text){
 const m=typeof text==='string'&&text.length<50&&SHAPE.exec(text);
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
export const writePass=p=>'#file/'+(p.day===null?'c':'d'+p.day+'.'+p.deal)+'/'+p.level+'/'+p.score+'/'+p.face;

// The pass for a board somebody just won, or null if a friend could not get the same one.
export function passFor(save,b){
 if(b?.status!=='won'||!(b.score>0))return null;
 const face=COMP[save.equipped]?save.equipped:0;
 let p=null;
 if(save.mode==='trial'){const from=readPass(b.pass);if(from)p={...from,score:b.score,face}}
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
 const b=makeLevel(p.level,p.variant);
 b.partner=b.charge=b.uses=0;b.introduced=true;b.pass=link;
 if(p.day===null)b.moves+=COMP[0].moves;
 b.initialMoves=b.moves;
 return b;
}

const place=p=>p.day===null?'level '+fmt(p.level):'a Case of the Day';
export const passTitle=b=>{const p=readPass(b.pass);return p?.day===null?'Level '+p.level:'Case of the Day'};
export function passText(link){const p=readPass(link);return 'I scored '+fmt(p.score)+' on '+place(p)+' at the Dept. of Matching Things. Your turn.'}
export const isNew=save=>save.highest===1&&!save.stars?.[1];

// Rules on this board that the player has not been taught yet.
export function newRules(save,b){
 const known=new Set([...taughtBy(save.highest||1),...Object.keys(save.seen||{})]);
 return [...(isNew(save)?['intro']:[]),...(b.boss!=null&&save.highest<=10?['boss']:[]),...[...boardRules(b)].filter(r=>!known.has(r))];
}

const PLANE='<svg viewBox="0 0 32 32" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round" d="M28 4 4 15l8 4 3 9zM28 4 12 19"/></svg>';
export const passButton=link=>link?'<button class="dk-plain pf-send" data-action="pass-send" data-link="'+link+'" aria-label="Pass this file along">'+PLANE+'<small>Pass on</small></button>':'';

export function passOffer(save,link,draw,racing=false){
 const p=readPass(link),b=passBoard(link),rules=newRules(save,b),fresh=isNew(save),shown=rules.slice(0,2);
 return '<div class="dk-end pf"><div class="pf-who"><i>'+draw(p.face)+'</i><h2>A friend scored '+fmt(p.score)+' on '+place(p)+'. Can you beat it?</h2></div>'+
  // The board says its goals in pictures a second later, which is enough on a first visit.
  (fresh?'':'<p class="pf-job"><b>'+b.moves+' moves.</b> '+describeGoals(b).map(g=>g.text).join(' · ')+'</p>')+
  (shown.length?'<div class="pf-rules">'+shown.map(k=>k==='intro'?'<p>Swap two neighbors. Line up three of the same shape.</p>':card(k,true)).join('')+(rules.length>2?'<p>'+(rules.length-2)+' more '+(rules.length===3?'rule':'rules')+' on this board. Hold a piece to read about it.</p>':'')+'</div>':'')+
  '<p class="pf-safe">'+(fresh?'Just for fun. Your own game starts at level 1, and it starts easy.':racing?'Just for fun, but a race you left halfway will start over.':'Just for fun. Your own game stays exactly as it is.')+'</p>'+
  '<div class="dk-actions">'+(fresh?'<button class="dk-plain" data-action="pass-start">Level 1</button>':'<button class="dk-plain" data-action="pass-leave">Not now</button>')+'<button class="dk-go" data-action="pass-play" data-link="'+link+'"><span>Play</span></button></div></div>';
}

export function passResult(save,b,draw){
 const p=readPass(b.pass),won=b.status==='won',gap=b.score-p.score,fresh=isNew(save),back=passFor(save,b);
 const title=!won?'Out of moves':gap>0?'You beat it!':gap?'Finished, but not beaten':'A perfect tie';
 const line=!won?'Finish the board to put your score up against theirs.':gap>0?fmt(gap)+' points clear. They should hear about this.':gap?fmt(-gap)+' points short. Spare moves are worth a lot.':'The same score. Redline is checking both.';
 const side=(face,name,score,best)=>'<span class="'+(best?'best':'')+'"><i>'+draw(face)+'</i><small>'+name+'</small><b>'+score+'</b></span>';
 const again='<button class="'+(won?'dk-plain':'dk-go')+'" data-action="retry"><span>Try again</span></button>';
 const send=back?'<button class="'+(fresh?'dk-plain wide':'dk-go')+'" data-action="pass-send" data-link="'+back+'"><span>Send one back</span></button>':'';
 const start='<button class="'+(won?'dk-go':'dk-plain wide')+'" data-action="pass-start"><span>Start from level 1</span></button>';
 return '<div class="dk-end pf"><h2>'+title+'</h2><div class="pf-two">'+side(p.face,'Them',fmt(p.score),won&&gap<0)+side(save.equipped||0,'You',won?fmt(b.score):'Not finished',won&&gap>0)+'</div>'+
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
