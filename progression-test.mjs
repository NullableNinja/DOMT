// Run with node progression-test.mjs. Tests use the same frames passed to
// recordMove in play, without the animation, DOM or browser storage layers.
import test from 'node:test';
import assert from 'node:assert/strict';
import {makeLevel,move,suggest,CAMPAIGN_LENGTH,BOSSES} from './dist/engine.mjs';
import {
  init,today,tasks,dayIndex,claim,medals,recordMove,finishBoard,starsFor,
  totalStars,chaptersDone,BADGES,CHAPTERS,GIFTS,MOVES
} from './dist/progress.mjs';
import {REGIONS,VOLUMES,COMP,bossFor} from './dist/office.mjs';
import {storeyHTML} from './dist/map.mjs';
import {homeView} from './dist/home.mjs';
import {prepareExtras} from './dist/overtime.mjs';
import {prepBenefits} from './dist/benefits.mjs';
import {prepSchedule} from './dist/schedule.mjs';
import {prepPath} from './dist/stops.mjs';
import {dailyView,journal,pageLine,picture,storyPage,worldStyle} from './dist/book.mjs';

const DAY=21000;
const fresh=(overrides={})=>init({
  mode:'journey',highest:1,stars:{},coins:180,streak:0,companions:{0:1},
  equipped:0,boosts:{cut:3,cross:3,prism:2},...overrides
});
const restore=s=>init(JSON.parse(JSON.stringify(s)));
const starsThrough=n=>Object.fromEntries(Array.from({length:n},(_,k)=>[k+1,2]));
const creature=i=>'<i data-sprite="'+i+'"></i>';
const map=(s,i)=>{const t=structuredClone(s);prepareExtras(t);prepBenefits(t);prepSchedule(t);prepPath(t);return homeView(t,creature)+storeyHTML(t,i,creature)};
const stops=html=>html.match(/<button class="mp-stop[^>]*data-level="\d+"[^>]*>/g)||[];
const cleared=frames=>frames.filter(f=>f.kind==='clear');
const pieces=frames=>cleared(frames).reduce((n,f)=>n+f.indices.length,0);
function start(s,level,index=DAY,options={}){
  const b=makeLevel(level,s.mode==='challenge'&&today(s,index).board===level?s.day.variant:0,options);
  b.partner=s.equipped;b.charge=b.uses=0;
  if(s.mode==='challenge'){b.day=index;today(s,index).attempts++}
  else b.initialMoves=b.moves+=MOVES[b.partner];
  return s[s.mode]=b;
}
function play(s,a,b,index=DAY,tool=null,skill=false){
  const r=move(s[s.mode],a,b,{booster:tool});
  assert.ok(r.valid);
  recordMove(s,r.state,r.frames,skill,tool,index);
  s[s.mode]=r.state;
  return r;
}
function solve(s,index=DAY){
  while(s[s.mode].status==='playing'){
    const m=suggest(s[s.mode]);
    assert.ok(m,'No suggested move on level '+s[s.mode].level);
    play(s,m.a,m.b,index);
  }
  const b=s[s.mode];
  assert.equal(b.status,'won','Solver failed on level '+b.level);
  return b;
}
function finishOnce(s,index=DAY){
  const b=s[s.mode],wallet=s.coins;
  assert.equal(finishBoard(s,b,index),true);
  assert.equal(s.coins,wallet+b.reward+30*(b.medals?.length||0));
  const checkpoint=restore(s);
  assert.equal(finishBoard(s,b,index),false);
  assert.deepEqual(s,checkpoint,'Second settlement changed the save');
  assert.equal(finishBoard(checkpoint,checkpoint[s.mode],index),false);
  assert.deepEqual(checkpoint,s,'Reloaded board paid twice');
  return b;
}

test('legacy saves keep boards, balances, companions, partial stats and selected partner',()=>{
  const old={...makeLevel(10),introduced:true};
  delete old.phase;delete old.phaseTurn;delete old.finale;
  const s=fresh({highest:10,stars:starsThrough(9),equipped:1,companions:{0:1,1:2},
    coins:431,streak:4,stats:{made:17},journey:old,trial:makeLevel(2),
    challenge:makeLevel(4),replay:{...makeLevel(1),partner:0,charge:7,uses:1}});
  assert.equal(s.stats.made,17);assert.equal(s.stats.clears,0);
  assert.equal(totalStars(s),18);assert.equal(s.coins,431);assert.equal(s.streak,4);
  for(const mode of ['journey','trial','challenge','replay']){
    const {partner,charge,uses}=s[mode];
    assert.deepEqual([partner,charge,uses],mode==='replay'?[0,7,1]:[1,0,0]);
  }
  assert.deepEqual(restore(s),s);
  assert.equal(fresh({equipped:5}).equipped,0);
  const m=suggest(s.journey);
  play(s,m.a,m.b);
  assert.equal(s.journey.turn,1);assert.ok(s.journey.charge>0);
  assert.equal(finishBoard(s,s.journey,DAY),false);
  assert.equal(s.journey.rewarded,undefined);
});

test('local dates, shared daily seeds and once-only errands survive rollover and reload',()=>{
  for(const date of [new Date(2024,1,29),new Date(2026,2,8),new Date(2026,10,1),new Date(2026,11,31)]){
    const late=new Date(date);late.setHours(23,59,59,999);
    assert.equal(dayIndex(late),dayIndex(date));
    assert.equal(dayIndex(new Date(+late+1)),dayIndex(date)+1);
  }
  // Anyone who has met every rule shares one case. daily-fit-test.mjs covers the rest.
  const s=fresh({highest:3000}),other=fresh({highest:3400,companions:{0:1,5:1},equipped:5});
  const seeds=new Set(),keys=new Set();
  for(let index=DAY;index<DAY+35;index++){
    const d=today(s,index);
    assert.equal(d.board,today(other,index).board);
    assert.ok(d.board>3&&d.board<=CAMPAIGN_LENGTH);seeds.add(d.board);
    assert.strictEqual(today(s,index),d);
    assert.deepEqual(d.claimed,[]);assert.equal(d.wins,0);
    assert.equal(claim(s,'invalid',index),0);
    const wallet=s.coins;
    for(const [key,,goal,reward] of tasks(d)){
      keys.add(key);d[key]=goal-1;
      assert.equal(claim(s,key,index),0);
      d[key]++;
      assert.equal(claim(s,key,index),reward);
      assert.equal(claim(s,key,index),0);
      assert.equal(claim(restore(s),key,index),0);
    }
    assert.equal(s.coins,wallet+85);
  }
  assert.equal(seeds.size,35);assert.equal(keys.size,5);
});

test('daily wins, replays, streak cap and a skipped day leave the journey untouched',()=>{
  const s=fresh({streak:8,highest:9,stars:starsThrough(8)});
  start(s,9);s.mode='challenge';
  const journey=structuredClone(s.journey),oldStars={...s.stars},inventory={...s.boosts};
  for(const offset of [0,1,2,3,4,5,7]){
    const index=DAY+offset,d=today(s,index),run=offset===7?1:offset+1;
    const b=start(s,d.board,index);
    assert.equal(b.initialMoves,makeLevel(d.board,d.variant).moves);
    solve(s,index);
    const won=finishOnce(s,index);
    assert.equal(won.charge,0);assert.ok(won.personalBest);assert.ok(d.won);
    assert.equal(d.best,won.score);assert.equal(s.days.run,run);
    assert.equal(won.reward,70+10*Math.min(5,run));
    if(!offset){
      const retry=start(s,d.board,index);
      assert.deepEqual(retry,b);
      solve(s,index);
      const replay=finishOnce(s,index);
      assert.equal(replay.reward,0);assert.equal(replay.personalBest,false);
      assert.equal(s.stats.dailies,1);assert.equal(d.attempts,2);
    }
  }
  assert.equal(s.days.best,6);assert.equal(s.stats.dailies,7);
  assert.deepEqual(s.journey,journey);assert.deepEqual(s.stars,oldStars);
  assert.deepEqual(s.companions,{0:1});assert.deepEqual(s.boosts,inventory);
  assert.equal(s.highest,9);assert.equal(s.streak,8);assert.deepEqual(s.bests,{});
});

test('expired shared puzzle cannot advance the next edition or its errands',()=>{
  const s=fresh({mode:'challenge'});
  start(s,today(s,DAY).board,DAY);
  const tomorrow=structuredClone(today(s,DAY+1));
  solve(s,DAY+1);
  assert.equal(finishOnce(s,DAY+1).reward,0);
  assert.deepEqual(s.day,tomorrow);assert.equal(s.stats.dailies,0);
});

test('daily view changes its action based on puzzle date, progress and reward',()=>{
  const s=fresh({mode:'challenge'});
  assert.match(dailyView(s),/Play daily puzzle/);
  const d=today(s);
  start(s,d.board,d.id);
  assert.match(dailyView(s),/Continue daily/);
  s.challenge.day--;
  assert.doesNotMatch(dailyView(s),/Continue daily/);
  s.challenge.day=d.id;
  solve(s,d.id);finishOnce(s,d.id);
  assert.match(dailyView(s),/Beat your score/);
  assert.ok(dailyView(s).includes(d.best.toLocaleString()));
  d.pieces=75;claim(s,'pieces');
  assert.match(dailyView(s),/Claimed/);
});

test('practice grants no progress and only journey losses reset the win streak',()=>{
  for(const mode of ['trial','challenge','replay','journey']){
    const s=fresh({mode,streak:4});
    const b=start(s,1);b.moves=1;
    play(s,b.opening.a,b.opening.b);
    assert.equal(finishOnce(s).status,'lost');
    assert.equal(s.streak,mode==='journey'?0:4);
    assert.equal(s.coins,180);assert.equal(s.stats.score,0);
    assert.deepEqual(s.stars,{});
  }
  const s=fresh({mode:'trial'});today(s,DAY);
  const before=restore(s);
  start(s,3);solve(s);finishOnce(s);
  delete s.trial;assert.deepEqual(s,before);
});

test('star thresholds, replay upgrades and separate high scores cannot farm first-win gifts',()=>{
  const at=moves=>starsFor({moves,initialMoves:21});
  assert.deepEqual([0,2,3,5,6].map(at),[1,1,2,2,3]);
  const s=fresh({highest:10,stars:starsThrough(9),streak:4,companions:{0:1,4:1},equipped:4});
  start(s,10);const win=solve(s);win.moves=0;
  finishOnce(s);
  assert.equal(win.reward,25+10+45+10);assert.equal(win.gift,'prism');
  assert.equal(s.stars[10],1);assert.equal(s.highest,11);assert.equal(s.streak,5);
  assert.deepEqual(s.boosts,{cut:3,cross:3,prism:3});
  assert.equal(s.companions[1],1);assert.equal(s.stats.score,win.score);
  const journey=structuredClone(win);
  s.mode='replay';
  for(const [moves,score,reward,newBest] of [[win.initialMoves,win.score-1,20,false],[0,win.score+1,0,true],[0,win.score,0,false]]){
    const b=start(s,10);
    Object.assign(b,{moves,score,status:'won'});
    finishOnce(s);
    assert.equal(b.reward,reward);assert.equal(b.first,false);
    assert.equal(b.personalBest,newBest);assert.equal(s.stars[10],3);
    assert.equal(s.streak,5);assert.equal(s.highest,11);
    assert.deepEqual(s.boosts,{cut:3,cross:3,prism:3});
    assert.equal(s.companions[1],1);assert.deepEqual(s.journey,journey);
  }
  assert.equal(s.bests[10],win.score+1);
});

test('guided creations, activation and companion charge use actual clear frames',()=>{
  for(const level of [1,2,6]){
    const s=fresh(),b=start(s,level),{a,b:target,power}=b.opening;
    const r=play(s,a,target);
    assert.equal(r.state.tiles[target]?.p,power);
    assert.equal(s.stats.made,1);assert.equal(s.day.made,1);
    assert.equal(s.stats.prisms,Number(level===6));
    assert.equal(s.stats.clears,pieces(r.frames));
    assert.equal(s.day.pieces,s.stats.clears);
    assert.equal(s.stats.bestChain,Math.max(...cleared(r.frames).map(f=>f.chain)));
    assert.equal(r.state.charge,s.stats.clears);
    r.state.charge=GIFTS[0][2]-1;
    const fired=play(s,target,target);
    assert.equal(s.stats.fired,1);assert.equal(fired.state.charge,GIFTS[0][2]);
  }
});
const lab={shape:'full-sheet',recipe:'first',boss:true};
test('paired launches count the two source specials plus chained powers',()=>{
  for(const [p,q] of [['row','bomb'],['plane','plane'],['prism','row'],['prism','prism']]){
    const s=fresh(),b=start(s,10,DAY,lab);
    b.tiles[27].p=p;b.tiles[28].p=q;b.tiles[25].p='bomb';
    const r=play(s,27,28);
    const extra=cleared(r.frames).flatMap(f=>f.powerFX).filter(e=>!e.combined);
    assert.equal(s.stats.paired,1);assert.equal(s.day.paired,1);
    assert.equal(s.stats.fired,2+extra.length,p+' + '+q);
    assert.equal(s.day.fired,s.stats.fired);
  }
});
test('companion skills consume charge, tools preserve it, neither counts as a special',()=>{
  for(const partner of [0,1,2,3,4,5])for(const skill of [true,false]){
    const s=fresh({equipped:partner,companions:{0:1,[partner]:1}}),b=start(s,10,DAY,lab);
    const [,tool,cost]=GIFTS[partner];b.charge=cost;
    const r=play(s,27,27,DAY,tool,skill);
    assert.equal(r.state.moves,b.moves);assert.equal(r.state.charge,skill?0:cost);
    assert.equal(r.state.uses,Number(skill));assert.equal(s.stats.skills,Number(skill));
    assert.equal(s.stats.fired,0);assert.equal(s.stats.clears,pieces(r.frames));
    assert.ok(r.state.score>0);
  }
});
test('a special triggered by a tool still counts exactly once',()=>{
  for(const tool of ['cut','cross','prism']){
    const s=fresh(),b=start(s,10,DAY,lab);b.tiles[27].p='row';
    play(s,27,27,DAY,tool);
    assert.equal(s.stats.fired,1,tool);assert.equal(s.day.fired,1);
  }
});
test('freeing a pod does not craft a special',()=>{
  const s=fresh(),b=start(s,27,DAY,{shape:'full-sheet',recipe:'pods',boss:false});
  const i=b.obstacles.findIndex(o=>o?.type==='pod');assert.ok(i>=0);
  for(let turn=0;turn<b.obstacles[i].hp;turn++)play(s,i,i,DAY,'cut');
  assert.ok(s.journey.tiles[i]?.cargo);
  assert.equal(s.stats.made,0);assert.equal(s.day.made,0);
});
test('a prior-day cascade does not complete a new errand on a resumed board',()=>{
  const s=fresh(),b=start(s,1,DAY-1);
  b.combo=7;s.stats.bestChain=7;today(s,DAY-1).combo=7;
  const r=play(s,b.opening.a,b.opening.b,DAY);
  assert.equal(s.stats.bestChain,7);
  assert.equal(s.day.combo,Math.max(...cleared(r.frames).map(f=>f.chain)));
  assert.equal(claim(s,'combo',DAY),0);
});

test('chapter maps lock future stops, mark the active board and label rotating guardians',()=>{
  const s=fresh();
  start(s,1);assert.match(map(s,0),/Play level 1</);
  s.journey.introduced=true;
  assert.match(map(s,0),/Continue level 1</);
  assert.match(map(s,1),/Level 11 opens when you beat level 10\./);
  assert.ok(stops(map(s,1)).every(x=>x.includes('map-locked')));
  assert.equal(new Set(CHAPTERS.map((_,i)=>worldStyle(i))).size,6);
  assert.equal(CHAPTERS.length,CAMPAIGN_LENGTH/10);assert.equal(REGIONS.length,CAMPAIGN_LENGTH/10);
  assert.equal(new Set(REGIONS.map(r=>r.name)).size,CAMPAIGN_LENGTH/10);
  assert.equal(new Set(VOLUMES).size,CAMPAIGN_LENGTH/50);
  for(let page=0;page<=CHAPTERS.length;page++){
    const level=(page+1)*10;
    s.highest=level;s.stars=starsThrough(level-1);
    const html=map(s,page),buttons=stops(html);
    assert.equal(buttons.length,10);assert.doesNotMatch(html,/undefined|NaN/);
    assert.equal(buttons.filter(x=>/, \d stars?/.test(x)).length,9);
    assert.equal(buttons.filter(x=>x.includes('map-locked')).length,0);
    assert.match(buttons[9],/boss/);assert.match(buttons[9],/ready"/);
    assert.ok(buttons[9].includes('data-level="'+level+'"'));
    assert.ok(buttons[9].includes(BOSSES[makeLevel(level).boss].name));
    if(page>=CHAPTERS.length)assert.ok(html.includes('Volume '+(page-CHAPTERS.length+1)));
    else{
      assert.ok(html.includes(REGIONS[page].name));
      const boss=bossFor(makeLevel(level));
      assert.equal(CHAPTERS[page].face,'“'+boss.intro+'”');
      assert.equal(CHAPTERS[page].end,boss.defeat);
      if(level===CAMPAIGN_LENGTH)assert.match(html,new RegExp('>'+CAMPAIGN_LENGTH/1000+',?000<'));
    }
  }
});

test('story panels, restoration scenes and supply milestones reveal at the right wins',()=>{
  const s=fresh();
  for(let n=1;n<=10;n++){
    const b=start(s,n);
    b.status='won';b.score=n*100;
    finishOnce(s);
    const expected=n===10?'end':n===9?'face':n>=6?'sixth':n>=3?'third':'intro';
    assert.equal(chaptersDone(s,0),n);assert.equal(chaptersDone(s,1),0);
    assert.equal(pageLine(0,n),CHAPTERS[0][expected]);
    const page=storyPage(s,0),art=picture(s,b);
    for(const [key,at] of [['intro',0],['third',3],['sixth',6],['face',9],['end',10]]){
      assert.equal(page.includes(CHAPTERS[0][key]),n>=at,key+' at win '+n);
    }
    assert.equal((art.match(/world patch/g)||[]).length,n);
    assert.equal((art.match(/inking/g)||[]).length,1);
    assert.equal(art.includes('world bound'),n===10);
    // The first three worlds pay one tool each. After that it is three.
    assert.equal(b.gift,n===10?'prism':undefined);
  }
  assert.deepEqual(s.boosts,{cut:4,cross:3,prism:3});
  assert.deepEqual(s.milestones,{'0-3':true,'0-6':true,'0-10':true});
  assert.match(journal(s,false),new RegExp('1 of '+CHAPTERS.length+'[\\s\\S]*10 levels won, 30 stars'));
  assert.doesNotMatch(picture(s,{level:10,first:false}),/inking|inked/);
});

test('play across all four finales, all milestones in chapter 100 and the first endless boss',()=>{
  const s=fresh({highest:300,stars:starsThrough(299),streak:9,companions:{0:1,1:1,2:1,3:1,4:1,5:1}});
  medals(s);
  for(const level of [300,301,310,340,600,900,991,992,993,994,995,996,997,998,999,1000,1001,1010,1251,1501,1751,2000,2001,2251,2501,2751,3000,3001,3010,...(CAMPAIGN_LENGTH>3010?[CAMPAIGN_LENGTH,CAMPAIGN_LENGTH+10]:[])]){
    // Simulate prior clears on the way to each checkpoint. Always play the
    // checkpoint itself against its actual seed, using normal moves.
    if(level>s.highest){s.highest=level;s.stars={...starsThrough(level-1),...s.stars}}
    const opening=start(s,level),page=Math.floor((level-1)/10);
    const recruits={...s.companions},prisms=s.boosts.prism;
    assert.equal(!!opening.finale,[300,1000,2000,3000,CAMPAIGN_LENGTH].includes(level));
    solve(s);const b=finishOnce(s);
    assert.equal(s.highest,level+1);assert.equal(s.stars[level],starsFor(b));
    assert.ok(b.first&&b.personalBest);assert.equal(s.bests[level],b.score);
    if(level%10===0){
      // Somebody joins at their own level, or gains a rank if they are here. Otherwise the boss leaves coins.
      const id=BOSSES[b.boss].recruit,here=!!recruits[id]||COMP[id].unlock===level;
      assert.equal(b.bossHP,0);assert.equal(s.companions[id]||0,here?(recruits[id]||0)+1:0);assert.equal(b.unlocked,here?id:undefined);
    }
    if(level===300){
      assert.ok(b.medals.includes('Signed and filed'));
      assert.match(map(s,30),/Play level 301</);
    }
    if(level>300)assert.equal(b.equipment,undefined);
    if(level<=CAMPAIGN_LENGTH){
      const at=(level-1)%10+1,gift=level<=30&&at<10?undefined:({3:'cut',6:'cross',10:'prism'})[at];
      assert.equal(b.gift,gift);
      if(gift)assert.ok(s.milestones[page+'-'+at]);
      assert.ok(storyPage(s,page).includes(pageLine(page,at)));
      if(at===10)assert.match(picture(s,b),/world bound inked/);
      if(level===1000){
        assert.ok(storyPage(s,99).includes(CHAPTERS[99].end));
        assert.match(map(s,100),/Play level 1,001</);
      }
    }else{
      assert.equal(picture(s,b),'');assert.equal(b.gift,undefined);
      assert.equal(storyPage(s,page),'');
    }
    assert.equal(s.boosts.prism,prisms+(b.gift==='prism'?1:0)+Number(level>30&&s.streak===10));
    const album=journal(s,false),bound=Math.min(CAMPAIGN_LENGTH,level);
    assert.equal((album.match(/world bound/g)||[]).length,Math.floor(bound/10));
    assert.ok(album.includes(bound.toLocaleString('en-US')+' levels won, '+totalStars(s).toLocaleString('en-US')+' stars'));
    assert.ok(s.medals[11]);
  }
});

test('all earned medals pay once, appear in the journal and persist after a reload',()=>{
  const s=fresh({stars:starsThrough(300),highest:301,companions:{0:1,1:1,2:1,3:1,4:1,5:1},
    stats:{clears:2500,made:25,fired:50,paired:5,bestChain:5,skills:10,prisms:5,dailies:3}});
  const startCoins=s.coins;
  assert.deepEqual(medals(s),BADGES.map(([name])=>name));
  assert.equal(s.coins,startCoins+30*BADGES.length);
  const copy=restore(s);
  assert.deepEqual(medals(copy),[]);assert.deepEqual(copy,s);
  const html=journal(copy,true);
  for(const [name] of BADGES)assert.ok(html.includes(name));
  assert.equal((html.match(/award earned/g)||[]).length,BADGES.length);
  assert.doesNotMatch(html,/undefined|NaN/);
});
