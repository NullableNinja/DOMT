// The ladder under the Case of the Week: where each story's item comes from, how many are needed
// for each rank and what a rank pays. docs/weekly-event-design.md has the reasons.
// Counting only. Nothing here touches a board.

// rate: about how many one everyday level gives, measured over levels 30 to 6,000 (weekly-sim.mjs).
// It sets the amounts, so every source asks for the same number of levels.
// do: what to do on the board. New sources go at the end, because a week remembers its number.
export const SOURCES=[
 {id:'fire',do:'Clear flames',c:0,rate:50,keep:['sparks','Jar of sparks','Still warm. Do not file it near paper.']},
 {id:'water',do:'Clear water drops',c:1,rate:50,keep:['puddle','Pet puddle','House-trained. Mostly.']},
 {id:'bolt',do:'Clear lightning bolts',c:2,rate:50,keep:['storm','Bottled storm','Shake gently. Or not at all.']},
 {id:'leaf',do:'Clear leaves',c:3,rate:50,keep:['sprout','Brave little sprout','It has heard about deadlines.']},
 {id:'moon',do:'Clear moons',c:4,rate:50,keep:['moon','Pocket moon','For nights when you work late.']},
 {id:'rocket',do:'Make Rockets',made:['row','col'],rate:4,keep:['rocket','Model Rocket','Batteries not invented yet.']},
 {id:'plane',do:'Make Airplanes',made:['plane'],rate:3,keep:['plane','Airplane on a stand','It circled the office eleven times.']},
 {id:'popper',do:'Make Poppers or Fans',made:['bomb','dragon','fan'],rate:4,keep:['popper','Party in a pot','Water once a week. Stand back.']},
 {id:'fired',do:'Set off power-ups',fired:true,rate:14,keep:['button','Very red button','It does nothing. Everyone presses it.']},
 {id:'broken',do:'Clear obstacles',broken:true,rate:9,keep:['tape','Ball of used tape','It started as one piece. So did we.']}
];
export const sourceAt=i=>SOURCES[i]||SOURCES[0];
// Each story's item falls out of something that suits it, and two weeks running never match.
const FROM={clip:'broken',milk:'water',note:'rocket',mug:'bolt',candle:'fire',sock:'plane',band:'fired',key:'broken',cookie:'moon',leaf:'leaf',button:'popper',bell:'rocket',
 spoon:'broken',duck:'water',bulb:'bolt',hat:'fired',umbrella:'plane',acorn:'leaf',pin:'rocket',teabag:'fire',sandwich:'popper',pencil:'broken',glove:'moon',snail:'water'};
export const sourceOf=story=>Math.max(0,SOURCES.findIndex(x=>x.id===FROM[story.id]));

