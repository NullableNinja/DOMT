// What a boss says after a lost fight, and the face it says it with.
// Redline's story scenes choose their own faces in redline-story.mjs.
export function lossTalk(s){
 const left=s.bossHP/Math.max(1,s.maxHP||s.bossHP);
 if(left<=.15)return {mood:'surprised',line:'“That was close. Nobody write that down.”'};
 if(s.phase===2)return {mood:'angry',line:'“You have ruined my whole afternoon.”'};
 if(left<=.75)return {mood:'thoughtful',line:'“Not bad. I may need a better plan.”'};
 return {mood:'smug',line:'“Same time tomorrow? I’m free all day.”'};
}
