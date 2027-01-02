// Today's File: one small board a day, the same one for everybody. The date alone decides the level,
// the deal and every refill. Boards use only what levels 1 to 20 teach, and coworkers, tools, rank and
// equipment stay out, so two people can really compare. Quick, optional, and nothing else asks for it.
// The boards are picked and tested by tools/today-file.mjs.
import {LEVELS,TABLE} from './today-table.mjs';
import {makeLevel} from './engine.mjs';
import {FILE_SEED as BASE} from './today-sheets.mjs';

// File 1 is Friday, 1 January 2027.
export const FIRST_FILE=20819,FILES=TABLE.length/2,FILE_PAY=80;
// The folds everybody has been taught by level 20.
export const FILE_FOLDS=['book','tear'];
// A date past the end of the table starts it again, and so does a clock set before the first file.
export function fileOn(day){
 const slot=((day-FIRST_FILE)%FILES+FILES)%FILES;
 return {board:LEVELS[parseInt(TABLE[2*slot],36)],variant:BASE+slot*64+parseInt(TABLE[2*slot+1],36)};
}
export const isFile=(b,day)=>{const f=fileOn(day);return !!b&&(b.board??b.level)===f.board&&b.variant===f.variant};
export const fileNumber=day=>day-FIRST_FILE+1;
export const fileName=day=>day<FIRST_FILE?'Today’s File':'File '+fileNumber(day);
export const fileDate=day=>new Date(day*86400000).toLocaleDateString('en-US',{timeZone:'UTC',weekday:'long',month:'long',day:'numeric'});
export const fileBoard=day=>{const f=fileOn(day),b=makeLevel(f.board,f.variant);b.partner=b.charge=b.uses=0;return b};
export const toSpare=n=>n===1?'1 move to spare':n?n+' moves to spare':'not a move to spare';
// The better result has more moves to spare, then more points.
export const beats=(a,b)=>!b||a.spare>b.spare||a.spare===b.spare&&a.score>b.score;

// The daily puzzle from before this, already started on the day the game was updated. It may be
// finished for what it promised.
export const oldCase=(s,day)=>{const c=s.challenge;return !!c&&c.day===day&&c.status==='playing'&&c.turn>0&&!isFile(c,day)};
