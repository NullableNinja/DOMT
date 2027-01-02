// Wins in a row: the one number the player sees everywhere, and what it gives. New levels of the journey
// only. Pure rules. streak-ui.mjs draws it, progress.mjs pays it, ladder.mjs keeps the count itself.
//
// Two things, kept apart. The count is how many new levels in a row were won, and a loss ends it. The
// lit tiles of the ball (ladder.mjs) are what the next new level starts with, and a loss at ten only
// takes them back to five.
import {straightWins,oldBest,closeRow} from './ladder.mjs';
import {isOpen} from './schedule.mjs';
// Two wins are not a row yet.
export const SHOWN=3;
export const inARow=s=>Math.max(0,straightWins(s)||0);
export const shownRow=s=>{const n=inARow(s);return n>=SHOWN?n:0};
// How hot it looks: plain, from 5, from 10, from 20.
export const heatOf=n=>n>=20?3:n>=10?2:n>=5?1:0;

/* ---- Gifts ---- */
// Each is paid once in every run, by the win that reaches it. Measured in streak-report.mjs: together with
// the coins below they are worth less than a tenth of what the levels pay.
const GIFTS=new Map([
 [3,{coins:10}],[5,{cut:1}],[10,{prism:1}],[15,{cross:1}],[20,{coins:50}],[25,{prism:1}],[30,{cut:1,cross:1}],
 [40,{coins:100}],[50,{cut:1,cross:1,prism:1}],[75,{coins:200}],[100,{cut:1,cross:1,prism:1,coins:200}]
]);
// After a hundred it goes on, every 25 wins.
const LATER={coins:100,prism:1};
export const MILESTONES=[...GIFTS.keys()];
export const giftAt=n=>GIFTS.get(n)||(n>100&&n%25===0?LATER:null);
export function nextGift(n){
 const at=MILESTONES.find(m=>m>n)??(Math.floor(n/25)+1)*25;
 return {at,left:at-n,gift:giftAt(at)};
}
// How big the moment is: 0 for a plain win, and 1 to 4 for 10, 25, 50 and 100. After that it goes on.
export const momentOf=n=>n<=0?0:n%100===0?4:n%50===0?3:n%25===0?2:n===10?1:0;
// Every win of a row adds as many coins as there are wins in it, up to ten.
export const MOST=10;
export const coinsFor=n=>n>=SHOWN?Math.min(MOST,n):0;

// What one win brought, worked out again whenever it is shown. Before the ball is introduced nothing is
// explained and nothing is new: the count is there, and the quiet tools come as they always did.
const SETTLING=30;
export function runPay(s,level,n=inARow(s)){
 if(isOpen(s,'streak'))return {coins:coinsFor(n)+(giftAt(n)?.coins||0),cut:0,cross:0,prism:0,...tools(giftAt(n))};
 const settling=level<=SETTLING;
 return {coins:0,cross:0,cut:n>0&&n%(settling?10:5)===0?1:0,prism:n===10&&!settling?1:0};
}
const tools=g=>g?{cut:g.cut||0,cross:g.cross||0,prism:g.prism||0}:{};

/* ---- The best row ---- */
// The row that is running counts as soon as it is longer, and is only written down when it is over. So the
// win that passes the old best is the one where the count is exactly one more. `longest` stays what it is:
// older versions check it against the tiles, and after a caught ball it can be five too high.
const lost=b=>Math.max(0,(b?.lostStreak||0)-(b?.lostCaught||0));
export const bestRow=s=>Math.max(oldBest(s),inARow(s),lost(s.journey));
// Short rows are nothing to cheer about, and neither is the very first one: there was nothing to beat.
export const isBest=(s,n=inARow(s))=>n>=5&&oldBest(s)>=SHOWN&&n===oldBest(s)+1;
// Just before a win is counted: from here on this save knows its best row by itself.
export function startRow(s){if(s.stats&&s.stats.row===undefined&&s.longest)s.stats.row=s.longest}
// A new try takes the place of a lost board. Until then more moves or a saver can bring its row back.
export function endRow(s){if(s.mode==='journey'&&s.journey?.lostStreak)closeRow(s,lost(s.journey))}
