// One door to every rule that lives in s.concept and plays by more than a tap. The
// engine and the page never ask whose it is. The Mail Room came first and keeps its own
// calls. Every later volume is one entry in `volumes`, with the same calls by name.
import {conceptRules as posted,mailRules,isMail,attachMail,startMail,swapMail,hitMail,riders as liftMail,landMail,advanceMail,mailAims,mailProgress,mailNoun,mailText,mailStatus,mailSpoken,mailMarks,mailIcon,mailWindow,validMail} from './mailroom.mjs';
import * as press from './pressroom.mjs';
import {trainBook} from './nighttrain.mjs';
import {millBook,isMill,rollPath,slidesPulp} from './millroom.mjs';
import {draftBook,isDraft} from './draftroom.mjs';
const {pressRules}=press;
// `after` is the last level before the volume, where its rules may first appear.
const volumes=[
 {rules:pressRules,after:3000,attach:press.attachPress,settle:press.settlePress,start:press.startPress,hit:press.hitPress,advance:press.advancePress,stamp:press.stampPress,
  strip:press.pressStrip,aims:press.pressAims,progress:press.pressProgress,noun:press.pressNoun,text:press.pressText,status:press.pressStatus,spoken:press.pressSpoken,nudge:press.pressNudge,
  marks:press.pressMarks,icon:press.pressIcon,window:press.pressWindow,valid:press.validPress},
 trainBook,
 millBook,
 draftBook
];
const owner=id=>volumes.find(v=>Object.hasOwn(v.rules,id)),bookOf=s=>s?.concept&&owner(s.concept.id);
export const conceptRules=Object.assign({},posted,...volumes.map(v=>v.rules));
export const ruleBook=Object.assign({},mailRules,...volumes.map(v=>v.rules));
export const isMarked=s=>isMail(s)||!!bookOf(s);
export const isLate=s=>!!bookOf(s);
// The first level that may carry this rule on a saved board.
export const ruleStart=s=>bookOf(s)?.after??2000;
export {isMill,rollPath,isDraft};
export const attachMarks=(s,id,tier,size)=>(owner(id)?.attach||attachMail)(s,id,tier,size);
export const settleMarks=s=>bookOf(s)?.settle?.(s);
// `b` is the space a power is fired from, and `tool` is true for anything that is not a move.
// `skill` names the tool or the coworker’s skill.
export const startMarks=(s,a,b,tool,skill)=>bookOf(s)?bookOf(s).start(s,a,b,tool,skill):startMail(s);
export const swapMarks=(s,a,b)=>isMail(s)&&swapMail(s,a,b);
// Pieces a clear must leave alone, or null. Lost letters and rejects ask for it.
export const hitMarks=(s,set,direct,chain)=>{const kept=(bookOf(s)?.hit||hitMail)(s,set,direct,chain);return isMail(s)||kept instanceof Set?kept:null};
// Before the columns drop, and again once they have.
export const riders=(s,back)=>bookOf(s)?.lift?bookOf(s).lift(s,back):liftMail(s);
export const landMarks=(s,ride)=>(bookOf(s)?.land||landMail)(s,ride);
// Work that waits for the whole board to settle.
export const workMarks=s=>bookOf(s)?.work?.(s)||null;
export const advanceMarks=s=>(bookOf(s)?.advance||advanceMail)(s);
export const stampMarks=s=>bookOf(s)?.stamp?.(s)||null;
// What a hint may look at. A board with a secret hands over its best guess instead.
export const hintBoard=s=>bookOf(s)?.hintBoard?.(s)||s;
// A swap that is allowed without a match.
export const slidesIn=(s,a,b)=>s.concept.id==='plate'&&press.slidesIn(s,a,b)||isMill(s)&&slidesPulp(s,a,b);
// What to say about this very board, when the rule's own tip is not enough.
export const markTip=s=>bookOf(s)?.tip?.(s)||'';
export const markStrip=s=>bookOf(s)?.strip?.(s)||'';
export const markAims=s=>(bookOf(s)?.aims||mailAims)(s);
export const markProgress=s=>(bookOf(s)?.progress||mailProgress)(s);
export const markNoun=s=>(bookOf(s)?.noun||mailNoun)(s);
export const markText=s=>(bookOf(s)?.text||mailText)(s);
export const markStatus=s=>(bookOf(s)?.status||mailStatus)(s);
export const markSpoken=s=>(bookOf(s)?.spoken||mailSpoken)(s);
export const markNudge=s=>bookOf(s)?.nudge?.(s)||'';
export const ruleMarks=(s,i)=>(bookOf(s)?.marks||mailMarks)(s,i);
export const markIcon=s=>(bookOf(s)?.icon||mailIcon)(s);
export const markWindow=s=>(bookOf(s)?.window||mailWindow)(s);
export const validMarks=b=>(bookOf(b)?.valid||validMail)(b);
