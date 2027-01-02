// What a tuned case should feel like, shared by the calibration scripts.
// Win rate to aim for, lowest and highest allowed, largest median share of moves
// left in a win, and the number of turns a typical attempt should take.
export const bands={
 first:[.92,.90,.96,.30,9],gentle:[.915,.90,.95,.30,14],normal:[.80,.78,.88,.20,20],
 hard:[.58,.55,.65,.10,26],peak:[.67,.65,.75,.12,26],boss:[.74,.72,.82,.15,27]
};
const mid=(list,q=.5)=>list.length?list.slice().sort((a,b)=>a-b)[Math.ceil(list.length*q)-1]:0;
// `rows` holds [won, turns, seconds, moves spent] for each attempt.
export function summary(rows,moves){
 const wins=rows.filter(r=>r[0]),left=wins.map(r=>moves-r[3]);
 return {rate:wins.length/rows.length,left:mid(left)/moves,close:left.filter(n=>n<=3).length/(wins.length||1),time:mid(rows.map(r=>r[2])),quick:wins.filter(r=>r[1]<8).length/rows.length};
}
