// One door to every rule that lives in s.concept and plays by more than a tap. The
// engine and the page never ask whose it is. The Mail Room came first and keeps its own
// calls. Every later volume is one entry in `volumes`, with the same calls by name.
import {conceptRules as posted,mailRules,isMail,attachMail,startMail,swapMail,hitMail,riders,landMail,advanceMail,mailAims,mailProgress,mailNoun,mailText,mailStatus,mailSpoken,mailMarks,mailIcon,mailWindow,validMail} from './mailroom.mjs';
import * as press from './pressroom.mjs';
import {trainBook} from './nighttrain.mjs';
const {pressRules}=press;
// `after` is the last level before the volume, where its rules may first appear.
const volumes=[
 {rules:pressRules,after:3000,attach:press.attachPress,settle:press.settlePress,start:press.startPress,hit:press.hitPress,advance:press.advancePress,stamp:press.stampPress,
  strip:press.pressStrip,aims:press.pressAims,progress:press.pressProgress,noun:press.pressNoun,text:press.pressText,status:press.pressStatus,spoken:press.pressSpoken,nudge:press.pressNudge,
  marks:press.pressMarks,icon:press.pressIcon,window:press.pressWindow,valid:press.validPress},
 trainBook
];
const owner=id=>volumes.find(v=>Object.hasOwn(v.rules,id)),bookOf=s=>s?.concept&&owner(s.concept.id);
export const conceptRules=Object.assign({},posted,...volumes.map(v=>v.rules));
export const ruleBook=Object.assign({},mailRules,...volumes.map(v=>v.rules));
export const isMarked=s=>isMail(s)||!!bookOf(s);
export const isLate=s=>!!bookOf(s);
// The first level that may carry this rule on a saved board.
export const ruleStart=s=>bookOf(s)?.after??2000;
export {riders};
export const attachMarks=(s,id,tier,size)=>(owner(id)?.attach||attachMail)(s,id,tier,size);
export const settleMarks=s=>bookOf(s)?.settle?.(s);
// `b` is the space a power is fired from, and `tool` is true for anything that is not a move.
export const startMarks=(s,a,b,tool)=>bookOf(s)?bookOf(s).start(s,a,b,tool):startMail(s);
export const swapMarks=(s,a,b)=>isMail(s)&&swapMail(s,a,b);
// Pieces a clear must leave alone, or null. Only the mail has any.
export const hitMarks=(s,set,direct,chain)=>bookOf(s)?(bookOf(s).hit(s,set,direct,chain),null):hitMail(s,set,direct,chain);
export const landMarks=landMail;
export const advanceMarks=s=>(bookOf(s)?.advance||advanceMail)(s);
export const stampMarks=s=>bookOf(s)?.stamp?.(s)||null;
// What a hint may look at. A board with a secret hands over its best guess instead.
export const hintBoard=s=>bookOf(s)?.hintBoard?.(s)||s;
// A swap that is allowed without a match.
export const slidesIn=(s,a,b)=>s.concept.id==='plate'&&press.slidesIn(s,a,b);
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
