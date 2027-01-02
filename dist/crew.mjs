// What help a level may bring. Every rule about coworkers' moves, skills and charge is here, so a
// new kind of help has one place to fit into. engine.mjs carries the skills out, office.mjs says
// who has which one.
//
// THE BUDGET FOR ONE LEVEL. Boards are measured with two extra moves and nothing else.
//  1. Two extra moves. The same two whoever is on duty, pets included.
//  2. One skill, once. It takes one of the moves and is worth about two, so a skill adds roughly
//     one move for a good player. Charge only decides how early it is ready, which hardly changes
//     who wins, so charge can be given away freely.
//  3. Two places for starting powers. A streak and hot cocoa share one, Super Confetti takes one,
//     and what is left is for what the player brings. Three at once won 97% of first tries.
//     roomFor() in ladder.mjs counts them.
//  4. Playing a level again adds the office equipment and Pip's help. That is for whoever lost.
// Anything new takes a place under 2 or 3. It never adds moves to a first try.
// sim/measure.mjs measures all of this.
import {COMP,EQUIPMENT,officeStatus} from './office.mjs';
import {mateOf,bossWith} from './boss-order.mjs';
import {recast} from './curriculum.mjs';
export const HELP={moves:2,uses:1,places:2};
// Not a first try: the level is already beaten, or this player has just lost it.
const again=(s,b)=>!!s.stars[b.level]||s.benefits?.help.level===b.level&&s.benefits.help.losses>0;
export function helpFor(s,b){
 const [key,roll,tea,cards,modem,desk]=EQUIPMENT.map((_,i)=>officeStatus(s,i).equipped),more=again(s,b),mate=COMP[b.partner]||COMP[0];
 return {moves:HELP.moves,again:more?Number(tea)+(desk&&b.boss!==null?2:0):0,
  charge:(key?3:0)+(modem?5:0),perMove:cards?2:0,coins:mate.scraps+(roll?10:0)};
}
// Puts a coworker on a board that has not been played yet.
// If the boss is that same coworker, somebody else stands in for them.
export function onDuty(b,partner){
 Object.assign(b,{partner,charge:0,uses:0,once:true});
 return recast(b,bossWith(b,partner));
}
// A board that was already in play when the rules changed has no `once`. It keeps the tool, the
// price and the refills it started with until it is finished.
const BEFORE='cut18 cross42 cut12 prism55 prism40 cross50 cross36 prism46 cut10 cross44 prism51 cut25 cross32 cut14 prism37 cross28 cut11 prism47 cross40 cross29 cut16 cross38 prism59 prism44'.split(' ').map(x=>[x.replace(/\d+/,''),+x.replace(/\D+/,'')]);
const TOOLS={cut:{text:'Clears one tile and damages its blocker.'},cross:{text:'Clears a whole row and a whole column.'},prism:{text:'Clears every piece of one color.'}};
export function skillOf(b){
 const mate=COMP[b.partner]||COMP[0],id=mate.sprite;
 if(!b.once){const [tool,cost]=BEFORE[id];return {name:mate.skill,tool,cost,once:false,...TOOLS[tool]}}
 return {name:mate.skill,tool:mate.tool,cost:mate.cost,once:true,...SKILLS[mate.tool],...(mate.tool==='mend'&&!b.obstacles?.some(Boolean)?MENDS[b.concept?.id]:{})};
}
export const spent=b=>!!b.once&&b.uses>0;
export const ready=b=>!spent(b)&&(b.charge||0)>=skillOf(b).cost;
// After a skill, or after pieces cleared without a tool.
export function useSkill(b){b.charge=0;b.uses=(b.uses||0)+1}
export function chargeUp(b,pieces){if(!spent(b))b.charge=Math.min(skillOf(b).cost,(b.charge||0)+pieces+(pieces?b.chargeBonus||0:0))}

// What each skill does. `text` is shown everywhere a skill is described, `when` is the advice.
export const SKILLS={
 square:{art:['bomb',0],text:'Cuts out the piece you tap and all eight around it.',when:'Good in a crowded corner.'},
 lines:{art:['row',2],text:'Clears a whole row and a whole column.',when:'Good when blockers line up.'},
 near:{art:['prism',4],text:'Clears every piece of the color you tap up to two spaces away, corners too.',when:'Good when a color you need bunches up.'},
 mend:{art:['stamp',0],text:'Hits every blocker on the board once.',when:'Good on a board full of blockers.'},
 planes:{art:['plane',1],text:'Sends five paper planes to what the level still needs.',when:'Good for the last few.'},
 paint:{art:['fan',3],text:'Paints the pieces next to your tap the same color, and they all clear together.',when:'Good when a color runs short.'},
 pair:{art:['col',4],text:'Folds two neighbors into a Rocket and a Popper. Swap them together for a barrage.',when:'Good early, with room to aim.'},
 pause:{art:['crane',5],text:'Stops the clock. Spend one move, get two free, and bosses have to wait.',when:'Good near the end, or when a boss is about to strike.'},
};
// What Boximus, the Auditor and Karen do where there is nothing to unblock but plenty to approve.
// What mending does on a board with nothing to mend.
const MENDS={
 rejects:{text:'Approves two red-marked pieces.',when:'Good when a red piece has no neighbors of its color.'},
 tracing:{text:'Finishes the shape you are tracing.',when:'Good when the same shape is nowhere to be seen.'},
 behind:{text:'Fetches two notes for Scribble.',when:'Good when a note lies far from any match.'}
};
// These need no aim. The first tap on the board sends them off.
export const aimless=kind=>['mend','planes','pause'].includes(kind);
// The coworker on duty is the boss today, so Pip has the skill.
export const fillsIn=b=>mateOf(b)===(b.partner||0)?'':'Pip fills in for '+COMP[b.partner].name;
// What pressing and holding the coworker says, with the rule that holds for this very board.
export function skillTold(b){
 const k=skillOf(b),start=(fillsIn(b)||COMP[mateOf(b)].name+'’s skill')+'. '+k.text+' ';
 return {name:k.name,text:start+(spent(b)?'Used. It works again on the next level.':!k.once?'Free. Clear '+k.cost+' pieces to fill the bar again.':
  (ready(b)?'Ready. ':'Clear '+k.cost+' pieces to fill the bar. ')+'Takes 1 move, once per level.')};
}
