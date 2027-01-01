// One score race per book volume. Each player gets the same starting pieces,
// shuffle stream and move budget. Redline's replay is recorded in rival-test.
import {makeLevel,move} from './engine.mjs';
import {VOLUMES} from './office.mjs';

// [name, die cut, recipe, turns, starting powers, challenge, hint]
const challenges=[
 ['The Short Stack','postcard','first',6,'row col','I sorted the mail by height. You have six moves to prove me wrong.','Swipe the two Rockets together to clear a cross.'],
 ['Rounding Error','abacus','walls',7,'bomb','I rounded my score up to the nearest promotion.','The Popper can break open several crates at once.'],
 ['Dress Code','bow-tie','seams',7,'plane row','No running in the hall. Flying is a loophole.','Fly a Rocket across the board by mixing it with the Plane.'],
 ['Out of Order','tall-stacks','papertrail',8,'col','Alphabetical order was too easy. I filed these by smell.','Trigger Paperwork to wipe a row. Look for a chain reaction.'],
 ['Switchboard','modem','press',8,'row plane','I plugged the network into the coffee machine. You’re welcome.','Mix the Rocket with a Plane to reach a distant target.'],
 ['Chair Race','chair-back','first',8,'prism','My chair has wheels. Yours has a little hat.','Make a power next to the Confetti Bomb. Then combine them.'],
 ['Rain Delay','unclaimed-umbrella','wind',8,'plane','Please refrain from getting the water wet.','Gravity will turn. Try a match beside the Plane first.'],
 ['Coin Toss','coin-purse','double',8,'stamp','Heads I win. Tails we do the paperwork again.','Hit a pay stub with the Stamp for 500 extra points.'],
 ['Lunch Rush','lunch-pail','teatime',8,'bomb bomb','I packed a three-course lunch. It’s all carrots.','Mix Poppers near bubbles for a big opening.'],
 ['High Tide','archive-trunk','current',8,'row','Got a permit to float that filing cabinet?','Use the current to line up a new power.'],
 ['Sleep Mode','power-button','magnetic',9,'col plane','The printer napped through our last race. I envy it.','Cross the magnetic fields with a Rocket.'],
 ['Closing Bell','board-bell','allhands',9,'bomb','I intend to finish before the echo.','Match on a lamp to create a Popper.'],
 ['Cold Call','lost-mitten','frost',9,'row col','You’re down one mitten. I’m up two ears.','Crack the frost with repeated hits.'],
 ['Petty Cash','cash-register','payday',9,'prism','I requested a raise. They gave me a taller desk.','Mix the Confetti Bomb with another power for a larger payout.'],
 ['Punch In','time-badge','timeclock',9,'stamp','I’ve been on time twice today. It’s the same minute.','Hit the edge of a bubble cluster with your Stamp.'],
 ['After Hours','paper-lantern','shredding',9,'bomb plane','The night shift gets an extra star. It’s in the sky.','Steer a Popper into a shredder with a Plane.'],
 ['Sound Check','headphones','duplicate',10,'col','Quiet, please. I’m trying to hear myself winning.','Fire a Rocket down a line of obstacles.'],
 ['Sealed Bid','director-seal','foil',10,'prism','The envelope opens only after you’ve read it.','Foil needs power hits. Save a blast to open it.'],
 ['Clock Watch','clock-tower','late',10,'row bomb','The second hand on this clock has filed for overtime.','Combine your Rocket and Popper to hit three rows and columns.'],
 ['The Final Edit','twin-desks','finalaudit',10,'prism','One last race, Pip. Winner gets Thursday off.','Set off a Confetti mix, then chain powers in the refill.']
];

