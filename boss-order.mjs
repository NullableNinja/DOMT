// Who stands at the end of a world. `s.boss` is a place in BOSSES (office.mjs), which holds thirty people
// in the order of levels 10 to 300. Level 310 began that order again, so a player met everybody a second
// time in the same row. From 310 to 980 other people stand at most of the ordinary tens.
//
// Only the person changes. What the board throws, the twist at half health, the health and the moves
// belong to the level: recast() in curriculum.mjs writes them into `tactic`. Everyone here aims like the
// person they took over from (STYLES in boss-aim.mjs), so the board plays exactly as it was tuned.
// A level that is not listed keeps the old order: every 50, Redline's reviews, and the levels where a
// coworker is hired by beating them (staffLevels in arrivals.mjs).
import {BIG,bigBoss} from './big-bosses.mjs';
export const ORDER={
 310:4,320:20,370:10,380:24,410:6,430:1,470:9,480:7,510:12,530:17,540:6,570:16,580:0,
 610:27,620:12,680:19,730:20,740:16,770:26,780:24,810:1,870:9,880:0,910:27,920:20,970:10,980:17
};
const PEOPLE=30;
export const seatOf=level=>Math.max(0,Math.floor(level/10)-1)%PEOPLE;
export const bossAt=level=>ORDER[level]??seatOf(level);

// Everybody who can take over, by figure, next to the others who aim the same way. Redline is never on staff.
const TEAMS=[
 [[0,1],[4,6],[27,21]],                      // side by side
 [[1,2],[12,19],[20,16]],                    // along a row
 [[7,8],[17,3],[19,15],[22,8],[24,18]],      // down a column
 [[3,4],[14,12],[29,23]],                    // at power-ups
 [[9,9],[13,20],[16,14],[26,20]],            // at the corners
 [[6,7],[10,10],[23,10]]                     // at one color
];
const figure=new Map(TEAMS.flat());
const teamOf=boss=>TEAMS.find(t=>t.some(([i])=>i===boss));
// A page drawn for one of the thirteen big bosses. One dealt before they had pages of their own is like any other.
const isBig=b=>!!bigBoss(b);
// Nobody fights himself. With the boss of this level on duty, somebody who aims the same way fills in.
export function guardian(level,partner=0,big=!!BIG[level]){
 // Nobody can stand in for a big boss. Pip takes the chair beside the player instead, see mateOf().
 if(big)return bossAt(level);
 const boss=bossAt(level);
 if(!partner||figure.get(boss)!==partner)return boss;
 const others=teamOf(boss).filter(([,who])=>who!==partner);
 return others[Math.floor(level/10)%others.length][0];
}
// Who is seen next to the player. When today's big boss is the very coworker on duty, Pip sits there with
// the coworker's notes: the skill, its price and everything else stay as the player chose them.
export const mateOf=b=>bigBoss(b)&&figure.get(b.boss)===b.partner?0:b.partner||0;
// A board nobody has moved on yet takes the person who fits this coworker. One that was dealt before the
// order changed keeps its boss, unless that is the very coworker.
export function bossWith(s,partner){
 if(!figure.has(s.boss)||s.turn||s.level%10||s.shift||s.lab||s.testId)return s.boss;
 return s.boss!==bossAt(s.level)&&s.boss===seatOf(s.level)&&figure.get(s.boss)!==partner?s.boss:guardian(s.level,partner,isBig(s));
}
// Whose case a board is. A coworker who sat beside the player while somebody covered still ranks up.
export const caseOf=b=>{const at=b.level%10?b.boss:bossAt(b.level);return at!==b.boss&&b.partner&&figure.get(at)===b.partner&&guardian(b.level,b.partner,isBig(b))===b.boss?at:b.boss};
// For everything that talks about a level before it is opened: a board in play keeps the boss it began
// with, a level that is won shows its own, and the next ones know who is on duty.
export function whoAt(s,level){
 const b=s.journey;
 if(b?.level===level&&b.status==='playing'&&b.boss!=null)return b.boss;
 return s.stars?.[level]?bossAt(level):guardian(level,s.equipped);
}
// The level a board was tuned for, not the person: some bosses also change colors when they hit.
export const actsAs=s=>s.tactic&&s.level%10===0&&figure.has(s.boss)?seatOf(s.level):s.boss;
