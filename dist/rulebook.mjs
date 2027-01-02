// One door to every rule that lives in s.concept and plays by more than a tap. The
// engine and the page never ask whose it is. The Mail Room came first and keeps its own
// calls. Every later volume is one entry in `volumes`, with the same calls by name.
//
// The code of a volume's rules arrives with the volume, see volumes.mjs. No board can ask for it earlier.
import {fasteners} from './fasteners.mjs';
import {onVolume} from './volumes.mjs';
// `after` is the last level before the volume, where its rules may first appear.
const pressBook=press=>({rules:press.pressRules,after:3000,attach:press.attachPress,settle:press.settlePress,start:press.startPress,hit:press.hitPress,advance:press.advancePress,stamp:press.stampPress,
 strip:press.pressStrip,aims:press.pressAims,progress:press.pressProgress,noun:press.pressNoun,text:press.pressText,status:press.pressStatus,spoken:press.pressSpoken,nudge:press.pressNudge,
 marks:press.pressMarks,icon:press.pressIcon,window:press.pressWindow,valid:press.validPress});
const volumes=[];
// Until the Mail Room is here these three answer for boards without such a rule.
let mail={riders:()=>null,mailAims:()=>[],mailProgress:()=>0},press={},mill={};
// What the page shows of First Drafts. Before the volume is here it shows nothing.
export const drafts={isDraft:()=>false,draftCard:()=>null,draftFirst:()=>false,draftLesson:s=>s};
export const conceptRules={...fasteners},ruleBook={};
onVolume(({n,rules})=>{
 // Volume 2 only brings drawings and scenes. Its rules are the first fasteners.
 if(!rules||rules.longBudgets||n===2)return;
 if(n===3){mail=rules;Object.assign(conceptRules,mail.mailRules);Object.assign(ruleBook,mail.mailRules);return}
 if(n===4)press=rules;
 if(n===6)mill=rules;
 if(n===7)Object.assign(drafts,rules);
 // A later volume exports its entry as `book`.
 const book=n===4?pressBook(press):rules.trainBook||rules.millBook||rules.draftBook||rules.book;
 volumes.push(book);Object.assign(conceptRules,book.rules);Object.assign(ruleBook,book.rules);
});
const isMail=s=>!!mail.isMail?.(s);
const owner=id=>volumes.find(v=>Object.hasOwn(v.rules,id)),bookOf=s=>s?.concept&&owner(s.concept.id);
export const isMarked=s=>isMail(s)||!!bookOf(s);
export const isLate=s=>!!bookOf(s);
// The first level that may carry this rule on a saved board.
export const ruleStart=s=>bookOf(s)?.after??2000;
export const isDraft=s=>drafts.isDraft(s);
// What to say about this very board, when the rule's own tip is not enough.
export const markTip=s=>bookOf(s)?.tip?.(s)||'';
export const isMill=s=>!!mill.isMill?.(s),rollPath=(...a)=>mill.rollPath(...a);
// What a lump of pulp looks like on the board.
export const lumpArt=(...a)=>mill.lumpArt(...a);
export const attachMarks=(s,id,tier,size)=>(owner(id)?.attach||mail.attachMail)(s,id,tier,size);
export const settleMarks=s=>bookOf(s)?.settle?.(s);
// `b` is the space a power is fired from, and `tool` is true for anything that is not a move.
// `skill` names the tool or the coworker’s skill.
export const startMarks=(s,a,b,tool,skill)=>bookOf(s)?bookOf(s).start(s,a,b,tool,skill):mail.startMail(s);
export const swapMarks=(s,a,b)=>isMail(s)&&mail.swapMail(s,a,b);
// Pieces a clear must leave alone, or null. Lost letters and rejects ask for it.
export const hitMarks=(s,set,direct,chain)=>{const kept=(bookOf(s)?.hit||mail.hitMail)(s,set,direct,chain);return isMail(s)||kept instanceof Set?kept:null};
// Before the columns drop, and again once they have.
export const riders=(s,back)=>bookOf(s)?.lift?bookOf(s).lift(s,back):mail.riders(s);
export const landMarks=(s,ride)=>(bookOf(s)?.land||mail.landMail)(s,ride);
// Work that waits for the whole board to settle.
export const workMarks=s=>bookOf(s)?.work?.(s)||null;
export const advanceMarks=s=>(bookOf(s)?.advance||mail.advanceMail)(s);
export const stampMarks=s=>bookOf(s)?.stamp?.(s)||null;
// What a hint may look at. A board with a secret hands over its best guess instead.
export const hintBoard=s=>bookOf(s)?.hintBoard?.(s)||s;
// A swap that is allowed without a match.
export const slidesIn=(s,a,b)=>s.concept.id==='plate'&&press.slidesIn(s,a,b)||isMill(s)&&mill.slidesPulp(s,a,b);
export const markStrip=s=>bookOf(s)?.strip?.(s)||'';
export const markAims=s=>(bookOf(s)?.aims||mail.mailAims)(s);
export const markProgress=s=>(bookOf(s)?.progress||mail.mailProgress)(s);
export const markNoun=s=>(bookOf(s)?.noun||mail.mailNoun)(s);
export const markText=s=>(bookOf(s)?.text||mail.mailText)(s);
export const markStatus=s=>(bookOf(s)?.status||mail.mailStatus)(s);
export const markSpoken=s=>(bookOf(s)?.spoken||mail.mailSpoken)(s);
export const markNudge=s=>bookOf(s)?.nudge?.(s)||'';
export const ruleMarks=(s,i)=>(bookOf(s)?.marks||mail.mailMarks)(s,i);
export const markIcon=s=>(bookOf(s)?.icon||mail.mailIcon)(s);
export const markWindow=s=>(bookOf(s)?.window||mail.mailWindow)(s);
// Puts right what an older version could leave on a saved board.
export const mendMarks=b=>isMail(b)&&mail.mendMail?.(b);
export const validMarks=b=>(bookOf(b)?.valid||mail.validMail)(b);