// These benchmarks are actual cumulative scores, not a moving target.
const pace=[
 [230,270,440,540,660,720],
 [65,145,335,420,450,490,630],
 [220,250,305,335,390,480,535],
 [200,290,455,495,535,790,830,1005],
 [360,425,610,650,825,915,985,1110],
 [250,320,430,460,720,1010,1050,1140],
 [170,485,655,685,715,830,870,1005],
 [755,1635,3580,3690,3720,3920,3960,4150],
 [30,1040,1165,1230,1420,1460,1510,1735],
 [350,520,755,895,1290,1585,1780,1835],
 [295,395,705,1065,1095,1125,1155,1195,1225],
 [275,315,480,885,1110,1165,1220,1275,1315],
 [460,575,640,755,940,1260,1300,1565,1605],
 [1580,1680,2275,2465,2775,2805,2995,3245,3940],
 [140,710,900,1300,1430,1480,1620,1680,1805],
 [50,295,425,715,1125,1775,1805,1955,2010],
 [155,210,335,615,880,1015,1360,1590,1730,1830],
 [185,215,280,745,985,1140,1280,1320,1815,1865],
 [485,525,580,1145,1175,1215,1255,1425,1465,1645],
 [980,1660,2325,2450,2660,2960,3020,3060,3200,3240]
];
const assertId=id=>{
 if(!Number.isInteger(id)||id<1||id>challenges.length)throw RangeError('Unknown Redline challenge');
 return id-1
};
export function rivalInfo(id){
 const k=assertId(id);
 const [name,shape,recipe,moves,powers,quote,tip]=challenges[k];
 const target=pace[k].at(-1);
 return {id,level:k*50+5,volume:VOLUMES[k],name,shape,recipe,moves,powers,quote,tip,target};
}
export function rivalOpen(save,id){return !!save?.stars?.[rivalInfo(id).level]}
export function rivalWon(save,id){return (save.extras?.rivals?.[id]??0)>=rivalInfo(id).target}
export function rivalBoard(id,practice=false){
 const {level,moves,recipe,shape,powers,target}=rivalInfo(id);
 const s=makeLevel(level,31923+id*907,{shape,recipe,boss:false});
 const [first,second]=powers.split(' ');
 const mid=(s.n-1)/2,distance=i=>Math.abs(i%s.n-mid+(second ? .5 : 0))+Math.abs(Math.floor(i/s.n)-mid);
 const valid=i=>s.mask[i]&&s.tiles[i]&&!s.tiles[i].cargo&&!s.obstacles[i];
 const paired=i=>i%s.n<s.n-1&&valid(i+1)&&!s.seams.some(e=>e.a===i&&e.b===i+1||e.b===i&&e.a===i+1);
 const at=s.mask.map((_,i)=>i).filter(i=>valid(i)&&(!second||paired(i))).sort((a,b)=>distance(a)-distance(b)||a-b)[0];
 if(at===undefined)throw Error('No launch pad on '+shape);
 s.tiles[at].p=first;
 if(second)s.tiles[at+1].p=second;
 return Object.assign(s,{rival:id,practiceRival:!!practice,redScore:0,raceMoves:[],lapScores:[],custom:true,partner:0,charge:0,uses:0,foldUsed:true,moves,initialMoves:moves,goals:[{kind:'race',total:target,done:0}]});
}

// The engine deliberately never completes a 'race' goal mid-move. Play all
// turns (including the last cascade), so a runaway lead can still set a best.
export function afterRivalMove(prev,next,frames=[],a,b){
 if(!prev?.rival||prev.rival!==next?.rival||prev.status!=='playing'||
    next.turn!==prev.turn+1||next.moves!==prev.moves-1)return false;
 const first=frames[0];
 a??=first?.a??first?.powerFX?.[0]?.i;
 b??=first?.b??a;
 if(!Number.isInteger(a)||!Number.isInteger(b))return false;
 const red=pace[prev.rival-1],target=red.at(-1),turn=next.turn;
 const score=red[turn-1];
 next.raceMoves=[...prev.raceMoves,[a,b]];
 next.lapScores=[...prev.lapScores,next.score];
 next.redScore=score;
 next.goals[0].done=Math.min(target-Number(!!next.moves),next.score);
 next.status=next.moves?'playing':next.score>=target?'won':'lost';
 // Animate each new score once. Repainting on a fall or a subsequent
 // cascade must not rewind either strip to the previous turn.
 let fromYou=prev.score,fromRed=prev.redScore;
 for(const f of frames){
  if(!f.state||f.state.turn!==turn)continue;
  f.state.fromYou=fromYou;
  f.state.fromRed=fromRed;
  f.state.redScore=score;
  fromYou=f.state.score;
  fromRed=score;
  f.state.goals[0].done=Math.min(target,f.state.score);
 }
 return true;
}

