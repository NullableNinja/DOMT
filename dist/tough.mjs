// Tough files: the levels the campaign plans as hard ones. They say so, and the first win pays extra.
// The plan is the source. Levels up to SETTLED and the long file name their parts on each page. What lies
// between them follows a fixed wave, checked against the plan in tough-test.mjs.
import {longPage,CAMPAIGN,onLongFile} from './level-catalog.mjs';
import {SETTLED} from './arrivals.mjs';
import {here} from './volumes.mjs';

export const TOUGH_PAY={peak:15,hard:25};
// Up to here every level is aimed at a 88% win rate or better, ninth ones too. A stamp would be a fib.
const GENTLE=40;
export function toughKind(level){
 if(!(level>GENTLE&&here(level)))return null;
 let kind;
 if(level<=SETTLED)kind=CAMPAIGN[level-1].kind;
 else if(!onLongFile(level))kind=level%50===35?'hard':level%10===9?'peak':'';
 // A page that is not tuned yet plays an older board nobody has measured.
 else{const page=longPage(level);kind=page?.tuned?page.part:''}
 return Object.hasOwn(TOUGH_PAY,kind||'')?kind:null;
}
export const toughPay=level=>TOUGH_PAY[toughKind(level)]||0;
// On a level card. The coins are only promised while they can still be won.
export const toughStamp=(level,won=false)=>toughKind(level)?'<span class="tf-stamp"><b>Tough file</b>'+(won?'':'<small>First win +'+toughPay(level)+' coins</small>')+'</span>':'';
// On a map tag, as a small red slip across the corner.
export const toughTag=level=>toughKind(level)?'<i class="tf-tag" aria-hidden="true">Tough</i>':'';
export function stampCard(root,level,won){
 const sheet=root.querySelector('.dk-call-sheet,.dk-sheet');
 // The goals on their strings have a stub for it, see sticks.mjs.
 const place=root.querySelector('.sg-stub')||sheet;
 if(place&&!root.querySelector('.tf-stamp'))place.insertAdjacentHTML('afterbegin',toughStamp(level,won));
}
