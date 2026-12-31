// Save data and rewards stay independent of the view and the animation loop.
export const CHAPTERS=[
 {intro:'Someone cut the ending out of our book. Pip found the first scrap in a field of paper poppies.',third:'Pip unfolds a note. “Please return the ending by yesterday.” The library is very strict.',sixth:'A hot breeze turns the poppies inside out. The next scrap is tucked under a sleeping wing.',face:'“I only singed the margins,” says Emberfold, standing in a suspiciously page-shaped patch of ash.',end:'Emberfold gives Pip a lantern. Inside, a tiny mushroom points the way to the missing pages.'},
 {intro:'No one has slept in Lantern Grove since the mushrooms started glowing. Someone left the story running.',third:'A sign on the bridge reads “Quiet, please.” The river politely switches to lowercase.',sixth:'The bridge ends at a wall of boxes. Something inside is filling out a change-of-address form.',face:'“No one passes without a shipping label.” Boximus stamps his own forehead for emphasis.',end:'Boximus unpacks a folded sky. The bridge lifts off, taking the entire queue with it.'},
 {intro:'The sky has come loose from its binding. Sew the islands together before the wind files them in the wrong order.',third:'Pip catches an envelope addressed to Tomorrow. It contains one very punctual feather.',sixth:'A bell rings and every cloud takes a seat. Professor Hoot’s lecture on gravity is about to begin.',face:'“Gravity is an elective,” declares Hoot. “Your final exam, however, is not.”',end:'Hoot awards Pip a degree in falling gracefully. The back of the diploma is a map to the Midnight Archive.'},
 {intro:'The archive shelves are full of beginnings. Follow the trail of bite marks to find out where the endings went.',third:'The librarian points to a shelf labeled Unfinished Business. It goes on for miles.',sixth:'A book with very small teeth is chewing on the word “happily.” Pip offers a bookmark instead.',face:'“I was only going to have one paragraph,” says Nibble. “Then there was a cliffhanger.”',end:'Nibble coughs up a paper sun. The ink dries, the shelves part, and a sea of golden dunes rolls in.'},
 {intro:'The sun has baked the pages into stiff little waves. Somewhere under the dunes, the last sentence is taking root.',third:'Pip waters a full stop. By morning it has sprouted three commas and a question mark.',sixth:'A ribbon leads into a garden of enormous mushrooms. The gardener has tied every loose end into a bow.',face:'“A story must have a tidy ending,” says Sporelord, winding another ribbon around the horizon.',end:'Inside the final bow lies a blank sheet of ice. Emberfold recognizes the cut. It matches the edge of his wing.'},
 {intro:'At Snowglass Peaks, Pip learns who cut the last page loose. Emberfold was afraid that finishing the book would make his friends disappear.',third:'Pip writes down the names of everyone he has met. There is just enough room for one more.',sixth:'The page is whole except for the last line. The dragon stands guard over a single folded corner.',face:'“What happens to us when you close the book?” Emberfold whispers. Pip holds out a pen.',end:'Pip writes “See you tomorrow.” Emberfold turns the page. Six friends, a new sunrise, and a thousand blank pages are waiting.'}
];
export const GIFTS=[
 ['Quick snip','cut',18],['Fire line','cross',42],['Box cutter','cut',12],['Moonburst','prism',55],['Snack attack','prism',40],['Wild growth','cross',50]
];
export const MOVES=[2,3,3,3,0,4];
export const chaptersDone=(s,id)=>Array.from({length:10},(_,n)=>s.stars[10*id+1+n]?1:0).reduce((a,b)=>a+b,0);
export const totalStars=s=>Object.values(s.stars).reduce((a,b)=>a+b,0);
export const dayIndex=(date=new Date())=>Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())/86400000;
export function init(s){
 s.version=1;
 s.stats={clears:0,made:0,fired:0,paired:0,bestChain:0,score:0,skills:0,prisms:0,dailies:0,...s.stats};
 s.bests??={};s.medals??={};s.milestones??={};s.days??={last:-2,run:0,best:0};
 if(!s.companions[s.equipped])s.equipped=0;
 for(const key of ['journey','trial','challenge','replay']){
  const b=s[key];if(!b)continue;
  b.partner??=s.equipped;b.charge??=0;b.uses??=0;
 }
 return s;
}
export function today(s,index=dayIndex()){
 if(s.day?.id===index)return s.day;
 const pool=[4,6,7,9,10,11,13,15,16,17,18,19,21,22,24,25,26,28,30,31,33,35,36,38,39,42,43,44,48,50,52,53,55,58,59];
 // A shared, certified campaign seed, independent of a player's companions.
 return s.day={id:index,board:pool[((index*17+13)%pool.length+pool.length)%pool.length],attempts:0,best:0,won:false,claimed:[],pieces:0,made:0,combo:0,wins:0,paired:0,fired:0};
}
export function tasks(day){
 return [
  ['pieces','Clear 75 pieces',75,20],
  day.id%2?['made','Craft 4 specials',4,25]:['fired','Fire 3 specials',3,25],
  day.id%3?['wins','Win 2 puzzles',2,40]:['combo','Reach a 3× cascade',3,40]
 ];
}
export function claim(s,key,index=dayIndex()){
 const d=today(s,index),task=tasks(d).find(x=>x[0]===key);
 if(!task||d.claimed.includes(key)||d[key]<task[2])return 0;
 d.claimed.push(key);s.coins+=task[3];return task[3];
}
export const BADGES=[
 ['First fold','Restore one piece',s=>Object.keys(s.stars).length,1],
 ['Paper engineer','Craft 25 specials',s=>s.stats.made,25],
 ['Double trouble','Combine 5 pairs',s=>s.stats.paired,5],
 ['Full of confetti','Make 5 Confetti Bombs',s=>s.stats.prisms,5],
 ['Paper storm','Reach a 5× cascade',s=>s.stats.bestChain,5],
 ['Fold together','Use 10 companion skills',s=>s.stats.skills,10],
 ['Morning editions','Win 3 daily puzzles',s=>s.stats.dailies,3],
 ['Paper parade','Clear 2,500 pieces',s=>s.stats.clears,2500],
 ['Friends in folds','Find all 6 companions',s=>Object.keys(s.companions).length,6],
 ['Master binder','Earn 150 stars',totalStars,150],
 ['The last line','Finish chapter six',s=>+!!s.stars[60],1],
 ['A new volume','Beat level 100',s=>+!!s.stars[100],1]
];
export function medals(s){
 const earned=[];
 BADGES.forEach(([name,,measure,goal],i)=>{if(!s.medals[i]&&measure(s)>=goal){s.medals[i]=true;s.coins+=30;earned.push(name)}});
 return earned;
}
export function recordMove(s,board,frames,skill=false,tool=false,index=dayIndex()){
 const d=today(s,index),st=s.stats;
 if(s.mode==='trial'||(s.mode==='challenge'&&board.day!==index))return;
 let count=0,made=0,fired=0,paired=0,prisms=0,chain=0;
 for(const f of frames)if(f.kind==='clear'){
  count+=f.indices.length;chain=Math.max(chain,f.chain||0);made+=f.created?.filter(i=>f.state.tiles[i]?.p).length||0;
  prisms+=f.created?.filter(i=>f.state.tiles[i]?.p==='prism').length||0;
  if(f.powerFX?.some(p=>p.combined)){paired++;fired+=2}
  fired+=f.powerFX?.filter(p=>!p.combined).length||0;
 }
 if(tool)fired=Math.max(0,fired-(tool==='cross'?2:1));
 if(skill){board.charge=0;board.uses++;st.skills++}
 if(!tool&&s.mode!=='challenge')board.charge=Math.min(GIFTS[board.partner][2],board.charge+count);
 st.clears+=count;st.prisms+=prisms;st.bestChain=Math.max(st.bestChain,board.combo);
 d.pieces+=count;d.combo=Math.max(d.combo,chain);
 for(const [k,n] of Object.entries({made,fired,paired})){st[k]+=n;d[k]+=n}
}
export function starsFor(b){return b.moves>=Math.ceil(b.initialMoves*.4)?3:b.moves>=Math.ceil(b.initialMoves*.15)?2:1}
export function finishBoard(s,b,index=dayIndex()){
 if(b.rewarded||b.status==='playing')return false;
 b.rewarded=true;b.reward=0;
 if(s.mode==='trial')return true;
 if(b.status==='lost'){if(s.mode==='journey')s.streak=0;return true}
 const d=today(s,index);if(s.mode==='challenge'&&b.day!==index)return true;d.wins++;s.stats.score+=b.score;
 if(s.mode==='challenge'){
  if(b.day===d.id){
   b.personalBest=b.score>d.best;d.best=Math.max(b.score,d.best);
   if(!d.won){
    d.won=true;s.stats.dailies++;
    s.days.run=s.days.last===index-1?s.days.run+1:1;
    s.days.last=index;s.days.best=Math.max(s.days.best,s.days.run);
    b.reward=70+Math.min(5,s.days.run)*10;
   }
  }
 }else{
  const n=b.level,old=s.stars[n]||0,stars=starsFor(b);
  b.first=!old;
  b.personalBest=b.score>(s.bests[n]||0);
  s.bests[n]=Math.max(s.bests[n]||0,b.score);
  s.stars[n]=Math.max(old,stars);
  b.reward=old?Math.max(0,stars-old)*10:25+stars*10+(b.boss!==null?45:0)+(b.partner===4?10:0);
  if(b.first){
   s.highest=Math.max(s.highest,n+1);s.streak++;
   if(b.boss!==null){b.unlocked=b.boss+1;s.companions[b.unlocked]=(s.companions[b.unlocked]||0)+1}
   if(s.streak%5===0){s.boosts.cut++;b.streakGift=true}
   if(n<=60){
    let chapter=Math.floor((n-1)/10),progress=chaptersDone(s,chapter),gift=({3:'cut',6:'cross',10:'prism'})[progress],key=chapter+'-'+progress;
    if(gift&&!s.milestones[key]){s.milestones[key]=true;s.boosts[gift]++;b.gift=gift}
   }
  }
 }
 s.coins+=b.reward;b.medals=medals(s);
 return true;
}