// Race play is a trial, never eligible for regular campaign or daily rewards.
// Check the score against the actual moves so tools, manipulated state, and
// stale boards from another challenge cannot grant a new collectible.
function finalScore(s){
 if(!Array.isArray(s.raceMoves)||s.raceMoves.length!==rivalInfo(s.rival).moves)return null;
 let b=rivalBoard(s.rival);
 for(const pair of s.raceMoves){
  if(!Array.isArray(pair)||pair.length!==2||!pair.every(i=>Number.isInteger(i)&&b.mask[i]))return null;
  const r=move(b,pair[0],pair[1],{record:false,inPlace:true});
  if(!r.valid)return null;
  b=r.state;
 }
 return b.score;
}
export function fileRival(save,s){
 if(!s?.rival||!Number.isInteger(s.rival)||!pace[s.rival-1]||save.mode!=='trial'||save.trial!==s||
   s.rewarded||s.moves!==0||!['won','lost'].includes(s.status))return false;
 const id=s.rival,info=rivalInfo(id);
 if(s.score!==finalScore(s)||s.turn!==info.moves||s.redScore!==info.target||
   (s.status==='won')!==(s.score>=info.target))return false;
 s.rewarded=true;
 s.reward=0;
 s.rivalGift=false;
 if(s.practiceRival!==false||!rivalOpen(save,id)){s.practiceRival=true;return true}
 save.extras??={};
 const best=save.extras.rivals??={};
 s.rivalGift=s.status==='won'&&!rivalWon(save,id);
 s.personalBest=s.score>(best[id]||0);
 best[id]=Math.max(best[id]||0,s.score);
 return true;
}

const fmt=n=>n.toLocaleString('en-US');
const no=n=>String(n).padStart(2,'0');
const gate=n=>'Win level '+n;
const go=(i,practice,text,style='')=>'<button class="rr-btn '+style+'" data-action="rival" data-id="'+i+'" data-practice="'+Number(!!practice)+'">'+text+'</button>';
const view=i=>'<button class="rr-btn rr-gold" data-action="print-view" data-id="r'+i+'">View Misprint '+no(i)+' →</button>';
const badge=idx=>'<i class="rr-stub" aria-hidden="true"><b>R</b>'+no(idx)+'</i>';
const crest='<svg class="rr-crest" aria-hidden="true" viewBox="0 0 38 38"><path fill="#a62434" d="M12 19 8 37l10-5 6 5 2-17z"/><path fill="#ffe297" d="m19 0 6 3 6 1 2 7 2 5-4 6-3 6-9 1-6 2-5-5-5-3 1-8-1-6 6-3 3-5z"/><circle cx="19" cy="15" r="11" fill="#c36724" stroke="#673423"/><path fill="#ffeba1" d="m19 5 3 6 6 2-5 5 2 6-6-3-6 3 2-6-5-5 6-2z"/></svg>';
function faceOff(draw,active=false){
 return '<div class="rr-face'+(active?' rr-duel':'')+'"><i class="rr-team">'+draw(0)+'</i><span aria-hidden="true">VS</span><i class="rr-team">'+draw(24)+'</i></div>';
}

