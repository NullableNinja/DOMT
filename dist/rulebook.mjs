// One door to every rule that lives in s.concept and plays by more than a tap:
// the Mail Room’s and the Print Shop’s. The engine and the page never ask which.
import {conceptRules as posted,mailRules,isMail,attachMail,startMail,swapMail,hitMail,riders,landMail,advanceMail,mailAims,mailProgress,mailNoun,mailText,mailStatus,mailSpoken,mailMarks,mailIcon,mailWindow,validMail} from './mailroom.mjs';
import * as press from './pressroom.mjs';
const {pressRules,isPress}=press;
export const conceptRules={...posted,...pressRules};
export const ruleBook={...mailRules,...pressRules};
export const isMarked=s=>isMail(s)||isPress(s);
export const {pressNudge}=press;
export {riders,isPress};
export const attachMarks=(s,id,tier,size)=>Object.hasOwn(pressRules,id)?press.attachPress(s,id,tier,size):attachMail(s,id,tier,size);
export const settleMarks=s=>isPress(s)&&press.settlePress(s);
export const startMarks=s=>isPress(s)?press.startPress(s):startMail(s);
export const swapMarks=(s,a,b)=>isPress(s)||swapMail(s,a,b);
// Pieces a clear must leave alone, or null. Only the mail has any.
export const hitMarks=(s,set,direct,chain)=>isPress(s)?(press.hitPress(s,set,direct,chain),null):hitMail(s,set,direct,chain);
export const landMarks=landMail;
export const advanceMarks=s=>isPress(s)?press.advancePress(s):advanceMail(s);
export const stampMarks=s=>isPress(s)?press.stampPress(s):null;
// A swap that is allowed without a match.
export const slidesIn=(s,a,b)=>s.concept.id==='plate'&&press.slidesIn(s,a,b);
export const markStrip=press.pressStrip;
export const markAims=s=>isPress(s)?press.pressAims(s):mailAims(s);
export const markProgress=s=>isPress(s)?press.pressProgress(s):mailProgress(s);
export const markNoun=s=>isPress(s)?press.pressNoun(s):mailNoun(s);
export const markText=s=>isPress(s)?press.pressText(s):mailText(s);
export const markStatus=s=>isPress(s)?press.pressStatus(s):mailStatus(s);
export const markSpoken=s=>isPress(s)?press.pressSpoken(s):mailSpoken(s);
export const ruleMarks=(s,i)=>isPress(s)?press.pressMarks(s,i):mailMarks(s,i);
export const markIcon=s=>isPress(s)?press.pressIcon(s):mailIcon(s);
export const markWindow=s=>isPress(s)?press.pressWindow(s):mailWindow(s);
export const validMarks=b=>isPress(b)?press.validPress(b):validMail(b);