// [boards played so far, prize]. Early ranks are quick. After each big one comes an easy one, and
// no rank is more than a sixth of the whole. A rank that pays gems is counted in gems.mjs from
// the ranks in the save, so nothing is added here. Gems may be raised later but never lowered.
export const RANKS=[
 [1,{coins:30}],[2,{coins:40}],[3.5,{tool:'cut'}],[5,{coins:50}],[6,{gems:5}],
 [7.5,{tool:'cross'}],[9,{coins:60}],[10,{gems:5}],[12,{coins:80}],[14,{keep:1}],
 [16,{coins:60}],[20,{gems:5}],[22,{tool:'prism'}],[28,{rose:true}],[30,{coins:80}],
 [37,{gems:5}],[45,{gems:5}],[48,{coins:100}],[58,{gems:5}],[70,{keep:2}],
 [76,{coins:100}],[98,{gems:3}],[122,{gems:3}],[146,{gems:4}]
];
export const TOP=RANKS.length;
// The week of Monday 4 January 2027, where the stories and the shapes start counting.
export const FIRST_WEEK=2975;
// Above it, for those who win many levels in a row (times.mjs): coins and one more decoration, never gems.
export const PLUS=[
 [160,{coins:80}],[178,{coins:80}],[200,{coins:80}],[226,{keep:3}],[240,{coins:80}],[270,{coins:100}],
 [305,{coins:100}],[345,{coins:120}],[390,{coins:100}],[440,{coins:120}],[500,{coins:150}],[580,{coins:200}]
];
export const LAST_RANK=TOP+PLUS.length;
// And after that there is always one more, until Sunday night.
export const MORE={boards:60,coins:60},MOST=999;
export const rankPrize=r=>r>LAST_RANK?{coins:MORE.coins}:r>TOP?PLUS[r-TOP-1][1]:RANKS[r-1][1];
// What a rank takes when a row of wins helps. Gems and the golden keepsake are meant to stay special, so from
// rank 11 on the ladder is longer for multiplied items. Whoever gets there without a row still needs no more
// than before, see needOf. Up to rank 10 and at rank 24 both are the same.
const LONGER={11:17,12:28,13:30,14:33,15:37,16:72,17:94,18:95,19:96,20:97,21:104,22:114,23:130};
// Before there were rows, every eight boards after rank 24 brought a rank.
const OLD=8;
// The story is complete here. The two weekly gem prizes promised in the gem list sit at ranks 5 and 8.
export const STORY_RANK=8,KEEP_RANK=10,GOLD_RANK=20;
// What a rank pays instead when its keepsake or the rosettes are already owned.
export const KEEP_COINS=200,ROSE_COINS=150;
// Gems are counted from the start, but a player meets them with the pets. Until then the rank pays
// coins as well, so no prize has a name nobody knows.
export const EARLY_COINS=50;
const ladder=(list,x)=>{let last=0;return list.map(levels=>last=Math.max(last+1,nice(levels*x.rate)))};
const NEED=SOURCES.map(x=>ladder(RANKS.map(([levels])=>levels),x));
const LONG=SOURCES.map(x=>ladder([...RANKS.map(([levels],i)=>LONGER[i+1]??levels),...PLUS.map(([levels])=>levels)],x));
// Round numbers once they are large enough for it not to matter.
function nice(n){const step=n<40?1:n<150?5:10;return Math.max(1,Math.round(n/step)*step)}
// Items needed for rank r, from 1, when `extra` of them came from winning in a row. A rank is reached on the
// longer ladder with everything, or on the old one with what was found without help, whichever is sooner.
// So nobody needs more than before there were rows, and what is missing never grows.
const row=t=>SOURCES[t]?t:0;
export const needOf=(t,r,extra=0)=>{
 const x=row(t),rate=SOURCES[x].rate,long=r>LAST_RANK?LONG[x][LAST_RANK-1]+(r-LAST_RANK)*nice(MORE.boards*rate):LONG[x][r-1],old=r>TOP?NEED[x][TOP-1]+(r-TOP)*nice(OLD*rate):NEED[x][r-1];
 return Math.min(long,old+extra);
};
export const ranksAt=(t,n,extra=0)=>{let r=0;while(r<MOST&&n>=needOf(t,r+1,extra))r++;return r};
// The items an older week is worth here: it gave about three a level.
export const fromOld=(t,n)=>{const r=RANKS.filter(([levels])=>n/3>=levels).length,part=Math.ceil(n/30*needOf(t,STORY_RANK));return {q:r,k:Math.max(r?needOf(t,r):0,Math.min(part,needOf(t,r+1)-1))}};
// Gems in ranks that came after the first two promised prizes.
export const extraGems=q=>RANKS.slice(STORY_RANK,q).reduce((n,[,p])=>n+(p.gems||0),0);

// Where the items come out in one frame, as board squares. `tiles` is the board just before it.
export function spotsIn(t,tiles,f){
 const x=sourceAt(t);
 if(f.kind!=='clear')return [];
 if(x.broken)return f.removedObstacles||[];
 if(x.made)return (f.created||[]).filter(i=>x.made.includes(f.state?.tiles[i]?.p));
 return (f.indices||[]).filter(i=>{const y=tiles?.[i];return !!y&&(x.fired?!!y.p:y.c===x.c&&y.p!=='prism')});
}
// Can the week's items be found on this board? A power can be folded anywhere. Obstacles and colors are there or not.
export const canFind=(t,b)=>{const x=sourceAt(t);return x.broken?b.obstacles.some(Boolean):x.c===undefined||b.tiles.some(y=>y&&!y.cargo&&!y.pulp&&y.c===x.c)};
// The two keepsakes of a source, as ids in the shop's treasure list.
export const keepId=(t,gold)=>'k-'+sourceAt(t).keep[0]+(gold?'-gold':'');
// The third one, high up on the ladder: this source's golden one when an egg gave its own that week, and
// otherwise that of another source. The week decides, so it is known from Monday on.
export const thirdKeep=(t,week,egg)=>keepId(egg?t:(t+1+week%(SOURCES.length-1))%SOURCES.length,true);
export const KEEPSAKES=SOURCES.flatMap(({keep:[id,name,note]})=>[{id:'k-'+id,name,note},{id:'k-'+id+'-gold',name:'Golden '+name[0].toLowerCase()+name.slice(1),note}]);