export function rivalMenu(save,draw){
 const races=challenges.map((_,i)=>rivalInfo(i+1));
 const earned=races.filter(r=>rivalWon(save,r.id)).length;
 const active=races.filter(r=>rivalOpen(save,r.id));
 const first=active.find(r=>!rivalWon(save,r.id))??active.at(-1)??races[0];
 const ready=rivalOpen(save,first.id);
 return '<section class="sectionwrap rr-court"><header>'+
   '<button data-action="extras" aria-label="Back to features">‹</button><h1>Redline’s races</h1>'+
   '<span aria-label="'+earned+' of 20 Misprints">'+crest+earned+'/20</span></header>'+
   '<article class="rr-poster">'+faceOff(draw,true)+'<div class="rr-flyer"><small>'+(!ready?'Practice · ':earned===active.length?'Rematch · ':'Next match · ')+first.volume+'</small>'+
   '<h2>'+first.name+'</h2><div class="rr-pitch">'+first.moves+' moves &nbsp; ✦ &nbsp; Reach '+fmt(first.target)+' points</div>'+
   go(first.id,!ready,ready?'Race Redline':'Try a practice race','rr-gold')+'</div></article>'+
   '<p class="rr-guide">Race Redline’s recorded run on the same board. A tie goes to you. Win each race for a rare Misprint.</p>'+
   '<h2 class="rr-sub">All 20 races</h2><p class="rr-subnote">Practice any race for free. Practice scores and prizes don’t count.</p>'+
   '<div class="rr-scroller">'+races.map(r=>{
    const {id,name,level,moves,target,volume}=r;
    const open=rivalOpen(save,id),won=rivalWon(save,id),best=save.extras?.rivals?.[id]||0;
    return '<article class="rr-ticket '+(won?'rr-earned':open?'rr-ready':'')+'">'+
     '<div class="rr-ticketrow">'+badge(id)+'<div><small>'+volume+'</small><h3>'+name+'</h3></div>'+
     (won?crest:'')+'</div><div class="rr-finish"><b>'+fmt(target)+' pts</b><span>'+moves+' moves</span></div>'+
     '<div class="rr-qualify">'+(open?(best?'Best score · '+fmt(best):'First win · Misprint R'+no(id)):gate(level)+' to compete')+'</div>'+
     '<div class="rr-options">'+(open?go(id,false,won?'Rematch':'Race'):'')+go(id,true,'Practice','rr-plain')+'</div>'+
     (won?view(id):'')+'</article>'
   }).join('')+'</div><button class="rr-btn rr-plain" data-action="extras">Back to features</button></section>';
}
function challengeBanner(s,draw){
 const info=rivalInfo(s.rival);
 return '<div class="rr-banner">'+faceOff(draw)+'<small>'+(s.practiceRival?'Practice · ':'Race '+no(info.id)+' · ')+info.volume+'</small><h2>'+info.name+'</h2></div>'
}
export function rivalIntro(s,draw){
 const r=rivalInfo(s.rival),end=s.status!=='playing';
 return challengeBanner(s,draw)+'<section class="rr-brief">'+
  '<blockquote>“'+r.quote+'” <b>— Redline</b></blockquote>'+
  '<div class="rr-rule"><div><strong>'+s.moves+'</strong><span>Moves'+(s.turn?' left':'')+'</span></div><div><strong>'+fmt(r.target)+'</strong><span>Points to win</span></div></div>'+
  '<p>Both of you start on the same board. Redline’s recorded score advances with each move. You win ties.</p>'+
  '<div class="rr-tip">'+r.tip+'</div>'+
  '<p class="rr-small">'+(s.practiceRival?'Practice only. No prizes or score records.':'First win earns Misprint R'+no(r.id)+'. Your win streak is safe.')+'</p>'+
  '<button class="rr-btn" data-action="'+(end?'result':'start-board')+'">'+(end?'See results':s.turn?'Back to the race':s.practiceRival?'Start practice':'Start race')+'</button></section>';
}
function recap(s){
 const r=[0,...pace[s.rival-1]],p=[0,...s.lapScores],steps=s.turn,h=64;
 const top=Math.max(r.at(-1),p.at(-1));
 const line=values=>values.map((v,i)=>(i*282/steps).toFixed(1)+','+(h*(1-v/top)).toFixed(1)).join(' ');
 return '<svg viewBox="-5 -6 292 76" class="rr-trace" aria-hidden="true">'+
   Array.from({length:steps+1},(_,i)=>'<path d="M'+i*282/steps+' 0v64" stroke="#846549" stroke-dasharray="2 4" opacity=".45"/>').join('')+
   '<polyline stroke="#af2633" stroke-dasharray="4 4" points="'+line(r)+'"/><polyline stroke="#167568" points="'+line(p)+'"/>'+
   '</svg>'
}
export function rivalResult(save,s,draw){
 const r=rivalInfo(s.rival),win=s.status==='won',best=save.extras?.rivals?.[s.rival],practice=s.practiceRival;
 const title=win?(s.score===r.target?'Tie goes to Pip!':'You beat Redline!'):'Redline wins';
 const tag=practice?'Practice':s.personalBest?'New best':r.name;
 const gap=Math.abs(s.score-r.target);
 return '<div class="rr-banner">'+faceOff(draw)+'<small>'+tag+'</small><h2>'+title+'</h2></div>'+
 '<section class="rr-brief"><div class="rr-rule"><div><span>You</span><strong>'+fmt(s.score)+'</strong></div><div><span>Redline</span><strong>'+fmt(r.target)+'</strong></div></div>'+
 recap(s)+'<p class="rr-small">'+(s.score===r.target?'Level at the finish':(win?'Won by ':'Behind by ')+fmt(gap)+' points')+(practice?' · Practice only':best?' · Best '+fmt(best):'')+'</p>'+
 '<blockquote>“'+(win?'I demand a recount. Preferably by someone who can’t count.':'A fine effort. I’ve filed it under ‘almost’.')+'” <b>— Redline</b></blockquote>'+
 (practice?'<p>Practice leaves your collection, scores and streak unchanged.</p>':
  win?(s.rivalGift?'<p class="rr-bounty">'+crest+' New Misprint earned!</p>':'')+view(r.id):
  '<div class="rr-tip">'+r.tip+'</div>')+
 (practice&&rivalOpen(save,r.id)?go(r.id,false,'Race for real'):'')+
 '<div class="rr-options">'+go(r.id,practice,'Rematch')+'<button class="rr-btn rr-plain" data-action="rivals">All races</button></div></section>';
}

function runner(label,value,from,goal){
 const pct=n=>Math.min(100,100*n/goal).toFixed(2)+'%';
 return '<div><b>'+label+'</b><i><em style="--before:'+pct(from)+';width:'+pct(value)+'"></em></i><strong>'+fmt(value)+'</strong></div>';
}
export function rivalHUD(s){
 const goal=rivalInfo(s.rival).target;
 return '<div class="moves'+(s.moves<3?' danger':'')+'"><span>MOVES</span><b>'+s.moves+'</b></div>'+
 '<button class="rr-counter" data-action="goals" aria-label="Race rules. '+rivalAnnouncement(s)+'">'+
 runner('You',s.score,s.fromYou??s.score,goal)+runner('Redline',s.redScore,s.fromRed??s.redScore,goal)+'</button>';
}
export function rivalMeta(s){
 const r=rivalInfo(s.rival),gap=s.score-s.redScore;
 const status=s.score>=r.target?'Target reached!':!s.turn?'Ties favor you':gap===0?'Tied':fmt(Math.abs(gap))+(gap>0?' ahead':' behind');
 return '<button class="board-info" data-action="goals">'+(s.practiceRival?'Practice · ':'')+status+' · Goal '+fmt(r.target)+'<b class="info-icon" aria-hidden="true">i</b></button>';
}
export function rivalAnnouncement(s){
 return 'You have '+s.score+' points. Redline has '+s.redScore+'. Reach '+rivalInfo(s.rival).target+' to win. '+s.moves+(s.moves===1?' move left.':' moves left.');
}
